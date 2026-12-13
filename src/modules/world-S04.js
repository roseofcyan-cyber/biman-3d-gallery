// S04. The instrument and the photographic axis are expressed in metres.
function stage(T){
 const V=(...x)=>new T.Vector3(...x),scene=new T.Scene();
 const f=3993.7;
 const camera=new T.PerspectiveCamera(360/Math.PI*Math.atan(360/f),16/9,.00065,3.4);
 const H={scene,camera,groups:[],stats:[],aim:V(0,0,-.09),roll:0,close:0,progress:0,night:true,clayMode:false};
 H.group=name=>{let g=new T.Group();g.name=name;scene.add(g);H.groups.push(g);return g};
 buildInstrument(T,H);buildBrocade(T,H);buildLotus(T,H);
 const materials=new Set();
 for(let group of H.groups){
    let tri=0,num=0;group.scale.z=1.09;
    group.traverse(o=>{if(o.isMesh){
      const geo=o.geometry;tri+=(geo.index?.count||geo.attributes.position.count)/3;num++;materials.add(o.material)
    }});
    H.stats.push([group.name,num,tri]);
 }
 const env=new T.HemisphereLight(0xfff7db,0xd29eb3,1.55);scene.add(env);
 const spots=[];
 for(let [x,y,z,c,k] of [[.101,.162,.108,0xffe8ce,.076],[.116,-.068,-.123,0xffbaa0,.018],[.039,.112,-.252,0xc2bafa,.041],[-.06,.071,.051,0xf0d9ff,.029]]){
   const p=new T.PointLight(c,k,.67);p.position.set(x,y,z);scene.add(p);spots.push([p,k])
 }
 const time={value:0},close={value:0},day={value:0};
 const world=`
 varying vec3 kPos;
 varying vec3 kN;
 uniform float kTime,kDay,kDark;
 float rnd(vec2 v){
    vec3 a=fract(vec3(v.xyx)*vec3(.1031,.11369,.13787));
    a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);
 }
 float grain(vec2 p){
    vec2 v=floor(p),t=fract(p);t=t*t*(3.-2.*t);
    return mix(mix(rnd(v),rnd(v+vec2(1.,0.)),t.x),mix(rnd(v+vec2(0.,1.)),rnd(v+vec2(1.,1.)),t.x),t.y);
 }
 float sq(float x){return x*x;}
 float ga(float s,float r){return exp(-sq(s/r));}
 vec3 srgb(vec3 x){return pow(max(x,vec3(0.)),vec3(.454545));}
 `;
 for(const m of materials){
  const name=m.name,cloth=['silk','brocade','lotus'].includes(name);
  const metal=['rolled','lip','smokedSilver','junction'].includes(name);
  m.customProgramCacheKey=()=>name+'K04';
  m.onBeforeCompile=s=>{
    s.uniforms.kTime=time;s.uniforms.kDark=close;s.uniforms.kDay=day;
    s.vertexShader='varying vec3 kPos; varying vec3 kN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkPos=(modelMatrix*vec4(position,1.)).xyz;kN=mat3(modelMatrix)*normal;');
    s.fragmentShader=world+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 p=kPos*1000.,n=normalize(kN);
     vec3 v=normalize(cameraPosition-kPos);
     if(!gl_FrontFacing)n=-n;
     vec3 refl=reflect(-v,n);
     float r=length(p.xy),u=-p.z;
     vec2 R=p.xy/max(.00001,r);
     float a=atan(R.y,R.x);
     float rim=1.-abs(dot(n,v));
     vec3 C=srgb(diffuseColor.rgb);
     vec3 ink=C;
     float nz=grain(vec2(a*43.,u*3.1))-.5;
     ${cloth?`
       vec2 uv=vec2(u,23.*a);
       float shift=atan(v.y,max(.00001,length(v.xz)))*.54;
       float bias=.26*(v.z-.447)+.023*sin(u*.028);
       float w=R.y*cos(shift)-R.x*sin(shift);
       float wrap=ga(w-.045,.752);
       float cut=1.-smoothstep(.91,.996,abs(w));
       float sheen=ga(w+.162+bias,.487);
       float sharp=1.-smoothstep(.118,.155,abs(w+.216+bias));
       float bounce=(1.-smoothstep(.056,.085,abs(w+.884+bias*.23)));
       vec2 pitch=uv*vec2(5.87,6.464);
       vec2 filterW=fwidth(pitch);
       vec2 thread=cos(pitch*6.2831853)*exp(-3.7*filterW*filterW);
       float weft=.010*(thread.x+thread.y)+.0046*thread.x*thread.y+.0115*nz;
       float slub=grain(uv*vec2(.445,2.6))*.68+.32*grain(uv*vec2(.087,.337));
       vec3 base=mix(vec3(.609,.10,.084),vec3(.916,.322,.247),wrap);
       base+=vec3(.017,.072,.099)*sheen+vec3(.066,.139,.138)*sharp;
       base+=vec3(.036,.003,.054)*smoothstep(.0,.64,-w)+vec3(.077,.093,.158)*bounce;
       base*=.853+.143*cut;
       base+=(slub-.52)*vec3(.041,.035,.028)+vec3(weft);
       base+=vec3(.026,.022,.062)*smoothstep(62.,183.,u);
       float binding=smoothstep(5.8,8.6,min(u,192.93-u));
       base*=.831+.169*binding;
       ${name==='silk'?`
         ink=base;
       `:name==='brocade'?`
         vec3 gold=C*vec3(1.067,1.078,1.149);
         float facing=abs(dot(n,vec3(R,0.)));
         float spark=pow(max(.0,dot(normalize(vec3(.71,.22,.67)),refl)),12.);
         ink=mix(base,gold,.161+.437*wrap+.168*sheen);ink+=vec3(.046,.055,.024)*wrap+.046*sharp;
         ink+=vec3(.062,.05,.008)*spark+vec3(.023,.034,.031)*sharp;
         ink*=.855+.145*facing;
       `:`
         ink=C*(.821+.161*wrap)+.016*sheen+.01*sharp;
         ink+=vec3(.013,.008,.012)*smoothstep(.75,1.,C.b);
       `}
       ink=mix(ink,ink*vec3(.922,.832,.809),smoothstep(.73,.99,rim)*.67);
     `:metal?`
       float front=step(u,90.);
       float span=front*u+(1.-front)*(192.93-u);
       float along=span/6.1;
       float outer=step(.0,dot(n.xy,R));
       float ang=atan(refl.y,refl.x);
       float spec=dot(refl,normalize(vec3(-.09,1.,-.36)));
       float axial=sin(ang*.79+refl.z*.49);
       float gleam=ga(R.y-.644-.063*(v.z-.43),.101)*smoothstep(-.1,.4,R.x);
       float pin=ga(R.y-.599,.044)*smoothstep(.12,.68,R.x);
       float silver=ga(along-.425,.302);
       float edge=ga(along-.2,.097);
       float shade=.46+.203*axial+.18*R.y+.073*sin(ang*3.7+1.4)+.102*refl.z;
       vec3 metalCol=mix(vec3(.166,.09,.117),vec3(.433,.41,.349),clamp(shade,.0,1.));
       metalCol+=vec3(.101,.108,.163)*ga(R.y+.26,.57)*smoothstep(-.54,.41,R.x);
       metalCol+=vec3(.121,.07,.166)*ga(R.y+.828,.141);
       metalCol+=vec3(.25,.22,.21)*pow(max(0.,spec),16.);
       metalCol+=vec3(.093,.043,.064)*edge;
       metalCol*=.853+.15*ga(along-.53,.355);
       float spot=(gleam*.68+.414*pin)*silver;
       float lobe=ga(R.y+.578,.122)*smoothstep(-.05,.54,-R.x)*ga(along-.27,.312);
       metalCol+=vec3(.83,.826,.81)*(outer*spot+(1.-outer)*.624*lobe);
       metalCol+=vec3(.124,.136,.172)*ga(R.y+.192,.51)*smoothstep(90.,186.,u);
       metalCol=mix(metalCol,vec3(.192,.133,.13),.43*(1.-outer));
       metalCol+=vec3(.287,.258,.27)*lobe*(1.-outer);
       ink=metalCol;
       ${name==='lip'?'ink=vec3(.414,.368,.364)+.141*R.y+.22*pow(abs(R.x),5.);':''}
       ${name==='rolled'?'ink=mix(metalCol,vec3(.25,.132,.153),.69)+.054*R.y;':''}
       ${name==='junction'?'ink=metalCol*vec3(.92,.54,.58);':''}
       ink+=.025*nz+.009*(grain(vec2(214.*a,99.*u))-.5);
     `:`
       float t=dot(R,normalize(vec2(.8,-.6)));
       float gl=ga(r-4.884,.071);
       float border=ga(r-5.17,.154);
       float pool=smoothstep(0.,1.,(p.x+.42*p.y+17.)*.029);
       float buff=.013*(grain(vec2(a*81.,r*19.))-.4)+.007*sin(r*21.5)*exp(-fwidth(r)*9.);
       ${name==='plate'?`
         ink=mix(vec3(.349,.257,.237),vec3(.658,.583,.564),pool*.57+.43);
         ink*=.985-.253*smoothstep(15.45,20.75,r)-.125*ga(r-5.4,.73);
         ink+=vec3(.023,.031,.057)*ga(r-9.,5.4)*v.z+buff;
       `:name==='iris'?`
         ink=vec3(.188,.144,.17)*(.516+.41*t)+.083*(1.-rim)+.06*R.y+buff;
       `:name==='brushed'?`
         ink=vec3(.542,.506,.516)*(.622+.36*t)+.31*ga(t-.9,.134);
       `:name==='glass'?`
         ink=vec3(.385,.334,.448)+vec3(.178,.177,.185)*ga(t-.61,.29)*r/18.+vec3(.053,.04,.074)*sin(.23*r);
       `:name==='blacked'?`
         ink=vec3(.056,.041,.075)*(.5+.39*t)*exp(-.121*max(0.,u-4.));
       `:`
         ink=vec3(.012,.009,.024)+vec3(.019,.012,.021)*ga(r-3.41,.41);
       `}
     `}
     vec3 midnight=vec3(.012,.016,.041);
     float objectDark=smoothstep(.0,.83,kDark);
     ink=mix(ink,midnight*(.57+.41*rim),objectDark);
     ${name==='brushed'||name==='iris'?`
       float glint=.071+.86*pow(max(0.,dot(R,normalize(vec2(-.31,.96)))),4.)+.39*ga(R.y+.765,.27);
       ink+=vec3(.66,.757,.938)*glint*ga(r-4.865,.143)*kDark;
       ink+=vec3(.032,.046,.086)*kDark*ga(r-4.62,.33);
     `:''}
     ${name==='blind'?'ink*=1.-.713*kDark;':''}
     vec3 key=pow(max(ink,vec3(.0001)),vec3(2.2));
     vec3 sun=outgoingLight+diffuseColor.rgb*(.25+.071*rim);
     outgoingLight=mix(key,sun,kDay);
     #include <opaque_fragment>
    `)
  }
 }
 H.mode=mode=>{
   H.night=mode==='夜景';H.clayMode=mode==='素模';day.value=H.night?0:1;
   env.intensity=H.night?1.13:1.66;
   for(let [p,k] of spots)p.intensity=H.night?k*.747:k;
   scene.overrideMaterial=H.clayMode?(H.clay??=new T.MeshStandardMaterial({color:0xbdb6ae,roughness:.718,side:T.DoubleSide})):null
 };
 H.tick=t=>{time.value=t;close.value=H.close};
 const ease=(x,a,b)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 const smooth=(p,a,b,c,d,e0,e1)=>{let x=(p-a)/(b-a);
    return c+(d-c)*x*x*(3.-2*x)+(b-a)*x*(1.-x)*(e0*(1.-x)-e1*x)
 };
 function look(beta,D,u,v,k){
   const q=V(0,0,-.00377);
   camera.position.set(D*Math.sin(beta),0,q.z+D*Math.cos(beta));
   camera.near=.016;camera.zoom=k/f;camera.updateProjectionMatrix();
   camera.lookAt(q);H.roll=-.46445;camera.rotateZ(H.roll);
   camera.rotateY(Math.atan2(u-640,Math.hypot(k,v-360)));
   camera.rotateX(Math.atan2(v-360,k));
   H.aim.set(0,0,-1).applyQuaternion(camera.quaternion).multiplyScalar(D+.032*(1-H.progress)).add(camera.position)
 }
 H.frame=i=>{
   let p=i/154;H.progress=p;
   const s=ease(p,0,1);
   const curve=(a,b,c,d,m,n)=>p<.5?smooth(p,0,.5,a,b,0,m):p<.73?smooth(p,.5,.73,b,c,m,n):smooth(p,.73,1,c,d,n,0);
   const u=curve(502,753,911,969.2,666,358)/1.5;
   const v=curve(775,740,580,502.55,-209,-496)/1.5;
   const D=curve(.7142,.557,.386,.29785,-.578,-.606);
   const beta=p<.535?1.129:smooth(p,.535,.73,1.129,.915,0,-2.56);
   const b=p<.73?beta:smooth(p,.73,1,.915,.0,-2.56,0);
   look(b,D,u,v,f);
   H.focus=D+(.0938*Math.cos(b)-.021*Math.sin(b))*(1.-ease(p,.0,.574));
   H.aperture=.0076+.024*ease(p,.31,.704);
   H.close=ease(p,.692,.955);
   H.paper=[.46-.13*s,.5-.18*s,.52-.27*s];
   H.tick(i/30)
 };
 H.match=()=>{
   H.progress=0;H.close=0;
   look(1.129,.7142,429.5,442.2,2076.71);H.aperture=0;H.focus=.731;H.paper=[.5,.5,1];H.tick(0)
 };
 H.inspectState=()=>{camera.near=.0006;camera.updateProjectionMatrix();H.close=0;H.progress=0;H.paper=[.5,.5,.674];H.aperture=0;H.tick(0)};
 H.inspect=(from,to)=>{
   H.inspectState();H.aim.set(...to);
   camera.position.set(...from);camera.zoom=1216/f;camera.updateProjectionMatrix();camera.lookAt(H.aim);H.roll=0
 };
 H.mode('夜景');H.frame(0);return H
}

// 第五作 · 黒い河 / 波羅密多改。低机位在水边，中心始终位于河面上方。
// The transition from S43 is in the lens pass. Neither a ground plane nor a white plate is introduced here.
function makeShot(T,H,K,id){
 const {V,M,put,r,ease,mix,cam,ball}=K,{PI,sin,cos,exp,pow,sqrt}=Math,tau=2*PI;
 K.seed(1852557);
 H.paper=true;H.vignette=.141;H.bloom=.083;H.ao=0;H.saturation=1.025;H.far=650;H.near=.053;H.aperture=0;
 const clock={value:0},pulse={value:0},mood={value:0},tint={value:new T.Color()},hue={value:new T.Color()},aura={value:new T.Color()};
 H.scene.background=new T.Color(0x34283f);
 const ocean=H.group('黒い河 · 水面与旋涡的倒影'),skies=H.group('远空 · 暮色与流云');
 const centre=V(0,9.18,-52),radius=7.616;
 const utils=`
 varying vec3 W;uniform vec3 tint,hue,aura;uniform float pulse,clock,mood;
 float rhash(vec2 p){vec3 v=fract(p.xyx*vec3(.103,.107,.109));v+=dot(v,v.zxy+33.36);return fract((v.x+v.y)*v.z);}
 float riverNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rhash(i),rhash(i+vec2(1,0)),f.x),mix(rhash(i+vec2(0,1)),rhash(i+1.),f.x),f.y);}
 float vapour(vec2 p){
   float a=0.,k=.55;
   for(int i=0;i<6;i++){a+=k*riverNoise(p);p=mat2(1.67,1.18,-1.12,1.75)*p+vec2(4.088,11.3);k*=.488;}
   return a;
 }
 const vec3 hole=vec3(0.,9.18,-52.);
 const float limit=7.616;
 float proj(vec3 origin,vec3 d){
    vec3 hit=origin+d*((hole.z-origin.z)/min(-.01,d.z));
    return length(hit.xy-hole.xy)/limit;
 }
 // Atmospheric colour is in linear light. The brightest diffuse cloud stays below paper white.
 vec3 zenith(vec3 d){
   float y=max(-.03,d.y);
   vec2 sph=d.xy/(.62+.38*abs(d.z));
   vec2 starCloud=sph+vec2(.026*cos(7.*sph.y),.125*sph.x);
   float n=vapour(starCloud*6.38+vec2(-clock*.012,.028));
   float veil=vapour(starCloud*vec2(14.,18.)+vec2(n*.91,-n*.85)-clock*.024);
   float dust=vapour(starCloud*36.6+veil*.49+clock*.031);
   float arc=exp(-51.*abs(y-.308+.211*sph.x+.163*(n-.384)));
   float band=smoothstep(.14,.68,n)*smoothstep(.17,.819,veil);
   float grad=smoothstep(.0,.43,y+.084*(n-.489));
   vec3 color=mix(aura,hue,pow(grad,.664));
   color=mix(color,tint,.491*exp(-61.*(y-.185)*(y-.185)));
   color*=.604+.294*veil+.29*n+.084*dust;
   color+=mix(tint,aura,.69)*(.227*arc+.199)*band;
   color+=vec3(.055,.036,.038)*exp(-68.*abs(y-.029));
   float d0=abs(proj(cameraPosition,d)-1.);
   float halo=.16*exp(-4.8*d0)+.258*exp(-42.*d0);
   color+=aura*halo*(.39+.65*veil);
   return min(color,vec3(.791,.754,.741));
 }
 `;
 function surface(mat,vs,fs){
   mat.side=2;mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{clock,pulse,mood,tint,hue,aura});
      s.vertexShader=utils+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vs+'\nW=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader=utils+s.fragmentShader.replace('#include <opaque_fragment>','if(mood>.5){'+fs+'}\n#include <opaque_fragment>');
   };mat.customProgramCacheKey=()=>mat.name;return mat
 }
 const air=surface(M(0x734754,'暮色穹顶'),'',`outgoingLight=zenith(normalize(W-cameraPosition));`);
 put(skies,new T.SphereGeometry(426,152,68),air);
 const h=(x,z)=>.021*sin(z*2.33+x*.889)+.014*sin(x*1.55-z*3.96)+.007*sin(x*3.443+z*6.87)+.004*sin(z*14.56+x*7.361);
 const lake=new T.BufferGeometry(),A=594,B=421,points=[],ix=[];
 for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){
   const t=j/B,d=1.89*t+Math.pow(t,4.2)*318,z=2.31-d;
   const x=(i/A-.5)*(14.5+d*2.28);points.push(x,h(x,z),z);
   let a=j*(A+1)+i;
   if(i<A&&j<B)ix.push(a,a+1,a+A+1,a+A+1,a+1,a+A+2)
 }
 lake.setAttribute('position',new T.Float32BufferAttribute(points,3));lake.setIndex(ix);lake.computeVertexNormals();
 const water=surface(M(0x1c1c2b,'墨色细浪',.373,.255),`
    vec2 p=transformed.xz;float t=clock;
    transformed.y=.021*sin(p.y*2.33+p.x*.889-t*1.47)+.014*sin(p.x*1.55-p.y*3.96+t*1.23)+.007*sin(p.x*3.443+p.y*6.87-t*1.73)+.004*sin(p.y*14.56+p.x*7.361-t*2.04);
    transformed.y+=.023*(riverNoise(p*3.21-t*.76)-.5);
 `,`
    vec3 d=normalize(W-cameraPosition);
    vec2 p=W.xz;float t=clock;
    vec2 s=vec2(1.26,2.33)*p+vec2(.111,-.452)*t;
    float n0=vapour(s)*.503+vapour(s*2.686-1.307*t)*.253+riverNoise(s*.341+vec2(.181*t,.02))*.244;
    vec3 N=normalize(cross(dFdx(W),dFdy(W)));N=N.y<0.?-N:N;
    vec2 tip=vec2(dFdx(n0),dFdy(n0))/max(vec2(.031),fwidth(p));
    vec3 normW=normalize(mix(N,vec3(0.,1.,0.),.65)+.038*vec3(tip.x,0.,tip.y)+.083*vec3(n0-.5,0.,n0-.5));
    vec3 ref=reflect(d,normW);
    float alphaR=clamp(abs(d.y),0.,1.);
    float f=exp(-16.*alphaR);
    float ink=.004+.014*(1.-smoothstep(.025,.291,alphaR))+.011*n0+.033*pow(n0,4.);
    float skim=pow(max(0.,1.-abs(ref.y-.083)*2.873),3.);
    vec3 bed=vec3(.681,.732,1.)*ink*(.41+.94*skim+.942*smoothstep(.48,.773,n0));
    // Reflect the actual curved water facets toward the dark aperture and its narrow rim.
    float k=proj(W,ref);
    float reflectGate=1.-smoothstep(.92,1.154,k);
    reflectGate*=smoothstep(-53.,-40.,W.z);
    float bend=exp(-14.*abs(k-1.))*smoothstep(-53.,-37.,W.z);
    float flare=exp(-35.*abs(ref.x)-17.*abs(ref.y-.081));
    float glimmer=pow(smoothstep(.36,.726,n0),2.);
    vec3 mirrorColor=mix(aura,tint,smoothstep(.02,.34,ref.y));
    vec3 ray=mirrorColor*(.192*f+.013)*(.271+1.168*n0)*(1.-reflectGate*.696);
    ray+=aura*(flare*(.137+.53*glimmer)+bend*(.041+.156*glimmer));
    outgoingLight=bed+ray;
 `);
 put(ocean,lake,water);
 K.hemi(0xffe3e4,0x817b86,1.127);K.sun(0xffe4da,1.61,[22,37,-16]);
 // Rose ash, muted brass, pale sage, then the rose returns just before the red thread.
 const shades=[0x9a556c,0xbc8659,0x639886].map(x=>new T.Color(x));
 const upper=[0x312137,0x383144,0x243849].map(x=>new T.Color(x));
 const horizon=[0xd9a29b,0xdaba91,0x99c3b4].map(x=>new T.Color(x));
 H.motion.push((t,p)=>{
    clock.value=t;pulse.value=p;
    let s=.5-.5*cos(tau*ease(p,.081,1));
    function palette(target,pal){target.copy(pal[0]).lerp(pal[1],ease(s,0,.55)).lerp(pal[2],ease(s,.55,1))}
    palette(tint.value,shades);palette(hue.value,upper);palette(aura.value,horizon);
 });
 H.pose=p=>{
   const z=1.496-1.975*(.47*p+.53*ease(p)),y=1.268-.102*ease(p);
   cam([0,y,z],[0,y+.692,z-12],42.6)
 };
 H.views.push(['水面与倒影',[.27,.362,.1],[0,.57,-6],41],['从右岸望回',[7.61,3.42,2.4],[0,2.71,-18],44],['往光环深处',[2,9,-34],[0,9.18,-54],49]);
 const disk=H.group('旋涡 · 螺旋内壁与暗心'),stars=H.group('薄暮星光');
 const throat=surface(M(0x27182e,'深渊内壁',.58,.334),'',`
   vec2 st=(W.xy-hole.xy)/limit;
   float rad=clamp(length(st),0.,1.);
   float angle=atan(st.y,st.x);
   float y=normalize(W-cameraPosition).y;
   float phi=angle+7.6*rad+clock*.743;
   vec2 q=vec2(cos(phi),sin(phi))*rad;
   float swirl=vapour(q*3.473+vec2(rad*22.31,-rad*19.51)+vec2(0.,clock*.197));
   float filaments=vapour(q*4.492+vec2(rad*73.27,rad*52.4)+swirl*.73);
   float mist=1.-smoothstep(.0,.107,y);
   float inner=smoothstep(.169,.876,rad);
   vec3 ink=vec3(.0023,.0018,.0049)+hue*.12;
   ink+=tint*inner*(.017+.076*swirl*swirl+.071*filaments*filaments);
   ink+=mix(aura,vec3(.702,.574,.664),.472)*(.166*pow(rad,7.)*(.35+filaments)+.937*pow(rad,108.));
   ink+=aura*.054*inner*smoothstep(.567,.736,swirl)*(.43+.57*cos(phi*2.));
   outgoingLight=mix(ink,aura*.627,mist*.874);
 `);
 const funnel=new T.LatheGeometry(Array.from({length:146},(_,i)=>{let u=i/145;return new T.Vector2(u*radius,-6.77*(1-u*u))}),416);
 funnel.rotateX(PI/2);put(disk,funnel,throat,...centre.toArray());
 for(let j=0;j<3;j++){
   let ring=surface(M(0xedb3c3,'晕边 · '+j,.277,.158),'',`
     vec2 delta=W.xy-hole.xy;
     float turn=atan(delta.y,delta.x)+clock*.469;
     float beat=.668+.225*cos(turn*3.+.973)+.085*sin(turn*11.-clock);
     vec3 pearl=mix(aura,vec3(.934,.849,.956),.697);
     outgoingLight=mix(aura*.718,pearl*(.636+.583*beat)*${[1.21,.932,.741][j]},smoothstep(.02,.131,normalize(W-cameraPosition).y));
   `);
   put(disk,new T.TorusGeometry(radius+.074*j,[.039,.017,.011][j],9,594),ring,...centre.toArray())
 }
 // Tapered whirl filaments are independent, closed, three-dimensional ribbons.
 // Four angular velocities prevent the silhouette from behaving like a rigid spinning wheel.
 for(let k=0;k<4;k++){
   const g=H.group('逆光旋臂 · '+(k+1));g.position.copy(centre);g.userData.animated=true;
   const m=surface(M(0xe0b1c9,'流光 '+k,.477,.09),'',`
     float theta=atan(W.y-hole.y,W.x)+clock*1.17;
     float glint=.683+.181*sin(4.*theta)+.136*sin(theta*11.);
     outgoingLight=mix(aura,vec3(.779,.608,.732),.463)*glint;
   `);
   m.transparent=true;m.opacity=[.237,.187,.129,.091][k];m.depthWrite=false;
   for(let i=0;i<23;i++){
     let start=r(0,tau),sweep=r(.526,2.717),rc=radius-r(.227,2.943)*(k+1)/4;
     const wobble=r(.041,.179),curve=[],steps=64;
     let wide=r(.018,.066);
     for(let j=0;j<=steps;j++){
       let u=j/steps,b=start-sweep*u,R=rc-.664*u+wobble*sin(3.1*b+i);
       const z=-6.77*(1-(R/radius)**2)+.142+.031*sin(b*8.);
       curve.push(V(R*cos(b),R*sin(b),z))
     }
     const spline=new T.CatmullRomCurve3(curve);
     const tube=new T.TubeGeometry(spline,steps,wide,5,false),v=tube.attributes.position;
     for(let j=0;j<=steps;j++){
       let u=j/steps,base=spline.getPointAt(u),gain=.003+.997*pow(Math.max(0,sin(PI*u)),.712);
       for(let b=0;b<6;b++){
         const n=j*6+b;
         v.setXYZ(n,mix(base.x,v.getX(n),gain),mix(base.y,v.getY(n),gain),mix(base.z,v.getZ(n),gain))
       }
     }
     put(g,tube,m)
   }
   H.motion.push((t,p)=>{g.rotation.z=-(.214+.107*k)*t-.072*sin(p*tau)})
 }
 const distant=surface(M(0xe2cea9,'星屑',.94),'',`
   float fade=smoothstep(.179,.38,normalize(W-cameraPosition).y);
   float flicker=.818+.136*sin(W.x*4.+W.z*1.7+clock*.923);
   outgoingLight=vec3(.674,.53,.491)*fade*flicker;
 `);
 distant.transparent=true;distant.opacity=.81;distant.depthWrite=false;distant.blending=T.AdditiveBlending;
 for(let i=0;i<2980;i++){
   const z=r(-125,-62),x=r(-.824,.824)*(-z),y=r(.186,.538)*(-z),b=.012+.126*r()**8;
   ball(stars,distant,x,y,z,b,b,b,5)
 }

 {
 const {floor,abs,min,max}=Math;
 const rand=Float32Array.from({length:64**3},()=>r());
 const fade=x=>x*x*(3-2*x),sat=x=>Math.min(1,Math.max(0,x));
 function noise(x,y,z){
   let i=floor(x),j=floor(y),k=floor(z),a=fade(x-i),b=fade(y-j),c=fade(z-k);
   let X=i&63,U=(i+1)&63,Y=(j&63)<<6,V=((j+1)&63)<<6,Z=(k&63)<<12,W=((k+1)&63)<<12;
   return mix(mix(mix(rand[X+Y+Z],rand[U+Y+Z],a),mix(rand[X+V+Z],rand[U+V+Z],a),b),mix(mix(rand[X+Y+W],rand[U+Y+W],a),mix(rand[X+V+W],rand[U+V+W],a),b),c)
 }
 function billow(x,y,z){
   let f=0,amp=.606;
   for(let i=0;i<6;i++){
      f+=amp*(noise(x,y,z)-.5);amp*=.577;
      let u=1.79*x-.77*y+.39*z,v=.863*x+1.76*y-.413*z;z=.62*y+1.926*z;x=u+9.733;y=v+11.13
   }
   return f
 }
 const A=194,B=51,C=53,N=A*B;
 const W=104,D=27,Y=4.7,zc=-33;
 const field=new Float32Array(A*B*C),rgba=new Uint8Array(4*A*B*C);
 const pt=(i,j,k)=>[(i/(A-1)-.5)*W,(j/(B-1)-.5)*Y,(k/(C-1)-.5)*D+zc];
 const toColor=(a,b,s)=>[mix(a[0],b[0],s),mix(a[1],b[1],s),mix(a[2],b[2],s)];
 for(let k=0;k<C;k++)for(let j=0;j<B;j++)for(let i=0;i<A;i++){
   let idx=i+j*A+k*N,x=(i/(A-1)-.5)*W,y=(j/(B-1)-.5)*Y,z=(k/(C-1)-.5)*D;
   let f=billow(x*.188+5.26,y*.927,z*.184+34.4);
   let thick=max(0,1.-(z/12.2)**2);
   let f0=f+.065-.308*(1-thick)-.667*(y*y/3.51)-.147*(.714+.463*cos(x*1.183)+sin(x*3.1)*.211);
   f0=min(f0,.327-abs(z)*.026,.21-(abs(x)-47)*.084,.29-(abs(y)-1.7)*.611);
   field[idx]=f0;
 }
 const late=[.784,.651,.612],dusk=[.274,.228,.374];
 for(let k=0;k<C;k++)for(let j=0;j<B;j++)for(let i=0;i<A;i++){
   let idx=i+j*A+k*N,f=field[idx],[x,y,Z]=pt(i,j,k),z=Z-zc;
   let q=sat((f+.049)*3.6);if(q<.001)continue;
   let cover=0,di=-x*.012,dj=1.51;
   for(let n=1;n<10;n++){
     let u=i+Math.round(di*n),v=j+Math.round(dj*n),w=k-n;
     if(w<0||u<0||v<0||u>=A||v>=B)break;
     cover+=sat((field[u+A*v+N*w]+.027)*3.26)
   }
   let light=exp(-.337*cover),spark=noise(x*.482+8,y*.49,z*.6)*.2;
   let bright=sat(.287+light*.412+.125*y-.018*z+spark*.67);
   let rgb=toColor(dusk,late,bright);
   rgb=toColor(rgb,[.867,.728,.637],sat((bright-.673)*2.53)*light*.84);
   let off=idx*4;rgba[off]=sat(rgb[0])*255;rgba[off+1]=sat(rgb[1])*255;rgba[off+2]=sat(rgb[2])*255;rgba[off+3]=q*255
 }
 const hull=H.group('河面远雾 · 等密度面'),idxs=new Int32Array(field.length).fill(-1);
 const step=[1,A,N],corners=[0,1,A,A+1,N,N+1,N+A,N+A+1],delta=[W/(A-1),Y/(B-1),D/(C-1)];
 const pp=[],cc=[],ff=[];
 for(let k=0;k<C-1;k++)for(let j=0;j<B-1;j++)for(let i=0;i<A-1;i++){
   let p=k*N+j*A+i,mask=0;
   for(let b=0;b<8;b++)if(field[p+corners[b]]>.018)mask|=1<<b;
   if(!mask||mask===255)continue;
   let sum=[0,0,0],hits=0,litidx=p;
   for(let b=0;b<8;b++){
     let ip=p+corners[b],f0=field[ip]-.018;
     if(field[ip]>field[litidx])litidx=ip;
     for(let d=0;d<3;d++){
       if(b&(1<<d))continue;
       let f1=field[ip+step[d]]-.018;
       if((f1>0)===(f0>0))continue;
       let u=f0/(f0-f1);sum[0]+=b&1;sum[1]+=(b>>1)&1;sum[2]+=(b>>2)&1;sum[d]+=u;hits++
     }
   }
   let f=idxs[p]=pp.length/3;pp.push(...pt(i+sum[0]/hits,j+sum[1]/hits,k+sum[2]/hits));pp[pp.length-2]+=.773;
   for(let d=0;d<3;d++)cc.push(pow(rgba[litidx*4+d]/255,2.2));
   for(let d=0;d<3;d++){
      if(((mask&1)>0)===((mask&(1<<(1<<d)))>0))continue;
      let u=step[(d+1)%3],v=step[(d+2)%3],a=idxs[p-u],b=idxs[p-u-v],c=idxs[p-v];
      if(min(a,b,c)<0)continue;
      if(mask&1)ff.push(f,a,b,f,b,c);else ff.push(f,c,b,f,b,a)
   }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setAttribute('color',new T.Float32BufferAttribute(cc,3));g.setIndex(ff);g.computeVertexNormals();
 const vapor=M(0xffffff,'云层',.91);vapor.vertexColors=true;vapor.side=2;put(hull,g,vapor).name='连续云体';
 const map=new T.Data3DTexture(rgba,A,B,C);map.format=T.RGBAFormat;map.type=T.UnsignedByteType;map.minFilter=map.magFilter=T.LinearFilter;map.unpackAlignment=1;map.needsUpdate=true;
 const volume=H.group('云层 · 透射光');volume.userData.omit=true;
 let seconds={value:0};
 const shell=new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,depthTest:false,transparent:true,uniforms:{cloudMap:{value:map},seconds,aura},
   vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
   fragmentShader:`precision highp sampler3D;
   varying vec3 wp;uniform sampler3D cloudMap;uniform float seconds;uniform vec3 aura;
   float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
   void main(){
     vec3 dir=normalize(wp-cameraPosition);
     if(dir.z>=-.001)discard;
     vec3 start=cameraPosition+dir*((-19.5-cameraPosition.z)/dir.z);
     vec3 stepV=dir*(27./(-dir.z*37.));
     float dr=hash(gl_FragCoord.xy);
     vec3 RGB=vec3(0.);float remain=1.;
     for(int i=0;i<37;i++){
       vec3 p=start+stepV*(float(i)+dr);
       p.x-=seconds*(.429+.278*float(i)/37.);
       if(p.y<.018&&dir.y<0.) break;
       vec3 uv=(p-vec3(0.,.773,-33.))/vec3(104.,4.7,27.)+.5;
       if(uv.y<.002||uv.y>.998||uv.x<.001||uv.x>.999)continue;vec4 sampleV=texture(cloudMap,uv);
       if(sampleV.a>.003){
         float silk=texture(cloudMap,fract(uv*4.221+vec3(.31,.27,.17))).a;
         float a=clamp(sampleV.a*(.136+.06*silk),.0,.85);
         RGB+=pow(sampleV.rgb,vec3(2.2))*remain*a*(.91+.19*silk)*(.742+aura*.51);
         remain*=1.-a;
       }
       if(remain<.026)break;
     }
     if(remain>.9999)discard;
     gl_FragColor=vec4(RGB/max(.0001,1.-remain),1.-remain);
   }`
 });
 const box=put(volume,new T.BoxGeometry(W,Y,D),shell,0,.773,zc);box.renderOrder=5;

 H.onMode=()=>{mood.value=+H.night;hull.visible=!H.night;volume.visible=H.night};
 H.motion.push((t,p)=>{seconds.value=t;volume.visible=H.night&&H.camera.position.z>-19.4});
 }
}

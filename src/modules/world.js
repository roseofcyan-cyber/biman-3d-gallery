// S01 / measured composition, single-unit mesh batching and grading inputs
function stage(T){
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(2*Math.atan(.4)*180/Math.PI,16/9,.035,62);
 const clock={value:0},sunlight={value:0},V=(...a)=>new T.Vector3(...a);
 const H={scene,camera,motion:[],group(name){let g=new T.Group();g.name=name;scene.add(g);return g}};
 approach(T,H);buildGate(T,H);buildShrine(T,H);buildTrees(T,H);buildGround(T,H);
 const groups=scene.children.slice(),stats=[];
 let m4=new T.Matrix4(),N=new T.Matrix3(),pt=new T.Vector3(),no=pt.clone(),ink=new T.Color();
 for(let group of groups){
  group.updateMatrixWorld(true);
  let list=new Map(),count=0,tri=0;
  group.traverse(o=>{
   if(!o.isMesh)return;
   const m=o.material,geo=o.geometry,a=geo.attributes;
   count++;tri+=(geo.index?.count||a.position.count)/3;
   if(group.name==='石墙')m.name='stone';
   if(group.name==='门楼'&&o.userData.dynamic)m.name=o.name.includes('铃')?'ribbon':'cloth';
   if(group.name==='石龛'&&!m.name)m.name='oldwood';
   if(!m.name&&group.name==='门楼')m.name='thatch';
   o.castShadow=!o.userData.noShadow;o.receiveShadow=true;
   let w=o;
   while(w&&w!==group){if(w.userData.dynamic)return;w=w.parent}
   if(!geo.attributes.normal)geo.computeVertexNormals();
   const key=[m.name,m.side,m.map?.id??-1,m.roughness<.58?1:0,m.metalness>.2?1:0,m.type,m.transparent,o.castShadow].join('~');
   if(!list.has(key))list.set(key,{meshes:[],n:0,k:0});
   const job=list.get(key);job.meshes.push(o);job.n+=a.position.count;job.k+=geo.index?.count||a.position.count
  });
  stats.push([group.name,count,Math.round(tri)]);
  for(let {meshes,n,k} of list.values()){
    if(meshes.length===1)continue;
    const pos=new Float32Array(n*3),norm=new Float32Array(n*3),color=new Float32Array(n*3),uv=new Float32Array(n*2),ind=new (n>=65535?Uint32Array:Uint16Array)(k);let ix=0,jx=0;
    for(let o of meshes){
     let g=o.geometry,a=g.attributes,m=o.material; m4.copy(group.matrixWorld).invert().multiply(o.matrixWorld);N.getNormalMatrix(m4);
     for(let i=0;i<a.position.count;i++){
       let dst=3*(ix+i);pt.fromBufferAttribute(a.position,i).applyMatrix4(m4).toArray(pos,dst);
       no.fromBufferAttribute(a.normal,i).applyNormalMatrix(N).toArray(norm,dst);
       ink.copy(m.color);if(a.color&&m.vertexColors){ink.r*=a.color.getX(i);ink.g*=a.color.getY(i);ink.b*=a.color.getZ(i)}ink.toArray(color,dst);
       if(a.uv){uv[(ix+i)*2]=a.uv.getX(i);uv[(ix+i)*2+1]=a.uv.getY(i)}
     }
     let flip=m4.determinant()<0;
     for(let i=0;i<(g.index?.count||a.position.count);i++){
       let j=flip?i+2-2*(i%3):i;
       ind[jx++]=ix+(g.index?g.index.getX(j):j);
     }
     ix+=a.position.count;o.removeFromParent()
    }
    let g=new T.BufferGeometry();for(let [key,a,size] of [['position',pos,3],['normal',norm,3],['color',color,3],['uv',uv,2]])g.setAttribute(key,new T.BufferAttribute(a,size));
    g.setIndex(new T.BufferAttribute(ind,1));
    const m=meshes[0].material.clone();m.color.set(0xffffff);m.vertexColors=true;
    let obj=new T.Mesh(g,m);obj.name=group.name+' · '+m.name;obj.receiveShadow=true;obj.castShadow=meshes[0].castShadow;group.add(obj)
  }
 }
 H.stats=stats;H.groups=groups;
 // Paint modulation in object space. A single world-space field binds the unevenness of rock and light.
 const surf=`
 varying vec3 vGarden;
 uniform float isDay;
 float hs(vec2 p){vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float nz(vec2 p){vec2 b=floor(p),a=fract(p);a=a*a*(3.-2.*a);return mix(mix(hs(b),hs(b+vec2(1,0)),a.x),mix(hs(b+vec2(0,1)),hs(b+1.),a.x),a.y);}
 `;
 const mats=new Set();
 scene.traverse(o=>{if(o.isMesh)mats.add(o.material)});
 for(let m of mats){
  let name=m.name,grass=name==='grass',leaf=name==='leaf',wood=['wood','bamboo','bark','oldwood'].includes(name);
  let rough=['stone','path','soil'].includes(name);
  let grain=rough?`
    vec2 P=vGarden.xz+vGarden.y*vec2(.68,.95);
    float f=nz(P*4.1)*.42+nz(P*15.)*.30+nz(P*46.)*.18+nz(P*135.)*.10;
    float grit=nz(P*196.);
    float bank=1.-smoothstep(.25,.48,f+.06*grit);
    diffuseColor.rgb*=mix(vec3(.49,.58,.40),vec3(1.35,1.34,1.28),smoothstep(.14,.89,f))*(.78+.42*grit);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.35,.61,.31),bank*${name==='path'?'.32':'.95'});
    diffuseColor.rgb*=1.-.20*smoothstep(.75,.86,grit);
  `:wood?`
    vec2 g=vec2(vGarden.x+.736*vGarden.z,vGarden.y);
    float gn=nz(g*vec2(54.,6.));
    diffuseColor.rgb*=(.7+.4*gn+.21*nz(g*vec2(152.,10.)+gn*1.7));
   `:name==='cloth'?`
    diffuseColor.rgb*=.958+.095*nz(vGarden.xy*507.);
   `:'';
  let vertexMotion=leaf||grass?`
     float breeze=sin(.95*sTime+vGarden.x*1.42+vGarden.z*1.7)+.28*sin(3.0*sTime+vGarden.z*3.4+vGarden.y*6.);
     transformed.xz+=vec2(.012,.006)*breeze*${grass?'smoothstep(.01,.135,position.y)':'(.22+.78*smoothstep(.0,3.5,vGarden.y))'};
  `:'';
  m.customProgramCacheKey=()=>name+'g1';
  m.onBeforeCompile=s=>{
   s.uniforms.sTime=clock;s.uniforms.isDay=sunlight;
   s.vertexShader='varying vec3 vGarden;uniform float sTime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGarden=(modelMatrix*vec4(position,1.)).xyz;\n'+vertexMotion);
   s.fragmentShader=surf+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+grain)
   .replace('#include <opaque_fragment>',`
     vec3 pw=vGarden;
     float corridor=smoothstep(.0,6.,-pw.z);
     float skyfade=smoothstep(1.,4.7,pw.y);
     float shadowbase=smoothstep(-.03,.38,pw.y);
     vec3 moon=vec3(.016,.026,.053)*(.3+.7*skyfade);
     vec3 haze=mix(moon,vec3(.009,.048,.032),corridor);
     float scatter=smoothstep(5.7,16.,distance(cameraPosition,pw));
     vec3 air=mix(vec3(.003,.005,.008),haze,.22+.78*scatter);
     float fr=max(0.,1.-abs(dot(normal,normalize(vViewPosition))));
     float rad=length((pw-vec3(-1.47,.66,.63))*vec3(.8,1.,.86));
     float vault=smoothstep(-.2,1.75,pw.y);
     vec3 dust=vec3(1.,.75,.20)*(.0018+.015*fr)*min(5.,1./(.098+rad*rad));
     vec3 bounce=vec3(.052,.086,.055)*exp(-1.26*abs(pw.x+.2)-.79*abs(pw.z))*max(0.,1.-pw.y*.40);
     vec3 night=outgoingLight;
     night*=vec3(.95,1.,.96);
     night+=air+(.19+.81*fr)*bounce+dust;
     night=mix(night,haze,scatter*.72);
     night*=.80+.20*shadowbase;
     float lowAir=exp(-.73*pow(length((pw-vec3(-.22,.1,.97))*vec3(.79,.93,1.)),2.));
     night+=vec3(.066,.092,.017)*lowAir;
     float lift=exp(-2.9*length((pw-vec3(1.69,.7,1.))*vec3(.63,1.1,.68)));
     night+=vec3(.031,.042,.027)*lift;
     float groundGlow=exp(-1.8*length((pw-vec3(-1.17,.1,1.4))*vec3(.62,.78,.88)));
     night+=vec3(.083,.107,.013)*groundGlow;
     float floorLight=exp(-.92*pow(length(pw-vec3(-1.15,.08,1.215)),2.));
     night=mix(night,night*vec3(.89,1.05,1.035),max(groundGlow,floorLight));
     night*=1.0-.39*corridor;
     float glade=exp(-2.12*distance(pw.xy,vec2(-1.63,1.94)))*smoothstep(-.15,1.2,-pw.z+.45);
     night+=vec3(.007,.076,.050)*glade;
     night+=vec3(.013,.024,.008)*exp(-1.68*distance(pw.xy,vec2(-.18,.68)))*smoothstep(0.,1.,-pw.z);
     float dapple=nz(pw.xy*4.+pw.z*.7)+.48*nz(pw.xy*11.+pw.z*3.);
     night*=.79+.25*smoothstep(.15,1.135,dapple);
     night+=pow(fr,3.)*vec3(.023,.032,.028)*(.23+.77*smoothstep(.60,1.2,dapple));
     ${name==='stone'?'night*=.37+1.14*smoothstep(.2,1.35,dapple);night+=vec3(.014,.015,.013)*smoothstep(.79,1.14,dapple);':''}
     ${name==='bark'?'night+=smoothstep(.4,1.8,pw.z)*pow(fr,2.)*vec3(.064,.075,.063)*(1.+smoothstep(1.,2.2,pw.y)*.42);':''}
     ${name==='leaf'?'night+=smoothstep(.81,1.3,dapple)*smoothstep(.08,1.,pw.z)*pow(fr,3.5)*vec3(.095,.11,.073);':''}
     ${name==='light'?'night*=.28;':''}
     ${name==='thatch'?'night*=.83;':''}
     ${name==='cloth'?'night*=vec3(.68,.83,1.04);night+=smoothstep(.12,.72,diffuseColor.r)*vec3(.14,.154,.122)*smoothstep(.82,1.16,-pw.x+.49);night+=vec3(.037,.053,.076)*exp(-6.0*distance(pw.xy,vec2(-1.16,1.39)));':''}
     float rightWall=smoothstep(1.,3.2,pw.x)*smoothstep(1.1,2.6,pw.y);
     night+=vec3(.007,.008,.023)*rightWall;
     ${leaf||grass?'night+=diffuseColor.rgb*vec3(1.,.84,.48)*(.13/(.32+rad*rad)+.12*fr);':''}
     ${name==='cloth'?'night=mix(night,vec3(dot(night,vec3(.28,.54,.18)))*vec3(.93,1.,1.025),.43);night+=vec3(.016,.023,.04)*(.20+fr)*(.35+smoothstep(.0,1.4,2.56-pw.y));night*=.55+.28*smoothstep(0.,1.4,2.56-pw.y);':''}
     outgoingLight=mix(night,mix(outgoingLight,vec3(.39,.49,.47),scatter*.52),isDay);
     #include <opaque_fragment>
   `)
  }
 }
 const addLight=(l,x,y,z)=>{scene.add(l);l.position.set(x,y,z);return l};
 const hemi=addLight(new T.HemisphereLight(0xaaccff,0x706b7d,.42),0,6,0);
 const moon=addLight(new T.DirectionalLight(0x8ebaff,.49),4.9,7,-2.8);
 moon.castShadow=true;Object.assign(moon.shadow.camera,{left:-5.1,right:5.1,top:5,bottom:-5,near:.1,far:24});moon.shadow.camera.updateProjectionMatrix();moon.shadow.mapSize.set(2048,2048);moon.shadow.bias=-.00035;moon.shadow.normalBias=.015;
 let lamp=addLight(new T.PointLight(0xffc453,4.8,4.36,1.85),...H.lamp.toArray());
 lamp.castShadow=true;lamp.shadow.mapSize.set(512,512);lamp.shadow.camera.near=.026;lamp.shadow.camera.far=5.;lamp.shadow.camera.updateProjectionMatrix();lamp.shadow.bias=-.0016;lamp.shadow.normalBias=.007;
 const path=addLight(new T.SpotLight(0xfff8aa,10.4,4.7,.84,.69,1.75),.01,1.67,1.28);
 scene.add(path.target);path.target.position.set(-.05,.02,.96);
 const spill=addLight(new T.PointLight(0xffee95,1.91,1.82,2.02),-1.765,.67,.887);
 const garden=addLight(new T.PointLight(0x99c391,1.01,2.96,1.5),-.38,.65,-1.09);
 const blue=addLight(new T.PointLight(0x819eec,1.63,4.4,1.7),2.96,2.37,1.71);
 const shell=addLight(new T.PointLight(0xffedc1,.57,2.18,1.7),1.96,.8,1.635);
 const lower=addLight(new T.PointLight(0xfff49d,1.33,1.6,1.81),-1.26,.24,1.78);
 const behind=addLight(new T.PointLight(0xffec9a,.84,1.36,1.76),-1.125,.592,-.31);
 const western=addLight(new T.PointLight(0xafd7d8,.58,1.94,1.96),-1.353,2.10,.462);
 const right=addLight(new T.PointLight(0xf9fac5,1.30,1.42,1.8),.385,.39,.291);
 const foot=addLight(new T.PointLight(0xffef99,1.06,1.67,1.78),-1.51,.61,.419);
 foot.castShadow=true;foot.shadow.mapSize.set(512,512);foot.shadow.camera.near=.034;foot.shadow.camera.far=3;foot.shadow.camera.updateProjectionMatrix();foot.shadow.normalBias=.006;foot.shadow.bias=-.0013;
 const paper=Array.from(mats).find(m=>m.name==='light');
 H.mode=(mode)=>{
   let d=mode==='日照'||mode==='素模';
   sunlight.value=+d;paper.emissive.setRGB(...(d?[0,0,0]:[6.7,4.84,1.82]));paper.color.set(d?0xa3a49b:0xffd57f);
   scene.background=new T.Color(d?0xc6d6cf:0x102b25);
   hemi.intensity=d?2.18:.30;moon.intensity=d?2.75:.48;moon.color.set(d?0xffefbd:0x789cfa);
   for(let l of [lamp,path,spill,garden,blue,shell,lower,behind,western,right,foot])l.visible=!d;
   scene.overrideMaterial=mode==='素模'?(H.clay??=new T.MeshStandardMaterial({color:0xbeb9ae,roughness:.93,side:T.DoubleSide})):null;
   H.night=!d
 };
 H.mode('夜景');
 H.tick=t=>{clock.value=t;for(let f of H.motion)f(t);lamp.intensity=.37+.037*Math.sin(3.1*t)+.016*Math.sin(7.1*t)};
 H.frame=f=>{
   let p=f/181;let s=p*p*(3-2*p);
   camera.position.set(-.053*s,1.600-.063*s,5.4-.69*s);
   camera.lookAt(-.103*s,1.65-.201*s,0);
   H.tick(f/30)
 };
 H.frame(0);
 return H
}
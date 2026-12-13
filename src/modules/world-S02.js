// S02 / measured composition, single-unit mesh batching and grading inputs
function stage(T){
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(2*Math.atan(.432)*180/Math.PI,16/9,.035,62);
 const clock={value:0},sunlight={value:0},V=(...a)=>new T.Vector3(...a);
 const H={scene,camera,motion:[],group(name){let g=new T.Group();g.name=name;scene.add(g);return g}};
 buildRooms(T,H);buildGallery(T,H);buildObjects(T,H);buildGarden(T,H);buildLeaves(T,H);
 const groups=scene.children.slice(),stats=[];
 let m4=new T.Matrix4(),N=new T.Matrix3(),pt=new T.Vector3(),no=pt.clone(),ink=new T.Color();
 for(let group of groups){
  group.updateMatrixWorld(true);
  let list=new Map(),count=0,tri=0;
  group.traverse(o=>{
   if(!o.isMesh)return;
   const m=o.material,geo=o.geometry,a=geo.attributes;
   count++;tri+=(geo.index?.count||a.position.count)/3;
   o.castShadow=!o.userData.noShadow&&m.name!=='andle'&&m.name!=='ceilingGlow';o.receiveShadow=true;
   let w=o;
   while(w&&w!==group){if(w.userData.dynamic)return;w=w.parent}
   if(!geo.attributes.normal)geo.computeVertexNormals();
   const key=[m.name,m.side,m.map?.id??-1,m.roughness,m.metalness,m.emissive?.getHex(),m.emissiveIntensity,m.type,m.transparent,o.castShadow].join('~');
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
 uniform float isDay,sTime;
 float hs(vec2 p){vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float nz(vec2 p){vec2 b=floor(p),a=fract(p);a=a*a*(3.-2.*a);return mix(mix(hs(b),hs(b+vec2(1,0)),a.x),mix(hs(b+vec2(0,1)),hs(b+1.),a.x),a.y);}
 float stoneNoise(vec3 p){
    float a=floor(p.z),f=fract(p.z);f=f*f*(3.-2.*f);
    return mix(nz(p.xy+mod(a,223.)*vec2(12.615,44.273)),nz(p.xy+mod(a+1.,223.)*vec2(12.615,44.273)),f);
 }
 `;
 const mats=new Set();
 scene.traverse(o=>{if(o.isMesh)mats.add(o.material)});
 for(let m of mats){
  let name=m.name,grass=name==='grass',leaf=['leaf','fern'].includes(name),wood=['wood','bamboo','bark','oldwood','joinery'].includes(name);
  let rough=['stone','path','soil','schist','rock','gravel'].includes(name);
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
   `:name==='ribbon'?`
    diffuseColor.rgb*=.958+.095*nz(vGarden.xy*507.);
   `:'';
  let vertexMotion=leaf||grass?`
     float breeze=sin(.95*sTime+vGarden.x*1.42+vGarden.z*1.7)+.28*sin(3.0*sTime+vGarden.z*3.4+vGarden.y*6.);
     transformed.xz+=vec2(.006,.003)*breeze*${grass?'smoothstep(.01,.135,position.y)':'(.22+.78*smoothstep(.0,3.5,vGarden.y))'};
  `:'';
  m.customProgramCacheKey=()=>name+'g1';
  m.onBeforeCompile=s=>{
   s.uniforms.sTime=clock;s.uniforms.isDay=sunlight;
   s.vertexShader='varying vec3 vGarden;uniform float sTime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGarden=(modelMatrix*vec4(position,1.)).xyz;\n'+vertexMotion);
   s.fragmentShader=surf+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+grain)
   .replace('#include <opaque_fragment>',`
     vec3 pw=vGarden;
     float fr=1.-abs(dot(normal,normalize(vViewPosition)));
     float rayZ=distance(pw,cameraPosition);
     float scatter=smoothstep(3.1,10.7,rayZ);
     float pool=smoothstep(-1.83,.84,pw.x)*smoothstep(-4.9,-2.67,pw.z)*(1.-smoothstep(.12,1.43,pw.y));
     float tint=smoothstep(-2.91,-1.22,pw.x);
     vec3 air=vec3(.0022,.0031,.0059)+vec3(.0007,.001,.0045)*tint+.003*scatter;
     vec3 base=outgoingLight;
     float lit=pow(clamp(fr,0.,1.),2.6);
     float n=nz(pw.xy*3.77+pw.z*2.13)+.51*nz(pw.xz*19.4+pw.y*8.86);
     vec3 night=base*(.86+.18*smoothstep(.40,1.2,n))+air;
     night+=pool*vec3(.005,.021,.051);
     night+=vec3(.007,.009,.016)*lit*(.31+.69*smoothstep(.42,1.23,n));
     night+=smoothstep(.91,2.82,pw.x)*vec3(.0027,.0042,.0086);
     float warm=exp(-2.8*distance(pw,vec3(-1.68,.37,-3.456)));
     float midGlow=exp(-3.8*distance(pw,vec3(.28,.598,-4.10)));
     night+=vec3(.007,.01,.032)*midGlow;
     night+=vec3(.063,.033,.007)*warm;
     ${name==='bronze'?'night+=vec3(.054,.039,.022)*(.43+fr);':''}
     ${name==='stone'||name==='path'?'night+=vec3(.012,.02,.036)*smoothstep(-4.18,-2.37,pw.z);':''}
     ${name==='piercedMetal'?'night*=.18;night+=vec3(.107,.058,.036)*smoothstep(.13,.92,n);':''}
     ${name==='ceramic'?'night*=1.-.44*smoothstep(.16,.45,max(night.x,night.y));':''}
     ${name==='streamer'||name==='glaze'?'night+=vec3(.037,.051,.063)*(.51+fr);':''}
     ${name==='schist'?`
       vec3 cell=pw*vec3(19.,23.,17.);
       float curve=stoneNoise(cell*1.18);
       float pat=stoneNoise(cell*1.68+curve*.37)*.49+stoneNoise(cell*.73)*.24+curve*.27;
       float grain=stoneNoise(cell*4.57);
       float flecks=smoothstep(.527,.83,pat*.81+.19*grain)*(.51+.49*grain);
       float intensity=(flecks*.89+1.06*pow(flecks,2.))*smoothstep(.018,.39,pw.y)*(1.-smoothstep(.62,1.05,pw.y))*(.94+.15*sin(sTime*2.18+cell.x*.62+cell.y*.29));
       night+=intensity*vec3(.079,.109,.72);
       night+=pow(intensity,3.)*vec3(.68,.99,1.47);
       night+=vec3(.004,.006,.018)*smoothstep(.75,1.13,n)+vec3(.004,.004,.046)*smoothstep(.36,.69,pat);
     `:''}
     ${leaf||grass?`
       night*=vec3(.82,.74,.95);
       night+=lit*vec3(.009,.019,.058)*(.13+.68*pool)*smoothstep(.54,1.17,n);
       night+=vec3(.003,.004,.012)*smoothstep(1.5,2.89,pw.y);
     `:''}
     ${name==='ceramic'?`
       night*=vec3(.49,.59,.60);night-=pool*vec3(.0015,.009,.021);
       night+=vec3(.012,.012,.016)*lit;
       night+=diffuseColor.rgb*.11*exp(-4.*distance(pw,vec3(.601,.76,-3.08)));
     `:''}
     ${name==='ribbon'?`
       night+=vec3(.31,.116,.098)*(.29+.94*diffuseColor.r)*(.63+.52*fr)*smoothstep(1.27,1.99,pw.y);
     `:''}
     ${name==='water'?`
       float r=length(pw.xz-vec2(-2.383,-4.112));
       float wave=sin(183.*r-sTime*9.4)*exp(-10.*r);
       night+=vec3(.25,.22,.12)*max(0.,wave)*.8;
     `:''}
     ${name==='path'?'night+=vec3(.0036,.0082,.026)*(.19+.81*tint);':''}
     ${name==='rock'?'night+=vec3(.006,.006,.014)*(.35+fr);':''}
     ${name==='ceilingGlow'?'night*=1.89;':''}
     ${name==='bamboo'||name==='screenTwine'?'night=mix(night,night*vec3(.33,.49,.74),smoothstep(1.28,1.88,pw.y));':''}
     ${name==='leaf'||name==='grass'||name==='fern'?'night*=vec3(.61,.63,.94);night+=lit*vec3(.004,.007,.026);':''}
     ${name==='stone'||name==='gravel'?'night*=vec3(1.,.78,.95);night+=vec3(.049,.036,.042)*smoothstep(.58,1.23,n);':''}
     ${name==='washi'?'night*=mix(vec3(.38,.28,.29),vec3(1.02,1.05,1.),exp(-.78*distance(pw.y,1.33)));':''}
     ${name==='path'?'night+=vec3(.004,.008,.019)*smoothstep(.78,1.18,n);':''}
     ${name==='rock'?'night+=vec3(.057,.035,.019)*smoothstep(.18,.88,pw.y)*(1.-smoothstep(-4.26,-3.75,pw.z))*smoothstep(-5.69,-4.8,pw.z);':''}
     night=mix(night,vec3(.0036,.0048,.011),.44*scatter);
     outgoingLight=mix(max(night,vec3(.0001)),mix(base,vec3(.37,.43,.46),.267*scatter),isDay);
     #include <opaque_fragment>
   `)
  }
 }
 const light=(l,x,y,z)=>{scene.add(l);l.position.set(x,y,z);return l},list=[];
 const hemi=light(new T.HemisphereLight(0xb7c5ff,0x99809a,.28),0,6,0);
 let moon=light(new T.DirectionalLight(0x7aa6ff,.49),1.81,7.41,-1.27);
 moon.target.position.set(-.6,0,-4.48);scene.add(moon.target);moon.castShadow=true;
 Object.assign(moon.shadow.camera,{left:-5.7,right:5.7,top:4,bottom:-4,near:.1,far:22});moon.shadow.camera.updateProjectionMatrix();moon.shadow.mapSize.set(2048,2048);moon.shadow.bias=-.00021;moon.shadow.normalBias=.0082;
 const point=(hex,intensity,d,x,y,z,decay=1.79)=>{
    let p=light(new T.PointLight(hex,intensity,d,decay),x,y,z);list.push(p);return p
 };
 const L=H.ceilingLights;
 for(let i=0;i<3;i++)point(0xffa86e,[.386,.206,.132][i],1.98,L[i].x,L[i].y+.012,L[i].z);
 point(0xffb271,1.36,2.5,-1.02,.64,-1.427);
 point(0xffad66,.83,1.86,-2.718,.465,-3.734);
 point(0xffdc9a,.121,1.54,-2.066,.975,-4.012);
 point(0xffeb9d,.109,1.0,-2.39,1.385,-5.934);
 point(0xffdc99,.49,2.75,-4.753,1.55,-5.49);
 point(0xffc482,2.11,2.52,1.266,.75,-4.924);
 point(0x849be3,.42,2.96,1.66,1.933,-2.925);
 point(0xc0ceff,.847,3.05,-.35,1.61,-2.68);
 point(0xffd999,.412,1.53,.105,.94,-3.332);
 point(0x9378ff,.092,1.29,.27,.59,-3.68);
 point(0x3d77dc,1.04,2.9,.67,.604,-1.74);
 point(0xffbd78,.612,1.49,-1.739,.589,-3.28);
 point(0xb6a1dd,.37,1.79,2.528,1.29,-3.372);
 const emitted=[];for(let m of mats)if(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>0)emitted.push([m,m.emissiveIntensity]);
 H.lamp=V(-2.04,.975,-4.232);
 H.mode=mode=>{
   let d=mode!=='夜景';sunlight.value=+d;
   hemi.intensity=d?2.36:.287;moon.intensity=d?3.6:.463;moon.color.set(d?0xfff2c2:0x7396f6);
   scene.background=new T.Color(d?0xe2efa9:0x182138);
   for(let l of list)l.visible=!d;
   for(let [m,level] of emitted)m.emissiveIntensity=d?.016:level;
   scene.overrideMaterial=mode==='素模'?(H.clay??=new T.MeshStandardMaterial({color:0xc4bfb5,roughness:.92,side:T.DoubleSide})):null;
   H.night=!d;
 };
 H.mode('夜景');
 H.tick=t=>{clock.value=t;for(let fn of H.motion)fn(t)};
 H.frame=f=>{
   let p=f/158,s=p*p*(3-2*p),t=f/30;
   camera.zoom=1.202;camera.updateProjectionMatrix();camera.position.set(-.302+.987*s,1.669-.043*s,-.181+.324*s);
   camera.lookAt(-.823+1.251*s,1.544+.015*s,-4.38);
   H.focus=1.82+3.57*s;H.aperture=.00181;
   H.tick(t)
 };
 H.match=()=>{camera.zoom=1;camera.updateProjectionMatrix();camera.position.set(0,1.6,0);camera.lookAt(0,1.1,-5);H.focus=4;H.aperture=0};
 H.frame(0);
 return H
}
// S03 / measured composition, single-unit mesh batching and grading inputs
function stage(T){
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(2*Math.atan(360/780)*180/Math.PI,16/9,.035,62);
 const clock={value:0},sunlight={value:0},V=(...a)=>new T.Vector3(...a);
 const H={scene,camera,motion:[],casters:[],group(name){let g=new T.Group();g.name=name;scene.add(g);return g}};
 buildRoom(T,H);buildFurniture(T,H);
 if(typeof buildDetails==='function')buildDetails(T,H);
 if(typeof buildCollection==='function')buildCollection(T,H);
 if(typeof buildDolls==='function')buildDolls(T,H);
 if(typeof buildOrnaments==='function')buildOrnaments(T,H);
 const groups=scene.children.slice(),stats=[];
 let m4=new T.Matrix4(),N=new T.Matrix3(),pt=new T.Vector3(),no=pt.clone(),ink=new T.Color();
 for(let group of groups){
  group.updateMatrixWorld(true);
  let list=new Map(),count=0,tri=0;
  group.traverse(o=>{
   if(!o.isMesh)return;
   const m=o.material,geo=o.geometry,a=geo.attributes;
   if(!m.color)throw Error('Unexpected material in '+group.name+' '+m+' at '+o.position.toArray());count++;tri+=(geo.index?.count||a.position.count)/3;
   o.castShadow=!group.name.endsWith('室内轻摆 1')&&!o.userData.noShadow&&!['lampSilk','paperLamp','lampFrame','tassel','miniFrame'].includes(m.name);o.receiveShadow=true;
   let w=o;
   while(w){if(w.userData.dynamic)return;w=w.parent}
   if(!geo.attributes.normal)geo.computeVertexNormals();
   const key=[m.name,m.side,m.map?.id??-1,m.roughness,m.metalness,m.emissive?.getHex(),m.emissiveIntensity,m.type,m.transparent,m.opacity,m.alphaTest,o.castShadow].join('~');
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
 const occluders={value:H.casters.map(()=>new T.Vector3())};
 const surf=`
 varying vec3 vRoom;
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
   let name=m.name,wood=['timber','cedar','case','tableEdge','chest','table'].includes(name);
   let grain=wood?`
     vec2 a=vRoom.xz*mat2(.936,-.352,.352,.936)+vRoom.y*vec2(.6,.87);
     a.y+=.023*nz(a*4.)+.017*nz(a*1.9)+.006*cos(19.*a.x+a.y*7.);
     float f=nz(a*vec2(5.,163.))+.37*nz(a*vec2(25.,347.));
     diffuseColor.rgb*=.833+f*.25;
     diffuseColor.rgb*=.94+.147*nz(vRoom.xz*vec2(1.7,8.)+vRoom.y*3.67);
   `:['tatami','cotton','silk','kimono','velvet','plaster'].includes(name)?`
     diffuseColor.rgb*=.91+.091*nz(vRoom.xz*10.+vRoom.y*31.)+.104*hs(floor(vRoom.xy*1014.+vRoom.z*707.));
   `:'';
   m.customProgramCacheKey=()=>name+'r3';
   m.onBeforeCompile=s=>{
     s.uniforms.sTime=clock;if(name==='table')s.uniforms.occluders=occluders;s.uniforms.isDay=sunlight;
     s.vertexShader='varying vec3 vRoom;uniform float sTime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRoom=(modelMatrix*vec4(position,1.)).xyz;');
     s.fragmentShader=(name==='table'?'uniform vec3 occluders[12];':'')+surf+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+grain)
     .replace('#include <opaque_fragment>',`
        vec3 p=vRoom,al=diffuseColor.rgb;
        float distanceToEye=distance(p,cameraPosition);
        float rim=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
        float height=smoothstep(.14,2.55,p.y);
        float nearby=1.-smoothstep(2.,4.4,-p.z);
        float rear=smoothstep(4.1,6.7,-p.z);
        float dust=nz(p.xy*2.75+p.z*1.43)*.6+nz(p.xz*9.68+p.y*4.03)*.4;
        vec3 lit=outgoingLight*(.916+.158*dust);
        vec3 mist=vec3(.0054,.0079,.016)+nearby*vec3(.0027,.0044,.0071);
        vec3 bounced=al*(vec3(.049,.034,.031)+vec3(.046,.044,.044)*(1.-height));
        vec3 night=lit+mist+bounced;
        night+=vec3(.023,.016,.019)*rim*rim*(.35+dust);
        night+=vec3(.13,.064,.022)*exp(-3.5*distance(p,vec3(1.21,.29,-3.895)));
        night+=vec3(.034,.021,.009)*exp(-1.72*distance(p,vec3(-.03,1.63,-4.21)));
        night+=vec3(.021,.017,.012)*rear*(.4+.6*height);
        ${name==='table'?`
          vec3 up=vec3(0.,1.,0.),v=normalize(cameraPosition-p);
          float gl=pow(clamp(dot(reflect(-v,up),normalize(vec3(.341,1.21,-4.476)-p)),0.,1.),24.);
          float pat=1.+.2*(nz(p.xz*vec2(13.,152.))-.5);
          float top=smoothstep(.34,.355,p.y);
          vec2 d=(p.xz-vec2(-.154,-3.63));
          float sun=exp(-dot(d-vec2(.211,.281),d-vec2(.211,.281))*66.);
          night+=vec3(.17,.10,.057)*top*(.5+gl)*pat;
          night+=vec3(1.13,.888,.469)*pow(sun,2.11)*top*pat;
          night+=vec3(.11,.063,.027)*exp(-9.*abs(d.x+.419))*top;
          float beadShadow=0.;
          for(int i=0;i<12;i++){
             vec3 q=occluders[i];
             float r2=dot(q.xy-p.xz,q.xy-p.xz)/max(.00001,q.z*q.z);
             beadShadow+=exp(-.69*r2);
          }
          night*=1.-vec3(.473,.495,.391)*top*(1.-exp(-.72*beadShadow));
        `:''}
        ${name==='tatami'||name==='hem'?`
          vec2 center=p.xz-vec2(-.155,-3.70);
          float under=1.-smoothstep(.57,.826,length(center*vec2(.96,1.07)));
          night+=vec3(.118,.077,.029)*exp(-.739*dot(center,center))*(1.-under);
          night=mix(night,night*vec3(.34,.39,.59)+vec3(.013,.014,.032),under);
        `:''}
        ${name==='dollSkin'?'night=night*.76+vec3(.028,.012,.016);':''}
        ${name==='dollHair'?'night+=vec3(.008,.002,.008)*(.6+rim);':''}
        ${['temari','goldThread','silkCord','silkTie','kimono','hangingSilk'].includes(name)?'night+=al*vec3(.16,.131,.116)*(.63+.66*rim);':''}
        ${name==='washi'?'night*=.68+.23*smoothstep(.19,1.4,p.y);':''}
        ${name==='lampSilk'?'night+=vec3(.5,.451,.199);':''}
        ${name==='lampFrame'?'night+=vec3(.148,.092,.035);':''}
        ${name==='tassel'?'night+=al*.29+vec3(.053,.012,.032);':''}
        float cool=smoothstep(1.2,2.8,p.y);
        float side=smoothstep(1.21,2.4,abs(p.x));
        float nearFloor=(1.-smoothstep(.14,.61,p.y))*(1.-smoothstep(3.1,5.43,-p.z));
        float shade=1.-smoothstep(.021,.299,night.x);
        float falls=(.46*smoothstep(1.96,3.15,p.y)+.34*rear+.349*side);
        night*=mix(vec3(.951,1.011,1.12),vec3(.55,.715,.928),shade*.78);
        night*=1.-clamp(falls,.0,.685)*(.97-.6*smoothstep(.079,.42,night.x));
        night+=shade*vec3(.0007,.005,.008)+.004*side;
        night+=nearFloor*vec3(.017,.012,.018);
        ${name==='table'?'night=night*vec3(1.036,.992,.936)+vec3(.056,.019,.018)*smoothstep(.349,.355,p.y);':''}
        ${name==='tatami'?'night*=vec3(1.01,.899,.802);night+=vec3(.209,.124,.039)*exp(-.6*length(p.xz-vec2(-.089,-3.307)));':''}
        ${name==='washi'?'night*=vec3(.969,1.045,1.01);night+=vec3(.017,.026,.037);':''}
        ${name==='paperLamp'?'night+=vec3(.113,.139,.124);':''}
        ${name==='paperFold'?'night+=al*vec3(.33,.27,.22);':''}
        ${name==='tassel'?'night=min(night*.34,vec3(.205,.079,.163));':''}
        ${name==='cedar'?'night*=.63;':''}
        ${['tatami','hem'].includes(name)?`
           vec2 zone=p.xz-vec2(-.154,-3.621);
           float a=1.-smoothstep(.483,.767,length(zone*vec2(.93,1.13)));
           night=mix(night,night*vec3(.22,.299,.49)+vec3(.008,.014,.027),a*.973);
           vec2 kn=mat2(.922,-.387,.387,.922)*(p.xz-vec2(-1.118,-3.68));
           vec2 kl=mat2(.922,-.387,.387,.922)*(p.xz-vec2(.858,-3.222));
           float pillow=min(max(abs(kl.x),abs(kl.y)),max(abs(kn.x),abs(kn.y)));
           night*=.46+.54*smoothstep(.28,.394,pillow);
           night*=1.-.652*smoothstep(.99,1.87,abs(p.x))*(1.-.54*smoothstep(3.25,5.79,-p.z));
           night+=vec3(.039,.018,.008)*exp(-5.*distance(p.xz,vec2(-1.1,-3.097)));
        `:''}
        ${name==='cotton'?'night*=vec3(.97,1.18,.958);night+=vec3(.043,.073,.031);':''}
        ${['case','chest'].includes(name)?'night+=vec3(.016,.005,.002)+vec3(.038,.039,.062)*(1.-height);':''}
        ${name==='temari'?'night*=.95-.24*(1.-smoothstep(.26,.76,abs(p.x)));':''}
        ${name==='silkCord'?'night*=.71;':''}
        ${name==='lampFrame'?'night*=.68;':''}
        ${name==='lampSilk'?'night*=vec3(1.,1.079,1.01);':''}
        ${name==='tableEdge'?'night+=vec3(.004,.006,.011)+vec3(.069,.045,.022)*pow(rim,1.3);night*=vec3(.843,.95,.955);':''}
        night=mix(night,vec3(.032,.023,.024),smoothstep(4.8,8.21,distanceToEye)*.16);
        outgoingLight=mix(max(night,vec3(.0001)),outgoingLight+vec3(.012,.014,.02)+al*.19,isDay);
        #include <opaque_fragment>
     `)
   }
 }
 // One shadow casting key below the lamp, plus bounced light from the paper and floor.
 const lamps=[],light=(l,x,y,z)=>{scene.add(l);l.position.set(x,y,z);return l};
 const hemi=light(new T.HemisphereLight(0xcfd9fa,0x8aa4e8,.45),0,5,0);
 const point=(c,intensity,range,...p)=>{let l=light(new T.PointLight(c,intensity,range,1.78),...p);lamps.push(l);return l};
 let key=light(new T.SpotLight(0xffeed0,6.61,5.7,1.29,.81,1.86),-.113,2.174,-3.022);
 key.target.position.set(-.013,0,-3.854);scene.add(key.target);
 key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.near=.14;key.shadow.camera.far=6;key.shadow.bias=-.00023;key.shadow.normalBias=.004;key.shadow.focus=.76;key.shadow.radius=3;
 point(0xffeeb4,.133,2.14,-.087,2.408,-3.026);
 point(0xffbc68,1.05,1.93,1.206,.31,-3.89);
 point(0xffb657,.51,1.47,1.283,.49,-4.029);
 point(0xffb279,.64,1.98,-1.08,.558,-6.25);
 point(0xffddc5,.81,3.12,-.649,1.775,-5.42);
 point(0xffdfbc,.41,2.44,1.31,1.731,-4.075);
 point(0xc0dbff,.56,3.57,.924,2.142,-3.045);
 point(0xffc085,.92,2.39,1.428,.938,-3.15);
 point(0xffd4a2,.27,2.54,-1.776,1.297,-4.085);
 point(0x93b6ff,1.05,3.06,-1.032,.602,-2.21);
 point(0xffcd86,.073,1.95,.138,.41,-4.55);
 const sun=light(new T.DirectionalLight(0xffeed4,1.86),-4.2,3.21,-3.15);sun.target.position.set(.1,0,-4.31);scene.add(sun.target);
 const emit=[];for(let m of mats)if(m.emissive&&m.emissive.getHex())emit.push([m,m.emissiveIntensity]);
 H.mode=mode=>{
   let day=mode!=='夜景';sunlight.value=+day;H.night=!day;
   hemi.intensity=day?1.78:.475;sun.visible=day;
   key.intensity=day?2.08:7.83;
   scene.background=new T.Color(day?0xd9d6cc:0x151722);
   for(let p of lamps)p.visible=!day;
   for(let [m,k] of emit)m.emissiveIntensity=day?(m.name==='washi'?5.51:.062):k;
   scene.overrideMaterial=mode==='素模'?(H.clay??=new T.MeshStandardMaterial({color:0xc9c4bc,roughness:.895,side:T.DoubleSide})):null
 };
 H.mode('夜景');
 // Finite lantern area softens each bead's penumbra on the low table.
 H.tick=t=>{
   clock.value=t;for(let fn of H.motion)fn(t);
   H.casters.forEach(({group,local,radius},i)=>{
     const p=local.clone().applyQuaternion(group.quaternion).add(group.position),l=key.position;
     const factor=(l.y-.355)/Math.max(.01,l.y-p.y);
     occluders.value[i].set(l.x+(p.x-l.x)*factor,l.z+(p.z-l.z)*factor,Math.hypot(radius*factor,.046*(factor-1)))
   })
 };
 H.match=()=>{camera.zoom=1;camera.updateProjectionMatrix();camera.position.set(0,1.22,0);camera.lookAt(0,1.22,-5);H.focus=4;H.aperture=0};
 H.frame=f=>{
   const p=f/173,t=f/30,s=p*p*(3-2*p),ease=a=>{a=Math.max(0,Math.min(1,a));return a*a*(3-2*a)};
   let lift=ease((p-.44)/.56),x=-.178+.23*s,y=.856+.41*s,z=-1.444+1.50*s;
   camera.zoom=1.122;camera.updateProjectionMatrix();camera.position.set(x,y,z);
   camera.lookAt(x-.871*(1-s)-.047*s,y-.791+.918*lift,z-4.52);
   H.focus=2.11+1.33*s-.12*lift;H.aperture=.0094+.003*lift;
   H.tick(t)
 };
 H.frame(0);return H
}

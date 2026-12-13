function stage(T){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,16/9,.015,400);
 const groups=[],stats=[],H={scene,camera,groups,stats,meta:META,near:.015,far:400,shadow:false,roll:0,aim:new T.Vector3(),motion:[],views:[],exposure:1,bloom:.19,aperture:.0024,saturation:1.048,fade:1,vignette:.255,ao:1,tint:[1,1,1],paper:false};
 H.group=name=>{let g=new T.Group();g.name=name;groups.push(g);scene.add(g);return g};
 const K=workshop(T,H);K.seed(7953+META.id*637);
 makeShot(T,H,K,META.id);
 const free=scene.children.filter(o=>o.isMesh);
 if(free.length)H.group('细部').add(...free);
 for(let g of scene.children)if(g.isGroup&&!groups.includes(g))groups.push(g);

 let m4=new T.Matrix4(),N=new T.Matrix3(),pt=new T.Vector3(),no=pt.clone(),ink=new T.Color();
 for(let group of groups){
  group.updateMatrixWorld(true);
  let list=new Map(),count=0,tri=0;
  group.traverse(o=>{
   if(!o.isMesh)return;
   const m=o.material,geo=o.geometry,a=geo.attributes;
   count++;tri+=(geo.index?.count||a.position.count)/3;
   o.castShadow=H.shadow&&!o.userData.noShadow&&!m.transparent&&m.name!=='innerLight';o.receiveShadow=true;if(!m.color||o.isInstancedMesh||m.isShaderMaterial||Object.keys(a).some(k=>!['position','normal','uv','color'].includes(k)))return;
   let w=o;
   while(w){if(w.userData.dynamic)return;w=w.parent}
   if(!geo.attributes.normal)geo.computeVertexNormals();
   const key=[m.name,m.side,m.map?.id??-1,m.roughness,m.metalness,m.emissive?.getHex(),m.emissiveIntensity,m.type,m.transparent,m.opacity,m.alphaTest,o.castShadow,m.normalMap?.id||0,m.bumpMap?.id||0,m.depthWrite,m.blending,m.flatShading,m.wireframe,m.vertexColors,m.emissiveMap?.id||0,m.customProgramCacheKey()].join('~');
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
    const src=meshes[0].material,m=src.clone();m.onBeforeCompile=src.onBeforeCompile;if(Object.prototype.hasOwnProperty.call(src,'customProgramCacheKey'))m.customProgramCacheKey=src.customProgramCacheKey;m.color.set(0xffffff);m.vertexColors=true;
    let obj=new T.Mesh(g,m);obj.name=group.name+' · '+m.name;obj.receiveShadow=true;obj.castShadow=meshes[0].castShadow;group.add(obj)
  }
 }
 H.stats=stats;H.groups=groups;

 const baseBg=scene.background,baseFog=scene.fog;
 const bounce=new T.HemisphereLight(0xfcf3df,0x9babae,1.74),main=new T.DirectionalLight(0xffeee4,1.41);
 scene.add(bounce,main);main.position.set(3,6,5);
 const originals=[],bright=[];scene.traverse(o=>{
    if(o.isLight&&o!==bounce&&o!==main)originals.push([o,o.visible]);
    if(o.isMesh&&o.material.emissive?.getHex()&&!bright.some(([m])=>m===o.material))bright.push([o.material,o.material.emissiveIntensity]);
 });
 H.mode=mode=>{
   const art=mode==='原作光色'||mode==='夜景';H.night=art;H.clayMode=mode==='素模';
   bounce.visible=main.visible=!art;
   for(let [o,vis] of originals)o.visible=art&&vis;
   for(let [m,i] of bright)m.emissiveIntensity=art?i:.045;
   scene.overrideMaterial=H.clayMode?(H.clay??=new T.MeshStandardMaterial({color:0xc8c3b8,roughness:.82,side:2})):null;
   scene.background=art?baseBg:new T.Color(0x617388);scene.fog=art?baseFog:null;
   if(H.onMode)H.onMode(mode)
 };
 H.frame=f=>{
   let p=f/Math.max(1,META.n-1),t=f/30;H.p=p;H.t=t;H.custom=false;
   H.pose(p,t);H.tick(t);
   H.kaleido=META.optics?.[f]||[0,0,0];H.fade=META.fade?.[f]??1;
 };
 H.tick=t=>{for(let fn of H.motion)fn(t,H.p)};
 H.inspect=(from,to,fov=42,roll=0)=>{K.cam(from,to,fov,roll);H.custom=true};
 H.inspectState=()=>{H.custom=true;H.camera.near=Math.min(H.near,Math.max(.0002,H.aim.distanceTo(camera.position)*.001));camera.updateProjectionMatrix()};
 H.mode('原作光色');H.frame(0);return H
}

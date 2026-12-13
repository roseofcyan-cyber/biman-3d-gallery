async function exportGeometry(H) {
 const gltf={asset:{version:'2.0',generator:'Three r160 / 3D cinematography'},scene:0,scenes:[{name:META.title,nodes:[]}],nodes:[],meshes:[],materials:[],textures:[],images:[],samplers:[],accessors:[],bufferViews:[],buffers:[]};
 const chunks=[],textures=new Map(),materials=new Map();let size=0,triangles=0;
 function bytes(v,target){
   let id=gltf.bufferViews.length;
   gltf.bufferViews.push({buffer:0,byteLength:v.byteLength,byteOffset:size,target});
   chunks.push(v);size+=v.byteLength;
   if(size%4){let n=4-size%4;chunks.push(new Uint8Array(n));size+=n}return id
 }
 function attribute(src,type,tgt,range=false){
   let n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[type],ct=src instanceof Float32Array?5126:src instanceof Uint32Array?5125:5123;
   let acc={bufferView:bytes(src,tgt),componentType:ct,count:src.length/n,type};
   if(range){
     let min=Array(n).fill(Infinity),max=Array(n).fill(-Infinity);
     for(let i=0;i<src.length;i++){let k=i%n;min[k]=Math.min(min[k],src[i]);max[k]=Math.max(max[k],src[i])}
     acc.min=min;acc.max=max
   }
   return gltf.accessors.push(acc)-1
 }
 async function texture(map){
   if(textures.has(map))return textures.get(map);
   let im=map.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;let g=c.getContext('2d');
   if(map.isDataTexture)g.putImageData(new ImageData(new Uint8ClampedArray(im.data),im.width,im.height),0,0);
   else g.drawImage(im,0,0);
   let buffer=await new Promise(ok=>c.toBlob(async b=>ok(new Uint8Array(await b.arrayBuffer())),'image/png'));
   const idx=gltf.images.push({mimeType:'image/png',bufferView:bytes(buffer)})-1;
   const wrap=x=>x===1000?10497:33071;
   const sampler=gltf.samplers.push({wrapS:wrap(map.wrapS),wrapT:wrap(map.wrapT)})-1;
   const id=gltf.textures.push({source:idx,sampler})-1;textures.set(map,id);return id
 }
 async function material(m){
   if(materials.has(m))return materials.get(m);
   let base={baseColorFactor:[...m.color.toArray().map(c=>Math.min(1,Math.max(0,c))),m.opacity??1],roughnessFactor:m.roughness??.9,metallicFactor:m.metalness||0};
   if(m.map)base.baseColorTexture={index:await texture(m.map)};
   let def={name:m.name||'表面',pbrMetallicRoughness:base,doubleSided:m.side===2};
   if(m.transparent)def.alphaMode='BLEND';if(m.alphaTest>0){def.alphaMode='MASK';def.alphaCutoff=m.alphaTest}
   if(m.emissive&&m.emissive.getHex()>0){
     const e=m.emissive.toArray().map(v=>v*m.emissiveIntensity),high=Math.max(1,...e);
     def.emissiveFactor=e.map(v=>v/high);
     if(high>1){def.extensions={KHR_materials_emissive_strength:{emissiveStrength:high}};if(!gltf.extensionsUsed.includes('KHR_materials_emissive_strength'))gltf.extensionsUsed.push('KHR_materials_emissive_strength')}
     if(m.emissiveMap)def.emissiveTexture={index:await texture(m.emissiveMap)}
   }
   const id=gltf.materials.push(def)-1;materials.set(m,id);return id
 }
 H.mode('夜景');H.frame(0);H.scene.updateMatrixWorld(true);
 const tags=[],lights=[];
 gltf.extensionsUsed=['KHR_lights_punctual'];gltf.extensions={KHR_lights_punctual:{lights}};
 for(let l of H.scene.children){
   if(!l.visible||(!l.isPointLight&&!l.isSpotLight&&!l.isDirectionalLight))continue;
   const type=l.isSpotLight?'spot':l.isDirectionalLight?'directional':'point',name='灯光 '+lights.length;
   const node={name,translation:l.position.toArray(),extensions:{KHR_lights_punctual:{light:lights.length}}};
   const source={name,type,color:l.color.toArray(),intensity:l.intensity};
   if(type!=='point'){
     if(type==='spot')source.spot={innerConeAngle:l.angle*(1-l.penumbra),outerConeAngle:l.angle};if(l.distance>0)source.range=l.distance;
     const negZ=l.position.clone().set(0,0,-1);
     node.rotation=l.quaternion.clone().setFromUnitVectors(negZ,l.target.position.clone().sub(l.position).normalize()).toArray()
   }else if(l.distance>0)source.range=l.distance;
   lights.push(source);gltf.scenes[0].nodes.push(gltf.nodes.push(node)-1)
 }
 if(!lights.length){delete gltf.extensions;gltf.extensionsUsed.length=0}
 for(let grp of H.groups){if(grp.userData.omit)continue;
   const node={name:grp.name,children:[]},id=gltf.nodes.push(node)-1;gltf.scenes[0].nodes.push(id);
   if((grp.userData.dynamic||grp.userData.animated)){
     node.translation=grp.position.toArray();node.rotation=grp.quaternion.toArray();node.scale=grp.scale.toArray();tags.push({o:grp,id,rotation:[],translation:[],scale:[]});
   }
   const meshes=[];grp.traverse(o=>{if(o.isMesh&&!o.userData.omit)meshes.push(o)});
   for(let o of meshes){
     const g=o.geometry.clone();g.applyMatrix4((grp.userData.dynamic||grp.userData.animated)?grp.matrixWorld.clone().invert().multiply(o.matrixWorld):o.matrixWorld);
     if(!g.attributes.normal)g.computeVertexNormals();let a=g.attributes,m=o.userData.archiveMaterial||o.material;if(!m.color)continue;
     let ns=a.normal.array;
     if(!m.isMaterial)continue;
     if(g.index&&(g.index.array instanceof Uint8Array))g.setIndex(new (g.index.constructor)(new Uint16Array(g.index.array),1));
     for(let i=0;i<ns.length;i+=3)if(ns[i]===0&&ns[i+1]===0&&ns[i+2]===0)ns[i+1]=1;
     let attr={POSITION:attribute(a.position.array,'VEC3',34962,true),NORMAL:attribute(ns,'VEC3',34962)};
     if(m.vertexColors&&a.color){let cl=a.color.array;for(let i=0;i<cl.length;i++)cl[i]=Math.min(1,Math.max(0,cl[i]));attr.COLOR_0=attribute(cl,'VEC3',34962)}
     if(m.map&&a.uv){
       let uv=a.uv.array;if(m.map.flipY)for(let i=1;i<uv.length;i+=2)uv[i]=1-uv[i];
       attr.TEXCOORD_0=attribute(uv,'VEC2',34962)
     }
     let prim={attributes:attr,material:await material(m)};
     if(g.index)prim.indices=attribute(g.index.array,'SCALAR',34963);
     triangles+=(g.index?.count??a.position.count)/3;
     const nm=o.name||grp.name+' '+(node.children.length+1);
     const mesh=gltf.meshes.push({name:nm,primitives:[prim]})-1;const id=gltf.nodes.push({name:nm,mesh})-1;node.children.push(id);

   }
 }
 const camera=H.camera;
 const cameraId=gltf.nodes.push({name:META.key+' 摄影机',camera:0})-1;gltf.scenes[0].nodes.push(cameraId);
 gltf.cameras=[{type:'perspective',perspective:{aspectRatio:16/9,yfov:camera.getEffectiveFOV()*Math.PI/180,znear:camera.near,zfar:camera.far}}];
 let times=[],move=[],rot=[];
 for(let i=0;i<META.n;i++){H.frame(i);for(let tag of tags){tag.rotation.push(...tag.o.quaternion.toArray());tag.translation.push(...tag.o.position.toArray());tag.scale.push(...tag.o.scale.toArray())}times.push(i/30);move.push(...camera.position.toArray());rot.push(...camera.quaternion.toArray())}
 const track=attribute(new Float32Array(times),'SCALAR',undefined,true);
 gltf.animations=[{name:META.title+' · 分镜',samplers:[{input:track,output:attribute(new Float32Array(move),'VEC3'),interpolation:'LINEAR'},{input:track,output:attribute(new Float32Array(rot),'VEC4'),interpolation:'LINEAR'}],
 channels:[{sampler:0,target:{node:cameraId,path:'translation'}},{sampler:1,target:{node:cameraId,path:'rotation'}}]}];
 H.frame(0);gltf.nodes[cameraId].translation=camera.position.toArray();gltf.nodes[cameraId].rotation=camera.quaternion.toArray();
 // One quaternion track per swinging string.
 const anim=gltf.animations[0];
 function channel(node,path,values,type){
   const output=attribute(new Float32Array(values),type);
   const sampler=anim.samplers.push({input:track,output,interpolation:'LINEAR'})-1;
   anim.channels.push({sampler,target:{node,path}})
 }
 for(const tag of tags)for(const [k,n] of [['rotation',4],['translation',3],['scale',3]])if(tag[k].some((v,i)=>Math.abs(v-tag[k][i%n])>1e-8))channel(tag.id,k,tag[k],'VEC'+n);
 H.frame(0);
 for(const n of gltf.nodes)if(n.children&&!n.children.length)delete n.children;
 if(!gltf.images.length){delete gltf.images;delete gltf.textures;delete gltf.samplers}
 if(!gltf.extensionsUsed.length)delete gltf.extensionsUsed;
 gltf.buffers.push({byteLength:size});
 let json=new TextEncoder().encode(JSON.stringify(gltf)),jslen=Math.ceil(json.length/4)*4,pad=new Uint8Array(jslen-json.length).fill(32);
 const raw=new Blob([new Uint32Array([0x46546C67,2,28+jslen+size,jslen,0x4E4F534A]),json,pad,new Uint32Array([size,0x004E4942]),...chunks]);
 window.partGLB=async start=>await new Promise(res=>{const f=new FileReader;f.onload=()=>res(f.result.split(',')[1]);f.readAsDataURL(raw.slice(start,start+1048576))});
 return {size:raw.size,meshes:gltf.meshes.length,triangles}
}
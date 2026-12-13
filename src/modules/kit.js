// Geometry, lighting and photographic conventions for the individual shots. Metres, Y up.
function workshop(T,H){
 let seed=345634;
 const V=(...a)=>new T.Vector3(...a),r=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(r(0,a.length))],
 mix=(a,b,p)=>a+(b-a)*p,ease=(x,a=0,b=1)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
 function cam(from,to,fov=42,roll=0){
   let c=H.camera;c.position.fromArray(from);H.aim.fromArray(to);c.fov=fov;c.near=H.near;c.far=H.far;c.zoom=1;c.updateProjectionMatrix();c.lookAt(H.aim);c.rotateZ(roll);H.roll=roll;H.focus=c.position.distanceTo(H.aim)
 }
 const G=(g,x=0,y=0,z=0,a=0)=>{let q=new T.Group();g.add(q);q.position.set(x,y,z);q.rotation.y=a;return q};
 const M=(c,name='base',roughness=.74,metalness=0)=>{let m=new T.MeshStandardMaterial({color:c,roughness,metalness});m.name=name;return m},
 lit=(c,k=1)=>{let m=M(0x120f12,'innerLight');m.emissive.set(c);m.emissiveIntensity=k;return m};
 function tex(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const put=(g,geo,m,x=0,y=0,z=0,a=1,b=1,c=1)=>{let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(a,b,c);g.add(o);return o};
 const cube=new T.BoxGeometry(),spheres={},poles={};
 const B=(g,m,x,y,z,a,b,c)=>put(g,cube,m,x,y,z,a,b,c),
 ball=(g,m,x,y,z,a,b=a,c=a,n=12)=>put(g,spheres[n]??=new T.SphereGeometry(1,n,Math.max(4,Math.round(n*.646))),m,x,y,z,a,b,c);
 const vec=p=>p.isVector3?p.clone():V(...p);
 function rod(g,m,a,b,r1,r2=r1,n=10){
   let v=vec(a),w=vec(b),d=w.clone().sub(v),p=v.lerp(w,.5),h=d.length();
   const k=Math.max(.0000001,r1,r2),lo=r1/k,hi=r2/k,key=lo.toFixed(5)+' '+hi.toFixed(5)+' '+n;
   let o=put(g,poles[key]??=new T.CylinderGeometry(hi,lo,1,n),m,p.x,p.y,p.z,k,h,k);
   if(h>0)o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o
 }
 function arc(g,m,pts,rad,n=16,q=6,loop=false){
   return put(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(vec),loop),n,rad,q,loop),m)
 }
 const pot=(g,m,x,y,z,pts,n=32)=>put(g,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n),m,x,y,z),
 ring=(g,m,x,y,z,R,tube,n=40)=>{let o=put(g,new T.TorusGeometry(R,tube,8,n),m,x,y,z);o.rotation.x=Math.PI/2;return o};
 const add=l=>{H.scene.add(l);return l};
 const hemi=(a,b,k)=>add(new T.HemisphereLight(a,b,k)),point=(c,k,d,p)=>{let l=add(new T.PointLight(c,k,d,1.87));l.position.fromArray(p);return l};
 function sun(c,k,p,target=[0,0,0],span=0){
    let l=add(new T.DirectionalLight(c,k));l.position.fromArray(p);l.target.position.fromArray(target);add(l.target);
    if(span>0){
      H.shadow=l.castShadow=true;
      Object.assign(l.shadow.camera,{left:-span,right:span,bottom:-span,top:span,near:.01,far:span*3+l.position.distanceTo(l.target.position)});
      l.shadow.camera.updateProjectionMatrix();l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.000246;l.shadow.normalBias=span*.00096
    }return l
 }
 const sky=(top,mid,bot=mid,clouds=0)=>{H.sky={top,mid,bot,clouds};H.scene.background=null};
 const fog=(c,a,b)=>H.scene.fog=new T.Fog(c,a,b);
 return {V,cam,r,seed:x=>seed=x>>>0,pick,mix,ease,G,M,lit,tex,put,B,ball,rod,arc,pot,ring,hemi,sun,point,sky,fog}
}

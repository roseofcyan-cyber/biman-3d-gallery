// k17 白路 · 交点和地平线均由真实纵深投影。渲染单位 m。
function makeShot(T,H,K,id){
 const {V,put,M,cam,hemi,sun,mix,ease,r}=K,{sin,cos,PI,exp}=Math;
 H.near=.04;H.far=560;H.bloom=0;H.ao=0;H.paper=true;H.vignette=0;H.aperture=0;H.saturation=1;
 if(id===41||id===45){thread();return}
 const fork=id===40,river=id===44;
 H.scene.background=new T.Color(0xffffff);
 const matter=(name,vc=true)=>{const m=new T.MeshBasicMaterial({vertexColors:vc,side:2});m.name=name;return m};
 const dy=1.52,focal=540,fov=360/PI*Math.atan(216/focal);
 const dome=H.group('天光 · 灰白渐层'),earth=H.group('平原 · 无色'),way=H.group(fork?'分开的两支路':'向远处延伸的白路');
 const grey=new T.Color(0x9097aa),white=new T.Color(0xd1d0d6);H.vignette=.17;
 function grid(g,name,n,h,fn){
  let Geo=new T.BufferGeometry(),x=[],col=[],tri=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
   let [u,v,w,c]=fn(i/n,j/h,i,j);x.push(u,v,w);col.push(c.r,c.g,c.b);
   if(i<n&&j<h){let a=i+(n+1)*j,b=a+n+1;tri.push(a,a+1,b,b,a+1,b+1)}
  }
  Geo.setAttribute('position',new T.Float32BufferAttribute(x,3));Geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  Geo.setIndex(tri);Geo.computeVertexNormals();return put(g,Geo,matter(name));
 }
 // Neither a printed horizon nor a screen-locked path.  The mild floor camber catches the two edges of the fork.
 const dark=new T.Color(0x848ca3);
 grid(dome,'无云',144,112,(u,v)=>{
    const a=u*PI*2,h=(v-.5)*PI*.9975,c=398*cos(h);
    return [sin(a)*c,dy+398*sin(h),-cos(a)*c,white.clone().lerp(dark,1-(1-ease(sin(h),-.024,.389))**.63)]
 });
 grid(earth,'灰地',4,440,(u,v)=>{
   const d=-6+v*143;
   return [(u-.5)*480,-.0006,-d,grey.clone().lerp(white,ease(d,82,131))]
 });
 // The two ribbons meet along one shared stem. The fork opens at the horizon
 // first and advances down the road. Both files evaluate the same global frame.
 way.userData.dynamic=true;
 const qMax=416,at=q=>dy*focal/(q+6.9);
 const ribbons=[];
 for(let side of [-1,1]){
   const o=grid(way,side<0?'左缘':'右缘',27,680,(u,v,i)=>{
     const q=v*qMax,d=at(q);
     return [side*(i/27)*(10.4+q*.526)*d/focal,.0048,-d,white.clone()]
   });
   o.frustumCulled=false;
   ribbons.push({side,p:o.geometry.attributes.position,c:o.geometry.attributes.color});
 }
 let old=-1;
 function stretch(f){
   const t=ease(f,5011,5054);
   if(t===old)return;
   old=t;
   for(let j=0;j<=680;j++){
     const q=j*qMax/680,d=at(q),pad=Math.min(6,1.9+q*.022);
     const k=Math.max(0,128*t-q),edge=k>0?2.43*k+Math.sqrt(k)*2.05+5.6*Math.sqrt(k)*exp(-k/13):0;
     const inside=edge>0?edge:-.04;
     const simple=10.4+q*.526-.00037*q*q,finalWidth=q>210?114+.08*(q-210):354-1.403*q+.00124*q*q;
     const s=Math.max(.00001,t),u=q/s;
     const f1=354-1.403*Math.min(u,210)+.00124*Math.min(u,210)**2;
     const close=114+.08*(u-210);
     const soft=(a,b,k)=>.5*(a+b+Math.sqrt((a-b)*(a-b)+k*k));
     const behind=mix(simple,close*s,ease(t,.1,1)*ease(u,110,210));
     const widthAtY=f1*s+10.4*(1-t);
     const join=soft(behind,widthAtY,11*s);
     const outer=mix(join,behind,ease(u,205,264));
     const outside=soft(outer,inside+10.41,1.61);
     for(let i=0;i<28;i++){
       let xx=i===0?inside-pad:i<13?mix(inside-pad,inside,i/12):i===13?inside:i===14?outside:outside+pad*(i-14)/13;
       if(inside<=0&&i<13)xx=inside;
       let gain=(inside>0?ease(xx,inside-pad,inside):1)*(1-ease(xx,outside+.01,outside+pad));
       let h=Math.max(ease(d,82,131),gain);
       for(let {side,p,c} of ribbons){
         p.setXYZ(j*28+i,side*xx*d/focal,.0028+gain*.002,-d);
         c.setXYZ(j*28+i,mix(grey.r,white.r,h),mix(grey.g,white.g,h),mix(grey.b,white.b,h))
       }
     }
   }
   for(let o of ribbons){o.p.needsUpdate=true;o.c.needsUpdate=true}
 }
 H.motion.push(t=>stretch(H.meta.first+t*30));
 H.pose=(p,t)=>{
   const f=H.meta.first+t*30,u=ease(f,4930,5116),x=.214*ease(f,5076,5116),z=-1.61*u;
   cam([x,dy,z],[x+.421*ease(f,5081,5116),dy-.34*ease(f,5081,5116),z-12],fov-3.8*u);
 };
 H.views.push(['从路口回望',[4,4.8,-15],[0,0,-6],38],['俯看白路',[0,17,-8],[0,0,-8.5],44]);
 function thread(){
  const returning=id===45;
  H.near=.001;H.far=6;H.aperture=.0074;H.ao=.34;H.movingShadow=true;H.vignette=.228;K.seed(5175232);
  H.scene.background=new T.Color(0xfffdf1);
  // A single long, three-ply red silk. All coordinates remain in the same material section through the pull.
  const plies=H.group('红线 · 三股合捻'),silk=H.group('并丝与绒毛'),paper=H.group('暖白底 · 浅弧');
  plies.userData.dynamic=silk.userData.dynamic=true;
  const defs=[],mid=V(),cross=V(),tan=V(),up=V(),p0=V(),n=V();
  const N=2560,lo=-.278,span=.556,tau=2*PI;
  const strip=Array.from({length:N+1},(_,j)=>({c:V(),u:V(),v:V()}));
  function cord(root,name,cols,rows,build,rough){
   let pts=[],idx=[],inks=[],top=[];
   for(let j=0;j<=rows;j++)for(let i=0;i<cols;i++){
    let k=j*cols+i,b=j*cols+(i+1)%cols;
    const [l,y,z,ny,nz,c]=build(i/cols*tau,j/rows);
    pts.push(0,0,0);inks.push(...new T.Color(c).toArray());top.push(Math.round(l*N),y,z,ny,nz);
    if(j<rows)idx.push(k,b,k+cols,k+cols,b,b+cols);
   }
   const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(pts,3),nor=new T.Float32BufferAttribute(pts,3);
   geo.setIndex(idx);geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(inks,3));geo.setAttribute('normal',nor);
   const m=M(0xffffff,name,rough);m.vertexColors=true;m.side=2;
   const o=put(root,geo,m);o.frustumCulled=false;
   defs.push([pos,nor,new Float32Array(top)]);
  }
  function strand(root,c,s,off,sz,phase,rad,color,grit=.012){
    cord(root,'蚕丝 · '+color.toString(16),c,N,(a,v)=>{
      let twist=phase+tau*(v*43+.039*sin(v*42)),b=a+twist;
      let d=twist+off-tau*v*72,ny=cos(b),nz=sin(b),rho=sz*(1+grit*cos(b*7+v*640));
      return [v,.000862*cos(twist)+rad*cos(d)+rho*ny,.000862*sin(twist)+rad*sin(d)+rho*nz,ny,nz,color];
    },s)
  }
  for(let j=0;j<3;j++){
    let b=j*tau/3;
    strand(plies,14,.57,0,.000794,b,0,[0xd71936,0xe32738,0xca0e28][j]);
    for(let k=0;k<6;k++)strand(silk,4,.49,k*tau/6,.000054,b,.00077,K.pick([0xd81829,0xf35a5c,0xd01831,0xe53552]));
  }
  for(let j=0;j<172;j++){
    let k=Math.floor(r(55,N-55)),a=r(0,tau),h=r(.00008,.00042),f=r(-.75,.75);
    cord(silk,'绒丝',3,12,(q,v)=>{
      let t=a+v*f,d=.00134+h*sin(v*PI)+.0001*v;
      return [(k+v*24)/N,d*cos(t)+cos(q)*.000012,d*sin(t)+sin(q)*.000012,cos(q),sin(q),0xe24351];
    },.7)
  }
  // tension propagates from the unseen end; the second pull coincides with frame 75 of S45
  function tension(t,u){
    if(!returning)return .08+.37*ease(t-u*.47,.67,3.71);
    let dt=t-2.5+.24*u;
    return .34+.62*ease(dt,-1.25,.39)+.019*exp(-Math.max(dt-.39,0)*4)*sin(Math.max(dt-.39,0)*8.4);
  }
  function path(x,t,o){
   const u=(x-lo)/span,f=tension(t,u),sag=.062*(1-f)*(1-(u*2-1)**2);
   return o.set(x,.444*x+.013-sag,.0053+(1-f)*.0093*(1+cos(u*9.16-3.29))+.00075*sin(14*u));
  }
  H.motion.push((t,p)=>{
    for(let j=0;j<=N;j++){
      let {c,u,v}=strip[j],x=lo+span*j/N;
      path(x,t,c);path(x+.00011,t,tan).sub(c).normalize();
      u.set(-tan.y,tan.x,0).normalize();v.crossVectors(tan,u);
    }
    for(let [pos,nor,top] of defs){
      let a=pos.array,b=nor.array;
      for(let j=0,i=0;j<top.length;j+=5,i+=3){
        let {c,u,v}=strip[top[j]],y=top[j+1],z=top[j+2],dy=top[j+3],dz=top[j+4];
        a[i]=c.x+u.x*y+v.x*z;a[i+1]=c.y+u.y*y+v.y*z;a[i+2]=c.z+v.z*z;
        b[i]=u.x*dy+v.x*dz;b[i+1]=u.y*dy+v.y*dz;b[i+2]=v.z*dz;
      }pos.needsUpdate=nor.needsUpdate=true;
    }
  });
  let ground=new T.PlaneGeometry(1.75,1.2,100,84),col=[],A=ground.attributes.position;
  let honey=new T.Color(0xc3ab99),warm=new T.Color(0xd1c3b6);
  for(let i=0;i<A.count;i++){
   let x=A.getX(i),y=A.getY(i);A.setZ(i,-.001-.06*y*y);
   col.push(...warm.clone().lerp(honey,.62*ease(-x-y*.18,-.08,.27)).toArray());
  }
  ground.setAttribute("color",new T.Float32BufferAttribute(col,3));
  ground.computeVertexNormals();
  const cream=M(0xffffff,'纸面',1);cream.vertexColors=true;cream.emissive.set(0xfff6dc);cream.emissiveIntensity=.065;
  put(paper,ground,cream);
  hemi(0xfffefa,0xffeadc,1.43);const L=sun(0xfffcf7,1.03,[.58,.67,2],[0,0,0],.273);L.shadow.radius=4;
  sun(0xffedef,.59,[-.5,1,-.1]);H.pose=(p,t)=>{
    const q=returning?1-ease(p,0,.789):ease(p),x=mix(-.061,.064,q),target=path(x,t,V()),D=mix(.181,.228,q);
    const shift=returning?.012*(1-ease(p,.22,.57)):0;
    cam([x-.016,target.y+shift-.015,D+target.z],[x,target.y+shift,target.z],31);
    H.focus=H.camera.position.distanceTo(path(x+.032*(.5-q),t,V()));
  };
  H.views.push(['三股合捻',[.002,-.03,.054],[0,-.035,.02],27],['线弧',[0,-.153,.57],[0,-.01,0],32]);
 }
}

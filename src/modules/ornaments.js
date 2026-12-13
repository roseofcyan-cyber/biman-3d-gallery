// S03 — ceiling temari, folded shide and a three-ply rice straw rope.
// The ball patterns share an atlas. All cords, knots, balls, braids and streamers have geometry.
function buildOrnaments(T,H){
 const PI=Math.PI,TAU=2*PI,top=3.46,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0);
 const seedRand=seed=>(lo=0,hi=1)=>lo+(hi-lo)*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const R=seedRand(5041713),pick=a=>a[Math.floor(R(0,a.length))];
 const wp=(x,y,d)=>V((x-640)*d/780,1.22-(y-360)*d/780,-d);
 const cloth=(name,rough=.71,metal=.03)=>{
   const m=new T.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:metal});m.name=name;return m
 };
 const silk=cloth('temari',.57),twine=cloth('silkCord'),knot=cloth('silkTie',.62),
  au=cloth('goldThread',.39,.38),paper=cloth('shide',.91),hay=cloth('straw',.95),trail=cloth('hangingSilk',.72);
 const styles=[
  // ground, main silk, pairing silk, outlined stitch
  '9d2145 ffe0a0 d96c91 59132e','a74232 fff2ca d9c45f 4a1d25','405984 f1ebce a5dfa6 122743','dd8471 f4eaba 803240 611e37',
  '8d3039 fbf0e5 ce6750 4b213c','874870 edbd6e e991a9 612d61','ebdad6 b64f55 57868c 4c5171','83547d e4d3e7 f4928e 39294a',
  'ce8241 fdce62 902030 671b27','b02e4c fff8da e38485 562233','a04173 ffcab8 f3efd4 691d45','abc788 536d32 c85c89 455c31',
  'edd4c3 855b82 362940 463450','8f3957 fbf0ae ce6567 3e1822','8e4139 f7efd3 9d5059 613338','23384c d5cf98 e76555 222644',
  'f1cf95 be5236 e79c39 91302b','f7e8d0 9b4c62 deb981 582b33','dfa150 df483c ffc55f 9f3927','b4d9db c55451 f1f3d1 6ca7af',
  'bf8051 f3dda5 ef975c 5a4433','543653 f1d080 c86472 3d193b','5e375c c07895 f2ba91 492944','c15a34 fbd990 b0382a 9d3928',
  '571f43 f8ecdd da709b 341833','d69555 fdecdf 935438 70302e','535389 ebf0ed c3a2e8 211d54','587c67 ecd895 ec885f 214740',
  'f3c897 ac3a35 f1d46b 844934','42717e d5c8ae 91504d 233653','7b335e fff4f1 ad5b8f 5b214b','7a883d dac152 9d3944 3a4d2d'
 ];
 const W=256,L=150,G=5;
 function embroider(){
   const c=document.createElement('canvas'),rnd=seedRand(20304);
   c.width=8*W;c.height=4*L;
   const ctx=c.getContext('2d');ctx.lineJoin='round';ctx.lineCap='round';
   function stroke(points,col,w,fill=null){
     ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);
     if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
     ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()
   }
   for(let id=0;id<styles.length;id++){
     ctx.save();ctx.translate((id%8)*W,Math.floor(id/8)*L);ctx.beginPath();ctx.rect(0,0,W,L);ctx.clip();
     const [ground,a,b,line]=styles[id].split(' ').map(s=>'#'+s);
     ctx.fillStyle=ground;ctx.fillRect(0,0,W,L);
     ctx.translate(G,G);ctx.scale((W-2*G)/240,(L-2*G)/120);
     const f=id%8;
     if(f===0||f===2){
       // Interlocked nested kiku diamonds.
       const sx=f===0?60:80;
       for(let r=-1;r<=3;r++)for(let j=-1;j<6;j++){
         let x=j*sx+(r%2)*sx*.5,y=r*40+20;
         for(let u=0;u<6;u++){
           let h=38-5.4*u,w=h*sx/80,d=[[x-w,y],[x,y-h],[x+w,y],[x,y+h],[x-w,y]];
           stroke(d,line,5);stroke(d,[a,b,ground,a,b,a][u],3.4)
         }
       }
     }else if(f===1){
       // Petalled rosettes stitched into a hexagonal net.
       for(let i=-1;i<=5;i++)for(let j=-1;j<=6;j++){
         const x=j*40+20*(i%2),y=34.641*i+8;
         ctx.save();ctx.translate(x,y);
         for(let t=0;t<6;t++){
           ctx.rotate(PI/3);stroke([[0,0],[6,11],[0,19],[-6,11]],line,1.5,a);
           stroke([[0,2],[0,11]],b,1.6)
         }
         ctx.beginPath();ctx.arc(0,0,4,0,TAU);ctx.fillStyle=b;ctx.fill();ctx.restore()
       }
     }else if(f===3||f===4){
       for(let i=-10;i<=12;i++){
         const q=[];
         for(let j=-2;j<=26;j++){
           const y=j*5;q.push(f===3?[i*30+24*Math.sin(PI*(y-60)/108),y]:[y*2,y*.17+i*20-16])
         }
         stroke(q,line,17);stroke(q,a,14);stroke(q,i%2?b:ground,9);stroke(q,a,2.6)
       }
     }else if(f===5){
       for(let i=0;i<10;i++){
         const curve=[],m=i*24;
         for(let j=-2;j<=50;j++)curve.push([j*5,60+54*Math.sin(TAU*(j*5+m)/240)]);
         stroke(curve,line,6);stroke(curve,i%2?a:b,3.5)
       }
       for(let s of [-1,1])stroke([[-5,60+s*4],[245,60+s*4]],b,2.5)
     }else if(f===6){
       for(let j=-1;j<=5;j++)for(let i=-1;i<=3;i++){
         ctx.save();ctx.translate(30+j*60,20+52*i);
         for(let k=0;k<8;k++){
           ctx.rotate(PI/4);stroke([[0,0],[-6,18],[0,30],[6,13]],line,1.5,k%2?a:b);
           stroke([[0,0],[0,23]],ground,2)
         }
         ctx.restore()
       }
     }else{
       for(let y=0;y<=150;y+=40)for(let x=0;x<=240;x+=40){
         for(let [color,width] of [[line,9],[a,6],[b,2]]){
           ctx.beginPath();ctx.arc(x,y,28,0,TAU);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
         }
       }
     }
     // Fine winding marks on the thread ground.
     for(let i=0;i<970;i++){
       const x=rnd(-12,246),y=rnd(-5,124);
       stroke([[x,y],[x+rnd(3,15),y+3*Math.sin(.018*x)]],i%2?'#ffefd129':'#170e251f',rnd(.32,1.12))
     }
     ctx.restore()
   }
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   return tex
 }
 silk.map=embroider();
 const color=new T.Color(),M=new T.Matrix4(),N=new T.Matrix3(),tmp=V(),unit=V(1,1,1),normal=new T.Quaternion();
 const rotate=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
 const sph=new T.SphereGeometry(1,20,13),fine=new T.SphereGeometry(1,28,18),far=new T.SphereGeometry(1,14,10);
 const bead=new T.SphereGeometry(1,8,5),bar=new T.CylinderGeometry(1,1,1,7,1,false);
 const eye=new T.TorusGeometry(1,.148,5,16),band=new T.TorusGeometry(1,.024,4,28);
 function batch(root){
   const sets=new Map();
   function shape(g,m,c,p,s=unit,q=normal,tile=-1){
     let a=sets.get(m);
     if(!a){a={P:[],N:[],U:[],C:[],F:[]};sets.set(m,a)}
     M.compose(p,q,s);N.getNormalMatrix(M);color.set(c);
     const base=a.P.length/3,{position,normal:ns,uv}=g.attributes;
     for(let k=0;k<position.count;k++){
       tmp.fromBufferAttribute(position,k).applyMatrix4(M);a.P.push(tmp.x,tmp.y,tmp.z);
       tmp.fromBufferAttribute(ns,k).applyNormalMatrix(N);a.N.push(tmp.x,tmp.y,tmp.z);
       a.C.push(color.r,color.g,color.b);
       if(tile>=0){
         const u=uv.getX(k),v=uv.getY(k);
         a.U.push(((tile%8)*W+G+(W-2*G)*u)/(8*W),1-(Math.floor(tile/8)*L+G+(L-2*G)*(1-v))/(4*L))
       }
     }
     if(g.index)for(let i of g.index.array)a.F.push(base+i);else for(let i=0;i<position.count;i++)a.F.push(base+i)
   }
   function beam(a,b,w,m=twine,c=0x783a32){
     const d=b.clone().sub(a);if(d.lengthSq()<1e-10)return;
     shape(bar,m,c,a.clone().lerp(b,.5),V(w,d.length(),w),new T.Quaternion().setFromUnitVectors(up,d.normalize()))
   }
   function finish(){
     for(let [mat,a] of sets){
       const g=new T.BufferGeometry();
       for(let [attr,b,step] of [['position',a.P,3],['normal',a.N,3],['color',a.C,3],['uv',a.U,2]])
         if(b.length)g.setAttribute(attr,new T.Float32BufferAttribute(b,step));
       g.setIndex(a.F);
       const obj=new T.Mesh(g,mat);obj.name=root.name+' · '+mat.name;obj.userData.ornament=true;root.add(obj)
     }
     sets.clear()
   }
   return {shape,beam,finish}
 }
 const fixed=batch(H.group('手鞠 · 中庭侧')),inside=batch(H.group('手鞠 · 陈列架前')),front=batch(H.group('手鞠 · 右侧垂串'));
 const hair=[0x8b3323,0x612120,0x883534,0x593541,0xa54d21,0x663727,0xae5c38];
 const brass=[0xcc9443,0xf5c67b,0xedb368,0xeed6a4];
 function strand(x,d,y,h,patterns,r=6,swing=0){
   let stringGroup;
   const codes=patterns.split(' ').map(Number);
   let target=x<714?fixed:x<965?inside:front;
   // Two strings are suspended from the lower brass rim of the octagonal lamp.
   const underLamp=swing===1||swing===2,hook=underLamp?2.246:top;
   const origin=wp(x,0,d);origin.y=hook;
   const p=swing?V():origin;
   if(swing){
     const root=H.group('手鞠 · 室内轻摆 '+swing);root.position.copy(origin);root.userData.dynamic=true;
     target=batch(root);stringGroup=root;
     const shift=swing*1.334,dT=Math.sqrt(9.81/(hook-wp(x,h,d).y)),amplitude=underLamp?2.76:1.3;
     H.motion.push(t=>{
       const phi=t*dT+shift;
       root.rotation.set(amplitude*(.005*Math.sin(phi-.47)+.002*Math.sin(t*.84)),.066*Math.sin(t*1.06+shift),
          amplitude*(.009*Math.cos(phi)+.003*Math.sin(.98*t+1.25*shift)))
     })
   }
   const {shape,beam}=target,m=d/780;
   const local=(v,dx=0,dz=0)=>p.clone().add(V(dx,(360-v)*m+1.22-hook,dz));
   const c=pick(hair),a=pick(brass),n=codes.length;
   const loop=p.clone().add(V(0,-.011,0));
   if(underLamp)shape(bead,au,0xb78249,p,V(.011,.007,.011));
   shape(eye,au,0x947044,loop,V(.011,.014,.011),rotate(0,R(-1.4,1.4),0));
   beam(loop,local(h+r*.8),.00268,twine,c);
   let lastR;
   for(let i=0;i<n;i++){
     const big=r>8,v=y+(h-y)*i/(n-1)+(i>0&&i<n-1?R(-1.21,1.21):0);
     const tile=codes[i],size=R(.86,1.08)*r*m*(i===n-1?1.046:1);
     lastR=size;
     const scales=V(size,size*R(.94,1.06),size);
     const q=rotate(R(-.83,.83),R(0,TAU),R(-.88,.88));
     const center=local(v);
     if(swing===1)H.casters.push({group:stringGroup,local:center.clone(),radius:size});
     const tint=pick([0xfffbf7,0xf0ede3,0xfffeef,0xfff7ef,0xf8eae0]);
     shape(big?fine:r>5.4?sph:far,silk,tint,center,scales,q,tile);
     const ck=size*.143;
     for(const sign of [-1,1]){
       const tip=center.clone().add(V(0,sign*(scales.y+.31*ck),0));
       shape(bar,au,a,tip,V(ck,.93*ck,ck));
       if(big||i===n-1&&sign===-1){
         const b=tip.clone().add(V(0,sign*ck,0));
         shape(bead,knot,c,b,V(ck*.92,ck,ck*.92))
       }
     }
     if(big||r>5.8&&R()>.52){
       for(let turn=0;turn<(big?2:1);turn++){
         const loopDir=q.clone().multiply(rotate(PI*.5,turn*PI*.5,0));
         shape(band,au,a,center,V(size,size*scales.y/size,size),loopDir)
       }
     }
     if(i+1<n&&R()<.54){
       const t=local(v+(h-y)/(n-1)*.51);
       shape(bead,knot,pick(hair),t,V(.0074,.0102,.0074));
       shape(bar,au,a,t,V(.0078,.0028,.0078))
     }
   }
   const end=local(h+1.14*lastR/m),len=R(.019,.043);
   beam(end,end.clone().add(V(0,-len,0)),.0021,twine,c);
   if(R()<.71||swing){
     for(let k=-2;k<=2;k++){
       const u=end.clone().add(V(k*.004,-len*R(.76,1.18),R(-.007,.007)));
       beam(end,u,.0024,knot,c)
     }
   }
   if(swing)target.finish()
 }
 // Row spacing follows the visible rhythm of the room, with extra clearance in depth between strings.
 for(const line of [
  [507,4.95,128,205,'27 14 3 10',9.2],
  [544,4.63,133,264,'19 23 10 15 21 23 27 2 16',4.2],
  [554,4.86,111,282,'14 6 2 18 3 17 9 11 4 11',5.9],
  [563,4.17,101,239,'16 17 25 19 22 1 30 9',4.8],
  [585,4.36,123,299,'0 23 14 21 1 4 10 9 25 8',5.25],
  [598,3.277,132,312,'7 22 26 16 4 30 8 23 1 3 25 17',5.8,1],
  [650,4.44,119,213,'13 6 22 10 21 12 5 16',4.9],
  [663,3.174,125,235,'11 8 3 2 23 24 1 9',5.32,2],
  [685,3.295,100,294,'28 1 7 22 0 9 24 1 4 20',5.73,3],
  [751,4.77,105,303,'10 20 26 25 6 30 10 4 12 25 3 17',5.37],
  [762,4.32,104,248,'20 2 25 9 23 27 11 26 8',4.9],
  [771,3.95,121,294,'14 10 23 7 11 0 25 4 6',7.07],
  [784,4.54,103,219,'10 1 28 2 12 9 16 22',6.86],
  [801,4.07,84,271,'4 16 1 17 8 26 7 10 13 27',6.53],
  [814,4.38,104,319,'30 7 21 9 2 27 16 19 10 28 5 25',5.72],
  [826,3.61,102,205,'19 4 8 26 11',7.97],
  [837,4.04,126,315,'11 17 2 14 0 22 20 19 27 3 30',5.61],
  [852,3.28,107,260,'10 8 1 19 13',10.41],
  [882,3.68,140,219,'1 0 13',10.18],
  [901,3.3,141,216,'4 10 8',10.17],
  [911,4.38,78,233,'22 5 17 16 7 10 2 23',6.03],
  [922,3.7,126,239,'10 1 16 9 12',8.85],
  [934,3.43,97,277,'23 14 11 6 16 22 4 27',5.76],
  [945,4.08,107,315,'7 24 16 0 13 15 27 28 17',6.36],
  [953,3.59,84,239,'9 22 17 1 0 21 14 23',6.3],
  [979,3.9,107,308,'10 14 11 9 4 16 28 27 7 12 21 26 30 19',4.95],
  [1001,3.24,86,254,'0 11 10 23 6 1',10.42],
  [1030,3.02,40,195,'10 8 1 19 13',10.39],
  [1053,3.52,73,270,'6 30 13 25 7 8 27 22 19 11 25',5.21],
  [1079,3.06,0,58,'12 10',13.55],
  [1094,3.76,98,269,'7 9 4 2 5 30 23 10 8 16',4.72],
  [1105,3.61,54,236,'8 26 12 17 1 0 30 23 22 5 3 25',5.49]
 ])strand(...line);
 fixed.finish();inside.finish();front.finish();
 // Thin silk pendants. Each has a hem, inset gold edge and a narrow stripe on its folded side.
 const flags=batch(H.group('绢带 · 朱白垂饰'));
 const folded=new T.BoxGeometry(1,1,1);
 function streamer(x,d,y,h,w,angle){
   const a=wp(x,y,d),b=wp(x,h,d),height=a.y-b.y,s=w*d/780,th=.0038;
   const turn=rotate(0,angle,0);
   const side=(off,down,front=0)=>V(off,-down,front).applyQuaternion(turn).add(a);
   const bx=(u,y,v,W,H,D,col,m=trail)=>flags.shape(folded,m,col,side(u,y,v),V(W,H,D),turn);
   bx(0,height/2,0,s,height,th,0xf7dfbe);
   bx(-s*.40,height/2,.0021,s*.21,height,.0022,0xb83624);
   bx(s*.44,height/2,.0024,s*.134,height,.0019,0xc5904f,au);
   bx(-s*.335,height/2,-.002,s*.3,height,.003,0xaa2d1b);
   bx(0,height-.008,.001,s*1.05,.007,.008,0xddba81,au);
   const cuff=side(0,.006);
   flags.shape(bar,au,0xb97844,cuff,V(.6*s,.019,.6*s));
   flags.shape(bead,knot,0x9f3929,side(0,-s*.5),V(s*.47,s*.6,s*.47));
   flags.beam(V(a.x,top,a.z),cuff,.0029,twine,0x662c21);
   flags.beam(side(-s*.4,-.03),side(s*.4,-.03),.0037,au,0xe7be7e)
 }
 for(let p of [
   [508,5.12,154,279,5.7,-.42],[518,4.99,153,282,6.4,-.27],[526,5.03,155,281,6.2,.14],[534,5.11,152,280,6.5,.33],
   [570,4.98,143,259,6,-.27],[579,4.95,140,263,6,.22],[676,4.43,131,269,6,.13],[699,4.7,119,264,7,-.38],
   [704,4.71,121,264,4,.51],[782,4.16,221,307,6,.12],[802,4.4,158,267,5.8,.53],
   [882,4.08,224,307,6.1,-.06],[901,3.99,224,305,6.5,.17],[921,4.05,240,320,5.3,.27],
   [953,4.01,120,240,7,.22],[962,4.07,119,241,6.65,-.32]
 ])streamer(...p);
 flags.finish();
 const ritual=batch(H.group('床之间 · 注连绳与纸垂'));
 // Twisted straw follows a single catenary-like centreline and is wrapped in both fine and coarse bindings.
 function center(t){
   const x=532+274*t,y=203+115*t-157*t*t;
   return wp(x,y,6.38-1.226*t)
 }
 function onRope(t,phase,r,turns=14){
   const axis=center(t+.0001).sub(center(t-.0001)).normalize();
   const right=V().crossVectors(axis,up).normalize(),radial=V().crossVectors(right,axis);
   const phi=phase+t*turns*TAU;
   return center(t).addScaledVector(right,Math.sin(phi)*r).addScaledVector(radial,Math.cos(phi)*r)
 }
 function tube(nodes,r,segments,mat,col,n=7){
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(nodes),segments,r,n,false);
   ritual.shape(g,mat,col,V())
 }
 for(let j=0;j<3;j++){
   const phase=j*TAU/3;
   tube(Array.from({length:226},(_,i)=>onRope(i/225,phase,.017)),.021,224,hay,[0xdbb979,0xba9a5d,0x9c7d49][j],9);
   for(let k=-1;k<=1;k++){
     const points=Array.from({length:240},(_,i)=>{
       let t=i/239;return onRope(t,phase+.245*k+.045*Math.sin(84*t+phase),.0376)
     });
     tube(points,.0019,236,hay,pick([0xecd196,0x926c3b,0xe7c47c]),4)
   }
 }
 function binding(t){
   const axis=center(t+.0001).sub(center(t-.0001)).normalize();
   const q=new T.Quaternion().setFromUnitVectors(up,axis);
   for(let j=-1;j<=1;j++){
     const p=center(t).addScaledVector(axis,.008*j);
     ritual.shape(bar,hay,[0x8f6b3c,0xb5955d,0xe0be82][j+1],p,V(.0404,.0078,.0404),q)
   }
 }
 function shide(x,h,angle){
   const t=(x-532)/274,anchor=center(t);
   binding(t);
   const thickness=.002,step=(anchor.y-wp(x,h,-anchor.z).y-.045)/4.18;
   const front=rotate(0,angle,0);
   let p=anchor.clone().add(V(0,-.01,.047));
   ritual.beam(anchor,p,.0039,hay,0xddcba1);
   for(let k=0;k<4;k++){
     const twist=front.clone().multiply(rotate(.07*Math.sin(k+1),.13*Math.cos(k),-.48-.08*Math.sin(k+1)));
     const fold=V(.24*step,-.69*step,.006).applyQuaternion(front);
     const mid=p.clone().add(fold),w=step*.87;
     ritual.shape(folded,paper,[0xffeed6,0xe8dac6,0xfff1dc,0xf4e5ce][k],mid,V(w,step*1.34,thickness),twist);
     if(k<3){
       const tab=V(w*.63,-step*1.08,.003).applyQuaternion(front);
       ritual.shape(folded,paper,0xc2ae94,p.clone().add(tab),V(w*.76,step*.6,thickness),front.clone().multiply(rotate(.33,0,.3)))
     }
     p.add(V(.03*step,-step,.003).applyQuaternion(front))
   }
 }
 shide(607,294,-.22);shide(666,298,.12);shide(723,269,.37);
 binding(.045);binding(.90);
 for(let k of [0,1]){
   const p=center(k);ritual.beam(p,V(p.x,top,p.z),.0048,hay,0x7c512b)
 }
 ritual.finish()
}

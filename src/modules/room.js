// S03. Metres, +Y upward. Room dimensions are fitted to the perspective of CG 504.
function buildRoom(T,H){
 const {sin,cos,PI:P}=Math, V=(...p)=>new T.Vector3(...p);
 let s=504,r=(a=0,b=1)=>a+(b-a)*((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 function M(color,name='timber',roughness=.7,metalness=0){let m=new T.MeshStandardMaterial({color,roughness,metalness});m.name=name;return m}
 const G=(g,x=0,y=0,z=0,rot=0)=>{const o=new T.Group();o.position.set(x,y,z);o.rotation.y=rot;g.add(o);return o};
 function tex(w,h,fn){
   let c=document.createElement('canvas');c.width=w;c.height=h;
   fn(c.getContext('2d'),w,h);
   let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=6;return t
 }
 const unit=new T.BoxGeometry(),orb=new T.SphereGeometry(1,16,10),tube=new T.CylinderGeometry(1,1,1,12);
 function put(g,geo,m,x=0,y=0,z=0,a=1,b=1,c=1){
   let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(a,b,c);g.add(o);return o
 }
 const B=(g,m,x,y,z,a,b,c)=>put(g,unit,m,x,y,z,a,b,c);
 const ball=(g,m,x,y,z,a,b=a,c=a)=>put(g,orb,m,x,y,z,a,b,c);
 function rod(g,m,aa,bb,d,rad=d,k=12){
   let a=V(...aa),b=V(...bb),p=a.clone().lerp(b,.5),l=a.distanceTo(b);
   let o=rad===d&&k===12?put(g,tube,m,p.x,p.y,p.z,d,l,d):put(g,new T.CylinderGeometry(rad,d,l,k),m,p.x,p.y,p.z);
   o.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize());return o
 }
 function arc(g,m,arr,d,k=16,n=8,loop=false){
   return put(g,new T.TubeGeometry(new T.CatmullRomCurve3(arr.map(p=>V(...p)),loop),k,d,n,loop),m)
 }
 function pot(g,m,x,y,z,pts,k=32){
   let geo=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),k);return put(g,geo,m,x,y,z)
 }
 function ring(g,m,x,y,z,R,d,n=32){let o=put(g,new T.TorusGeometry(R,d,7,n),m,x,y,z);o.rotation.x=P/2;return o}
 const gold=M(0xddaa5b,'bronze',.32,.54),iron=M(0x49372f,'iron',.38,.43),ink=M(0x342532,'timber'),oil=M(0x5a3427),dark=M(0x422624),carved=M(0x74503c);
 H.k={sin,cos,P,V,r,M,G,tex,put,B,ball,rod,arc,pot,ring,gold,iron,ink,oil,dark,carved};
 const room=H.group('梁架与杉木天井'),clay=M(0xb58450,'plaster'),ochre=M(0xc59a64,'plaster'),mid=M(0x976943,'plaster'),panels=[0x80513a,0x7a503b,0x78503a,0x754733,0x6e4734].map(c=>M(c,'cedar'));
 let ceiling=G(room,0,3.46,-4.03,-.495);
 for(let i=-9;i<=9;i++)for(let j=-3;j<=3;j++)B(ceiling,panels[Math.floor(r(0,5))],i*.411,.026,j*1.865,.408,.048,1.862);
 for(let j=-3;j<=3;j++)B(ceiling,dark,0,-.021,(j+.5)*1.865,8,.064,.077);
 B(ceiling,dark,0,.086,0,8,.084,13);
 const back=G(room,-1.265,0,-7.05,-Math.atan2(2.52,3.999));
 const right=G(room,2.734,0,-4.53,-Math.atan2(1,-.385));
 const left=G(room,-1.265,0,-7.05,Math.atan2(1,.324));
 B(back,mid,2.36,1.728,-.103,4.96,3.46,.17);
 B(right,clay,2.6,1.73,-.098,5.41,3.46,.176);
 B(left,ochre,-3.814,1.73,-.15,7.83,3.46,.083);
 for(let [g,w] of [[back,4.735],[left,-7.42],[right,5.075]]){
   for(let [h,hh,d] of [[.073,.146,.075],[3.35,.16,.085],[3.435,.047,.14]])B(g,dark,w/2,h,.038,Math.abs(w),hh,d);
   B(g,oil,0,1.73,.036,.124,3.46,.146)
 }
 for(let x of [2.19,3.37,4.55])B(right,oil,x,1.73,.019,.111,3.46,.108);
 for(let x of [-.765,-2.675,-4.435])B(right,oil,-x,.081,.08,.042,.162,.038);
 // Recessed tokonoma, wall niche and hanging scroll.
 for(let x of [.622,1.283,2.73,4.626])B(back,oil,x,1.73,.071,.104,3.46,.175);
 B(back,ochre,1.987,1.64,.001,1.34,3.18,.021);B(back,oil,1.693,.125,.238,2.013,.25,.469);
 B(back,dark,1.729,2.83,.177,2.14,.136,.26);B(back,carved,1.729,2.64,.092,2.14,.246,.109);
 B(back,oil,1.675,1.85,.042,2.15,.077,.056);
 const paperScroll=M(0xffffff,'scroll');
 paperScroll.map=tex(284,674,(c,w,h)=>{
   c.fillStyle='#867251';c.fillRect(0,0,w,h);c.fillStyle='#d3ac70';c.fillRect(12,40,w-24,h-131);
   for(let i=0;i<300;i++){c.fillStyle='rgba(84,52,21,.09)';c.fillRect(0,r(0,h),w,r(.2,2))}
   c.fillStyle='#af4d38';c.beginPath();c.arc(156,201,47,0,2*P);c.fill();
   for(let i=0;i<36;i++){c.fillStyle='rgba(78,67,55,.09)';c.beginPath();c.moveTo(-20,343+i*5);c.bezierCurveTo(81,423+i*3,126,160+i*8,272,261+i*6);c.lineTo(272,302+i*6);c.fill()}
   for(let i=0;i<8;i++){c.strokeStyle='rgba(46,40,37,.64)';c.lineWidth=2;c.beginPath();c.moveTo(63+i*8,539);c.quadraticCurveTo(r(30,68),400,r(13,90),r(323,493));c.stroke()}
   c.fillStyle='#9f4536';c.fillRect(226,513,18,18)
 });
 B(back,paperScroll,2.152,1.563,.119,.424,1.115,.012);
 for(let y of [1,2.126])rod(back,iron,[1.883,y,.129],[2.421,y,.129],.017);
 let frame=H.group('双扇障子与透雕腰板'),L=G(frame,-1.265,0,-7.05,Math.atan2(1,.324));
 const washi=M(0xf7dfa8,'washi'),shadow=M(0xb6865c,'shadeWashi'),stain=M(0x704330);
 washi.map=tex(512,512,(c,w,h)=>{
   let g=c.createRadialGradient(274,307,36,255,267,382);g.addColorStop(0,'#fff9ed');g.addColorStop(.69,'#e6d7c5');g.addColorStop(1,'#937361');
   c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#69240e1c';
   for(let i=0;i<9800;i++){let x=r(0,w),y=r(0,h);c.beginPath();c.moveTo(x,y);c.lineTo(x+r(-6,6),y+r(-6,6));c.stroke()}
 });
 washi.emissive.setRGB(.29,.196,.12);washi.emissiveMap=washi.map;shadow.emissive.setRGB(.273,.174,.107);
 for(let d of [1.41,2.74,3.943,5.18,6.44])B(L,dark,-d,1.736,.018,.094,3.472,.14);
 for(let y of [.05,2.472,2.507,3.353])B(L,oil,-3.91,y,.04,5.02,.049,.103);
 for(let [a,b] of [[1.46,2.695],[2.79,3.896],[3.99,5.135],[5.23,6.394]]){
  let x=-(a+b)/2,w=b-a;
  B(L,washi,x,1.474,-.034,w,1.91,.022);B(L,shadow,x,2.915,-.034,w,.769,.018);
  B(L,ink,x,.278,.008,w,.551,.064);
  for(let j=0;j<=10;j++){
   let X=-a-(b-a)*j/10;
   B(L,j%3?stain:dark,X,1.495,.002,.0118,1.868,.018);
   B(L,oil,X,2.946,.004,.017,.803,.026);
  }
  for(let y of [.558,1.034,1.106,1.798,1.872,2.423,2.551,3.298])B(L,oil,x,y,.011,w,y===.558||y===2.423?.041:.016,.032);
  for(let j=0;j<5;j++){
    let t=-a-w*(j+.5)/5;B(L,dark,t,.287,.045,.055,.48,.014);
    for(let l=0;l<5;l++){
      let y=.076+l*.091;for(let h of [-1,1])rod(L,carved,[t,y+.087,.056],[t+h*.026,y+.042,.056],.004,.005,6)
    }
  }
  for(let j=0;j<12;j++){let t=-a-w*(j+.5)/12;ball(L,oil,t,2.559,.003,w/22,.036,.015)}
 }
 for(let k=0;k<2;k++){
   let x=-.39-.645*k;
   B(L,shadow,x,1.455,-.03,.594,1.085,.018);
   for(let j=-6;j<=6;j++)B(L,oil,x+j*.049,1.453,-.016,.009,1.106,.008);
   for(let y of [.854,.971,1.303,1.354,2.033,2.479])B(L,dark,x,y,.024,.642,y===.854||y===2.033?.057:.023,.051);
   B(L,dark,x-.31,1.437,.008,.033,1.204,.064);
 }
 B(L,oil,-.731,.927,.008,1.34,.148,.038);
 // Tatami mats bound with narrow woven borders.
 const R=H.group('畳席与锦缘'),F=G(R,-.235,0,-2.926,-.406);
 const reed=M(0xffde99,'tatami',.94),borders=M(0xb98862,'hem'),shadowMat=M(0x684131);
 reed.map=tex(1024,512,(c,w,h)=>{
   c.fillStyle='#edce99';c.fillRect(0,0,w,h);
   for(let j=0;j<185;j++){
     let x=j*w/185;c.fillStyle='rgba(255,248,214,'+r(.3,.9)+')';c.fillRect(x,0,4,h);c.fillStyle='#512b1b53';c.fillRect(x+4,0,1,h);
     for(let k=0;k<17;k++){
       let y=k*32+(j%2)*16;c.fillStyle='#532f173b';c.fillRect(x+.31,y+1,4,3);c.fillStyle='#ffffff9f';c.fillRect(x+.3,y,4,1);
     }
   }
 });
 for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++){
   let x=1.83*i+.196,z=.915*j+.412;
   B(F,reed,x,-.03,z,1.828,.06,.912);for(let d of [-1,1])B(F,borders,x,.001,z+d*.435,1.828,.003,.041)
 }
 B(F,shadowMat,0,-.091,0,12,.054,10);
 let carpet=M(0xbd261a,'velvet'),edge=M(0xf1a774,'hem'),cr=G(R,2.028,.007,-4.314,-.444);
 B(cr,carpet,0,0,0,1.789,.011,1.962);
 for(let d of [-1,1]){
    B(cr,edge,0,.006,d*.977,1.79,.002,.009);B(cr,edge,d*.892,.006,0,.009,.002,1.95)
 }
 let petal=M(0xffdbb6,'silk');
 for(let i=0;i<93;i++){
   let x=r(-.872,.872),z=r(-.94,.94);
   for(let j=0;j<5;j++){
     let a=j*2*P/5;ball(cr,petal,x+.014*cos(a),.0068,z+.014*sin(a),.015,.0013,.008).rotation.y=-a
   }
 }
}

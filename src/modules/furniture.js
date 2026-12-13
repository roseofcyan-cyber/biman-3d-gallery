function buildFurniture(T,H){
 const {sin,cos,P,V,r,M,G,tex,put,B,ball,rod,arc,pot,ring,gold,iron,ink,oil,dark,carved}=H.k;
 const table=H.group('圆桌 · 榉木面与曲足'),g=G(table,-.154,0,-3.628,-.134);
 const honey=M(0xce8d55,'table',.459,.045),rim=M(0xc0875a,'tableEdge',.4),apron=M(0x905139,'tableEdge',.62);
 pot(g,honey,0,0,0,[[0,.287],[.642,.287],[.655,.29],[.663,.298],[.666,.31],[.666,.341],[.664,.349],[.658,.353],[.651,.355],[.38,.355],[.046,.355],[0,.355]],128);
 pot(g,apron,0,0,0,[[.523,.289],[.528,.245],[.536,.231],[.559,.226],[.576,.232],[.581,.245],[.592,.26],[.616,.282],[.615,.29],[.523,.289]],96);
 ring(g,rim,0,.348,0,.6633,.0029,128);ring(g,apron,0,.305,0,.665,.003,122);ring(g,rim,0,.282,0,.617,.009,110);
 for(let i=0;i<4;i++){
   const leg=G(g,0,0,0,i*P/2+.362);
   leg.position.set(.041*sin(leg.rotation.y),0,.041*cos(leg.rotation.y));
   B(leg,apron,0,.252,.54,.139,.077,.111);B(leg,rim,0,.226,.554,.122,.01,.116);ball(leg,iron,0,.246,.596,.009,.009,.003);
   let a=new T.Shape();
   a.moveTo(-.063,.281);a.lineTo(.086,.281);a.bezierCurveTo(.012,.19,.033,.071,.083,.013);
   a.quadraticCurveTo(.078,0,.044,.003);a.lineTo(-.004,.005);a.bezierCurveTo(-.042,.052,-.008,.183,-.063,.281);
   let geo=new T.ExtrudeGeometry(a,{depth:.062,bevelThickness:.007,bevelSize:.006,bevelSegments:4,curveSegments:16});
   put(leg,geo,apron,.031,0,.538).rotation.y=-P/2;
   for(let d of [-1,1])arc(leg,rim,[[d*.036,.239,.588],[d*.036,.176,.577],[d*.036,.102,.579],[d*.036,.018,.612]],.003,13)
 }
 const seat=H.group('空座 · 青竹纹座布团'),ed=M(0x859346,'piping',.9),knot=M(0xb08b4e,'thread');
 function cushion(x,z,rot,k){
   let c=G(seat,x,.049,z,rot),fabric=M(0xffffff,'cotton',.96);
   fabric.map=tex(768,768,(ctx,w,h)=>{
     ctx.fillStyle=k?'#a2b05c':'#a0ad63';ctx.fillRect(0,0,w,h);
     if(!k){ctx.translate(w,0);ctx.rotate(P/2)}
     for(let j=-1;j<38;j++){
       let t=20.9*j+2;ctx.fillStyle=['#58763b','#9ba353','#91a455','#d1cb84','#657e41'][j%5]||'#7d934e';ctx.fillRect(t,-5,16,h+10);
       for(let n=0;n<6;n++){
         let y=r(-320,690);ctx.fillStyle=r()<.5?'rgba(253,241,159,.54)':'rgba(61,109,66,.54)';ctx.fillRect(t+r(0,3),y,r(3,14),r(67,370))
       }
     }
     for(let j=0;j<w;j+=2){ctx.fillStyle=j%4===0?'#162c1432':'#fdf5b931';ctx.fillRect(j,0,1,h);ctx.fillRect(0,j,w,1)}
     ctx.strokeStyle='#766c39';ctx.lineWidth=11;ctx.strokeRect(1,1,w-2,h-2)
   });
   const pt=(u,v,side)=>{
     let rad=Math.max(Math.abs(u),Math.abs(v)),dist=Math.hypot(u,v);
     let wr=.004*cos(25*dist+3*u)*Math.pow(rad,6)+.004*cos(25*Math.atan2(v,u))*Math.exp(-dist*6);
     let hi=Math.pow(Math.max(0,(1-u*u)*(1-v*v)),.46);
     let valley=.032*Math.exp(-dist*dist*49)+.004*Math.exp(-110*(u-v)**2)+.004*Math.exp(-110*(u+v)**2);
     let y=side>0?.064*hi-valley+wr:-.046*hi+wr*.19;
     return [u*(.323+.026*(1-v*v)),y+.014*u*u*v*v,v*(.318+.027*(1-u*u))]
   };
   const N=44;
   for(let side of [1,-1]){
     let p=[],uv=[],idx=[];
     for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
       p.push(...pt(2*i/N-1,2*j/N-1,side));uv.push(i/N,j/N);
       let a=j*(N+1)+i,b=a+1,d=a+N+1,e=d+1;
       if(j<N&&i<N)idx.push(...(side===1?[a,d,b,b,d,e]:[a,b,d,b,e,d]))
     }
     const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();put(c,geo,fabric)
   }
   for(let d of [-1,1]){
     let line=[],line2=[];
     for(let j=0;j<=36;j++){
       let t=j/18-1;
       for(let [arr,u,v] of [[line,d,t],[line2,t,d]]){
         let [x,_,z]=pt(u,v,1);arr.push([x,.014*u*u*v*v,z])
       }
     }
     arc(c,ed,line,.005,36);arc(c,ed,line2,.005,36);
     for(let f of [-1,1]){
       let a=G(c,.321*d,.013,.317*f,Math.atan2(d,f));
       rod(a,knot,[0,0,0],[0,-.012,.021],.005);
       ball(a,knot,0,-.012,.021,.009);
       for(let j=0;j<8;j++)arc(a,knot,[[0,-.013,.024],[r(-.006,.006),-.03,.043],[r(-.022,.022),-.053,r(.063,.091)]],.0018,5,4)
     }
     rod(c,knot,[-.015,.029,-.015*d],[.015,.029,.015*d],.003)
   }
 }
 cushion(-1.118,-3.68,-.388,0);cushion(.858,-3.222,-.394,1);
 // Scattered karuta with individually inked motifs.
 const cards=H.group('散落的纸牌'),stock=M(0xe3cca1,'cardEdge'),border=M(0x443431,'cardInk');
 const pictures=[0xab422e,0xb3a068,0x466473,0x52433a].map((tone,j)=>{
  let m=M(0xffffff,'card');
  m.map=tex(146,215,(c,w,h)=>{
    c.fillStyle='#e1cda2';c.fillRect(0,0,w,h);c.strokeStyle='#543c31';c.lineWidth=7;c.strokeRect(5,5,w-10,h-10);
    c.fillStyle=['#bb5031','#b8a45f','#4e6f81','#57443e'][j];c.beginPath();c.arc(71,91,48,0,P*2);c.fill();
    c.strokeStyle='#443024';c.lineWidth=3;c.beginPath();c.moveTo(23,169);c.quadraticCurveTo(117,91,76,30);c.stroke();
    for(let i=0;i<8;i++){c.fillStyle=i%2?'#ead6a1':'#303747';c.beginPath();c.ellipse(56+r(-23,34),120-9*i,19,6,r(-1,1),0,2*P);c.fill()}
    c.fillStyle='#8f3025';c.fillRect(97,157,20,29)
  });return m
 });
 for(let [i,[u,v]] of [[588,681],[652,711],[678,691],[659,675],[701,699],[739,707],[778,721],[879,686],[1047,669],[1007,692],[1041,704]].entries()){
   let d=942/(v-360),g=G(cards,(u-640)*d/780,.006+i*.00077,-d,r(-1.4,1.4));
   B(g,border,0,0,0,.074,.003,.102);B(g,stock,0,.0016,0,.071,.0013,.098);
   put(g,new T.PlaneGeometry(.071,.099),pictures[i%4],0,.0025).rotation.x=-P/2
 }
 // Eight-sided ceiling lantern, faceted shoulders and braided purple tassel.
 let glow=M(0xf5e6bb,'lampSilk',.92),bone=M(0xb8934a,'lampFrame',.38,.35),purple=M(0x573163,'tassel'),mulberry=M(0x8c4a89,'tassel');
 glow.emissive.setRGB(1.43,1.023,.483);
 const h=H.group('八角绢灯与紫穗'),L=G(h,-.096,2.357,-3.073,.198);
 H.lamp=V(-.096,2.357,-3.073);H.ceilingLights=[];
 const profile=[[.052,-.151],[.231,-.111],[.317,-.047],[.317,.076],[.225,.134],[.04,.163]];
 const coord=(n,t)=>[sin(n*P/4)*t[0],t[1],cos(n*P/4)*t[0]];
 let lantern=pot(L,glow,0,0,0,profile,8);lantern.userData.noShadow=true;glow.side=T.DoubleSide;lantern.geometry=lantern.geometry.toNonIndexed();lantern.geometry.computeVertexNormals();
 for(let i=0;i<8;i++){
   for(let j=0;j<profile.length;j++){
      let a=coord(i,profile[j]),b=coord(i+1,profile[j]);
      rod(L,bone,a,b,j===1||j===4?.0037:.0047);
      if(j>0)rod(L,bone,a,coord(i,profile[j-1]),.0036);
   }
   let a=coord(i,[.321,0]),b=coord(i+1,[.321,0]);
   for(let y of [-.032,.061])rod(L,bone,[.85*a[0]+.15*b[0],y,.85*a[2]+.15*b[2]],[.15*a[0]+.85*b[0],y,.15*a[2]+.85*b[2]],.0024);
   for(let t of [.15,.85])rod(L,bone,[a[0]*t+b[0]*(1-t),-.032,a[2]*t+b[2]*(1-t)],[a[0]*t+b[0]*(1-t),.061,a[2]*t+b[2]*(1-t)],.0023)
 }
 pot(L,gold,0,0,0,[[0,.147],[.08,.151],[.08,.162],[.05,.168],[.028,.19],[.054,.205],[.04,.219],[.019,.242],[0,.249]]);
 rod(L,iron,[0,.21,0],[0,1.119,0],.011);pot(L,gold,0,1.06,0,[[.011,0],[.079,.018],[.085,.039],[0,.039]]);
 for(let i=0;i<4;i++)ball(L,i%2?mulberry:gold,0,-.152-i*.018,0,.021-i*.002,.015,.021-i*.002);
 ball(L,purple,0,-.235,0,.025,.037,.025);ring(L,gold,0,-.243,0,.024,.004);
 for(let i=0;i<66;i++){
   let a=i*2.39996,d=.015+.015*Math.sqrt((i+.5)/66);
   arc(L,i%3?purple:mulberry,[[d*cos(a)*.55,-.228,d*sin(a)*.55],[d*cos(a),-.279,d*sin(a)],[.007+d*cos(a),-.369,d*sin(a)],[.009+d*cos(a)*.92,r(-.422,-.393),d*sin(a)]],.0037,9,5)
 }
 for(let [u,v,d] of [[425,94,4.602],[425,128,4.602],[1079,105,3.377],[1079,152,3.377]]){
   let x=(u-640)*d/780,y=1.22+(360-v)*d/780,o=G(h,x,y,-d,.615);
   H.ceilingLights.push(V(x,y,-d));
   rod(o,iron,[0,.043,0],[0,3.46-y,0],.0025);
   let frame=M(0x9b7140,'miniFrame',.5,.27);frame.emissive.setRGB(.035,.013,.004);
   B(o,frame,0,0,0,.105,.113,.105);for(let q of [-1,1]){
     B(o,gold,0,.057*q,0,.121,.006,.121);ball(o,gold,0,.067*q,0,.017,.014,.017)
   }
   for(let j=0;j<4;j++){
      let t=G(o,0,0,0,j*P/2),star=new T.Shape();
      for(let k=0;k<10;k++){let a=k*P/5,rad=k%2?.016:.04;star[k?'lineTo':'moveTo'](rad*sin(a),rad*cos(a))}
      star.closePath();put(t,new T.ExtrudeGeometry(star,{depth:.002,bevelEnabled:false}),glow,0,0,.053)
   }
 }
 const stand=H.group('白梅纹行灯'),S=G(stand,1.206,.006,-3.897,.278);H.floorLight=V(1.206,.317,-3.897);
 const cherry=M(0xffffff,'paperLamp');cherry.emissive.setRGB(2.12,1.246,.701);
 cherry.map=tex(768,768,(c,w,h)=>{
    let grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#b65138');grad.addColorStop(.7,'#ffb26a');grad.addColorStop(1,'#ffdc98');c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let i=0;i<62;i++){
      let x=r(0,w),y=r(0,h),a=r(6,23);
      for(let j=0;j<5;j++){c.fillStyle=i%3?'#fff3c7':'#f98762';c.beginPath();let t=2*P*j/5;c.ellipse(x+cos(t)*a,y+sin(t)*a,a,a*.62,t,0,2*P);c.fill()}
    }
 });cherry.emissiveMap=cherry.map;cherry.side=T.DoubleSide;
 put(S,new T.CylinderGeometry(.087,.087,.566,20,1,true),cherry,0,.308,0).userData.noShadow=true;
 for(let y of [.016,.59]){ring(S,bone,0,y,0,.085,.006);rod(S,bone,[0,y,0],[0,y+.006,0],.086,.086,26)}
 for(let j=0;j<6;j++)rod(S,bone,[.087*sin(j*P/3),.011,.087*cos(j*P/3)],[.087*sin(j*P/3),.59,.087*cos(j*P/3)],.0017)
}

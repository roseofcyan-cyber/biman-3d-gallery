// 02 • Courtyard-facing rooms. Local +Z points from the shoji into the garden.
// Dimensions in metres. Timber, rails, transoms and latticework all have depth.
function buildRooms(T,H){
 const V=(...p)=>new T.Vector3(...p),PI=Math.PI,tau=PI*2;
 let seed=37112;const R=(a,b)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const M=(color,name='joinery',roughness=.79,metalness=0)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});m.name=name;return m};
 const wood=[0x72452e,0x573828,0x4f3025,0x794b32,0x583126,0x5d392a].map(c=>M(c));
 const plank=()=>wood[Math.floor(R(0,6))],dk=M(0x432b25),oak=M(0x936342),black=M(0x291e1d),sand=M(0xe4ceaa,'stucco'),grey=M(0xb9af98,'stucco'),stone=M(0x68605c,'rock'),tile=M(0x465263,'tile'),rim=M(0x5a626e,'tile'),reed=M(0x9e7245),metal=M(0x957750,'brass',.32,.68);
 const unit=new T.BoxGeometry(),cy=new T.CylinderGeometry(1,1,1,12),ball=new T.SphereGeometry(1,16,8);
 let G;
 const place=(g,p,d,m,rot)=>{const o=new T.Mesh(g,m);o.position.set(...p);o.scale.set(...d);if(rot)o.rotation.set(...rot);G.add(o);return o};
 const B=(x,y,z,w,h,d,m=dk,r)=>place(unit,[x,y,z],[w,h,d],m,r);
 const post=(x,y,z,r,h,m=oak)=>place(cy,[x,y,z],[r,h,r],m);
 const beam=(a,b,r,m)=>{let u=V(...a),v=V(...b),l=v.clone().sub(u),p=u.lerp(v,.5);let o=place(cy,p.toArray(),[r,l.length(),r],m);o.quaternion.setFromUnitVectors(V(0,1,0),l.normalize());return o};
 function paper(type){
    const m=M(0xe9dec0,type,.96);
    const c=document.createElement('canvas');c.width=384;c.height=640;let ctx=c.getContext('2d');
    const g=ctx.createRadialGradient(208,338,28,142,309,398);
    g.addColorStop(0,'#fffef5');g.addColorStop(.58,'#f9f3dc');g.addColorStop(1,'#a29782');ctx.fillStyle=g;ctx.fillRect(0,0,384,640);
    for(let i=0;i<13000;i++){let x=R(0,384),y=R(0,640);ctx.lineWidth=R(.25,1.2);ctx.strokeStyle=i%3?'#765c3212':'#fffef542';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+R(-4,4),y+R(-7,7));ctx.stroke()}
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;m.map=map;m.emissiveMap=map;
    m.emissive.setRGB(...({washi:[.64,.64,.51],dimPaper:[.031,.014,.006],endPaper:[.32,.241,.132],highPaper:[.028,.026,.035],cream:[.15,.086,.047]}[type]));
    return m
 }
 const white=paper('washi'),dim=paper('dimPaper'),left=paper('endPaper'),high=paper('highPaper'),honey=paper('cream');
 function lattice(x,y,z,w,h,cols,rows,pane,thick=.035,sticks=.014){
   if(pane) B(x,y,z-.012,w-.012,h-.016,.014,pane);
   for(let j=0;j<=cols;j++)B(x+(j/cols-.5)*w,y,z,(j===0||j===cols)?thick:sticks,h+.006,thick*1.27,j===0||j===cols?dk:plank());
   for(let j=0;j<=rows;j++)B(x,y+(j/rows-.5)*h,z+.003,w,j===0||j===rows?thick:sticks,thick,j===0||j===rows?dk:plank());
 }
 function sill(x,z,w,y){
   B(x,y-.09,z,w,.18,.095,wood[1]);B(x,y+.014,z,w,.038,.171,wood[2]);
   for(let i of [-.07,-.036,.003,.034,.068])B(x,y+.037,z+i,w,.012,.011,oak);
 }
 function floor(lo,hi,depth,top=.43){
   const n=Math.ceil((hi-lo)/.21);
   for(let j=0;j<n;j++){
     let x=lo+(hi-lo)*(j+.5)/n;
     B(x,top-.033,-depth*.50+.046,(hi-lo)/n-.0025,.066,depth,plank());
     if(j%3===0)for(let v of [-.043,.043])post(x+v,top,-.074,.005,.0016,metal)
   }
   for(let k=0;k<4;k++)B((lo+hi)/2,top-.125,-k*depth/4-.02,hi-lo,.13,.115,wood[0]);
   B((lo+hi)/2,top-.078,.051,hi-lo,.136,.065,dk);
   for(let x=hi-.069;x>lo;x-=1.12){
    B(x,.08,-.092,.223,.168,.23,stone);B(x,.2,-.092,.14,.304,.14,plank());
   }
   B((lo+hi)/2,.16,-depth*.8,hi-lo,.46,.065,black);
 }
 function roof(lo,hi,y){
   const l=hi-lo,center=.5*(lo+hi);
   B(center,y-.109,-.49,l,.157,1.92,wood[1]);
   B(center,y,.033,l,.139,.168,black);
   for(let x=lo+.04;x<hi;x+=.18){
     B(x,y-.114,.132,.065,.097,.783,plank(),[.126,0,0]);
     B(x,y-.147,.525,.058,.061,.018,oak,[.126,0,0])
   }
   B(center,y+.012,.494,l+.04,.144,.108,dk,[.115,0,0]);
   B(center,y+.062,.524,l+.06,.043,.105,rim,[.115,0,0]);
   const angle=.318;
   B(center,y+.313,-.141,l,.083,1.59,tile,[angle,0,0]);
   for(let x=lo+.04;x<hi;x+=.158){
     beam([x,y+.09,.623],[x,y+.581,-.876],.05,tile);
     beam([x,y+.09,.62],[x,y+.081,.64],.053,rim);
     beam([x,y+.079,.64],[x,y+.078,.644],.031,tile)
   }
 }
 G=H.group('对面回廊和格扇');
 G.position.set(0,0,-5.35);G.rotation.y=-Math.atan(.68);
 const x0=-4.85,x1=1.933;
 floor(x0,x1,2.46);
 // The paper wall is set back from the outer lattice. This spacing reveals the lit floor under it.
 for(let i=0;i<8;i++){
   let w=.842,x=x1-.42-w*i;
   lattice(x,1.53,-1.32,w-.01,2.047,i<2?1:3,i<2?1:6,i<2?white:i===2?honey:dim,.024,.009);
   B(x,.503,-1.13,w,.123,.047,plank());
   if(i%2===0){B(x-.34,1.38,-1.095,.028,.121,.009,black);B(x-.34,1.38,-1.088,.013,.093,.006,metal)}
 }
 B(-1.44,1.78,-1.485,6.78,3.2,.11,grey);
 for(let x of [x1,x1-1.68,x1-3.36,x1-5.04,x0]){
   for(let z of [-1.08,0]){
     B(x,1.666,z,.125,2.62,.122,plank());B(x,.504,z,.142,.148,.147,black);
     B(x,2.46,z,.138,.185,.151,wood[3]);B(x,2.55,z,.221,.072,.239,dk)
   }
   B(x,2.6,-.424,.126,.141,1.636,plank())
 }
 for(let k=0;k<4;k++){
   const x=x1-.84-1.68*k;
   sill(x,0,1.68,.49);
   lattice(x,1.492,.01,1.57,1.896,2,3,null,.043,.026);
   lattice(x,2.507,.014,1.51,.132,8,1,null,.014,.012);
   B(x,2.401,.048,1.702,.084,.103,black);
   for(let q of [-1,1])B(x+q*.418,.567,.012,.76,.12,.052,wood[0]);
 }
 for(let j=0;j<3;j++){
   B(-1.47,2.58+j*.078,-.08,6.899,.055,.316,j===1?black:wood[0])
 }
 B(-1.43,2.64,-.61,6.86,.063,1.33,wood[2]);
 // Open side of the bright landing, with a return against the plastered wing.
 for(let y of [.55,1.12,1.86,2.43])B(x1,y,-.537,.037,.045,1.05,dk);
 B(x1,1.483,-.557,.046,1.937,.043,dk);
 for(let i=0;i<7;i++)B(x1-.09,1.505,-1.31-.15*i,.102,2.32,.056,wood[1]);
 roof(x0-.145,x1+.21,2.681);
 // Second storey behind the tiled edge.
 B(-1.46,3.886,-.81,6.951,2.54,.186,sand);
 for(let i=0;i<4;i++)lattice(x1-.835-i*1.68,3.757,-.676,1.55,1.38,7,4,high);
 for(let i=0;i<42;i++)B(x1-i*.163,3.388,-.294,.064,.769,.061,plank());
 for(let y of [3.005,3.71,3.796])B(-1.4,y,-.286,6.93,.063,.093,dk);
 roof(x0-.12,x1+.27,4.69);
 // Left return seen through the gap in the blind.
 G=H.group('左廊窗纸');G.position.set(0,0,-6.19);
 floor(-7.62,-3.31,1.6,.36);
 B(-5.47,1.84,-.22,4.33,3.37,.17,sand);
 for(let j=0;j<5;j++){
  const x=-3.76-j*.851;lattice(x,1.316,.013,.84,1.764,4,6,j===0?honey:left,.035,.014);
  B(x,.523,.041,.837,.24,.045,wood[1]);B(x,2.421,.035,.84,.37,.068,sand)
 }
 for(let x=-3.32;x>=-7.59;x-=1.418)B(x,1.511,.069,.117,2.34,.117,dk);
 B(-5.48,2.264,.034,4.33,.12,.124,dk);sill(-5.48,.01,4.33,.384);roof(-7.63,-3.26,2.616);
 B(-3.29,1.505,-.77,.114,2.8,1.56,sand);
 // Short return and recess behind the end post.
 B(-3.31,1.117,-1.67,1.08,2.44,.11,grey);
 G=H.group('廊角窗框');
 B(2.127,1.684,-5.61,1.51,3.23,.12,dk);
 lattice(2.212,1.54,-5.508,1.38,1.95,2,2,honey,.04,.019);
 B(2.34,.31,-4.924,1.44,.24,1.226,wood[0]);
 B(2.64,1.493,-4.95,.115,2.39,1.71,wood[2]);
 B(2.25,2.787,-4.85,1.72,.205,1.53,wood[2]);
 // Right wing and the deeply set window behind the palm.
 G=H.group('侧房与高窗');G.position.set(1.945,0,-4.05);G.rotation.y=-.137;
 B(1.75,2.21,-.176,3.51,4.53,.21,sand);
 B(1.73,.134,-.071,3.56,.262,.166,stone);
 for(let j=0;j<=3;j++)B(j*1.168,1.61,.016,.087,2.978,.091,wood[0]);
 for(let y of [.259,.376,2.781,3.006])B(1.741,y,.021,3.545,.057,.113,dk);
 lattice(1.17,1.997,.061,1.624,1.408,11,8,high,.054,.014);
 B(1.17,1.225,.105,1.794,.074,.174,wood[1]);B(1.17,2.756,.09,1.905,.072,.215,wood[1]);
 B(1.173,.797,.008,2.142,.807,.046,sand);
 roof(-.08,3.542,3.04);
 // Pair of summer glass bells and loose narrow papers.
 G=H.group('廊外风铃');
 const stem=M(0x352625),pool=M(0x6bb7bd,'glaze',.13,.26);
 for(let k=0;k<2;k++){
   const x=1.094+.267*k,z=-4.302+.142*k,y=2.447;
   post(x,y+.075,z,.003,.192,stem);
   const profile=[new T.Vector2(.063,-.039),new T.Vector2(.078,.006),new T.Vector2(.061,.045),new T.Vector2(.034,.062),new T.Vector2(.006,.067)];
   let bell=M(k?0x826952:0x738d91,'glaze',.21,.41);bell.side=T.DoubleSide;
   place(new T.LatheGeometry(profile,22),[x,y,z],[1,1,1],bell);
   place(new T.TorusGeometry(.065,.004,6,20),[x,y-.039,z],[1,1,1],pool,[PI/2,0,0]);
   post(x,y-.071,z,.002,.092,stem);
   place(ball,[x,y-.051,z],[.013,.02,.013],metal);
   const tag=B(x,y-.224,z,.037,.218,.003,k?M(0xebd792,'streamer'):M(0x8bc8de,'streamer'));
   tag.userData.dynamic=true;
   H.motion.push(t=>{let a=.067+.134*Math.sin(t*1.8+k)+.043*Math.sin(t*2.37+1.4*k);tag.rotation.set(a*.75,.32+.38*Math.sin(t*1.12+.43*k),a);tag.position.set(x+.109*Math.sin(a),y-.115-.109*Math.cos(a),z-.109*Math.sin(a*.75))})
 }
}
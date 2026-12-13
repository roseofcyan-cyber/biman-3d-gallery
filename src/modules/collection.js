// Cabinet of festival keepsakes, wall displays and folded birds.
// Wall frames are parent transforms in metres. The meshes remain free of camera transforms.
function buildCollection(T,H){
 const {sin,cos,PI}=Math,tau=2*PI,V=(...p)=>new T.Vector3(...p);
 let seed=280114;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
 const dx=3.999,dz=2.52,L=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx),wallYaw=-Math.atan2(1,-.385),wScale=Math.hypot(1,.385);
 const group=(parent,x,y,z,angle=0,scale=1)=>{let g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;g.scale.setScalar(scale);parent.add(g);return g};
 const back=name=>group(H.group(name),2.734,0,-4.53,yaw);
 const right=name=>group(H.group(name),2.734,0,-4.53,wallYaw);
 const M=(color,name='lacquer',roughness=.54,metalness=0,side=T.FrontSide)=>{
   let m=new T.MeshStandardMaterial({color,roughness,metalness,side});m.name=name;return m};
 const cloth=(color)=>M(color,'crepe',.88,0,T.DoubleSide),paper=(color)=>M(color,'paperFold',.83,0,T.DoubleSide);
 const box=new T.BoxGeometry(),orb=new T.SphereGeometry(1,14,10),bead=new T.SphereGeometry(1,9,6),pole=new T.CylinderGeometry(1,1,1,10),cone=new T.CylinderGeometry(.05,1,1,12),coin=new T.CylinderGeometry(1,1,1,26);
 const cache=new Map();
 const hoop=frac=>{if(!cache.has(frac))cache.set(frac,new T.TorusGeometry(1,frac,6,28));return cache.get(frac)};
 const add=(p,geo,m,x,y,z,a=1,b=a,c=a,rx=0,ry=0,rz=0)=>{
   let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(a,b,c);p.add(o);return o};
 const B=(p,m,...a)=>add(p,box,m,...a),E=(p,m,...a)=>add(p,orb,m,...a),S=(p,m,...a)=>add(p,bead,m,...a);
 const ring=(p,m,x,y,z,r,t=.08,rx=0,ry=0,rz=0)=>add(p,hoop(t),m,x,y,z,r,r,r,rx,ry,rz);
 const line=(p,m,a,b,r)=>{
   let v=V(...a),w=V(...b),len=v.distanceTo(w),d=w.clone().sub(v).normalize();
   let o=add(p,pole,m,...v.lerp(w,.5).toArray(),r,len,r);o.quaternion.setFromUnitVectors(V(0,1,0),d);return o
 };
 const sweep=(p,m,points,r,steps=10)=>{
   let c=new T.CatmullRomCurve3(points.map(v=>V(...v)));
   return add(p,new T.TubeGeometry(c,steps,r,5),m,0,0,0)
 };
 function canvasMat(width,height,name,draw){
   const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
   const c=canvas.getContext('2d');draw(c,width,height);
   let m=paper(0xffffff);m.name=name;m.map=new T.CanvasTexture(canvas);m.map.colorSpace=T.SRGBColorSpace;m.map.anisotropy=4;
   return m
 }
 const dark=M(0x301b20,'wood',.73),wood=M(0x5c2c1f,'wood',.73),oak=M(0x905135,'wood',.73),panel=M(0x66442f,'wood',.73);
 const red=M(0xc42723),saffron=M(0xeca345),rust=M(0xab3925),wine=M(0x811224),black=M(0x211a24),ink=M(0x130f19),green=M(0x1e665a),pink=M(0xe49484);
 const pearl=M(0xfff1d1,'porcelain',.33),ivory=M(0xecd8ac,'porcelain',.33),blanc=M(0xfff9e8,'porcelain',.33),navy=M(0x24324b,'lacquer',.36),brass=M(0xc4863e,'brass',.39,.52),gold=M(0xeebf5a,'brass',.37,.37);
 const buff=M(0x986342,'toy',.98),suede=M(0xc79f69,'toy',.98),cream=M(0xf0d3a3,'toy',.98),limb=M(0x59312b,'toy',.98);
 function ume(c,x,y,r,body,center){
   c.save();c.translate(x,y);c.rotate(R(-.55,.55));
   for(let i=0;i<5;i++){
     c.fillStyle=body;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.75,-r*.62,-.33*r,-r*1.13,0,-r*.83);
     c.bezierCurveTo(.32*r,-r*1.12,.75*r,-r*.56,0,0);c.closePath();c.fill();
     c.strokeStyle=center;c.lineWidth=Math.max(.45,r*.034);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*.45);c.stroke();c.rotate(tau/5);
   }
   c.fillStyle=center;c.beginPath();c.arc(0,0,r*.135,0,tau);c.fill();c.restore()
 }
 function landscape(c,w,h,goldground=false){
   c.fillStyle=goldground?'#bf8d3e':'#eee2be';c.fillRect(0,0,w,h);
   let s=R(.18,.75)*w;
   c.fillStyle=goldground?'#fff1b9':'#c56d41';c.beginPath();c.arc(s,.252*h,w*.13,0,tau);c.fill();
   for(let i=0;i<4;i++){
     c.fillStyle=(goldground?['#d5b161','#988660','#696e50','#514339']:['#d4c0a0','#998b76','#787366','#545752'])[i];
     let a=h*(.45+.14*i),phase=R(0,5);
     c.beginPath();c.moveTo(0,h);
     for(let j=0;j<=50;j++)c.lineTo(j*w/50,a+h*(.086*sin(j*.12+phase)+.023*sin(.373*j)+R(-.013,.013)));
     c.lineTo(w,h);c.fill()
   }
   for(let k=0;k<3;k++){
     let x0=R(-.25,.19)*w,y0=h*.89,x1=R(.43,.92)*w,y1=R(.23,.7)*h;
     c.strokeStyle='#523226';c.lineWidth=2.5;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1*.87,y0,x1,y1);c.stroke();
     for(let j=0;j<18;j++)ume(c,x1+R(-.24,.18)*w,y1+R(-.115,.11)*h,w*R(.015,.051),pick(['#edd9a9','#f6ecdb','#b03523','#ed8766']),'#b18546')
   }
   for(let i=0;i<550;i++){c.fillStyle=pick(['#4b20141c','#ffefbc38']);c.fillRect(R(0,w),R(0,h),R(1,5),R(1,3))}
 }
 const alcove=back('陈列架 · 木格与金地画板');
 B(alcove,panel,-.929,1.382,.044,1.812,1.984,.043);
 for(let j=0;j<12;j++)B(alcove,dark,-j*.145-.1,1.35,.072,.007,1.966,.011);
 for(let x of [-1.805,-.072]){
   B(alcove,dark,x,1.198,.201,.122,2.394,.352);
   B(alcove,wood,x,1.211,.386,.134,2.336,.024);
   B(alcove,brass,x,1.286,.402,.017,1.852,.006);
   for(let y of [.164,1.714,2.27])B(alcove,brass,x,y,.405,.098,.016,.009)
 }
 const deck=(u,w,y,z=.431)=>{
   B(alcove,wood,u,y-.03,(z+.036)/2,w,.06,z-.036);
   B(alcove,dark,u,y-.058,z-.02,w,.03,.045);
   B(alcove,oak,u,y-.012,z,w,.027,.017);
   B(alcove,brass,u,y-.005,z+.01,w,.004,.003)
 };
 for(let y of [.64,1.738,2.271,2.394])deck(-.929,1.884,y,y>2.38?.454:.401);
 deck(-1.335,.828,1.255,.449);deck(-.544,.85,1.108,.429);
 B(alcove,dark,-.922,.906,.188,.039,.545,.322);
 B(alcove,green,-1.296,1.265,.277,.713,.019,.314);
 for(let x of [-1.559,-1.028])B(alcove,gold,x,1.26,.437,.017,.04,.014);
 let screen=canvasMat(896,280,'goldFoil',(c,w,h)=>{
    landscape(c,w,h,true);
    for(let i=0;i<6;i++){
      c.fillStyle=i%2?'#ecbe5240':'#53280f33';c.fillRect(w*i/6,0,w/6,h);
      c.strokeStyle='#503524';c.lineWidth=3;c.strokeRect(w*i/6,0,w/6,h)
    }
 });
 for(let i=0;i<6;i++){
   let a=.258,w=.27,g=new T.PlaneGeometry(w,.445);
   for(let k=0;k<4;k++)g.attributes.uv.setX(k,(g.attributes.uv.getX(k)+i)/6);
   let x=-1.576+i*w*cos(a),yy=i%2?a:-a;
   B(alcove,black,x,1.978,.162,w,.46,.017,0,yy);
   add(alcove,g,screen,x,1.978,.173,1,1,1,0,yy)
 }
 // Two sizes of Daruma, with raised brushwork on a convex porcelain field.
 function daruma(x,y,z,k,body){
   let g=group(alcove,x,y,z,.181,k);
   const outline=[[0,.001],[.099,.001],[.107,.011],[.124,.057],[.127,.117],[.117,.184],[.081,.242],[.051,.262],[0,.268]];
   add(g,new T.LatheGeometry(outline.map(a=>new T.Vector2(...a)),26),body,0,0,0,1,1,.944);
   E(g,black,0,.175,.087,.112,.078,.034);E(g,ivory,0,.169,.093,.104,.068,.037);
   for(let i of [-1,1]){
     E(g,blanc,.048*i,.184,.124,.028,.025,.013);E(g,ink,.048*i,.184,.135,.014,.016,.007);
     S(g,blanc,i*.049+.003,.192,.142,.0034);
     sweep(g,ink,[[i*.009,.187,.131],[i*.04,.215,.125],[i*.071,.217,.111],[i*.095,.204,.107]],.008);
     sweep(g,ink,[[i*.004,.146,.131],[i*.033,.15,.131],[i*.06,.131,.118],[i*.079,.134,.114]],.005);
     for(let j=0;j<3;j++)sweep(g,gold,[[i*(.021+.024*j),.038,.093-j*.007],[i*(.016+.024*j),.064,.117-.011*j],[i*(.034+.022*j),.085,.119-j*.014]],.003,5)
   }
   S(g,rust,0,.166,.132,.013,.009,.006);
   E(g,rust,0,.134,.129,.02,.006,.004);
   ring(g,brass,0,.021,0,.106,.026,PI/2);
 }
 daruma(-1.165,1.275,.308,1.045,wine);
 daruma(-.991,1.275,.332,.641,red);
 function lucky(x,y,z,k,cat){
   let g=group(alcove,x,y,z,.192,k),coat=cat?pearl:suede,pads=cat?pink:buff;
   E(g,coat,0,.112,0,.087,.108,.079);
   E(g,cat?ivory:cream,0,.109,.046,.07,.084,.052);
   E(g,coat,0,.249,.006,.104,.098,.09);
   for(let s of [-1,1]){
     if(cat){
       add(g,cone,coat,s*.069,.319,.017,.041,.097,.032,0,0,-.212*s);
       S(g,pink,s*.071,.323,.03,.023,.032,.012)
     }else{
       E(g,coat,s*.073,.329,.012,.052,.052,.028);S(g,pads,s*.073,.329,.033,.031,.032,.014)
     }
     E(g,coat,s*.06,.038,.037,.05,.038,.049);
     E(g,pads,s*.063,.038,.071,.032,.026,.021);
     E(g,ink,s*.037,.256,.09,.01,.012,.008);S(g,blanc,s*.037,.262,.096,.004);
     E(g,cat?pearl:cream,s*.014,.224,.09,.029,.026,.018)
   }
   E(g,ink,0,.234,.11,.015,.011,.009);
   ring(g,red,0,.18,0,.076,.15,PI/2);S(g,gold,0,.17,.089,.017);
   E(g,coat,.081,.13,.052,.027,.066,.034,.12,.13,.56);
   if(cat){
     E(g,coat,-.096,.163,.047,.035,.088,.034,0,0,.316);
     E(g,coat,-.119,.244,.049,.031,.041,.033);
     for(let j=0;j<3;j++)S(g,ivory,-.133+j*.014,.259,.073,.007,.013,.008);
     E(g,brass,.044,.093,.089,.049,.069,.009,0,0,-.25);
     for(let j=0;j<3;j++)B(g,black,.034+j*.007,.073+j*.021,.099,.043,.006,.006,0,0,-.25)
   }else{
     E(g,coat,-.081,.139,.028,.028,.075,.044,0,0,-.41);
     for(let s of [-1,1])E(g,red,.042*s,.17,.088,.04,.023,.012,0,0,.26*s)
   }
 }
 lucky(-1.427,1.275,.231,1.081,false);lucky(-1.568,1.275,.357,.746,true);
 // Two miniature festival paddles with carved and lacquered inserts.
 for(let i=0;i<2;i++){
   let x=-.703+i*.137,g=group(alcove,x,1.108,.323,.139,.937);
   B(g,black,0,.018,0,.161,.036,.128);B(g,gold,0,.032,0,.149,.006,.128);
   line(g,wood,[0,.035,0],[0,.264,0],.021);B(g,dark,0,.261,0,.142,.247,.045,-.137,0,i?.067:-.076);
   const robe=i?red:navy;
   E(g,robe,0,.227,.031,.065,.1,.042);
   E(g,black,.01,.336,.047,.059,.065,.049);
   E(g,pearl,0,.326,.071,.038,.049,.035);
   for(let s of [-1,1]){
     S(g,ink,s*.015,.33,.104,.004);E(g,robe,s*.048,.234,.049,.031,.067,.033,0,0,.316*s);
     line(g,ivory,[s*.032,.282,.073],[0,.217,.077],.009);
     for(let j=0;j<4;j++)S(g,gold,R(-.04,.04),R(.18,.24),.084,.006)
   }
   E(g,gold,0,.213,.083,.061,.017,.012);E(g,red,.03,.366,.086,.026,.012,.009);
   S(g,brass,0,.097,.037,.032)
 }
 const gong=group(alcove,-.376,1.108,.305,.22);
 add(gong,coin,brass,0,.14,0,.124,.023,.124,PI/2);
 ring(gong,black,0,.14,.006,.13,.092);ring(gong,gold,0,.14,.018,.106,.031);
 E(gong,gold,0,.14,.014,.063,.063,.025);
 for(let s of [-1,1])line(gong,dark,[.091*s,0,.067],[.035*s,.154,-.032],.014);
 for(let j=0;j<9;j++)S(gong,red,sin(j*tau/9)*.08,.14+cos(j*tau/9)*.08,.019,.006);
 // Textile on a separate black hanger. Two sleeves are slightly shorter.
 const fabric=canvasMat(384,768,'sakuraSilk',(c,w,h)=>{
   let lg=c.createLinearGradient(0,0,w,0);lg.addColorStop(0,'#9d2122');lg.addColorStop(.5,'#e14e41');lg.addColorStop(1,'#bd3329');
   c.fillStyle=lg;c.fillRect(0,0,w,h);
   for(let j=0;j<9000;j++){c.fillStyle=pick(['#ffa58e21','#62132519']);c.fillRect(R(0,w),R(0,h),R(.7,3),R(1.1,6))}
   for(let [x,y,k] of [[.18,.13,27],[.71,.19,31],[.46,.52,39],[.75,.86,43],[.24,.91,33]]){
     for(let i=0;i<7;i++)ume(c,x*w+R(-52,62),y*h+R(-72,58),R(8,k),pick(['#f9dcca','#ffecdd','#f7c498']),'#b11425')
   }
   for(let y of [5,11,h-9,h-4]){c.strokeStyle='#e3bb75';c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
 });
 let rod=group(back('梅花衣桁 · 垂绢'),-.199,1.628,.569,.02);
 line(rod,black,[-.238,0,0],[.238,0,0],.012);
 for(let s of [-1,1]){
   E(rod,brass,s*.224,0,0,.024,.023,.023);S(rod,ink,s*.245,0,0,.016);
   line(rod,dark,[.174*s,.006,.002],[.174*s,.153,-.339],.008)
 }
 for(let [w,x,h,f,zo] of [[.268,0,1.023,3.4,0],[.098,-.157,.86,1.72,.021],[.104,.152,.879,1.91,.026]]){
   let geo=new T.PlaneGeometry(w,h,22,34),a=geo.attributes.position,b=geo.attributes.uv;
   for(let i=0;i<a.count;i++){
     let u=b.getX(i),v=1-b.getY(i);
     let bend=v*v*(.008*sin(8*u+.33)+.006*cos(14*u));
     a.setXYZ(i,w*(u-.5)+.004*sin(v*7+x*17),a.getY(i)+bend,.011*sin(u*f*tau+v*.9)+.005*sin(u*9*PI+v*.45)+.017*v*v);
     b.setX(i,(x+w*(u-.5)+.213)/.426);b.setY(i,1-v*h/1.023)
   }
   geo.computeVertexNormals();
   add(rod,geo,fabric,x,-h/2+.008,zo);
   const edge=[];for(let j=0;j<=22;j++){let i=34*23+j;edge.push([x+a.getX(i),a.getY(i)-h/2+.008,a.getZ(i)+zo])}
   sweep(rod,ivory,edge,.0019,28)
 }
 // Carved masks, each attached to the same rail by its own cord.
 const masks=right('民艺面具 · 注连垂纸');
 B(masks,dark,1.224,2.492,.044,2.114,.327,.054);
 B(masks,wood,1.224,2.332,.091,2.149,.034,.045);
 const shide=paper(0xffedcc);
 const N=8;
 for(let i=0;i<N;i++){
   const t=.392+i*.225,xx=t*wScale,mask=group(masks,xx,2.502+R(-.012,.017),.115,R(.37,.53),R(.89,1.04));
   mask.rotation.z=R(-.105,.105);
   let k=i%4,base=[pearl,ivory,navy,rust][k],highlight=[red,black,brass,black][k];
   line(masks,brass,[xx,2.614,.062],[xx,2.582,.146],.005);
   E(mask,base,0,.015,0,.104,.137,.067);
   E(mask,base,0,-.059,.017,.081,.081,.061);
   for(let s of [-1,1]){
     let x=.048*s;
     E(mask,base,.065*s,-.024,.045,.041,.047,.035);
     E(mask,ink,x,.007,.065,.031,.009,.009,0,0,.22*s);
     sweep(mask,highlight,[[.011*s,.038,.069],[.044*s,.058,.064],[.085*s,.048,.047]],.006,6);
     if(k===0||k===2){
       add(mask,cone,base,s*.071,.113,.011,.042,.134,.029,0,0,-s*.21);
       add(mask,cone,highlight,s*.074,.127,.025,.019,.085,.012,0,0,-s*.21);
       for(let j=0;j<2;j++)sweep(mask,highlight,[[.033*s,-.034-j*.011,.074],[.058*s,-.026-j*.016,.082],[.087*s,-.016-j*.016,.076]],.0031,5)
     }else E(mask,k===1?pink:rust,.068*s,-.038,.073,.021,.012,.009);
     if(k===3)E(mask,black,.049*s,.021,.047,.023,.014,.031)
   }
   if(k===3){
     line(mask,rust,[0,.005,.067],[0,-.012,.165],.019);S(mask,rust,0,-.012,.165,.019)
   }else E(mask,k===0?ink:base,0,-.025,.074,.017,.02,.021);
   E(mask,k===0?red:ink,0,-.079,.075,.022,.007,.006);
   S(mask,brass,0,.085,.054,.008);
   for(let j=0;j<2;j++){
     let u=xx+(j-.5)*.09,y=2.323,z=.108;
     line(masks,brass,[u,y,z],[u,y-.025,z],.003);
     y-=.022;
     for(let k=0;k<4;k++){
       let l=.047,ang=k%2?.637:-.269,rx=(k%2?.23:-.13);
       let dx=l*sin(ang),dy=-l*cos(ang)*cos(rx),dz=-l*cos(ang)*sin(rx);
       B(masks,shide,u+dx/2,y+dy/2,z+dz/2,.053,l+.006,.002,rx,0,ang);
       u+=dx;y+=dy;z+=dz
     }
   }
 }
 // Printed ephemera are attached to the right wall in overlapping sheets.
 const posters=right('旧版画 · 右墙');
 const posterMaps=[];
 for(let i=0;i<5;i++)posterMaps.push(canvasMat(224,368,'print',(c,w,h)=>{
   landscape(c,w,h,false);
   if(i===1||i===2){
     c.fillStyle=i===1?'#206963':'#932a29';c.fillRect(0,0,w,h*.56);
     c.fillStyle='#efc969';c.beginPath();c.arc(w*.42,h*.226,58,0,tau);c.fill();
     for(let j=0;j<7;j++)ume(c,R(.2,.9)*w,R(.26,.62)*h,R(9,33),i===1?'#faf5dd':'#dfcc86','#78392e')
   }
   if(i>2){
     c.fillStyle=i===4?'#d9c9a5d7':'#f0e0b495';c.fillRect(0,0,w,h*.68);
     c.fillStyle='#625243';for(let j=0;j<5;j++)for(let k=0;k<21;k++)if(rand()>.19)c.fillRect(58+j*25,34+k*8,R(7,12),R(3,6))
   }
   c.strokeStyle='#efd9ad';c.lineWidth=12;c.strokeRect(0,0,w,h);
   c.strokeStyle='#674630';c.lineWidth=2;c.strokeRect(10,10,w-20,h-20);
   c.fillStyle='#ede0b8';c.fillRect(.78*w,20,24,114);
   c.fillStyle='#412a22';for(let j=0;j<13;j++){c.fillRect(.795*w,31+j*7,R(5,16),R(2,5))}
   c.fillStyle='#922d2c';c.fillRect(.803*w,111,13,13)
 }));
 const sheets=[
   [.997,1.35,.226,.548,1],[1.261,1.811,.315,.405,2],[1.569,1.792,.291,.481,1],
   [.768,.902,.289,.443,4],[1.09,1.061,.392,.532,3],[1.395,1.026,.397,.588,4],
   [.801,.688,.217,.228,3],[1.018,.664,.263,.308,4],[1.306,.692,.346,.298,0],[1.643,.694,.369,.333,0],
   [1.608,1.133,.441,.59,3],[1.749,1.477,.231,.344,4]
 ];
 for(let n=0;n<sheets.length;n++){
   let [t,y,w,h,i]=sheets[n],g=group(posters,t*wScale,y,.028+.0021*n);
   g.rotation.z=R(-.058,.052);
   const plane=new T.PlaneGeometry(w,h,7,9),a=plane.attributes.position;
   for(let j=0;j<a.count;j++){let u=a.getX(j)/w,v=a.getY(j)/h;a.setZ(j,.004*sin(u*6+v*2)+.009*Math.pow(.5-v,6)*(.8+cos(u*7)))}
   plane.computeVertexNormals();add(g,plane,posterMaps[i],0,0,0);
   for(let s of [-1,1])S(g,brass,s*w*.431,h*.459,.005,.005)
 }
 // Visible edge of the pendulum clock.
 const clock=group(posters,2.113,2.14,.105,.158);
 B(clock,dark,0,-.025,.003,.351,.742,.132);
 B(clock,oak,0,-.052,.073,.324,.622,.017);
 B(clock,black,0,-.1,.089,.239,.449,.014);
 B(clock,brass,0,-.112,.103,.013,.352,.009);
 E(clock,brass,0,-.228,.105,.071,.073,.009);
 B(clock,wood,0,-.382,.013,.389,.052,.176);
 E(clock,dark,0,.175,.014,.194,.217,.111);
 add(clock,coin,ivory,0,.183,.113,.14,.018,.14,PI/2);
 ring(clock,gold,0,.183,.126,.142,.042);
 for(let j=0;j<12;j++)B(clock,dark,.113*sin(tau*j/12),.183+.113*cos(tau*j/12),.128,.008,.017,.006,0,0,-tau*j/12);
 for(let a of [.46,-1.7])line(clock,black,[0,.183,.131],[.104*sin(a),.183+.104*cos(a),.131],.006);
 // Each folded crane has a raised ridge, tucked triangular belly, paired creased wings,
 // and a separate valley fold at the neck and beak.
 const colours=[0xd22d21,0xf5a52c,0xf7cf48,0x2d9f96,0x3370aa,0xab3852,0xe6d8ad,0xe4521e,0x6c8c48,0xd6799e,0x693b70,0xf5ead5].map(paper);
 const points=[];
 const tri=(a,b,c)=>points.push(...a,...b,...c);
 const summit=[0,.199,0],tail=[0,.347,-.49],breast=[0,-.081,.138],rear=[0,-.071,-.135],crown=[0,.393,.334],bill=[0,.317,.475];
 for(let s of [-1,1]){
   let a=[s*.13,0,.124],b=[s*.13,0,-.124],c=[s*.061,-.07,0],d=[s*.48,.31,-.09],e=[s*.198,.094,.013];
   tri(summit,a,b);tri(a,b,c);tri(a,c,breast);tri(c,breast,rear);tri(c,rear,b);tri(a,d,e);tri(b,d,e);tri(a,e,b);
   let n=[s*.046,.036,.092],o=[s*.022,.324,.372],u=[s*.031,.018,-.109];
   tri(rear,u,tail);tri(summit,tail,u);tri(b,rear,u);tri(summit,b,u);
   tri(n,breast,o);tri(n,o,crown);tri(n,a,breast);tri(n,a,summit);tri(summit,n,crown);tri(o,bill,crown)
 }
 const craneGeo=new T.BufferGeometry();craneGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));craneGeo.computeVertexNormals();
 const left=H.group('纸鹤 · 门侧长串');
 for(let i=0;i<3;i++){
   let t=3.846+i*.101,d=7.05-t,x=-1.265-.324*t+.117;
   line(left,brass,[x,.675,-d],[x,3.444,-d],.0025);
   line(left,oak,[x-.172,2.746,-d],[x+.031,2.746,-d],.012);
   for(let k=0;k<29;k++){
     let y=2.673-.067*k+.015*i,sz=R(.089,.127);
     add(left,craneGeo,pick(colours),x,y,-d,sz,sz,sz,R(-.2,.2),R(-1.78,1.78),R(-.21,.21));
     if(k%5===0)S(left,brass,x,y-.024,-d,.009)
   }
 }
 const garlands=right('折色纸 · 千羽鹤和祈愿带');
 B(garlands,wood,2.284,1.878,.088,1.271,.057,.054);
 for(let i=0;i<12;i++){
   let t=1.804+i*.069,x=t*wScale,z=.103+R(0,.051),dy=1.872,y0=R(.559,.918),n=5+i%3;
   line(garlands,brass,[x,y0,z],[x,dy,z],.0019);
   for(let j=0;j<n;j++){
     let h=(dy-y0)/n,y=dy-j*h-.007,a=R(-.135,.136),w=R(.039,.067),m=pick(colours);
     let g=new T.PlaneGeometry(w,h*1.27,2,9),pos=g.attributes.position;
     for(let k=0;k<pos.count;k++){
       let s=pos.getX(k)/w,t=pos.getY(k)/h;
       pos.setZ(k,.009*(1-2*Math.abs(s))+.008*sin(t*6)+.007*s*t);
       pos.setX(k,w*s+.0146*sin(t*3+x+j))
     }
     g.computeVertexNormals();add(garlands,g,m,x,y-.52*h,z+j*.004,1,1,1,a,R(-.55,.35),R(-.16,.16));
     if(j%2===0)add(garlands,craneGeo,pick(colours),x,y,z+.014,.083,.083,.083,.048,R(-.78,.72),.056)
   }
 }
 const bed=back('折纸 · 百鹤花架');
 B(bed,dark,-3.114,.335,.185,1.992,.666,.286);
 B(bed,oak,-3.114,.694,.185,2.066,.051,.325);
 // Place bouquets on the lower ledges. Their palettes warm towards the centre.
 for(let i=0;i<13;i++){
   let u=i<9?-4.007+i*.235:-1.542+(i-9)*.326,w=i<9?.209:.281,
      y=i<9?.72:.64,k=R(.136,.171);
   add(bed,coin,navy,u,y+.061,w,.086,.122,.086);
   ring(bed,brass,u,y+.118,w,.087,.035,PI/2);
   for(let j=0;j<15;j++){
     let theta=j*2.4,q=Math.sqrt(j/15),
       x=u+.148*q*cos(theta),z=w+.147*q*sin(theta),v=y+.348-q*.129+R(-.04,.048),s=k*R(.75,1.23);
     let shade=pick([0,0,0,1,1,2,3,4,5,7,8,8,8,9,11]);
     line(bed,green,[u,y+.049,w],[x,v,z],.0026);
     add(bed,craneGeo,colours[shade],x,v,z,s,s,s,R(-.64,.54),R(-PI,PI),R(-.66,.65))
   }
 }
}

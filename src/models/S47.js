function makeShot(T,H,K,id){
 const {cos,sin,PI:P,abs,sqrt,max,min,pow,floor,exp}=Math,tau=P*2,{M,cam,put,pot,hemi,sky,fog,sun,point,G,B,r,ball,rod,ring,arc,ease,mix,pick,V}=K;
 const pt=(x,y,z)=>[x,y,z],group=name=>H.group(name);
 const glow=(hex,q=1,label='灯芯')=>{let m=M(0x292424,label,.68);m.emissive.set(hex);m.emissiveIntensity=q;return m};
 function grid(g,m,A,N,fn,name){
  const p=[],c=[],ix=[],uv=[];
  for(let i=0;i<=A;i++)for(let j=0;j<=N;j++){
    let [x,y,z,col]=fn(i/A,j/N);p.push(x,y,z);uv.push(i/A,j/N);
    if(col!==undefined){if(Array.isArray(col))c.push(...col);else c.push(col,col,col)}
    if(i<A&&j<N){let a=(N+1)*i+j,b=a+N+1;ix.push(a,b,a+1,a+1,b,b+1)}
  }
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  if(c.length){geo.setAttribute('color',new T.Float32BufferAttribute(c,3));m.vertexColors=true}
  m.side=T.DoubleSide;let o=put(g,geo,m);if(name)o.name=name;return o
 }
 function box(g,m,x,y,z,a,b,h,d=.018,s=3){
  d=min(d,a*.38,b*.38,h*.38);let shape=new T.Shape(),w=a/2-d,v=b/2-d;
  shape.moveTo(-w,-v);shape.lineTo(w,-v);shape.lineTo(w,v);shape.lineTo(-w,v);shape.closePath();
  return put(g,new T.ExtrudeGeometry(shape,{depth:h-2*d,bevelThickness:d,bevelSize:d,bevelSegments:s,curveSegments:2}),m,x,y,z-h*.5+d)
 }
 function ringZ(g,m,x,y,z,r1,r2,n=32){let a=ring(g,m,x,y,z,r1,r2,n);a.rotation.set(0,0,0);return a}
 function axis(g,m,x,y,z,len,h,w,ang){let a=B(g,m,x,y,z,len,h,w);a.rotation.z=ang;return a}
 function oval(g,m,x,y,z,w,h,d,a){let o=ball(g,m,x,y,z,w,h,d);o.rotation.z=a;return o}
 function tableLeg(g,m,x,y,z,r,h){
    return pot(g,m,x,y,z,[[0,0],[.75,0],[.81,.023],[.81,.05],[.59,.06],[.78,.095],[.56,.145],[.41,.21],[.54,.54],[.59,.59],[.88,.632],[.94,.668],[.67,.717],[.56,.786],[.86,.793],[.9,.817],[.7,.858],[1,.91],[1,1],[0,1]].map(([a,b])=>[a*r,b*h]),16)
 }
 const turn=(g,x,y,z,yaw)=>G(g,x,y,z,yaw);
 const wood=[0x58382a,0x673b2e,0x4a281e,0x855b46,0x4d3030].map(c=>M(c,'雕木',.52));
 const brass=M(0xc08a47,'黄铜',.31,.46),bronze=M(0x6a4832,'黄铜',.38,.31),ebony=M(0x251b1c,'乌木',.37),ivory=M(0xe3d7ba,'骨质',.46),gilt=M(0xffd897,'金线',.28,.48);
 const vis=(name,from,to,fov)=>H.views.push([name,from,to,fov]);
 // Each cushion is one closed soft shell. A separate welt follows its equator.
 function plump(g,m,x,y,z,a,b,c,s=0,trim=null,k=0){
   let o=G(g,x,y,z),nc=(v,n)=>Math.sign(v)*pow(abs(v),n);
   function skin(t,u){
     let angle=t*tau,lat=(u-.5)*P,qq=nc(cos(lat),.398);
     let X=nc(cos(angle),.419)*qq,Y=nc(sin(lat),.495),Z=nc(sin(angle),.419)*qq;
     let seam=pow(abs(X),8)*sin(Z*19+Y*2)+pow(abs(Z),8)*cos(X*21-Y*4);
     let wobble=s*(.017*sin(7*angle+3*lat)+.021*cos(4*angle-2*lat)+.029*seam);
     return [X*a*(1+wobble)*.5,Y*b*(1+wobble+.036*s*seam)*.5,Z*c*(1+wobble)*.5,1.+wobble-.014*s*seam]
   }
   grid(o,m,56,26,skin);
   if(trim)arc(o,trim,Array.from({length:64},(_,i)=>skin(i/64,.5).slice(0,3)),.0047,80,6,true);
   o.rotation.x=k;return o
 }
 function curtain(g,m,x,y,z,w,h,flutes,relief){
   function path(t,u){
     let a=t*flutes*tau+.11*cos(u*4+2*t),crinkle=.46*cos(a)+.18*sin(a*2+.9)+.058*cos(a*3.2)+.12*cos(a*.4+u);
     let k=.71+.35*u;return [x+w*((t-.5)*(.936+.113*u)+.009*sin(t*7+u)),y+h*(1-u)+relief*(.36*crinkle-.081)*u,z+crinkle*k*relief,.719-.193*cos(a+1.39)+.07*cos(2*a)*u+.078*u]
   }
   grid(g,m,Math.ceil(flutes*13),25,path);
   for(let u of [.993,.976])arc(g,m,Array.from({length:67},(_,i)=>path(i/66,u).slice(0,3)),min(.0091,h*.00281),95,5)
 }
 // S47 — 朝。Camera in the doorway, the partition stepped forward from the bookcase.
 K.seed(51621);
 const build=group('卧室 · 石膏墙、过道和门套'),lightbay=group('窗框与薄帘'),hall=group('走廊 · 厨房门和冰箱'),parquet=group('浅色木地板与编织地毯');
 const wall=M(0xb8b8c6,'乳胶漆',.943),ivoryW=M(0xd1cdd4,'顶墙',.919),arch=M(0xa7a8b7,'门边木线'),cool=M(0x797d92,'壁龛'),seal=M(0x414250,'门缝');
 const nickel=M(0xa4abb6,'亚光镍',.378,.529),silver=M(0xdce2e2,'铬亮边',.207,.624),slate=M(0x41414c,'黑灰漆',.521,.181);
 function grain(c,h,name,contrast=.086){
   let m=M(c,name,h,.023);
   m.map=K.tex(640,176,(a,w,h)=>{
     a.fillStyle='#faf9f7';a.fillRect(0,0,w,h);
     for(let j=0;j<226;j++){
       let u=r(-.6*w,w),v=r(-10,h+10),d=r(.121*w,w),k=r(-3,4);
       a.beginPath();a.moveTo(u,v);
       a.bezierCurveTo(u+.173*d,v+k,u+.494*d,v-.917*k,u+d,v+r(-2,3));
       a.strokeStyle='rgba(43,32,34,'+r(.017,contrast)+')';a.lineWidth=r(.34,1.36);a.stroke()
     }
   });return m
 }
 function loom(c,name,amount=.164,repeat=4){
   let m=M(c,name,.893);
   m.map=K.tex(256,256,(a,w,h)=>{
     a.fillStyle='#f8f8f9';a.fillRect(0,0,w,h);
     let data=a.getImageData(0,0,w,h);
     for(let j=0;j<h;j++)for(let i=0;i<w;i++){
       let q=4*(j*w+i),t=sin(i*P/3.2)*cos(j*P/3.2)*.204+r(-1,.5);
       let col=255*(1.+amount*t);
       for(let k=0;k<3;k++)data.data[q+k]=col
     }
     a.putImageData(data,0,0)
   });
   m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(repeat,repeat);
   m.bumpMap=m.map;m.bumpScale=.00053;return m
 }
 const gypsum=grain(0xb9b8c5,.701,'白木',.068);
 const oak=[0xb7b3ba,0xbeb7b5,0xbab5b2,0xb4adb1].map(c=>grain(c,.713,'地板',.077));
 B(parquet,cool,1.877,-.035,-2.321,5.295,.031,5.061);
 for(let j=0;j<29;j++){
    let z=-4.771+j*.183,offset=-1.41+(j%3)*.464;
    for(let k=-1;k<=4;k++){
      B(parquet,pick(oak),offset+1.431*k,-.011,z,1.43,.022,.1816)
    }
 }
 const height=2.449;
 B(build,ivoryW,1.811,height+.051,-2.04,5.435,.102,5.491);
 B(build,wall,.319,1.205,-3.478,2.284,2.492,.137);
 B(build,arch,.311,.051,-3.399,2.29,.101,.02);
 B(build,gypsum,.311,height-.019,-3.401,2.299,.032,.038);
 B(build,wall,1.415,1.215,-4.013,.093,2.494,1.209);
 B(build,wall,3.471,1.213,-4.706,1.946,2.477,.157);
 B(build,wall,2.021,2.301,-4.706,1.201,.342,.157);
 B(build,wall,4.479,1.216,-2.153,.136,2.472,5.167);
 B(build,arch,4.397,.049,-2.13,.024,.098,4.995);
 B(build,arch,3.454,.049,-4.617,1.946,.098,.028);
 B(build,gypsum,4.399,height-.024,-2.156,.028,.033,5.102);
 B(build,gypsum,2.958,height-.023,-4.617,2.919,.031,.032);
 for(let x of [1.487,2.493]){
   box(build,gypsum,x,1.073,-4.625,.057,2.146,.102,.006);
   B(build,arch,x+.005,1.053,-4.57,.041,2.102,.019)
 }
 box(build,gypsum,1.993,2.138,-4.632,1.064,.069,.112,.0074);
 box(build,arch,2.807,1.325,-4.594,.234,.22,.053,.012);
 box(build,gypsum,2.807,1.325,-4.561,.176,.145,.018,.005);
 for(let j of [-1,1])box(build,cool,2.807,1.323+.032*j,-4.549,.131,.06,.017,.0066);
 // Track and recessed pull of the closet at the corner.
 const closet=G(build,4.379,0,-3.944,-P/2);
 B(closet,seal,0,1.035,0,.853,2.071,.028);
 for(let k of [-1,1]){
    B(closet,gypsum,.435*k,1.036,.024,.03,2.112,.043);
    B(closet,gypsum,.211*k,1.029,.013,.42,2.058,.025);
    B(closet,arch,.207*k,1.028,.027,.398,2.028,.004)
 }
 B(closet,gypsum,0,2.078,.023,.883,.035,.041);
 B(closet,gypsum,0,.016,.024,.881,.032,.042);
 box(closet,slate,.046,.978,.039,.038,.137,.013,.011);
 box(closet,nickel,.046,.978,.048,.023,.114,.013,.008);
 box(closet,seal,.046,.978,.054,.012,.101,.008,.004);
 // The corridor is lit from beyond the open door. It continues past the refrigerator.
 B(hall,wall,1.411,1.184,-5.951,.117,2.493,3.069);
 B(hall,gypsum,2.811,1.182,-6.227,.087,2.489,3.282);
 B(hall,ivoryW,1.978,1.199,-7.189,2.103,2.507,.114);
 B(hall,ivoryW,1.933,2.294,-5.904,2.103,.081,2.506);
 B(hall,oak[1],2.041,-.021,-5.912,2.107,.042,2.554);
 const fridge=G(hall,2.432,0,-5.179,-P/2);
 box(fridge,arch,0,.906,0,.638,1.811,.612,.021);
 box(fridge,wall,0,1.312,.314,.634,.99,.068,.014);
 box(fridge,wall,0,.429,.314,.636,.743,.068,.014);
 for(let y of [.808,.856])B(fridge,nickel,0,y,.353,.617,.016,.018);
 for(let y of [.775,.902])box(fridge,gypsum,.023,y,.351,.199,.041,.038,.008);
 let kitchen=G(hall,2.502,0,-6.317,-P/2);
 box(kitchen,gypsum,0,.369,0,1.103,.731,.602,.011);
 box(kitchen,ivoryW,0,.762,0,1.168,.062,.654,.009);
 for(let x of [-.378,0,.378]){
    box(kitchen,wall,x,.354,.301,.361,.675,.02,.007);
    B(kitchen,nickel,x,.619,.328,.168,.016,.022)
 }
 box(kitchen,wall,-.046,.951,.126,.472,.318,.282,.018);
 box(kitchen,seal,-.071,.959,.271,.351,.257,.023,.011);
 box(kitchen,arch,-.071,.961,.285,.307,.202,.007,.003);
 for(let y of [.91,1.02])rod(kitchen,nickel,[.154,y,.276],[.154,y,.299],.024,.023,16);
 const bay=G(lightbay,-.808,0,-1.736,P/2);
 B(bay,wall,0,.338,-.059,3.463,.672,.117);
 B(bay,wall,0,2.36,-.059,3.478,.312,.118);
 B(bay,wall,-1.564,1.45,-.059,.266,1.594,.121);
 B(bay,wall,1.396,1.458,-.059,.769,1.619,.121);
 B(bay,arch,-.206,.667,.018,2.547,.059,.206);
 for(let x of [-1.43,-.231,1.018]){
   box(bay,gypsum,x,1.436,-.029,.046,1.548,.081,.0061);
   B(bay,arch,x-.017,1.436,.017,.009,1.548,.02)
 }
 for(let y of [.702,1.146,2.192])B(bay,gypsum,-.209,y,-.034,2.528,.043,.076);
 const sheer=loom(0xf9faff,'薄窗纱',.073,3);sheer.transparent=true;sheer.opacity=.43;sheer.depthWrite=false;
 const linen=loom(0xb7b5ce,'帘布',.231,5);
 curtain(bay,sheer,-.21,.446,.076,2.502,1.89,24,.063);
 curtain(bay,linen,-1.369,.239,.164,.441,2.106,6,.118);
 curtain(bay,linen,.982,.239,.164,.468,2.106,6,.119);
 rod(bay,nickel,[-1.644,2.338,.17],[1.287,2.338,.17],.014,.014,14);
 for(let j=0;j<29;j++){
   let loop=ringZ(bay,nickel,-1.581+j*.101,2.327,.167,.026,.0023,14);loop.rotation.y=P/2
 }
 const fixture=G(build,2.328,height,-2.059);
 pot(fixture,arch,0,0,0,[[0,-.091],[.223,-.086],[.313,-.067],[.342,-.055],[.349,-.022],[.331,-.017],[.231,-.011],[.228,0],[0,0]],75);
 const glass=M(0xcbd1e3,'乳白灯罩',.581,.007);
 glass.emissive.set(0x6d8299);glass.emissiveIntensity=.139;
 pot(fixture,glass,0,0,0,[[0,-.139],[.072,-.137],[.161,-.13],[.223,-.116],[.277,-.099],[.32,-.077],[.338,-.062],[.34,-.052],[.335,-.047],[.317,-.043],[0,-.043]],84);
 ring(fixture,nickel,0,-.054,0,.341,.0056,81);
 const canopy=group('双层寝具 · 床身和绷紧的床单'),layers=group('寝具 · 散开的白被与棉毯折边'),pillows=group('寝具 · 棉枕、压痕、缝边');
 const back=grain(0x4a3b39,.739,'胡桃色床头板'),line=M(0xb7b2be,'棉线',.821),flat=loom(0xdad7e7,'床单',.044,5),quilt=loom(0xe9e5ee,'棉被',.051,6),wool=loom(0xb6a69b,'短毯',.117,6);
 const headX=.477,hz=-3.359,width=1.702;
 box(canopy,back,headX,.654,hz,width+.061,1.194,.093,.014);
 box(canopy,wood[4],headX,.762,hz+.038,width-.031,.902,.026,.006);
 B(canopy,back,headX,1.187,hz+.054,width-.054,.047,.015);
 box(canopy,back,headX,.338,-2.282,width,.274,2.056,.019);
 for(let j of [-1,1])for(let k of [-1,1]){
   box(canopy,back,headX+j*.762,.117,-2.268+.914*k,.118,.234,.15,.012)
 }
 plump(canopy,flat,headX,.533,-2.267,width+.051,.267,2.133,.107,line);
 function bedShape(u,v){
   let xx=2*u-1,d=abs(xx),loose=pow(max(0,(d-.822)/.178),1.409);
   let near=pow(max(0,(v-.896)/.104),1.284);
   let x=headX+xx*1.064-.128*loose*Math.sign(xx),z=-3.046+v*2.066-.105*near;
   let wave=.054*sin(11*u+v*.24)+.028*sin(u*21+.212)+.009*cos(29*u+v*4);
   z+=wave*pow(1.-v,3)+.019*cos(8*u)*near;
   x+=loose*(.011*sin(29*v)+.017*cos(49*v))+.015*near*sin(11*u);
   let folds=.017*cos(u*11+1.832*v)+.011*sin(12*v+u*4.2)+.007*cos(31*u-v*2.77)+.005*sin(48*u+v*8.21);
   let crinkle=.0034*sin(63*v+u*13.48)*pow(1.-v,3)+.0022*sin(69*u+v*11.7);
   let y=.756-.042*v-.331*loose-.338*near+.229*loose*near+folds+crinkle;
   return [x,y,z,.958+.91*folds+3.41*crinkle-.103*near-.087*loose]
 }
 grid(layers,quilt,181,137,bedShape);
 for(let j of [.01,.033,.928,.986]){
    arc(layers,line,Array.from({length:105},(_,i)=>bedShape(i/104,j).slice(0,3)),.0026,136,6)
 }
 function fold(u,v){
   let t=.013+.226*v+.0081*cos(14*u+v*4),[x,y,z,b]=bedShape(u,t);
   let tuck=.024+.023*sin(v*P)+.0066*cos(51*u+1.17*v)+.005*sin(13*v+u*7);
   return [x+.012*sin(5*v),y+tuck,z-.029+.039*sin(P*u+.27*v),b+.127*cos(P*(v-.805))]
 }
 grid(layers,wool,166,57,fold);
 for(let j of [0,1]){
   let o=G(layers);
   grid(o,wool,156,9,(u,v)=>{
      let [x,y,z,k]=fold(u,j);
      return [x,y-.032*v,z+(j-.5)*.0194*sin(v*2.84),k-.29*v]
   });
   for(let s of [.005,.043,.055]){
      let y=mix(j,1-j,s);
      arc(o,line,Array.from({length:107},(_,i)=>fold(i/106,y).slice(0,3)),.0016,143,5)
   }
 }
 function turnDown(u,v){
   let p=bedShape(u,.225+.132*v+.018*sin(u*4));
   let a=.023+.018*sin(P*v)+.01*cos(8*u+.35);
   return [p[0],p[1]+a,p[2]+.047*sin(u*4.36+.7),p[3]+.013]
 }
 grid(layers,flat,151,36,turnDown);
 for(let t of [.024,.942,.99])arc(layers,line,Array.from({length:111},(_,i)=>turnDown(i/110,t).slice(0,3)),.0021,146,6);
 plump(pillows,flat,.613,.739,-3.045,.941,.189,.558,.731,line,-.147);
 const p=plump(pillows,quilt,.714,.931,-3.038,.776,.218,.492,.821,line,1.145);
 p.rotation.order='YXZ';p.rotation.y=-.141;p.rotation.z=.079;
 // Bookcase: every volume has separate boards, a sewn block, a back strip and raised bands.
 const shell=group('书柜 · 线脚、层板和收纳箱'),library=group('书柜 · 册页、书脊与套盒');
 const walnut=grain(0x41352e,.486,'书柜木纹',.229),rail=grain(0x524035,.429,'突出线脚',.116),interior=M(0x2b231f,'书柜背板');
 const left=3.128,right=4.183,L=right-left,cx=(left+right)/2,face=-4.057;
 B(shell,interior,cx,1.145,face-.479,L,2.04,.029);
 for(let x of [left,right]){
   box(shell,walnut,x,1.064,face-.214,.065,2.107,.461,.005);
   box(shell,rail,x,1.11,face+.021,.078,2.056,.039,.008);
   box(shell,walnut,x,1.105,face+.04,.056,1.961,.02,.006);
   for(let o of [-1,1])B(shell,rail,x+.017*o,1.104,face+.052,.006,1.837,.004)
 }
 box(shell,walnut,cx,.065,face-.211,L+.098,.132,.499,.007);
 box(shell,rail,cx,.133,face-.211,L+.127,.037,.492,.006);
 box(shell,walnut,cx,2.055,face-.218,L+.104,.143,.491,.011);
 for(let [y,w,h,z] of [[2.062,.119,.036,.011],[2.093,.142,.026,.018],[2.124,.182,.036,.037],[2.151,.203,.018,.059],[2.168,.252,.023,.083]]){
   box(shell,rail,cx,y,face-.227+z*.394,L+w,h,.508+z,.0041)
 }
 for(let j=0;j<7;j++){
   let y=.146+j*.309;
   box(shell,walnut,cx,y,face-.207,L,.031,.421,.0021);
   B(shell,rail,cx,y-.011,face+.006,L,.008,.011)
 }
 const linenCase=M(0x84899a,'包布箱'),edging=M(0x454657,'包布滚边');
 box(shell,linenCase,3.435,2.286,-4.241,.512,.204,.431,.012);
 box(shell,edging,3.435,2.359,-4.241,.523,.013,.446,.003);
 box(shell,linenCase,3.435,2.394,-4.241,.534,.061,.454,.006);
 for(let k of [-1,1]){
   B(shell,edging,3.435+k*.241,2.385,-4.013,.009,.055,.007);
   ball(shell,nickel,3.435+k*.236,2.376,-4.007,.0063,.0063,.0032,7)
 }
 box(shell,edging,3.435,2.292,-4.024,.105,.039,.017,.009);
 box(shell,ivory,3.435,2.292,-4.016,.092,.022,.007,.003);
 const bindings=[0xa3794e,0x7c303c,0x4b4649,0x966781,0x55677f,0x373a45,0x45593d,0x77714d,0x989581,0xc8c4b2,0x947355,0xa9a8ac,0x37302d,0x63778c,0x792829].map(c=>M(c,'书衣',.703));
 const fadedInk=M(0xa9977d,'旧印',.74),paper=M(0xddcbb4,'书页',.883),emboss=M(0x37312b,'压纹',.721),enamel=M(0xcac3ad,'书标',.679);
 function book(g,w,h,d,m){
   B(g,paper,0,h*.5,-d*.519,w-.005,h-.007,d-.012);
   for(let k of [-1,1])B(g,m,(w*.5-.0012)*k,h*.5,-d*.5,.0024,h,d);
   box(g,m,0,h*.5,-.002,w,h,.011,.0035,2);
   for(let k=0;k<2;k++){
     let p=k===1?h-.029:.031;
     B(g,fadedInk,0,p,.004,w*.944,.00249,.00076);
     if(w>.041)B(g,m===bindings[5]?enamel:fadedInk,0,p+.006,.004,w*.941,.00176,.00072)
   }
   if(r(0,1)<.573)B(g,enamel,0,h*.681,.004,w*.769,h*.202,.00078);
   let glyph=r(0,1)>.54?fadedInk:emboss;
   for(let i=0,n=floor(r(4,12));i<n;i++){
     B(g,glyph,r(-w*.078,w*.078),h*.779-i*.009,.00458,r(.16,.478)*w,r(.002,.0049),.0006)
   }
   B(g,fadedInk,0,.016,.0041,w*.377,.007,.001)
 }
 for(let j=0;j<6;j++){
   let x=left+.044,y=.163+j*.309,rEnd=right-.041;
   if(j===1||j===3){
     let width=j===1?.263:.209;
     let block=G(library,rEnd-.5*width,y,face-.049);
     for(let k=0;k<3;k++){
       box(block,linenCase,0,.044+k*.088,-.137,width,.084,.286,.004);
       B(block,edging,0,.077+k*.088,.007,width*.972,.004,.003);
       B(block,ivory,0,.04+k*.088,.009,width*.274,.021,.002)
     }
     rEnd-=width+.016
   }
   if(j===2||j===4){
     let stash=G(library,rEnd-.132,y,face-.059);
     let t=0;
     for(let k=0;k<6;k++){
       let w=r(.022,.037),b=G(stash,.113,t+w/2,r(-.021,.033));
       b.rotation.z=P/2;book(b,w,r(.205,.238),.168,pick(bindings));t+=w+.003
     }
     rEnd-=.241
   }
   if(j===0)rEnd-=.137;
   while(x<rEnd-.024){
     let h=j===0?r(.221,.272):r(.171,.278),w=min(rEnd-x,r(.019,.068)),d=r(.129,.208);
     if(w<.016)break;
     let tilt=(j===4||j===5)&&rEnd-x<.142?.222:0;
     let b=G(library,x+.5*w,y+.006*abs(tilt),face-r(.017,.078),r(-.034,.033));
     b.rotation.z=-tilt;
     book(b,w,h,d,pick(bindings));
     x+=w+r(.00081,.0041)+h*sin(tilt)
   }
 }
 const couch=group('布沙发 · 分体坐垫、抱枕与扶手'),legs=group('沙发 · 木榫与锥形腿');
 const textile=loom(0x87838c,'灰紫粗呢布',.356,4),edge=M(0x49444d,'滚条',.882),pale=loom(0xbdaeb3,'素色靠枕',.106,4),navy=loom(0x353849,'深蓝靠枕',.19,4),ash=grain(0x675347,.476,'橡木',.14);
 const sofa=G(couch,3.907,0,-2.106,-P/2),under=G(legs,3.907,0,-2.106,-P/2);
 box(under,ash,0,.244,.003,1.879,.112,.786,.018);
 for(let k of [-1,1]){
   for(let s of [-1,1]){
    rod(under,ash,[k*.879,.008,s*.336],[k*.822,.227,s*.292],.024,.041,11);
    rod(under,slate,[k*.879,.002,s*.336],[k*.878,.019,s*.333],.025,.026,11)
   }
   box(under,ash,k*.923,.46,.061,.061,.463,.644,.009);
   box(under,ash,k*.939,.617,.089,.141,.048,.779,.021);
   plump(sofa,textile,k*.937,.665,.053,.193,.103,.664,.468,edge,.006);
   plump(sofa,textile,k*.437,.386,.087,.868,.18,.724,.312,edge,.014);
   plump(sofa,textile,k*.436,.699,-.261,.871,.586,.184,.248,edge,-.136)
 }
 let cushion=plump(sofa,navy,-.417,.684,-.034,.446,.495,.154,.828,edge,-.193);cushion.rotation.z=-.146;
 let ornament=plump(sofa,pale,.214,.708,-.013,.611,.557,.168,1.114,M(0xa08c91,'枕缘'),-.254);ornament.rotation.y=.238;ornament.rotation.z=.052;
 let lone=plump(sofa,textile,-.763,.525,.15,.446,.133,.338,.812,edge,.063);lone.rotation.z=-.293;
 const carpet=loom(0x909099,'地毯绒面',.32),braid=M(0x626271,'毯边',.894);
 carpet.map=K.tex(1024,1024,(a,w,h)=>{
   a.fillStyle='#babac4';a.fillRect(0,0,w,h);
   for(let i=0;i<=13;i++)for(let j=0;j<=13;j++){
     a.save();a.translate(84*i+(j%2)*42,84*j);
     for(let k=0;k<8;k++){
       a.rotate(P/4);a.strokeStyle=k%2?'#f0eff6':'#7d7884';a.lineWidth=k%2?2.31:3.48;
       a.beginPath();a.ellipse(19,0,14.4,7.4,0,0,tau);a.stroke();a.beginPath();a.moveTo(27,2);a.bezierCurveTo(35,5,42,9,41,14);a.lineTo(39,12);a.stroke()
     }
     a.restore()
   }
   for(let j=0;j<4;j++){
      let s=7+11*j;a.strokeStyle=j%2?'#e7e5ea':'#7c7783';a.lineWidth=j==0?13:3;a.strokeRect(s,s,w-2*s,h-2*s)
   }
 });
 carpet.bumpMap=carpet.map;
 box(parquet,carpet,2.596,.006,-1.932,1.622,.012,1.939,.004);
 for(let k of [-1,1]){
   B(parquet,braid,2.596+k*.811,.009,-1.932,.004,.006,1.939);
   B(parquet,braid,2.596,.009,-1.932+k*.969,1.622,.006,.004)
 }
 const table=group('圆几 · 桌面与外张弯脚'),seat=group('折椅 · 圆坐垫、背框与镀铬脚'),cranes=group('圆几 · 折纸与细长书写用具');
 const tx=2.647,tz=-2.187,top=.607;
 pot(table,gypsum,tx,top,tz,[[0,-.039],[.251,-.039],[.319,-.037],[.337,-.031],[.342,-.021],[.342,-.009],[.338,-.003],[.333,0],[0,0]],101);
 ring(table,arch,tx,top-.032,tz,.332,.0022,108);
 pot(table,slate,tx,.386,tz,[[0,.094],[.059,.094],[.065,.112],[.079,.135],[.134,.161],[.144,.173],[.141,.183],[0,.183]],41);
 for(let j=0;j<4;j++){
    let g=G(table,tx,0,tz,j*P/2+.226);
    arc(g,nickel,[[0,.523,.027],[0,.416,.026],[0,.178,.038],[0,.088,.089],[0,.047,.178],[0,.032,.247]],.0167,28,9);
    rod(g,slate,[0,.0128,.247],[0,.032,.247],.018,.018);
    ball(g,nickel,0,.032,.247,.0167)
 }
 const chair=G(seat,2.565,0,-1.351,-2.828);
 pot(chair,slate,0,.421,0,[[0,-.037],[.174,-.037],[.191,-.031],[.205,-.018],[.205,.004],[.198,.017],[.17,.02],[0,.023]],51);
 ring(chair,edge,0,.423,0,.204,.0023,67);
 for(let k of [-1,1]){
    arc(chair,silver,[[k*.168,.012,.181],[k*.163,.128,.103],[k*.159,.412,-.106],[k*.157,.423,-.138],[k*.147,.456,-.157],[k*.148,.667,-.222],[k*.139,.754,-.238],[k*.116,.769,-.237]],.0094,24,10);
    rod(chair,nickel,[k*.164,.013,-.193],[k*.159,.387,.123],.009,.009);
    rod(chair,nickel,[k*.149,.386,.153],[k*.149,.386,-.132],.008,.008);
    ball(chair,slate,k*.16,.231,-.003,.016,.016,.016,10)
 }
 arc(chair,silver,[[-.116,.769,-.237],[0,.775,-.253],[.116,.769,-.237]],.0094,16,9);
 box(chair,slate,0,.745,-.229,.234,.071,.04,.011).rotation.x=-.144;
 // The small objects on the table are creased solids with a double fold along each wing.
 const origami=[0xe6eced,0xb16163,0xf1c65c,0x91719d].map(c=>M(c,'色纸',.742));
 function crane(x,z,yaw,scale,m){
   let g=G(cranes,tx+x,top+.0013,tz+z,yaw);
   g.scale.setScalar(scale);
   function face(a,b,c,fac=1){
      let geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));
      geo.setAttribute('color',new T.Float32BufferAttribute([fac,fac,fac,fac*.931,fac*.931,fac*.931,fac*.881,fac*.881,fac*.881],3));
      geo.computeVertexNormals();m.vertexColors=true;m.side=T.DoubleSide;put(g,geo,m)
   }
   const left=[-.218,.229,0],right=[.219,.226,0],back=[0,.377,0],tail=[.681,.796,-.091],neck=[-.627,.814,0],head=[-.558,.674,.011],beak=[-.798,.702,.025];
   for(let k of [-1,1]){
     let bottom=[.001,.006,.097*k],a=[-.158,.041,.039*k],b=[.159,.041,.037*k],wing=[.088,.62,.891*k],rib=[-.122,.341,.389*k],ridge=[0,.256,.113*k];
     face(a,b,bottom,.76);face(left,a,ridge);face(right,ridge,b);face(ridge,a,b,.88);face(left,back,ridge);face(back,right,ridge,.91);
     face(left,wing,rib);face(rib,wing,ridge,.91);face(ridge,wing,right);face(rib,ridge,left,.731);
     let near=[.092,.139,k*.046],tip=[-.082,.131,k*.038],n=[-.394,.548,.016*k],t=[.415,.419,.021*k];
     face(right,tail,t,.82);face(right,t,near,.93);face(near,t,back,.858);
     face(left,n,tip,.828);face(tip,n,back);face(n,neck,head);face(n,head,left,.811);face(neck,head,beak,.922)
   }
 }
 crane(-.153,.059,-.347,.074,origami[0]);crane(-.143,-.092,.97,.094,origami[1]);
 crane(.147,.099,-.573,.113,origami[2]);crane(.101,-.146,.749,.067,origami[3]);
 for(let i=0;i<3;i++){
    let pen=G(cranes,tx-.036,top+.0084,tz+.013*i-.016,-.527+i*.073);
    rod(pen,i?slate:nickel,[-.131,0,0],[.142,0,0],.0063,.0063,12);
    rod(pen,silver,[.121,0,0],[.129,0,0],.0068,.0068,12);
    rod(pen,nickel,[-.144,0,0],[-.131,0,0],.003,.0064,12)
 }
 const gallery=group('墙饰 · 芦苇、书法与奔马'),clock=group('墙钟 · 无声刻度');
 const graphite=M(0x3b383d,'木框',.517,.036),matte=M(0xddd7d4,'白卡纸',.851),ink=M(0x39343a,'木炭线',.657);
 function frame(x,y,z,a,w,h,t,b,hue,img){
    let g=G(gallery,x,y,z,a);
    box(g,hue,0,0,0,w,h,.033,.007);
    B(g,matte,0,0,.017,w-2*t,h-2*t,.005);
    for(let k of [-1,1]){
      B(g,hue,(w-t)*.5*k,0,.021,t,h,.012);
      B(g,hue,0,(h-t)*.5*k,.021,w,t,.012);
      B(g,ink,k*(.5*w-b),0,.021,.0013,h-2*b,.0011);
      B(g,ink,0,k*(.5*h-b),.021,w-2*b,.0013,.0011)
    }
    const print=M(0xf8f8f8,'纸本',.894);print.map=img;
    B(g,print,0,0,.02,w-2*b,h-2*b,.002)
 }
 const stroke=(a,path,tint,n)=>{
    let p=new Path2D(path);
    if(n){a.strokeStyle=tint;a.lineWidth=n;a.stroke(p)}
    else{a.fillStyle=tint;a.fill(p)}
 };
 function stipple(a,w,h,count,alpha){
   for(let k=0;k<count;k++){
     let n=floor(r(0,256));a.fillStyle='rgba('+[n,n,n,r(.016,alpha)].join(',')+')';a.fillRect(r(0,w),r(0,h),r(.32,1.88),r(.51,1.66))
   }
 }
 let reeds=K.tex(768,612,(a,w,h)=>{
    let g=a.createLinearGradient(0,0,w,h);g.addColorStop(0,'#787984');g.addColorStop(.71,'#b7b9ba');g.addColorStop(1,'#929593');
    a.fillStyle=g;a.fillRect(0,0,w,h);
    for(let j=0;j<188;j++){
      let u=r(-90,w),v=r(0,h),d=r(4,143);
      a.fillStyle='rgba(240,242,240,'+r(.005,.068)+')';a.beginPath();a.arc(u,v,d,0,tau);a.fill()
    }
    for(let j=0;j<146;j++){
      let u=r(-80,w),v=49+(u>482?291:0)+r(-148,h*.701),d=r(3,19),b=r(22,198);
      a.fillStyle='rgba(24,22,24,'+r(.24,.97)+')';
      a.beginPath();a.moveTo(u,h);a.quadraticCurveTo(u+b*.372,v+.271*(h-v),u+b,v);
      a.quadraticCurveTo(u+b*.291,v+.492*(h-v),u-d,h);a.closePath();a.fill()
    }
    for(let k=0;k<16;k++){
      let x=r(-72,307),u=x+r(-36,103);
      a.strokeStyle='#2a282a';a.lineWidth=r(3,17);a.beginPath();a.moveTo(x,h);a.quadraticCurveTo(x+11,323,u,-60);a.stroke();
      for(let j=0;j<6;j++){
        let y=r(0,h),t=r(-109,116);
        a.lineWidth=r(1.03,3.2);a.beginPath();a.moveTo(mix(u,x,y/h),y);a.quadraticCurveTo(x+t*.48,y-59,x+t,y-117);a.stroke()
      }
    }
    for(let j=0;j<1194;j++){
      let x=r(-27,w),y=r(-1,1)*((x<263?254:56)+88*cos(x/74));
      a.beginPath();a.fillStyle='rgba(42,40,44,'+r(.22,.81)+')';
      a.ellipse(x,y,r(6,31),r(.6,4.4),r(-1.28,1.17),0,tau);a.fill()
    }
    stipple(a,w,h,31564,.236)
 });
 frame(.514,1.813,-3.384,0,.777,.624,.017,.067,graphite,reeds);
 let calligraphy=K.tex(448,681,(a,w,h)=>{
    a.fillStyle='#dfd9cb';a.fillRect(0,0,w,h);
    a.textAlign='center';a.textBaseline='middle';a.translate(w*.512,h*.508);a.scale(.949,1.278);a.rotate(-.089);
    a.fillStyle='#201c23';a.font='bold 406px KaiTi, "Yu Mincho", serif';a.fillText('静',0,1,424);
    a.setTransform(1,0,0,1,0,0);a.strokeStyle='#a34235';a.lineWidth=5;a.strokeRect(47,565,48,53);
    a.strokeRect(54,572,13,36);a.strokeRect(74,585,13,26);stipple(a,w,h,19281,.136)
 });
 frame(4.383,1.919,-2.942,-P/2,.329,.478,.035,.049,M(0x302c3b,'墨框'),calligraphy);
 let horse=K.tex(1088,634,(a,w,h)=>{
   a.fillStyle='#e4dfda';a.fillRect(0,0,w,h);a.lineCap='round';a.lineJoin='round';
   const rump='M252 349 C204 289 231 239 283 221 C347 194 424 238 483 220 C548 200 596 190 652 198 C693 143 726 77 813 70 Q847 75 884 91 L906 62 L906 99 Q920 121 922 142 L983 219 Q996 257 968 275 L942 277 L907 251 Q882 246 844 227 Q813 205 809 185 Q766 214 761 280 C751 337 712 365 632 358 C554 396 469 413 369 369 Q327 413 252 349Z';
   const flank='M266 260 Q215 257 192 322 Q166 372 171 398 C116 483 105 450 41 422 Q48 471 128 482 Q208 481 228 385 Q226 314 278 286Z';
   const farHind='M341 323 Q334 387 294 422 Q328 466 348 514 Q376 519 387 559 L337 558 Q313 530 313 500 Q292 464 252 432 L235 410 Q262 375 264 309Z';
   const nearHind='M337 249 Q390 265 379 325 C372 365 342 387 332 412 Q330 435 351 466 L395 530 L420 544 L434 577 L379 577 L358 544 L299 464 Q277 448 274 424 Q298 368 280 338Z';
   const farFore='M634 322 Q686 348 752 405 Q749 441 696 451 L637 476 L616 492 L596 526 L572 488 L590 463 Q643 437 681 417 Q634 399 605 352Z';
   const nearFore='M683 247 C704 305 735 313 757 326 L901 347 Q933 377 904 429 L861 507 L871 536 L823 536 L814 507 L873 404 Q872 392 868 386 Q741 387 682 368 Q643 345 632 309Z';
   function wash(path,start,end,c1,c2){
      const shape=new Path2D(path),q=a.createLinearGradient(...start,...end);
      q.addColorStop(0,c1);q.addColorStop(.763,c2);q.addColorStop(1,'#49474d');
      a.fillStyle=q;a.fill(shape);
      a.save();a.clip(shape);
      for(let j=0;j<949;j++){
         let x=r(230,960),y=r(50,530);
         a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(x+r(4,21),y-13,x+r(12,39),y-r(13,44));
         a.strokeStyle='rgba(36,29,32,'+r(.039,.307)+')';a.lineWidth=r(.6,3.5);a.stroke()
      }
      a.restore();stroke(a,path,'#29272c',3.6)
   }
   wash(flank,[100,363],[231,384],'#77747a','#29262b');
   wash(farHind,[290,327],[336,484],'#717075','#37363a');
   wash(farFore,[654,332],[635,471],'#585459','#2e2a30');
   wash(rump,[613,134],[617,391],'#b8b4b2','#767279');
   wash(nearHind,[342,288],[284,436],'#a29ea2','#5b5860');
   wash(nearFore,[798,285],[806,410],'#a8a3a3','#504d55');
   for(let p of [
      'M446 278 Q463 333 539 350 Q575 352 622 325',
      'M343 234 Q427 255 413 339',
      'M658 202 Q696 212 703 275 Q716 298 751 309',
      'M877 141 Q909 181 912 207 Q926 220 958 230',
      'M832 175 Q832 218 881 230',
      'M692 224 C725 138 778 114 839 113',
      'M658 320 Q708 353 770 358 L867 365',
      'M299 312 Q353 349 366 296',
      'M931 245 Q950 265 978 249'
   ])stroke(a,p,'#333137',3.4);
   for(let p of [
     'M883 147 Q894 139 903 150 Q894 165 883 147Z',
     'M962 229 Q973 226 973 242 Q962 249 962 229Z',
     'M379 553 L412 542 L435 576 H382Z',
     'M331 533 L372 527 L386 557 H338Z',
     'M823 501 L856 501 L870 535 H822Z',
     'M575 489 L613 489 L598 525Z'
   ])stroke(a,p,'#242128');
   for(let j=0;j<91;j++){
     let q=r(0,1),x=833-167*q,y=86+104*q*q+16*sin(6.31*q),x0=x-r(88,154);
     a.beginPath();a.moveTo(x,y);a.bezierCurveTo(x-58,y-r(32,104),x0+21,y+r(-34,46),x0,y+r(-26,79));
     a.lineWidth=r(.7,5.6);a.strokeStyle=j%5?'#3a363c':'#aca6a2';a.stroke()
   }
   for(let j=0;j<49;j++){
     let x=r(211,271),y=r(211,297);
     a.beginPath();a.moveTo(x,y);a.bezierCurveTo(x-127,y+67,192,r(481,576),r(12,64),r(398,465));
     a.strokeStyle=j%6?'#35333a':'#787479';a.lineWidth=r(.8,5.3);a.stroke()
   }
   for(let j=0;j<141;j++){
     a.beginPath();let x=r(13,987),y=r(573,621);a.moveTo(x,y);a.lineTo(x+r(13,77),y+r(-11,4));
     a.lineWidth=r(.63,3.91);a.strokeStyle='rgba(46,44,47,'+r(.101,.617)+')';a.stroke()
   }
   stipple(a,w,h,57192,.249)
 });
 frame(4.383,1.515,-1.962,-P/2,.97,.613,.019,.083,graphite,horse);
 const dial=G(clock,4.372,2.094,-1.524,-P/2);
 rod(dial,slate,[0,0,-.021],[0,0,.023],.136,.136,64);
 rod(dial,ink,[0,0,.024],[0,0,.026],.127,.127,64);
 ringZ(dial,nickel,0,0,.024,.131,.004,72);
 for(let j=0;j<60;j++){
    let d=tau*j/60;axis(dial,j%5?slate:nickel,.112*sin(d),.112*cos(d),.028,j%5?.004:.011,.0019,.0014,P/2-d)
 }
 for(let [a,L] of [[.761,.073],[-1.637,.103]]){
    axis(dial,slate,L*.5*cos(a),L*.5*sin(a),.031,L,.005,.0028,a)
 }
 ball(dial,nickel,0,0,.034,.0049,.0049,.0031,8);
 // The window aperture cuts the pool of sunlight off diagonally across the linen.
 sky(0x8ba6dd,0xe5eaf8,0x8f969f,.307);
 hemi(0xa8b8e6,0x7a8dc4,1.254);
 sun(0xffe8d8,5.51,[-3.369,4.363,.091],[.413,.689,-2.314],2.791);
 point(0xffebe5,2.264,3.302,[1.861,1.894,-5.638]);
 point(0xf7eaf0,.765,2.418,[2.061,1.321,-6.388]);
 point(0xc3cdff,1.381,4.181,[.068,1.74,-2.177]);
 point(0xebdfe8,.857,4.319,[2.769,1.498,-.756]);
 H.exposure=.963;H.bloom=.238;H.saturation=.919;H.tint=[.958,.976,1.072];H.vignette=.188;
 H.aperture=.0041;H.near=.016;H.far=34;
 const end=[0,1.263,0],roomAim=[2.496,1.291,-3.124],close=[.287,1.026,-1.39],sheet=[.492,.769,-2.108];
 H.pose=p=>{
   let s=ease(p),t=ease(p,.033,.926),b=sin(P*s);
   const eye=[mix(close[0],0,s)-.091*b,mix(close[1],end[1],s)+.026*b,mix(close[2],0,s)];
   const q=[mix(sheet[0],roomAim[0],t)-.121*b,mix(sheet[1],roomAim[1],t)-.057*b,mix(sheet[2],roomAim[2],t)-.328*b];
   cam(eye,q,41.439);
   H.focus-=.114*b
 };
 vis('门口',end,roomAim,41.439);
 vis('被面的晨光',close,sheet,41.439);
 vis('圆几上的折纸',[2.108,1.013,-1.764],[tx,top+.036,tz],31);
 vis('画框与书柜',[1.391,1.162,-.874],[3.849,1.455,-3.19],45);

}

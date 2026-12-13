// S03. Ichimatsu-style display dolls. Doll space is in heights, +Z faces the room.
function buildDolls(T,H){
 const TAU=2*Math.PI,{sin,cos,pow,abs}=Math;
 let seed=3794143;
 const R=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),one=a=>a[Math.floor(R()*a.length)];
 const V=(...x)=>new T.Vector3(...x),M=new Map();
 let G,xf=new T.Matrix4();
 function local(x,y,z,s=1,turn=0,tilt=0,lean=0){
   xf.compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(tilt,turn,lean,'YXZ')),V(s,s,s))
 }
 function mat(name,col,map=null,vc=false){
   const key=[name,col,map?.id,vc].join('/');
   if(!M.has(key)){
     const roughness=({dollHair:.61,dollSkin:.61,lacquer:.38,threadGold:.51})[name]||.88;
     const m=new T.MeshStandardMaterial({color:col,roughness,metalness:name==='threadGold'?.38:0,map,vertexColors:vc});
     m.name=name;M.set(key,m)
   }return M.get(key)
 }
 function put(g,m,p=[0,0,0],s=[1,1,1],r=null){
   let o=new T.Mesh(g,m);o.position.set(...p);o.scale.set(...s);
   if(r)o.rotation.set(...r);
   o.applyMatrix4(xf);G.add(o);return o
 }
 const sphere=new T.SphereGeometry(1,12,8),sm=new T.SphereGeometry(1,8,5),unit=new T.BoxGeometry(1,1,1);
 const oval=(m,p,s,r)=>put(sphere,m,p,s,r),bead=(m,p,s,r)=>put(sm,m,p,s,r),box=(m,p,s,r)=>put(unit,m,p,s,r);
 // Jacquard is a procedural textile on the closed skirt and sleeve surfaces.
 function bolt(base,shade,blossom,small){
   if(typeof document==='undefined')return null;
   const c=document.createElement('canvas');c.width=c.height=384;
   const ctx=c.getContext('2d');
   ctx.fillStyle=base;ctx.fillRect(0,0,384,384);
   ctx.lineWidth=1.4;ctx.strokeStyle=shade;
   for(let y=-30;y<440;y+=24)for(let x=(y+30)%48?-32:0;x<=416;x+=64)for(let j=0;j<3;j++){
     ctx.beginPath();ctx.arc(x,y+34,31-j*6,Math.PI,TAU);ctx.stroke()
   }
   for(let f=0;f<23;f++){
     let x=R(0,384),y=R(0,384),w=R(.4,1.27),p=R(0,TAU),tint=f%3===1?small:blossom;
     for(let dx of [-384,0,384])for(let dy of [-384,0,384]){
       if(x+dx < -72||x+dx>456||y+dy< -72||y+dy>456)continue;
       ctx.save();ctx.translate(x+dx,y+dy);ctx.rotate(p);ctx.scale(w,w);
       ctx.fillStyle='#cfa970';ctx.beginPath();ctx.ellipse(-8,22,3,11,.67,0,TAU);ctx.fill();
       ctx.fillStyle=tint;
       for(let i=0;i<5;i++){
         ctx.rotate(TAU/5);
         ctx.beginPath();ctx.moveTo(0,1);ctx.bezierCurveTo(-11,10,-8,22,-2,21);ctx.lineTo(0,18);ctx.lineTo(2,21);ctx.bezierCurveTo(8,22,11,10,0,1);ctx.fill();
       }
       ctx.fillStyle='#efc276';ctx.beginPath();ctx.arc(0,0,4,0,TAU);ctx.fill();
       ctx.restore()
     }
   }
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 const bolts=[
  bolt('#b42026','#d34634','#ffcead','#f09a75'),bolt('#e78374','#ef9983','#ffe3c9','#aa292b'),
  bolt('#7c182f','#982338','#efb779','#c0443f'),bolt('#e5c499','#edd7af','#ffefe1','#bb6549'),
  bolt('#576b49','#6b7751','#cfb977','#ede2c3'),bolt('#37415d','#45536d','#b99c76','#868ca1')];
 const baseCols=[0xb42026,0xe78374,0x7c182f,0xe5c499,0x576b49,0x37415d];
 const jacq=bolts.map((map,i)=>[0xffffff,0xe1c7be,0xc29089,0xccaabd].map(c=>mat('kimono',map?c:baseCols[i],map)));
 const gold=mat('threadGold',0xd7a15b),gilt=mat('threadGold',0xf0cf8d),lace=mat('kimono',0xd1ab97),rouge=mat('kimono',0xab2532),black=mat('lacquer',0x362125),plinth=mat('lacquer',0x462125);
 const wood=mat('lacquer',0x71332d),silk=c=>mat('kimono',c);
 // Profile sections run from lower pole to upper pole. The seam points are
 // duplicated for unwrapping, then their normals are reconciled.
 function rings(P,n=16,modify=null){
   const v=[],idx=[],uv=[],c=[];let dim=n+1;
   for(let k=0;k<P.length;k++){
     const [y,w,d,zc=0,xc=0,tex]=P[k];
     for(let i=0;i<=n;i++){
       let a=TAU*i/n-Math.PI,j=k*dim+i;
       const p=[xc+w*sin(a),y,zc+d*cos(a),1,1,1];
       if(modify)modify(p,k,a,i);
       v.push(p[0],p[1],p[2]);c.push(p[3],p[4],p[5]);uv.push(i/n,tex??(y-P[0][0])/(P.at(-1)[0]-P[0][0]));
       if(k&&i<n)idx.push(j-dim,j-dim+1,j,j-dim+1,j+1,j)
     }
   }
   const g=new T.BufferGeometry();
   for(let [name,data,d] of [['position',v,3],['uv',uv,2],['color',c,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,d));
   g.setIndex(idx);g.computeVertexNormals();
   const normal=g.attributes.normal;
   for(let k=0;k<P.length;k++){
     const a=k*dim,b=a+n,u=V().fromBufferAttribute(normal,a).add(V().fromBufferAttribute(normal,b)).normalize();
     normal.setXYZ(a,u.x,u.y,u.z);normal.setXYZ(b,u.x,u.y,u.z)
   }
   return g
 }
 const porcelain=rings([
   [.688,.001,.001,.033],[.693,.031,.042,.031],[.712,.067,.074,.021],
   [.747,.102,.096,.015],[.785,.118,.105,.012],[.826,.122,.11,.011],[.872,.121,.106,.01],
   [.909,.105,.089,.005],[.946,.065,.063],[.959,.001,.001]
 ],20,(p,k,a)=>{
   const facing=Math.max(0,cos(a)),blush=Math.exp(-((p[1]-.782)**2+(.08-abs(p[0]))**2)*900)*facing;
   let b=(k>6?.72:.88)+.12*facing;
   p[3]=b;p[4]=b*(1-.22*blush);p[5]=b*(1-.18*blush)
 });
 function bob(style){
   const long=style===2,short=style===3;
   const low=short?.77:long?.51:.60;
   return rings([
     [low+.012,.075,.066,-.012],[low+.004,.121,.104,-.006],[low,.143,.124,-.006],
     [low+.032,.147,.129,-.008],[(low+.858)*.5,.146,.13,-.008],
     [.862,.147,.145,-.007],[.889,.145,.143,-.007],[.927,.134,.131,-.008],
     [.963,.108,.109,-.009],[.992,.065,.069,-.009],[1.003,.023,.025,-.01],[1.004,.001,.001,-.012]
   ],44,(p,k,a,i)=>{
     let u=abs(a),cut=short?1.23:style===1?.83:.91;
     if(k<5){
       if(u<cut){
         p[1]=.847+.0032*(k-2)+.007*cos(a*7+1)+(style===1?.028*pow(cos(a*2),3):style===2?.012*sin(a*2):0);
         p[2]=cos(a)*[.114,.134,.14,.141,.14][k]+.001;
         p[0]=sin(a)*[.123,.14,.143,.144,.145][k]
       }else{
         p[1]+=.007*sin(9*a)+.019*cos(2*a);
         p[0]*=1+.017*sin(15*a);p[2]*=1+.024*cos(17*a);
         if(u<cut+.215)p[2]+=.016
       }
     }
     const streak=(.77+.22*cos(19*a+.11*k))*(k<2?.74:1);
     p[3]=streak;p[4]=streak;p[5]=streak*(k>6?1.085:1)
   })
 }
 const cuts=[0,1,2,3].map(bob);
 // Kimono skirts change topology at the knee when the doll sits.
 const lower=[rings([
    [.003,.001,.001],[.003,.132,.112],[.012,.145,.123],[.05,.143,.122],[.13,.138,.118],[.21,.13,.11],[.31,.123,.101],[.401,.104,.09],[.427,.1,.085],[.43,.001,.001]
   ],24,(p,k,a)=>{let f=1+.052*sin(8*a+.33*k);p[0]*=f;p[2]*=f}),
   rings([
    [.003,.001,.001,.107],[.003,.174,.253,.141],[.022,.191,.265,.144],[.065,.181,.251,.136],[.124,.164,.201,.097],[.157,.151,.154,.055],[.181,.124,.093,.015],[.23,.109,.091],[.235,.001,.001]
   ],24,(p,k,a)=>{let f=1+.047*sin(9*a+.17*k);p[0]*=f;p[2]*=f;p[1]+=.008*cos(a*5)*sin(k*.39)})];
 const top=rings([[.446,.001,.001],[.456,.097,.086],[.524,.11,.093],[.586,.128,.086],[.621,.115,.073],[.667,.057,.055],[.68,.027,.03]],16);
 const belt=rings([[.392,.001,.001],[.395,.107,.096],[.402,.116,.105],[.437,.117,.106],[.487,.116,.104],[.499,.111,.10],[.502,.001,.001]],16);
 const strip=rings([[0,.116,.105],[.007,.12,.109],[.013,.116,.105]],16);
 const collar=[-1,1].map(q=>rings([[.475,.01,.005,.071,.084*q],[.503,.022,.01,.078,.065*q],
    [.553,.023,.009,.098,.014*q],[.59,.022,.011,.092,-.026*q],[.623,.02,.012,.071,-.054*q],[.658,.015,.013,.041,-.061*q],[.676,.009,.009,.006,-.047*q]],8));
 const sleeves=[-1,1].map(q=>rings([
   [.15,.005,.005,.026,q*.136],[.167,.048,.088,.022,q*.136],[.202,.059,.105,.033,q*.136],
   [.302,.056,.117,.043,q*.137],[.395,.063,.135,.046,q*.131],[.438,.065,.128,.04,q*.121],
   [.489,.063,.098,.022,q*.127],[.545,.055,.081,0,q*.127],[.612,.042,.067,0,q*.112],[.634,.008,.014,0,q*.087]
 ],14,(p,k,a)=>{p[0]+=q*sin(a*4+.3*k)*.004;p[2]+=.006*cos(a*4);p[1]+=.013*sin(a*3)*Math.max(0,1-k*.23)}));
 const tones=[0x301f24,0x291e24,0x33232a,0x3c2826,0x201b21,0x322529,0x482e30];
 const straps=[0xc39863,0xed9674,0xc18947,0x82312e,0xdeae5a,0x826444,0xa45b4d,0xedb884];
 function doll({u,d,y=.011,size=.5,turn=0,sit=0,cloth=-1,style=-1,hat=false,ribbon=false,boy=false}){
   let x=(u-640)*d/780;
   local(x,y,-d,size,turn);if(!sit)xf.scale(V(.843,1,.88));
   const k=sit?.203:0,up=[0,-k,0];
   if(cloth<0)cloth=one([0,0,0,0,2,1,1,2,0,1,3,4,5]);
   const fabric=one(jacq[cloth]),obi=silk(one(straps)),trim=one([gilt,gold,lace]),cord=one([rouge,trim,rose()]);
   put(lower[sit],fabric);put(top,fabric,up);
   put(belt,obi,up);
   for(let a of [.396,.448,.486])put(strip,a===.448?cord:trim,[0,a-k,0]);
   const flesh=one([0xf3cdb0,0xe8c4ab,0xeec4ae,0xf7d3b8]),skin=mat('dollSkin',flesh);
   bead(skin,[0,.693-k,0],[.049,.059,.048]);
   for(let i of [0,1]){
     const q=2*i-1;
     let z=i*.011;
     put(collar[i],cloth===3?rouge:lace,[0,-k+.006,z]);
     put(collar[i],fabric,[0,-k-.004,z+.008]);
     put(sleeves[i],fabric,[0,sit?-.103:0,sit?.049:0],[1,sit?.83:1,1]);
     const lift=sit?.342:.424;
     if(sit){
       // Two loose diagonal folds travel from the sash to the lap.
       let fold=silk([0xb3362c,0xe39181,0x8e3038,0xb98c61,0x617242,0x354159][cloth]);
       bead(fold,[q*.066,.118,.216],[.015,.014,.127],[.41,-.21*q,.26*q])
     }
     bead(obi,[.111*q,lift,.161],[.052,.05,.026],[0,q*-.22,0]);
     bead(skin,[.079*q,lift-.004,.177],[.048,.027,.025],[0,q*-.1,.3*q]);
     bead(obi,[.065*q,.45-k,-.11],[.068,.061,.033],[.2,0,q*.46]);
   }
   bead(cord,[0,.445-k,-.137],[.04,.046,.028]);
   const head=xf.clone();xf.multiply(new T.Matrix4().makeTranslation(0,.695-k,0))
     .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(R(-.085,.103),R(-.15,.15),R(-.061,.061))))
     .multiply(new T.Matrix4().makeTranslation(0,-.695,0));
   if(style<0)style=one([0,0,0,1,2]);
   const hair=mat('dollHair',boy?0x17202a:one(tones),null,true);
   put(porcelain,mat('dollSkin',flesh,null,true));put(cuts[boy?3:style],hair);
   if(!boy){
     const lock=mat('dollHair',0x2c1f24),l=style===2?.166:.118;
     for(let q of [-1,1]){
       oval(lock,[q*.108,.876-l,.092],[.016,l,.018],[-.052,0,-q*.05])
     }
   }
   if(hat){
     const flax=silk(0xd9bc89);
     oval(flax,[0,.854,-.096],[.216,.205,.085],[-.08,0,0]);
     for(let i=0;i<14;i++){
       const a=i*TAU/14;bead(i%2?gilt:flax,[.176*sin(a),.854+.17*cos(a),-.054],[.038,.04,.045])
     }
   }else if(ribbon||R()<.145){
     let q=R()<.5?-1:1;
     for(let j=0;j<5;j++){
       let a=j*TAU/5;
       bead(rouge,[q*(.111+.019*sin(a)),.912+.021*cos(a),.096],[.014,.016,.012])
     }
     bead(gilt,[q*.115,.912,.109],[.014,.014,.014])
   }
   xf.copy(head)
 }
 function rose(){return silk(0xe29a94)}
 const wall=u=>951.6/(135+(u-500)*75/610);
 G=H.group('人形 · 后排雏坛');
 // Each dark red step follows the skew of the alcove. Seating heights are
 // picked from the silhouette, independently from the viewing perspective.
 function base(x,y,z,w,d,turn=0){
   if(y<.022)return;
   local(x,0,z,1,turn);
   box(plinth,[0,y*.5,0],[w,y,d]);box(wood,[0,y-.005,0],[w+.009,.01,d+.009])
 }
 const rows=[
   [534,560,583,607,628,650,670,690,711,732,753,775,795,818,839,861,882,906,942,973,1004,1024],
   [541,564,587,609,633,657,679,700,721,741,763,785,810,834,855,880,901,927,949,973,996,1020],
   [523,546,571,595,615,639,663,688,709,731,753,779,799,821,846,865,891,916,941,963,986,1007,1030],
   [527,551,578,601,626,648,674,700,718,875,900,937,961,985,1008,1034],
   [513,541,569,591,611,634,660,686,707,872,904,936,964,997,1020,1044]
 ];
 for(let j=0;j<rows.length;j++)for(let u of rows[j]){
   let right=u>875,mid=u>703&&!right;
   let d=wall(u)-(u<783?.365:.503)-j*(right?.168:.192);
   if(mid&&d<4.965-.00147*(u-719))continue;
   if(j>1&&u>=890&&u<956)continue;
   if(j>2&&u>=956)continue;
   if(u>1000)d-=.083;
   let y=.012+(4-j)*.08+Math.min(.116,Math.max(0,(u-622)*.00029));
   if(right)y+=(u-875)*.00015;
   let topY=398+j*14.8+(u-510)*.036+R(-6,5);
   if(u>900)topY+=j*1.72;
   let h=1.22-y-(topY-360)*d/780;
   // Recessed tiers narrow with distance along the wall.
   let scale=Math.min(h,d*(right?.107:.104));
   y+=Math.max(0,h-scale);
   let px=(u-640)*d/780;
   let face=R(-.22,.13)-Math.atan((u-640)/780)*.83;
   if(j===0&&[906,942,1004].includes(u))y+=.048;
   base(px,y,-d,.181*d/5,.188,-.52);
   let hat=j===0&&[906,942,1004].includes(u);
   doll({u,d,y,size:scale,turn:face,hat,cloth:hat?4:-1})
 }
 G=H.group('人形 · 角落和红毡');
 doll({u:433,d:5.597,size:.456,turn:.27,cloth:0});
 doll({u:461,d:5.563,size:.351,sit:1,turn:.97,cloth:2,ribbon:true});
 for(let [u,d,y,h,cloth] of [[974,3.89,.161,.354,0],[1020,3.704,.171,.339,2]]){
   local((u-640)*d/780,0,-d,1,-.42);
   // A skirted step, edged with a fine line of silk and gold cord.
   box(plinth,[0,y*.5,-.033],[.246,y,.239]);
   box(rouge,[0,y-.005,.009],[.253,.021,.318]);
   box(rouge,[0,y*.5,.153],[.253,y,.022]);
   for(let i=-5;i<=5;i++)oval(rouge,[.0228*i,y*.49,.161],[.013,y*.47,.006]);
   box(gold,[0,.026,.166],[.253,.005,.003]);
   box(wood,[0,.014,.166],[.253,.016,.011]);
   doll({u,d,y,size:h,turn:-.62,cloth,sit:1,ribbon:true})
 }
 // Side ranks face across the tatami instead of facing the camera.
 G=H.group('人形 · 靠墙侧席');
 for(let j=0;j<3;j++){
   for(let k=0;k<9;k++){
     let d=3.91-k*.156-.053*j;
     let x=2.388-(3.91-d)*.284-j*.159;
     let u=640+780*x/d;
     if(j===0&&k>6||j===1&&k>7||j===2&&k>6)continue;
     let y=.013+.066*(2-j),s=R(.34,.409),turn=R(-1.93,-1.61);
     base(x,y,-d,.166,.148,-.27);
     doll({u,d,y,size:s,turn,sit:1,cloth:one([0,0,1,2,4,2])});
   }
 }
 for(let [u,d,cloth] of [[1038,3.452,2],[1060,3.294,0],[1066,2.76,4],[1092,2.62,2],[1108,2.49,0]]){
   doll({u,d,cloth,sit:1,size:d>3?.389:.326,turn:-1.27})
 }
 G=H.group('人形 · 箱上对坐');
 doll({u:29,d:2.304,y:.5,size:.451,turn:2.75,sit:1,boy:true,cloth:5});
 doll({u:72,d:2.216,y:.501,size:.456,turn:1.968,sit:1,style:2,cloth:1});
 G=H.group('小兽 · 木犬与布兔');
 let fur=mat('toy',0x97613c),coat=mat('toy',0x673c2a),cream=mat('toy',0xe1bd87);
 local(1.471,.013,-4.045,.338,.418);
 oval(fur,[0,.398,-.06],[.232,.304,.257],[.22,0,0]);
 oval(cream,[0,.397,.096],[.188,.26,.152]);
 oval(fur,[0,.674,.123],[.316,.259,.269],[.121,0,0]);
 for(let q of [-1,1]){
   oval(coat,[q*.227,.879,.09],[.105,.159,.076],[-.14,0,-q*.29]);
   oval(fur,[q*.227,.877,.114],[.079,.139,.071],[-.08,0,-q*.32]);
   oval(coat,[q*.226,.205,-.08],[.106,.182,.207]);
   oval(fur,[q*.204,.099,.03],[.094,.097,.203]);
   oval(fur,[q*.146,.339,.208],[.074,.217,.083],[-.438,0,q*.17]);
   oval(cream,[q*.144,.16,.302],[.083,.101,.128]);
   oval(black,[q*.162,.693,.352],[.033,.048,.032]);
   bead(lace,[q*.158,.714,.377],[.012,.014,.011])
 }
 oval(cream,[0,.601,.351],[.179,.107,.153]);
 oval(black,[0,.648,.474],[.06,.047,.043]);
 let cotton=mat('toy',0xcecfc0),ivory=mat('toy',0xe7dfcd),pink=mat('toy',0xd5b3a8);
 local(1.201,.012,-2.789,.303,-1.06);
 oval(cotton,[0,.223,-.055],[.267,.216,.453]);
 oval(ivory,[0,.236,.349],[.223,.208,.239]);
 for(let q of [-1,1]){
   oval(ivory,[q*.137,.247,.652],[.068,.062,.215],[.228,.15*q,0]);
   oval(pink,[q*.133,.278,.645],[.039,.044,.157],[.228,.15*q,0]);
   oval(cotton,[q*.191,.314,.082],[.084,.104,.241],[.114,q*.14,.46*q]);
   oval(ivory,[q*.167,.136,-.338],[.139,.146,.193],[0,q*.44,0])
 }
 oval(ivory,[0,.194,-.525],[.101,.11,.113])
}

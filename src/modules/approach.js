// Split bamboo, bound fence panels, joinery and andon. All dimensions in metres.
function approach(T,H){
 let seed=181;const R=(a,b)=>a+(b-a)*((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const V=(...p)=>new T.Vector3(...p),Y=V(0,1,0),C=(c,k)=>new T.Color(c).multiplyScalar(k);
 let group=H.group('竹垣和绑绳');
 const make=(color,name='wood',roughness=.84,metalness=0)=>{let m=new T.MeshStandardMaterial({color,roughness,metalness});m.name=name;return m};
 const add=(g,m,p,r)=>{let o=new T.Mesh(g,m.isMaterial?m:make(m));group.add(o);o.position.set(...p);if(r)o.rotation.set(...r);return o};
 const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,8,6),cache={};
 const solid=(p,d,m,r,g=cube)=>{let o=add(g,m,p,r);o.scale.set(...d);return o};
 function rod(a,b,r,m,n=10,k=1){
   let v=V(...b).sub(V(...a)),id=n+'/'+k,o=add(cache[id]??=new T.CylinderGeometry(k,1,1,n),m,V(...a).addScaledVector(v,.5).toArray());
   o.scale.set(r,v.length(),r);o.quaternion.setFromUnitVectors(Y,v.normalize());return o
 }
 const brown=make(0x645139),rope=make(0x352b24,'rope'),cap=make(0x473d32),iron=make(0x413836,'metal',.46,.33);
 function bamboo(a,b,r,tone){
   let d=V(...b).sub(V(...a)),length=d.length(),at=y=>V(...a).addScaledVector(d,y/length).toArray();
   rod(a,b,r,make(C(tone,R(.80,1.13)),'bamboo'),10,.955);
   for(let y=R(.06,.30);y<length-.02;y+=R(.26,.49)){
     rod(at(y-.005),at(y+.005),r*1.08,make(C(tone,.60),'bamboo'));
     rod(at(y+.003),at(y+.010),r*1.06,make(C(tone,1.25),'bamboo'),10,.95)
   }
   if(d.y>length*.8){
    rod(b,at(length+.002),r*.95,0xb4a67c);rod(at(length+.002),at(length+.0028),r*.69,cap)
   }
 }
 function panel(a,b,h,z0,z1,w,packed){
   let length=Math.hypot(b-a,z1-z0),z=x=>z0+(x-a)/(b-a)*(z1-z0),count=Math.round(length/(packed?.045:.082));
   if(packed)solid([(a+b)/2,h*.50,(z0+z1)/2-.029],[length,h*.977,.023],0x665940,[0,-Math.atan2(z1-z0,b-a),0]);
   for(let j=0;j<count;j++){
    let x=a+(b-a)*(j+.5)/count,d=z(x)+R(-.004,.004);
    let c=[0x8b8450,0x969057,0x797042,0xa29762,0xb7a767,0x888759][Math.floor(R(0,6))];
    bamboo([x+R(-.008,.008),.017,d],[x,h+R(-.022,.022),d+R(-.007,.007)],packed?.023:.024,c);
   }
   for(let y of (packed?[.12,.61,1.11,1.57,h-.04]:[.31,.92,h-.12])){
    bamboo([a-.01,y,z0+.036],[b+.01,y,z1+.036],packed?.029:.023,0x706239);
    for(let j=0;j<count;j+=packed?6:2){
     let x=a+(b-a)*(j+.5)/count,zz=z(x);
     for(let u of [-.024,.024]){
      const q=[[x-u,y-.051,zz-.009],[x-u*.83,y-.022,zz+.063],[x+u*.74,y+.021,zz+.067],[x+u,y+.049,zz-.012]];
      add(new T.TubeGeometry(new T.CatmullRomCurve3(q.map(p=>V(...p))),7,.0048,5,false),rope,[0,0,0])
     }
     solid([x,y,zz+.069],[.013,.011,.009],rope,null,orb)
    }
   }
   if(packed)bamboo([a-.02,h,z0],[b+.02,h,z1],.038,0x857548);
   let n=packed?Math.ceil(length/1.3):1;
   for(let i=0;i<=n;i++){
     let x=a+(b-a)*i/n;
     if(!packed&&Math.abs(x)<1.25)continue;
     solid([x,h/2,z(x)+.008],[w,h+.12,w],brown);solid([x,h+.066,z(x)+.008],[w+.008,.024,w+.008],cap)
   }
 }
 panel(-4.63,-3.65,1.91,1.82,1.32,.092,true);
 panel(-3.65,-1.996,1.87,1.32,.18,.094,true);
 panel(-1.985,-1.25,1.30,.12,.015,.065,false);
 panel(.71,1.295,1.365,-.012,.055,.077,false);
 group=H.group('篱前长凳');
 const bm=make(0x806347),bm2=make(0x735437);
 const bench=new T.Group();group.add(bench);group=bench;
 bench.position.set(-2.074,0,.969);bench.rotation.y=.51;
 for(let x of [-.454,.454]){
   for(let z of [-.118,.118])solid([x,.128,z],[.058,.345,.062],bm2);
   solid([x,.295,0],[.071,.051,.354],bm);solid([x,.122,0],[.048,.046,.283],bm2)
 }
 for(let z of [-.124,.124])solid([0,.269,z],[1.028,.097,.046],bm2);
 for(let j=-1;j<=1;j++){
   let z=j*.119;
   solid([0,.335,z],[1.181,.041,.114],make(C(0x996f47,R(.8,1.12))));
   for(let x of [-.445,.445])rod([x,.354,z],[x,.357,z],.0054,iron,8)
 }
 solid([0,.144,0],[.93,.046,.05],bm2);
 group=H.group('脚灯');
 const x=-1.467,z=.625,h=.663,paint=make(0x513924),brass=make(0xb08848,'brass',.35,.65),dark=make(0x392b28);
 H.lamp=V(x,h,z);
 const base=new T.Group();group.add(base);group=base;base.position.set(x,0,z);base.rotation.y=-.20;
 const light=make(0xffd57f,'light');light.emissive.setRGB(6.7,4.84,1.82);light.side=T.DoubleSide;
 const shoji=solid([0,h,0],[.228,.162,.226],light);shoji.userData.noShadow=true;
 for(let a of [-1,1]){
   solid([a*.033,.261,0],[.059,.604,.085],paint);
   solid([0,h+.095*a,0],[.296,.021,.292],dark);
   solid([0,h+.110*a,0],[.274,.012,.276],brass);
   for(let b of [-1,1]){
    solid([a*.117,h,b*.115],[.021,.183,.021],paint);
    solid([a*.118,h+.096,b*.114],[.009,.006,.009],brass,null,orb);
    for(let off of [-.084,.084]){
     if(b===1)solid([a*.119,h,off],[.005,.166,.006],paint);
     if(a===1)solid([off,h,b*.117],[.006,.166,.005],paint)
    }
   }
   for(let t of [-1,1])solid([0,h+t*.071,.115*a],[.227,.004,.004],paint)
 }
 for(let y of [.07,.473,.54])solid([0,y,0],[.139,.021,.092],y===.473?brass:iron);
 solid([0,.522,0],[.168,.033,.117],paint);
 add(new T.CylinderGeometry(.096,.228,.041,4),paint,[0,h+.136,0],[0,Math.PI/4,0]);
 solid([0,h+.16,0],[.137,.016,.137],dark);rod([0,h+.166,0],[0,h+.188,0],.021,brass,10,.43)
}
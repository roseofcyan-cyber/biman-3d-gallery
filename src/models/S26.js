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
 // One ensemble shared by the hospital window and the return home.
 K.seed(40531);
 const old=id===31,home=id===28||id===30,hospital=id===26||id===27,night=id===30,free=id===32||id===55;
 const R=.18,Y=.301,bottom=.0198;
 const lighten=(hex,n,name='透光')=>{let m=glow(hex,n,name);return m};
 function place(g,p,dir){
    const q=G(g,...p.toArray());
    q.quaternion.setFromUnitVectors(V(0,1,0),dir.clone().normalize());return q
 }
 function polar(a,d,y){return [d*sin(a),y,d*cos(a)]}
 function metal(hex,key,level){
   const m=M(hex,'铜鎏金 · '+key,.274,.47);
   m.customProgramCacheKey=()=>key;
   m.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 goldN=normalize(inverseTransformDirection(normal,viewMatrix));
       vec3 goldV=normalize(inverseTransformDirection(vViewPosition,viewMatrix));
       vec3 goldR=reflect(-goldV,goldN);
       float splay=dot(goldR,normalize(vec3(-.75,.451,-.45)));
       float bend=dot(goldR,normalize(vec3(-.662,.38,.422)));
       float sky=pow(max(0.,splay),14.)+.27*pow(max(0.,bend),8.);
       float glint=pow(max(0.,bend),142.)+.34*pow(max(0.,splay),63.);
       float slit=1.-smoothstep(.056,.165,abs(goldR.x+.741));
       slit*=smoothstep(-.036,.22,goldR.y);
       float edge=pow(clamp(1.-abs(dot(goldN,goldV)),0.,1.),3.);
       vec3 shine=vec3(1.31,1.163,.782)*(slit*.372+.613*sky+1.45*glint+.24*edge);
       outgoingLight+=${level.toFixed(3)}*(shine+.071*vec3(.99,.63,.37)*(1.+goldR.y));
       #include <opaque_fragment>`);
   };return m
 }
 if(!free){
  const support=group('圆笼 · 底盘、落地边与笼栅'),cap=group('圆笼 · 拱顶与提环'),border=group('腰环 · 扭丝与忍冬卷草'),flowers=group('腰环 · 十八枚錾花圆饰');
  const rail=metal(0xe6be78,'栏杆',night?.875:.648),wire=metal(0xe5b766,'扭丝',1.112),gold=metal(0xf4d384,'錾花',1.09),ochre=metal(0xb47837,'暗铜',.301),dark=M(0x5f3e23,'沉铜',.461,.404);
  const cork=M(old?0xb89870:0xa27d53,'浅棕托底',.891,.001);
  cork.map=K.tex(384,384,(c,w,h)=>{
    c.fillStyle='#fff9ed';c.fillRect(0,0,w,h);
    for(let k=0;k<11610;k++){c.fillStyle='rgba(72,35,29,'+r(.1,.352)+')';c.fillRect(r(0,w),r(0,h),r(.55,1.71),r(.3,1.63))}
  });
  const baseShape=[[.1625,0],[.175,0],[.178,.0011],[.1795,.0038],[.181,.0064],[.182,.0085],[.182,.0112],[.181,.0131],[.182,.0178],[.179,.0195],[.177,.0238],[.175,.0248],[.172,.0243],[.172,.0186],[.158,.0133],[.1625,0]];
  pot(support,ochre,0,0,0,baseShape,112);
  rod(support,cork,[0,.0036,0],[0,bottom,0],.1731,.1731,126);
  for(let [y,d,w] of [[.0062,.18,.0024],[.0164,.181,.00154],[.0224,.176,.00114],[.0272,.178,.0011],[Y-.012,.182,.0023],[Y-.0093,.182,.00089],[Y+.012,.182,.0023],[Y+.0093,.182,.00091],[Y,.177,.00073]]){
    ring(y>.2?border:support,rail,0,y,0,d,w,121)
  }
  function twist(g,y,r0,f,w,d,tw){
    for(let k of [0,P]){
     const a=Array.from({length:f*6},(_,i)=>{
       let a=tau*i/(f*6),t=a*f+k;
       return polar(a,r0+sin(t)*d,y+cos(t)*d)
     });
     arc(g,k===0?wire:ochre,a,w,tw,5,true)
    }
  }
  for(let k of [-1,1])twist(border,Y+k*.0143,.1815,181,.000482,.000576,1136);
  twist(support,.012,.1819,139,.000582,.000622,874);
  for(let i=0;i<36;i++){
   let a=(i+.5)*tau/36;
   rod(support,rail,polar(a,R,.017),polar(a,R,Y),.001814,.002035,12);
   for(let y of [.026,Y-.013,Y+.011]){
     let d=y>.1?.00257:.00312;
     rod(support,ochre,polar(a,R,y-.0026),polar(a,R,y+.0026),d,d,10)
   }
   const pts=[polar(a,R,Y-.003),polar(a,R,Y+.019)];
   for(let j=1;j<=23;j++){
     let u=j*P/46;
     pts.push(polar(a,R*cos(u),Y+.019+.154*sin(u)))
   }
   arc(cap,rail,pts,.00203,29,9);
   const leg=G(support,0,.024,0,a);
   for(let k of [-1,1]){
     let s=G(leg,0,0,.1768,.055*k);
     arc(s,ochre,[[k*.012,.002,0],[k*.009,.008,0],[0,.014,0],[-k*.003,.011,0],[0,.008,0]],.000732,12,5);
     grid(s,rail,4,7,(t,u)=>[k*(.014*u+.00184*(2*t-1)*sin(P*u)),.002+.012*sin(2.49*u),.0004*(.5+sin(P*t))])
   }
   ball(leg,gold,0,.0094,.1779,.00156,.0038,.00187,6)
  }
  for(let i=0;i<18;i++){
    let a=(i+.5)*tau/18,q=G(flowers,0,Y,0,a+.006),f=G(border,0,Y,0,a+P/18+.006);
    rod(q,ochre,[0,0,.1771],[0,0,.1835],.01072,.01064,24);
    ball(q,wire,0,0,.18316,.00931,.00931,.00141,23);
    ringZ(q,ochre,0,0,.18421,.00788,.00047,26);
    ringZ(q,gold,0,0,.1838,.0105,.00062,32);
    for(let j=0;j<18;j++){
       let a=tau*j/18;
       ball(q,gold,sin(a)*.0097,cos(a)*.0097,.18416,.000852,.00092,.00091,6);
       if(j%2)continue;
       oval(q,gold,sin(a)*.0044,cos(a)*.0044,.18432,.00066,.00225,.00057,-a)
    }
    ball(q,ochre,0,0,.1847,.0021,.0021,.00081,9);
    ball(q,gold,0,0,.1852,.00119,.00119,.00049,7);
    for(let k of [-1,1]){
     let z=x=>sqrt(.1815*.1815-x*x);
     const spiral=[[.022,.0082],[.019,.0078],[.013,-.0047],[.009,-.0081],[.005,-.0086],[.001,-.0048],[.003,-.0013],[.006,-.0012],[.0079,-.0034],[.0063,-.0053]];
     arc(f,wire,spiral.map(([x,y])=>[k*x,y,z(x)]),.00117,21,7);
     const stem=[[.022,-.009],[.019,-.01],[.014,-.005],[.009,.004],[.006,.008],[.003,.0094],[0,.0083]];
     arc(f,ochre,stem.map(([x,y])=>[k*x,y,z(x)]),.00115,17,6);
     for(let j=0;j<4;j++){
       let x0=.019-.00336*j,y0=-.008+j*.00494;
       grid(f,j%2?gold:wire,6,9,(s,t)=>{
         let w=s*2-1,x=x0-.0063*t+.00108*sin(t*P)*w,y=y0+.0041*t+.00371*sin(3.3*t)+.0011*w*sin(t*P);
         return [k*x,y,z(x)+.00141+.0013*sin(P*s)*sin(P*t)]
       })
     }
     oval(f,wire,.0126*k,-.00035,.18162,.00139,.00461,.00154,-.576*k)
    }
    ball(f,gold,0,.0054,.181,.00212,.00212,.0024,9);
    ball(f,ochre,0,.006,.1819,.00105,.0036,.0012,8)
  }
  pot(cap,wire,0,.463,0,[[0,0],[.011,0],[.018,.002],[.023,.004],[.021,.006],[.021,.009],[.014,.011],[.012,.015],[.008,.017],[.006,.022],[.008,.025],[.011,.029],[.01,.032],[.004,.034],[0,.034]],44);
  ring(cap,ochre,0,.471,0,.0205,.0015,51);
  let bail=G(cap,0,.504,0,-.284);
  ball(bail,gold,0,-.012,0,.0071,.0063,.0071,20);
  ringZ(bail,wire,0,.005,0,.017,.00171,54);
  ringZ(bail,ochre,0,.005,0,.01582,.000765,54);
 }
 const crown=V(.008,free?.313:.284,.083),axis0=V(.067,free?-.226:.576,.822).normalize();
 const soilY=bottom+.1362;
 if(!old){
  const vessel=group('黑釉方盆与陶土'),plant=group('鳞茎 · 叶序与苞片'),petals=group('白百合 · 内外两轮六枚花被'),anther=group('花丝、花药与三裂柱头');
  const vessels=G(vessel,0,free?0:bottom,0,-.714);
  const ceramic=M(night?0x48382f:0x332a28,'黑釉陶',.356,.124),lip=M(0x685347,'陶盆口',.312,.137),soil=M(0x473832,'土粒',.96);
  // Horizontal sections: a rounded rectangle swept through the taper and rolled lip.
  const sections=[[.0515,0],[.0549,.0014],[.0553,.0038],[.0568,.0079],[.0582,.028],[.0648,.114],[.066,.134],[.0671,.139],[.0675,.141],[.0669,.1428],[.0641,.1434],[.063,.1422],[.0621,.138],[.062,.129],[.053,.016]];
  function rib(t,u){
    let j=floor(min(.99999,t)*4),v=4*t-j;
    let [w,y]=sections[Math.round(u*(sections.length-1))],d=.0041;
    let q=P*.5*j,a=q+P*.5*Math.min(v*1.709,1),L=(w-d)*max(0,2*(v-.585)/.415);
    let x=sin(a)*d+(w-d)*(sin(q)+cos(q))-L*sin(q),z=d*cos(a)+(w-d)*(cos(q)-sin(q))-L*cos(q);
    return [x,y,z]
  }
  grid(vessels,ceramic,48,sections.length-1,rib);
  for(let j of [7,9,11])arc(vessels,j===9?lip:ceramic,Array.from({length:48},(_,i)=>rib(i/48,j/(sections.length-1))),.000812,93,6,true);
  B(vessels,ceramic,0,.005,0,.106,.01,.106);
  B(vessels,soil,0,.128,0,.124,.012,.124);
  const granules=[0x886455,0x795946,0x32231f,0x433028,0x5f493d].map(c=>M(c,'腐殖土'));
  const nugget=new T.IcosahedronGeometry(1,0);
  for(let j=0;j<826;j++){
    let x=r(-.059,.059),z=r(-.059,.059),s=r(.00044,.00457);
    let o=put(vessels,nugget,pick(granules),x,.134+r(-.0003,.0014),z,s,r(.0012,.0031),s*r(.69,1.38));
    o.rotation.y=r(0,tau)
  }
  const stem=M(0x526c36,'茎',.841),pin=M(0x879b58,'脉',.712),calyx=M(0x6c8744,'苞',.792);
  const greens=[0x3b6739,0x566f34,0x305134,0x43723a,0x3e6138,0x5b793b].map(c=>M(c,'叶片',.673));
  const petalInk=[0xfffdf2,0xf3f3ec,0xfffcf9,0xfffdf8,0xfdf7ec].map(c=>{
    let m=M(c,'花被绢质',.712,.004);
    m.customProgramCacheKey=()=>free?'petalBack':'petalCage';
    m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 whiteN=normalize(inverseTransformDirection(normal,viewMatrix));
        vec3 whiteV=normalize(inverseTransformDirection(vViewPosition,viewMatrix));
        float rim=pow(clamp(1.-abs(dot(whiteV,whiteN)),0.,1.),2.);
        float transmission=pow(max(0.,dot(-whiteN,normalize(vec3(-.66,.52,-.46)))),2.);
        outgoingLight+=diffuseColor.rgb*vec3(1.068,1.023,.935)*
          (${free?'0.341':'0.099'}+.142*rim+${free?'0.557':'0.224'}*transmission);
        #include <opaque_fragment>`)
    };return m
  });
  const keel=M(0xb6bb75,'蜜槽',.731),fil=M(0xd1cc71,'花丝',.544),pollen=M(0xb57927,'花药',.671),dust=M(0xefbd50,'花粉'),style=M(0xb4bf60,'花柱'),pistil=M(0xe4e3a3,'柱头'),freck=M(0xa79052,'蜜导');
  function leaf(center,dir,length,angle){
    let g=G(place(plant,center,dir),0,0,0,angle),W=r(.0083,.013),curl=r(-.137,.052),bend=r(.121,.206);
    function locus(u,t){
      let a=u*2-1,d=abs(a),curve=pow(max(0,sin(P*pow(t,.799))),.856);
      let x=W*curve*a,y=t*length,z=length*(sin(P*t)*bend+curl*t*t)+W*(d*d*.38*curve-.27*curve*a*t);
      return [x,y,z,.422+.506*curve+.209*d+.088*cos(a*6.282)]
    }
    grid(g,pick(greens),10,22,locus);
    arc(g,pin,Array.from({length:9},(_,i)=>locus(.5,i/8).slice(0,3)),.000251,18,5);
    for(let j of [-1,1])for(let i=1;i<=2;i++){
      arc(g,calyx,Array.from({length:7},(_,k)=>locus(.5+i*j*.119,.116+k*.136).slice(0,3)),.000103,11,4)
    }
  }
  function stamenGroup(c,n,L,bias,focus){
    const cluster=place(anther,c,n);
    const sz=L/.055;
    cluster.scale.setScalar(sz);
    for(let i=0;i<6;i++){
      let a=i*tau/6+bias-.1,r0=i%2?.011:.009,tip=i%2?.042:.049;
      let h=r(-.002,.004)+tip,u=sin(a),v=cos(a);
      let end=V(r0*u,h,r0*v-.0018);
      arc(cluster,fil,[[.003*u,-.002,.003*v],[.0045*u,.012,.0046*v],[.0069*u,h*.767,.00674*v-.00062],end],.000519,24,7);
      let head=G(cluster,...end.toArray(),a+.38);
      head.rotation.x=r(-.731,.166);head.rotation.z=r(.432,1.29);
      for(let k of [-1,1]){
        let row=G(head,0,0,k*.000711);
        ball(row,pollen,0,0,0,.00365,.000928,.000894,12);
        arc(row,dust,[[-.0031,0,k*.00041],[-.002,.000367,k*.00066],[.001,.00043,k*.00082],[.003,0,k*.000484]],.00024,9,4);
        if(focus)for(let j=0;j<24;j++){
          let x=r(-.0035,.0035),y=r(-.00066,.00066),z=k*.00072*sqrt(1-pow(x/.00365,2));
          ball(row,dust,x,y,z,.000188,.000154,.000162,5)
        }
      }
    }
    arc(cluster,style,[[0,-.002,0],[-.00032,.004,.00041],[.0004,.023,-.00019],[.0011,.047,-.0021],[.0019,.053,-.0021]],.000904,26,8);
    for(let i=0;i<3;i++){
      let a=tau*i/3;
      ball(cluster,pistil,.0019+.00102*sin(a),.0532,-.0021+.00102*cos(a),.00149,.00121,.00149,11)
    }
  }
  function trumpet(c,n,L,variation,focus){
    let g=place(petals,c,n);
    let start=r(0,tau);
    for(let j=0;j<6;j++){
      let inner=j%2,ang=start+j*tau/6+r(-.067,.067);
      let lobe=G(g,0,0,0,ang);
      const breadth=(inner?.367:.283)*r(.953,1.087),lobed=r(.963,1.05),twist=r(-.119,.135),phase=r(0,tau);
      function patch(u,t){
        let a=2*u-1,d=abs(a),rise=sin(P*pow(t,.861)),outer=pow(t,4.1);
        let contour=pow(max(.000021,sin(P*pow(t,1.124))),.776)*(1.+.018*cos(phase+26*t));
        let width=(breadth*contour+.027*(1.-t))*a;
        let h=.616*rise-.146*pow(1.-t,3)+.326*t+.062*inner*rise-(.136+variation)*outer;
        h+=(.108*d*d-.064*exp(-a*a*61))*(.7*contour+.31*rise);
        h+=.024*cos(phase+25*t)*pow(d,3)*contour+.119*outer*twist+twist*a*contour+.008*sin(22*a)*contour;
        let z=.052+1.006*pow(t,1.632)-.1*outer-width*width*.741;
        let x=width+twist*.513*t*t;
        let tint=ease(t,.139,.659),heel=exp(-pow(a*5.71,2))*pow(1.-t,1.54);
        let tone=.68+.302*ease(t,.038,.463)+.079*d+.019*cos(26*a+5*t)-.212*heel;
        return [L*x,L*h,L*z*lobed,[tone*(.838+.188*tint),tone*(.974+.028*tint),tone*(.444+.553*tint)-.091*heel]]
      }
      grid(lobe,pick(petalInk),focus?34:19,focus?42:25,patch);
      arc(lobe,keel,Array.from({length:8},(_,k)=>patch(.5,.044+.041*k).slice(0,3)),.000336,15,6);
      for(let side of [-1,1])for(let j=0;j<(focus?6:3);j++){
         let p=patch(.5+side*r(.048,.246),r(.148,.384));ball(lobe,freck,p[0],p[1],p[2],.000173,.00018,.00036,6)
      }
    }
    pot(g,calyx,0,0,0,[[0,-.014],[.0025,-.014],[.004,-.009],[.0045,-.005],[.002,.0001],[0,.0004]],14);
    stamenGroup(c,n,L,start,focus)
  }
  function bud(c,n){
    let g=place(plant,c,n);
    for(let j=0;j<6;j++){
      let o=G(g,0,0,0,j*tau/6);
      grid(o,j%2?calyx:keel,6,14,(s,t)=>{
        let a=(s-.5)*1.133,w=.011*pow(max(.00009,sin(pow(t,.964)*P)),.839)+.00183*(1.-t);
        return [sin(a)*w,.044*t,cos(a)*w+.000585*sin(P*s),[.68+.61*t,.89+.19*t,.51+.79*t]]
      })
    }
  }
  function sprig(c,n,L,i,b=false){
    n=n.clone().normalize();
    let end=c.clone().addScaledVector(n,b?.001:-.011);
    let root=V(c.x*.423,free?.131:soilY-.005,c.z*.416);
    let mid=root.clone().lerp(end,.664);
    mid.y+=.012;mid.x-=.008*sin(i*2.42);mid.z-=.008*cos(i*2.42);
    const pts=[root,root.clone().lerp(mid,.492).add(V(.004*cos(i*2.301),0,.005*sin(i*2.301))),mid,end.clone().addScaledVector(n,-.013),end];
    arc(plant,stem,pts,b?.00141:.00221,28,9);
    let path=new T.CatmullRomCurve3(pts);
    for(let j=0;j<(b?2:5);j++){
      let u=.118+j*.119+sway(i,j),p=path.getPoint(u);
      let a=j*2.39+i*1.936,d=V(sin(a),r(-.31,1.36),cos(a)).normalize();
      let L0=min(.083,max(.031,.149-Math.hypot(p.x,p.z))),l=min(L0,r(.044,.079));
      leaf(p,d,l,r(-1,1))
    }
    if(b)bud(c,n);
    else trumpet(c,n,L,r(-.071,.093),i===0)
  }
  function sway(i,j){return .035*sin(i+j*4.936)}
  sprig(crown,axis0,.0598,0);
  const stations=[
    [-.076,.235,.039,-.754,.27,.633,.0531],
    [.083,.236,.033,.635,.25,.784,.0534],
    [-.036,.204,.076,-.069,.488,.917,.0516],
    [.058,.337,.027,.952,.265,.557,.0557],
    [-.076,.328,.016,-.917,.414,.481,.0536],
    [-.006,.378,-.014,.021,.824,.628,.0556],
    [-.035,.318,-.055,-.543,.713,-.728,.0537],
    [.068,.295,-.048,.799,.612,-.716,.0527],
    [.003,.229,-.083,-.059,.299,-1,.0561]
  ];
  stations.forEach(([x,y,z,a,b,h,l],i)=>{
    let c=V(x,y,z),n=V(a,b,h);
    if(free){c.y+=i===2?.001:.012;n.y-=i<5?.465:.286}
    sprig(c,n,l,i+1)
  });
  for(let [x,y,z,a,b,h] of [[.042,.368,-.028,.611,.816,.026],[-.055,.368,-.022,-.232,.839,-.092],[-.088,.264,-.049,-.485,.733,-.713],[.094,.286,.038,.963,.677,.086]]){
    sprig(V(x,y,z),V(a,b,h),0,10,true)
  }
 }
 // Sill and floor surfaces have grain in the wood, not in world space.
 function timber(hex,detail=46){
  let m=M(hex,'木作',.69,.014);
  m.map=K.tex(768,192,(c,w,h)=>{
    c.fillStyle='#faf6ed';c.fillRect(0,0,w,h);
    for(let j=0;j<detail*6;j++){
      let y=r(-12,h+12),u=r(-w,w),L=r(w*.12,w),k=r(-2,3);
      c.beginPath();c.moveTo(u,y);c.bezierCurveTo(u+L*.2,y+k*2,u+L*.71,y-k,u+L,y+r(-2,3));
      c.strokeStyle=j%4?'rgba(66,38,33,'+r(.034,.116)+')':'rgba(255,251,242,.8)';
      c.lineWidth=r(.39,1.34);c.stroke()
    }
  });return m
 }
 function windowCurtain(g,m,x,y,z,w,h,n,depth){
  function path(t,u){
    let a=n*t*tau+.21*sin(3*u+5*t),k=.56*cos(a)+.12*cos(2*a+.49)+.105*sin(2*a+.07)+.11*cos(a*.39-3*u);
    let b=sin(t*tau*1.73+.21);
    return [x+w*(t-.5)*(.986+.029*u)+depth*.069*b*u,y+(1-u)*h+depth*(.046*b+.072*k)*u,z+k*depth,.67+.21*sin(a-.26)+.082*k+.041*b]
  }
  grid(g,m,17*n,29,path);
  return path
 }
 function turnXYZ(a,p){let [x,y,z]=p;return [x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]}
 const yaw=.839;
 const room=(a,x,y,z,name)=>G(group(name),x,y,z,a);
 if(hospital){
  const shell=room(yaw,0,0,0,'病房 · 窗台、木窗与墙面'),pane=room(yaw,0,0,0,'病房 · 双层漏光窗帘'),metalwork=room(yaw,0,0,0,'病床 · 管架、围栏与床头灯'),bed=room(yaw,0,0,0,'病床 · 床垫、被面、双枕与餐架'),grounds=room(yaw,0,0,0,'窗外 · 白树与林下草地');
  const walls=M(0x9eafb6,'墙面',.883),flooring=M(0x738a94,'防滑地面'),sill=timber(0xc1cbbf,42),white=M(0xd6d9cb,'窗架'),shade=M(0x7f9086,'槽口'),shadow=M(0x46575a,'暗槽');
  const wall=1.559;
  B(shell,walls,wall+.057,.312,1.674,.114,2.535,4.061);
  B(shell,walls,-2.063,.313,1.73,.132,2.535,4.162);
  B(shell,walls,0,1.629,1.471,4.325,.094,4.123);
  B(shell,flooring,0,-.966,1.723,4.173,.082,4.272);
  B(shell,walls,-.2,-.507,-.261,4.02,.928,.22);
  B(shell,walls,-1.68,.766,-.345,.692,1.693,.104);
  B(shell,walls,1.298,.766,-.345,.522,1.693,.104);
  B(shell,walls,0,1.56,-.345,3.776,.122,.104);
  B(shell,sill,-.174,-.025,-.033,3.469,.05,.618);
  B(shell,shade,-.174,-.083,.239,3.455,.063,.054);
  B(shell,white,-.174,-.058,.269,3.45,.01,.008);
  for(let k=0;k<5;k++)B(shell,shade,-1.98+k*.751,-.533,-.149,.006,.822,.012);
  const xmin=-1.352,xmax=1.064,cx=-.148;
  for(let x of [xmin,-.074,xmax]){
    B(shell,white,x,.751,-.307,.059,1.489,.055);
    for(let k of [-1,1])B(shell,shade,x+.032*k,.75,-.318,.004,1.466,.027)
  }
  for(let y of [.037,1.236,1.472]){
    B(shell,white,cx,y,-.305,2.422,.063,.058);
    B(shell,shade,cx,y-.031,-.304,2.423,.005,.058);
    B(shell,shade,cx,y+.031,-.304,2.423,.005,.058)
  }
  for(let [x,w] of [[-.717,1.226],[.485,1.085]])for(let k of [-1,1]){
    for(let y of [.078,1.192])B(shell,sill,x,y,-.291,w,.011,.016);
    B(shell,sill,x+k*w*.481,.63,-.29,.009,1.119,.016)
  }
  box(shell,shade,-.071,.648,-.266,.02,.074,.013,.0022);
  arc(shell,white,[[-.069,.67,-.257],[-.061,.677,-.243],[-.062,.666,-.233],[-.062,.627,-.234],[-.062,.614,-.244]],.005,16,8);
  B(pane,white,-.14,1.512,-.145,2.716,.074,.177);
  for(let a of [-1.274,.749]){
    let w=a<0?1.057:.68,n=a<0?11:8;
    let curtainM=M(0xd5cdcf,'病房网帘');
    curtainM.map=K.tex(128,128,(c,W,Ht)=>{
      for(let j=0;j<=4;j++){
        c.strokeStyle='#f2e7df';c.lineWidth=8;c.beginPath();c.moveTo(j*32,0);c.lineTo(j*32,128);c.stroke();
        c.strokeStyle='#ccc5c3';c.lineWidth=2;c.beginPath();c.moveTo(j*32+4,0);c.lineTo(j*32+4,128);c.stroke()
      }
      for(let j=0;j<=2;j++){
        c.strokeStyle='#f3e9e3';c.lineWidth=9;c.beginPath();c.moveTo(0,j*64);c.lineTo(128,j*64);c.stroke()
      }
    });
    curtainM.map.wrapS=curtainM.map.wrapT=T.RepeatWrapping;curtainM.map.repeat.set(w/.081,14.3);curtainM.alphaTest=.356;
    windowCurtain(pane,curtainM,a,.027,-.098,w,1.487,n,.094);
    const veil=M(0xb4acb4,'内帘',.847);veil.transparent=true;veil.opacity=.624;veil.depthWrite=false;
    windowCurtain(pane,veil,a,.054,-.15,w*.958,1.443,n,.066)
  }
  const steel=M(0x9bafb7,'漆面钢管',.402,.192),tube=M(0xdee5e4,'护栏',.322,.188),joint=M(0x46555a,'深灰连接件',.31,.259),lamp=M(0x608080,'床头读灯',.349,.262),lens=M(0xc4d9da,'灯内侧',.531);
  const cotton=M(0xb7d1dd,'床褥',.941),linen=M(0xd5e8e9,'枕套',.886),trim=M(0x9cb8ca,'绲边',.92),blanket=M(0xadcedf,'浅蓝薄被',.941);
  const bedX=.594,bedZ=1.081,len=1.833,span=.898;
  box(metalwork,steel,bedX,-.311,bedZ,len,.061,span,.018);
  for(let x of [bedX-len*.5,bedX+len*.5]){
    let high=x>0?.157:-.108;
    box(metalwork,M(0xb8c8cf,'床头板'),x,high*.5-.16,bedZ,.03,high+.322,span,.0093);
    for(let z of [bedZ-span/2,bedZ+span/2]){
      rod(metalwork,tube,[x,-.806,z],[x,high+.009,z],.0134,.0134,12);
      ball(metalwork,steel,x,high+.009,z,.015,.014,.015,14);
      rod(metalwork,joint,[x,-.842,z],[x,-.799,z],.017,.017,12);
      let wheel=G(metalwork,x,-.88,z,r(0,2));
      ringZ(wheel,joint,0,0,0,.033,.012,23);
      rod(wheel,steel,[0,0,-.012],[0,0,.012],.024,.024);
      for(let s of [-1,1])B(wheel,steel,0,.023,.015*s,.014,.047,.007)
    }
    rod(metalwork,tube,[x,high,bedZ-.449],[x,high,bedZ+.449],.0118,.0118,12)
  }
  for(let z of [bedZ-span/2,bedZ+span/2]){
    rod(metalwork,steel,[-.32,-.406,z],[1.51,-.406,z],.013,.013,13);
    arc(metalwork,tube,[[.21,-.311,z],[.2,-.203,z],[.173,-.18,z],[-.279,-.178,z],[-.34,-.18,z],[-.362,-.192,z],[-.362,-.256,z],[-.352,-.295,z]],.0094,24,9)
  }
  let y=-.128;
  plump(bed,cotton,.589,-.215,bedZ,1.825,.169,.905,.284,trim);
  for(let k of [0,1]){
    let q=G(bed,1.238-k*.107,-.058+k*.067,bedZ-.036+.084*k,k?-.134:.052);
    let pillow=plump(q,linen,0,0,0,.461,.161,.608,.66,trim,.04);
    pillow.rotation.z=k?.439:.17
  }
  function skin(u,v){
    let brink=max(0,abs(v-.5)-.327)/.173,fract=sin(13*u+v);
    let x=-.265+u*1.237+.076*sin(v*3.42+.37)*pow(u,5);
    let t=v*1.286-.643,z=bedZ+t-Math.sign(t)*.156*pow(brink,1.364);
    let drape=.298*pow(brink,1.483),wobble=.011*sin(28*u+2*sin(3*v))+.006*sin(53*u+v*4+.21)+.007*cos(9*u+19*v)+.00193*sin(141*u+2*v);
    let edge=pow(u,5)*(.018+.023*sin(v*5.26)),rise=(.019*cos(41*u+v*3.72)+.018*sin(67*u-2*v))*brink;
    z+=.044*brink*fract+rise;
    return [x,y+.022+wobble-drape+edge+rise,z,.87+.041*fract+1.83*wobble-.151*brink]
  }
  grid(bed,blanket,146,97,skin);
  for(let u of [.015,.036,.931,.991]){
    arc(bed,trim,Array.from({length:73},(_,i)=>skin(u,i/72).slice(0,3)),.0022,111,5)
  }
  for(let z of [.56,1.59]){
    rod(metalwork,steel,[.272,-.864,z],[.272,-.031,z],.0167,.0167,11);
    rod(metalwork,tube,[.696,-.864,z],[.696,-.031,z],.0134,.0134,11);
    rod(metalwork,joint,[.206,-.883,z],[.774,-.883,z],.013,.013,10)
  }
  box(metalwork,tube,.487,-.026,1.076,.496,.022,1.066,.0072);
  for(let z of [.57,1.578])B(metalwork,steel,.486,-.01,z,.481,.011,.006);
  let fixture=G(metalwork,1.476,.132,1.407,-.181);
  box(fixture,joint,0,.003,0,.053,.103,.054,.008);
  arc(fixture,joint,[[0,.012,0],[-.023,.092,0],[-.054,.148,0],[-.101,.186,0],[-.136,.188,0],[-.154,.168,0]],.0082,23,8);
  let head=G(fixture,-.147,.174,0);head.rotation.z=-.702;
  pot(head,lamp,0,0,0,[[.071,-.099],[.073,-.097],[.071,-.09],[.035,-.015],[.026,-.007],[.019,-.005],[.019,.005],[.014,.009],[0,.009]],32);
  pot(head,lens,0,0,0,[[0,-.014],[.024,-.016],[.066,-.092],[.067,-.096],[.071,-.099]],32);
  ring(head,lamp,0,-.096,0,.07,.0038);ball(head,lens,0,-.053,0,.028,.036,.028,17);
  const mirror=G(shell,wall-.02,.89,1.931,-P/2);
  box(mirror,steel,0,0,0,.584,.632,.027,.008);
  const glass=M(0x8799ab,'磨边镜',.21,.335);
  glass.map=K.tex(256,256,(c,w,h)=>{
    let q=c.createLinearGradient(0,0,w,14);q.addColorStop(0,'#faf8f6');q.addColorStop(.276,'#dbdeea');q.addColorStop(.414,'#b2bdcd');q.addColorStop(1,'#9aa6b4');
    c.fillStyle=q;c.fillRect(0,0,w,h)
  });
  B(mirror,glass,0,0,.015,.537,.585,.005);
  for(let k of [-1,1]){
    B(mirror,tube,.276*k,0,.023,.008,.61,.012);
    B(mirror,steel,0,k*.305,.021,.568,.009,.017);
    for(let j of [-1,1])for(let i=0;i<3;i++){
      oval(mirror,steel,k*(.281-i*.008),j*(.297-i*.009),.025,.009,.024,.012,-j*k*(.24+.7*i))
    }
  }
  const leafWood=M(0x9d9276,'树影'),hedge=[0x9aaf61,0x809b67,0xbfc583,0xb9c7a3].map(c=>M(c,'树冠'));
  for(let i=0;i<(id===26?33:9);i++){
    let x=r(-7,7),z=r(-11,-3.6),h=r(3.87,7.8),d=r(.036,.136);
    rod(grounds,leafWood,[x,-1,z],[x+d,h,z],d*1.26,d*.37);
    for(let j=0;j<6;j++){
      let a=r(0,tau),l=r(.454,1.85),y=r(1.367,h),p=[x+l*cos(a),y,z+l*sin(a)];
      rod(grounds,leafWood,[x,y-l,z],p,d*.51,.017,6);
      if(id===26){
        for(let n=0;n<6;n++){
          const angle=n*2.4+i,scale=r(.163,.343)*l;
          ball(grounds,pick(hedge),p[0]+.51*l*cos(angle),p[1]+l*r(-.131,.32),p[2]+.46*l*sin(angle),scale,.676*scale,scale*.87,7)
        }
      }else ball(grounds,pick(hedge),...p,l,.51*l,l*.74,7)
    }
    if(id===26)ball(grounds,pick(hedge),x,-.771,z,r(.41,1.26),r(.177,.659),.78,7);else ball(grounds,pick(hedge),x,-.658,z,r(.41,2.04),r(.254,1.03),.78,7)
  }
  if(id===26){
    // The procession of trees remains visible through the side window as we
    // move in. Every small crown has a forked branch and arched leaf blades.
    const bark=[0x7c765d,0x998564,0x9a917d].map(c=>M(c,'庭木树皮',.875));
    const moss=[0x89ad59,0x927c4c,0x8cae61,0xb3ca5b,0xb3c57e,0x71914b].map(c=>M(c,'林下日色',.778));
    const positions=[],index=[],cols=[];
    function blade(x,y,z,a,L,w,k,c){
      let base=positions.length/3,C0=new T.Color(c),offset=r(-.04,.046);
      for(let j=0;j<4;j++){
        let t=j/3,h=L*t,b=w*sin(t*P),v=y+k*t+.16*L*sin(t*P)+.012*offset*t;
        for(let side of [-1,0,1]){
          positions.push(x+h*cos(a)-b*side*sin(a),v-abs(side)*b*.44,z+h*sin(a)+b*side*cos(a));
          cols.push(...C0.clone().multiplyScalar(.73+.316*t+.176*side).toArray())
        }
        if(j>0){
          const n=base+j*3;
          index.push(n-3,n,n-2,n-2,n,n+1,n-2,n+1,n-1,n-1,n+1,n+2)
        }
      }
    }
    function tuft(p,size,n){
      for(let k=0;k<n;k++){
        const a=k*2.399+r(-.146,.145),m=size*r(.081,1.0),x=p[0]+cos(a)*m,y=p[1]+size*r(-.342,.524),z=p[2]+sin(a)*m;
        blade(x,y,z,a,r(.081,.211),r(.021,.061),r(-.125,.111),pick(moss).color)
      }
    }
    for(let i=0;i<32;i++){
      let x=r(-3.9,5.3),z=r(-7.92,-2.45),h=r(2.954,6.43),dx=r(-.416,.282),dz=r(-.178,.155);
      if(i<6){x=-.897+.694*i;z=-3.55-.118*i}
      let straight=t=>[x+dx*t+.041*sin(t*8.946+i),-1.+t*h,z+dz*t];
      const b=pick(bark),w=r(.034,.082);
      for(let j=0;j<6;j++)rod(grounds,b,straight(j/6),straight((j+1)/6),w*(1-j*.123),w*(1-(j+1)*.123),7);
      for(let j=0;j<7;j++){
        const origin=straight(r(.44,.976)),a=j*2.399+i,L=r(.444,1.23);
        let p=[origin[0]+L*cos(a),origin[1]+r(.211,.77),origin[2]+L*sin(a)];
        rod(grounds,b,origin,p,.018,.009,5);
        for(const slot of [-1,1]){
          let angle=a+slot*.68,c=[p[0]+.375*cos(angle),p[1]+r(.066,.299),p[2]+.375*sin(angle)];
          rod(grounds,b,p,c,.009,.0021,4);
          ball(grounds,pick(hedge),...c,.23,.107,.177,6);tuft(c,.31,16)
        }
      }
    }
    for(let j=0;j<170;j++){
      let x=r(-4.53,5.69),z=r(-6.74,-1.73),h=r(.127,.451);
      const p=[x,-.996+h,z];ball(grounds,pick(hedge),...p,.448,h*.91,.335,7);
      tuft([x,-.955+1.69*h,z],.361,17)
    }
    const geo=new T.BufferGeometry(),leafSurface=M(0xffffff,'窗外细叶',.86);
    leafSurface.vertexColors=true;leafSurface.side=2;
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(index);geo.computeVertexNormals();
    put(grounds,geo,leafSurface);
  }
  B(grounds,M(0x98a36e,'窗前草地'),0,-1.027,-7,25,.03,13);
  sky(0xb5e7ff,0xfffdf1,0xcfddd4,.421);
  if(id===26){
    fog(0xf7fcf1,3.98,13.89);
    hemi(0xcbdcf0,0x87a5b6,1.068);
    sun(0xfff7df,3.886,turnXYZ(yaw,[-.958,2.418,-3.34]),turnXYZ(yaw,[.379,0,.917]),2.799);
    point(0xfffdec,1.21,3.514,turnXYZ(yaw,[-.441,.796,-.137]));
    point(0x8dd1ee,.573,3.515,turnXYZ(yaw,[.813,.574,1.627]));
    H.bloom=.412;H.aperture=.00317;H.exposure=1.298;H.vignette=.259;
    const frm=[.841,.581,4.222],trg=[.841,.574,0],angle=yaw-.585;
    H.pose=p=>{
      let t=ease(p);
      const from=turnXYZ(angle,[mix(frm[0],.149,t),.581-.142*t,4.222-1.664*t]);
      cam(from,turnXYZ(angle,[.699-.661*t,.578-.29*t,0]),30.637);
      H.focus=mix(3.91,2.468,t)
    };
    vis('病房',turnXYZ(angle,frm),turnXYZ(angle,trg),30.637);
    vis('窗台',turnXYZ(yaw,[.071,.377,1.513]),[0,.254,0],32);
    vis('床架与阅读灯',turnXYZ(yaw,[-.667,.541,1.586]),turnXYZ(yaw,[1.349,.028,1.282]),34);
    return
  }
  fog(0xfffced,.867,2.86);
  hemi(0xfff2d6,0xc1978a,.91);
  sun(0xffe89b,3.876,[-.738,.431,-.136],[0,.16,0],.479);
  point(0xf2ffdf,.126,.721,turnXYZ(yaw,[-.111,.384,-.254]));
 }
 if(home){
   const side=.906;
   const desk=room(side,0,0,0,'家 · 木板窗台、窗套与护墙板'),net=room(side,0,0,0,'家 · 褶帘和下摆的钩花'),book=room(side,0,0,0,'书角 · 压纹和淡金细边');
   const s=timber(night?0xd3b991:0xd5985e),trim=timber(night?0x96784c:0x92643a),wall=M(night?0x91a9a8:0x605257,'窗下墙面');
   const woodFace=M(0xffdda3,'木板边',.639);
   box(desk,s,-.101,-.023,.001,1.017,.046,.612,.0046);
   box(desk,trim,-.101,-.051,.002,1.001,.013,.604,.0029);
   B(desk,woodFace,-.104,-.011,.307,.997,.0011,.0008);
   B(desk,wall,-.108,-.412,-.041,1.135,.726,.628);
   B(desk,wall,.51,.251,-.077,.184,1.146,.868);
   B(desk,trim,.353,.526,-.098,.101,1.052,.399);
   B(desk,trim,-.611,.526,-.098,.101,1.052,.399);
   B(desk,trim,-.106,.031,-.268,1.007,.062,.052);
   B(desk,trim,-.212,.533,-.268,.021,1.038,.054);
   B(desk,trim,-.106,.513,-.268,1.007,.032,.054);
   const amber=night?0xb9a688:0xfff7e2;
   let linen=M(amber,'背光薄帘',.946);
   linen.emissive.set(night?0x130f0b:0xfff1d9);linen.emissiveIntensity=night?.205:.614;
   if(!night){
     const etch=M(0xfff8df,'蕾丝棉线',.797);
     etch.map=K.tex(512,512,(c,w,h)=>{
       c.strokeStyle='#fff9e9';c.fillStyle='#fffefa';
       c.lineCap='round';c.lineJoin='round';
       const loop=(x,y,a,b,rot,l)=>{
          c.beginPath();c.ellipse(x,y,a,b,rot,0,tau);c.lineWidth=l;c.stroke()
       };
       for(let i=-1;i<=17;i++)for(let j=-1;j<=17;j++){
         let x=i*32+16*(j%2),y=32*j;
         c.lineWidth=5;c.beginPath();c.moveTo(x,y-19);c.lineTo(x+21,y);c.lineTo(x,y+19);c.lineTo(x-21,y);c.closePath();c.stroke()
       }
       for(let i=-1;i<=2;i++)for(let j=-1;j<=2;j++){
         let x=256*i+(j%2)*128,y=256*j;
         c.beginPath();c.arc(x,y,25,0,tau);c.fill();
         for(let k=0;k<14;k++){
           let a=k*tau/14;
           loop(x+cos(a)*63,y+sin(a)*63,33,10,a,10.6);
           c.beginPath();c.moveTo(x+cos(a)*86,y+sin(a)*86);
           c.lineTo(x+cos(a+.217)*114,y+sin(a+.217)*114);c.lineTo(x+cos(a+.435)*91,y+sin(a+.435)*91);c.lineWidth=6;c.stroke()
         }
         for(let l of [35,111,122])loop(x,y,l,l,0,5.1);
         for(let k=0;k<27;k++){
           let a=k*tau/27;
           loop(x+cos(a)*119,y+sin(a)*119,10,8,a,5)
         }
       }
     });
     etch.map.wrapS=etch.map.wrapT=T.RepeatWrapping;etch.map.repeat.set(8.7,1.24);
     etch.alphaTest=.38;etch.emissive= new T.Color(0xffefcb);etch.emissiveIntensity=.584;
     let x0=-.153,y0=.019,z0=-.214,w=.91;
     let upper=windowCurtain(net,linen,x0,.137,z0,w,1.053,18,.031);
     function lacePos(t,u){
       const [x,y,z,c]=upper(t,1);
       let curve=cos(tau*17*t+.822);
       return [x-.0017*sin(u*2.9),y-.114*u+.0046*u*curve+.00123*sin(t*134*P)*u,z+.0041*sin(3*u+.91)+.00141*cos(4*u+t*118),c]
     }
     grid(net,etch,268,36,lacePos);
     const cord=M(0xfff8ed,'纱边',.88);
     for(let v of [0,.029,.061,.946,.984,1]){
       arc(net,cord,Array.from({length:301},(_,i)=>lacePos(i/300,v).slice(0,3)),v==1?.00131:.000588,414,5)
     }
     for(let j=0;j<91;j++){
       const line=Array.from({length:9},(_,i)=>{
         let p=lacePos((j+i/8)/91,1);
         return [p[0],p[1]-.0033*sin(P*i/8),p[2]]
       });
       arc(net,cord,line,.000426,11,5)
     }
     linen.transparent=true;linen.opacity=.874;linen.depthWrite=false
   }else{
     let path=windowCurtain(net,linen,-.167,.017,-.218,.938,1.167,11,.063);
     for(let u of [.974,.997])arc(net,bronze,Array.from({length:163},(_,i)=>path(i/162,u).slice(0,3)),.000627,197,4)
   }
   let cover=M(night?0x363938:0x676248,'旧书布面',.78),goldleaf=M(0xe2c383,'压金',.42,.394);
   const volume=G(book,-.389,.003,.102,-.178);
   for(let q of [0,.034])box(volume,cover,0,q,0,.194,.004,.145,.0013);
   box(volume,ivory,0,.016,0,.189,.032,.141,.0023);
   for(let j=0;j<6;j++)B(volume,bronze,.0946,.0044+j*.0048,0,.0002,.00051,.134);
   for(let k of [-1,1])for(let j=0;j<2;j++){
      let a=.087-j*.003,b=.063-j*.003;
      B(volume,goldleaf,a*k,.0363,0,.0007,.00021,b*2);
      B(volume,goldleaf,0,.0363,b*k,a*2,.00021,.0007)
   }
   for(let a of [-1,1])for(let b of [-1,1])for(let j=0;j<6;j++){
     let s=G(volume,.079*a,.0365,b*.055,tau*j/6);
     let hoop=ring(s,goldleaf,.006,0,0,.0059,.000391,13);hoop.scale.y=.384
   }
   if(night){
     H.scene.background=new T.Color(0x383633);
     hemi(0xe8ddb7,0x9e987d,.936);
     sun(0xffe8af,2.762,[.57,.643,.19],[0,.177,0],.48);
     point(0xfff4df,.217,.817,[.332,.393,-.007]);point(0xc4eff3,.093,.761,[.421,-.054,.229]);
     point(0xffecaf,.081,.694,[-.09,.526,.284]);
   }else{
     sky(0xf9f4d1,0xfff9e4,0xffe4ae,.134);
     hemi(0xffebc8,0xbd8e64,.813);
     sun(0xffe7aa,3.533,[-.941,.653,-.127],[0,.106,0],.473);
     point(0xfff7db,.134,.614,[-.264,.394,-.179]);
     point(0xffdec3,.026,.475,[.338,.228,.087])
   }
 }
 // A thin shaft is a tapered volume. Fade the tangent and both ends independently.
 function shaft(g,a,b,w,h,shade,power){
   let from=V(...a),to=V(...b),q=to.clone().sub(from),d=q.length(),o=place(g,from,q);
   let m=M(shade,'光束',1,0);
   m.transparent=true;m.opacity=power;m.depthWrite=false;m.side=T.BackSide;m.blending=T.AdditiveBlending;
   m.customProgramCacheKey=()=> 'lightCylinder';
   m.onBeforeCompile=s=>{
     s.vertexShader='varying vec2 hazeUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhazeUV=uv;');
     s.fragmentShader='varying vec2 hazeUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float hazeEdge=abs(dot(normalize(normal),normalize(vViewPosition)));
       diffuseColor.a*=pow(hazeEdge,.637)*pow(max(.0,sin(3.14159*hazeUV.y)),.62);
       outgoingLight=diffuseColor.rgb;
       #include <opaque_fragment>`)
   };
   put(o,new T.CylinderGeometry(h,w,d,32,5,true),m,0,d*.5,0)
 }
 if(old){
    const a=.805,boards=room(a,0,0,0,'旧宅 · 红松地板和接缝'),wall=room(a,0,0,0,'旧宅 · 檐下旧窗和木护墙'),stripes=group('透过旧窗的一束晨光');
    const dark=timber(0x6b4240,32),middle=timber(0x9c755d,46),pink=[0xd39079,0xdc9b89,0xd99286,0xda8b7c].map(c=>timber(c,93));
    const creamy=timber(0xe5cfab),shutter=timber(0xc6af8f),wooded=M(0x81654f,'朽影');
    B(boards,dark,0,-.031,0,2.67,.022,2.581);
    for(let k=-9;k<=10;k++){
      let d=.127*k+.046;
      box(boards,pick(pink),0,-.012,d,2.716,.024,.1249,.00163);
      for(let i=0;i<4;i++){
        let x=-1.05+i*.766+((k%3)*.155);
        B(boards,middle,x,-.0001,d,.0011,.00035,.121);
        for(let j of [-1,1])ball(boards,wooded,x+.009,.00011,d+j*.046,.00124,.00017,.00124,5)
      }
    }
    B(wall,shutter,.387,.551,.154,.113,1.112,1.087);
    B(wall,middle,.319,.048,.157,.018,.096,1.089);
    for(let k=-4;k<6;k++){
      box(wall,k%2?shutter:creamy,.332,.511,k*.104+.019,.008,.916,.103,.0022)
    }
    for(let j=0;j<11;j++){
      box(wall,j%3?shutter:creamy,-.751+j*.101,.085,-.278,.099,.169,.012,.0016)
    }
    B(wall,dark,-.231,.012,-.27,1.174,.023,.04);
    B(wall,creamy,-.209,.174,-.27,1.112,.021,.069);
    B(wall,shutter,-.209,.192,-.277,1.112,.016,.044);
    for(let x of [-.676,-.434,-.19,.052,.294]){
      box(wall,creamy,x,.639,-.269,.026,.928,.049,.0032);
      B(wall,shutter,x+.012,.639,-.266,.007,.928,.057)
    }
    for(let y of [.314,.518,.722,.926]){
      B(wall,creamy,-.19,y,-.274,.961,.016,.038)
    }
    for(let j=0;j<3;j++){
      shaft(stripes,[-.542,.446+.007*j,-.149+.116*j],[.413,.098-.013*j,-.132+.131*j],.041-j*.009,.085-j*.013,0xffefac,.103)
    }
    sky(0xfff9c8,0xfffcef,0xf8d5aa,.113);
    hemi(0xffe6ca,0xe58689,1.063);
    sun(0xffe2ad,3.687,[-.94,.641,-.132],[0,.062,0],.542);
    point(0xffb1ad,.074,.743,[.343,.199,.284]);point(0xffe9b2,.107,.797,[-.29,.447,.045]);
 }
 if(free){
    const wall=group('结局 · 金条纹墙面和白窗'),light=group('窗边微尘与斜光');
    const paper=M(0xc7bc93,'旧墙纸',.872),stripe=M(0xc4a966,'金色条纹',.718),shutter=M(0xcac39d,'窗框');
    let edge=-.229;
    B(wall,paper,-.807,.637,-.419,1.163,2.311,.071);
    B(wall,paper,-.797,1.078,-.053,1.139,.231,.728);
    B(wall,shutter,edge,.539,-.368,.031,1.361,.105);
    B(wall,stripe,edge-.013,.539,-.311,.006,1.362,.009);
    B(wall,shutter,.286,-.094,-.368,1.031,.106,.102);
    B(wall,shutter,.684,.542,-.368,.073,1.366,.113);
    B(wall,wood[2],0,-.029,-.051,.929,.058,.441);
    for(let j=0;j<18;j++){
      let x=edge-.036-j*.0623;
      B(wall,stripe,x,.343,-.381,.0087,1.243,.003);
      for(let s of [-1,1])B(wall,stripe,x+.0091*s,.343,-.381,.00177,1.243,.003)
    }
    let haze=lighten(0xffffef,2.488,'白色透光帘');
    haze.transparent=true;haze.opacity=.673;haze.depthWrite=false;
    windowCurtain(wall,haze,.242,-.07,-.316,.919,1.318,9,.044);
    for(let k=0;k<3;k++){
      let y=.368+k*.072;
      shaft(light,[.293,.62+k*.031,-.347],[-.594,.104+k*.049,-.002],.016+.006*k,.048+.011*k,0xfff4bd,.123-.026*k)
    }
    const dust=lighten(0xfffbd3,1.639);
    for(let j=0;j<74;j++){
      let x=r(-.41,.33),y=r(.157,.6),z=r(-.221,.154),q=r(.00019,.00113);
      ball(light,dust,x,y,z,q,q*.749,q*.95,6)
    }
    sky(0xfffef9,0xfffff4,0xfffbda,.036);hemi(0xfffee5,0xa5b7a2,1.662);
    sun(0xfff9cf,2.217,[.236,.584,-.652],[.021,.241,.012],.49);
    point(0xffebc2,.077,.696,[-.188,.473,-.128]);point(0xfffdee,.041,.649,[.207,.221,.417]);
    H.bloom=.279;H.aperture=.0053;H.near=.004;H.far=14;H.vignette=.287;H.exposure=1.142;
    let throat=crown.clone().addScaledVector(axis0,.026);
    function picture(k){
      let target=V(-.048,.234,.006).lerp(throat,k),eye=V(-.062,.078,.691).lerp(crown.clone().addScaledVector(axis0,.375),k);
      eye.y+=.023*sin(k*P);eye.x-=.011*sin(k*P);
      return [eye.toArray(),target.toArray()]
    }
    H.pose=p=>{
      let u=ease(p),k=id===55?.905+.095*u:.87*ease(p,.004,.781)+.13*u;
      cam(...picture(k),33.19);H.focus-=.044*(1.-k)+.014*k+.013*ease(p,.844,1)
    };
    vis('无笼白花',...picture(0),33.19);
    vis('六枚花药',...picture(1),33.19);
    vis('背面的花梗',[-.291,.326,.123],[0,.258,0],43);
    return
 }
 if(!free){
  H.bloom=night?.24:.287;H.aperture=id===31?.0047:.0056;H.exposure=1.036;
  H.vignette=.317;H.far=31;H.near=.007;
  function shot(d,y,x,a,b,depth){
    let target=[x,y,0],eye=[x+d*sin(a)*cos(b),y+d*sin(b),d*cos(a)*cos(b)];
    cam(eye,target,33.17);H.focus=d-depth
  }
  H.pose=p=>{
    let s=ease(p),h=sin(P*s);
    if(id===27)shot(mix(.613,.496,s),.183+.044*s,-.024*s,-.052+.101*s,.663-.016*s,.038+.128*ease(p,.034,.497)-.045*ease(p,.494,.927));
    if(id===28)shot(mix(.496,.608,s),.227-.035*s,-.024+.024*s,.049-.049*s,.647+.017*s,.121-.091*sin(P*s)+.081*ease(p,.442,.873));
    if(id===30)shot(.59-.079*h,.193+.039*h,-.014*h,-.013+.027*s,.67-.021*s,.199-.079*ease(p,.018,.466)+.027*ease(p,.578,1));
    if(id===31)shot(.59-.058*s,.193-.019*s,.027*s,.014+.078*s,.649+.049*s,.147-.228*ease(p,.026,.913))
  };
  vis('俯看金笼',[0,.567,.483],[0,.19,0],33.17);
  vis('笼顶与提环',[.237,.51,.463],[0,.408,0],28);
  vis('扭丝与錾花',[.076,.344,.352],[.033,.301,.174],27);
  vis(old?'笼底':'盆与花茎',[-.38,.26,.601],[0,.213,0],39);
 }

}

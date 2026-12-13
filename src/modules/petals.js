// Mirror subjects. All silhouettes, petal folds, seeds and pollen are surfaces in object space.
// Coordinates are measured in radii of the bloom or inflorescence. The buffers contain metres.
function specimen(T,H,K,index,R){
 const {V,r,seed,ease,mix,pick}=K,{cos,sin,PI,sqrt,pow,abs,exp,max,min}=Math;
 const tau=2*PI,golden=2.399963229728653,vec=(a,l,z)=>V(l*cos(a),l*sin(a),z);
 const color=x=>x.isColor?x.clone():new T.Color(x);
 const tone=(a,b,x)=>color(a).lerp(color(b),max(0,min(1,x)));
 const P=(name,rough=.56)=>{
   const part=H.group(name);part.userData.flower=true;
   const pos=[],ink=[],ix=[],small=[];
   function patch(m,n,fn,step=3){
     const start=pos.length/3;
     for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
       const [v,c]=fn(i/m,j/n,2*j/n-1);
       pos.push(v.x*R,v.y*R,v.z*R);
       const rgb=c.isColor?c:color(c);
       ink.push(rgb.r,rgb.g,rgb.b)
     }
     const grid=(out,k)=>{
       let u=min(k,max(1,Math.floor(m/3))),v=min(k,max(1,Math.floor(n/4)));
       for(let i=0;i<m;i+=u)for(let j=0;j<n;j+=v){
        let a=start+i*(n+1)+j,b=start+min(i+u,m)*(n+1)+j,l=min(v,n-j);
        out.push(a,b,b+l,a,b+l,a+l)
       }
     };
     grid(ix,1);if(step>0)grid(small,step)
   }
   function sweep(fn,w,mat,n=16,sides=8,k=3){
     let up=V(0,1,0),u,v,o;
     patch(n,sides,(t,a)=>{
       if(a===0){
         o=fn(t);const f=fn(min(1,t+.0001)).sub(fn(max(0,t-.0001))).normalize();
         if(abs(f.dot(up))>.999)up=V(0,0,1);
         u=up.clone().cross(f).normalize();v=f.clone().cross(u).normalize();up=v
       }
       const width=typeof w==='function'?w(t):w,pt=o.clone().addScaledVector(u,width*cos(a*tau)).addScaledVector(v,width*sin(a*tau));
       return [pt,typeof mat==='function'?mat(t,a):mat]
     },k)
   }
   function oval(c,axis,width,height,depth,ink,m=8,n=12,k=3){
     const up=axis.clone().normalize(),f=up.clone().cross(abs(up.z)>.91?V(0,1,0):V(0,0,1)).normalize(),side=up.clone().cross(f);
     patch(m,n,(t,v)=>{
       const x=t*PI,y=v*tau;
       return [c.clone().addScaledVector(up,cos(x)*height).addScaledVector(f,width*sin(x)*cos(y)).addScaledVector(side,depth*sin(x)*sin(y)),typeof ink==='function'?ink(t,v):ink]
     },k)
   }
   function finish(){
     if(!ix.length)return;
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(ink,3));g.setIndex(ix);g.computeVertexNormals();
     const m=K.M(0xffffff,name,rough,.012);m.side=2;m.vertexColors=true;
     m.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         float rim=1.-abs(dot(normal,normalize(vViewPosition)));
         float curve=smoothstep(.2,.96,rim);
         outgoingLight+=diffuseColor.rgb*(.122+curve*.286);
         outgoingLight+=vec3(.119,.072,.103)*pow(rim,4.5);
         #include <opaque_fragment>`)
     };
     const mesh=K.put(part,g,m);mesh.name=name;
     const low=g.clone();low.setIndex(small);mesh.userData.reflection=low
   }
   return {patch,sweep,oval,finish}
 };
 seed(150612+index*381);
 const sep=P('花托 · 萼片及短柄',.71),pet=P('花被 · 明暗褶脉',.57),heart=P('花心 · 蕊柱',.48),gold=P('花药 · 花粉',.46);
 function leaf(origin,a,L,w,bend,base,end,serrate=0){
   sep.patch(21,12,(u,v,t)=>{
     let width=w*pow(max(0,sin(u*PI)),.77)*(1-serrate*abs(sin(u*26.4)));
     const b=vec(a,L*u,bend*u*u+width*(.37*t*t+.123*exp(-t*t*229))).add(origin).add(vec(a+PI*.5,t*width,0));
     return [b,tone(base,end,u*.65+.185*exp(-201*t*t)+.084*sin(52*u-7*abs(t)))]
   });
 }
 function calyx(z,h,d,n){
   sep.oval(V(0,0,z),V(0,0,1),d,h,d,(t)=>tone(0x70a23d,0x233c20,t),18,26);
   sep.sweep(t=>V(.059*t*t,-.043*t,z-h*.54-t*.49),t=>d*(.29-.065*t),t=>tone(0x5b8730,0x2c5622,t),18,16);
   for(let i=0;i<n;i++)leaf(V(0,0,z-.08),i*tau/n,.42+r(0,.2),.081,.12,0x244619,0x8baf3c,.04)
 }
 function rose(){
   calyx(-.299,.139,.216,7);
   // The rim of each petal bends back. The opposing sides wrap around different radii.
   const whorls=[[8,.967,-.017,.215],[8,.839,.123,.159],[7,.697,.238,.135],[6,.554,.331,.086],[5,.427,.407,.055],[5,.315,.444,.028],[4,.215,.467,.012],[3,.128,.479,.006],[3,.068,.483,.004]];
   for(let [layer,[n,L,z,curl]] of whorls.entries()){
    for(let i=0;i<n;i++){
     const a=i*tau/n+layer*golden+r(-.048,.048),len=L*r(.954,1.031),lift=z+r(-.027,.036),skew=r(-.12,.14),roll=r(.83,1.1),wav=r(0,6);
     const c1=pick([0x5e001e,0x580011,0x640016,0x790221]),c2=pick([0xd20d35,0xe71941,0xdc0c2c,0xc90429]),c3=pick([0xff5962,0xff6884,0xff4050,0xff603e]);
     pet.patch(38,50,(u,v,w)=>{
       let s=sin(PI*u),fl=sin(w*8+wav)+.44*sin(w*16-wav),rim=ease(u,.79,1);
       let f=pow(u,.74),arc=(.36+.68*f)*4.54/n;
       const phi=a+w*arc+skew*u+.18*pow(u,2)+layer*.023*f;
       const spread=(.14+.803*u+.064*rim)*(.959+.089*w-.115*w*w+.025*fl*rim);
       let rad=len*(spread-.165*s*min(1,layer*.36)+.088*rim+.048*w*u);
       const t=lift+.052*L*(sin(w*3.14+wav)+.4*fl)+.082*w*len-.22*w*w*len;
       let zz=mix(-.237+.124*layer/8,t,sin(u*1.524))+.042*s*L-curl*roll*rim*(.671+.33*cos(3*w+wav));
       let grad=.081+.95*ease(u,.09,.955)-.161*w*w+.042*fl;
       let c=tone(c1,c2,grad).lerp(color(c3),min(.97,.083*rim+.411*pow(u,12)+.29*pow(u,42)+.12*pow(abs(w),10)));
       c.multiplyScalar((.83+.176*cos(phi*2-.94))*(1+.025*cos(w*101+.71*u))*(1-.14*layer/8));
       return [vec(phi,rad,zz),c]
     });
    }
   }
   for(let j=0;j<7;j++)heart.oval(vec(j*golden,.013,.437),vec(j*golden,.29,1),.018,.047,.013,0xb50928,12,16)
 }
 function forget(){
   const spray=[[0,0,.116,.398,0,0],[-.546,.144,-.04,.296,-.27,.29],[.477,.382,-.106,.322,.16,.39],[.038,.614,-.177,.267,.2,-.49],[.583,-.141,-.193,.241,.44,-.12],[-.31,-.522,-.117,.306,-.31,-.01],[.224,-.579,-.047,.234,.36,-.32],[-.49,.567,-.33,.191,-.55,.18],[.73,.223,-.319,.148,.63,.26]];
   const foot=V(-.04,-.475,-.54);
   sep.sweep(t=>foot.clone().add(V(t*.13,-t*.33,-.28*t)),.034,0x296542,10,9);
   for(let [j,[x,y,z,b,tx,ty]] of spray.entries()){
    const centre=V(x,y,z),q=new T.Quaternion().setFromUnitVectors(V(0,0,1),V(tx,ty,1).normalize());
    function rel(a,l,h){return vec(a,b*l,b*h).applyQuaternion(q).add(centre)}
    const start=rel(0,0,-.33);
    sep.sweep(t=>foot.clone().lerp(start,t).add(V(.054*sin(PI*t),.032*sin(PI*t),-.157*sin(PI*t))),t=>.018-.01*t,0x3e8147,18,8);
    sep.oval(rel(0,0,-.27),V(tx,ty,1),b*.17,b*.23,b*.17,0x5d8632);
    for(let k=0;k<5;k++){
      let a=k*tau/5+j*.533+.076,B=pick([0x477bff,0x5379f8,0x638afa,0x4062e6,0x7798fc]);
      pet.patch(26,28,(u,v,w)=>{
        const s=sin(PI*u),curl=sin(9*w+j)*.021*u*u;
        let len=.125+.92*u-.131*w*w*u-.047*exp(-19*w*w)*u;
        const phi=a+w*(.539+.22*s)+.087*u;
        let height=-.051+.22*(u-.46)**2+.117*w*w+.02*cos(13*w)*s+.066*sin(k*3+j)*u+curl;
        const white=1-ease(u,.037,.384-.162*abs(w));
        let c=tone(0x1f289a,B,ease(u,.0,.661)).lerp(color(0xb9eeff),u*u*.69+.069*abs(w));
        c.lerp(color(0xf7f8ff),white*.94).multiplyScalar(.953+.055*cos(w*29)+.024*sin(72*w+3*u));
        return [rel(phi,len,height),c]
      });
      const axis=V(tx,ty,1);
      heart.oval(rel(a+.15,.172,.076),vec(a,1,.13).applyQuaternion(q),.073*b,.101*b,.088*b,(t)=>tone(0xfffcca,0xffad07,t),12,16);
      gold.oval(rel(a+.21,.076,.081),axis,.022*b,.038*b,.03*b,0xffd548,8,9)
    }
    heart.oval(rel(0,0,.052),V(tx,ty,1),b*.123,b*.04,b*.123,0x714110);
    gold.oval(rel(0,0,.099),V(tx,ty,1),b*.045,b*.074,b*.045,0xfdf280);
   }
   for(let j=0;j<7;j++){
     const t=j/7,Vv=V(.417+.438*t,-.578+.31*t*t+.021*cos(j*2.74),-.197-.171*t),bb=.072-t*.034;
     sep.sweep(u=>foot.clone().lerp(Vv,u).add(V(.12*sin(PI*u),-.121*sin(PI*u),0)),.008,0x469859,12,5);
     let baxis=V(.509+sin(j*.35),-.662+.48*t,.75).normalize();
     sep.oval(Vv,baxis,bb,bb*1.16,bb,y=>tone(0xc29bea,0x535ab0,ease(y,.095,.65)),14,18);
     sep.oval(Vv.clone().addScaledVector(baxis,-.685*bb),baxis,bb*.891,bb*.697,bb*.89,0x48854a,9,12);
     for(let z=0;z<5;z++){
        const ax=baxis.clone().cross(V(0,0,1)).normalize().applyAxisAngle(baxis,z*tau/5);
        sep.sweep(u=>Vv.clone().addScaledVector(ax,bb*(.733+.276*sin(u*2))).addScaledVector(baxis,bb*(u-.977)),u=>bb*(.226-.211*u),0x568432,7,5,0)
     }
   }
 }
 function sunflower(){
   calyx(-.137,.136,.453,19);
   for(let j=0;j<3;j++){
     let n=[24,21,16][j];
     for(let i=0;i<n;i++){
       let a=tau*i/n+.131*j+r(-.04,.04),L=[1,.926,.841][j]*r(.916,1.023),tilt=r(-.109,.108)+.067*j;
       let skew=r(-.151,.151),width=r(.073,.119),phase=r(0,tau),curl=r(-.082,.103);
       pet.patch(34,22,(u,v,w)=>{
          let s=sin(PI*u),edge=abs(w),x=mix(.375,L,u)-.041*edge*u*u-.023*exp(-w*w*26)*u**6;
          let y=width*w*pow(.008+s,.716)*(.873+.196*u)+.034*sin(phase+3*u)*s;
          let h=mix(-.063+j*.036,tilt,u)+.037*s+.042*w*w+.007*cos(w*19+u*3)*s+.013*s*cos(7*w)+curl*u**3;
          let pt=vec(a+skew*u,x,h).add(vec(a+skew*u+PI*.5,y,0));
          let c=tone(0xc33d04,0xffbc0a,ease(u,.048,.49)).lerp(color(0xfff571),.796*ease(u,.296,1)+edge*.115);
          return [pt,c.multiplyScalar((.81+.071*j+.125*sin(phase))*(.951+.045*cos(22*w)+.047*cos(w*42)))];
       })
     }
   }
   const disk=r=>.064+.131*sqrt(max(0,1-(r/.507)**2))-.051*exp(-81*r*r);
   heart.patch(47,162,(u,v)=>[vec(v*tau,u*.491,disk(u*.491)-.021),tone(0x210818,0x642005,u*u)]);
   // Fibonacci parastichies. Ribbed florets develop a pollen collar at the outside of the disc.
   for(let i=0;i<987;i++){
     const q=sqrt((i+.5)/987),a=golden*i,len=.474*q,h=disk(len),basis=vec(a,len,h),b=.0143*r(.834,1.072),f=r(.52,1.116);
     const c=tone(0x361321,0xa13e0a,q**2).multiplyScalar(f);
     heart.patch(6,10,(u,v)=>{
       let t=v*tau,s=cos(5*t),w=b*(.746+.33*sin(PI*u)-u*.211+s*.076);
       return [basis.clone().add(vec(t+a,w,mix(-.029,.012,u)+.004*s*u)),tone(c,0xeeb329,(.185+.648*ease(q,.64,.95))*pow(u,3))]
     },4);
     heart.oval(basis.clone().add(V(0,0,.007)),V(0,0,1),b*.61,.007,b*.61,c,4,6,0);
     if(q>.73){
       const h2=r(.016,.039);
       gold.sweep(t=>basis.clone().add(vec(a,t*.009,.006+t*h2)),.0027,0xfba61c,4,5,0);
       gold.oval(basis.clone().add(vec(a,.009,.006+h2)),vec(a,.26,1),.0046,.0073,.0043,pick([0xffb623,0xf49512,0xffde59]),5,6,3);
     }
   }
 }
 function lily(){
   calyx(-.396,.16,.118,5);
   for(let j=0;j<6;j++){
     let a=j*tau/6+.239,wi=j%2?.194:.269,len=j%2?1.074:.988,skew=r(-.11,.11),q=r(-.1,.09),bend=j%2?.27:.21;
     function lilium(u,w){
       let s=sin(PI*u),k=ease(u,.725,1);
       let x=.013+len*(.76*u+.212*u*u-.05*k*k)-.061*abs(w)*u*u;
       let y=w*wi*pow(.00001+s,.754)*(1.08-.28*u)+skew*s*.34;
       let z=-.4+.706*sin(u*PI*.573)+q*u-bend*k*k+.067*w*w*s-.046*exp(-w*w*86)*s+.016*cos(14*w)*s+.018*sin(18*u+j)*pow(w,4);
       return vec(a+skew*u,x,z).add(vec(a+skew*u+PI/2,y,0))
     }
     pet.patch(70,54,(u,v,w)=>{
       let c=tone(0x95bb3b,0xfff8cc,ease(u+.15*abs(w),.04,.38)).lerp(color(0xfffafe),ease(u,.276,.688));
       c.lerp(color(0xc2bedd),.186*abs(w)+.144*exp(-w*w*210));
       return [lilium(u,w),c.multiplyScalar(.902+.025*sin(w*84)+.047*cos(w*32-1.63*u)+.083*cos(j*5))]
     });
     for(let k=0;k<36;k++){
       let u=r(.19,.44),w=r(-.59,.59);
       if(abs(w)<.103)continue;
       const b=lilium(u,w);b.z+=.003;
       heart.oval(b,vec(a,1,.27),r(.0017,.0037),r(.004,.014),.003,0xb7a55e,4,5,0)
     }
     const reach=r(.241,.317),level=r(.493,.64),k=a+.327;
     const fn=t=>vec(k+.043*t,.029+reach*t**1.734,-.298+(level+.298)*sin(1.416*t));
     heart.sweep(fn,t=>.0117-.0071*t,t=>tone(0x72ac22,0xfff5a6,t),38,10);
     let m=fn(1),axis=vec(k+PI*.5,1,r(-.48,.42));
     for(let j of [-1,1]){
       const point=m.clone().add(vec(k,j*.011,.004));
       gold.oval(point,axis,.0146,.077,.012,t=>tone(0x4a1506,0xcd6217,sin(PI*t)),14,16);
       for(let l=0;l<71;l++)gold.oval(point.clone().addScaledVector(axis,r(-.061,.061)).add(vec(k,r(-.01,.01),r(.006,.015))),axis,.0027,.004,.0023,0xf49333,4,5,0)
     }
   }
   const style=t=>V(-.084*t*t,.13*t*t,-.299+1.046*t);
   heart.sweep(style,t=>.018-.009*t,t=>tone(0x6c9f23,0xd0e371,t),33,15);
   for(let i=0;i<3;i++)gold.oval(style(1).add(vec(i*tau/3,.018,0)),V(0,0,1),.023,.021,.026,0x93ab22,12,15)
 }
 function lycoris(){
   const hub=V(0,0,-.38);
   sep.sweep(t=>hub.clone().add(V(-.018*t,-.03*t,-.65*t)),.036,t=>tone(0x74301b,0x537622,t),24,20);
   for(let j=0;j<6;j++){
     let a=j*tau/6+.312+r(-.126,.124);
     const foot=vec(a,r(.286,.343),r(-.048,.087)),facing=vec(a,.756,.704).normalize(),across=vec(a+PI*.5,1,0),over=facing.clone().cross(across);
     const world=(x,y,z)=>foot.clone().addScaledVector(across,x).addScaledVector(over,y).addScaledVector(facing,z);
     const spiral=(phi,dx,dy,dz)=>world(dx*cos(phi)-dy*sin(phi),dx*sin(phi)+dy*cos(phi),dz);
     sep.sweep(t=>hub.clone().lerp(foot,t).add(vec(a+.7,.059*sin(PI*t),0)),.012,t=>tone(0x7c7628,0xca0b12,t),29,10);
     for(let j=0;j<6;j++){
       let phi=j*tau/6+r(-.164,.157),roll=r(.157,.314),wa=r(.039,.055),swing=r(-.49,.49),c0=pick([0xe10813,0xd2011c,0xed1111,0xf81424]);
       function ribbon(u,w){
         let s=sin(PI*u),t=phi+swing*u,q=ease(u,.334,1),curl=sin(u*37+phi)*.014;
         let width=wa*(.29+.77*pow(max(.0001,s),.67))*(1-.924*ease(u,.838,1));
         let x=.011+.061*u+.207*q+.139*sin(PI*q)-.022*ease(u,.854,1)+curl*w*w;
         let y=width*w+.025*s*sin(6.39*u+phi)+.034*q*cos(q*PI*2);
         let z=.25*sin(u*2.81)-roll*q+.034*sin(9*u)*w+curl*abs(w);
         return spiral(t,x,y,z)
       }
       pet.patch(62,14,(u,v,w)=>{
         let c=tone(0x750313,c0,ease(u,.022,.49));
         c.lerp(color(0xff6643),.108+.51*pow(abs(w),4)+.027*cos(u*16)+.29*exp(-122*w*w)+.045*cos(w*18.+1.4*u));
         return [ribbon(u,w),c]
       });
       const b=world(0,0,0),p1=world(.058*cos(phi),.059*sin(phi),.393),p2=world(.249*cos(phi),.176*sin(phi),.6),p3=world(.313*cos(phi),.306*sin(phi),.588);
       p3.z+=r(-.144,.096);p3.x+=r(-.061,.061);
       const line=new T.CubicBezierCurve3(b,p1,p2,p3);
       heart.sweep(t=>line.getPoint(t),t=>.0051-.00218*t,t=>tone(0xed1312,0xfa5746,t),48,7);
       const tangent=line.getTangent(1),tip=tangent.clone().cross(facing).normalize();
       for(let k of [-1,1])gold.oval(p3.clone().addScaledVector(tangent,k*.004),tip,.0069,.0225,.006,t=>tone(0x742400,0xffb137,.33+.614*sin(t*PI)),7,10)
     }
     heart.sweep(t=>world(-.117*t*t,.149*t*t,.926*t-.131*t*t*t),t=>.0058-.00266*t,t=>tone(0xf41b23,0xff786b,t),56,8);
     gold.oval(world(-.117,.149,.795),facing,.006,.007,.006,0xffbe92)
   }
 }
 [rose,forget,sunflower,lily,lycoris][index]();
 for(let m of [sep,pet,heart,gold])m.finish();
}

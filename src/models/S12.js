// Metres. Explicit stems, tubular limbs and folded leaves share indexed batches.
function makeShot(T,H,K,id){
 const {sin,cos,pow,hypot,floor,abs,min,max,sqrt,PI,atan2}=Math,TAU=2*PI;
 const {r,pick,V,ease,mix,cam,G,M,lit,put,B,ball,rod,arc,pot,ring,hemi,sun,point,sky,fog}=K;
 const C=(c,k=1)=>new T.Color(c).multiplyScalar(k), grad=(a,b,f)=>C(a).lerp(C(b),Math.min(1,Math.max(0,f))), Y=V(0,1,0), X=V(1,0,0),Z=V(0,0,1);
 const clock={value:0};H.motion.push((t,p)=>{clock.value=t});
 const noise=(x,z)=>sin(x*1.07+sin(z*.729))*cos(.66*z+sin(x*.779))+.47*sin(x*2.118+z*1.575)+.223*cos(x*3.512-z*5.282);
 function batch(name,mat,group){
   const xyz=[],rgb=[],idx=[];
   const m=mat||M(0xffffff,'bark',.9);m.vertexColors=true;m.side=T.DoubleSide;
   function add(p,col){
     const c=col?.isColor?col:C(col);
     let q=xyz.length/3;xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);return q
   }
   function join(a,b,N,closed=true){
     for(let i=0;i<N-(closed?0:1);i++){let j=(i+1)%N;idx.push(a+i,a+j,b+i,a+j,b+j,b+i)}
   }
   function axis(u){
     return (abs(u.y)>.92?Z:Y).clone().cross(u).normalize()
   }
   function stem(path,R,S,col,N=5,jag=0){
     let p0=path[0],n=path.length,prev,e0;
     for(let j=0;j<n;j++){
       let f=j/(n-1),p=path[j],a=path[min(j+1,n-1)].clone().sub(path[max(0,j-1)]).normalize();
       let e=e0?e0.clone().addScaledVector(a,-a.dot(e0)).normalize():axis(a),d=a.clone().cross(e);e0=e;
       let rad=typeof R==='function'?R(f,j):mix(R,S,f),cur=xyz.length/3;
       for(let i=0;i<N;i++){
         let t=i*TAU/N,v=rad*(1+jag*(.69*sin(3*t+1.3*f)+.49*cos(t*5+f*1.8)+r(-.17,.17)));
         let h=p.clone().addScaledVector(e,v*cos(t)).addScaledVector(d,v*sin(t));
         add(h,typeof col==='function'?col(f,i,h):col)
       }
       if(j>0)join(prev,cur,N);prev=cur
     }
   }
   function globe(center,rx,ry,rz,col,n=8,k=5,lump=.0){
     let prev,rot=r(0,6.28);
     for(let j=0;j<=k;j++){
       let f=j/k,y=-cos(f*PI),s=max(.002,sin(f*PI)),cur=xyz.length/3;
       for(let i=0;i<n;i++){
         let t=i*TAU/n+rot+.23*(j%2),q=1+lump*(sin(t*3+.83*j)*.46+cos(t*5-j*.9)*.37+r(-.36,.36));
         let p=center.clone().add(V(rx*s*cos(t)*q,ry*y*(.8+.2*q),-rz*s*sin(t)*q));
         add(p,typeof col==='function'?col(f,i,p):col)
       }
       if(j)join(prev,cur,n);prev=cur
     }
   }
   function leaf(root,dir,L,W,col,bend=.17,n=4,tip=0,roll=0){
     let u=dir.clone().normalize(),e=axis(u).applyAxisAngle(u,roll),prev;
     for(let j=0;j<=n;j++){
       let t=j/n,w=W*pow(max(0,sin(PI*t)),.725)*(.68+.53*t),q=root.clone().addScaledVector(u,L*t);
       q.y+=L*(bend*sin(PI*t)+tip*t*t);
       let c=C(col,.73+.28*t),a=add(q.clone().addScaledVector(e,-w),c);
       q.y+=w*.114;add(q,C(c,1.16));q.y-=w*.22;add(q.addScaledVector(e,w),C(c,.824));
       if(j)join(prev,a,3,false);prev=a
     }
   }
   function strip(nx,nz,xyzFn,colFn){
     const off=xyz.length/3;
     for(let z=0;z<=nz;z++)for(let i=0;i<=nx;i++){
       let p=xyzFn(i/nx,z/nz,i,z),a=add(p,typeof colFn==='function'?colFn(p,i/nx,z/nz):colFn);
       if(z&&i)idx.push(a-nx-2,a-nx-1,a-1,a-1,a-nx-1,a)
     }
   }
   function done(){
     if(!xyz.length)return;
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();
     let o=put(group||H.group(name),g,m);o.name=name;return o
   }
   return {m,add,join,axis,stem,globe,leaf,strip,idx,done}
 }
 function effect(mat,name,move='',shade='',more=''){
   mat.customProgramCacheKey=()=>name;
   mat.onBeforeCompile=s=>{
      s.uniforms.herbTime=clock;
      let bind='varying vec3 herbP;uniform float herbTime;\n';
      s.vertexShader=bind+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nherbP=(modelMatrix*vec4(position,1.)).xyz;\n'+move+'\n');
      s.fragmentShader=bind+more+s.fragmentShader.replace('#include <opaque_fragment>',shade+'\n#include <opaque_fragment>');
   };return mat
 }
 function scatter(b,p,size,len,c,amount,lift=.03){
   for(let i=0;i<amount;i++){
     const a=r(0,TAU),v=V(cos(a),r(-.47,.74)+lift,sin(a));
     b.leaf(p.clone().addScaledVector(v,r(0,size)),v,len*r(.65,1.27),len*r(.11,.223),C(pick(c),r(.69,1.19)),.13,3,r(-.37,.06),r(-.72,.72))
   }
 }
 function tree(b,p,dir,L,R,level,c,ends,spread=.68){
   const u=dir.clone().normalize(),f=b.axis(u),n=u.clone().cross(f);
   const path=[p];
   let q=p.clone(),drift=r(-.072,.072);
   for(let j=1;j<=6;j++){
      u.addScaledVector(f,r(-.091,.091)+drift).addScaledVector(n,r(-.115,.115)).normalize();
      q=q.clone().addScaledVector(u,L/6);path.push(q)
   }
   b.stem(path,R,R*(level?.65:.13),(t,i)=>C(c,.74+.4*sin(i*2.28)+.21*t),level>2?8:5,.112);
   if(level<=0){if(ends)ends(q,u);return}
   tree(b,q,u,L*r(.58,.78),R*.652,level-1,c,ends,spread);
   for(let j=0;j<(level>=3?2:1);j++){
      const h=j?r(.45,2.6):r(3.35,5.95),v=u.clone().multiplyScalar(.76).addScaledVector(f,cos(h)*spread).addScaledVector(n,sin(h)*spread);
      v.y+=.108;
      tree(b,path[j?3:5],v,L*r(.4,.72),R*r(.293,.612),level-1,c,ends,spread)
   }
 }
 const wetShader=`
 float nnR(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float nnP(vec2 p){
    vec2 f=fract(p),a=f*f*(3.-2.*f),uv=floor(p);
    return mix(mix(nnR(uv),nnR(uv+vec2(1.,0.)),a.x),mix(nnR(uv+vec2(0.,1.)),nnR(uv+1.),a.x),a.y);
 }
 `;
 if(id===12){
   K.seed(120203);H.near=.03;H.far=340;H.bloom=.151;H.exposure=.91;H.aperture=.0017;H.shadow=true;
   sky(0x39394a,0x9a9ba2,0x878481,.96);fog(0x929196,12,114);
   hemi(0xb0c3e8,0x908778,1.27);sun(0xffefd2,1.48,[-7,15,-16],[0,0,-7],8.8);
   point(0xb0e6ff,1.7,6,[-1.6,.7,-7.9]);
   const shell=H.group('秘密基地 · 残墙与洞口'),side=H.group('旧门框与梁柱'),raw=M(0x3f3837,'oldStone'),cap=M(0x27232c,'slate'),lintel=M(0x23212a,'beams');
   function wall(x0,x1,a,b,z=-8.28){
     let w=x1-x0,h=b-a;
     B(shell,raw,(x1+x0)/2,(a+b)/2,z,w,h,.42);
     let co=0;
     for(let y=a+.111;y<b+.015;y+=.222){
       let l=x0+(co++%2?-.202:0);
       for(;l<x1;l+=.462){
         let lo=max(l,x0),hi=min(x1,l+.457);if(hi-lo<.014)continue;
         let top=min(y+.106,b),bt=max(a,y-.107);if(top-bt<.014)continue;
         let mat=M(pick([0x302d33,0x373031,0x302d2d,0x363236,0x352c32,0x3e3633,0x372f2d]),'oldStone');
         B(shell,mat,(lo+hi)/2,(top+bt)/2,z+.213,hi-lo-.004,top-bt-.003,r(.01,.038))
       }
     }
   }
   wall(-4.42,-2.56,0,2.31);wall(-.667,1.41,0,2.31);wall(2.95,4.43,0,2.31);
   wall(-4.42,4.43,2.31,3.67);
   for(let [x0,x1] of [[-4.42,-1.941],[-1.286,2.08],[2.711,4.43]])wall(x0,x1,3.67,4.59);
   wall(-4.42,4.43,4.59,5.61);
   wall(-3.5,.089,5.61,6.45);wall(.607,3.48,5.61,6.45);
   function rooftop(x){return 7.31-.502*abs(x-.128)+.175*noise(x*5.3,1.2)}
   for(let j=0;j<89;j++){
      let x=-4.4+j*.1,y=rooftop(x),y0=abs(x)<3.45?6.45:5.61;
      if(y>y0)B(shell,M(pick([0x2b2628,0x3b3635,0x312b2a]),'oldStone'),x,(y+y0)/2,-8.291,.106,y-y0+.025,.443)
   }
   let cracks=batch('雨蚀开裂的石缝');
   for(let i=0;i<119;i++){
     let x=r(-4.19,4.25),y=r(.51,5.31);
     if(y<2.9&&((x>-2.63&&x<-.492)||(x>1.37&&x<3.12))||y>3.56&&((x>-2.17&&x< -1.18)||(x>1.878&&x<2.9)))continue;
     let path=[V(x,y,-8.042)];
     for(let k=0;k<6;k++)path.push(path.at(-1).clone().add(V(r(-.072,.072),-r(.037,.112),0)));
     cracks.stem(path,.012,.003,0x171725,3)
   }
   cracks.done();
   for(let [x0,x1,y] of [[-2.56,-.667,2.31],[1.41,2.95,2.31],[-1.941,-1.286,4.59],[2.08,2.711,4.59]]){
     B(shell,lintel,(x0+x1)/2,y+.082,-8.226,x1-x0+.301,.164,.486);
     for(let s of [x0,x1])for(let i=0;i<(y>3?5:11);i++)B(shell,raw,s,y-.112-.213*i,-8.277,r(.045,.081),.21,.439)
   }
   for(let d of [-1,1]){
      let x=d*4.35;
      for(let i=0;i<4;i++){
        let z=-8.24+i*2.24;
        B(side,cap,x,2.62,z,.34,5.24,.407);B(side,raw,x,.412,z+1.06,.341,.824,2.21);
        B(side,cap,x,4.16,z+1.06,.326,2.09,2.194);
        for(let k=0;k<3;k++)B(side,lintel,x-.15*d,1.954,z+.17+k*.911,.142,2.34,.089);
        B(side,lintel,x,3.112,z+.994,.516,.13,2.22);
        B(side,raw,x,.801,z+1.09,.516,.086,2.146)
      }
   }
   for(let [x,y,z,a] of [[-4.29,5.43,-4.1,.18],[4.326,4.99,-6.61,-.57],[-1.52,6.886,-8.22,.441],[2.698,5.97,-8.22,-.426]]){
     const o=B(side,lintel,x,y,z,3.121,.128,.211);o.rotation.z=a
   }
   const deck=H.group('旧地坪与碎砾'),floor=M(0x252431,'pavement',.48);
   B(deck,floor,0,-.092,-4.15,9.05,.173,8.392);
   for(let i=0;i<10;i++)for(let j=0;j<11;j++)B(deck,M(pick([0x272832,0x23252e,0x323037]),'pavement',.474),-4+i*.864,-.019,-8+j*.71,.854,.043,.703);
   const puddle=batch('天井倒影',effect(M(0xffffff,'rainPool',.139),'pool12','',`
     vec2 p=herbP.xz;float n=nnP(p*vec2(4.,34.)+herbTime*.135);
     outgoingLight+=vec3(.102,.137,.169)*(.57+.43*n);
   `,wetShader));
   for(let [x,z,rx,rz] of [[-1.6,-6.15,1.16,1.84],[1.67,-6.94,.715,.74],[-.81,-4.06,.76,.36],[1.32,-5.95,.403,.616]]){
      let center=puddle.add(V(x,.006,z),0x5c6371);
      for(let i=0;i<141;i++){
         const t=i/140*TAU,m=1+.11*sin(7*t)+.063*sin(15*t)+.039*cos(34*t);
         let a=puddle.add(V(x+rx*m*cos(t),.006,z+rz*m*sin(t)),C(0x505969,r(.59,1.18)));
         if(i)puddle.idx.push(center,a,a-1)
      }
   }
   puddle.done();
   let stones=batch('断砖与石屑');
   for(let i=0;i<650;i++){
     let s=pick([-1,1]),x=s*r(2.3,4.37),z=r(-8,-1),h=r(.01,.118)*(abs(x)-2)*.68;
     stones.globe(V(x,h*.46,z),h*1.17,h,h*.92,C(0x393339,r(.61,1.138)),6,3,.396)
   }
   stones.done();
   const limbs=batch('穿过屋顶的枯枝'),umber=0x231f23;
   let stalk=[V(1.634,-.058,-7.979),V(1.535,.95,-7.885),V(1.588,1.713,-7.98),V(1.692,2.075,-7.889),V(1.558,2.788,-7.858),V(1.61,3.406,-7.858),V(1.542,3.687,-7.861)];
   limbs.stem(stalk,.173,.081,(t,j)=>C(umber,.59+.52*abs(cos(j*1.214))),17,.231);
   tree(limbs,stalk.at(-1),V(-.07,1,-.096),1.253,.092,5,umber,null,.88);
   tree(limbs,stalk.at(-1),V(-1,.265,-.115),1.491,.073,5,umber,null,.779);
   tree(limbs,stalk[4],V(-1,.34,-.093),1.489,.031,4,umber,null,.68);
   tree(limbs,V(4.397,1.371,-4.66),V(-1,.478,.087),2.016,.162,5,0x261d1e,null,.776);
   tree(limbs,V(4.421,2.28,-4.08),V(-1,.69,.13),1.562,.154,5,0x211c1d,null,.732);
   limbs.done();
   const rail=H.group('断墙外的白护栏'),chalk=M(0xbdbeca,'enamel',.66);
   for(let i=0;i<8;i++)rod(rail,chalk,[-9+i*1.62,-.17,-13.9],[-9+i*1.62,.693,-13.9],.039);
   for(let y of [.18,.39,.665])rod(rail,chalk,[-9,y,-13.9],[1.89,y,-13.9],.027);
   const hill=batch('山坳与枯草');
   hill.strip(92,75,(s,t)=>{let x=(s-.5)*54,z=-8.431-t*34;return V(x,-.041+.044*noise(x*3,z)+ease(t,.157,.844)*(1.271+.38*noise(x*.31,z*.382)),z)},p=>C(0x908a61,.812+.233*noise(p.x,p.z*1.4)));
   for(let j=0;j<3;j++)hill.strip(110,24,(s,t)=>{let x=(s-.5)*114,z=-22-j*12-t*28;return V(x,-.72+sin(t*PI)*(2.253+j*.647+1.511*noise(.122*x,t*3+j*.863)+abs(x)*.135),z)},p=>C([0x545850,0x5e665f,0x566362][j],.73+.226*noise(p.x*1.34,p.z*1.7)));
   for(let i=0;i<5250;i++){
     let x=r(-5.18,5.18),z=r(-13.82,-7.867);if(z> -8.22&&x>-.643&&x<1.413)continue;
     let s=V(x,-.047+.04*noise(x*3,z),z);
     for(let j=0;j<2;j++)hill.leaf(s,V(r(-.63,.63),1,r(-.25,.25)),r(.062,.243),r(.007,.017),C(pick([0x878959,0x929661,0xb3aa79,0x737342]),r(.572,1.07)),.031,2)
   }
   hill.done();
   H.pose=(p,t)=>{let s=ease(p);cam([-.386*s,.869+.012*s,-2.187*s],[-.922*s,3.082-.644*s,-8.19],46.28);H.focus=8.09+4.44*s};
   H.views.push(['破损屋架',[.718,1.36,-1.56],[.41,3.812,-7.62],63],['白漆护栏',[-1.391,1.291,-6.42],[-2.07,.51,-13.84],32]);
   return
 }
 if(id!==17){
   // Shared survey of the pond. Shading changes between years but the trunk, inlet and far bank stay fixed.
   const moon=id===13,haze=id===14,close=id===16||id===53,clear=!moon&&!haze;
   K.seed(205);
   H.near=close?.0012:.012;H.far=125;H.bloom=moon?.27:clear?.246:.17;H.exposure=moon?.91:haze?.893:1.036;
   H.aperture=close?.0079:.00196;
   if(moon){sky(0x060d2c,0x1262b2,0x09142f,.36);hemi(0x4f97ff,0x203d88,.513);sun(0x5185fb,.716,[-6.4,4.1,-9]);fog(0x0b2e66,2.56,36)}
   else if(haze){sky(0x626775,0xb1b0ab,0xa7afaf,.91);hemi(0xd4deff,0x748c8e,1.48);sun(0xcbd3ee,1.391,[6,6.2,-8]);fog(0x8e9298,2.1,29)}
   else {sky(0x1670df,0xb2eeff,0xc8fff0,.683);hemi(0xd3ecff,0x93acce,1.58);sun(0xffedb4,2.886,[3.83,6.72,-7.45]);fog(0xaff3fe,6.86,36)}
   const pond=batch('水面 · 林影与涟漪',effect(M(0xffffff,'forestLight',.219,.118),'forestPool'+id,`
      transformed.y+=.0024*sin(herbP.x*3.6+herbP.z*21.+herbTime*1.377)+.0014*sin(herbP.z*34.7-herbTime*1.063);
   `,`
      vec2 q=herbP.xz;
      float ripple=nnP(q*vec2(1.53,24.)+vec2(herbTime*.104,-herbTime*.318));
      float reflected=nnP(q*vec2(.88,.21)+vec2(.16,.09)*ripple);
      float glints=nnP(q*vec2(.966,41.3)+vec2(herbTime*.16,ripple));
      float bar=smoothstep(.739,.961,glints)*smoothstep(.263,.74,ripple);
      float band=smoothstep(4.38,11.,-q.y);
      vec3 lake=mix(${moon?'vec3(.0021,.017,.074)':haze?'vec3(.083,.171,.093)':'vec3(.142,.666,.418)'},${moon?'vec3(.0019,.007,.036)':'vec3(.017,.086,.075)'},band*(.72+.54*reflected));
      lake+=${moon?'vec3(.002,.007,.024)':'vec3(.097,.179,.228)'}*(.14+ripple*.44+bar*.91);
      outgoingLight=mix(lake,outgoingLight,.118);
   `,wetShader));
   pond.strip(158,110,(s,t)=>V((s-.5)*23,-.061+.002*sin(t*165)*cos(s*21),-3.28-11.61*t),moon?0x14244a:haze?0x59805b:0x429d83);pond.done();
   const bank=z=> -4.71+.104*noise(z*2.11,5)+.183*z*z;
   const ground=(x,z)=>.019*noise(1.943*x,1.738*z)+.021*sin(3.43*x-z*1.17)-.128*(1-ease(z-bank(x),-.06,.46));
   const roots=batch('树根下的草坡'),grass=batch('细草与露珠',effect(M(0xffffff,'reed',.87),'reed'+id,`
      transformed.x+=.0041*(.52+.48*sin(herbP.x*4.8-herbTime*2.4+herbP.z*2.9))*smoothstep(.011,.089,herbP.y);
   `));
   roots.strip(134,88,(s,t)=>{let x=(s-.5)*8,z=-.4-5*t;return V(x,ground(x,z),z)},p=>C(moon?0x224a40:0x396030,.78+.25*noise(p.x*3,p.z*4)));
   if(!close){
      for(let i=0;i<14700;i++){
        const z=r(-4.87,-1.21),x=r(.772*z,-.772*z);
        if(z<bank(x))continue;
        let a=r(0,6.28),L=r(.032,.107),c=C(pick([0x347345,0x6a963e,0x528b58,0x447832,0x174c39]),r(.68,1.31));
        for(let k=0;k<3;k++){
          let e=a+k*2.37,xx=.028*cos(e),zz=.028*sin(e),p=V(x,ground(x,z)-.005,z);
          let l=grass.add(p,C(c,.49));
          grass.add(p.clone().add(V(-zz*.25,.002,xx*.25)),C(c,.74));
          grass.add(p.clone().add(V(xx*.47-zz*.23,L*.68,zz*.47+xx*.23)),c);
          grass.add(p.clone().add(V(xx*.45,L*.681,zz*.45)),c);
          grass.add(p.add(V(xx*1.341,L,zz*1.341)),C(c,1.33));
          grass.idx.push(l,l+1,l+2,l,l+2,l+3,l+2,l+4,l+3)
        }
      }
   }
   grass.done();
   const edge=x=>-12.93+.594*noise(x*.77,.14)+x*x*.024;
   roots.strip(124,44,(s,t)=>{let x=(s-.5)*37;return V(x,-.145+.40*ease(t,0,.105)+2.71*t+(.55*noise(x*.84,t*6)+1.18*sin(x*.42))*t,edge(x)-8*t)},p=>C(0x4f8543,.71+.33*noise(p.x*2,p.z*4)));roots.done();
   K.seed(2011);
   const woodland=batch('池畔与山野 · 葱茏远林',effect(M(0xffffff,'canopy',.979),'canopyPond'+id,'',`
     vec3 p=herbP;
     float n=.53*nnP(p.xy*3.42+p.z*.914)+.28*nnP(p.zy*14.55+p.x*3.62)+.19*nnP(p.xy*31.+p.z*9.8);
     outgoingLight*=.539+.48*smoothstep(.203,.84,n)+.338*smoothstep(.541,.596,n);
     ${moon?'outgoingLight*=.484;':''}
   `,wetShader));
   for(let i=0;i<3;i++)woodland.strip(107,34,(s,t)=>{
      let x=(s-.5)*89,z=-16.26-i*7.38-17*t;
      return V(x,-.83+sin(t*PI)*(6.8+i*2.53+1.563*noise(x*.214,t*4.1+i*1.13)+1.591*cos(x*.24+1.8*i)),z)
   },p=>C([0x427539,0x678c58,0x779963][i],.82+.22*noise(p.x,p.z)));
   for(let i=0;i<(close?98:971);i++){
      let x=r(-15.86,15.86),t=r(0,1),z=edge(x)-t*7.6-.21;
      let y=.49+t*4.37+.532*noise(x*.73,t*2.1)*t,rad=r(.436,1.069)*(.489+t*1.18);
      let c=pick([0x526f27,0x547b3a,0x234d39,0x7d9e3d,0x28593c,0x437244,0x406042]);
      woodland.globe(V(x,y,z),rad,rad*.807,rad*.861,(f,j,p)=>C(c,(.23+f*1.11)*r(.73,1.21)),9,6,.298)
   }
   woodland.done();
   if(moon){
      const stars=batch('池上的星点',lit(0xceeaff,3.52));for(let i=0;i<217;i++){
        let a=r(-.7,.7),y=r(.259,.36),s=r(.006,.024);
        stars.globe(V(a*53,y*53,-53),s,s,s,0xffffff,5,3)
      }stars.done()
   }
   K.seed(1843);
   const bark=batch('岸上的同一棵树',effect(M(0xffffff,'wood',.93),'pondBark','',`
     vec3 p=herbP;
     float g=nnP(vec2(atan(p.z+1.78,p.x-.721)*26.,p.y*5.))*.51+.49*nnP(p.xy*vec2(144.,12.)+p.z*38.);
     outgoingLight*=.629+.617*g+.144*smoothstep(.65,.722,g);
   `,wetShader));
   const rim=batch('荫下的阔叶与新芽',effect(M(0xffffff,'leaves',.917),'pondShade'+id,`
      transformed.y+=.0028*sin(herbP.x*19.-herbTime*1.87)*cos(herbP.z*4.2+herbTime*1.16);
   `));
   const palette=[0x46672d,0x263b1d,0x344321,0x5d7034,0x4f6435,0x748943];
   let trunk=[V(.724,-.073,-1.78),V(.706,.08,-1.775),V(.71,.206,-1.75),V(.719,.422,-1.768),V(.717,.628,-1.798),V(.738,.855,-1.795),V(.713,1.016,-1.785),V(.73,1.289,-1.792),V(.714,1.483,-1.785),V(.761,1.895,-1.772)];
   bark.stem(trunk,(t,i)=>[.104,.076,.055,.052,.053,.054,.049,.052,.052,.041][i],0,(f,i)=>C(pick([0x524a39,0x514434,0x6e6343,0x302b26]),r(.69,1.04)),29,.172);
   for(let i=0;i<9;i++){
     let t=i*2.4;
     bark.stem([trunk[2],trunk[1].clone().add(V(.066*sin(t),-.006,.066*cos(t))),V(.724+.149*sin(t),.016,-1.78+.149*cos(t)),V(.724+.231*sin(t),-.034,-1.78+.231*cos(t))],.036,.004,0x483d2b,7,.15)
   }
   for(let i=0;i<192;i++){
     let y=r(.086,1.25),x=.712+.018*sin(6*y-2.42),t=r(-1.6,1.609),z=-1.777;
     const q=V(x+.054*sin(t),y,z+.054*cos(t));
     bark.stem([q,q.clone().add(V(.002,.015,-.001)),q.clone().add(V(r(-.004,.006),r(.026,.094),-.002))],r(.0012,.0044),.0002,pick([0x30291f,0x655a3e,0x877f5d,0x686244]),4)
   }
   const bud=(q,v)=>scatter(rim,q,.027,.072,palette,5);
   tree(bark,trunk[6],V(.91,.283,.022),.248,.019,3,0x413224,bud);
   tree(bark,trunk[7],V(-.646,.899,-.054),.321,.024,3,0x473525,bud);
   tree(bark,V(-1.344,.576,-1.454),V(.131,1,-.217),.472,.044,4,0x4c3a26,bud);
   tree(bark,V(-1.109,1.236,-1.712),V(1,-.049,-.171),.371,.025,4,0x42331e,bud);
   tree(bark,V(1.287,.589,-1.566),V(-.202,.991,.063),.446,.041,4,0x433327,bud);
   tree(bark,V(1.442,1.284,-1.726),V(-1,-.112,-.086),.382,.033,4,0x432f24,bud);
   for(let i=0;i<5;i++)scatter(rim,V(.699,.268,-1.718),.079,.055,palette,6);
   bark.done();rim.done();
   // Myosotis. The diameter of each expanded corolla is 6–10 mm, in both the meadow and the macro shot.
   K.seed(831);
   const fieldMotion=close?`
     float a=smoothstep(.05,.178,herbP.y);transformed.x+=.000342*a*sin(herbTime*1.872+herbP.x*7.9);
     transformed.y+=.000106*a*cos(herbTime*2.138+herbP.x*5.9);
   `:`
     float w=herbP.x-herbTime*1.255+1.53;
     float sw=smoothstep(.025,.133,herbP.y);
     float q=.016*exp(-w*w*1.51)+.0046*sin(herbP.z*2.61+herbP.x*6.1-herbTime*2.);
     transformed.x+=q*sw;transformed.y-=abs(q)*.26*sw;
   `;
   const leaves=batch('勿忘草 · 互生窄叶与蝎尾花序',effect(M(0xffffff,'botanical',.883),'mStem'+id,fieldMotion));
   const blue=batch('勿忘草 · 五裂蓝瓣与黄喉',effect(M(0xffffff,'myosotis',.68),'mFlower'+id,fieldMotion,`
     float incidence=max(0.,normal.z);
     float light=smoothstep(.02,.151,herbP.y);
     outgoingLight+=diffuseColor.rgb*${moon?'vec3(.058,.136,.38)':haze?'vec3(.211,.222,.34)':'vec3(.326,.336,.51)'}*(.622+.496*incidence)*light;
     outgoingLight+=diffuseColor.rgb*pow(1.-incidence,4.)*.094;
     ${id===15?'outgoingLight+=diffuseColor.rgb*.383*smoothstep(.296,2.44,herbTime-.43*herbP.z);':''}
   `));
   const indigo=[0x4065df,0x586bef,0x5c7bff,0x636ee8,0x4a88f8,0x6b7aea,0x4959d3,0x798ede,0x4b93ed,0x9588e9];
   function blossom(p,n,R,detailed,col){
     const x=blue.axis(n).applyAxisAngle(n,r(0,TAU)),y=n.clone().cross(x),w=(a,L,h)=>p.clone().addScaledVector(x,cos(a)*R*L).addScaledVector(y,sin(a)*R*L).addScaledVector(n,h*R);
     if(!detailed){
       let f=blue.add(w(0,0,.114),0xffec99);
       for(let j=0;j<5;j++){
         let a=TAU*j/5,l=blue.add(w(a-.604,.374,.033),C(col,.71));
         blue.add(w(a-.447,.906,.129),C(col,.92));blue.add(w(a,.992,.182),C(col,1.218));blue.add(w(a+.476,.89,.086),col);blue.add(w(a+.643,.357,.034),C(col,.71));
         let c=blue.add(w(a,.385,-.017),C(col,1.143));
         blue.idx.push(c,l,l+1,c,l+1,l+2,c,l+2,l+3,c,l+3,l+4,c,l+4,f,c,f,l);
       }
       return
     }
     let sep=pick([0x507737,0x34723c,0x487842]);
     leaves.stem([w(0,0,-.632),w(0,0,-.234),w(0,0,-.039)],R*.146,R*.284,sep,9);
     blue.stem([w(0,0,-.359),w(0,0,-.06),w(0,0,.039)],R*.194,R*.299,C(col,.845),16);
     for(let j=0;j<5;j++){
       const t=TAU*j/5,twist=r(-.156,.174);
       let A=x.clone().multiplyScalar(cos(t)).addScaledVector(y,sin(t)),B=n.clone().cross(A);
       leaves.leaf(w(t,.085,-.483),A.clone().addScaledVector(n,.7),R*.544,R*.102,sep,.027,4,-.067);
       const petal=(s,v)=>{
         let span=.473*pow(Math.max(.001,sin(PI*pow(s,1.32))),.513);
         let l=.127+.868*s+.017*sin(2*PI*s+2*v);
         let h=.022+.116*pow(s,1.18)+.077*v*v-.103*sin(PI*s)+.017*cos(v*3.731)*s+twist*s*s;
         return p.clone().addScaledVector(A,l*R).addScaledVector(B,v*R*span).addScaledVector(n,h*R);
       };
       blue.strip(15,10,(s,v)=>petal(s,v*2-1),(q,s,v)=>{
         let c=grad(0xa9dfff,col,ease(s,.09,.527));
         c.lerp(C(0xc7eaff),.202*pow(s,3)+.16*pow(abs(v-.5)*2,2));
         c.multiplyScalar(.92+.062*sin(v*14.9+2.36*s)+.05*cos(v*56.)+.058*s);
         return c
       });
       for(let k of [-.52,0,.52]){
         let row=Array.from({length:11},(_,i)=>petal(.161+i*.071,k).addScaledVector(n,.000018));
         blue.stem(row,R*.0094,R*.0031,grad(col,0xc8eaff,.452),4)
       }
       const point=w(t,.21,.124);
       blue.globe(point,.000496,.000427,.000489,(f,i)=>grad(0xf6a324,0xffed7c,f),10,6,.06);
       blue.stem([w(t,.172,.063),w(t,.171,.119),w(t,.123,.17)],R*.022,R*.012,0xffec80,5)
     }
     blue.globe(w(0,0,.09),R*.114,R*.113,R*.106,0x946429,10,6);
     for(let j=0;j<6;j++)blue.globe(w(j*TAU/6,.065,.199),R*.037,R*.036,R*.034,0xffeb80,6,4)
   }
   if(close){
     const center=V(.097,.179,-2.176),eye=V(0,.438,.899).normalize();
     const comp=(x,y,d)=>center.clone().add(V(x,y*.899+d*.438,-y*.438+d*.899));
     const main=comp(-.0024,-.036,-.0077);
     const green=0x578646;
     leaves.stem([V(.087,.007,-2.166),comp(-.0079,-.057,-.0097),main,comp(.0027,-.0225,-.0077),comp(.0013,-.011,-.0053),comp(0,-.0031,-.0048),comp(-.0006,-.001,-.0023)],.00107,.00039,green,13,.094);
     for(let i=0;i<11;i++){
       let q=comp(.001-r(0,.004),r(-.041,-.018),-.009),s=i%2?1:-1;
       leaves.leaf(q,V(s,r(-.02,.848),r(-.9,.73)),r(.011,.024),r(.0014,.0028),C(green,r(.649,1.29)),.103,12,-.216,r(-.442,.361))
     }
     const cluster=[[0,0,0,.00474],[-.0082,.0051,-.0041,.00388],[.00741,.0057,-.0039,.00415],[.0067,-.0066,-.0018,.00343],[-.0079,-.0063,-.0036,.00406],[.0128,.0001,-.0096,.00353],[-.014,.0004,-.0083,.0037],[.0017,.0114,-.0103,.00344],[-.0026,-.0134,-.0054,.00321]];
     for(let [x,y,d,R] of cluster){
       let p=comp(x,y,d),n=eye.clone().add(V(x*34,y*38,0)).normalize(),base=p.clone().addScaledVector(n,-R*.51);
       let path=[comp(0,min(y-.006,-.0095),-.00633),comp(x*.32,y-.0068,d-.0053),comp(x*.904,y-.0034,d-.0048),base];
       leaves.stem(path,.000414,.000252,C(green,r(.74,1.13)),9,.029);
       for(let k=0;k<51;k++){
          let j=floor(r(0,3)),l=path[j].clone().lerp(path[j+1],r());
          leaves.stem([l,l.clone().add(V(r(-.00062,.00062),r(-.00021,.00041),r(-.00062,.00062)))],.000021,.000003,0xc9d8a7,3)
       }
       blossom(p,n,R,true,pick(indigo))
     }
     let tip=comp(-.0025,.009,-.008);
     leaves.stem([main,comp(-.001,-.016,-.009),comp(.0031,-.005,-.008),comp(.002,.005,-.009),comp(-.0009,.0084,-.008),tip],.00063,.000294,0x457834,9);
     for(let j=0;j<5;j++){
       let p=tip.clone().add(V(-.00205*j,.001*sin(j),-.002*j));
       leaves.stem([tip,p.clone().add(V(.0001,-.0012,-.0003)),p],.000244,.000167,green,7);
       leaves.globe(p,.00131,.00188,.00134,(f,k)=>grad(0x456238,j%2?0xa282e2:0x97acfb,f),11,7,.099)
     }
     for(let j=0;j<137;j++){
        let p=comp(r(-.163,.164),r(-.156,.037),r(-.432,-.046));
        leaves.stem([V(p.x-.011,.021,p.z-.01),p],.000676,.000372,0x4a823e,5);
        scatter(leaves,p,.013,.024,[0x5f893c,0x356d3f,0x4a9151],3);
        for(let k=0;k<6;k++)blossom(p.clone().add(V(r(-.014,.014),r(-.009,.009),r(-.012,.012))),eye,r(.0031,.00491),false,pick(indigo))
     }
     H.pose=(p,t)=>{
       let s=ease(p),v=id===53?.0391-.0017*s:.0613-.0164*s;
       let q=center.clone();q.y+=id===53?0:.00133*(1-s);q.x+=.000328*sin(t*1.872+.751);
       cam(q.clone().addScaledVector(eye,v).add(V(.0023*(1-s),.0024*(1-s),0)).toArray(),q.toArray(),28);
       H.focus=v+.00073
     };
     H.views.push(['花冠与黄喉',[.097,.186,-2.16],center.toArray(),34],['一小枝',[.127,.179,-2.1],[.097,.166,-2.176],39]);
   }else{
     function spray(x,z,amount){
        let y=ground(x,z),delta=r(-.05,.05);
        for(let j=0;j<amount;j++){
          let a=r(0,TAU),u=r(.002,.183),q=V(x+cos(a)*u,y-.011,z+sin(a)*u),h=r(.101,.177)+delta*.331;
          let p=q.clone().add(V(r(-.044,.044),h,r(-.038,.038)));
          let top=p.clone().add(V(.009*sin(a),.012,-.01*cos(a))),root=p.clone().lerp(q,.128),c=pick([0x225022,0x477838,0x4a8f40,0x397438]);
          leaves.stem([q,q.clone().lerp(p,.51),root,p,top],.00134,.00054,c,4);
          for(let k=0;k<3;k++)leaves.leaf(q.clone().lerp(p,.239*k+.28),V(cos(a+k*2.45),.467,sin(a+k*2.45)),r(.017,.044),r(.003,.007),C(c,r(.78,1.22)),.099,3);
          for(let k=0;k<7;k++){
            let angle=a+2.4*k,l=r(.0041,.012),w=p.clone().add(V(cos(angle)*l,k*.0028-.006,l*sin(angle)));
            leaves.stem([root,w],.00053,.000306,c,3);
            blossom(w,V(cos(angle)*.52,r(.27,1),.54+sin(angle)*.537).normalize(),r(.00334,.00489),false,pick(indigo))
          }
        }
     }
     for(let [u,v] of [[.201,-3.715],[.574,-2.65],[-.616,-2.258],[-.847,-2.852],[-.303,-1.396],[.523,-1.422],[1.306,-2.49],[-.152,-1.763],[-1.616,-2.857],[.872,-3.567],[-.777,-3.972],[1.122,-3.739],[-1.262,-1.496],[.168,-1.219]]){
       spray(u,v,moon?17:21)
     }
     if(!moon){
       for(let i=0;i<167;i++){
         let z=r(-4.41,-1.283),x=r(z*.742,-z*.742);
         if(z>bank(x)+.093)spray(x,z,8)
       }
     }
     H.pose=(p,t)=>{
       let retreat=id===13?1-ease(p,0,.757):0,approach=id===15?ease(p,.228,1):0;
       let from=[-.061*retreat+.074*approach,.703-.055*retreat-.078*approach,-.204*retreat-.598*approach],target=[-.103*retreat+.102*approach,.569-.101*retreat-.298*approach,-3.31];
       cam(from,target,42.4);
       H.focus=id===13?5.61-3.378*ease(p,.064,.795):2.745-1.328*approach
     };
     H.views.push(['树下的花丛',[.183,.315,-1.967],[.398,.153,-2.777],37],['隔水看山',[.031,.76,-4.16],[.421,1.27,-15],45])
   }
   leaves.done();blue.done();return
 }
 // Beyond the strand the grid widens rapidly. Alongshore wave phase is shared by the sea, swash and residual foam.
 K.seed(210);H.near=.039;H.far=440;H.aperture=.0016;H.bloom=.231;H.exposure=1.09;
 sky(0x1450b0,0x7ee4ff,0xc6fbff,.68);fog(0xb2faff,72,325);hemi(0xbee9ff,0xfbf4df,1.88);sun(0xfffcdb,2.323,[8,9,-5]);
 const seaFx=`
 float tide(float t,float x){
   return 1.03*sin(t*1.187-.637+.096*sin(2.3*x))+.091*cos(x*1.559+t*.882)+.049*sin(x*4.385+.42*t);
 }
 `;
 const sand=batch('潮间带 · 退水的湿痕',effect(M(0xffffff,'tideWet',.829),'sandTide','',`
    vec2 q=herbP.xz;float n=nnP(q*vec2(4.,9.));
    float w=tide(herbTime,q.x);
    float wet=1.-smoothstep(w-4.68,w-3.23,q.y+.306*n);
    vec3 dry=vec3(.984,.874,.663)*(.94+.144*n);
    dry+=.074*nnR(floor(q*312.));
    outgoingLight=mix(dry,vec3(.613,.494,.312)+n*.079+vec3(.061,.139,.216)*sin(herbTime*.52+q.x*.7)*.343,wet)+.046*outgoingLight;
 `,wetShader+seaFx));
 sand.strip(141,101,(s,t)=>{let x=(s-.5)*24,z=-.213-13.34*t;return V(x,.0765*(z+4.629)+.009*noise(x*3.01,z*4.211),z)},p=>C(0xeedcaa,.904+.146*noise(p.x*2,p.z*1.17)));
 sand.done();
 const waves=batch('潮汐 · 海面与碎浪',effect(M(0xffffff,'azureSwash',.225,.026),'azureSwash',`
   float t=herbTime,x=herbP.x;
   float w=1.03*sin(t*1.187-.637+.096*sin(2.3*x))+.091*cos(x*1.559+t*.882)+.049*sin(x*4.385+.42*t);
   float k=smoothstep(-13.,-4.566,herbP.z);
   transformed.y+=.0765*w*k+.073*sin(herbP.z*1.339-t*1.159+x*.023+sin(x*1.466)*.14)*(1.-k);
   transformed.z+=k*w;
 `,`
   vec2 q=herbP.xz;
   float dist=max(.0,-q.y-4.568);
   float w=tide(herbTime,q.x);
   float wind=nnP(q*vec2(.457,2.23)+vec2(.11*herbTime,-.54*herbTime));
   float fine=nnP(q*vec2(3.21,17.83)+wind*.842+vec2(.337*herbTime,-herbTime*.92));
   float crest=sin(q.y*3.161-herbTime*1.653+.19*sin(1.3*q.x)+wind*.79);
   float t=smoothstep(.062,4.12,dist);
   vec3 a=mix(vec3(.283,.921,.855),vec3(.009,.48,.689),t);
   a=mix(a,vec3(.006,.244,.562),smoothstep(3.,24.,dist));
   a+=vec3(.045,.093,.086)*(wind-.4)+.029*fine;
   float ribbon=smoothstep(.689,.932,crest+.619*(fine-.5))*(.306+.936*wind);
   ribbon*=1.-smoothstep(.26,2.82,dist);
   float surf=1.-smoothstep(.069,.561,dist+(fine-.49)*.479);
   float glint=smoothstep(.857,.96,wind*.41+fine*.64);
   float current=nnP(q*vec2(.31,1.41)+herbTime*.094);
   outgoingLight=a+vec3(.938,1.05,1.104)*(ribbon+.863*surf+1.617*glint);
   outgoingLight+=smoothstep(.724,.808,current)*.076;
 `,wetShader+seaFx));
 waves.strip(372,255,(s,t)=>{
   let z=-4.568-8.411*t-231*pow(t,6.7),x=(s-.5)*(-1.91*z+4.5),k=ease(z,-11.,-4.571);
   return V(x,.031+.021*noise(x*.82,z*1.56)*(1.069-k),z+.072*k*noise(x*3,z*3))
 },p=>grad(0x67dddc,0x0783c8,ease(-p.z,4.8,13.19)));
 waves.done();
 const foam=batch('破开的泡沫与细浪',effect(M(0xffffff,'spume',.914),'spume',`
   float t=herbTime,x=herbP.x;
   float w=1.03*sin(t*1.187-.637+.096*sin(2.3*x))+.091*cos(x*1.559+t*.882)+.049*sin(x*4.385+.42*t);
   float k=smoothstep(-13.,-4.566,herbP.z);
   transformed.y+=.0765*w*k+.073*sin(herbP.z*1.339-t*1.159+x*.023+sin(x*1.466)*.14)*(1.-k);
   transformed.y+=.017*sin(x*7.+herbP.z*13.+herbTime*2.15);
   transformed.z+=k*w;transformed.x+=.024*cos(herbP.z*1.2+herbTime);
 `,`outgoingLight+=vec3(.281,.306,.327);`));
 for(let i=0;i<3274;i++){
    let x=r(-6,6),z=-4.583-.958*pow(r(),2.46)-.079*sin(x*7.638),a=r(.004,.039);
    foam.globe(V(x,.031,z),a*1.647,a*.357,a*.866,0xfffbf0,5,3,.16)
 }
 foam.done();
 let pebbles=batch('滩面 · 贝屑与沙砾');
 for(let i=0;i<1270;i++){
    let x=r(-3.61,3.61),z=r(-4.292,-1.456),a=r(.0018,.0117);
    pebbles.globe(V(x,.077*(z+4.629)+.009*noise(x*3.01,z*4.211),z),a,a*.4,a*.737,pick([0xead6a4,0xd4b889,0xffedbe,0xbc995b]),5,3)
 }
 pebbles.done();
 H.pose=(p,t)=>{let s=ease(p);cam([.093*s,1.419,-.421*s],[.48*s,1.291-.394*s,-11.41],42.4);H.focus=12.66-s*7.83};
 H.views.push(['湿沙与泡沫',[.74,.427,-2.734],[.12,.036,-4.886],37],['沿岸回望',[-2,.832,-4.418],[5,0,-5.18],44]);
}

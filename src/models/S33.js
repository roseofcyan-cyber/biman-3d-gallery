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
 if(id<=35){
   const forest=id===33,front=id===34,stair=id===35;
   K.seed(500507);
   H.near=.027;H.far=230;H.bloom=front?.386:stair?.274:.328;H.aperture=.00293;
   H.exposure=forest?.862:front?.903:1.02;H.saturation=1.088;H.vignette=forest?.394:.277;
   sky(0x050713,forest?0x253f5b:0x182d4d,0x0b0e1b,.013);
   fog(forest?0x233e56:front?0x263d5d:0x162744,forest?3.21:3.72,forest?28.3:front?45.72:56.33);
   hemi(0x8fb7e6,0x4d5787,forest?.488:.698);sun(0xa6d3ff,forest?1.273:1.063,[-7.53,15.6,-17.22],[0,0,-8.3]);
   const rise=.159,run=.442,pass=13*run+1.29;
   const steps=d=>d<=.76?0:floor((d-.76)/pass)*13+Math.min(13,((d-.76)%pass)/run);
   const stairH=d=>rise*steps(d);
   const path=d=>forest?.52*d-.74*sin(.374*d):0;
   function land(x,d){
      let offset=x-path(d);
      if(forest){
          let bank=ease(abs(offset),.89,5.53);
          return .041*d+.352*sin(.33*d)-.085+.057*noise(x*3.3,d*1.43)+bank*(.76-.079*x+.289*noise(x*.51,d*.662))
      }
      return stairH(d)-.32+ease(abs(offset),1.71,5.17)*(.696+.467*noise(.31*x,.54*d)+.234*sin(x*1.66))
   }
   const aerial=wetShader+`
     vec3 rays(vec3 p,vec3 c){
       vec3 ray=p-cameraPosition;float d=length(ray);
       float g=length(ray.xz);
       float local=nnP(p.xz*vec2(.071,.25)+p.y*.051+vec2(-.093,.107)*herbTime);
       float dust=nnP(p.xy*.674+p.z*.086+vec2(-.107,-.052)*herbTime);
       float h=p.y-${forest?'(-.042*p.z-.083)':'max(0.,-p.z-.76)*.295'};
       float road=exp(-.108*pow(abs(p.x${forest?'+p.z*.476':''}),2.));
       float central=pow(clamp(dot(normalize(ray),normalize(vec3(${forest?'.424,.084,-1.':front?'.0,.266,-1.':'.022,.297,-1.'}))),0.,1.),34.);
       float top=exp(-pow(abs(h-${forest?'1.67':'.39'}),2.)*${forest?'.452':'2.31'});
       float veil=smoothstep(.076,.86,local*.62+dust*.38);
       vec3 haze=vec3(.083,.235,.403)*(top*veil+.071*central)*smoothstep(${forest?'6.,26.':'3.,18.'},d);
       ${forest?`
        float spots=smoothstep(.519,.917,nnP(p.xz*vec2(.987,1.758)+.457*p.y));
        float stripe=exp(-.306*pow(abs(p.x+.418*p.z+3.944),2.));
        float slant=exp(-.16*pow(abs(p.z+.54*p.x+6.183),2.));
        float gap=smoothstep(2.,4.,d)*.81*(.262+stripe+slant);
        c*=.398+.411*stripe+.271*spots;
        c+=vec3(.075,.077,.032)*gap*spots*exp(-1.732*abs(h-.531));
        haze+=vec3(.006,.019,.034)*top*central*veil;
       `:`
        float floorLight=exp(-6.51*pow(abs(h-.028),2.));
        float shaft=exp(-pow(abs(p.x+${stair?'1.291':'1.016'}),2.)*1.4);
        float wash=.032+.745*shaft+.134*road;
        float layers=.3+.66*pow(.5+.5*cos(p.z*2.752+sin(p.z*.903)*.86),4.);
        haze+=vec3(.126,.367,.714)*floorLight*wash*layers*(.37+veil)*${stair?'.9':'.731'};
        haze+=vec3(.066,.186,.267)*top*veil*road;
       `}
       return c+haze;
     }
   `;
   function night(mat,key,extra='',move=''){
      return effect(mat,key+id,move,`
        vec3 pp=herbP;
        outgoingLight=rays(pp,outgoingLight);
        ${extra}
      `,aerial)
   }
   let terrain=batch('树根边 · 苔坡与石路',night(M(0xffffff,'blackSoil',.969),'blackSoil',`
     float stone=nnP(pp.xz*8.)*.5+nnP(pp.xz*28.)*.281+.219*nnP(pp.xz*71.);
     outgoingLight*=.621+.613*stone;
     outgoingLight+=vec3(.015,.016,.027)*smoothstep(.713,.883,stone);
   `));
   terrain.strip(172,138,(s,t)=>{
     let d=-6.44+t*(forest?41.04:69.85),x=path(d)+(s-.5)*35.87;
     return V(x,land(x,d),-d)
   },p=>C(abs(p.x-path(-p.z))<1.23?0x25252a:0x1e3124,.861+.22*noise(p.x*2.31,p.z*1.36)));
   for(let i=0;i<1371;i++){
     let d=r(-3.1,21.87),x=path(d)+r(-7.55,7.55),on=abs(x-path(d))<1.24,s=r(.017,on?.167:.484);
     if(!forest&&abs(x)<1.73)continue;
     let c=pick([0x383a38,0x253234,0x283334,0x3e4633,0x263133]);
     terrain.globe(V(x,land(x,d),-d),s*.924,s*(on?.182:.62),s*.676,(f,j)=>C(c,(.336+.86*f)*r(.79,1.218)),7,4,.412)
   }
   terrain.done();
   const limbs=batch('苍林 · 曲干与侧枝',night(M(0xffffff,'darkBark',.937),'darkBark',`
      float g=nnP(pp.xz*17.6+pp.y*1.722)*.61+.39*nnP(pp.xy*vec2(49.,4.204)+pp.z*47.);
      outgoingLight*=.741+.404*g;
      outgoingLight+=vec3(.004,.009,.014)*smoothstep(.619,.88,g)*(1.-abs(normal.z));
   `));
   const green=batch('林冠与透光叶片',night(M(0xffffff,'deepCanopy',.957),'deepCanopy',`
     float flake=nnP(pp.xz*14.6+pp.y*2.9);
     outgoingLight*=.531+.496*flake;
   `));
   function cedar(x,d,R,h,level,lean){
     let y=land(x,d),c=pick([0x352d2b,0x2c2d28,0x242620,0x2e2323,0x312925]);
     let path=[],phase=r(-1.86,1.86);
     for(let i=0;i<=10;i++){
       let f=i/10;
       path.push(V(x+lean*f+.382*R*sin(f*7.63+phase),y-.166+h*f,-d+.164*R*cos(f*9.65+phase)))
     }
     limbs.stem(path,(t,j)=>R*(.999-.37*t+(j===0?.55:j===1?.067:0)),0,(t,i)=>C(c,.811+.243*sin(i*1.414)+.111*t),level>1?13:7,.273);
     if(level>1)for(let j=0;j<8;j++){
       let a=j*2.4,w=r(.71,1.49);let xx=sin(a)*R,zz=cos(a)*R;
       limbs.stem([path[1],V(x+.66*xx,y+.3*w*R,-d+.66*zz),V(x+xx*1.71,y+.016,-d+zz*1.71),V(x+xx*2.67,y-.11,-d+zz*2.67)],R*.452,R*.063,c,7,.28)
     }
     for(let i=0;i<(level>1?5:2);i++){
       let p=path[5+floor(r(0,6))],a=i*2.4+phase,L=r(1.046,2.717),dir=V(cos(a),r(.261,.89),sin(a));
       if(level)tree(limbs,p,dir,L,.237*R,level,c,null,.81);
       let q=p.clone().addScaledVector(dir,L*1.304);
       green.globe(q,L*.78,L*.442,L*.81,(t,j)=>C(0x182e1e,r(.56,1.31)),8,5,.447);
       if(level>1)for(let k=0;k<4;k++)scatter(green,q.clone().add(V(r(-1.23,1.23),-.492,r(-1,1))),.221,.176,[0x354625,0x26412a,0x172d1d],7)
     }
   }
   for(let i=0;i<(forest?177:134);i++){
     let d=r(forest?2.53:-3.4,forest?29.83:53),x=path(d)+pick([-1,1])*r(forest?1.76:3.74,forest?14.76:19.31);
     if(forest&&abs(x-.49*d)<1.56)continue;
     cedar(x,d,r(.098,.391),r(8.11,15.69),i<12?2:i<58?1:0,r(-1.476,1.527))
   }
   if(forest){
     cedar(-1.724,3.997,.324,8.943,3,1.229);cedar(-.104,6.886,.237,9.102,3,.954);
     cedar(-2.586,4.971,.232,10.51,2,.75);cedar(3.118,4.616,.58,8.71,2,-2.781);
     cedar(1.98,8.994,.269,9.208,2,.691);cedar(6.04,9.818,.41,11.97,3,1.13);
     for(let [x,d,toX,toD,R] of [[-3.21,4.63,.84,3.84,.136],[-2.17,6.12,1.529,4.938,.183],[2.915,4.374,1.728,5.111,.121]]){
       let a=V(x,land(x,d)+.219,-d),b=V(toX,land(toX,toD)+.061,-toD),m=a.clone().lerp(b,.523);m.y-=.017;
       limbs.stem([a,m,b],R,R*.63,0x231e21,11,.13)
     }
     let p=V(-.725,land(-.725,3.426),-3.426);limbs.stem([p,p.clone().add(V(-.174,.489,0)),p.clone().add(V(-.125,1.41,-.078))],.231,.155,0x1b1716,10,.311);
     for(let j=0;j<8;j++)limbs.stem([p.clone().add(V(-.121,1.293,-.06)),p.clone().add(V(-.126+.131*cos(j*2.4),r(1.414,1.708),-.088+.117*sin(j*2.4)))],.075,.006,0x2b2623,6)
   }
   limbs.done();green.done();
   // The distant ground folds upward beyond the last landing.  Trunks and banks
   // continue past the camera frustum so the visitor never sees an open sky slot.
   const folds=batch('幽谷 · 深林背坡',night(M(0xffffff,'ravine',.961),'ravine'));
   const dimPine=batch('幽谷尽头的林带',night(M(0xffffff,'remoteCedar',.868),'remoteCedar'));
   let endD=forest?25.45:63.741;
   folds.strip(129,34,(s,t)=>{
      const x=(s-.5)*107+path(endD),d=endD+t*19.257+noise(s*5.17,t*2.18)*1.442;
      let H0=forest?.98:stairH(endD);
      let peak=24.31+4.317*noise(s*8.72,t*.82)+1.461*noise(s*37.42,t*2.88);
      return V(x,H0-3.122+pow(t,1.253)*peak,-d)
   },p=>C(0x1a2c32,.78+.224*noise(p.x*1.247,p.z)));
   for(const side of [-1,1]){
      folds.strip(51,74,(s,t)=>{
        let d=-12+(endD+24)*t,x=path(d)+side*(12.614+21.44*s+noise(t*12.74,s*.217));
        let y=land(x,d)-3.217+pow(s,1.42)*(22.07+2.219*noise(d*.278,s*2.9));return V(x,y,-d)
      },p=>C(0x101f26,.81+.161*noise(p.x,p.y)))
   }
   if(!forest){
      // An old stone terrace turns away beyond the final crossbar.
      const landing=H.group('神社 · 上层踊场与山路转角'),old=M(0x202a37,'青石尽处',.92);
      for(let j=0;j<10;j++)for(let i=0;i<3;i++){
        B(landing,old,(i-1)*1.112-.06*j*j,stairH(63.9)-.103,-64.299-.556*j,1.105,.207,.602);
      }
   }
   for(let j=0;j<(forest?175:253);j++){
      const d=j<87?r(endD-1.66,endD+6.17):r(-1.5,endD+3.11);
      let x=path(d)+pick([-1,1])*(j<87?r(0.,13.382):r(8.117,21.202));
      if(!forest&&d<64.129&&abs(x)<2.4)x+=3.926;
      const y=land(x,d)-.567,root=V(x,y,-d),radius=r(.061,.241),h=r(5.42,11.459);
      let top=V(x+r(-.886,.816),y+h,-d+r(-.814,.95));
      dimPine.stem([root,root.clone().lerp(top,.535).add(V(r(-.266,.263),0,.15)),top],radius,radius*.403,0x192127,6,.182);
      for(let k=0;k<4;k++){
        const a=2.4*k+j,q=top.clone().add(V(1.341*cos(a),r(-1.214,.091),1.481*sin(a)));
        dimPine.stem([root.clone().lerp(top,r(.53,.873)),q],radius*.292,.006,0x152325,4);
        dimPine.globe(q,r(.773,1.632),r(.613,1.111),r(.891,1.832),pick([0x16272b,0x132028,0x122429]),7,4,.427)
      }
   }
   folds.done();dimPine.done();
   if(forest){
      // The exposed broken trunk has a circular, splintered end and worn bark.
      const debris=batch('倒木断茬与潮湿的树皮',night(M(0xffffff,'brokenStem',.906),'brokenStem'));
      for(let [x,d,toX,toD,R] of [[-3.21,4.63,.84,3.84,.136],[-2.17,6.12,1.529,4.938,.183],[2.915,4.374,1.728,5.111,.121]]){
        const a=V(x,land(x,d)+.219,-d),b=V(toX,land(toX,toD)+.061,-toD);
        const axis=b.clone().sub(a).normalize(),right=debris.axis(axis),up=axis.clone().cross(right);
        const cone=(p,theta,w)=>p.clone().addScaledVector(right,w*cos(theta)).addScaledVector(up,w*sin(theta));
        let ring=[],cap=b.clone().addScaledVector(axis,.0014),tip=debris.add(cap,0x463725);
        for(let k=0;k<21;k++){
          let t=TAU*k/21,q=cone(b,t,R*r(.578,.735)).addScaledVector(axis,r(-.002,.018));
          ring.push(debris.add(q,k%3===0?0x6f6745:0x564c34));
          if(k>0)debris.idx.push(tip,ring[k-1],ring[k]);
          if(k%4===1)debris.stem([q,q.clone().addScaledVector(axis,r(.032,.095))],.011,.002,0x443827,5);
          debris.stem([cone(a,t,R),cone(a.clone().lerp(b,.5),t,R*.83),q],.004,r(.0015,.0046),0x1c221a,3)
        }
        debris.idx.push(tip,ring[ring.length-1],ring[0]);
        for(let i=0;i<31;i++){
          let f=r(.073,.93),o=cone(a.clone().lerp(b,f),r(1.03,2.382),R*(1-.336*f));
          debris.globe(o,r(.017,.055),r(.012,.035),r(.012,.048),pick([0x4d6c27,0x415621,0x334731]),6,3,.31)
        }
      }
      debris.done()
   }

   const fern=batch('苔藓 · 蕨叶和沿路草丛',night(M(0xffffff,'fern',.858),'fern',`
      float b=nnP(pp.xz*.854+pp.y*.517);
      float pch=smoothstep(.726,.878,b);
      float open=smoothstep(-.53,.52,normal.y);
      outgoingLight+=diffuseColor.rgb*${forest?'vec3(3.37,3.5,1.896)':'vec3(.286,.799,1.36)'}*pch*(.26+open*.74);
   `,`transformed.x+=.009*sin(herbP.z*2.71+herbTime*1.682+herbP.x*5.494);`));
   for(let i=0;i<1741;i++){
     let d=r(-3.86,17.52),x=path(d)+pick([-1,1])*r(forest?1.136:2.147,7.65),q=V(x,land(x,d),-d),a=r(0,TAU),h=r(.103,.361);
     for(let j=0;j<6;j++){
       let b=a+j*2.38;
       fern.leaf(q,V(sin(b),r(.307,.963),cos(b)),h*r(.49,1.24),h*r(.026,.097),C(pick([0x4e6537,0x435635,0x314827,0x2b3b1b]),r(.49,1.104)),.18,3,r(-.362,.09),r(-.38,.38))
     }
   }
   for(let i=0;i<64;i++){
     let d=r(-2.87,10.719),x=path(d)+pick([-1,1])*r(forest?1.422:2.446,5.135),p=V(x,land(x,d),-d);
     for(let j=0;j<4;j++){
       let a=r(0,TAU),h=r(.214,.687),run=V(sin(a),0,cos(a)),axis=V(cos(a),0,-sin(a)),cr=[];
       for(let k=0;k<=11;k++){
         let t=k/11,q=p.clone().addScaledVector(run,h*t*.969);q.y+=h*(.976*t-.69*t*t);cr.push(q);
         if(k>1)for(let v of [-1,1]){
           let dir=axis.clone().multiplyScalar(v).addScaledVector(run,.47+.26*t);dir.y=.13;
           fern.leaf(q,dir,h*(.196-.156*t),h*(.029-.017*t),C(pick([0x4d7146,0x3a6138,0x456337]),.726+.428*t),.126,2,-.138)
         }
       }
       fern.stem(cr,.0049,.0011,0x466133,4)
     }
   }
   fern.done();
   const dots=batch('林中的微光',effect(M(0xffffff,'dust',.75),'forestFire'+id,`
     transformed.y+=.026*sin(herbTime*1.364+herbP.x*5.56+herbP.z*.514);
     transformed.x+=.018*cos(herbTime*.874+herbP.z*2.776);
   `,`
     outgoingLight+=diffuseColor.rgb*(1.63+1.367*sin(herbTime*1.813+herbP.x*6.3+herbP.z*4.83));
   `));
   for(let i=0;i<(forest?124:169);i++){
      let d=r(-1.33,forest?22.99:31.473),x=path(d)+r(-3.81,3.8),w=r(.0026,.0111);
      dots.globe(V(x,(forest?land(x,d):stairH(d))+r(.056,3.16),-d),w,w,w,forest?0xd6eb76:0x75a6ca,5,3)
   }
   dots.done();
   if(forest){
      point(0xced88b,1.116,3.2,[-.548,1.381,-5.26]);point(0x8eb7d5,1.717,4.431,[1.56,1.406,-8.694]);
      H.pose=(p,t)=>{let s=ease(p),q=sin(t*4.03);cam([.462*s,1.183+.074*s+.006*q,-1.493*s],[2.32+1.273*s,1.491+.151*s,-10.767],48.32);H.focus=5.316+5.18*s};
      H.views.push(['倒木下的蕨丛',[.613,.959,-2.669],[-.69,.46,-4.416],42],['林径深处',[2.829,1.56,-7.55],[6.321,1.711,-14.43],36]);return
   }
   const gates=H.group('神社 · 连续鸟居'),lamps=H.group('两列小灯与御影石灯笼'),stepsG=H.group('参道 · 石阶与踊场');
   const paint=(hex,rough=.81,metal=0)=>night(M(hex,'torii',rough,metal),'torii',`
      float sl=nnP(pp.xy*vec2(16.92,1.43)+pp.z*12.311)*.43+.57*nnP(pp.xz*31.+pp.y*3.3);
      float sheen=pow(1.-abs(normal.z),3.36);
      float y=pp.y-.292*max(-pp.z,0.);
      outgoingLight=outgoingLight*(.683+.48*sl)+vec3(.021,.057,.103)*sheen;
      outgoingLight+=exp(-abs(y)*2.23)*${stair?'vec3(.022,.047,.127)':'vec3(.017,.026,.043)'};
   `);
   const cedarRed=paint(0x402526,.676),cedarDark=paint(0x191621),flat=paint(0x20232c),rivet=paint(0x6f5945,.384,.49),band=paint(0x302d34,.463,.58);
   const block=(hex,key='stair')=>night(M(hex,key,.826),'stoneStair',`
     float sharp=nnP(pp.xz*vec2(19.,9.1)+pp.y*7.29);
     float line=nnP(pp.xz*vec2(3.242,3.317)+pp.y*2.49);
     float l=.246+.573*line+.351*sharp;
     float rim=pow(1.-abs(normal.z),3.11);
     float v=1.-smoothstep(2.,19.,length(pp-cameraPosition));
     outgoingLight*=.54+l*.659;
     outgoingLight+=vec3(.011,.021,.058)*v*(.62+rim)*l;
     ${stair?'outgoingLight+=vec3(.028,.063,.141)*(.416+.509*max(.0,normal.y))*l*v;':''}
   `);
   const slate=[0x57616b,0x515664,0x343e48,0x42444d,0x465462].map(c=>block(c));
   const nosing=block(stair?0x8193aa:0x707a7f),mosStone=block(0x454f48),gray=block(0x525960);
   for(let j=0;j<33;j++){
      let d=j*1.905,h=stairH(d),g=G(gates,0,h,-d,.0074*cos(j*.871));
      for(let sign of [-1,1]){
         let a=1.896*sign;
         rod(g,cedarRed,[a,-.089,0],[1.621*sign,3.946,0],.209,.169,23);
         pot(g,flat,a,-.056,0,[[.266,0],[.272,.123],[.248,.154],[.239,.189],[.219,.213],[.209,.604],[.194,.609]],20);
         for(let y of [.139,.178,.491,.548])ring(g,band,sign*(1.896-.067*y),y,0,.216-.029*y,.011,21);
         for(let y of [2.933,3.571]){
            B(g,band,sign*(1.896-.067*y),y,.178,.146,.149,.022);
            ball(g,rivet,sign*(1.896-.067*y),y,.197,.031,.031,.018,8)
         }
         B(g,cedarDark,sign*1.997,2.914,0,.061,.349,.126);
         B(g,cedarDark,sign*1.653,3.563,0,.476,.153,.471)
      }
      B(g,cedarRed,0,2.946,0,4.246,.221,.207);B(g,cedarDark,0,3.31,0,.204,.654,.218);
      B(g,cedarRed,0,3.669,0,5.051,.18,.357);
      for(let i=-4;i<=4;i++){
         let x=i*.61,a=.067*x,y=3.867+.033*x*x;
         B(g,cedarDark,x,y,0,.622,.219,.468).rotation.z=a;
         B(g,band,x,y+.125,0,.622,.041,.497).rotation.z=a
      }
   }
   const stairStones=batch('石阶 · 缺口与细凿纹',block(0xffffff,'stoneCuts'));
   function tread(x,z,y,width,depth){
     let x0=x-width*.5,x1=x+width*.5,d0=z+depth*.5,d1=z-depth*.5;
     let c=pick([0x424955,0x5e6472,0x3e4654,0x66737f,0x5b6776]);
     stairStones.strip(9,4,(s,t,i,j)=>{
       let chip=j===0&&r()<.11?r(.006,.031):0;
       return V(mix(x0,x1,s),y+r(-.004,.003)-chip,mix(d0,d1,t)-chip)
     },p=>C(c,r(.79,1.131)));
     B(stepsG,pick(slate),x,y-.094,z,width,.171,depth-.001);
     B(stepsG,nosing,x,y-.023,d0-.018,width-.003,.023,.043)
   }
   for(let i=0;i<9;i++){
      let start=.76+i*pass;
      for(let j=0;j<13;j++){
         const d=start+j*run,y=(13*i+j+1)*rise;
         let offset=(j%2?-.37:.278)+r(-.092,.095),spans=[-1.443,offset-.51,offset+.51,1.443];
         for(let k=0;k<3;k++)tread((spans[k]+spans[k+1])/2,-d-run*.5,y,spans[k+1]-spans[k]-.006,run-.004);
      }
      let top=start+run*13,high=(i+1)*13*rise;
      for(let s of [-1,1]){
        let pitch=atan2(13*rise,13*run),b=B(stepsG,pick(slate),s*1.548,high-.976,-(top+start)/2,.205,.256,hypot(13*rise,13*run)); b.rotation.x=pitch;
        B(stepsG,mosStone,s*1.548,high-.033,-top-.645,.208,.224,1.291)
      }
      for(let q=0;q<3;q++)for(let s of [-1,1])tread(.724*s,-top-.212-.427*q,high,1.434,.428)
   }
   for(let i=0;i<6;i++)for(let j=0;j<4;j++)tread((j-1.5)*.869,-.247+i*.949,-.013,.863,.941);
   stairStones.done();
   function lamp(x,z,h,k,litLevel,small,tilt=0){
     const l=G(lamps,x,h,z,r(-.39,.39)),frame=small?flat:gray;l.scale.setScalar(k);l.rotation.z=tilt;
     let b=small?.146:.87,w=small?.185:.26,S=small?.389:.513,t=b+S;
     if(!small){
        pot(l,mosStone,0,0,0,[[.411,0],[.411,.174],[.339,.228],[.278,.254],[.225,.273],[.244,.303],[.186,.374],[.151,.45],[.151,.663],[.236,.724],[.237,.774],[.414,.806],[.426,.889],[.39,.916]],12);
        ring(l,gray,0,.496,0,.151,.014,16)
     }
     B(l,frame,0,b,0,w*2.89,.088,w*2.89);
     let glass=litLevel>0?lit(0xffc68c,litLevel):block(0x273041);
     B(l,glass,0,b+S*.506,0,w*1.762,S*.806,w*1.763);
     for(let a of [-1,1])for(let s of [-1,1])B(l,frame,w*.921*a,b+S*.5,w*.921*s,w*.198,S,w*.198);
     for(let a of [-1,1]){
        B(l,frame,0,b+S*.27,a*w*.93,2*w,.023,.024);B(l,frame,a*w*.93,b+S*.27,0,.024,.023,2*w);
        if(small)B(l,frame,a*.059,b+S*.516,w*.911,.011,S,.019)
     }
     B(l,frame,0,t,0,w*2.29,.083,w*2.29);
     pot(l,frame,0,t,0,[[.19,.023],[w*1.939,.041],[w*1.96,.098],[w*1.48,.109],[w*.93,.179],[w*.608,.27],[w*.293,.278],[0,.303]],small?4:8).rotation.y=PI/4;
     pot(l,frame,0,t+.251,0,[[0,0],[w*.379,.004],[w*.37,.072],[w*.167,.099],[w*.241,.128],[.035,.173],[0,.206]],12);
     if(litLevel>1.19&&-z<12&&abs(x)<2.5){
        let amber=point(0xffc18a,.263*k,2.12*k,[x*.817,h+(b+S*.61)*k,z+.098]);
        let base=amber.intensity;H.motion.push(t=>{amber.intensity=base*(.969+.054*sin(2.11*t+x*3)+.024*sin(5.613*t+z))})
     }
   }
   if(front)for(let i=0;i<9;i++){
     let d=1.21+i*3.522;
     for(let s of [-1,1])lamp(s*1.429,-d,stairH(d)+.082,r(.746,.914),r(1.131,3.493),true)
   }
   for(let i=0;i<26;i++){
      let s=i%2?1:-1,x=s*r(2.544,6.624),d=r(-1.819,12.637);
      lamp(x,-d,land(x,d)-.04,r(.688,1.324),front?pick([.223,.624,1.137,1.918,0,.72]):0,false,r(-.147,.141))
   }
   if(front){
     point(0x65bbff,3.993,6.421,[.84,.751,.289]);point(0x79caff,1.823,4.736,[-1.148,.682,-1.84]);
     H.pose=(p,t)=>{
       let s=ease(p),d=-4.467+s*4.926,y=1.413+.036*s;
       cam([-.464+.327*s,y,-d],[.841-.172*s,1.736+.614*s,-6.115-3.627*s],42.92,-.014);
       H.focus=6.171+s*4.3
     };
   }else{
     for(let i=0;i<5;i++)point(0x457fff,1.212,3.723,[i%2?1.781:-1.482,stairH(i*6.2)+.421,-i*6.2]);
     H.pose=(p,t)=>{
       let s=p*.683+ease(p)*.317,d=1.532+3.874*s,bob=.0112*sin(t*10.111)*sin(PI*p);
       let y=1.268+stairH(d)+bob;
       cam([-.702+.179*s,y,-d],[-1.438-.104*s,y+.36+.308*s,-d-6.843],38.43);
       H.focus=3.871+s*5.53
     };
   }
   H.views.push(['朱柱与横木',[-.83,1.617,3.347],[.044,2.214,-1.918],54],['林下石灯',[.81,1.292,2.382],[3.522,1.345,-1.497],48],['仰看石阶',[-.469,2.103,-3.487],[.149,4.275,-14.18],39]);
   return
 }
 // k07, k13 and k18 share the same valley and lens. The dream omits only the near outcrop.
 K.seed(510512);
 const midnight=id===36||id===37,mirror=id===37||id===56,dream=id===38;
 H.near=.006;H.far=344;H.ao=.67;H.bloom=midnight?.383:.243;H.vignette=.19;H.exposure=midnight?1.028:1.074;H.saturation=1.069;
 sky(midnight?0x07081a:0x103675,midnight?0x281e25:0x6e9bcd,midnight?0x301425:0xcda0a5,midnight?0:.603);
 hemi(midnight?0xa3b7ff:0xc1dcff,midnight?0x9c1433:0xd25c52,midnight?.434:1.293);
 sun(midnight?0xb4ceff:0xffeed7,midnight?1.216:2.377,[4.421,6.18,-7.73],[0,.63,-2.48]);
 sun(midnight?0xff4674:0xff9585,midnight?1.493:.564,[-3.12,1.453,-.299],[0,.64,-2.195]);
 if(midnight){
    const stars=batch('山谷上方 · 星屑',effect(M(0xffffff,'nightSkyPoints',.77),'starlight','',`
      outgoingLight=(.391+.183*sin(herbTime*.93+herbP.x*3.))*diffuseColor.rgb;
    `));
    for(let i=0;i<884;i++){
      let x=r(-180,180),d=r(158,219),y=r(18,136),s=r(.034,.176);
      stars.globe(V(x,y,-d),s,s,s,C(pick([0x7d7dab,0x8f90b2,0x514c65,0x836b72]),r(.24,.94)),4,2)
    }
    stars.done()
 }
 const mountain=batch('两侧山系 · 谷口云脚',effect(M(0xffffff,'graniteSlopes',.964),'valley'+id,'',`
    vec3 g=herbP;float d=abs(g.z);
    float wash=nnP(g.xz*vec2(.46,.36)+g.y*.29)*.711+nnP(g.xy*1.28+g.z*.343)*.289;
    float rock=nnP(g.xy*.122+g.z*.146)*.444+wash*.556;
    float side=smoothstep(-.6,1.,normal.x*.76+normal.y*.632);
    float air=exp(-max(0.,g.y-.313)*.386);
    vec3 right=diffuseColor.rgb*(.28+.76*side+.344*rock);
    right+=vec3(.047,.067,.048)*rock*side*step(.022,diffuseColor.r);
    vec3 low=${midnight?'vec3(.037,.029,.04)':'vec3(1.183,.936,.921)'};
    vec3 high=${midnight?'vec3(.005,.005,.009)':'vec3(.207,.329,.58)'};
    outgoingLight=mix(right,high,.376*smoothstep(88.,191.,d));
    outgoingLight=mix(outgoingLight,low,clamp(air*(.714+.378*wash),0.,1.));
 `,wetShader));
 const ridgeSky=[[0,72,113],[.071,93,127],[.125,90,117],[.18,95,126],[.211,90,124],[.259,94,134],[.342,107,150],[.409,117,145],[.511,135,149],[.581,132,147],[.637,125,139],[.662,110,134],[.704,109,128],[.775,99,122],[.817,80,127],[.858,64,119],[.914,50,112],[.977,42,116],[1,45,111]];
 for(let i=0;i<2;i++){
    let depth=i?92:179;
    mountain.strip(342,34,(s,t)=>{
      let q=s*1.392-.196,level=1;
      while(level<ridgeSky.length-1&&q>ridgeSky[level][0])level++;
      let a=ridgeSky[level-1],b=ridgeSky[level];
      let py=mix(a[1+i],b[1+i],(q-a[0])/(b[0]-a[0]));
      let d=depth*(.519+.481*t)+noise(s*42+t*3.16,t*.9)*3.314+1.216*noise(s*152,t*3.48);
      let x=(q-.5)*1.417*depth;
      let hill=1.37+depth*(194-py)/582;
      let y=-3.134+(hill+3.134)*pow(t,1.172)+(noise(s*104,t*3.517)*1.394+noise(s*367,t*7.1)*.466)*(.47+.5*sin(PI*t));
      return V(x,y,-d)
    },(p,s,t)=>C(midnight?(i?0x0e0d19:0x131522):(i?0x425366:0x3f5d86),r(.907,1.113)+noise(p.x*.086,p.z*.22)*.216+.084*t))
 }
 mountain.done();
 const scar=batch('谷中玄岩 · 斜断面与石脉',effect(M(0xffffff,'standingRock',.943),'spine'+id,'',`
    vec3 p=herbP;
    float a=nnP(p.xz*37.+p.y*5.4+nnP(p.xy*23.43)*1.28);
    float b=nnP(p.xz*11.+p.y*4.)+.268*nnP(p.xy*84.);
    float salt=smoothstep(.751,.774,b)*(1.-smoothstep(.8,.854,b));
    float band=1.-smoothstep(.52,1.613,p.y+.078*a);
    outgoingLight*=.514+a*.268+b*.326;
    outgoingLight+=vec3(.023,.014,.017)*salt*(.31+a);
    outgoingLight+=vec3(.143,.008,.018)*band*band*(.316+.55*b);
    outgoingLight=mix(outgoingLight,${midnight?'vec3(.036,.02,.032)':'vec3(.73,.546,.532)'},smoothstep(7.,53.,-p.z)*.893);
 `,wetShader));
 function stone(center,w,h,d,rows,n,colour){
    let prev,rot=r(0,TAU),M=[];
    for(let i=0;i<n;i++)M.push([r(.874,1.131),r(.683,1.136),r(-.048,.048)]);
    for(let j=0;j<rows.length;j++){
      let [el,rad,off,lean]=rows[j],base;
      for(let i=0;i<n;i++){
        let a=i/n*TAU+rot+.041*sin(2.93*el+i*.464),R=rad*(M[i][0]+r(-.064,.068));
        let p=center.clone().add(V(w*(R*cos(a)+off),h*(el+rad*(M[i][2]+r(-.024,.026))),d*(-R*sin(a)+lean)));
        let c=grad(colour,midnight?0x854148:0x976158,max(0,.58-el)*(i%3===2?.82:.39));
        let ix=scar.add(p,C(c,M[i][1]*(.827+.38*el)*r(.696,1.298)));
        if(!i)base=ix
      }
      if(j)scar.join(prev,base,n);prev=base
    }
 }
 if(!dream){
    const axes=[[0,1,0,0],[.176,.982,-.03,.038],[.324,.908,-.01,.02],[.53,.874,-.036,-.045],[.735,.756,.11,-.042],[.842,.71,.178,.052],[.931,.679,.177,-.039],[.976,.47,.12,-.018],[1,.18,.07,-.074],[1,.0,.03,0]];
    stone(V(.001,-.051,-6.864),.349,1.569,.278,axes,19,midnight?0x372338:0x432f36);
    for(let i=0;i<15;i++){
       let a=i*2.399,x=.224*cos(a),z=.181*sin(a),h=(x<-.041?1.124:1.271)+r(-.29,.126),k=r(.035,.124);
       stone(V(x,.09,-6.864+z),k,h,k*.793,axes,7,pick([0x3f2734,0x392838,0x39252b,0x512f37]))
    }
    for(let i=0;i<17;i++){
       let x=r(-.123,.248),z=r(-.071,.16),y=r(1.232,1.44),w=r(.041,.082);
       scar.globe(V(x,y,-6.762+z),w,w*.769,w*.743,r()<.3?0x432936:0x352130,7,4,.38)
    }
 }
 K.seed(510501);
 for(let i=0;i<14;i++){
    let s=r(.267,1.473),x=r(20.531,23.146),y=r(.137,.77),z=r(-46.77,-43.18);
    scar.globe(V(x,y,z),s,s*.828,s,C(0x423645,r(.396,1.36)),8,5,.416)
 }
 scar.done();
 if(midnight)point(0xff453a,.124,1.259,[.348,1.299,-6.751]);
 const petalWind=`
   float h=smoothstep(.137,.679,herbP.y);
   float farWave=smoothstep(.72,3.48,length(herbP.xz-vec2(0.,-2.44)));
   float wave=herbTime*1.571+herbP.x*2.937+herbP.z*3.41;
   transformed.x+=h*(.0016+.0101*farWave)*(sin(wave)+.264*sin(wave*2.024));
   transformed.z+=h*(.0012+.0057*farWave)*cos(wave*1.23-.47);
 `;
 function crimson(name,type){
   return effect(M(0xffffff,name,type===1?.408:.653),name+id,petalWind,`
      vec3 g=herbP;
      float d=-g.z;
      float me=length(g.xz-vec2(.0,-2.44));
      float locality=1.-smoothstep(.071,.244,me);
      float ripple=.664*nnP(g.xz*vec2(1.78,5.82)+g.y*2.24)+.336*nnP(g.xz*47.1);
      float c=nnP(g.xz*vec2(.79,1.637)+vec2(herbTime*.101,-herbTime*.171));
      float depth=d+.284*(ripple-.5)+.192*sin(g.x*2.239+.887);
      float glint=pow(max(0.,1.-abs(normal.z)),2.581);
      float stem=smoothstep(.034,.238,diffuseColor.r-diffuseColor.g);
      float litBand=exp(-.431*pow(abs(depth-4.403),2.));
      float front=1.-smoothstep(2.47,3.38,depth);
      float edgeLight=1.-smoothstep(.168,.374,abs(depth-4.454));
      float mist=smoothstep(9.,35.,d);
      float veil=smoothstep(6.48,18.,d)*(.516+.374*c+.11*ripple);
      float ledge=(.13+1.477*litBand+.581*smoothstep(9.,16.,d));
      float rim=glint*stem;
      vec3 fogHue=${midnight?'vec3(.049,.028,.042)':'vec3(1.838,1.397,1.409)'};
      vec3 tone=diffuseColor.rgb;
      vec3 gross=outgoingLight;
      float layer=.38+.297*ripple+.72*smoothstep(.327,.611,g.y);
      ${midnight?`
        vec3 base=vec3(.184,.004,.048)+vec3(.046,.021,.083)*ripple;
        vec3 halo=vec3(1.376,.071,.266)*(.34+.656*c);
        float spark=pow(max(0.,2.09*ripple-1.11),4.);
        float band=exp(-1.97*pow(abs(depth-4.583-.476*sin(herbTime*.879)-.224*c),2.));
        vec3 heat=vec3(.631,.226,.407)*(spark+rim*.824)*litBand;
        vec3 reflection=band*vec3(1.49,.324,.602)*(.082+c*c+.364*rim);
        vec3 nightWash=vec3(1.414,.267,.627)*exp(-.054*pow(abs(d-11.127+1.453*c),2.))*(.131+ripple*.576);
        outgoingLight=layer*(gross*.649+tone*vec3(1.238,.554,1.)+.111*rim*vec3(1.43,.165,.463))*mix(ledge+.592*front,1.043,locality);
        outgoingLight+=((base*(1.-smoothstep(2.67,4.,d))+heat+reflection+.152*halo*litBand+nightWash)*(1.-.986*locality))*smoothstep(.188,.529,g.y);
        outgoingLight+=vec3(.163,.013,.069)*front*stem*(1.-locality);
      `:`
        float glow=litBand*(.116+.372*c+.097*rim);
        outgoingLight=layer*(.67*gross+tone*.64+.817*vec3(.269,.118,.138)*rim)*mix(ledge,1.056,locality);
        outgoingLight+=(vec3(.816,.023,.027)*glow+vec3(.144,.019,.025)*front*.213)*(1.-locality);
        outgoingLight+=vec3(1.153,.17,.078)*pow(max(0.,1.918*ripple-.958),5.)*litBand;
      `}
      ${type===1?`
         outgoingLight+=tone*(.279+.849*glint)*(.36+.74*locality);
         outgoingLight+=${midnight?'vec3(.8,.118,.287)':'vec3(.492,.143,.071)'}*rim*(.279+.651*locality);
      `:''}
      ${type===3?`
         float fbm=nnP(g.xz*vec2(21.,32.))*.523+.371*nnP(g.xz*57.)+.106*ripple;
         outgoingLight*=.722+.615*fbm;
         outgoingLight+=vec3(.571,.051,.064)*smoothstep(.693,.957,fbm)*(.341+litBand);
      `:''}
      outgoingLight+=mix(vec3(.254,.009,.019),vec3(.914,.027,.035),litBand)*(.51+.7*ripple)*(1.-locality)*smoothstep(.284,.474,g.y)*(1.-smoothstep(5.032,7.181,d));
      outgoingLight=mix(outgoingLight,fogHue,.249*veil+.706*mist);
      outgoingLight+=${midnight?'vec3(.092,.025,.049)':'vec3(.659,.372,.321)'}*exp(-.0094*pow(abs(d-29.231-1.82*c),2.))*(.279+.823*ripple);
      ${mirror?`
         outgoingLight*=.683+.317*locality;
      `:''}
   `,wetShader)
 }
 const ground=batch('细岗 · 茎下的棕红土与远处花浪',crimson('bankRed',3));
 ground.strip(156,168,(s,t)=>{
    let d=-1.1+4.75*t+94.2*t*t*t*t,x=(s-.5)*(5.716+d*1.82),full=ease(d,4.4,9.338);
    return V(x,-.073+.042*noise(x*3.754,d*5.162)+full*(.498+.042*noise(x,d*2.761)+r(-.041,.072)),-d)
 },p=>C(-p.z<5.29?0x380d16:pick([0xa5101b,0xdb111a,0x860819,0xe81d24]),r(.64,1.288)));
 ground.done();
 const stalk=batch('花茎 · 无叶的圆柱花葶与残存膜苞',crimson('lycorisPeduncle',2));
 const petals=batch('六出反卷花被 · 波纹与纵脉',crimson('lycorisTepals',0));
 const thread=batch('纤蕊 · 花药和更长的花柱',crimson('lycorisStamen',1));
 const crowd=batch('向谷口渐远的朱红花序',crimson('lycorisFarTepals',0));
 const main=V(0,.671,-2.44);
 // Lycoris radiata. Dimensions in metres: separate six-part flowers on radiating pedicels.
 function umbel(hub,size,count,quality,rotation){
    const high=quality===3,mid=quality===2,rich=quality>=2;
    let lift=r(-.038,.033),lean=r(-.046,.046),root=V(hub.x+lean,-.097,hub.z+lift);
    let path=Array.from({length:high?19:rich?7:4},(_,k)=>{
       let t=k/(high?18:rich?6:3),q=root.clone().lerp(hub,t);
       q.x+=.019*sin(t*PI)*sin(rotation+t);
       q.z+=.011*sin(t*PI)*cos(rotation+1.024);return q
    });
    let green=pick([0x536234,0x38513a,0x5f6744,0x505239]);
    stalk.stem(path,t=>size*(.00383-.00164*t+.00066*cos(1.7*t)),0,(t,i)=>C(grad(0x23291c,green,min(1,t*1.812)),.824+.163*sin(2.613*i)),high?16:rich?8:5);
    if(rich){
       stalk.globe(hub,.0035*size,.00304*size,.00362*size,0x723731,high?12:7,high?7:4);
       for(let i=0;i<2;i++){
          let a=rotation+i*PI,v=V(cos(a),-.24,sin(a));
          stalk.leaf(hub,v,.0212*size,.00207*size,i?0x85573c:0x93604c,.28,high?13:4,-.212,.29)
       }
    }
    const red=high?0xf21220:pick([0xdf0f16,0xd50b17,0xf81e18,0xe50025,0xf42127,0xd72333]);
    const classTone=high?1:r(.628,1.019);
    const N=high?32:mid?11:6,W=high?8:mid?4:2;
    for(let j=0;j<count;j++){
       let a=rotation+j/count*TAU+r(-.127,.124),scale=size*r(.927,1.064),rad=r(.0181,.0252)*scale;
       let e=V(cos(a),0,sin(a)),side=V(-sin(a),0,cos(a));
       let tilt=r(.678,.915)+(j%2?.159:-.047),u=e.clone().multiplyScalar(sin(tilt)).addScaledVector(Y,cos(tilt)),up=u.clone().cross(side);
       let start=hub.clone().addScaledVector(e,rad).addScaledVector(Y,scale*r(.0085,.0207));
       let base=start.clone().addScaledVector(u,.00457*scale),middle=hub.clone().lerp(start,.574);
       middle.y+=.0025*scale;
       stalk.stem([hub,middle,start,base],.00118*scale,.00079*scale,(f,i)=>C(grad(0x703736,0xce2131,f),.811+.237*cos(i*2.41)),high?9:rich?5:3);
       if(rich)stalk.globe(start,.00153*scale,.00244*scale,.00137*scale,0x8a4d33,high?11:6,high?7:4);
       let roll=r(0,PI/3),fbase=base.clone().addScaledVector(u,.0012*scale);
       for(let k=0;k<6;k++){
          let phi=roll+k*PI/3+r(-.06,.06),axis=side.clone().multiplyScalar(cos(phi)).addScaledVector(up,sin(phi));
          let flat=u.clone().cross(axis),skew=r(-.234,.275),ind=scale*r(.893,1.076);
          let curve=r(.88,1.115),stretch=(k%2===0?1.062:.94)*r(.92,1.08),offset=r(0,TAU),tint=r(.753,1.155)*classTone;
          let A=f=>ind*(.0442*f+.0161*sin(PI*f)-.0396*curve*f*f);
          let D=f=>ind*stretch*(.006*f+.0106*(1-cos(PI*f))+.0084*sin(PI*f)-.0071*f*f*f);
          let tint1=grad(red,0xff4646,r(.054,.331));
          let row;
          for(let ringID=0;ringID<=N;ringID++){
             let t=ringID/N,v=sin(PI*t),p=base.clone().addScaledVector(u,A(t)).addScaledVector(axis,D(t)).addScaledVector(flat,ind*(.0012*sin(t*6.23+offset)*v+.0067*skew*t*t));
             let tangent=u.clone().multiplyScalar(A(t+.002)-A(t-.002)).addScaledVector(axis,D(t+.002)-D(t-.002)).normalize();
             let sideFace=flat.clone().applyAxisAngle(tangent,skew+sin(5.532*t+offset)*.226*t),face=tangent.clone().cross(sideFace);
             let width=ind*(.00019+.00261*pow(max(v,0),.579)*(.746+.42*t))*(k%2?.937:1.067);
             let tide=sin(t*38.4+offset);
             let heart=grad(0x97051d,tint1,ease(t,.01,.496));
             for(let w=0;w<=W;w++){
                let q=w*2/W-1,f=abs(q),l=width*(1+.117*sin(t*34+offset+q*1.3));
                let vertex=p.clone().addScaledVector(sideFace,l*q).addScaledVector(face,width*(.295*f*f+.178*q*tide*t+.054*cos(q*PI*4.5)));
                let shade=C(heart,tint*(.793+.244*t+.084*f+.093*cos(q*13.66)));
                if(w===W/2)shade.lerp(C(0xff654d),.204*v);
                if(f>.96)shade.lerp(C(0xff7466),.087*t+.04*abs(tide));
                let index=petals.add(vertex,shade);
                if(!w){if(ringID)petals.join(row,index,W+1,false);row=index}
             }
          }
          if(high){
             let rib=[];
             for(let j=0;j<=23;j++){
               let f=.042+.837*j/23;
               rib.push(base.clone().addScaledVector(u,A(f)).addScaledVector(axis,D(f)).addScaledVector(flat,ind*(.0012*sin(f*6.23+offset)*sin(PI*f)+.0067*skew*f*f)))
             }
             petals.stem(rib,.000163*ind,.000066*ind,0xff4934,4)
          }
       }
       // Six pollen-bearing filaments plus a longer, unpaired style. Each rises beyond the perianth.
       let amount=rich?7:5;
       for(let k=0;k<amount;k++){
          let pistil=rich&&k===6,b=roll+TAU*k/(rich?6:5)+.307;
          let L=scale*(pistil?1.147:r(.877,1.049)),spread=pistil?.227:1,fan=cos(b)*spread,lo=sin(b)*spread,pts=[];
          let R=.000326*(pistil?1.181:1)*scale*(high?1:rich?1.19:1.57);
          let m=high?22:mid?8:4;
          for(let j=0;j<=m;j++){
             let f=j/m,upward=cos(tilt)*(.0417*f+.0128*f*f*f)+.00584*f+.0161*lo*f*f+.0095*f*f*f;
             let onward=sin(tilt)*(.0475*f+.0183*pow(f,1.53))+.0082*lo*f*f+.0041*sin(f*PI);
             let lateral=fan*(.0213*pow(f,1.186))+.0039*sin(f*PI)*cos(a);
             let p=fbase.clone().addScaledVector(e,L*onward).addScaledVector(Y,L*upward).addScaledVector(side,L*lateral);pts.push(p)
          }
          thread.stem(pts,R,R*.597,(t,i)=>grad(pistil?0xd61d2a:0xed1625,midnight?0xff88a7:0xff8470,.067+.496*t*t+.068*cos(i*2.399)),high?6:3);
          if(!rich)continue;
          let tip=pts[m];
          if(pistil){
             thread.globe(tip,.00034,.00051,.00033,0xff7760,high?8:4,high?4:2)
          }else{
             let along=side.clone().addScaledVector(Y,r(-.714,.746)).addScaledVector(e,r(-.671,.634)).normalize();
             for(let l=0;l<(high?2:1);l++){
                let shift=tip.clone().addScaledVector(e,high?(l?-.000173:.000186):0);
                thread.stem([shift.clone().addScaledVector(along,-L*.00128),shift.clone().addScaledVector(Y,L*.000188),shift.clone().addScaledVector(along,L*.00106)],t=>(high?.000219:.000368)*L*(.394+.615*sin(t*PI)),0,high&&l===1?0x7e2e28:0xe3a058,high?7:4)
             }
          }
       }
    }
 }
 umbel(main,1,6,3,-.349);
 function receding(p,k,a,quality){
    let h=V(p.x+r(-.029,.029),-.069,p.z+r(-.028,.028)),red=pick([0xe11221,0xc50c18,0xe91e2e,0xb00c18,0xff131f]),count=quality===0?6:5;
    if(quality===0){
       // A closed fluted calyx and a second crown break up the distant skyline.
       let first;
       for(let i=0;i<14;i++){
          let b=a+i*TAU/14,t=(i%2?.046:.069)*k,u=V(cos(b),.0,sin(b));
          let v=p.clone().addScaledVector(u,t);v.y+=k*(i%2?.032:.061)*r(.84,1.16);
          let ix=crowd.add(v,C(red,r(.695,1.24)));
          if(i===0)first=ix
       }
       let common=crowd.add(p,C(red,.236)),cap=crowd.add(p.clone().addScaledVector(Y,.051*k),C(red,.782));
       for(let i=0;i<14;i++){let j=first+(i+1)%14;crowd.idx.push(common,j,first+i,cap,first+i,j)}
       return
    }
    stalk.stem([h,p],.0037,.00286,0x3b4623,3);
    for(let j=0;j<count;j++){
       let b=a+j*TAU/count+r(-.122,.121),e=V(cos(b),0,sin(b)),u=V(-sin(b),0,cos(b)),scale=r(.923,1.207)*k;
       let q=p.clone().addScaledVector(e,.0183*scale).addScaledVector(Y,r(.009,.021)*scale);
       let base=C(red,r(.428,.786)),mid=C(red,r(.859,1.259)),tip=grad(red,midnight?0xff75a2:0xff7463,r(.08,.369));
       let l=crowd.add(p,base),m=crowd.add(q.clone().addScaledVector(u,-.00473*scale),base),n=crowd.add(q.clone().addScaledVector(u,.00478*scale),mid);
       crowd.idx.push(l,m,n);
       let num=quality===2?5:3;
       for(let i=0;i<num;i++){
          let phi=i*TAU/num,bent=e.clone().multiplyScalar(1+.571*sin(phi)).addScaledVector(u,cos(phi)*.932);
          let centre=q.clone().addScaledVector(bent,.0142*scale).addScaledVector(Y,(.0188-.0113*sin(phi))*scale);
          let end=q.clone().addScaledVector(bent,.0243*scale).addScaledVector(Y,(.0111-.0131*sin(phi))*scale);
          let first=crowd.add(centre.clone().addScaledVector(u,-.0062*scale),mid);
          crowd.add(centre.clone().addScaledVector(u,.0062*scale),tip);crowd.add(end,mid);
          crowd.idx.push(m,n,first,n,first+1,first,first,first+1,first+2);
          if(quality===2){
             let l=crowd.add(end.clone().addScaledVector(e,-.0063*scale).addScaledVector(Y,-.0087*scale),base);
             crowd.idx.push(first,l,first+2)
          }
       }
       for(let i=0;i<(quality===2?3:1);i++){
          let fan=i===0?r(-.38,.38):i===1?.819:-1,reach=q.clone().addScaledVector(e,r(.035,.06)*scale).addScaledVector(Y,r(.031,.061)*scale).addScaledVector(u,.0224*fan*scale);
          let midline=q.clone().lerp(reach,.528).addScaledVector(e,.0074*scale).addScaledVector(Y,-.007*scale);
          let start=quality===2?m:n,step=crowd.add(midline.clone().addScaledVector(u,.00108*scale),mid);
          crowd.add(midline.clone().addScaledVector(u,-.00108*scale),mid);
          crowd.add(reach,tip);
          crowd.idx.push(start,step,step+1,step,step+1,step+2)
       }
    }
 }
 K.seed(510535);
 for(let i=0,d=.89;d<22.14;i++){
    let spacing=d<5.566?.128:d<8.054?.144:.161+.189*ease(d,8.04,21.4),extent=d*.76+.276;
    for(let offset=-extent;offset<extent;offset+=spacing){
       let x=offset+spacing*(i%2?.59:0)+r(-.038,.038),z=-d+r(-.037,.041),toCentre=hypot(x,z+2.44);
       if(toCentre<.137||(z>-2.35&&abs(x)<.135&&z<-1.81))continue;
       if(!dream&&hypot(x*1.06,z+6.86)<.292)continue;
       let Hgt=.557+.026*noise(2.6*x,z*5.26)+r(-.046,.055),s=r(.864,1.182),a=r(0,TAU);
       let p=V(x,Hgt,z);
       if(toCentre<.438)umbel(p,s,5,2,a);
       else if(toCentre<.868||d<2.23&&abs(x)<.491)umbel(p,s,5,1,a);
       else if(d<3.337)receding(p,s,a,2);
       else if(d<7.57)receding(p,s,a,1);
       else receding(p,s*min(2.537,spacing*7.43),a,0);
    }
    d+=spacing
 }
 // A shorter second flush in the open ground between the long stalks.
 // Keep the one red crown and its filaments clear at the close focus.
 if(!mirror){
   K.seed(512447);
   for(let d=1.132;d<6.987;d+=.137){
      const width=.787*d+.196;
      for(let xx=-width;xx<width;xx+=.128){
         let x=xx+r(-.034,.031),z=-d+r(-.043,.041),sep=hypot(x,z+2.44);
         if(sep<.131||d<2.372&&d>1.832&&abs(x)<.149)continue;
         let band=noise(2.74*x,d*5.11),h=.476+.034*band+r(-.052,.046);
         if(d<2.631)h+=.118*ease(d,1.891,2.315)*(1-ease(d,2.419,2.631));
         const p=V(x,h,z),a=r(0,TAU),s=r(.827,1.139);
         if(sep<.314)umbel(p,s,5,1,a);else receding(p,s,a,d<3.12?2:1)
      }
   }
   for(const [x,h,z,s] of [[-.064,.57,-2.531,1.01],[.041,.572,-2.557,1.091],[.15,.591,-2.36,.976],[-.156,.612,-2.347,.92],[-.043,.534,-2.391,.883],[.098,.536,-2.451,.954],[.006,.598,-2.317,.956],[-.064,.577,-2.287,.912],[.094,.592,-2.302,.955],[-.021,.565,-2.233,.933],[.056,.492,-2.331,.951],[-.08,.543,-2.243,1.028]]){
      umbel(V(x,h,z),s,6,2,r(0,TAU))
   }
 }
 stalk.done();petals.done();thread.done();crowd.done();
 const speck=batch('花间的光斑与悬浮花粉',effect(M(0xffffff,'pollenSparks',.71),'driftingPollen',`
    float phase=herbP.x*9.3+herbP.z*2.16;
    transformed.x+=.054*sin(phase+herbTime*.886);
    transformed.y+=.038*cos(phase+herbTime*1.21)+.021*herbTime;
 `,`
    float a=pow(.5+.5*sin(herbTime*1.842+herbP.z*3.37+herbP.x*7.484),2.);
    outgoingLight=diffuseColor.rgb*(.581+3.591*a);
 `));
 for(let j=0;j<528;j++){
    let d=r(2.904,15.871),x=r(-.728,.728)*d,y=.57+r(-.087,.283),s=r(.0011,.0067);
    speck.globe(V(x,y,-d),s,s*.676,s,pick([0xff6860,0xffd3be,0xe4332d,0xc41527]),4,2)
 }
 if(midnight)for(let j=0;j<21;j++){
    let s=r(.003,.012);speck.globe(V(-.184+r(-.071,.226),r(.87,1.774),-6.388+r(-.17,.24)),s,s,s,0xf5472c,5,3)
 }
 speck.done();
 const widePos=V(0,1.361,0),wideAim=V(.003,1.087,-6.866),pedestal=V(.001,.715,-2.44);
 const headPos=V(.018,.805,-2.002),clipPos=V(-.018,.774,-2.041);
 H.pose=(p,t)=>{
    let q=ease(p),eye,look,focus,fov=43.4;
    if(mirror){
       eye=id===56?clipPos.clone().add(V(.0042*q,.0031*q,-.0047*q)):headPos.clone().lerp(clipPos,ease(p,0,.878));
       look=pedestal.clone();look.x+=.0012*sin(t*1.491);
       focus=eye.distanceTo(look);H.aperture=.0064
    }else if(dream){
       eye=V(-.135,1.143,-.682).lerp(widePos,q);look=V(-.019,.945,-3.884).lerp(wideAim,q);
       focus=mix(4.036,29.81,q);H.aperture=.00126
    }else{
       let s=id===36?p:1-p,l=ease(s);
       let a=l*l;
       eye=widePos.clone().lerp(id===36?headPos:clipPos,l);
       eye.x-=.061*sin(PI*l);
       let direction=wideAim.clone().sub(widePos).normalize().lerp(pedestal.clone().sub(id===36?headPos:clipPos).normalize(),ease(s,.12,.99));
       direction.y-=.028*sin(PI*l);
       look=eye.clone().addScaledVector(direction,mix(6.866,eye.distanceTo(pedestal),l));
       let transfer=ease(s,.383,.971);
       focus=mix(eye.distanceTo(wideAim),eye.distanceTo(pedestal),transfer);
       H.aperture=mix(.0013,.00574,a);
       if(id===46)focus+=9.416*ease(p,.812,1)
    }
    cam(eye.toArray(),look.toArray(),fov);H.focus=focus
 };
 H.views.push(['花序上方 · 反卷花被与六蕊',[.072,.919,-2.313],[.0,.716,-2.44],43],['侧看花葶与花梗',[-.282,.674,-2.167],[.0,.652,-2.44],39],['雾带与山谷',widePos.toArray(),wideAim.toArray(),43.4]);
 if(!dream)H.views.push(['玄岩断面',[.946,1.34,-5.274],[.021,1.032,-6.857],41])
}

function makeShot(T,H,K,id){
 const {r,pick,cam,hemi,sun,point,sky,fog,M,lit,G,B,ball,arc,pot,rod,ring,put,V,ease,mix}=K;
 const {sin,cos,PI,abs,min,max,pow,sqrt,exp,atan2,floor}=Math,TAU=PI*2,clamp=(v,a=0,b=1)=>max(a,min(b,v));
 const C=(x,f=1)=>new T.Color(x).multiplyScalar(f),blend=(x,y,t)=>new T.Color(x).lerp(new T.Color(y),clamp(t));
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>add(a,b,-1);
 const scl=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>scl(a,1/(Math.hypot(...a)||1));
 const lerp=(a,b,t)=>add(a,sub(b,a),t),gauss=(v,w)=>exp(-v*v/(w*w)),up=[0,1,0];
 function hash(i,j){let h=Math.imul(1619,i)+Math.imul(j,31337);h=Math.imul(h^h>>>14,0x85ebca6b);return ((h^h>>>13)>>>0)/4294967295}
 function noise(x,z){let i=floor(x),j=floor(z),v=x-i,u=z-j;v*=v*(3-2*v);u*=u*(3-2*u);return mix(mix(hash(i,j),hash(i+1,j),v),mix(hash(i,j+1),hash(i+1,j+1),v),u)}
 function fb(x,y){return .492*noise(x,y)+.264*noise(-x*1.348+y*1.55,x*1.55+y*1.348)+.153*noise(x*4.184,y*4.193)+.091*noise(x*9.37,-y*9.319)}
 // Indexed sculpture. The extra surfaces below are physical ridges, not painted camera-facing sheets.
 function batch(group,name,color=0xffffff,rough=.795,metal=0){
   const P=[],F=[],D=[],mat=M(color,name,rough,metal);mat.vertexColors=true;mat.side=T.DoubleSide;
   function v(p,c){let n=P.length/3;P.push(p[0],p[1],p[2]);if(!c?.isColor)c=C(c);D.push(c.r,c.g,c.b);return n}
   function tri(a,b,c,t){let i=v(a,t);v(b,t);v(c,t);F.push(i,i+1,i+2)}
   function quad(a,b,c,d,t){let i=v(a,t);v(b,t);v(c,t);v(d,t);F.push(i,i+1,i+2,i,i+2,i+3)}
   function surface(nx,ny,fn){
     let i=P.length/3;
     for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
       let [p,t]=fn(x/nx,y/ny,x,y),a=v(p,t);
       if(x&&y)F.push(a-nx-2,a-nx-1,a,a-nx-2,a,a-1)
     }
   }
   function wire(path,w,c,N=6){
     let q;
     surface(N,path.length-1,(u,t,i,k)=>{
       let p=path[k],n=unit(sub(path[min(k+1,path.length-1)],path[max(k-1,0)])),a=TAU*u;
       if(!i)q=unit(cross(n,q?cross(q,n):(abs(n[1])<.88?up:[0,0,1])));
       const o=add(scl(q,cos(a)),cross(n,q),sin(a));
       return [add(p,o,typeof w==='function'?w(t):w),c]
     })
   }
   function ell(p,s,c,U=8,J=4,h=[1,0,0],n=up,f=[0,0,1]){
     surface(U,J,(u,v)=>{
       const a=-u*TAU,b=(v-.5)*PI;
       return [add(add(add(p,h,s[0]*cos(a)*cos(b)),n,s[1]*sin(b)),f,s[2]*sin(a)*cos(b)),c]
     })
   }
   function finish(){
     if(!F.length)return;
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(D,3));
     geo.setIndex(F);geo.computeVertexNormals();geo.computeBoundingSphere();
     const o=put(group,geo,mat);o.name=name;P.length=F.length=D.length=0;return o
   }
   return {v,tri,quad,surface,wire,ell,finish,mat,F}
 }
 function weather(grp,name,base,roughness,frequency,amount){
   // Continuous ochre and oxide speckling in world space on the physical relief below.
   let g=batch(grp,name,base,roughness);
   const m=g.mat;
   m.customProgramCacheKey=()=>name;
   m.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 wPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwPos=(modelMatrix*vec4(position,1.)).xyz;');
     s.fragmentShader=`varying vec3 wPos;
      float hg(vec2 p){vec3 v=fract(p.xyx*vec3(.103,.113,.127));v+=dot(v,v.zxy+31.3);return fract((v.x+v.z)*v.y);}
      float nq(vec2 p){vec2 i=floor(p),t=fract(p);t=t*t*(3.-2.*t);return mix(mix(hg(i),hg(i+vec2(1,0)),t.x),mix(hg(i+vec2(0,1)),hg(i+vec2(1.)),t.x),t.y);}
      `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 grit=(wPos.xz+vec2(.321,-.795)*wPos.y)*${frequency.toFixed(3)};
      float dust=nq(grit)*.47+nq(grit*2.34)*.23+nq(grit*6.73)*.17+nq(grit*18.77)*.13;
      diffuseColor.rgb*=1.+${amount.toFixed(4)}*(dust-.475);
      diffuseColor.rgb+=.024*smoothstep(.59,.78,dust);
      `);
   };
   return g
 }
 function boulder(g,p,d,c,U=6,J=3,phase=r()*TAU){
   let fr=r(0,6),tor=r(-.28,.28),skew=r(-.3,.3);
   g.surface(U,J,(u,v,i,j)=>{
     let a=TAU*u+phase,b=(v-.5)*PI,h=sin(b),rr=cos(b)*(.73+.47*noise(cos(a)*2+fr,h*2+sin(a))),x=rr*cos(a),z=-rr*sin(a);
     return [[p[0]+(x+h*skew)*d[0],p[1]+d[1]*(h+tor*x+.15*z),p[2]+d[2]*z],C(c,.66+.34*v+.24*noise(3*x,3*z+4*h))]
   })
 }

 const tau={value:0};H.motion.push(t=>{tau.value=t});
 const bare=id===18,sea=id===19,lab=id===20,rows=id===21||id===22,field=id===23,close=id===24||id===25||id===54;
 const daylight=(warm=0xffefe3)=>{hemi(0xc5dffb,0xe2b58d,1.62);sun(warm,2.35,[-7,7.2,4],[0,0,-4],6.3);H.shadow=true};
 if(bare||rows||field){
   K.seed(427101);
   sky(0x144489,field?0xa3cdfb:0xc2dbfc,0xf5dbb6,field?.16:.46);
   fog(bare?0xf4dec2:field?0xffed8b:id===22?0xc9dd88:0xffdb97,bare?5.1:field?3.9:rows?4.7:5,field?16.54:id===22?25.8:bare?81:43.3);
   daylight();H.exposure=bare?1.11:field?1.19:1.01;H.bloom=field?.247:.118;
   let terrain=H.group(bare?'风蚀沙脊':'播种地 · 垄背与沟壑'), earth=weather(terrain,bare?'风纹':'翻土',0xffffff,.93,bare?6.3:16.5,bare?.287:1.04);
   const row=.602;
   function ground(x,d){
     if(bare){
       const spine=x-.254*d+.143*fb(x,d);
       let roll=.036*sin(.877*x+1.322*d)+.137*cos(.64*x-.43*d+.57*sin(d*.392))-.13;
       let crest=.42*gauss(d-5.75-.95*cos(x*.93),1.15)*(.48+.48*noise(.87*x,1.608*d));
       let drift=.415*gauss(d-10.+2.7*sin(.57*x),3);
       let dune=.74*sin(x*.131+.314*d+.11*sin(.084*d))+.385*cos(d*.167-x*.256);
       return .101*spine*gauss(d-2,1.9)+roll*.532-.52*ease(d,2.,5.4)+crest+drift+dune*ease(d,5,18)
          +.009*sin(34*x+2.3*sin(d*1.313)+8*fb(x,d))*gauss(d-2,1.1)+.055*(fb(x*2.36,d*2.48)-.38)
     }
     const line=(x-.036-.009*sin(d*1.34+.42*x))*(TAU/row),flank=.5+.5*cos(line);
     return -.072+.092*pow(flank,2.5)+.019*flank+.065*(fb(x*13,d*11)-.48)+.026*(noise(x*54,d*62)-.48)+.057*(noise(.807*x,.885*d)-.44)
   }
   const step=bare?259:(field?172:298);
   earth.surface(step,bare?228:field?216:313,(u,v)=>{
     const d=bare?.217+4*v+33*v**3+120*v**10:.233+5*v+16*v**3+88*v**9;
     const x=(u-.5)*(bare?5.6+2.04*d:2.87+1.85*d);
     const y=ground(x,d),l=fb(1.97*x,2.1*d),tone=fb(x*.32,d*.51);
     const wind=sin(d*26.93+1.7*sin(x*8.03)+20*fb(x*.564,d*.41));
     let c=bare?blend(0xd89451,0xffdf96,.523+.162*wind*sin(x*7.)*gauss(d-3.88,2.35)+(tone-.45)*.67+(l-.53)*.42+.133*ease(d,1.4,4.3))
       :blend(id===21?0xb8793d:0x553219,id===21?0xfed588:0xa86a39,.31+(y+.027)*3.81+.37*l+.42*(tone-.42));
     if(!bare)c.multiplyScalar(.91+.205*hash(floor(x*37),floor(d*64)));
     return [[x,y,-d],c]
   });
   earth.finish();
   let clods=batch(H.group(bare?'黄沙中的孤石与砾带':'泥块与砂砾'),'砾石');
   let palette=bare?[0xf7d692,0xe8b367,0xd6a660,0xffdb94,0xe1c28d]:id===21?[0xc7874b,0xd69554,0xad6b37,0xd9a25b,0x9e703b,0xefbb6e]:[0x7c5127,0x683c21,0x986435,0xa0612e];
   if(bare){
     // Main limestone fragment near the right edge, surrounded by spall.
     for(let [dx,dz,h,b,w] of [[.03,.028,.186,.142,.153],[-.062,.005,.116,.136,.131],[-.141,-.014,.078,.123,.095],[.063,-.048,.108,.101,.122]]){
       let x=1.436+dx,d=2.46+dz;
       boulder(clods,[x,ground(x,d)+h*.138,-d],[b,h,w],pick([0xd3b584,0xd0ba80,0xf1d497,0xcba96e]),18,10,.132)
     }
     for(let i=0;i<92;i++){
       let x=1.354+r(-.23,.248),d=2.399+r(-.213,.231),v=r(.014,.044);
       boulder(clods,[x,ground(x,d)-v*.133,-d],[v,v*.638,v*.809],pick(palette))
     }
   }
   const n=bare?4416:id===21?8929:field?702:1985;
   for(let i=0;i<n;i++){
     let d=bare?r(1.165,16.38):1.11+pow(r(),1.88)*10.55,x=r(-.9,.9)*d,scale=r(.38,1.14);
     if(bare){
       let a=i%5;
       if(a<2){x=r(-1.83,-.18);d=2.044+.626*(x+1.604)+r(-.16,.17)}
       else if(a===2){x=r(-4,3.184);d=5.947+.81*cos(x*.866)+r(-.43,.61)}
       else if(a===3){x=r(2.118,10.2);d=5.215+.894*abs(x-4.07)+r(-.467,.215)}
       else if(d<3.64)continue
     }else if(r()<.52){x=Math.round(x/row)*row+r(-.173,.189)}
     let size=bare?.005+r()**3*.044:mix(.005,.045,pow(r(),1.98));
     let y=ground(x,d)-size*.14;
     boulder(clods,[x,y,-d],[size*1.26,size*scale,size*.86],pick(palette),5,3)
   }
   clods.finish();
   if(bare||id===21){
     let veils=H.group('掠地的薄尘');veils.userData.dynamic=true;
     let dust=batch(veils,'沙尘');dust.mat.transparent=true;dust.mat.opacity=.185;dust.mat.depthWrite=false;
     for(let i=0;i<249;i++){
       let x=r(-6,8),d=r(3.7,10.6),y=ground(x,d)+r(.047,.77),s=r(.002,.013);
       dust.ell([x,y,-d],[s*2.05,s*.68,s*.96],0xffe594,5,3)
     }
     dust.finish();
     H.motion.push(t=>{veils.position.x=-t*.403;veils.position.y=.066*sin(t*2)});
   }
   if(bare){
      H.pose=p=>{
        let q=ease(p);cam([-.147*q,.785+.053*q,-.77*q],[-.628*q,.730+.21*ease(p,.5,1),-6.5],47.6);
        H.focus=2.61+q*3.4
      };H.aperture=.00131;
      H.views.push(['孤石',[.608,.419,-1.783],[1.427,.093,-2.46],36],['风蚀脊',[-3.2,.52,-1.038],[.42,.12,-7.026],49])
   }
   if(rows){
      H.pose=()=>{cam([0,1.038,0],[0,.969,-9.6],47.6);H.focus=id===22?2.31:3.45};H.aperture=.00103;
      H.views.push(['沿垄观察',[.39,.55,.08],[.032,.36,-2.37],45],['垄间俯看',[-.54,2.7,-.149],[.018,.112,-2.121],52])
   }
   if(field||id===22)plantRows(row,ground);
   return
 }

 // Helianthus annuus: curved rays, upturned peripheral florets and a shallow concave seed spiral.
 function head(g,o,n,R,lod,variant,stalk){
   const Hx=unit(cross(up,n)),Hy=unit(cross(n,Hx));
   const local=(x,y,z)=>add(add(add(o,Hx,x*R),Hy,y*R),n,z*R);
   const pol=(a,s,h)=>local(s*cos(a),s*sin(a),h);
   let hero=lod===0,near=lod<=1,mid=lod<=2;
   let cap=hero?87:near?19:mid?11:7;
   if(lod>=4){
     let m=lod===4?11:9;
     const center=add(o,n,R*.07),back=add(o,n,-R*.18);
     for(let i=0;i<m;i++){
       const a=i*TAU/m,b=(i+1)*TAU/m;
       let A=pol(a,.45,.044),B=pol(b,.45,.044),C0=pol(a,.846,-.038+.09*sin(a*5)),D0=pol(b,.846,-.038+.09*sin(b*5));
       g.tri(center,A,B,C(0xe58c23,variant));
       g.tri(A,pol(.5*(a+b),1.041,-.036),B,C(0xffdd33,variant));
       g.tri(back,D0,C0,C(0xefbc15,variant))
     }
     return
   }
   const cOuter=hero?0x612d0a:0x9b511b,cInner=hero?0x3c1d0a:0x723c18;
   g.surface(cap,hero?18:near?4:2,(u,t)=>{
     let a=-TAU*u,s=.454*t,h=.018+.103*(1-t*t)-.021*exp(-t*t*7.5);
     return [pol(a,s,h),blend(cInner,cOuter,t).multiplyScalar(variant*(.96+.133*sin(t*77)))]
   });
   if(near){
     g.surface(cap,hero?12:3,(u,t)=>{
       let a=u*TAU,s=.453*cos(t*PI/2),z=.02-.203*sin(.5*t*PI);
       return [pol(a,s,z),blend(0x798128,0x375020,t)]
     });
     let count=hero?39:13;
     for(let i=0;i<count;i++){
       let a=i*2.399963,length=r(.448,.672);
       g.surface(hero?6:2,hero?11:2,(u,t)=>{
         let w=(u-.5)*2;
         return [pol(a+.166*w*(.03+sin(PI*t)**.58),.175+t*(length-.175),-.166+.121*t-.064*w*w*sin(PI*t)-.063*t**4),blend(0x47601a,0x95a939,t)]
       })
     }
   }
   let bladeCount=[54,30,25,19][lod],colorSeed=r(.0,1.);
   for(let i=0;i<bladeCount;i++){
     let a=TAU*i/bladeCount+r(-.027,.027),crowd=(i%2===1),start=.342,tip=r(.903,1.091)*(crowd?.923:1),
         spread=TAU/bladeCount*r(.745,1.16)*(hero?1.46:1),skew=r(-.131,.162),curl=r(-.166,.216),flop=r(-.186,.13),twist=r(-.124,.124);
     let lo=blend(0xd37c07,0xe8a109,colorSeed),hi=blend(0xffce12,0xffef49,r(.3,1)),
         tipLight=blend(0xffde32,0xfff9a3,r()**2),w0=variant*r(.87,1.15);
     g.surface(hero?12:near?4:mid?2:2,hero?21:near?5:mid?3:2,(u,t)=>{
       const w=u*2-1,ab=abs(w);
       let angle=a+skew*t*t+w*spread*(.09+pow(sin(PI*t),.587))*(1.224-.535*t);
       const r0=mix(start,tip,t)+t**9*.017*(cos(3*PI*w)-1);
       let h=-.044+(crowd?-.043:.002)+.064*sin(t*PI)+curl*t*t+flop*t**4+(.07-.03*t)*w*w*sin(PI*t)+w*twist*t*sin(PI*t);
       h+=.014*cos(3.47*PI*w)*sin(PI*t)+.027*max(0,-sin(a))*sin(t*PI);
       let c=blend(lo,hi,ease(t,.025,.47)).lerp(tipLight,.84*t*t);
       let strand=.038*cos(w*17)+.02*cos(w*47);
       c.multiplyScalar(w0*(.83+.22*t+.096*ab+strand+.19*gauss(a-2.476,1.266)));
       return [pol(angle,r0,h),c]
     });
     if(hero){
       let path=[];
       for(let j=0;j<=6;j++){
         const x=j/6;
         path.push(pol(a+skew*x*x,mix(.346,tip,x),-.044+(crowd?-.043:.002)+.078*sin(x*PI)+curl*x*x+flop*x**4+.027*max(0,-sin(a))*sin(x*PI)))
       }
       g.wire(path,t=>R*.0034*(1-.86*t),0xffdd52,4)
     }
   }
   if(lod<=1){
     let kernels=hero?1537:89;
     for(let i=0;i<kernels;i++){
       let a=i*2.39996322972865+.071,t=sqrt((i+.35)/kernels),s=.437*t;
       let color=blend(0x3f1a09,0x824411,t).lerp(C(0xb57614),ease(t,.8,1)*.419).multiplyScalar(r(.726,1.248));
       const h=.018+.103*(1-t*t)-.021*exp(-t*t*7.5)+.006;
       let q=pol(a,s,h),radial=unit(add(scl(Hx,cos(a)),Hy,sin(a))),
          tangent=unit(cross(n,radial)),axis=unit(add(n,radial,.37*t)),top=unit(cross(axis,radial)),w=R*(hero?.01045:.039)*r(.83,1.10);
       g.ell(q,[w*1.04,w*.937,1.86*w],color,hero?7:4,hero?4:2,radial,tangent,axis);
       if(hero&&t>.27){
         const yellow=blend(0xbe720f,0xffe666,ease(t,.25,.95)).multiplyScalar(r(.9,1.2));
         let center=add(q,axis,w*1.85);
         g.ell(center,[w*.595,w*.64,w*.584],r()<.72?yellow:C(0x783d14),5,3,radial,tangent,axis);
         if(t>.641){
           let height=r(1.68,2.776);
           for(let l=0;l<4;l++){
             let c=l*PI/2+.71,d=add(scl(radial,cos(c)),tangent,sin(c)),end=add(add(center,axis,w*height),d,w*.803);
             g.tri(add(center,d,-.37*w),add(center,d,.41*w),end,yellow)
           }
           if(i%3===0)g.ell(add(center,axis,w*height),[w*.38,w*.39,w*.663],0xffdc58,5,3,radial,tangent,axis)
         }
       }
     }
     if(hero){
       for(let i=0;i<436;i++){
         const a=i*2.399963,s=r(.433,.462);
         const p=pol(a,s,.036),q=pol(a,s+r(.02,.035),r(.054,.102));
         g.wire([p,q],t=>R*(.0061-.0047*t),pick([0x853b0e,0xac4d0d,0xec9221,0xffc323]),4)
       }
     }
   }
 }
 // Heart-shaped leaf, serrated edge and a recessed vein. The two sides share a rolled midline.
 function leaf(g,p,a,len,wide,rise,color,lod=1,arc=.21){
   const f=[cos(a),0,sin(a)],right=[-sin(a),0,cos(a)],warp=r(-.192,.223),curl=r(.103,.228),phase=r()*TAU;
   function at(t,w,offset=0){
     let lobes=pow(sin(PI*t),.681)*(1.25-.63*t),width=wide*lobes*(1.+.031*sin(136*t+phase));
     let long=len*(t-w*w*.154*lobes*(1.-t)**1.82),rolled=abs(w)**1.72*width*(.206+.106*sin(t*6.+phase));
     let q=add(add(p,f,long),right,w*width+warp*t*t*len);
     q[1]+=rise*t+arc*len*sin(PI*t)+rolled+.017*len*abs(w)*sin(18*t+phase)+offset;
     return q
   }
   if(lod>3){
     const l=at(.421,-1),u=at(.44,.84),tip=at(.998,0),c=at(.446,0);
     g.tri(p,l,c,color);g.tri(l,tip,c,color);g.tri(p,c,u,C(color,.78));g.tri(u,c,tip,C(color,.758));return
   }
   g.surface([54,13,6,3][lod],[12,4,2,2][lod],(t,v)=>{
     let w=v*2-1,c=C(color,.711+.132*w+.182*t+.144*abs(w));
     c.multiplyScalar(.988+.082*sin(20*t+phase*w)+.09*hash(floor(t*47),floor(v*34)));
     return [at(t,w),c]
   });
   if(lod<2){
     const n=lod===0?23:7,line=Array.from({length:n+1},(_,i)=>at(i/n,0,.0012));
     g.wire(line,t=>len*(.0077-.00656*t),blend(color,0xd8ec78,.501),lod===0?6:4);
     if(!lod){
       for(let i=1;i<=9;i++)for(let a of [-1,1]){
         let start=i*.078,end=start+.142*(1.-start);
         let branch=Array.from({length:9},(_,k)=>at(mix(start,end,(k/8)**1.36),a*k/8*.927,.001));
         g.wire(branch,t=>len*(.0037-.00308*t),blend(color,0xc0dd72,.464),4)
       }
     }
   }
 }

 function wave(g,amount,green=false){
   g.mat.customProgramCacheKey=()=>g.mat.name+' | breeze';
   g.mat.onBeforeCompile=s=>{
     s.uniforms.pollenTime=tau;
     s.vertexShader='uniform float pollenTime;varying vec3 vineP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       vineP=position;
       float rhythm=sin(position.x*2.84+position.z*.82-pollenTime*2.81)+.284*sin(position.z*2.1+pollenTime*5.18);
       float shoot=pow(max(.0,position.y),1.77)*${amount.toFixed(6)};
       transformed.x+=rhythm*shoot;
       transformed.y-=shoot*(rhythm*.26+.219);
       transformed.z+=shoot*.3*sin(pollenTime*2.31+position.z);
     `);
     s.fragmentShader='varying vec3 vineP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`float leafSide=step(diffuseColor.r*1.169,diffuseColor.g);
       float sunveil=${green?".39+.28":".241+.318"}*max(.0,normal.y);
       outgoingLight+=diffuseColor.rgb*(.27+leafSide*sunveil);
       outgoingLight+=vec3(.012,.023,.006)*leafSide;
       ${green?'outgoingLight*=.63+.56*clamp(vineP.y*1.17,.0,1.);':'outgoingLight+=vec3(.12,.065,.004)*step(.28,diffuseColor.r);'}
       #include <opaque_fragment>`)
   }
 }
 function plantRows(row,ground){
   K.seed(447108);
   let green=!field,bank=H.group(green?'绿苗 · 先叶后花':'日轮 · 延伸的花田');
   const near=batch(bank,'茎叶近景'),far=batch(bank,'延向天际的叶海'),petals=batch(H.group('向阳的金色'), '群生向日葵');
   wave(near,green?.084:.011,green);wave(far,green?.084:.011,green);wave(petals,.011,false);
   if(field)row=.429;
   const spacing=green?.443:.371;
   for(let q=0;q< (green?43:56);q++){
     const depth=.291+q*spacing;
     let cols=Math.floor((.83*depth+.53)/row);
     for(let j=-cols;j<=cols;j++){
       let x=row*j+.036+r(-.081,.081),d=depth+r(-.131,.131);
       if(!green&&j===0&&d<2.41)continue;
       if(d>14&&r()<.22)continue;
       let lod=d<(green?2.56:3.432)?1:d<4.91?2:d<8.75?3:d<13?4:5;
       let y=ground(x,d)-.041,h=green?r(.619,.881):r(1.373,1.829);
       let spread=r(-.125,.128),zTilt=r(-.114,.123),bank0=lod<=2?near:far;
       let stalk=t=>[x+spread*t*t,y+h*t,-d+zTilt*t*t];
       let leafCount=[0,9,8,6,4,2][lod],phi=r()*TAU;
       if(lod<=3){
         let path=Array.from({length:lod===1?6:4},(_,k)=>stalk(k/(lod===1?5:3)));
         bank0.wire(path,t=>green?.011-t*.006:.014-t*.005,green?0x6d9733:0x667b28,lod===1?7:5)
       }else{
         let a=stalk(.201),b=stalk(1);
         bank0.quad(add(a,[.018,0,0]),add(b,[.011,0,0]),add(b,[-.011,0,0]),add(a,[-.018,0,0]),0x73892b)
       }
       for(let k=0;k<leafCount;k++){
         let a=phi+k*2.39996,t=(lod>=4?.551:.126)+k/(leafCount-1)*(lod>=4?.327:green?.821:.693);
         let len=(green?.196:.268)*r(.774,1.192)*(1-.20*t),lColor=green?blend(0x315f1b,0x85c133,t*.772+r(-.161,.254)):blend(0x263f14,0x9bac2e,t*.77+r(-.07,.29));
         let stem=stalk(t),root=add(stem,[cos(a)*.059,.038,sin(a)*.059],lod<=2?1:0);
         if(lod<=2)bank0.wire([stem,root],s=>.0054-.0028*s,0x7c9d31,4);
         leaf(bank0,root,a,len,len*r(.318,.469),len*r(-.321,.321)+t*.067,lColor,lod)
       }
       const top=stalk(1);
       if(green&&lod<=2){
         for(let k=0;k<4;k++)leaf(bank0,top,phi+k*2.4,r(.048,.116),.026,r(.031,.088),0xb0d64a,2);
       }
       if(!green){
         const az=r(-.91,1.025);
         head(petals,top,unit([sin(az),r(.102,.61),cos(az)]),r(.113,.135),lod,r(.851,1.12))
       }
     }
   }
   near.finish();far.finish();petals.finish();
   if(field){
     H.pose=p=>{
       let s=ease(p),h=2.194-.275*s,z=-.968*s;
       cam([-.039+.084*s,h,z],[.157*s,h-.901+.194*s,z-5.404],46.6);
       H.focus=2.733-s*1.147
     };H.aperture=.00371;
     H.views.push(['垄间花头',[-.003,1.496,-.32],[-.557,1.711,-1.613],51.6],['花田上空',[1.82,4.34,.158],[.07,1.351,-4.89],54]);
   }
 }
 if(close){
   K.seed(308);sky(0x163a83,0xd9f0ff,0xa3c5e7,.318);fog(0xd6e6ff,2.7,14.3);
   const o=[0,1.693,0],n=unit([-.234,.122,.96]),R=.126;
   let stalks=batch(H.group('主茎 · 叶脉与锯齿'),'向日葵 · 茎'),crown=batch(H.group('向日葵 · 花被与筒状花'),'金色头状花序',0xffffff,.773);
   let path=[[.053,-.025,-.102],[.044,.592,-.061],[.031,1.277,-.043],[.021,1.49,-.024],[.018,1.587,-.021],[.014,1.649,-.023],[.008,1.68,-.026],[0,1.69,0]];
   let spline=new T.CatmullRomCurve3(path.map(p=>V(...p))),axis=spline.getPoints(124).map(v=>v.toArray());
   stalks.wire(axis,t=>.0111-.0053*t+.0043*ease(t,.968,1),0x7d9e30,17);
   for(let i=0;i<723;i++){
      let a=r()*TAU,t=r(.62,.954),p=axis[floor(t*(axis.length-1))],s=.0111-.0053*t,b=add(p,[cos(a),0,sin(a)],s);
      stalks.tri(b,add(b,[.00024,.00009,.00022]),add(b,[cos(a)*.00187,.00098,sin(a)*.00187]),0xc3cb6b)
   }
   for(let [h,a,len,d,tilt,c] of [[1.55,.069,.182,.024,.041,0x527e22],[1.503,2.88,.195,.019,.034,0x86b944],[1.462,-.35,.214,.046,.071,0x497726],[1.427,1.043,.16,.023,.044,0x86ae33],[1.359,3.28,.211,.081,.063,0x518e35],[1.221,-2.16,.241,.083,.049,0x547922],[1.583,-1.61,.122,.022,.029,0x77952e],[1.571,3.898,.163,.032,.04,0x77a832],[1.253,.386,.193,.037,.045,0x5d8625],[1.17,2.415,.216,.086,.054,0x588431]]){
     // The upper leaves sweep sideways below the disc in the low-angle plate.
      if(id===24){
        if(h>1.4)h-=.043;
        if(h>1.345){tilt=.012;len*=.878;a-=.327*sin(a*1.933)}
        if(a>0&&a<1.8)a=-.18;
      }
      let base=[.019+(1.559-h)*.064,h,-.026],q=add(base,[d*cos(a),id===24?.013:.022,d*sin(a)]),root=add(q,[cos(a)*(id===24?.04:.048),id===24?.024:.031,sin(a)*(id===24?.04:.048)]);
     stalks.wire([base,q,root],s=>.0034-.0015*s,0x769f3a,9);
     leaf(stalks,root,a,len,len*r(.36,.462),tilt,c,0,.107)
   }
   head(crown,o,n,R,0,1);wave(crown,.00125);wave(stalks,.00125);
   stalks.finish();crown.finish();
   hemi(0xfff7bf,0xa3c384,1.64);
   sun(0xffeca3,2.962,[-.419,2.15,-.374],o,.46);H.shadow=true;
   point(0xffcf66,.094,.681,[-.159,1.606,.197]);
   point(0xc5e7fc,.041,.63,[.156,1.43,.045]);
   H.bloom=.256;H.exposure=1.014;H.near=.006;
   const shot=id===24;
   H.pose=p=>{
      let k=ease(p),t=shot?k:1;
      let D=shot?.445-.072*t:id===25?.347-.073*k:.326-.021*k;
      let az=.058-.145*t-(shot?0:.04*k),elev=shot?.729+.054*t:.874;
      const off=shot?-.004-(t*.019):-.023;
      let from=add(o,[cos(elev)*sin(az),-sin(elev),cos(elev)*cos(az)],D);
      let aim=[shot?.012*(1.-t):0,o[1]+cos(elev)*off,sin(elev)*off];
      cam(from,aim,46);H.focus=D-.005;
   };
   H.aperture=.00365;
   H.views.push(['籽粒螺旋',[-.041,1.693,.148],o,43],['舌状花与苞片',[.19,1.558,-.008],o,48],['向阳的一面',[.147,1.584,.56],[.012,1.541,0],48]);
   return
 }

 if(sea){
   K.seed(302);sky(0x0144d6,0x4cb1ff,0x87d6fe,.017);fog(0xa7caff,14.2,108);
   hemi(0x82aeef,0x809ddc,1.713);sun(0xe2faff,3.02,[-9,13,-21],[1,0,-11],22);H.shadow=true;
   point(0x9af8ff,8.34,19,[-2,1.12,-12]);H.exposure=1.166;H.bloom=.205;H.far=310;
   const hull=H.group('船壳 · 露出浅水的断面'),framing=H.group('龙骨 · 肋骨 · 甲板缘'),rig=H.group('倾斜的上层建筑');
   const steel=M(0x383947,'氧化钢',.67,.279),bone=M(0x686b71,'船肋',.672,.334),
     rust=M(0x6e443a,'氧化铁',.953,.19),dark=M(0x181e27,'深处',.741,.11),
     salt=M(0xabb1bd,'盐蚀',.7,.174),iron=M(0x3a4a5e,'铁栏',.451,.443);
   const pl=weather(hull,'风化钢板',0xffffff,.836,1.7,1.33),riv=batch(framing,'铆接与板筋',0xffffff,.624,.183);
   function curve(u,v,side=1,off=0){
     // Axial camber, narrowing prow and turn of the bilge.
     const W=.093+2.331*(1.-exp(-6.01*u))*(.871+.158*u),x=-.633+u*14.67,z=-25.344-u*16.52;
     let breadth=W*(.24+.76*sin((v*.921+.179)*1.535))+off;
     return [x+side*breadth*.749+(1.-v)*2.02,
             -1.83-1.12*u+v*8.25+.209*u*u+.4*exp(-u*15)-.284*side*u,
             z+side*breadth*.664-(1.-v)*.306]
   }
   const holes=(u,v)=>(u<.132&&(v<.386+.122*noise(u*42,v*29)||v<.684&&noise(u*45,v*16)<.421))||
     (Math.hypot((u-.608)/.19,(v-.211)/.293)<.827+.46*noise(u*22,v*18))||
     (u>.85&&noise(u*43,v*11)<.14&&v<.736);
   let palette=[0x5a5357,0x585562,0x6e6565,0x68606b,0x635e62];
   for(let side of [-1,1]){
     for(let i=0;i<46;i++)for(let j=0;j<23;j++){
       const a=i/46,b=(i+1)/46,s=j/23,t=(j+1)/23;
       if(holes((a+b)*.5,(s+t)*.5))continue;
       let A=curve(a,s,side),U=curve(b,s,side),Z=curve(b,t,side),W=curve(a,t,side);
       const c=blend(s>.31?pick(palette):0x795544,0x2e3745,ease(s,.59,.94)).multiplyScalar(.58+.516*noise(a*8,s*11));
       pl.quad(A,U,Z,W,c);
       if(holes(a-.003,s+.02)||i===0){
         pl.quad(A,W,curve(a,t,side,-.137),curve(a,s,side,-.137),0x382d32);
         if(r()<.39)pl.tri(A,W,add(W,[r(-.49,.11),r(-.46,.24),r(-.53,.14)]),0x7c5347)
       }
       if(holes(b+.003,s+.02))pl.quad(U,Z,curve(b,t,side,-.14),curve(b,s,side,-.14),0x402f33);
       if(holes(a+.01,s-.003)||j===0)pl.quad(A,U,curve(b,s,side,-.148),curve(a,s,side,-.148),0x31232a);
       if(holes(a+.01,t+.003))pl.quad(W,Z,curve(b,t,side,-.148),curve(a,t,side,-.148),0x593437);
       if(j%3===1)riv.wire([A,U],.012,0x47404b,5);
       if(i%5===1)riv.wire([A,W],.011,0x3c3545,5);
       if(side===1&&j%3===1)for(let k=0;k<4;k++)riv.ell(curve(a+(b-a)*(k+.52)/4,s,side,.025),[.023,.022,.026],0x95929a,5,3)
     }
     for(let j=0;j<25;j++){
       let u=j/24;
       for(let i=0;i<15;i++){
         let v=i/15;
         if(holes(u,v)&&r()<.756)continue;
         let a=curve(u,v,side,-.186),b=curve(u,v+.067,side,-.186);
         rod(framing,pick([steel,bone,rust]),a,b,.111,.088,6)
       }
       if(j%4===0)rod(framing,steel,curve(u,.935,-1),curve(u,.935,1),.124,.124,6)
     }
     for(let v of [.675,.888,.987]){
       let points=[];
       for(let i=0;i<=35;i++)points.push(curve(i/35,v,side,.066));
       arc(framing,v>.966?bone:steel,points,v>.989?.12:.056,47,6)
     }
     for(let j=1;j<42;j++){
       let u=j/43;
       if(u>.085&&u<.746&&r()<.852){
         let A=curve(u,.827,side,.061);
         ball(framing,dark,...A,.103,.087,.079,9);
         let t=ring(framing,rust,...A,.104,.014,13);t.rotation.x=PI*.528;t.rotation.y=.719
       }
       if(u<.1||u>.749)continue;
       let a=curve(u,.993,side),h=add(a,[.091,.34,.016]);
       rod(framing,bone,a,h,.014,.014,5);
       if(j>5)rod(framing,steel,h,add(curve(u-1/43,.993,side),[.091,.34,.016]),.022,.018,6)
     }
   }
   for(let i=0;i<34;i++){
     let u=i/34,v=(i+1)/34;
     if(i>22&&r()<.26)continue;
     pl.quad(curve(u,1,-1),curve(v,1,-1),curve(v,1,1),curve(u,1,1),0x5d565b)
   }
   for(let i=0;i<13;i++){
     let a=curve(i/16,.12,-1),b=curve(i/16,.122,1);
     rod(framing,rust,a,b,.109,.109,6)
   }
   for(let i=0;i<3;i++){
     let u=.043+.036*i;
     pl.quad(curve(u,.863,1,.055),curve(u,.933,1,.055),curve(u+.027,.928,1,.055),curve(u+.027,.866,1,.055),0x111825)
   }
   pl.finish();riv.finish();
   const upper=G(rig,9.42,5.482,-37.561,.848);upper.rotation.order='YXZ';upper.rotation.z=-.088;
   B(upper,steel,0,.31,0,3.721,.706,2.948);B(upper,iron,0,.99,.117,2.817,.704,2.141);
   for(let j=-4;j<=4;j++)B(upper,dark,j*.291,1.061,1.206,.229,.384,.073);
   for(let k=0;k<3;k++)B(upper,bone,0,.65+k*.398,.169,2.891,.057,2.258);
   B(upper,bone,.18,1.43,.059,3.214,.135,2.591);
   for(let j of [-1,1]){
     let q=[.927*j,1.419,-.23];rod(upper,steel,q,add(q,[.35,1.4,.27]),.082,.045);
     rod(upper,bone,add(q,[-.08,1.21,.25]),add(q,[.59,1.13,.28]),.044)
   }
   rod(upper,steel,[1.144,1.41,.48],[1.507,3.026,.47],.049,.029);
   ring(upper,steel,1.507,3.026,.47,.125,.027,14).rotation.x=PI/2;
   for(let j=0;j<15;j++){
     let p=curve(r(.19,.96),r(.102,.39),1,.42);
     rod(rig,steel,p,add(p,[r(-1.26,1.119),r(1.18,3.456),r(-.6,.8)]),r(.087,.17),r(.057,.13),8)
   }
   // The causeway arcs away behind the wreck; sections drop out towards the right.
   const bridge=H.group('退向雾里的高架桥'),cement=M(0xc6d8dc,'盐霜水泥',.884),wh=M(0xe6eee9,'崩口');
   const road=t=>[t,2.99-.00053*(t+37)**2,-53-.0039*(t+38)**2];
   for(let j=-14;j<9;j++){
     let a=road(j*9),b=road((j+1)*9);if(a[1]<-.4)continue;
     rod(bridge,cement,add(a,[0,-5,0]),a,.254,.212,9);
     rod(bridge,cement,a,b,.235,.232,6);
     for(let h of [.402,.537])rod(bridge,wh,add(a,[0,h,0]),add(b,[0,h,0]),.033);
     for(let k=0;k<6;k++)rod(bridge,wh,lerp(a,b,k/6),add(lerp(a,b,k/6),[0,.54,0]),.035,.034,6)
   }

   const deck=H.group('残台 · 塌陷的登岸阶'),rubble=weather(H.group('浸在盐水里的水泥与锈岩'),'石灰白斑',0xffffff,.902,3.52,.835);
   const beam=(g,m,a,b,w,d)=>{let k=sub(b,a);let q=B(g,m,...lerp(a,b,.5),w,Math.hypot(...k),d);q.quaternion.setFromUnitVectors(V(0,1,0),V(...unit(k)));return q};
   const oxid=M(0x6b878e,'斑锈',.738),broken=M(0xb2c8d3,'裂口',.863);
   let pier=G(deck,-2.04,0,-11.592,.107);
   for(let i=0;i<17;i++){
     let z=-.71*i;
     if(i===6||i===13)continue;
     let y=-.096-.0094*i+r(-.048,.069);
     let off=r(-.16,.35);
     B(pier,cement,off,y,z,7.19-r(0,.824),.48,.688).rotation.z=r(-.047,.036);
     for(let j of [-1,1]){
       let x=3.383*j;
       B(pier,oxid,x,y-.37,z,.376,.745,.614);
       let h=r(.41,1.314);
       if(r()>.68)beam(pier,broken,[x,y-.311,z],[x+r(-.27,.36),y+h,z+r(-.294,.39)],.286,.34);
       rod(pier,iron,[x-.038,.041,z],[x-.062,.626,z+.036],.023,.019)
     }
   }
   for(let i=0;i<14;i++){
     let a=r(-1.37,.06),R=3.346,j=a+r(.096,.301);
     const A=[-2.84+R*cos(a),-.398,-12.47+R*sin(a)],C0=[-2.84+R*cos(j),-.398,-12.47+R*sin(j)];
     beam(deck,cement,A,C0,.243,.83);
     beam(deck,cement,add(A,[0,.46,0]),add(C0,[0,.46,0]),.184,.176);
     beam(deck,broken,A,add(A,[0,r(.35,.96),0]),.174,.163)
   }
   for(let [x,z,h,lean,w] of [[-4.021,-12.06,1.721,.17,.225],[-3.5,-10.64,.957,.183,.234],[-1.07,-13.24,.74,.042,.183],[6.94,-16.2,1.803,-.667,.318],[8.71,-19.06,2.629,.257,.233],[5.758,-11.608,.448,-.21,.287],[-.672,-11.982,.59,-.041,.31],[-.3,-14.18,.901,.071,.184]]){
     let a=[x,-1.392,z],b=[x+lean,h,z-.159];beam(deck,cement,a,b,w,w);
     let t=add(b,[-.058,.077,.041]);boulder(rubble,t,[w*.449,.154,w*.5],0xe8e9db,9,4);
     for(let i=0;i<3;i++){
       let p=add(t,[r(-.061,.061),0,r(-.064,.062)]);
       rod(deck,oxid,p,add(p,[r(-.016,.02),r(.035,.18),.03]),.009,.006,5)
     }
   }
   for(let i=0;i<11;i++){
     B(deck,cement,1.086+i*.076,.518-i*.079,-15.54+i*.164,.932,.078,.163)
   }
   for(let d of [-1,1]){
     for(let k=0;k<4;k++){
       let s=[1.086+.076*k*3.3+.428*d,.446-k*.256,-15.54+.164*k*3.3];
       rod(deck,wh,s,add(s,[0,.573,0]),.025);
       if(k<3)rod(deck,wh,add(s,[0,.573,0]),add(s,[.251,.309,.54]),.024)
     }
   }
   // Hollow broken culvert sections with annular end flanges.
   let pipe=M(0x9c9d98,'侵蚀混凝土',.85);
   for(let [x,z,yaw,L] of [[1.166,-3.114,.396,.831],[1.529,-3.202,-.174,.942],[1.793,-3.731,-.146,.562]]){
     let group=G(deck,x,-.064,z,yaw);group.rotation.x=.101;
     let q=pot(group,pipe,0,0,0,[[.119,-L],[.163,-L],[.165,-.093],[.18,-.071],[.179,-.006],[.158,.009],[.125,.004],[.113,-.021],[.119,-L]],48);
     q.rotation.x=PI/2;
     ring(group,oxid,0,0,-.062,.179,.0061,44).rotation.x=PI/2;
     ring(group,broken,0,0,-.005,.163,.009,44).rotation.x=PI/2;
     for(let j=0;j<25;j++){
        let a=r(.44,2.58);ball(group,broken,.165*cos(a),.165*sin(a),r(-.236,-.057),.008,.008,.007,6)
     }
   }
   for(let i=0;i<1423;i++){
     let d=r(3.07,29.81),x=r(-.772,.782)*d;
     let s=r(.041,.331);
     if(i<461){d=r(3.13,10.2);x=1.559+(d-2.826)*.264+r(-.46,.57);s=r(.045,.165)}
     if(i<81){d=r(2.64,4.434);x=1.278+r(.161,.671)}
     let h=-.27-.031*d+r(-.192,.235);
     if(i>673)h+=.141;
      if(i>461){h-=.125*ease(abs(x)/d,.48,.747);if(d<12.)h-=.094*ease(d,3.,8.);}
     boulder(rubble,[x,h,-d],[s*1.46,s*.949,s],pick([0xbbc6c0,0x83a0b5,0xa4c1cf,0xb7beca,0xc6d5d2]),7,4)
   }
   rubble.finish();
   let shore=H.group('白盐湖 · 透光水层与浅滩'),bottom=weather(shore,'盐壳',0xffffff,.72,1.87,.58);
   bottom.surface(168,173,(s,t)=>{
      let d=t*74,x=(s-.5)*(18+3.45*d),b=fb(x*4,d*5),y=-.084-d*.079-.139*b+.261*gauss(x-.493*d,1.104);
      return [[x,y,-d],blend(0xe8e4cc,0x369dd2,ease(d+.77*b,.088,17.96))]
   });
   bottom.finish();
   let ocean=batch(H.group('泻湖 · 风纹和倒影'),'青色水面',0xffffff,.329,.075);
   ocean.surface(240,319,(u,v)=>{
      const d=.04+3.*v+31*v**3+73*v**9,x=(u-.5)*(18+d*3.58);
      let h=.021*sin(d*5.17+x*.17)+.013*noise(x*2.1,d*5.83);
      return [[x,h,-d],blend(0xcdf6f6,0x1477bd,ease(d,2.7,27))]
   });
   const glaze=ocean.mat;glaze.transparent=true;glaze.opacity=.613;glaze.depthWrite=false;
   glaze.customProgramCacheKey=()=> 'sunlake';
   glaze.onBeforeCompile=s=>{
      s.uniforms.rippleT=tau;
      s.vertexShader='uniform float rippleT;varying vec3 lakeP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        lakeP=position;transformed.y+=.014*sin(8.8*position.z+position.x+.93*rippleT)+.007*sin(21.4*position.z-2.*rippleT);
      `);
      s.fragmentShader=`uniform float rippleT;varying vec3 lakeP;
      vec2 whirl(vec2 p){
         vec2 w=vec2(dot(p,vec2(72.24,61.15)),dot(p,vec2(162.24,123.44)));
         return .5+.45*sin(phaseWater+6.2831853*fract(sin(w)*2734.91));
      }
      float clearRibs(vec2 p){
         vec2 cell=floor(p),st=fract(p);float d1=9.,d2=9.;
         for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
           vec2 w=vec2(float(i),float(j));
           vec2 q=w+whirl(w+cell)-st;float dt=dot(q,q);d2=min(d2,max(dt,d1));d1=min(d1,dt);
         }
         return 1.-smoothstep(.015,.118,d2-d1);
      }
      `.replace('phaseWater','rippleT*.91')+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec2 wp=lakeP.xz;
         float dist=max(.1,-wp.y),wt=rippleT;
         float n1=sin(wp.y*53.+wt*1.41+sin(4.*wp.x+wt))+sin(wp.y*8.7-wt)+sin(wp.y*26.+wp.x*4.9+wt);
         vec2 warped=wp+.094*vec2(sin(8.*wp.y-wt),cos(3.*wp.x+wt));
         float refr=clearRibs(warped*5.69)*(1.-smoothstep(4.,10.,dist));
         vec3 water=mix(vec3(.471,.866,.79),vec3(.018,.272,.596),smoothstep(2.,26.,dist));
         float side=wp.x/dist+.004*n1;
         float shade=(1.-smoothstep(.14,.19,abs(side-.174)))*smoothstep(4.71,13.11,dist)*(1.-smoothstep(24.,31.,dist));
         water=mix(water,vec3(.028,.116,.213),shade*.731);
         outgoingLight=water*.81+.18*outgoingLight+.086*n1*water+vec3(.57,.66,.61)*refr;
         outgoingLight+=vec3(.43,.51,.58)*smoothstep(1.87,2.88,n1);
         diffuseColor.a=.31+.61*smoothstep(3.,16.,dist)+.12*refr;
         #include <opaque_fragment>
      `)
   };
   ocean.finish();
   H.pose=p=>{
      let s=ease(p);
      cam([1.256*s,1.398-.241*s,-.366*s],[.143+3.494*s,1.656-.12*s,-24.6],46.4);
      H.focus=14+s*9.67
   };H.aperture=.000563;
   H.views.push(['船艏',[4.14,2.33,-18.114],[.501,3.904,-25.47],42],['沉台',[-5.835,2.41,-6.713],[-1.69,.11,-14.81],48],['浅水',[.439,.34,-1.148],[1.394,.04,-3.438],38]);
   return
 }

 if(lab){
   K.seed(304);
   const hall=H.group('塔壁 · 竖向嵌板和升降井'),ceiling=H.group('穹顶 · 透光铸架'),stairs=H.group('螺旋坡道 · 双层栏杆'),platform=H.group('圆台 · 镶带与导管');
   const bone=M(0xc3c7ad,'珐琅'),ivory=M(0xe4dfcd,'珐琅'),quartz=M(0xf9fbea,'珐琅'),frost=M(0x98aaa1,'珐琅');
   const fer=M(0x23302e,'铸铁',.576,.434),old=M(0x444d46,'铸铁',.576,.434),brass=M(0x9b8451,'铜',.401,.617),copper=M(0x776145,'铜',.401,.617),silver=M(0x8c9d98,'铝',.326,.518);
   let dim=M(0x172421,'混凝土'),steel=M(0x455350,'混凝土'),seagreen=M(0x425b4f,'混凝土');
   let glow=lit(0xf4feea,3.84),pale=lit(0xf8ffed,1.32),turq=lit(0x70eff2,1.883);
   let py=.201,D=11.11;
   const p=(R,a,y)=>[R*sin(a),y,-D-R*cos(a)];
   let wall=weather(hall,'潮痕',0xffffff,.924,.442,.471);
   for(let j=0;j<94;j++){
      let a=TAU*j/94,b=TAU*(j+1)/94,t=(a+b)/2;
      let c=blend(0x28342e,0x8e9673,.766*gauss(sin(t),.468)*max(0,cos(t))+.18*noise(3*j,0.1));
      wall.quad(p(10.405,a,-1.42),p(10.405,b,-1.42),p(10.405,b,8.977),p(10.405,a,8.977),c);
      rod(hall,dim,p(10.404,a,-.28),p(10.404,a,8.8),.021,.017,6);
      if(j%3===0&&cos(a)>.1)for(let k=0;k<3;k++){
         let y=.59+k*2.109+r(-.31,.651),panel=G(hall,...p(10.304,a,y),-a);
         B(panel,steel,0,0,0,.716,1.452,.081);B(panel,dim,0,.038,.054,.494,1.247,.036);
         for(let x of [-.333,.333])B(panel,old,x,0,.082,.023,1.457,.074)
      }
   }
   wall.finish();
   for(let y of [-.58,1.91,7.992,8.37])ring(hall,old,0,y,-D,10.356,.07,144);
   B(hall,dim,0,-1.14,-D,22,.123,22);
   for(let j=0;j<8;j++){
      let a=j/8*TAU,radius=9.43;
      rod(hall,fer,p(radius,a,-1.18),p(radius,a,8.944),.288,.277,20);
      for(let h of [1.441,2.66,7.64,8.1])ring(hall,old,...p(radius,a,h),.276,.033,28)
   }
   for(let j=0;j<142;j++){
     let a=j/142*TAU,b=(j+1)/142*TAU;
     let sect=(R,Y)=>[p(R,a,Y),p(R,b,Y)];
     let [A,U]=sect(4.528,7.9),[Z,W]=sect(10.62,7.337);
     if(j%2===0)rod(ceiling,silver,A,Z,.035,.092);
     rod(ceiling,old,A,U,.076);
     rod(ceiling,fer,Z,W,.073);
     rod(ceiling,fer,A,p(4.595,a,8.16),.015,.021,5);
     if(j%4===0)rod(ceiling,old,A,p(.18,a,8.426),.047,.03,6)
   }
   pot(ceiling,seagreen,0,0,-D,[[4.566,7.912],[10.663,7.341],[10.68,7.523],[4.58,8.16],[4.566,7.912]],144);
   for(let R of [1.26,2.14,2.33,3.473,4.362,4.526])ring(ceiling,silver,0,8.451-R*.121,-D,R,.04,100);
   rod(ceiling,glow,[0,8.465,-D],[0,8.516,-D],4.69,4.694,132);
   for(let j=0;j<9;j++){
     let a=TAU*j/9;
     rod(ceiling,old,p(4.5,a,7.891),p(3.1,a,8.09),.063);
     rod(ceiling,old,p(3.1,a,8.09),p(4.5,a+.331,7.891),.044)
   }
   function flight(i,d,y=0){let t=i/134,a=-2.765+3.574*t;return p(mix(8.36,9.48,d),a,.11+7.631*t+y)}
   const belt=batch(stairs,'螺旋侧裙');
   for(let j=0;j<134;j++){
     let a=flight(j,0),b=flight(j,1),c=flight(j+1,1,-.05695),d=flight(j+1,0,-.05695);
     belt.quad(a,d,c,b,0x798377);belt.quad(d,c,add(c,[0,.057,0]),add(d,[0,.057,0]),0x4d594d);
     for(let k=0;k<2;k++){
       let u=flight(j,k),v=flight(j+1,k);
       belt.quad(u,v,add(v,[0,-.286,0]),add(u,[0,-.286,0]),0x444e47);
       rod(stairs,old,u,add(u,[0,.883,0]),.023,.017,6);
       for(let h of [.124,.726,.886])rod(stairs,h<.8?old:silver,flight(j,k,h),flight(j+1,k,h),.021,.021,6)
     }
   }
   belt.finish();
   pot(platform,old,0,0,-D,[[0,-1.08],[5.9,-1.08],[5.933,-.61],[5.947,.041],[5.966,.199],[0,.199]],112);
   rod(platform,bone,[0,.196,-D],[0,py,-D],5.923,5.93,122);
   for(let R of [1.69,1.794,2.31,3.684,3.77,5.08,5.164,5.771,5.914])ring(platform,R>5.8?pale:silver,0,.206,-D,R,.021,133);
   for(let i=0;i<53;i++){
     let a=i*TAU/53;
     rod(platform,frost,p(1.81,a,py),p(5.868,a,py),.009,.012,6);
     rod(platform,fer,p(5.952,a,-.732),p(5.952,a,.098),.029,.021,5)
   }
   for(let i=0;i<5;i++){
     let a=2.33+i*.046,b=p(5.832,a,0);
     rod(platform,old,b,add(b,[0,1.046+.173*(i%3),0]),.107,.099,16);
     ring(platform,silver,...add(b,[0,.401,0]),.114,.012,18)
   }
   for(let h of [-.3,-.135,.06]){
      arc(platform,silver,[[-.43,h,.38],[-.34,h,-4.128],[0,h,-5.165],[2.7,h,-5.741],[4.553,h,-7.68]],.067,42)
   }
   const tanks=H.group('集水塔与过滤管');
   for(let [x,d,h,R] of [[-6,17.4,4.771,.682],[2.16,18,6.292,.541],[-6.76,16,7.436,.24],[-6.23,15,7.803,.325]]){
     let tank=G(tanks,x,0,-d);
     pot(tank,old,0,0,0,[[0,-.1],[R,-.1],[R,h-.23],[.93*R,h-.085],[.766*R,h],[0,h+.098]],36);
     for(let y of [.5,h*.54,h*.93,h])ring(tank,fer,0,y,0,R,.04,36);
     let b=add([x,0,-d],[1.065*R,0,0]);
     for(let j=0;j<2;j++){
       arc(tanks,steel,[[x+.17,h-.376-j*.68,-d],[x+1.69,h-.376-j*.68,-d],[x+1.83,h-.516-j*.68,-d],[x+1.83,.176,-d+j*.361]],.109,32,9);
       for(let i=0;i<5;i++)ring(tanks,fer,x+1.83,.67+i*.725,-d+j*.204,.118,.021,10)
     }
   }

   const pole=H.group('藤卷灯架与青玻璃吊灯'),stand=G(pole,-1.112,py,-7.682);
   pot(stand,fer,0,0,0,[[0,0],[.105,0],[.103,.155],[.069,.203],[.057,1.088],[.071,1.137],[.061,1.201],[.048,3.202],[.071,3.219],[.071,3.308],[.046,3.332],[.046,4.131],[.061,4.211],[.039,4.273],[0,4.29]],28);
   for(let h of [.19,.779,1.107,3.198,3.309,4.189])ring(stand,brass,0,h,0,h<.2?.071:.053,.008,28);
   arc(stand,fer,[[0,3.64,0],[.171,3.872,0],[.339,4.188,0],[.573,4.251,0],[.721,4.11,0],[.761,3.989,0]],.023,48);
   arc(stand,fer,[[0,3.517,0],[.154,3.631,0],[.344,3.779,0],[.61,3.912,0],[.746,3.916,0]],.019,38);
   for(let [x,y,R,k] of [[.131,3.881,.131,1],[.345,3.982,.119,-1],[.515,4.091,.115,1],[.101,3.571,.077,-1],[.127,4.161,.058,1],[.657,4.034,.082,1]]){
      let path=[];
      for(let i=0;i<24;i++){let a=k*TAU*i/16,d=R*(1-.865*i/24);path.push([x+d*cos(a),y+d*sin(a),0])}
      arc(stand,fer,path,.009,29,6)
   }
   let holder=G(stand,.736,3.922,-.024);
   rod(holder,brass,[0,0,0],[0,-.195,0],.014);
   pot(holder,fer,0,0,0,[[0,-.312],[.101,-.306],[.084,-.284],[.064,-.197],[.035,-.179],[.047,-.131],[.038,-.084],[0,-.073]],27);
   pot(holder,turq,0,0,0,[[0,-.633],[.042,-.611],[.056,-.544],[.035,-.387],[.025,-.303],[0,-.291]],21);
   for(let h of [-.568,-.37,-.273])ring(holder,old,0,h,0,h<-.49?.059:.042,.008,14);
   point(0x61e9ff,.626,1.411,[-.381,3.593,-7.578]);
   const tables=H.group('白光台面和实验座'),samples=H.group('烧瓶 · 试剂与冷凝管'),lamps=H.group('多节工作灯');
   const blue=M(0x7dbbbc,'药液',.317,.126),glass=M(0xcdecef,'硼玻璃',.119,.22);glass.opacity=.334;glass.transparent=true;glass.depthWrite=false;glass.side=T.DoubleSide;
   function table(x,z,w,d,h){
     let k=G(tables,x,py,z);
     B(k,ivory,0,h-.036,0,w,.072,d);B(k,silver,0,h-.087,0,w-.058,.04,d-.018);
     for(let a of [-1,1])for(let b of [-1,1]){
       let q=(w*.5-.117)*a,s=(d*.5-.097)*b;
       B(k,frost,q,h/2-.054,s,.066,h-.108,.07);B(k,silver,q,.036,s,.107,.071,.106)
     }
     return k
   }
   let main=table(-.128,-10.07,2.453,1.162,.789),left=table(-2.48,-9.317,1.317,.757,1.307),shelf=table(2.783,-11.105,1.184,.896,1.228);
   // Wheeled instrument bench and stack of bound records.
   for(let j=0;j<2;j++){
     let A=G(tables,j?.43:-.252,.212,-10.19,j?-.166:.204);
     B(A,steel,0,.281,0,.61,.428,.584);
     for(let i=0;i<3;i++){
       let y=.151+i*.109;
       B(A,frost,0,y,.297,.562,.089,.043);B(A,silver,0,y,.327,.178,.011,.029)
     }
     for(let a of [-1,1])for(let b of [-1,1])ring(A,fer,.25*a,.094,b*.284,.089,.023,17).rotation.x=PI*.5
   }
   for(let i=0;i<12;i++){
     let x=-2.182,y=1.513+i*.044,z=-9.373,q=G(tables,x,y,z,r(-.15,.19));
     B(q,pick([old,steel,copper,fer]),0,.019,0,.385,.042,.266);B(q,bone,.011,.022,.009,.372,.029,.26)
   }
   let screen=G(tables,-2.753,1.516,-9.269);screen.rotation.x=-.514;
   B(screen,old,0,.292,0,.443,.584,.037);B(screen,turq,0,.302,.021,.405,.553,.018);
   for(let j=0;j<12;j++)B(screen,ivory,-.044,.078+j*.036,.035,r(.136,.287),.007,.003);
   for(let c of [-1,1]){
      for(let z of [-.273,.273])rod(shelf,silver,[.477*c,1.203,z],[.477*c,3.09,z],.025)
   }
   for(let h of [1.46,2.214,2.937])B(shelf,ivory,0,h,0,1.146,.047,.567);
   function bottle(x,y,z,w,h,liquid){
      let q=G(samples,x,y,z);
      pot(q,glass,0,0,0,[[0,0],[w*.817,0],[w,.046*h],[w,h*.655],[w*.745,h*.779],[w*.349,h*.798],[w*.336,h],[w*.254,h],[w*.277,.754*h],[.817*w,h*.571],[.821*w,.046*h],[0,.052*h]],16);
      rod(q,liquid,[0,.035*h,0],[0,.501*h,0],.815*w,.799*w,16);ring(q,pale,0,h,0,.352*w,.0032,16);
      rod(q,silver,[0,.941*h,0],[0,1.02*h,0],.326*w,.394*w,13)
   }
   for(let j=0;j<3;j++)for(let i=0;i<6;i++)bottle(2.354+i*.168,[1.689,2.441,3.16][j],-10.991,.052,r(.197,.514),pick([blue,turq,brass,quartz]));
   for(let i=0;i<5;i++)bottle(.147+i*.131,1.002,-10.05,.053,r(.153,.427),pick([blue,quartz,silver]));
   for(let i=0;i<3;i++){
     let x=-2.315+i*.295;
     bottle(x,.21,-8.667,.119,.681,blue);
     arc(samples,silver,[[x,.868,-8.667],[x,1.282,-8.848],[-2.6,1.471,-9.086]],.009,19,5)
   }
   for(let [x,y,z,h] of [[-3.748,.221,-9.692,2.885],[1.731,.19,-10.324,1.695],[2.717,1.7,-11.046,1.044]]){
     let l=G(lamps,x,y,z);rod(l,silver,[0,0,0],[0,h,0],.024,.014);
     for(let a of [-1,1]){
       let t=h-.213*(a+1),q=[a*.197,t-.071,0];
       rod(l,old,[0,t,0],q,.012);ball(l,old,0,t,0,.031);
       pot(l,pale,...q,[[0,-.281],[.074,-.214],[.098,-.065],[.061,-.054],[.036,-.016],[0,0]],13);
       ring(l,fer,q[0],q[1]-.091,q[2],.097,.006,14)
     }
   }
   for(let [x,d] of [[-4.773,8.159],[-3.542,12.304],[-6.47,16.413]]){
      let q=G(samples,x,.106,-d);ball(q,glass,0,.369,0,.35,.35,.35,21);
      pot(q,blue,0,.369,0,[[0,-.34],[.171,-.303],[.261,-.196],[.312,-.108],[0,-.102]],21);
      for(let i=0;i<9;i++){
        let t=i*2.399,h=r(.599,.956);
        arc(q,M(0x638329,'草茎'),[[0,.329,0],[.113*cos(t),h,.113*sin(t)],[.277*cos(t),h+.146,.26*sin(t)]],.012,8,5)
      }
      point(0x6df8ed,.74,1.471,[x,.32,-d])
   }

   let forest=H.group('研究室 · 林下与枝梢'),green=batch(forest,'林木'),leaves=batch(forest,'树冠'); 
   function branch(p,dir,L,R,k){
     let tip=add(p,unit(dir),L);
     let mid=lerp(p,tip,.493);mid[0]+=r(-.066,.071)*L;mid[2]+=r(-.071,.057)*L;
     green.wire([p,mid,tip],s=>R*(1-.475*s),pick([0x2c3224,0x333928,0x132122]),k>1?7:4);
     if(k>0){
       let n=k===3?4:3;
       for(let j=0;j<n;j++){
         let a=j*TAU/n+r(-.487,.48)+k*1.81;
         branch(lerp(mid,tip,r(.06,1)),add(scl(dir,.32),[cos(a),r(.42,1.41),sin(a)]),L*r(.572,.76),R*r(.397,.682),k-1)
       }
     }else{
       for(let j=0;j<3;j++){
         let o=add(tip,[r(-.616,.621),r(-.226,.228),r(-.617,.627)]);
         let c=blend(0x10271c,0x629134,clamp((o[1]-3.216)/6.1)).multiplyScalar(r(.582,1.114));
         boulder(leaves,o,[r(.319,.739),r(.13,.31),r(.367,.713)],c,7,3);
         for(let i=0;i<14;i++){
            let a=r()*TAU,p=add(o,[.529*cos(a),r(-.132,.246),.492*sin(a)]),q=add(p,[.222*cos(a),r(-.133,.078),.244*sin(a)]);
            let h=lerp(p,q,.433),d=[-.083*sin(a),.025,.083*cos(a)];
            let color=C(c,r(.92,1.341));leaves.quad(p,add(h,d),q,add(h,d,-1),color)
         }
       }
     }
   }
   for(let s of [-1,1])for(let i=0;i<9;i++){
      let x=s*(6.812+r(-.759,1.251)),d=5.82+1.244*i;
      if(s<0&&i===8)continue;
      branch([x,-1.02,-d],[-s*.019,1,.031],r(3.133,5.292),r(.241,.42),3);
      for(let j=0;j<20;j++)leaf(leaves,[x,-.332,-d],r()*TAU,r(.79,1.934),r(.11,.265),r(.671,1.549),pick([0x1d381d,0x375f29,0x29351d]),2)
   }
   for(let i=0;i<54;i++){
     let x=r(-4.6,2.44),d=r(3.056,5.261),p=[x,r(-.21,.437),-d];
     let q=add(p,[r(-.38,.22),r(.041,.359),.121]);
     green.wire([p,q],.009,0x112214,5);
     for(let j=0;j<5;j++)leaf(leaves,q,r()*TAU,r(.139,.329),r(.058,.143),r(-.2,.134),pick([0x122417,0x2b4828,0x38432b]),2)
   }
   green.finish();leaves.finish();
   const rays=H.group('穹顶 · 斜照与低雾'),air=batch(rays,'光中的微粒');
   air.mat.transparent=true;air.mat.opacity=.0094;air.mat.depthWrite=false;air.mat.emissive.setRGB(.22,.28,.25);air.mat.side=T.FrontSide;
   for(let i=0;i<32;i++){
      let R=2.273+i*.101;
      air.surface(66,6,(u,v)=>{
        let a=-TAU*u,q=(v-.5)*.16;
        return [[-.36+R*sin(a)+.211*v,.246+7.572*v,-D+R*cos(a)+.476*v],blend(0x4d5047,0xe0fff2,v*v)]
      })
   }
   air.finish();
   let haze=batch(H.group('树下薄雾'),'水汽');haze.mat.transparent=true;haze.mat.opacity=.013;haze.mat.depthWrite=false;haze.mat.emissive.setRGB(.25,.3,.33);
   for(let i=0;i<19;i++){
      let a=.17*i;haze.ell([-.71,.581+a*.289,-D],[8.633-a*.56,.684+a*.1,6.986-a*.707],0x79827f,32,10)
   }
   haze.finish();
   let slivers=H.group('浮在光里的孢子');slivers.userData.dynamic=true;
   let m=batch(slivers,'孢子');m.mat.emissive.setRGB(.63,.612,.173);
   for(let i=0;i<120;i++){
     let v=r(.003,.013);m.ell([r(-3.941,4.793),r(.15,6.71),r(-15,-8.3)],[v,v*.74,v],0xf8df68,5,3)
   }
   m.finish();H.motion.push(t=>{slivers.position.set(.14*sin(t*.57),.061*t,.119*t)});
   H.scene.background=C(0x0e2020);fog(0x6f8575,7.324,30);
   hemi(0x91a894,0x5b6b77,.697);
   sun(0xe8ffdc,1.12,[.574,7.76,-12.519],[0,0,-D],8.166);H.shadow=true;
   point(0xf7fff2,31.31,8.54,[.01,2.877,-D]);
   point(0xecf9f3,15.339,6.04,[1.842,1.706,-9.69]);
   point(0xfffdec,10.41,6.103,[-2.217,1.266,-8.181]);
   point(0xebffb9,12.64,6.352,[-1.761,7.327,-13.69]);
   H.bloom=.283;H.aperture=.00324;H.exposure=1.02;
   H.pose=p=>{
      // The near wall is at -0.705 m, its inner pilaster at -1.68 m.
       // Stay inside both rings for the full tilt to the bench.
       const a=ease(p);let y=1.628-.197*a,z=-2.236-.263*a;
      cam([-.123+.169*a,y,z],[.057,4.612-1.976*a,-D],46.6);
      H.focus=mix(11.46,7.394,ease(p,.23,.99))
   };
   H.views.push(['卷藤灯架',[-.46,3.486,-6.951],[-.704,4.036,-7.691],46],
     ['实验台与药瓶',[.812,1.473,-8.816],[.248,1.122,-10.051],46],
     ['格栅穹顶',[.174,.972,-9.022],[0,8.067,-D],76],
     ['螺旋梯',[-3.24,2.124,-14.13],[-6.008,3.8,-16.013],54])
 }
}

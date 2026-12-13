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

 const wetShader=`
 float nnR(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float nnP(vec2 p){
    vec2 f=fract(p),a=f*f*(3.-2.*f),uv=floor(p);
    return mix(mix(nnR(uv),nnR(uv+vec2(1.,0.)),a.x),mix(nnR(uv+vec2(0.,1.)),nnR(uv+1.),a.x),a.y);
 }
 `;
 // Future park · the same survey and sun angle survive the five inserts.
 K.seed(519841);
 H.near=.019;H.far=252;H.vignette=.179;H.bloom=.185;H.ao=.839;H.exposure=1.049;H.saturation=1.026;
 sky(0x5c9cee,0xb2d8ff,0x849f98,.763);fog(0x84a8a7,6.124,91.938);
 hemi(0xc3e2ff,0xe7c698,1.327);
 const key=sun(0xffeecd,3.329,[-3.656,15.284,-24.287],[1.275,.417,-8.016],12.195);
 key.shadow.bias=-.000113;key.shadow.normalBias=.00447;
 sun(0xbed9ff,.329,[12.21,7.284,1.946],[1,0,-7]);
 const material=(c,name='park',rough=.808,metal=.0)=>M(c,name,rough,metal);
 const groundShade=`
    vec3 p=herbP;
    vec2 uv=p.xz+vec2(-.546,-1.116)*p.y;
    float grain=nnP(p.xz*118.56+p.y*.83)*.4+.32*nnP(p.xz*52.34)+.28*nnP(p.xz*21.31);
    float leaf=nnP(uv*1.26)*.56+.321*nnP(uv*6.148)+.119*nnP(uv*19.69+vec2(.042,-.06)*herbTime);
    float crown=smoothstep(.387,.558,leaf)*smoothstep(1.47,4.12,abs(uv.x-.416)+.121*uv.y+.729);
    float lime=nnP(uv*vec2(.483,1.763));
    float stripe=exp(-.396*pow(abs(p.x-.144*p.z-.331),2.));
    float late=exp(-.196*pow(abs(p.z+5.749),2.));
    outgoingLight*=.727+.373*grain+.128*lime;
    outgoingLight*=mix(vec3(.779,.856,.97),vec3(1.192,1.085,.972),.196+late*stripe*.487+.321*smoothstep(-3.1,2.46,p.x));
    outgoingLight*=1.-.372*crown;
 `;
 const pavement=effect(material(0xffffff,'fineSand',.922),'paving','',groundShade,wetShader);
 const wood=(c,orientation='length',rough=.753)=>effect(material(c,'wood'+orientation,rough),'timber'+orientation,'',`
    vec3 p=herbP;
    vec2 uv=${orientation==='upright'?'p.xz*vec2(61.,66.)+p.y*3.207':orientation==='deck'?'p.xz*vec2(2.541,52.21)':'vec2(p.x+p.z*.596,p.y)*vec2(2.7,69.22)+p.z*vec2(1.88,7.03)'};
    uv.y+=1.573*sin(1.164*uv.x)+.331*sin(3.23*uv.x);
    float knot=nnP(uv*.236);
    float grain=nnP(uv+.786*knot)*.46+nnP(uv*2.72-1.643*knot)*.276+.264*knot;
    outgoingLight*=.748+.426*grain+.163*knot;
    float d=smoothstep(7.,16.,-p.z);
    outgoingLight+=d*vec3(.048,.038,.029)*diffuseColor.rgb;
    ${orientation==='deck'?'outgoingLight*=1.063+.316*d;':''}
 `,wetShader);
 function metal(c,rough=.389,metalness=.434){
    return effect(material(c,'bronze',rough,metalness),'gateSpecular','',`
       vec3 p=herbP;
       vec3 n=normalize(normal);
       float edge=pow(1.-clamp(abs(n.z),0.,1.),2.57);
       float chrome=pow(max(.0,dot(n,normalize(vec3(-.668,.673,.431)))),25.);
       float line=pow(max(.0,dot(n,normalize(vec3(.354,.709,.582)))),39.);
       float scratched=nnP(p.xz*96.+p.y*13.49);
       float litSide=smoothstep(-2.86,2.43,p.x);
       outgoingLight*=.824+.346*scratched;
       outgoingLight+=(vec3(.033,.061,.082)*edge+vec3(.614,.547,.413)*chrome+vec3(.149,.246,.306)*line)*(.424+.547*litSide);
    `,wetShader)
 }
 const ledge=material(0x8b8879,'concrete'),joint=material(0x64534b,'joints'),gray=material(0x8f9282,'stone');
 const iron=metal(0x67594a),darkIron=metal(0x283436),ironLight=metal(0x8e8773,.338,.617);
 const square=H.group('入口 · 铺装台地与侧缘石');
 B(square,joint,.098,-.211,-3.128,15.42,.37,10.18);
 B(square,ledge,.351,-.273,-8.756,10.987,.526,1.386);
 const tile=batch('日照下的砂岩铺砖 · 磨边与错缝',pavement);
 function paver(x,z,w,d,h,c){
    let e=.00472,prev;
    for(let k=0;k<3;k++){
       let a=w*.5-(k===2?e:0),b=d*.5-(k===2?e:0),y=h+(k===0?-.044:k===1?-.0048:0),base;
       for(let [i,j] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
          let index=tile.add(V(x+i*a,y,z+j*b),C(c,(k===2?1.014:k===1?.867:.51)*r(.976,1.022)));
          if(!base&&base!==0)base=index
       }
       if(k)tile.join(prev,base,4);prev=base
    }
    tile.idx.push(prev,prev+1,prev+2,prev+2,prev+3,prev)
 }
 for(let j=0;j<43;j++){
    let z=-8.211+(j+.5)*.233,x=-7.334-(j%2?.338:0);
    while(x<7.177){
       let w=pick([.518,.594,.697,.697,.698,.817]);
       let c=C(pick([0xe0be91,0xe2c79d,0xd1ad85,0xe7ccac,0xeacfa8,0xdaba97,0xccaa8a,0xe3bc90]),r(.913,1.071));
       paver(x+w*.5,z,w-.0036,.2296,r(-.001,.001),c);x+=w
    }
 }
 tile.done();
 for(let j=0;j<13;j++){
    B(square,gray,-3.628+j*.796,-.011,-8.814,.789,.067,1.186);
    B(square,ledge,-3.628+j*.796,j>=7?-.071:-.041,-9.441,.791,.171,.088)
 }
 const cast=G(H.group('砖路检修盖 · 铸铁纹与固定螺钉'),1.314,.002,-3.879);
 B(cast,gray,0,.001,0,.824,.011,.824);
 const rust=metal(0x494448,.524,.514),edge=metal(0x696467,.467,.393);
 rod(cast,rust,[0,.006,0],[0,.012,0],.37,.37,72);
 for(let rad of [.068,.085,.192,.206,.314,.332,.352])ring(cast,edge,0,.012,0,rad,rad>.3?.0051:.0033,81);
 for(let k=0;k<12;k++){
    let g=G(cast,0,.013,0,k*PI/6);
    arc(g,edge,[[0,0,.081],[-.037,0,.129],[0,0,.189],[.037,0,.129],[0,0,.081]],.0032,22,5);
    for(let j of [-1,1]){
      arc(g,edge,[[0,0,.216],[j*.052,0,.247],[j*.056,0,.286],[j*.027,0,.294],[j*.019,0,.27],[j*.038,0,.263]],.0031,16,5)
    }
    rod(g,rust,[0,0,.351],[0,.005,.351],.009,.009,6)
 }
 const railwood=wood(0x8f6a54),burnt=wood(0x72503d,'upright'),walnut=wood(0x745745),deckLight=wood(0xfff7ed,'deck'),deckMid=wood(0xf8edd8,'deck');
 const railPole=wood(0x956f52,'upright'),railGold=wood(0xb89470),bronze=metal(0x956e57,.356,.468),chrome=metal(0xb2ad96,.271,.546);
 function beam(g,mat,a,b,w,h){
    let q=a.clone().lerp(b,.5),v=b.clone().sub(a),L=v.length();v.normalize();
    let f=Y.clone().cross(v).normalize(),u=v.clone().cross(f);
    let mesh=B(g,mat,q.x,q.y,q.z,w,h,L);
    mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(f,u,v));
    return mesh
 }
 const deckG=H.group('步桥 · 逐板铺面和桥梁'),truss=H.group('桥边栏杆 · 立柱、扶手与斜撑');
 const A=8.238,D=34.086,W=3.678;
 function board(u,x,y){
    let d=D*u;
    return V(1.666+.605*d+.428*sin(u*PI)+x,.031+.194*ease(u,.135,.771)+y,-A-d)
 }
 // Planting follows the actual outer handrail. Account for the slant of the deck
 // when testing a whole crown, rather than accepting a centre outside the path.
 const leftBank=d=>board(min(1,max(0,(d-A)/D)),0,0).x;
 const rightBank=d=>d<A?3.818+1.683*(d-5.928)/(A-5.928):leftBank(d)+W;
 const clearOfRight=(d,w,z)=>rightBank(d)+.19+1.28*hypot(w,.76*z);
 const clearOfLeft=(d,w,z)=>leftBank(d)-.19-1.28*hypot(w,.66*z);
 const boards=173;
 for(let j=0;j<boards;j++){
    let t=(j+.5)/boards,v=board(t,W*.5,-.038),w=W+r(-.014,.018);
    let plank=B(deckG,pick([deckLight,deckLight,deckMid]),v.x,v.y,v.z,w,.076,D/boards-.0041);
    let path=board(t+.001,0,0).sub(board(t-.001,0,0));
    plank.rotation.x=atan2(path.y,-path.z);
    if(j<56)for(let x of [.226,.258,W-.226,W-.258]){
       let p=board(t,x,.0003);
       rod(deckG,iron,p,p.clone().addScaledVector(Y,.00089),.00439,.00439,8)
    }
 }
 const spans=32;
 for(let j=0;j<spans;j++){
    let t=j/spans,n=(j+1)/spans;
    for(let x of [.147,W*.267,W*.5,W*.73,W-.147])beam(deckG,walnut,board(t,x,-.212),board(n,x,-.212),.268,.281);
    beam(deckG,burnt,board(t,-.073,-.32),board(t,W+.073,-.32),.165,.136);
    if(!(j%4))for(let x of [.242,W-.242]){
       let p=board(t,x,-.321);
       B(deckG,ledge,p.x,p.y-.816,p.z,.513,1.636,.493);
       B(deckG,gray,p.x,p.y-.101,p.z,.658,.201,.627)
    }
    for(let side of [-1,1]){
       let x=side===1?W-.061:.061,U=board(t,x,0),Q=board(n,x,0);
       for(let [h,z,c] of [[-.057,.178,walnut],[.083,.092,railwood],[.511,.066,railGold],[.86,.062,railwood]]){
          beam(truss,c,board(t,x,h),board(n,x,h),z*.872,z)
       }
       rod(truss,railGold,board(t,x,1.039),board(n,x,1.039),.041,.041,14);
       let cap=board(t,x,.51);
       B(truss,railPole,cap.x,cap.y,cap.z,.086,1.068,.104).rotation.y=-.528;
       B(truss,burnt,cap.x,cap.y-.439,cap.z,.136,.362,.147).rotation.y=-.528;
       for(let y of [.131,.798,1.034]){
          let q=board(t,x,y),v=Q.clone().sub(U).normalize();
          if(y>1)rod(truss,iron,q.clone().addScaledVector(v,-.038),q.clone().addScaledVector(v,.038),.0449,.0449,14);
          else ball(truss,ironLight,q.x+.046*side,q.y,q.z+.022,.013,.013,.013,7)
       }
       for(let k=1;k<=6;k++){
          let q=board(mix(t,n,k/7),x,.458);
          B(truss,railwood,q.x,q.y,q.z,.024,.776,.026)
       }
       if(j%4===0){
          beam(truss,railwood,board(t,x,.746),board(t,x-.413*side,.073),.064,.073);
          beam(truss,railwood,board(t,x-.413*side,.042),board(t,x,.042),.091,.084)
       }
    }
 }
 for(let x of [.061,W-.061])for(let t of [0,1]){
    let q=board(t,x,.476);
    B(truss,burnt,q.x,q.y,q.z,.169,1.017,.183);
    B(truss,iron,q.x,q.y+.534,q.z,.196,.083,.208);
    B(truss,railPole,q.x,q.y-.311,q.z,.229,.373,.243);
    for(let h of [.321,.649,.843])ball(truss,ironLight,q.x,q.y+h-.472,q.z+.094,.014,.014,.012,8)
 }
 const walk=H.group('池边平台 · 三层木扶手与竖档');
 function rails(a,b,n,slants=false){
    let side=b.clone().sub(a).normalize();
    for(let i=0;i<=n;i++){
       let v=a.clone().lerp(b,i/n);
       B(walk,railPole,v.x,v.y+.496,v.z,.071,.997,.078);
       B(walk,bronze,v.x,v.y+.047,v.z,.115,.104,.104);
       let p=v.clone().addScaledVector(Y,1.031);
       rod(walk,iron,p.clone().addScaledVector(side,-.074),p.clone().addScaledVector(side,.074),.049,.049,16);
       if(i===n)continue;
       for(let k=1;k<7;k++){
          let u=a.clone().lerp(b,(i+k/7)/n);
          B(walk,railwood,u.x,u.y+.385,u.z,.021,.727,.021)
       }
       if(slants){
          let q=v.clone().addScaledVector(Y,.891),rgt=v.clone().add(V(.183,.074,.292));
          beam(walk,walnut,q,rgt,.074,.112)
       }
    }
    for(let [y,R,material] of [[.612,.038,railwood],[.797,.026,railGold],[1.031,.044,railGold]]){
       rod(walk,material,a.clone().addScaledVector(Y,y),b.clone().addScaledVector(Y,y),R,R,14)
    }
 }
 let rear=V(-3.778,0,-9.41),front=V(-3.48,0,-7.148),elbow=V(-.818,0,-7.884),end=V(-.863,0,-9.383),join=V(1.431,0,-9.404);
 rails(front,elbow,4);rails(rear,front,2,true);rails(elbow,end,2);rails(end,rear,4);rails(end,join,3);
 let fore=V(1.471,0,-8.916);
 rails(join,fore,1);rails(fore,board(0,.061,0),1);
 for(let p of [fore,front]){
    B(walk,burnt,p.x,p.y+.371,p.z,.154,.737,.138);
    beam(walk,walnut,p.clone().add(V(.0,.737,0)),p.clone().add(V(.041,1.032,-.103)),.112,.104);
    for(let side of [-1,1])ball(walk,ironLight,p.x+side*.079,.655,p.z,.011,.014,.016,8)
 }
 const greenOak=wood(0x45563d),border=H.group('老木栅与树下的草缘');
 for(let row of [-1,1]){
    let x=row===-1?-3.418:3.784,d=row===-1?6.471:6.029;
    let a=V(x,0,-d),b=V(x+row*4.617,0,-d+.183);
    for(let h of [.331,.649])rod(border,greenOak,a.clone().addScaledVector(Y,h),b.clone().addScaledVector(Y,h),.042,.042,10);
    for(let j=0;j<=10;j++){
       let v=a.clone().lerp(b,j/10);
       rod(border,greenOak,v,v.clone().addScaledVector(Y,.726),.059,.054,9)
    }
 }
 // Rounded welded tube barriers. The front and rear rows deliberately leave a staggered opening.
 const hoops=H.group('交错挡栏 · 弯管、法兰、铆钉与警示牌');
 const tube=batch('古铜挡栏 · 连续弯管',metal(0xffffff,.289,.613),hoops);
 function barrier(x,d,b,e,h,R=.0194,corner=.118){
    let a=V(x,.01,-d),u=V(b-x,0,d-e),length=u.length();u.normalize();
    let p=(s,y)=>a.clone().addScaledVector(u,s).addScaledVector(Y,y);
    let path=[p(0,0),p(0,.044),p(0,h-corner-.067)];
    for(let j=0;j<=17;j++){let t=j*PI/34;path.push(p(corner*(1-cos(t)),h-corner+corner*sin(t)))}
    path.push(p(length*.5,h));
    for(let j=0;j<=17;j++){let t=j*PI/34;path.push(p(length-corner+corner*sin(t),h-corner+corner*cos(t)))}
    path.push(p(length,h-corner-.052),p(length,.043),p(length,0));
    tube.stem(path,R,R,(t,i,v)=>C(0xad876b,.863+.089*sin(i*4.986)+.192*v.y),22);
    for(let distance of [0,length]){
       let v=p(distance,0);
       rod(hoops,bronze,v,v.clone().addScaledVector(Y,.0079),.046,.046,22);
       ring(hoops,iron,v.x,v.y+.011,v.z,R+.0024,.0037,22);
       ring(hoops,bronze,v.x,v.y+.051,v.z,R+.0004,.00161,18);
       for(let i=0;i<4;i++){
          let q=v.clone().add(V(.034*cos(i*1.571),.0073,.034*sin(i*1.571)));
          rod(hoops,ironLight,q,q.clone().addScaledVector(Y,.0041),.0047,.0047,6)
       }
    }
 }
 barrier(.571,8.466,1.096,8.056,.658,.0178,.086);
 barrier(1.452,7.711,2.036,7.458,.663,.019,.104);
 barrier(1.423,6.911,1.792,7.415,.664,.019,.098);
 barrier(2.127,7.338,2.837,7.089,.679,.019,.122);
 barrier(2.082,6.328,2.474,6.848,.664,.019,.127);
 barrier(2.659,6.354,3.376,6.248,.681,.0192,.133);
 barrier(3.684,5.976,4.005,6.937,.674,.0184,.106);
 tube.done();
 function enamel(name,w,h,draw){
    let m=material(0xffffff,name,.608,.0);m.map=K.tex(w,h,draw);return m
 }
 const caution=enamel('自転車通行禁止',768,188,(ctx,w,h)=>{
    ctx.fillStyle='#fff0bf';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#83533e';ctx.lineWidth=6;ctx.strokeRect(5,5,w-10,h-10);
    ctx.fillStyle='#44332a';ctx.textAlign='center';ctx.font='bold 96px "Yu Gothic", sans-serif';ctx.fillText('自転車通行禁止',w/2,129,683)
 });
 const plate=G(hoops,2.479,.382,-7.176,-.343);
 B(plate,bronze,0,0,0,.697,.183,.021);
 B(plate,caution,0,0,.0115,.687,.168,.004);
 for(let i of [-1,1])for(let j of [-1,1])ball(plate,ironLight,i*.318,j*.069,.015,.005,.005,.003,7);
 const signage=H.group('路标与灯杆 · 分向指示和扣件'),sign=G(signage,-3.531,0,-5.879);
 const post=metal(0x22384a,.41,.444),lampMetal=metal(0x483d3d,.397,.548);
 pot(sign,post,0,0,0,[[.0,.0],[.103,.0],[.106,.021],[.1,.039],[.099,1.594],[.095,1.629],[.054,1.757],[.047,1.786],[.035,1.796],[.035,3.137],[.029,3.142],[0,3.142]],28);
 for(let y of [.029,1.609,1.776,2.373,2.501,2.693,2.801,2.954])ring(sign,ironLight,0,y,0,y<1.69?.098:y<2?.046:.036,.003,24);
 function plaque(x,left,y,yaw,jp,en,symbol,top){
    let side=left?-1:1,g=G(sign,0,y,0,yaw),center=side*(.053+x*.5),base=top?'#252a28':'#425b6b';
    let signPaint=enamel('案内板 · '+jp,896,173,(c,w,h)=>{
      c.fillStyle=base;c.fillRect(0,0,w,h);c.fillStyle='#f0ede0';
      c.textAlign=left?'left':'right';c.font='bold 61px "Yu Gothic", sans-serif';c.fillText(jp,left?166:728,76,563);
      c.font='500 44px Arial, sans-serif';c.fillText(en,left?167:727,133,561);
      let x=left?85:816;c.textAlign='center';c.strokeStyle='#ede8db';c.lineWidth=6;
      if(symbol==='i'){
        c.beginPath();c.arc(x,86,59,0,TAU);c.fill();c.fillStyle=base;c.font='bold 112px Georgia';c.fillText('i',x,128)
      }else{
        c.strokeRect(x-57,28,114,114);
        if(symbol==='house'){
           c.beginPath();c.moveTo(x-44,73);c.lineTo(x,43);c.lineTo(x+44,73);c.closePath();c.fill();
           for(let i=-1;i<=1;i++)c.fillRect(x+i*26-7,80,14,38);
           c.fillRect(x-42,122,84,7)
        }else if(symbol==='leaf'){
           for(let s of [-1,1]){c.beginPath();c.ellipse(x+16*s,80+10*s,13,34,-s*.761,0,TAU);c.fill()}
           c.fillRect(x-3,92,6,31)
        }else{
           c.font='bold 49px Arial';c.fillText(symbol,x,103,98)
        }
      }
    });
    let bg=material(top?0x253332:0x405366,'board',.79);
    B(g,bg,center,0,0,x,.161,.033);
    B(g,signPaint,center,0,.0179,x-.016,.153,.0031);
    B(g,ironLight,side*(x+.072),0,0,.012,.185,.038).rotation.z=-.513*side;
    B(g,ironLight,side*.047,0,0,.019,.154,.047);
    for(let j of [-1,1])ball(g,ironLight,side*.049,j*.059,.027,.005,.005,.006,7)
 }
 plaque(.778,false,2.914,.046,'井の頭自然文化園（動物園）','Inokashira Park Zoo','leaf',true);
 plaque(.778,false,2.731,.046,'公園案内所','Park Office','i',true);
 plaque(.793,true,2.731,.046,'井の頭公園駅','Inokashira-koen Sta.','駅',true);
 plaque(.824,false,2.543,-.422,'三鷹の森ジブリ美術館','Ghibli Museum, Mitaka','house',false);
 plaque(.806,false,2.366,-.422,'井の頭自然文化園（水生物館）','Inokashira Park Zoo','leaf',false);
 plaque(.827,true,2.543,-.422,'吉祥寺駅','Kichijoji Sta.','駅',false);
 plaque(.737,true,2.366,-.422,'だれでもトイレ','Accessible Toilet','WC',false);
 const lamp=G(signage,-2.201,0,-6.548);
 B(lamp,lampMetal,0,.761,0,.153,1.522,.139);
 B(lamp,lampMetal,0,3.552,0,.094,4.137,.106);
 B(lamp,iron,0,1.537,0,.128,.072,.128);
 B(lamp,iron,0,5.674,0,.244,.068,.239);
 B(lamp,darkIron,0,5.881,0,.082,.446,.078);
 B(lamp,iron,0,6.074,0,.474,.041,.411);
 B(lamp,material(0xe6ddc5,'glass'),0,5.891,0,.337,.271,.316);
 for(let i of [-1,1])for(let j of [-1,1])B(lamp,lampMetal,i*.166,5.898,j*.162,.022,.334,.021);
 const sticker=enamel('杆身标识',96,216,(c,w,h)=>{
    c.fillStyle='#dbc6bb';c.fillRect(0,0,w,h);c.fillStyle='#313837';c.fillRect(7,9,82,22);c.fillStyle='#387450';c.beginPath();c.arc(48,73,25,0,TAU);c.fill();
    for(let i=0;i<6;i++){c.fillStyle=i===3?'#804a54':'#434648';c.fillRect(10,115+i*15,76-i%3*11,i===0?11:6)}
 });
 B(lamp,sticker,0,2.317,.054,.061,.154,.002);
 const lake=batch('池水 · 细小波纹与柳岸倒影',effect(material(0xffffff,'water',.653),'parkWater',`
    float wave=herbP.x*3.071+herbP.z*12.34+.761*herbTime;
    transformed.y+=.0076*sin(wave)+.0044*sin(.652*wave+herbP.x*4.94+herbTime*.517);
 `,`
    vec3 p=herbP;
    vec2 uv=p.xz;
    float a=nnP(uv*vec2(1.63,12.785)+vec2(-.153,.463)*herbTime);
    float b=nnP(uv*vec2(4.21,17.24)+vec2(.113,-.317)*herbTime);
    float wave=.579*a+.421*b;
    vec3 ray=normalize(p-cameraPosition);
    vec3 reflected=reflect(ray,normalize(vec3(.019*(b-.52),1.,.163*(wave-.461))));
    vec2 bank=uv+reflected.xz*(29.8+p.z)+(wave-.469)*.746;
    float gap=smoothstep(-5.,.93,bank.x)*(1.-smoothstep(1.96,7.78,bank.x));
    float sky=smoothstep(.088,.262,reflected.y);
    float leaf=nnP(bank*vec2(.416,2.81)+wave);
    float sheen=smoothstep(.663,.933,wave)*smoothstep(.024,.19,reflected.y);
    float glass=pow(clamp(.5+.5*sin(uv.y*36.13+a*3.141+herbTime*1.349),0.,1.),13.);
    vec3 water=mix(vec3(.043,.094,.078),vec3(.207,.327,.23),.671*leaf+.264*a);
    water=mix(water,vec3(.619,.732,.641),sky*(.213+.54*gap));
    outgoingLight=.476*water+.383*water*(.812+.444*wave)+vec3(.273,.323,.293)*gap*(.406+b*.592)+vec3(1.48,1.28,.957)*sheen*(.387+glass);
    outgoingLight*=.479+.521*smoothstep(8.41,13.2,-p.z);
 `,wetShader));
 lake.strip(152,179,(s,t)=>{
    let x=(s-.402)*61.4,z=-7.853-39.04*t;
    return V(x,-.409+.0063*noise(x*1.84,z*3.12),z)
 },0x527e74);
 lake.done();
 const white=material(0xe7e7d9,'enamel',.414,.039),mint=material(0x8da999,'vinyl',.651),darkGlass=material(0x394c50,'shade',.332),orange=material(0xe5ad46,'safety',.56);
 const waveRings=batch('小船压出的水纹',effect(material(0xffffff,'littleRings',.65),'parkRipples',`
    transformed.y+=.004*sin(herbTime+herbP.z*7.4);
 `,`
    outgoingLight=diffuseColor.rgb*(.27+.281*sin(herbP.x*.327+herbTime*.93)+.319);
 `));
 function swan(x,d,yaw,s,num){
    let sw=H.group('白天鹅船 · '+num),g=G(sw);sw.userData.dynamic=true;sw.position.set(x,-.399,-d);g.scale.setScalar(s);
    let phase=x*1.34+d*.711;
    H.motion.push(t=>{
       sw.position.y=-.396+.0131*sin(phase+t*.986);sw.rotation.y=yaw+.009*sin(t*.55+phase);
       sw.rotation.z=.0114*sin(t*1.36+phase);sw.rotation.x=.0089*cos(t*1.487+phase)
    });
    ball(g,white,0,.118,0,1.119,.282,.673,25);
    ball(g,mint,.018,.172,0,1.162,.114,.706,28);
    ball(g,white,.143,.391,0,.972,.349,.587,24);
    let shell=batch('船顶拱壳',material(0xffffff,'fiberglass',.438),g);
    shell.strip(29,11,(u,v)=>{
       let a=u*PI,h=(.529+.204*cos(PI*(v-.5)))*sin(a);
       return V(.116+.767*cos(a),.36+h,(v-.5)*1.039)
    },(p,u,v)=>C(0xf4f3e9,.876+.233*sin(PI*v)));
    shell.done();
    for(let t of [-1,1]){
       ball(g,darkGlass,.118,.654,.487*t,.636,.339,.045,20);
       B(g,mint,.166,.538,.537*t,.189,.369,.053);
       B(g,white,-.127,.743,.535*t,.037,.539,.036);
       arc(g,white,[[-.607,.471,.544*t],[-.311,.873,.544*t],[.056,1.023,.544*t],[.492,.938,.544*t],[.832,.498,.544*t]],.033,21,7);
       ball(g,white,.201,.412,.56*t,.661,.203,.122,18);
       ball(g,mint,.066,.458,.679*t,.238,.073,.024,12);
       for(let j=0;j<4;j++)ball(g,white,.522+.117*j,.43+.027*j,.592*t,.226,.065,.065,12).rotation.z=.241
    }
    let neck=batch('弯曲的天鹅颈',material(0xffffff,'lacquer',.471),g);
    let spline=new T.CatmullRomCurve3([V(-.844,.22,.0),V(-.97,.432,.0),V(-.86,.713,.0),V(-.591,1.153,.0),V(-.587,1.427,.0),V(-.768,1.539,.0)]);
    neck.stem(spline.getPoints(26),f=>.086+.077*pow(1-f,4)+.024*f*f,0,(f,i)=>C(0xf4f5eb,.89+.083*cos(i*.493)),14);
    neck.done();
    ball(g,white,-.788,1.53,0,.163,.123,.127,16);
    ball(g,orange,-.974,1.485,0,.112,.041,.071,15);
    for(let t of [-1,1])ball(g,darkGlass,-.853,1.563,.109*t,.021,.023,.013,8);
    for(let j=0;j<6;j++){
       let a=j*1.466,l=r(.71,1.42);
       waveRings.strip(25,1,(u,v)=>{
          let b=a+u*l,rx=s*(1.191+.097*j+.026*v*sin(PI*u)),rz=s*(.691+.091*j+.026*v*sin(PI*u));
          return V(x+rx*cos(b),-.388+.003*sin(b*7.51),-d+rz*sin(b))
       },j%2===0?0xbaccc4:0x7b9885)
    }
 }
 swan(6.941,27.495,-.238,1.077,'01');swan(-4.699,27.817,-.424,1.086,'02');swan(-6.256,30.14,.243,.969,'03');
 waveRings.done();
 const dock=H.group('池对岸 · 码头、遮阳篷和船库');
 const cement=material(0xe4e8d9,'stucco'),windowGlass=material(0x78929b,'windows',.381),aqua=material(0x838f82,'greenRoof');
 B(dock,ledge,.483,-.183,-40.21,61.084,.631,11.12);
 B(dock,gray,-.975,-.166,-35.229,16.417,.487,2.185);
 B(dock,cement,1.653,1.497,-38.676,6.761,2.748,6.427);
 B(dock,white,1.616,2.953,-38.614,7.369,.363,7.146);
 B(dock,cement,1.631,3.784,-38.752,3.211,1.339,3.976);
 B(dock,white,1.631,4.443,-38.752,3.366,.104,4.096);
 for(let j=0;j<4;j++){
    let x=-.687+j*1.561;
    B(dock,windowGlass,x,1.446,-35.433,.919,.774,.083);
    B(dock,cement,x,1.883,-35.349,1.103,.074,.178);
    B(dock,cement,x,1.039,-35.349,1.082,.071,.173);
    B(dock,gray,x,1.436,-35.378,.036,.774,.031)
 }
 for(let j=0;j<=43;j++){
    let x=-1.928+j*.166;
    rod(dock,ironLight,[x,3.103,-35.167],[x,3.906,-35.167],.016,.016,5)
 }
 for(let h of [3.176,3.891])rod(dock,ironLight,[-1.928,h,-35.167],[5.219,h,-35.167],.026,.026,8);
 B(dock,white,-4.96,1.783,-34.491,7.329,.164,1.909);
 for(let j=0;j<6;j++)B(dock,cement,-8.276+j*1.359,.856,-33.741,.062,1.712,.062);
 for(let i=0;i<10;i++){
    let x=-7.517+i*.886;
    B(dock,white,x,.433,-32.798,.822,.102,1.391);
    for(let s of [-1,1]){
       ball(dock,white,x+.318*s,-.128,-32.764,.141,.341,.813,11);
       rod(dock,i%3===1?orange:mint,[x+.308*s,-.028,-32.001],[x+.309*s,.438,-32.39],.039,.039,7);
       B(dock,orange,x+.332*s,.174,-32.319,.084,.371,.287)
    }
 }
 B(dock,aqua,29.41,1.147,-46.149,8.393,2.294,4.518);
 B(dock,greenOak,29.44,2.311,-46.2,9.094,.223,5.279);
 for(let i=0;i<4;i++){
    B(dock,darkGlass,26.572+i*1.633,1.159,-43.871,1.334,1.897,.098);
    B(dock,mint,26.572+i*1.633,2.122,-43.695,1.348,.049,.367)
 }
 B(dock,cement,25.47,.038,-46.673,5.058,.381,11.138);
 K.seed(518033);
 const branch=batch('公园树木 · 枝杈、节疤和树根',effect(material(0xffffff,'treeBark',.951),'parkBranches','',`
    vec3 p=herbP;
    float bark=nnP(vec2(p.x*17.+p.z*13.,p.y*2.16)+.643*nnP(p.xy*2.41));
    float cut=nnP(p.xz*61.+p.y*9.66);
    outgoingLight*=.619+.511*bark+.369*cut;
    outgoingLight+=vec3(.009,.014,.016)*(1.-abs(normal.z));
 `,wetShader));
 const canopy=batch('前后树冠 · 叶簇和枝影',effect(material(0xffffff,'leafClumps',.92),'parkCrown',`
    float sway=smoothstep(1.1,3.8,herbP.y);
    transformed.x+=sway*.0164*sin(herbTime*.946+herbP.z*1.721);
    transformed.y+=sway*.0107*cos(herbTime*.887+herbP.x*1.144);
 `,`
    vec3 p=herbP;
    float d=distance(cameraPosition,p);
    // Three planes of irregular stippling keep the far canopy from stretching
    // as the line of sight changes from the entrance to the deck.
    vec2 uv=p.xy+vec2(.316,.423)*p.z;
    float wide=nnP(uv*1.38)*.551+nnP(p.zy*1.56)*.449;
    float a=nnP(p.xy*6.124+wide*2.31);
    float b=nnP(p.zy*10.54+p.x*4.524+.84*a+vec2(.04,.19)*sin(herbTime*.971));
    float c=nnP(p.xz*14.81+p.y*6.74);
    float shade=.319*a+.37*b+.311*c;
    float flake=smoothstep(.634,.845,shade);
    float leafPatch=smoothstep(.327,.628,a*.44+.56*wide);
    float spring=smoothstep(-4.3,2.576,p.x)*.31+smoothstep(.514,4.149,p.y)*.29;
    float back=smoothstep(15.,43.,-p.z);
    float needled=smoothstep(.394,.676,shade);
    vec3 untreated=outgoingLight;
    outgoingLight=outgoingLight*(.23+.237*shade+.174*needled+.254*leafPatch);
    outgoingLight+=diffuseColor.rgb*(.177+.546*leafPatch+.87*flake)*(.782+spring);
    outgoingLight+=mix(vec3(.003,.011,.015),vec3(.018,.042,.053),back)*(.326+.628*shade);
    outgoingLight+=vec3(.091,.132,.029)*flake*spring*leafPatch;
    // Blue-green wash under the tree line, with broken yellow-green
    // highlights in the higher sprays. Preserve the entry foliage.
    float woods=smoothstep(11.6,17.9,-p.z);
    float mass=nnP(p.xy*1.63+p.z*.486)*.487+nnP(p.zy*3.72+p.x*1.429)*.299+.214*shade;
    float sunlit=smoothstep(.403,.649,mass);
    vec3 wash=diffuseColor.rgb*(.469+.414*sunlit+.224*shade)+untreated*.283;
    wash=wash*vec3(1.017,1.149,.926)+vec3(.002,.013,.018)*(.894-.34*sunlit);
    wash*=.797+.233*smoothstep(.1,3.3,p.y);
    float glaze=nnP(p.xy*.507+p.z*.142)*.622+nnP(p.zy*.613+p.x*.391)*.378;
    wash*=.619+.543*smoothstep(.273,.682,glaze);
    wash+=vec3(.018,.029,.005)*smoothstep(.541,.693,glaze)*sunlit;
    outgoingLight=mix(outgoingLight,wash,woods);
 `,wetShader));
 const foliage=batch('向光的夏叶 · 叶柄与折面',effect(material(0xffffff,'youngLeaves',.823),'parkFoliage',`
    float sway=smoothstep(1.1,3.8,herbP.y);
    transformed.x+=sway*.0164*sin(herbTime*.946+herbP.z*1.721)+.0054*sin(herbP.z*15.629+herbTime*2.461);
    transformed.y+=sway*.0107*cos(herbTime*.887+herbP.x*1.144)+.0037*cos(herbP.x*24.34+herbTime*2.049);
 `,`
    float glint=smoothstep(.574,.879,nnP(herbP.xy*7.37+herbP.z));
    float side=smoothstep(-3.1,2.386,herbP.x)*.271+.729*smoothstep(.769,4.52,herbP.y);
    outgoingLight+=diffuseColor.rgb*(.161+.433*glint)*(.671+.329*side);
    outgoingLight+=vec3(.047,.073,.02)*glint*side+vec3(.004,.011,.013)*(1.-side);
 `,wetShader));
 const cool=[0x173229,0x214535,0x142d2d,0x254135,0x2f482b],jade=[0x456535,0x5a8142,0x335c35,0x6f8d42,0x3a6245],lime=[0xa5c25b,0x639140,0x87a646,0x7f9b36,0xb5c65b];
 // Leaves are folded across the midrib. Use a short irregular fan per growing
 // tip, leaving tiny apertures between fans where the sky can shine through.
 function fan(p,dir,len,palette,count){
   let a=atan2(dir.z,dir.x),c=C(pick(palette),r(.737,1.12)),v=dir.clone().normalize();
   let tip=p.clone().addScaledVector(v,len*.818);
   if(len>.124)branch.stem([p,tip],.0035,.0011,0x525e32,3);
   for(let k=0;k<count;k++){
      let t=k/count,b=a+(k%2?-1:1)*r(.34,1.31),size=len*r(.446,.94);
      let q=p.clone().lerp(tip,t),u=V(cos(b),v.y*.562+r(-.33,.42),sin(b)).normalize();
      let w=V(-sin(b),r(-.879,.879),cos(b)).normalize().multiplyScalar(size*r(.157,.292));
      let m=q.clone().addScaledVector(u,.528*size),end=q.clone().addScaledVector(u,size);end.y-=size*r(.049,.196);
      const leafColor=C(c,r(.744,1.165)),b0=foliage.add(q,C(leafColor,.72));
      foliage.add(m.clone().sub(w),leafColor);
      foliage.add(m.clone().addScaledVector(Y,size*.078),C(leafColor,1.18));
      foliage.add(m.clone().add(w),C(leafColor,.921));
      foliage.add(end,C(leafColor,1.061));
      foliage.idx.push(b0,b0+1,b0+2,b0+2,b0+1,b0+4,b0,b0+2,b0+3,b0+3,b0+2,b0+4)
   }
 }
 function clump(q,w,h,z,palette,n=8,m=5,amount=.0){
    let col=pick(palette);
    let filled=amount?.718:.869;
    canopy.globe(q,w*filled,h*filled,z*filled,(t,i,p)=>C(col,(.492+.749*t)*r(.761,1.186)),n,m,.224);
    if(!amount)return;
    const turn=r(0,TAU),count=amount+4;
    for(let i=0;i<count;i++){
       let a=turn+2.39996*i,t=(i+.5)/count,y=2*t-1,k=sqrt(1-y*y),v=V(cos(a)*k,y,sin(a)*k),scale=r(.609,.785);
       let p=q.clone().add(V(w*v.x*scale,h*v.y*scale,z*v.z*scale));
       let light=(v.y>.53&&v.x<.29&&palette!==cool)?lime:palette;
       let lobe=C(pick(light),r(.794,1.185)*(.683+.486*t));
       if(i%2===0)canopy.globe(p,w*.334,h*.328,z*.312,(s,j)=>C(lobe,.596+.566*s),6,4,.29);
       if(i%4===0)branch.stem([q,p],.0065,.0034,0x394129,4);
       fan(p,v,min(r(.112,.16),w*.466),light,6);
       if(amount>6){
          let fork=V(cos(a+.873),r(-.51,.774),sin(a+.873));
          fan(p.clone().addScaledVector(v,.021),fork,r(.092,.147),light,6)
       }
    }
 }
 // Background 518 has an open patch between the sign and the boat shed on
 // the left. On the right only the crown projects above the white bridge.
 // Branch paths follow those silhouettes; no advance into the passage at eye level.
 function trunk(points,radius){
    const path=points.map(p=>V(...p));
    branch.stem(path,radius,radius*.36,(f,i,p)=>C(0x3c332a,.796+.23*cos(i*2.737)+.243*f),12,.133);
    let base=path[0];
    for(let j=0;j<7;j++){
       let a=j*2.399;
       branch.stem([base.clone().addScaledVector(Y,.594),base.clone().add(V(.316*sin(a),.193,.316*cos(a))),base.clone().add(V(.718*sin(a),.126,.717*cos(a)))],.117,.013,0x383229,6,.129)
    }
 }
 trunk([[-5.618,-.12,-8.452],[-5.442,.914,-8.46],[-5.22,1.872,-8.42],[-5.317,2.764,-8.249],[-5.022,3.953,-8.042],[-4.871,5.265,-8.384]],.337);
 trunk([[-7.944,-.03,-10.193],[-7.61,1.089,-10.044],[-7.411,3.112,-10.016],[-6.945,5.712,-10.14]],.356);
 trunk([[6.567,-.122,-7.347],[6.514,.974,-7.443],[6.293,1.883,-7.398],[6.019,2.871,-7.326],[5.899,4.031,-7.754],[5.674,5.222,-7.866]],.303);
 trunk([[9.143,-.217,-10.513],[9.197,.997,-10.453],[8.963,2.199,-10.361],[8.535,3.195,-10.187],[8.536,4.644,-10.121]],.286);
 function limb(points,radius,palette,branches,size=1){
    let pts=points.map(p=>V(...p));
    branch.stem(pts,radius,.014,0x332f25,9,.143);
    for(let i=0;i<branches;i++){
       let t=.036+.963*i/branches,loc=(pts.length-1)*t,n=floor(loc),p=pts[n].clone().lerp(pts[n+1],loc-n),q=p.clone().add(V(r(-.265,.279),r(-.243,.243),r(-.563,.653)).multiplyScalar(size));
       branch.stem([p,p.clone().lerp(q,.582).addScaledVector(Y,-.048),q],.027,.0034,0x443b29,5);
       let w=r(.301,.518)*size*(1.141-.378*t);
       clump(q,w,w*r(.519,.847),w*.91,t>.823&&palette===jade?lime:palette,8,5,10)
    }
 }
 // Stagger the upper and lower fans so the slivers of light show through.
 limb([[-5.228,1.863,-8.429],[-4.853,2.263,-8.524],[-4.172,2.362,-8.811],[-3.33,2.169,-9.034],[-2.118,1.961,-9.317],[-1.57,1.836,-9.391]],.134,cool,24,1.038);
 limb([[-5.329,2.745,-8.257],[-4.764,2.898,-8.261],[-3.871,2.586,-8.261],[-2.971,2.221,-8.649],[-1.635,1.962,-8.686]],.087,jade,16,.792);
 limb([[-5.228,1.872,-8.421],[-4.629,1.329,-8.636],[-3.353,1.469,-8.992],[-2.473,1.265,-9.221]],.122,cool,14);
 limb([[-5.311,2.736,-8.249],[-4.778,3.643,-8.047],[-3.813,3.573,-7.926],[-2.828,3.693,-7.854],[-2.264,3.542,-7.776]],.138,cool,16,1.276);
 limb([[-5.014,3.92,-8.049],[-4.192,4.341,-7.866],[-3.167,4.229,-7.878],[-1.836,4.422,-7.804],[-1.46,4.523,-7.659]],.117,jade,19,1.123);
 limb([[-7.403,3.102,-10.015],[-6.42,3.571,-10.174],[-5.825,3.892,-10.014],[-4.699,3.714,-10.487],[-3.853,3.697,-10.101]],.178,cool,16,1.753);
 limb([[6.298,1.884,-7.382],[5.87,2.214,-7.397],[5.477,2.613,-7.726],[4.992,2.378,-7.951],[4.253,2.32,-7.994]],.148,cool,17,.991);
 limb([[6.019,2.876,-7.34],[5.11,3.058,-7.471],[4.25,3.076,-7.638],[3.582,2.978,-7.848],[3.123,2.866,-7.824]],.139,jade,23,.94);
 limb([[5.904,4.023,-7.741],[5.023,4.255,-7.733],[4.235,4.058,-7.564],[3.753,3.888,-7.282],[3.464,3.602,-7.224]],.132,jade,22,1.221);
 limb([[8.538,3.17,-10.193],[7.774,3.082,-10.449],[6.664,3.215,-10.589],[5.175,2.838,-10.634]],.118,cool,15,1.401);
 // Deeper foliage stays behind both signboards. The fence shadows cross
 // a solid, planted slope all the way to the western edge of the camera.
 for(let i=0;i<78;i++){
    let x=r(-10.281,-4.142),d=r(8.081,11.31),w=r(.439,1.023);
    clump(V(x,r(.483,3.917),-d),w,w*r(.717,1.153),w,cool,9,6,i<19?5:0)
 }
 for(let j=0;j<39;j++){
    let d=r(6.481,9.684),w=r(.326,.734),z=r(.287,.674),h=r(.273,.59);
    let x=clearOfRight(d,w,z)+r(.057,1.688);
    clump(V(x,h*.655,-d),w,h,z,j%3?jade:cool,8,5,j<24?6:2)
 }
 for(let j=0;j<41;j++){
    let x=r(-8.612,.914),d=r(9.725,10.4);
    clump(V(x,.076,-d),r(.285,.573),r(.144,.393),r(.261,.448),jade,8,5,3)
 }
 // Tiny groundcover may meet the post; elevated growth remains outside the fence.
 for(let j=0;j<29;j++){
    let d=r(5.326,6.694),x=max(3.865,rightBank(d)+.172)+r(.0,1.134);
    clump(V(x,r(.053,.101),-d),r(.121,.268),.125,.18,cool,7,4,5)
 }
 for(let row of [-1,1])for(let j=0;j<466;j++){
    let x=row<0?r(-4.91,-.814):r(3.736,6.612),d=row<0?7.132+(3.472+x)*.276+r(-.198,.071):r(5.851,6.991),height=r(.039,.178);
    if(row>0)x=max(rightBank(d)+.127,x);
    if(x<-3.654)d-=.417;
    let p=V(x,0,-d);
    for(let k=0;k<5;k++){
       let a=2.399*k+r(-.294,.285);
       foliage.leaf(p,V(.414*sin(a),1,.415*cos(a)),height*r(.541,1.151),r(.0031,.011),C(pick(jade),r(.49,.817)),.128,3,-.238)
    }
 }
 // Behind the projecting island, backlit twigs show through the wooded bank.
 // Each spray has a shaded, folded midrib with smaller, lighter tips.
 const under=[0x15392e,0x12372f,0x23452d,0x194234,0x1c4431];
 const groveGreen=[0x4a7743,0x446939,0x5e8450,0x457453,0x51824b];
 const meadowGreen=[0x709544,0x7e9d47,0x668b38,0x96ab50,0x619446];
 const woods=[0x373729,0x3b402c,0x38382d,0x3e4730];
 function spray(p,a,L,rise,W,col){
    const u=V(cos(a)*L,rise,sin(a)*L),w=V(-sin(a)*W,W*r(-.43,.43),cos(a)*W);
    const q=p.clone().addScaledVector(u,.56),end=p.clone().add(u);
    let i=canopy.add(p,C(col,.632));
    if(L>.496){
       // Wide sprays split into smaller outer lobes, bowing under their own weight.
       const fold=(t,v,dy)=>p.clone().addScaledVector(u,t).addScaledVector(w,v).addScaledVector(Y,dy*W);
       canopy.add(fold(.277,-.794,.076),C(col,.819));
       canopy.add(fold(.682,-.929,.032),C(col,.978));
       canopy.add(fold(1,.044,-.282),C(col,1.096));
       canopy.add(fold(.781,.849,-.099),C(col,.866));
       canopy.add(fold(.334,.71,.013),C(col,.756));
       canopy.add(fold(.572,0,.265),C(col,1.121));
       for(let j=0;j<6;j++)canopy.idx.push(i+6,i+j,i+(j+1)%6);
       return
    }
    canopy.add(q.clone().sub(w),C(col,.94));
    canopy.add(q.addScaledVector(Y,W*.36),C(col,1.12));
    canopy.add(q.clone().add(w).addScaledVector(Y,-W*.46),C(col,.772));
    canopy.add(end,C(col,1.185));
    canopy.idx.push(i,i+1,i+2,i+2,i+1,i+4,i,i+2,i+3,i+3,i+2,i+4)
 }
 // The conifer in 518 has an irregular, open tip and hanging side sprays.
 function pine(x,z,h){
    const root=V(x,.031,z),needles=[0x103b33,0x164432,0x264634,0x1b4834,0x204b39];
    const stem=t=>root.clone().add(V(.157*t+.098*sin(5*t),h*t,.131*sin(4*t)));
    branch.stem(Array.from({length:17},(_,j)=>stem(j/16)),h*.014,.009,0x393e2a,9,.108);
    for(let j=0;j<17;j++){
       const t=.109+.879*j/16,span=h*(.028+.313*(1-t))*(.988+.112*sin(j*2.237)),amount=11-floor(5*t);
       for(let i=0;i<amount;i++){
          let a=i*TAU/amount+j*2.493+r(-.19,.19),len=r(.732,1.142)*span,dir=V(sin(a),0,cos(a));
          let p=stem(t+r(-.011,.013)),v=p.clone().addScaledVector(dir,len);v.y-=len*r(.137,.372);
          let m=p.clone().lerp(v,.566).addScaledVector(Y,-len*.066);
          branch.stem([p,m,v],len*.023,.006,0x384431,4);
          const c=pick(needles),light=pick(groveGreen);
          for(let k=0;k<6;k++){
             const q=k<3?p.clone().lerp(m,(k+1)/3):m.clone().lerp(v,(k-2)/3);
             const scale=.189+len*(.449-.042*k);
             const heart=grad(c,light,.018+.046*k);
             for(let u=0;u<4;u++){
                let rot=PI/2-a+(u-1.5)*.775;
                spray(q,rot,scale*r(.626,.984),scale*r(-.578,.348),scale*r(.294,.436),C(heart,r(.723,1.137)))
             }
             for(let s of [-1,1]){
                const rot=PI/2-a+s*r(.633,1.29),l=len*(.43-.045*k)*r(.784,1.172)+.063;
                const tip=q.clone().add(V(l*cos(rot),l*r(-.338,-.053),l*sin(rot)));
                branch.stem([q,tip],l*.023,.003,0x394931,3);
                const hue=grad(c,light,r(.051,.553)*(.43+.094*k));
                for(let n=0;n<4;n++){
                   let start=q.clone().lerp(tip,n/4),u=rot+(n%2?-1:1)*r(.299,1.07);
                   const L=l*r(.462,1.049);
                   spray(start,u,L,L*r(-.481,.254),L*r(.276,.488),C(hue,r(.714,1.17)))
                }
             }
          }
       }
    }
 }
 pine(13.192,-46.698,15.114);
 pine(34.71,-47.473,11.643);
 K.seed(518040);
 // Rosettes are attached to alternate junctions on a fork, with shadow
 // below each junction and small sunlit leaves following the outer edge.
 function rosette(p,rot,len,shade,sunlit,light,small){
    let base=grad(shade,sunlit,light),lift=r(.154,.564)*len;
    for(let k=0;k<5;k++){
       const a=rot+2.39996*k+r(-.353,.361),l=len*r(.625,1.073);
       const rise=lift-l*k*.113,leaf=C(base,r(.718,1.151));
       spray(p,a,l,rise,l*r(.305,.612),leaf);
       if(small&&k<4){
          const tip=p.clone().add(V(cos(a)*l*.684,rise*.712,sin(a)*l*.684));
          spray(tip,a+r(-.572,.601),l*r(.286,.59),l*r(-.069,.327),l*r(.091,.191),C(leaf,r(.89,1.417)))
       }
    }
 }
 function woodland(x,d,h,R,close){
    const root=V(x,-.104,-d),lean=V(r(-.26,.26)*R,0,r(-.244,.183)*R),bark=pick(woods);
    const dark=pick(under),light=pick(groveGreen),rot=r(-PI,PI),tint=r(.58,.954);
    const trunk=t=>root.clone().addScaledVector(lean,t).add(V(.058*R*sin(6.2*t),t*h,.043*R*cos(7.34*t)));
    const tree=[trunk(0),trunk(.31),trunk(.65),trunk(.944)];
    branch.stem(tree,.026*h,.005*h,bark,6,.099);
    const n=close?10:11;
    for(let i=0;i<n;i++){
       const t=i/(n-1),s=.099+.827*t,ix=s<.31?0:s<.65?1:2;
       const p=tree[ix].clone().lerp(tree[ix+1],(s-[0,.31,.65][ix])/[.31,.34,.294][ix]);
       const a=rot+2.4*i+r(-.307,.381),spread=(.641+.224*sin(PI*t)-.549*t*t)*R*r(.771,1.15);
       let q=p.clone().add(V(cos(a)*spread,R*r(.328,.69)*(1-.726*t*t),sin(a)*spread));
       let m=p.clone().lerp(q,.509).addScaledVector(Y,-.071*R);
       branch.stem([p,m,q],R*.034,R*.006,bark,4);
       for(let k=0;k<4;k++){
          const start=k===0?p.clone().lerp(m,.593):m.clone().lerp(q,(k-1)/2);
          const dir=a+(k%2?1:-1)*r(.684,1.83),l=r(.163,.364)*R;
          const tip=start.clone().add(V(l*cos(dir),l*r(.139,.867),l*sin(dir)));
          branch.stem([start,tip],R*.013,.002,bark,3);
          let amount=(.097+.48*t+.098*k)*tint+r(-.078,.087);
          rosette(tip,dir,R*r(.337,.558),dark,light,amount,close||k>1);
          if(k===1)rosette(start,a,R*.589,dark,light,amount*.584,false)
       }
    }
 }
 // Two depths follow the low saddle behind the boat shed, the higher
 // wooded crest to its right and the low, hazier bank beyond the landing.
 for(let band=0;band<2;band++){
    const n=band?34:29;
    for(let j=0;j<n;j++){
       let d=band?r(55.821,61.851):r(46.572,52.133),s=-.876+1.99*(j+r(.063,.929))/n;
       if(!band&&s>.344&&s<.753)d=max(d,55.748);
       const x=s*d,R=r(2.96,4.193);
       let crest=.159+.049*cos(11.938*(s-.068))+.015*sin(s*21.191)+.009*sin(36.3*s+1.15);
       if(s>.172)crest=.138+.021*cos(16.26*s)-.009*cos(29.13*s);
       const h=1.092+d*crest+r(-.417,.416)-R*.362-(band?0:1.06);
       woodland(x,d,h,R,false)
    }
 }
 for(let i=0;i<14;i++){
    const d=r(52.26,57.32);
    woodland(r(14.176,53.28),d,r(4.461,6.919),r(2.257,3.738),false)
 }
 // Behind the trunks the planted shore rises into a wooded slope.
 // It closes the gaps above the water, well below the irregular crowns.
 canopy.strip(214,20,(s,t)=>{
    const x=-67+s*155,shore=44.23+10.124*ease(x,17,21);
    const d=mix(shore,67.16,t)+.461*noise(1.17*x,2.24*t),a=x/d;
    const crest=a<.178 ? .131+.039*cos(11.938*(a-.068)):.106+.017*cos(16.26*a);
    const y=-1.326+(2.286+crest*d)*sin(PI*.597*t)+.277*noise(x*.688,t*7.33);
    return V(x,y,-d)
 },(p,s,t)=>C(grad(0x234335,0x38654a,t),.844+.131*noise(p.x,p.z)));
 // The front stand follows the outer bank, well behind the handrail.
 for(let j=0;j<36;j++){
    const d=r(19.872,49.44),x=rightBank(d)+r(6.091,12.673);
    woodland(x,d,r(2.453,5.26),r(1.47,2.212),true)
 }
 // Shoots are confined to the same planting strip as their roots. Reserve
 // space for the full leaf span and the diagonal of the sloping bank.
 function shrub(x,d,w,h,z,near,luminous){
    const root=V(x,.004,-d),shade=pick(under),sunlit=pick(luminous?meadowGreen:groveGreen);
    const bark=pick(woods),rot=r(0,TAU),n=near?7:6;
    for(let i=0;i<n;i++){
       const a=rot+i*2.4+r(-.167,.187),u=i/(n-1),span=.771-.67*u*u;
       const p=root.clone().add(V(cos(a)*w*span,h*(.233+.754*u)*r(.851,1.082),sin(a)*z*span));
       const mid=root.clone().lerp(p,.503).addScaledVector(Y,h*.131);
       branch.stem([root,mid,p],min(.023,h*.041),.0017,bark,3);
       for(let k=0;k<3;k++){
          const q=k===0?mid:mid.clone().lerp(p,k*.5),len=min(w,z)*r(.334,.509)*(1.17-.138*k);
          const light=(.141+.528*u+.161*k)*r(.813,1.078);
          rosette(q,a+2.399*k,len,shade,sunlit,light,near&&k>0)
       }
    }
 }
 for(let j=0;j<117;j++){
    const d=r(32.403,42.42),w=r(.438,1.857),z=r(.472,1.261);
    const x=r(5.927,clearOfLeft(d,w,z)-.323);
    const crest=.562+2.21*Math.exp(-.147*(x-8.447)**2)+.279*sin(x*1.557);
    shrub(x,d,w,r(.534,1.181)*crest,z,false,x<10||j%3!==0)
 }
 for(let j=0;j<143;j++){
    const d=r(A+.46,A+D+3.117),w=r(.423,1.283),z=r(.371,1.873);
    const a=r(.029,5.677),x=clearOfRight(d,w,z)+a;
    const h=.248+r(.296,.769)*ease(a,0,4.1);
    shrub(x,d,w,h,z,d<26,j%3!==0)
 }
 for(let j=0;j<117;j++){
    const d=r(12.381,46.609),w=r(.551,1.827),z=w*.864;
    const x=max(rightBank(d)+r(4.625,10.184),clearOfRight(d,w,z));
    shrub(x,d,w,r(.837,2.934),z,d<30,j%4===0)
 }
 // Hem the waterline with low shoots between the trunks.
 for(let j=0;j<57;j++){
    const x=-39.73+1.026*j+r(-.322,.322);
    shrub(x,r(47.583,50.414),r(.991,1.843),r(1.194,2.713),r(.902,1.52),false,false)
 }
 // Keep the original random stream for the near branches over the gate.
 K.seed(1583902001);
 // Light catches individual branches along the two outer crown silhouettes.
 limb([[-5.367,2.712,-8.26],[-4.412,3.129,-8.756],[-3.532,3.076,-8.904],[-2.862,3.269,-9.031]],.09,cool,14,.998);
 limb([[6.02,2.877,-7.342],[5.211,3.489,-7.842],[4.538,3.492,-7.924],[3.693,3.324,-8.225]],.09,jade,14,1.051);
 limb([[6.214,2.133,-7.41],[5.746,2.319,-7.841],[5.331,2.39,-8.146],[5.03,2.237,-8.272]],.079,cool,13,.771);
 for(let i=0;i<21;i++){
    const q=V(r(-4.254,-1.273),.201,-r(8.958,9.936));
    clump(q,r(.244,.591),r(.137,.373),r(.266,.642),jade,8,5,3)
 }
 branch.done();canopy.done();foliage.done();
 const bank=batch('池岸 · 树下的泥土、驳岸与桥头坡道',material(0xffffff,'pondBank',.944));
 bank.strip(46,26,(s,t)=>{
    let x=-3.58-s*11.21,d=6.596+t*8.719+.26*sin(3.54*s);
    let edge=ease(t,.063,.154)*(1-ease(t,.579,.896));
    return V(x,-.471+edge*(.64+.103*noise(x,d))*ease(s,.023,.081),-d)
 },p=>C(0x3f4e34,.777+.133*noise(p.x,p.z)));
 bank.strip(57,32,(s,t)=>{
    let d=5.991+t*5.184,x=rightBank(d)+.037+s*9.661;
    return V(x,.026+ease(s,.0,.211)*(.146+.063*noise(x,d)),-d)
 },p=>C(0x58643b,.74+.14*noise(p.x,p.z)));
 bank.strip(31,78,(s,t)=>{
    let p=board(t*1.17,W+.263+s*9.846,0);
    p.y=-.667+ease(s,.0,.247)*(1.159+.143*noise(p.x,p.z));
    return p
 },(p,s)=>C(s<.164?0x776d55:0x516337,.876+.151*noise(p.x*2.19,p.z*2.641)));
 bank.strip(58,23,(s,t)=>{
    let d=30.311+10.982*t+.931*sin(5.514*s),x=3.194+min(16.435,leftBank(d)-3.512)*s;
    return V(x,-.766+ease(t,0,.278)*(.826+.083*noise(x,d))*ease(s,0,.157)*(1-ease(s,.839,1)),-d)
 },p=>C(0x676545,.804+.18*noise(p.x,p.z)));
 for(let k=0;k<142;k++){
    let p=board(r(.04,1.068),W+r(.458,1.713),0),a=r(.194,.582);p.y=-.251;
    p.x=max(p.x,clearOfRight(-p.z,a,a*.84));
    bank.globe(p,a,a*.689,a*.84,C(0x62644b,r(.662,1.318)),8,4,.294)
 }
 bank.done();
 const rightPost=G(border,3.761,.003,-5.929,-.149);
 B(rightPost,burnt,0,.479,0,.144,.958,.158);
 B(rightPost,iron,0,.961,0,.169,.041,.176);
 B(rightPost,bronze,0,.716,0,.152,.026,.176);
 beam(border,railwood,V(3.818,.857,-5.928),V(5.501,1.056,-8.228),.086,.081);
 beam(border,railwood,V(3.818,.121,-5.928),V(5.501,.148,-8.228),.059,.067);
 for(let i=0;i<23;i++){
    let a=i/23;
    B(border,railPole,3.818+1.683*a,.476+.114*a,-5.928-2.3*a,.027,.749+.166*a,.027)
 }
 const lane=H.group('对岸桥头 · 公园小路和远处指示牌');
 B(lane,gray,24.942,-.092,-54.313,33.15,.259,14.485);
 B(lane,greenOak,24.953,.684,-50.97,6.976,1.276,.23);
 B(lane,iron,24.953,1.363,-50.97,7.073,.091,.319);
 for(let j=0;j<28;j++){
    let x=21.64+j*.246;
    B(lane,burnt,x,.751,-50.833,.076,1.284,.051)
 }
 for(let j=0;j<4;j++){
    const x=26.572+j*1.633;
    B(dock,cement,x,.587,-43.765,1.232,.576,.139);
    B(dock,mint,x,1.427,-43.741,.034,.96,.034);
    B(dock,mint,x,1.463,-43.741,1.218,.039,.039);
    B(dock,white,x,1.918,-43.769,1.22,.039,.058);
    B(dock,ledge,x,.141,-43.586,1.56,.192,.562)
 }
 B(dock,iron,29.44,2.153,-43.54,9.145,.073,.171);
 B(dock,railPole,29.44,2.062,-43.736,9.12,.083,.117);
 B(lane,ledge,24.339,.114,-47.648,5.204,.208,10.643);
 for(let j=0;j<29;j++){
    B(lane,j%4===0?deckMid:deckLight,24.339,.211,-42.509-j*.365,4.739,.026,.362);
 }
 for(let x of [22.657,24.184,25.716]){
    B(lane,bronze,x,.586,-44.978,.091,.744,.098);
    B(lane,ironLight,x,.94,-44.978,.11,.062,.107);
    B(lane,mint,x,.779,-44.978,.097,.073,.103)
 }
 for(let x of [28.978,32.218])for(let j=0;j<5;j++){
    B(lane,railPole,x,.648,-41.775-j*1.014,.086,1.034,.086);
    if(j<4)for(let y of [.61,1.064])B(lane,railGold,x,y,-42.282-j*1.014,.063,.059,1.024)
 }
 for(let x of [21.941,26.803]){
    for(let j=0;j<5;j++){
       B(lane,railPole,x,.669,-42.338-j*1.661,.089,.951,.094);
       B(lane,burnt,x,.227,-42.338-j*1.661,.133,.183,.126)
    }
    for(let y of [.671,1.069])rod(lane,railGold,[x,y,-42.338],[x,y,-48.982],.04,.04,8)
 }
 B(lane,ledge,19.022,.341,-39.461,1.235,.776,.256);
 B(lane,material(0xf2eeb1,'map'),19.022,.969,-39.468,1.191,.831,.26);
 for(let x of [18.422,19.622])B(lane,iron,x,.772,-39.448,.057,1.322,.276);
 const turn=V(2.067,1.407,-4.067),bar=V(2.407,1.449,-5.157),rightAim=V(5.272,.816,-11.311);
 const near=V(4.342,1.51,-9.627),farAim=V(13.38,.453,-25.226),home=V(0,1.48,0),homelook=V(0,1.449,-9.41);
 const pivot=V(2.766,1.452,-6.091),pass=V(3.214,1.471,-6.965),enter=V(3.683,1.482,-8.324);
 const gatePath=new T.CatmullRomCurve3([bar,pivot,pass,enter,near]);
 const returnPath=new T.CatmullRomCurve3([near,enter,pass,pivot,bar,V(1.88,1.475,-4.014),V(.55,1.495,-1.356),home]);
 function steer(from,to,s){return from.clone().lerp(to,s)}
 H.pose=(p,t)=>{
    let eye,look,fov,focus;
    if(id===49){
       // Use the final 16 frames for the abrupt stop. The water alone retains movement.
       let u=min(1,p*161/146),v=ease(u),run=.415*v+.585*u;
       eye=steer(V(-.641,1.446,.029),turn,run);
       eye.x+=.071*sin(PI*u);eye.y+=.014*sin(t*9.69)*sin(PI*u);
       look=steer(V(-1.879,.566,-6.657),V(3.869,.657,-12.778),ease(u,0,.958));
       look.y+=.369*sin(PI*u);
       fov=38.028;focus=mix(5.561,2.609,v)+ease(u,.622,1)*12.14;
       H.aperture=.00157
    }else if(id===57){
       let s=ease(p);
       eye=steer(turn,bar,s);look=steer(V(2.658,.633,-6.813),rightAim,s);
       fov=mix(27.361,34.216,s);
       focus=mix(2.124,7.674,ease(p,.153,.884));H.aperture=.00371
    }else if(id===58){
       let s=.181*p+.819*ease(p);
       eye=gatePath.getPointAt(s);eye.y+=.0134*sin(PI*p)*sin(10.901*t);eye.x+=.0066*sin(PI*p)*sin(t*5.45);
       look=steer(rightAim,farAim,ease(p));
       fov=34.216;focus=mix(7.674,12.751,ease(p));H.aperture=mix(.00371,.00134,ease(p))
    }else{
       let s=ease(p,0,.974);
       eye=returnPath.getPointAt(s);
       let direction=steer(farAim.clone().sub(near).normalize(),homelook.clone().sub(home).normalize(),ease(p,.087,.922));
       direction.y-=.058*sin(PI*s);
       look=eye.clone().addScaledVector(direction,mix(near.distanceTo(farAim),home.distanceTo(homelook),s));
       fov=mix(34.216,43.103,s);focus=mix(12.751,7.56,s);H.aperture=.00129
    }
    cam(eye.toArray(),look.toArray(),fov);H.focus=focus
 };
 H.views.push(['入口全景',home.toArray(),homelook.toArray(),43.103],['桥头与挡栏',[1.035,1.172,-3.836],[2.557,.673,-6.783],39],['对岸的天鹅船',[4.431,1.316,-20.173],[6.895,.417,-27.381],31],['木桥看向公园',near.toArray(),farAim.toArray(),39]);
}

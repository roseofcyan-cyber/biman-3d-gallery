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

 // Closed members, including end caps. 'u' and 'v' in the local cross section.
 function member(g,a,b,w,d,c,ref=[0,0,1]){
   let l=unit(sub(b,a));if(abs(dot(l,ref))>.975)ref=[0,1,0];
   let v=unit(cross(l,ref)),u=cross(l,v),pos=(p,i,j)=>add(add(p,v,w*i*.5),u,d*j*.5);
   let A=[],B=[];for(let [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]]){A.push(pos(a,i,j));B.push(pos(b,i,j))}
   for(let i=0;i<4;i++)g.quad(A[i],A[(i+1)%4],B[(i+1)%4],B[i],c);
   g.quad(...A.reverse(),c);g.quad(...B,c)
 }
 function solid(g,a,b,R,c,n=10,r=R){
   let l=unit(sub(b,a)),v=unit(cross(l,abs(l[1])>.89?[1,0,0]:up)),u=cross(l,v),q=(p,R,t)=>add(add(p,v,cos(t)*R),u,sin(t)*R);
   g.surface(n,1,(x,y)=>[q(y?b:a,y?r:R,x*TAU),c]);
   for(let i=0;i<n;i++){
     let x=i*TAU/n,y=x+TAU/n;
     g.tri(a,q(a,R,y),q(a,R,x),c);g.tri(b,q(b,r,x),q(b,r,y),c)
   }
 }
 function box(g,x,y,z,w,d,h,c){member(g,[x,y-d*.5,z],[x,y+d*.5,z],w,h,c)}
 const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));

 // 两次相同的仰望。球形天幕以世界坐标追踪光源，环桁架与二十八个吊舱均可独立检视。
 const amber=id===42;
 const N=28,R=21.515,phase=.414318,omega=TAU/N,H0=1.49;
 const eye=[.297,-3.652,3.536],origin=[-R*sin(phase),R*cos(phase)+H0,0],ground=-5.48;
 const yaw=.561675,pitch=.937945,roll=.106803,frame=648.78;
 const dir=(az,ht)=>[sin(az)*cos(ht),sin(ht),-cos(az)*cos(ht)],F=dir(yaw,pitch),X=unit(cross(F,up)),Y=cross(X,F);
 function ray(x,y){let u=(x-384)/frame,v=(216-y)/frame;return unit(add(add(F,X,u*cos(roll)-v*sin(roll)),Y,u*sin(roll)+v*cos(roll)))}
 const halo=amber?ray(230,336):ray(320,117);
 H.aperture=.0019;H.near=.046;H.far=334;H.bloom=amber?.33:.26;H.exposure=amber?.94:1.03;H.vignette=.25;H.saturation=amber?1.04:1.13;
 sky(amber?0x48618b:0x6588ce,amber?0xffeaaa:0xfffefe);fog(amber?0xecad78:0xa8cafa,8.5,amber?79:58);
 hemi(amber?0xf6c79e:0xc3edff,amber?0x784d44:0xabb1e3,amber?.54:1.49);
 sun(amber?0xffba66:0xffedc8,amber?5.88:4.45,scl(halo,42),[2,2,0],11);
 sun(amber?0xff9857:0x85c6ff,amber?.6:1.31,[-12,6,-11]);
 sun(amber?0xffc182:0xfff1d8,amber?.49:1.13,[7,1,3]);
 const atmo=H.group('斜阳与高空卷云');atmo.userData.omit=true;
 H.onMode=()=>{atmo.visible=H.night};
 const secs={value:0};
 const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
   uniforms:{day:{value:amber?0:1},S:{value:V(...halo)},dawn:{value:V(...ray(139,432))},tm:secs},
   vertexShader:'varying vec3 d; void main(){d=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;uniform vec3 S,dawn;uniform float day,tm;
   float rnd(vec2 x){vec3 y=fract(x.xyx*vec3(.109,.101,.103));y+=dot(y,y.yzx+31.0);return fract((y.x+y.z)*y.y);}
   float n(vec2 x){vec2 j=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(rnd(j),rnd(j+vec2(1,0)),f.x),mix(rnd(j+vec2(0,1)),rnd(j+vec2(1)),f.x),f.y);}
   float turb(vec2 x){float a=.5,y=0.;for(int i=0;i<7;i++){y+=n(x)*a;x=mat2(1.72,-1.27,1.27,1.72)*x+11.27;a*=.51;}return y;}
   void main(){
     vec3 v=normalize(d);
     float u=length(v-S),w=length(v-dawn),h=smoothstep(.18,1.,v.y);
     float band=turb(vec2(v.x-v.z,v.y)*4.26+.007*tm);
     vec2 coord=vec2(v.x,v.z)/(v.y+.36)*4.66+.005*tm;
     float high=turb(coord*1.75+band*.21),lower=turb(coord*2.78+vec2(.08,.22));
     float veil=smoothstep(.444,.64,high*.8+.2*lower-(h-.6)*.19);
     vec3 am=mix(vec3(.22,.39,.93),vec3(.12,.37,.68),h);
     am+=vec3(.08,.61,.66)*exp(-5.*u)+vec3(.36,.26,.58)*exp(-2.*w);
     vec3 pm=mix(vec3(1.15,.61,.42),vec3(.034,.104,.23),h);
     pm+=vec3(1.26,.47,.16)*exp(-2.96*w);
     vec3 cloud=mix(vec3(.92,.46,.38)+vec3(2.95,1.25,.37)*exp(-1.6*w),vec3(1.38,1.54,1.81),day);
     cloud*=clamp(.72+(high-turb(coord*1.75+band*.21+vec2(.034,-.06)))*2.55+lower*.49,.55,1.45);
     vec3 c=mix(mix(pm,am,day),cloud,veil);
     c+=mix(vec3(4.,1.65,.18),vec3(1.2,1.39,.99),day)*(.2*exp(-2.3*u)+1.05*exp(-10.2*u)+4.*exp(-56.*u)+9.*(1.-smoothstep(.012,.014,u)));
     c+=vec3(.68,.28,.032)*exp(-3.3*w)*(1.-day);
     gl_FragColor=vec4(c,1.);
   }`
 });
 put(atmo,new T.SphereGeometry(261,64,32),skyM,...eye).userData.noShadow=true;
 const steel=amber?0x594847:0x525c78,edge=amber?0x997654:0xa6c6dc,light=amber?0xd49664:0xdbedff;
 const dark=amber?0x3d3132:0x30354b,axle=amber?0x4b3a34:0x3d4763,bolts=amber?0xb79271:0xc2cddd;
 const paint=[0xde313d,0xffc32a,0x2871d2,0xdc5173,0x48b2a5,0xef922f,0x806ee9];
 const tint=i=>amber?blend(paint[i%7],0x443335,.76):paint[i%7];
 const wheel=H.group('二十八联轮缘 · 双层桁架');wheel.userData.dynamic=true;wheel.position.fromArray(origin);
 const hub=H.group('支承和轴心'),station=H.group('候乘台和检修梯'),pods=[];
 const tr=batch(wheel,'搪漆桁架',0xffffff,.454,.33),pin=batch(wheel,'螺栓端帽与轮毂',0xffffff,.21,.41);
 const P=(a,r,z)=>[r*sin(a),-r*cos(a),z],pp=(i,d=0,z=0)=>P(phase+omega*i,R-d,z);
 const brace=(a,b,w=.075,d=w,c=steel)=>member(tr,a,b,w,d,c);
 function chord(a,b,w,h,c){
   brace(a,b,w*.65,h*.65,c);
   for(let t of [-1,1])brace(add(a,[0,0,1],t*h*.45),add(b,[0,0,1],t*h*.45),w,h*.14,t<0?axle:edge);
 }

 const aft=-2.14,fore=-.48;
 for(let i=0;i<N;i++){
   const d0=2.016,d1=.964,armC=tint(i),a=phase+omega*i;
   // Two offset hoops of angle steel, the near hoop doubled with an inspection rail.
   for(let k=0;k<2;k++){
     let u=i+k*.5,v=u+.5,fa=pp(u,d0,fore),fb=pp(v,d0,fore),ba=pp(u,d1,aft),bb=pp(v,d1,aft),railA=pp(u,2.63,.58),railB=pp(v,2.63,.58);
     chord(fa,fb,.149,.156,steel);chord(ba,bb,.126,.131,steel);
     brace(fa,ba,.082,.082,axle);brace(fa,bb,.066,.064);if(!k)brace(fb,ba,.058,.059);
     brace(railA,railB,.062,.076,edge);brace(fa,railA,.049,.052,steel);
     brace(railA,fb,.037,.042,steel);
     brace(pp(u,2.04,.035),pp(v,2.04,.035),.051,.044,axle);
     for(let xy of [fa,ba]){
       solid(pin,add(xy,[0,0,-.096]),add(xy,[0,0,.096]),.113,steel,8);
       for(let h of [-1,1])solid(pin,add(xy,[0,0,h*.096]),add(xy,[0,0,h*.114]),.061,bolts,6);
     }
   }
   // Steel cables terminate at individual ferrules at both sides of the hub.
   for(let [j,d,z] of [[1,d0,fore],[-1,d1,aft]]){
     let tip=pp(i,d,z);
     let other=P(a,1.64,j===1?-.39:-2.22);
     chord(tip,other,.12,.095,steel);
     brace(add(tip,[0,0,j*.21]),add(other,[0,0,j*.21]),.054,.057,edge);
     for(let n=1;n<=6;n++){
       let c=lerp(tip,other,(n-1)/6),b=lerp(tip,other,n/6);
       brace(c,add(b,[0,0,j*.21]),.024,.032,axle)
     }
     for(let side of [-1,1]){
       let s=pp(i+.5*side,d,z),e=P(a+side*.32,1.33,z);
       solid(tr,s,e,.015,steel,5);
       solid(pin,s,lerp(s,e,.026),.036,bolts,8,.026)
     }
   }
   // Offset yoke, twin clevis plates and the short axle carrying the freely hanging cabin.
   for(let [z,j] of [[fore,1],[aft,-1]]){
     let u=pp(i,j===1?d0:d1,z),v=pp(i,0,j>0?.41:-.41);
     brace(u,v,.123,.16,armC);
     for(let s of [-1,1])brace(add(u,[cos(a),sin(a),0],s*.078),add(v,[cos(a),sin(a),0],s*.078),.023,.199,s<0?dark:edge);
     solid(pin,pp(i,0,j*.295),pp(i,0,j*.505),.124,armC,14);
     solid(pin,pp(i,0,j*.51),pp(i,0,j*.536),.082,edge,10);
     solid(pin,pp(i,0,j*.536),pp(i,0,j*.554),.052,dark,6);
     for(let s of [-1,1])solid(pin,pp(i,.134+s*.039,j*.405),pp(i,.134+s*.039,j*.428),.029,light,6)
   }
   solid(tr,pp(i,0,-.45),pp(i,0,.45),.073,axle,14);
 }
 for(let [z,v,w,c] of [[-2.46,-2.285,1.85,dark],[-2.24,-2.1,1.72,steel],[-2.175,-.452,1.14,axle],[-.46,-.33,1.76,steel],[-.315,-.155,1.88,edge]]){
   solid(tr,[0,0,z],[0,0,v],w,c,72);
   for(let j=0;j<N;j++)solid(pin,P(j*omega,w*.857,v-.02),P(j*omega,w*.857,v+.046),.069,bolts,6)
 }
 tr.finish();pin.finish();
 const pylon=batch(hub,'箱形铸钢支脚',0xffffff,.5,.31),trans=(x,y,z)=>[x+origin[0],y,z];
 solid(pylon,trans(0,origin[1],-5.55),trans(0,origin[1],3.08),.636,axle,48);
 for(let side of [-1,1]){
   let footZ=side===1?4.84:-7.49,headZ=side===1?2.33:-4.93;
   let head=trans(0,origin[1],headZ);
   solid(pylon,add(head,[0,0,-.46]),add(head,[0,0,.46]),1.08,steel,48);
   for(let s of [-1,1]){
     let foot=trans(s*7.86,ground+.09,footZ);
     member(pylon,foot,head,.81,.85,steel);
     for(let q of [-1,1])member(pylon,add(foot,[0,0,q*.41]),add(head,[0,0,q*.41]),.95,.052,edge);
     box(pylon,foot[0],ground+.306,footZ,1.68,.726,1.72,0x818081);
     for(let q of [-1,1])for(let j of [-1,1]){
       let t=add(foot,[q*.71,.566,j*.644]);
       solid(pylon,t,add(t,[0,.139,0]),.075,bolts,6)
     }
     for(let i=1;i<13;i++)solid(pylon,lerp(foot,head,i/13),lerp(foot,head,i/13+.006),.637,axle,12)
   }
   for(let i=1;i<5;i++){
     let u=i/5;
     const p=(s,v)=>lerp(trans(s*7.86,ground+.09,footZ),head,v);
     member(pylon,p(1,u),p(-1,u),.281,.31,axle);
     for(let q of [-1,1])member(pylon,p(q,u-.2),p(-q,u),.139,.157,steel);
   }
 }
 pylon.finish();
 const deck=origin[1]-R-H0-.937,loading=batch(station,'候乘台 · 扶手和踢脚板');
 for(let i=-33;i<=33;i++)box(loading,origin[0]+i*.248,deck+.05,-.75,.242,.071,6.32,pick([0x9f9382,0xa79582,0xbb9f87]));
 for(let z of [-3.66,1.88]){
   for(let j=0;j<16;j++){
     let x=origin[0]+j-7.5;solid(loading,[x,deck,z],[x,deck+1.16,z],.039,steel,7);
     if(j<15&&!(j>5&&j<10&&z>0))for(let h of [.52,1.14])solid(loading,[x,deck+h,z],[x+1,deck+h,z],.032,edge,8);
   }
   for(let j of [-1,1])member(loading,[origin[0]+1.5*j,deck,z],[origin[0]+7.75*j,deck,z],.186,.14,dark)
 }
 
 for(let i=-3;i<=3;i++)for(let z of [-3.42,1.96]){
    let x=origin[0]+i*2.55;
    box(loading,x,(deck+ground)*.5,z,.256,deck-ground,.24,steel);
    if(i<3)member(loading,[x,deck,z],[x+2.55,ground,z],.09,.09,dark)
 }
 for(let i=0;i<16;i++){
   let z=i*.316+2.4,y=mix(deck,ground,i/16);
   box(loading,origin[0]+.51,y,z,3.05,.103,.331,edge);
   if(i%3===0)for(let s of [-1,1])solid(loading,[origin[0]+.51+s*1.49,y,z],[origin[0]+.51+s*1.49,y+1.12,z],.04,steel,8)
 }
 for(let s of [-1,1])solid(loading,[origin[0]+.51+s*1.49,deck+1.12,2.4],[origin[0]+.51+s*1.49,mix(deck,ground,15/16)+1.12,7.14],.044,edge,10);
 loading.finish();

 // The undertray has a rolled lip, recessed fasteners and two ribs running all the way to the silk-painted waist.
 function capsule(i){
   const group=H.group('自垂座舱 '+String(i+1).padStart(2,'0'));group.userData.dynamic=true;
   const near=i<5||i===N-1,middle=i<10||i>=N-4,seg=near?72:middle?40:24;
   const body=batch(group,'双曲搪瓷底壳',0xffffff,.341,.167),trim=batch(group,'金属窗框和悬挂架',0xffffff,.325,.31),glass=batch(group,'曲面夹层玻璃',0xffffff,.186,.226);
   const paint=tint(i),shine=blend(paint,amber?0xfde2ba:0xf7fdff,.33);
   const shade=amber?blend(paint,0x291722,.62):blend(paint,0x1a1b35,.51);
   function pos(a,y,k=1){
     let s=sin(a),c=cos(a),j=k/Math.pow(s*s*s*s+c*c*c*c,.25);
     return [1.09*s*j,y-H0,.906*c*j]
   }
   function lathe(g,profile,n=seg){
     g.surface(n,profile.length-1,(u,v,j,h)=>{
       let [k,y,c]=profile[h],a=TAU*u,t=pow(abs(sin(2*a)),9);
       return [pos(a,y,k),C(c,.929+.085*cos(a)*cos(a)+.18*t)]
     })
   }
   lathe(body,[[0,-.89,shade],[.17,-.893,shade],[.48,-.862,shade],[.7,-.803,shade],[.806,-.74,shade],[.899,-.651,paint],[.951,-.547,paint],[.989,-.38,paint],[1,-.276,paint],[1,-.172,paint],[1.003,-.147,shine],[.986,-.104,edge],[.937,-.119,steel],[.893,-.363,dark],[.69,-.702,shade],[0,-.714,dark]]);
   lathe(body,[[0,.887,dark],[.84,.887,shade],[.934,.861,dark],[1,.865,shade],[.998,.906,shine],[.943,1.002,paint],[.794,1.053,paint],[.482,1.116,shine],[0,1.128,shine]]);
   lathe(glass,[[.977,-.125,amber?0xc48153:0x4d7c9a],[.995,.088,amber?0xe7af7e:0x6397ba],[1,.478,amber?0xffd197:0xb5ecff],[.962,.869,amber?0x684b49:0x52849c]]);
   glass.mat.transparent=true;glass.mat.opacity=amber?.68:.59;glass.mat.depthWrite=false;
   glass.mat.emissive.set(amber?0xeb9450:0x8edaff);glass.mat.emissiveIntensity=amber?.057:.152;
   lathe(trim,[[.986,.804,dark],[.994,.835,edge],[1,.857,bolts],[.993,.874,axle]]);
   lathe(trim,[[1,-.173,dark],[1.003,-.137,light],[.995,-.103,axle]]);
   for(let j of [-1,1]){
     for(let s of [-1,1]){
       let a=j*.364+(s<0?PI:0);
       trim.wire([pos(a,-.142,1.003),pos(a,.298,1.015),pos(a,.704,.998),pos(a,.855,.983)],near?.028:.033,axle,near?9:5);
       let b=j*1.132+(s<0?PI:0);
       trim.wire([pos(b,-.152,1.001),pos(b,.243,1.012),pos(b,.712,.989),pos(b,.87,.973)],.022,edge,6);
     }
     let x=j*.584;
     box(body,x,-.169-H0,0,.426,.126,1.18,shade);
     box(body,x*1.25,.027-H0,0,.089,.4,1.19,shade);
     box(trim,x,-.391-H0,0,.084,.41,.89,axle);
     solid(trim,[0,1.046-H0,j*.211],[0,-.016,j*.211],.068,paint,near?12:6);
     solid(trim,[0,0,j*.14],[0,0,j*.277],.12,axle,near?14:6);
     member(trim,[0,.016,j*.204],[j*.29,1.08-H0,j*.212],.072,.075,steel);
   }
   box(trim,0,1.102-H0,0,.765,.112,.585,paint);
   for(let s of [-1,1]){
     box(body,0,-.357-H0,s*.899,.786,.461,.086,paint);
     box(trim,0,-.566-H0,s*.927,.844,.069,.123,edge);
     box(trim,0,-.603-H0,s*.899,.753,.031,.112,dark);
     for(let j of [-1,1]){
       let x=j*.404;
       trim.wire([[x,-.558-H0,s*.912],[x,-.19-H0,s*.931],[x,.418-H0,s*.932],[x,.789-H0,s*.896],[x,.872-H0,s*.847]],.022,steel,near?8:5);
       let side=j*.66;
       trim.wire([[side,-.135-H0,s*.88],[side,-.378-H0,s*.833],[side,-.53-H0,s*.719],[side,-.707-H0,s*.547],[side,-.807-H0,s*.201],[side,-.813-H0,0]],.018,shade,near?7:4);
       if(near)for(let z of [.134,.405,.669]){
         let y=-(.88-.21*pow(z/.669,3))-H0;
         let a=[j*.365,y,s*z];solid(trim,add(a,[0,-.02,0]),add(a,[0,.025,0]),.036,shade,12);
         solid(trim,add(a,[0,-.028,0]),add(a,[0,-.018,0]),.018,steel,6);
       }
     }
     if(near){
       for(let x of [-2,-1,0,1,2])for(let j=0;j<2;j++){
         let u=x*.092,y=-.445-H0+j*.061;
         box(trim,u,y,.946*s,.048,.025,.009,dark);
         box(trim,u,y+.013,.951*s,.051,.006,.012,shine);
       }
       for(let x of [-1,1])for(let k=0;k<2;k++){
         let y=(k?.54:-.228)-H0;
         solid(trim,[x*.41,y-.061,s*.934],[x*.41,y+.061,s*.934],.017,light,8)
       }
       trim.wire([[.34,-.048-H0,s*.913],[.34,.006-H0,s*.963],[.34,.158-H0,s*.963],[.34,.214-H0,s*.913]],.014,bolts,8);
       for(let j of [-1,1]){
         let u=[j*.491,-.064-H0,s*.9],e=[j*.896,-.064-H0,s*.698];
         trim.wire([u,[j*.666,-.064-H0,s*.907],[j*.826,-.064-H0,s*.818],e],.017,edge,6)
       }
       trim.wire([[s*1.039,-.1-H0,-.48],[s*1.095,-.1-H0,.02],[s*1.046,-.1-H0,.46]],.022,light,7);
       for(let j of [-1,1])solid(trim,[s*1.025,.063-H0,j*.372],[s*1.025,.744-H0,j*.372],.016,bolts,7);
       for(let x of [-1,1])for(let j=0;j<11;j++){
         let y=mix(-.098,.74,j/10),v=s*.916;
         if(j===7||j===9)box(trim,.672*x,y-H0,v,.162,.008,.009,light)
       }
     }
   }
   body.finish();trim.finish();glass.finish();pods.push(group)
 }
 for(let i=0;i<N;i++)capsule(i);

 H.motion.push((t,p)=>{
   secs.value=t;
   let delta=-(amber?.0069:.00383)*t;
   wheel.rotation.z=delta;
   for(let i=0;i<N;i++){
     let cabin=pods[i];cabin.position.fromArray(add(origin,P(phase+i*omega+delta,R,0)));
     cabin.rotation.z=.0068*sin(1.515*t+i*1.49)+.0016*sin(t*3+i*1.68)
   }
 });
 H.views.push(['轮缘下的红舱',[.65,-.72,3.42],[0,.067,0],40],['双层桁架',[-1.563,3.115,5.13],[2.25,4.175,-.562],48],['完整轮盘',[15.81,13.62,53.86],origin,53],['候乘台',[1.88,-.83,7.32],[-8.21,-1.57,-.42],42]);
 H.pose=p=>{
   const w=.7*p+.3*ease(p),path=amber?ray(384+66*w,216-6*w):ray(384+45*w,216-24*w);
   const pos=add(eye,X,(amber?.036:.116)*w),vf=2*Math.atan(216*(1-(amber?.119:.105)*w)/frame)*180/PI;
   cam(pos,add(pos,path,7.1),vf,roll+.007*w);
   H.focus=5.41+w*(amber?3.55:2.97)
 }
}

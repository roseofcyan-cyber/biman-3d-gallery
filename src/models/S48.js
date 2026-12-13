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

 // 朝阳中的站前广场。以原画的路沿、街灯地脚和花坛为透视基准，单位为米。
 const frame=568,horizon=278,eyeY=1.616,tilt=Math.atan((horizon-216)/frame),cy=cos(tilt),sy=sin(tilt);
 function ground(u,v,y=0){
   let k=(y-eyeY)/(sy+cy*(216-v)/frame);
   return [(u-384)*k/frame,y,(-cy+sy*(216-v)/frame)*k]
 }
 function height(z,v){return eyeY+z*(sy+cy*(216-v)/frame)/(-cy+sy*(216-v)/frame)}
 function horizontal(z,u,y=0){return (u-384)*(-z*cy+(y-eyeY)*sy)/frame}
 const dirt=0x604836,rock=0x8c8b96,cloud=0xdadce1,silver=0xc9cedd,slate=0x535973,ink=0x333c56,blue=0x475993;
 const room=0x39405b,amber=0xf9cf84,warm=0xfff5dd;
 H.near=.046;H.far=220;H.aperture=.0015;H.exposure=1.143;H.saturation=1.052;H.vignette=.178;H.bloom=.16;
 sky(0x2873df,0xc3e1ff,0x9dc8ff,.86);fog(0xb7d2ff,13.3,65);
 hemi(0xcfe9ff,0xb9b9e6,1.42);
 sun(0xfff5dc,3.88,[18,34,-26],[.75,2,-16],13.5);
 sun(0xffeadf,1.04,[-19,19,-5]);sun(0x89bfff,.78,[1,8,-27]);
 const pave=H.group('站前广场 · 铺地与缘石'),street=H.group('车道与盲道'),metal=H.group('站牌 · 邮筒 · 路灯'),low=H.group('树池与路旁草丛');
 const flat=weather(pave,'火烧花岗岩',0xffffff,.89,29,.35),curb=batch(street,'道牙与路缘细部');
 const tileA=.439,at=(x,z,y=0)=>[cos(tileA)*x+sin(tileA)*z+.418,y,-15.4+cos(tileA)*z-sin(tileA)*x];
 // A small bevel around each cut tile catches a sliver of sun at a grazing angle.
 const mortar=M(0x978780,'勾缝砂浆');
 B(pave,mortar,-13,-.094,-11,26,.157,32);
 B(pave,mortar,13,-.096,-4.31,26,.151,19.2);
 function clipPerimeter(p,side){
   let out=[],a=p[p.length-1],c=side(a);
   for(let b of p){
     let d=side(b);
     if((c<0)!=(d<0))out.push(lerp(a,b,c/(c-d)));
     if(d>=0)out.push(b);
     c=d;a=b
   }
   return out
 }
 const foreEdge=p=>p[2]+15.109-(p[0]-1.78)*.104;
 function pieces(a){
   if(a.every(u=>u[0]<0)||a.every(u=>foreEdge(u)>=0))return [a];
   return [clipPerimeter(a,p=>-p[0]),clipPerimeter(clipPerimeter(a,p=>p[0]),foreEdge)].filter(p=>p.length>=3)
 }
 for(let k=-15;k<=30;k++)for(let l=-20;l<23;l++){
   let x=l*.763,z=k*.762,p=at(x,z);
   if(p[2]<-26||p[2]>4||abs(p[0])>-p[2]*.9+5)continue;
   let jx=l%3===0,jz=k%4===3,col=pick([0xdad2c8,0xe0d9cf,0xd5cdc9,0xe1d9d3,0xdad4ce,0xd5d0cc]);
   function slab(ox,oz,w,d,c){
     let t=r(-.002,.002);
     let ring=(k,y)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>at(x+ox+i*(.5*w-k),z+oz+j*(.5*d-k),y+t));
     let u=ring(.006,.002),v=ring(0,-.016),b=ring(0,-.036);
     for(let a of pieces(u)){
       if(a===u){
         flat.quad(...u,c);flat.quad(...b.reverse(),c);b.reverse();
         for(let j=0;j<4;j++){let n=(j+1)%4;flat.quad(u[j],v[j],v[n],u[n],C(c,1.09));flat.quad(v[j],b[j],b[n],v[n],rock)}
       }else{
         let down=a.map(p=>add(p,[0,-.039,0]));
         for(let j=1;j<a.length-1;j++){flat.tri(a[0],a[j],a[j+1],c);flat.tri(down[0],down[j+1],down[j],rock)}
         for(let j=0;j<a.length;j++){let n=(j+1)%a.length;flat.quad(a[j],down[j],down[n],a[n],rock)}
       }
     }
   }
   slab(jx?.041:0,jz?.041:0,jx?.677:.757,jz?.676:.756,col);
   if(jx)slab(-.341,0,.076,.757,pick([0x98908b,0xa19998,0xb7aba0]));
   if(jz)slab(jx?.041:0,-.341,jx?.677:.757,.076,0xb2aba4)
 }
 flat.finish();
 const lane=-.136,roadAngle=-.104;
 let road=G(street,1.78,lane,-17.988,roadAngle);
 const roadMat=M(0x777881,'车道沥青',.943);
 B(road,roadMat,8,-.117,-5.23,24,.225,16.53);
 // The road cuts into the plaza here. It is kept slightly lower than the stone kerb.
 function toWorld(x,z,y=0){return [1.78+x*cos(roadAngle)+z*sin(roadAngle),y,-17.988+z*cos(roadAngle)-x*sin(roadAngle)]}
 for(let k=-2;k<26;k++){
   let s=k*.824;
   member(curb,toWorld(s,2.846,-.037),toWorld(s+.816,2.846,-.037),.183,.287,pick([0xb4aeb3,0xc4bcb5,0xbfb7b3]));
   if(k%4===2)for(let j=0;j<17;j++){
     let p=toWorld(s+.026+.04*j,2.684,.028);
     box(curb,p[0],p[1],p[2],.022,.009,.239,slate)
   }
 }
 for(let j=-2;j<32;j++){
   let s=j*.348,p=toWorld(s,3.175,.015);
   member(curb,toWorld(s,3.175,.015),toWorld(s+.343,3.175,.015),.028,.32,0xd2b57d);
   for(let h=-1;h<=1;h++)member(curb,toWorld(s+.019,3.175+h*.075,.035),toWorld(s+.322,3.175+h*.075,.035),.017,.036,0xf6df98)
 }
 curb.finish();

 // Radius-edged outlines with a back, a front and a cut edge. Used for cast panels and glass.
 function panel(g,c,center,w,h,d,r,n=4,u=[1,0,0],v=up){
   let N=cross(u,v),half=scl(N,d*.5),lo=add(center,half,-1),hi=add(center,half);
   const P=[];r=min(r,w*.49,h*.49);
   for(let k=0;k<4;k++)for(let j=0;j<=n;j++){
     let a=PI*.5*(k+j/n),x=(k<1||k>2?1:-1)*(.5*w-r)+r*cos(a),y=(k<2?1:-1)*(.5*h-r)+r*sin(a);
     P.push(add(scl(u,x),v,y))
   }
   for(let k=0;k<P.length;k++){
      let a=P[k],b=P[(k+1)%P.length];
      g.quad(add(lo,a),add(lo,b),add(hi,b),add(hi,a),c);
      g.tri(hi,add(hi,a),add(hi,b),c);g.tri(lo,add(lo,b),add(lo,a),c)
   }
 }
 const panes=[];
 function bus(parent,far){
   let g=batch(parent,'圆角低地板车身',0xffffff,.36,.162),details=batch(parent,'灯簇与铝合金窗框',0xffffff,.271,.283);
   let glass=batch(parent,'车窗 · 反射天空和树梢',0xffffff,.173,.185),cabin=batch(parent,'防滑地板与座椅扶手');
   let rubber=batch(parent,'轮胎与挡泥板',0xffffff,.818);
   const body=far?0xc4cfdf:0x34467c,apron=far?0x748eab:0x39487b,border=0x202536,seat=0x334567,hubs=0x9aa9b9;
   const L=10.47,W=1.207,axles=[1.078,6.663],zw=[0,0,1],minusZ=[0,0,-1];
   box(cabin,L*.5,.592,0,L-.222,.134,2.196,room);
   box(cabin,L*.5,.451,0,L-.56,.191,1.333,ink);
   for(let x of axles){
     solid(rubber,[x,.478,-1.09],[x,.478,1.09],.146,border,22);
     for(let s of [-1,1]){
       let tire=(z,q,w,h,c,m=rubber,n=32)=>solid(m,[x,.478,s*z],[x,.478,s*q],w,c,n,h);
       tire(.785,1.064,.467,.483,0x171a27);tire(1.05,1.127,.482,.433,0x232432);tire(1.126,1.161,.433,.366,0x242537);
       tire(1.159,1.173,.319,.301,hubs,details);tire(1.173,1.182,.278,.241,slate,details);
       tire(1.18,1.196,.193,.116,silver,details);tire(1.19,1.205,.087,.083,hubs,details);
       for(let k=0;k<10;k++){
         let a=TAU*k/10,pt=(rad,z)=>[x+rad*cos(a),.478+rad*sin(a),z*s];
         solid(details,pt(.237,1.161),pt(.237,1.19),.033,border,8);
         solid(details,pt(.14,1.176),pt(.14,1.203),.016,cloud,6)
       }
       for(let j=0;j<32;j++){
         let a=TAU*j/32,b=a+.054;
         member(rubber,[x+.474*cos(a),.478+.474*sin(a),s*.825],[x+.48*cos(b),.478+.48*sin(b),s*1.061],.024,.024,0x232535,[1,0,0])
       }
       box(cabin,x,.943,s*.889,1.139,.23,.547,slate)
     }
   }
   // Each flank is a continuous crowned shell cut back around the wheels.
   let cuts=[0,.091,.23,2.16,3.58,5.1,7.94,9.41,L-.22,L-.075,L];
   for(let x of axles)for(let q=0;q<=24;q++)cuts.push(x-.566*cos(q*PI/24));
   cuts.sort((a,b)=>a-b);
   function bodyZ(x){return W-.134*pow(clamp((.21-min(x,L-x))/.21),2)}
   function sill(x){
     let d=min(...axles.map(t=>abs(x-t)));
     return d>.565?.189:.474+sqrt(max(0,.566*.566-d*d))
   }
   for(let side of [-1,1]){
     for(let i=0;i<cuts.length-1;i++){
       let a=cuts[i],b=cuts[i+1],A=(y,d=0)=>[a,y,side*(bodyZ(a)-d)],E=(y,d=0)=>[b,y,side*(bodyZ(b)-d)];
       let y=sill(a),z=sill(b);
       for(let t of [0,.086])g.quad(A(y,t),E(z,t),E(1.338,t),A(1.338,t),t?ink:body);
       g.quad(A(y),E(z),E(z,.086),A(y,.086),apron);
       g.quad(A(1.338),E(1.338),E(1.338,.086),A(1.338,.086),silver);
       g.quad(A(1.336),E(1.336),E(1.373,.013),A(1.373,.013),slate);
       if(y<.21&&z<.21)g.quad(A(y,-.006),E(z,-.006),E(y+.069,-.006),A(y+.069,-.006),hubs)
     }
     for(let x of axles){
       let path=steps(26,v=>[x-.562*cos(v*PI),.469+.563*sin(v*PI),side*1.211]);
       path.unshift([x-.564,.212,side*1.208]);path.push([x+.564,.212,side*1.208]);
       details.wire(path,.021,slate,7)
     }
     let walls=[[.073,1.702],[1.709,2.518],[2.524,3.73],[3.76,5.077],[5.094,6.032],[6.046,7.88],[7.891,9.339],[9.361,L-.07]];
     for(let j=0;j<walls.length;j++){
        let [a,b]=walls[j],x=(a+b)*.5,w=b-a,z=side*1.182,door=side>0&&(j===1||j===4);
        let y1=door?.212:1.331;
        if(door){
           panel(g,border,[x,1.381,z+side*.049],w-.012,2.33,.055,.053);
           for(let s of [-1,1]){
             let h=x+s*w*.238;
             panel(g,0x2e384f,[h,1.385,z+side*.082],w*.451,2.208,.023,.05);
             panel(glass,0x344460,[h,1.691,z+side*.103],w*.376,1.529,.019,.064);
             box(details,h,.328,z+side*.111,w*.424,.026,.011,hubs)
           }
           box(details,x,.221,z+side*.13,w,.056,.144,hubs);
           box(details,x,1.245,z+side*.136,.024,2.033,.021,ink);
           for(let s of [-1,1])box(cabin,x+s*w*.433,1.542,side*.96,.044,1.603,.042,0xefa865)
        }else{
           panel(glass,0x223152,[x,1.962,z],w-.021,1.203,.024,.078);
           box(details,a,1.965,z,.053,1.264,.061,border);
           box(details,x,1.365,z,w,.052,.072,ink);
           box(details,x,2.549,z,w,.075,.072,border);
           if(j<7){
             box(details,x,2.159,z+.008*side,w,.023,.049,0x2e394f);
             box(details,x,2.351,z+.016*side,.024,.379,.028,0x3d4762)
           }
        }
     }
     box(g,L*.5,2.622,side*1.171,L-.163,.151,.085,body);
     box(details,L*.5,2.712,side*1.165,L-.19,.054,.089,hubs);
     box(g,L*.5,2.764,side*1.123,L-.291,.092,.103,silver);
     for(let x of [.228,1.964,3.128,4.932,6.405,8.542,10.183]){
       panel(details,0xe1a449,[x,.635,side*1.218],.13,.061,.015,.022,3)
     }
     // The silver and ultramarine livery is an inlaid side plate, with an exposed metal return.
     let z=side*1.222;
     panel(g,far?0xd6dcdd:0xb1bacd,[3.798,.786,z],2.578,1.023,.026,.078,5);
     for(let j=0;j<2;j++){
       
       member(g,[j?4.34:3.753,j?.714:.33,z+.026*side],[j?4.102:4.338,j?1.202:.824,z+.026*side],.426,.026,far?0x415d9a:0x314fa3);
     }
     for(let x of [2.79,4.83]){
       box(details,x,1.09,z+.034*side,.232,.022,.019,ink);
       box(details,x,1.161,z+.034*side,.28,.036,.019,slate);
       for(let i=0;i<2;i++)box(details,x,.425+i*.073,z+.034*side,.296,.038,.019,0x828497)
     }
     for(let k=0;k<8;k++)box(details,7.878,.478+k*.074,1.223*side,1.07,.027,.026,ink);
     for(let j=0;j<3;j++)panel(details,j===0?0x7ca1b3:0xb5c7da,[2.691+.197*j,1.533,1.214*side],.171,.196,.023,.028);
   }

   // Rounded rear and front fascias, separate windscreen beads, taillights, bonnet vents and mirrors.
   for(let end of [-1,1]){
     let x=end===1?L:0,p=(w,y,z)=>[x+end*w,y,z];
     const plate=(m,c,w,y,z,d,h,b,j=.032)=>panel(m,c,p(w,y,z),d,h,b,j,5,minusZ);
     plate(g,body,-.032,.794,0,2.18,1.201,.136,.117);
     plate(g,end<0?apron:body,-.038,2.636,0,2.169,.298,.096,.103);
     plate(g,border,-.027,1.922,0,2.13,1.238,.046,.156);
     plate(glass,0x213454,.027,1.873,0,2.034,1.029,.024,.114);
     plate(g,0x2a3448,.052,2.355,0,1.831,.23,.036,.051);
     plate(g,slate,.009,.243,0,2.201,.119,.159,.043);
     plate(details,0xeddfb5,.1,.478,0,.459,.206,.03,.012);
     for(let j=0;j<4;j++)plate(details,slate,.129,.464,.054*j-.081,.028,.063,.01,.008);
     for(let j=0;j<13;j++)for(let n=0;n<3;n++)if(hash(j,n)>.47)plate(details,0xeac980,.077,2.31+.051*n,.094*j-.568,.075,.036,.014,.007);
     for(let s of [-1,1]){
       box(g,x-end*.055,1.527,s*1.098,.147,2.341,.121,body);
       plate(details,border,.065,.804,.9*s,.21,.669,.054,.086);
       for(let j=0;j<3;j++)plate(details,end>0?(j===2?0xd29955:0xcde4ed):[0xba4843,0xe6b97b,0xa94543][j],.116,.61+j*.194,.9*s,.144,.142,.046,.035);
       if(end>0){
         details.wire([p(-.36,2.409,1.166*s),p(-.031,2.47,s*1.37),p(.256,2.46,s*1.48),p(.323,2.257,s*1.516)],.021,ink,7);
         plate(details,ink,.317,2.086,s*1.516,.199,.38,.078,.047);
         plate(details,hubs,.269,2.086,s*1.516,.168,.319,.021,.038);
         member(details,p(.072,1.377,s*.381),p(.072,1.791,s*.815),.021,.019,slate)
       }
     }
     if(end<0){
       plate(g,0xd9dfe2,.074,.883,0,1.481,.691,.035,.106);
       for(let j=0;j<5;j++)plate(details,slate,.109,.669+j*.075,-.439,.42,.031,.015,.009);
       member(g,p(.123,.671,.023),p(.124,.775,.673),.127,.176,blue);
       member(g,p(.123,.773,.673),p(.124,1.183,.28),.127,.176,blue)
     }
   }
   panel(g,cloud,[L*.5,2.783,0],L-.106,2.256,.123,.324,9,[1,0,0],minusZ);
   panel(g,0xe1e4e5,[3.217,2.938,0],2.698,1.639,.218,.28,7,[1,0,0],minusZ);
   panel(g,cloud,[7.611,2.899,0],.714,1.06,.145,.159,5,[1,0,0],minusZ);
   for(let h of [2.66,3.73]){
      solid(details,[h,3.051,0],[h,3.072,0],.448,slate,30);
      for(let j=0;j<8;j++){
        let a=j*PI/4;
        member(details,[h,3.079,0],[h+cos(a)*.447,3.079,sin(a)*.447],.018,.024,hubs)
      }
   }
   for(let s of [-1,1]){
     for(let k=0;k<18;k++)box(details,2.482+k*.075,2.96,s*.823,.035,.084,.016,slate);
     solid(cabin,[.624,2.316,s*.646],[9.778,2.316,s*.646],.018,cloud,9);
     for(let k=0;k<10;k++){
       let x=.654+k*.917;
       if(k%3===0)solid(cabin,[x,.6,s*.644],[x,2.643,s*.644],.018,amber,8);
       if(s<0||!(x>1.55&&x<2.62||x>5&&x<6.1)){
         panel(cabin,seat,[x,1.049,s*.842],.423,.49,.118,.072,3,[1,0,0],minusZ);
         panel(cabin,0x5c739e,[x-.205,1.32,s*.842],.49,.537,.104,.08,4,minusZ);
       }
       for(let j of [-1,1]){
         let d=x+j*.185;
         box(cabin,d,2.251,s*.637,.029,.136,.03,silver);
         cabin.wire([[d,2.198,.637*s],[d-.063,2.102,.637*s],[d+.064,2.102,.637*s],[d,2.198,.637*s]],.011,cloud,5);
       }
     }
   }
   glass.mat.emissive.set(0x61749c);glass.mat.emissiveIntensity=.128;
   glass.mat.transparent=true;glass.mat.opacity=.874;glass.mat.depthWrite=false;
   glass.mat.customProgramCacheKey=()=>'bus.reflect';
   glass.mat.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 worldPane;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworldPane=(modelMatrix*vec4(position,1.)).xyz;');
     shader.fragmentShader='varying vec3 worldPane;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 v=normalize(worldPane-cameraPosition);
       vec3 norm=normalize(inverseTransformDirection(normal,viewMatrix));
       vec3 refl=reflect(v,norm);
       float x=worldPane.x+refl.x*6.82;
       float y=worldPane.y+refl.y*7.58;
       float trees=smoothstep(-.036,.036,y-3.13-.23*sin(5.92*x)-.124*sin(21.3*x)-.046*cos(79.*x));
       float stripe=smoothstep(.929,.966,sin(1.31*x-.18*y+1.9));
       float glint=exp(-pow(abs(x-6.4)*1.25,2.));
       outgoingLight+=mix(vec3(.003,.009,.012),vec3(.041,.072,.119),trees)*(.53+.28*stripe);
       outgoingLight+=vec3(.115,.172,.202)*glint*(.31+.69*stripe)*smoothstep(1.42,2.49,worldPane.y);
       #include <opaque_fragment>
     `)
   };
   g.finish();details.finish();cabin.finish();rubber.finish();glass.finish()
 }
 const nearBus=H.group('群青巴士 · 近侧乘降口'),farBus=H.group('站中巴士 · 后窗');
 nearBus.position.set(3.648,lane,-16.631);nearBus.rotation.y=roadAngle;
 farBus.position.set(1.562,lane,-20.2);farBus.rotation.y=1.184;
 bus(nearBus,false);bus(farBus,true);

 // Cast iron and brass fixtures. The lanterns have a solid reflector and a second ribbed glass shell.
 const posts=batch(metal,'铸铁灯具与搪瓷标牌',0xffffff,.421,.26),lampGlass=batch(metal,'压花玻璃罩',0xffffff,.24,.118);
 lampGlass.mat.emissive.set(0xb7cff5);lampGlass.mat.emissiveIntensity=.077;lampGlass.mat.transparent=true;lampGlass.mat.opacity=.861;
 function lamp(u,v,t,s){
   const o=ground(u,v),h=height(o[2],t),p=(y,a=0,r=0)=>[o[0]+sin(a)*r,y,o[2]+cos(a)*r],brass=s?0x606873:0x423a4a;
   let low=h-(s?1.16:.86),bulb=low+(s?.343:.254),tip=h-.127,width=s?.492:.337;
   solid(posts,p(.03),p(.294),s?.134:.108,brass,12,.112);
   solid(posts,p(.271),p(low+.07),s?.087:.063,brass,12,s?.057:.041);
   for(let y of [.296,.37,low-.112,low-.048,low+.019])solid(posts,p(y),p(y+.036),y<1?.127:.093,hubsLamp(),14);
   function hubsLamp(){return s?0x818b99:0x625564}
   let n=s?8:6;
   for(let j=0;j<n;j++){
     let a=TAU*j/n,b=TAU*(j+1)/n;
     let A=p(bulb,a,width),B=p(bulb,b,width),C=p(tip,b,.128),D=p(tip,a,.128);
     lampGlass.quad(A,B,C,D,s?0x7698ae:0xd2c9bd);
     posts.tri(p(bulb-.073),A,B,slate);posts.tri(p(h-.029),C,D,brass);
     solid(posts,p(low+.02),A,.019,brass,6);
     solid(posts,A,D,.016,brass,6);
     solid(posts,A,B,.023,brass,6);
     solid(posts,C,D,.018,brass,6);
     for(let i=1;i<3;i++)solid(posts,lerp(A,B,i/3),lerp(D,C,i/3),.0043,hubsLamp(),4)
   }
   solid(posts,p(tip+.005),p(h),.102,brass,10,.017)
 }
 lamp(361,326,174,false);lamp(390,331,161,true);lamp(746,350,71,true);lamp(710,350,185,false);
 // A more distant pair stands behind the vehicles.
 for(let x of [7.94,12.08]){
   solid(posts,[x,lane,-19.37],[x,6.312,-19.37],.069,0x667087,12);
   solid(posts,[x,6.311,-19.37],[x,7.231,-19.37],.59,0x667d91,8,.179);
   for(let j=0;j<8;j++){
      let a=j*PI/4;
      solid(posts,[x,5.85,-19.37],[x+.559*cos(a),6.307,-19.37+.559*sin(a)],.017,slate,6)
   }
 }
 const stop=ground(551,345),x0=stop[0],z0=stop[2];
 solid(posts,[x0,.023,z0],[x0,2.122,z0],.041,slate,11);
 solid(posts,[x0,.018,z0],[x0,.072,z0],.168,rock,12);
 panel(posts,0x55404a,[x0,1.383,z0],.479,1.357,.114,.238,7);
 panel(posts,0xe4c6a6,[x0,1.383,z0+.064],.388,1.256,.031,.178,7);
 for(let i=0;i<7;i++)panel(posts,i<2?0x874638:0x483842,[x0,1.021+i*.101,z0+.085],.105,.063,.013,.019,2);
 panel(posts,0x973831,[x0,1.81,z0+.089],.243,.064,.013,.027);
 let U=ground(706,352),red=0x9c383c;
 solid(posts,U,add(U,[0,.717,0]),.139,slate,13);
 box(posts,U[0],.081,U[2],.38,.159,.369,ink);
 panel(posts,red,add(U,[0,.826,0]),.785,.811,.431,.073);
 panel(posts,0xc25449,add(U,[0,1.211,0]),.839,.098,.503,.03);
 for(let s of [-1,1]){
   let p=add(U,[.187*s,1.037,.213]);
   panel(posts,0x6d262c,p,.303,.13,.017,.038);
   panel(posts,slate,add(p,[0,.003,.026]),.26,.061,.011,.012);
   member(posts,add(p,[-.155,.029,.041]),add(p,[.155,.029,.041]),.017,.062,silver)
 }
 panel(posts,0xaf7a70,add(U,[0,.705,.219]),.317,.17,.012,.046);
 box(posts,U[0],.76,U[2]+.234,.22,.019,.011,cloud);box(posts,U[0],.681,U[2]+.234,.158,.012,.011,cloud);
 for(let [u,v,w,h] of [[325,325,1.128,1.606],[396,334,.794,1.517]]){
   const [x,y,z]=ground(u,v);
   panel(posts,0x343542,[x,h*.506,z],w,h,.694,.075,3);
   panel(posts,0x353a3f,[x,h*.627,z+.361],w*.819,h*.594,.029,.048,3);
   panel(posts,0x171e2c,[x,h*.831,z+.385],w*.647,.137,.026,.057,4);
   box(posts,x,h+.01,z,w+.108,.051,.73,slate);
   for(let j of [-1,1])box(posts,x+w*.431*j,h*.489,z+.359,.023,h*.845,.016,0x64636d)
 }
 posts.finish();lampGlass.finish();

 const garden=batch(low,'树池压顶与麦冬草',0xffffff,.852);
 function tree(label,u,v,large){
   let base=ground(u,v),scale=large?1:.787;
   const parent=H.group(label),wood=batch(parent,'扭转树皮和分枝',0xffffff,.868),foliage=batch(parent,'叶片与冠层',0xffffff,.739);
   const q=(x,y,z)=>add(base,[x*scale,y*scale,z*scale]),axis=y=>q(.071*sin(y*1.16)-.016*y,y,.053*sin(y*1.65));
   const bedW=large?2.27:1.475,bedD=large?1.39:1.17;
   for(const [y,w,d,h,c] of [[.073,.031,.024,.14,0x646778],[.237,0,0,.276,0x918f92],[.349,.064,.066,.062,0x5b6168],[.402,.101,.112,.06,0xc3beb0],[.432,-.137,-.162,.032,dirt]]){
      panel(garden,c,add(base,[0,y,0]),bedW+w,bedD+d,h,.105,4,[1,0,0],[0,0,-1])
   }
   for(let k=-2;k<3;k++)box(garden,base[0]+bedW*k*.187,.223,base[2]+bedD*.5+.002,.006,.189,.005,0x65636a);
   for(let i=0;i<(large?430:196);i++){
     let o=add(base,[r(-.444,.444)*bedW,.45,r(-.421,.421)*bedD]),a=r()*TAU,v=[sin(a),0,cos(a)];
     let end=add(add(o,up,r(.084,.256)),v,r(.02,.123)),mid=add(lerp(o,end,.54),up,.041);
     let c=pick([0x3e4a35,0x57623b,0x445933,0x728047]);
     for(let s of [-1,1]){
       let b=add(mid,cross(v,up),s*.013);garden.tri(o,b,end,c);garden.tri(b,add(mid,v,.01),end,C(c,1.29))
     }
   }
   const bark=0x494333;
   wood.surface(27,34,(u,t)=>{
      let a=TAU*u,y=.414+t*6.38;
      let d=scale*(.211+.097*exp(-6*t)-.168*pow(t,1.37))*(1+.099*sin(6*a+.304*y)+.041*cos(13*a+2*y));
      let shade=.63+.233*sin(6*a+.306*y)+.51*noise(cos(a)*6+y*.11,sin(a)*6+y*.225);
      return [add(axis(y),[d*cos(a),0,-d*sin(a)]),C(bark,shade)]
   });
   for(let j=0;j<14;j++){
      let a=j*TAU/14,b=cos(a),c=-sin(a),d=r(.348,.568);
      wood.wire([q(d*b,.44,d*c),q(.256*b,.516,.256*c),q(.203*b,.737,.203*c),q(.16*b,1.372,.16*c)],t=>scale*mix(.079,.026,t),C(bark,r(.65,1.22)),6)
   }
   for(let j=0;j<38;j++){
     let a=r()*TAU,h=r(.84,4.536);
     wood.wire(steps(3,t=>add(axis(h+t*.399),[.218*cos(a+t*.083)*scale,0,-.218*sin(a+t*.083)*scale])),t=>mix(.006,.001,t),C(bark,r(.51,1.296)),4)
   }
   function leaf(base,size,c,a){
     let d=unit([sin(a),r(-.713,.46),cos(a)]),w=unit(cross(up,d)),n=unit(cross(d,w));
     const tip=add(add(base,d,size),up,-.121*size),m=lerp(base,tip,.523);
     let l=add(m,w,size*.303),j=add(m,w,-size*.303),top=add(m,n,size*.139),b=add(m,n,-size*.046);
     foliage.tri(base,l,top,C(c,1.114));foliage.tri(l,tip,top,C(c,1.234));
     foliage.tri(tip,j,top,c);foliage.tri(j,base,top,c);
     foliage.tri(base,b,l,c);foliage.tri(l,b,tip,c);foliage.tri(tip,b,j,c);foliage.tri(j,b,base,c)
   }
   function cluster(o,dim){
     let d=dim*scale,twist=r(0,TAU),level=(o[1]-base[1])/scale;
     let outer=clamp(.44+.129*(level-5.37)+.081*(o[0]-base[0])-.065*(o[2]-base[2])+r(-.276,.16));
     let c=blend(0x273025,0x829337,pow(outer,1.65)),sunlit=blend(0x586627,0xa7b844,pow(outer,1.44));
     boulder(foliage,o,[d*.907,d*.676,d*.866],C(c,.79),large?8:6,large?4:3,twist);
     let count=large?39:22;
     for(let j=0;j<count;j++){
        let a=j*2.399963+twist,t=r(-.98,.987),h=sqrt(1-t*t);
        let p=add(o,[sin(a)*h,t*.757,cos(a)*h],d*r(.721,1.059));
        let color=blend(c,sunlit,clamp((t+.05)*.641+r(-.71,.42)));
        leaf(p,scale*r(.076,.169),C(color,r(.693,1.41)),a+r(-.63,.63))
     }
   }
   for(let i=0;i<(large?27:17);i++){
     let turns=large?27:17,t=(i+.5)/turns,a=i*2.399963+.255,rho=(1-t*.386)*r(2.219,2.907),h=3.433+t*4.11+r(-.23,.25);
     let u=[sin(a),0,cos(a)],v=cross(up,u),root=axis(2.12+t*3.269+r(-.32,.29));
     let end=q(sin(a)*rho,h,cos(a)*rho*.904);
     let joint=add(add(lerp(root,end,.482),up,r(-.347,-.074)*scale),v,r(-.265,.249)*scale);
     let knee=add(lerp(root,joint,.497),up,.171*scale),fork=add(lerp(joint,end,.618),up,r(-.199,.19)*scale);
     wood.wire([root,knee,joint,fork,end],t=>scale*mix(.113,.031,t),C(bark,r(.66,1.21)),large?10:7);
     for(let j=0;j<(large?6:5);j++){
       let b=a+j*2.49,shift=scale*r(.441,.874),s=lerp(joint,end,r(.32,.91));
       let tip=add(s,[sin(b)*shift,r(-.31,.669)*scale,cos(b)*shift*.847]),m=add(lerp(tip,s,.527),v,r(-.13,.13));
       wood.wire([s,m,tip],t=>scale*mix(.042,.009,t),C(bark,r(.62,1.21)),6);
       for(let k=0;k<(large?5:4);k++){
          let w=b+k*2.376;
          let p=add(tip,[sin(w)*r(.18,.58),r(-.186,.478),cos(w)*r(.196,.467)],scale);
          wood.wire([m,tip,p],t=>scale*mix(.013,.004,t),bark,4);
          cluster(p,r(.248,.465))
       }
     }
   }
   for(let i=0;i<29;i++){
      let a=i*2.4,p=q(sin(a)*r(.12,.85),r(7.32,8.238),cos(a)*r(.24,.92));
      cluster(p,r(.291,.48))
   }
   const time={value:0};
   foliage.mat.customProgramCacheKey=()=>'canopy';
   foliage.mat.onBeforeCompile=s=>{
     s.uniforms.breeze=time;
     s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       float air=sin(position.y*.97+breeze*1.05+position.z*.84);
       transformed.x+=.013*air*max(0.,position.y-3.31);
       transformed.y+=.011*sin(18.9*position.z+position.x*11.4+breeze*3.27);`)
   };
   H.motion.push(t=>time.value=t);
   wood.finish();foliage.finish()
 }
 tree('站前大树 · 主干和叶冠',470,345,true);
 tree('商店街入口的树荫',327,321,false);
 garden.finish();

 // The arcade is walkable all the way to the back wall. Sign panels carry coloured enamel
 // ornaments and metal frames, with the lettering and portraits left out of the shot.
 const shop=H.group('商店街 · 骑楼和橱窗'),signs=H.group('屋顶招牌 · 无文字几何饰件'),skyline=H.group('远景楼群与屋面机组');
 const arcade=batch(shop,'商店街墙身与构架',0xffffff,.649),inside=batch(shop,'柜台 · 花篮 · 天棚'),enamel=batch(signs,'珐琅招牌',0xffffff,.486,.118),towers=batch(skyline,'塔楼立面');
 const storefront=ground(204,312),Z=storefront[2],left=storefront[0];
 const cream=0xd7d0bd,signBlue=0x365c97,signTeal=0x6096aa,rose=0xc7626c,glaze=0x243959;
 function screen(u,v,w,h,z,c,mode=0){
   let x=horizontal(z,u,height(z,v)),y=height(z,v),ww=-z*w/frame,hh=-z*h/frame;
   box(enamel,x,y,z,ww,.998*hh,.152,slate);
   box(enamel,x,y,z+.097,ww-.072,hh-.069,.067,c);
   for(let s of [-1,1]){
      box(enamel,x+ww*.496*s,y,z+.146,.031,hh,.036,silver);
      box(enamel,x,y+hh*.496*s,z+.146,ww,.031,.036,silver)
   }
   let color=c===cream||c===cloud?signBlue:cloud;
   if(mode===0){
     let R=min(ww*.2,hh*.337),cx=x-ww*.289;
     enamel.wire(steps(34,t=>[cx+R*cos(t*TAU),y+R*sin(t*TAU),z+.168]),.028,color,5);
     for(let i=0;i<6;i++){
       let a=i*PI/3;
       enamel.ell([cx+R*.55*cos(a),y+R*.55*sin(a),z+.156],[R*.237,R*.237,.035],color,9,5)
     }
     for(let j=0;j<3;j++)panel(enamel,color,[x+ww*.158,y+hh*(.201-.201*j),z+.146],ww*r(.336,.429),hh*(j?.067:.134),.035,.014,2)
   }else if(mode===1){
     for(let j=0;j<4;j++){
       let cx=x+(j-1.5)*ww*.196;
       panel(enamel,j%2===0?color:blend(color,c,.32),[cx,y,z+.16],ww*.137,hh*.473,.045,.051,3);
       box(enamel,cx,y-hh*.338,z+.158,ww*.15,.026,.016,color)
     }
   }else{
     let n=clamp(floor(hh/.58),2,10);
     for(let j=0;j<n;j++){
       let yy=y+hh*.415-hh*.83*(j+.5)/n;
       enamel.ell([x,yy,z+.177],[min(ww*.19,.078),min(hh*.15/n,.093),.027],color,9,4);
       box(enamel,x,yy-.14*hh/n,z+.159,ww*.613,.039,.026,color)
     }
   }
   if(ww>2){
      for(let s of [-1,1]){
        let cx=x+ww*s*.33;
        solid(enamel,[cx,y-hh*.48,z+.064],[cx,y-hh*.42,z+.391],.021,axial(),7);
        box(enamel,cx,y-hh*.397,z+.377,.28,.072,.118,slate)
      }
   }
   function axial(){return 0x6a717c}
 }
 // Shop fittings, red awning, cloth valance, small potted plants and merchandise.
 box(arcade,left+5.895,7.74,Z-4.813,11.79,15.48,8.22,0x878f9e);
 box(arcade,left+5.895,.085,Z-.281,11.79,.17,1.427,cream);
 for(let y of [2.224,4.11,7.57,10.91,14.347])box(arcade,left+5.895,y,Z-.301,11.84,.224,.807,silver);
 for(let k=0;k<7;k++){
   let x=left+k*1.67;
   box(arcade,x,7.281,Z-.258,.192,14.53,.758,slate);
   for(let y of [1.317,3.162,5.789,9.199,12.629]){
     let h=y<4?1.672:3.143;
     box(arcade,x+.846,y,Z-.195,1.494,h,.101,y<3?room:0x354d6d);
     box(arcade,x+.845,y,Z-.131,.041,h,.041,0x7793a0);
     box(arcade,x+.841,y+.223*h,Z-.121,1.503,.059,.037,0x75889f);
     for(let j=0;j<3;j++)box(arcade,x+.384+j*.45,y+.341*h,Z-.124,.292,.036,.021,j%2?0x848992:0x777b9a)
   }
 }
 for(let k=0;k<5;k++){
   const x=left+.729+1.246*k;
   box(inside,x,.447,Z+.241,1.017,.558,.432,pick([0x85766d,0x9c6e60,0x845144]));
   box(inside,x,.731,Z+.247,1.133,.058,.504,pick([cream,0xac8861,0x9f7859]));
   for(let j=0;j<7;j++){
     let p=[x+r(-.43,.43),.76,Z+r(.063,.476)],h=r(.121,.365);
     solid(inside,p,add(p,up,h),.072,pick([amber,rose,cream,0xaab794]),7,.081);
     for(let i=0;i<4;i++){
        let t=add(p,[r(-.123,.123),h+r(.044,.318),r(-.153,.153)]);
        solid(inside,add(p,up,h),t,.006,0x4f703a,4);
        inside.ell(t,[.059,.049,.046],pick([0xe5b889,0x7a9346,0x6b7d43,0xc76854,0xd4ca94]),6,3)
     }
   }
 }
 const aw=left+3.524;
 for(let i=0;i<21;i++){
   let x=aw+(i-10)*.332;
   member(inside,[x,2.128,Z+.117],[x,1.69,Z+1.105],.056,.331,i%2?0xc56566:0xbd5959,[1,0,0]);
   box(inside,x,1.616,Z+1.101,.331,.16,.054,i%2?0xa94c54:0x984149);
   if(i%4===0)solid(inside,[x,1.514,Z+.041],[x,1.687,Z+1.074],.022,ink,7)
 }
 screen(265,265,121,9,Z+.216,cream,1);
 screen(235,221,54,16,Z+.074,0x4d4d7a,0);
 screen(234,192,53,26,Z+.028,0x8e3d42,1);
 screen(238,172,51,12,Z+.141,signBlue,1);
 screen(237,149,51,36,Z+.169,0xe1bd78,1);
 screen(289,159,46,118,Z+.19,0x365f9d,2);
 screen(313,80,99,31,Z+.159,rose,0);
 screen(232,74,55,33,Z+.142,signBlue,0);
 screen(251,29,85,46,Z+.197,cloud,0);
 screen(326,35,62,44,Z+.176,cream,1);
 // Steel trusses, upper railing and merchandise arcade in the cool shadow at camera left.
 let entry=left-5.334;
 box(arcade,entry+2.65,6.527,Z-5.001,5.337,.382,10.63,0x586578);
 box(arcade,entry+2.65,3.187,Z-10.377,5.337,6.374,.421,0x212e46);
 box(arcade,entry+2.65,.049,Z-4.847,5.336,.098,11.005,0x8b8891);
 for(let i=0;i<7;i++){
   let z=Z+.018-i*1.571;
   box(arcade,entry+2.67,5.919,z,5.326,.208,.239,0x2c4859);
   box(arcade,entry+2.67,5.768,z,1.903,.072,.28,0x88a5b9);
   for(let x of [entry,left-.136]){
      box(arcade,x,3.158,z,.174,6.289,.207,0x416577);
      box(arcade,x,3.205,z-.796,.08,5.931,1.349,room);
      member(arcade,[x,5.043,z],[x+(x===entry?.927:-.923),6.031,z],.086,.092,signTeal)
   }
 }
 screen(154,146,103,61,Z+.281,cream,0);
 for(let i=0;i<=19;i++){
   let x=mix(entry+.077,left-.114,i/19);
   solid(arcade,[x,9.382,Z+.206],[x,11.178,Z+.206],i%4===0?.047:.022,0x6c939b,6)
 }
 for(let y of [9.473,10.938,11.167])box(arcade,entry+2.661,y,Z+.212,5.379,.086,.092,silver);
 let corner=ground(94,319);
 box(arcade,corner[0]-3.28,6.31,corner[2]-3.341,6.56,12.618,6.682,0xb3ada8);
 for(let i=0;i<4;i++){
   let x=corner[0]-.926-1.68*i;
   box(arcade,x,2.941,corner[2]+.084,1.173,4.464,.154,glaze);
   box(arcade,x,3.369,corner[2]+.179,1.182,.062,.067,silver);
   box(arcade,x,5.222,corner[2]+.109,1.28,.166,.186,cloud)
 }
 screen(123,64,54,137,corner[2]+.152,0x28345c,2);
 screen(44,96,91,61,corner[2]+.298,0xae7678,0);
 arcade.finish();inside.finish();enamel.finish();

 // Beyond the platforms the business district recedes in successive layers of blue haze.
 function block(x,z,w,d,h,c,n,section){
   let stories=max(1,floor(h/3.112)),pitch=h/stories;
   box(towers,x,h*.5,z-d*.5,w,h,d,c);
   for(let j=0;j<stories;j++){
     let y=pitch*(j+.486);
     for(let k=0;k<n;k++){
       let X=x+(k-(n-1)*.5)*w/n,tint=pick([0x7388a6,0x526c91,0x8199ad,0x667897]);
       box(towers,X,y,z+.039,w/n*.822,pitch*.749,.083,tint);
       box(towers,X,y+.126,z+.091,.026,pitch*.728,.024,0x8e9aa9);
       box(towers,X,y-pitch*.192,z+.103,w/n*.824,.026,.025,silver)
     }
     if(section||j===0)box(towers,x,y+.477*pitch,z+.077,w+.119,.21,.168,0xa8afba);
     for(let i=0;i<4;i++)box(towers,x-.5*w-.037,y,z-d*(.125+i*.25),.094,pitch*.677,d*.174,0x5f6e89)
   }
   for(let s of [-1,1]){
     box(towers,x+s*w*.474,h*.5,z+.097,.272,h,.218,0xa2a8b4);
     box(towers,x+s*w*.497,h+.283,z-d*.5,.128,.58,d,silver);
     box(towers,x,h+.283,z-d*.5+s*d*.499,w,.58,.128,0xb4bac3)
   }
   let top=h+.42;
   for(let i=0;i<2;i++){
      let X=x+(i===0?-1:1)*w*.237;
      box(towers,X,top,z-.787,w*.31,.747,1.047,cloud);
      for(let k=0;k<5;k++)box(towers,X,top+(k-2)*.094,z-.251,w*.264,.048,.029,rock)
   }
   box(towers,x+.038*w,h+.673,z-d*.76,w*.361,1.419,d*.34,0xb1b7c1);
   if(section){
      for(let s of [-1,1])solid(towers,[x+s*w*.114,h+.995,z-d*.774],[x+s*w*.114,h+2.637,z-d*.774],.036,slate,8);
      box(towers,x,h+2.48,z-d*.774,w*.415,.079,.087,rock)
   }
 }
 block(6.84,-34.81,7.887,5.214,8.767,0xc9c9cb,5,true);
 block(13.176,-35.82,4.78,4.716,6.881,0xe1dfdd,4,false);
 block(17.702,-34.707,4.872,4.144,8.772,0x969cad,4,false);
 block(21.676,-34.817,4.457,5.318,9.516,0xa6acbd,4,true);
 block(24.176,-32.18,3.798,4.668,11.483,0xb9c7ca,3,false);
 block(28.419,-39.611,5.161,6.428,12.369,0x979fae,4,false);
 block(1.673,-42.811,7.522,5.141,11.327,0xadaba9,5,true);
 block(-16.138,-36.712,7.197,4.967,16.874,0x8995a7,4,true);
 block(-7.889,-36.12,5.062,5.018,18.207,0x8d93a5,5,false);
 for(let i=0;i<15;i++){
   let x=i*2.073-3.58;
   solid(towers,[x,.012,-30.37],[x,.679,-30.37],.087,slate,10);
   solid(towers,[x,.674,-30.37],[x,.712,-30.37],.097,silver,10)
 }
 box(towers,5,.016,-41.441,56,.106,22,0xb0afb3);
 towers.finish();
 H.views.push(['树荫下的站台',[.551,1.539,-8.44],[4.432,1.185,-15.217],43],['群青巴士近景',[2.97,1.779,-11.832],[6.714,1.425,-15.224],39],['骑楼入口',[-8.26,1.427,-19.471],[-9.361,2.973,-27.617],54],['广场全貌',[.32,1.616,0],[0,3.745,-19.506],41.64]);
 H.pose=p=>{
   const t=.356*p+.644*ease(p);
   let u=mix(.57,.65,t)+.0074*sin(PI*t),v=.54-.01*ease(p,.426,.94),span=mix(.78,.65,t)-.009*sin(PI*t);
   const z=-19.313,y=height(z,v*432),x=horizontal(z,u*768,y);
   const from=[mix(-.551,1.118,t),eyeY,mix(.162,-.115,t)];
   cam(from,[x,y,z],Math.atan(216*span/frame)*360/PI);
   H.focus=mix(13.674,16.313,ease(p,.39,.863))
 }
}

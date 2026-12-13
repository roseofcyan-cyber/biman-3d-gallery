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
   return {v,tri,quad,surface,wire,ell,finish,mat,F,size:()=>P.length/3}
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

 // S22  |  保留 S21 的摄影机和随机数序列。地垄、土块均为静态，只有嫩株改变形状。
 const tau={value:0};H.motion.push(t=>{tau.value=t});
 K.seed(427101);
 sky(0x144489,0xc2dbfc,0xf5dbb6,.46);
 fog(0xffdb97,4.7,43.3);
 const haze=H.scene.fog,haze0=C(0xffdb97),haze1=C(0xc9dd88);
 hemi(0xc5dffb,0xe2b58d,1.62);sun(0xffefe3,2.35,[-7,7.2,4],[0,0,-4],6.3);
 H.shadow=true;H.exposure=1.01;H.bloom=.118;
 let terrain=H.group('播种地 · 垄背与沟壑'),earth=weather(terrain,'翻土',0xffffff,.93,16.5,1.04);
 const row=.602;
 function ground(x,d){
   const line=(x-.036-.009*sin(d*1.34+.42*x))*(TAU/row),flank=.5+.5*cos(line);
   return -.072+.092*pow(flank,2.5)+.019*flank+.065*(fb(x*13,d*11)-.48)+.026*(noise(x*54,d*62)-.48)+.057*(noise(.807*x,.885*d)-.44)
 }
 const nx=298,ny=313;
 earth.surface(nx,ny,(u,v)=>{
   const d=.233+5*v+16*v**3+88*v**9;
   const x=(u-.5)*(2.87+1.85*d);
   const y=ground(x,d),l=fb(1.97*x,2.1*d),tone=fb(x*.32,d*.51);
   let c=blend(0xb8793d,0xfed588,.31+(y+.027)*3.81+.37*l+.42*(tone-.42));
   c.multiplyScalar(.91+.205*hash(floor(x*37),floor(d*64)));
   return [[x,y,-d],c]
 });
 const soil=earth.finish().geometry.attributes.position;
 let clods=batch(H.group('泥块与砂砾'),'砾石');
 let palette=[0xc7874b,0xd69554,0xad6b37,0xd9a25b,0x9e703b,0xefbb6e];
 for(let i=0;i<8929;i++){
   let d=1.11+pow(r(),1.88)*10.55,x=r(-.9,.9)*d,scale=r(.38,1.14);
   if(r()<.52)x=Math.round(x/row)*row+r(-.173,.189);
   let size=mix(.005,.045,pow(r(),1.98));
   let y=ground(x,d)-size*.14;
   boulder(clods,[x,y,-d],[size*1.26,size*scale,size*.86],pick(palette),5,3)
 }
 clods.finish();
 const veils=H.group('掠地的薄尘');veils.userData.dynamic=true;
 const dust=batch(veils,'沙尘');dust.mat.transparent=true;dust.mat.opacity=.185;dust.mat.depthWrite=false;
 for(let i=0;i<249;i++){
   let x=r(-6,8),d=r(3.7,10.6),y=ground(x,d)+r(.047,.77),s=r(.002,.013);
   dust.ell([x,y,-d],[s*2.05,s*.68,s*.96],0xffe594,5,3)
 }
 dust.finish();
 H.motion.push(t=>{
   let f=t*30,dt=t+83/30,g=ease(f,7,47);
   veils.position.x=-dt*.403;veils.position.y=.066*sin(dt*2);
   dust.mat.opacity=.185*(1-ease(f,0,22));veils.visible=f<22;
   haze.color.lerpColors(haze0,haze1,g);haze.far=mix(43.3,25.8,g)
 });
 H.pose=(p,t)=>{cam([0,1.038,0],[0,.969,-9.6],47.6);H.focus=mix(3.45,2.31,ease((t??p*79/30)*30,5,43))};
 H.aperture=.00103;
 H.views.push(['沿垄观察',[.39,.55,.08],[.032,.36,-2.37],45],['垄间俯看',[-.54,2.7,-.149],[.018,.112,-2.121],52]);
 // The elevation is taken on the actual rendered triangle, including the increasingly coarse distant rows.
 function landing(x,d){
    let lo=0,hi=ny,w=nx+1;
    while(hi-lo>1){
      let mid=(lo+hi)>>1;
      if(-soil.getZ(mid*w)<d)lo=mid;else hi=mid
    }
    let a=lo*w,b=hi*w,t=clamp((d+soil.getZ(a))/(soil.getZ(a)-soil.getZ(b)));
    let x0=mix(soil.getX(a),soil.getX(b),t),x1=mix(soil.getX(a+nx),soil.getX(b+nx),t);
    let ix=clamp(floor(nx*(x-x0)/(x1-x0)),0,nx-1);a+=ix;b+=ix;
    let diagonal=mix(soil.getX(a),soil.getX(b+1),t),y=mix(soil.getY(a),soil.getY(b+1),t);
    return x>diagonal?y+(x-diagonal)*(soil.getY(a+1)-soil.getY(a))/(soil.getX(a+1)-soil.getX(a))
      :y+(diagonal-x)*(soil.getY(b)-soil.getY(b+1))/(soil.getX(b+1)-soil.getX(b))
 }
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


 // The ambient breeze also bends the shadow mesh. Vertices sent to the GPU already contain
 // the elongating internodes and the physical opening rotation of each blade.
 function wave(g){
   const vertex=s=>{
     s.uniforms.pollenTime=tau;
     s.vertexShader='uniform float pollenTime;varying vec3 vineP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       vineP=position;
       float rhythm=sin(position.x*2.84+position.z*.82-pollenTime*2.81)+.284*sin(position.z*2.1+pollenTime*5.18);
       float shoot=pow(max(.0,position.y),1.77)*.084;
       transformed.x+=rhythm*shoot;
       transformed.y-=shoot*(rhythm*.26+.219);
       transformed.z+=shoot*.3*sin(pollenTime*2.31+position.z);
     `)
   };
   g.mat.customProgramCacheKey=()=>'S22 | daylight';
   g.mat.onBeforeCompile=s=>{
     vertex(s);
     s.fragmentShader='varying vec3 vineP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`float leafSide=step(diffuseColor.r*1.169,diffuseColor.g);
       float sunveil=.39+.28*max(.0,normal.y);
       outgoingLight+=diffuseColor.rgb*(.27+leafSide*sunveil);
       outgoingLight+=vec3(.012,.023,.006)*leafSide;
       outgoingLight*=.63+.56*clamp(vineP.y*1.17,.0,1.);
       #include <opaque_fragment>`)
   };
   let depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
   depth.onBeforeCompile=vertex;depth.customProgramCacheKey=()=>'S22 | shadow';
   return depth
 }
 const bank=H.group('绿苗 · 破土与展叶');
 bank.userData.dynamic=true;
 function fieldMesh(name){let g=batch(bank,name);g.plants=[];return g}
 let near=fieldMesh('茎叶近景'),far=fieldMesh('延向天际的叶海');
 // Use the original S22 planting seed and draw sequence so that the grown field has the same silhouettes.
 K.seed(447108);
 for(let q=0;q<43;q++){
   const depth=.291+q*.443;
   let cols=floor((.83*depth+.53)/row);
   for(let j=-cols;j<=cols;j++){
     let x=row*j+.036+r(-.081,.081),d=depth+r(-.131,.131);
     if(d>14&&r()<.22)continue;
     let lod=d<2.56?1:d<4.91?2:d<8.75?3:d<13?4:5;
     let groundY=landing(x,d),y=groundY-.041,topY=ground(x,d)-.041+r(.619,.881);
     let spread=r(-.125,.128),zTilt=r(-.114,.123),g=lod<=2?near:far;
     let leafCount=[0,9,8,6,4,2][lod],phi=r()*TAU;
     const bias=clamp(.39*ease(abs(q-5),0,26)+.19*ease(abs(j),0,8)+.18*noise(q*.32,j*.41)+.24*hash(q+3,j-6));
     let start=q===5&&j===0?0:max(0,8.77*bias-.94);
     let end=min(48.9,39.77+6.67*bias+3.14*hash(j-7,q+10));
     let p={x,y,z:-d,topY,spread,zTilt,phi,start,end,nodes:[]};g.plants.push(p);
     // Every leaf is joined to a ring in the stem. A continuous taper extends into the actual soil,
     // including on the rows far enough away to be seen only along the horizon.
     let fractions=[0];
     for(let k=0;k<leafCount;k++)fractions.push((lod>=4?.551:.126)+k/(leafCount-1)*(lod>=4?.327:.821));
     fractions.push(1);
     let n=lod===1?8:lod<4?6:4,begin=g.size();
     for(let k=0;k<fractions.length;k++){
       let t=fractions[k],s=begin+(n+1)*k;
       p.nodes.push({t,c:[x+spread*t*t,mix(y,topY,t),-d+zTilt*t*t],s,e:s+n+1,leaves:[]})
     }
     g.surface(n,p.nodes.length-1,(u,v,i,k)=>{
       let node=p.nodes[k],a=TAU*u,R=(lod>=4?.015:.011)-node.t*.006;
       return [add(node.c,[R*sin(a),0,R*cos(a)]),lod>=4?0x73892b:0x6d9733]
     });
     for(let k=0;k<leafCount;k++){
       let node=p.nodes[k+1],t=node.t,a=phi+k*2.39996;
       let len=.196*r(.774,1.192)*(1-.2*t),lColor=blend(0x315f1b,0x85c133,t*.772+r(-.161,.254));
       let stem=node.c,root=add(stem,[cos(a)*.059,.038,sin(a)*.059],lod<=2?1:0),s=g.size();
       if(lod<=2)g.wire([stem,root],s=>.0054-.0028*s,0x7c9d31,4);
       let width=len*r(.318,.469),rise=len*r(-.321,.321)+t*.067;
       leaf(g,root,a,len,width,rise,lColor,lod);
       node.leaves.push({s,e:g.size(),dx:cos(a),dz:sin(a),tilt:clamp(1.3-atan2(rise+.032,len+.04),.5,1.39),
         delay:.095+.32*t+.037*hash(k+q,j-8),end:.65+.318*t+.021*hash(q-j,k),tip:false})
     }
     if(lod<=2){
       let node=p.nodes[p.nodes.length-1];
       for(let k=0;k<4;k++){
         let s=g.size(),a=phi+k*2.4,len=r(.048,.116),rise=r(.031,.088);
         leaf(g,node.c,a,len,.026,rise,0xb0d64a,2);
         node.leaves.push({s,e:g.size(),dx:cos(a),dz:sin(a),tilt:clamp(1.461-atan2(rise,len),.179,1.16),
           delay:.16+.047*k,end:.854+.044*k,tip:true})
       }
     }
   }
 }

 function animate(g){
   let depth=wave(g),obj=g.finish(),geo=obj.geometry;
   obj.customDepthMaterial=depth;
   let pos=geo.attributes.position,D=pos.array,rest=new Float32Array(D);
   pos.setUsage(T.DynamicDrawUsage);geo.attributes.normal.setUsage(T.DynamicDrawUsage);
   // Bind the blade, veins and petiole to a common three-dimensional hinge on the correct internode.
   for(let p of g.plants)for(let n of p.nodes)for(let b of n.leaves){
     for(let i=3*b.s;i<3*b.e;i+=3){
       let x=rest[i]-n.c[0],z=rest[i+2]-n.c[2];
       rest[i]=b.dx*x+b.dz*z;rest[i+1]-=n.c[1];rest[i+2]=b.dx*z-b.dz*x
     }
   }
   let previous=-1;
   H.motion.push(t=>{
     const f=clamp(30*t,0,49);
     obj.visible=f>0;
     if(f===previous||f===0)return;
     previous=f;
     for(let p of g.plants){
       let u=clamp((f-p.start)/(p.end-p.start)),emerge=ease(u,0,.176),rise=ease(u,.068,.983);
       let length=.03+.104*emerge+(p.topY-p.y-.134)*rise;
       let width=.086+.316*emerge+.598*ease(u,.12,.894);
       let nod=.014*emerge*(1-ease(u,.18,.611)),bend=ease(u,.067,.923);
       let leanX=p.spread*bend+nod*cos(p.phi),leanZ=p.zTilt*bend+nod*sin(p.phi);
       for(let n of p.nodes){
         let x=p.x+leanX*n.t*n.t,y=p.y+length*n.t,z=p.z+leanZ*n.t*n.t;
         for(let i=3*n.s;i<3*n.e;i+=3){
           D[i]=x+(rest[i]-n.c[0])*width;D[i+1]=y;D[i+2]=z+(rest[i+2]-n.c[2])*width
         }
         for(let b of n.leaves){
           const open=ease(u,b.delay,b.end);
           const out=b.tip?.293*ease(u,0,.194)+.707*open:open;
           const across=b.tip?.138*ease(u,0,.274)+.862*open:open*(.27+.73*open);
           const theta=b.tilt*(1-open)*(1-.31*open),c=cos(theta)*out,s=sin(theta)*out;
           for(let i=3*b.s;i<3*b.e;i+=3){
             let fore=rest[i]*c-rest[i+1]*s,side=rest[i+2]*across;
             D[i]=x+b.dx*fore-b.dz*side;D[i+1]=y+rest[i]*s+rest[i+1]*c;D[i+2]=z+b.dz*fore+b.dx*side
           }
         }
       }
     }
     pos.needsUpdate=true;geo.computeVertexNormals()
   })
 }
 animate(near);animate(far);
}

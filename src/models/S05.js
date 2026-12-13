// Clouds stored as a signed world-space volume. A surface-net extraction accompanies
// the scattered-light pass for geometry inspection and portable GLB viewers.
function makeShot(T,H,K,id){
 const {V,put,M,cam,r,lit,arc,rod,ball,ease,mix,hemi,sun}=K;
 let lunar=id===5;K.seed(lunar?735011:194113);
 H.near=.16;H.far=520;H.paper=true;H.aperture=0;H.ao=.12;H.vignette=lunar?.262:.12;
 const tau=Math.PI*2,{cos,sin,exp,sqrt,floor,pow,abs,min,max}=Math;
 const rand=Float32Array.from({length:64**3},()=>r());
 const fade=x=>x*x*(3-2*x),sat=x=>Math.min(1,Math.max(0,x));
 function noise(x,y,z){
   let i=floor(x),j=floor(y),k=floor(z),a=fade(x-i),b=fade(y-j),c=fade(z-k);
   let X=i&63,U=(i+1)&63,Y=(j&63)<<6,V=((j+1)&63)<<6,Z=(k&63)<<12,W=((k+1)&63)<<12;
   return mix(mix(mix(rand[X+Y+Z],rand[U+Y+Z],a),mix(rand[X+V+Z],rand[U+V+Z],a),b),mix(mix(rand[X+Y+W],rand[U+Y+W],a),mix(rand[X+V+W],rand[U+V+W],a),b),c)
 }
 function billow(x,y,z){
   let f=0,amp=.606;
   for(let i=0;i<6;i++){
      f+=amp*(noise(x,y,z)-.5);amp*=.577;
      let u=1.79*x-.77*y+.39*z,v=.863*x+1.76*y-.413*z;z=.62*y+1.926*z;x=u+9.733;y=v+11.13
   }
   return f
 }
 const A=206,B=124,C=44,N=A*B;
 const W=113,D=19,Y=66,zc=-33;
 const field=new Float32Array(A*B*C),rgba=new Uint8Array(4*A*B*C);
 const pt=(i,j,k)=>[(i/(A-1)-.5)*W,(j/(B-1)-.5)*Y,(k/(C-1)-.5)*D+zc];
 const toColor=(a,b,s)=>[mix(a[0],b[0],s),mix(a[1],b[1],s),mix(a[2],b[2],s)];
 for(let k=0;k<C;k++)for(let j=0;j<B;j++)for(let i=0;i<A;i++){
   let idx=i+j*A+k*N,x=(i/(A-1)-.5)*W,y=(j/(B-1)-.5)*Y,z=(k/(C-1)-.5)*D;
   let f=billow(x*.133+5.26,y*(lunar?.155:.241),z*.163+34.4),a=Math.atan2(y,x),rad=Math.hypot(x*.754,y);
   let hole=rad-13.27+sin(a*6+.42)*1.88+1.27*cos(a*3.)+f*8.54;
   let thick=max(0,1.-(z/9.35)**2);
   let band=y-3.7+.146*x-1.58*sin(x*.235);
   let bank=lunar?mix(-1,.155,sat(hole/10+.34))-.14*sat((rad-22)/8):-.16+.217*exp(-band*band*.013)+.153*exp(-((y+14)**2)*.092);
   let f0=f+bank-.376*(1-thick);
   f0=min(f0,.327-abs(z)*.036,.21-(abs(x)-49)*.084,.29-(abs(y)-26)*.108);
   field[idx]=f0;
 }
 const late=[.916,.343,.192],dusk=[.247,.152,.274];
 for(let k=0;k<C;k++)for(let j=0;j<B;j++)for(let i=0;i<A;i++){
   let idx=i+j*A+k*N,f=field[idx],[x,y,Z]=pt(i,j,k),z=Z-zc;
   let q=sat((f+.049)*3.6);if(q<.001)continue;
   let cover=0,di=lunar?-x*.034:1.08,dj=lunar?-y*.044:-1.85;
   for(let n=1;n<10;n++){
     let u=i+Math.round(di*n),v=j+Math.round(dj*n),w=k-n;
     if(w<0||u<0||v<0||u>=A||v>=B)break;
     cover+=sat((field[u+A*v+N*w]+.027)*3.26)
   }
   let light=exp(-.337*cover),spark=noise(x*.482+8,y*.49,z*.6)*.2;
   let rgb;
   if(lunar){
     let d=Math.hypot(x*.754,y);
     let halo=exp(-((d-13.81)**2)/74);
     let val=(.148+.924*light)*(.197+.812*halo)*(.86+spark);
     rgb=toColor([.053,.069,.16],[.367,.535,.938],val)
   }else{
     let bright=sat(.47+light*.539-.024*y-.083*z*.18+spark*.34);
     rgb=toColor(dusk,late,bright);
     rgb=toColor(rgb,[1.,.788,.473],sat((bright-.653)*2.5)*light*.93);
     rgb=toColor(rgb,[.343,.216,.331],.55*sat((y+z*.3)/14))
   }
   let off=idx*4;rgba[off]=sat(rgb[0])*255;rgba[off+1]=sat(rgb[1])*255;rgba[off+2]=sat(rgb[2])*255;rgba[off+3]=q*255
 }
 const hull=H.group(lunar?'月下积云 · 等密度面':'暮云 · 等密度面'),idxs=new Int32Array(field.length).fill(-1);
 const step=[1,A,N],corners=[0,1,A,A+1,N,N+1,N+A,N+A+1],delta=[W/(A-1),Y/(B-1),D/(C-1)];
 const pp=[],cc=[],ff=[];
 for(let k=0;k<C-1;k++)for(let j=0;j<B-1;j++)for(let i=0;i<A-1;i++){
   let p=k*N+j*A+i,mask=0;
   for(let b=0;b<8;b++)if(field[p+corners[b]]>.018)mask|=1<<b;
   if(!mask||mask===255)continue;
   let sum=[0,0,0],hits=0,litidx=p;
   for(let b=0;b<8;b++){
     let ip=p+corners[b],f0=field[ip]-.018;
     if(field[ip]>field[litidx])litidx=ip;
     for(let d=0;d<3;d++){
       if(b&(1<<d))continue;
       let f1=field[ip+step[d]]-.018;
       if((f1>0)===(f0>0))continue;
       let u=f0/(f0-f1);sum[0]+=b&1;sum[1]+=(b>>1)&1;sum[2]+=(b>>2)&1;sum[d]+=u;hits++
     }
   }
   let f=idxs[p]=pp.length/3;pp.push(...pt(i+sum[0]/hits,j+sum[1]/hits,k+sum[2]/hits));
   for(let d=0;d<3;d++)cc.push(pow(rgba[litidx*4+d]/255,2.2));
   for(let d=0;d<3;d++){
      if(((mask&1)>0)===((mask&(1<<(1<<d)))>0))continue;
      let u=step[(d+1)%3],v=step[(d+2)%3],a=idxs[p-u],b=idxs[p-u-v],c=idxs[p-v];
      if(min(a,b,c)<0)continue;
      if(mask&1)ff.push(f,a,b,f,b,c);else ff.push(f,c,b,f,b,a)
   }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setAttribute('color',new T.Float32BufferAttribute(cc,3));g.setIndex(ff);g.computeVertexNormals();
 const vapor=M(0xffffff,'云层',.91);vapor.vertexColors=true;vapor.side=2;put(hull,g,vapor).name='连续云体';
 const map=new T.Data3DTexture(rgba,A,B,C);map.format=T.RGBAFormat;map.type=T.UnsignedByteType;map.minFilter=map.magFilter=T.LinearFilter;map.unpackAlignment=1;map.needsUpdate=true;
 const volume=H.group('云层 · 透射光');volume.userData.omit=true;
 let seconds={value:0};
 const shell=new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,transparent:true,uniforms:{cloudMap:{value:map},seconds,moon:{value:lunar?1:0}},
   vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
   fragmentShader:`precision highp sampler3D;
   varying vec3 wp;uniform sampler3D cloudMap;uniform float seconds,moon;
   float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
   void main(){
     vec3 dir=normalize(wp-cameraPosition);
     if(dir.z>=-.001)discard;
     vec3 start=cameraPosition+dir*((-23.5-cameraPosition.z)/dir.z);
     vec3 stepV=dir*(19./(-dir.z*37.));
     float dr=hash(gl_FragCoord.xy);
     vec3 RGB=vec3(0.);float remain=1.;
     for(int i=0;i<37;i++){
       vec3 p=start+stepV*(float(i)+dr);
       p.x-=seconds*(.082+.032*float(i)/37.);
       p.xy-=moon*seconds*.152*normalize(p.xy+vec2(.001));
       vec3 uv=(p-vec3(0.,0.,-33.))/vec3(113.,66.,19.)+.5;
       vec4 sampleV=texture(cloudMap,uv);
       if(sampleV.a>.003){
         float silk=texture(cloudMap,fract(uv*4.221+vec3(.31,.27,.17))).a;
         float a=clamp(sampleV.a*(.228+.127*silk),.0,.85);
         RGB+=pow(sampleV.rgb,vec3(2.2))*remain*a*(.93+.18*silk);
         remain*=1.-a;
       }
       if(remain<.026)break;
     }
     if(remain>.9999)discard;
     gl_FragColor=vec4(RGB/max(.0001,1.-remain),1.-remain);
   }`
 });
 const box=put(volume,new T.BoxGeometry(W,Y,D),shell,0,0,zc);box.renderOrder=5;
 H.onMode=()=>{hull.visible=!H.night;volume.visible=H.night;air.visible=H.night};
 H.motion.push((t,p)=>{seconds.value=t+(id===65?5.3:0)});
 hemi(0xfbf6fc,0xc2a5b5,1.42);sun(0xffe4df,1.51,[16,13,-5],[0,0,-33]);
 const air=H.group('天幕 · 远光'),sky=new T.MeshBasicMaterial({side:T.BackSide,color:lunar?0x101327:0xef8856});
 const mtime={value:0};H.motion.push(t=>mtime.value=t+(id===65?5.3:0));
 sky.onBeforeCompile=s=>{
   s.uniforms.epoch=mtime;
   s.vertexShader='varying vec3 ap;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nap=(modelMatrix*vec4(position,1.)).xyz;');
   s.fragmentShader='uniform float epoch;varying vec3 ap;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 d=normalize(ap-cameraPosition);
      ${lunar?`
       vec3 M=normalize(vec3(0.,0.,-50.)-cameraPosition);
       float q=length(d-M)*length(vec3(0.,0.,-50.)-cameraPosition)/3.106;
       vec3 blue=mix(vec3(.047,.054,.115),vec3(.083,.116,.214),smoothstep(1.4,10.,q));
       blue+=vec3(.22,.289,.349)*exp(-1.663*abs(q-1.))+vec3(.103,.146,.19)*exp(-.745*q);
       outgoingLight=pow(blue,vec3(2.2));
      `:`
       vec3 bottom=vec3(1.,.811,.431),top=vec3(.373,.231,.315);
       vec3 sunset=mix(bottom,vec3(.91,.498,.349),smoothstep(-.352,-.125,d.y));
       sunset=mix(sunset,top,smoothstep(-.213,.299,d.y));
       sunset+=.07*vec3(1.,.486,.349)*exp(-3.*length(d.xy-vec2(.18,-.293)));
       outgoingLight=pow(mix(sunset,vec3(.342,.237,.372),.264*smoothstep(5.,16.,epoch)),vec3(2.2));
      `}
      #include <opaque_fragment>`)
 };
 air.userData.omit=true;const sphere=put(air,new T.SphereGeometry(216,90,62),sky);sphere.name='大气穹面';
 if(lunar){
   const core=H.group('满月 · 月海和环形山');
   const surface=new T.SphereGeometry(3.106,192,120),xyz=surface.attributes.position,albedo=[];
   const craters=[];
   for(let i=0;i<104;i++){
     let a=r(0,tau),y=r(-1,1),q=sqrt(1-y*y);craters.push([q*cos(a),y,q*sin(a),r(.011,.088)])
   }
   for(let j=0;j<xyz.count;j++){
      let v=V().fromBufferAttribute(xyz,j).normalize(),{x,y,z}=v,relief=0,mark=0;
      for(let [u,w,t,h] of craters){
         let d=(x-u)**2+(y-w)**2+(z-t)**2;
         if(d>2*h*h)continue;
         let t0=sqrt(d)/h,b=exp(-((t0-.88)**2)*32)-.75*exp(-t0*t0*3);
         relief+=b*h*.056;mark+=b*.128
      }
      let valley=billow(x*3.52+36,y*3.86+2,z*3.5),basalt=billow(18*x,y*22,z*16);
      let g=.937+.161*valley+.116*basalt+mark-.102*ease(valley,.15,.34);
      v.multiplyScalar(3.106*(1+relief+basalt*.0026));xyz.setXYZ(j,...v.toArray());albedo.push(g*.907,g*.972,g*.982)
   }
   surface.computeVertexNormals();surface.setAttribute('color',new T.Float32BufferAttribute(albedo,3));
   let m=new T.MeshBasicMaterial({vertexColors:true});m.name='冷月';
   const o=put(core,surface,m,0,0,-50);o.name='月球';
   const twig=H.group('树梢 · 侧枝与细叶'),bark=M(0x100e1a,'树梗'),lv=[0x0a0b1d,0x090c17,0x0d1124,0x151d34].map(c=>M(c,'夜叶'));
   const leafgeo=new T.SphereGeometry(1,6,4);
   function limb(o,a,L,level){
      let tip=o.clone().add(V(cos(a)*L,sin(a)*L,r(-.3,.3)*L));
      let mid=o.clone().lerp(tip,.57).add(V(-sin(a)*L*.082,cos(a)*L*.082,0));
      let rad=.011*L+.004;
      rod(twig,bark,o,mid,rad,rad*.66,6);rod(twig,bark,mid,tip,rad*.67,rad*.31,6);
      if(level>0){
        for(let k=0;k<3;k++)limb(k?tip:mid,a+(k-1)*r(.31,.91)+r(-.24,.24),L*r(.461,.71),level-1)
      }else for(let j=0;j<15;j++){
         let z=r(0,1),q=o.clone().lerp(tip,z).add(V(r(-.154,.154),r(-.102,.102),r(-.132,.132)));
         let leaf=put(twig,leafgeo,K.pick(lv),...q.toArray(),r(.041,.089),r(.097,.196),.014);
         leaf.rotation.set(r(-1.62,1.62),r(-.86,.84),a+r(-1.72,1.76))
      }
   }
   for(let j=0;j<4;j++)limb(V(-28+r(-1.5,1),-16.87,-5-j*.717),r(.51,1.22),6.69,4);
   H.pose=(p,t)=>{let s=ease(p);let d=mix(50,87.9,s);
     let x=mix(.293,-.666,s),y=mix(-1.022,-1.203,s);
     cam([0,0,d-50],[x,y,-50],38);H.focus=d};
   H.views.push(['月面',[0,0,-36],[0,0,-50],34],['云层侧光',[54,9,33],[0,0,-33],44],['左下树梢',[-19,-10,9],[-21,-10,-7],37])
 }else{
   H.pose=(p,t)=>{let s=ease(p);
     if(id===62)cam([0,0,mix(8,27,s)],[.69,mix(-7.61,-1.82,s),zc],38);
     else cam([0,0,37],[0,0,zc],38);
   };
   H.views.push(['云隙',[0,0,11],[5,-5,-33],32],['层云侧面',[62,3,26],[0,0,-33],41])
 }
}

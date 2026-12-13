// Fifth release, two moving backgrounds for k18. Each variant is wholly procedural.
function makeShot(T,H,K,id){
 const {V,M,put,r,ease,mix,cam,arc,lit,ball}=K,{PI,sin,cos,exp,pow,sqrt}=Math,tau=2*PI;
 const gates=H.meta.variant===2;
 K.seed(1852557);H.paper=true;H.vignette=.123;H.ao=0;H.saturation=1;H.far=740;H.near=.062;H.aperture=0;
 const clock={value:0},pulse={value:0},mood={value:0},tint={value:new T.Color()},hue={value:new T.Color()};
 H.scene.background=new T.Color(0xe6e2da);
 const ocean=H.group(gates?'映天的波面':'无光的黑河'),skies=H.group(gates?'星尘与朝霞':'灰白河岸');
 const utils=`
 varying vec3 W;uniform vec3 tint,hue;uniform float pulse,clock,mood;
 float hash(vec2 p){vec3 v=fract(p.xyx*vec3(.103,.107,.109));v+=dot(v,v.zxy+33.36);return fract((v.x+v.y)*v.z);}
 float riverNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float vapour(vec2 p){
  float a=0.,k=.55;for(int i=0;i<6;i++){a+=k*riverNoise(p);p=mat2(1.67,1.18,-1.12,1.75)*p+vec2(4.088,11.3);k*=.488;}return a;
 }
 vec3 zenith(vec3 d){
   float y=d.y;
   ${gates?`
   float m=vapour(d.xy*6.34+vec2(0.,clock*.021));
   float streak=vapour(vec2(18.*d.x+4.*d.y,12.*d.y-m*3.2)-clock*.014);
   vec3 color=mix(vec3(1.31,1.14,.953),hue,pow(smoothstep(.009,.525,y),.57));
   color=mix(color,tint,.652*pow(clamp(1.-abs(y-.143)*3.21,0.,1.),2.));
   color*=.695+.53*streak+.16*m;
   float cloud=smoothstep(.264,.8,m)*smoothstep(.22,.93,streak)*exp(-34.*abs(y-.28+.18*d.x+.21*(m-.4)));
   color+=vec3(.9,.897,.91)*(cloud*.62+.097*streak*streak);
   color+=vec3(1.,.89,.74)*(.291*exp(-42.*abs(y-.016))+.126*exp(-13.*abs(length(d.xy-vec2(0.,.15))-.135)));
   return color;`:`
   vec3 col=mix(vec3(.877),vec3(.725),smoothstep(.086,.514,y));
   col-=.374*exp(-34.*max(0.,y));return col+vec3(.023*riverNoise(d.xy*12.));`}
 }
 `;
 function surface(mat,vs,fs){
   mat.side=2;mat.onBeforeCompile=s=>{
     Object.assign(s.uniforms,{clock,pulse,mood,tint,hue});
     s.vertexShader=utils+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vs+'\nW=(modelMatrix*vec4(transformed,1.)).xyz;');
     s.fragmentShader=utils+s.fragmentShader.replace('#include <opaque_fragment>','if(mood>.5){'+fs+'}\n#include <opaque_fragment>')
   };mat.customProgramCacheKey=()=>mat.name;return mat
 }
 const air=surface(M(gates?0x8c656e:0xcbcbcb,'穹顶'),'',`outgoingLight=zenith(normalize(W-cameraPosition));`);
 put(skies,new T.SphereGeometry(433,120,64),air);
 const h=(x,z)=>.029*sin(z*2.33+x*.889)+.017*sin(x*1.55-z*3.96)+.009*sin(x*3.443+z*6.87)+.004*sin(z*14.56+x*7.361);
 const lake=new T.BufferGeometry(),A=548,B=397,points=[],ix=[];
 for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){
   const t=j/B,d=1.28*t+Math.pow(t,4)*278,z=1.62-d;
   const x=(i/A-.5)*(12.5+d*2.27);points.push(x,h(x,z),z);
   let a=j*(A+1)+i;
   if(i<A&&j<B)ix.push(a,a+1,a+A+1,a+A+1,a+1,a+A+2)
 }
 lake.setAttribute('position',new T.Float32BufferAttribute(points,3));lake.setIndex(ix);lake.computeVertexNormals();
 const water=surface(M(gates?0x8e7d86:0x292929,'流动波面',.36,.281),`
    vec2 p=transformed.xz;float t=clock;
    transformed.y=.029*sin(p.y*2.33+p.x*.889-t*1.47)+.017*sin(p.x*1.55-p.y*3.96+t*1.23)+.009*sin(p.x*3.443+p.y*6.87-t*1.73)+.004*sin(p.y*14.56+p.x*7.361-t*2.04);
    transformed.y+=.043*(riverNoise(p*3.21-t*.76)-.5);
 `,`
    vec3 d=normalize(W-cameraPosition);float dist=distance(W,cameraPosition);
    vec2 p=W.xz;float t=clock;
    vec2 s=vec2(1.37,2.89)*p+vec2(.11,-.457)*t;
    float n0=vapour(s)*.49+vapour(s*2.713-1.284*t)*.264+riverNoise(s*.34+vec2(.17*t,.02))*.247;
    vec3 N=normalize(cross(dFdx(W),dFdy(W)));N=N.y<0.?-N:N;
    vec2 tip=vec2(dFdx(n0),dFdy(n0))/max(vec2(.03),fwidth(p));
    vec3 n=normalize(mix(N,vec3(0.,1.,0.),.745)+.052*vec3(tip.x,0.,tip.y)+.071*vec3(n0-.5,0.,n0-.5));
    vec3 blue=reflect(d,n);
    float q=clamp(abs(d.y),0.,1.);
    float shear=smoothstep(.003,.28,q);
    ${gates?`
       vec3 s0=zenith(normalize(vec3(blue.x,max(.012,abs(blue.y)),blue.z)));
       float glit=exp(-96.*abs(blue.y-.081)-52.*abs(blue.x))+.3*exp(-22.*abs(blue.y-.09)-23.*abs(blue.x));
       vec3 dark=mix(vec3(.023,.016,.033),tint,.046);
       vec3 water=mix(s0*.81,dark,1.-exp(-6.84*q));
       water=mix(water,tint,.256*exp(-5.*abs(q-.16))*(.45+n0));
       water+=vec3(1.,.843,.649)*(glit*(2.19+n0)+.037*pow(n0,2.));
       outgoingLight=water*(.34+1.41*n0);
    `:`
       float deep=.009+.019*(1.-shear)+.016*n0+.08*pow(n0,4.);
       float skim=pow(max(0.,1.-abs(blue.y-.08)*3.),3.);
       float inv=deep*(.35+.906*skim+.952*smoothstep(.5,.71,n0));
       outgoingLight=vec3(inv);
    `}
 `);
 put(ocean,lake,water);
 K.hemi(0xfff7f6,0x817b86,1.22);K.sun(0xffe4da,1.83,[22,37,-16]);
 const A0=new T.Color(0xef9fab),A1=new T.Color(0xffdea1),A2=new T.Color(0x87ddb0),B0=new T.Color(0x452940),B1=new T.Color(0x544553),B2=new T.Color(0x33554e);
 H.motion.push((t,p)=>{
    clock.value=t;pulse.value=p;let s=.5-.5*cos(tau*p);
    tint.value.copy(A0).lerp(A1,ease(s,0,.5)).lerp(A2,ease(s,.5,1));
    hue.value.copy(B0).lerp(B1,ease(s,0,.5)).lerp(B2,ease(s,.5,1));
 });
 H.pose=p=>{
    if(gates)cam([0,2.064,1.496-.896*p],[0,2.90,-12],42.6);
    else cam([0,.784,.832-.621*ease(p)],[0,1.209,-12],40)
 };
 H.onMode=()=>{mood.value=+H.night};
 H.views.push(['近水面',[.4,.318,0],[.15,.108,-3],44],['从右岸望回',[8,4,2.4],[0,2,-16],41]);
 if(!gates)return;
 const disk=H.group('光环之内 · 渐深的弯曲漏斗'),stars=H.group('细小星光');
 const centre=V(0,9.38,-52),radius=7.626;
 const throat=surface(M(0x312537,'暗心',.57,.34),'',`
   vec2 st=(W.xy-vec2(0.,9.38))/7.626;float radius=length(st),a=atan(st.y,st.x);
   float y=normalize(W-cameraPosition).y;
   float wind=a+9.*radius+clock*.7;float marks=riverNoise(vec2(radius*97.+sin(wind*3.)*.74,sin(wind)*2.21+clock*.241))-.46;
   vec3 fog=zenith(normalize(W-cameraPosition));
   float mist=1.-smoothstep(.0,.141,y);
   vec3 ink=vec3(.034,.023,.031)+vec3(.077,.054,.044)*pow(1.-radius,1.28);
   ink+=tint*(.039+.061*marks+.04*pow(radius,4.));
   ink+=vec3(1.,.868,.914)*(.133*pow(radius,6.)*(.58+marks)+.926*pow(radius,101.));
   outgoingLight=mix(ink,fog,mist*.946);
 `.replace('pow(1.-radius','pow(max(0.,1.-radius)'));
 let funnel=new T.LatheGeometry(Array.from({length:143},(_,i)=>{let u=i/142;return new T.Vector2(u*radius,-7.39*(1-u*u))}),444);
 funnel.rotateX(PI/2);put(disk,funnel,throat,...centre.toArray());
 const crest=lit(0xffdfeb,2.1),glint=lit(0xffffff,2.3),ember=lit(0xc498a7,.788);
 for(let j=0;j<3;j++)put(disk,new T.TorusGeometry(radius+.074*j,[.039,.018,.01][j],8,560),[glint,crest,ember][j],...centre.toArray());
 for(let k=0;k<4;k++){
   let g=H.group('旋转的细光 · '+(k+1));g.position.copy(centre);g.userData.animated=true;
   let blush=M(0xffced5,'光流 '+k);blush.transparent=true;blush.opacity=.166-.024*k;blush.emissive.set(0xffb7cb);blush.emissiveIntensity=.986;blush.depthWrite=false;
   for(let i=0;i<35;i++){
     let a=r(0,tau),l=r(.286,2.21),rc=radius-r(.54,2.95)*(k+1)/4,pts=[];
     let wob=r(.04,.216);
     for(let j=0;j<=61;j++){
       let u=j/61,b=a-l*u,R=rc-.479*u+wob*sin(3.1*b+i);
       pts.push([R*cos(b),R*sin(b),-7.37*(1-(R/radius)**2)+.23+.04*sin(b*12.)])
     }
     arc(g,blush,pts,r(.007,.034),62,4);
   }
   H.motion.push((t,p)=>{g.rotation.z=-(.116+.094*k)*t-.11*sin(p*tau)})
 }
 for(let i=0;i<3600;i++){
   let z=r(-121,-66),x=r(-.86,.86)*(-z),y=r(.144,.618)*(-z),b=.009+.138*r()**6;
   ball(stars,i%5===0?glint:ember,x,y,z,b,b,b,5)
 }
 H.views.push(['往光环深处',[2,9,-34],[0,9.38,-54],49]);

 {
 const lunar=false,{floor,abs,min,max}=Math;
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
 const A=194,B=51,C=53,N=A*B;
 const W=82,D=23,Y=4.5,zc=-24;
 const field=new Float32Array(A*B*C),rgba=new Uint8Array(4*A*B*C);
 const pt=(i,j,k)=>[(i/(A-1)-.5)*W,(j/(B-1)-.5)*Y,(k/(C-1)-.5)*D+zc];
 const toColor=(a,b,s)=>[mix(a[0],b[0],s),mix(a[1],b[1],s),mix(a[2],b[2],s)];
 for(let k=0;k<C;k++)for(let j=0;j<B;j++)for(let i=0;i<A;i++){
   let idx=i+j*A+k*N,x=(i/(A-1)-.5)*W,y=(j/(B-1)-.5)*Y,z=(k/(C-1)-.5)*D;
   let f=billow(x*.133+5.26,y*.923,z*.163+34.4),a=Math.atan2(y,x),rad=Math.hypot(x*.754,y);
   let hole=rad-13.27+sin(a*6+.42)*1.88+1.27*cos(a*3.)+f*8.54;
   let thick=max(0,1.-(z/9.35)**2);
   let band=y-3.7+.146*x-1.58*sin(x*.235);
   let bank=lunar?mix(-1,.155,sat(hole/10+.34))-.14*sat((rad-22)/8):-.16+.217*exp(-band*band*.013)+.153*exp(-((y+14)**2)*.092);
   let f0=f+.028-.382*(1-thick)-.585*(y*y/3.51)-.23*(.5+.5*cos(x*1.391)+sin(x*3.2)*.21);
   f0=min(f0,.327-abs(z)*.036,.21-(abs(x)-49)*.084,.29-(abs(y)-26)*.108);
   field[idx]=f0;
 }
 const late=[1.,.961,.889],dusk=[.374,.488,.648];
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
     let bright=sat(.47+light*.539+.099*y-.041*z*.43+spark*.34);
     rgb=toColor(dusk,late,bright);
     rgb=toColor(rgb,[1.,1.,.99],sat((bright-.653)*2.5)*light*.93);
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
   let f=idxs[p]=pp.length/3;pp.push(...pt(i+sum[0]/hits,j+sum[1]/hits,k+sum[2]/hits));pp[pp.length-2]+=.773;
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
     vec3 start=cameraPosition+dir*((-12.5-cameraPosition.z)/dir.z);
     vec3 stepV=dir*(23./(-dir.z*37.));
     float dr=hash(gl_FragCoord.xy);
     vec3 RGB=vec3(0.);float remain=1.;
     for(int i=0;i<37;i++){
       vec3 p=start+stepV*(float(i)+dr);
       p.x-=seconds*(.429+.278*float(i)/37.);
       p.xy-=moon*seconds*.152*normalize(p.xy+vec2(.001));
       vec3 uv=(p-vec3(0.,.773,-24.))/vec3(82.,4.5,23.)+.5;
       if(uv.y<.002||uv.y>.998)continue;vec4 sampleV=texture(cloudMap,uv);
       if(sampleV.a>.003){
         float silk=texture(cloudMap,fract(uv*4.221+vec3(.31,.27,.17))).a;
         float a=clamp(sampleV.a*(.151+.063*silk),.0,.85);
         RGB+=pow(sampleV.rgb,vec3(2.2))*remain*a*(.93+.18*silk);
         remain*=1.-a;
       }
       if(remain<.026)break;
     }
     if(remain>.9999)discard;
     gl_FragColor=vec4(RGB/max(.0001,1.-remain),1.-remain);
   }`
 });
 const box=put(volume,new T.BoxGeometry(W,Y,D),shell,0,.773,zc);box.renderOrder=5;

 H.onMode=()=>{mood.value=+H.night;hull.visible=!H.night;volume.visible=H.night};
 H.motion.push((t,p)=>{seconds.value=t});
 }
}

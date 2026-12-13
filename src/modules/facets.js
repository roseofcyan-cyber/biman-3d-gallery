// Two flared rings of silvered facets, radii in specimen units. Each virtual image reflects
// vertices of the real specimen in a moving plane. A camera ray through each fragment must
// pierce that finite, trapezoidal mirror. No screen, background or sampled film is reflected.
function silverChamber(T,H,K,kind,R,main,accent){
 const {r,V,put,lit,M,arc,ball}=K,{PI,sqrt,sin,cos,tan}=Math,tau=PI*2;
 const subject=H.groups.filter(g=>g.userData.flower);
 const ghost=H.group('银镜内的三维虚像'),casework=H.group('镜室 · 内环和外环'),dust=H.group('玻璃内的星点');
 const lights=H.group('银线与切面高光'),background=H.group('筒内深处');
 ghost.userData.omit=true;ghost.userData.dynamic=true;casework.userData.animated=lights.userData.animated=true;
 const phase={value:0},seconds={value:0},power={value:1},first=new T.Color(main),second=new T.Color(accent);
 const glints=[lit(main,2.31),lit(accent,2.03),lit(0xffedce,2.57),lit(0xf8faff,5.76)];
 const U={turn:phase,seconds,power,R:{value:R},first:{value:first},second:{value:second}};
 const full=12,halfStep=PI/full,step=tau/full;
 const poly=(a,r,z)=>V(r*cos(a)*R,r*sin(a)*R,R*z);
 const hinge=1.069,plate=1.424,rear=1.371;
 let rings=[[hinge,.139,plate,2.508],[plate,2.508,rear,4.565]];
 const geom=new T.BufferGeometry(),points=[],coords=[],faces=[],shade=[];
 for(let [j,[ra,za,rb,zb]] of rings.entries()){
   for(let i=0;i<full;i++){
      const a=i*step,odd=i%2;
      let h=points.length/3;
      for(let [rad,z,u] of [[ra,za,0],[rb,zb,1]])for(let sign of [-1,1]){
        let pos=poly(a+sign*halfStep,rad/cos(halfStep),z);
        points.push(...pos.toArray());coords.push(.5+.5*sign,u);shade.push(j,odd,a)
      }
      faces.push(h,h+2,h+1,h+1,h+2,h+3);
   }
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
 geom.setAttribute('panel',new T.Float32BufferAttribute(shade,3));geom.setIndex(faces);geom.computeVertexNormals();
 const wall=new T.ShaderMaterial({side:2,depthWrite:false,uniforms:U,
   vertexShader:`attribute vec3 panel;varying vec2 st;varying vec3 layer;void main(){
     st=uv;layer=panel;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`
   varying vec2 st;varying vec3 layer;
   uniform vec3 first,second;uniform float turn,seconds,power;
   void main(){
     float x=abs(st.x-.5)*2.,v=st.y,y=layer.z-turn;
     vec3 ink=vec3(.0021,.0022,.0091);
     vec3 sun=mix(first,second,.51+.335*sin(12.*v+layer.z*3.+turn*5.));
     float ghost=.013+.017*layer.y+.035*pow(.5+.5*cos(x*2.72+v*10.+turn*4.),4.);
     float pin=.073*exp(-10.*abs(x-.9+v*.35))+.049*exp(-12.*abs(v-.24-.133*cos(2.9*x)));
     float edge=.67*exp(-68.*abs(1.-x))+.201*exp(-40.*min(v,1.-v));
     vec3 glaze=ink+sun*(ghost+pin+edge)*(.56+.4*sin(4.*y+.72));
     gl_FragColor=vec4(mix(ink,glaze,power),1.);
   }`});
 const metal=put(casework,geom,wall);
 metal.userData.noShadow=true;metal.userData.archiveMaterial=M(0x48517d,'镜壁银膜',.125,.834);metal.userData.archiveMaterial.side=2;metal.renderOrder=-4;
 const bgMat=new T.ShaderMaterial({depthWrite:false,uniforms:U,side:2,
    vertexShader:`varying vec2 pt;void main(){pt=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 pt;uniform vec3 first,second;uniform float R,power,turn;
     void main(){
       vec2 d=pt/R;float len=length(d);float a=atan(d.y,d.x);
       vec3 tint=mix(first,second,.34+.284*sin(a*6.+turn*4.));
       float haze=.068*exp(-2.5*pow(len-1.03,2.))+.05*exp(-abs(len-1.35)*7.);
       gl_FragColor=vec4(vec3(.002,.0023,.008)+haze*tint*(.68+.29*cos(a*6.+len*2.)),1.);
     }`});
 const bottom=put(background,new T.CircleGeometry(9*R,138),bgMat,0,0,-1.45*R);
 bottom.userData.noShadow=true;bottom.renderOrder=-6;background.userData.omit=true;
 const beam=new T.ShaderMaterial({side:2,uniforms:U,vertexColors:true,
 vertexShader:`
   attribute vec4 bounds; attribute float alpha0;
   uniform float R,turn;
   varying vec3 rayV,raw,baseColor,normal0,plane;
   varying vec4 segment;
   void main(){
     float a=alpha0+turn;
     float k=(bounds.z-bounds.x)/(bounds.w-bounds.y);
     vec3 n=normalize(vec3(cos(a),sin(a),-k));
     float d=(bounds.x-bounds.y*k)*inversesqrt(1.+k*k);
     raw=position/R;
     rayV=raw+2.*n*(d-dot(n,raw));
     plane=vec3(cos(a),sin(a),k);
     segment=bounds;
     baseColor=color;
     normal0=normal;
     gl_Position=projectionMatrix*viewMatrix*vec4(rayV*R,1.);
   }`,
 fragmentShader:`
   uniform float R,turn,power,seconds;uniform vec3 first,second;
   varying vec3 rayV,raw,baseColor,normal0,plane;
   varying vec4 segment;
   void main(){
     vec3 eye=cameraPosition/R;
     vec3 n=vec3(plane.xy,-plane.z);
     float d=segment.x-segment.y*plane.z;
     vec3 D=rayV-eye;float scale=(d-dot(eye,n))/dot(D,n);
     if(scale<.0||scale>1.)discard;
     vec3 hit=eye+scale*D;
     float corr=dot(plane.xy,hit.xy);
     float x=dot(vec2(-plane.y,plane.x),hit.xy)/max(.00001,corr*.26794919);
     if(corr<0.||abs(x)>1.00001||hit.z<segment.y||hit.z>segment.w)discard;
     float u=(hit.z-segment.y)/(segment.w-segment.y);
     float level=step(1.5,segment.y);
     vec3 L=normalize(vec3(-.54,.71,1.));
     vec3 N=normalize(normal0);
     vec3 shifted=eye+2.*n*(d-dot(n,eye))/dot(n,n);
     vec3 viewer=normalize(shifted-raw);
     N*=sign(dot(N,viewer));
     float glow=pow(1.-abs(dot(N,viewer)),3.);
     float light=.21+.76*max(0.,dot(N,L))+.152*max(0.,dot(-N,L));
     float spec=pow(max(0.,dot(N,normalize(L+viewer))),18.);
     float a=atan(plane.y,plane.x);
     vec3 jewel=mix(first,second,.473+.467*sin(5.*a+6.*u+turn*2.));
     vec3 c=baseColor*(light+.39*glow)*mix(vec3(.817,.785,.896),jewel*1.37,.265);
     c+=jewel*(glow*.12+spec*.22)+vec3(.003,.003,.009);
     float rim=.35*exp(-116.*(1.-abs(x)))+.23*exp(-58.*min(u,1.-u));
     c*=(.74-.29*level)*(.76+.24*cos(a*6.+turn*6.));
     gl_FragColor=vec4(mix(vec3(.002,.003,.011),c+jewel*rim,power),1.);
   }`});
 for(let group of subject)group.traverse(obj=>{
   if(!obj.isMesh)return;
   const src=obj.userData.reflection,g=new T.InstancedBufferGeometry();
   g.setIndex(src.index);for(let a of ['position','normal','color'])g.setAttribute(a,src.attributes[a]);
   let bounds=[],angles=[];
   for(let row of rings)for(let i=0;i<full;i++){bounds.push(...row);angles.push(i*step)}
   g.setAttribute('bounds',new T.InstancedBufferAttribute(new Float32Array(bounds),4));
   g.setAttribute('alpha0',new T.InstancedBufferAttribute(new Float32Array(angles),1));g.instanceCount=angles.length;
   let o=put(ghost,g,beam);o.frustumCulled=false;o.userData.noShadow=true;o.userData.omit=true;
 });
 // Fine bevels and polished ridgelets sit in front of the virtual images.
 const at=(j,a,t,x,slip=.004)=>{
   const [ra,za,rb,zb]=rings[j];
   let radius=ra+(rb-ra)*t, z=za+(zb-za)*t;
   return poly(a,radius-slip,z).add(poly(a+PI/2,x*radius*tan(halfStep),0));
 };
 function line(j,a,path,width,m,n=32){
    const pts=[];for(let k=0;k<=n;k++){
      const [t,x]=path(k/n);pts.push(at(j,a,t,x));
    }
    arc(lights,glints[m],pts,width*R,n,5)
 }
 for(let j=0;j<2;j++){
   for(let i=0;i<full;i++){
     let a=i*step,hue=(i+j)%2;
     line(j,a,q=>[q,-1],.00135,hue,14);
     line(j,a,q=>[0,q*2-1],.00241,1-hue,14);
     for(let sign of [-1,1]){
       line(j,a,q=>[.014+.094*Math.sin(PI*q)*Math.sin(q*PI*.5),q*sign],.00096,2,26);
       line(j,a,q=>[.127*q,sign*(.56+q*.44)],.0015,hue,17);
       line(j,a,q=>[1.-.233*Math.sin(q*PI/2),sign*(1.-q*q)],.00131,1-hue,24);
       line(j,a,q=>[.964-.245*Math.sin(q*PI/2),sign*(1.-q*q)],.00081,hue,24);
       for(let k=0;k<12;k++){
         let q=k/12,z=(k%3?.00258:.00532)*R;
         let p=at(j,a,.989-.235*sin(q*PI*.5),sign*(1-q*q));
         const bead=put(lights,new T.OctahedronGeometry(z),glints[k%3===1?3:hue],p.x,p.y,p.z);
         bead.rotation.z=a
       }
     }
     let p=at(j,a,.065,0,.01);
     let o=put(lights,new T.OctahedronGeometry(.021*R),glints[2],p.x,p.y,p.z,.91,.484,2.84);
     o.rotation.z=a;
   }
 }
 K.seed(30084);
 for(let i=0;i<860;i++){
   let z=r(-.827,3.85),a=r(0,tau),d=r(.958,1.55),p=poly(a,d,z);
   let w=(.00148+.005*r()**4)*R;
   const o=ball(dust,glints[i%4],p.x,p.y,p.z,w,w,w,5);
   if(i%17===8){
     let w2=w*.55;
     for(let j=0;j<2;j++)put(dust,new T.OctahedronGeometry(w2),glints[3],p.x,p.y,p.z,1,10+6*j,1).rotation.z=j*PI/2+.1
   }
 }
 let glow=[2.31,2.03,2.57,5.76];
 const visible=()=>{let on=H.night&&!H.custom;for(let grp of [ghost,casework,lights,dust,background])grp.visible=on};
 H.onMode=()=>visible();
 H.motion.push((t,p)=>{
    const sample=H.meta.optics[Math.min(H.meta.n-1,Math.round(p*(H.meta.n-1)))];
    power.value=.12+.88*sample[0];phase.value=-sample[1];seconds.value=t;
    casework.rotation.z=lights.rotation.z=phase.value;
    dust.rotation.z=phase.value*.58+.018*t;
    for(let j=0;j<glints.length;j++)glints[j].emissiveIntensity=glow[j]*power.value*(.64+.18*cos(j+t*3.09));
    visible()
 });
}

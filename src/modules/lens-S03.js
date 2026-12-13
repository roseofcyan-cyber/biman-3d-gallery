// Film-sized glow, edge shading and shadow lift. All channels derive from the live depth and colour buffers.
function createLens(T,r,H){
 const shot=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType),samples:2});
 const blur=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,depthBuffer:false}),soft=blur.clone();
 const fx={colorMap:{value:shot.texture},depthMap:{value:shot.depthTexture},glowMap:{value:blur.texture},wide:{value:soft.texture},pix:{value:new T.Vector2()},night:{value:1},flare:{value:new T.Vector3()},farLamp:{value:new T.Vector3()},ceiling:{value:[new T.Vector3(),new T.Vector3(),new T.Vector3()]},fade:{value:1},gain:{value:1},focus:{value:new T.Vector2()}};
 const vertexShader='varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const shader=`
 varying vec2 st;uniform sampler2D colorMap,depthMap,glowMap,wide;uniform vec2 pix,focus;uniform vec3 flare,farLamp,ceiling[3];uniform float night,fade,gain;
 float lum(vec3 v){return dot(v,vec3(.244,.682,.074));}
 float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
 float dep(vec2 p){float s=texture2D(depthMap,p).r;return .035*62./(62.-s*(62.-.035));}
 float halation(vec3 lamp,float k){
   if(lamp.z<=.0)return 0.;
   float oc=smoothstep(lamp.z-.59,lamp.z-.342,dep(clamp(lamp.xy,vec2(.001),vec2(.999))));
   float r=length((lamp.xy-st)*vec2(1.777778,1.))*k;
   return (.063*exp(-r*18.)+.174*exp(-r*51.))*oc;
 }
 vec3 col(vec2 p){return texture2D(colorMap,p).rgb;}
 vec3 fcurve(vec3 x){x=max(vec3(0.),x);return clamp((x*(1.82*x+.148))/(x*(1.82*x+.68)+.19),0.,1.);}
 `;
 const pass=(body)=>new T.ShaderMaterial({vertexShader,fragmentShader:shader+body,uniforms:fx,depthTest:false,depthWrite:false});
 const extract=pass(`void main(){
 vec3 sum=vec3(0.);
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec3 c=min(col(st+pix*vec2(float(x),float(y))*1.2),vec3(6.));sum+=smoothstep(.22,1.2,lum(c))*c;}
 gl_FragColor=vec4(sum/9.,1.);
 }`);
 const halo=pass(`void main(){
 vec3 sum=vec3(0.);float k=0.;for(int i=-5;i<=5;i++){float f=float(i);float w=exp(-f*f*.111);
 sum+=w*texture2D(glowMap,st+vec2(f*.0066,0.)).rgb;k+=w;}
 gl_FragColor=vec4(sum/k,1.);
 }`);
 const film=pass(`void main(){
 vec2 xy=vec2(1.777778,1.),p=st;float z=dep(p);
 vec3 c=col(p),bloom=vec3(0.);float k=0.;
 for(int i=-5;i<=5;i++){float f=float(i);float w=exp(-f*f*.111);
 bloom+=w*texture2D(wide,st+vec2(0.,f*.01173)).rgb;k+=w;}
 bloom/=k;
 vec2 axis=vec2(.943,.332);float occ=0.,edge=0.;
 for(int j=0;j<8;j++){
 float rr=float(j)*1.85+1.1;
 vec2 rad=axis*rr*vec2(.00072,.00128);
 vec2 d=(z-vec2(dep(p+rad),dep(p-rad)))/max(.00001,z*rr*.00128);
 vec2 o=smoothstep(vec2(.19),vec2(1.45),d)*(1.-smoothstep(vec2(4.8),vec2(13.),abs(d)));
 occ+=(o.x+o.y)*smoothstep(.09,.77,abs(d.x+d.y)/max(.001,length(d)));
 if(j==0)edge=max(abs(d.x),abs(d.y));
 axis=mat2(-.73737,-.67549,.67549,-.73737)*axis;
 }
 float defocus=min(.0098,abs(1.-focus.x/z)*focus.y);
 if(defocus>.00027){
   float weight=1.;vec2 u=axis;
   for(int j=0;j<22;j++){
     u=mat2(-.73737,-.67549,.67549,-.73737)*u;
     vec2 pp=st+defocus*sqrt((float(j)+.4)/22.)*u/xy;
     float zz=dep(pp);
     float w=zz<z*.924?.03+.97*smoothstep(.0,.0014,abs(1.-focus.x/zz)*focus.y):1.;
     c+=col(pp)*w;weight+=w;
   }
   c/=weight;
 }
 c*=1.-min(.56,.068*occ);
 c*=1.-smoothstep(6.,46.,edge)*.125;
 float glint=1.27*halation(flare,.49)+.858*halation(farLamp,.62);
 vec3 lamps=vec3(.98,.86,.509)*glint;
 lamps+=vec3(1.,.426,.193)*(.95*halation(ceiling[0],.78)+.85*halation(ceiling[1],1.28)+.73*halation(ceiling[2],1.64));
 vec3 sum=c*gain+(bloom*.228+lamps)*night;
 vec3 rgb=fcurve(sum*mix(1.04,.889,night));
 float l=lum(rgb);rgb=mix(vec3(l),rgb,1.079);
 rgb+=vec3(.0016,.0019,.0057)*night*(1.-smoothstep(0.,.38,l));
 rgb*=1.-.47*smoothstep(.38,1.06,length((p-.5)*vec2(1.45,1.)));
 rgb=pow(max(vec3(0.),rgb),vec3(1./2.17));
 rgb+=(noise(gl_FragCoord.xy)-.5)*.009;
 gl_FragColor=vec4(rgb*fade,1.);
 }`);
 const sc=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2),film),orth=new T.OrthographicCamera(-1,1,1,-1,0,1);sc.add(quad);quad.frustumCulled=false;
 return {
  resize(w,h,samples=2){
   r.setSize(w,h,false);shot.samples=samples;shot.setSize(w,h);blur.setSize(w>>2,h>>2);soft.setSize(w>>2,h>>2);fx.pix.value.set(1/w,1/h)
  },
  draw(fade=1,gain=1){
    r.shadowMap.needsUpdate=true;r.setRenderTarget(shot);r.render(H.scene,H.camera);
    const project=(p,a)=>{const u=p.clone().project(H.camera);a.set(.5*u.x+.5,.5*u.y+.5,u.z>1||u.z<0||Math.abs(u.x)>1.11||Math.abs(u.y)>1.1?0:p.distanceTo(H.camera.position))};
    project(H.lamp,fx.flare.value);project(H.floorLight,fx.farLamp.value);
    H.ceilingLights.slice(0,3).forEach((p,i)=>project(p,fx.ceiling.value[i]));
    fx.focus.value.set(H.focus||3,H.night?H.aperture:0);fx.night.value=+H.night;fx.fade.value=fade;fx.gain.value=gain;
    quad.material=extract;r.setRenderTarget(blur);r.render(sc,orth);
    quad.material=halo;r.setRenderTarget(soft);r.render(sc,orth);
    quad.material=film;r.setRenderTarget(null);r.render(sc,orth)
  }
 }
}
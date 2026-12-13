// Film-sized glow, edge shading and shadow lift. All channels derive from the live depth and colour buffers.
function createLens(T,r,H){
 const shot=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType),samples:2});
 const blur=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,depthBuffer:false}),soft=blur.clone();
 const fx={colorMap:{value:shot.texture},depthMap:{value:shot.depthTexture},glowMap:{value:blur.texture},wide:{value:soft.texture},pix:{value:new T.Vector2()},night:{value:1},dark:{value:0},nearD:{value:.016},move:{value:0},fade:{value:1},gain:{value:1},focus:{value:new T.Vector2()}};
 const vertexShader='varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const shader=`
 varying vec2 st;uniform sampler2D colorMap,depthMap,glowMap,wide;uniform vec2 pix,focus;uniform float dark,nearD,move;uniform float night,fade,gain;
 float lum(vec3 v){return dot(v,vec3(.244,.682,.074));}
 float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
 float dep(vec2 p){float s=texture2D(depthMap,p).r;return nearD*3.4/(3.4-s*(3.4-nearD));}
 vec3 col(vec2 p){return texture2D(colorMap,p).rgb;}
 vec3 fcurve(vec3 x){x=max(vec3(0.),x);return clamp((x*(1.82*x+.148))/(x*(1.82*x+.68)+.19),0.,1.);}
 `;
 const pass=(body)=>new T.ShaderMaterial({vertexShader,fragmentShader:shader+body,uniforms:fx,depthTest:false,depthWrite:false});
 const extract=pass(`void main(){
 vec3 sum=vec3(0.);
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec3 c=min(col(st+pix*vec2(float(x),float(y))*1.2),vec3(6.));sum+=smoothstep(.48,1.3,lum(c))*c;}
 gl_FragColor=vec4(sum/9.,1.);
 }`);
 const halo=pass(`void main(){
 vec3 sum=vec3(0.);float k=0.;for(int i=-5;i<=5;i++){float f=float(i);float w=exp(-f*f*.111);
 sum+=w*texture2D(glowMap,st+vec2(f*.0066,0.)).rgb;k+=w;}
 gl_FragColor=vec4(sum/k,1.);
 }`);
 // The mottled wash is procedural. Its scale and centre follow the camera crop.
 const fibre={paper:{value:new T.Vector3()},night:fx.night};
 const wash=new T.ShaderMaterial({uniforms:fibre,depthWrite:false,depthTest:false,vertexShader,
 fragmentShader:`
 varying vec2 st;uniform vec3 paper;uniform float night;
 float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
 }
 float value(vec2 p){
  vec2 v=floor(p),t=fract(p);t=t*t*(3.-2.*t);
  return mix(mix(hash(v),hash(v+vec2(1.,0.)),t.x),mix(hash(v+vec2(0.,1.)),hash(v+vec2(1.,1.)),t.x),t.y);
 }
 void main(){
  vec2 uv=(st-.5)*vec2(1.,.5625)*paper.z+(paper.xy-.5)*vec2(1.,.29921875);
  vec2 sheet=vec2(dot(uv,vec2(.895,.447)),dot(uv,vec2(-.447,.895)));
  vec2 sampleXY=uv*1280.;
  float g=.013*(hash(floor(sampleXY*1.4))-.5)+.036*(value(sampleXY*vec2(.526,.64))-.5);
  g+=(value(sampleXY*vec2(.134,.226))-.5)*.028+(value(sampleXY*.06)-.5)*.024+(value(sampleXY*.022)-.5)*.025;
  g+=.029*(value(uv*11.)-.5)+.023*(value(sheet*vec2(25.,140.))-.5);
  g-=.078*smoothstep(.809,.992,value(sampleXY*vec2(.08,.125))*.71+value(sampleXY*.348)*.29);
  vec3 pl=vec3(.544,.469,.437);
  float purple=smoothstep(-.19,.188,uv.y+.279*uv.x);
  pl=mix(vec3(.488,.44,.289),vec3(.567,.458,.642),purple);
  vec2 q=sheet/vec2(.278,.145);
  float spot=exp(-dot(q,q));
  pl=mix(pl,vec3(.971,.913,.795),spot);
  vec2 k=(sheet-vec2(.024,0.))/vec2(.21,.065);
  pl+=vec3(.112,.101,.127)*exp(-dot(k,k));
  pl+=vec3(.093,.077,.094)*exp(-32.*length(uv-vec2(.133,.096)));
  pl+=vec3(.028,.115,.061)*exp(-22.*length(uv-vec2(-.077,-.149)));
  pl+=1.197*g;
  float shade=length(uv*vec2(1.77,1.473));
  pl*=1.-.93*smoothstep(.306,.98,shade);
  vec3 bg=mix(vec3(.148,.163,.205)+.38*exp(-4.*length(uv)),pl,night);
  gl_FragColor=vec4(pow(max(bg,vec3(.0)),vec3(2.2)),1.);
 }`});
 const bgScene=new T.Scene(), bg=new T.Mesh(new T.PlaneGeometry(2,2),wash);bgScene.add(bg);bg.frustumCulled=false;
 const film=pass(`void main(){
   vec2 xy=vec2(1.777778,1.),p=st;
   float z=dep(p);
   vec2 ds=max(pix*.73,vec2(.000368,.000655));vec3 c=.392*col(p);
   c+=.152*(col(p+ds)+col(p-ds)+col(p+vec2(ds.x,-ds.y))+col(p+vec2(-ds.x,ds.y)));
   vec3 bloom=vec3(0.);float k=0.;
   for(int i=-5;i<=5;i++){float f=float(i);float w=exp(-f*f*.111);
    bloom+=w*texture2D(wide,st+vec2(0.,f*.01173)).rgb;k+=w;}
   bloom/=k;
   float rad=min(.023,abs(1.-focus.x/z)*focus.y);
   if(z>3.)rad=move*.002;
   if(rad>.00019){
    vec2 axis=vec2(.943,.332);
    float div=1.;
    for(int j=0;j<26;j++){
      vec2 d=rad*sqrt((float(j)+.5)/26.)*axis/xy;axis=mat2(-.73737,-.67549,.67549,-.73737)*axis;
      float zz=dep(p+d);
      float w=zz>3.&&z<3.?.18:1.;
      c+=col(p+d)*w;div+=w;
    }
    c/=div;
   }
   float rim=0.;
   for(int i=0;i<4;i++){
     vec2 a=vec2(cos(float(i)*1.5708),sin(float(i)*1.5708));
     float dz=abs(dep(p+max(pix*.75,vec2(.00059,.00105))*a)-z);
     rim=max(rim,smoothstep(.018,.161,dz/max(.01,z)));
   }
   vec3 rgb=mix(fcurve(c),c+bloom*.086,night);
   rgb=pow(max(rgb,vec3(.00001)),vec3(.454545));
   rgb*=1.-rim*.263*(1.-smoothstep(.0007,.003,rad));
   float radius=length((p-vec2(.50479,.53468))*xy);
   rgb*=1.-smoothstep(.383,1.031,radius)*(.185+move*.27);
   float eclipse=smoothstep(.17,1.,move);eclipse=mix(eclipse,1.,smoothstep(.793,.903,move));
   float falloff=smoothstep(mix(1.1,.091,eclipse),mix(1.59,.33,eclipse),radius);
   rgb=mix(rgb,vec3(.009,.014,.034)+.004*(1.-radius),falloff*mix(eclipse,1.,smoothstep(.802,.887,move))*night);
   rgb+=vec3(.008,.012,.024)*exp(-(radius/.178)*(radius/.178))*dark*night;
   rgb+=(noise(gl_FragCoord.xy)-.5)*.008;
   gl_FragColor=vec4(rgb*fade,1.);
 }`);
 const sc=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2),film),orth=new T.OrthographicCamera(-1,1,1,-1,0,1);sc.add(quad);quad.frustumCulled=false;
 return {
  resize(w,h,samples=2){
   r.setSize(w,h,false);shot.samples=samples;shot.setSize(w,h);blur.setSize(w>>2,h>>2);soft.setSize(w>>2,h>>2);fx.pix.value.set(1/w,1/h)
  },
  draw(fade=1,gain=1){
    fx.focus.value.set(H.focus||.5,H.night?H.aperture:0);
    fx.night.value=+H.night;fx.fade.value=fade;fx.gain.value=gain;fx.nearD.value=H.camera.near;
    fx.move.value=H.night?H.progress:0;fx.dark.value=H.close;
    fibre.paper.value.fromArray(H.paper);
    r.setRenderTarget(shot);r.render(bgScene,orth);r.autoClear=false;
    r.render(H.scene,H.camera);r.autoClear=true;
    quad.material=extract;r.setRenderTarget(blur);r.render(sc,orth);
    quad.material=halo;r.setRenderTarget(soft);r.render(sc,orth);
    quad.material=film;r.setRenderTarget(null);r.render(sc,orth)
  }
 }
}

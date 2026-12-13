// Film-sized glow, edge shading and shadow lift. All channels derive from the live depth and colour buffers.
function createLens(T,r,H){
 const shot=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType),samples:2});
 const blur=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,depthBuffer:false}),soft=blur.clone();
 const fx={colorMap:{value:shot.texture},depthMap:{value:shot.depthTexture},glowMap:{value:blur.texture},wide:{value:soft.texture},pix:{value:new T.Vector2()},night:{value:1},focal:{value:new T.Vector4()},grade:{value:new T.Vector4()},tint:{value:new T.Vector3()},mirror:{value:new T.Vector4()},tracks:{value:new T.Vector3()},fade:{value:1},gain:{value:1},focus:{value:new T.Vector2()}};
 const vertexShader='varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const shader=`
 varying vec2 st;uniform sampler2D colorMap,depthMap,glowMap,wide;uniform vec2 pix,focus;uniform vec4 focal,grade,mirror;uniform vec3 tint,tracks;uniform float night,fade,gain;
 float lum(vec3 v){return dot(v,vec3(.244,.682,.074));}
 float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
 float dep(vec2 p){float s=texture2D(depthMap,p).r;return focal.x*focal.y/(focal.y-s*(focal.y-focal.x));}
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
 vec2 xy=vec2(1.777778,1.),p=st;
 vec2 v=(st-.5)*xy;float R=length(v),a=atan(v.y,v.x),shard=0.,etch=0.;
 float z=dep(p);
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
   for(int j=0;j<14;j++){
     u=mat2(-.73737,-.67549,.67549,-.73737)*u;
     vec2 pp=st+defocus*sqrt((float(j)+.4)/14.)*u/xy;
     float zz=dep(pp);
     float w=zz<z*.924?.03+.97*smoothstep(.0,.0014,abs(1.-focus.x/zz)*focus.y):1.;
     c+=col(pp)*w;weight+=w;
   }
   c/=weight;
 }
 c*=1.-min(.49,.062*occ)*grade.w;
 c*=1.-smoothstep(6.,46.,edge)*.11*grade.w;

 vec3 rgb=fcurve((c+bloom*grade.x)*gain*tint);
 rgb=mix(rgb,clamp(c,0.,1.),focal.w);
 float l=lum(rgb);
 rgb=mix(vec3(l),rgb,grade.y);
 rgb+=vec3(.0014,.0019,.0048)*night*(1.-smoothstep(.0,.38,l))*(1.-focal.w);
 rgb*=1.-grade.z*smoothstep(.37,1.07,length((st-.5)*vec2(1.46,1.)));
 rgb=pow(max(vec3(0.),rgb),vec3(1./2.2));
 if(night>.5){
    float rim=length((st-vec2(.5,.553))*vec2(1.777778,1.));
    rgb*=1.-.24*smoothstep(.398,.992,rim);
    rgb*=1.-.285*(1.-smoothstep(.01,.196,st.y));
   }
   rgb+=(noise(gl_FragCoord.xy)-.5)*.008;
 gl_FragColor=vec4(rgb*fade,1.);
 }`);
 const sc=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2),film),orth=new T.OrthographicCamera(-1,1,1,-1,0,1);sc.add(quad);quad.frustumCulled=false;
 const air=atmosphere(T,H,vertexShader);const background=new T.Scene(),skyPane=new T.Mesh(quad.geometry,air);background.add(skyPane);skyPane.frustumCulled=false;
 return {
  resize(w,h,samples=2){
   r.setSize(w,h,false);shot.samples=samples;shot.setSize(w,h);blur.setSize(w>>2,h>>2);soft.setSize(w>>2,h>>2);fx.pix.value.set(1/w,1/h)
  },
  draw(){
    const art=H.night,play=art&&!H.custom;if(H.shadow&&H.movingShadow)r.shadowMap.needsUpdate=true;
    r.setRenderTarget(shot);
    if(H.sky&&art){
      const U=air.uniforms;U.high.value.set(H.sky.top);U.low.value.set(H.sky.mid);U.under.value.set(H.sky.bot);U.cloud.value=H.sky.clouds;
      U.seconds.value=H.t;H.camera.updateMatrixWorld();U.toWorld.value.copy(H.camera.matrixWorld);U.frustum.value.copy(H.camera.projectionMatrixInverse);
      r.render(background,orth);r.autoClear=false
    }
    r.render(H.scene,H.camera);r.autoClear=true;
    fx.focus.value.set(H.focus||3,play?H.aperture:0);
    fx.focal.value.set(H.camera.near,H.camera.far,0,art&&H.paper?1:0);
    fx.grade.value.set(art?H.bloom:.02,art?H.saturation:1,art?H.vignette:.13,art?H.ao:.9);
    fx.tint.value.fromArray(art?H.tint:[1,1,1]);
    fx.night.value=+art;fx.fade.value=play?H.fade:1;fx.gain.value=art?H.exposure:.931;
    quad.material=extract;r.setRenderTarget(blur);r.render(sc,orth);
    quad.material=halo;r.setRenderTarget(soft);r.render(sc,orth);
    quad.material=film;r.setRenderTarget(null);r.render(sc,orth)
  }
 }
}
function atmosphere(T,H,vertexShader){
 return new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{toWorld:{value:new T.Matrix4()},frustum:{value:new T.Matrix4()},high:{value:new T.Color()},low:{value:new T.Color()},under:{value:new T.Color()},seconds:{value:0},cloud:{value:0}},vertexShader,
 fragmentShader:`varying vec2 st;
 uniform vec3 high,low,under;uniform float seconds,cloud;uniform mat4 toWorld,frustum;
 float rnd(vec2 x){vec3 p=fract(x.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float v(vec2 x){vec2 f=fract(x),i=floor(x);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){float s=0.,q=.5;for(int j=0;j<6;j++){s+=q*v(p);p=mat2(1.82,.88,-.88,1.82)*p+vec2(4.16,2.94);q*=.516;}return s;}
 void main(){
   vec3 d=normalize(mat3(toWorld)*(frustum*vec4(st*2.-1.,1.,1.)).xyz);
   vec3 c=mix(low,high,pow(smoothstep(-.071,.616,d.y),.53));c=mix(c,under,smoothstep(-.39,.024,-d.y)*smoothstep(.0,.34,-d.y));
   if(cloud>.001){
     vec2 p=d.xz/(d.y+.23)*1.38+vec2(.017,0.)*seconds;
     float k=fbm(p);float b=fbm(p+vec2(.048,.053));
     vec3 lit=mix(low,vec3(1.3,1.21,1.13),clamp(.441+(k-b)*2.9,0.,1.));
     c=mix(c,lit,cloud*smoothstep(.444,.676,k)*smoothstep(-.057,.082,d.y));
   }
   gl_FragColor=vec4(c,1.);
 }`})
}

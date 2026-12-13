// Continuous fog through the cut. Both shots use time measured from S44's first frame.
// Blur the lit scene before attenuating it. The fog field and colour are identical at the splice.
const unfogged=createLens;
createLens=function(T,r,H){
 const base=unfogged(T,r,H),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const sc=new T.Scene(),target=new T.WebGLRenderTarget(16,9,{depthBuffer:false}),tmp=target.clone();
 const uniforms={image:{value:null},time:{value:0},amount:{value:0},axis:{value:new T.Vector2()}};
 const shader=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,
 vertexShader:'varying vec2 uv0; void main(){uv0=uv; gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
   varying vec2 uv0;
   uniform sampler2D image;uniform vec2 axis;uniform float time,amount;
   float rnd(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.0973,.1059));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float valueAt(vec2 q){
     vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
     return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),f.x),f.y);
   }
   float cloud(vec2 p){
     float s=0.,w=.488;
     for(int k=0;k<6;k++){s+=w*valueAt(p);p=mat2(1.79,1.106,-1.106,1.79)*p+vec2(2.42,7.9);w*=.537;}return s;
   }
   void main(){
     vec3 c=vec3(0.);float k=0.;
     float jit=(rnd(gl_FragCoord.xy)-.5)*.84;
     for(int j=-12;j<=12;j++){
       float i=float(j)+jit,w=exp(-.022*i*i);
       c+=texture2D(image,uv0+axis*i*amount*.00457).rgb*w;k+=w;
     }
     c/=k;
     if(axis.y>0.){
       vec2 p=uv0*vec2(3.42,2.51)+vec2(-time*.482,time*-.251);
       float m=cloud(p*1.83+cloud(p*.87+time*.164));
       float s=cloud(p*.84+vec2(m*1.25,.61)+vec2(-time*.16,.21));
       float v=.734*s+.266*m;
       vec3 mist=mix(vec3(.086,.069,.146),vec3(.684,.637,.702),clamp((v-.21)*1.32+.041*uv0.y,0.,1.));
       mist+=vec3(.061,.058,.09)*(1.-abs(.473-uv0.y));
       float alpha=smoothstep(.002,.998,amount+4.*amount*(1.-amount)*((v-.5)*.983+.221*(1.-2.*uv0.x)));
       c=mix(c,mist,alpha);
       c+=.005*jit;
     }
     gl_FragColor=vec4(c,1.);
   }`});
 sc.add(new T.Mesh(new T.PlaneGeometry(2,2),shader));
 return {
  resize(w,h,s=2){base.resize(w,h,s);target.setSize(w,h);tmp.setSize(w,h)},
  draw(){
   const t=(META.id===43?(H.p-1)*(META.n-1):H.p*(META.n-1))/30;
   if(!H.night||H.custom||t< -1.37||t>1.68)return base.draw();
   let v=Math.max(0,Math.min(1,1-Math.abs(t)/(t<0?1.37:1.68)));
   const raw=r.setRenderTarget;
   try{r.setRenderTarget=function(tex,...args){return raw.call(r,tex??target,...args)};base.draw()}finally{r.setRenderTarget=raw}
   uniforms.amount.value=v*v*(3-2*v);uniforms.time.value=t;
   uniforms.axis.value.set(.5625,0);uniforms.image.value=target.texture;
   r.setRenderTarget(tmp);r.render(sc,ortho);
   uniforms.axis.value.set(0,1);uniforms.image.value=tmp.texture;
   r.setRenderTarget(null);r.render(sc,ortho)
  }
 }
};

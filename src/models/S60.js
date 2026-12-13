// 終章・ベンチ. S60, 61, 63 and 64 share one layout. S64 removes only the instrument.
// Horizontal slats run along X. A straight line through both end rings is tangent to the seat.
function makeShot(T,H,K,id){
 const {V,G,M,r,seed,pick,tex,put,B,rod,arc,ball,hemi,sun,cam,ease,mix}=K,{PI,sin,cos,sqrt,exp,abs}=Math;
 const rad=PI/180,tau=PI*2,wide=id===63,late=id!==60,empty=id===64;
 seed(190519);H.near=.009;H.far=16;H.ao=.83;H.bloom=late?.216:.315;H.vignette=.091;H.saturation=1.065;
 H.scene.background=new T.Color(late?0xffb563:0xfff5cf);
 const wood=H.group('座板 · 四条黄榉木'),back=H.group('靠背 · 稍向后斜的三块木板'),cast=H.group('铸铁 · 落地支脚与弧形扶手'),screws=H.group('接合 · 铆钉与底部压片'),tiles=H.group('公园路面 · 错缝铺砖'),moss=H.group('砖缝与树荫下的苔痕');
 const height=.457,width=1.82,pitch=.146,board=.137,TK=.042;
 const iron=M(0x71493b,'烤漆铸铁',.37,.35),brass=M(0xb08a5e,'磨边',.29,.61),edge=M(0x452e2b,'框底',.54,.31),steel=M(0x8c6a50,'旧铆钉',.41,.68);
 // Grain is laid down along the growth lines, including local deviations around knots. One atlas is shared by the seven planks.
 const maple=tex(3072,1280,(g,w,h)=>{
   g.fillStyle='#edbd86';g.fillRect(0,0,w,h);
   for(let band=0;band<5;band++){
     g.save();g.beginPath();g.rect(0,band*256,w,256);g.clip();
     const knots=Array.from({length:6},(_,i)=>[r(0,450)+i*496,band*256+r(8,248),r(32,106),r(10,25)]);
     for(let k=0;k<770;k++){
       let y=band*256+r(-48,304),x0=r(-1016,w),len=k<92?w*2:r(6,1140),f=r(.0023,.032),d=r(.2,2.9);
       if(k<92)x0=-4;
       g.beginPath();
       for(let x=x0;x<x0+len;x+=9){
         let v=y+sin(x*.008+y*.013)*3.21+sin(x*.029+y*.021)*1.1+sin(x*f)*d;
         for(let [tx,ty,sx,sy] of knots){
           const Y=(v-ty)/sy;v+=Y*sy*1.56*exp(-(((x-tx)/sx)**2)-Y*Y*.56)
         }
         g.lineTo(x,v+r(-.77,.77))
       }
       g.strokeStyle=pick(['#874220','#ffeed0','#fff5d4','#d47943','#ffdbab','#cc8c51']);
       g.lineWidth=k<92?r(2,12):r(.33,2.56);g.globalAlpha=k<92?r(.02,.101):r(.036,.23);g.stroke();
     }
     for(let [x,y,u,v] of knots){
        for(let j=0;j<10;j++){
          g.beginPath();g.ellipse(x,y,u*(.07+j*.085),v*(.062+j*.073),.013,0,tau);g.strokeStyle=j%2?'#8e4921':'#ffdda0';g.globalAlpha=.123;g.lineWidth=r(.6,2.1);g.stroke()
        }
     }
     for(let i=0;i<6700;i++){
       g.globalAlpha=r(.06,.32);g.fillStyle=pick(['#c1844a','#fff3e4','#fcd591','#ffe7ae']);g.fillRect(r(0,w),r(0,256)+band*256,r(.5,10),r(.68,2.5))
     }g.restore()
   }
 });
 const plankmat=M(0xffffff,'擦过油的榉木',.519,.027);plankmat.vertexColors=true;plankmat.map=maple;
 const sleeveMaterials=new Set();
 const art={value:1};H.onMode=()=>{art.value=+H.night};
 plankmat.onBeforeCompile=shader=>{
   shader.uniforms.enamel=art;
   shader.vertexShader='varying vec3 boardPoint;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nboardPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
   shader.fragmentShader='varying vec3 boardPoint;uniform float enamel;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 P=boardPoint;
     float dx=dot(P.xz,vec2(.904,.428));
     float edge=dot(P.xz,vec2(-.428,.904));
     float band=pow(max(0.,1.-abs(dx-.46)*1.7),3.);
     float sunsp=smoothstep(-.05,.35,dx+edge*.58);
     float warm=pow(smoothstep(-.135,.299,P.z),2.);
     vec3 glaze=vec3(1.,.805,.618);
     float glint=.5+.5*sin(456.*P.z+127.*P.x+7.*sin(145.*P.z));
     vec3 painted=outgoingLight*(vec3(.925,.802,.658)+.168*smoothstep(.45,.965,P.y));
     painted+=diffuseColor.rgb*(vec3(1.15,.893,.407)*(.013+.073*warm+.052*sunsp));
     painted+=glaze*(.089+.103*glint)*pow(max(0.,normal.z),2.)*sunsp;
     painted+=vec3(1.,.661,.262)*(.13*band+.067*sunsp);
     ${late?'painted*=vec3(1.084,.848,.73);':'painted+=vec3(1.,.94,.51)*(.546*sunsp+.18*warm+.108*band);'}
     outgoingLight=mix(outgoingLight,painted,enamel);
     #include <opaque_fragment>
   `)
 };
 function custom(pos,nor,uv,cols,indices){
    let q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(uv)q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(cols)q.setAttribute('color',new T.Float32BufferAttribute(cols,3));q.setIndex(indices);
    if(nor)q.setAttribute('normal',new T.Float32BufferAttribute(nor,3));else q.computeVertexNormals();return q
 }
 // Rounded rectangle in cross-section, including the bevel all along the seat and its worn edges.
 function profile(w,h,d,n){
   let pts=[];
   for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
     let a=(j+i/n)*PI*.5,x=cos(a),y=sin(a);
     pts.push([(j===0||j===3?1:-1)*(w*.5-d)+d*x,(j<2?1:-1)*(h*.5-d)+d*y,x,y])
   }return pts
 }
 function plank(k,x0,y0,z0,ang,high=false){
   let pos=[],nor=[],uv=[],col=[],ix=[],N=214,ct=profile(board,TK,.0046,7),Q=ct.length;
   let color=new T.Color(high?0xfff4d1:[0xf4ddc7,0xf9eadc,0xfff4db,0xffe1b7][k]);
   for(let i=0;i<=N;i++){
     let x=(i/N-.5)*width,dip=.00101*((2*x/width)**2-1);
     for(let j=0;j<Q;j++){
       let [z,y,nz,ny]=ct[j],nd=.00012*sin(x*202+k*14+.3*nz)+.000071*sin(x*396+z*265);
       pos.push(x,y+dip+nd*ny,z+nd*nz);nor.push(0,ny,nz);
       uv.push(.003+.994*i/N,((k%5)+.5+.84*z/board+.05*y/TK)/5);
       let b=.99+.045*sin(4*x+k)+.012*sin(k*19+x*48);
       const edgeGlow=(nz>.05&&ny>.14?1.394:nz<-.29&&ny>.2?.62:1);
       col.push(...color.clone().multiplyScalar(Math.min(1.32,b*edgeGlow)).toArray());
       let a=i*Q+j,c=i*Q+(j+1)%Q;
       if(i<N)ix.push(a,c+Q,c,a,a+Q,c+Q)
     }
   }
   for(let j=1;j<Q-1;j++)ix.push(0,j,j+1,N*Q,N*Q+j+1,N*Q+j);
   let m=put(high?back:wood,custom(pos,nor,uv,col,ix),plankmat,x0,y0,z0);m.rotation.x=ang;
 }
 plankmat.side=2;
 for(let i=0;i<4;i++)plank(i,0,height-TK/2+.001,(i-1.5)*pitch,0);
 for(let i=0;i<3;i++)plank(4+i,0,.601+i*.145,-.318-i*.029,PI*.5-.197,true);
 // Swept, eased rectangular castings follow a continuous rail section, with no floating ends.
 function casting(x,points,w,h,b,mat){
   let curve=new T.CatmullRomCurve3(points.map(([z,y])=>V(x,y,z))),n=84,p=[],q=[],ix=[],P=profile(w,h,b,5),s=P.length;
   for(let i=0;i<=n;i++){
      let t=i/n,m=curve.getPointAt(t),dir=curve.getTangentAt(t);
      for(let j=0;j<s;j++){
       let [lx,ly,dx,dy]=P[j];p.push(x+lx,m.y+ly*dir.z,m.z-ly*dir.y);q.push(dx,dy*dir.z,-dy*dir.y);
       const a=i*s+j,f=i*s+(j+1)%s;
       if(i<n)ix.push(a,f,f+s,a,f+s,a+s)
      }
   }
   for(let i=1;i<s-1;i++)ix.push(0,i+1,i,s*n,s*n+i,s*n+i+1);
   mat.side=2;put(cast,custom(p,q,null,null,ix),mat);
 }
 for(let side of [-1,1]){
   let x=.886*side;
   casting(x,[[-.402,.97],[-.338,.635],[-.305,.473],[-.236,.410],[.222,.41],[.29,.414],[.311,.427]],.061,.046,.008,iron);
   casting(x,[[-.355,.762],[-.316,.695],[-.243,.67],[-.036,.666],[.144,.67],[.246,.667],[.31,.643],[.336,.609],[.328,.578],[.276,.548],[.212,.466],[.164,.423]],.061,.031,.005,iron);
   casting(x,[[-.259,.433],[-.25,.361],[-.232,.081],[-.211,.033],[-.126,.02],[.177,.02],[.226,.053],[.233,.115],[.252,.352],[.273,.426]],.054,.044,.006,edge);
   casting(x,[[-.189,.021],[-.053,.021],[.178,.021]],.073,.041,.006,iron);
   casting(x,[[-.277,.365],[-.224,.355],[.17,.355],[.24,.33]],.038,.024,.004,iron);
   for(let z of [-.19,.185]){
     B(screws,edge,x,.007,z,.077,.014,.113);
     rod(screws,steel,[x,.007,z],[x,.026,z],.018,.017,6)
   }
   for(let k=0;k<4;k++){
     let z=(k-1.5)*pitch;B(screws,edge,.804*side,.404,z,.156,.017,.077);
     for(let u of [.775,.84]){
       rod(screws,brass,[u*side,.408,z],[u*side,.395,z],.015,.015,24);
       rod(screws,steel,[u*side,.394,z],[u*side,.385,z],.01,.009,6)
     }
   }
   for(let [z,y] of [[-.372,.884],[-.343,.743],[-.317,.603],[.215,.398],[-.236,.398],[.228,.078],[-.217,.078]]){
     rod(screws,brass,[x,y,z],[x+side*.034,y,z],.015,.014,24);ball(screws,steel,x+side*.034,y,z,.004,.012,.012,20)
   }
 }
 const bed=M(0x9b6c44,'砂浆与细砂',.94);B(tiles,bed,0,-.026,0,7,.049,6.6);
 const clay=[0xecaa62,0xd98c54,0xf6ba6f,0xb47842,0xcf8852,0xf5b976,0xeab164].map((v,i)=>M(v,'素烧砖',.92));
 function brick(mat,u,v,a,b){
   const prof=profile(a,b,.006,3),s=prof.length,p=[],ix=[];
   for(let [k,y] of [[.996,-.042],[1,-.004],[.952,.002],[.9,.003]])for(let [x,z] of prof)p.push(x*k,y,z*k);
   for(let j=0;j<3;j++)for(let i=0;i<s;i++){
     let k=j*s+i,z=j*s+(i+1)%s;ix.push(k,k+s,z+s,k,z+s,z)
   }
   for(let j=1;j<s-1;j++)ix.push(3*s,3*s+j+1,3*s+j,0,j,j+1);
   let o=put(tiles,custom(p,null,null,null,ix),mat,u,r(-.0016,.0015),v);o.rotation.y=r(-.012,.012)
 }
 for(let j=-15;j<=21;j++)for(let i=-12;i<=12;i++)brick(pick(clay),i*.229+Math.abs(j%2)*.1145,j*.117,.224,.112);
 const spots=[0x925325,0xffc360,0xe59643,0x9e6126,0xc4873b,0x965929].map(c=>M(c,'碎石与苔衣',.936));
 for(let j=0;j<417;j++){
   let x=r(-1.87,1.87),z=r(-1,.66)+.025*sin(17*x);
   for(let k=0;k<r(9,34);k++){
    let h=r(.002,.017);
    const o=ball(moss,pick(spots),x+r(-.071,.075),.004,z+r(-.058,.054),h,h*.114,h*r(.32,.95),5);o.rotation.y=r(0,PI)
   }
 }
 // Half-vector near the top of the roll catches the silver rim. The outer diameter at the lip is 48.09 mm.
 const yaw=48.54*rad,dir=V(cos(yaw),0,-sin(yaw)),mid=V(.013,height+.02409,0),eye=mid.clone().addScaledVector(dir,-.177*1.09/2);
 if(!empty){
   const a=H.groups.length;buildInstrument(T,H);buildBrocade(T,H);buildLotus(T,H);
   const rot=new T.Quaternion().setFromUnitVectors(V(0,0,-1),dir).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),PI/2-.435+.084));
   for(let g of H.groups.slice(a)){
     g.scale.z=1.09;g.position.copy(eye);g.quaternion.copy(rot);
     g.traverse(o=>{
       if(!o.isMesh)return;const m=o.material;sleeveMaterials.add(m);
       if(['plate','lip','rolled','brushed','iris','glass','smokedSilver'].includes(m.name)){
          m.emissive.set(0x231723);m.emissiveIntensity=.58;
          m.roughness=.325;m.metalness=Math.min(.407,m.metalness);
       }else if(m.name!=='blind'&&m.name!=='blacked'){
          m.onBeforeCompile=s=>{
            s.uniforms.enamel=art;s.fragmentShader='uniform float enamel;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
              vec3 view=normalize(vViewPosition);
              float shine=pow(max(dot(normal,normalize(vec3(.399,.126,.881))),0.),19.);
              vec3 burn=diffuseColor.rgb*vec3(.226,.136,.165);
              outgoingLight+=enamel*(burn+vec3(1.,.584,.349)*shine*.21+vec3(.071,.015,.019)*pow(1.-abs(dot(normal,view)),1.6));
              #include <opaque_fragment>`)
          };
       }
     })
   }
 }
 if(wide){
   seed(6745);
   const lawn=H.group('椅后 · 树篱与草缘'),edging=M(0x86624c,'路缘石',.937);
   B(lawn,M(0x514627,'树下的土',1),0,.018,-2.3,6,.082,3.37);
   for(let i=-6;i<=6;i++)B(lawn,edging,.414*i,.041,-.633,.41,.1,.079);
   let jade=[0x675625,0x5e5b1f,0x7c6521,0x514222,0x87863a,0x676123].map(c=>M(c,'草色',.84));
   for(let i=-29;i<=29;i++)for(let k=0;k<5;k++){
     let x=i*.084+r(-.023,.023),z=-.89-k*.141,h=r(.18,.36);
     ball(lawn,pick(jade),x,h-.126,z,.155,.17,.137,9)
   }
   for(let j=0;j<2700;j++){
     let x=r(-2,2),z=r(-.96,-.675),h=r(.059,.235);
     let o=ball(lawn,pick(jade),x,h,z,r(.006,.019),r(.016,.052),.006,5);
     o.rotation.set(r(-1.2,1.2),r(-.52,.52),r(-1.5,1.5));
   }
 }
 const target=[0,height,0];const ambient=hemi(late?0xffd9c3:0xfff6ec,late?0xe39799:0xebb6b7,late?1.274:1.55);
 const ratio=late?.481:1.83;
 const l=sun(late?0xffe0c8:0xfff0da,late?5.69:2.51,[2,height+ratio*2,.895],target,wide?1.392:.524);
 l.shadow.radius=3;l.shadow.bias=-.000112;l.shadow.normalBias=wide?.00089:.000321;
 const fill=sun(late?0xff9e7d:0xffe1d0,.412,[-1.22,1.46,2],target);
 H.exposure=late?1.093:1.148;
 const cs=(a,b,d,x,y,z)=>[x-d*sin(a)*cos(b),y+d*sin(b),z+d*cos(a)*cos(b)];
 if(wide||empty)H.pose=(p,t)=>{
   const s=wide?ease(p,0,.98):0,k=wide?1-s:0;
   let x=.003,y=.465,z=.026,d=.706,a=25.34*rad,b=51.64*rad,f=31.14;
   if(wide){
     d=mix(.655,1.94,s);x=mix(.009,-.091,s);y=mix(.472,.502,s);z=mix(.024,-.013,s);a=mix(25,29,s)*rad;b=mix(51.64,41,s)*rad;f=32.67;
   }
   cam(cs(a,b,d,x,y,z),[x,y,z],f);
   H.focus=d-(wide?.019*k:0);H.aperture=wide?.0038:.009;
 };
 // The 408-frame take shares a single timeline. Only the two close-ups animate the sun.
 if(id===60||id===61){
   const first=H.meta.first??(id===60?7246:7500);
   const master=t=>first+t*30;
   // Integrate a pair of smooth acceleration ramps. Preserve the speed through F7499/F7500.
   function passage(f,from,to){
     let u=Math.min(1,Math.max(0,(f-from)/(to-from))),v=Math.min(u,1-u),k=.184;
     let d=(v<k?v*v*v*(1-.5*v/k)/(k*k):v-.5*k)/(1-k);
     return u<.5?d:1.-d
   }
   const phase={value:0},sunRay={value:V(.52,.84,0)},axis={value:dir.clone()};
   const skyColor=H.scene.background;
   const palette=(a,b)=>{let dawn=new T.Color(a),dusk=new T.Color(b);return (dest,t)=>dest.copy(dawn).lerp(dusk,t)};
   const skyWash=palette(0xfff5cf,0xffb563),dome=palette(0xfff6ec,0xffcabd),ground=palette(0xebb6b7,0xd77d91);
   const key=palette(0xfff0da,0xffd7b4),refill=palette(0xffe1d0,0xff9577);
   H.movingShadow=true;
   l.shadow.autoUpdate=true;
   // This frustum is fixed in light space. Both neighbouring scenes use identical raster depth.
   Object.assign(l.shadow.camera,{near:1.03,far:4.88});
   l.shadow.camera.updateProjectionMatrix();
   l.shadow.bias=-.000128;
   l.shadow.normalBias=.000452;
   plankmat.shadowSide=T.BackSide;
   function sunAt(f){
     const u=passage(f,7436,7634);
     // A small correction to elevation gives the tip of the shadow a more even sweep.
     const az=(-2.5+39.75*u-2.1*sin(PI*u))*rad;
     const a0=60.63*rad,a1=24.35*rad;
     const alt=mix(mix(a0,a1,u),Math.atan(1/mix(1/Math.tan(a0),1/Math.tan(a1),u)),.395);
     const ray=sunRay.value.set(cos(az)*cos(alt),sin(alt),sin(az)*cos(alt));
     l.position.copy(ray).multiplyScalar(2.945).add(l.target.position);
     l.shadow.needsUpdate=true;
     phase.value=u;
     skyWash(skyColor,u);dome(ambient.color,u);ground(ambient.groundColor,u);
     key(l.color,u);refill(fill.color,u);
     // Interpolate irradiance on the horizontal boards. The shallow sun grazes the silk.
     l.intensity=mix(2.175,2.289,u)/ray.y;
     ambient.intensity=mix(1.55,1.197,u);
     fill.intensity=mix(.412,.342,u);
     H.bloom=mix(.306,.211,u)+.014*sin(PI*u);
     H.exposure=mix(1.148,1.091,u);
     H.tint[0]=1+.022*u;H.tint[1]=1-.018*u;H.tint[2]=1-.059*u;
     H.saturation=1.061-.018*u
   }
   H.motion.push(t=>sunAt(master(t)));
   H.pose=(p,t)=>{
     let f=master(t),a=ease(f,7246,7440),b=ease(f,7396,7653),tight=ease(f,7441,7653);
     const x=.09-.087*a-.032*b,y=.465,z=-.003+.029*a-.005*b;
     const d=.510+.196*a-.096*tight;
     const pan=25.34*rad+.05*(1-a),elev=51.64*rad-.042*(1-a);
     const from=cs(pan,elev,d,x,y,z);
     cam(from,[x,y,z],31.14);
     // Plane of the raised white lotus, then the wood to the left where the shadow comes to rest.
     const focusPoint=V(.012,.504,0).lerp(V(-.058,height,-.039),ease(f,7521,7622));
     const eyePos=V(...from),front=V(x,y,z).sub(eyePos).normalize();
     H.focus=focusPoint.sub(eyePos).dot(front);
     H.aperture=.0078+.0008*ease(f,7360,7510)
   };
   function bind(s){
     s.uniforms.enamel=art;
     s.uniforms.timeOfDay=phase;
     s.uniforms.incidentSun=sunRay;
     s.uniforms.sleeveAxis=axis;
     s.fragmentShader='uniform float enamel;uniform float timeOfDay;uniform vec3 incidentSun;uniform vec3 sleeveAxis;\n'+s.fragmentShader
   }
   plankmat.customProgramCacheKey=()=> 'sundown-beech-1';
   plankmat.onBeforeCompile=s=>{
     bind(s);
     s.vertexShader='varying vec3 boardPoint;\n'+s.vertexShader.replace('#include <worldpos_vertex>',
       '#include <worldpos_vertex>\nboardPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
     // Keep the actual visibility of the casting directional light. This is the shadow
     // sample already evaluated by the standard material, including the curved edges.
     const visibility=T.ShaderChunk.lights_fragment_begin.replace(
       /directLight\.color\s*\*=\s*([^;]*?getShadow\s*\(\s*directionalShadowMap[^;]*);/,
       'directLight.color *= (benchVisibility = $1);'
     );
     s.fragmentShader='varying vec3 boardPoint;\n'+s.fragmentShader
       .replace('#include <lights_fragment_begin>','float benchVisibility=1.;\n'+visibility)
       .replace('#include <opaque_fragment>',`
         vec3 P=boardPoint;
         vec3 woodNormal=normalize(inverseTransformDirection(normal,viewMatrix));
         float dusk=timeOfDay;
         float mask=clamp(benchVisibility,0.,1.);
         vec2 ray=normalize(incidentSun.xz);
         vec2 warmAxis=normalize(mix(vec2(.904,.428),ray,.37));
         float dx=dot(P.xz,warmAxis);
         float edge=dot(P.xz,vec2(-warmAxis.y,warmAxis.x));
         float band=pow(max(0.,1.-abs(dx-(.435+.085*dusk))*1.82),3.);
         float sunsp=smoothstep(-.041,.381,dx+edge*.58);
         float warm=pow(smoothstep(-.135,.299,P.z),2.);
         float glint=.5+.5*sin(456.*P.z+127.*P.x+7.*sin(145.*P.z));
         vec3 glaze=mix(vec3(1.,.872,.647),vec3(1.,.589,.322),dusk);
         vec3 oldGold=vec3(.925,.802,.658)+.168*smoothstep(.45,.965,P.y);
         vec3 painted=outgoingLight*oldGold*mix(vec3(1.),vec3(1.061,.887,.821),dusk);
         vec3 pooled=diffuseColor.rgb*glaze*(.021+.073*warm+.042*sunsp);
         pooled+=glaze*(.093+.093*glint)*pow(max(0.,normal.z),2.)*sunsp;
         pooled+=vec3(1.,.661,.262)*(.13*band+.052*sunsp);
         pooled+=vec3(1.,.961,.536)*(1.-dusk)*(.458*sunsp+.153*warm+.107*band);
         pooled+=glaze*(.091+.145*glint)*dusk*smoothstep(.525,.943,abs(woodNormal.z));
         painted+=pooled*mask;
         vec3 core=mix(vec3(.881,.832,.841),vec3(.325,.225,.502),dusk);
         painted*=mix(core,vec3(1.),mask);
         painted+=vec3(.0024,.0006,.0052)*dusk*(1.-mask);
         vec2 q=P.xz-vec2(.013,0.);
         q-=sleeveAxis.xz*clamp(dot(q,sleeveAxis.xz),-.096465,.096465);
         float contact=exp(-dot(q,q)/.000453)*smoothstep(.416,.456,P.y);
         painted*=1.-(.29+.134*dusk)*contact;
         outgoingLight=mix(outgoingLight,painted,enamel);
         #include <opaque_fragment>
       `)
   };
   // A half-vector projected onto the cross-section follows the cylindrical weave.
   // The thin rolled edges keep their own sharper specular response.
   for(const m of sleeveMaterials){
     if(m.name==='blind'||m.name==='blacked')continue;
     const metal=['plate','lip','rolled','brushed','iris','glass','smokedSilver','junction'].includes(m.name);
     const silk=m.name==='silk',flower=m.name==='lotus';
     m.customProgramCacheKey=()=> 'sundown-'+m.name;
     m.onBeforeCompile=s=>{
       bind(s);
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 n=normalize(inverseTransformDirection(normal,viewMatrix));
         vec3 v=normalize(inverseTransformDirection(vViewPosition,viewMatrix));
         vec3 h=normalize(incidentSun+v);
         vec3 across=normalize(h-sleeveAxis*dot(h,sleeveAxis));
         float sheen=pow(max(0.,dot(n,across)),${metal?'106.':silk?'16.':'39.'});
         float glint=pow(max(0.,dot(n,h)),${metal?'77.':'26.'});
         float grazing=pow(clamp(1.-abs(dot(n,v)),0.,1.),1.75);
         vec3 flash=mix(vec3(1.,.819,.666),vec3(1.,.483,.219),timeOfDay);
         vec3 ruled=outgoingLight;
         ${metal?`
           ruled+=flash*(.052*sheen+.38*glint+.055*grazing);
           ruled+=mix(vec3(.019,.009,.015),vec3(.033,.004,.009),timeOfDay);
         `:`
           vec3 burn=mix(vec3(.215,.142,.166),vec3(.258,.092,.079),timeOfDay);
           ruled+=burn*diffuseColor.rgb;
           ruled+=flash*(sheen*(.112+.183*timeOfDay)+.081*glint)*${flower?'.37':silk?'1.0':'.72'};
           ruled+=vec3(.062,.018,.023)*grazing;
         `}
         outgoingLight=mix(outgoingLight,ruled,enamel);
         #include <opaque_fragment>`)
     }
   }
 }
 H.views.push(['全椅与扶手',[-.512,1.845,1.782],[0,.462,0],41],['扶手下的接合',[1.299,.58,.653],[.85,.4,0],41],['从灯影一侧看',[-.295,.588,.301],[0,.467,0],28]);
 if(!empty)H.views.unshift(['镜口和木板',[-.187,.549,.178],eye.toArray(),29],['绢面的白莲',[.037,.648,.029],[.013,.504,0],24])
}

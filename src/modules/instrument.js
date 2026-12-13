// Measured in metres. Each turned profile is written as [radius,z] in millimetres.
// The plane of the rolled front edge is z=0. The tube extends towards -Z.
function buildInstrument(T,H){
 const {cos,sin,PI}=Math,turn=2*PI;
 const mat=H.mat=(name,color,roughness=.52,metalness=0)=>{
   let m=new T.MeshStandardMaterial({color,roughness,metalness});m.name=name;return m
 };
 const put=H.put=(g,name,mesh,m)=>{
   let o=new T.Mesh(mesh,m);o.name=name;g.add(o);return o
 };
 function spin(g,title,p,m,count=256,back=false){
   let geo=new T.LatheGeometry(p.map(([r,z])=>new T.Vector2(r*.001,z*.001)),count);
   geo.rotateX(PI/2);
   if(back){geo.rotateY(PI);geo.translate(0,0,-.177)}
   return put(g,title,geo,m)
 }
 const graphite=mat('blacked',0x120f17,.68,.14),metal=mat('smokedSilver',0x84747b,.314,.735),
 lip=mat('lip',0x99818a,.25,.82),dark=mat('rolled',0x513238,.39,.64),
 plate=mat('plate',0x998791,.62,.32),washer=mat('junction',0x673c3d,.41,.62),
 black=mat('blind',0x090a12,.44,.14),iris=mat('iris',0x38323c,.258,.76),
 glass=mat('glass',0x302c43,.177,.31),brushed=mat('brushed',0xbba8ac,.31,.635);
 const frame=H.group('筒芯 · 内外双壁');
 spin(frame,'纸胎内壁与搭口',[[21.45,-172.42],[22.66,-172.42],[22.781,-172.28],[22.781,-4.93],[22.723,-4.74],[21.45,-4.74],[21.45,-172.42]],graphite,224);
 const felt=H.group('目镜 · 内腔与消光阶');
 spin(felt,'深色目镜座',[[4.312,-4.25],[4.302,-4.53],[4.298,-5.6],[4.726,-5.675],[4.746,-11.8],[5.05,-12.09],[5.05,-22.92],[6.448,-22.92],[6.448,-4.25],[4.312,-4.25]],graphite,192);
 for(let i=0;i<6;i++){
   let z=-6.5-i*2.28,R=i<3?4.73:5.06;
   spin(felt,'镜内消光环 '+(i+1),[[R,z],[R-.371,z-.11],[R-.377,z-.16],[R,z-.73],[R,z]],black,146)
 }
 spin(felt,'目镜深处',[[0,-24.12],[5.56,-24.11],[5.56,-22.7],[5,-22.48],[4.39,-22.53],[2.55,-22.47],[0,-22.44]],black,188);
 const two=H.group('乌银包边 · 前后卷口');
 for(let back of [false,true]){
   const side=back?'尾':'首';
   spin(two,side+'端 · 包口底衬',[[22.238,-5.98],[22.969,-5.98],[23.237,-5.85],[23.286,-5.26],[22.332,-5.16],[22.238,-5.98]],washer,244,back);
   spin(two,side+'端 · 筒箍',[[22.583,-5.58],[23.355,-5.58],[23.632,-5.505],[23.808,-5.29],[23.913,-5.01],[23.986,-4.31],[24.02,-2.631],[23.985,-1.169],[23.949,-.823],[23.906,-.664],[23.736,-.546],[23.302,-.521],[22.631,-.741],[22.583,-5.58]],metal,352,back);
   spin(two,side+'端 · 翻边',[[22.007,-.634],[23.641,-.934],[23.905,-.825],[24.014,-.644],[24.045,-.481],[23.997,-.244],[23.839,-.086],[23.62,-.011],[22.356,-.011],[22.209,-.038],[22.096,-.148],[22.007,-.329],[22.007,-.634]],dark,352,back);
   spin(two,side+'端 · 抛光唇线',[[23.44,-.071],[23.694,-.042],[23.652,-.012],[23.536,0],[23.461,-.007],[23.44,-.071]],lip,352,back);
   spin(two,side+'端 · 内沿',[[22.27,-.24],[22.114,-.215],[21.993,-.365],[21.948,-.686],[21.937,-2.237],[21.866,-2.735],[21.557,-3.143],[21.511,-3.438],[22.72,-3.462],[22.72,-.52],[22.27,-.24]],metal,320,back);
   spin(two,side+'端 · 内肩',[[21.795,-2.878],[21.64,-2.964],[21.435,-3.08],[20.99,-3.13],[20.895,-3.24],[20.881,-3.762],[21.809,-3.935],[21.795,-2.878]],dark,272,back)
 }
 const end=H.group('目镜 · 孔缘与凹面底盘');
 spin(end,'压制凹面盘',[[5.073,-4.391],[21.58,-4.393],[21.69,-4.288],[21.697,-3.409],[21.568,-3.155],[21.207,-3.116],[20.895,-3.122],[20.028,-3.18],[18.496,-3.31],[15.462,-3.496],[11.551,-3.595],[7.57,-3.601],[5.608,-3.594],[5.281,-3.637],[5.048,-3.792],[5.073,-4.391]],plate,352);
 spin(end,'镜孔 · 斜削边',[[4.302,-4.64],[5.324,-4.64],[5.357,-3.831],[5.286,-3.648],[5.093,-3.524],[4.934,-3.476],[4.82,-3.477],[4.673,-3.521],[4.482,-3.659],[4.299,-3.929],[4.302,-4.64]],iris,288);
 spin(end,'镜孔 · 极细亮线',[[4.805,-3.499],[4.972,-3.488],[4.938,-3.453],[4.872,-3.449],[4.824,-3.467],[4.805,-3.499]],brushed,296);
 const end2=H.group('筒尾 · 雾面端片');
 spin(end2,'压条',[[18.29,-4.32],[21.33,-4.32],[21.4,-3.237],[21.157,-3.102],[20.325,-3.081],[19.842,-3.201],[19.32,-3.694],[18.617,-3.917],[18.29,-4.32]],plate,248,true);
 spin(end2,'内嵌雾面片',[[0,-5.493],[19.714,-5.493],[19.766,-4.981],[19.766,-4.31],[19.182,-3.889],[17.24,-3.801],[9.062,-3.647],[0,-3.623]],glass,248,true);
 // The weave is a continuous, undulating relief. Short wavelength fibres are shaded at pixel scale.
 const silk=mat('silk',0xd73b2d,.69,.013);silk.vertexColors=true;
 const jacket=H.group('朱绢筒衣 · 经线与纬线');
 const U=462,W=504,n=(U+1)*(W+1);
 const points=new Float32Array(n*3),normal=new Float32Array(n*3),colors=new Float32Array(n*3),ix=new Uint32Array(6*U*W);
 let ptr=0;
 for(let i=0;i<=W;i++){
   let u=i/W,z=-.00535-.16630*u;
   for(let j=0;j<=U;j++){
     const v=j/U,a=(v-.5)*turn,idx=i*(U+1)+j;
     const wave=((i+j)%2?1:-1),rib=(i%2?1:-1),strand=(j%2?1:-1);
     const w=.0000025*wave+.0000021*rib+.0000029*strand;
     const r=.023+w+.000002*cos(11*a-1.144)*sin(i*.084);
     points.set([r*cos(a),r*sin(a),z],3*idx);
     const t=a+.006*strand*sin(i*.733),nz=.007*rib*cos(j*.15),xy=Math.sqrt(1-nz*nz);
     normal.set([xy*cos(t),xy*sin(t),nz],3*idx);
     let c=.957+.019*wave+.012*rib+.017*strand+.017*sin(i*.225)*sin(8*a);
     colors.set([c,c*.988,.994*c],idx*3);
     if(i<W&&j<U){
       const b=idx+U+1;ix.set([idx,b,idx+1,idx+1,b,b+1],ptr);ptr+=6
     }
   }
 }
 const geo=new T.BufferGeometry();
 for(let [name,data] of [['position',points],['normal',normal],['color',colors]])geo.setAttribute(name,new T.BufferAttribute(data,3));
 geo.setIndex(new T.BufferAttribute(ix,1));put(jacket,'交织绢面',geo,silk);
}

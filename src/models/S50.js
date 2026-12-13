// S50 uses the measured sleeve from S04. S51 follows the same axial ray into the instrument.
if(META.id===50){
 const prop=stage;
 stage=function(T){
   const H=prop(T),cam=H.camera,focus=new T.Vector3(0,0,-.00377),F=3993.7;
   H.views=[['莲纹的绢面',[.143,.063,-.09],[.019,.008,-.094]],['斜望卷口',[.047,.059,.024],[0,0,-.014]],['从目镜端望入',[0,0,.071],[0,0,-.007]]];
   function smooth(p,a,b){let u=Math.max(0,Math.min(1,(p-a)/(b-a)));return u*u*(3-2*u)}
   H.frame=i=>{
     const p=i/(META.n-1),a=smooth(p,0,.684),b=smooth(p,.226,.969),end=smooth(p,.568,1);
     const D=.574+.078*a-.309*b-.105*end,beta=1.159*(1-b),u=55+587*(.652*a+.348*b)-2*end,v=649-289*(.611*a+.389*b);
     H.progress=p;
     cam.position.set(D*Math.sin(beta),0,D*Math.cos(beta)+focus.z);cam.near=.011;
     cam.zoom=1;cam.lookAt(focus);H.roll=-.46445;cam.rotateZ(H.roll);
     cam.rotateY(Math.atan2(u-640,Math.hypot(F,v-360)));cam.rotateX(Math.atan2(v-360,F));cam.updateProjectionMatrix();
     H.aim.set(0,0,-1).applyQuaternion(cam.quaternion).multiplyScalar(D+.026*(1-b)).add(cam.position);
     H.focus=D+(.096*Math.cos(beta)-.021*Math.sin(beta))*(1-a);
     H.aperture=.008+.021*a;H.close=smooth(p,.684,.976);H.paper=[.52-.19*a,.45+.22*a,.42+.058*a-.207*b];H.tick(i/30)
   };H.frame(0);return H
 }
}
function makeShot(T,H,K,id){
 const {V,M,G,r,put,lit,arc,mix,ease,cam,ball}=K,{cos,sin,PI,pow}=Math;
 H.scene.background=new T.Color(0x02041b);H.near=.01;H.far=12;H.aperture=.004;H.bloom=.49;H.vignette=.31;H.ao=.23;
 const axis=H.group('镜孔 · 圆边'),back=H.group('深处 · 六面内壁'),dust=H.group('镜背星屑 · 折光点');
 const tau=2*PI,Vp=(a,r,z)=>V(-r*sin(a),r*cos(a),z);
 const midnight=M(0x050a1b,'墨蓝内壁',.34,.58),violet=lit(0x8357fd,1.78),blue=lit(0x2154f8,1.27),ice=lit(0x7edfff,2.68),glare=lit(0xfffdff,3.37);
 const lights=[ice,blue,violet,glare],ink=[0x0a1435,0x071041,0x101952,0x36227a,0x111c61,0x15143f,0x1c548c,0x2e356d];
 const flakes=ink.map((c,i)=>{let m=M(c,'晶面 '+i,.13,.28);m.emissive.set(c);m.emissiveIntensity=.55;return m});
 let inner=put(axis,new T.CylinderGeometry(.079,.078,1.22,256,1,true),midnight,0,0,-.61);inner.rotation.x=PI/2;inner.material.side=2;
 put(axis,new T.CircleGeometry(.08,216),M(0x060819,'暗心',1),0,0,-1.206);
 const rim=(group,R,w,z,m)=>put(group,new T.TorusGeometry(R,w,8,320),m,0,0,z);
 for(let j=0;j<18;j++)rim(axis,.079,.0018,-.023*j-.006,midnight);
 rim(axis,.0799,.0013,-.002,blue);rim(axis,.0813,.00041,-.00047,ice);
 for(let j=0;j<4;j++)rim(axis,.084+j*.002,.000116,-.001,lights[j]);
 // A faceted prism is built from its own eight planes, with two independent bevels.
 function gem(g,angle,R,z,w,L,t,m){
   const A=Vp(angle,R-L,z),B=Vp(angle+w,R,z-.29*t),C=Vp(angle,R+L,z-.25*t),D=Vp(angle-w,R,z-.29*t);
   const U=Vp(angle,R-.128*L,z+t),W=Vp(angle,R,z-1.28*t);
   const P=[A,B,C,D],arr=[];
   for(let j=0;j<4;j++)arr.push(...P[j].toArray(),...P[(j+1)%4].toArray(),...U.toArray(),...P[(j+1)%4].toArray(),...P[j].toArray(),...W.toArray());
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.computeVertexNormals();m.side=2;put(g,geo,m);
 }
 const rotor=[];
 for(let j=0;j<4;j++){
  let f=H.group(['蓝晶 · 六棱','紫晶 · 十二棱','冰蓝重影','远处银边'][j]);
  const R=[.136,.216,.327,.483][j],L=[.053,.067,.118,.18][j],z=-.047*j-.015,num=[6,12,12,18][j],step=tau/num;
  for(let i=0;i<num;i++){
   const an=step*i;
   gem(f,an,R,z,step*.45,L,L*.48,flakes[2*j+1]);
   gem(f,an+step*.5,R*.93,z-.012,step*.253,L*.51,L*.26,flakes[2*j]);
   for(let sign of [-1,1]){
     let outline=[Vp(an,R-L,z+.002),Vp(an+sign*.234*step,R-.49*L,z-.045*L),Vp(an+sign*.45*step,R,z-.097*L),Vp(an+sign*.209*step,R+.566*L,z-.139*L),Vp(an,R+L,z-.168*L)];
     arc(f,lights[(j+1)%3],outline,L*.0048,28,4);
     arc(f,lights[j%3],outline.map(v=>v.clone().multiplyScalar(.981)),L*.0029,24,4);
     let curve=[];
     for(let k=0;k<=32;k++){let x=k/32;curve.push(Vp(an+sign*(x*.5)*step,R+.717*L*cos(PI*x),z+.016-.014*x))}
     arc(f,lights[(j+2)%3],curve,L*.007,32,5);
     for(let k=1;k<19;k++){
       let a=an+sign*k*step/38,h=R-L*.65*cos(k/19*PI),t=sin(k/19*PI)**4;
       gem(f,a,h,z+.012,.003+.005*t,.0018+.005*t,.002,k%6===3?ice:flakes[2*j]);
     }
   }
   gem(f,an,R,z+.52*L,.026,.012,.008,ice);
   gem(f,an,R,z+.58*L,.014,.017,.005,glare)
  }
  rim(f,R+L*.95,.00067,z+.004,lights[(j+2)%3]);rim(f,R*.94,.009,z-.034,flakes[j]);
  // Static facets are batched before turning the entire mounted rim.
  f.userData.animated=true;dust.userData.animated=true;rotor.push(f);
 }
 for(let j=0;j<6;j++){
   const a=tau*j/6;
   const g=G(back);g.rotation.z=a;K.B(g,flakes[j],0,.663,-.49,.776,.02,1.41);
   for(let k=0;k<16;k++)K.B(g,lights[(k+j)%3],0,.649,-.034-k*.073,.773,.00045,.00066);
   for(let i=0;i<520;i++){
    let pos=Vp(a+r(-.523,.523),.095+.579*r()**1.3,r(-.144,.021)),b=r(.00023,.00123);
    ball(dust,lights[i%4],...pos.toArray(),b,b,b,5)
   }
 }
 K.hemi(0x898bd8,0x19244d,.71);const key=K.point(0xc8ddff,1.21,1.6,[0,.135,.357]),fill=K.point(0x794dfe,.75,1.25,[-.19,-.06,.141]);
 let original=[...lights,...flakes].map(m=>[m,m.emissiveIntensity]);
 H.motion.push((t,p)=>{
   let s=ease(p,.0,.876);for(let [m,k] of original)m.emissiveIntensity=H.night?k*(m===blue?.35+.65*s:.012+.988*s):.024;
   key.intensity=(.027+1.18*s);fill.intensity=.8*s;
   key.position.set(.235*cos(t),.186*sin(t),.34);
   for(let j=0;j<rotor.length;j++)rotor[j].rotation.z=(1-ease(p,0,.98))*(j%2?-.387:.32)/(1+j*.16);
   dust.rotation.z=.162*s;
 });
 H.pose=p=>{cam([0,0,1.392-.523*ease(p)],[0,0,0],37.4)};
 H.views.push(['从侧上方看镜片',[.498,.508,1.086],[0,0,-.16],48],['折角与银边',[.236,-.097,.276],[.089,.045,-.038],36]);
}

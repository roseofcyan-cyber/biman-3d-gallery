function makeShot(T,H,K,id){
 const idx=id>=52?id-52:[11,16,25,32,37].indexOf(id),flash=id>=52;
 const R=[.023,.012,.112,.062,.069][idx],scale=p=>p.map(x=>x*R);
 const [a,b]=[[0xf63477,0x7e6dff],[0x62cbff,0x7465ff],[0xffb741,0x6edfe4],[0xb5c3ff,0xb974fa],[0xff5334,0xdd3479]][idx];
 H.specimen=true;H.near=.098*R;H.far=R*39;H.aperture=.00162;H.ao=.595;H.bloom=.294;H.vignette=.327;
 H.exposure=[1.165,1.12,1.019,1.024,1.235][idx];H.scene.background=new T.Color(0x07071a);
 specimen(T,H,K,idx,R);
 silverChamber(T,H,K,idx,R,a,b);
 K.hemi(0xffedee,0xc3a3e2,.864);
 let sun=K.sun(0xfff0db,2.63,scale([-3.75,4.52,6.3]),[0,0,0],1.363*R);
 sun.shadow.normalBias=.00106*R;sun.shadow.bias=-.00016;
 K.sun(0xe6f3ff,1.56,scale([3,-1,-2]));
 K.sun(b,.44,scale([3,1,1]));
 H.pose=(p,t)=>{
   const q=K.ease(p),D=flash?6.21-.076*p:6.99-1.044*q;let x=flash?0:.159*(1-q);
   K.cam(scale([x,-.159-.068*q,D]),scale([0,-.176,0]),31.53);
   H.focus=(D-[.248,.107,.091,.214,.312][idx])*R;
 };
 H.views.push(['独立花模 · 正面',scale([0,0,4.8]),scale([0,0,0]),30],['花心近摄',scale([.63,.59,2.28]),scale([0,0,.12]),25],['瓣缘与花托',scale([3.61,.91,1.42]),scale([0,0,0]),31],['花背',scale([-1.9,.24,-4.2]),scale([0,0,-.05]),34]);
}

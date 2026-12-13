// S43 keeps the room from S03 intact. The reverse move follows the near edge of the low table.
const hotelSet=stage,hotelLens=createLens;
stage=function(T){
 const H=hotelSet(T),c=H.camera;
 H.aim=new T.Vector3();H.roll=0;H.meta=META;H.p=0;
 H.views=[['灯下的两个座位',[.04,2.052,-2.9],[-.12,0,-3.45],59],
          ['竹席的包边',[.26,.267,-2.75],[.86,.041,-3.23],41],
          ['沿桌缘望向灯座',[-.8,.455,-3.29],[1.26,.358,-3.899],46],
          ['门边的视线',[0,1.22,0],[0,1.22,-5],49.55]];
 H.inspectState=()=>{H.custom=true;H.aperture=0;c.near=.017;c.updateProjectionMatrix()};
 H.inspect=(from,to,angle)=>{
    H.inspectState();c.zoom=1;c.fov=angle;c.position.fromArray(from);H.aim.fromArray(to);
    c.lookAt(H.aim);c.updateProjectionMatrix();H.focus=H.aim.distanceTo(c.position)
 };
 H.frame=i=>{
    let p=H.p=i/(META.n-1),s=p*p*(3-2*p),a=-.414+.783*(.06*p+.94*s),d=2.111-.265*s;
    H.custom=false;c.fov=39.8;c.zoom=1;c.near=.035;c.updateProjectionMatrix();
    c.position.set(-.128+Math.sin(a)*d,.729+.224*s+.034*Math.sin(s*Math.PI),-3.616+Math.cos(a)*d);
    H.aim.set(-.296+.63*s,.264-.077*s,-3.542+.206*s);c.lookAt(H.aim);
    H.focus=(1-s)*1.699+s*1.57+.28*Math.sin(Math.PI*s);
    H.aperture=.018+.007*s;H.tick(i/30)
 };
 H.frame(0);return H
};
createLens=function(T,r,H){
 const lens=hotelLens(T,r,H),base=lens.draw;
 lens.draw=()=>{let q=H.custom||!H.night?0:Math.min(1,Math.max(0,(H.p-.49)/.51));base(1,1-.24*q*q*(3-2*q))};
 return lens
};

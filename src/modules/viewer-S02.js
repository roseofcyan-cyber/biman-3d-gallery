function init(){
 const cv=document.getElementById('scene'),r=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
 r.debug.onShaderError=(gl,pr,vs,fs)=>{throw new Error([gl.getProgramInfoLog(pr),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].join(' / '))};
 const H=stage(T),lens=createLens(T,r,H);
 function capture(w,h,mode='夜景',f=0){
   lens.resize(w,h);H.mode(mode);if(f===-1){H.match();H.tick(0)}else H.frame(f);lens.draw();return cv.toDataURL('image/jpeg',.96)
 }

 const $=id=>document.getElementById(id),camera=H.camera,vec=(...p)=>new T.Vector3(...p);
 const target=vec(0,1.24,-4.32),views=[
 null,[[0,1.60,0],[0,1.1,-5]],[[-.034,1.67,-.91],[-1.03,2.059,-2.39]],[[-1.642,1.331,-2.485],[-2.037,.87,-4.404]],
 [[.183,.824,-1.89],[.961,.416,-3.43]],
 [[.75,1.47,-2.464],[1.092,1.96,-4.871]],
 [[.42,5.96,-2.823],[-.74,.08,-4.165]]];
 let mode='夜景',frame=0,custom=0,playing=false,epoch=0,raf=0,busy=false;
 const pad=x=>String(x).padStart(4,'0');
 function draw(){
   if(!custom){
     H.frame(frame);target.set(0,0,-1).applyQuaternion(camera.quaternion).multiplyScalar(4.42).add(camera.position)
   }else{H.aperture=0;H.tick(frame/30)}
   lens.draw();
   $('progress').value=frame;$('read').textContent='F'+pad(182+frame);$('time').textContent=(frame/30).toFixed(3)+' / 5.300 s';$('back').disabled=frame<=0;$('next').disabled=frame>=158
 }
 function refresh(){if(busy)return;busy=true;requestAnimationFrame(()=>{busy=false;draw()})}
 function fit(){
  let max=playing?1360:2304,w=Math.max(480,Math.min(max,Math.round(cv.clientWidth*devicePixelRatio/16)*16));
  lens.resize(w,Math.round(w*9/16),2);draw()
 }
 function pause(){cancelAnimationFrame(raf);$('play').textContent='▶　运镜';if(playing){playing=false;fit()}}
 function tick(ms){
   if(!playing)return;
   let f=Math.max(0,Math.floor((ms-epoch)*.03));
   if(f!==frame){frame=Math.min(158,f);draw()}
   if(f>=159){pause();return}raf=requestAnimationFrame(tick)
 }
 function toggle(){
   if(playing){pause();return}
   if(frame>=158||custom)frame=0;
   custom=0;$('viewpoint').selectedIndex=0;playing=true;$('play').textContent='Ⅱ　暂停';fit();epoch=performance.now()-frame*1000/30;raf=requestAnimationFrame(tick)
 }
 function pos(id){
   pause();custom=id;$('viewpoint').selectedIndex=id;
   if(id>0&&id<7){camera.zoom=1;camera.updateProjectionMatrix();
     let [from,to]=views[id];camera.position.set(...from);target.set(...to);camera.lookAt(target)
   }
   draw()
 }
 function reset(){frame=0;pos(0)}
 function move(f){pause();frame=Math.min(158,Math.max(0,f));refresh()}
 $('viewpoint').onchange=e=>pos(e.target.selectedIndex);
 $('modes').onclick=e=>{if(e.target.tagName!=='BUTTON')return;for(let b of $('modes').children)b.classList.toggle('active',b===e.target);mode=e.target.textContent;H.mode(mode);r.shadowMap.needsUpdate=true;draw()};
 $('home').onclick=reset;$('play').onclick=toggle;
 $('progress').oninput=e=>move(+e.target.value);
 $('back').onclick=()=>move(frame-1);$('next').onclick=()=>move(frame+1);
 function orbit(dx,dy,dist=1,pan=false){
    pause();custom=7;$('viewpoint').selectedIndex=7;
    let v=camera.position.clone().sub(target),d=v.length();
    if(pan){
     const dv=vec(-dx,dy,0).multiplyScalar(d*.8/cv.clientHeight).applyQuaternion(camera.quaternion);target.add(dv);
    }else{
     let s=new T.Spherical().setFromVector3(v);s.theta-=dx*.005;s.phi=Math.max(.065,Math.min(Math.PI-.065,s.phi-dy*.005));
     s.radius=Math.max(.19,Math.min(16,s.radius*dist));v.setFromSpherical(s)
    }
    camera.position.copy(target).add(v);camera.position.y=Math.max(.057,camera.position.y);camera.lookAt(target);refresh()
 }
 let ptr=new Map();
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY])};
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{ptr.delete(e.pointerId)};
 cv.onpointermove=e=>{
   let a=ptr.get(e.pointerId);if(!a)return;
   if(ptr.size===2){
     const b=ptr.get([...ptr.keys()].find(id=>id!==e.pointerId));
     orbit(0,0,Math.max(.9,Math.min(1.1,Math.hypot(a[0]-b[0],a[1]-b[1])/Math.max(1,Math.hypot(e.clientX-b[0],e.clientY-b[1])))));
   }else orbit(e.clientX-a[0],e.clientY-a[1],1,e.buttons===2||e.shiftKey);
   ptr.set(e.pointerId,[e.clientX,e.clientY])
 };
 cv.oncontextmenu=e=>e.preventDefault();cv.ondblclick=reset;
 cv.onwheel=e=>{e.preventDefault();orbit(0,0,Math.exp(Math.min(.18,Math.max(-.18,e.deltaY*.001))))};
 window.addEventListener('keydown',e=>{
   if(e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey)return;
   if(e.code==='Space'){e.preventDefault();toggle()}
   if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();move(frame+(e.code==='ArrowLeft'?-1:1))}
   if(e.code==='Home'){e.preventDefault();reset()}
   if(e.code==='Escape'&&!document.fullscreenElement){$('main').classList.remove('screen');fit()}
 });
 $('expand').onclick=async()=>{
   if(document.fullscreenElement){await document.exitFullscreen();return}
   try{await $('main').requestFullscreen()}catch{$('main').classList.toggle('screen');fit()}
 };
 document.addEventListener('fullscreenchange',()=>{$('main').classList.toggle('screen',!!document.fullscreenElement);fit()});
 window.addEventListener('resize',fit);
 window.view={r,H,lens,capture,draw,fit,pos,move,reset};
 fit();$('state').hidden=true;
 $('count').textContent=H.stats.reduce((x,s)=>x+s[2],0).toLocaleString('en-US')+' 三角面　 /　159 帧　 /　30 fps';
}
init();
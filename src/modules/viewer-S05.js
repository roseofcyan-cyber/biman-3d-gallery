function init(){
 const cv=document.getElementById('scene'),r=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
 r.debug.onShaderError=(gl,pr,vs,fs)=>{throw new Error([gl.getProgramInfoLog(pr),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].join(' / '))};
 const H=stage(T),lens=createLens(T,r,H),N=META.n;
 const drop=document.getElementById('viewpoint');
 for(let q of H.views)drop.add(new Option(q[0]));
 drop.add(new Option('自由视角'));const freedom=drop.options.length-1;drop.options[freedom].disabled=true;
 function capture(w,h,mode='夜景',f=0){
   lens.resize(w,h);H.mode(mode);H.frame(Math.max(0,f));lens.draw();return cv.toDataURL('image/jpeg',.96)
 }

 const $=id=>document.getElementById(id),camera=H.camera,vec=(...p)=>new T.Vector3(...p);
 const target=vec(0,0,-2);
 let mode='夜景',frame=0,custom=0,playing=false,epoch=0,raf=0,busy=false;
 const pad=x=>String(x).padStart(4,'0');
 function draw(){
   if(!custom){
     H.frame(frame);target.copy(H.aim)
   }else{H.custom=true;H.tick(frame/30)}
   lens.draw();
   $('progress').value=frame;$('read').textContent='F'+pad(META.first+frame);$('time').textContent=(frame/30).toFixed(3)+' / '+(N/30).toFixed(3)+' s';$('back').disabled=frame<=0;$('next').disabled=frame>=(N-1)
 }
 function refresh(){if(busy)return;busy=true;requestAnimationFrame(()=>{busy=false;draw()})}
 function fit(){
  let max=playing?1280:2304,w=Math.max(480,Math.min(max,Math.round(cv.clientWidth*devicePixelRatio/16)*16));
  lens.resize(w,Math.round(w*9/16),2);draw()
 }
 function pause(){cancelAnimationFrame(raf);$('play').textContent='▶　运镜';if(playing){playing=false;fit()}}
 function tick(ms){
   if(!playing)return;
   let f=Math.max(0,Math.floor((ms-epoch)*.03));
   if(f!==frame){frame=Math.min((N-1),f);draw()}
   if(f>=N){pause();return}raf=requestAnimationFrame(tick)
 }
 function toggle(){
   if(playing){pause();return}
   if(frame>=(N-1)||custom)frame=0;
   custom=0;$('viewpoint').selectedIndex=0;playing=true;$('play').textContent='Ⅱ　暂停';fit();epoch=performance.now()-frame*1000/30;raf=requestAnimationFrame(tick)
 }
 function pos(id){
   pause();custom=id;$('viewpoint').selectedIndex=id;
   if(id>0&&id<=3){custom=0;frame=[0,0,Math.floor((N-1)/2),N-1][id]}
   else if(id>=4&&id<freedom){H.inspect(...H.views[id-4].slice(1));target.copy(H.aim)}
   draw()
 }
 function reset(){frame=0;pos(0)}
 function move(f){pause();frame=Math.min((N-1),Math.max(0,f));refresh()}
 $('viewpoint').onchange=e=>pos(e.target.selectedIndex);
 $('modes').onclick=e=>{if(e.target.tagName!=='BUTTON')return;for(let b of $('modes').children)b.classList.toggle('active',b===e.target);mode=e.target.textContent==='原作光色'?'夜景':e.target.textContent;H.mode(mode);r.shadowMap.needsUpdate=true;draw()};
 $('home').onclick=reset;$('play').onclick=toggle;
 $('progress').oninput=e=>move(+e.target.value);
 $('back').onclick=()=>move(frame-1);$('next').onclick=()=>move(frame+1);
 function orbit(dx,dy,dist=1,pan=false){
    pause();custom=freedom;$('viewpoint').selectedIndex=freedom;
    let v=camera.position.clone().sub(target),d=v.length();
    if(pan){
     const dv=vec(-dx,dy,0).multiplyScalar(d*.8/cv.clientHeight).applyQuaternion(camera.quaternion);target.add(dv);
    }else{
     let s=new T.Spherical().setFromVector3(v);const c=Math.cos(H.roll),sn=Math.sin(H.roll);s.theta-=(dx*c+dy*sn)*.005;s.phi=Math.max(.003,Math.min(Math.PI-.003,s.phi+(dx*sn-dy*c)*.005));
     s.radius=Math.max(.0016,Math.min(Math.max(1,H.camera.far*.78),s.radius*dist));v.setFromSpherical(s)
    }
    camera.position.copy(target).add(v);camera.lookAt(target);camera.rotateZ(H.roll);H.aim.copy(target);H.inspectState();refresh()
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
 $('count').textContent=H.stats.reduce((x,s)=>x+s[2],0).toLocaleString('en-US')+' 三角面　 /　'+N+' 帧　 /　30 fps';
}
init();

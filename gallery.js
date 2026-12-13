'use strict';
const $=id=>document.getElementById(id);
const release='https://github.com/roseofcyan-cyber/biman-3d-gallery/releases/download/v1.0.0/';
const {shots,groups,flowers}=catalog;
const feature=[
 ['S15','萤火池的水线还在原处。许多年后，曾经种在树下的几簇蓝花，已经开满了岸边。'],
 ['S11','镜心留下一朵蔷薇。两圈斜镜接住重叠的红瓣，沿着镜缘向外盛开。'],
 ['S02','跟着檐下的灯穿过回廊，隔着一座庭院，看见了亮着的窗纸。'],
 ['S44','雾散开时，人已经站在了黑河边。旋转的光环映在水里，波纹一直延伸到脚下。'],
 ['S61','万华镜留在长椅上。日光慢慢低下来，影子越过了第一道木缝。']
];
let hero=0,choice=-1,active=-1,origin=null;
const item=id=>shots.find(s=>s.id===id);
function banner(n){
 hero=(n+feature.length)%feature.length;
 const [id,line]=feature[hero],s=item(id);
 const img=new Image();img.alt=s.title;
 img.onload=()=>{
  if(id!==feature[hero][0])return;
  const previous=$('pictures').lastElementChild;
  $('pictures').append(img);
  requestAnimationFrame(()=>requestAnimationFrame(()=>img.classList.add('on')));
  if(previous)setTimeout(()=>previous.remove(),1050);
 };
 img.src='art/'+id+'.jpg';
 $('label').textContent=s.title;
 $('shot').textContent=id+'　 /　0'+(hero+1)+' — 05';
 $('enter').textContent='进入场景　 ↗';
 $('enter').setAttribute('aria-label','进入场景 '+s.title);
 $('excerpt').textContent=line;
}
$('prev').onclick=()=>banner(hero-1);$('next').onclick=()=>banner(hero+1);
$('enter').onclick=()=>openScene(feature[hero][0]);
banner(0);
const names=['全部','序章','蔷薇','勿忘草','向日葵','白百合','彼岸花','黑河与约定','寻回记忆','五花闪回','夕照'];
names.forEach((label,n)=>{
 const b=document.createElement('button');b.textContent=label;
 b.onclick=()=>{choice=n-1;$('query').value='';render()};
 $('filters').append(b);
});
function render(){
 const q=$('query').value.trim().toLowerCase();
 [...$('filters').children].forEach((b,n)=>{
  b.classList.toggle('selected',choice===n-1);
  b.setAttribute('aria-pressed',String(choice===n-1));
 });
 let count=0;const cards=document.createDocumentFragment();
 for(const s of shots){
  if(choice!==-1&&choice!==s.group)continue;
  if(![s.id,s.title,groups[s.group].title,s.tags].join(' ').toLowerCase().includes(q))continue;
  const card=document.createElement('button');card.className='card';card.onclick=()=>openScene(s.id);
  card.innerHTML='<div class="image"><img loading="lazy" decoding="async" alt="" src="art/'+s.id+'.jpg"><i>'+s.id+'</i></div><div class="caption"><span></span><small>'+s.seconds+' s　↗</small></div>';
  card.querySelector('.caption span').textContent=s.title;
  cards.append(card);count++;
 }
 $('grid').replaceChildren(cards);$('total').textContent=count;$('empty').hidden=count!==0;
}
$('query').oninput=()=>{choice=-1;render()};
$('clear').onclick=()=>{$('query').value='';choice=-1;render()};
render();
for(const [list,where] of [[flowers,'flora'],[groups,'bundles']]){
 for(const res of list){
  const a=document.createElement('a');a.href=release+res.file;
  if(res.poster){const im=new Image();im.src='art/'+res.poster+'.jpg';im.alt='';im.loading='lazy';a.append(im)}
  const span=document.createElement('span');span.textContent=res.mb+' MB ↓';
  a.append(res.title,span);$(where).append(a);
 }
}
const dialog=$('viewer');
function openScene(id){
 if(!item(id))return;
 if(!dialog.open){origin=document.activeElement;history.pushState({scene:true},'','#'+id)}
 else history.replaceState(history.state,'','#'+id);
 displayScene(id)
}
function displayScene(id){
 active=shots.findIndex(s=>s.id===id);
 if(active<0){if(dialog.open)dialog.close();return}
 const s=shots[active];
 if(!dialog.open)dialog.showModal();
 $('earlier').disabled=active===0;$('later').disabled=active===shots.length-1;
 const frame=document.createElement('iframe');frame.title=s.title;frame.allowFullscreen=true;
 $('stage').replaceChildren();frame.src='view/'+s.id+'.html';$('single').href=frame.src;
 $('stage').append(frame);
 document.title=s.id+'　'+s.title+' ｜ 芸芸众生';
}
function closeViewer(){
 if(history.state?.scene)history.back();
 else{history.replaceState(null,'',location.pathname+location.search+'#gallery');dialog.close()}
}
$('close').onclick=closeViewer;
dialog.oncancel=e=>{e.preventDefault();closeViewer()};
dialog.onclose=()=>{
 $('stage').replaceChildren();active=-1;document.title='芸芸众生 · 三维场景集';
 if(origin?.isConnected)origin.focus({preventScroll:true});origin=null;
};
$('earlier').onclick=()=>openScene(shots[active-1]?.id);
$('later').onclick=()=>openScene(shots[active+1]?.id);
window.addEventListener('hashchange',()=>displayScene(location.hash.slice(1)));
displayScene(location.hash.slice(1));
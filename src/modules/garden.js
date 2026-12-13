// An irregular, slightly crowned stepping path leads between the two garden lanterns.
function buildGarden(T,H){
 const V=(...p)=>new T.Vector3(...p),Y=V(0,1,0),tau=2*Math.PI;
 let seed=43836;
 const R=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const sat=x=>Math.min(1,Math.max(0,x)),mix=(a,b,u)=>a+(b-a)*u;
 function hash(x,z){let k=(Math.imul(x,12565291)^Math.imul(z,838491))|0;k=Math.imul(k^(k>>>13),26614939);return ((k^(k>>>16))>>>0)/4294967296}
 function N(x,z){
  let i=Math.floor(x),k=Math.floor(z),u=x-i,v=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return mix(mix(hash(i,k),hash(i+1,k),u),mix(hash(i,k+1),hash(i+1,k+1),u),v)
 }
 const c=(v,n=1)=>new T.Color(v).multiplyScalar(n);
 function mesh(parent,name,rough=.93){
   let p=[],a=[],uv=[],i=[];
   return {
    add(x,y,z,col){p.push(x,y,z);a.push(col.r,col.g,col.b);uv.push(x+.51*y,z+.83*y);return p.length/3-1},
    face(...j){i.push(...j)},
    done(){
      let g=new T.BufferGeometry();for(let [id,list,n] of [['position',p,3],['color',a,3],['uv',uv,2]])g.setAttribute(id,new T.Float32BufferAttribute(list,n));
      g.setIndex(i);g.computeVertexNormals();let m=new T.MeshStandardMaterial({vertexColors:true,roughness:rough,side:T.DoubleSide});m.name=name;
      let o=new T.Mesh(g,m);o.name=parent.name;parent.add(o);return o
    }
   }
 }
 const ground=mesh(H.group('苔庭与土坡'),'soil');
 const terrain=(x,z)=>{
   const u=.035*N(3*x,3*z)+.016*N(x*9,z*9)+.027*N(1.46*x,z*1.46);
   const bulge=.087*Math.exp(-((x+.015)**2*3.6+(z+4.48)**2*1.9))+.06*Math.exp(-((x+1.13)**2*3.6+(z+3.83)**2*9.3));
   return -.05+u+bulge
 };
 const channels=(x,z)=>Math.abs(x-(.09+.31*(z+2.86)-.059*(z+2.86)**2));
 function lin(a,b,n){return Array.from({length:n},(_,i)=>a+(b-a)*i/n)}
 const xs=[...lin(-9,-4,12),...lin(-4,3.45,208),...lin(3.45,8.2,13)];
 const zs=[...lin(-10,-6.62,12),...lin(-6.62,-2.22,144),...lin(-2.22,4.45,21)];
 for(let j=0;j<zs.length;j++)for(let k=0;k<xs.length;k++){
  const x=xs[k]+R(-.006,.006),z=zs[j]+R(-.007,.007),y=terrain(x,z);
  let n=N(x*1.84,z*1.84)*.67+N(x*8.4,z*8.4)*.3+N(x*24,z*24)*.18;
  let tint=c(0x55543e).lerp(c(0x858d42),sat(1.87*(n-.17))).lerp(c(0x334637),sat((N(x*2.2,z*2.2)-.38)*2.9));
  tint.lerp(c(0x978669),sat(1.26-1.6*channels(x,z))*sat((n-.35)*1.6));
  let shade=1;
  for(let [cx,d,sx,sz] of [[-2.04,4.37,.33,.23],[-2.43,4.16,.32,.33],[1.01,3.41,.51,.37],[.28,4.48,.68,.64],[-1.26,3.77,.58,.41],[1.35,2.94,.53,.37],[-2.39,6.31,.47,.48]])
    shade*=1-.82*Math.exp(-((x-cx)**2/(sx*sx)+(z+d)**2/(sz*sz)));
  const q=ground.add(x,y,z,tint.multiplyScalar(.94*shade*R(.84,1.11)));let m=xs.length;
  if(j&&k)ground.face(q-m-1,q-1,q,q-m-1,q,q-m)
 }
 ground.done();
 const walk=mesh(H.group('飞石小径'),'path',.66),bank=mesh(H.group('景石和溪石'),'stone'),prize=mesh(H.group('庭中立石'),'schist',.84),scatter=mesh(H.group('砾石和苔块'),'gravel');
 const stoneC=[0x93958b,0x8d8a7a,0x7d7868,0x686869,0x776657,0x8a8676];
 const colours=[0x5f6841,0x4a592a,0x738037,0x637138];
 function block(dst,x,y,z,rx,ry,rz,turn,kind,steps,stacks,tint){
  const a=R(0,6),b=R(0,6),f=R(.03,.11),s=R(.06,.16),onpath=kind===1,ct=Math.cos(turn),st=Math.sin(turn);
  const exp=onpath?.42:kind===2?.68:kind===3?.88:.75;
  const spr=(x,k)=>Math.sign(x)*Math.abs(x)**k;
  const moss=c(colours[Math.floor(R(0,4))]),rock=c(tint);
  let prev=0,base=0,first;
  for(let j=0;j<=stacks;j++){
    let u=j/stacks,phi=(u-.5)*Math.PI,h=spr(Math.sin(phi),exp),extent=Math.pow(Math.max(0,Math.cos(phi)),exp);
    let single=j===0||j===stacks,n=single?1:steps;
    for(let k=0;k<n;k++){
      let t=k*tau/steps;
      let f1=.084*Math.cos(3*t+a)+.047*Math.sin(5*t+b)+.043*Math.cos(7*t-.56)+.13*Math.cos(2.9*phi+b);
      let shape=1+f1*(onpath?.69:1)+.04*Math.cos(7*phi-3*t+a);
      let xx=rx*(spr(Math.cos(t),.84)*extent*shape+.06*h);
      let zz=rz*(spr(Math.sin(t),.84)*extent*shape+.095*h);
      let w=x+xx*ct-zz*st,d=z+xx*st+zz*ct;
      let v=.48*N(5.47*w,5.44*d+h*.55)+.32*N(13*w+h,13*d)+.20*N(27*w,27*d+h);
      const irregular=kind===3?.055:kind===2?.145:.076;
      let lift=onpath?.016:Math.min(.18,ry*.52);
      let cy=y+ry*h+lift*(v-.5)+ry*irregular*(Math.cos(t*3+a)*extent+.45*Math.sin(t*9-phi*.7));
      let colour=rock.clone().multiplyScalar((.44+.73*v)*(.77+.29*h)*R(.87,1.1));
      if(!onpath&&kind!==3)colour.lerp(moss,sat((v-.39+h*.119)*3.2)*.85);
      if(onpath)colour.lerp(c(0x536333),sat((extent-.84)*4.9)*v*.71);
      let q=dst.add(w,cy,d,colour);
      if(k===0)base=q;
      if(j===0)first=q;
    }
    if(j>0)for(let k=0;k<steps;k++){
      const l=(k+1)%steps;
      if(j===1)dst.face(first,base+k,base+l);
      else if(j===stacks)dst.face(prev+k,base,prev+l);
      else dst.face(prev+k,base+k,base+l,prev+k,base+l,prev+l)
    }
    prev=base
  }
 }
 const pathData=[
  [.34,-2.36,.293,.242,.03],[.14,-2.796,.276,.204,-.26],[-.318,-3.13,.337,.224,.24],
  [-.18,-3.638,.33,.239,.014],[-.694,-4.066,.366,.253,-.23],[-.951,-4.60,.361,.242,.14],
  [-.70,-5.06,.371,.213,-.31],[-.658,-5.51,.326,.213,-.4],[-.89,-5.966,.371,.217,-.26]
 ];
 for(let [x,z,r,t,a] of pathData)block(walk,x,.032,z,r,R(.04,.061),t,a,1,36,12,stoneC[Math.floor(R(0,3))]);
 walk.done();
 // The upright stone has an uneven cluster of adjoining lobes with moss gathered at its crown.
 for(let v of [[.265,.419,-4.52,.432,.485,.436,-.25],[.21,.742,-4.54,.254,.309,.29,.12],[.065,.36,-4.411,.236,.366,.327,-.33],[.619,.329,-4.42,.312,.412,.331,-.08],[.258,.051,-4.245,.433,.231,.33,-.43]])
   block(prize,...v,2,46,33,0x544e44);
 prize.done();
 const gardenRocks=[
 [-1.303,.113,-3.645,.417,.212,.36,.036],[-1.201,.039,-2.994,.357,.152,.26,.19],
 [1.196,.048,-2.926,.298,.191,.256,-.42],[-2.977,.03,-4.511,.315,.235,.27,.186],[-1.608,.05,-4.806,.421,.279,.322,-.05],
 [-2.92,.146,-5.149,.295,.18,.238,1.31],[-2.31,.124,-5.38,.286,.217,.29,.43],[-2.628,.134,-5.829,.426,.239,.336,-.66],
 [-1.938,.119,-5.738,.318,.226,.243,-.28],[.384,.073,-3.974,.306,.21,.323,-.173],
 [-2.025,.018,-3.502,.146,.106,.134,.56],[-2.84,.04,-4.156,.18,.136,.243,.21],
 [-.481,.046,-4.814,.116,.102,.082,.37],[2.25,.162,-3.37,.311,.218,.343,-.56],
 [-2.486,.028,-3.884,.113,.098,.074,.3],[-2.259,.034,-3.728,.123,.069,.097,-.4],
 [-.902,.025,-3.055,.254,.099,.135,-.19],[-1.093,.054,-3.151,.153,.095,.115,.33],
 [-1.987,.032,-3.752,.125,.056,.061,.17],[-1.705,.047,-3.701,.154,.102,.149,.73],
 [-2.826,.063,-4.551,.178,.118,.164,-.6],[-2.702,.052,-4.175,.126,.078,.092,.2]
 ];
 for(let v of gardenRocks)block(bank,...v,0,26,14,stoneC[Math.floor(R(0,6))]);
 bank.done();
 for(let n=0;n<1630;n++){
  const x=R(-4.54,2.83),z=R(-6.15,-2.42);
  if(x<1.60+1.19*z||-z>5.36-.68*x&&x<1.92||channels(x,z)<.37&&R()<.93)continue;
  if(pathData.some(([u,v,w,h])=>Math.hypot((x-u)/w,(z-v)/h)<.99))continue;
  let r=R(.009,.049)*(R()<.13?1.58:1);
  block(scatter,x,terrain(x,z)+.1*r,z,r,r*R(.33,.81),r*R(.59,1.08),R(0,6),3,6,4,stoneC[Math.floor(R(0,6))])
 }
 scatter.done()
}
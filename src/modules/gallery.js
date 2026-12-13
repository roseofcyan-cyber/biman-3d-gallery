// S02. Boards, rafters and reed screens share the diagonal of the veranda.
function buildGallery(T,H){
  const hall=H.group('前廊'),screen=H.group('竹帘'),lamps=H.group('月星灯'),silk=H.group('绛穗');
  let parent=hall,seed=230438;
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const {sin,cos,PI}=Math,TAU=2*PI,ang=Math.atan2(1,1.19),span=Math.hypot(1,1.19);
  const V=(...v)=>new T.Vector3(...v),pt=(D,y,b)=>V(b-1.19*D,y,-D);
  function mat(color,name,rough=.78,metal=0,extra={}){
    const m=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});m.name=name;return m;
  }
  function put(g,m,pos,name=''){
    const o=new T.Mesh(g,m);o.name=name||m.name;
    if(pos)o.position.copy(pos);
    if(parent===lamps)o.userData.noShadow=true;
    o.castShadow=!o.userData.noShadow;o.receiveShadow=true;parent.add(o);return o;
  }
  function geo(P,I,A){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));
    if(A)g.setAttribute('color',new T.Float32BufferAttribute(A,3));
    g.setIndex(I);g.computeVertexNormals();return g;
  }
  function box(m,p,w,h,d,rotation=0){
    const o=put(new T.BoxGeometry(w,h,d),m,p);o.rotation.y=rotation;return o;
  }
  const cylinder=(m,a,b,r,n=6,r2=r)=>{
    const d=b.clone().sub(a);
    const o=put(new T.CylinderGeometry(r2,r,d.length(),n),m,a.clone().lerp(b,.5));
    o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;
  };
  function rope(m,points,r=.002,n=5,sections=14){
    return put(new T.TubeGeometry(new T.CatmullRomCurve3(points),sections,r,n),m);
  }
  // A fixed timber cut with differently phased pores on every face.
  const oak=(()=>{
    const c=document.createElement('canvas');c.width=2048;c.height=512;
    const a=c.getContext('2d');a.fillStyle='#daa779';a.fillRect(0,0,2048,512);
    for(let i=0;i<2400;i++){
      const y=rnd()*512,p=TAU*rnd(),x=rnd()*2200-175,l=25+2600*rnd()**4;
      a.strokeStyle=['#5628133a','#53261842','#f8d3977e','#683e2021','#ffeabb75'][i%5];
      a.lineWidth=.3+2*rnd()**4;a.beginPath();
      for(let j=0;j<=18;j++){
        const u=x+l*j/18,dist=y-176;
        const v=y+2*sin(.006*u+y*.013)+1.4*cos(.012*u+p)+dist*.64*Math.exp(-.000052*(u-774)**2-dist*dist*.0014);
        a.lineTo(u,v);
      }
      a.stroke();
    }
    for(let i=0;i<12;i++){
      a.strokeStyle=i%2?'#5927174b':'#a75a3349';a.lineWidth=1.6;
      a.beginPath();a.ellipse(774,176,10+8*i,1.4+2*i,0,0,TAU);a.stroke();
    }
    const t=new T.CanvasTexture(c);t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t;
  })();
  const timber=Array.from([0x9b715b,0xa27967,0xa57561,0xb78269,0xb58e78,0xc39479,0xc8a389,0x805848],(q,i)=>mat(q,'wood',i>=3&&i<7?.49:.81,0,{map:oak}));
  const black=mat(0x241717,'oldwood'),edge=mat(0x533629,'oldwood'),nail=mat(0x382823,'bronze',.5,.54);
  // A chamfer on the walking boards picks up the lamp light on each edge.
  const beams=new Map();
  function beam(m,p,l,h,d,a=-ang){
    const b=.004,dh=h*.5,dd=d*.5,key=[l,h,d].join('/');
    if(!beams.has(key)){
      const s=new T.Shape();
      const profile=[[dd-b,-dh],[dd,-dh+b],[dd,dh-b],[dd-b,dh],[-dd+b,dh],[-dd,dh-b],[-dd,-dh+b],[-dd+b,-dh]];
      profile.forEach(([u,v],i)=>i?s.lineTo(u,v):s.moveTo(u,v));
      s.closePath();const g=new T.ExtrudeGeometry(s,{depth:l,bevelEnabled:false,steps:1});
      g.translate(0,0,-l*.5);g.rotateY(PI/2);beams.set(key,g);
    }
    const g=beams.get(key).clone(),P=g.attributes.position,U=g.attributes.uv,off=rnd(),tex=rnd();
    for(let i=0;i<P.count;i++)U.setXY(i,off+.4*P.getX(i),tex+1.58*(P.getZ(i)+P.getY(i)));
    const o=put(g,m,p);o.rotation.y=a;return o;
  }
  const diag=(m,b,y,h,w,from=-1.9,to=6.23)=>beam(m,pt((from+to)/2,y,b),span*(to-from),h,w);
  const across=(m,D,y,b,l,h,w)=>beam(m,pt(D,y,b),l,h,w,PI/2-ang);
  const front=1.60;
  for(let i=0;i<15;i++){
    const b=front-span*(.086+i*.173);
    diag(timber[3+(i*3%4)],b,.29,.06,.1705);
    for(let D=-1.4;D<6.2;D+=.81){
      if(D-.11*i < -1.88)continue;
      const p=pt(D-.11*i,.321,b);
      cylinder(nail,p,p.clone().add(V(0,.002,0)),.004,7);
    }
  }
  diag(timber[1],1.543,.193,.15,.074);diag(timber[3],1.59,.267,.052,.033);
  diag(black,1.18,.091,.156,.133);
  for(let d=-1.1;d<=6.22;d+=.96){
    box(timber[2],pt(d,.147,1.33),.167,.33,.163,-ang);
    across(timber[1],d-.415,.169,.36,1.56,.153,.113);
  }
  for(const D of [-.56,5.87]){
    box(timber[0],pt(D,1.41,1.47),.177,2.24,.177,-ang);
    box(timber[2],pt(D,2.44,1.47),.27,.147,.29,-ang);
  }
  // Roof underside: longitudinal cedar planks, cross rafters, heavy member and tile drip.
  for(let i=0;i<19;i++)diag(timber[i%3],1.99-span*i*.172,2.718,.061,.171);
  for(let j=0;j<39;j++){
    const D=-1.48+j*.197;
    across(timber[j%3],D,2.635,.089,2.79,.109,.071);
    across(black,D,2.58,.089,2.8,.012,.049);
  }
  diag(timber[1],1.865,2.527,.148,.163);diag(timber[0],1.022,2.544,.131,.103);
  diag(timber[0],-.629,2.527,.162,.151);
  diag(timber[4],1.927,2.461,.027,.156);
  diag(black,2.178,2.759,.224,.092);
  const slate=mat(0x373538,'tile',.57);
  for(let i=0;i<53;i++){
    let D=-1.73+.15*i;
    const o=across(slate,D,2.994,1.15,1.54,.061,.23);
    o.rotation.order='YXZ';o.rotateZ(-.185);
    const c=pt(D,2.994,1.15);
    cylinder(slate,c.clone().add(V(-.482,.187,.574)),c.clone().add(V(.482,-.094,-.574)),.052,12);
  }
  for(const o of hall.children)if(o.position.y>2.3)o.position.y-=.21;
  // The outside wall follows the diagonal floor. Its returns meet the last shoji
  // on the left wing and close the walk behind the starting camera.
  const plaster=mat(0xd9c6a9,'stucco'),foundation=mat(0x625953,'rock');
  function wainscot(start,end,normal){
    const vec=end.clone().sub(start),l=vec.length(),rot=Math.atan2(-vec.z,vec.x);
    const at=(f,y,off)=>start.clone().addScaledVector(vec,f).addScaledVector(normal,off).add(V(0,y,0));
    const solid=(m,y,h,z,width)=>box(m,at(.5,y,z),l+.015,h,width,rot);
    solid(foundation,.152,.363,0,.18);
    solid(plaster,1.455,2.334,0,.129);
    solid(black,.701,.811,.081,.049);
    const count=Math.ceil(l/1.33);
    for(let j=0;j<count*8;j++){
      const f=(j+.5)/(count*8),o=box(timber[(j+1)%3],at(f,.719,.109),l/(count*8)-.004,.719,.025,rot);
      const a=o.geometry.attributes.uv;
      for(let i=0;i<a.count;i++)a.setXY(i,.7*a.getY(i)+j*.069,.35*a.getX(i)+j*.308);
    }
    for(let j=0;j<=count;j++){
      const f=j/count;
      box(edge,at(f,1.405,.108),.113,2.33,.12,rot);
      box(black,at(f,.384,.114),.144,.172,.148,rot);
      box(timber[2],at(f,2.318,.131),.185,.102,.167,rot);
      box(black,at(f,2.386,.13),.224,.042,.206,rot);
    }
    for(const [y,h,z,d,m] of [[.353,.089,.142,.082,black],[1.089,.062,.141,.072,edge],
      [1.13,.024,.143,.106,timber[2]],[2.097,.069,.109,.091,edge],[2.364,.155,.117,.123,black]]){
      beam(m,at(.5,y,z),l+.037,h,d,rot);
    }
    for(let j=0;j<count*11;j++)box(timber[j%3],at((j+.5)/(count*11),2.214,.096),.034,.186,.042,rot);
  }
  const near=pt(-1.834,0,-2.35),far=pt(6.182,0,-2.35);
  wainscot(near,far,V(1,0,-1.19).normalize());
  wainscot(far,V(-7.55,0,-6.182),V(0,0,1));
  wainscot(near,pt(-1.834,0,1.67),V(0,0,-1));
  parent=screen;
  const flax=mat(0x37231e,'screenTwine'),hem=mat(0x785534,'bamboo'),binding=mat(0x593c28,'bamboo');
  const reed=mat(0xffffff,'bamboo',.88,0,{vertexColors:true,side:T.DoubleSide});
  const b=1.79;
  // Hem slopes from the dim far corner to the raised end nearest the camera.
  const bottom=D=>1.526+(3.74-D)*.229+.014*sin(2*D-.21)+.012*sin(D*5.66);
  const rail=D=>Math.min(2.366,2.67-.185*D);
  const start=.38,last=3.87,rows=48,cuts=48,P=[],I=[],A=[];
  const yarn=D=>pt(D,bottom(D),b);
  // The lintel fills the wedge between ceiling joists and the head of the blind.
  const S=[],B=[];
  for(let j=0;j<=cuts;j++){
    const d=start+(last-start)*j/cuts,q=pt(d,rail(d),b+.034);
    S.push(q.x,q.y,q.z,q.x,2.40,q.z);
    if(j){const k=2*j;B.push(k-2,k,k-1,k-1,k,k+1)}
  }
  put(geo(S,B),mat(0x462c1e,'oldwood',.77,0,{side:T.DoubleSide}),null,'竹帘 · 额板');
  for(let j=0;j<4;j++){
    const pts=Array.from({length:28},(_,k)=>{const d=start+(last-start)*k/27;return pt(d,rail(d)+(2.40-rail(d))*j/4,b-.016)});
    rope(j===0?binding:edge,pts,j===0?.021:.008,8,32);
  }
  for(let i=0;i<rows;i++){
    let t=(i+.5)/rows,light=.48+.19*rnd();
    const tint=new T.Color([0xae7b45,0x9f6d3f,0x8f633d,0xbb8e57,0x83603e,0xd0a36c][i%6]);
    let off=.004*rnd(),prev=0;
    for(let j=0;j<=cuts;j++){
      const d=start+(last-start)*j/cuts;
      const h=(rail(d)-bottom(d))/rows,r=.5*h;
      const p=pt(d,bottom(d)+t*h*rows+.0014*sin(i*.03+j*.59),b+off);
      const q=P.length/3;
      for(let n=0;n<5;n++){
        const theta=TAU*n/5;
        P.push(p.x-r*cos(theta)*.88,p.y+r*.88*sin(theta),p.z+r*cos(theta));
        const v=light*(.87+.094*sin(i*1.62+j*.2)+.04*rnd());
        A.push(tint.r*v,tint.g*v,tint.b*v);
      }
      if(j)for(let n=0;n<5;n++){
        let m=(n+1)%5;I.push(prev+n,q+n,q+m,prev+n,q+m,prev+m);
      }
      prev=q;
    }
  }
  put(geo(P,I,A),reed,null,'竹帘 · 逐根篾条');
  for(let k=0;k<2;k++){
    const pts=Array.from({length:36},(_,i)=>yarn(start+(last-start)*i/35).add(V(0,k*.013,0)));
    rope(k?hem:binding,pts,.008,8,60);
  }
  for(let j=0;j<62;j++){
    const d=start+(last-start)*j/61;
    for(let s of [-1,1]){
      let q=pt(d,bottom(d),b-.016+s*.002);
      cylinder(j%5===0?binding:flax,q,pt(d,rail(d),b-.016+s*.002),j%5?.002:.004,4);
    }
  }
  for(let d of [start,last])cylinder(binding,pt(d,bottom(d)-.006,b),pt(d,rail(d),b),.013,9);
  // Face motifs are apertures in solid brass sheets. The paper behind them emits light.
  parent=lamps;
  const copper=mat(0x44302a,'bronze',.68,.63),gilt=mat(0x8c623b,'bronze',.67,.62);
  const casing=mat(0x180f14,'japannedIron',.89,.83),fillet=mat(0x422f21,'japannedIron',.85,.88);
  const panel=mat(0x74422c,'piercedMetal',.43,.49,{side:T.DoubleSide});
  const paper=mat(0xffd59e,'ceilingGlow',.85,0,{emissive:0xffad5d,emissiveIntensity:1.32,side:T.DoubleSide});
  const coords=H.ceilingLights=[V(-1.0123,2.1616,-2.0356),V(-1.6758,2.0978,-2.6813),V(-2.3895,1.9759,-3.3273)];
  function stencil(size,mode){
    const d=size/2,s=new T.Shape();
    s.moveTo(-d,-d);s.lineTo(d,-d);s.lineTo(d,d);s.lineTo(-d,d);s.closePath();
    const hole=new T.Path(),r=d*(mode==='petals'?.875:.71);
    if(mode==='moon'){
      hole.moveTo(.51*r,.86*r);hole.bezierCurveTo(-.11*r,1.21*r,-r,.79*r,-r,0);
      hole.bezierCurveTo(-r,-.8*r,-.1*r,-1.21*r,.56*r,-.81*r);
      hole.bezierCurveTo(-.29*r,-.86*r,-.64*r,.48*r,.51*r,.86*r);
    }else if(mode==='star'){
      for(let j=0;j<10;j++){
        let a=TAU*j/10+PI/2,w=j%2?.425*r:r;
        if(!j)hole.moveTo(w*cos(a),w*sin(a));else hole.lineTo(w*cos(a),w*sin(a));
      }
    }else if(mode==='sun')hole.absarc(0,0,r,0,TAU,false);
    else{
      for(let i=0;i<12;i++){
        let petal=new T.Path(),a=TAU*i/12,b=TAU*(i+.5)/12;
        petal.moveTo(.23*r*cos(a),.23*r*sin(a));
        petal.lineTo(r*cos(a),r*sin(a));petal.lineTo(r*cos(b),r*sin(b));
        petal.lineTo(.23*r*cos(b),.23*r*sin(b));petal.closePath();s.holes.push(petal);
      }
      hole.absarc(0,0,r*.145,0,TAU,false);
    }
    hole.closePath();s.holes.push(hole);
    return new T.ExtrudeGeometry(s,{depth:mode==='petals'?.0006:.0015,bevelEnabled:false,steps:1,curveSegments:13});
  }
  for(let i=0;i<3;i++){
    const p=coords[i],size=[.123,.093,.077][i],R=.5*size,rot=1.03;
    const local=(x,y,z)=>p.clone().add(V(x*cos(rot)+z*sin(rot),y,z*cos(rot)-x*sin(rot)));
    const top=V(p.x,2.357,p.z);
    cylinder(copper,p,top,.0044,8);
    cylinder(black,top,top.clone().add(V(0,.039,0)),.034,12);
    cylinder(copper,top,top.clone().add(V(0,.145,0)),.019,10);
    for(let j=0;j<5;j++){
      let y=R+.043+j*.016;
      put(new T.TorusGeometry(.009,.0018,5,12),gilt,local(0,y,0)).rotation.y=j%2*PI/2;
    }
    box(paper,p,size-.002,size-.002,size-.002,rot);
    for(let j=0;j<4;j++){
      const a=rot+PI*j/2;
      let q=p.clone().add(V(sin(a)*R,0,cos(a)*R));
      const mode=(j%2===1)?'sun':(i===1?'star':'moon');
      put(stencil(size,mode),panel,q).rotation.y=a;
    }
    put(stencil(size,'petals'),panel,local(0,-R,0)).rotation.set(PI*.5,rot,0,'YXZ');
    for(let u of [-1,1]){
      if(u===1){
        box(casing,local(0,R+.006,0),size+.027,.01,size+.027,rot);
        box(fillet,local(0,R+.001,0),size+.018,.005,size+.018,rot);
        box(fillet,local(0,R+.012,0),size+.022,.003,size+.022,rot);
      }else{
        for(let s of [-1,1]){
          box(casing,local(0,-R-.004,s*(R+.001)),size+.028,.012,.013,rot);
          box(casing,local(s*(R+.001),-R-.004,0),.013,.012,size+.028,rot);
          box(fillet,local(s*R,-R-.012,0),.005,.003,size+.02,rot);
          box(fillet,local(0,-R-.012,s*R),size+.02,.003,.005,rot);
        }
      }
      for(let w of [-1,1])box(casing,local(R*u,0,R*w),.014,size+.04,.014,rot);
    }
    cylinder(copper,local(0,R+.012,0),local(0,R+.041,0),.044,8,.016);
    cylinder(gilt,local(0,R+.04,0),local(0,R+.055,0),.016,9,.006);
  }
  parent=silk;
  const red=mat(0x952e21,'ribbon',.67),rim=mat(0xd88754,'bronze',.43,.37);
  const thread=mat(0xffffff,'ribbon',.75,0,{vertexColors:true,side:T.DoubleSide});
  const strands=[],Q=[],F=[],K=[];
  // Solve for each ring on the oblique rail at the exact reference camera.
  function projectBack(u,v,b){
    const s=(u-384)/500,f=(166-v)/505;
    const w=b/(1.19*(1+.0995*f)/.995+s);
    return V(s*w,1.6+f*w,-w*(1+.0995*f)/.995);
  }
  const ties=[[24,139,211],[33,136,214],[42,133,200],[53,128,212],[65,121,204],[78,115,203],[95,104,180],[119,93,196],[143,79,186],[183,62,187],[226,40,175],[294,7,161],[384,-30,140],[492,-60,110]];
  const tones=[0x922d23,0xd97053,0xb83d2a,0xca462d,0x9c2925,0xe3865d,0x963329,0xb84932];
  for(let k=0;k<ties.length;k++){
    const [u,v,vy]=ties[k],p=projectBack(u,v,1.742),e=projectBack(u,vy,1.742);
    const L=p.y-e.y;
    const shift=(k===13?-.013:k>9?-.031:-.035);
    const top=V(p.x,rail(-p.z),p.z);
    cylinder(red,p,top,.005,6);
    cylinder(gilt,p.clone().add(V(0,.023,0)),p.clone().add(V(0,.052,0)),.0083,8);
    const ring=put(new T.TorusGeometry(.024,.0038,7,23),copper,p);
    ring.rotation.y=.17*sin(5*k)-.29;ring.scale.y=1.30;
    for(let j=0;j<4;j++){
      const q=p.clone().add(V(0,-.023-j*.0063,0));
      cylinder(j%2?rim:red,q,q.clone().add(V(0,-.0065,0)),.0107-j*.0006,9);
    }
    for(let j=0;j<8;j++){
      const strand={n:Q.length/3,len:L*(.875+rnd()*.124),p,shift,phase:rnd()*TAU,drift:rnd()*.024-.012,w:.0013+rnd()*.0015};
      strands.push(strand);const c=new T.Color(tones[j]);
      for(let i=0;i<=25;i++){
        const l=Q.length/3;
        for(let a=0;a<2;a++){
          Q.push(0,0,0);const v=.83+.19*a+.11*cos(i+j*5);
          K.push(c.r*v,c.g*v,c.b*v);
        }
        if(i)F.push(l-2,l-1,l,l,l-1,l+1);
      }
    }
  }
  const g=geo(Q,F,K),hanging=put(g,thread,null,'垂穗 · 分丝');
  hanging.userData.dynamic=true;hanging.frustumCulled=false;
  const pos=g.attributes.position;pos.setUsage(T.DynamicDrawUsage);
  function flutter(t){
    for(const f of strands){
      const {n,p,phase,len,shift,drift,w}=f;
      const wind=.012*sin(t*1.18+p.x*1.65)+.008*cos(2.05*t+p.z*1.42);
      for(let j=0;j<=25;j++){
        const q=j/25,s=sin(phase),tip=q*q,tw=phase+q*3+.12*sin(t+q*3);
        let x=p.x+tip*(shift+wind)+drift*q+.006*s+.005*q*sin(t*1.9+tw+q*3);
        let y=p.y-.042-(len-.042)*q+.003*tip*sin(t+phase);
        let z=p.z+.005*cos(phase)+q*(.005*sin(t+phase)+.01*cos(t+q*4+p.z));
        const width=w*(1-.56*q**8),dx=width*cos(tw),dz=width*sin(tw);
        pos.setXYZ(n+j*2,x-dx,y,z-dz);pos.setXYZ(n+j*2+1,x+dx,y,z+dz);
      }
    }
    pos.needsUpdate=true;g.computeVertexNormals();
  }
  flutter(0);H.motion.push(flutter);
  return hall;
}

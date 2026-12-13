// Courtyard of the inn. All silhouettes, including the distant canopy,
// are closed branches or curved solid-colour geometry. No cutout cards.
function buildTrees(T,H){
  const front=H.group('前景树'),back=H.group('远林'),garden=H.group('花丛');
  const V=(x,y,z)=>new T.Vector3(x,y,z),Y=V(0,1,0),X=V(1,0,0);
  const {sin,cos,PI,sqrt}=Math,tau=2*PI;
  let seed=294610;
  function r(lo=0,hi=1){
    seed=Math.imul(1664525,seed)+1013904223>>>0;
    return lo+(hi-lo)*seed/4294967296;
  }
  const polar=(a,r,y)=>V(cos(a)*r,y,sin(a)*r);
  const near=(x,y,z)=>V((x-384)*(5.4-z)/540,1.6+(221-y)*(5.4-z)/540,z);
  const palettes=[
    [0x3d5928,0x586d30,0x486435,0x577536,0x59753f,0x738647,0x334f27],
    [0x2f5333,0x436846,0x3e5d2b,0x627c3b,0x415e29,0x607337,0x526736],
    [0x476926,0x517033,0x789448,0x738830,0x577d24,0x3d6122,0x749237],
    [0xc76a91,0xf18fb5,0xd06492,0xf6b6d6,0xffcede,0xb95c7f]
  ].map(row=>row.map(v=>new T.Color(v)));
  const colour=id=>palettes[id][r(0,palettes[id].length)|0];
  const wood=[0x705943,0x695943,0x84705b,0x675747,0x69604e,0x4a4034].map(v=>new T.Color(v));
  const bark=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
  const leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const bloom=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83});
  bark.name='bark';leaf.name='leaf';bloom.name='blossom';
  function bucket(parent,material,label){
    const p=[],c=[],i=[];
    return {
      add(v,col,l=1){p.push(v.x,v.y,v.z);c.push(col.r*l,col.g*l,col.b*l);return p.length/3-1},
      face(...v){i.push(...v)},
      close(){
        if(i.length===0)return;
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(p,3));
        g.setAttribute('color',new T.Float32BufferAttribute(c,3));
        g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere();
        const m=new T.Mesh(g,material);
        m.name=label;m.receiveShadow=true;m.castShadow=true;parent.add(m);
      }
    }
  }
  let trunks,foliage;
  function stage(root,title){
    trunks=bucket(root,bark,title+' · 枝干');
    foliage=bucket(root,leaf,title+' · 叶片');
  }
  // Swept rings with parallel transport, root flare, taper and longitudinal grain.
  function bough(points,rad,end,n,kind=0){
    const curve=new T.CatmullRomCurve3(points);
    const count=(points.length-1)*(n>=10?4:n>=7?2:1);
    const ring=Array.from({length:n},()=>[r(.84,1.11),r(.54,1.25),r(0,tau)]);
    let perp=null,first,previous;
    const base=wood[kind];
    for(let j=0;j<=count;j++){
      const f=j/count,q=curve.getPoint(f),dir=curve.getTangent(f);
      if(!perp)perp=(Math.abs(dir.y)>.90?X:Y).clone().cross(dir);
      perp.addScaledVector(dir,-perp.dot(dir)).normalize();
      const tangent=dir.clone().cross(perp);
      const radius=(end+(rad-end)*Math.pow(1-f,.83))*(1+.12*Math.exp(-f*12));
      let start;
      for(let k=0;k<n;k++){
        const [factor,shade,phase]=ring[k];
        const a=tau*k/n+.208*sin(f*2.6)+phase*.017;
        const w=radius*factor*(1+.046*sin(phase+f*24));
        const pos=q.clone().addScaledVector(perp,w*cos(a)).addScaledVector(tangent,w*sin(a));
        const z=trunks.add(pos,base,shade*r(.78,1.18)*(.85+.15*f));
        if(k===0)start=z;
      }
      if(j===0)first=start;
      else for(let k=0;k<n;k++){
        const l=(k+1)%n;trunks.face(previous+k,previous+l,start+k,previous+l,start+l,start+k);
      }
      previous=start;
    }
    for(let k=2;k<n;k++)trunks.face(first,first+k,first+k-1,previous,previous+k-1,previous+k);
    return curve;
  }
  // A central ridge, twisted margins and a downturned tip. Width and tilt vary
  // from shoot to shoot so gaps in the crown survive the low-angle tracking shot.
  function blade(a,heading,len,palette,lum,simple=false){
    const v=heading.clone().normalize(),side=v.clone().cross(Math.abs(v.y)>.97?X:Y).normalize();
    side.applyAxisAngle(v,r(-1.14,1.14));
    const up=side.clone().cross(v).normalize();
    const w=len*r(.183,.36),bend=r(.055,.24)*len;
    const col=colour(palette),light=lum*r(.64,1.30);
    const b=foliage.add(a,col,.52*light);
    const tip=a.clone().addScaledVector(v,len).addScaledVector(Y,-bend*.76);
    if(simple){
      const m=a.clone().addScaledVector(v,len*.46),t=foliage.add(tip,col,light);
      const l=foliage.add(m.clone().addScaledVector(side,-w),col,light*.84);
      const h=foliage.add(m.clone().addScaledVector(up,bend*.77),col,light*1.21);
      const z=foliage.add(m.addScaledVector(side,w),col,light*.92);
      foliage.face(b,l,h,b,h,z,l,t,h,h,t,z);return;
    }
    let last;
    for(let j=0;j<2;j++){
      const f=j?.68:.31,m=a.clone().addScaledVector(v,len*f);
      const half=w*(j?.77:1);
      side.applyAxisAngle(v,r(-.25,.25));
      const l=foliage.add(m.clone().addScaledVector(side,-half),col,light*(j?1:.77));
      const h=foliage.add(m.clone().addScaledVector(up,bend*(j?.55:.65)),col,light*(j?1.45:1.1));
      const z=foliage.add(m.addScaledVector(side,half),col,.88*light);
      if(!j)foliage.face(b,l,h,b,h,z);
      else foliage.face(last,l,h,last,h,last+1,last+1,h,z,last+1,z,last+2);
      last=l;
    }
    const t=foliage.add(tip,col,light*1.18);foliage.face(last,t,last+1,last+1,t,last+2);
  }
  function shoot(a,b,number,size,palette=0,light=1){
    const mid=a.clone().lerp(b,.61).add(polar(r(0,tau),size*.38,size*.52));
    const line=bough([a,mid,b],size*.047,.0008,4,1);
    const phase=r(0,tau);
    for(let i=0;i<number;i++){
      const p=(i+r(.32,.88))/number;
      const q=line.getPoint(p),v=polar(phase+i*2.39996,1,r(-.53,.55));
      v.addScaledVector(line.getTangent(p),.55);
      blade(q,v,size*r(.6,1.31),palette,light*(.72+.38*p),palette===1);
    }
  }
  stage(front,'庭木');
  // Painted frame coordinates are used only to place the principal forks.
  // Offsets in depth make leaves and limbs separate in parallax.
  function limb(z,path,r0,r1,n,c=1){
    return bough(path.map(([x,y,k=0])=>near(x,y,z+k)),r0,r1,n,c);
  }
  const L=1.88,B=1.77,C=1.86,D=1.49;
  const left=limb(L,[[117,489],[108,429],[89,368],[78,305],[81,268],[76,242],[62,169],[46,118],[39,74],[15,16],[-11,-26]],.042,.009,14,2);
  const centre=limb(B,[[126,475],[112,416],[100,347],[97,282],[93,226],[81,166],[67,119],[74,67],[96,6],[118,-65]],.029,.005,12,1);
  const right=limb(C,[[133,486],[132,427],[129,364],[128,287],[125,265],[130,214],[138,163],[155,117],[169,68],[203,11],[206,-62]],.031,.006,12,2);
  const east=limb(D,[[768,478],[752,398],[741,285],[746,241],[738,203],[731,157],[706,103],[680,52],[650,-7],[624,-58]],.059,.014,14,1);
  // Lateral scaffolds grow directly from a trunk; the raised eastern limb
  // clears the small shrine. Slender ends continue out of frame.
  function fork(parent,t,pts,thickness,n=7){
    const a=parent.getPoint(t);
    const points=pts.map(([x,y,d])=>near(x,y,d));
    return bough([a,...points],thickness,.003,n,0);
  }
  const crowns=[
    [left,.60,1],[centre,.58,.86],[right,.56,1],[east,.58,1.26],
    [fork(left,.52,[[88,179,1.82],[95,120,1.79],[104,52,1.85],[88,-15,1.96]],.020),.28,1],
    [fork(centre,.51,[[76,181,1.88],[43,154,2.02],[-10,139,2.12]],.017),.08,1.13],
    [fork(centre,.62,[[100,123,1.59],[151,96,1.51],[167,43,1.49]],.013),.23,1.11],
    [fork(right,.54,[[121,153,1.9],[123,123,1.97],[142,73,2.04],[123,-4,2.07]],.014),.12,.86],
    [fork(right,.62,[[168,128,1.76],[194,93,1.69],[225,33,1.64],[235,-11,1.61]],.011),.24,.79],
    [fork(left,.74,[[16,71,1.97],[4,26,1.96],[-42,-4,2.14]],.015),.02,1.14],
    [fork(east,.48,[[686,140,1.48],[628,108,1.35],[598,88,1.24],[530,69,1.01]],.024,8),.20,1.17],
    [fork(east,.50,[[749,126,1.58],[738,76,1.86],[734,21,1.98],[779,-41,2.03]],.030,8),.22,1.13],
    [fork(east,.71,[[610,28,1.36],[559,21,1.39],[485,15,1.41],[415,39,1.37],[378,52,1.58]],.027,8),.03,1.13],
    [fork(east,.82,[[544,-8,1.18],[500,-17,1.19],[428,-4,1.30],[339,-13,1.25]],.021),.01,1.05]
  ];
  for(const [root,low,scale] of crowns){
    for(let i=0;i<14;i++){
      const u=low+(1-low)*(i+.4)/14;
      const a=root.getPoint(u),ang=i*2.39996+r(-.6,.6);
      const end=a.clone().add(polar(ang,r(.09,.36)*scale,r(.015,.30)));
      const mid=a.clone().lerp(end,.51).add(polar(ang+1.1,.043,.02));
      const line=bough([a,mid,end],.006,.0018,5,1);
      for(let j=0;j<4;j++){
        const p=line.getPoint(.19+.26*j);
        const b=p.clone().add(polar(ang+j*2.399,r(.095,.24)*scale,r(-.105,.18)));
        shoot(p,b,8,.074*scale,0,.85+.16*sin(ang));
      }
    }
  }
  trunks.close();foliage.close();
  stage(garden,'门侧花木');
  const petals=bucket(garden,bloom,'门侧 · 粉白小花');
  function flower(p,v,sz){
    const q=colour(3),w=v.clone().cross(X).normalize(),pink=r(.79,1.24);
    const center=petals.add(p,q,pink*.47);
    const yellow=new T.Color(0xffcc6b);
    const stigma=petals.add(p.clone().addScaledVector(v,sz*.58),yellow,1.2);
    for(let i=0;i<5;i++){
      const dir=w.clone().applyAxisAngle(v,tau*i/5),t=v.clone().cross(dir);
      const end=p.clone().addScaledVector(dir,sz*r(.83,1.13)).addScaledVector(v,.42*sz);
      const a=petals.add(end.clone().addScaledVector(t,sz*.36),q,pink*.95);
      const b=petals.add(end.clone().addScaledVector(dir,.13*sz).addScaledVector(v,.12*sz),q,pink*1.13);
      const c=petals.add(end.addScaledVector(t,-sz*.36),q,pink*.86);
      const d=petals.add(p.clone().addScaledVector(dir,.19*sz).addScaledVector(v,.23*sz),yellow,.88);
      petals.face(center,a,b,center,b,c,center,d,stigma);
    }
  }
  for(let j=0;j<41;j++){
    const ang=j*2.39996,rad=sqrt((j+.12)/41);
    const start=V(1.25,-.018,.68).add(polar(ang,.097*rad,0));
    const top=V(1.25,.14,.68).add(polar(ang,.396*rad,.453*sqrt(1-rad*rad)));
    const stem=bough([start,start.clone().lerp(top,.48).add(polar(ang,.053,.05)),top],.012,.003,5,1);
    for(let k=0;k<11;k++){
      const f=.33+.064*k;
      const p=stem.getPoint(f),a=ang+k*2.39996;
      const b=p.clone().add(polar(a,r(.044,.116),r(.047,.139)));
      shoot(p,b,8,.054,2,r(.74,1.13));
      if(k>3&&r()<.61)flower(b,polar(a,.73,r(.36,1.04)).normalize(),r(.015,.031));
    }
  }
  trunks.close();foliage.close();petals.close();
  stage(back,'林间');
  const track=z=>-.22+.16*z-.055*z*z;
  // The gate hides the crowns of most of the timber. Keep lower foliage
  // densely layered along the distant bend, with a clear strip of road.
  for(let j=0;j<55;j++){
    const z=r(-15,-3.3),side=j%2?1:-1;
    let x=track(z)+side*r(1.02,4.85);
    if(z<-8.1)x=track(z)+r(1.4,9.8);
    if(x<-8.5||x>6.5){x=track(z)+1.88+r(.3,3.67)}
    const a=V(x,-.15,z),h=r(4.5,9),lean=polar(r(0,tau),r(.09,1.04),0);
    const p=a.clone().addScaledVector(lean,.15);p.y=h*.31;
    const q=a.clone().addScaledVector(lean,.55);q.y=h*.64;
    const top=a.clone().add(lean);top.y=h;
    const tree=bough([a,p,q,top],r(.11,.29),.031,8,5);
    for(let k=0;k<6;k++){
      const start=tree.getPoint(.23+k*.113);
      const ang=k*2.39996+z;
      const b=start.clone().add(polar(ang,r(.55,1.58),r(.28,1.67)));
      const line=bough([start,start.clone().lerp(b,.53).addScaledVector(Y,.17),b],.057,.009,5,4);
      for(let n=0;n<5;n++){
        const f=line.getPoint(.28+n*.176);
        shoot(f,f.clone().add(polar(n*2.39+ang,r(.36,.54),r(-.15,.44))),8,.17,1,.87);
      }
    }
  }
  for(let i=0;i<114;i++){
    const z=r(-14,-3.2),x=track(z)+(z<-7.7?r(1.16,8.61):(i%2?1:-1)*r(1.28,4.03));
    const a=V(x,-.04,z);
    const h=r(.26,1.16);
    for(let k=0;k<9;k++){
      const b=a.clone().add(polar(k*2.39996,r(.16,.52),h*r(.54,1.05)));
      shoot(a,b,9,.139,1,r(.54,1.13));
    }
  }
  // Side groves continue behind the wall and fence when the gate is seen obliquely.
  for(let j=0;j<31;j++){
    const z=r(-6.5,-1.2),side=j%2?1:-1;
    const x=side>0?r(1.8,5.65):r(-6.75,-4.4);
    if(Math.abs(x-track(z))<1.25)continue;
    const a=V(x,-.095,z),t=a.clone().add(polar(j*2.41,r(.035,.52),r(4.6,8.5)));
    const curve=bough([a,a.clone().lerp(t,.52).add(polar(j*1.8,.105,.23)),t],r(.054,.183),.029,8,5);
    for(let i=0;i<8;i++){
       const p=curve.getPoint(r(.22,.7)),q=p.clone().add(polar(j+2.4*i,r(.41,1.1),r(.12,.6)));
       const b=bough([p,p.clone().lerp(q,.5).addScaledVector(Y,.16),q],.035,.004,5,3);
       for(let k=0;k<3;k++){
          const v=b.getPoint(.62+.19*k);shoot(v,v.clone().add(polar(k*2.46+i,.43,r(-.11,.35))),8,.15,1,r(.52,1));
       }
    }
  }
  trunks.close();foliage.close();
}
// The moonlit courtyard. Branches, pleated fans and the pinnae of each fern
// are built in world space, including the shaded sides facing away from the lens.
function buildLeaves(T,H){
  const trees=H.group('中庭 · 三庭树'),palms=H.group('棕竹与阔叶灌丛'),low=H.group('蕨丛与苔草');
  const V=(x,y,z)=>new T.Vector3(x,y,z),Y=V(0,1,0),X=V(1,0,0);
  const {sin,cos,PI,sqrt}=Math,tau=2*PI;
  let seed=58319;
  function r(lo=0,hi=1){
    seed=Math.imul(1664525,seed)+1013904223>>>0;
    return lo+(hi-lo)*seed/4294967296;
  }
  const polar=(a,r,y)=>V(cos(a)*r,y,sin(a)*r);
  function near(x,y,d){
    const pitch=(y-216)/500,dy=d*(pitch+.1)/(1-pitch*.1);
    return V((x-384)*(.995*d+.0995*dy)/500,1.6-dy,-d);
  }
  const palettes=[
    [0x3d5928,0x586d30,0x486435,0x577536,0x59753f,0x738647,0x334f27],
    [0x2f5333,0x436846,0x3e5d2b,0x627c3b,0x415e29,0x607337,0x526736],
    [0x476926,0x517033,0x789448,0x738830,0x577d24,0x3d6122,0x749237],
    [0x6a8e3b,0x689243,0x407637,0x517c2f,0x5e8b44,0x85a348]
  ].map(row=>row.map(v=>new T.Color(v)));
  const colour=id=>palettes[id][r(0,palettes[id].length)|0];
  const wood=[0x705943,0x695943,0x84705b,0x675747,0x69604e,0x4a4034].map(v=>new T.Color(v));
  const bark=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
  const leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const fern=leaf.clone(),grass=leaf.clone();
  bark.name='bark';leaf.name='leaf';fern.name='fern';grass.name='grass';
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
    const base=typeof kind==="number"?wood[kind]:kind;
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
  stage(trees,'庭树');
  function trunk(x,d,pts,width,kind){
    const line=bough([V(x,-.047,-d),...pts.map(([u,v,k=0])=>near(u,v,d+k))],width,.008,15,kind);
    for(let j=0;j<6;j++){
      const a=j*tau/6+r(-.21,.21),p=V(x,0,-d);
      bough([line.getPoint(.056),p.clone().add(polar(a,.091,.032)),p.clone().add(polar(a,r(.18,.29),-.026))],width*.53,.006,7,kind);
    }
    return line;
  }
  const a=trunk(.62,4.1,[[458,291],[462,265],[466,226],[464,182],[466,131],[470,94],[475,63],[494,20],[510,-40]],.081,1);
  const b=trunk(-1.185,5.22,[[278,278],[281,236],[269,216],[271,192],[283,170],[276,149],[287,129],[280,99],[264,73],[267,29]],.067,2);
  const c=trunk(-.23,4.89,[[361,281],[366,252],[361,221],[365,197],[369,168],[363,137],[357,108],[344,69],[330,20]],.065,0);
  function fork(parent,t,pts,base=.028){
    const root=parent.getPoint(t);
    return bough([root,...pts.map(p=>near(...p))],base,.0036,8,1);
  }
  const b1=fork(b,.44,[[258,173,5.20],[249,149,5.12],[228,135,5.09]],.029);
  const b2=fork(b,.60,[[304,143,5.1],[319,120,5.05],[315,87,5.1]],.027);
  const b3=fork(b,.32,[[291,194,5.06],[302,184,4.98],[323,171,4.97]],.015);
  const c1=fork(c,.34,[[341,198,4.71],[329,174,4.63],[331,136,4.54]],.032);
  const c2=fork(c,.57,[[384,138,4.81],[402,109,4.65],[421,73,4.6],[437,22,4.72]],.036);
  const c3=fork(c,.68,[[339,135,4.97],[311,120,4.84],[286,111,4.84]],.021);
  const c4=fork(c,.40,[[385,186,4.6],[414,180,4.48],[436,174,4.27]],.012);
  const a1=fork(a,.67,[[451,64,4.1],[420,32,4.08],[391,10,4.04]],.037);
  const a2=fork(a,.72,[[479,59,4.1],[512,9,3.99],[545,-3,3.98]],.023);
  const a3=fork(a,.66,[[473,72,4.02],[486,43,4.04],[484,14,4.19]],.020);
  // Crown masses are made from individual shoots radiating from each fork.
  // Keep the characteristic slit of light between the far maple and the main stem.
  function crown(parent,t,rho,height,n,scale,shade=1){
    const orient=r(0,tau);
    for(let j=0;j<n;j++){
      const a=orient+j*2.39996;
      const u=Math.max(.04,Math.min(.99,t+r(-.057,.057)));
      const root=parent.getPoint(u),w=rho*sqrt((j+1)/n);
      const end=root.clone().add(polar(a,w,height*r(-.12,.91)-.15*w));
      const mid=root.clone().lerp(end,.5).add(polar(a+.7,w*.28,.064));
      const twig=bough([root,mid,end],.0068,.0015,5,1);
      for(let k=0;k<5;k++){
        const p=twig.getPoint(.19+.20*k);
        const tip=p.clone().add(polar(a+2.4*k,r(.10,.235)*scale,r(-.06,.118)*scale));
        shoot(p,tip,8,.071*scale,0,shade*(.73+.36*k/4));
      }
    }
  }
  for(const args of [
    [b1,.88,.37,.22,17,1],[b1,.43,.27,.15,10,.87],[b2,.89,.43,.25,23,1.1],
    [b3,.77,.24,.14,11,.78],[b,.93,.46,.28,18,1],[b,.69,.34,.2,16,.97],
    [c1,.89,.39,.19,19,.95],[c2,.47,.42,.19,22,1],[c2,.83,.38,.19,21,1],
    [c3,.77,.34,.19,22,1.1],[c,.57,.46,.19,19,1.14],[c,.87,.44,.26,20,1],
    [c4,.66,.26,.108,12,.74],[c4,.91,.19,.08,9,.7],[c,.43,.25,.09,11,.84],
    [a1,.49,.35,.17,19,1.1],[a1,.94,.38,.28,13,1.13],[a3,.83,.33,.24,17,1.15],
    [a2,.68,.31,.21,15,1.07],[a,.92,.51,.21,16,1.15]
  ])crown(...args);
  trunks.close();foliage.close();
  stage(palms,'庭院');
  const cane=new T.Color(0x526638),stemCol=new T.Color(0x729047);
  // Pleats share their heel at the petiole. Each long segment bends out of its
  // neighbours, preserving the negative space between fingers of a fan palm.
  function fan(origin,distance,z0,pitch,span,slant,scale){
    const hand=near(origin[0],origin[1],distance+z0);
    const lobes=Math.floor(r(8,13)),hue=colour(1);
    const yaw=Math.atan2(hand.x,-hand.z)+.35*sin(pitch*2.2);
    const side=polar(yaw,1,0),depth=polar(yaw+PI*.5,1,0);
    const tilt=.36+.32*sin(pitch);
    for(let j=0;j<lobes;j++){
      const m=(j/(lobes-1)-.5)*2;
      const angle=.47*cos(pitch)+span*m*.89+r(-.055,.055);
      const length=scale*r(.89,1.13)*(1-.15*m*m);
      const along=side.clone().multiplyScalar(sin(angle)).addScaledVector(depth,tilt*cos(angle));
      const across=side.clone().multiplyScalar(cos(angle)).addScaledVector(depth,-tilt*sin(angle)).addScaledVector(Y,.64*sin(angle));
      const maxW=length*span*.37/lobes;
      const dip=length*r(.50,.89)*(.46+.54*cos(angle)),curve=length*r(-.064,.072);
      const baseLum=r(.49,.88);
      let last;
      for(let i=0;i<=7;i++){
        const u=i/7;
        const w=maxW*(.012+Math.pow(sin(u*PI),1.12)*(1.24-.60*u))*r(.91,1.08);
        const center=hand.clone().addScaledVector(along,length*(u-.09*u*u)).addScaledVector(side,u*u*curve);
        center.y+=length*u*(.10+slant*m)-u*(.48+.52*u)*dip;
        const v=foliage.add(center.clone().addScaledVector(across,-w),hue,baseLum*(.49+.33*u));
        foliage.add(center.clone().addScaledVector(Y,w*.55).addScaledVector(depth,w*.52),hue,baseLum*(1.14+.36*u));
        foliage.add(center.clone().addScaledVector(across,w),hue,baseLum*(.77+.36*u));
        if(i)foliage.face(last,v,v+1,last,v+1,last+1,last+1,v+1,v+2,last+1,v+2,last+2);
        last=v;
      }
    }
    return hand;
  }
  function caneTree(x,d,points,width,leaves){
    const trunk=bough([V(x,-.025,-d),...points.map(([u,v,z=0])=>near(u,v,d+z))],width,width*.51,9,cane);
    for(const [time,u,v,z,heading,arc,tilt,length] of leaves){
      const a=trunk.getPoint(time),b=fan([u,v],d,z,heading,arc,tilt,length);
      const m=a.clone().lerp(b,.55);m.y+=.050;
      bough([a,m,b],.009,.004,5,cane);
    }
  }
  caneTree(2.02,3.5,[[697,264],[690,211],[681,140],[676,83]],.021,[
    [.97,669,52,-.03,.55,1.35,.09,.60],[.89,624,60,.11,2.33,1.20,-.18,.52],
    [.77,651,91,.12,1.72,1.34,.04,.63],[.73,701,101,.11,-.23,1.09,-.17,.50],
    [.58,633,156,-.15,2.39,1.08,.06,.56],[.52,713,154,-.18,.98,1.36,-.04,.60],
    [.43,660,193,.01,2.72,.99,-.21,.51],[.31,647,237,.05,2.54,.83,.22,.37]
  ]);
  caneTree(2.25,3.31,[[721,288],[713,226],[725,139]],.014,[
    [.92,721,105,-.01,.45,1.18,.19,.44],[.63,727,195,.03,-.27,1.52,.18,.40],
    [.46,703,227,.12,2.54,1.5,.15,.3],[.19,680,302,-.11,2.74,1.21,.08,.34]
  ]);
  // The low shrubs stand behind the stone lantern and the bronze frog.
  function shrub(x,d,radius,h,number,leafSize,tone=1,palette=2){
    const root=V(x,-.047,-d);
    for(let k=0;k<number;k++){
      const phi=k*2.4,w=radius*r(.34,1);
      const tip=root.clone().add(polar(phi,w,h*r(.65,1.07)));
      const mid=root.clone().lerp(tip,.58).add(polar(phi+2,.11*radius,.018));
      const stem=bough([root,mid,tip],.011,.0024,5,cane);
      for(let j=0;j<7;j++){
        const slot=stem.getPoint(.32+j*.11);
        const a=phi+j*2.39996;
        const branch=slot.clone().add(polar(a,radius*r(.18,.51),h*r(.036,.104)));
        shoot(slot,branch,6,leafSize,palette,tone*r(.75,1.21));
      }
    }
  }
  shrub(1.034,4.26,.31,1.53,10,.136);
  shrub(-2.91,5.51,.245,1.21,9,.115);
  shrub(-1.45,5.4,.31,.68,10,.122);
  shrub(.61,3.92,.38,.43,8,.111);
  shrub(-1.38,4.51,.38,.24,8,.077);
  shrub(-.62,5.10,.31,.19,6,.060);
  shrub(1.88,3.49,.33,.21,7,.066);
  const groundSeed=seed;
  // Dark layers behind the two lamps. Keep the gap between the lit chambers.
  shrub(-2.88,5.62,.29,1.66,10,.107,.51,0);
  shrub(-2.48,5.63,.27,1.51,9,.10,.55,0);
  shrub(-1.70,5.70,.31,1.87,13,.117,.47,0);
  shrub(-1.51,5.29,.30,1.23,10,.098,.62,0);
  shrub(-1.37,5.61,.27,1.56,9,.109,.52,0);
  shrub(-1.77,5.16,.24,.77,7,.104,.61,0);
  shrub(-1.92,5.36,.26,.52,7,.082,.63,0);
  shrub(2.32,3.59,.245,.982,4,.09,.67,0);
  shrub(1.51,4.09,.25,.54,5,.08,.77,0);
  seed=groundSeed;
  trunks.close();foliage.close();
  const fronds=bucket(low,fern,'地被 · 蕨羽');
  const sedge=bucket(low,grass,'地被 · 苔草');
  // Alternating paired pinnae and a raised rachis, each leaf folded down
  // either side of a pale midrib. The silhouette narrows toward both ends.
  function frond(origin,angle,size,slope,count){
    const v=polar(angle,1,0),w=polar(angle+PI/2,1,0);
    const width=size*r(.132,.192),bend=r(-.22,.22);
    const leafCol=colour(3),lum=r(.76,1.26);
    function locus(f){
      const p=origin.clone().addScaledVector(v,size*(.57*f+.43*f*f));
      p.y+=size*(slope*f+1.46*f*(1-f));
      return p.addScaledVector(w,size*bend*f*f);
    }
    let prev;
    for(let j=0;j<=count+2;j++){
      const t=j/(count+2),a=locus(t),diam=.009*size*(1-.8*t);
      const q=fronds.add(a.clone().addScaledVector(w,-diam),stemCol,.74);
      fronds.add(a.clone().addScaledVector(Y,diam),stemCol,1.27);
      fronds.add(a.clone().addScaledVector(w,diam),stemCol,.92);
      if(j)fronds.face(prev,q,q+1,prev,q+1,prev+1,prev+1,q+1,q+2,prev+1,q+2,prev+2);
      prev=q;
    }
    for(let j=0;j<count;j++)for(let side of [-1,1]){
      const t=.16+.83*(j+(side>0?.31:0))/count;
      const a=locus(t);
      const reach=width*Math.pow(Math.max(.017,sin((t-.09)*PI)),.75)*(1.3-.61*t)*r(.91,1.07);
      const drift=.25+.51*t;
      const outward=w.clone().multiplyScalar(side).addScaledVector(v,drift);
      const cross=v.clone().addScaledVector(w,-side*drift);
      const tip=a.clone().addScaledVector(outward,reach).addScaledVector(Y,-.24*reach);
      const base=fronds.add(a,leafCol,lum*.66);
      let last;
      for(let k=0;k<3;k++){
        const u=[.20,.55,.81][k],s=reach*[.21,.14,.121][k];
        const m=a.clone().addScaledVector(outward,u*reach).addScaledVector(Y,reach*(.18*u-.42*u*u));
        const x=fronds.add(m.clone().addScaledVector(cross,-s),leafCol,lum*(.66+.26*u));
        fronds.add(m.clone().addScaledVector(Y,s*.95),leafCol,lum*(1+.60*u));
        fronds.add(m.clone().addScaledVector(cross,s),leafCol,lum*(.87+.24*u));
        if(!k)fronds.face(base,x,x+1,base,x+1,x+2);
        else fronds.face(last,x,x+1,last,x+1,last+1,last+1,x+1,x+2,last+1,x+2,last+2);
        last=x;
      }
      const x=fronds.add(tip,leafCol,lum*1.19);
      fronds.face(last,x,last+1,last+1,x,last+2);
    }
    bladeTip();
    function bladeTip(){
      const m=locus(.955),e=locus(1.036);
      const k=fronds.add(m.clone().addScaledVector(w,size*.023),leafCol,.85);
      fronds.add(m.clone().addScaledVector(w,-size*.023),leafCol,.88);
      fronds.add(e,leafCol,1.27);fronds.face(k,k+1,k+2);
    }
  }
  function cluster(x,d,length,h,n){
    const a=V(x,h,-d),phase=r(0,tau);
    // A short crown connects the radiating petioles to sloping soil.
    const bottom=V(x,-.055,-d);
    for(let l=0;l<8;l++){
      const u=phase+l*tau/8,v=u+tau/8;
      const s=fronds.add(bottom.clone().add(polar(u,.014,0)),stemCol,.28);
      fronds.add(bottom.clone().add(polar(v,.014,0)),stemCol,.29);
      fronds.add(a.clone().add(polar(u,.019,0)),stemCol,.48);
      fronds.add(a.clone().add(polar(v,.019,0)),stemCol,.54);
      fronds.add(a,stemCol,.53);
      fronds.face(s,s+1,s+2,s+1,s+3,s+2,s+2,s+3,s+4);
    }
    for(let j=0;j<n;j++){
      const theta=phase+j*2.4;
      frond(a.clone().add(polar(theta,.017,0)),theta,length*r(.71,1.18),r(.16,.73),length>.37?14:10);
    }
  }
  for(const p of [
    [1.83,2.89,.55,.027,9],[1.54,2.68,.37,.016,6],[1.95,3.13,.49,.018,8],
    [1.07,2.67,.34,.025,6],[1.55,3.24,.29,.027,5],
    [-1.22,3.23,.40,.024,7],[-1.50,3.55,.35,.031,6],[-1.87,3.93,.32,.02,7],
    [-.96,3.63,.22,.044,5],[-2.05,3.79,.23,.025,5],[-.26,3.66,.24,.024,6],
    [.47,3.29,.20,.024,6],[-1.86,5.0,.31,.027,6]
  ])cluster(...p);
  const tuftSeed=seed;
  for(const p of [
    [-1.95,3.55,.23,.050,6],[-1.83,3.39,.245,.067,7],[-1.40,3.36,.28,.098,6],
    [-1.62,3.77,.26,.086,6],[-2.42,3.94,.18,.027,5],[-1.10,3.52,.23,.072,5],
    [1.71,2.83,.47,.111,8],[1.23,2.86,.36,.072,6],[1.74,3.16,.41,.081,8],
    [2.04,3.41,.51,.078,8],[1.67,3.59,.33,.069,7],[1.48,2.59,.33,.038,6]
  ])cluster(...p);
  seed=tuftSeed;
  fronds.close();
  function tuft(x,d,count,size,sharp){
    const p=V(x,-.014,-d);
    const phi=r(0,tau);
    for(let k=0;k<count;k++){
      const a=phi+k*2.39996,h=size*r(.46,1.07),radius=.15*h;
      const b=polar(a,radius,0).add(p);
      const side=polar(a+PI*.5,h*(sharp?.052:.127),0);
      const mid=b.clone().add(polar(a,h*.23,h*.69));
      const end=b.clone().add(polar(a,h*r(.35,.85),h*r(.64,1.2)));
      const col=colour(2);
      b.y=-.046;
      const q=sedge.add(b.clone().sub(side),col,.44);
      sedge.add(b.clone().add(side),col,.38);
      sedge.add(mid.clone().addScaledVector(side,-.71),col,.77);
      sedge.add(mid.clone().addScaledVector(side,.71),col,.95);
      sedge.add(end,col,1.22);
      sedge.face(q,q+2,q+3,q,q+3,q+1,q+2,q+4,q+3);
    }
  }
  for(const [x,d,width,depth] of [
    [-1.48,3.64,.61,.46],[-1.15,3.12,.43,.23],[-.75,3.51,.27,.23],
    [-1.67,4.69,.42,.47],[-1.15,5.21,.21,.20],[-2.06,5.16,.43,.49],
    [.02,4.14,.32,.42],[.12,3.68,.21,.21],[.55,3.52,.23,.28],
    [1.85,3.18,.43,.36],[1.31,2.89,.50,.36],[.66,3.01,.21,.22],
    [1.69,2.58,.45,.24],[1.29,4.12,.43,.19],[-2.29,4.46,.36,.28]
  ]){
    for(let k=0;k<42;k++){
      const a=k*2.4,f=sqrt(r()),px=x+width*f*cos(a),pd=d+depth*f*sin(a);
      if(px<1.66-1.19*pd||pd>5.30-.68*px)continue;
      if(px>-.58-.46*(pd-4.47)&&px<-.11-.46*(pd-4.47)&&pd<4.61)continue;
      tuft(px,pd,9,k%5?.064:.126,k%2===1);
    }
  }
  sedge.close();
}

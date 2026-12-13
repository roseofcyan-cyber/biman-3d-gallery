// East side of the approach. H may freeze and batch the geometry after this returns.
function buildShrine(T,H){
  const wall=H.group('石墙'), shrine=H.group('石龛');
  const {PI,cos,sin,abs,pow,min,max,sqrt}=Math, TAU=PI*2;
  let state=309675;
  const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const v=(...a)=>new T.Vector3(...a);
  const col=n=>new T.Color(n);
  const material=(n,r=.91,vc=false)=>new T.MeshStandardMaterial({color:n,roughness:r,vertexColors:vc,side:T.DoubleSide});
  const node=(parent,x=0,y=0,z=0)=>{const obj=new T.Group();parent.add(obj);obj.position.set(x,y,z);return obj};
  function geo(p,i,c){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    if(c)g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.setIndex(i);g.computeVertexNormals();return g;
  }
  function add(parent,g,m,x=0,y=0,z=0){
    const b=new T.Mesh(g,m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;
    parent.add(b);return b;
  }
  function pole(parent,m,pts,r,sides=7,n=24){
    const curve=new T.CatmullRomCurve3(pts.map(t=>v(...t)));
    return add(parent,new T.TubeGeometry(curve,n,r,sides),m);
  }
  function oval(parent,m,x,y,z,w,h,d,n=16){
    const a=add(parent,new T.SphereGeometry(1,n,Math.ceil(n*.7)),m,x,y,z);a.scale.set(w,h,d);return a;
  }
  function block(parent,m,x,y,z,w,h,d,b=.006){
    const g=new T.BoxGeometry(w,h,d,4,4,4),p=g.attributes.position;
    for(let j=0;j<p.count;j++){
      const a=v().fromBufferAttribute(p,j),u=v(w/2-b,h/2-b,d/2-b);
      const f=a.clone().clamp(u.clone().negate(),u);
      f.add(a.sub(f).normalize().multiplyScalar(b));
      p.setXYZ(j,...f.toArray());
    }
    g.computeVertexNormals();return add(parent,g,m,x,y,z);
  }
  // Individual courses keyed to the pale upright stone and the broad capstone above the lintel.
  const grey=material(0xffffff,.97,true),soil=material(0x302e25);
  block(wall,soil,3.48,1.79,-.52,4.28,3.85,.64,.045);
  const shades=[0x706e5d,0x69685c,0x787464,0x5d6051,0x636456,0x515345,0x7d7965];
  const mats=[0x484832,0x687044,0x838256].map(col);
  const mossP=[],mossI=[],mossC=[];
  function rock(x,y,w,h,tone,lean=0,front=0){
    const r=.31+.105*rnd(),a=w*.52,b=h*.53;
    const u=.48+.23*rnd(),phase=rnd()*20,base=col(shades[tone]);
    const g=new T.IcosahedronGeometry(1,w>.56?7:5);
    const pos=g.attributes.position,norm=g.attributes.normal,colors=[];
    const power=(k,p)=>Math.sign(k)*pow(abs(k),p);
    const bend=(X,Y,Z)=>{
      const f=.98+.05*sin(phase+4*X+1.91*Y)+.039*sin(6*Y-3*Z+phase*2)+.018*sin(X*10+Y*7+Z*11);
      return v(a*(X*f+.045*Z*Y)+lean*Y,b*(Y*f+.057*sin(3*X+phase)),r*(Z*f-.061*X+.035*Y));
    };
    for(let j=0;j<pos.count;j++){
      const p=v().fromBufferAttribute(pos,j),X=power(p.x,u),Y=power(p.y,u),Z=power(p.z,u);
      const q=bend(X,Y,Z);
      pos.setXYZ(j,q.x,q.y,q.z);
      const n=v(power(p.x,2-u)/a,power(p.y,2-u)/b,power(p.z,2-u)/r).normalize();
      norm.setXYZ(j,n.x,n.y,n.z);
      const cloud=sin(phase+X*6+Y*4)*sin(Y*7-3*Z)+sin(X*22-Y*14+phase)*.47;
      const c=base.clone().lerp(mats[1],min(.82,max(0,cloud*.68+.34*Y)));
      c.multiplyScalar((.67+.29*Z+.16*Y)*(.96+.12*cloud+.056*sin(X*51+Y*92)));
      colors.push(...c.toArray());
    }
    pos.needsUpdate=norm.needsUpdate=true;
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    // Blend the chiselled facets with the broad weathered planes.
    const copy=norm.clone();g.computeVertexNormals();
    for(let j=0;j<pos.count;j++){
      const q=v().fromBufferAttribute(norm,j).lerp(v().fromBufferAttribute(copy,j),.63).normalize();
      norm.setXYZ(j,q.x,q.y,q.z);
    }
    const z=front-r+.072*(rnd()-.5);add(wall,g,grey,x,y,z);
    // Lichen flecks on the actual triangular surface, not camera-facing cards.
    const spots=2+Math.floor(w*h*6);
    for(let k=0;k<spots;k++){
      const cx=rnd()*1.73-.86,cy=rnd()*.9+.015;
      for(let j=0;j<pos.count;j+=3){
        const p=v().fromBufferAttribute(pos,j);
        if(p.z<.045||((cx-p.x/a)**2+(cy-p.y/b)**2)>.082)continue;
        const n=v().fromBufferAttribute(norm,j),p1=v().fromBufferAttribute(pos,j+1),p2=v().fromBufferAttribute(pos,j+2);
        const c=mats[Math.floor(rnd()*3)].clone().multiplyScalar(.50+.83*rnd());
        const mid=p.clone().lerp(p1,rnd()*.65).lerp(p2,rnd()*.5);
        mid.addScaledVector(n,.002).add(v(x,y,z));
        const e=p1.sub(p).normalize(),f=p2.sub(p).normalize(),rad=.005+.016*rnd();
        const off=mossP.length/3;
        for(let i=0;i<6;i++){
          const angle=i*TAU/6;
          const q=mid.clone().addScaledVector(e,cos(angle)*rad*(.3+rnd())).addScaledVector(f,sin(angle)*rad*(.42+rnd()));
          mossP.push(...q.toArray());mossC.push(...c.toArray());
          if(i>1)mossI.push(off,off+i-1,off+i);
        }
      }
    }
  }
  for(const args of [
    [1.61,.20,.55,.56,3],[2.18,.19,.65,.53,4],[2.91,.21,.88,.6,4],[3.62,.2,.6,.61,1],
    [1.52,.79,.40,.69,0,.055],[1.96,.742,.5,.56,2,-.05],[2.49,.73,.64,.54,4],[3.06,.82,.61,.63,5],[3.61,.85,.58,.74,0],
    [1.86,1.4,.69,.83,6,.10],[2.38,1.29,.45,.62,0],[2.86,1.33,.6,.54,1],[3.42,1.46,.68,.7,3,-.06],
    [1.54,1.94,.47,.65,4,-.04],[2.15,2.12,.82,.72,2,.08],[2.98,1.98,.94,.76,1,.15],[3.61,2.18,.44,.75,4],
    [1.69,2.7,.77,.89,3],[2.42,2.82,.74,.96,4,.08],[3.26,2.77,1.04,.86,1],
    [1.87,3.48,1.02,.84,5],[2.83,3.48,.91,.76,3],[3.55,3.47,.65,.7,5]
  ])rock(...args);
  for(let j=0;j<5;j++)for(let k=0;k<3;k++)rock(4.12+k*.65,.32+.78*j,.70,.81,(j+k)%5);
  if(mossP.length)add(wall,geo(mossP,mossI,mossC),grey);

  const hut=node(shrine,2.298,0,.64);
  hut.rotation.y=-.545;
  const wood=material(0x60503c),oak=material(0x514535),dark=material(0x392d24),grain=material(0x77664e),slate=material(0x545145);
  const nail=material(0x40372d,.63);
  for(const side of [-1,1]){
    const x=side*.406;
    block(hut,slate,x,.037,0,.146,.11,.152,.016);
    block(hut,wood,x,.749,0,.101,1.39,.126,.007);
    block(hut,oak,x,1.30,-.164,.084,.101,.482);
    for(let j=0;j<10;j++){
      const h=.05+.46*rnd(),y=.18+rnd()*(1.11-h);
      const ix=x+.082*(rnd()-.5);
      pole(hut,j%3?oak:grain,[[ix,y,.063],[ix-.003,y+.55*h,.063],[ix+.002,y+h,.063]],.0006+rnd()*.0015,4,5);
    }
    for(const y of [.12,1.312])oval(hut,nail,x,y,.063,.009,.009,.004,9);
  }
  block(hut,dark,0,.047,-.171,.822,.096,.528);
  block(hut,oak,0,.105,-.145,.796,.046,.482);
  block(hut,wood,0,.139,-.291,.728,.049,.282);
  block(hut,oak,0,.175,-.312,.692,.03,.238);
  block(hut,dark,0,1.348,-.067,.93,.082,.236);
  block(hut,oak,0,1.403,-.18,.97,.088,.614,.013);
  block(hut,dark,0,1.454,-.176,.998,.029,.645);
  for(let i=0;i<5;i++)block(hut,i%2?oak:wood,0,1.478-.009*i,.083-.129*i,.995,.024,.132,.003);
  const straw=material(0x97724a),tan=material(0xb99565),ropeShadow=material(0x715637),paper=material(0xe3ddd1),paperShade=material(0xbfb8b1);
  function cord(u){
    return [-.451+.902*u,1.371-.112*sin(PI*u),.144+.009*sin(PI*u)];
  }
  for(let i=0;i<3;i++)pole(hut,[straw,tan,ropeShadow][i],Array.from({length:169},(_,j)=>{
    const [x,y,z]=cord(j/168),q=TAU*(i/3+18*j/168);
    return [x,y+.009*cos(q),z+.009*sin(q)];
  }),.009,6,196);
  for(const u of [.028,.495,.972]){
    const [x,y,z]=cord(u),h=u===.495?.255:.20;
    for(let j=0;j<15;j++){
      const d=.011*(rnd()-.5),s=.033*(rnd()-.5);
      pole(hut,j%3?straw:tan,[[x+d,y,z],[x+d,y-.058,z+d],[x+s,y-h*(.7+rnd()*.34),z+d+.013*rnd()]],.0028,4,6);
    }
    oval(hut,ropeShadow,x,y-.012,z,.021,.026,.023,9);
    for(let j=0;j<3;j++)add(hut,new T.TorusGeometry(.015,.0033,5,13),tan,x,y-.031-.006*j,z).rotation.x=PI/2;
  }
  for(const u of [.26,.73]){
    const [x,y,z]=cord(u);
    const shide=node(hut,x,y+.015,z+.01);
    shide.rotation.z=u<.5?-.09:.066;
    for(let i=0;i<6;i++){
      const s=i%2?1:-1;
      const strip=block(shide,i%2?paper:paperShade,.012*s,-.021-i*.041,.004*i,.041,.075,.0018,.0004);
      strip.rotation.set(.11*s,.16*s,.66*s);
    }
  }
  function turn(parent,m,form,n=24){
    const p=[],ix=[];
    form.forEach(([y,r,d=r,z=0,x=0],j)=>{
      for(let i=0;i<n;i++){
        const ang=TAU*i/n;
        p.push(x+r*sin(ang),y,z+d*cos(ang));
        if(j){
          const k=j*n+i,t=j*n+(i+1)%n;
          ix.push(k-n,t-n,k,k,t-n,t);
        }
      }
    });
    return add(parent,geo(p,ix),m);
  }
  const porcelain=material(0xc4c3ba,.36);
  const vase=node(hut,.13,.13,.014),plate=node(hut,-.078,.13,.003);
  turn(vase,porcelain,[[0,0],[0,.043],[.013,.045],[.047,.031],[.065,.036],[.078,.049],[.108,.061],[.136,.056],[.154,.031],[.169,.031],[.177,.039],[.186,.037],[.187,.025],[.151,.023],[.15,0]]);
  turn(plate,porcelain,[[0,0],[0,.038],[.012,.04],[.026,.079],[.032,.081],[.034,.073],[.021,.035],[.021,0]]);
  // Seated stone guardian, in profile toward the inn.
  const stone=material(0x827b70),light=material(0xa29885),charcoal=material(0x49433a),inside=material(0x9d655d);
  const fox=node(hut,.146,.19,-.312);
  fox.rotation.y=-.45;
  turn(fox,stone,[[0,0],[.001,.112,.152,-.024],[.048,.121,.158,-.034],[.156,.129,.144,-.03],[.248,.109,.12,-.017],[.374,.094,.107,.006],[.43,.091,.093,.021],[.505,.077,.085,.016],[.538,0]],24);
  for(let s of [-1,1]){
    oval(fox,stone,s*.09,.126,-.026,.062,.132,.098);
    oval(fox,light,s*.064,.031,.094,.045,.031,.064);
    oval(fox,stone,s*.064,.192,.079,.032,.169,.044).rotation.x=-.05;
    for(let j=-1;j<2;j++)oval(fox,stone,s*.064+j*.019,.026,.137,.011,.018,.021,9);
  }
  pole(fox,stone,[[.04,.061,-.13],[.145,.137,-.156],[.165,.275,-.149],[.135,.365,-.188]],.045,10,18);
  const head=node(fox,0,.525,.025);
  oval(head,stone,0,.004,.012,.113,.112,.121,26);
  oval(head,light,0,-.039,.107,.076,.056,.099);
  oval(head,stone,0,-.067,.107,.067,.034,.088);
  oval(head,charcoal,0,-.025,.201,.028,.017,.014);
  for(const s of [-1,1]){
    const ear=node(head,s*.07,.051,.001);ear.rotation.z=-s*.17;
    turn(ear,stone,[[0,.049,.058],[.053,.044,.047],[.115,.022,.023],[.155,.006,.008],[.158,0]],14);
    turn(ear,inside,[[.031,.024,.009,.052],[.061,.02,.009,.044],[.134,.001,.002,.016]],12);
    oval(head,stone,s*.074,-.027,.052,.062,.052,.074,12);
    oval(head,light,s*.064,.023,.092,.041,.019,.025,14).rotation.z=.25*s;
    oval(head,charcoal,s*.064,.011,.108,.028,.008,.008,12).rotation.z=.28*s;
    pole(head,charcoal,[[0,-.061,.194],[s*.036,-.061,.184],[s*.058,-.054,.158]],.0025,5,9);
  }
  const red=material(0x953e38),hem=material(0x74342a),trim=material(0xbe684c);
  const drape=(s,t)=>{
    const w=.119-.017*t+.007*cos(2*PI*t);
    return [s*w,.447-.386*t+.029*s*s+.005*sin(9*s+3*t),.168-.069*s*s+.014*sin(PI*t)+.009*cos(s*11+t*3)+.006*cos(t*18+s*1.9)];
  };
  const p=[],ix=[];
  for(let j=0;j<=26;j++)for(let i=0;i<=24;i++){
    p.push(...drape(i/12-1,j/26));
    if(i*j){const k=j*25+i;ix.push(k-26,k-1,k,k-26,k,k-25)}
  }
  add(fox,geo(p,ix),red);
  for(let j of [0,.39,.42,.95,1])pole(fox,j===.95?trim:hem,Array.from({length:25},(_,i)=>drape(i/12-1,j)),j===.95?.0018:.0045,6,29);
  for(let s of [-1,1])pole(fox,hem,Array.from({length:25},(_,i)=>drape(s,i/24)),.0035,6,29);
}

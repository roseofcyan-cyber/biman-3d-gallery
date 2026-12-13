// The front of the thatched gate is +Z. Each noren panel hangs from the same rod.
function buildGate(T,H){
  const gate=H.group('门楼'), TAU=2*Math.PI, C=-.27;
  const {sin,cos,pow}=Math;
  let seed=79013;
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const mat=(color,roughness=.78,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
  const put=(g,m,x=0,y=0,z=0,name='')=>{
    let o=new T.Mesh(g,m);o.name=name;o.position.set(x,y,z);
    o.castShadow=o.receiveShadow=true;gate.add(o);return o;
  };
  function map(w,h,draw,repeat=false){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
    if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
    return t;
  }
  function data(P,I,U=null,A=null){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));
    if(U)g.setAttribute('uv',new T.Float32BufferAttribute(U,2));
    if(A)g.setAttribute('color',new T.Float32BufferAttribute(A,3));
    g.setIndex(I);g.computeVertexNormals();return g;
  }
  function line(m,pts,r,n=6,k=0){
    const curve=new T.CatmullRomCurve3(pts.map(a=>V(...a)));
    return put(new T.TubeGeometry(curve,k||Math.max(5,pts.length*2),r,n,false),m);
  }
  function lathe(m,x,y,z,shape,n=24){
    return put(new T.LatheGeometry(shape.slice().reverse().map(p=>new T.Vector2(...p)),n),m,x,y,z);
  }
  const knot=mat(0x51412d),strawCord=mat(0xb29665),iron=mat(0x352c25,.49,.54);
  const brass=mat(0xc39950,.38,.61),bronze=mat(0x735633,.54,.48),patina=mat(0x464033,.50,.4);
  const woodMap=map(512,2048,(c,w,h)=>{
    c.fillStyle='#b7895c';c.fillRect(0,0,w,h);
    const knots=[[.26,.19],[.74,.57],[.48,.91]];
    for(let i=0;i<2300;i++){
      const x=rnd(),b=rnd(),phase=TAU*rnd(),span=i<700?1:rnd()*.46;
      c.strokeStyle=['#32150839','#f1c28046','#60331744','#3e24194a','#dab48565'][i%5];
      c.lineWidth=.27+1.65*rnd()**3;c.beginPath();
      for(let j=0;j<=46;j++){
        const y=(i<700?0:b)+span*j/46;
        let f=x+.004*sin(y*12+x*11)+.002*sin(y*26+phase)+.002*rnd();
        for(let [a,v] of knots){
          const d=x-a;
          f+=.13*d*9*Math.exp(-d*d*45-(y-v)**2*460);
        }
        c.lineTo(w*f,h*y);
      }c.stroke();
    }
    for(const [x,y] of knots)for(let i=0;i<11;i++){
      c.strokeStyle=i%2?'#3b241753':'#673f246e';c.lineWidth=1+.4*rnd();
      c.beginPath();c.ellipse(x*w,y*h,1+i*2.8,3+i*6,.07,0,TAU);c.stroke();
    }
    for(let i=0;i<22000;i++){c.fillStyle=i%2?'#26140726':'#ffe7be27';c.fillRect(w*rnd(),h*rnd(),.35+rnd(),1+rnd()*6);}
  },true);
  const wood=mat(0xe5d5c2,.85,0,{map:woodMap,vertexColors:true});
  const darkwood=mat(0x937f6b,.88,0,{map:woodMap,vertexColors:true});
  const heart=mat(0x50321e,.93);
  // Eight uneven faces and worn corners. The local long axis is Y.
  function timber(x,y,z,w,l,d,axis='y',m=wood,post=false){
    let P=[],I=[],U=[],A=[],n=post?27:12,shift=rnd(),phase=rnd()*TAU;
    const profile=[[-.85,.999],[.85,1],[1,.84],[1,-.84],[.84,-1],[-.86,-1],[-1,-.87],[-1,.82]];
    for(let i=0;i<=n;i++){
      let t=i/n,fade=post?.45+.55*Math.min(1,t*8):1,bend=.003*sin(phase+5*t);
      for(let j=0;j<=8;j++){
        let [u,v]=profile[j%8];
        const k=j%8,swell=1+.018*sin(phase+k*2+t*8)+.011*sin(phase+k+t*17);
        P.push(.5*w*u*swell+bend,(t-.5)*l,.5*d*v*swell-.004*cos(phase+3*t));
        U.push((j>>1)*.36+(j%2)*.322+shift,t*l/2.91);
        const lum=fade*(.89+.09*sin(phase+k*4+t*6));
        A.push(lum,lum,lum);
        if(i&&j){const a=i*9+j;I.push(a-10,a-9,a,a-10,a,a-1)}
      }
    }
    for(let j=1;j<7;j++){const a=n*9;I.push(0,j+1,j,a,a+j,a+j+1)}
    const o=put(data(P,I,U,A),m,x,y,z,post?'老杉门柱':'榫接梁');
    if(axis==='x')o.rotation.z=-Math.PI/2;
    if(axis==='z')o.rotation.x=Math.PI/2;
    return o;
  }
  for(const x of [-1.20,.66]){
    timber(x,1.33,0,.215,2.68,.24,'y',wood,true);
    timber(x,2.525,0,.28,.117,.31,'y',darkwood);
    timber(x,2.585,0,.245,1.16,.128,'z',darkwood);
    for(const y of [2.23,2.408]){
      const dowel=put(new T.CylinderGeometry(.018,.018,.263,12),heart,x,y,0);
      dowel.rotation.x=Math.PI/2;
    }
    // Split fibres at the weathered foot of each post.
    for(let i=0;i<9;i++){
      let a=x-.079+.158*rnd(),y=.03+.51*rnd();
      line(heart,[[a,.008,.119],[a-.002,y*.49,.121],[a+.003,y,.121]],.0011,3);
    }
  }
  timber(C,2.56,0,.205,4.09,.29,'x',darkwood);
  timber(C,2.685,-.34,.153,4.19,.14,'x',darkwood);
  timber(C,2.651,.47,.14,4.27,.105,'x',darkwood);
  timber(C,2.31,-.04,.085,2.43,.103,'x',darkwood);
  timber(C,2.472,.14,.042,2.29,.041,'x',wood);
  for(let i=-10;i<=10;i++){
    const x=C+.203*i;
    timber(x,2.697,0,.077,1.29,.086,'z',darkwood);
    for(let side of [-1,1]){
      const a=timber(x,3.117,.31*side,.074,1.24,.078,'y',darkwood);
      a.rotation.x=-side*.56;
    }
  }
  const thatch=mat(0x674422,.99,0,{side:T.DoubleSide});
  const rail=mat(0xcdb49d,.9,0,{map:woodMap});
  const reeds=mat(0xffffff,.93,0,{vertexColors:true,side:T.DoubleSide});
  // The pitched roof has a closed dark bed under several overlapping layers of reeds.
  const rise=u=>.094*u**6+.013*sin(6*u)+.005*cos(13*u);
  const bed=(u,v,sign,thick=0)=>[
    C+(2.25-.19*v)*u,2.554+1.41*v+rise(u)+.042*sin(v*Math.PI),
    sign*(.671-.657*v+.022*sin(v*Math.PI)+thick)
  ];
  for(const side of [1,-1]){
    const P=[],I=[],A=[];
    for(let i=0;i<=12;i++)for(let j=0;j<=48;j++){
      P.push(...bed(j/24-1,i/12,side));
      if(i&&j){let a=i*49+j;I.push(a-50,a-49,a,a-50,a,a-1)}
    }
    put(data(P,I),thatch);
    P.length=I.length=0;
    // The thick underside is visible from the path and tapers into the ridge.
    for(let ring=0;ring<=48;ring++){
      for(const [z,h] of [[.754,.037],[.661,-.019],[.465,-.044],[.19,.035],[0,.102]]){
        const u=ring/24-1;
        P.push(C+2.25*u,2.554+h+rise(u)+.006*cos(23*u),z*side);
        const a=P.length/3-1;
        if(ring&&z!==.754)I.push(a-6,a-5,a,a-6,a,a-1);
      }
    }
    put(data(P,I),thatch);
    P.length=I.length=0;
    for(const u of [-1,1]){
      for(let i=0;i<=12;i++){
        const [x,y,z]=bed(u,i/12,side);
        P.push(x,y,z,x-.084*u,y-.013,z,x-.097*u,y-.057,z*.90);
        const a=P.length/3-1;
        if(i)I.push(a-5,a-4,a-1,a-5,a-1,a-2,a-4,a-3,a,a-4,a,a-1);
      }
    }
    put(data(P,I),thatch);
    P.length=I.length=0;
    const count=side===1?1150:410,shades=[0x9d7139,0xb58743,0x986b37,0x79502c,0xc19b59,0x896436,0x775331,0xb0905d];
    for(let layer=0;layer<5;layer++)for(let i=0;i<count;i++){
      const u=2*(i+rnd())/count-1,lean=(rnd()-.5)*.05;
      const v=layer*.197+(rnd()-.51)*(layer?.066:.049),l=.23+.077*rnd();
      const depth=.012+.079*rnd(),wid=.0017+.0033*rnd();
      const col=new T.Color(shades[(rnd()*shades.length)|0]).multiplyScalar(.60+.55*rnd());
      const first=P.length/3;
      for(let s=0;s<=3;s++){
        const t=s/3,amp=s===0?.36:1;
        const [x,y,z]=bed(u,Math.min(1.012,v+t*l),side,depth*(1-t*.87)+.035*(1-t)**2);
        const bx=x+lean*(1-t)+.003*sin(11*t+u*100);
        for(let q=-1;q<=1;q++){
          P.push(bx+q*wid*amp,y+q*.0005,z+(q?0:.0026)*side*amp);
          const value=(q<0?.82:1)*(s===0?.57:s===1?1.04:s===2?.92:.58);
          A.push(col.r*value,col.g*value,col.b*value);
          if(s&&q>-1){let a=first+s*3+q+1;I.push(a-4,a-3,a,a-4,a,a-1)}
        }
      }
    }
    put(data(P,I,null,A),reeds,0,0,0,'分层稻草');
    for(let j=0;j<4;j++){
      const v=.211+j*.227;
      let pts=[];
      for(let k=-20;k<=20;k++){
        let p=bed(k/20,v,side,.112);p[0]+=.045*k/20;p[1]+=.008*sin(k*.7+j);pts.push(p);
      }
      const beam=line(rail,pts,.043,12,60);
      const uv=beam.geometry.attributes.uv;
      for(let i=0;i<uv.count;i++){
        const t=uv.getX(i);
        uv.setXY(i,uv.getY(i)*.42+j*.23,t*1.73+.12*j);
      }
      for(let k=-4;k<=4;k++){
        const [x,y,z]=bed(k/4.35,v,side,.112);
        const cord=[];
        for(let s=0;s<=48;s++){let a=s/48*TAU*3;
          cord.push([x+.002*(s-24),y+.052*cos(a),z+.052*sin(a)]);
        }
        line(strawCord,cord,.0058,5,49);
        line(knot,[[x-.026,y-.041,z+side*.032],[x,y,z+side*.059],[x+.021,y+.046,z+side*.027]],.006,5);
      }
    }
  }
  timber(C,3.958,0,.12,4.26,.136,'x',darkwood);
  // Noren: a woven indigo base with two offset rows of open gold wheels.
  function indigo(k){
    const tex=map(512,1280,(c,w,h)=>{
      let f=c.createLinearGradient(0,0,0,h);
      f.addColorStop(0,'#151632');f.addColorStop(.38,'#20224c');f.addColorStop(.78,'#2b3163');f.addColorStop(1,'#323866');
      c.fillStyle=f;c.fillRect(0,0,w,h);
      for(let j=0;j<6200;j++){
        c.fillStyle=j%2?'#a2acc208':'#100c2309';
        if(j%3)c.fillRect(rnd()*w,rnd()*h,.7,6+rnd()*213);else c.fillRect(rnd()*w,rnd()*h,4+rnd()*113,.7);
      }
      const gold=c.createLinearGradient(0,h-218,0,h);
      gold.addColorStop(0,'#a57743');gold.addColorStop(.45,'#e2b770');gold.addColorStop(1,'#a57440');
      c.strokeStyle=gold;c.fillStyle=gold;
      function ring(x,y,r){c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}
      for(let j=0;j<2;j++)for(let i=-1;i<4;i++){
        const x=i*171+78+86*j+(k%2)*21,y=h-105+j*93+17*sin(i*2+k);
        c.lineWidth=6;ring(x,y,76);c.lineWidth=2;ring(x,y,67);ring(x,y,15);
        for(let n=0;n<8;n++){
          const a=TAU*n/8;
          c.save();c.translate(x,y);c.rotate(a);
          c.beginPath();c.moveTo(0,7);c.bezierCurveTo(-27,27,-19,57,0,69);c.bezierCurveTo(19,57,27,27,0,7);c.lineWidth=3.4;c.stroke();c.restore();
        }
      }
      for(let j=0;j<4100;j++){
        let y=h-rnd()*370;
        c.globalAlpha=.49*(1-(h-y)/370);c.fillRect(rnd()*w,y,1+rnd()*2,1+rnd()*2);
      }
      c.globalAlpha=1;c.strokeStyle='#ab9dae83';c.lineWidth=1;c.setLineDash([4,3]);
      c.strokeRect(6,7,w-12,h-15);c.fillStyle='#080b2048';c.fillRect(0,h-7,w,7);
    });
    return mat(0xffffff,.96,0,{map:tex,side:T.DoubleSide});
  }
  const movers=[];
  for(let k=0;k<4;k++){
    const nu=34,nv=43;
    const P=[],I=[],U=[],aux=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,s=v*v*(3-2*v);
      let x=-1.238+k*.519+.518*u+(k===0?.075:k===1?.026:k===2?.023:.038)*s;
      const hem=[1.335-.034*u,1.163-.016*u,1.147+.016*u,1.21+.054*u][k];
      let y=2.523*(1-v)+hem*v-.018*sin(Math.PI*u)*v;
      let z=.164+.026*sin(8.7*u+.62*sin(v*5+k)+k*1.5)*(.74-.4*v)+.007*sin(24*u-3*v+k)+.009*cos(4*u+6*v);
      z+=.031*s*sin(4*u+2*k)+.028*sin(v*3.14)+.004*cos(u*19)*pow(v,14);
      U.push(u,1-v);P.push(x,y,z);aux.push(v*v,u,sin(k*3+5*u)*.7+k*.34);
      if(i&&j){let a=j*(nu+1)+i;I.push(a-nu-2,a-1,a,a-nu-2,a,a-nu-1)}
    }
    const g=data(P,I,U),cloth=put(g,indigo(k),0,0,0,'暖帘 '+(k+1));
    cloth.userData.dynamic=true;
    const pos=g.attributes.position;pos.setUsage(T.DynamicDrawUsage);
    movers.push(t=>{
      const air=.035*sin(1.05*t+.38*k)+.018*sin(2.17*t-.55*k);
      for(let i=0;i<pos.count;i++){
        const q=i*3,v=aux[q],a=aux[q+2],flutter=sin(2.7*t+a+v*2);
        pos.setXYZ(i,P[q]+v*(.012*sin(t*1.65)+.004*flutter),P[q+1]+v*(.006*flutter+Math.abs(air)*.11),P[q+2]+v*(air+.014*flutter));
      }
      pos.needsUpdate=true;g.computeVertexNormals();
    });
  }
  // Two pairs of antique bronze bells and ribbon tails under the projecting eaves.
  const tailMat=mat(0xc8bd8d,.71,.12,{side:T.DoubleSide});
  for(let j=0;j<4;j++){
    const x=[-1.74,-1.51,1.055,1.307][j],z=.132,y=2.315+.008*sin(j),outside=j===0||j===3;
    line(iron,[[x,2.519,z],[x+.004,2.43,z],[x,y,z]],.0047);
    for(let i=0;i<3;i++){
      const o=put(new T.TorusGeometry(.015,.0032,6,16),brass,x,y+.059-i*.023,z);
      o.rotation.y=i%2*1.57;o.scale.y=1.32;
    }
    if(!outside){
      lathe(bronze,x,y-.11,z,[[0,.135],[.02,.13],[.022,.116],[.05,.085],[.092,.065],[.09,.052],[.056,.06],[.052,-.014],[.06,-.033],[.058,-.041],[.044,-.041],[.043,.046],[0,.056]],8);
      lathe(brass,x,y-.11,z,[[.056,-.025],[.059,-.02],[.058,-.014]],16);
      for(let j=0;j<8;j++){
        const a=j*TAU/8;
        line(brass,[[x,y+.014,z],[x+.042*cos(a),y-.026,z+.042*sin(a)],[x+.093*cos(a),y-.043,z+.093*sin(a)]],.0028,4);
      }
    }else{
      for(let v of [0,.137])lathe(patina,x,y-v,z,[[0,0],[.021,-.012],[.035,-.055],[.065,-.084],[.062,-.097],[.044,-.09],[.033,-.043],[0,-.016]],12);
      for(let h of [-.082,-.214])put(new T.TorusGeometry(.062,.004,6,24),brass,x,y+h,z).rotation.x=TAU/4;
      const loop=put(new T.TorusGeometry(.050,.009,7,32),brass,x,y-.354,z);loop.scale.y=2.3;
    }
    line(knot,[[x,y-.038,z],[x+.005,y-.15,z],[x,y-(outside?.502:.233),z]],.0052,5);
    const base=y-(outside?.508:.221);
    lathe(brass,x,base,z,[[0,.037],[.021,.021],[.026,0],[.012,-.017],[.005,-.033],[0,-.034]],13);
    const P=[],I=[];
    for(let r=0;r<(outside?4:7);r++){
      const a=r*2.4,L=(outside?.14:.44)*(.75+.27*rnd());
      for(let i=0;i<=18;i++){
        const q=i/18,b=P.length/3,tw=a+q*2.81;
        const u=x+q*(.042*sin(a)+.031*sin(q*3.6+a*.31)),v=z+.024*q*cos(a);
        for(const f of [-1,1])P.push(u+f*.006*cos(tw),base-q*L,v+f*.006*sin(tw));
        if(i)I.push(b-2,b-1,b,b,b-1,b+1);
      }
    }
    const tassel=put(data(P,I),outside?mat(0x977440,.78,0,{side:T.DoubleSide}):tailMat,0,0,0,'铃穗');
    tassel.userData.dynamic=true;
    const p=tassel.geometry.attributes.position;
    movers.push(t=>{
      const wind=.079*sin(1.38*t-.51*j)+.034*cos(2.39*t+j);
      for(let i=0;i<p.count;i++){
        let q=i*3,d=base-P[q+1];p.setXYZ(i,P[q]+d*(wind+.04*sin(t*3.27+d*10+j)),P[q+1]+d*wind*wind*.5,P[q+2]+d*.052*cos(t*1.67+d*7+j));
      }
      p.needsUpdate=true;tassel.geometry.computeVertexNormals();
    });
  }
  H.motion.push(t=>movers.forEach(fn=>fn(t)));
  return gate;
}

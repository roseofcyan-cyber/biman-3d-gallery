// Stone walk and planted ground at the entrance. Coordinates in metres.
function buildGround(T,H){
  const terrain=H.group('庭土与苔藓'), walk=H.group('石板路'), margin=H.group('庭草与碎石');
  const {min,max,sqrt,abs,cos,sin,floor,exp,PI}=Math, tau=2*PI;
  let seed=293317;
  const r=(a=0,b=1)=>{seed=Math.imul(1664525,seed)+1013904223>>>0;return a+(b-a)*seed/4294967296};
  const sat=t=>max(0,min(t,1)),mix=(x,y,f)=>x+(y-x)*f;
  const smooth=t=>(t=sat(t),t*t*(3-2*t));
  const mid=z=>z<0?-.22+.16*z-.055*z*z:-.22+.088*z;
  const edge=(x,z)=>abs(x-mid(z))-.53;
  function hash(i,k){
    let a=Math.imul(i,5761331)^Math.imul(k,7335897);
    a=Math.imul(a^(a>>>13),1607484677);return ((a^(a>>>16))>>>0)/4294967296;
  }
  function noise(x,z,m=0){
    const i=floor(x),k=floor(z),u=smooth(x-i),v=smooth(z-k);
    const a=(x,z)=>hash(m?x&(m-1):x,m?z&(m-1):z);
    return mix(mix(a(i,k),a(i+1,k),u),mix(a(i,k+1),a(i+1,k+1),u),v);
  }
  // A small seamless relief map supplies the grain of the stone and grit
  // between moss patches. Broad colour and the cracked edges use geometry.
  const size=512,texels=new Uint8Array(size*size*4);
  for(let i=0;i<size*size;i++){
    let u=(i%size)/size,v=floor(i/size)/size;
    const rough=noise(u*8,v*8,8)*.15+noise(u*32,v*32,32)*.22+
      noise(u*64,v*64,64)*.21+noise(u*128,v*128,128)*.20+r()*.22;
    const dot=hash(i,325);
    const value=min(255,max(92,Math.round(216+(rough-.5)*114+(dot<.033?-63:dot>.962?43:0))));
    texels.set([value,value,value,255],i*4);
  }
  const speckle=new T.DataTexture(texels,size,size,T.RGBAFormat);
  speckle.wrapS=speckle.wrapT=T.RepeatWrapping;
  speckle.generateMipmaps=true;speckle.minFilter=T.LinearMipmapLinearFilter;
  speckle.magFilter=T.LinearFilter;speckle.anisotropy=8;speckle.needsUpdate=true;
  function batch(parent,name,tag,rough,repeat=0,bump=0){
    const p=[],i=[],a=[],uv=[];
    function add(x,y,z,c,s=1){
      p.push(x,y,z);a.push(c.r*s,c.g*s,c.b*s);
      uv.push(repeat*x+.024*y,repeat*z+y*.061);
      return p.length/3-1;
    }
    function close(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('color',new T.Float32BufferAttribute(a,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere();
      const opt={vertexColors:true,roughness:rough,side:T.DoubleSide};
      if(repeat)Object.assign(opt,{map:speckle,bumpMap:speckle,bumpScale:bump});
      const mat=new T.MeshStandardMaterial(opt);mat.name=tag;
      const m=new T.Mesh(g,mat);m.name=name;
      m.receiveShadow=true;m.castShadow=tag!=='soil';parent.add(m);
    }
    return {add,close,tri:(...idx)=>i.push(...idx)};
  }
  function grade(x,z){
    const e=edge(x,z);
    const weight=smooth((e+.014)/.23);
    return -.011+weight*((noise(x*1.72,z*1.72)-.42)*.035+
      (noise(x*6.9,z*6.9)-.5)*.014+.012*smooth((e-1.4)/1.8));
  }
  const colour=hex=>new T.Color(hex);
  const dirt=colour(0xa69875),dry=colour(0xb8ac87);
  const moss=colour(0x687034),moss2=colour(0x899243),deep=colour(0x47522b);
  function green(x,z){
    const gap=edge(x,z);
    const lantern=exp(-((x+1.48)**2*2.8+(z-.63)**2*2.27));
    const patch=noise(x*1.85-4,z*1.85)*.64+noise(x*6.37,z*6.37+7)*.27+
      .09*noise(x*19,z*19);
    return sat(smooth((gap-.008)/.34)*smooth((patch+.15*min(1,gap)-.24-.44*lantern)/.43));
  }
  const soil=batch(terrain,'黄土 · 青苔与黄苔','soil',.98,1.4,.014);
  function line(anchors){
    const values=[anchors[0][0]];
    for(let k=1;k<anchors.length;k++){
      const [b,n]=anchors[k],a=anchors[k-1][0];
      for(let j=1;j<=n;j++)values.push(mix(a,b,j/n));
    }
    return values;
  }
  const xs=line([[-14],[-4,25],[-2.5,21],[3,175],[5,14],[14,18]]);
  const zs=line([[-16],[-4,30],[-1,21],[2.85,106],[7,16]]);
  for(let j=0;j<zs.length;j++)for(let k=0;k<xs.length;k++){
    let x=xs[k],z=zs[j];
    if(k>0&&k<xs.length-1)x+=r(-.2,.2)*min(xs[k+1]-x,x-xs[k-1]);
    if(j>0&&j<zs.length-1)z+=r(-.2,.2)*min(zs[j+1]-z,z-zs[j-1]);
    const e=edge(x,z),wet=green(x,z);
    const c=dirt.clone().lerp(dry,noise(3.11*x,3.11*z));
    const veg=moss.clone().lerp(moss2,smooth((noise(x*2.63,z*2.63)-.32)*2.6));
    veg.lerp(deep,sat(.34+.45*noise(5.6*x,5.6*z)-.21*wet));
    c.lerp(veg,wet);
    const light=(e<-.007?.34:.63+.37*smooth(e/.074))*r(.81,1.15);
    const q=soil.add(x,grade(x,z),z,c,light);
    if(j&&k){
      const n=xs.length;
      soil.tri(q-n-1,q-1,q,q-n-1,q,q-n);
    }
  }
  soil.close();
  // Each flag is a separate watertight, bevelled block. Leave a narrow
  // dark joint between rows, letting it wander slightly across the slabs.
  const stone=batch(walk,'双列铺石 · 磨圆石口','path',.88,1.05,.012);
  const stoneColours=[0xc6bea6,0xbfb89f,0xbcb6a3,0xc0bba8,0xc6c0ad,0xcdc7b2].map(colour);
  let z=-16,joint=r(-.013,.013);
  while(z<7){
    const next=z+r(.638,.71)/sqrt(1+(z<0?.16-.11*z:.088)**2);
    const joint2=r(-.017,.017);
    for(let side=0;side<=1;side++){
      const base=stoneColours[r(0,stoneColours.length)|0],h=r(.012,.020);
      const xSlope=r(-.006,.006),zSlope=r(-.0065,.0065);
      const gaps=[r(.008,.015),r(.008,.016),r(.008,.016),r(.008,.016)];
      const pts=[[0,.04],[0,.45],[0,.95],[.041,1],[.47,1],[.95,1],[1,.96],[1,.51],[1,.05],[.961,0],[.53,0],[.045,0]];
      const rim=pts.map(([u,v])=>[u+r(-.006,.006),v+r(-.005,.005),r(-.002,.002)]);
      function uv(u,v,d=0){
        const q=mix(joint,joint2,v);
        const zz=mix(z+.007,next-.007,v),xx=mid(zz)+mix(side?q+.007:-.53,side?.53:q-.007,u);
        return [xx,h+xSlope*(u-.5)+zSlope*(v-.5)+d,zz];
      }
      let prev;
      for(const layer of [0,1,2,3]){
        let start;
        for(let k=0;k<rim.length;k++){
          const [a,b,d]=rim[k];
          const bevel=gaps[floor(k/3)];
          const margin=[0,0,bevel,.049][layer];
          const [x,y,zz]=uv(mix(a,.5,margin*3.75),mix(b,.5,margin*3.2),d);
          const p=stone.add(x,layer===0?-.052:layer===1?y-.009:y,zz,base,[.36,.71,.98,1][layer]*r(.94,1.06));
          if(k===0)start=p;
        }
        if(layer)for(let k=0;k<rim.length;k++){
          const l=(k+1)%rim.length;stone.tri(prev+k,prev+l,start+k,start+k,prev+l,start+l);
        }
        if(layer===0||layer===3){
          const [x,y,zz]=uv(.5,.5);
          const center=stone.add(x,layer?y+.001:-.052,zz,base,layer?1:.48);
          for(let k=0;k<rim.length;k++){
            const l=(k+1)%rim.length;
            if(layer)stone.tri(center,start+k,start+l);else stone.tri(center,start+l,start+k);
          }
        }
        prev=start;
      }
    }
    joint=joint2;z=next;
  }
  stone.close();
  const gravel=batch(margin,'散砾与石缝细砂','gravel',.94);
  const gravelColours=[0x817562,0x8c8370,0x948d75,0xbcb798,0xb2a489,0x625d51].map(colour);
  for(let j=0;j<2410;j++){
    const zz=r(-3.7,3.4),sign=r()<.5?1:-1;
    const x=mid(zz)+sign*(.535+2.42*r()**2.35);
    if(green(x,zz)>.69&&r()<.59)continue;
    const y=grade(x,zz)-.001,s=.004+r()**2*.022,ang=r(0,tau),c=gravelColours[r(0,6)|0];
    const k=gravel.add(x+s*.1,y+s*r(.27,.84),zz,c,r(.86,1.08));
    for(let l=0;l<6;l++){
      const t=ang-l*tau/6;
      gravel.add(x+s*cos(t)*r(.72,1.14),y-s*.11,zz+s*sin(t)*r(.44,.89),c,r(.53,.88));
    }
    for(let l=0;l<6;l++)gravel.tri(k,k+1+l,k+1+(l+1)%6);
  }
  gravel.close();
  const grass=batch(margin,'庭草 · 叶鞘与折尖','grass',.89);
  const grasses=[0x6b8137,0x849145,0x9e9b4a,0x758842,0x58692d,0xa19e68,0x88874d].map(colour);
  for(let i=0;i<2850;i++){
    const zz=r(-4.5,3.24),x=mid(zz)+(r()<.5?-1:1)*(.531+r()**1.27*2.52);
    const vigor=green(x,zz),gap=edge(x,zz);
    if(r()>.12+.86*vigor+.24*exp(-gap*30))continue;
    const high=r(.038,.146)*(.36+.64*vigor);
    const n=floor(r(5,10)),phase=r(0,tau);
    for(let j=0;j<n;j++){
      const a=phase+j*2.39996,c=grasses[r(0,7)|0];
      const x0=x+r(-.026,.026),z0=zz+r(-.026,.026);
      if(edge(x0,z0)<.001)continue;
      const y0=grade(x0,z0)-.006,l=high*r(.57,1.18),w=r(.0018,.0061);
      const dx=cos(a),dz=sin(a),bend=r(.21,.97)*l;
      const p=grass.add(x0+dz*w,y0,z0-dx*w,c,.42);
      grass.add(x0-dz*w,y0,z0+dx*w,c,.49);
      grass.add(x0+dx*bend*.29+dz*w*.73,y0+l*.66,z0+dz*bend*.29-dx*w*.73,c,.78);
      grass.add(x0+dx*bend*.29-dz*w*.73,y0+l*.68,z0+dz*bend*.29+dx*w*.73,c,1.04);
      grass.add(x0+dx*bend,y0+l,z0+dz*bend,c,1.37);
      grass.tri(p,p+2,p+1,p+1,p+2,p+3,p+2,p+4,p+3);
    }
  }
  grass.close();
}

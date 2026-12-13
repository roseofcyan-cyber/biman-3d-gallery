// 廊下中庭。单位为米，亲子蛙以局部 +Z 为吻部方向。
function buildObjects(T,H) {
  const frogs=H.group('亲子蛙'), lights=H.group('庭灯'), basin=H.group('蹲踞与竹筧');
  const pi=Math.PI,tau=2*pi, V=(...p)=>new T.Vector3(...p);
  function mat(name,color,roughness=.8,more={}) {
    const a=new T.MeshStandardMaterial({color,roughness,...more}); a.name=name; return a;
  }
  function group(p,x,y,z,scale=1) {
    const a=new T.Group(); p.add(a); a.position.set(x,y,z); a.scale.setScalar(scale); return a;
  }
  function mesh(p,g,m,x=0,y=0,z=0) {
    const a=new T.Mesh(g,m); p.add(a); a.position.set(x,y,z);
    a.castShadow=a.receiveShadow=true; return a;
  }
  function ball(p,m,c,r,n=16) {
    const a=mesh(p,new T.SphereGeometry(1,n,Math.max(6,n>>1)),m,...c);
    a.scale.set(...r); return a;
  }
  function block(p,m,c,r) {return mesh(p,new T.BoxGeometry(...r),m,...c)}
  function pole(p,m,start,end,r,rt=r,n=14) {
    const a=V(...start), b=V(...end), v=b.clone().sub(a);
    const t=mesh(p,new T.CylinderGeometry(rt,r,v.length(),n),m);
    t.position.lerpVectors(a,b,.5);t.quaternion.setFromUnitVectors(V(0,1,0),v.normalize()); return t;
  }
  function cord(p,m,path,r,n=14,w=7) {
    const c=new T.CatmullRomCurve3(path.map(a=>V(...a)));
    return mesh(p,new T.TubeGeometry(c,n,r,w,false),m);
  }
  function turn(p,m,arr,n=32) {
    return mesh(p,new T.LatheGeometry(arr.map(a=>new T.Vector2(a[0],a[1])),n),m);
  }
  function ring(p,m,x,y,z,r,w,n=32) {
    const a=mesh(p,new T.TorusGeometry(r,w,7,n),m,x,y,z);
    a.rotation.x=pi/2;return a;
  }

  // 同一陶坯坐标中的铁锈斑、釉下色和细碎窑变。背部和腿部各自排布斑点。
  const pottery=mat('ceramic',0xffffff,.364,{vertexColors:true});
  const black=mat('ceramic',0x171327,.136), rim=mat('ceramic',0xf6dca8,.28),
    line=mat('ceramic',0x462220,.58),iris=mat('ceramic',0x433758,.19),
    pearl=mat('ceramic',0xfff4d5,.18,{emissive:0x48403b});
  const clay=[0xc28b56,0x893f28,0xe2cd9e,0xe5b66d,0x72371d].map(c=>new T.Color(c));
  const noise=(x,y,z)=> Math.sin(17*x+3*y+4*Math.sin(9*z))*Math.cos(14*y-8*z)+
    .48*Math.sin(69*x+14*y)*Math.sin(34*y+32*z)+.24*Math.cos(148*z+175*x+79*y);
  function glaze(g,part) {
    const attr=g.attributes.position, rgb=[],c=new T.Color();
    for(let i=0;i<attr.count;i++) {
      const x=Math.abs(attr.getX(i)),y=attr.getY(i),z=attr.getZ(i), f=noise(x,y,z);
      const pat=part===0||part===1||part===4, isArm=part===1;
      const u=(z-.135*x+.004*f)/(isArm?.111:.15),v=(y+.21*z+.003*f)/(isArm?.105:.129);
      const j=Math.round(v), a=u+j*.474+.09*Math.cos(j*27);
      const dist=Math.hypot(a-Math.round(a), (v-j)*1.06);
      const ink=T.MathUtils.clamp((.318+.05*Math.cos(Math.round(a)*12.1+4*j)-dist)*14,0,1);
      c.copy(clay[part===2?2:0]);
      c.lerp(clay[3],Math.max(0,.29*f));
      if(pat)c.lerp(clay[1],ink*(part===4?.43:.93));
      if(part===3)c.lerp(clay[4],.2+.16*f);
      const grain=Math.sin(543*x+1123*y+683*z)*Math.cos(346*x-34*y+623*z);
      c.multiplyScalar((.96+.126*f+.129*grain)*(.60+.40*Math.min(1,y*4.5)));
      rgb.push(c.r,c.g,c.b);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));return g;
  }
  // 三次样条截面。各圈有单独的偏心、纵坡与拱度，吻端抬高并保留唇沟。
  function frog(p,small=false) {
    function form(rows,part,steps=42,layers=4,face=false) {
      const n=small?Math.ceil(steps*.65):Math.ceil(steps*1.85), k=(rows.length-1)*(small?3:layers*2);
      rows=rows.map(row=>row.concat(Array(7-row.length).fill(0)));
      const pts=[],idx=[];
      for(let i=0;i<=k;i++){
        const t=i/k*(rows.length-1), j=Math.min(rows.length-2,Math.floor(t)),v=t-j;
        const [y,rx,cz,rz,dy,cx,bend]=rows[j].map((b,r)=>{
          const a=rows[Math.max(0,j-1)][r]||0,c=rows[j+1][r]||0,d=rows[Math.min(rows.length-1,j+2)][r]||0;
          return b+.5*v*(c-a+v*(2*a-5*b+4*c-d+v*(3*b-a-3*c+d)));
        });
        for(let l=0;l<n;l++) {
          const u=l*tau/n, s=Math.cos(u),a=i*n+l,b=i*n+(l+1)%n;
          const z=cz+Math.max(.0001,rz)*s;
          const mouth=face?(.037*Math.exp(-Math.pow((z-.543)/.14,2))+.03*Math.exp(-Math.pow((z-.181)/.099,2)))*Math.exp(-Math.pow((y-.495)/.135,2)):0;
          pts.push(cx+Math.sin(u)*Math.max(.0001,rx),y+dy*s+bend*s*s+mouth,z);
          if(i<k)idx.push(a,b,a+n,b,b+n,a+n);
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();
      return mesh(p,glaze(g,part),pottery);
    }
    // 后臀、鼓出的咽囊、釉色分界和吻部。
    form([[.052,0,-.09,0],[.067,.224,-.13,.21],[.128,.321,-.127,.349],
      [.242,.38,-.105,.431,.023],[.37,.351,-.069,.412,.052],[.477,.296,-.009,.33,.073],
      [.556,.209,.016,.231,.065],[.595,.131,.045,.146,.042],[.612,0,.078,0,0]],0,76,6);
    form([[.063,0,.048,0],[.096,.139,.107,.146,.018],[.192,.214,.206,.219,.059],
      [.334,.253,.273,.275,.106],[.414,.266,.332,.314,.133],[.472,.274,.391,.302,.133,0,.012],
      [.499,.25,.413,.27,.121],[.52,0,.433,0,0]],2,54,4,true);
    form([[.444,0,.347,0],[.464,.246,.356,.298,.132],[.484,.285,.37,.318,.126,0,.022],
      [.497,.284,.367,.32,.12,0,.023],[.534,0,.4,0,0]],3,52,3,true).material=line;
    form([[.474,0,.323,0],[.493,.264,.348,.305,.136],[.505,.307,.364,.329,.12,0,.012],
      [.548,.323,.366,.344,.097,0,.013],[.607,.295,.364,.335,.073],
      [.676,.248,.349,.295,.037],[.716,.187,.313,.212,.007],[.725,0,.304,0,0]],4,62,5,true);
    for(const side of [-1,1]) {
      const s=side, n=small?12:24;
      form([[.577,0,.326,0,0,s*.166],[.639,.118,.321,.15,.002,s*.176],
        [.72,.127,.321,.141,.007,s*.171],[.789,.093,.32,.094,0,s*.179],[.823,0,.32,0,0,s*.18]],3,32);
      const eye=group(p,s*.232,.728,.354);
      eye.rotation.order='YXZ';eye.rotation.y=s*1.04;eye.rotation.x=-.30;
      ball(eye,line,[0,0,0],[.103,.088,.051],n);
      ball(eye,rim,[0,.006,.015],[.094,.079,.048],n);
      ball(eye,iris,[0,.008,.033],[.072,.064,.04],n);
      ball(eye,black,[.001,.01,.043],[.06,.052,.038],n);
      ball(eye,pearl,[-.02,.036,.075],[.012,.008,.004],10);
      ball(eye,pearl,[.031,-.005,.076],[.004,.004,.003],8);
      // 鼻孔与鼻翼
      const nose=group(p,s*.104,.699,.642); nose.rotation.y=s*.42;nose.rotation.x=-.58;
      ball(nose,line,[0,0,0],[.017,.008,.009],12);
      cord(nose,rim,[[-.019,0,0],[-.012,.01,.001],[.007,.011,.003],[.018,.004,0]],.003,6,5);
      // 收拢的髋膝和后踵
      form([[.033,0,-.248,0,0,s*.249],[.061,.099,-.241,.208,.013,s*.244],
        [.11,.147,-.245,.249,.01,s*.259],[.218,.142,-.212,.243,.055,s*.256],
        [.304,.114,-.207,.185,.055,s*.252],[.36,0,-.178,0,0,s*.249]],0,44,5);
      form([[.024,0,-.405,0,0,s*.303],[.06,.078,-.407,.115,0,s*.324],
        [.137,.087,-.429,.109,0,s*.339],[.19,.068,-.424,.081,0,s*.343],
        [.211,0,-.421,0,0,s*.342]],1,28,3);
      // 从肩关节至掌缘连续收放，两侧略错位。
      const off=s<0?-.09:-.054;
      form([[.022,0,.412+off,0,0,s*.287],[.034,.091,.417+off,.098,0,s*.292],
        [.071,.092,.376+off,.111,0,s*.301],[.107,.069,.295+off*.53,.105,.001,s*.327],
        [.154,.068,.218,.095,0,s*.338],[.213,.075,.188,.093,.018,s*.341],
        [.295,.109,.191,.122,.015,s*.331],[.369,.11,.225,.116,.023,s*.303],
        [.416,.08,.223,.086,.017,s*.265],[.446,0,.211,0,0,s*.222]],1,38,5);
      for(let i=0;i<4;i++) {
        const f=i-1.5,l=.558-.026*f*f+off;
        const pts=[[s*(.288+.031*f),.054,.397+off],[s*(.288+.042*f),.039,.457+off],
          [s*(.278+.056*f),.025,l-.035],[s*(.276+.068*f),.018,l]];
        const digit=cord(p,pottery,pts,.018,small?5:10,small?5:8);
        glaze(digit.geometry,3);
        const toe=ball(p,matToe,pts[3],[.023,.014,.029],small?8:12);
        toe.rotation.y=s*f*.31;
        if(!small) {
          const h=[[s*.327,.061,-.411],[s*(.346+.011*f),.038,-.301],
            [s*(.371+.032*f),.019,-.165],[s*(.395+.046*f),.015,-.055-.036*f*f]];
          cord(p,matToe,h,.018,9,7);ball(p,matToe,h[3],[.019,.012,.03],10);
        }
      }
    }
  }
  const matToe=mat('ceramic',0x975b31,.375);
  const mother=group(frogs,1.037,0,-3.48);mother.rotation.y=-1.13;
  mother.scale.set(.90,.966,.961);
  frog(mother);
  const child=group(mother,.077,.454,-.158,.345);
  child.rotation.order='YXZ'; child.rotation.x=-.356;child.rotation.y=-.26;
  frog(child,true);

  const stone=mat('rock',0x8b9081), dark=mat('rock',0x62695c),
    moss=mat('rock',0x798463),pale=mat('rock',0xa6a794),core=mat('andle',0xffdf93,.95,
      {emissive:0xffc85f,emissiveIntensity:2.05});
  function lantern(x,z,h,angle) {
    const p=group(lights,x,0,z,h/.975);
    if(h>1) p.scale.x=p.scale.z=1.24;
    p.rotation.y=angle;
    // 根石、竿、中节、莲座和火袋
    turn(p,dark,[[0,-.04],[.24,-.04],[.239,.036],[.211,.066],[.164,.072],[.121,.118],[.082,.139],[0,.141]],24);
    turn(p,stone,[[0,.096],[.125,.096],[.126,.132],[.107,.162],[.106,.184],[.126,.19],[.127,.215],
      [.102,.231],[.101,.374],[.119,.384],[.124,.415],[.104,.43],[.105,.601],
      [.124,.613],[.125,.644],[.151,.661],[.184,.736],[0,.749]]);
    turn(p,moss,[[0,.707],[.154,.713],[.203,.73],[.219,.751],[.221,.826],[.211,.843],[.17,.852],[0,.852]]);
    turn(p,dark,[[0,.847],[.167,.847],[.169,.874],[.143,.886],[0,.886]],8);
    ring(p,pale,0,.83,0,.212,.008);
    const fire=block(p,core,[0,.975,0],[.161,.149,.161]);fire.castShadow=false;
    for(let i=0;i<4;i++){
      const k=group(p,0,0,0);k.rotation.y=i*pi/2;
      block(k,stone,[.093,.974,.093],[.077,.189,.077]);
      block(k,dark,[0,.974,.093],[.159,.17,.021]);
      block(k,stone,[0,.974,.117],[.149,.17,.019]);
      for(const s of [-1,1]){
        block(k,stone,[s*.059,.975,.13],[.021,.118,.014]);
        block(k,stone,[0,.975+s*.055,.13],[.127,.015,.014]);
      }
      const a=block(k,core,[0,.975,.128],[.095,.095,.005]);a.castShadow=false;
      cord(k,moss,[[0,1.104,.166],[0,1.103,.218],[0,1.136,.247],[0,1.17,.232],[0,1.168,.202]],.022,14,9);
      ball(k,stone,[0,1.167,.207],[.024,.022,.021]);
    }
    const cap=group(p,0,1.053,0); if(h>1)cap.scale.y=.825;
    const roof=group(cap,0,-1.053,0);
    turn(roof,dark,[[0,1.053],[.146,1.053],[.172,1.064],[.177,1.082],[.206,1.087],[0,1.1]],20);
    turn(roof,moss,[[0,1.08],[.206,1.08],[.217,1.103],[.211,1.129],[.193,1.16],[.187,1.213],
      [.174,1.279],[.153,1.327],[.128,1.351],[.096,1.361],[.055,1.366],[0,1.366]],40);
    turn(roof,pale,[[0,1.36],[.06,1.36],[.067,1.373],[.061,1.388],[.082,1.397],[.083,1.423],
      [.063,1.447],[.028,1.451],[.021,1.482],[0,1.52]],24);
    for(let i=0;i<14;i++){
      const a=i*tau/14;
      const petal=ball(p,moss,[.164*Math.sin(a),.072,.164*Math.cos(a)],[.033,.031,.062],12);
      petal.rotation.order='YXZ';petal.rotation.y=a;petal.rotation.x=.46;
    }
  }
  lantern(-2.04,-4.37,.975,.42);
  lantern(-2.385,-6.31,1.41,.32);

  const b=group(basin,-2.43,0,-4.16), bamboo=mat('bamboo',0x857548),
    node=mat('bamboo',0xb6a167), cordage=mat('bamboo',0x574029), hollow=mat('bamboo',0x30271b),
    wet=mat('rock',0x454f45,.39), water=mat('water',0x416067,.115,{metalness:.26});
  // 立式石钵。内腔下切，沿石柱生成竖向凿痕。
  const tub=turn(b,stone,[[0,-.05],[.241,-.049],[.265,.016],[.268,.206],[.262,.445],
    [.261,.685],[.252,.717],[.234,.738],[.17,.738],[.155,.72],[.151,.657],[.13,.59],[0,.58]],86);
  const a=tub.geometry.attributes.position;
  for(let i=0;i<a.count;i++) {
    const x=a.getX(i),z=a.getZ(i),y=a.getY(i),u=Math.atan2(z,x);
    const d=1+.009*Math.sin(31*u+.4*y)+.012*Math.cos(7*u)+.009*Math.sin(13*u-2*y);
    a.setXYZ(i,x*d,y+.003*Math.sin(6*u),z*d);
  }
  tub.geometry.computeVertexNormals();
  pole(b,water,[0,.691,0],[0,.702,0],.155,.155,48);
  ring(b,wet,0,.718,0,.153,.004,42);
  const sp=group(b,-.182,0,-.298);
  pole(sp,bamboo,[0,-.06,0],[0,1.166,0],.033,.03,20);
  for(const h of [.14,.435,.714,.955,1.151])pole(sp,node,[0,h,0],[0,h+.012,0],.035,.035,18);
  pole(sp,hollow,[0,1.165,0],[0,1.167,0],.022);
  const q=[.183,.931,.276];
  pole(sp,bamboo,[-.052,1.013,-.078],q,.029,.027,20);
  pole(sp,node,[.127,.951,.192],[.132,.949,.2],.031,.031,20);
  pole(sp,hollow,q,[.184,.9306,.2775],.020,.02,20);
  for(let i=0;i<5;i++) ring(sp,cordage,0,.971+i*.01,0,.037,.006,20);
  cord(sp,water,[q,[.197,.911,.297],[.213,.853,.324],[.229,.703,.346]],.0045,14,6);
  for(const r of [.028,.054,.079])ring(b,water,.047,.703,.048,r,.0016);
  for(const z of [.111,.158])pole(b,bamboo,[-.226,.747,z],[.246,.747,z],.009);
  const dipper=group(b,.052,.762,.119);dipper.rotation.y=.51;
  turn(dipper,node,[[0,0],[.047,0],[.049,.049],[.044,.05],[.041,.006],[0,.006]],20);
  pole(dipper,bamboo,[-.048,.021,0],[-.342,.004,0],.009,.007);
}

function makeShot(T,H,K,id){
 const {cos,sin,PI:P,abs,sqrt,max,min,pow,floor,exp}=Math,tau=P*2,{M,cam,put,pot,hemi,sky,fog,sun,point,G,B,r,ball,rod,ring,arc,ease,mix,pick,V}=K;
 const pt=(x,y,z)=>[x,y,z],group=name=>H.group(name);
 const glow=(hex,q=1,label='灯芯')=>{let m=M(0x292424,label,.68);m.emissive.set(hex);m.emissiveIntensity=q;return m};
 function grid(g,m,A,N,fn,name){
  const p=[],c=[],ix=[],uv=[];
  for(let i=0;i<=A;i++)for(let j=0;j<=N;j++){
    let [x,y,z,col]=fn(i/A,j/N);p.push(x,y,z);uv.push(i/A,j/N);
    if(col!==undefined){if(Array.isArray(col))c.push(...col);else c.push(col,col,col)}
    if(i<A&&j<N){let a=(N+1)*i+j,b=a+N+1;ix.push(a,b,a+1,a+1,b,b+1)}
  }
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  if(c.length){geo.setAttribute('color',new T.Float32BufferAttribute(c,3));m.vertexColors=true}
  m.side=T.DoubleSide;let o=put(g,geo,m);if(name)o.name=name;return o
 }
 function box(g,m,x,y,z,a,b,h,d=.018,s=3){
  d=min(d,a*.38,b*.38,h*.38);let shape=new T.Shape(),w=a/2-d,v=b/2-d;
  shape.moveTo(-w,-v);shape.lineTo(w,-v);shape.lineTo(w,v);shape.lineTo(-w,v);shape.closePath();
  return put(g,new T.ExtrudeGeometry(shape,{depth:h-2*d,bevelThickness:d,bevelSize:d,bevelSegments:s,curveSegments:2}),m,x,y,z-h*.5+d)
 }
 function ringZ(g,m,x,y,z,r1,r2,n=32){let a=ring(g,m,x,y,z,r1,r2,n);a.rotation.set(0,0,0);return a}
 function axis(g,m,x,y,z,len,h,w,ang){let a=B(g,m,x,y,z,len,h,w);a.rotation.z=ang;return a}
 function oval(g,m,x,y,z,w,h,d,a){let o=ball(g,m,x,y,z,w,h,d);o.rotation.z=a;return o}
 function tableLeg(g,m,x,y,z,r,h){
    return pot(g,m,x,y,z,[[0,0],[.75,0],[.81,.023],[.81,.05],[.59,.06],[.78,.095],[.56,.145],[.41,.21],[.54,.54],[.59,.59],[.88,.632],[.94,.668],[.67,.717],[.56,.786],[.86,.793],[.9,.817],[.7,.858],[1,.91],[1,1],[0,1]].map(([a,b])=>[a*r,b*h]),16)
 }
 const turn=(g,x,y,z,yaw)=>G(g,x,y,z,yaw);
 const wood=[0x58382a,0x673b2e,0x4a281e,0x855b46,0x4d3030].map(c=>M(c,'雕木',.52));
 const brass=M(0xc08a47,'黄铜',.31,.46),bronze=M(0x6a4832,'黄铜',.38,.31),ebony=M(0x251b1c,'乌木',.37),ivory=M(0xe3d7ba,'骨质',.46),gilt=M(0xffd897,'金线',.28,.48);
 const vis=(name,from,to,fov)=>H.views.push([name,from,to,fov]);
 if(id===6){
   K.seed(61343);
   const stone=[0x363f47,0x454945,0x555b5f,0x474f50,0x3f464c].map(c=>M(c,'青石',.82)),rock=()=>pick(stone),night=M(0x1b2329,'檐阴'),slate=M(0x252b36,'鳞瓦',.59),trim=M(0x60636b,'窗眉'),rust=M(0x242934,'锻铁',.5,.29),blk=M(0x19202a,'锻铁',.52,.29),coping=M(0x393c48,'帽石'),step=M(0x434e54,'踏步');
   const panes=[glow(0xffc781,.39),glow(0xffe099,.193),glow(0xc7d8d8,.125),glow(0xff966f,.54),glow(0x73849c,.046),glow(0xffefca,.249)],tracery=M(0x494438,'铜棂',.58,.21);
   const house=group('夜色里的洋馆'),face=G(house,5.87,1.45,-23.52,.619);
   function arch(g,m,x,y,z,R,w=.043){
     const A=[];for(let j=0;j<=16;j++){let a=P*j/16;A.push([x+R*cos(a),y+R*sin(a),z])}
     return arc(g,m,A,w,16,6)
   }
   function win(g,x,y,z,w,h,lit,stonework=1){
      let s=G(g,x,y,z),W=w/2;
      B(s,night,0,h/2,-.01,w+.19,h+.17,.135);B(s,lit,0,h/2,.069,w,h,.026);
      for(let d of [-1,1]){
       B(s,rock(),d*(W+.071),h/2,.046,.134,h+.16,.194);
       B(s,trim,d*(W+.022),h/2,.136,.038,h+.081,.081);
       B(s,night,d*(W+.129),h*.61,.08,.024,.72*h,.17)
      }
      for(let k=-1;k<2;k++)B(s,tracery,k*w*.25,h/2,.102,.019,h,.033);
      let n=max(4,floor(h/.49));for(let j=0;j<=n;j++)B(s,tracery,0,h*j/n,.102,w,.019,.038);
      for(let j of [.02,.94])B(s,coping,0,h*j,.124,w+.06,.056,.061);
      B(s,stone[3],0,-.12,.04,w+.44,.158,.298); B(s,trim,0,-.035,.128,w+.39,.049,.282);
      if(!stonework)return;
      B(s,night,0,h+.26,.024,w+.19,.476,.178);arch(s,trim,0,h,.114,W+.132,.075);
      arch(s,rock(),0,h,.14,W+.029,.045);
      for(let d of [-1,1]){
        B(s,trim,d*(W+.082),h,.151,.256,.112,.269);
        arc(s,tracery,[[0,h,.162],[d*W*.55,h+.05,.15],[d*W*.67,h+.259,.15],[d*W*.356,h+.33,.15],[d*W*.297,h+.178,.15]],.03,8,5);
      }
      ball(s,stone[3],0,h+.209,.163,.101,.135,.068);
   }
   function post(g,x,y,z,h,a){
    let o=G(g,x,y,z);
    B(o,rock(),0,h*.5,0,a*.83,h,a*.85);
    for(let i=0;i<=h/.366;i++)B(o,rock(),0,i*.366+.148,0,a+.027,.344,a+.011);
    for(let [d,w,b] of [[.133,1.46,.266],[.332,1.25,.139],[h-.348,1.16,.089],[h-.149,1.4,.221],[h,1.58,.09]])B(o,stone[2],0,d,0,w*a,b,w*a)
   }
   for(let [x,width,top] of [[-14.35,10.7,13.14],[-4.22,9.57,12.48],[6.71,12.32,10.61]]){
    B(face,stone[1],x,top*.5,-3.04,width,top,6.09);
    B(face,slate,x,top+.47,-2.89,width+.21,1.16,6.23);
    for(let [y,b,d] of [[.423,.687,.382],[3.9,.27,.316],[4.142,.092,.388],[8.839,.376,.265],[9.124,.158,.417],[top-.38,.15,.32],[top,.327,.666]]){
       B(face,rock(),x,y,.08,width+.02,b,d);B(face,trim,x,y+.135,.109,width+.094,.067,d+.048)
    }
    let n=floor(width/1.62);
    for(let j=0;j<n;j++){
      let X=x+(j+.5-n/2)*width/n;
      win(face,X,4.722,.042,1.017,3.026,j%4===2?panes[5]:j%3?panes[2]:panes[4]);
      win(face,X,.82,.042,.768,1.972,panes[4],0);
      if(j%2===1)win(face,X,9.57,.075,.768,1.006,panes[j===3?1:4],0)
    }
    for(let j=0;j<width/.361;j++)B(face,stone[0],x-width/2+j*.361,top-.327,.217,.217,.318,.29)
   }
   function tower(x,z,R,h,n,dome){
    let g=G(face,x,0,z);
    let shaft=rod(g,stone[0],[0,.01,0],[0,h,0],R,R,n);shaft.rotation.y=P/n;
    for(let [y,a,b] of [[.25,1.17,.52],[3.98,1.084,.31],[4.227,1.06,.188],[8.78,1.076,.18],[9,1.12,.29],[9.295,1.142,.146],[h-.277,1.044,.24],[h,1.127,.215]]){
       if(y>h)continue;let q=rod(g,rock(),[0,y-b/2,0],[0,y+b/2,0],a*R,a*R,n);q.rotation.y=P/n;
       ring(g,trim,0,y+b/2,0,a*R,.038,n)
    }
    for(let i=-floor(n/3);i<=1;i++){
      const panel=G(g,0,0,0,i*tau/n),front=R*cos(P/n);
      let size=2*R*sin(P/n);
      if(dome!==2){
        win(panel,0,4.48,front+.012,.653*size,3.53,panes[(i+7)%3===0?1:5]);
        post(panel,size/2,3.831,front,4.91,.233);
        for(let k=-1;k<=1;k++)B(panel,stone[4],k*.18,3.359,front,.068,.81,.124);
        if(h>10.79)win(panel,0,9.693,front,.625,1.233,dome?panes[3]:panes[4],0)
      }else {
        win(panel,0,5.02,front+.009,.74,3.226,panes[4]);
        win(panel,0,9.61,front,.526,1.49,panes[1],0);
        post(panel,.5*size,4.679,front,4.525,.186)
      }
    }
    if(dome){
      const prof=[[1.12,0],[1.12,.185],[1.02,.193],[.96,.592],[.91,1.013],[.726,1.604],[.431,2.165],[.118,2.511],[0,2.621]];
      pot(g,slate,0,h,0,prof.map(([q,y])=>[q*R,y]),n*2);
      for(let i=0;i<n;i++)arc(g,stone[0],prof.map(([q,y])=>[(q*R+.011)*cos(i*tau/n),h+y,(q*R+.011)*sin(i*tau/n)]),.026,11,5);
      rod(g,blk,[0,h+2.486,0],[0,h+3.96,0],.082,.015);ball(g,blk,0,h+2.746,0,.145)
    }else for(let j=0;j<23;j++){let a=j*tau/23;rod(g,coping,[R*cos(a),h,R*sin(a)],[R*cos(a),h+.81,R*sin(a)],.078)}
    return g
   }
   tower(-15.21,1.242,2.37,11.072,9,0);
   tower(-8.02,1.154,2.257,11.49,10,1);
   tower(.36,.452,2.247,11.82,12,2);
   const port=G(face,.227,0,2.859,-.451);
   B(port,stone[0],0,2.05,-1.29,4.157,4.154,2.671);
   for(let x of [-1.733,-.517,.694,1.826]){
      post(port,x,0,.066,3.311,.295);
      B(port,stone[2],x,3.145,.131,.58,.23,.514)
   }
   for(let x of [-1.122,.089,1.273]){
      B(port,night,x,1.48,.116,.963,2.853,.108);arch(port,trim,x,2.44,.296,.447,.087);
      for(let s of [-1,1])B(port,slate,x+s*.211,1.271,.177,.285,1.962,.033);
   }
   B(port,rock(),0,3.415,.021,4.461,.32,1.07);B(port,trim,0,3.612,.047,4.58,.105,1.124);
   for(let j=-12;j<=12;j++)B(port,stone[1],j*.168,3.96,.492,.067,.68,.069);
   B(port,trim,0,4.32,.492,4.336,.129,.174);
   win(port,0,4.52,-.329,.622,2.618,panes[0]);
   for(let i=0;i<4;i++)B(port,step,0,i*.121-.236,.491,4.466,.132,2.32-i*.361);
   const gate=G(group('门柱与铁艺围栏'),5.301,1.238,-14.8,.585);
   function spikes(o,x,z,w,h){
     B(o,blk,x,2.77,z,w,.069,.084);B(o,blk,x,2.96,z,w,.071,.089);
     B(o,rust,x,h-.092,z,w,.052,.07);
     const N=Math.ceil(w/.152);
     for(let j=0;j<N;j++){
       let u=x+(j+.5-N*.5)*w/N,L=h+.038*cos(u*.44);
       B(o,rust,u,L*.5,z,.036,L,.036);
       rod(o,rust,[u,L-.03,z],[u,L+.227,z],.056,.006,4);
       if(j%6===0)ball(o,coping,u,L-.102,z,.06,.076,.06,6)
     }
     let a=G(o,x,h+.027,z);
     for(let j of [-1,1]){
       arc(a,rust,[[j*1.069,0,0],[j*.625,.087,0],[j*.491,.236,0],[j*.266,.487,0],[j*.138,.376,0],[j*.21,.277,0],[j*.283,.326,0]],.027,14,5);
       arc(a,rust,[[0,.056,0],[j*.257,.093,0],[j*.305,.227,0],[j*.222,.176,0]],.028,8,6);
       for(let n=0;n<4;n++)ringZ(a,rust,j*(.4+n*.221),.053,0,.107,.016,12)
     }
     rod(a,blk,[0,-.477,.027],[0,.905,.027],.046,.023);
     for(let t=0;t<3;t++)oval(a,blk,.066*(t-1),.715+.087*(t%2),.035,.044,.168,.042,-(t-1)*.56)
   }
   for(let s of [-1,1]){
    const len=s<0?3.39:3.89;
    for(let i=0;i<(s<0?5:3);i++){
      let x=s*(1.75+i*len);
      B(gate,night,x,.906,.029,.508,1.812,.613);
      B(gate,stone[0],x,1.808,.021,.61,.12,.672);
      if(i===0){
        B(gate,stone[0],x,1.812,0,.874,3.625,.845);B(gate,night,x,3.651,0,1.01,.126,1.035);
        rod(gate,blk,[x,3.692,0],[x,4.352,0],.325,.114);ball(gate,blk,x,4.376,0,.187,.239,.145);
        for(let k of [-1,1]){oval(gate,rust,x+.176*k,4.31,0,.113,.394,.073,-k*.472);arc(gate,blk,[[x,4.232,0],[x+.323*k,4.083,0],[x+.26*k,3.983,0]],.046,6)}
      }
      let u=x+s*len*.5;
      B(gate,stone[0],u,.441,0,len,.882,.401);
      for(let y of [.081,.194,.812])B(gate,rock(),u,y,0,len,.092,.507);
      spikes(gate,u,.041,len,3.212)
    }
   }
   let wicket=G(gate,-2.62,0,.062);
   B(wicket,stone[0],0,3.115,.041,1.46,.487,.63);
   B(wicket,night,-.68,1.792,.041,.199,3.584,.714);
   for(let k=-4;k<5;k++)B(wicket,rust,k*.106,1.273,.32,.032,2.546,.038);
   for(let y of [.151,1.124,2.52])B(wicket,blk,0,y,.293,1.084,.065,.061);
   const path=group('石阶与木扶手');
   B(path,night,0,.851,-16,46,.79,18);
   for(let r0=0;r0<13;r0++){
      let d=-15.67+r0*.651,x=-d*.311+.432;
      for(let b of [-1,1])B(path,step,x+b*.845,1.245,d,1.682,.039,.642).rotation.y=.032
   }
   for(let i=0;i<15;i++){
      let h=1.27-.127*i,d=-7.138+i*.308;
      B(path,step,1.137+.115*(d+7.14),h-.237,d,3.31,.453,.367);
      B(path,trim,1.137+.115*(d+7.14),h-.018,d+.14,3.37,.052,.055)
   }
   function railing(a,b,n){
      const delta=V(...b).sub(V(...a)),lev=[.094,.802];
      for(let i=0;i<=n;i++){
        let p=V(...a).addScaledVector(delta,i/n);
        B(path,blk,p.x,p.y+.402,p.z,.055,.804,.055)
      }
      for(let h of lev){
       let p=V(...a),q=V(...b);p.y+=h;q.y+=h;rod(path,rust,p.toArray(),q.toArray(),h<.2?.034:.063)
      }
   }
   for(let s of [-1,1]){
     let x=1.15+1.579*s;
     railing([x,1.26,-7.176],[x+.486,-.58,-2.77],20);
     railing([x,1.26,-7.176],[x+6*s,2.255,-8.8],32);
     B(path,stone[0],x,1.723,-7.176,.145,.924,.162)
   }
   const plants=group('紫杉与夜庭'),pop=[0x152834,0x1d3431,0x203436,0x183230].map(c=>M(c,'树影'));
   let shrub=G(plants,5.301,1.238,-14.8,.585);
   for(let k=0;k<37;k++){
      let x=r(-15,10);if(abs(x)<2.8)continue;
      let z=r(-4,-1.35),h=r(1.87,4.33);
      rod(shrub,night,[x,0,z],[x,h-.3,z],.111,.027,8);
      for(let j=0;j<6;j++){
       let e=V(x+r(-.77,.77),h+r(-1.36,.38),z+r(-.773,.466));
       rod(shrub,night,[x,h*.41,z],e.toArray(),.049,.013,6);
       ball(shrub,pick(pop),e.x,e.y,e.z,r(.541,.95),r(.41,.89),.705,7);
       for(let i=0;i<21;i++){
         let a=r(0,tau),b=r(-1.38,1.412);
         let c=ball(shrub,pick(pop),e.x+.717*cos(a)*cos(b),e.y+.633*sin(b),e.z+.527*sin(a),r(.082,.233),.147,.156,5);c.rotation.z=r(-1,1)
       }
      }
   }
   for(let i=0;i<6;i++){
    const g=G(plants,-10.5-i*.81,.37,-16-i*.258);
    rod(g,blk,[0,0,0],[r(1,2),12,0],.259,.033)
   }
   let flag=G(face,-18.8,11.8,-1.2);
   rod(flag,rust,[0,0,0],[0,3.86,0],.044,.034);
   grid(flag,M(0x482439,'绒旗'),18,9,(s,t)=>[-2.19*s,3.79-.25*s-.65*t+.14*sin(s*9),.15*sin(s*8+2*t)]);
   // The gate sits on a continuous terrace. The two short flanking flights
   // rise behind the rails; the half storey beneath them is a solid retaining wall.
   const lower=group('夜庭 · 侧阶、承重拱基与坡地');
   B(lower,night,0,-1.13,-10,74,1.046,56);
   B(lower,night,0,-.161,-16,46,1.24,18.02);
   for(const side of [-1,1]){
     let X=1.15+1.579*side;
     for(let j=0;j<17;j++){
       let t=(j+.5)/17,x=X+side*t*6,z=-7.176-t*1.624,y=1.247+.995*t;
       B(lower,rock(),x,(y-.675)/2,z-.943,.358,y+.675,1.928);
       B(lower,step,x,y-.031,z-.947,.374,.059,2.051);
       B(lower,trim,x,y-.078,z+.034,.379,.044,.073);
       B(lower,stone[0],x,y-.196,z+.019,.37,.084,.064);
       if(j%4===3||j===16){
          B(lower,coping,x,(y-.785)/2,z+.073,.249,y+.573,.21);
          for(const Y of [y-.202,.134])B(lower,stone[3],x,Y,z+.074,.334,.129,.289)
       }
     }
     // Parapet of the descending flight, with its treads and the ground behind it.
     for(let k=0;k<15;k++){
       const x=X+.115*k*.308+.115*side,z=-7.138+k*.308,y=1.241-k*.127;
       B(lower,night,x,(y-.81)*.5,z,.245,y+.77,.319);
       B(lower,coping,x,y-.064,z,.261,.115,.339)
     }
     B(lower,stone[0],X+side*9.21,.684,-10.317,6.51,3.081,3.14);
     B(lower,coping,X+side*9.21,2.204,-10.317,6.59,.118,3.22);
     railing([X+side*6.01,2.255,-8.8],[X+side*12.31,2.255,-8.8],34);
     // Trimmed yews and ferns fill the triangle of ground between the stair flights.
     for(let k=0;k<91;k++){
       const x=X+side*r(.68,8.43),z=r(-6.901,-3.11),h=r(.151,.533);
       ball(lower,pick(pop),x,-.595+h*.318,z,h*1.82,h,h*1.63,7);
       for(let j=0;j<8;j++){
         const a=r(0,tau),q=h*r(.292,.877);
         ball(lower,pick(pop),x+q*cos(a),-.595+h*r(.7,1.31),z+q*sin(a),q*.68,q*.43,q*.64,5)
       }
     }
   }
   // Fine blue ground light catches the worn step edges rather than the sky showing through.
   point(0x80beef,5.1,7.52,[.465,.119,-3.194]);
   point(0x97bbe8,6.83,8.461,[-2.64,2.406,-6.111]);
   point(0xffd794,10.71,6.352,[6.886,4.519,-19.12]);
   hemi(0x9ebedb,0x73a7a7,.782);sky(0x071331,0x2b517b,0x101529,.74);fog(0x162c39,8,49);
   sun(0xa3cfe5,.51,[-1.83,8.43,-4.83],[0,1.04,-15.115],19);H.shadow=true;
   point(0xffebbc,3.029,5.6,[.14,7.1,-15.8]);point(0xffd1b1,4.751,5.7,[7.08,6.75,-19]);point(0x75b4ff,4.146,6,[2.2,3.17,-5.83]);point(0xffbc8e,1.94,3.72,[7.681,2.18,-19.96]);
   H.aperture=.00247;H.bloom=.294;H.exposure=.926;
   H.pose=(p,t)=>{let s=ease(p);cam([-.146+1.219*s,1.106+.225*s,-1.341*s],[.371+1.742*s,5.141+.038*s,-20.1],43.6);H.focus=14.763+3.096*s};
   vis('锻铁大门',[3.27,2.379,-9.563],[5.607,3.076,-15.638],45);
   vis('塔楼与券窗',[2.188,5.298,-9.221],[.38,9.472,-17.185],53);
   vis('门廊',[5.577,2.07,-15.29],[7.47,4.378,-20.949],53);
   return
 }
 // Each cushion is one closed soft shell. A separate welt follows its equator.
 function plump(g,m,x,y,z,a,b,c,s=0,trim=null,k=0){
   let o=G(g,x,y,z),nc=(v,n)=>Math.sign(v)*pow(abs(v),n);
   function skin(t,u){
     let angle=t*tau,lat=(u-.5)*P,qq=nc(cos(lat),.398);
     let X=nc(cos(angle),.419)*qq,Y=nc(sin(lat),.495),Z=nc(sin(angle),.419)*qq;
     let seam=pow(abs(X),8)*sin(Z*19+Y*2)+pow(abs(Z),8)*cos(X*21-Y*4);
     let wobble=s*(.017*sin(7*angle+3*lat)+.021*cos(4*angle-2*lat)+.029*seam);
     return [X*a*(1+wobble)*.5,Y*b*(1+wobble+.036*s*seam)*.5,Z*c*(1+wobble)*.5,1.+wobble-.014*s*seam]
   }
   grid(o,m,56,26,skin);
   if(trim)arc(o,trim,Array.from({length:64},(_,i)=>skin(i/64,.5).slice(0,3)),.0047,80,6,true);
   o.rotation.x=k;return o
 }
 function curtain(g,m,x,y,z,w,h,flutes,relief){
   function path(t,u){
     let a=t*flutes*tau+.11*cos(u*4+2*t),crinkle=.46*cos(a)+.18*sin(a*2+.9)+.058*cos(a*3.2)+.12*cos(a*.4+u);
     let k=.71+.35*u;return [x+w*((t-.5)*(.936+.113*u)+.009*sin(t*7+u)),y+h*(1-u)+relief*(.36*crinkle-.081)*u,z+crinkle*k*relief,.719-.193*cos(a+1.39)+.07*cos(2*a)*u+.078*u]
   }
   grid(g,m,Math.ceil(flutes*13),25,path);
   for(let u of [.993,.976])arc(g,m,Array.from({length:67},(_,i)=>path(i/66,u).slice(0,3)),min(.0091,h*.00281),95,5)
 }
 if(id===7){
   K.seed(713);
   const room=group('客厅 · 柱廊和落地帘'),wall=G(room,0,0,-7.361,-.693);
   const coal=M(0x282628,'壁板'),slate=M(0x44484c,'壁板'),arch=M(0x76716d,'壁板'),bark=M(0x4e3833,'饰带'),smoke=M(0x989098,'石灰'),silk=M(0xb32713,'丝绒',.71),thin=M(0xc3311d,'金线锦'),black=M(0x1a1416,'钢琴漆',.238,.104);
   let floorPaint=M(0x9c8a8c,'水磨岩',.417);
   floorPaint.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 salon;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsalon=(modelMatrix*vec4(position,1.)).xyz;');
     s.fragmentShader='varying vec3 salon;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 p=salon;
        float d=dot(p.xz,vec2(.634,.804));
        float streak=pow(max(.0,.5+.5*cos(d*2.58)),6.)+pow(max(0.,cos(d*2.58+.3)),14.)*.43;
        outgoingLight+=vec3(.085,.128,.198)*(streak*.96+.4)*smoothstep(1.2,5.2,-p.z);
        outgoingLight+=vec3(.057,.011,.008)*smoothstep(-4.,-1.,p.z);
        #include <opaque_fragment>
     `)
   };
   B(room,floorPaint,0,-.068,-5.1,32,.136,22);B(room,slate,0,5.93,-5,32,.21,22);
   B(wall,coal,-2.62,2.898,-.213,23.93,5.8,.32);
   for(let y of [.153,4.62,5.211,5.75])B(wall,bark,-2.62,y,.046,24,.18,.36);
   let dusk=glow(0x9acedf,.458,'雾蓝玻璃'),peach=glow(0xf1c89a,.45,'拱窗');
   for(let x of [-11.92,-10.273,-8.628,-6.983,-5.338,-3.693,-2.048,-.403,4.72,6.365]){
      B(wall,dusk,x,2.321,.052,1.49,4.312,.09);
      for(let d of [-1,1]){
        B(wall,arch,x+.786*d,2.36,.156,.129,4.563,.257);
        B(wall,arch,x+.289*d,2.36,.109,.036,4.52,.074)
      }
      for(let j=0;j<=8;j++)B(wall,smoke,x,.268+j*.512,.108,1.502,.031,.073);
      curtain(wall,silk,x+.128,.025,.348,1.375,4.58,8,.144);
      curtain(wall,thin,x+.128,4.145,.452,1.516,.594,9,.122);
      arc(wall,brass,[[x-.734,4.332,.535],[x,4.039,.538],[x+.751,4.332,.535]],.015,24);
      for(let s of [-1,1]){
         rod(wall,brass,[x+.731*s,4.397,.512],[x+.731*s,3.995,.507],.011);
         ball(wall,brass,x+.731*s,4.064,.517,.043,.083,.052)
      }
      for(let j=0;j<6;j++)B(wall,bronze,x-.736+j*.286,4.872,.176,.155,.371,.21)
   }
   const end=G(room,-8.469,0,-14.032,.106);B(end,slate,.088,3,-.21,13,6,.346);
   for(let x of [-3.644,-1.411,.842,3.095]){
       B(end,dusk,x,2.24,0,1.467,3.819,.08);
       ball(end,dusk,x,4.173,0,.751,.819,.067);
       arc(end,bark,Array.from({length:18},(_,i)=>[x+.807*cos(i*P/17),4.137+.88*sin(i*P/17),.1]),.094,24,8);
       for(let k of [-1,1])postSide(x+k*.886);
       function postSide(u){B(end,bark,u,2.036,.171,.211,4.075,.291);B(end,bronze,u,4.027,.128,.371,.111,.397)}
       for(let y of [.138,.375,.462])B(end,wood[0],x,y,.152,2,.142,.186)
   }
   const fire=G(group('壁炉 · 圆钟与雕花防火网'),0,0,-7.361,-.693),f=G(fire,2.241,0,.193);
   const marble=M(0x6d7066,'石材',.529),stria=M(0xb3afa1,'石线',.569),soft=M(0x50544d,'石材'),coalM=M(0x151314,'阴影');
   B(f,slate,0,2.651,-.035,3.337,5.71,.307);
   for(let s of [-1,1]){
      const x=1.442*s;
      B(f,soft,x,2.5,.231,.239,4.862,.319);
      for(let j of [-2,-1,0,1,2])B(f,arch,x+j*.044,2.496,.399,.017,4.03,.034);
      for(let y of [.362,2.58,3.216,4.444]){
         B(f,marble,x,y,.229,.46,.129,.441);B(f,bronze,x,y+.091,.253,.42,.046,.412)
      }
      B(f,marble,.824*s,.462,.446,.238,.924,.424);
      for(let j=-1;j<2;j++)B(f,stria,.824*s+j*.057,.53,.66,.029,.806,.037);
      arc(f,stria,[[s*.813,.601,.623],[s*.782,.966,.623],[s*.652,1.086,.623],[s*.243,1.173,.623],[0,1.156,.623]],.041,21,7);
      ringZ(f,brass,.74*s,1.018,.67,.084,.024);
      ball(f,stria,.76*s,1.088,.639,.068,.112,.061)
   }
   B(f,coalM,0,.526,.373,1.58,1.02,.133);
   for(let y of [.061,1.183,1.284]){
      B(f,marble,0,y,.305,2.089,.11,.912);B(f,stria,0,y-.044,.552,2.127,.062,.483)
   }
   for(let x of [-1,-.792,.792,1])rod(f,bronze,[x*.84,.101,1.04],[x*.84,.693,1.04],.014);
   for(let x=-14;x<=14;x++){
      B(f,ebony,x*.059,.404,1.01,.009,.632,.013);
      if(x%2===0)ringZ(f,bronze,x*.059,.239,1.024,.051,.006,15)
   }
   for(let y of [.091,.22,.648])B(f,ebony,0,y,1.007,1.807,.019,.026);
   let clock=G(f,0,2.894,.239);
   ringZ(clock,bronze,0,0,0,.277,.02);ringZ(clock,brass,0,0,0,.215,.027);ball(clock,ivory,0,0,-.043,.221,.221,.042);
   for(let j=0;j<12;j++){let a=tau*j/12;rod(clock,ebony,[.154*cos(a),.154*sin(a),.01],[.189*cos(a),.189*sin(a),.012],.006)}
   rod(clock,ebony,[0,0,.016],[.12,.102,.018],.007);rod(clock,ebony,[0,0,.012],[-.083,.024,.012],.014);ball(clock,brass,0,0,.02,.021);
   let frame=G(f,0,2.228,.198);
   B(frame,wood[1],0,0,.039,1.116,.746,.09);
   for(let a of [-1,1]){
      B(frame,brass,0,.344*a,.105,1.119,.067,.052);B(frame,brass,.52*a,0,.105,.069,.677,.047)
   }
   for(let j=0;j<35;j++)oval(frame,pick([ivory,wood[2],brass,stoneGrey(),bronze]),r(-.403,.409),r(-.222,.221),.088,r(.018,.083),r(.044,.126),r(.006,.016),r(-1.2,1.2));
   function stoneGrey(){return soft}
   const piano=G(group('三角琴与琴凳'),-5.244,.019,-8.273,.526);
   const shape=new T.Shape();shape.moveTo(-.821,.53);shape.lineTo(.828,.53);shape.lineTo(.828,-.21);shape.bezierCurveTo(.878,-1.468,.282,-1.63,-.365,-1.627);shape.bezierCurveTo(-.82,-1.62,-.825,-1.42,-.826,-.936);shape.closePath();
   let geo=new T.ExtrudeGeometry(shape,{depth:.238,bevelSize:.018,bevelThickness:.011,curveSegments:22});geo.rotateX(-P/2);
   put(piano,geo,black,0,.727,-.508).rotation.y=P;
   B(piano,black,0,.687,.214,1.741,.107,.517);
   for(let j=0;j<52;j++){
      B(piano,ivory,(j-25.5)*.0295,.759,.328,.027,.026,.296);
      if([0,1,3,4,5].includes(j%7))B(piano,black,(j-25.1)*.0295,.783,.298,.015,.018,.173)
   }
   for(let i of [-1,1]){
      B(piano,ebony,.828*i,.774,.341,.095,.141,.325);
      tableLeg(piano,black,.701*i,.016,.25,.052,.642)
   }
   tableLeg(piano,black,0,.027,-1.721,.054,.75);
   const topG=G(piano,-.816,.935,.062);topG.rotation.z=.786;
   B(topG,black,.821,0,-.875,1.657,.042,1.745);
   rod(piano,brass,[.589,.877,-.27],[.126,1.918,-.26],.016);
   for(let j of [-1,1])for(let k of [-1,1])tableLeg(piano,black,j*.243,0,1.019+k*.137,.031,.406);
   plump(piano,black,0,.445,1.021,.681,.147,.451,.2,wood[3]);
   const lounge=group('牛皮座椅与方枕');
   const smooth=M(0x563737,'蜡皮',.375,.084),rib=M(0x94614a,'包边',.63),silken=M(0xf1cb99,'绢',.63),pale=M(0xffdea7,'折痕',.73),taupe=M(0xbb7854,'包边',.63),linen=M(0xdb9c7f,'丝绸',.78);
   function seat(x,z,yaw,w,blanket){
     let g=G(lounge,x,.006,z,yaw);
     for(let d of [-1,1])for(let q of [-1,1])tableLeg(g,wood[2],d*(w*.5-.066),0,q*.276,.045,.197);
     box(g,wood[2],0,.201,0,w,.149,.764,.031);
     box(g,smooth,0,.285,0,w,.153,.786,.044);
     plump(g,smooth,0,.601,-.317,w*.907,.7,.213,.156,rib,-.099);
     plump(g,smooth,0,.353,.032,w*.866,.142,.699,.114,rib);
     for(let d of [-1,1]){
       const A=G(g,d*(w*.5-.024),0,0);
       plump(A,smooth,0,.437,.006,.181,.206,.763,.092,rib,-.033);
       arc(A,rib,[[0,.498,-.307],[d*.003,.519,.046],[d*.01,.552,.306],[d*.025,.504,.381],[d*.043,.303,.394]],.018,22);
       box(A,wood[0],0,.346,.006,.132,.142,.75,.028)
     }
     let p=plump(g,silken,-.038,.568,-.073,.689,.381,.19,.974,pale,-.202);
     p.rotation.z=.018+blanket*.061;
     if(!blanket)return;
     let plaid=M(0xffffff,'格纹披肩',.739);
     plaid.map=K.tex(512,512,(c,w,h)=>{
       c.fillStyle='#bf4124';c.fillRect(0,0,w,h);
       for(let v=0;v<2;v++){if(v){c.translate(w,0);c.rotate(P/2)}
        for(let j=0;j<7;j++){
          let a=j*101;for(let [u,b,col] of [[0,32,'#682827aa'],[7,11,'#390f1d89'],[43,9,'#e19f57aa'],[55,4,'#f9c175dd'],[83,3,'#f4cda571']]){
           c.fillStyle=col;c.fillRect(a+u,0,b,h)
          }
        }
       }
     });
     function cloth(s,t){
       let x=(s-.5)*.746-.218,dr=.013*sin(s*32)+.008*cos(52*s);
       let a=V(x,.442+dr,.394),angle=(t-.461)*8.9;
       let y=t<.461?.43+.112*pow(1-t/.46,5):t<.638?.323+.11*cos(angle):.323-.246*(t-.638)/.362;
       let z=t<.461?-.273+t*1.213:t<.638?.285+.118*sin(angle):.404;
       return [a.x+.035*t*t,y+dr+.004*sin(t*17),z+dr*.473,.793-.131*sin(51*s)]
     }
     grid(g,plaid,65,54,cloth);
     for(let i=0;i<51;i++){
       let [u,v,d]=cloth(i/50,1);rod(g,taupe,[u,v,d],[u+r(-.012,.012),v-r(.027,.055),d+.025],.0027)
     }
   }
   seat(-.282,-2.719,.287,.845,0);seat(1.291,-2.129,-.741,1.547,1);seat(-1.132,-1.727,1.207,.926,0);seat(.834,-.867,-2.389,1.19,0);
   let tables=group('沙龙圆烛与茶几');
   function tea(g,w,h,d){
    for(let a of [-1,1])for(let b of [-1,1]){
       tableLeg(g,wood[2],a*(w*.5-.052),0,b*(d*.5-.044),.038,h-.051);
       B(g,wood[1],a*(w*.5-.05),h-.076,b*(d*.5-.047),.091,.104,.074);
       ball(g,brass,a*(w*.5-.05),h-.052,b*d*.5,.019,.019,.012)
    }
    box(g,wood[2],0,h-.044,0,w-.024,.061,d-.023,.009);
    box(g,wood[1],0,h-.013,0,w,.043,d,.011);
    B(g,ivory,0,h+.01,0,w-.151,.006,d-.13);
    for(let j of [-1,1]){
      B(g,wood[1],j*(w*.5-.102),h+.015,0,.006,.001,d-.166);
      B(g,wood[1],0,h+.015,j*(d*.5-.088),w-.198,.001,.006)
    }
   }
   const teaTable=G(tables,.169,0,-1.62,-.648);tea(teaTable,1.043,.436,.568);
   const flame=glow(0xffdb7a,4.67),wick=M(0x64331c,'炭芯');
   const wax=glow(0xffedc9,.617,'蜡白');
   const flicker=[];
   for(let [x,z,h] of [[.007,.051,.121],[.083,-.075,.206],[-.038,-.049,.173]]){
      let stand=G(teaTable,x,.451,z);
      for(let i=0;i<3;i++)B(stand,bronze,0,.006+i*.009,0,.064-i*.008,.009,.064-i*.008);
      pot(stand,bronze,0,.021,0,[[.029,0],[.03,.014],[.013,.02],[.007,h-.013],[.026,h],[.013,h+.014],[.012,h+.021]],20);
      for(let b of [.052,h+.003])ring(stand,brass,0,b,0,.019,.004,24);
      let top=h+.195;
      rod(stand,wax,[0,h+.041,0],[0,top,0],.0092,.0083,16);rod(stand,wick,[0,top,0],[.002,top+.013,0],.0014);
      ball(stand,flame,0,top+.022,0,.008,.016,.008);rod(stand,flame,[0,top+.023,0],[.002,top+.053,.003],.0077,.00034);
      let u=stand.localToWorld(V(.002,top+.034,0));
      flicker.push(point(0xffaf54,.359,1.81,u.toArray()))
   }
   H.motion.push(t=>flicker.forEach((l,k)=>l.intensity=.319+.021*cos(4.26*t+k)+.015*sin(11*t+.51*k)));
   let endTable=G(tables,-.678,0,-2.352,-.23);tea(endTable,.33,.512,.302);
   pot(endTable,bronze,-.029,.531,0,[[0,0],[.06,0],[.061,.011],[.045,.026],[.057,.059],[.051,.089],[.027,.132],[.023,.172],[.037,.19],[.035,.197],[.02,.196],[.019,.154]],29);
   ring(endTable,brass,-.029,.72,0,.031,.004);
   const claret=[0x86222c,0xb32430,0x8a1223,0xe1373e,0x6f101c].map(c=>M(c,'落瓣',.784));
   const leaves=[0x254326,0x47512c,0x342e17].map(c=>M(c,'绿叶'));
   let stems=group('蔷薇与零星落瓣');
   function rose(o,x,y,z,R){
     let g=G(o,x,y,z,r(-.413,.451));g.rotation.x=1.343;
     for(let j=0;j<13;j++){
       let t=j*2.4,d=(.117+j/17)*R,a=G(g,d*cos(t),-.027*d,d*sin(t),-t);
       let p=ball(a,pick(claret),0,.037*R,0,.145*R,.41*R,.419*R,8);p.rotation.z=-.058-j*.059;
       if(j<5){let leaf=ball(a,pick(leaves),1.01*R,-.17*R,0,.69*R,.094*R,.293*R,7);leaf.rotation.z=r(-.25,.52)}
     }
   }
   for(let i=0;i<18;i++)rose(f,-.93+i*.11,r(1.32,1.43),.463,r(.059,.105));
   for(let i=0;i<8;i++)rose(endTable,.072+r(-.074,.079),.574-.06*max(0,i-3),.115+i*.009,.042);
   for(let j=0;j<95;j++){
      let x=r(-3.824,-.312),y=.004,z=j<31?r(-4.444,-3.31):r(-2.662,-.543),size=r(.011,.03),o=stems;
      if(j<9){o=teaTable;x=r(-.43,-.283);z=r(.114,.26);y=.453}
      let g=G(o,x,y,z,r(0,tau));
      grid(g,pick(claret),6,7,(s,t)=>[size*(2*s-1)*sin(t*P*.91+.098),size*(.071+.265*(s-.503)**2+.316*pow(t,3)),size*(2*t-1)])
   }
   hemi(0x929ac8,0xc0787a,.65);sun(0x9acaff,1.24,[-2.33,4.37,-6.533],[0,.321,-1.865],6.121);
   point(0xff974d,3.36,4.41,[.272,1.137,-5.914]);point(0xb5daff,5.32,7.839,[-4.418,2.128,-7.765]);point(0xffad7a,.978,2.314,[-1.671,1.23,-1.091]);
   point(0xedd6ad,2.632,4.085,[1.83,1.558,-3.978]);point(0x8bcdef,1.813,3.35,[1.123,2.093,-5.45]);
   fog(0x3a3a5c,2.2,19);H.exposure=.976;H.aperture=.0071;H.bloom=.361;
   H.pose=p=>{let s=ease(p);cam([.216*s,1.108-.211*s,-.329*s],[.335*s,.879-.235*s,-3.162],47.5);H.focus=4.629-3.138*ease(p,0,.746)+.354*ease(p,.77,1)};
   vis('烛台',[.512,.824,-.993],[.193,.668,-1.629],44);
   vis('壁炉',[.662,1.442,-3.95],[1.395,1.673,-5.771],61);
   vis('空座',[-.594,1.037,-.26],[-.173,.603,-2.24],43);
   vis('三角钢琴',[-3.32,1.341,-5.674],[-5.359,1.181,-8.542],47);
   return
 }
 // Specular windows follow the curved normals, with a second, weaker reflection on the inner wall.
 function crystal(style,c,alpha){
   let m=M(c,'水晶'+style,.127,.164);
   if(alpha<1){m.transparent=true;m.opacity=alpha;m.depthWrite=false;m.side=T.DoubleSide}
   m.customProgramCacheKey=()=>style;
   m.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 glassWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nglassWorld=(modelMatrix*vec4(position,1.)).xyz;');
     s.fragmentShader='varying vec3 glassWorld;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 N=normalize(inverseTransformDirection(normal,viewMatrix));
       vec3 I=normalize(glassWorld-cameraPosition);
       vec3 D=reflect(I,N);
       vec3 U=refract(I,N,.669);
       float edge=pow(clamp(1.-abs(dot(I,N)),0.,1.),2.67);
       float rect=1.-smoothstep(.031,.102,abs(D.x-.442));
       rect*=smoothstep(-.18,.13,D.y)*(1.-smoothstep(.42,.821,D.y));
       float shine=pow(max(0.,dot(D,normalize(vec3(.09,.808,.539)))),207.);
       float shine2=pow(max(0.,dot(D,normalize(vec3(.732,.69,.14)))),93.);
       float arc=.69*pow(max(0.,dot(D,normalize(vec3(-.644,.623,-.43)))),107.);
       float low=smoothstep(.68,.97,-D.y);
       float ghost=pow(max(0.,dot(U,normalize(vec3(-.313,-.81,-.54)))),73.);
       float val=rect*.41+shine+shine2+arc;
       vec3 spark=vec3(1.409,1.101,.813)*val+vec3(.281,.136,.072)*ghost;
       ${style==='瓶'?`
          outgoingLight=vec3(.018,.005,.0056)+outgoingLight*.431+spark*.426+vec3(.069,.028,.01)*edge;
          outgoingLight+=.019*vec3(.87,.63,.18)*low;
       `:style==='酒'?`
          vec3 pl=glassWorld-vec3(.0345,.128,.018);
          float d=length(pl.xz);
          float hue=exp(-.5*pow((d-.034)/.0049,2.));
          float chrom=pow(abs(sin(D.x*4.+U.z*3.+15.*d)),4.);
          outgoingLight=vec3(.028,.001,.002)+vec3(.63,.002,.005)*hue*(.133+chrom*.38);
          outgoingLight+=vec3(.483,.001,.005)*edge+vec3(.62,.007,.008)*(ghost+shine2*.27);
          outgoingLight+=spark*.089+outgoingLight*.32;
       `:style==='金口'?`
          outgoingLight=outgoingLight*.22+spark+vec3(1.,.742,.451)*(.46+.93*max(.0,D.z));
       `:`
          vec3 glassTint=vec3(.205,.091,.053)+vec3(.236,.168,.119)*low;
          outgoingLight=outgoingLight*.222+glassTint*(.35+edge)+spark*(gl_FrontFacing?1.34:.77);
          outgoingLight+=vec3(.332,.181,.167)*edge;
          diffuseColor.a=min(.961,diffuseColor.a+val*.689+.533*edge+.19*ghost);
       `}
       #include <opaque_fragment>
     `)
   };
   return m
 }
 function velvet(g,hue,z0=0,scale=1){
   let m=M(hue,'暗红缎面',.642,.019);
   grid(g,m,226,194,(u,v)=>{
     let x=(u-.5)*.821*scale,z=(v-.5)*.89*scale,w=x/scale,k=z/scale-z0;
     let amp=.041*ease(-k,.041,.186)+.016*ease(abs(w),.124,.296);
     let s=k*118+5*sin(w*24.+k*12.7)+.461*sin(w*89)+3*w;
     let y=.67+.19*cos(s)+.116*sin(s*2.01)+.089*sin(246*k+w*9)+.039*cos(43*w+19*k);
     return [x,scale*(y*amp-.00016+.00013*sin(k*142)*cos(w*213)),z,max(.3,.47+y*.584)]
   });
   B(g,M(0x490f14,'缎底'),0,-.017,0,.84*scale,.032,.9*scale)
 }
 if(id===8){
   K.seed(8163);
   const ground=group('暗红织物与折光'),wineCup=group('酒杯 · 杯腹、杯脚、卷口'),wine=group('静止的深红酒面'),bottle=group('酒瓶 · 厚肩与封箔');
   velvet(ground,0x8c1729);
   const glass=crystal('薄壁',0xffe5c8,.094),white=crystal('金口',0xffefdb,.86),red=crystal('酒',0x8b0711,1),brow=crystal('瓶',0x40231e,1);
   let mid=.0345,front=.018;
   const bowl=G(wineCup,mid,0,front);
   pot(bowl,glass,0,0,0,[[0,.001],[.013,.00092],[.032,.00096],[.0348,.00137],[.0355,.00221],[.035,.00283],[.0334,.0037],[.0231,.00421],[.0121,.00639],[.007,.0096],[.0045,.0124],[.0035,.018],[.00312,.03],[.00291,.044],[.00311,.049],[.0037,.054],[.0048,.057],[.0092,.061],[.0191,.064],[.0267,.068],[.0322,.073],[.0368,.078],[.0407,.086],[.0438,.095],[.045,.104],[.0449,.113],[.044,.12],[.0428,.126],[.0412,.134],[.0396,.141],[.0374,.15],[.037,.152],[.0364,.15243],[.0359,.1521],[.0358,.1514],[.0363,.15],[.0386,.141],[.0401,.134],[.0416,.126],[.0427,.12],[.04348,.113],[.04367,.104],[.04215,.095],[.0393,.086],[.0353,.079],[.0301,.0737],[.0233,.0695],[.015,.067],[0,.065]],150);
   ring(bowl,white,0,.15216,0,.03648,.00047,161);
   ring(bowl,glass,0,.00229,0,.03489,.00062,121);
   pot(wine,red,mid,0,front,[[0,.0656],[.0149,.0672],[.023,.0698],[.0298,.074],[.035,.0791],[.0392,.0861],[.042,.095],[.04337,.104],[.0433,.113],[.04255,.119],[.0417,.126],[.0406,.131],[.04003,.1341],[.0394,.13424],[.03899,.13373],[.03761,.13353],[.0346,.1334],[.03124,.13327],[.029,.13323],[.019,.13319],[.009,.13318],[0,.13318]],168);
   ring(wine,red,mid,.13379,front,.0397,.00054,151);
   const tilt=G(bottle,-.103,.044,-.006);tilt.rotation.order='YXZ';tilt.rotation.y=.781;tilt.rotation.x=P/2;
   pot(tilt,brow,0,0,0,[[0,-.162],[.013,-.162],[.014,-.16],[.014,-.152],[.012,-.148],[.013,-.106],[.015,-.084],[.019,-.073],[.022,-.065],[.029,-.056],[.035,-.044],[.039,-.036],[.041,-.023],[.0415,.072],[.0415,.103],[.0408,.114],[.039,.118],[.036,.12],[.034,.1196],[.027,.113],[.012,.104],[0,.102]],145);
   let lead=M(0x941e28,'封箔',.401,.432);
   rod(tilt,lead,[0,-.164,0],[0,-.097,0],.0147,.0137,60);
   for(let k=0;k<5;k++)ring(tilt,brass,0,-.105-k*.0031,0,.01384,.00041);
   for(let i=0;i<6;i++){
     let a=tau*i/6;
     arc(tilt,brass,[[.0145*sin(a),-.131,.0145*cos(a)],[.0145*sin(a+.18),-.125,.0145*cos(a+.18)],[.0145*sin(a+.38),-.13,.0145*cos(a+.38)]],.00027,8,5)
   }
   let label=G(tilt,0,.043,0);label.rotation.y=.729;
   grid(label,M(0x645041,'蚀刻牌',.372,.317),36,26,(s,t)=>{
      let a=(s-.5)*1.28,k=(t-.5)*.068,R=.0418+.00045*sin(P*s)*sin(P*t);return [R*sin(a),k,R*cos(a)]
   });
   for(let i of [-1,1]){
     arc(label,brass,Array.from({length:23},(_,k)=>[.042*sin((k/22-.5)*1.24),.031*i,.042*cos((k/22-.5)*1.24)]),.0005,27,6)
   }
   hemi(0xffdfe1,0xc65c54,.537);sun(0xffd3b6,1.347,[.28,.363,-.131],[0,0,0],.274);
   point(0xffebc4,.052,.384,[.19,.19,-.116]);point(0xffb78a,.013,.282,[-.154,.143,.116]);
   H.bloom=.322;H.aperture=.0124;H.near=.0036;H.far=3.71;H.vignette=.474;
   H.pose=p=>{const s=ease(p),a=mix(.111,.041,s);
      const eye=[.037*s,.324-.079*s,a+.014*s],w=[.031*s,.107+.031*s,.016*s];
      cam(eye,w,30.1,-.42+.179*s);H.focus=mix(.301,.114,ease(p,.04,.936))
   };
   vis('透过杯沿',[.147,.177,.109],[mid,.109,front],42);
   vis('瓶肩与金属封箔',[-.263,.192,.05],[-.119,.062,-.04],44);
   vis('两只器物',[.296,.47,.296],[-.029,.078,0],40);
   return
 }
 if([9,10,11,52].includes(id)){
  K.seed(10542);
  const table=group('蔷薇 · 暗红织物与木饰条');
  velvet(table,0x861f24,-.194,1.496);
  let ledge=G(table,.163,.002,-.232,-.266);
  box(ledge,wood[2],0,.036,0,.344,.071,.082,.006);B(ledge,brass,0,.065,.044,.344,.0018,.002);
  pot(ledge,bronze,.031,.071,0,[[0,0],[.022,0],[.027,.004],[.017,.008],[.011,.017],[.012,.023],[.018,.028],[.02,.055],[.012,.069],[.013,.085]],27);
  for(let i=0;i<11;i++)ring(ledge,brass,.098,.074,.001,.004+i*.0022,.000785,28);
  const vaso=group('玻璃花器 · 空心球腹'),stems=group('折枝与花萼'),roses=group('重瓣蔷薇'),plates=group('浅碟与两片落瓣');
  let clear=crystal('球腹',0xffc5b8,.163),rim=crystal('金口',0xffedcc,.71);
  const inside=M(0x8a8067,'浅水',.084,.155);inside.transparent=true;inside.opacity=.176;inside.depthWrite=false;inside.side=T.DoubleSide;
  const prof=[[0,.001],[.02,.001],[.026,.002],[.033,.005],[.041,.011],[.049,.019],[.056,.031],[.061,.045],[.062,.055],[.061,.064],[.058,.075],[.053,.085],[.045,.094],[.038,.1],[.034,.104],[.034,.108],[.035,.11],[.034,.111],[.032,.111],[.031,.108],[.031,.104],[.035,.099],[.043,.091],[.051,.081],[.056,.07],[.0592,.058],[.059,.049],[.054,.033],[.046,.021],[.033,.011],[.026,.007],[0,.006]];
  pot(vaso,clear,0,0,0,prof,108);
  ring(vaso,clear,0,.109,0,.0335,.00141,82);ring(vaso,rim,0,.002,0,.025,.000294,89);
  pot(vaso,inside,0,0,0,[[0,.006],[.028,.008],[.036,.014],[.046,.022],[.053,.032],[.058,.048],[.058,.06],[.0573,.061],[0,.061]],73);
  const dinner=M(0xe8e2da,'暖白瓷',.197,.069);
  let dish=G(plates,.149,.0004,.011,-.313);
  dish.scale.z=.897;
  pot(dish,dinner,0,0,0,[[0,.001],[.015,.001],[.017,.0001],[.019,.0001],[.025,.0021],[.034,.0042],[.041,.008],[.046,.0123],[.0475,.0151],[.0475,.016],[.0471,.0166],[.0463,.0168],[.045,.0163],[.041,.0138],[.036,.0106],[.029,.0064],[.022,.00447],[.016,.004],[0,.0038]],123);
  ring(dish,ivory,0,.0165,0,.0469,.00042,109);
  const crimson=[0xbc1a2b,0xd2242e,0x961627,0xc53437,0xa40e20].map(c=>M(c,'绒瓣',.739));
  const green=[0x303f16,0x374720,0x4c5628,0x203618].map(c=>M(c,'叶肉',.69)),vein=M(0x606134,'中脉',.761),stick=M(0x41511c,'花梗',.75);
  function dropped(g,name,x,y,z,sz,yaw,k){
     let o=G(g,x,y,z,yaw);
     grid(o,pick(crimson),27,32,(u,v)=>{
       let w=2*u-1,d=abs(w),r=sqrt(max(0,1-pow(2*v-1,2))+.0001);
       let width=(.38+.72*v)*r,q=sz*width;
       let Y=sz*(.024+.336*d*d*r+.343*pow(v,3.7)+k*.116*sin(w*4.2+v*6.)*v+.144*pow(1.-v,5));
       return [q*w,Y,sz*((v-.484)*1.87-.121*exp(-w*w*18.)*v*v),[.53+.41*v,.403+.485*v,.412+.316*v]]
     },name)
  }
  dropped(dish,'一 · 内卷',.0088,.0056,-.0126,.0134,.91,.49);
  dropped(dish,'二 · 微展',-.0129,.0058,.0114,.0126,-1.09,.82);
  for(let [x,z,size,turn] of [[.088,.009,.0112,.56],[.054,.061,.012,.41],[-.026,.077,.0127,-1.17],[-.153,.004,.0096,1.023],[-.095,-.032,.016,1.342]]){
     dropped(stems,'桌面落瓣',x,.00057,z,size,turn,.36)
  }
  // The calyx is set into the mouth of the receptacle. Petals wind from the bud centre outwards.
  const hero=V(.024,.166,.054),up=V(0,1,0),seedlings=[];
  function leaf(p,dir,L,angle){
    const g=G(stems,...p.toArray());g.quaternion.setFromUnitVectors(up,dir.clone().normalize());
    const b=G(g,0,0,0,angle),W=.317*L;
    function shape(u,v){
      let x=2*u-1,d=abs(x),curve=sin(P*pow(v,.776));
      let width=W*pow(max(.00003,curve),.81)*(1-.067*d*abs(sin(v*20*P)));
      return [x*width,L*v,L*(.064*pow(d,1.52)*curve+.16*sin(P*v)-.164*v*v+.053*x*v),.403+.57*curve-.132*d]
    }
    grid(b,pick(green),6,24,shape);
    arc(b,vein,Array.from({length:8},(_,i)=>shape(.5,i/7).slice(0,3)),L*.0085,11,4);
    for(let j of [-1,1])for(let i=1;i<5;i++){
       let s=i*.134;
       let a=shape(.5,s),q=shape(.5+.411*j,s+.192);
       rod(b,vein,a.slice(0,3),q.slice(0,3),L*.0046,L*.0016,4)
    }
  }
  function blossom(c,n,radius,isHero,index){
    let R=radius,m=pick(crimson);
    const g=G(roses,...c.toArray());g.quaternion.setFromUnitVectors(up,n);g.name=isHero?'雾枝的蔷薇':'花序 '+(index+1);
    let bottom=c.clone().addScaledVector(n,-.56*R);
    const neck=V(bottom.x*.214,.106,bottom.z*.209),base=V(-.29*c.x,.014,-.292*c.z);
    arc(stems,stick,[base,neck,bottom.clone().lerp(neck,.38).add(V(.006,.0014,.00241)),bottom],.000832,14,6);
    let offset=r(0,6.28);
    for(let j=0;j<5;j++){
      const q=G(g,0,0,0,tau*j/5+offset);
      grid(q,pick(green),4,9,(s,t)=>[R*.203*(s*2-1)*sin(P*t),R*(-.703+.68*t-.323*sin(2.858*t)),R*(.075+.825*t)])
    }
    pot(g,stick,0,0,0,[[0,-.81],[.11,-.77],[.21,-.68],[.36,-.477],[.38,-.28],[0,-.21]].map(([a,b])=>[a*R,b*R]),12);
    ball(g,m,0,-.211*R,0,.298*R,.286*R,.319*R,10);
    const layers=[ [3,.151,1.881,.42],[4,.277,1.19,.407],[5,.43,.947,.358],[6,.599,.787,.312],[7,.795,.721,.187],[7,1,.633,.133] ];
    for(let row=0;row<layers.length;row++){
      const [N,rho,sweep,h]=layers[row],edge=row/5;
      for(let l=0;l<N;l++){
         let angle=l*tau/N+row*1.625+offset+r(-.142,.142),phase=r(0,6),twist=r(.11,.323),A=r(.871,1.064),H0=h+r(-.056,.06);
         let fine=isHero?2:1;
         grid(g,m,12*fine,9*fine,(s,t)=>{
           const w=2*s-1,d=abs(w),rim=pow(t,6),tip=pow(1.-d,1.37);
           let ang=angle+w*sweep*(.635+.366*t)+(.7-.479*edge)*(1.-t)+twist*w*w;
           let lip=edge*(.132+.063*sin(phase+w*5.2))*pow(t,5)*(.7+.37*tip);
           let curl=.151*pow((.5+.5*w),4.1)+.234*pow(.5-.5*w,3.);
           let spread=(sin(.49*P*t)*.719+.221*t+.056)*(1-curl)+.08*sin(w*P+t*1.7)+.033*rim*cos(w*7.3-phase);
           let a=R*(A*rho*spread+lip);
           let b=R*(-.564+(H0+.564)*pow(t,.736)-.169*d*d*t-(.079+.152*edge)*rim+(.038*sin(phase+w*6.)+.024*cos(w*9.))*rim+.143*tip*rim);
           let light=(.146+.812*pow(t,1.33))*(.698+.34*edge)*(1.211-.381*d)+.192*rim;
           return [a*cos(ang),b,a*sin(ang),[light,light*(1.+1.463*rim),light*(.868+.734*rim)]]
         })
      }
    }
    for(let k=0;k<(index%2===0?2:1);k++){
      let p=bottom.clone().lerp(neck,.27+k*.204),d=n.clone().add(V(r(-1.01,1.01),r(-.94,.17),r(-.711,.677))).normalize();
      leaf(p,d,r(.024,.047),r(.33,5.89))
    }
  }
  function add(c,n,R,f=false){seedlings.push([c,n.clone().normalize(),R,f])}
  add(hero,V(.143,.733,.746),.02291,true);
  for(let i=0;i<462;i++){
    let a=i*2.3999632,b=r(-.163,1),q=sqrt(1-b*b);
    let n=V(q*sin(a),b,q*cos(a)),p=V(n.x*.087,.126+n.y*.068,n.z*.079-.004);
    let R=i<34?r(.016,.024):r(.0096,.0168);
    if(seedlings.some(([c,v,d])=>p.distanceTo(c)<.921*(d+R)))continue;
    if(seedlings.length>53)break;
    add(p,n.add(V(r(-.252,.19),r(.04,.33),r(.046,.23))),R)
  }
  seedlings.forEach(([c,n,d,h],i)=>blossom(c,n,d,h,i));
  for(let j=0;j<27;j++){
    let a=j*tau/27,d=V(cos(a),r(-.309,-.056),sin(a));
    leaf(V(cos(a)*.052,.113,sin(a)*.051),d,.047+r(-.004,.012),r(-1.9,1.93))
  }
  // Warm top light on the right and the dim red fill reflected out of the satin.
  hemi(0xffdcc0,0xb06981,.763);
  sun(0xffc39d,1.53,[.27,.376,.232],[.044,.09,0],.287);
  point(0xffead4,.032,.327,[.17,.224,.152]);point(0xffb57b,.011,.364,[-.082,.281,-.138]);
  point(0xffd1bb,.019,.252,[.138,.102,.162]);
  H.exposure=.91;H.bloom=.22;H.vignette=.392;H.near=.0026;H.far=3.89;H.aperture=.0054;
  const make=(a,b,k)=>a.map((x,i)=>mix(x,b[i],k));
  const tea=[.149,.136,.126],saucer=[.149,.009,.011],neck=[.108,.191,.194],water=[.106,.043,.009];
  const wide=[.001,.409,.275],core=[.004,.102,.006],petal=[.04,.323,.202],centre=hero.toArray(),shut=[.037,.2645,.155];
  H.pose=p=>{
    let t=ease(p);
    if(id===9){
      let a=make(tea,neck,t),q=make(saucer,water,t);
      a[0]+=.011*sin(t*P);a[2]+=.013*sin(t*P);
      cam(a,q,31.68);H.focus-=.006*sin(t*P)
    }else if(id===10){
      let f=ease(p,.004,.592),l=ease(p,.512,.996);
      let a=make(make(neck,wide,f),petal,l),q=make(make(water,core,f),centre,l);
      cam(a,q,31.68);H.focus-=.053*pow(sin(p*P),2)+.005*l
    }else{
      let u=id===52?.896+.104*t:t;
      cam(make(petal,shut,u),centre,31.68);H.focus-=.005
    }
  };
  vis('一束蔷薇',wide,core,31.68);
  vis('浅碟里的两片花瓣',tea,saucer,31.68);
  vis('重瓣与花托',shut,centre,31.68);
  vis('球腹里的枝梗',[-.143,.073,.203],[0,.059,.009],37);
 }

}

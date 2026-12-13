// S04 | Tiny raised gold work, laid out in the unwrapped coordinates of the silk sleeve.
// All drawing measurements are millimetres. The cylinder is wrapped at the vertex level.
function buildBrocade(T,H){
 const tau=2*Math.PI, {cos,sin,sqrt,hypot}=Math;
 const group=H.group('朱锦 · 金梅与折枝');
 const gold=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.423,metalness:.233});
 gold.name='brocade';
 const radius=23,repeat=tau*radius/3,lo=5.318,hi=171.682;
 const xyz=[],nrm=[],rgb=[],index=[];
 const shade=(color,k=1)=>new T.Color(color).multiplyScalar(k).toArray();
 const honey=shade(0xf9b15c),shell=shade(0xffc58a),apricot=shade(0xffb974),flush=shade(0xffce94),twig=shade(0xf5a352),lemon=shade(0xffd597);
 // A small concave shoulder on either side of a stroke catches the moving glint.
 function vertex(x,y,h,col,k,nx,ny){
   const a=y/radius,c=cos(a),s=sin(a),r=(radius+h)*.001;
   const normalScale=1/hypot(nx,ny,1),id=xyz.length/3;
   xyz.push(Math.fround(r*c),Math.fround(r*s),Math.fround(-x*.001));
   nrm.push((c-ny*s)*normalScale,(s+ny*c)*normalScale,-nx*normalScale);
   rgb.push(Math.min(1,col[0]*k),Math.min(1,col[1]*k),Math.min(1,col[2]*k));
   return id
 }
 function tri(i,j,k){
   // Strip joins can turn through a tight radius at the tips. Keep their fronts outward.
   let a=3*i,b=3*j,c=3*k;
   const ux=xyz[b]-xyz[a],uy=xyz[b+1]-xyz[a+1],uz=xyz[b+2]-xyz[a+2];
   const vx=xyz[c]-xyz[a],vy=xyz[c+1]-xyz[a+1],vz=xyz[c+2]-xyz[a+2];
   const orient=(uy*vz-uz*vy)*xyz[a]+(uz*vx-ux*vz)*xyz[a+1];
   if(Math.abs(orient)<1.e-18)return;
   if(orient>0)index.push(i,j,k);else index.push(i,k,j)
 }
 const profiles=[[0,.0,-1,.86],[.145,.744,-.32,.99],[.50,1,0,1.025],[.842,.747,.36,1],[1,0,1,.88]];
 // Each row comprises the two edges of a tapered element in sleeve coordinates.
 function raised(rows,col,bottom=.015,top=.041,loop=false){
   let prev=-1,first=-1;
   for(let j=0;j<rows.length+(loop?1:0);j++){
     let at;
     if(j===rows.length)at=first;
     else{
       let [a,b]=rows[j];
       if(Math.max(a[0],b[0])<lo||Math.min(a[0],b[0])>hi){prev=-1;continue}
       const x=b[0]-a[0],y=b[1]-a[1],w=Math.max(.00001,hypot(x,y)),bevel=Math.min(.263,4.9*(top-bottom)/w);
       at=xyz.length/3;if(first<0)first=at;
       for(let [v,l,p,tint] of profiles){
         const U=Math.max(lo,Math.min(hi,a[0]+x*v)),V=a[1]+y*v;
         vertex(U,V,bottom+(top-bottom)*l,col,tint,bevel*p*x/w,bevel*p*y/w)
       }
     }
     if(prev>=0&&at>=0)for(let k=0;k<4;k++){
       tri(prev+k,at+k,at+k+1);
       tri(prev+k,at+k+1,prev+k+1)
     }
     prev=at
   }
 }
 function stroke(path,width,col,bottom=.015,top=.041,loop=false){
   let rows=[];
   for(let i=0,n=path.length;i<n;i++){
     const p=path[i],q=path[i?i-1:loop?n-1:0],r=path[i+1<n?i+1:loop?0:n-1];
     const dx=r[0]-q[0],dy=r[1]-q[1],scale=(typeof width==='function'?width(i/(n-1)):width)*.5/Math.max(.0001,hypot(dx,dy));
     rows.push([[p[0]+dy*scale,p[1]-dx*scale],[p[0]-dy*scale,p[1]+dx*scale]])
   }
   raised(rows,col,bottom,top,loop)
 }
 const rot=(x,y,a,r=1)=>{
   let c=r*cos(a),s=r*sin(a);
   return (u,v)=>[x+u*c-v*s,y+u*s+v*c]
 };
 function oval(x,y,rx,ry,a,col,z=.019,h=.045,steps=11){
   let rows=[],p=rot(x,y,a);
   for(let i=0;i<=steps;i++){
     let t=(i/steps*.998+.001)*Math.PI;
     rows.push([p(-cos(t)*rx,-sin(t)*ry),p(-cos(t)*rx,sin(t)*ry)])
   }
   raised(rows,col,z,h)
 }
 function cubic(a,b,c,d,t){
   let u=1-t;
   return u*u*(u*a+3*t*b)+t*t*(3*u*c+t*d)
 }
 function blossom(x,y,R,hollow,phase,col){
   const arc=(x0,x1,x2,x3,t)=>cubic(x0,x1,x2,x3,t);
   for(let k=0;k<5;k++){
     let theta=phase+k*tau/5,L=R*(.993+.022*sin(theta*3+phase));
     let p=rot(x,y,theta,L);
     if(hollow){
       let loop=[];
       // Each hollow lobe opens inward, with a short gilded stamen and bulb.
       for(let j=0;j<=34;j++){
         let u=1-Math.abs(1-j/17),sign=j<17?-1:1;
         loop.push(p(arc(.155,.504,.952,.952,u),sign*arc(.108,.521,.39,0,u)))
       }
       stroke(loop,t=>L*(.066+.019*sin(Math.PI*t)),col,.026,.056);
       let stem=[p(.181,0),p(.277,.005),p(.385,0),p(.47,0)];
       stroke(stem,L*.039,flush,.032,.057);
       let [sx,sy]=p(.475,0);oval(sx,sy,.063*L,.055*L,theta,flush,.035,.065,8);
       if(k%2===0){
         let [fx,fy]=p(.361,.126);oval(fx,fy,.033*L,.032*L,theta,lemon,.028,.052,6)
       }
     }else{
       // Two halves leave a narrow incision around the red pistil. The opening is unpainted silk.
       for(let side of [-1,1]){
         let rows=[];
         for(let j=0;j<=19;j++){
           let t=j/19*.999;
           let u=arc(.162,.474,1,1,t),w=arc(.106,.583,.404,0,t);
           let v=u<.417?.033:u<.536?Math.max(.033*(u<.47),.071*sqrt(Math.max(0,1-((u-.465)/.071)**2))):0;
           let inside=p(u,side*v),outside=p(u,side*w);
           rows.push(side===1?[inside,outside]:[outside,inside])
         }
         raised(rows,col,.027,.055)
       }
     }
   }
   if(hollow){
     let ring=Array.from({length:28},(_,i)=>[x+.168*R*cos(tau*i/28),y+.168*R*sin(tau*i/28)]);
     stroke(ring,.092*R,flush,.033,.063,true);
     oval(x,y,.048*R,.048*R,phase,honey,.027,.051,9)
   }else{
     oval(x,y,.083*R,.083*R,phase,lemon,.034,.062,10);
     for(let i=0;i<5;i++){
       let a=phase+(i+.5)*tau/5;oval(x+.181*R*cos(a),y+.181*R*sin(a),.048*R,.039*R,a,apricot,.033,.062,7)
     }
   }
 }
 // One repeat occupies a third of the circumference. Signed radii distinguish solid and openwork plums.
 const pattern=[
   [13.4,19.2,6.52,.5],[33.16,17.1,6.31,.27],[59.73,19.68,-6.38,.51],
   [80.49,19.02,6.35,.11],[100.11,18.04,6.8,.29],[118.6,20.35,-6.64,.67],
   [135.46,23.7,5.94,.37],[149.2,21.07,-5.44,.52],[164.31,23.41,5.92,.16],
   [7.21,.79,6.05,-.21],[25.69,2.45,-7.13,.09],[51.12,8.31,6.95,.22],
   [73.59,-3.17,-6.56,.41],[90.1,5.8,-6.23,.13],[111.18,1.35,6.51,.54],
   [138.35,1.24,6.93,-.13],[149.77,9.21,-6.14,.3],[166.82,.62,6.27,.37],
   [13.84,-9.17,5.61,.25],[25.7,-16.74,-6.21,.33],[46.53,-7.41,-6.91,.362],
   [61.7,-13.2,7.12,.049],[76.02,-19.83,-5.97,.16],[90.1,-16.37,6.38,-.26],
   [113.68,-13.89,-6.98,-.14],[138.12,-17.76,6.44,.21],[152.42,-15.46,-6.29,-.22],
   [167.37,-12.75,-5.91,.33],[9.83,-20.53,5.22,.49],[38.39,-22.94,5.41,.22],
   [53.58,-23.86,-5.79,.11],[125.97,-24.61,5.21,.36]
 ];
 // Curved branch segments, with buds placed in the triangular gaps between flowers.
 const branches=[
 [7.1,1.88,9.01,6.43,11.5,11.38,13.24,17.7],
 [12.9,-6.5,10.3,-3.8,10.05,-2.52,8.09,.21],
 [11.39,-12.46,10.8,-16.05,11.8,-16.65,10.89,-20.1],
 [25.4,-14.11,22.37,-7.07,26.19,-4.15,25.68,.84],
 [25.83,4.9,25.42,10.64,31.41,13.44,33.06,14.81],
 [30.27,5.25,38.3,6.03,38.75,4.71,40.47,1.48],
 [35.26,14.69,38.09,10.88,38.75,6.89,40.47,1.48],
 [40.47,1.48,40.17,-2.35,40.12,-5.78,41.71,-7.94],
 [46.51,-4.35,47.47,-1.12,49.16,2.11,50.51,4.29],
 [46.21,-11.76,41.87,-16.51,37.04,-16.52,32.28,-14.88],
 [37.85,-21.07,36.57,-17.94,34.06,-17.5,32.28,-14.88],
 [54.59,12.59,55.98,14.54,55.46,16.04,57.45,17.85],
 [57.77,-10.03,55.3,-5.38,55.62,-1.01,59.59,1.09],
 [59.59,1.09,61.9,3.55,62.04,6.45,64.64,8.48],
 [59.59,1.09,64.19,1.32,64.47,-1.26,67.57,-2.31],
 [58.33,-15.64,58.86,-18.72,56.09,-18.45,54.57,-21.97],
 [72.06,2.08,72.3,6.65,78.01,12.37,78.98,15.59],
 [71.1,-5.79,68.85,-9.1,67.33,-8.12,65.44,-9.98],
 [75.1,-8.3,73.24,-10.79,74.31,-13.42,75.34,-14.64],
 [82.51,16.2,83.85,12.17,84.21,9.18,85.12,7.84],
 [91.81,2.26,92.13,-2.42,88.36,-8.21,89.39,-12.29],
 [91.67,10.49,95.03,12.82,95.88,16.03,96.65,16.43],
 [97.82,14.34,98.41,7.81,102.52,3.62,105.04,3.46],
 [94.12,-14.22,104.48,-13.11,100.02,-7.83,109.79,-3.54],
 [113.55,6.09,115.23,10.24,116.58,13.68,117.16,16.5],
 [111.2,-9.39,109.88,-6.71,110.08,-5.93,109.79,-3.54],
 [118.63,-16.76,121.06,-17.78,121.77,-21.17,123.03,-22.74],
 [115.9,1.27,120.9,2.23,124.59,1.13,133.02,1.35],
 [115.84,16.55,119.71,10.62,123.77,12.45,127.53,10.11],
 [127.53,10.11,131.94,8.23,134.38,7.91,137.01,5.12],
 [131.08,19.98,126.84,17.99,127.26,13.57,127.53,10.11],
 [121.24,-12.49,125.31,-10.92,127.42,-10.42,128.11,-8.65],
 [128.11,-8.65,130.58,-6.38,134.12,-5.33,136.28,-3.12],
 [128.11,-8.65,130.61,-11.54,133.14,-10.81,135.03,-13.85],
 [137.99,-13.14,139.18,-8.74,139.23,-7.11,139.42,-3.22],
 [139.48,20.79,140.55,17.84,144.38,16.43,146.83,13.13],
 [143.96,.73,146.44,-.27,149.4,1.04,149.42,3.46],
 [149.15,14.59,149.74,15.54,149.54,15.89,149.52,16.43],
 [154.26,7.51,156.15,5.4,159.91,4.95,162.16,3.31],
 [152.08,-10.36,152.98,-6.46,155.55,-1.16,162.02,-.44],
 [152.31,-9.21,152.02,-5.54,149.03,-6.89,147.14,-5.17],
 [165.94,5.42,165.71,13.11,164.11,15.97,164.27,18.33],
 [167.64,-8.65,165.36,-6.12,165.69,-5.44,165.23,-3.08]
 ];
 function leaf(x,y,angle,size,open,shift){
   const p=rot(x,y+shift,angle,size),rows=[],path=[];
   for(let i=0;i<=12;i++){
     const t=(.015+.97*i/12),h=t*t*.16,w=.227*sin(Math.PI*t)**.8;
     rows.push([p(t,h-w),p(t,h+w)]);
     path.push(p(t,h-w))
   }
   if(open){
     for(let i=rows.length-1;i>=0;i--)path.push(rows[i][1]);
     stroke(path,.319,shell,.019,.047,true)
   }else raised(rows,honey,.018,.049)
 }
 for(let band=-1;band<=1;band++){
   const shift=band*repeat;
   for(let n=0;n<branches.length;n++){
     let [x,y,a,b,c,d,e,f]=branches[n];
     const len=hypot(a-x,b-y)+hypot(c-a,d-b)+hypot(e-c,f-d);
     const steps=Math.ceil(len/.49),path=[];
     for(let j=0;j<=steps;j++)path.push([cubic(x,a,c,e,j/steps),shift+cubic(y,b,d,f,j/steps)]);
     stroke(path,t=>.366+.099*cos(Math.PI*t),n%3?honey:twig,.013,.034)
   }
   for(let [x,y,a,L,open] of [
     [10.87,9.41,2.23,3.9],[11.23,9.33,.61,4.27,1],[23.9,-8.51,2.39,3.55],
     [24.72,-6.52,-.64,4.48],[26.52,8.21,2.21,4.34,1],[27.06,8.15,.31,3.96],
     [31.85,5.69,.89,3.42],[37.83,6.05,-2.11,3.42,1],[39.84,5.13,.71,4.67],
     [38.28,-15.7,-1.21,3.53],[38.7,-15.86,2.01,4.73],[49.33,1.31,2.27,3.83,1],
     [49.24,.32,.13,3.69],[58.27,.49,2.18,3.96],[60.52,2.66,-.17,4.18,1],
     [74.52,7.25,2.66,4.75],[74.72,7.28,.36,3.11],[73.28,-12.19,-2.64,3.33],
     [90.17,-6.14,-.52,4.82],[90.26,-6.77,2.85,4.19,1],[101.78,6.01,.92,4.68],
     [115.26,11.14,2.7,3.82],[115.07,10.3,.22,3.17],[125.63,12.44,2.37,4.26],
     [126.01,10.45,-2.1,4.31],[125.22,1.49,.98,4.52],[126.44,1.43,-1.2,4.11,1],
     [129.12,-7.71,1.45,4.11],[138.97,-8.17,-.85,4.13],[151,-7.41,2.09,3.46],
     [158.31,5.88,.71,4.02,1],[164.53,13.5,2.45,4.23],[165.59,9.74,.63,4.39]
   ])leaf(x,y,a,L,open,shift);
   for(let [x,y,r] of [[16.16,9.36,1.12],[36.93,9.81,.91],[36.71,-11.43,.99],[44.31,7.19,1.22],[54.2,.81,.83],[65.19,8.77,1.14],[69.59,9.09,.89],[83.16,-5.01,1.06],[106.17,12.4,1.31],[124.3,6.66,1.15],[132.41,13.19,.99],[145.24,-6,1.17],[160.34,13.43,.9]]){
     oval(x,y+shift,r,r*.91,.2,apricot,.022,.05);
     oval(x+1.46*r,y+1.48*r,r*.49,r*.53,.2,shell,.022,.05)
   }
   for(let i=0;i<pattern.length;i++){
     const [x,y,r,a]=pattern[i];
     blossom(x,y+shift,Math.abs(r),r<0,a,r<0?(i%3?shell:apricot):(i%2?apricot:honey))
   }
 }
 const geo=new T.BufferGeometry();
 for(let [name,data] of [['position',xyz],['normal',nrm],['color',rgb]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
 geo.setIndex(index);geo.computeBoundingBox();geo.computeBoundingSphere();
 const raisedSilk=new T.Mesh(geo,gold);raisedSilk.name='朱锦 · 金梅描线与折枝';group.add(raisedSilk)
}

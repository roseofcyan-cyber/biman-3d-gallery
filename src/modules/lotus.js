// Model each enamel section on the curved sleeve; no plane or sprite.
function buildLotus(T,H){
 const {cos,sin,PI,abs,pow}=Math,rose=H.group('白莲 · 重瓣与金心');
 const tc=c=>new T.Color(c),pink=tc(0xe84b83),line=tc(0xeb79a5),warm=tc(0xffbfd8),ivory=tc(0xfffbfd),cream=tc(0xffefae),gold=tc(0xffd33a);
 const pos=[],col=[],idx=[],tmp=tc(0);
 const map=(a,s,t,c)=>{
   let u=cos(a)*s,v=sin(a)*s,b=.435+v/23,r=23+t;
   pos.push(r*.001*cos(b),r*.001*sin(b),-.08958-u*.001/1.09);
   col.push(c.r,c.g,c.b)
 };
 function leaf(a0,j){
   let I=26,K=28,b=pos.length/3,peak=j?17.82:18.23;
   for(let i=0;i<=I;i++)for(let k=0;k<=K;k++){
      let x=i/I,w=2*k/K-1,v=abs(w);
      let point=peak-4.54*pow(v,1.42);
      let r=3.24+(point-3.24)*x,angle=a0+w*(.2669+.066*(1.-x));
      let dist=Math.min((1-v)*.288*r,point-r);
      let p=pow(Math.min(1,Math.max(0,dist/1.97)),.766);
      tmp.copy(j?line:pink).lerp(warm,p).lerp(ivory,p*(.74+.25*x));
      const h=.132+.12*j+.038*p+.039*(1-v*v)*sin(PI*x);
      map(angle,r,h,tmp);
      let q=b+i*(K+1)+k;
      if(i<I&&k<K)idx.push(q,q+K+1,q+1,q+1,q+K+1,q+K+2)
   }
 }
 for(let j=0;j<2;j++)for(let k=0;k<6;k++)leaf(k*PI/3+j*PI/6+.084,j);
 function disc(radius,H0,f,paint,start=.002){
   const N=168,M=23,base=pos.length/3;
   for(let i=0;i<=M;i++)for(let k=0;k<N;k++){
     let q=2*PI*k/N,t=i/M,rr=f(q)*radius;
     map(q,start+(rr-start)*t,H0+.052*pow(1-t,.48),paint(t,q,rr));
     let w=base+i*N+k,v=base+i*N+(k+1)%N;
     if(i<M)idx.push(w,w+N,v,v,w+N,v+N)
   }
 }
 disc(10.7,.387,q=>.79+.21*pow(.5+.5*cos(6*(q-.418)),2.54),t=>tmp.copy(line).lerp(ivory,Math.min(1,pow(1.-t,.96)*4.88)));
 disc(4.868,.474,()=>1,t=>tmp.copy(gold).lerp(cream,t));
 disc(3.794,.552,()=>1,()=>ivory);
 disc(3.381,.614,()=>1,t=>tmp.copy(gold).lerp(cream,t*.54));
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
 geo.setIndex(idx);geo.computeVertexNormals();
 const m=H.mat('lotus',0xffffff,.395,.1);m.vertexColors=true;
 H.put(rose,'十二片粉边白瓣、六尖内瓣与双层金心',geo,m)
}

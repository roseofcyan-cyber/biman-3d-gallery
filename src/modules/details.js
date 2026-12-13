function buildDetails(T,H){
 const {sin,cos,P,V,r,M,G,tex,put,B,ball,rod,arc,pot,ring,gold,iron,ink,oil,dark,carved}=H.k;
 const blue=M(0x28313a,'indigo',.41),mahogany=M(0x79392b,'chest'),walnut=M(0x572e24,'case'),hickory=M(0x885235,'chest'),brass=M(0xc18436,'bronze',.34,.76),pearl=M(0xffedc5,'pearl',.29),silver=M(0x898583,'brass',.35,.53),vermilion=M(0xb72520,'vermilion',.42),black=M(0x2e1e1a,'lacquer',.28);
 const c=H.group('角金箱箧与漆器'),A=G(c,.845,0,-4.556,-.28);
 function chest(g,w,h,d,skin,band,trim){
   B(g,black,0,h/2,0,w-.006,h-.016,d-.013);
   B(g,skin,0,.53*h,0,w-.02,h*.94,d-.016);
   B(g,band,0,.932*h,0,w-.012,.075*h,d-.004);
   for(let y of [.021,.162*h,h-.014]){
     B(g,band,0,y,0,w+.006,.022,d+.01);
     B(g,trim,0,y+.012,0,w+.008,.004,d+.009)
   }
   for(let a of [-1,1]){
     let x=a*(w*.50-.016);
     B(g,band,x,h*.51,0,.034,h*.96,d+.011);
     for(let j of [-1,1]){
       let z=j*(d*.5+.004);
       B(g,skin,x-a*w*.244,h*.104,z,w*.425,.104*h,.004);
       for(let y of [.028,h-.025]){
         B(g,trim,x-a*.03,y,z,.089,.037,.009);
         for(let i of [-1,0,1])ball(g,iron,x-a*.032+i*.03,y,z+j*.006,.004,.004,.0024)
       }
       for(let y of [.096*h,.188*h]){
         let u=x-a*w*.263;
         for(let b of [-1,1])ball(g,trim,u+b*.041,y,z+j*.009,.016,.012,.009);
         arc(g,trim,[[u-.041,y,z+j*.014],[u-.033,y-.019,z+j*.03],[u+.029,y-.019,z+j*.03],[u+.041,y,z+j*.014]],.005,12)
       }
     }
     for(let z of [-.13,.13])B(g,trim,x+a*.015,.55*h,z,.009,.18*h,.044);
     arc(g,trim,[[x+a*.02,h*.58,-.055],[x+a*.035,h*.516,-.077],[x+a*.041,h*.49,0],[x+a*.035,h*.516,.077],[x+a*.02,h*.58,.055]],.007,18)
   }
   let z=d*.5+.006;
   B(g,band,0,h*.528,z-.003,w*.879,h*.672,.012);
   B(g,skin,0,h*.528,z+.006,w*.817,h*.62,.007);
   for(let a of [-1,1]){
     B(g,trim,0,h*(.53+.31*a),z+.012,w*.81,.004,.007);B(g,trim,a*w*.408,h*.53,z+.012,.004,h*.63,.007);
     for(let b of [-1,1]){
       let u=a*w*.407,t=h*(.53+.308*b);
       for(let j=0;j<3;j++){
         let d=.017+j*.008;
         arc(g,trim,[[u-a*d*1.68,t,z+.012],[u-a*d*1.37,t-b*.008,z+.014],[u-a*.017,t-b*.018,z+.014],[u-a*.006,t-b*d,z+.014],[u,t-b*d*1.25,z+.012]],.003,9,5);
       }
       ball(g,trim,u-a*.009,t-b*.009,z+.014,.012,.012,.003)
     }
   }
 }
 chest(A,.79,.507,.411,mahogany,hickory,gold);
 const near=G(c,-1.701,0,-2.195,-.07);chest(near,.662,.499,.691,blue,black,iron);
 // A recessed tray with a raised rim, copper tea kettle and lacquered lidded pot.
 let T0=G(A,.003,.514,.009);
 B(T0,blue,0,.009,0,.696,.017,.272);
 for(let d of [-1,1]){
   B(T0,brass,0,.02,.136*d,.706,.019,.009);
   B(T0,brass,.349*d,.02,0,.011,.019,.271);
 }
 let teapot=G(T0,-.131,.018,-.003,-.23);
 let copper=M(0xb36229,'copper',.226,.66),cherry=M(0x893023,'lacquer',.266,.26);
 pot(teapot,copper,0,0,0,[[0,0],[.056,0],[.075,.008],[.086,.035],[.088,.064],[.074,.092],[.05,.101],[.047,.089],[0,.087]],48);
 for(let y of [.014,.092])ring(teapot,gold,0,y,0,y<.05?.079:.072,.003);
 pot(teapot,iron,0,0,0,[[0,.096],[.06,.096],[.056,.106],[.028,.112],[0,.113]]);
 ball(teapot,gold,0,.118,0,.016,.013,.016);
 for(let d of [-1,1]){
   ball(teapot,brass,d*.071,.089,0,.014,.016,.015)
 }
 arc(teapot,iron,[[-.072,.089,0],[-.093,.161,0],[-.059,.196,0],[.012,.205,0],[.081,.178,0],[.073,.092,0]],.009,36);
 for(let j=0;j<9;j++)rod(teapot,gold,[-.033+j*.008,.204,-.01],[-.033+j*.008,.204,.01],.0028);
 rod(teapot,copper,[-.061,.031,0],[-.122,.078,0],.031,.018,18);
 rod(teapot,copper,[-.119,.075,0],[-.136,.105,0],.018,.014,18);
 ring(teapot,gold,-.136,.105,0,.0137,.002);
 for(let j=0;j<14;j++){let a=2*P*j/14;let o=ball(teapot,brass,.087*sin(a),.046,.087*cos(a),.012,.017,.002);o.rotation.y=a}
 pot(T0,cherry,.099,.018,.021,[[0,0],[.055,.002],[.066,.032],[.057,.059],[.033,.072],[.034,.081],[0,.081]],42);
 ring(T0,brass,.099,.089,.021,.042,.0035);ball(T0,brass,.099,.106,.021,.012,.01,.012);
 for(let v of [-.068,.052]){
   pot(T0,pearl,.245,.018,v,[[0,.002],[.022,.002],[.03,.01],[.038,.048],[.034,.049],[.027,.021],[0,.014]],26);
   ring(T0,gold,.245,.065,v,.036,.002)
 }
 // Painted combs and the sloping mirror on the right.
 const cabinet=G(c,1.678,.004,-2.337,-1.979);cabinet.scale.set(.685,1,.796);
 B(cabinet,walnut,0,.122,0,.538,.24,.36);
 B(cabinet,carved,0,.244,0,.554,.017,.377);
 for(let a of [-1,1]){
   B(cabinet,oil,a*.127,.149,.182,.246,.119,.01);ball(cabinet,gold,a*.127,.146,.19,.016);
   B(cabinet,iron,a*.244,.398,-.122,.021,.336,.024)
 }
 let glass=M(0x929e92,'oldGlass',.24,.37);
 glass.map=tex(128,256,(ctx,w,h)=>{
   let g=ctx.createLinearGradient(0,0,w,h);for(let [p,c] of [[0,'#283e4a'],[.31,'#acafb1'],[.46,'#fff5d3'],[.56,'#f5e7c0'],[.81,'#5c5756'],[1,'#4b3846']])g.addColorStop(p,c);
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 });glass.emissive.setRGB(.54,.43,.34);glass.emissiveMap=glass.map;
 const frame=G(cabinet,0,.499,-.111,.008);frame.rotation.x=-.128;frame.scale.set(1,.839,1);
 ball(frame,blue,0,0,0,.218,.309,.032);ball(frame,brass,0,0,.008,.21,.298,.029);
 ball(frame,glass,0,0,.021,.204,.286,.022);
 for(let i=0;i<13;i++)ball(cabinet,i%3?vermilion:pearl,r(-.243,.25),.26,r(.007,.163),.014,.007,.012);
 B(cabinet,ink,0,.266,.093,.146,.011,.034).rotation.y=.67;
 // Side stand. A small white chrysanthemum arrangement, the only cut stems in this room.
 const altar=G(H.group('隅台与瓶花'),-1.24,.009,-6.302,.08);
 for(let k of [-1,1]){
   for(let d of [-1,1]){
     pot(altar,blue,.22*k,0,.108*d,[[.025,0],[.032,.011],[.018,.043],[.023,.273],[.034,.303],[.026,.36]],12)
   }
   B(altar,blue,0,.297,k*.118,.472,.075,.024);
   B(altar,gold,0,.29,k*.137,.427,.004,.006)
 }
 B(altar,blue,0,.357,0,.533,.037,.302);B(altar,black,0,.378,0,.564,.012,.323);
 B(altar,ink,0,.057,0,.48,.023,.26);
 const vase=G(altar,-.07,.386,0);
 pot(vase,blue,0,0,0,[[0,0],[.066,0],[.087,.009],[.058,.033],[.086,.077],[.078,.114],[.038,.165],[.037,.199],[.049,.204],[.043,.209],[.028,.207],[.025,.177]],34);
 for(let i=0;i<3;i++)ring(vase,silver,0,.07+i*.011,0,.086-i*.001,.0026);
 const stem=M(0x4a6832,'stem'),blossom=M(0xfff7ec,'petal'),leaf=M(0x4d7755,'leaf');
 for(let j=0;j<8;j++){
   let a=j*2.39,d=.039+.026*(j%3),x=cos(a)*d,z=sin(a)*d,y=.305+.101*sin(j*1.03)+.036;
   arc(vase,stem,[[0,.176,0],[x*.26,.246,z*.19],[x,y,z]],.0025,8,5);
   let f=G(vase,x,y,z,r(-.8,.83));f.rotation.x=r(.416,1.123);
   ball(f,gold,0,.006,0,.013,.011,.013);
   for(let i=0;i<12;i++){
     let t=i*P/6;let e=ball(f,blossom,.021*sin(t),.005,.021*cos(t),.006,.005,.024);e.rotation.y=t;e.rotation.x=-.025
   }
   ball(vase,leaf,x*.677,.271,z*.56,.013,.037,.01).rotation.z=-x*8
 }
 const glow=M(0xffc471,'votive');glow.emissive.setRGB(1.9,.967,.346);
 for(let d of [-1,1]){
   B(altar,iron,.176*d,.424,0,.065,.077,.065);B(altar,glow,.176*d,.487,0,.041,.055,.042)
 }
}

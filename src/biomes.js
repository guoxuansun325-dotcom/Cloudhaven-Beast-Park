// Local landmarks and ground-level detail. Separate seeded pass keeps wildlife placement stable.
const banks=grp(scene),florets=[],bells=[],stamens=[],inflo=[],tendrils=[],weeds=[],dustGold=[],lilac=[],heath=[],bankStones=[],leafFall=[];
const independentSeed=seed;seed=639429;
function flowerDrift(x,z,count=15,palette=[0xffe591,0xffe8e4,0xff828b],big=1){
 const hue=choose(palette);
 for(let i=0;i<count;i++){
   const u=x+ran(-.81,.81),v=z+ran(-.81,.81),base=ground(u,v);
   if(track(u,v)<1.69||base<.27)continue;
   const r=ran(.025,.068)*big,H=ran(.194,.66)*big;
   const a=ran(-.41,.41),top=u+H*sin(a);
   inflo.push([u+H*.5*sin(a),base+H*.454,v,.012,H*1.107,.012,0x528540,0,0,-a]);
   let h=base+H*cos(a),color=rand()<.85?hue:choose(palette);
   for(let j=0;j<6;j++){
      const b=TAU*j/6+.125;
      florets.push([top+r*.65*cos(b),h+r*.119,v+r*.65*sin(b),r*.77,r*.208,r*.527,color,.136,-b,.366])
   }
   stamens.push([top,h+.216*r,v,r*.421,r*.366,r*.421,0xffc142])
 }
}
function spike(x,y,z,sz,pal){
 const ht=sz*ran(.77,1.37),lean=ran(-.23,.23),col=choose(pal);
 inflo.push([x+ht*.5*sin(lean),y+.442*ht,z,.017,ht,.017,0x567e4b,0,0,-lean]);
 for(let i=0;i<19;i++){
   let t=.37+i*.034,R=sz*(1.36-t)*.087,a=i*2.394;
   bells.push([x+ht*t*sin(lean)+R*cos(a),y+ht*t*cos(lean),z+R*sin(a),R*.776,R*.936,R*1.22,i%7?col:0xffdae6,.738-1.114*t,PI*.5-a,.156*sin(a*1.482)])
 }
}
for(let j=0;j<91;j++){
 let z=ran(8,54),x=(j%2?-1:1)*ran(2.4,7.1);
 flowerDrift(x,z,14,[0xffc54b,0xffe9ec,0xff7f99,0xfff9cb,0xf891a1,0xcab1ff],ran(.71,1.31));
 for(let k=0;k<5;k++){let X=x+ran(-.62,.62),Z=z+ran(-.73,.73);if(track(X,Z)>2.18)spike(X,ground(X,Z)-.041,Z,ran(.46,.984),[0xb390fc,0xce84da,0xff8eab])}
}
for(let j=0;j<96;j++){
 let a=ran(0,TAU),r=ran(4.8,15.1);flowerDrift(cos(a)*r,sin(a)*r,12,[0xff8fda,0xffb6af,0xffefe6,0xef7daf],1.34)
}
for(let i=0;i<111;i++){
 let x=ran(13,52),z=ran(-13,26);flowerDrift(x,z,10,[0xff8c18,0xffd451,0xff5329,0xffdd9b],1.16);
}
for(let i=0;i<93;i++){
 let a=ran(0,TAU),r=ran(13.8,16.93),x=-39+r*cos(a),z=6+.874*r*sin(a),y=ground(x,z);
 if(pier(x,z)||y<-.97)continue;
 for(let j=0;j<16;j++){
   let angle=ran(0,TAU),dist=ran(.02,.678),X=x+dist*cos(angle),Z=z+dist*sin(angle),Y=ground(X,Z);
   if(pier(X,Z))continue;
   let h=ran(.43,1.37);
   if(Y<-.09&&rand()<.21){
    inflo.push([X,h*.5,Z,.019,h,.019,0x497447]);
    inflo.push([X,h,Z,.055,.34,.055,0x773c24])
   }
   weeds.push([X,max(-.11,Y-.067),Z,.094,h,.766,choose([0x88bc51,0x99b13d,0x77b675,0x80b456]),ran(-.6,.028),angle,ran(-.44,.44)])
 }
 if(i%3===0)bankStones.push([x,y-.16,z,.63,.626,.917,0x799280,.634,a,.25])
}
for(let i=0;i<830;i++){
 let x=-34+ran(-15,16),z=-27+ran(-17,13),y=ground(x,z),d=track(x,z);
 if(d<1.95||y<.4)continue;
 const h=ran(.105,.619),c=choose([0x66fff0,0x9e9fff,0xfd8ee5,0xc7ddff]);
 const angle=rand()*TAU,tilt=ran(-.196,.196);
 shrooms.push({x,y,z,r:h*(.361+.092*cos(angle)),h,c,angle,tilt,big:false})
}
for(let i=0;i<3400;i++){
 let x=ran(-18,18),z=ran(-12,49);
 if((z>20&&abs(x)>5.4)||abs(z)<1&&abs(x)<1)continue;
 leafFall.push([x,ground(x,z)+.023,z,.068,.013,.033,choose(roses),ran(-.07,.07),ran(0,TAU),.15])
}
for(let i=0;i<1667;i++){
 let x=ran(19,46),z=ran(-14,28);
 leafFall.push([x,ground(x,z)+.018,z,.097,.009,.057,choose(russet),0,ran(0,TAU),.15])
}
for(let i=0;i<776;i++){
 let x=ran(-45,45),z=ran(-42,39),Y=ground(x,z);
 if(Y<.55||track(x,z)>.93)continue;
 for(let k=0;k<6;k++){
    const X=x+ran(-.28,.28),Z=z+ran(-.28,.28),r=ran(.013,.097);
    bankStones.push([X,ground(X,Z)+.014,Z,r,.35*r,.76*r,choose([0x87705c,0xb68d66,0xd2b592,0x8e8e84]),0,ran(0,TAU),0])
 }
}
// Wisteria strings hang off real branches rather than floating sheets.
function hang(x,y,z,len,width,colors,flowers=true){
   let s=ran(0,TAU);
   const pts=Array.from({length:6},(_,j)=>[x+.062*sin(s+1.4*j),y-len*j/5,z+.077*cos(j),.021*(1-.157*j)]);
   tube(banks,0x677336,pts,4,7);
   let count=floor(len*17);
   for(let i=0;i<count;i++){
     const v=i/count,a=i*2.38+s,r=width*(1.43-v);
     const X=x+.06*sin(s+v*7)+.84*r*sin(a),Y=y-v*len,Z=z+.077*cos(v*5)+r*.78*cos(a);
     const color=flowers&&v<.13?0x6a873e:choose(colors);
     tendrils.push([X,Y,Z,r*.55,r*1.09,r*.42,color,.52,a,.395]);
     if(flowers&&i%7===1)dustGold.push([X,Y,Z,.026,.041,.026,0xffefbd])
   }
}
for(const [x,y,z,r,h,d,c] of crowns){
  if(r<1.08||y<3.56||hypot(x,z)>52||(!roses.includes(c)&&rand()>.19)||rand()>.65)continue;
  for(let k=0;k<4;k++){
   const a=ran(0,TAU);hang(x+cos(a)*r*.614,y-.273*h,z+sin(a)*d*.586,min(y-2.48,ran(1.14,3.65)),ran(.059,.132),roses.includes(c)?[0xff86b9,0xffafd3,0xffcdea,0xdf70aa]:greens,roses.includes(c))
  }
}
for(let j=0;j<15;j++){
 let x=ran(-57,-52),z=ran(-6,19),y=ground(x,z);
 if(y<.62||track(x,z)<2.8)continue;
 let h=ran(2.6,6.81),r=ran(1.4,3.04);
 tube(banks,0x74504a,[[x,y-.12,z,.297],[x+.24,y+h*.504,z,.189],[x-.177,y+h,z,.11]],9);
 barrier(x,z,.42);
 for(let k=0;k<22;k++){
  let a=TAU*k/22,X=x+cos(a)*r,Z=z+sin(a)*r;
  tube(banks,0x74504a,[[x-.13,y+h*.885,z,.074],[(X+x)*.5,y+h+.313,(Z+z)*.5,.033],[X,y+h-.315,Z,.014]],5,5);
  hang(X,y+h-.229,Z,h*ran(.36,.884),.084,[0x568544,0x9dbd52,0x698f42,0xaccc68],false);
  for(let i=0;i<4;i++)heath.push([X,y+h-.33,Z,1.27,1.27,1.448,0x83aa44,ran(-2.71,.34),a+i*PI*.33,.21])
 }
}
// Cascades: impact pool and suspended mist
const mistTex=radial([[0,.75],[.41,.42],[1,0]]);
const sprayGroup=grp(scene,-48.6,0,2.14);
const sprayMat=new T.SpriteMaterial({map:mistTex,color:0xb0d6dc,opacity:.036,transparent:true,depthWrite:false});
for(let i=0;i<39;i++){
 let puff=new T.Sprite(sprayMat);sprayGroup.add(puff)
}
const waterDust=[],sparkles=[];
for(let i=0;i<583;i++){
 let a=rand()*TAU,s=rand();waterDust.push(cos(a)*s,rand()*3,sin(a)*s)
}
const sprayGeom=new T.BufferGeometry();sprayGeom.setAttribute('position',new T.Float32BufferAttribute(waterDust,3));
const splash=new T.Points(sprayGeom,new T.PointsMaterial({map:soft,size:.089,color:0xf3ffff,transparent:true,opacity:.79,depthWrite:false}));
splash.position.copy(sprayGroup.position);scene.add(splash);
ticker.push(t=>{
 let a=sprayGeom.attributes.position;
 for(let i=0;i<a.count;i++){
   let q=(t*(.68+(i%8)/25)+waterDust[3*i+1])%1;
   a.setXYZ(i,waterDust[3*i]*(1+3*q),4*q*(1-q)*(i%11)*.22+.037,waterDust[3*i+2]*(1+3*q))
 }
 a.needsUpdate=true;
 sprayGroup.children.forEach((p,i)=>{
   const f=(t*.316+i*.217)%1;
   p.position.set(cos(i*2.431)*f*3.9,f*1.68+.29,sin(i*2.431)*f*3.9);
   p.scale.setScalar((.59+f*2.65)*sin(f*PI))
 });
});
for(let island of islets){
 let {x,y,z,r}=island;
 for(let i=0;i<49;i++){
   let a=ran(0,TAU),X=x+r*cos(a)*.899,Z=z+r*sin(a)*.898;
   hang(X,y-.034*r,Z,ran(.57,.978*r),ran(.055,.136),greens,false);
   for(let j=0;j<3;j++)heath.push([X,y+ran(-.51,.34),Z,.781,.875,1.28,choose(greens),ran(-2.76,-.23),j*.668-a,.313]);
 }
}
const leafScatter=new T.IcosahedronGeometry(1);
tiles(petalModel,silky,florets,25);tiles(new T.SphereGeometry(1,7,5),white,stamens,24);
tiles(bellModel,silky,bells,24);
tiles(new T.CylinderGeometry(.694,1,1,4,1,true),white,inflo,27);
tiles(petalModel,silky,tendrils,31);tiles(leafScatter,lit(0xffffff),dustGold,46);
tiles(frond,canopySpray,heath,56);
// Fungi are built as continuous fluted surfaces in understory.js
tiles(petalModel,silky,leafFall,21);tiles(leafScatter,rockMat,bankStones,29);
merge(banks,true);
seed=independentSeed;



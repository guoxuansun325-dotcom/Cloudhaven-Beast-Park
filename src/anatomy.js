// Form the animal from anatomical cross sections. Each row is [axial position, centre height, half width, half depth].
function sectionSurface(parent,rows,axis,paint,n=52,steps=52,warp){
 const profile=rows.map((a,i)=>a.map((b,k)=>((rows[min(rows.length-1,i+1)][k]-rows[max(0,i-1)][k])*.49)));
 const colors=[];
 const geo=grid(n,steps,(u,v)=>{
   const t=v*(rows.length-1),j=min(rows.length-2,floor(t)),q=t-j,F=q*q*(3-2*q);
   const [a,b,w,h]=rows[j].map((value,k)=>lerp(value,rows[j+1][k],F)+q*(1-q)*((1-q)*profile[j][k]-q*profile[j+1][k]));
   let x=w*cos(u*TAU),y=h*sin(u*TAU);
   let p=axis==='z'?[x,b+y,a]:[x,a,b+y];
   if(warp)p=warp(...p,u,v);
   const dye=paint(...p,u,v);
   colors.push(dye.r,dye.g,dye.b);
   return p
 },true,axis!=='z');
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 return obj(parent,geo,0xffffff)
}
function wildMammal(spec){
 const deer=spec==='deer',ice=spec==='snow',hare=spec==='bunny'||spec==='moon',moon=spec==='moon';
 const fox=!deer&&!hare;
 const root=grp(nullRoot),body=grp(root),legs=[],tails=[];
 const y=deer?1.375:hare?.378:.719;
 const skull=grp(root,0,deer?2.113:hare?.84:1.138,deer?.824:hare?.327:.658);
 const base=deer?0x935334:ice?0xdce6eb:moon?0x977867:hare?0xab865f:0xbd6127;
 if(fox)skull.scale.set(.816,.877,1.067);
 if(hare)skull.scale.set(.875,.916,1.041);
 const light=ice?0xfff8ee:0xf1debf,shade=deer?0x422817:ice?0x465872:moon?0x373346:hare?0x493422:0x241e18;
 const cream=0xeadcc3;
 const flecks=[];
 if(deer)for(let i=0;i<27;i++)flecks.push([.286*sin(i*12.543+.146*i*i)+.074,.637*sin(i*3.76),.013+.021*abs(cos(i*32.36))]);
 const pattern=(x,y,z)=>sin(x*51+z*42+y*17)*.017+.014*sin(y*131-z*76)+.029*sin(x*26+y*31);
 const dye=(x,h,z)=>{
  const v=h-y,k=pattern(x,h,z);
  let c=C(base).lerp(C(shade),.43*ss(.121,.387,v+k)).lerp(C(light),ss(-.104,-.293,v+k));
  if(hare)c.lerp(C(light),ss(.274,.58,z+k));
  if(deer){
    c.lerp(C(0x573828),ss(.22,.065,abs(x))*ss(0,.25,v));
    for(let [Y,Z,r] of flecks)c.lerp(C(cream),ss(r+.017,r-.012,hypot(v-Y,z-Z))*ss(.06,.223,abs(x)))
  }
  return c.multiplyScalar(.845+.31*ss(-.22,.18,h-y)+k*1.7)
 };
 const sections=deer?[[-.91,1.432,.008,.006],[-.81,1.382,.231,.321],[-.518,1.389,.317,.413],[-.212,1.351,.293,.367],[.184,1.329,.309,.38],[.454,1.393,.291,.431],[.672,1.449,.198,.318],[.743,1.51,.009,.01]]:
 hare?[[-.536,.353,.002,.006],[-.399,.359,.235,.318],[-.179,.372,.302,.36],[.029,.398,.255,.324],[.246,.453,.194,.296],[.396,.467,.125,.224],[.449,.531,.008,.007]]:
 [[-.773,.732,.003,.009],[-.657,.718,.159,.227],[-.476,.712,.236,.282],[-.172,.693,.197,.246],[.146,.674,.224,.305],[.386,.736,.211,.31],[.536,.765,.166,.263],[.65,.804,.004,.009]];
 sectionSurface(body,sections,'z',dye,56,71);
 sectionSurface(body,deer?[[1.239,.44,.127,.146],[1.486,.419,.283,.333],[1.729,.577,.207,.293],[1.979,.721,.155,.217],[2.151,.783,.161,.16],[2.243,.784,.026,.045]]:
 hare?[[.366,.213,.156,.122],[.609,.212,.195,.204],[.781,.276,.197,.184],[.919,.303,.061,.051]]:
 [[.534,.414,.118,.161],[.729,.472,.19,.304],[.905,.478,.19,.258],[1.094,.597,.147,.187],[1.226,.638,.135,.133],[1.28,.67,.012,.033]],'y',(x,y,z,u,v)=>{
  let a=sin(u*TAU)+pattern(x,y,z);
  return C(base).lerp(C(light),ss(deer?.75:.227,.779,a)*ss(.06,.391,v)).multiplyScalar(.784+.4*v)
 },48,43);
 const headCoat=(x,b,z)=>{
  const k=pattern(x,b,z),ax=abs(x),v=b+.024+k*.49;
  let c=C(base).lerp(C(shade),.374*ss(.063,.26,b)+.19*ss(.145,.016,ax)*ss(-.11,.23,b));
  c.lerp(C(light),ss(.017,-.093,v+.045*sin(16*z)-ax*.134)*ss(-.186,.02,z)+0.);
  const q=hypot((ax-(hare?.183:deer?.177:.169)),(b-.041)*1.3,(z-(hare?.083:deer?.101:.168))*.542);
  c.lerp(C(cream),.43*ss(.103,.071,q)*ss(.034,.088,b));
  c.lerp(C(shade),ss(.067,.036,q)*.771);
  if(fox)c.lerp(C(0x33241d),ss(.043,.012,abs(b-.246*(ax-.086)+.041+k*.25))*ss(.09,.166,ax)*ss(.02,.12,z));
  if(deer)c.lerp(C(cream),ss(.334,.42,z));
  return c.multiplyScalar(.891+.143*ss(-.16,.175,b)+.947*k);
 };
 sectionSurface(skull,deer?[[-.257,.013,.005,.01],[-.175,.029,.156,.174],[-.042,.017,.199,.224],[.117,-.001,.184,.204],[.261,-.042,.141,.165],[.422,-.103,.113,.101],[.492,-.115,.067,.071],[.514,-.107,.002,.002]]:
 hare?[[-.246,0,.01,.02],[-.145,0,.174,.183],[-.034,.011,.213,.207],[.091,-.008,.211,.203],[.181,-.041,.169,.156],[.266,-.072,.118,.097],[.316,-.072,.005,.006]]:
 [[-.253,.024,.002,.004],[-.122,.037,.204,.19],[-.017,.032,.274,.234],[.107,.009,.236,.216],[.178,-.027,.174,.16],[.261,-.062,.119,.102],[.369,-.091,.081,.069],[.426,-.077,.009,.012]],'z',headCoat,62,60,(x,b,z,u,v)=>{
  const ridge=fox?.026*gauss((b+.032)/.064)*gauss((z-.018)/.13):0;
  return [x*(1+ridge*6),b+ridge*.24,z]
 });
 const [X,Y,Z,R,A]=deer?[.162,.048,.185,.041,1.014]:hare?[.157,.038,.166,.041,.835]:[.146,.034,.207,.039,.793];
 fitEyes(skull,spec,X,Y,Z,R,A,true);
 const noseLength=deer?.493:hare?.309:.409,ny=deer?-.087:hare?-.062:-.065,ns=deer?.079:hare?.028:.047;
 const nose=hare?0x81504a:0x211917;
 ball(skull,nose,0,ny,noseLength,ns,ns*.658,ns*.598);
 for(let s of [-1,1]){
  ball(skull,0x110e0c,s*ns*.498,ny+.007,noseLength+ns*.486,ns*.244,ns*.131,ns*.116).rotation.z=-s*.36;
  tube(skull,0x2e201b,[[0,ny-.048,noseLength-.007,.003],[s*ns*.78,ny-.064,noseLength-.025,.005],[s*ns*1.13,ny-.073,noseLength-.066,.002]],6,10);
  const earBase=grp(skull,s*(hare?.082:.139),hare?.136:.126,-.081);
  earBase.rotation.set(-.241,-s*.227,-s*(deer?1.012:hare?.174:.298));
  const ht=deer?.357:hare?.584:.341,wd=deer?.112:hare?.093:.117;
  const tissue=(x,h,z,u,v)=>C(base).lerp(C(shade),ss(.46,.987,v)).lerp(C(hare?0xc78a7b:0xe5b495),ss(.12,.78,sin(TAU*u))*ss(1,.81,v));
  sectionSurface(earBase,[[0,0,.52*wd,.041],[ht*.254,0,wd,.076],[ht*.64,-.011,wd*(hare?.935:.711),.047],[ht*.87,-.017,wd*(hare?.71:.348),.021],[ht,-.033,.003,.003]],'y',tissue,30,24,(x,h,z,u,v)=>[x,h,z-.058*pow(max(0,sin(u*TAU)),2)*sin(PI*v)]);
  if(!deer)for(let j=0;j<10;j++){
   let z=noseLength-.036-.009*(j%4),p=ny-.013*(j%5),w=hare?.107:.072;
   tube(skull,0xcfc4ad,[[s*w,p,z,.00145],[s*w*2.38,p+(j-4.5)*.011,z+.027,.001],[s*(.31+.09*sin(j*2)),p-.059+(j-4.5)*.024,z-.062,.00017]],4,8);
  }
  if(moon)tube(earBase,lit(0x87bacd),[[0,.124,.024,.011],[0,.24,.004,.019],[0,.392,-.018,.012],[0,.45,-.021,.001]],8,12)
 }
 if(fox){
   tube(skull,light,[[0,-.121,.108,.081],[0,-.141,.215,.069],[0,-.131,.319,.042],[0,-.117,.375,.011]],12,21,.832);
   for(let side of [-1,1])for(let i=0;i<24;i++){
     let h=i/23,x=(.114+.12*h)*side;
     tube(skull,i%3?0xffd7a1:0x4b2f20,[[x,.143,-.067,.007],[x+side*.022,.19,.0,.004],[x+side*.074,.21+.054*sin(42*i),-.037,.0002]],4,6)
   }
 }
 if(deer)stagCrown(skull);
 merge(body);merge(skull);
 for(let s of [-1,1])for(let front of [true,false]){
  const x=s*(deer?.194:hare?.135:.155),z=front?(hare?.253:.401):hare?-.184:-.47;
  const g=grp(root,x,y,z);legs.push(g);
  const points=deer?[[.06,.03,.038,.041],[.137,.018,.057,.073],[.379,front?-.017:-.149,.041,.046],[.588,front?-.053:-.157,.051,.067],[.747,front?-.062:-.041,.068,.082],[1.046,front?-.07:.08,.094,.142],[1.317,.001,.149,.234],[1.562,-.002,.035,.04]]:
  hare?[[.048,.036,.046,.058],[.137,front?.016:-.093,.047,.059],[.247,front?.019:.062,.092,.134],[.368,-.02,.116,.181],[.527,-.027,.093,.127],[.582,0,.032,.039]]:
  [[.055,.018,.039,.05],[.128,.008,.052,.062],[.25,front?-.028:-.114,.04,.044],[.392,front?-.039:-.123,.055,.071],[.529,front?-.074:.009,.084,.119],[.716,front?-.034:.036,.118,.16],[.869,0,.056,.082]];
  const coat=(x,h,z,u,v)=>C(base).lerp(C(ice?0x939d9e:hare?light:shade),ss(fox?.53:.38,.096,v)).multiplyScalar(.841+.14*sin(v*4.4));
  sectionSurface(g,points.map(([a,b,c,d])=>[a-y,b,c*(hare&&front?.69:1),d*(hare&&front?.56:1)]),'y',coat,28,30);
  if(deer)for(let side of [-1,1])ball(g,0x28201c,side*.027,-y+.058,.059,.034,.068,.094).rotation.x=-.188;
  else for(let k=-1;k<=1;k++)ball(g,ice||hare?cream:shade,k*.041,-y+.057,.065+.011*(1-abs(k)),.039,.049,hare&&!front?.187:.092);
  merge(g)
 }
 for(let j=0;j<(spec==='fox'?3:1);j++){
  const g=grp(root,0,y,deer?-.744:hare?-.408:-.602);tails.push(g);
  const k=ice?0:j-1;
  if(fox){
    const hue=(x,y,z,u,v)=>C(base).lerp(C(shade),ss(.121,.49,v)*.42).lerp(C(cream),ss(.581,.742,v+pattern(x,y,z)*1.82));
    sectionSurface(g,[[-1.369,.563,.002,.003],[-1.236,.412,.077,.101],[-1.024,.251,.137,.192],[-.741,.181,.164,.194],[-.427,.091,.119,.151],[-.217,.006,.081,.094],[.042,.014,.048,.046]],'z',(x,y,z,u,v)=>hue(x,y,z,u,1-v),32,40,(x,y,z,u,v)=>[x+(.591+k*.616)*sin((1-v)*1.72)+.126*sin(v*3.14),y+(1-v)*(.135+.968*(1-abs(k))-.351*k)-.218*sin(PI*v),z])
  }else ball(g,cream,0,0,-.048,.108,.147,.13);
  merge(g)
 }
 return {root,body,head:skull,tails,legs,level:skull.position.y}
}
function stagCrown(skull){
 for(const s of [-1,1]){
  for(const path of [
   [[.097,.138,-.04,.056],[.145,.342,-.107,.041],[.322,.536,-.191,.037],[.527,.678,-.363,.032],[.684,.906,-.436,.019],[.692,1.084,-.412,.002]],
   [[.148,.331,-.104,.032],[.208,.457,.052,.025],[.213,.631,.163,.001]],
   [[.38,.56,-.236,.028],[.454,.742,-.112,.023],[.438,.89,.031,.002]],
   [[.542,.706,-.352,.027],[.494,.889,-.317,.02],[.451,1.135,-.312,.001]],
   [[.632,.822,-.408,.022],[.825,.911,-.416,.014],[.939,1.079,-.456,.001]]
  ])tube(skull,0x966234,path.map(([x,y,z,r])=>[s*x,y,z,r]),13,23);
  for(let [x,y,z] of [[.193,.447,.044],[.523,.694,-.332],[.697,.9,-.431],[.452,.738,-.106],[.514,.837,-.316]]){
    for(let k=0;k<5;k++)ball(skull,k%2?0xe9b1a5:0xf6d1be,s*x+.032*sin(k*1.256),y+.034*cos(k*1.256),z,.018,.026,.011,loRound).rotation.z=-k*1.256;
    ball(skull,lit(0xffda8c),s*x,y,z+.014,.015)
  }
 }
}

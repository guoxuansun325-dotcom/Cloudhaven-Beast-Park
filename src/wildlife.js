// Animals and their articulated parts. Local forward is +Z.
const cream=0xfff0cf,coal=0x302339,ink=0x231627,animals=[];
const eyeGroups=new WeakMap();
function ear(p,s,x,y,z,w,h,c,inside,angle){
 let g=grp(p,x*s,y,z);g.rotation.z=-s*angle;g.rotation.y=.27*s;
 let shape=(m,d,h1,offset,t)=>obj(g,grid(28,17,(u,v)=>{
   let k=(1-v)**.61*(.865+.246*sin(PI*v));
   return [k*sin(TAU*u)*d,h1*v+offset,k*cos(TAU*u)*d*.53+t*(1-.36*v)-.043*v]
 }),m);
 shape(c,w,h,0,0);shape(inside,w*.676,h*.715,.088*h,w*.22);
 for(let k of [-1,0,1])tube(g,cream,[[k*w*.31,h*.085,w*.44,w*.147],[k*w*.37,h*.285,w*.47,w*.11],[k*w*.559,h*(k===0?.41:.342),w*.496,.001]],6,4)
}
function plump(p,x,y,z,w,h,d,color,paint,fur=0){
 let base=new T.SphereGeometry(1,42,29),a=base.attributes.position,colors=[];
 const shadeAt=(X,Y,Z)=>{
  const c=paint?paint(X,Y,Z):C(color);
  return c.multiplyScalar(.85+.15*ss(-.91,.43,Y))
 };
 for(let i=0;i<a.count;i++){
  const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),c=shadeAt(X,Y,Z);
  a.setXYZ(i,X*(1-.068*Y),Y,Z);colors.push(c.r,c.g,c.b)
 }
 base.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const m=new T.MeshLambertMaterial({vertexColors:true});
 const o=obj(p,base,m,x,y,z,w,h,d);
 return o;
}
function quadruped(spec){
 if(['deer','fox','snow','bunny','moon'].includes(spec))return wildMammal(spec);
 const panda=spec==='panda',otter=spec==='otter',cap=spec==='capy';
 const color=panda?0xae4726:cap?0x92603d:0x674127,accent=panda?0x291c20:0x4a2b20;
 const height=cap?.683:otter?.447:.613,root=grp(nullRoot),body=grp(root),skull=grp(root,0,height+(cap?.272:otter?.252:.263),cap?.679:otter?.741:.599),legs=[],tails=[];
 const coatColor=(x,y,z)=>C(color).lerp(C(panda?accent:0xc29b73),ss(-.077,-.631,y+.077*sin(z*5)));
 const h=cap?.494:otter?.314:.391,w=cap?.469:otter?.287:.386;
 sectionSurface(body,[[-.91,height,.003,.004],[-.764,height,w*.72,h*.79],[-.452,height,w,h],[0,height-.031,w*.927,h*.931],[.442,height,w*.912,h*.98],[.68,height+.061,w*.631,h*.774],[.797,height+.171,.021,.084]],'z',(x,y,z)=>coatColor(x,(y-height)/h,z),39,44);
 if(panda)for(const s of [-1,1])ball(body,accent,s*.217,height-.038,.329,.171,.281,.212);
 const face=(x,y,z)=>{
   const a=abs(x),q=abs(y+.154-.36*a+.048*sin(11*y));
   const mask=panda?max(ss(.221,.074,q)*ss(.235,.61,a),ss(-.14,-.52,y)):cap?0:ss(-.19,-.31,y+.069*cos(x*6))*ss(-.54,.24,z);
   return C(color).lerp(C(0xe8d3b6),mask).lerp(C(0x38231f),panda?.94*ss(.365,.169,hypot(a-.465,y+.118)):0)
 };
 plump(skull,0,0,0,.474,.402,.433,color,face,1);
 for(const s of [-1,1]){
   if(!panda){
     ball(skull,color,s*.352,.271,-.074,.114,.125,.093);ball(skull,accent,s*.367,.286,-.006,.066,.088,.041);
   }else{
     ear(skull,s,.301,.251,-.044,.171,.319,0xeee0c5,0x533329,.591);
     ball(skull,cream,s*.236,.159,.319,.107,.04,.041).rotation.z=s*.334;
     for(let k=0;k<3;k++)tube(skull,k===0?color:cream,[[s*.321,-.088-k*.039,.069,.102],[s*.464,-.076-k*.055,.033,.072],[s*(.55-.037*k),.013-k*.09,.028,.002]],9,8)
   }
 }
 if(cap){
   sectionSurface(skull,[[.144,-.052,.273,.241],[.321,-.118,.317,.254],[.601,-.151,.269,.221],[.692,-.154,.209,.173],[.736,-.174,.002,.006]],'z',(x,y,z)=>C(0x714335).lerp(C(0x432722),ss(.491,.693,z)),32,29);
   fitEyes(skull,spec,.379,.081,.24,.047,.94,true);
   for(let s of [-1,1])ball(skull,ink,.131*s,-.082,.692,.03,.037,.026);
   ball(skull,0xe1801b,0,.504,0,.151,.138,.155);ball(skull,0x416225,.056,.65,0,.099,.029,.06);
 }else{
   fitEyes(skull,spec,.241,.014,.361,panda?.061:.057,.516,true);
   for(let s of [-1,1])ball(skull,0xe2cbb0,s*.083,-.134,.398,.139,.112,.132);
   ball(skull,ink,0,-.084,.526,.089,.061,.051);
   for(let s of [-1,1])for(let j=0;j<7;j++){
    tube(skull,0xd4bfa1,[[s*.127,-.174+j*.016,.507,.0018],[s*.304,-.207+j*.024,.557,.0012],[s*.58,-.273+j*.043,.489,.0003]],5,6)
   }
 }
 merge(body);merge(skull);skull.scale.setScalar(otter?.638:cap?.847:.773);
 for(let s of [-1,1])for(let front of [true,false]){
   let y=height-.026,g=grp(root,s*(cap?.271:otter?.152:.212),y,front?.392:-.435),r=cap?.133:otter?.091:.124;
   tube(g,panda?accent:color,[[0,.061,0,r*1.28],[0,-y*.354,front?0:.067,r],[0,-y*.69,front?0:-.057,r*.782],[0,-y+.083,.033,r*.661]],14,16);
   for(let j=-1;j<=1;j++)ball(g,accent,j*.554*r,-y+.062,.093,.46*r,.067,1.013*r);
   merge(g);legs.push(g)
 }
 if(!cap){
   const g=grp(root,0,height,-.682);tails.push(g);
   sectionSurface(g,[[ -1.228,.123,.003,.003],[-1.153,.044,.114,.129],[-.981,-.092,.184,.192],[-.692,-.194,.166,.167],[-.331,-.121,.143,.172],[0,0,.131,.135]],'z',(x,y,z)=>C(accent).lerp(C(0xd9894a),panda?ss(-.236,.371,sin(z*31)):0),29,64,(x,y,z,u,v)=>[x*(otter?v:1)+.762*sin((1-v)*1.419),y*(otter?.849:1),z]);
   merge(g)
 }
 return {root,head:skull,legs,tails,body,level:skull.position.y};
}

const nullRoot=new T.Group();
function bird(kind){
 const owl=kind==='owl',duck=kind==='duck',penguin=kind==='penguin';
 const root=grp(nullRoot),body=grp(root),head=grp(root,0,duck?.737:owl?1.076:1.181,duck?.316:owl?.062:.077),legs=[],wings=[];
 const down=owl?0x95755b:duck?0xf8cf6a:0x333942,tip=owl?0x412b23:duck?0x906122:0x141820,snow=0xeee8d9;
 const pattern=(x,y,z,u,v)=>{
   const band=sin(42*y+3.3*sin(x*27.+z*14))+sin(76*x+17*z)*.5;
   const c=C(down);
   if(owl)c.lerp(C(snow),.73*ss(.036,.294,z)).lerp(C(tip),ss(.141,.74,band)*(.53+.365*cos(x*72)));
   if(penguin)c.lerp(C(0x968f84),.642).lerp(C(snow),ss(.034,.245,z+.091*y));
   if(duck)c.lerp(C(0xfce299),ss(-.12,.149,z)).lerp(C(tip),ss(.28,.67,y)*ss(.22,-.537,z)*.687);
   return c.multiplyScalar(.873+.136*band+.161*ss(.06,.694,y))
 };
 sectionSurface(body,duck?[[-.681,.513,.01,.023],[-.529,.421,.179,.157],[-.257,.389,.329,.256],[.018,.361,.367,.316],[.302,.381,.281,.296],[.472,.451,.167,.209],[.528,.508,.001,.004]]:
 owl?[[.098,0,.041,.044],[.209,-.04,.232,.207],[.524,.011,.364,.309],[.804,.016,.341,.289],[1.018,.048,.256,.217],[1.148,.046,.013,.019]]:
 [[.031,-.047,.019,.04],[.127,-.021,.218,.204],[.393,0,.297,.305],[.68,.016,.301,.259],[.896,.036,.246,.22],[1.105,.058,.177,.181],[1.19,.063,.108,.093]],duck?'z':'y',pattern,48,42);
 if(duck)sectionSurface(body,[[.418,.27,.129,.101],[.555,.281,.183,.194],[.722,.301,.133,.121],[.8,.333,.052,.061]],'y',pattern,28,25);
 const headDye=(x,y,z,u,v)=>{
   if(owl){
    const r=hypot((abs(x)-.144),y);
    return C(0x795039).lerp(C(0xdfcdab),ss(.17,.104,r)*ss(.086,.22,z)).lerp(C(0x3b2d24),ss(.086,.051,r)).multiplyScalar(.833+.217*cos(112*r+.66*sin(u*87)+.64*cos(y*111)))
   }
   if(penguin)return C(0x191c23).lerp(C(0xfcebd0),ss(.121,.075,hypot((abs(x)-.107)*.95,y+.028))*ss(.036,.141,z+.19*abs(x)));
   return C(0xf9d674).lerp(C(0x765225),ss(.104,.173,y+.041*x)*.277+.239*ss(.064,.016,abs(y-.016+.13*z))*ss(.044,.157,abs(x)))
 };
 const h=owl?.326:duck?.249:.219,w=owl?.355:duck?.237:.211;
 sectionSurface(head,[[-h,-.015,.004,.006],[-h*.74,.006,w*.783,h*.775],[-.014,0,w,h],[h*.694,-.017,w*.84,h*.679],[h*.944,-.049,w*.446,h*.332],[h,-.06,.002,.002]],'y',headDye,55,42);
 for(let s of [-1,1]){
   if(!duck){
    const x=.129*s;
    for(let i=-1;i<=1;i++){
     tube(body,penguin?0x302826:0x9f7542,[[x,.143,.008,.045],[x+.021*i,.061,.087,.039],[x+.051*i,.043,.21+(1-abs(i))*.037,.028],[x+.067*i,.028,.271,.002]],8,9)
    }
   }
   if(owl){
     for(let b=0;b<5;b++)tube(head,0x6b4d36,[[s*.175,.171,-.035,.071],[s*.253,.249+b*.011,-.023,.044],[s*(.382-.014*b),.319+b*.023,-.053,.002]],7,7)
   }
   const g=grp(root,(duck?.283:owl?.305:.268)*s,duck?.483:owl?.827:.881,duck?.095:-.021);
   if(penguin){
    sectionSurface(g,[[-.613,-.103,.002,.002],[-.45,-.07,.037,.073],[-.247,.014,.054,.117],[-.046,.016,.061,.107],[.077,0,.013,.025]],'y',()=>C(0x343942),21,23,(x,y,z)=>[x-y*.211*s,y,z])
   }else{
    for(let j=0;j<13;j++){
      const d=j/12,k=sin(d*PI);
      let f=ball(g,duck?(j%3?0xc49635:0x936429):j%2?0x735238:0x644739,s*(.019+.046*k),duck?-.061+.086*d:-.176-.122*d,duck?-.206-.074*d:.091-.334*d,.047,duck?.082:.291+.094*d,duck?.248+.062*d:.107,loRound);
      f.rotation.x=duck?-.041+.061*j:.241+.341*d;
    }
   }
   merge(g);wings.push(g)
 }
 if(owl){
   fitEyes(head,kind,.146,.015,.292,.064,.397,true);
   for(const side of [-1,1]){
     for(let j=0;j<35;j++){
       const a=(j/34)*PI*1.91-.96,x=side*(.144+.092*cos(a)),y=.096*sin(a);
       let z=.318*sqrt(max(.012,1-(x/.362)**2-(y/.349)**2));
       const r=.049+.014*sin(16*j);
       tube(head,j%4===0?0x38271f:j%2?0xb9a080:0x8e6d4e,[[x,y,z,.014],[x+.034*side*cos(a),y+.034*sin(a),z+.011,.013],[x+side*r*1.76*cos(a),y+r*1.93*sin(a),z-.014,.001]],5,6)
     }
     tube(head,0xb29a78,[[.012*side,.069,.312,.024],[.131*side,.127,.304,.037],[.247*side,.197,.18,.049],[.36*side,.356,.023,.002]],9,16);
   }
   for(let row=0;row<7;row++)for(let j=-5;j<=5;j++){
     const a=j*.217+.11*(row%2),y=.836-.074*row,r=.295-.026*abs(row-3)/3;
     const feather=ball(body,[0x996e47,0xdbc493,0xa37a5e,0xe8dbbb][(row+j+7)%4],.371*sin(a),y,.032+r*cos(a),.051,.096,.021,loRound);
     feather.rotation.y=a;
     tube(body,0x50382b,[[.372*sin(a),y+.014,.048+r*cos(a),.005],[.377*sin(a),y-.038,.051+r*cos(a),.011],[.377*sin(a),y-.079,.044+r*cos(a),.001]],4,5)
   }
   tube(head,0x4a3b28,[[0,.042,.291,.064],[0,-.041,.367,.058],[0,-.121,.392,.035],[0,-.167,.365,.002]],16,16);
 }else if(duck){
   fitEyes(head,kind,.178,.009,.153,.031,.954,true);
   sectionSurface(head,[[.145,-.051,.062,.042],[.194,-.064,.099,.051],[.275,-.08,.087,.033],[.372,-.088,.091,.028],[.408,-.094,.004,.005]],'z',(x,y,z)=>C(0xb26125).lerp(C(0xf3a33b),ss(.21,.404,z)).lerp(C(0x34251b),ss(.014,.002,abs(y+.096))*.782),28,27);
   for(let s of [-1,1])ball(head,0x513027,.048*s,-.035,.258,.009,.006,.016);
 }else{
   fitEyes(head,kind,.128,.008,.157,.032,.494,true);
   sectionSurface(head,[[.137,-.008,.066,.046],[.218,-.019,.078,.048],[.327,-.023,.041,.024],[.395,-.041,.002,.002]],'z',(x,y,z)=>C(y<-.021?0x835432:0x221e1f),27,19);
   ring(body,0x96342b,0,.962,.045,.222,.041,true);
   tube(body,0x96342b,[[.11,1.015,.251,.051],[.098,.941,.254,.078],[.168,.762,.263,.062],[.17,.72,.261,.057]],10,11,.32)
 }
 merge(body);merge(head);return {root,head,body,wings,legs}
}
function jelly(){
 const root=grp(nullRoot),body=grp(root),legs=[];
 const jellySurface=new T.MeshPhysicalMaterial({color:0x63c0cf,emissive:0x13393d,transparent:true,opacity:.39,depthWrite:false,roughness:.19,side:T.DoubleSide,iridescence:.98});
 const veil=grid(128,27,(u,v)=>{
   const a=u*TAU,t=v*1.913,d=.63*sin(t)*(1+.037*cos(16*a)*v+.027*sin(8*a));
   return [d*sin(a),.491*cos(t)+v**4*(.061*sin(16*a)+.028*sin(8*a)),d*cos(a)]
 },true,true);
 let shell=obj(body,veil,jellySurface);shell.castShadow=false;shell.renderOrder=3;
 const rim=grp(body);
 for(let i=0;i<16;i++){
   const a=i*TAU/16,h=ran(.691,1.61),b=grp(root,.511*cos(a),-.143,.511*sin(a));
   const accent=i%3?0x67c7db:0xe3b6ed;
   let arc=[],thread=[],crown=[];
   for(let j=0;j<=23;j++){
     let v=j/23,t=v*1.873,theta=a+v*TAU/16,R=.612*(1+.037*cos(16*theta)+.026*sin(8*theta));
     arc.push([R*cos(theta),-.164+.061*sin(16*theta)+.028*sin(8*theta),R*sin(theta),.008]);
     thread.push([.073*sin(v*12+a)*v+.092*v*cos(a),-.01-h*v,.071*v*sin(v*9.4+a),.015*(1.011-v)]);
     crown.push([.637*sin(t)*cos(a),.485*cos(t),.637*sin(t)*sin(a),.003+.003*sin(t)]);
   }
   tube(rim,lit(accent),arc,5,20);tube(rim,lit(0x70b7c0),crown,4,16);
   tube(b,lit(accent),thread,6,28);legs.push(b);
   if(i%4===0){
     const heart=ring(rim,lit(0xffcfbf),.162*cos(a),.302,.162*sin(a),.107,.019,true,36);
     let lace=grid(9,41,(u,v)=>{
       let bend=.099*sin(12*v+a)+.257*cos(a),w=(u-.5)*(.164+.067*sin(v*68))*(1-v*.914);
       return [bend+w*sin(v*17),.039-v*1.081+.021*sin(u*5+v*58),.204*sin(a)+w*cos(v*17)+.092*cos(v*12+a)]
     },false);
     obj(rim,lace,0xd4b1cf)
   }
 }
 merge(rim);glow(root,0,.103,0,2.38,0x63cdf4,.278);return {root,body,legs}
}

// The drake has articulated wings and a second, rider-height camera rig.
function drake(){
 const root=grp(nullRoot),body=grp(root),head=grp(root,0,2.166,.965),wings=[],legs=[],tails=[];
 const jade=0x407864,indigo=0x284844,scute=0xc59b56;
 plump(body,0,1.107,0,.716,.719,1.385,jade,(x,y,z)=>C(jade).lerp(C(0xffd590),ss(-.41,-.79,y)));
 sectionSurface(body,[[.91,.29,.451,.532],[1.19,.472,.612,.731],[1.473,.625,.547,.694],[1.717,.78,.451,.54],[1.961,.943,.366,.405],[2.136,.978,.343,.305],[2.257,1.037,.271,.262]],'y',(x,y,z,u,v)=>C(jade).lerp(C(indigo),.731*ss(.18,-.66,sin(u*TAU))),48,43,(x,y,z,u,v)=>[x*(.984+.038*cos(TAU*10*u)),y,z]);
 for(let s of [-1,1])for(let k=0;k<10;k++){
    const q=k/9,y=1.197+.855*q,w=.625-.276*q,d=.721+.349*q;
    tube(body,k%3?0xb19650:0x648479,[[s*w*.73,y-.107,d+.224,.008],[s*w*.887,y-.067,d+.124,.026],[s*w*.91,y,d,.042],[s*w*.976,y+.072,d-.149,.028],[s*w*1.071,y+.123,d-.361,.001]],8,12);
    tube(body,k%2?0x3b6055:0x4e7666,[[s*w*.72,y-.029,d,.061],[s*w*.821,y+.048,d-.161,.075],[s*w*.59,y+.178,d-.309,.041],[s*w*.62,y+.261,d-.574,.003]],8,11);
 }
 // Belly scutes follow the neck and sternum.
 for(let i=0;i<8;i++){
   const h=.518+i*.197,r=.402-i*.022,front=[1.121,1.309,1.398,1.423,1.392,1.329,1.319,1.364][i];
   obj(body,grid(19,7,(u,v)=>{
    const a=(u-.5)*PI*.928;
    return [sin(a)*r*(1-.052*v),h+.258*v-.089*cos(a)+.018*sin(3*a),front-.289*(1-cos(a))+.061*(1-v)+.033*sin(PI*v)+(.292*ss(4,-.8,i)-.032)*(v-.5)]
   },false),i%2?0xad8647:0xc29e5e);
 }
 for(let s of [-1,1])for(let j=0;j<5;j++){
   const y=1.184+j*.14;
   ball(body,indigo,s*(.59-.042*j),y,.752+.062*j,.086,.154,.123,gem).rotation.z=-.61*s;
 }
 for(let i=0;i<6;i++)pole(body,scute,[0,1.755-.135*i,-.5-.29*i],[0,2.141-.163*i,-.841-.3*i],.184-.014*i,.013);
 const tail=grp(root,0,1.122,-.856);tails.push(tail);
 tube(tail,jade,[[0,0,0,.526],[.1,-.337,-.746,.4],[.458,-.713,-1.597,.28],[1.015,-.837,-2.417,.159],[1.736,-.65,-2.738,.014]],18,25);
 for(let i=0;i<3;i++)ball(tail,scute,1.683,-.534,(i-1)*.202-2.731,.322,.122,.174,gem);
 const enamel=0xb9a17b, dark=0x123235;
 // Angular nasal bone, broken cheek line and a separate lower jaw.
 const mask=(x,y,z,u,v)=>{
   const d=.078*cos(31*z+4*y)+.035*sin(106*x+72*y);
   return C(jade).lerp(C(indigo),ss(.035,.38,y+d)).lerp(C(0xb49b60),ss(-.11,-.39,y+d*.482)).multiplyScalar(.78+.39*v+d)
 };
 sectionSurface(head,[[-.581,.063,.006,.011],[-.396,.018,.341,.312],[-.165,.069,.486,.419],[.112,.033,.491,.391],[.349,.021,.397,.301],[.513,-.037,.309,.234],[.729,-.086,.235,.149],[.919,-.075,.237,.141],[1.069,-.042,.203,.121],[1.131,-.067,.003,.009]],'z',mask,54,61,(x,y,z,u,v)=>[x*(1+.046*cos(TAU*6*u)),y+.013*cos(u*TAU*8)+.064*ss(.38,.008,abs(x))*ss(.065,.624,z),z]);
 sectionSurface(head,[[-.245,-.164,.019,.022],[.115,-.204,.397,.206],[.374,-.229,.301,.172],[.679,-.244,.217,.114],[.948,-.216,.194,.081],[1.057,-.192,.144,.057],[1.098,-.164,.002,.002]],'z',(x,y,z)=>C(0x728a61).lerp(C(0xb89f68),ss(-.146,-.324,y)),34,39);
 fitEyes(head,'dragon',.36,.087,.383,.087,.878,true);
 for(let s of [-1,1]){
  tube(head,dark,[[.017*s,-.154,1.098,.009],[.178*s,-.171,1.046,.014],[.222*s,-.191,.816,.011],[.274*s,-.17,.558,.016],[.396*s,-.129,.323,.009],[.466*s,-.079,.198,.001]],7,21);
  tube(head,indigo,[[.219*s,.109,.548,.025],[.316*s,.167,.406,.069],[.434*s,.214,.242,.106],[.516*s,.32,-.062,.076],[.59*s,.458,-.244,.001]],13,18);
  tube(head,0x4c8367,[[.142*s,.043,1.069,.014],[.167*s,.074,.976,.043],[.181*s,.044,.874,.037],[.167*s,.042,.703,.004]],11,14);
  ball(head,0x101e1e,.167*s,.056,1.005,.036,.024,.054).rotation.z=-s*.451;
  for(let j=0;j<4;j++){
    let a=.164-.116*j;
    tube(head,indigo,[[.365*s,a,.243,.102],[.51*s,a-.036,.044,.089],[.643*s,a+.031,-.204,.041],[s*(.784-j*.026),a+.159-.053*j,-.44,.002]],10,14)
  }
  for(let i=0;i<3;i++){
    const k=i*.11;
    tube(head,i?0x976f44:enamel,[[s*(.234+k),.284-i*.041,-.126,.142-k*.366],[s*(.363+k),.49-i*.106,-.327,.106-k*.299],[s*(.51+k),.557-i*.131,-.648,.066-k*.212],[s*(.652+k),.795-i*.206,-.966,.029-k*.073],[s*(.611+k),.956-i*.27,-1.132,.001]],13,24)
  }
  for(let i=0;i<7;i++)ball(head,0xa58749,s*(.375+.072*sin(i*.447)),.014-.027*sin(.647*i),.328-i*.049,.028,.028,.052,gem);

  for(let j of [-1,1]){
   const ankle=grp(root,s*.569,0,j*.695);legs.push(ankle);
   let X=-s*.103,Z=0;
   sectionSurface(ankle,[[.045,Z+.089,.167,.254],[.18,Z+.083,.209,.32],[.349,Z-.039,.161,.191],[.593,Z-.213,.161,.181],[.716,Z-.186,.195,.231],[.943,Z+.03,.238,.293],[1.23,Z+.035,.22,.269],[1.423,Z,.072,.08]],'y',(x,y,z)=>C(indigo).lerp(C(jade),ss(.089,.876,y)),26,34,(x,y,z)=>[X+x+s*(.105*sin(PI*y)+.094),y,z]);
   for(let i=0;i<3;i++)tube(ankle,indigo,[[X+s*.11,.104,Z+.136,.104],[X+s*.148+.106*(i-1),.144,Z+.283,.096],[X+s*.148+.145*(i-1),.105,Z+.468,.058]],12,12);X+=s*.117;
   for(let n=-1;n<=1;n++)tube(ankle,enamel,[[X+n*.126,.15,Z+.308,.082],[X+n*.157,.144,Z+.479,.066],[X+n*.175,.081,Z+.618,.038],[X+n*.21,.014,Z+.682,.002]],11,13);
   merge(ankle)
  }
  let wing=grp(root,s*.5,1.596,-.167);wings.push(wing);
  const digits=[[.01,0,0],[.832,.502,.059],[1.938,1.336,.191],[3.01,1.597,.426],[2.738,.531,-.529],[2.24,.26,-1.123],[1.29,.147,-1.65],[.525,-.23,-1.4],[0,-.363,-.904]].map(([x,y,z])=>[s*x,y,z]);
  const ribs=digits.slice(3),webs=[];
  for(let j=0;j<ribs.length-1;j++){
    const p=V(...digits[2]),a=V(...ribs[j]),b=V(...ribs[j+1]);
    webs.push([a,b,p,j]);
    const m=p.clone().lerp(a,.71);
    tube(wing,0x483c23,[[...digits[2],.062],[...m.toArray(),.034],[...ribs[j],.015],[...a.clone().lerp(p,-.068).toArray(),.002]],10,16);
    for(let k=1;k<=5;k++){
      const q=p.clone().lerp(a,k*.06);
      ball(wing,k%2?0x765027:0xc09950,...q.toArray(),.069-k*.004,.058,.06,loRound)
    }
  }
  patch(wing,0x956334,[digits[2],digits[1],digits[0],digits[8]],[[0,1,3],[1,2,3]]);
  tube(wing,indigo,[[...digits[0],.181],[.446*s,.32,.084,.139],[...digits[1],.123],[1.286*s,.911,.106,.093],[...digits[2],.102],[2.615*s,1.569,.278,.054],[...digits[3],.006]],17,33);
  for(let i=0;i<16;i++){
    const f=i/16;
    tube(wing,i%3===1?scute:jade,[[s*(.751+1.168*f),.443+.847*f,.071+.129*f,.073],[s*(.867+1.168*f),.587+.857*f,.131+.138*f,.039],[s*(1.014+1.164*f),.691+.864*f,.085+.159*f,.003]],7,8)
  }
  pole(wing,scute,digits[2],[digits[2][0],1.733,.253],.099,.002);merge(wing);patagium(wing,webs);
 }
 for(let j=0;j<6;j++){
   const z=.231-.139*j;
   tube(head,scute,[[0,.251,z,.083],[0,.446,z-.122,.071],[0,.566+.119*sin(.641*j),z-.227,.037],[0,.604+.109*sin(.667*j),z-.379,.002]],10,15)
 }
 for(let s of [-1,1])for(let i=0;i<12;i++){
   let u=i/12;
   tube(head,i%3?0xc8a86c:0x96622e,[[s*(.384+.039*sin(5*u)),.128-.018*i,.107,.018],[s*.514,.081-.09*u,-.119,.021],[s*(.693+.17*u),.23-.31*u,-.583,.018],[s*(.837+.139*u),.12-.182*u,-.968,.01],[s*(.867+.19*u),.277-.372*u,-1.31+.15*sin(6*u),.001]],6,21)
 }
 // Saddle and a gilded harness
 ball(body,0x782e36,0,1.802,-.096,.675,.142,.608);
 for(let s of [-1,1])tube(body,brass,[[s*.551,1.79,.214,.05],[s*.774,1.31,.186,.054],[s*.718,.878,.25,.045]],8);
 merge(head);merge(body);merge(tail);
 for(const mesh of body.children){
   const p=mesh.geometry.attributes.position;
   for(let j=0;j<p.count;j++){
      const y=p.getY(j),z=p.getZ(j),t=ss(1.248,2.173,y)*ss(-.04,.581,z);
      p.setXYZ(j,p.getX(j)*(1-.086*t),y+t*.516,z+t*.142-.096*sin(t*PI))
   }
   mesh.geometry.computeVertexNormals()
 }
 head.position.set(0,2.665,1.107);
 for(const wing of wings)wing.scale.set(1.156,1.081,1.027);
 return {root,head,body,legs,wings,tails}
}
// Cellular collagen between the fingers of both the full-size and first-person wings.
function patagium(wing,pairs,rideView=false){
 const dye=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.61});
 dye.customProgramCacheKey=()=>'drake-transmission';
 dye.onBeforeCompile=sh=>{
   sh.uniforms.fibre={value:tex.bark};
   sh.vertexShader='varying vec2 tissue;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntissue=uv;');
   sh.fragmentShader='uniform sampler2D fibre;varying vec2 tissue;\n'+sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec2 t=tissue;
     float cell=texture2D(fibre,t*vec2(1.51,.81)).r;
     float striae=texture2D(fibre,t*vec2(4.57,1.8)+.031*cell).g;
     float vein=.79+.38*cell+.67*striae;
     float gleam=1.-abs(dot(normalize(vViewPosition),normal));
     float channel=abs(sin(58.*t.x+1.79*sin(6.1*t.y)+cell*2.81));
     diffuseColor.rgb*=vein*(1.-.196*(1.-smoothstep(.023,.092,channel)));
     totalEmissiveRadiance+=diffuseColor.rgb*(.637+.427*gleam);
     roughnessFactor=.43+cell*.42;
   `)
 };
 const veins=grp(wing);
 for(let [a,b,p,j] of pairs){
   const at=(u,v)=>{
     const f=sin(PI*u),q=a.clone().lerp(b,u).lerp(p,v+f*(1-v)*.176);
     q.y+=f*(rideView?.096:.183)*sin(PI*v)+f*(.014*cos(39*u+8*v)+.008*sin(75*u+7*v))*(1-v);
     return q.toArray()
   };
   const col=[],net=grid(59,29,(u,v)=>{
     const f=sin(PI*u)**.617*(.88+.12*sin(PI*v)-.66*v*v);
     let c=C(0x4a1e19).lerp(C(0xe6822f),f).lerp(C(0xffc768),f**4*.49).multiplyScalar(.871+.097*cos(37*u+3*v)+.058*sin(84*u-v*6));
     col.push(c.r,c.g,c.b);return at(u,v)
   },false);
   net.setAttribute('color',new T.Float32BufferAttribute(col,3));obj(wing,net,dye);
   tube(veins,0x542d21,Array.from({length:22},(_,i)=>[...at(i/21,0),.009+.012*abs(cos(i/21*PI))]),6,26);
   for(let k=0;k<6;k++){
     function mid(t){return (k+.5)/6+.024*sin(t*6+j+k)+.007*cos(t*19-k)}
     function path(start,end,r,offset){
       let branch=Array.from({length:16},(_,i)=>{
         const u=i/15,t=lerp(start,end,u);
         return [...at(cl(mid(t)+offset*(1-u)),t),r*(.2+.8*u)]
       });
       tube(veins,0x743a1d,branch,5,16)
     }
     path(.018,.994,.009,0);
     for(let h=1;h<=3;h++)path(.025+.129*(h-1),h*.181,.004,(h%2?1:-1)*.082)
   }
 }
 merge(veins)
}
function whale(mother=false){
 const g=grp(scene),trunk=grp(g),wings=[],tail=grp(g,0,0,-2.58);
 const saved=seed;seed=78132;
 // Separate the rostrum, expandable throat, caudal peduncle and two flukes.
 const ribs=[[-3.68,.186,.075,.063],[-3.16,.22,.135,.151],[-2.4,.16,.241,.284],[-1.55,.073,.473,.46],[-.9,.013,.68,.625],[-.2,.007,.775,.691],[.55,.018,.866,.731],[1.2,.042,.85,.678],[1.78,.091,.766,.559],[2.17,.112,.604,.413],[2.47,.116,.359,.216],[2.605,.118,.004,.004]];
 const profile=new T.CatmullRomCurve3(ribs.map(([z,y,x,h])=>V(x,y,h)),false,'catmullrom',.456);
 function surface(a,z,d=0){
   let i=0;while(i<ribs.length-2&&ribs[i+1][0]<z)i++;
   let {x:w,y,z:h}=profile.getPoint((i+cl((z-ribs[i][0])/(ribs[i+1][0]-ribs[i][0])))/(ribs.length-1));
   const belly=ss(-.98,.46,z)*ss(2.57,2.23,z)*ss(-.105,-.48,cos(a));
   const r=d+(.011*cos(32*a)+.003*cos(64*a))*belly;
   return [sin(a)*(w+r),y+cos(a)*(h+r),z]
 }
 const lip=z=>1.632+.113*sin(3.14*(z-.84)/1.767)-.072*ss(1.61,2.6,z);
 if(mother){seed=saved;return dawnWhale(g,trunk,tail,surface,lip)}
 function paint(parent,n,k,fun,invert){
   const colors=[],skin=grid(n,k,(u,v)=>{
     const [xyz,c]=fun(u*TAU,v);colors.push(c.r,c.g,c.b);return xyz
   },true,invert);skin.setAttribute('color',new T.Float32BufferAttribute(colors,3));obj(parent,skin,0xffffff)
 }
 paint(trunk,192,108,(a,v)=>{
   let z=lerp(-3.68,2.605,v),f=cos(a),b=ss(-.78,1.13,z),waves=.35*sin(17*a+sin(z*2))+sin(8*a-.36*sin(7*z));
   let col=C(0x365172).lerp(C(0x172339),ss(-.19,.65,f)).multiplyScalar(.92+.127*waves);
   let stripe=ss(-.31,-.62,f-.28*b+.027*waves)*ss(-2.72,-.85,z);
   col.lerp(C(0xc1cfda).multiplyScalar(.868+.156*cos(32*a)+.034*waves),stripe);
   return [surface(a,z),col]
 },true);
 const skin=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.383,metalness:.052});
 skin.customProgramCacheKey=()=>'cetacean';
 skin.onBeforeCompile=sh=>{
   sh.uniforms.flint={value:tex.rock};
   sh.vertexShader='varying vec3 whaleP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwhaleP=position;');
   sh.fragmentShader='uniform sampler2D flint;varying vec3 whaleP;\n'+sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec2 q=vec2(whaleP.z+.48*whaleP.x,whaleP.y+.42*whaleP.x);
     float cloud=texture2D(flint,q*vec2(.92,1.87)).r;
     float grain=texture2D(flint,q*vec2(3.4,8.6)).g;
     diffuseColor.rgb*=.541+1.2*cloud+1.21*grain;
     float glint=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);
     diffuseColor.rgb+=vec3(.09,.168,.21)*smoothstep(.267,.55,grain+cloud*.45);
     totalEmissiveRadiance+=vec3(.081,.167,.239)*glint;
     roughnessFactor=.282+grain*.37;
   `)
 };
 function bake(p){merge(p);p.children.forEach(o=>{if(o.material===batchM)o.material=skin})}
 tube(trunk,0x233d5b,[[0,.53,-1.285,.181],[0,.663,-1.641,.158],[0,.818,-1.907,.078],[0,.841,-2.021,.003]],19,17,.44);
 for(let s of [-1,1]){
   const path=[];
   for(let i=0;i<=36;i++){
     const z=.908+1.696*i/36;
     path.push([...surface(s*lip(z),z,.006),.007+.012*sin(PI*i/36)])
   }
   tube(trunk,0x0b1323,path,8,48);
   tube(trunk,0x92a6bb,path.map(([x,y,z,r])=>[x,y-.023,z,r*.56]),6,44);
   for(let i=0;i<10;i++){
     const a=PI-s*PI*(i+.5)/32,fold=[];
     for(let j=0;j<27;j++){
       const t=j/26,z=lerp(-1.36+.126*i,2.56-.043*i,t);
       fold.push([...surface(a,z,.008),.001+.006*sin(PI*t)])
     }
     tube(trunk,0x53637c,fold,5,34)
   }
   const [x,y,z]=surface(1.724*s,.813);
   for(let j=0;j<3;j++)tube(trunk,j===0?0x1d344f:0x576e84,Array.from({length:18},(_,i)=>{
     const a=1.74+.092*cos(PI*i/17)+.014*j,t=.83-.28*i/17-.042*j;
     return [...surface(s*a,t,.012),.006*sin(PI*i/17)+.0003]
   }),6,18);
   for(let i=0;i<28;i++){
     const a=(i%3===0?.134:i%3===1?1.354:.933)+ran(-.123,.118),zz=ran(1.33,2.536);
     const r=ran(.016,.047);
     ball(trunk,i%4?0x455975:0xafbcbf,...surface(s*a,zz),r*.8,r*.852,r*1.31,loRound)
   }
   for(let i=0;i<248;i++){
     let zz=ran(-3.26,2.29),a=ran(.32,1.57)+.18*sin(5*zz)+.41*(i%3===0),r=ran(.0025,.014);
     ball(trunk,i%7?0x96b4bd:lit(i%2?0xd5fffa:0xffeda6),...surface(s*a,zz),r,r,r*ran(1,2.8),gem)
   }
   const fin=grp(g,s*.639,-.183,.296);wings.push(fin);
   function flip(a,v){
     let r=(1-v)**.539*(.253+.294*sin(PI*v)),knuckle=.042*max(0,cos(73*v))**3*max(0,cos(a))**5;
     return [s*(2.063*v-.138*v*v),r*.245*sin(a)-.407*sin(v*2.79),cos(a)*(r+knuckle)-1.63*v*v]
   }
   paint(fin,28,75,(a,v)=>[flip(a,v),C(0x233857).lerp(C(0xccd9db),ss(.02,-.51,sin(a))*.84+.16*ss(.72,1,cos(a)))],s>0);
   for(let j=1;j<=11;j++){
     const v=j*.083,pt=flip(0,v),r=.072*(1-v*.76);
     ball(fin,0xb9c9cb,...pt,r,r*.581,r*1.14,loRound);
     for(let k=0;k<5;k++)ball(fin,k%2?0x424559:0xe8e8cd,pt[0]+ran(-r,r),pt[1]+ran(-.028,.033),pt[2]+ran(-.009,r),r*.278,r*.29,r*.31,loRound)
   }
   paint(tail,26,45,(a,v)=>{
     let r=(.212+.396*sin(PI*v)**.72)*(1-v)**.465;
     return [[s*(v*1.569),.206+.119*r*sin(a)+.266*v*v-.119*sin(PI*v),-1.062+.118*sin(v*PI)-.487*v*v+r*cos(a)],C(0x1c3148).lerp(C(0x778a9c),ss(.06,-.48,sin(a)))];
   },s>0);
   bake(fin)
 }
 bake(trunk);bake(tail);seed=saved;
 const [wx,wy,wz]=surface(1.724,.813,.004);
 const glances=fitEyes(trunk,'whale',wx,wy,wz,.107,1.583);
 trunk.add(glances.pair);

 ticker.push(t=>{
  g.position.set(-38+60*sin(t*.066+.28),22.28+2.85*sin(t*.246),-20+21*sin(t*.124+.52));g.rotation.y=atan2(3.96*cos(t*.066+.28),2.604*cos(t*.124+.52));
  g.rotation.z=.144*cos(t*.123);g.rotation.x=-.089*sin(t*.205);
  tail.rotation.x=.36*sin(t*1.654);wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*.485*sin(t*1.208))
 });
 g.scale.setScalar(2.16);return g;
}
const cloudWhale=whale();
function koi(k=0){
 const root=grp(nullRoot),body=grp(root),tail=grp(root,0,0,-.373);
 const c=[0xff592c,0x219fc2,0x7761da,0xf574a5][k],golden=[0xffecca,0x83fff5,0xcfafff,0xffdcc4][k];
 const skin=grid(28,39,(u,v)=>{
  const a=TAU*u,b=sin(PI*(1-(1-v)**.743))**.561;
  return [sin(a)*(.148*b+.019*(1-v)),cos(a)*(.187*b+.058*(1-v))-.016*cos(v*6.28),-.401+.827*v]
 });
 let shades=[];
 for(let i=0;i<skin.attributes.position.count;i++){
  let u=skin.attributes.uv.getX(i)*TAU,v=skin.attributes.uv.getY(i);
  const z=cos(u),q=sin(16*v+2.1*z+sin(6*u)*.232+sin(v*33)*.517);
  let t=C(c).lerp(C(golden),ss(.24,.65,q)*ss(.94,.7,v));
  if(k===2)t.lerp(C(0xffc660),ss(.828,1,cos(46*v-.145)*sin(12*u)));
  t.lerp(C(cream),ss(-.517,-.947,z));shades.push(t.r,t.g,t.b)
 }
 skin.setAttribute('color',new T.Float32BufferAttribute(shades,3));
 obj(body,skin,0xffffff);
 function fan(p,s,wing=false){
   const g=grid(13,9,(u,v)=>{
    const dx=sin(u*PI)*.04,tip=v*(.867+.172*cos(PI*u*2)+.03*sin(11*PI*u));
    if(wing)return [s*(.145+tip*(k===1?.272:.126)),.064*u-.087+tip*(.11*u-.085),.118-.085*u-tip*(k===1?.295:.178)];
    return [.037*sin(3.19*v)*s,s*((.059+tip*.16)*u+.019*sin(PI*tip)),.017-tip*(.194+.093*u+.057*(k===2?2:0))+.021*cos(u*9)]
   },false);
   const dye=[];for(let i=0;i<g.attributes.position.count;i++){
     let u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i),col=C(c).lerp(C(golden),ss(.56,1,v)*.826);
     col.multiplyScalar(.964+.29*cos(u*37.68));dye.push(col.r,col.g,col.b)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(dye,3));obj(p,g,0xffffff);
 }
 for(let s of [-1,1]){
  ball(body,0xffbf55,s*.124,.017,.271,.04,.046,.044);
  ball(body,ink,s*.136,.017,.276,.039,.04,.038);ball(body,lit(0xffffff),s*.168,.031,.282,.011);
  fan(body,s,true);fan(tail,s);
  tube(body,0x812036,[[0,-.017,.428,.006],[s*.059,-.023,.388,.005],[s*.074,-.012,.376,.003]],5,7);
  if(k===0)tube(body,0xf8984f,[[s*.046,-.029,.409,.006],[s*.083,-.075,.38,.004],[s*.133,-.082,.336,.001]],5,7)
 }
 obj(body,grid(12,5,(u,v)=>[.01*sin(PI*u),.164+v*.076*sin(PI*u)+.034*u,-.234+u*.348-.068*v],false),c);
 if(k===3){
    tube(body,0xdd578e,[[0,.164,.124,.006],[0,.271,.213,.005],[0,.251,.324,.004]],6,9);
    ball(body,lit(0xffd977),0,.233,.336,.027);
 }
 merge(body);merge(tail);return {root,body,tail}
}
const guide=[
 ['butter','黄油','最爱握手的柯基。一听见脚步声，尾巴就会摇个不停。','握握爪',0],
 ['fox','流火三尾狐','成年后，三条尾巴各留住一颗落日。','喂红莓',0],
 ['bunny','奶糖兔','听见风铃就会把两只耳朵竖得笔直。','喂胡萝卜',0],
 ['deer','繁樱鹿','角上的花在夜里盛开，枝头挂着一粒粒星光。','轻抚鹿角',1],
 ['otter','栗子水獭','把最圆的石子藏在腋下，当作敲贝壳的工具。','送小石子',2],
 ['duck','柠檬鸭','跟着水波哼歌，常在睡莲边排成一列。','喂谷粒',2],
 ['capy','橘顶水豚','今天也在练习，怎样不让头顶的橘子掉下来。','给它挠痒',2],
 ['moon','月芽兔','月亮越圆，耳朵里的蓝光就越亮。','喂月芽',3],
 ['owl','织梦鸮','把游客的笑声织进夜里的梦。','学它咕咕叫',3],
 ['jelly','浮灯水母','借蘑菇的微光漂浮，雨后的森林里常常能见到。','碰一碰',3],
 ['penguin','围巾企鹅','每次从冰坡滑下来，都会检查围巾有没有歪。','喂银鱼',4],
 ['snow','霜花狐','尾巴扫过的地方会落下一小片霜。','挠挠耳朵',4],
 ['panda','枫糖小熊猫','蓬松的环纹尾巴，是最合身的秋日围巾。','喂甜果',5],
 ['dragon','琥珀翼龙','愿意载着朋友穿过金环，俯瞰整座奇兽园。','骑乘',5],
 ['whale','星海鲸','歌声比它的影子更早抵达花庭。飞近它，听它唱歌。','听鲸歌',1]
];
const actorDefs=[
 [0,-1.17,40.68,.371,.461],[1,1.523,39.984,.897,-.761],[2,-2.8,37.2,.571,.86],[2,3.62,36.59,.45,-1],
 [3,-1.391,30.43,.976,1.061],[3,3.45,10,.966,-.83],[3,-5.32,5,.82,1.3],[2,1.81,7.32,.47,.02],
 [4,-25.1,12.49,.78,1.14],[5,-33,11.55,.628,1.6],[5,-35.36,12.7,.424,1.2],[5,-36.36,13.47,.442,1.12],
 [6,-23.81,5.76,.961,1.93],[6,-28,17.52,.856,.52],[4,-22.72,18.32,.62,.45],
 [7,-35.7,-27,.967,.27],[8,-33.174,-28.62,.977,-.41],[8,-39,-33,.85,1.104],[9,-37.78,-27.68,.813,1.1],[9,-28.25,-30.25,1.044,.21],[9,-41,-31,.58,1.16],
 [10,25.72,-30.276,.824,.27],[10,24.47,-31.1,.685,.47],[10,25.313,-32.31,.524,.421],[11,28.927,-31.42,.973,-.61],[11,32,-36,.733,.6],
 [12,34.922,9.96,.812,.66],[12,42.51,11.68,.764,-.931],[13,40,6,1.475,-.42],[1,23,13,.784,1.13]
];
const dragonIndex=actorDefs.findIndex(r=>r[0]===13);
for(const [i,x,z,s,a] of actorDefs){
 const kind=guide[i][0],anchor=grp(scene,x,foot(x,z),z);let rig;
 if(!i){const b=buildButter(anchor);rig={root:b.dog,butter:b}}
 else rig=kind==='dragon'?drake():kind==='jelly'?jelly():['owl','duck','penguin'].includes(kind)?bird(kind):quadruped(kind);
 anchor.add(rig.root);rig.root.scale.setScalar(s);
 const target=rig.head||rig.body,eye=eyeGroups.get(target);
 if(eye)target.add(eye.pair,eye.eyelid);
 const shade=contact(anchor,(i===13?4:!i?3:1.77)*s,(i===13?5:!i?4:2.33)*s);
 const floating=i===9,swim=i===5&&ground(x,z)<0;
 if(floating||swim)shade.visible=false;
 const actor={...rig,eye,i,kind,x,z,s,a,anchor,shade,floating,swim,X:x,Z:z,yaw:a,baseY:anchor.position.y,
   delay:rand()*8,level:i===13?3.14:!i?.82:floating?1.61:i===3?2*s:1.13*s,joy:-15};
 animals.push(actor)
}
const swimFish=[];
for(let i=0;i<21;i++){
 let f=koi(i%4);scene.add(f.root);swimFish.push(f);
}
ticker.push(t=>{
 swimFish.forEach((f,i)=>{
   const a=i*2.54+t*(.23+(i%4)*.051),r=4.5+i%7;
   f.root.position.set(-39+r*cos(a),-.135+.179*sin(2*a+i),6+.813*r*sin(a));
   f.root.rotation.y=-a;f.tail.rotation.y=sin(t*7+i)*.55;
 })
});
const flocks=[];
for(let i=0;i<53;i++){
 let g=grp(scene),w=[];
 const c=lit(choose([0xffda4d,0xff81b7,0x84ffff]));
 for(let s of [-1,1]){
  let h=grp(g);
  ball(h,c,s*.112,0,.054,.112,.021,.138,loRound);
  ball(h,c,s*.097,0,-.099,.073,.023,.076,loRound);
  w.push(merge(h))
 }
 flocks.push({g,w,x:ran(-31,24),z:ran(-32,42)});
}
ticker.push(t=>flocks.forEach(({g,w,x,z},i)=>{
 const a=t*.62+i*2.39;
 g.visible=hypot(cam.position.x-x,cam.position.z-z)<22;if(!g.visible)return;
 g.position.set(x+2*sin(a),max(.41,ground(x,z))+1.35+.61*cos(a*2.13),z+2*cos(a));g.rotation.y=a+PI*.5;
 w[0].rotation.z=sin(14*t+i)*1.18;w[1].rotation.z=-w[0].rotation.z
}));


let companion=null;
function animalsStep(t,dt,px,pz,onFoot){
 for(const a of animals){
  const {anchor,root,kind,head,s,i,shade}=a,d=hypot(a.x-px,a.z-pz),follow=companion===a&&onFoot;
  anchor.visible=d<(i===0?27:67);
  if(!anchor.visible&&!follow)continue;
  let u=t+a.delay,age=t-a.joy,joy=ss(0,.197,age)*ss(2.3,1.39,age);
  let speed=0,dir=a.a;
  if(follow&&d>11){a.x=px+1.48;a.z=pz+1.34}
  if(follow&&d>2.53){
    dir=atan2(px-a.x,pz-a.z);speed=min(6,(d-2.39)*2.87)
  }else if(d<5.8&&onFoot)dir=atan2(px-a.x,pz-a.z);
  else if(i!==13&&i!==0){
    let radius=a.swim?1.34:i===9?.681:.773;
    let dx=a.X+radius*(sin(.382*u)-.21)-a.x,dz=a.Z+radius*.661*cos(.523*u)-a.z;
    speed=min(hypot(dx,dz)*1.31,.57);
    if(speed>.081)dir=atan2(dx,dz)
  }
  if(!onFoot&&i===13&&mode==='fly')anchor.visible=false;
  a.yaw+=wrap(dir-a.yaw)*(1-exp(-dt*3.78));
  let nx=a.x+sin(dir)*speed*dt,nz=a.z+cos(dir)*speed*dt;
  if(follow||a.swim||foot(nx,nz)>.18&&!blocks.some(o=>hypot(o.x-nx,o.z-nz)<o.r+.18)){a.x=nx;a.z=nz}
  const bob=sin(u*2.14),jump=joy*abs(sin(age*6.63)),walk=cl(speed*3.13);
  let y=foot(a.x,a.z)-.029+(a.butter?.067:kind==='fox'?.041:0);
  if(a.swim||follow)y=max(y,a.swim?-.267*s+.024*bob:-.076+.048*bob);
  if(a.swim)a.shade.visible=y>.22;
  if(a.legs?.length===4){
    for(const leg of a.legs){
     if(leg.userData.home===undefined)leg.userData.home=leg.position.y;
     const heel=leg.position.z+(i===13?.289:.049);
     const x=a.x+s*(leg.position.x*cos(a.yaw)+heel*sin(a.yaw)),z=a.z+s*(-leg.position.x*sin(a.yaw)+heel*cos(a.yaw));
     leg.position.y=leg.userData.home+cl((foot(x,z)-y-(i===13?.081:.027))/s,i===13?-.376:-.146,i===13?.29:.126)
    }
  }
  anchor.position.set(a.x,y,a.z);anchor.rotation.y=a.yaw;
  root.position.y=a.floating?1.63+.196*bob:.035*walk*abs(sin(u*8))+jump*(i===3?.19:i===6?.075:.27);
  if(a.butter){
    root.rotation.y=-.298;a.butter.pose(t,walk);continue
  }
  if(a.eye){
    let blink=max(gauss(((u%4.877)-3.246)*12.38),gauss(((u%11.42)-8.36)*13.45),.994*ss(.436,.516,age)*ss(.879,.761,age));
    const {pair,eyelid}=a.eye;
    pair.scale.y=max(.12,1-blink);pair.visible=blink<.62;eyelid.visible=!pair.visible;
   }
   root.scale.set(s,s*(1+.013*bob+.024*joy),s);
  if(head){
   head.rotation.set(( .049*sin(u*1.97)+.186*joy*sin(age*6.33))+(a.fed?.281*gauss((age-.826)*6):0)+(i===3?.223:i===13?.092:i===1||i===11?.124:0)-(d<4&&i!==13?.076:0),.134*sin(1.43*u),.054*bob+.239*joy,'YXZ');
  }
  if(kind==='fox'&&head)head.rotation.y-=.314*(1-joy);
  if(a.legs)a.legs.forEach((leg,j)=>{leg.rotation.x=sin(u*(follow?13:6.18)+((j===1||j===2)?PI:0)+j*.038)*(a.floating?.283:walk*.36)})
  if(a.tails)a.tails.forEach((leg,j)=>{leg.rotation.y=(.195+.43*joy)*sin(u*(joy>.4?9:3)+j*.77);leg.rotation.x=.059*sin(u*2+j)})
  if(a.wings)a.wings.forEach((wing,j)=>wing.rotation.z=(j?1:-1)*(.16*sin(u*2.12)+joy*.648*sin(age*15.14)));
 }
}

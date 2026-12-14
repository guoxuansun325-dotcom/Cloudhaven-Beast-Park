// Walking, companion behaviour, aerial circuit, free riding and line fishing.
const player={x:0,z:44,y:0,yaw:0,pitch:-.132},keys={},joypad={x:0,y:0},mouseRay=new T.Raycaster();
let mode='walk',modal='',currentArea=-1,lift=0,vy=0,bob=0,pace=0,facing=null,quiet=false,nightMode=params.has('night')?1:0,
    vYaw=0,vPitch=0,notice='',noticeUntil=0,bookmark='',fanfare=0,cleanHUD=false;
const fishNames=['丹霞锦鲤','碧波飞鱼','星尘锦鳍','樱桃灯鱼'];

let book={seen:[],fish:[],visits:[],gates:[],wish:0,caught:0};
const saveKey='cloudpark.ledger.v1';
try{let d=JSON.parse(localStorage.getItem(saveKey));if(d&&d.visits)book=d}catch{}
function save(){try{if(!fixed&&!voyage.isolated)localStorage.setItem(saveKey,JSON.stringify(book))}catch{}}
function toast(s,len=2.7){
 notice=s;noticeUntil=now+len;$('toast').textContent=s;$('toast').classList.add('show')
}
function collect(list,key){if(book[list].includes(key))return false;book[list].push(key);save();return true}
function mark(i){
 const first=collect('seen',i);if(first)chime(.835);else chirp(i);
 return first
}
function teleport(id){
  let a=places[id];guidedSubject=null;mode='walk';resetActivity();keysOff();
  Object.assign(player,{x:a.x,z:a.z,y:foot(a.x,a.z)+1.63,yaw:a.yaw,pitch:[-.064,-.096,-.238,-.152,-.19,-.035,.215,.22,-.186,-.221,.395][id]});
  if(cam.aspect<.68&&id!==2){
    let n=[1.08,1.2,0,1.4,1.3,3.06,.517,1.361,.83,.66,4.8][id];
    player.x+=n*sin(player.yaw);player.z+=n*cos(player.yaw);player.y=foot(player.x,player.z)+1.63;
  }
  bob=lift=vy=pace=0;currentArea=-1;
  if(companion){companion.x=a.x+1;companion.z=a.z+1.61}
}
function solid(x,z){
 if(x< -193)return hypot(x+314,z-112)>68||foot(x,z)<.16;
  if(beyond(x,z)>=0)return !outerWalkable(x,z);
  if(hypot(x,z)>67.3||foot(x,z)<.38)return true;
  for(let a of blocks)if((a.x-x)**2+(a.z-z)**2<(a.r+.21)**2)return true;
  return false
}
function walk(dt){
 const p=player;
 let f=(+!!keys.KeyW)-(+!!keys.KeyS)-joypad.y,h=(+!!keys.KeyD)-(+!!keys.KeyA)+joypad.x;
 let l=max(1,hypot(f,h)),speed=(keys.ShiftLeft||keys.ShiftRight?7.8:4.38);
 f/=l;h/=l;
 const dx=dt*speed*(h*cos(p.yaw)-f*sin(p.yaw)),dz=dt*speed*(-f*cos(p.yaw)-h*sin(p.yaw));
 if(!solid(p.x+dx,p.z))p.x+=dx;if(!solid(p.x,p.z+dz))p.z+=dz;
 let walking=hypot(f,h)>.09;
 pace=lerp(pace,walking?1:0,1-exp(-dt*8));bob+=dt*speed*2.667*pace;
 if(lift>0||vy>0){vy-=14.2*dt;lift=max(0,lift+vy*dt);if(lift===0)vy=0}
 p.y=lerp(p.y,foot(p.x,p.z)+1.63,1-exp(-dt*19.3));cam.position.set(p.x,p.y+lift+.032*sin(bob)*pace,p.z);
 cam.rotation.set(p.pitch,p.yaw,.004*sin(bob*.5)*pace,'YXZ');
 const id=area(p.x,p.z);
 if(id!==currentArea){currentArea=id;collect('visits',id);$('location').textContent=places[id].name;areaFlash(id)}
}
let guidedSubject=null;
function nearest(){
 if(guidedSubject?.kitten){
   const a=guidedSubject,v=V(a.x,teaHouse.y+a.level,a.z+.17).sub(cam.position);
   if(currentArea===9&&v.length()<3.5&&v.normalize().dot(cam.getWorldDirection(V()))>.969)return a;
   guidedSubject=null
 }
 const local=seeResident();if(local)return local;
 if(currentArea===10)return 'lushu';
 if(currentArea===9){let kitten=chooseCat();if(kitten)return kitten}
 const encounter=eventFacing();if(encounter)return encounter;
 const p=player,dir=cam.getWorldDirection(V());let best=99,sel=null;
 for(let a of animals){
   const d=hypot(p.x-a.x,p.z-a.z),dragon=a.i===13;
   if(d>(dragon?12.6:5.63))continue;
   const vec=V(a.x,a.anchor.position.y+a.level,a.z).sub(cam.position),k=dir.dot(vec.normalize());
   if(guidedSubject===a){
     if(k>.972&&d<(dragon?11.72:5.27))return a;
     guidedSubject=null
   }
   let r=(dragon?d*.29:d)+(1-k)*14;
   if(k>.96&&d<4.9)r-=1.88;
   if(dragon&&k<.932)r+=4.8;
   if(dragon&&k>.965)r-=1.06;
   if(k>(d<1.6?.13:.724)&&r<best){best=r;sel=a}
 }
 if(pier(p.x,p.z)&&p.x<-23.4&&(!sel||-sin(p.yaw)<-.68&&best>2.68))return 'fish';
 if(hypot(p.x,p.z-3.8)<9.79&&dir.dot(V(0,2.56,3.8).sub(cam.position).normalize())>.847&&(!sel||best>3.36))return 'wish';
 return sel;
}
const bursts=[],burstShape=new T.Shape();
burstShape.moveTo(0,-.37);burstShape.bezierCurveTo(-.93,.18,-.318,.69,0,.302);burstShape.bezierCurveTo(.318,.69,.93,.18,0,-.37);
const heartG=new T.ShapeGeometry(burstShape);
function spark(x,y,z,n=16,hearts=false){
 for(let i=0;i<n;i++){
  const heart=hearts&&i%4===0,o=obj(scene,heart?heartG:gem,lit(heart?0xff6884:choose([0xffed94,0xa3fdec,0xffb87b,0xff9cc9])),x,y,z);
  bursts.push({o,t:now+rand()*.23,dx:ran(-1,1),dy:ran(.7,2),dz:ran(-1,1),s:heart?.243:ran(.031,.094),heart})
 }
}
function burstStep(){
 for(let i=bursts.length-1;i>=0;i--){
  let a=bursts[i],q=(now-a.t)/1.36;
  if(q>=1){scene.remove(a.o);bursts.splice(i,1);continue}
  const j=a.o;
  j.visible=q>0;if(q<0)continue;
  if(!a.p)a.p=j.position.clone();
  j.position.copy(a.p).add(V(a.dx*q*.82,q*a.dy+.17*sin(q*PI),a.dz*q*.82));
  j.scale.setScalar(a.s*ss(0,.096,q)*ss(1,.61,q)*(voyage.active?.338:1));j.quaternion.copy(cam.quaternion);
  if(!a.heart)j.scale.y*=1.97
 }
}
function meet(a){
 if(a.native){meetResident(a);return}
 if(a.i===13){mount();return}
 a.joy=now;if(a.butter)a.butter.wave(now);
 give(a);
 const first=mark(a.i);
 const replies=['黄油想再和你握一次手','三条尾巴一起摇了起来','奶糖兔蹦起来接住了胡萝卜','鹿角上的花铃响了','水獭把小石子藏进了怀里','柠檬鸭扑了扑翅膀','橘子还稳稳地顶着呢','它的耳尖亮了起来','织梦鸮也学你叫了一声','水母轻轻拍了拍你的手','小企鹅摇着翅膀向你道谢','它把鼻尖藏进了绒毛','小熊猫开心地甩着尾巴'];
 toast(first?'新朋友  ·  '+guide[a.i][1]+'    '+book.seen.length+' / '+guide.length:replies[a.i]);
}
function befriend(a){
 if(!a||typeof a==='string'||a.i===13||a.kitten)return;
 if(companion===a){endFollow();return}
 if(companion)endFollow(false);
 companion=a;meet(a);toast(guide[a.i][1]+' 陪你一起逛园子');
}
function endFollow(msg=true){
 if(!companion)return;
 if(msg)toast(guide[companion.i][1]+' 回家啦');
 companion.x=companion.X;companion.z=companion.Z;companion=null
}
function toggleNight(){nightMode=nightMode?0:1;chime(nightMode?.732:1);toast(nightMode?'星光升起了':'晨光回到了山谷')}
function act(target=facing){
 if(modal)return;
 if(pocket.phase){if(pocket.phase==='inside')homeward();return}
 if(target?.kitten){serveFish(target);return}
 if(mode==='fly'){land();return}
 if(mode==='balloon'){stepOff();return}
 if(mode==='fish'){reel();return}
 if(target==='lushu'){callSpirit();return}
 if(target==='fish'){castLine();return}
 if(['safari','concert','parade'].includes(target)){engage(target);return}
 if(target==='wish'){
  book.wish++;save();spark(0,2.43,3.8,96);toggleNight();fanfare=now+5;wishTime=now;return
 }
 if(target)meet(target);else toast('走近小动物，面向它就能打招呼')
}
// Flight. Sightseeing route and pilot mode share position, forward speed and gate tests.
const saddle=grp(cam),ride=grp(saddle,0,-.88,-1.05),riderHead=grp(ride),rideWings=[];
const darkScale=0x1d4144;
tube(riderHead,0x327761,[[0,-.06,.94,.38],[0,-.016,.16,.4],[0,.081,-.43,.29]],26,10);
const riderMask=animals[dragonIndex].head.clone();
riderMask.position.set(0,.081,-.642);riderMask.rotation.set(.137,PI,0);riderMask.scale.setScalar(.568);ride.add(riderMask);
for(let s of [-1,1]){
 for(let j=0;j<7;j++)tube(riderHead,darkScale,[[.184*s,.211,.63-.139*j,.085],[s*.263,.251,.715-.139*j,.054],[.341*s,.266,.773-.139*j,.001]],9,12);
 tube(riderHead,0x803929,[[s*.333,.153,-.238,.027],[s*.299,.274,.056,.026],[s*.484,.257,.456,.03]],8);
 const wing=grp(ride,s*.27,-.18,.307);
 const tip=V(s*.824,.387,-.795);
 const bones=[[1.89,.548,-1.313],[2.31,.156,-.89],[1.63,.087,-.621],[1.38,.015,.259],[.47,-.15,.471],[0,0,.181],[0,0,0]].map(([x,y,z])=>V(x*s,y,z));
 const webs=[];
 for(let k=0;k<bones.length-1;k++){
   const a=bones[k],b=bones[k+1];webs.push([a,b,tip,k]);
   if(k!==3)pole(wing,darkScale,tip.toArray(),a.toArray(),.047,.013)
 }
 tube(wing,darkScale,[[0,0,0,.127],[.824*s,.387,-.795,.087],[s*1.89,.548,-1.313,.012]],9,11);
 pole(wing,darkScale,[s*.824,.387,-.795],[s*1.38,.015,.259],.047,.013);
 merge(wing);patagium(wing,webs,true);rideWings.push(wing)
}
for(let row=0;row<9;row++){
 const z=.741-row*.123;
 for(let j=-5;j<=5;j++){
   const a=j*.236+.116*(row%2),r=.387-.086*ss(.18,-.41,z);
   const o=ball(riderHead,[0x32635e,0x467c6a,0x24574d][(j+6+row)%3],r*sin(a),r*cos(a)-.011+.118*ss(.12,-.41,z),z,.064,.043,.117,loRound);
   o.rotation.set(-.153,0,-a,'ZXY')
 }
}
for(let j=0;j<4;j++){
 const z=-.232+j*.238;
 tube(riderHead,0xa28a53,[[0,.308,z,.075],[0,.422,z+.041,.066],[0,.48,z+.086,.027],[0,.487,z+.166,.001]],10,13)
}
merge(riderHead);
ride.visible=false;
const homeRoute=new T.CatmullRomCurve3(rings.map(o=>o.p),true,'centripetal');
const valeOrbit=new T.CatmullRomCurve3([[0,13,43],[-18,24,39],[-28,36,32],[-33,48,17],[-31,57,-7],[-18,58,-28],[11,50,-39],[29,47,-32],[37,52,-15],[35,43,8],[31,30,26],[21,19,41]].map(([x,y,z])=>V(x-314,y,z+112)),true,'centripetal');
function valeLook(p){
 const x=p.x+324,z=p.z-118;
 return [atan2(x,z),atan2(30.4-p.y,hypot(x,z))]
}
let route=homeRoute,routeLen=route.getLength();
function selectCourse(p){
 route=p.x< -193?valeOrbit:(p.x>79||p.z< -79)?airLoop:homeRoute;routeLen=route.getLength()
}
let flyingAuto=true,ridePos=V(),rideSpeed=0,rideDist=0,flightAge=0,lookPan=0,lookUp=0,autoBoost=0,launchPos=V(),driftAngle=0;
let currentGates=new Set();
let nearWhaleSong=-100;
function mount(){
 if(!window.__ready&&!params.has("flight"))return;
 if(mode==='balloon')return;
 if(mode==='fish')resetActivity();
 if(mode==='fly'){land();return}
 resetEncounter();selectCourse(player);
 mark(13);mode='fly';ride.visible=true;flightAge=rideDist=lookPan=lookUp=0;rideSpeed=10.1;flyingAuto=true;
 currentGates.clear();
 for(const r of rings){r.done=false;r.color.color.set(0xffffff)}
 let best=1e9;
 for(let j=0;j<180;j++){let p=route.getPointAt(j/180),d=hypot(p.x-player.x,p.z-player.z);if(d<best){best=d;rideDist=j*routeLen/180}}
 launchPos.set(player.x,player.y+.55,player.z);ridePos.copy(launchPos);
 $('location').textContent='云上巡游';toast('琥珀翼龙起飞了  ·  按 F 可自由驾驶',3.3);chime(.75)
}
function pilot(){
 if(mode!=='fly')return;
 if(flyingAuto){flyingAuto=false;rideSpeed=8;lookPan=lookUp=0;toast('自由飞行  ·  转动视角调整航向')}
 else{
   let best=1e9;
   selectCourse(ridePos);
   for(let j=0;j<192;j++){let p=route.getPointAt(j/192),d=p.distanceTo(ridePos);if(d<best){best=d;rideDist=j*routeLen/192}}
   launchPos.copy(ridePos);flightAge=0;lookPan=lookUp=0;flyingAuto=true;toast('回到巡游航线')
 }
}
function land(){
 if(mode!=='fly')return;
 if(route===valeOrbit){visit(10);return}
 let x=ridePos.x,z=ridePos.z,ok=false;
 for(let i=0;i<260;i++){
   let a=i*2.4,r=.188*i,X=x+sin(a)*r,Z=z+cos(a)*r;
   if(!solid(X,Z)&&foot(X,Z)>.45&&(beyond(X,Z)>=6||track(X,Z)<2.1)){x=X;z=Z;ok=true;break}
 }
 if(!ok){let near=places.slice().sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))[0];x=near.x;z=near.z}
 Object.assign(player,{x,z,y:foot(x,z)+1.63,pitch:-.131});
 resetActivity();currentArea=-1;chime(.684);toast('落到附近的小路上了')
}
function flight(dt){
 flightAge+=dt;const p=player;
 let accel=!!keys.KeyW,brake=!!keys.KeyS;
 if(flyingAuto){
   rideSpeed=lerp(rideSpeed,brake?4.78:accel||keys.Space?18.71:10.6,1-exp(-dt*2.1));
   rideDist+=rideSpeed*dt*ss(.41,1.67,flightAge);
   let u=(rideDist%routeLen)/routeLen,a=route.getPointAt(u),next=route.getPointAt((u+.048)%1);
   if(route===airLoop)a=pointOnTour(u);
   const orbit=route===valeOrbit;
   ridePos.lerpVectors(launchPos,a,ss(0,orbit?3.4:1.75,flightAge));
   ridePos.y+=2.68*sin(PI*ss(0,1.75,flightAge));
   let [flightYaw,flightPitch]=orbit?valeLook(ridePos):[atan2(a.x-next.x,a.z-next.z),-.228+.056*sin(u*TAU*4)];
   lookPan=cl(lookPan+((+!!keys.KeyA)-(+!!keys.KeyD))*dt*1.5,-2.2,2.2);
   p.yaw+=wrap(flightYaw+lookPan-p.yaw)*(1-exp(-3.49*dt));
   p.pitch=lerp(p.pitch,flightPitch+lookUp,1-exp(-dt*4));
   driftAngle=wrap(flightYaw+lookPan-p.yaw)
 }else{
   p.yaw+=((+!!keys.KeyA)-(+!!keys.KeyD)-joypad.x)*dt*1.45;
   rideSpeed=lerp(rideSpeed,brake?0:accel?17.3:cl(8-joypad.y*8,0,16),1-exp(-dt*2.9));
   ridePos.x-=sin(p.yaw)*rideSpeed*dt;ridePos.z-=cos(p.yaw)*rideSpeed*dt;
   if(route===valeOrbit){
     ridePos.x=cl(ridePos.x,-348,-278);ridePos.z=cl(ridePos.z,75,162);
   }else{ridePos.x=cl(ridePos.x,-81,278);ridePos.z=cl(ridePos.z,-210,108)}
   // Leave clearance around the suspended crags and avoid crossing their undersides.
   for(const {x,y,z,r} of islets){
    let dx=ridePos.x-x,dz=ridePos.z-z,L=hypot(dx,dz);
    let k=cl((ridePos.y-y)/r,-1.74,.69);
    const radius=r*cl(1.02+k*.456,.33,1.128)+.96;
    if(L<radius&&ridePos.y>y-1.84*r&&ridePos.y<y+r*.886){
      let a=atan2(dz,dx);
      ridePos.x=x+radius*cos(a);ridePos.z=z+radius*sin(a)
    }
   }
   let dy=Number(!!keys.Space)-Number(!!keys.ShiftLeft||!!keys.ShiftRight);
   ridePos.y=cl(ridePos.y+dt*(dy*8.1+sin(p.pitch+.107)*rideSpeed*.66),route===valeOrbit?8+44*ss(137,119,ridePos.z):max(longFlightFloor(ridePos.x,ridePos.z),ground(ridePos.x,ridePos.z)+9,23-ss(5,16,hypot(ridePos.x,ridePos.z))*14),116);
   driftAngle=lerp(driftAngle,0,dt*3)
 }
 cam.position.copy(ridePos);cam.position.y+=.061*sin(now*4.05);cam.rotation.set(p.pitch,p.yaw,cl(driftAngle*.152,-.105,.105),'YXZ');
 // In a sightseeing turn the rider can look sideways over the wing.
 saddle.rotation.set(-lookUp,-lookPan,0,'XYZ');
 riderMask.rotation.z=.038*sin(now*2.21);riderMask.rotation.y=PI+.045*sin(now*1.417);ride.rotation.z=.025*sin(now*2.3);ride.position.y=-.856+.021*sin(now*4.05);
 rideWings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.36*sin(now*4.05)-.096));
 for(let a of rings){
   const d=ridePos.distanceTo(a.p);
   if(!currentGates.has(a.index)&&d<3.86){
     a.done=true;a.color.color.setRGB(.23,1.45,3.27);currentGates.add(a.index);collect('gates',a.index);chime(.76+.056*currentGates.size);spark(a.p.x,a.p.y,a.p.z,26);
     if(currentGates.size===8){toast('八环集齐  ·  获得「乘风者」印记',4);fanfare=now+6}
   }
 }
 if(ridePos.distanceTo(cloudWhale.position)<32){
   if(!voyage.active&&now-nearWhaleSong>19){nearWhaleSong=now;voyage.sing('return')}
   if(!book.seen.includes(14)){
   mark(14);toast('听见鲸歌  ·  发现星海鲸');}
 }
}


// Pier • watch the bobber, set the hook, then play the fish twice inside the band.
const rod=grp(cam),bobber=grp(scene),catchPivot=grp(cam);
let lineP=new T.BufferGeometry(),lineV=new T.Float32BufferAttribute(new Float32Array(31*3),3);
lineP.setAttribute('position',lineV);
const line=new T.Line(lineP,new T.LineBasicMaterial({color:0xfff2d0,transparent:true,opacity:.82}));line.frustumCulled=false;scene.add(line);
const rodTip=V(.574,.388,-1.978);
const splitCane=new T.MeshStandardMaterial({color:0xb26b31,roughness:.31,metalness:.134});
 const poleLine=new T.CatmullRomCurve3([V(.32,-.399,-.32),V(.407,-.204,-.735),V(.527,.214,-1.567),rodTip],false,'catmullrom',.45);
 for(let i=0;i<5;i++){
   let f=.122+i*.193,r=.033-.022*f;
   for(let h=-3;h<=3;h++){
     let t=f+h*.004;
     pole(rod,abs(h)===3||h===0?brass:0x573526,poleLine.getPoint(t).toArray(),poleLine.getPoint(t+.0042).toArray(),r*1.122,r*1.112,13)
   }
 }
tube(rod,splitCane,[[.32,-.399,-.32,.032],[.407,-.204,-.735,.026],[.527,.214,-1.567,.017],[...rodTip.toArray(),.009]],10,21);
for(let i=0;i<5;i++){
 let v=poleLine.getPoint(.122+.193*i);
 ring(rod,brass,v.x+.011,v.y-.024,v.z,.027-i*.002,.006)
}
ball(bobber,0xff543d,0,.11,0,.107,.19,.107);cyl(bobber,cream,0,.141,0,.109,.079);
cyl(bobber,coal,0,.292,0,.018,.282);ball(bobber,gold,0,.448,0,.046);
const ripples=[0,1,2].map(()=>ring(scene,lit(0xe2ffff),0,.017,0,1,.009,true));
let fishPhase='',phaseStart=0,waitTime=0,hookProgress=0,meter=.5,fishId=-1,catchSize=0,fishNo=0;
const trophies=[0,1,2,3].map(k=>{let f=koi(k);catchPivot.add(f.root);return f});
function setRod(on){
 for(const o of [rod,bobber,line,...ripples])o.visible=on
}
function resetActivity(){
 resetEncounter();gondola.visible=false;
 mode='walk';ride.visible=catchPivot.visible=false;setRod(false);fishPhase='';facing=null
}
function castLine(){
 mode='fish';currentArea=2;collect('visits',2);$('location').textContent=places[2].name;fishPhase='wait';phaseStart=now;waitTime=ran(1.9,3.93);hookProgress=0;fishNo++;
 Object.assign(player,{x:-30.24,z:9,y:2.54,yaw:PI/2,pitch:-.278});
 catchPivot.visible=false;setRod(true);note(770,.52,.149,0,'sine',216)
}
function reel(){
 const q=now-phaseStart;
 if(fishPhase==='wait'){toast('等浮漂下沉，再按一次',1.48);return}
 if(fishPhase==='bite'){
    fishPhase='pull';phaseStart=now;meter=.04;note(750,.39,.23);return
 }
 if(fishPhase==='pull'){
   if(meter>=.29&&meter<=.71){
     hookProgress++;note(879+hookProgress*180,.45,.195);
     if(hookProgress>=2){
       fishId=book.caught===0?0:floor(rand()*4);catchSize=floor(ran(21,68)+7*fishId);
       book.caught++;collect('fish',fishId);save();chime(1.46);fishPhase='catch';phaseStart=now;
       setRod(false);catchPivot.visible=true;trophies.forEach((o,j)=>o.root.visible=j===fishId);
       spark(-32.58,1.7,9,22)
     }else {phaseStart=now;meter=.04}
   }else {note(242,.27,.19);toast('游标进到金色区域时再收线',1.48)}
   return
 }
 if(fishPhase==='catch'||fishPhase==='miss')castLine()
}
function fishing(dt){
 const q=now-phaseStart;
 cam.position.set(player.x,player.y,player.z);
 cam.rotation.set(player.pitch,player.yaw,0,'YXZ');
 if(fishPhase==='wait'&&q>=waitTime){
    phaseStart=now;fishPhase='bite';note(873,.32,.285);note(1266,.39,.208,.121);
    spark(-36,.15,9,10)
 }else if(fishPhase==='bite'&&q>2.15){fishPhase='miss';phaseStart=now}
 if(fishPhase==='catch'){
  catchPivot.position.set(0,.026+.046*sin(3.4*q),-1.55);
  catchPivot.scale.setScalar(ss(0,.34,q)*1.31);
  catchPivot.rotation.set(.08,PI*.5+.39*sin(q*1.731),.135*sin(q*2.46));
  trophies[fishId].tail.rotation.y=.47*sin(8*q);return
 }
 const cast=fishPhase==='wait'?ss(0,.625,q):1;
 if(fishPhase==='pull')meter=.5-.469*cos(q*3.73);
 const pull=fishPhase==='pull'?1:0;
 rod.rotation.x=.218*(1-cast)+.044*pull*sin(q*8.1)+.007*sin(now*2.1);
 bobber.position.set(-31.1-5.58*cast+1.87*hookProgress, .038+.039*sin(now*4.31)+sin(cast*PI)*1.86-(fishPhase==='bite'?.19+.143*sin(now*15):0),9+pull*.485*sin(q*4.23));
 bobber.rotation.z=.175*sin(now*2.91)+.37*pull;
 for(let i=0;i<3;i++){
   let f=(now*.721+i/3)%1;
   ripples[i].position.set(bobber.position.x,.021,bobber.position.z);
   ripples[i].scale.setScalar(.052+f*(fishPhase==='bite'?1.46:.81));
   ripples[i].visible=f<.879&&cast>.99
 }
 let tip=rod.localToWorld(rodTip.clone());
 for(let i=0;i<=30;i++){
   let t=i/30,v=tip.clone().lerp(bobber.position,t);
   lineV.setXYZ(i,v.x,v.y+.344*t-(1-.67*pull)*.26*sin(t*PI),v.z)
 }
 lineV.needsUpdate=true
}
function quitFishing(){resetActivity();player.pitch=-.18;toast('收好鱼竿，继续散步吧',2)}
function keysOff(){for(let k in keys)keys[k]=false;joypad.x=joypad.y=0}
function aim(dx,dy){
 if(pocket.phase&&pocket.phase!=='inside')return;
 if(modal||mode==='fish')return;
 if(mode==='balloon'){
   balloon.pan-=dx;balloon.tilt=cl(balloon.tilt-dy,-1.27,1.63);return
 }
 if(flyingAuto&&mode==='fly'){
   lookPan=cl(lookPan-dx,-2.24,2.24);lookUp=cl(lookUp-dy,-.92,.86)
 }else{
   player.yaw-=dx;player.pitch=cl(player.pitch-dy,-1.32,1.23)
 }
}
function jump(){if(mode==='walk'&&!lift)vy=5.37}
const pickable=new T.Vector2();
function directInteract(x,y){
 if(pocket.phase)return;
 if(mode==='walk'){
   const focus=seeResident([x,y]);if(focus){meetResident(focus);return}
 }
 if(mode==='balloon'){
    const point=cloudWarden.head.getWorldPosition(V()),dir=point.clone().sub(cam.position);
    point.project(cam);
    if(dragonEscort.visible&&dir.dot(cam.getWorldDirection(V()))>0&&hypot((point.x-(x/innerWidth*2-1))*cam.aspect,point.y-1+y/innerHeight*2)<.351){beckon();return}
 }
 if(currentArea===10&&mode==='walk'){act('lushu');return}
 if(currentArea===9&&mode==='walk'){
   const cat=chooseCat(x,y);
   if(cat){serveFish(cat);return}
 }
 if(mode==='fly')return;
 if(mode==='fish'||mode==='balloon'){act();return}
 const u=x/innerWidth*2-1,v=1-y/innerHeight*2;
 let best=null,score=Infinity;
 for(const a of animals){
   if(!a.anchor.visible)continue;
   let d=hypot(player.x-a.x,player.z-a.z),p=a.anchor.position.clone();p.y+=a.level*.86;
   if(d>(a.i===13?13:6.75)||p.sub(cam.position).dot(cam.getWorldDirection(V()))<0)continue;
   p.add(cam.position).project(cam);
   let error=hypot((p.x-u)*cam.aspect,p.y-v);
   if(error<max(.168,1.21*(a.i===13?3:a.s*(a.i===0?2.32:1.16))/d)&&error<score){best=a;score=error}
 }
 if(best)meet(best);else if(facing)act()
}

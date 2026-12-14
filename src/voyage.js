// A first-person ride. Cue times are local to a shot, shared by live visitors
// and the offline camera. Pauses stop simulation time, including the fishing meter.
const voyage=(()=>{
 const cuts=[0,10,17,27,46,53,60,75,82,89,99,106,117,131,138,158,170];
 const names=['风铃花原','祈愿花庭','星落湖','喵喵区','月光菌林','霜晶峡谷','赤霞龙岭','雨中栈桥','杻阳泽','鹿蜀浅湾','金合欢云原','云海航线','暮色冰湾','天门长桥','鲸鸣天门','祈愿花庭'];
 const areas=[0,1,2,9,3,4,5,2,10,10,6,6,8,7,7,1];
 const diary=/*DIARY*/;
 const cap=diary.captions;
 // Each take finishes naturally during an interaction. Schedule its successor
 // from the ride clock, so a long wait for the player never advances the story.
 let buffer=null,loading=false,cue=0,songs=null,loadingSongs=null;
 function prepareSongs(){
   if(!ctx||params.has('score'))return;
   if(!loadingSongs){
    const bytes=Uint8Array.from(atob(diary.whales),s=>s.charCodeAt(0));
    loadingSongs=ctx.decodeAudioData(bytes.buffer).then(sound=>{
      songs=sound;diary.whales='';syncReading();return sound
    }).catch(()=>{loadingSongs=null;return null})
   }
   return loadingSongs
 }
 function sing(id,delay=0){
   if(!ctx||muted||params.has('score')||active)return;
   prepareSongs().then(sound=>{
     if(!sound||active||muted)return;
     const [offset,duration]=diary.dive[id],source=ctx.createBufferSource(),g=ctx.createGain();
     source.buffer=sound;g.gain.value=2.36;source.connect(g).connect(master);
     source.start(ctx.currentTime+delay,offset,duration)
   })
 }
 const talking=new Set();
 function loadDiary(){
   if(!ctx||loading||buffer||params.has('score'))return;
   loading=true;prepareSongs();
   const data=Uint8Array.from(atob(diary.mp3),s=>s.charCodeAt(0));
   ctx.decodeAudioData(data.buffer,decoded=>{buffer=decoded;loading=false;diary.mp3='';syncReading()},()=>{loading=false})
 }
 function playLine(line){
   if(!buffer||paused||document.hidden)return;
   const {offset,left}=line;
   if(left<.015){talking.delete(line);return}
   const src=line.src=ctx.createBufferSource(),level=ctx.createGain();
   src.buffer=line.song?songs:buffer;level.gain.value=line.song?2.41:2.19;
   src.connect(level).connect(master);line.since=ctx.currentTime;
   src.onended=()=>{if(line.src===src)talking.delete(line)};
   src.start(line.since,offset,left)
 }
 function stopReading(clear=false){
   for(const line of talking){
     if(line.src){
       const elapsed=ctx.currentTime-line.since;
       line.offset+=elapsed;line.left-=elapsed;
       line.src.onended=null;line.src.stop();line.src=null
     }
   }
   if(clear){talking.clear();cue=0}
 }
 function resumeReading(){
   if(paused||!active||document.hidden)return;
   for(const line of talking)if(!line.src)playLine(line);
   syncReading()
 }
 function syncReading(){
   if(!buffer||!active||paused||document.hidden||done)return;
   while(cue<diary.clips.length&&diary.clips[cue][0]<=clock){
     const [time,offset,left,song]=diary.clips[cue],skip=Math.max(0,clock-time-.081);
     if(song&&!songs&&loadingSongs)return;
     cue++;
     if(left<=skip||song&&!songs)continue;
     const line={offset:offset+skip,left:left-skip,song};
     talking.add(line);playLine(line)
   }
 }
 document.addEventListener('visibilitychange',()=>{if(active)document.hidden?stopReading():resumeReading()});
 function voiceLabel(){
   $('seaSound').textContent=muted?'开声音':'静音';
   $('seaSound').setAttribute('aria-pressed',String(!muted))
 }
 $('seaSound').onclick=()=>{silence();if(!muted)loadDiary();voiceLabel()};
 let active=false,auto=false,paused=false,hold='',done=false,clock=0,index=-1,local=0,next=0,wrong=false;
 let calf,stroke,saved,archive;

 const marks=new Set(),film=$('seaStory'),layer=$('seaWords'),pen=layer.getContext('2d');
 const far=cuts.at(-1),routeData={cuts,names,areas,cap};
 let frameGift='',flashAt=-5;
 const windBells=[],hits=[-2,-2,-2];
 function castBells(){
   for(let i=0;i<3;i++){
     const mount=grp(scene),b=grp(mount),k=1-i*.12;
     const enamel=new T.MeshStandardMaterial({color:[0x167875,0xb23e1c,0x234574][i],metalness:.315,roughness:.28,emissive:0x0b2421});
     const warm=new T.MeshStandardMaterial({color:0xffcd72,emissive:0x462007,metalness:.46,roughness:.27});
     tube(b,enamel,[[0,0,0,.046],[0,-.043,0,.122],[0,-.148,0,.157],[0,-.25,0,.16],[0,-.302,0,.21]],28,19);
     for(const [y,r] of [[-.086,.15],[-.12,.156],[-.263,.18],[-.305,.211]])ring(b,warm,0,y,0,r,.009,true);
     for(let n=0;n<8;n++){
       let t=n*TAU/8;const z=grp(b);z.rotation.y=t;
       obj(z,gem,warm,0,-.19,.164,.021,.049,.011)
     }
     ring(b,warm,0,.041,0,.042,.009);
     const cord=grp(b,0,-.264,0);
     tube(cord,warm,[[0,0,0,.006],[0,-.43,0,.005]],8);
     ball(cord,warm,0,-.124,0,.051);
     const tag=grp(cord,0,-.302,0);tag.rotation.z=.104;
     obj(tag,gem,0xcb3521,0,0,0,.046,.143,.012);ball(tag,gold,0,0,.014,.02);
     const light=ring(b,gold,0,-.323,0,.231,.009,true);
     b.scale.setScalar(k);
     windBells.push({mount,b,cord,light});
   }
 }
 function strike(n){
   hits[n]=clock;echo(n);
 }
 function swing(t){
   windBells.forEach(({mount,b,cord,light},j)=>{
     const age=clock-hits[j],q=ss(.08,.68,t)*ss(5.18,4.32,t),a=j-1;
     mount.visible=q>.001;
     if(!mount.visible)return;
     mount.position.copy(V(a*.528*min(1,cam.aspect),-.08+.138*j-.68*(1-q),-1.29).applyQuaternion(cam.quaternion).add(cam.position));
     mount.rotation.y=player.yaw;
     mount.scale.setScalar(.772*q);
     b.rotation.z=.05*sin(clock*3+j)+.75*sin(age*14)*exp(-age*3);
     cord.rotation.z=-.8*b.rotation.z;cord.rotation.y=.37*sin(t*3);
     light.visible=age<.578;light.scale.setScalar(1+age*.98);
   })
 }
 function takeGift(){
   if(params.has('record'))return;
   draw();frameGift=screen.toDataURL('image/jpeg',.95);
   flashAt=clock;note(592,.085,.082,0,'triangle',101)
 }
 $('seaGift').onclick=()=>{
   if(!frameGift)return;
   const a=document.createElement('a');a.download='云栖奇兽园 · 和小鲸的合影.jpg';a.href=frameGift;a.click()
 };
 function buildCalf(){
   castBells();
   calf=cloudWhale.clone();scene.add(calf);calf.rotation.order='YXZ';
   // Copper bell, a vermilion silk cord and twin streamers. Recognisable at a distance.
   const fin=grp(calf,0,.13,-2.53);
   const vermilion=new T.MeshStandardMaterial({color:0xf0411a,emissive:0x761507,roughness:.45,side:T.DoubleSide});
   const knot=ring(fin,vermilion,0,.03,0,.284,.059);knot.scale.x=.92;
   const bronze=new T.MeshStandardMaterial({color:0xffcd60,metalness:.473,roughness:.28,emissive:0x99501c});
   const bell=grp(fin,0,-.24,0);
   tube(bell,bronze,[[0,0,0,.042],[0,-.096,0,.11],[0,-.22,0,.164],[0,-.268,0,.22]],18,12);
   ring(bell,gold,0,-.263,0,.229,.018,true);ball(bell,gold,0,-.35,0,.065);
   const ribbons=[];
   for(const side of [-1,1]){
      const strip=grp(fin);
      tube(strip,vermilion,[[0,0,0,.065],[.34*side,.197,-.29,.077],[.59*side,.282,-.68,.066],[.682*side,.023,-1.18,.018]],9,14,.38);
      ribbons.push(strip);
   }
   const wake=flukeCurrent(calf,calf.children[1]);
   stroke=t=>{
     bell.rotation.x=.29*sin(3.2*t);ribbons.forEach((strip,i)=>strip.rotation.x=.41*sin(4.1*t+i*.38));
     calf.children[1].rotation.x=.27*sin(t*3.13);
     for(let i=2;i<=3;i++)calf.children[i].rotation.z=(i===2?1:-1)*(.18+.49*sin(t*2.32));
     wake(t,index)
   }
 }
 function swim(x,y,z,yaw,scale=.26,pitch=0){
   calf.visible=true;calf.position.set(x,y+.069*sin(clock*2.57),z);
   calf.rotation.set(pitch+.04*sin(clock*2.7),yaw,.145*cos(clock*2.17),'YXZ');
   calf.scale.setScalar(scale);stroke(clock)
 }
 function byEye(x,y,z,a,scale=.26){
   const p=V(x,y,-z).applyQuaternion(cam.quaternion).add(cam.position);
   swim(p.x,p.y,p.z,cam.rotation.y+a,scale)
 }
 function summon(k){
   marks.add(k);ringNote(k,0,.91);ringNote(k,.36,0);
   const p=V(0,-.18,-2.52).applyQuaternion(cam.quaternion).add(cam.position);
   spark(p.x,p.y,p.z,28)
 }
 const pet=i=>animals.find(a=>a.i===i);
 const guest=kind=>residents.find(a=>a.kind===kind);
 const stops=[
 [[3.94,'和黄油握爪',()=>befriend(pet(0))]],
 [[3.23,'摸摸繁樱鹿',()=>meet(animals.filter(a=>a.i===3)[1])]],
 [[1.89,'抛竿',()=>{act('fish');waitTime=2.32}],
  [4.82,'浮标沉了！提竿',()=>reel()],[5.28,'收紧鱼线',()=>reel()],[5.77,'再收一次',()=>reel()]],
 [[1.34,'逗一逗小满',()=>catAction(duskCat)],[3.94,'把小鱼递给小满',()=>serveFish(duskCat)],[11.11,'游进黑洞',()=>homeward()]],
 [[3.11,'递给它一根月芽',()=>meet(pet(7))]],
 [[2.63,'向极光鳐招手',()=>meetResident(guest('ray'))],[4.37,'听一听小鲸',()=>summon(0)]],
 [[3.37,'骑上琥珀翼龙',()=>mount()],[10.02,'穿过风雨',()=>newWeather(4)]],
 [[3.22,'吹响第一声',()=>{ringNote(0);meetResident(guest('kingfisher'))}]],
 [[3.18,'问问白泽',()=>meetResident(guest('baize'))]],
 [[1.62,'呼唤鹿蜀',()=>callSpirit()],[5.07,'接住回声',()=>summon(2)]],
 [[1.37,'举起嫩叶',()=>engage('safari')],[3.91,'把叶子递给它',()=>engage('safari')]],
 [[.74,'登上热气球',()=>liftOff()],[4.37,'摇铃唤阿霁',()=>beckon()]],
 [[.77,'跟着企鹅去海边',()=>engage('parade')],[9.73,'记住水花的声音',()=>summon(1)]],
 [[2.37,'牵着小鲸过桥',()=>chime(.8)]],
 [[.84,'叩响天门',()=>engage('concert',!auto)],[1.83,'铃',()=>echo(0)],[2.65,'铃',()=>echo(2)],[3.49,'铃',()=>echo(1)],[13.52,'拍下重逢的一刻',takeGift]],
 [[1.51,'许下回家的愿望',()=>{act('wish');tune.forEach((k,i)=>ringNote(k,.62*i,.545))}]]
 ];
 function resetSky(weather=0){
   newWeather(weather);climateFrom.copy(climateGoal);storm.value.copy(climateGoal);
   humidity.value=climateGoal.z;
 }
 function enter(i){
   index=i;next=0;wrong=false;local=0;keysOff();endFollow(false);
   teleport(areas[i]);nightMode=0;
   resetSky(i===7?4:0);
   if(i===3)duskCat.meal=-120;
   if(i===6){lookPan=lookUp=0}
   if(i===8)songStart=-100;
   if(i===11){lastSummon=-100;ringAfterBoard=false}
   if(i===12)events.dive=-100;
   if(i===14){events.whales=-100;hits.fill(-20)}
   if(i===15)nightMode=0;
   camZoom=1;lensSettings.value.set(6,0,1);
   calf.visible=false;
   $('seaPlace').textContent=(i+1+'').padStart(2,'0')+' / 16　'+names[i];
 }
 function perform(){
   const a=stops[index][next++];
   if(a[1]==='铃')strike(tune[events.progress]);else a[2]();
   wrong=false;
 }
 function release(n){
   if(!hold||paused||done)return;
   if(hold==='铃'){
     if(n==null)return;
     if(n!==tune[events.progress]){
       strike(n);next=1;wrong=true;controls();return
     }
   }
   perform();hold='';controls();lastFrame=performance.now()
 }
 // Positions below are feet on the ground. A separate eye height lets a visitor
 // crouch near a paw, then stand up without pivoting around the animal.
 function pose(x,z,yaw,pitch,height=1.58,walking=0){
   Object.assign(player,{x,z,y:foot(x,z)+height+.023*walking*sin(10.3*clock),yaw,pitch});
   pace=walking;bob=10.3*clock;lift=vy=0
 }
 function zoom(z){camZoom=z*(cam.aspect<.82?.87:1);fovSet()}
 function direct(i,t){
   const s=(a,b)=>ss(a,b,t),e=(a,b)=>sin(PI*s(a,b));
   const sway=.011*sin(clock*1.62);
   switch(i){
   case 0:{
     const f=s(0,3.83),g=s(5.02,8.55);
     pose(-.36*f,47.6-4.84*f-.48*g,.021+.272*f-.45*g,.052-.327*f+.344*g,1.57-.681*s(2.17,3.825)+.453*g,e(0,3.56));
     zoom(1.16+.33*f-.32*g);break
   }
   case 1:{
     const f=s(-.84,4.1),r=s(4.49,7.67);
     pose(1.03+1.67*f,18.5-5.49*f,-.134-.157*f+.563*r,-.041+.139*f+.461*r,1.57,e(-1,4.36));zoom(1.17+.257*f-.329*r);break
   }
   case 2:{
     if(mode==='walk'){
       const f=s(-.47,1.86);
       pose(-27.11-3.13*f,9,1.86-.289*f,-.038-.24*f,1.55,e(-1,2.52))
     }else{
       player.yaw=PI/2;player.pitch=-.278-.093*s(.94,4.8)+.27*s(5.71,6.72);
     }
     zoom(1.06+.198*s(2.1,4.3)-.27*s(5.3,6.2));break
   }
   case 3:{
     if(!pocket.phase){
       let f=s(-.52,2.52);
       pose(-23.973+.653*f,44.33-1.235*f,-.183+.183*f,-.218+.109*f,1.34-.29*f,e(-1.4,2.87));
     }else if(pocket.phase==='inside'){
       const h=s(6.7,11.1);
       player.x=-1.92*e(6.74,11.19);player.z=51-16.84*h;
       player.y=3.86+2.3*h;player.yaw=.227*e(6.77,10.91);player.pitch=.039+.216*e(6.96,11.4)+.074*h
     }
     zoom(1+.164*e(-1,4.13)+.109*e(7,13));break
   }
   case 4:{
     const d=s(-.72,3.66),up=s(4.34,7.63);
     const rabbit=pet(7),x=-34.74-.29*d,z=-20.91-3.32*d;
     const faceHeight=foot(rabbit.x,rabbit.z)+.657;
     const y=1.46-.284*d+.286*up;
     const tilt=atan2(faceHeight-foot(x,z)-y,hypot(x-rabbit.x,z-rabbit.z));
     pose(x,z,lerp(.147,atan2(x-rabbit.x,z-rabbit.z),d)+.26*up,lerp(.2,tilt,d)+.409*up,y,e(-1,4.02));
     zoom(1.11+.174*d-.225*up);break
   }
   case 5:{
     const f=s(-.69,4.02);
     pose(26.23+.28*f,-23.6-4.36*f,-.067+.104*f+.238*s(3,6.6),.072+.154*f+.153*s(4,7),1.54,e(-1,4.32));zoom(1.15+.16*f);break
   }
   case 6:{
     if(mode==='walk'){
       const f=s(-.62,3.39);pose(35.89+.76*f,16.19-3.58*f,-.394-.073*f,.079+.224*f,1.57,e(-.8,3.8))
     }
     zoom(1.076+.054*e(0,3.82)-.139*s(3.42,5.42));break
   }
   case 7:{
     const f=s(0,5.9);pose(-28.68-1.07*f,9.6,1.83-.58*s(.31,3.65)+.489*s(3.85,6.87),.141-.436*s(0,3.05)+.39*s(3.71,6.78),1.45-.14*f,e(0,3.1));
     zoom(1.125+.17*f);break
   }
   case 8:{
     const f=s(-.55,3.82);
     pose(-313.82-2.59*f,171.73-.61*f,1.169-.04*f-.553*s(4.67,7.87),-.171-.117*f+.529*s(4.61,7.81),1.48-.286*f,e(-1,4.2));
     zoom(1.12+.184*e(.92,6.1));break
   }
   case 9:{
     const f=s(-2,10.76);
     pose(-342.7+4.82*f,164.12-2.44*f,-.476+.097*f,.244+.17*e(-.6,6.69)-.185*s(5.42,9.32),1.61,e(-1,7.35));
     zoom(1.138+.143*e(-.62,7.96));break
   }
   case 10:{
     const f=s(-.55,1.39);
     pose(133.91+.09*f,64.46-2.46*f,-.026+.026*f,.322-.006*f-.258*s(1.57,3.34)+.309*s(4.26,6.39),1.63,e(-.4,1.69));
     zoom(1.078+.123*e(1.59,5.42));break
   }
   case 11:{
     if(mode==='walk')pose(133.91,66.24,-.083,.19,1.62,0);
     if(mode==='balloon')balloon.tilt=.222*s(1.1,4.4)-.181*s(7.96,10.84);
     zoom(1.024+.12*e(4.9,10.95));break
   }
   case 12:{
     const f=s(.93,7.75),j=s(3.94,8.77);
     pose(87-1.13*j,-144-6.06*j,1.113-1.98*f-.12*s(9.1,13.25),-.239-.216*s(3.94,8.4)+.422*s(9.12,13.53),1.51+.28*j,e(3.94,8.77));
     zoom(1.103+.075*f-.079*s(9.01,13.82));break
   }
   case 13:{
     const b=skyways[1],d=20+4.01*t;
     pose(b.ax+b.u*d,b.az+b.v*d,atan2(-b.u,-b.v)+.13*e(.4,6.17),Math.atan((b.height(d+4)-b.height(d))*.25)+.063+.062*s(3,7),1.63,.84);
     zoom(1.075);break
   }
   case 14:{
     const f=s(-.26,1.97);
     pose(216,-46.28-1.72*f,-.013+.018*f-.39*s(10.01,14.87)-1.84*s(14.69,20.93),.21+.067*f+.612*s(8.46,12.67)-.14*s(14.04,19.84),1.56,e(-1,2.41));
     zoom(1.141+.124*e(3.89,10.56)-.23*s(9.4,12.64));break
   }
   case 15:{
     const f=s(-1,3.38);pose(.34-.38*f,14.726-4.217*f,.007-.038*f-.945*s(4.59,10.69),.117+.072*f+.426*s(3.07,9.62),1.56,e(-1,3.82));zoom(1.132);
     nightMode=s(1.51,4.97);break
   }
   }
   if(mode==='walk')player.yaw+=sway
 }
 function after(i,t){
   const s=(a,b)=>ss(a,b,t);
   calf.visible=false;
   swing(i===14?t:-1);
   if(i===0&&t>4.45)swim(1.82-1.45*s(4.46,7.59),1.99+.7*s(4.46,8.96),39.64+.341*s(5,9),-1.04+1.94*s(6.73,10),.273*s(4.45,5.94));
   if(i===1)swim(1.94-2.25*s(0,7),3.19+2.61*s(3,7),11.46-5.97*s(0,7),-1.31-1.34*s(0,4),.274);
   if(i===2){const bird=guest('kingfisher');bird.anchor.position.z-=1.56;bird.anchor.position.y+=.359}
   if(i===2&&t<3.76)swim(-33.87,1.37+1.21*s(1,4),10.5-6.49*s(0,4),PI,.26);
   if(i===4&&t>4.16)byEye(.93-1.99*s(4.33,7.7),-.48+1.36*s(4.12,6.83),3.34,-1.52,.247*s(4.16,4.8));
   if(i===5)byEye(2.61-3.91*s(.03,5.56),-.61+.98*s(1.14,5.63),3.66,-1.49+1.04*s(4,6.6),.266);
   if(i===6&&t>5.67)byEye(-5.4+3.57*s(5.65,8.69)+10.19*s(10.07,13.97),.14+.78*sin(1.64*t)+6.1*s(10.4,14.1),4.43+6.32*s(10,14),2.22+.921*s(6,10)-1.31*s(10,14),.471*(1-s(11.5,13.93)));
   if(i===9&&t>5.25)byEye(2.77-3.846*s(5.53,9.71),-.867+1.02*s(5.48,8.4),3.49,-1.423+.775*s(8,10),.296*s(5.25,6.37));
   if(i===10)byEye(-2.214+1.08*s(.07,3),.036+.094*sin(t*3.1),2.53,.97,.166);
   if(i===11&&t>7.48)byEye(-4.64+3.63*s(7.45,10.9),.4,3.22,1.23,.261);
   if(i===12&&t>9.37)swim(84.64+6.41*s(9.37,14.31),1.069+2.731*s(9.37,14),-154,1.24,.46*s(9.37,10.49));
   if(i===13)byEye(-.452+.813*s(.4,6.37),.114+.197*sin(t*1.21),3.27,PI-.68*sin(1.12*t),.226);
   if(i===14){
     const q=s(9.8,17.66);
     if(t<17.7){
       const greet=s(10.34,13.64)*s(16.52,14.11);
       byEye(-1.416+.462*sin(.754*t)+4.22*q-1.322*greet,-.302+.872*q+.283*greet,3.32+9*q,1.264+1.37*q-.475*greet,.268*(1+.237*greet)*(1-s(15.87,17.67)))
     }
   }
   if(i===15&&t>4.14)byEye(-7.49+16.6*s(4.13,10.94),1.46+.41*sin(t),9.13,1.26,.955*s(4.14,5.53));
 }
 /*STORY_LETTERING*/
 function controls(){
   $('seaAction').hidden=done||paused||!hold||hold==='铃';$('seaAction').textContent=hold;
   $('seaBells').hidden=done||paused||hold!=='铃';
   $('seaPrompt').textContent=(wrong?'再听一遍　':'')+['低 · 高 · 中','低 ✓　高 · 中','低 ✓　高 ✓　中'][events.progress];
   $('seaAuto').textContent=auto?'亲自互动':'自动同行';
   $('seaPause').textContent=paused?'继续':'暂停';
   $('seaGift').hidden=!frameGift;$('seaEnd').hidden=!done;$('seaTop').hidden=done;$('seaTrack').hidden=done;
   $('seaDots').textContent=['低','高','中'].map((n,j)=>marks.has(tune[j])?n:'◇').join('　')
 }
 function sample(){
   draw();$('hud').hidden=true;
   if(layer.width!==screen.width||layer.height!==screen.height){layer.width=screen.width;layer.height=screen.height}
   pen.clearRect(0,0,layer.width,layer.height);words(pen,layer.width,layer.height);
   $('seaTrack').style.transform='scaleX('+clock/far+')'
 }
 function progress(dt){
   if(index<0)enter(0);
   const goal=min(far,clock+dt);
   if(index<cuts.length-2&&goal>=cuts[index+1]-.00001)enter(index+1);
   let time=max(0,goal-cuts[index]);
   const row=stops[index];
   while(next<row.length&&time+.00001>=row[next][0]){
     if(!auto){
       time=max(local,row[next][0]);hold=row[next][1];controls();break
     }
     perform();controls()
   }
   dt=max(0,cuts[index]+time-clock);local=time;clock=cuts[index]+time;
   direct(index,local);step(dt);after(index,local);
   if(clock>=far-.00001&&!done){
     done=true;controls();
     if(!fixed&&!archive){book.crossings=(book.crossings||0)+1;save()}
   }
 }
 function tick(d,paint=true){
   if(!active||done||paused||hold)return;
   progress(d);syncReading();if(paint)sample()
 }
 function begin(play=false){
   if(active)return;
   closeModal();turnLeaf();keysOff();closeWeather();dragging=null;
   if(document.pointerLockElement)document.exitPointerLock();
   saved={book,weather:weatherIndex,rain:automaticWeather,moon:nightMode,camZoom};
   archive=play;frameGift='';flashAt=-5;
   if(archive)book={...book,seen:[],fish:[],visits:[],gates:[],stamps:[],photos:[],catGames:[],wish:0,caught:0};
   if(!calf)buildCalf();
   $('arrival').hidden=true;film.hidden=false;document.body.classList.add('seaRide');
   active=true;auto=play;clock=0;index=-1;paused=done=false;hold='';marks.clear();
   beatDue=now;beat=0;startSound();loadDiary();voiceLabel();lastFrame=performance.now();
   $('seaEndTitle').textContent='小鲸，明年见';
   progress(0);controls();sample()
 }
 function leave(home){
   if(!active)return;
   if(pocket.phase){
     pocket.phase='';pocket.transit=pocket.veil=pocket.gape=0;maw.visible=false;newestMeal=null;
     document.body.classList.remove('astral','folding')
   }
   endFollow(false);calf.visible=false;swing(-1);
   resetActivity();keysOff();camZoom=saved.camZoom;fovSet();lensSettings.value.set(4,0,1);
   if(archive)book=saved.book;
   stopReading(true);active=false;archive=false;paused=false;hold='';
   film.hidden=true;document.body.classList.remove('seaRide');
   resetSky(saved.weather);automaticWeather=saved.rain;weatherLabel();nightMode=saved.moon;night=nightMode;
   stopTune();events.whales=events.dive=songStart=-100;noticeUntil=0;
   teleport(0);step(0);draw();lastFrame=performance.now();
   if(home)openFolio();else arrive(0)
 }
 function key(k){
   if(k==='Escape'){leave(true);return}
   if(done)return;
   if(k==='Space'||k==='KeyP')$('seaPause').click();
   if(k==='KeyV')$('seaSound').click();
   if(k==='KeyE'||k==='Enter')release();
   if(/^Digit[123]$/.test(k))release(+k.at(-1)-1);
 }
 $('seaEnter').onclick=()=>begin(false);$('seaPlay').onclick=()=>begin(true);
 $('seaExit').onclick=()=>leave(true);$('seaFree').onclick=()=>leave(false);
 $('seaCover').onclick=()=>leave(true);
 $('seaAuto').onclick=()=>{auto=!auto;if(auto)hold='';wrong=false;controls();lastFrame=performance.now()};
 $('seaPause').onclick=()=>{paused=!paused;if(paused)stopReading();else resumeReading();lastFrame=performance.now();controls()};
 $('seaAction').onclick=()=>release();
 film.addEventListener('click',e=>{
   if(!hold||e.target!==layer&&e.target!==film)return;
   if(hold!=='铃'){release();return}
   // Hit-test the actual chimes in camera space, including on a tall screen.
   let best=.169*min(innerHeight,innerWidth),hit=-1;
   for(const [j,{b}] of windBells.entries()){
     const p=b.localToWorld(V(0,-.19,0)).project(cam);
     const d=hypot(innerWidth*(1+p.x)/2-e.clientX,innerHeight*(1-p.y)/2-e.clientY);
     if(d<best){best=d;hit=j}
   }
   if(hit>=0)release(hit)
 });
 $('seaBells').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>release(j));
 window.addEventListener('resize',()=>{if(active)sample()});
 const status=()=>({voiceReady:!!buffer&&!!songs,voiceCue:cue,linesPlaying:[...talking].filter(t=>t.src).length,active,auto,hold,clock,index,local,next,done,paused,marks:[...marks],pos:cam.position.toArray(),rot:cam.rotation.toArray().slice(0,3),fov:cam.fov,phase:pocket.phase,fish:fishPhase,gates:currentGates.size,mode,whales:leviathans.filter(w=>w.visible).length,divers:events.divers});
 return {get active(){return active},get isolated(){return !!(active&&archive)},tick,key,begin,leave,release,routeData,status,sample,words,sing}
})();

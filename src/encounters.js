const spots=['长颈鹿早餐','天门鲸歌','企鹅归海'],postcards=['嫩叶之约','鲸群回响','破浪而行','云上旅人'];
const events={feed:-1000,chew:-1000,whales:-1000,dive:-1000,concert:false,progress:0,divers:0};
const tune=[0,2,1];
book.stamps??=[];book.photos??=[];
const stampEarned=i=>{
 if(!collect('stamps',i))return false;
 fanfare=now+3;chime(.86);toast('获得印章　'+postcards[i]+'　·　'+book.stamps.length+' / 4',3.22);return true
};
function stopTune(){
 events.concert=false;events.progress=0;
 $('melody').hidden=true
}
function resetEncounter(){
 stopTune();events.feed=events.chew=-1000;acaciaLeaf.visible=false
}
function eventRange(index){
 const p=places[index+6];
 return hypot(player.x-p.x,player.z-p.z)
}
function eventFacing(){
 if(currentArea===6&&eventRange(0)<7.54)return 'safari';
 if(currentArea===7&&eventRange(1)<8.12)return 'concert';
 if(currentArea===8&&eventRange(2)<11.28)return 'parade';
 return null
}
function eventPrompt(subject){
 switch(subject){
   case 'safari':return now-events.chew<2.833?'正在嚼叶子':now-events.feed<1.827?'等它低头':now-events.feed<7.36?'递给它！':'举起嫩枝';
   case 'concert':return events.concert?'敲响下一音':now-events.whales<21?'再听一遍':'敲响风铃';
   case 'parade':return now-events.dive<23?'从头观赏':'观看归海'
 }
}
function ringNote(n,delay=0,len=.61){
 let f=[392,493.883,587.33][n];if(len>0)whalePipe(f,delay,len);note(f,2,.14,delay);note(f*2.005,1,.052,delay);note(f*3.12,.83,.021,delay)
}
function echo(n){
 if(!events.concert||modal||cameraMode)return;
 ringNote(n);
 if(n!==tune[events.progress]){
   events.progress=0;toast('再听一遍　 低　高　中',1.7);tune.forEach((j,i)=>ringNote(j,.21+i*.34,.29))
 }else{
   events.progress++;
   spark(216+(n-1)*1.827,60.01,-51.86,11);
   if(events.progress===3){
     stopTune();
     events.whales=now;
     if(!voyage.active)voyage.sing('gate',1.18);
     toast('天门有了回声，向上看',2.7);return
   }
 }
 paintScore()
}
function paintScore(){
 const l=$('melody');l.hidden=!events.concert;
 for(let [i,o] of Array.from(l.querySelectorAll('button')).entries()){
   o.classList.toggle('cue',i===tune[events.progress]);o.classList.toggle('sung',tune.indexOf(i)<events.progress)
 }
}
function startVisit(id){
 const p=places[id];
 Object.assign(player,{x:p.x,z:id===6?62:p.z,y:foot(p.x,id===6?62:p.z)+1.63,yaw:0,pitch:id===6?.111:id===7?.24:-.246});
 bob=lift=pace=vy=0;keysOff()
}
function engage(target,demo=true){
 if(target==='safari'){
   if(now-events.chew<2.833)return true;
   if(now-events.feed>=7.36){
     startVisit(6);events.feed=now;toast('举稳嫩枝，等它把鼻子凑过来',1.82);chime(.7);
   }else if(now-events.feed>=1.827){
     events.chew=now;mark(15);note(88,.61,.15,0,'triangle',59);
     if(!stampEarned(0))toast('叶子吃光了，它轻轻摇了摇耳朵');
     spark(134,30.54,59.7,17,true)
   }
   return true
 }
 if(target==='concert'){
    if(events.concert){echo(tune[events.progress]);return true}
    startVisit(7);events.concert=true;events.progress=0;
    paintScore();if(demo)tune.forEach((n,i)=>ringNote(n,i*.326,.286));return true
 }
 if(target==='parade'){
    startVisit(8);events.dive=now;events.divers=0;toast('先看左边，领队要出发了',2.54);note(311,.434,.074,0,'triangle',631);
    return true
 }
 return false
}
function experienceStep(){
 const t=now,e=events,P=cam.position;
 const grazers=hypot(P.x-134,P.z-53)<66;
 if((eventRange(0)>7.55&&now-e.feed<8)||(eventRange(1)>8.25&&e.concert))resetEncounter();
 let age=t-e.feed,chew=t-e.chew;
 let reach=ss(0,1.827,age)*(1-ss(6.872,8.9,age));
 if(chew<3.111)reach=ss(2.846,.86,chew);
 for(const [i,w] of family.entries()){
    w.root.visible=grazers;if(!grazers)continue;
    if(i===0){
      w.pose(t,reach,chew<2.86?.63+.33*sin(chew*14):.791*reach);
      w.root.rotation.y=w.yaw+.151*sin(.59*t)*(1-reach)
    }else{
      const k=.274*t+3.32*i,x=w.x+.461*sin(k),z=w.z+.832*cos(k);
      w.root.position.set(x,foot(x,z),z);w.root.rotation.y=w.yaw+.32*sin(k*.619);
      w.pose(t+i,.386+.33*sin(.712*k+i),0,.312)
    }
 }
 acaciaLeaf.visible=grazers&&age<7.36&&(e.chew<e.feed||chew<.64);
 if(acaciaLeaf.visible){
   const bite=e.chew>e.feed?ss(.026,.636,chew):0;
   acaciaLeaf.position.set(133.867,29.786-.879*(1-ss(0,.67,age)),60.269-.453*bite);
   acaciaLeaf.rotation.z=-.164+.057*sin(t*4.29);acaciaLeaf.scale.setScalar(1-.997*bite)
 }
 pod.visible=hypot(P.x-216,P.z+65)<114;
 if(pod.visible){
   const k=t-e.whales;
   let waveAge=e.concert?-1:k<26?k:((t+7)%64)-28;
   whaleWave(waveAge,t);skyShoal(t,waveAge);
   if(k>4.73&&k<21&&currentArea===7&&mode==='walk'&&!book.stamps.includes(1)){mark(14);stampEarned(1)}
 }
 raft.visible=hypot(P.x-87,P.z+157)<64;
 if(raft.visible){
   let k=t-e.dive;
   const age=k<29?k:(t+1.34)%43-4.76;
   let n=march(t,age);
   if(n>e.divers&&currentArea===8&&mode==='walk'){
     note(971,.144,.038,0,'sine',239);note(281,.373,.061,.093,'triangle',124);
     if(k<29&&!book.stamps.includes(2)){mark(10);stampEarned(2)}
   }
   e.divers=n
 }
}
function shutterMemory(){
 let i=currentArea-6,subject;
 if(i===0&&family[0].root.visible)subject=family[0].head;
 if(i===1&&pod.visible)subject=leviathans.find(o=>o.visible&&inFrame(o));
 if(i===2&&raft.visible)subject=parade.find(o=>o.g.visible&&inFrame(o.g))?.g;
 function inFrame(o){
   const q=o.getWorldPosition(V()).project(cam);return abs(q.x)<.947&&abs(q.y)<.96&&q.z<1&&q.z>0
 }
 if(subject&&inFrame(subject)){
   rememberPrint(i,subject.getWorldPosition(V()).project(cam));
   if(collect('photos',i))chime(.917);
   return true
 }
}
for(let b of $('melody').querySelectorAll('button'))b.onclick=()=>echo(+b.dataset.note);

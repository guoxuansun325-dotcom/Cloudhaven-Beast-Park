// Field journal, live illustrated map, contextual travel and input.
function areaFlash(id){if(now>2.6&&noticeUntil<now&&$('arrival').hidden)arrive(id)}
function label(id,s){if($(id).textContent!==s)$(id).textContent=s}
const portraits=new Map();
function portrait(i){
 if(portraits.has(i))return portraits.get(i);
 if(i>=newIndex){const pic=animalStudy(i);portraits.set(i,pic);return pic}
 const a=animals.find(a=>a.i===i);
 const s=new T.Scene(), lens=new T.PerspectiveCamera(34,1.45,.05,100);
 let hero=(i===14?cloudWhale:i===15?family[0].root:i>=16?felineAt(i).root:a.root).clone();hero.visible=true;
 if(i>=16){
   const model=felineAt(i),head=hero.children[model.root.children.indexOf(model.head)];
   head.rotation.set(-.16,.23,-.061);head.position.set(0,model.profile.y,.129);
   for(const name of ['calling','tongue']){const o=hero.getObjectByName(name);if(o)o.visible=false}
   const toy=hero.getObjectByName('play-prop');if(toy)toy.visible=false;
   for(let [j,arm] of model.paws.entries()){
     const limb=hero.children[model.root.children.indexOf(arm)];
     limb.rotation.set(0,0,0);limb.position.copy(model.pawRest[j])
   }
   hero.traverse(o=>{
     if(o.material===kittenFur)o.visible=true;
     if(o.material?.uniforms?.closure){
       o.material=o.material.clone();
       o.material.uniforms.closure.value=.091;o.material.uniforms.shade.value=1
     }
   });
   head.children[model.head.children.indexOf(model.lick)].visible=false
 }
 if(a?.eye){
   const head=hero.children[a.root.children.indexOf(a.head||a.body)],parent=a.head||a.body;
   if(head){const pair=head.children[parent.children.indexOf(a.eye.pair)],lid=head.children[parent.children.indexOf(a.eye.eyelid)];pair.visible=true;pair.scale.y=1;lid.visible=false}
 }
 hero.position.set(0,0,0);hero.scale.setScalar(1);hero.rotation.set(0,i===14?1.252:-.365,0);s.add(hero);
 let h=i===14?0:i===9?-.03:i===0?1.961:i===3?2:i===13?2:i===8?1.026:.948;
 let d=[6.49,3.67,4.28,7.34,3.85,2.62,3.61,4.09,3.89,3.7,3.33,3.83,3.47,9.62,10.37,9.36,2.627][i];
 h=[1.69,1,.99,1.79,.817,.55,.751,1.075,.95,-.28,.766,1,.892,1.79,.0,2.57,.624][i];
 if(i>=16){d=[2.197,2.922,2.694,2.564,2.891][i-16];h=felineAt(i).profile.y*.831}
 lens.position.set(0,h+.176*d,d);lens.lookAt(0,h,0);
 s.background=C(places[guide[i][4]].hue).lerp(C(0xfff4ce),.42);
 const light=new T.DirectionalLight(0xffecd1,2.72);light.position.set(-4,6,3);
 s.add(new T.HemisphereLight(0xfff4f2,0xf4d8c9,1.94),light);
 const rt=new T.WebGLRenderTarget(290,200,{colorSpace:T.SRGBColorSpace,samples:2});
 renderer.setRenderTarget(rt);renderer.render(s,lens);
 const pix=new Uint8Array(290*200*4);renderer.readRenderTargetPixels(rt,0,0,290,200,pix);renderer.setRenderTarget(null);rt.dispose();
 const img=document.createElement('canvas');img.width=290;img.height=200;
 const c=img.getContext('2d'),im=c.createImageData(290,200);
 for(let j=0;j<200;j++)im.data.set(pix.subarray((199-j)*1160,(200-j)*1160),j*1160);
 c.putImageData(im,0,0);const src=img.toDataURL('image/jpeg',.91);portraits.set(i,src);return src
}

function visit(i){
 turnLeaf();closeModal();teleport(i);noticeUntil=0;arrive(i);chime(.81)
}
// Look for an unobstructed, walkable viewing point beside the selected animal.
function findAnimal(i){
  if(i>=newIndex){locateResident(i);return}
  if(i>=16){
    visit(9);const cat=felineAt(i),p=player;guidedSubject=cat;
    p.x=cat.x;p.z=cat.z+(cam.aspect<.7?2.21:1.998);
    p.y=foot(p.x,p.z)+1.63;p.yaw=0;p.pitch=Math.atan2(teaHouse.y+cat.level-p.y-.079,p.z-cat.z-.171);
    step(0);toast(cat.name+'　·　'+cat.profile.breed+'　　Q '+cat.profile.game);draw();return
  }
  if(i===15){visit(6);return}
  if(i===14){closeModal();if(mode!=='fly')mount();else if(!flyingAuto)pilot();toast('沿着金环巡游，在樱树上空听鲸歌',4);return}
  const subjects=animals.filter(a=>a.i===i);
  if(!subjects.length)return;
  if(i===3)subjects.unshift(subjects.splice(1,1)[0]);
  const d=i===13?9.29:i===3?4.76:i===0?3.41:3.27;
  let pos=null,a=null,best=Infinity;
  // A floating animal may be above an obstacle. Test sight lines from the
  // entire shore, including its other group members, before choosing a perch.
  for(let [rank,actor] of subjects.entries())for(let j=0;j<90;j++){
    const az=actor.a+(j%2?1:-1)*Math.ceil(j/2)*TAU/22;
    const dist=d*[1,1.158,.82,.682,1.23][floor(j/22)];
    const x=actor.x+dist*sin(az),z=actor.z+dist*cos(az),h=foot(x,z);
    if(solid(x,z)||abs(h-max(.016,actor.anchor.position.y))>1.692)continue;
    let cost=rank*.933+j*.024;
    for(const o of blocks){
      const k=cl(((o.x-x)*(actor.x-x)+(o.z-z)*(actor.z-z))/(dist*dist));
      let clearance=hypot(x+(actor.x-x)*k-o.x,z+(actor.z-z)*k-o.z)-o.r;
      if(clearance<.277)cost+=k>.927?.914:clearance<0?30:3
    }
    for(const b of animals)if(b!==actor){
      const dx=b.x-x,dz=b.z-z;
      const k=dx*sin(az)+dz*cos(az);
      if(hypot(dx,dz)<1.132)cost+=13;
      if(k<0&&k>-dist&&abs(dx*cos(az)-dz*sin(az))<.69)cost+=8
    }
    if(cost>=best)continue;
    a=actor;best=cost;
    pos={x,z,y:h+1.63,yaw:az,pitch:Math.atan2(max(-.01,a.anchor.position.y)+a.level-h-1.63,dist)}
  }
  if(a===companion&&a)endFollow(false);
  visit(guide[i][4]);
  if(pos){
   Object.assign(player,pos);a.yaw=pos.yaw;guidedSubject=a;
   if(companion){companion.x=pos.x+sin(pos.yaw)*1.73;companion.z=pos.z+cos(pos.yaw)*1.73}
   step(0);
   toast(guide[i][1]+'  ·  '+guide[i][3])
  }
}
let lastFocus;
function closeModal(){
 modal='';$('veil').hidden=true;$('inside').replaceChildren();keysOff();lastFrame=performance.now();
 $('hud').inert=onFront();$('loading').inert=false;
 if(lastFocus?.isConnected&&lastFocus.offsetWidth&&!lastFocus.closest('[inert]'))lastFocus.focus({preventScroll:true})
}
function openModal(section){
 closeWeather();
 if(modal===section){closeModal();return}
 if(!modal)lastFocus=document.activeElement;
 if(document.pointerLockElement)document.exitPointerLock();
 const v=$('veil'),el=$('inside');
 v.dataset.chapter=section;
 modal=section;v.hidden=false;keysOff();el.scrollTop=0;$('arrival').hidden=true;
 $('hud').inert=$('loading').inert=true;
 label('chapter',scrollChapters[section]);
 for(const tab of $('binding').children)tab.setAttribute('aria-current',String(tab.dataset.page===section));
 if(section==='adventures')showExpeditions(el);
 if(section==='map')chartPage(el);
 if(section==='book')fieldBook(el);
 if(section==='help')manual(el);
 $('binding').querySelector('[aria-current=true]').focus({preventScroll:true});
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)el.animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:290,easing:'ease-out'});
 el.querySelectorAll('[data-creature]').forEach(b=>b.onclick=()=>findAnimal(+b.dataset.creature));
 el.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>visit(+b.dataset.id));
}
function updateHUD(){
 $('compass').firstElementChild.style.transform=`rotate(${player.yaw}rad)`;
 const fly=mode==='fly',fish=mode==='fish',a=facing,friend=a&&!a.kitten&&typeof a!=='string'&&a.i!==13;
 const ferry=mode==='balloon';
 const show=!!a||fly||fish||ferry,showId=['safari','concert','parade'].indexOf(a);
 $('hud').hidden=clean;$('sight').classList.toggle('active',!!a);$('sight').hidden=fish||fly||ferry;
 $('action').hidden=!show;$('action').classList.toggle('catAction',!!a?.kitten);$('follow').hidden=!ferry&&!friend&&!fish&&!a?.kitten;$('status').hidden=!fly&&!ferry;
 $('panel').hidden=!fish;$('toast').classList.toggle('show',noticeUntil>now);
 if(show){
    label('name',a==='lushu'?'鹿蜀 · 杻阳泽':ferry?places[balloon.station].name:showId>=0?spots[showId]:fly?'琥珀翼龙':fish?'星落湖':a==='wish'?'祈愿树':a==='fish'?'星落湖':a.kitten?a.name+' · '+a.profile.breed:guide[a.i][1]);
    label('verb',a==='lushu'?(now-songStart<8.85?'鹿蜀在回应你':'轻唤鹿蜀'):ferry?'在此下船':showId>=0?eventPrompt(a):fly?'就近降落':fish?({wait:'等待咬钩',bite:'马上提竿！',pull:'收线',miss:'重新抛竿',catch:'放流再钓'}[fishPhase]):a==='wish'?'许愿':a==='fish'?'抛竿钓鱼':a.kitten&&now-a.meal<2.28?'正在吃鱼干':guide[a.i][3]);
    $('follow').lastElementChild.textContent=ferry?'唤青龙':fish?'收竿':a?.kitten?a.profile.game:a===companion?'告别':'同行';
 }
 $('sun').classList.toggle('isNight',!!nightMode);$('ride').hidden=fish||ferry;$('airship').hidden=fish||fly;
 label('airText',ferry?'下船':'热气球');
 if(ferry)label('status','云海航线　'+balloon.view.size+'/3　·　'+Math.round(cam.position.y)+' m');$('lock').hidden=fish||touch;
 $('ride').lastElementChild.textContent=fly?'降落':'骑龙';
 $('sun').lastElementChild.textContent=nightMode?'天亮':'入夜';
 label('lock',document.pointerLockElement?'Esc 释放':'锁定鼠标');
 $('endFriend').hidden=!companion;
 if(companion)label('endFriend','告别'+guide[companion.i][1]);
 label('counter',book.seen.length+'/'+guide.length);
 if(ferry&&balloon.vale||fly&&route===valeOrbit)label('status','杻阳环游　·　'+Math.round(cam.position.y)+' m');
 else if(fly)label('status',route===airLoop?(flyingAuto?'群岛巡游':'自由飞行')+'　·　'+Math.round(ridePos.y)+' m':(flyingAuto?'巡游':'自由飞行')+'  ·  金环 '+currentGates.size+'/8  ·  '+Math.round(ridePos.y)+' m');
 if(fish){
   label('lineText',({wait:'看浮漂，等它下沉…',bite:'咬钩了！ 现在提竿',pull:'进入金色区域时收线   '+hookProgress+' / 2',miss:'小鱼溜走了，换个落点试试',catch:'钓到了 '+fishNames[fishId]+'  ·  '+catchSize+' cm'})[fishPhase]);
   $('track').hidden=fishPhase!=='pull';$('cursor').style.left=meter*100+'%';
 }
 label('tips',ferry?'拖动环顾　 W 加速　 S 慢行　 E 下船':fly?(flyingAuto?'F 自由驾驶　 W 加速　 S 减速　 E 降落':'W 加速　 S 悬停　 空格 上升　 Shift 下降　 F 自动巡游'):fish?'E 提竿 / 收线　 Esc 结束':'WASD 移动　 拖动环顾　 G 相机　 H 指南');
 $('jump').hidden=fish||ferry;$('joystick').hidden=fish||ferry;
 $('lower').hidden=$('flySwitch').hidden=!fly;
 label('jump',fly?'上升':'跳跃');label('flySwitch',flyingAuto?'驾驶':'巡游')
}
function snapshot(){
 if(!window.__ready)return;
 const budget=touch?4377600:8294400,limit=min(touch?3096:4096,renderer.capabilities.maxTextureSize);
 const old=renderer.getPixelRatio(),factor=min(limit/max(innerWidth,innerHeight),sqrt(budget/(innerWidth*innerHeight)));
 savingPhoto=true;renderSize(factor);draw();
 const printed=!clayMode&&!take&&shutterMemory();
 const link=document.createElement('a');link.href=screen.toDataURL('image/jpeg',.97);link.download=(clayMode?'云栖白模-':'云栖奇兽园-')+(inSky()?'噬元兽空间':mode==='fly'?'云上巡游':places[currentArea]?.name||'纪念照')+'.jpg';link.click();
 savingPhoto=false;renderSize(old);draw();
 if(cameraMode)label('shutter','已保存 · 再拍');else toast(printed?'拍到了！明信片已更新　·　按 K 查看':'已拍下这片风景')
}
function silence(){
 muted=!muted;
 if(!muted)startSound();
 if(ctx)master.gain.setTargetAtTime(muted?0:.34,ctx.currentTime,.05);
 $('audio').classList.toggle('muted',muted);$('audio').setAttribute('aria-pressed',String(!muted));
 toast(muted?'声音已关闭':'风铃和鸟鸣已开启',1.43)
}
function lock(){
 if(document.pointerLockElement)document.exitPointerLock();
 else if(screen.requestPointerLock){try{screen.requestPointerLock()?.catch(()=>toast('可以按住鼠标拖动环顾'))}catch{toast('按住鼠标拖动环顾')}}
}
$('airship').onclick=liftOff;$('expeditions').onclick=()=>openModal('adventures');
$('compass').onclick=$('map').onclick=()=>openModal('map');
$('help').onclick=()=>openModal('help');$('book').onclick=()=>openModal('book');
$('close').onclick=closeModal;$('veil').onclick=e=>{if(e.target===$('veil'))closeModal()};
$('ride').onclick=mount;$('lock').onclick=lock;$('audio').onclick=silence;$('sun').onclick=toggleNight;
$('photo').onclick=toggleCamera;
$('quality').onclick=setQuality;showQuality();
$('shutter').onclick=snapshot;$('camExit').onclick=toggleCamera;
for(const k of ['zoom','iris','ev','focus'])$(k).oninput=adjustLens;
screen.addEventListener('wheel',e=>{
 if(cameraMode){e.preventDefault();$('zoom').value=camZoom*Math.exp(-e.deltaY*.001);adjustLens()}
},{passive:false});
$('act').onclick=()=>act();$('endFriend').onclick=()=>endFollow();
$('follow').onclick=()=>mode==='balloon'?beckon():mode==='fish'?quitFishing():facing?.kitten?catAction(facing):befriend(facing);
$('flySwitch').onclick=pilot;
if(touch)document.body.classList.add('touch');
let dragging=null;
addEventListener('pointerdown',startSound,{passive:true});
screen.addEventListener('pointerdown',e=>{
 if(modal||e.button!==0)return;
 if(document.pointerLockElement){if(mode!=='fly')act();return}
 screen.setPointerCapture(e.pointerId);dragging={id:e.pointerId,x:e.clientX,y:e.clientY,move:0}
});
screen.addEventListener('pointermove',e=>{
 if(document.pointerLockElement){aim(e.movementX*.00232,e.movementY*.00232);return}
 if(dragging&&dragging.id===e.pointerId){
   let dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;
   dragging.x=e.clientX;dragging.y=e.clientY;dragging.move+=hypot(dx,dy);
   // Screen deltas share the pointer-lock convention: right/down are positive.
   const f=e.pointerType==='touch'?.0052:.00352;
   if(cameraMode)turnCamera(-dx*f,-dy*f);else aim(dx*f,dy*f)
 }
});
screen.addEventListener('pointerup',e=>{if(dragging?.id===e.pointerId&&dragging.move<=6)(cameraMode?focusAt:directInteract)(e.clientX,e.clientY);dragging=null});
screen.addEventListener('pointercancel',()=>dragging=null);
const pad=$('joystick');
function joy(e){
 let b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,d=max(hypot(x,y),b.width*.34);
 joypad.x=x/d;joypad.y=y/d;$('nub').style.transform='translate('+x/d*b.width*.32+'px,'+y/d*b.width*.32+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joy(e)};
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))joy(e)};
pad.onlostpointercapture=()=>{joypad.x=joypad.y=0;$('nub').style.transform=''};
for(const [id,key] of [['jump','Space'],['lower','ShiftLeft']]){
 const b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[key]=true;if(mode==='walk')jump();else if(flyingAuto)pilot()};b.onlostpointercapture=()=>keys[key]=false
}
addEventListener('blur',()=>{keysOff();dragging=null});
addEventListener('keydown',e=>{
 const k=e.code;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(k==='Tab'&&modal){
   const seq=[...$('veil').querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetWidth);
   if(!seq.includes(document.activeElement)||document.activeElement===seq[e.shiftKey?0:seq.length-1]){
      e.preventDefault();seq[e.shiftKey?seq.length-1:0].focus()
   }
   return
 }
 if(!window.__ready)return;
 if(voyage.active){
   if(k==='Tab'||(k==='Enter'&&document.activeElement.tagName==='BUTTON'&&document.activeElement.offsetWidth))return;
   e.preventDefault();if(!e.repeat)voyage.key(k);return
 }
 if(onFront()&&!modal){
   if(document.activeElement.tagName==='BUTTON'&&(k==='Enter'||k==='Space'))return;
   if(k==='Enter'||k==='Space'){e.preventDefault();$('enter').click()}
   else if(k==='KeyM'||k==='KeyK'||k==='KeyH'||k==='KeyB')openModal(({KeyM:'map',KeyK:'adventures',KeyH:'help',KeyB:'book'})[k]);
   return
 }
 if(k.startsWith('Arrow')||k==='Space'&&e.target.tagName!=='BUTTON')e.preventDefault();
 if(cameraMode){
   if(k==='KeyG'||k==='Escape')toggleCamera();
   else if(k==='KeyJ'&&!e.repeat&&!take)scenicLens();
   else if(k==='KeyV'&&!e.repeat)printMode(!clayMode);
   else if(k==='KeyC'||(k==='Enter'&&e.target.tagName!=='BUTTON')) {e.preventDefault();snapshot()}
   else if(k.startsWith('Arrow'))turnCamera(k==='ArrowLeft'?.047:k==='ArrowRight'?-.047:0,k==='ArrowUp'?.04:k==='ArrowDown'?-.04:0);
   return
 }
 if(e.repeat||!window.__ready)return;
 startSound();
 if(pocket.phase){
   if(pocket.phase==='inside'){
     keys[k]=true;
     if(k==='KeyE'||k==='Escape')homeward();
     if(k==='KeyG')toggleCamera();if(k==='KeyC')snapshot();
     if(k==='KeyV')silence();if(k==='KeyU')setQuality();if(k==='KeyP')lock()
   }
   return
 }
 if(k==='Escape'){
   if(events.concert&&!modal){stopTune();return}
   if(!$("forecasts").hidden)closeWeather();else if(modal)closeModal();else if(mode==='fish')quitFishing();else if(mode==='fly')land();else if(mode==='balloon')stepOff();
   return
 }
 if(k==='KeyK'){openModal('adventures');return}
 if(k==='KeyM'||k==='KeyB'||k==='KeyH'){openModal(({KeyM:'map',KeyB:'book',KeyH:'help'})[k]);return}
 if(modal)return;
 if(k==='KeyL'&&mode!=='fish'&&mode!=='fly'){liftOff();return}
 if(k==='KeyG'){closeWeather();toggleCamera();return}
 if(events.concert&&/^Digit[123]$/.test(k)){echo(+k.slice(-1)-1);return}
 if(k==='KeyT'){if(automaticWeather)newWeather(0);else if(weatherIndex===forecasts.length-1)autoWeather();else newWeather(weatherIndex+1);return}
 if(k==='KeyU'){setQuality();return}
 keys[k]=true;
 if(k==='KeyE')act();
 if(k==='Space')jump();
 if(k==='KeyQ'){if(mode==='balloon')beckon();else if(mode==='fish')quitFishing();else if(facing?.kitten)catAction(facing);else if(facing&&typeof facing!=='string')befriend(facing);else endFollow()}
 if(k==='KeyR'&&mode!=='fish')mount();
 if(k==='KeyY'&&!pocket.phase){visit(10);return}if(k==='KeyF')pilot();if(k==='KeyP')lock();if(k==='KeyN')toggleNight();if(k==='KeyV')silence();if(k==='KeyC')snapshot()
});
addEventListener('keyup',e=>keys[e.code]=false);
let lastFrame=performance.now();
function step(dt){
 now+=dt;
 const p=player;
 aim(((+!!keys.ArrowRight)-(+!!keys.ArrowLeft))*1.721*dt,((+!!keys.ArrowDown)-(+!!keys.ArrowUp))*1.288*dt);
 if(pocket.phase){pocketStep(dt);return}
 if(mode==='walk')walk(dt);else if(mode==='fly')flight(dt);else if(mode==='balloon')floatTour(dt);else fishing(dt);
 const shadeWorld=ss(-7,-23,cam.position.z)*ss(-3,-26,cam.position.x);
 night=lerp(night,max(nightMode,shadeWorld*.81),fixed?1:1-exp(-dt*1.84));
 animalsStep(now,dt,cam.position.x,cam.position.z,mode==='walk');
 ticker.forEach(f=>f(now,dt));catsStep(dt);experienceStep();changeWeather(dt);detailsFrame(now,dt);presentStep();burstStep();lighting();
 fieldFrame(now,dt);facing=mode==='walk'?nearest():null;
 audioFrame(dt,pace>.41);updateHUD()
}
function loop(tm){
 let dt=cl((tm-lastFrame)*.001,0,.072);lastFrame=tm;
 if(!modal&&!cameraMode&&!document.hidden&&!onFront()){
   if(voyage.active)voyage.tick(dt);
   else {step(dt);draw()}
 }
 if(!fixed)requestAnimationFrame(loop);
}
function status(){
 return {cat:facing?.kitten?facing.index:-1,fold:pocket.phase,opening:pocket.gape,station:balloon.station,viewed:balloon.view.size,course:route===valeOrbit?'vale':route===airLoop?'sky':'home',event:{...events},weather:climateReport(),mode,currentArea,book,modal,x:player.x,z:player.z,y:cam.position.y,phase:fishPhase,progress:hookProgress,meter,ref:facing?.kitten?'kitten':facing?.kind||facing,night:night.toFixed(2),follow:companion?.i,auto:flyingAuto,rings:currentGates.size,...drawReport}
}
function launch(){
 installSeasideViews();
 const arrival=Number(params.get('area'));
 teleport(Number.isInteger(arrival)&&places[arrival]?arrival:0);
 if(params.has('bridge'))bridgeStart(+params.get('bridge'));
 if(params.has('flight')){mount();rideDist=+params.get('flight');flightAge=4;player.yaw=-.1;for(let j=0;j<80;j++)flight(.012)}
 if(params.has('fish'))castLine();
 if(params.has('angle'))player.yaw=+params.get('angle');
 if(params.has('pitch'))player.pitch=+params.get('pitch');
 if(mode==='walk'&&area(player.x,player.z)===3)night=max(.81,night);
 step(0);
 if(params.has('balloon')){liftOff();floatTour(0);lighting()}
 const encounter=Number(params.get('encounter'));
 if(Number.isInteger(encounter)&&encounter>=newIndex&&encounter<=loonIndex)findAnimal(encounter);
 draw();
 if(take)developShot();else if(params.has('scenic')&&mode==='walk'&&!clean){
   toggleCamera();
   const shot=camSaved.views.findIndex(v=>v[0]===params.get('scenic'));
   if(shot>=0)camSaved.spot=shot;
   scenicLens()
 }
 if(!location.search||params.has('cover'))openFolio();else $('loading').hidden=true;
 window.__ready=true;lastFrame=performance.now();
 window.__test={state:status};
 if(params.has('test'))Object.assign(window.__test,{voyage,filmSize:()=>renderSize(1),visit,findAnimal,animalStudy,fieldPose:()=>{
   const a=facing?.native?facing.rig:cloudWarden;
   return [availableViews(),[now,...a.root.matrixWorld.elements,...a.head.matrixWorld.elements]];
 },fieldStill:(view,k)=>{
   toggleCamera();camSaved.views[k]=view;camSaved.spot=k;scenicLens();
   const jpg=renderer.domElement.toDataURL('image/jpeg',.961),meta=[...cam.position.toArray(),...cam.quaternion.toArray(),cam.fov,...lensSettings.value.toArray(),...sun.position.toArray(),sun.intensity,...sun.color.toArray(),daylight.intensity,night,now];
   toggleCamera();return [jpg,meta]
 },fieldPhoto:(offset=0)=>{toggleCamera();camSaved.spot=offset;const tag=camSaved.views[offset]?.[0];scenicLens();const jpg=renderer.domElement.toDataURL('image/jpeg',.961);toggleCamera();return [tag,jpg]},ecology:()=>({variety,roster:homeRoster,warden:{visible:dragonEscort.visible,call:now-lastSummon},facing:facing?.i,home:residents.map(a=>[a.i,a.kind,a.home,a.X,a.Z,area(a.X,a.Z),a.anchor.visible,solid(a.X,a.Z),a.joy]),rows:wildCatalogue.map(a=>[a.i,a.name,a.home,a.kind,guide[a.i][3],guide[a.i][2],a.tint])}),angles:()=>[cam.rotation.y,cam.rotation.x],
   capture:(o={})=>{
     clayMode=!!o.clay;
     if(o.advance){for(let j=0;j<o.advance;j++)step(1/60)}
     if(o.pose){
       const [x,y,z,yaw,pitch]=o.pose;
       Object.assign(player,{x,z,y:foot(x,z)+y,yaw,pitch});step(0)
     }
     if(o.look)cam.rotation.set(...o.look,'YXZ');
     if(o.eye)cam.position.set(...o.eye);
     if(o.point)cam.lookAt(...o.point);
     if(!inSky()){lighting();detailsFrame(now,0);}
     if(o.zoom)camZoom=o.zoom;
     if(o.lens)lensSettings.value.set(...o.lens);
     renderSize(o.scale||1);draw();return screen.toDataURL('image/jpeg',.963).split(',')[1]
   },
   routes:()=>skyways.map(b=>({from:b.from,to:b.to,len:b.len,ax:b.ax,az:b.az,bx:b.bx,bz:b.bz,blocked:Array.from({length:101},(_,i)=>i/100).filter(d=>solid(b.ax+b.u*b.len*d,b.az+b.v*b.len*d))})),
   kittens:()=>cats.map(c=>({id:c.i,x:c.x,z:c.z,name:c.name,breed:c.profile.breed,height:c.level,size:c.s,playing:playing(c),prop:c.prop.visible,paws:c.paws.map(o=>o.rotation.x)})),survey:()=>animals.map(a=>({id:a.i,x:a.x,y:a.anchor.position.y+a.level,z:a.z})),
   step:seconds=>{for(let i=0;i<seconds*60;i++)step(1/60);draw()},act,pose:(x,z,yaw,pitch)=>{player.x=x;player.z=z;player.yaw=yaw;player.pitch=pitch;player.y=foot(x,z)+1.63;step(0);draw()}});
 if(!fixed)requestAnimationFrame(loop)
}
Promise.all(pending).then(launch).catch(e=>{console.error(e);$('loading').textContent='园区加载失败，请用开启了硬件加速的 Chrome 或 Edge 打开。'});

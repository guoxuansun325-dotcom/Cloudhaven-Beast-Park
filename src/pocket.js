// Fold both ends of the visit through the exact world-space muzzle of the same animal.
const pocket={phase:'',clock:0,gape:0,pan:0,transit:0,starTime:0,veil:0,root:null};
const horizonPoint=V(0,10,0);
const inSky=()=>pocket.phase==='inside'||pocket.phase==='home';
function swallow(){
 const p=pocket;
 p.origin={...player};p.initial=cam.position.clone();p.look=cam.quaternion.clone();
 p.phase='in';p.clock=0;p.gape=0;p.veil=0;mode='fold';facing=null;
 closeWeather();keysOff();noticeUntil=0;
 document.body.classList.add('folding');
 if(!p.root)p.root=makeCosmos();
 note(392,1.24,.16,.78,'sine',49);note(146,2.24,.26,1.11,'triangle',42,.41);note(61,1.42,.224,1.82,'sine',212,.34)
}
function setUniverse(){
 const p=pocket;
 p.phase='inside';p.clock=0;p.gape=0;p.starTime=0;p.nextSound=0;p.veil=1;p.transit=0;
 keysOff();mode='astral';Object.assign(player,{x:0,y:3.86,z:51,yaw:0,pitch:.039});
 cam.position.set(0,3.86,51);cam.rotation.set(player.pitch,0,0,'YXZ');
 document.body.classList.remove('folding');document.body.classList.add('astral');
 label('location','噬元兽空间');$('hud').hidden=clean;
 note(82,4,.23,0,'sine',110,.8);chime(.498);
 toast('你被一只猫吞进了星海。靠近中央黑洞就能回去。',5.13)
}
function homeward(){
 if(pocket.phase!=='inside')return;
 const p=pocket;p.phase='home';p.clock=0;p.face=cam.quaternion.clone();p.depart=cam.position.clone();
 p.dest=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(p.depart,horizonPoint,V(0,1,0)));
 p.duration=cl(p.depart.distanceTo(horizonPoint)/14,1.67,6.89);
 keysOff();noticeUntil=0;note(110,2.84,.164,0,'sine',44,.77)
}
function emerge(){
 const p=pocket;
 p.phase='out';p.clock=0;p.gape=1;p.veil=1;p.transit=0;mode='fold';
 keysOff();Object.assign(player,p.origin);
 document.body.classList.remove('astral');document.body.classList.add('folding');
 note(124,1.23,.14,0,'triangle',487);note(820,.54,.13,1.53,'sine',365)
}
function passage(dt){
 const p=pocket,enter=p.phase==='in',t=p.clock;
 const u=enter?t:max(0,2.74-t*1.17);
 p.gape=ss(1.18,1.91,u);p.veil=ss(2.566,2.74,u);p.transit=ss(1.96,2.75,u);
 catsStep(dt);
 const at=maw.getWorldPosition(V()),v=V(sin(duskCat.angle),.123,cos(duskCat.angle)).normalize();
 const d=lerp(cam.aspect<.8?1.41:1.135,.058,ss(1.784,2.74,u)),eye=at.clone().addScaledVector(v,d);
 const n=ss(.019,1.076,u);
 cam.position.lerpVectors(p.initial,eye,n);
 const face=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,at,V(0,1,0)));
 cam.quaternion.copy(p.look).slerp(face,ss(0,1.031,u));
 if(enter&&t>=2.74)setUniverse();
 else if(!enter&&t>=2.39){
   p.phase='';p.gape=p.transit=p.veil=0;keysOff();mode='walk';maw.visible=false;
   duskCat.meal=now-1.39;newestMeal=null;cam.position.copy(p.initial);cam.quaternion.copy(p.look);
   document.body.classList.remove('folding');$('hud').hidden=clean;label('location','喵喵区');
   book.returns=(book.returns||0)+1;save();chime(1.14);
   toast('小满打了个嗝。你从它嘴里出来了。　✦ '+book.returns,4);
   spark(duskCat.x,teaHouse.y+1.14,duskCat.z,27,true)
 }
}
function pocketStep(dt){
 const p=pocket;p.clock+=dt;
 if(!inSky()){
   passage(dt);lighting();
   if(!p.phase){walk(0);facing=nearest();updateHUD()}
   else if(!inSky())$('hud').hidden=true;
   return
 }
 p.starTime+=dt;const t=p.clock,pos=cam.position;
 if(p.phase==='inside'){
   p.veil=1-ss(0,.61,t);p.transit=(1-ss(0,.84,t))*.65;
   const f=(+!!keys.KeyW)-(+!!keys.KeyS)-joypad.y,r=(+!!keys.KeyD)-(+!!keys.KeyA)+joypad.x;
   const lift=(+!!keys.Space)-(+!!keys.ShiftLeft||+!!keys.ShiftRight),a=player.yaw;
   const stride=dt*10.7/max(1,hypot(f,r));
   player.x+=stride*(r*cos(a)-f*sin(a));player.z+=stride*(-r*sin(a)-f*cos(a));
   player.y=cl(player.y+lift*dt*8.1,2.12,56);
   const radius=hypot(player.x,player.z);
   if(radius>143){player.x*=143/radius;player.z*=143/radius}
   pos.set(player.x,player.y+sin(1.08*p.starTime)*.093,player.z);
   if(pos.distanceTo(horizonPoint)<17.15){pos.lerp(horizonPoint,1-exp(-dt*.656));Object.assign(player,{x:pos.x,y:pos.y,z:pos.z})}
   cam.rotation.set(player.pitch,player.yaw,-r*.022,'YXZ');
   const dist=pos.distanceTo(horizonPoint);
   if(dist<11.4)homeward()
 }else{
   const v=ss(.38,p.duration,t);
   pos.lerpVectors(p.depart,horizonPoint,v);cam.quaternion.slerpQuaternions(p.face,p.dest,ss(.02,.78,t));
   p.transit=ss(.19,.941,v);p.veil=ss(.68,.925,v);
   if(v>.94){emerge();passage(0);return}
 }
 const u=p.starTime;
 if(u>p.nextSound){
   p.nextSound=u+3.427;let f=[82.407,110,98,73.416][floor(u/3.427)%4];
   for(let [j,a] of [1,1.5,2,4.01,6].entries())note(a*f,5.57,.111/(1+j*.53),.249*j,'sine',a*f*.998,.71)
 }
 p.root.tick(u);
 $('hud').hidden=clean;$('action').hidden=p.phase!=='inside';$('sight').hidden=true;
 $('jump').hidden=$('lower').hidden=$('joystick').hidden=p.phase!=='inside';
 $('toast').classList.toggle('show',noticeUntil>now);
 label('jump','上浮');label('name','中央黑洞');label('verb','引力牵引');
 label('tips','WASD 漂浮　 空格上浮　 Shift 下潜　 G 取景　 E 返回');
 label('status','黑洞　'+Math.round(max(0,pos.distanceTo(horizonPoint)-8))+' m');
 $('status').hidden=false;
 $('compass').firstElementChild.style.transform='rotate('+player.yaw+'rad)'
}
function drawCosmos(){
 const realm=pocket.root;
 grade.uniforms.useVeil.value=0;sunVis.value=0;
 cam.updateMatrixWorld();realm.sky.position.copy(cam.position);
 renderer.setRenderTarget(mainRT);renderer.render(realm.world,cam);
 drawReport={splats:0,totalSplats:gaussianLayer.count,calls:renderer.info.render.calls,tris:renderer.info.render.triangles};
 if(clayMode)return workprint();
 panel.material=threshold;renderer.setRenderTarget(glowRT);renderer.render(stage,lens);
 panel.material=quality===2||cameraMode||fixed||savingPhoto?grade:walkingGrade;
 renderer.setRenderTarget(null);renderer.render(stage,lens)
}


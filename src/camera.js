// Freeze the actual world, reframe with the same camera, sample surface depth and render the photograph.
const focusRT=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
const pixelUV={value:new T.Vector2(.5,.5)},fPoint=new Uint8Array(4);
const readFocus=new T.ShaderMaterial({uniforms:{depth:{value:mainRT.depthTexture},at:pixelUV},vertexShader:quad,
 fragmentShader:`uniform sampler2D depth;uniform vec2 at;
 void main(){
  float zz=texture2D(depth,at).r;
  float dist=.042/(1.-zz*(1.-.042/490.));
  float n=floor(clamp(100.*dist,1.,9000.));
  gl_FragColor=vec4(floor(n/256.)/255.,mod(n,256.)/255.,0.,1.);
 }`});
function focusAt(x,y){
 pixelUV.value.set(x/innerWidth,1-y/innerHeight);
 renderer.setRenderTarget(focusRT);panel.material=readFocus;renderer.render(stage,lens);
 renderer.readRenderTargetPixels(focusRT,0,0,1,1,fPoint);renderer.setRenderTarget(null);
 const z=(fPoint[0]*256+fPoint[1])*.01;
 $('focus').value=Math.log10(cl(z,.335,77));adjustLens()
}
function adjustLens(){
 const f=10**Number($('focus').value),iris=Number($('iris').value),ev=Number($('ev').value);
 camZoom=+$('zoom').value;fovSet();
 lensSettings.value.set(f,iris,2**ev);
 label('zm',camZoom.toFixed(2)+'×');label('fc',f.toFixed(2)+' m');label('ap',Math.round(iris*100)+'%');label('ex',ev.toFixed(2));
 draw()
}
// Viewpoints are lens + pose only. The player, companions, time and weather stay where they are.
const viewpoints=[
 [['花径晨光',.032,1.281,44.417,0,-.012,1.054,4.173,.095,.056]],
 [['樱树花雨',-.2,1.15,14.914,-.013,.274,1,8.26,.116,.1]],
 [['湖畔温室',-34.56,3.51,2.57,1.975,.066,1.19,16,.153,.017],['水上栈桥',-28.81,1.274,9.292,1.522,.004,1,5.95,.035,0]],
 [['菌林微距',-36.858,.565,-24.198,1.533,-.129,1.409,.961,.426,0],
  ['菌伞下方',-36.938,.414,-24.17,1.465,-.027,1.29,.865,.648,.05],
  ['林间小径',-35,.814,-23.33,.145,.112,1.1,3.62,.179,.1]],
 [['霜晶雪松',26.26,.841,-26.11,-.148,.178,1.038,4.52,.063,.225]],
 [['赤霞枫林',36.54,1.421,15.961,-.332,0,1.094,8.366,.127,.1]],
 [['金合欢树下',133.54,1.48,63.93,-.09,.163,1.24,6.5,.153,.1]],
 [['天门回声',216,1.47,-47.73,0,.282,1.18,26,.076,.115]],
 [['冰湾潮线',90.51,.636,-145.88,.684,-.102,1.26,6,.109,.14]],
 [['猫咪午后',-24.9,.86,43.87,0,.014,1.066,2.83,.129,.04]],
 [['杻阳白首',-314,1.39,171,0,.407,1.076,58,.04,.076],['赤尾临渊',-335,1.38,164,-.417,.412,1.095,53,.047,.018],['鹿蜀仰观',-338,1.27,147,-.339,.642,1.361,55,.049,.028]]
];
// Share the same world-space targets with the fixed-time comparison photographer.
function installSeasideViews(){
 for(const [name,query,o] of /*SEASIDE_VIEWS*/){
   const k=Number(new URLSearchParams(query).get('area'));
   const [x,y,z]=o.eye,[u,v,w]=o.point;
   const yaw=atan2(x-u,z-w),pitch=atan2(v-y,hypot(x-u,z-w));
   viewpoints[k].push([name,x,y-foot(x,z),z,yaw,pitch,o.zoom,o.lens[0],o.lens[1],Math.log2(o.lens[2])]);
 }
}
const dials=['zoom','focus','iris','ev'];
// Camera is attached to a frozen subject, never to a pre-baked image.
// Project the articulated mesh into camera space to fit even a raised wing.
const matchingAngles=/*FAUNA_ANGLES*/;
function creatureLens(a,align=false){
 const air=a===skyGuide,rig=air?cloudWarden:a.rig,o=rig.root;
 const eye=air?dragonEscort.position.clone():residentTarget(a);
 const toCam=cam.position.clone().sub(eye);
 let yaw=air?gondola.rotation.y+1.163:atan2(toCam.x,toCam.z)+cl(exhibitAngle(a)*.293,-.272,.272),pitch=air?.115:
   ({ray:.51,turtle:.47,crab:.37,cap:.082,hedgehog:.31,newt:.289,hamster:.441,raccoon:.29,narwhal:.196,qilin:.329,meerkat:.265,tapir:.28})[a.kind]??.153;
 if(align){
   // The studio has a raised orthographic camera facing local +Z.
   // Transfer that view to the animal's current heading, also on the gondola.
   const [dx,dy]=matchingAngles[a.i]||[0,0];
   const elevation=Math.atan2(1.21,7)+dx+(a.kind==='ray'||a.kind==='turtle'?.34:0);
   pitch=cl(elevation,.037,.696);
   yaw=(air?dragonEscort.rotation.y:a.yaw)-rig.view-dy;
   if(air){yaw=gondola.rotation.y+1.036;pitch=.304}
   if(a.kind==='butterfly'){yaw=atan2(toCam.x,toCam.z)-.04;pitch=.167}
   if(a.kind==='zebra'||a.kind==='qilin')yaw+=.267;
 }
 const q=new T.Quaternion().setFromEuler(new T.Euler(-pitch,yaw,0,'YXZ'));
 o.updateWorldMatrix(true,true);
 const view=new T.Matrix4().makeRotationFromQuaternion(q.clone().invert());
 const frame=new T.Box3(),pt=V(),basis=new T.Matrix4();
 o.traverseVisible(m=>{
    if(!m.geometry)return;
    basis.multiplyMatrices(view,m.matrixWorld);
    const p=m.geometry.attributes.position;
    for(let j=0;j<p.count;j++)frame.expandByPoint(pt.fromBufferAttribute(p,j).applyMatrix4(basis))
 });
 const size=frame.getSize(V()),center=frame.getCenter(V());
 const span=max(size.y,size.x/cam.aspect);
 const f=cam.aspect<.85?min(89,76+(.85-cam.aspect)*34):66;
 const range=air?4.3:align?cl(a.size*2.56,1.39,2.9):cl(toCam.length()*.92,1.52,3.54);
 const distance=max(range,span/(1.67*Math.tan(f*PI/360))+.31*size.z);
 const gap=distance-.24*size.z;
 const zoom=cl(1.49*gap*Math.tan(f*PI/360)/span,.83,4.5);
 const subject=center.applyQuaternion(q),pos=V(0,0,distance).applyQuaternion(q).add(subject);
 const depth=pos.clone().sub(eye).dot(V(0,0,1).applyQuaternion(q));
 return [a.name+(align?' · 参考机位':' · 写真'),pos.x,pos.y-foot(pos.x,pos.z),pos.z,yaw,-pitch,zoom,max(.41,depth-.135*a.size),.413,.122]
}
function availableViews(){
 const selected=mode==='walk'&&facing?.native?facing:mode==='balloon'&&dragonEscort.visible&&now-lastSummon<6.46?skyGuide:null;
 return [...(selected?[creatureLens(selected),creatureLens(selected,true)]:[]),...(mode==='walk'?viewpoints[currentArea]||[]:[])]
}
function scenicLabel(){
 const next=camSaved.views[camSaved.spot];
 $('scenic').hidden=!camSaved.views.length;
 label('scenic',next?next[0]:'原机位')
}
function refreshCameraLight(){
 if(pocket.phase)return;
 lighting();detailsFrame(now,0);
 if(rainRings.visible){
  rainRings.position.set(Math.round(cam.position.x*.5)*2,0,Math.round(cam.position.z*.5)*2);
  repositionDrops()
 }
}
function scenicLens(){
 if(!cameraMode||!camSaved.views.length)return;
 const next=camSaved.views[camSaved.spot];
 if(next){
   const [name,x,y,z,yaw,pitch,zoom,focus,iris,ev]=next;
   cam.position.set(x,foot(x,z)+y,z);cam.rotation.set(pitch,yaw,0,'YXZ');
   $('zoom').value=cam.aspect<.7?max(.85,zoom*.723):zoom;
   $('focus').value=Math.log10(focus);$('iris').value=iris;$('ev').value=ev;
   camSaved.spot++;label('camTitle',name+'　·　拖动取景　·　点击画面对焦')
 }else{
   cam.rotation.copy(camSaved.rotation);cam.position.copy(camSaved.position);
   camSaved.values.forEach((q,i)=>$(dials[i]).value=q);camSaved.spot=0;
   label('camTitle','云栖相机　·　拖动取景　·　点击画面对焦')
 }
 refreshCameraLight();scenicLabel();adjustLens()
}
$('scenic').onclick=scenicLens;$('clay').onclick=()=>printMode(!clayMode);
function toggleCamera(){
 if(modal)return;
 if(cameraMode&&take){
   const link=new URL(location.href);link.search='?area='+(take[2].pocket?9:Number(params.get('area')||0));
   location.replace(link.href);return
 }
 if(document.pointerLockElement)document.exitPointerLock();
 closeWeather();keysOff();dragging=null;cameraMode=!cameraMode;
 $('cambox').hidden=!cameraMode;$('hud').hidden=cameraMode||clean;
 $('shutter').textContent='保存照片';
 if(cameraMode){
  camSaved={rotation:cam.rotation.clone(),position:cam.position.clone(),spot:0,views:availableViews()};
  label('camTitle','云栖相机　·　拖动取景　·　点击画面对焦');scenicLabel();
  $('zoom').value=1;$('ev').value=0;$('iris').value=mode==='walk'?.236:0;
  let a=facing&&typeof facing==='object'?facing.anchor:null;
  if(a){
    let z=V(a.position.x,a.position.y+facing.level,a.position.z).applyMatrix4(cam.matrixWorldInverse).z;
    $('focus').value=Math.log10(max(.334,-z-.331*facing.s));adjustLens()
  }else focusAt(innerWidth/2,innerHeight/2)
  camSaved.values=dials.map(id=>$(id).value);
 }else{
  clayMode=false;$('clay').textContent='白模 V';$('clay').setAttribute('aria-pressed','false');
  cam.rotation.copy(camSaved.rotation);cam.position.copy(camSaved.position);
  refreshCameraLight();camZoom=1;lensSettings.value.set(4,0,1);fovSet();lastFrame=performance.now();draw()
 }
}
function developShot(){
 const [title,,o]=take;
 for(let i=0;i<(o.act||0);i++)act();
 if(o.wish)act('wish');
 const advance=duration=>{for(let j=0;j<duration*60;j++)step(1/60)};
 if(o.time)advance(o.time);
 if(o.pocket){
  Object.assign(player,{x:duskCat.x,z:duskCat.z+1.973,yaw:0,pitch:-.283});
  player.y=foot(player.x,player.z)+1.63;step(0);act();advance(5.8)
 }
 if(o.pose){
   const [x,y,z,yaw,pitch]=o.pose;
   Object.assign(player,{x,z,y:foot(x,z)+y,yaw,pitch});step(0)
 }
 if(o.eye)cam.position.set(...o.eye);
 if(o.point)cam.lookAt(...o.point);
 if(!inSky()){lighting();detailsFrame(now,0)}
 const [focus,iris,exposure]=o.lens||lensSettings.value.toArray();
 draw();toggleCamera();
 camZoom=o.zoom||1;fovSet();lensSettings.value.set(focus,iris,exposure);
 for(const [id,val] of Object.entries({focus:Math.log10(focus),iris,zoom:camZoom,ev:Math.log2(exposure)}))$(id).value=val;
 for(const [id,s] of Object.entries({zm:camZoom.toFixed(2)+'×',fc:focus.toFixed(2)+' m',ap:Math.round(iris*100)+'%',ex:Math.log2(exposure).toFixed(2)}))label(id,s);
 label('camTitle','镜位 '+params.get('take').padStart(2,'0')+'　·　'+title);label('camExit','回园区');
 $('scenic').hidden=true;printMode(params.has('clay'))
}
function turnCamera(h,v){
 cam.rotation.y+=h/camZoom;cam.rotation.x=cl(cam.rotation.x+v/camZoom,-1.493,1.499);draw()
}
function showQuality(){
 label('quality',['流畅','高清','极致'][quality])
}
function setQuality(){
 quality=(quality+1)%3;
 renderer.shadowMap.enabled=quality!==0;
 const size=quality===2?4096:2048;
 if(sun.shadow.mapSize.x!==size){
    if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
    sun.shadow.mapSize.set(size,size);
    sun.shadow.radius=quality===2?3.32:2.69
 }
 draw.lastShadow=-1;
 showQuality();renderSize();draw();
 const dp=resolution.value;
 toast(['流畅','高清','极致'][quality]+'画质  ·  '+dp.x+' × '+dp.y,1.8)
}

// Habitat ownership does not change when an animal follows a visitor.
// Spawn and camera candidates use the same terrain / path sampler as walking.
const residents=wildCatalogue.slice(0,-1).map((d,j)=>{
 const {home,x,z,i,alt,size}=d;
 const anchor=grp(scene);anchor.visible=false;
 let best=Infinity,choice;
 for(let l=0;l<177;l++){
   const r=sqrt(l)*.318,q=l*2.39996,X=x+r*cos(q),Z=z+r*sin(q),y=foot(X,Z);
   if(area(X,Z)!==home||solid(X,Z))continue;
   const hill=abs(foot(X+.47,Z)-foot(X-.47,Z))+abs(foot(X,Z+.47)-foot(X,Z-.47));
   const delta=places[home],near=hypot(X-delta.x,Z-delta.z);
   let cost=r+(alt?.4:2.1)*hill+max(0,2.8-near)*1.29;
   if(blocks.some(a=>hypot(X-a.x,Z-a.z)<a.r+.8))cost+=2.8;
   for(const a of animals)if(hypot(X-a.x,Z-a.z)<1.2+size*.36)cost+=2.7;
   if(cost<best){choice=[X,Z];best=cost}
 }
 if(!choice)throw Error('No walkable home: '+d.kind);
 const [X,Z]=choice;
 return {...d,x:X,z:Z,X,Z,anchor,s:size,yaw:atan2(places[home].x-X,places[home].z-Z),level:alt+size*.76,joy:-50,native:true,phase:i*2.87}
});
const fieldActor=i=>residents[i-newIndex];
function prepareResident(a){
 if(a.rig)return a.rig;
 const rig=handRaised(a);
 a.anchor.add(rig.root);rig.root.scale.setScalar(a.s);
 a.shadow=contact(a.anchor,1.5*a.s,1.7*a.s);
 if(a.alt)a.shadow.scale.multiplyScalar(.661);
 a.rig=rig;a.level=a.alt+rig.focus.y*a.s;
 if(a.tint){
   const seeds=[];
   for(let j=0;j<12;j++)seeds.push([.716*cos(j*2.4),.2+.102*j,.721*sin(j*2.4),.009,.027,.009,a.tint,0,0,j]);
   a.halo=stamp(gem,lit(0xffffff),seeds,false,false,a.anchor)
 }
 return rig
}
// Leave room for diagnostic markings, horns and the tail in the viewing direction.
function exhibitAngle(a){
 return ({ray:-.63,narwhal:-1.09,koi:-1.05,swan:-.91,ibis:-.82,crane:-.85,zebra:-.75,
  pangolin:-.79,turtle:-.75,seal:-.77,tapir:-.84,hedgehog:-.59,qilin:-.78,raccoon:-.626,
  bat:0,moth:-.057,butterfly:.048,crab:-.16,bee:-.412,elephant:-.344})[a.kind]??a.rig.view*.76
}
function fieldFrame(t,dt){
 const p=player,walking=mode==='walk';
 for(const a of residents){
  const {anchor,kind,s,alt}=a,follow=walking&&companion===a;
  let d=hypot(p.x-a.x,p.z-a.z),v=cam.position;
  if(follow&&d>11){a.x=p.x+sin(p.yaw)*2;a.z=p.z+cos(p.yaw)*2;d=2}
  const range=hypot(v.x-a.x,v.z-a.z,v.y-foot(a.x,a.z));
  anchor.visible=range<(quality===0?21:32)||follow;
  if(!anchor.visible)continue;
  const rig=prepareResident(a),u=t+a.phase,age=t-a.joy,joy=ss(0,.26,age)*ss(2.42,1.64,age);
  const near=walking&&d<4.74,still=near||joy>0||guidedSubject===a;
  let tx=a.X,tz=a.Z;
  const radius=a.home===9?(alt?.4:.321):alt?1.14:.58;
  tx+=radius*sin(u*.626);tz+=radius*.68*sin(u*.813);
  let direction=atan2(tx-a.x,tz-a.z),speed=min(hypot(tx-a.x,tz-a.z)*1.56,alt?.81:.44);
  if(follow||still){
    direction=atan2(p.x-a.x,p.z-a.z)+exhibitAngle(a)*(follow?ss(3.86,2.37,d):1);
    speed=follow?cl((d-2.33)*2.9,0,6):0
  }
  if(kind==='clam'&&!follow)speed=0;
  const heading=follow?atan2(p.x-a.x,p.z-a.z):direction;
  let nx=a.x+sin(heading)*speed*dt,nz=a.z+cos(heading)*speed*dt;
  if(follow||(!solid(nx,nz)&&area(nx,nz)===a.home&&abs(foot(nx,nz)-foot(a.x,a.z))<.24)){a.x=nx;a.z=nz}else speed=0;
  a.yaw+=wrap(direction-a.yaw)*(1-exp(-dt*(near?4.73:2.53)));
  const y=max(.016,foot(a.x,a.z)),zBob=alt?sin(u*1.98)*.117+.034*cos(u*4):.013*abs(sin(u*7.5))*min(1,speed*3);
  const leap=joy*(alt?.36+.156*sin(5*age):kind==='clam'?0:.162*abs(sin(age*5.17)));
  anchor.position.set(a.x,y,a.z);
  anchor.rotation.y=a.yaw;
  rig.root.position.y=alt+zBob+leap;
  if(a.halo){
    a.halo.position.y=rig.root.position.y+.134*sin(u*2.1);
    a.halo.scale.setScalar(s*(.79+.58*joy));
    a.halo.rotation.y=.95*u+2.4*ss(.07,1.88,age)
  }
  a.level=rig.root.position.y+rig.focus.y*s;
  rig.pose(u,min(1,speed*3.1),joy,age,near?1:0,dt)
 }
 escortFrame(t)
}
function residentTarget(a){
 const p=a.rig.focus.clone();p.y=a.rig.head.position.y;
 return p.applyQuaternion(a.rig.root.quaternion).multiplyScalar(a.s).add(a.rig.root.position).applyQuaternion(a.anchor.quaternion).add(a.anchor.position)
}
function seeResident(cursor=null){
 let best=null,score=Infinity,direction=cam.getWorldDirection(V());
 if(cursor){
   pickable.set(cursor[0]/innerWidth*2-1,1-2*cursor[1]/innerHeight);
   mouseRay.setFromCamera(pickable,cam);direction=mouseRay.ray.direction
 }
 for(const a of residents){
   if(!a.anchor.visible||!a.rig)continue;
   const d=hypot(a.x-player.x,a.z-player.z);
   if(d>5.18)continue;
   const at=residentTarget(a),axis=at.clone().sub(cam.position);
   const diff=1-direction.dot(axis.clone().normalize());
   if(a===guidedSubject&&!cursor){
     if(diff<.077)return a;
     guidedSubject=null
   }
   const r=.056+(.49*a.s)/max(1,axis.length());
   let cost=diff+.0008*d;
   if(diff<.5*r*r&&cost<score){score=cost;best=a}
 }
 return best
}
function locateResident(i){
 if(i===loonIndex){boardForLoong();return}
 const a=fieldActor(i);
 if(companion===a)endFollow(false);
 visit(a.home);prepareResident(a);let best=Infinity,q;
 const front=atan2(places[a.home].x-a.x,places[a.home].z-a.z);
 for(let j=0;j<112;j++){
    const yaw=front+((j%2?1:-1)*Math.ceil((j%28)/2)*TAU/28),r=([2.05,2.45,1.76,2.87][floor(j/28)]+(a.s-.69)*1.24)*(cam.aspect<.75?1.14:1);
    const x=a.x+r*sin(yaw),z=a.z+r*cos(yaw),y=foot(x,z);
    if(solid(x,z)||area(x,z)!==a.home)continue;
    let cost=j*.027+abs(y-foot(a.x,a.z))*.473;
    const obstacles=[...blocks,...animals,...(a.home===9?cats:[]),...residents.filter(b=>b!==a)];
    for(let b of obstacles){
     let k=cl(((b.x-x)*(a.x-x)+(b.z-z)*(a.z-z))/(r*r));
     const dist=hypot(x+k*(a.x-x)-b.x,z+k*(a.z-z)-b.z);
     if(dist<(b.r||b.s*.63)+.19)cost+=k>.88?.35:12
    }
    if(cost<best){best=cost;q={x,z,y:y+1.63,yaw}}
 }
 if(!q)q={x:places[a.home].x,z:places[a.home].z,y:foot(places[a.home].x,places[a.home].z)+1.63,yaw:front};
 Object.assign(player,q);a.yaw=q.yaw+exhibitAngle(a);guidedSubject=a;
 walk(0);fieldFrame(now,0);
 let h=residentTarget(a);
 player.yaw=atan2(player.x-lerp(a.x,h.x,.63),player.z-lerp(a.z,h.z,.63));
 player.pitch=cl(atan2(h.y-.095*a.s-player.y,hypot(player.x-h.x,player.z-h.z)),-1.44,1.44);
 step(0);draw();toast(a.name+'　·　'+guide[i][3],1.66)
}
function meetResident(a){
 a.joy=now;const first=mark(a.i);
 const hit=residentTarget(a);
 spark(hit.x,hit.y+.163,hit.z,14,true);
 toast((first?'初遇 '+a.name+'　·　':'')+a.reply,2.4)
}

// The journal and the distribution plate use portraits rendered from the rigs.
const studySheets=/*WILD_THUMBS*/;
function animalStudy(i,transparent=false,width=280,pass='portrait',offset=null){
 if(!transparent&&!params.has('bake')&&pass==='portrait'&&studySheets[i])return 'data:image/webp;base64,'+studySheets[i];
 const dragon=i===loonIndex,a=dragon?skyGuide:fieldActor(i);
 const rig=dragon?cloudWarden:prepareResident(a);
 const hero=rig.root.clone();hero.position.set(0,0,0);hero.scale.setScalar(1);hero.rotation.set((a.kind==='ray'||a.kind==='turtle')&&pass!=='front'?.34:0,pass==='side'?-1.44:pass==='front'?0:rig.view,0);
 if(offset){hero.rotation.x+=offset[0];hero.rotation.y+=offset[1]}
 hero.visible=true;
 const s=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,45);
 s.add(hero);
 const clay=pass==='clay'?new T.MeshStandardMaterial({color:0xeae7de,roughness:.82,side:T.DoubleSide}):null;
 if(clay)s.overrideMaterial=clay;
 s.add(new T.HemisphereLight(0xfff8f4,0xffe2cf,1.89));
 const key=new T.DirectionalLight(0xffedd3,2.41);key.position.set(-3,5,4);s.add(key);
 const kick=new T.DirectionalLight(0xb8fcff,1.62);kick.position.set(1,2,-4);s.add(kick);
 hero.updateMatrixWorld(true);
 const frame=new T.Box3().setFromObject(hero,true);
 let center=frame.getCenter(V()),size=frame.getSize(V());
 const radius=.558*max(size.x,size.y+.19*size.z);
 camera.left=camera.bottom=-radius;camera.right=camera.top=radius;camera.updateProjectionMatrix();
 camera.position.copy(center).add(V(0,1.21,7));camera.lookAt(center);
 if(clay)s.background=C(0x6d7376);
 else if(!transparent)s.background=C(places[dragon?7:a.home].hue).lerp(C(0xfff2ce),.54);
 const rt=new T.WebGLRenderTarget(width,width,{colorSpace:T.SRGBColorSpace,samples:2});
 const target=renderer.getRenderTarget(),color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
 renderer.setClearColor(0,0);renderer.setRenderTarget(rt);renderer.render(s,camera);
 const pix=new Uint8Array(width*width*4);renderer.readRenderTargetPixels(rt,0,0,width,width,pix);renderer.setRenderTarget(target);renderer.setClearColor(color,alpha);rt.dispose();if(clay)clay.dispose();
 const img=document.createElement('canvas');img.width=img.height=width;
 const c=img.getContext('2d'),im=c.createImageData(width,width);
 for(let j=0;j<width;j++)im.data.set(pix.subarray((width-j-1)*width*4,(width-j)*width*4),j*width*4);
 c.putImageData(im,0,0);return img.toDataURL(transparent?'image/png':'image/webp',.925)
}

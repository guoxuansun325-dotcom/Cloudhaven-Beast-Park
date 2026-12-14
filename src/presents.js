// Reusable offerings in world space. The landing point is evaluated against the animated muzzle.
const offerings=new Map(),gifts=new Map(),wishSpirits=[];
let wishTime=-10;
for(let i of [1,2,4,5,7,10,12]){
 const g=grp(nullRoot);
 if(i===1||i===12){
   for(let s of [-1,1])ball(g,i===1?0xe9283d:0xff7814,.042*s,0,0,.09,.129,.095);
   tube(g,0x935028,[[0,.084,0,.016],[.009,.129,0,.011],[.068,.201,0,.007]],7);
   ball(g,0x65aa33,-.045,.15,0,.085,.031,.049).rotation.z=-.43
 }else if(i===2||i===7){
   tube(g,i===7?0xa177ff:0xff761d,[[0,-.25,.031,.003],[-.016,-.19,.021,.03],[0,-.044,0,.074],[0,.102,0,.091],[0,.146,0,.051]],13);
   for(let j=-1;j<=1;j++)ball(g,i===7?lit(0xaffffd):0x57b23c,j*.061,.195,0,.043,.129,.011).rotation.z=-.55*j
 }else if(i===4)peb(g,0x97adbc,0,0,0,.166,.111,.129);
 else if(i===5)for(let j=0;j<14;j++)ball(g,0xffd15a,.092*sin(j*2.44),j*.019-.133,.066*cos(j*2.44),.026,.019,.046);
 else {
  ball(g,0x99d8dd,0,0,0,.227,.092,.056);ball(g,0xceddef,0,-.034,0,.203,.077,.043);
  for(let s of [-1,1]){ball(g,0x90c6de,-.205,s*.04,0,.088,.036,.018).rotation.z=-s*.65;ball(g,ink,.123,.019,.044*s,.016)}
 }
 merge(g);offerings.set(i,g)
}
function give(a){
 a.fed=offerings.has(a.i);
 if(!a.fed){
    spark(a.x,a.anchor.position.y+a.level+.284,a.z,15,true);
    if(a.i===3)for(let s of [-1,1])spark(a.x+s*.632,a.anchor.position.y+3.1*a.s,a.z+.45,11);
    if(a.i===8)note(464,.49,.167,.49,'sine',326,.81);
    return
 }
 if(gifts.has(a))scene.remove(gifts.get(a).o);
 const o=offerings.get(a.i).clone(),start=cam.localToWorld(V(.263,-.24,-.639));
 scene.add(o);o.position.copy(start);
 gifts.set(a,{o,start,t:now})
}
// Paper lanterns rise through the blossom canopy when a wish is made.
for(let i=0;i<57;i++){
 const p=grp(scene),a=i*2.399,r=ran(2.5,9.1);
 cyl(p,lit(0xffd086),0,0,0,.143,.39,.189,7);
 for(let h of [-.193,.197])cyl(p,0x8e3b2b,0,h,0,h>0?.19:.148,.024);
 ball(p,lit(0xff7433),0,-.164,0,.062,.095,.062);
 merge(p);glow(p,0,-.018,0,1.534,0xffad3a,.694);
 p.visible=false;wishSpirits.push({p,a,r})
}
function presentStep(){
 for(let [a,{o,start,t}] of gifts){
   let k=min(1,(now-t)/.731);
   let loc=a.head.localToWorld(V(0,-.125,a.i===5?.446:.562));
   o.position.lerpVectors(start,loc,k);
   o.position.y+=4*k*(1-k)*min(1.5,.345+.201*start.distanceTo(loc));
   o.rotation.set(k*3.57,player.yaw+k*3.16,k*7.61);
   o.scale.setScalar(ss(0,.137,k)*ss(1,.844,k));
   if(k===1){scene.remove(o);gifts.delete(a);spark(loc.x,loc.y+.14,loc.z,16,true);chirp(a.i)}
 }
 const g=now-wishTime;
 if(g<10)wishSpirits.forEach(({p,a,r},i)=>{
   let u=cl((g-(i%9)*.323)/6.98);
   p.visible=u>0&&u<1;
   p.position.set(r*cos(a+u*.388),1.28+u*(13+r),r*sin(a+.38*u));
   p.rotation.set(.154*sin(g*2+a),a+.4*g,.071);
   p.scale.setScalar(ss(0,.142,u)*ss(1,.748,u))
 });
 const value=cl((fanfare-now)/2);
 for(let r of rings)if(r.done){
   r.color.color.setRGB(.235,1.62+value,3.41+value*2)
 }
}

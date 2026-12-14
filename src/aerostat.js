// A separate, look-around basket ride. Its journey links all four landings.
// The dragon can take the same circuit, or depart it at any time.
const airLoop=new T.CatmullRomCurve3([
 [0,24,52],[47,39,64],[89,51,77],[134,49,74],[162,56,42],[186,68,8],
 [210,75,-19],[229,73,-46],[244,92,-78],[209,92,-108],[159,71,-122],
 [117,54,-122],[79,34,-133],[57,33,-159],[13,42,-122],[6,47,-74],[-26,42,-13],[-24,30,37]
].map(p=>V(...p)),true,'centripetal');
const airLength=airLoop.getLength(),stops=[0,6,7,8];
const balloon={age:0,start:V(),pan:0,tilt:0,offset:0,yaw:0,station:0,view:new Set(),traveled:0};
function pointOnTour(u){
 let p=airLoop.getPointAt((u%1+1)%1);
 for(let o of cloudMasts)p.y=max(p.y,(o.h+4)*ss(o.r+14,o.r,hypot(o.x-p.x,o.z-p.z)));
 return p
}
function stationAt(p){
 let best=Infinity,index=0;
 for(let i of stops){let a=places[i],d=hypot(p.x-a.x,p.z-a.z);if(d<best){best=d;index=i}}
 return index
}
function envelope(tones){
 const g=grp(scene),shell=grp(g);
 const lobes=24,pattern=(u,v)=>{
   const a=u*TAU,k=.022*cos(lobes*a);
   const r=(.629*(1-v)+4.437*pow(max(0,sin(PI*pow(v,1.31))),.541))*(.991+k);
   return [r*sin(a),4.719+10.996*v,r*cos(a)]
 };
 const skin=tinted(grid(144,32,pattern),(u,v)=>{
   let a=floor((u+.018)*lobes)%4;
   let trim=abs(v-.262-.061*abs(cos(u*TAU*6)))<.023||abs(v-.792)<.022;
   const c=C(trim?0xe1ad4d:v<.123?0x543429:tones[a]).multiplyScalar(.864+.183*cos(lobes*TAU*u));
   return c.toArray()
 });
 obj(shell,skin,0xffffff);
 for(let j=0;j<12;j++){
   let pts=Array.from({length:18},(_,k)=>[...pattern(j/12+.021,k/17),.017]);tube(shell,0xbba374,pts,4,22)
 }
 for(let j=0;j<8;j++){
    const a=TAU*j/8;
    pole(shell,0x876235,[sin(a)*1.407,1.116,cos(a)*1.407],[sin(a)*.604,4.72,cos(a)*.604],.031)
 }
 for(let j=0;j<5;j++)cyl(shell,j%2?0x91512c:0x6e3f25,0,.143+.261*j,0,1.12+j*.049,.277,1.22+j*.041,16);
 ball(shell,lit(0xffcd65),0,4.44,0,.412,.842,.381);merge(shell);
 for(let c of shell.children)c.castShadow=false;
 glow(g,0,4.392,0,4.227,0xffb442,.416);return g
}
const flotilla=[];
for(const [i,p] of [[0,[101,48,37]],[1,[177,68,2]],[2,[179,89,-69]],[3,[116,37,-154]],[4,[66,26,13]],[5,[209,73,-135]],[6,[100,38,-58]],[7,[258,84,-40]]]){
 let g=envelope([[0xb73e2b,0x8e261f,0xffebc0,0xfde4b3],[0x22667a,0x428f90,0xffc67a,0xffebbe],[0x89355d,0xb65b55,0xffebbc,0xf0a64f]][i%3]);
 g.scale.setScalar(.59+.127*(i%4));flotilla.push({g,p})
}
const gondola=grp(scene);
{
 const bank=grp(gondola);
 // Woven open-topped basket (no cylinder caps across the passenger's view).
 for(let j=0;j<12;j++){
   let y=-1.675+j*.057;
   ring(bank,j%2?0xb38350:0x986a3e,0,y,0,.861+.009*j,.041,true,32)
 }
 ring(bank,0x442b22,0,-.973,0,.978,.065,true);
 for(let i=0;i<4;i++){
   const a=PI*.25+i*PI*.5,x=sin(a),z=cos(a);
   pole(bank,0x654329,[.882*x,-1.644,.882*z],[.974*x,-.984,.974*z],.054,.062,7);
   for(let k=0;k<3;k++){
     const g=grid(7,296,(u,v)=>{
        const a=TAU*(v*34+k/3),b=u*TAU,d=.978-v*.046;
        return [d*x+.018*cos(a)+.018*cos(b),-1.04+4.689*v,d*z+.018*sin(a)+.018*sin(b)]
     },true,true);
     obj(bank,g,[0xce9961,0x94603c,0xaa784a][k])
   }
   for(let j=0;j<6;j++)ring(bank,j===4?brass:0xc6a26f,.975*x,-.925+.051*j,.975*z,.046,.019,true,15);
   for(let y of [-.951,-.872])cyl(bank,0xcb9145,.965*x,y,.965*z,.047,.053)
 }
 cyl(bank,0x754225,0,-1.704,0,.902,.125,.881,24);
 ring(bank,0x764b2d,0,3.645,0,.968,.085,true);
 for(let [c,h,r] of [[0x705236,2.89,.29],[0xb47f3a,3.285,.317],[0x6b5037,3.428,.34]])cyl(bank,c,0,h,0,r,.251,r+.047,24);
 const sail=grid(80,21,(u,v)=>{
   const t=TAU*u,r=(.976+4.391*sin(v*PI))*(1+.029*cos(16*t));return [cos(t)*r,3.71+v*9.916,sin(t)*r]
 });
 obj(bank,tinted(sail,(u,v)=>C(floor(u*16)%2?0xde703f:0xecc792).toArray()),0xffffff);
 merge(bank);for(let o of bank.children)o.castShadow=false
}
gondola.visible=false;
function liftOff(){
 if(mode==='balloon'){stepOff();return}
 if(cameraMode)return;
 if(modal)closeModal();
 resetActivity();keysOff();
 mode='balloon';gondola.visible=true;
 let b=balloon;b.age=b.traveled=b.pan=b.tilt=0;b.view.clear();b.start.copy(cam.position);b.yaw=player.yaw;
 let best=Infinity;
 for(let i=0;i<240;i++){const p=pointOnTour(i/240),d=hypot(p.x-b.start.x,p.z-b.start.z);if(d<best){best=d;b.offset=i/240}}
 b.vale=b.start.x< -193;
 b.station=b.vale?10:stationAt(b.start);
 $('location').textContent='云海热气球';toast('拖动环顾　·　按 E 在最近一站下船',3);chime(.77)
}
function stepOff(){
 const id=balloon.station;visit(id)
}
function floatTour(dt){
 let b=balloon;
 b.age+=dt;
 b.traveled+=dt*(keys.KeyW?19:keys.KeyS?2.38:9.17)*ss(1.27,4.61,b.age);
 if(b.vale){
   const p=cam.position,t=b.traveled/valeOrbit.getLength(),dest=valeOrbit.getPointAt(t%1);
   p.lerpVectors(b.start,dest,ss(.14,5.77,b.age));p.y+=.101*sin(now*1.8);
   const [y,r]=valeLook(p);
   b.yaw+=wrap(y-b.yaw)*(1-exp(-dt*2.07));
   player.yaw=b.yaw+b.pan;player.pitch=cl(r+b.tilt,-1.46,1.46);
   cam.rotation.set(player.pitch,player.yaw,.011*sin(now*.769),'YXZ');
   gondola.position.copy(p);gondola.rotation.y=b.yaw+.028*sin(now*.61);return
 }
 const u=b.offset+b.traveled/airLength,dest=pointOnTour(u),next=pointOnTour(u+.047);
 const k=ss(.06,4.49,b.age),p=cam.position;
 p.lerpVectors(b.start,dest,k);
 p.y=lerp(b.start.y,dest.y,ss(0,3.966,b.age))+sin(1.8*now)*.069+4.61*sin(k*PI);
 const station=stationAt(p);b.station=station;
 const a=places[station],d=hypot(a.x-p.x,a.z-p.z);
 const m=ss(67,27,d)*ss(1.1,3.4,b.age);
 if(d<34&&station!==0&&b.age>3){
   b.view.add(station);if(b.view.size===3)stampEarned(3)
 }
 let az=atan2(p.x-next.x,p.z-next.z);
 az+=wrap(atan2(p.x-a.x,p.z-a.z)-az)*m;
 b.yaw+=wrap(az-b.yaw)*(1-exp(-dt*1.36));
 player.yaw=b.yaw+b.pan;player.pitch=cl(lerp(-.173,-.436,m)+b.tilt,-1.472,1.472);
 cam.rotation.set(player.pitch,player.yaw,.018*sin(now*.769),'YXZ');
 gondola.position.copy(p);gondola.rotation.y=b.yaw+.057*sin(now*.61);
}
ticker.push(t=>{
 flotilla.forEach(({g,p},i)=>{
   g.position.set(p[0]+4.13*sin(t*.069+i),p[1]+2.42*cos(t*.241+i),p[2]+4.11*cos(t*.057+3*i));
   g.rotation.y=.214*sin(.169*t+i);g.rotation.z=.045*cos(.591*t+i);
   g.visible=cam.position.distanceTo(g.position)<166
 })
});



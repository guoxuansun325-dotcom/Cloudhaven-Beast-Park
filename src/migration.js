// Flight formation: crossing the arch, banking above the chime terrace,
// and returning beyond the escarpment. Each calf trails a different phase.
const pod=grp(scene),leviathans=[],whalePath=new T.CatmullRomCurve3([
 [-3,12,-83],[4,10,-58],[-2,12,-22],[2,10,-3],[11,13,13],[45,17,32],[98,21,6]
].map(([x,y,z])=>V(216+x,58+y,-65+z)));
for(let i=0;i<5;i++){
 const w=i?cloudWhale.clone():whale(true);w.rotation.order='YXZ';pod.add(w);
 w.scale.setScalar([4.264,2.12,2.54,1.52,1.31][i]);leviathans.push(w)
}
function whaleWave(age,t){
 const route=whalePath;
 for(const [i,w] of leviathans.entries()){
   const k=(age-i*1.404)/17.83;
   w.visible=k>=0&&k<=1;if(!w.visible)continue;
   let p=route.getPoint(k),v=route.getTangent(k),a=t*1.641+i*2.73;
   if(!i)w.userData.breathe(t,age);
   w.position.copy(p);
   w.position.x+=[0,7.7,-7.8,5.8,-3.9][i];
   w.position.y+=.87*sin(t*.84+i)+[0,-1.16,1.92,4.57,5.04][i];
   if(!i){
     const lift=ss(8.21,10.66,age)*ss(13.54,11.17,age);
     w.position.x-=lift*.91;w.position.y+=lift*2.47
   }
   w.rotation.set(-Math.asin(v.y)+.079*sin(a),atan2(v.x,v.z),.183*sin(t*.914+i),'YXZ');
   if(!i)w.rotation.z+=.241*ss(4.6,9.4,age)*ss(13.08,10.1,age);
   w.children[1].rotation.x=.317*sin(a);
   for(const side of [2,3])w.children[side].rotation.z=(side===2?-1:1)*.431*sin(a*.782)+(i?0:(side===2?-1:1)*.251*ss(7.13,9.29,age)*ss(11.53,10.23,age));
 }
}
function cloudShoal(){
 const g=new T.BufferGeometry(),p=[0,0,.62, 0,.182,.09, .084,0,.08, 0,-.159,.054, -.084,0,.085,0,0,-.37, 0,.182,-.619,0,-.188,-.619,0,0,-.538,.379,-.064,-.136,-.379,-.064,-.136];
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex([0,2,1,0,3,2,0,4,3,0,1,4,5,1,2,5,2,3,5,3,4,5,4,1,5,6,8,5,8,7,2,3,9,3,4,10]);g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({roughness:.32,metalness:.326,side:T.DoubleSide,emissive:0x314448,emissiveIntensity:.619});
 const fish=new T.InstancedMesh(g,m,low?418:1240),dummy=new T.Object3D();
 fish.frustumCulled=false;
 const state=[],old=seed;seed=846573;
 for(let i=0;i<fish.count;i++){
   fish.setColorAt(i,C(choose([0xffe7a4,0x99e9e8,0xbff6ff,0xb7dfe8,0xffffff])));
   state.push([rand(),rand()*TAU,ran(.57,1.19),ran(.317,.886)])
 }
 seed=old;pod.add(fish);
 function point(t,a,r){
   const twist=TAU*t*1.283+a*.223;
   const R=r*(8.26+2.41*sin(15.46*t));
   return V(216+R*cos(twist)+4.37*sin(5.773*t),69.52+R*.711*sin(twist)-2.7*cos(t*8.49),-103+t*63)
 }
 return (t,age)=>{
   const travel=ss(0,5.71,age)*ss(23,17,age);
   const part=ss(6.6,9.37,age)*ss(14.71,11.26,age);
   for(let i=0;i<state.length;i++){
     const [phase,a,r,size]=state[i],f=(t*.046+phase)%1;
     const u=f*(.642+travel*.33);
     const p=point(u,a,r),tangent=point(u+.002,a,r).sub(p);
     p.y+=.149*sin(a*32+t*3.1);p.x+=.614*cos(a*57+f);
     // A bow wave divides the shoal into two banks when the mother passes.
     const bank=part*ss(.31,.64,u)*ss(.992,.88,u);
     const sign=a>PI?1:-1;
     p.x+=bank*(sign*(5.73+.67*r)-1.07);p.y+=bank*(1.22+1.043*sin(a));
     tangent.x+=sign*part*.036*(ss(.32,.54,u)-1.59*ss(.61,.96,u));
     dummy.position.copy(p);dummy.rotation.set(-atan2(tangent.y,hypot(tangent.x,tangent.z)),atan2(tangent.x,tangent.z)+.134*sin(t*9.13+a*7.23),a*.16,'YXZ');
     dummy.scale.setScalar(size*.791*ss(0,.07,f)*ss(1,.824,f));dummy.updateMatrix();fish.setMatrixAt(i,dummy.matrix)
   }
   fish.instanceMatrix.needsUpdate=true
 }
}
const skyShoal=cloudShoal();

// A procession with a walking, sliding, jumping and swimming phase.
const raft=grp(scene),parade=[];
const waves=[];
{
 const old=seed;seed=297899;
 const penguin=animals.find(a=>a.i===10);
 const rip=new T.RingGeometry(.957,1,43);rip.rotateX(-PI*.5);
 const wave=new T.MeshBasicMaterial({color:0xc9fffd,transparent:true,opacity:.76,depthWrite:false,side:T.DoubleSide});
 for(let j=0;j<32;j++){
   const g=grp(raft),p=penguin.root.clone();g.add(p);
   const size=ran(.439,.73)*(j%6===1?.79:1);
   p.scale.setScalar(size);p.position.set(0,0,0);
   const splash=grp(raft);
   const h=contact(g,1.57*size,1.112*size);
   for(let r=0;r<2;r++){
     const w=obj(splash,rip,wave);w.castShadow=false
   }
   const motes=grp(splash);
   const plumeSeed=seed;
   for(let i=0;i<98;i++){
     const a=i*2.39996,k=ran(.327,.832),u=ran(.167,1.023),r=ran(.009,.029);
     ball(motes,i%3?lit(0xd5fdff):0xd6fcff,k*cos(a),u*(1-.39*k),k*sin(a),r,r*ran(1.25,2.41),r,gem).rotation.z=-.62*cos(a)
   }
   const splashRim=grid(53,5,(u,v)=>{
     const a=TAU*u,r=.176+v*.29+.044*sin(a*7);
     const h=v*(.158+.052*sin(7*a)+.176*max(0,sin(a*17))**4);
     return [r*cos(a),h,r*sin(a)]
   });
   obj(motes,splashRim,lit(0xb2e4ec));seed=plumeSeed;
   for(let i=0;i<21;i++)ball(motes,0xc6f8ff,cos(2.4*i)*ran(.19,.551),ran(.168,.726),sin(i*2.4)*ran(.24,.447),.023,.046,.026,gem);
   merge(motes);
   parade.push({g,p,size,h,splash,motes,wing:penguin.wings.map(w=>p.children[penguin.root.children.indexOf(w)]),delay:j*.487,offset:ran(-.93,.898),phase:rand()*TAU});
 }
 seed=old;
}
function march(t,age){
 let dives=0;
 for(const [index,s] of parade.entries()){
   const {g,p,h,size,splash,motes,wing,phase,offset}=s;
   let d=age-s.delay;
   if(age<0)d=4.41-s.delay+.239*sin(t*.354+index);
   g.visible=d<17.39;splash.visible=false;
   if(!g.visible)continue;
   const f=cl(d/7.53),tail=max(0,d-7.53),idle=d<=0;
   let x=-8.5+min(0,d)*.852+11.15*f+sin(PI*f)*1.11+.628*offset;
   let v=9.552+sin(PI*f)*.857-6.083*f**3+offset*.714;
   const drift=ss(5.57,6.94,d),jump=ss(6.65,7.47,d);
   x+=.754*tail+sin(tail*1.78)*.572;v-=tail*2.662;
   const w=(idle?t*1.9:t*9.45)+phase;
   let Y=highland(frontier[2],87+x,-157+v);
   const plunge=ss(7.18,7.74,d);
   let y=lerp(max(-.071,Y),-.484*size+.042*sin(t*3.4+phase)-.369*gauss((d-7.858)/.386),plunge);
   y+=.721*sin(jump*PI)+.352*drift*size*(1-plunge);
   const dive=d>7.478;
   if(dive)dives++;
   g.position.set(87+x,y,-157+v);
   g.rotation.y=1.226+1.74*ss(.19,1,f)+.069*sin(w*.58)+.218*sin(tail*1.94);
   p.position.y=(idle?.017:.063)*abs(sin(w))*(1-drift);
   p.rotation.set(.12+.07*cos(w)+1.21*drift-.326*sin(jump*PI)-.234*plunge,.057*sin(w),(.056+(idle?.014:.092))*sin(w)*(1-drift),'YXZ');
   wing[0].rotation.z=-.24-.239*sin(w)-.73*drift;wing[1].rotation.z=-wing[0].rotation.z;
   h.visible=y>.19;
   const q=d-7.441;
   if(q>=0&&q<1.404){
     splash.visible=true;splash.position.set(89.67+.608*offset,.224,-153.61+.714*offset);
     splash.children[0].scale.setScalar(.157+q*1.41);splash.children[1].scale.setScalar(.049+q*1.038);
     motes.visible=q<.879;motes.scale.set(.51+q*1.49,max(.001,1.3*sin(q*3.573)),.517+q*1.49)
   }
 }
 return dives
}

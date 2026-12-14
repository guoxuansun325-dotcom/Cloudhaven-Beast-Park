// Little buildings and wayfinding. The arches are open on both sides.
const pine=0x382d2b,trim=0xb08d52,verdigris=0x30534d,ivory=0xe9cf99,wood=0x886149;
function lantern(p,x,y,z,s=1){
 const g=grp(p,x,y,z);g.scale.setScalar(.733*s);
 for(let j=0;j<8;j++){
   let a=j*PI*.25;
   pole(g,0x443524,[.184*cos(a),-.255,.184*sin(a)],[.238*cos(a),-.694,.238*sin(a)],.011)
 }
 for(let h of [-.301,-.59,-.663])cyl(g,0x795230,0,h,0,h>-.4?.211:.236,.016,h>-.4?.212:.237,16);
 cyl(g,pine,0,-.1,0,.066,.2);cyl(g,trim,0,-.22,0,.264,.138,.101,8);
 cyl(g,lit(0xffe494),0,-.48,0,.181,.43,.229,8);
 cyl(g,trim,0,-.725,0,.09,.136,.218,8);
 for(let i=0;i<4;i++){let a=(i+.5)*PI/2;pole(g,pine,[cos(a)*.224,-.274,sin(a)*.224],[cos(a)*.187,-.694,sin(a)*.187],.021)}
 ball(g,gold,0,-.866,0,.057,.145,.057,gem)
}
function post(x,z,s=1,side=1){
 let y=ground(x,z);const g=grp(world,x,y,z);g.scale.setScalar(s);g.rotation.y=side<0?PI:0;
 cyl(g,pine,0,1.36,0,.117,2.96,.089);cyl(g,0x716379,0,.25,0,.237,.76,.145,8);
 for(let h of [.56,2.47,2.811])cyl(g,trim,0,h,0,.154,.086);
 box(g,pine,.288,2.68,0,1.22,.113,.14);
 pole(g,wood,[0,2.096,0],[.55,2.68,0],.057);
 cyl(g,trim,0,2.955,0,.132,.29,0,6);
 lantern(g,.77,2.65,0,.95);
 glow(scene,x+side*.77*s,y+2.19*s,z,2.05*s,0xffbb5a,.67);
 barrier(x,z,.32);tuft(x,y,z,.74,0x479869,14);
}
for(let [x,z,s,l] of [[-3.26,40,1,1],[2.9,31,1,-1],[-4.1,25,1,1],[3.35,18,.9,-1],[13,11,1,-1],[-15,11,1,-1],[-24,12,.83,-1],[32,15,.9,1],[19,-27,1.12,1],[-32,-22,1,-1],[-14,-27,1.1,-1],[2,-8,.8,1],[-19,26,1.13,-1],[31,23,1,-1]])post(x,z,s,l);
function gate(x,z,r,yaw=0){
 const y=ground(x,z),g=grp(world,x,y,z);g.rotation.y=yaw;
 for(let s of [-1,1]){
   const k=grp(g,s*r,0,0);
   barrier(x+s*r*cos(yaw),z-s*r*sin(yaw),.66);
   cyl(k,0x54475c,0,.318,0,.595,1.27,.432,8);
   cyl(k,pine,0,2.39,0,.303,3.92,.207);
   for(let Y of [.767,1.12,3.74,4.02,4.34])cyl(k,trim,0,Y,0,.374,.102);
   cyl(k,verdigris,0,4.64,0,.75,.671,.121,8);ball(k,gold,0,5.12,0,.119,.326,.119,gem);
   let banner=grp(k,0,3.82,.308);
   box(banner,verdigris,0,-.69,0,.565,1.378,.09);
   box(banner,trim,0,-1.32,0,.383,.383,.094).rotation.z=PI/4;
   ring(banner,trim,0,-.459,.052,.17,.024);
   ball(banner,gold,0,-.475,.072,.079,.181,.062,gem);
   for(let h of [0,.3])tube(g,h?trim:verdigris,[[s*r,3.84+h,0,.163],[s*r*.91,4.36+h,0,.19],[s*r*.5,5.13+h,0,.19],[0,5.42+h,0,.135]],9,16);
   for(let j=0;j<3;j++)lantern(g,s*r*(.78-.17*j),4.47+j*.322,0,.91-.13*j)
 }
 ring(g,trim,0,5.52,0,.714,.086);ring(g,verdigris,0,5.52,0,.584,.094);
 ball(g,gold,0,5.52,.026,.26,.485,.197,gem);glow(scene,x,y+5.52,z,2.5,0xffcd54)
}
gate(0,47.8,3.58);gate(-.64,-35.1,3.7,1.24);
function flags(x,z,X,Z,H){
  const a=ground(x,z)+H,b=ground(X,Z)+H;
  let f=t=>[lerp(x,X,t),lerp(a,b,t)-1.04*sin(PI*t),lerp(z,Z,t)];
  for(const [u,v,k] of [[x,z,a],[X,Z,b]]){
    tube(world,0x74504a,[[u,k-H-.27,v,.138],[u,k-H+.51,v,.117],[u+.037,k-.74*H,v-.084,.091],[u-.027,k-.27*H,v+.061,.076],[u,k+.22,v,.066]],14,24);
    for(let h of [.143,.25,.77,H-.16,H+.034]){
       ring(world,trim,u,k-H+h,v,h>1?.079:.119,.016,true,16)
    }
    ball(world,trim,u,k+.22,v,.126,.17,.126,gem);barrier(u,v,.31)
  }
  tube(world,0x754247,Array.from({length:9},(_,i)=>[...f(i/8),.022]),6,16);
  const count=Math.floor(hypot(x-X,z-Z)/.64);
  for(let j=1;j<count;j++){
    let t=j/count,k=.407/count,[u,v,w]=f(t);
    const len=ran(.5,.81)*.29;
    pole(world,0x3f3428,[u,v,w],[u,v-len,w],.009);
    cyl(world,0x6c6742,u,v-len,w,.037,.081,.029);
    ball(world,lit(0xffe6b8),u,v-len-.079,w,.041,.068,.041,loRound)
  }
}
flags(-6.12,31.12,6.21,29.5,5.16);flags(-11,13,-22,16,4.56);flags(26.47,7.292,44.514,17.69,6.94);
function shelter(x,z){
 let y=ground(x,z),g=grp(world,x,y,z);
 cyl(g,wood,0,.08,0,3.06,.68,3,8);
 for(let j=0;j<8;j++){
   const a=j*PI/4,x0=2.54*sin(a),z0=2.54*cos(a);
   cyl(g,pine,x0,-2.451,z0,.23,5.4,.177,14);
   pole(g,wood,[x0,-1.63,z0],[1.774*sin(a-.85),0,1.774*cos(a-.85)],.108);
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4;let k=grp(g);k.rotation.y=a;
  cyl(k,pine,0,1.937,2.54,.142,3.38,.119);
  for(let h of [.612,3.37])cyl(k,trim,0,h,2.54,.22,.196);
  lantern(k,0,3.654,3.17,.9)
 }
 for(let [h,r,t,c] of [[3.62,3.92,3.6,trim],[3.83,3.87,2.74,verdigris],[4.08,2.98,2.23,0x247b75],[4.33,2.5,1.74,verdigris],[4.62,2,1.23,0x38666b],[4.91,1.45,.71,verdigris],[5.22,.91,.36,trim]])cyl(g,c,0,h,0,r,.355,t,8);
 cyl(g,pine,0,5.84,0,.37,1.1,.074,8);ring(g,trim,0,6.48,0,.475,.067);
 barrier(x,z,2.89);
}
shelter(19,24);
// Moon pool, the fishing pier and stepping stones.
for(let i=0;i<27;i++){
 let x=-20.15-i*.448;
 box(world,i%3?0xc38453:0xbb7750,x,.831,9,.436,.146,3.92+ran(-.08,.085));
 for(let s of [-1,1])cyl(world,0x815449,x,.909,9+1.54*s,.036,.024,.036,6);
 if(i%6===1){
   for(let s of [-1,1]){
     cyl(world,pine,x,.47,9+1.846*s,.16,1.736,.16);
     cyl(world,trim,x,1.228,9+1.846*s,.18,.123);
     if(i===25){lantern(world,x,1.831,9+1.846*s,.79);cyl(world,0x56432e,x,1.364,9+1.846*s,.118,.231,.083,16)}
   }
 }
}
for(let i=0;i<180;i++){
 let a=ran(0,TAU),r=ran(10.1,14.92),x=-39+r*sin(a),z=6+cos(a)*r*.872;
 if(ground(x,z)>.04||pier(x,z))continue;
 let k=ran(.19,.59);cyl(world,choose([0x389786,0x78b452,0x419e72]),x,.034,z,k,.034,k,9);
 if(rand()<.31)petalsAt(x,.12,z,.242,choose([0xffb6df,0xff819d,0xffedf5]),true)
}
const pathStones=[];
for(let r of routes)for(let j=1;j<r.length;j++){
 let [x,z]=r[j-1],[X,Z]=r[j],l=hypot(X-x,Z-z);
 for(let k=0;k<l;k+=ran(.59,1.13)){
   let a=lerp(x,X,k/l)+ran(-1.39,1.39),b=lerp(z,Z,k/l)+ran(-1.114,1.16),y=ground(a,b);if(y<.64||pier(a,b))continue;
   const s=ran(.169,.46);
   pathStones.push([a,y+.006,b,s*.58,.041,s*.435,choose(b<-13?[0xb1c4d6,0xbadcfc,0xe0f2ff]:[0xb2988c,0xd1ad93,0xb29b8d]),0,ran(0,TAU),0]);
 }
}
const pave=new T.SphereGeometry(1,14,8);texturedGeometry({geometry:pave},.257);
stamp(pave,detailSurface(new T.MeshLambertMaterial(),'trail',['rock'],`
  float s=luma(rockTri(t_rock,p*.851,n));
  diffuseColor.rgb=paint*(.219+s*.84);perturb(normal,s,.02*fade);`),pathStones.filter(([x,y,z])=>z>44||z<21||abs(x)>2.14));
// The wishing tree, and the landing rosette
for(const [x,z,r] of [[0,0,4.25],[40,6,5.26]]){
  const h=ground(x,z);
  for(let i=0;i<24;i++){
    let a=i*TAU/24,X=x+cos(a)*r,Z=z+sin(a)*r,Y=ground(X,Z);
    const o=box(world,i%2?0xc49575:0x9c736b,X,Y,Z,.582,.29,TAU*r/24*.932);
    o.rotation.y=-a;
    if(i%3===0){
       for(let k=0;k<7;k++){
         const a=k*TAU/7;
         tube(world,k%2?0xe99632:0xf6c571,[[X,Y+.119,Z,.037],[X+.068*cos(a),Y+.162,Z+.068*sin(a),.045],[X+.119*cos(a),Y+.183,Z+.119*sin(a),.026],[X+.146*cos(a),Y+.213,Z+.146*sin(a),.001]],8,9,.43)
       }
       ball(world,lit(0xffdb83),X,Y+.161,Z,.059,.046,.059)
    }
  }
}
const sundial=grp(scene,0,ground(0,3.8)+1.405,3.8);
for(const s of [1,1.24,1.49]){const o=ring(sundial,s<1.4?brass:gold,0,0,0,s,.039);o.rotation.y=s*1.78}
ball(sundial,gold,0,0,0,.326,.714,.326,gem);glow(sundial,0,0,0,4,0xffd468);
ticker.push((t)=>{sundial.rotation.y=t*.55;sundial.rotation.z=sin(t)*.24;sundial.position.y=2.56+.18*sin(t*1.71)});
// Eight skygates make a single flying course above the island.
const rings=[[36,16,2],[23,20,-9],[3,19,-28],[-20,19,-24],[-39,14,1],[-25,13,25],[4,16,36],[30,17,23]].map((p,i)=>{
 let g=grp(scene,...p);
 const v=[[23,-9],[3,-28],[-20,-24],[-39,1],[-25,25],[4,36],[30,23],[40,6]][i];
 g.rotation.y=atan2(v[0]-p[0],v[1]-p[2]);
 const m=new T.MeshBasicMaterial({color:0xffdc6c});
 ring(g,m,0,0,0,3.75,.038,false,107);ring(g,brass,0,0,0,4.01,.041,false,116);
 for(let s of [-1,1]){
    tube(g,s<0?0xb07723:0xf7d268,Array.from({length:241},(_,j)=>{
       let a=TAU*j/240,d=3.876+.091*sin(24*a)*s;
       return [cos(a)*d,sin(a)*d,.064*cos(a*24)*s,.035+.021*cos(a*12)]
    }),7,380)
 }
 for(let j=0;j<36;j++){
    const a=TAU*j/36,R=3.872;
    ring(g,j%3?brass:m,R*cos(a),R*sin(a),0,.096,.014,false,13)
 }
 for(let j=0;j<12;j++){let a=j*TAU/12;ball(g,m,3.88*cos(a),3.88*sin(a),0,.054,.067,.039)}
 merge(g);let lamp=g.children.find(c=>c.material===batchB);lamp.material=lamp.material.clone();
 return {g,index:i,p:V(...p),done:false,color:lamp.material};
});
// Wind-cut crowns crest each floating island.
{
 const oldSeed=seed;
 for(let [x,y,z,r] of skyRoots){
  for(let j=0;j<5;j++){
   const a=2.4*j,u=.216*r*cos(a),v=.2*r*sin(a),b=y+r*(.672+.24*rand());
   tube(world,0x74504a,[[x+.1,y+.493*r,z,.043*r],[x+u*.74,y+r*.567,z+.73*v,.027*r],[x+u,b,z+v,.015*r]],6,6);
   puff(x+u,b,z+v,r*ran(.163,.268),x>20?russet:roses)
  }
 }
 seed=oldSeed
}
merge(world,true);
const white=mat(0xffffff);
const stoneShape=wornBoulder(3,true).clone();texturedGeometry({geometry:stoneShape},.098);
// Keep generated undergrowth and boulders below the timber terrace.
const outsideDeck=([x,,z])=>hypot(x-teaHouse.x,z-teaHouse.z)>teaHouse.r+.46;
for(let rock of rocks){
 const [x,,z,w,h,d]=rock;
 if(hypot(x+37.71,z+24.217)<max(w,d)+.48)rock[1]=ground(x,z)-h*.95;
}
clusterInstances(stoneShape,rockMat,rocks.filter(outsideDeck),true,26,wornBoulder(3,false),24);
const canopyShape=new T.SphereGeometry(1,16,11);texturedGeometry({geometry:canopyShape},.19);
const canopyMat=detailSurface(new T.MeshLambertMaterial(),'treetops',['moss'],`
   vec3 bark=rockTri(t_moss,p*.442,n);
   diffuseColor.rgb=paint*pow(luma(bark)*2.04,1.67)*.87;
   perturb(normal,luma(bark),.105*fade);`);
clusterInstances(canopyShape,canopyMat,crowns.map(([x,y,z,w,h,d,...a])=>[x,y,z,.731*w,.719*h,.702*d,...a]),true,32,wornBoulder(6,false),28);
const pinePad=grid(27,9,(u,v)=>{
 let a=u*TAU,k=.69+.174*sin(8*a+v*2)+.114*cos(a*5-3*v)+.083*sin(11*a+v*7);
 let d=(1.-v)*k*ss(-.01,.128,v);
 return [d*cos(a),v-.416-.212*d+.068*cos(a*7)*d,d*sin(a)]
},true,true);
stamp(pinePad,white,pins.map(([x,y,z,w,h,d,...a])=>[x,y,z,.705*w,.889*h,.705*d,...a]),true);
tiles(frond,frondMat(true),pineNeedles,78);
const canopySpray=frondMat();
tiles(frond,canopySpray,leaves.map(([x,y,z,w,h,d,c,a,b,k])=>[x,y,z,2.09*w,h*1.642,d*1.776,c,a,b,k]),81);
tiles(frond,canopySpray,greenBush.filter(outsideDeck),46);
// Herbs share the veined surface material with the forest understory.
tiles(tuft3,grasses,grassNear.filter(outsideDeck),low?12:15);
tiles(new T.CylinderGeometry(.69,1,1,4,1,true),white,blooms,31);
tiles(petalModel,silky,petals,34);
tiles(stone,white,buds,31);
const flecks=new T.BufferGeometry(),cloudSeed=[];
for(let i=0;i<3400;i++)cloudSeed.push(ran(-58,58),ran(0,17),ran(-54,56));
flecks.setAttribute('position',new T.Float32BufferAttribute(cloudSeed,3));
const motes=new T.Points(flecks,new T.PointsMaterial({color:0xfffbc4,size:.14,transparent:true,opacity:.91,depthWrite:false,map:soft,blending:T.AdditiveBlending}));
scene.add(motes);
const drifting=[];
for(let i=0;i<1110;i++){
 let a=rand()*TAU,r=ran(0,16);drifting.push([cos(a)*r,ran(.2,18),sin(a)*r+ran(0,9),.071,.029,.048,choose([0xff8699,0xffd2db,0xffbca7]),ran(0,PI),ran(0,PI),ran(0,PI)])
}
const fall=stamp(petalModel,silky,drifting,false,false);
const floatM=new T.Object3D();
ticker.push((t)=>{
 motes.position.set(1.7*sin(t*.68),1.37+sin(t*.42),1.06*cos(t*.54));
 for(let i=0;i<drifting.length;i++){
   let [x,y,z,w,h,d]=drifting[i],q=(y+18-((t*(.61+i%6*.084))%18))%18;
   floatM.position.set(x+(1.7+storm.value.w)*sin(t*.78+y),q+1,z+2*cos(t*.56+y));
   floatM.rotation.set(t*.95+z,x+t*1.36,q);floatM.scale.set(w,h,d);floatM.updateMatrix();fall.setMatrixAt(i,floatM.matrix)
 }
 fall.instanceMatrix.needsUpdate=true;
});


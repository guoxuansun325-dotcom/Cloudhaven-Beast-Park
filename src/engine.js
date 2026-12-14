// 云栖奇兽园 • scene kit, seeded construction and batch utilities
import * as T from 'three';
const {PI,abs,min,max,hypot,sqrt,cos,sin,atan2,exp,floor,pow}=Math,TAU=2*PI;
const V=(...a)=>new T.Vector3(...a), C=c=>new T.Color(c),lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>max(a,min(b,x));
const ss=(a,b,x)=>{let t=cl((x-a)/(b-a));return t*t*(3-2*t)},gauss=x=>exp(-x*x);
let seed=921021;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const ran=(a,b)=>lerp(a,b,rand()), choose=a=>a[floor(rand()*a.length)],wrap=a=>atan2(sin(a),cos(a));
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search), touch=matchMedia('(pointer:coarse)').matches;
// Fixed photographic sessions reproduce the same action, weather, lens and time.
const shotTable=/*PLATES*/, take=shotTable[Number(params.get('take'))-1];
if(take){
 for(const [key,value] of new URLSearchParams(take[1]))params.set(key,value);
 params.set('ultra','');
}
const low=touch||params.has('low'), fixed=params.has('t'), clean=params.has('clean');
let now=Number(params.get('t')||0),night=+params.has('night');
const scene=new T.Scene(), cam=new T.PerspectiveCamera(66,1,.042,490);
cam.rotation.order='YXZ';scene.add(cam);
if(!$('world').getContext('webgl2',{antialias:true,powerPreference:'high-performance'})){
 $('loading').textContent='需要 WebGL 2，请开启浏览器硬件加速后刷新。';throw Error('No WebGL2')
}
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',canvas:$('world')});
const screen=renderer.domElement;
renderer.shadowMap.enabled=!low;renderer.shadowMap.type=T.PCFShadowMap;
const daylight=new T.HemisphereLight(0xfff8f4,0xdbc4ed,1.79),sun=new T.DirectionalLight(0xffedc3,2.02);
scene.add(daylight,sun,sun.target);
sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:1,far:134});
const shadowSize=params.has('ultra')?4096:2048;
sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.normalBias=.028;sun.shadow.bias=-.00017;sun.shadow.radius=shadowSize===4096?3.32:2.69;
const polarSun={value:0};
const sunDir=V(-.343,.413,-.931).normalize();
scene.fog=new T.FogExp2(0xb7ecee,.0145);
const world=new T.Group();scene.add(world);
function grp(parent=scene,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const libs=new Map(),mats=new Map(),basic=new Map();
function geo(key,make){if(!libs.has(key))libs.set(key,make());return libs.get(key)}
function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
function lit(c){if(!basic.has(c))basic.set(c,new T.MeshBasicMaterial({color:c}));return basic.get(c)}
const brass=new T.MeshStandardMaterial({color:0xffbd51,roughness:.34,metalness:.28}),gold=lit(0xffef94);
function obj(parent,geometry,m,x=0,y=0,z=0,w=1,h=1,d=1){
  const o=new T.Mesh(geometry,mat(m));parent.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);
  o.castShadow=!o.material.isMeshBasicMaterial;o.receiveShadow=true;return o
}
const round=new T.SphereGeometry(1,18,13), loRound=new T.SphereGeometry(1,10,7),stone=new T.DodecahedronGeometry(1),gem=new T.OctahedronGeometry(1),cube=new T.BoxGeometry(1,1,1);
const ball=(p,m,x,y,z,w,h=w,d=w,g=round)=>obj(p,g,m,x,y,z,w,h,d);
function wornBoulder(k,detail){
 return geo('gneiss'+k+'_'+detail,()=>grid(detail?19:9,detail?11:6,(u,v)=>{
   let a=TAU*u,y=-cos(PI*v),q=sin(PI*v),f=signPower=>Math.sign(signPower)*pow(abs(signPower),.761);
   let h=1+.131*sin(3*a+k+1.6*y)+.119*sin(5*a-.81*y)+.069*cos(6.9*y+k)+.049*sin(8*a+3*y+k),r=pow(q,.619)*h;
   if(detail){
     const shear=6*a+k+sin(1.67*y+k),crack=ss(.77,.99,cos(shear+.37*sin(3*a)));
     r*=1-.126*crack+.037*sin(11*a+4*y)+.054*ss(-.58,.276,sin(8.5*y+1.47*cos(2*a+k)));
   }
   return [r*f(cos(a))+.17*y*sin(k),f(y)+.146*q*sin(a*3+k)+.066*q*sin(y*6+a*7),r*f(sin(a))+.122*y*cos(k)]
 },true,true))
}
function peb(p,m,x,y,z,w,h=w,d=w){
 const k=abs(floor(x*5+z*11+y*3))%7;
 const o=obj(p,wornBoulder(k,max(w,d,h)>.8),m,x,y,z,w,h,d);
 o.userData.finish=2;return o
}
function easedBlock(w,h,d){
 const m=min(w,d,h)*.145;
 const abc=[w,h,d].map(i=>.5-cl(Math.round(96*m/i)/96,.004,.17));
 return geo('eased'+abc.join('/'),()=>{
  let p=[],n=[],ix=[],uv=[];
  for(let a=0;a<3;a++)for(let s of [-1,1]){
   let b=(a+1)%3,c=(a+2)%3;
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    let v=[0,0,0];v[a]=s*.5;
    v[b]=[-.5,-abc[b],abc[b],.5][i];v[c]=[-.5,-abc[c],abc[c],.5][j];
    let delta=v.map((x,i)=>(x-cl(x,-abc[i],abc[i]))/(.5-abc[i])),id=p.length/3;
    const nor=V(...delta).normalize().toArray();
    p.push(...v.map((x,i)=>cl(x,-abc[i],abc[i])+nor[i]*(.5-abc[i])));n.push(...nor);uv.push(i/3,j/3);
    if(i<3&&j<3)ix.push(...(s===1?[id,id+1,id+4,id+4,id+1,id+5]:[id,id+4,id+1,id+4,id+5,id+1]))
   }
  }
  let g=new T.BufferGeometry();g.setIndex(ix);for(let [name,v,k] of [['position',p,3],['normal',n,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(v,k));return g
 })
}
const box=(p,m,x,y,z,w,h,d)=>obj(p,min(w,h,d)>.059&&max(w,h,d)>.51?easedBlock(w,h,d):cube,m,x,y,z,w,h,d);
function cyl(p,m,x,y,z,r,h,t=r,n=10){
  return obj(p,geo(['c',t/r,n].join('/'),()=>new T.CylinderGeometry(t/r,1,1,n)),m,x,y,z,r,h,r)
}
function pole(p,m,A,B,r,t=r,n=8){
  let a=V(...A),b=V(...B),o=cyl(p,m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,a.distanceTo(b),t,n);
  o.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize());return o;
}
function ring(p,m,x,y,z,r,t,flat=false,n=48){
  let o=obj(p,geo('r'+[r,t,n],()=>new T.TorusGeometry(r,t,7,n)),m,x,y,z);
  if(flat)o.rotation.x=PI/2;return o
}
function grid(nx,ny,fun,loop=true,invert=false){
  const pos=[],ids=[],uv=[],unit=loop?nx:nx+1;
  for(let j=0;j<=ny;j++)for(let i=0;i<unit;i++){
    const a=fun(i/nx,j/ny);
    pos.push(...a);uv.push(i/nx,j/ny);
    if(i===nx||j===ny)continue;
    let k=j*unit+i,f=j*unit+(i+1)%unit;
    if(!invert)ids.push(k,f,k+unit,k+unit,f,f+unit);else ids.push(k,k+unit,f,k+unit,f+unit,f)
  }
  let g=new T.BufferGeometry();g.setIndex(ids);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
function tube(p,m,points,n=9,steps=0,aspect=1){
  const path=new T.CatmullRomCurve3(points.map(a=>V(a[0],a[1],a[2])),false,'catmullrom',.45);
  steps=steps||max(7,(points.length-1)*4);
  const woodPath=m===0x74504a||m===0x765067;
  if(woodPath&&points[0][3]>.258){n=max(n,21);steps=max(steps,23)}
  const frames=path.computeFrenetFrames(steps,false);
  const g=grid(n,steps,(u,v)=>{
    let j=Math.round(v*steps),t=(points.length-1)*v,k=min(floor(t),points.length-2);
    let r=lerp(points[k][3],points[k+1][3],t-k);
    if(woodPath){
      const a=u*TAU,vine=sin(a*5. +v*3.1)+.656*sin(a*3.-v*4.37)+.44*sin(a*8.+v*9.41);
      r*=1.+(.071+.127*exp(-5.93*v))*vine+.044*cos(11.*a+4.91*v+1.63*sin(v*5.6));
    }
    return path.getPointAt(v).addScaledVector(frames.normals[j],r*cos(u*TAU)).addScaledVector(frames.binormals[j],r*aspect*sin(u*TAU)).toArray();
  });
  return obj(p,g,m)
}
function patch(p,m,verts,faces){
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));g.setIndex(faces.flat());g.computeVertexNormals();
  let material=mat(m).clone();material.side=T.DoubleSide;return obj(p,g,material)
}
const batchM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),batchB=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
// Collapse all still components into spatial batches, keeping pivots independent for animation.
function merge(root,spatial=false){
  const bins=new Map();root.updateWorldMatrix(true,true);
  const inv=root.matrixWorld.clone().invert(),M=new T.Matrix4(),N=new T.Matrix3(),v=V();
  root.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry,m=o.material,unlit=m.isMeshBasicMaterial;
    M.multiplyMatrices(inv,o.matrixWorld);N.getNormalMatrix(M);
    let loc=M.elements,key=+unlit+(spatial?':'+floor(loc[12]/22)+':'+floor(loc[14]/22):'');
    let b=bins.get(key);
    if(!b){b={p:[],n:[],i:[],c:[],u:[],unlit};bins.set(key,b)}
    let id=b.p.length/3,atts=g.attributes,cv=atts.color;
    const tag=o.userData.finish??([0x74504a,0x765067].includes(m.color.getHex())?1:g===stone?2:g===loRound||g===round?3:0);
    if(spatial&&!unlit)for(let i=0;i<atts.position.count;i++)b.u.push(tag);
    for(let j=0;j<atts.position.count;j++){
      v.fromBufferAttribute(atts.position,j).applyMatrix4(M);b.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(atts.normal,j).applyMatrix3(N).normalize();b.n.push(v.x,v.y,v.z);
      if(cv)b.c.push(cv.getX(j)*m.color.r,cv.getY(j)*m.color.g,cv.getZ(j)*m.color.b);else b.c.push(m.color.r,m.color.g,m.color.b);
    }
    if(g.index)for(const j of g.index.array)b.i.push(id+j);
    else for(let j=0;j<atts.position.count;j++)b.i.push(id+j)
  });
  root.clear();
  for(const b of bins.values()){
    const g=new T.BufferGeometry();g.setIndex(b.i);
    for(const [a,d] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(a,new T.Float32BufferAttribute(d,3));
    if(b.u.length)g.setAttribute("finish",new T.Float32BufferAttribute(b.u,1));
    obj(root,g,b.unlit?batchB:spatial?mass:batchM)
  }
  return root
}
function stamp(g,material,data,cast=false,receive=true,parent=scene){
  if(!data.length)return;
  let h=new T.InstancedMesh(g,material,data.length),o=new T.Object3D();
  data.forEach(([x,y,z,w,hg,d,color,rx=0,ry=0,rz=0],i)=>{
    o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(w,hg,d);o.updateMatrix();
    h.setMatrixAt(i,o.matrix);h.setColorAt(i,C(color))
  });
  h.castShadow=cast;h.receiveShadow=receive;parent.add(h);return h
}
function radial(stops){
  let a=document.createElement('canvas');a.width=a.height=128;let c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
  for(let [at,t] of stops)g.addColorStop(at,'rgba(255,255,255,'+t+')');
  c.fillStyle=g;c.fillRect(0,0,128,128);return new T.CanvasTexture(a)
}
const soft=radial([[0,1],[.24,.86],[.64,.29],[1,0]]), halo=radial([[0,1],[.12,.7],[.32,.28],[.64,.068],[1,0]]);
const shadowMat=new T.MeshBasicMaterial({map:soft,color:0x2b172b,transparent:true,opacity:.76,depthWrite:false});
const disc=new T.PlaneGeometry(1,1);disc.rotateX(-PI/2);
function contact(parent,w,d){
  let o=obj(parent,disc,shadowMat,0,.039,0,w,1,d);return o
}
const flareM=new Map();
function glow(p,x,y,z,size,color=0xffb94b,opacity=.67){
  let key=[color,opacity].join();if(!flareM.has(key))flareM.set(key,new T.SpriteMaterial({map:halo,color,transparent:true,depthWrite:false,opacity,blending:T.AdditiveBlending,fog:false}));
  const sp=new T.Sprite(flareM.get(key));sp.position.set(x,y,z);sp.scale.setScalar(size);p.add(sp);return sp
}
const blocks=[],ticker=[],effects=[];
const storm={value:new T.Vector4(0,0,0,0)},humidity={value:0},forestShade={value:0};
const barrier=(x,z,r)=>blocks.push({x,z,r});
const skyTime={value:0},shade={value:0},shadowPos=V();
function lighting(){
  skyTime.value=now;shade.value=night;
  const cloudiness=storm.value.x,fogRatio=storm.value.y,wetCloud=storm.value.z;
  scene.environmentIntensity=(.368-.277*night)*(1.-.419*cloudiness);
  daylight.intensity=(1.171+.571*cloudiness)*(1.-.316*night);
  daylight.color.copy(C(0xdeeaff)).lerp(C(0xcadcec),cloudiness).lerp(C(0xa6c3ff),night);
  daylight.groundColor.copy(C(0xb4a796)).lerp(C(0x91a7c2),cloudiness).lerp(C(0x9883be),night);
  sun.intensity=(6.625-5.52*night)*(1.-.889*cloudiness);
  sun.color.copy(C(0xffe0a4)).lerp(C(0xe2effd),cloudiness).lerp(C(0xaabfff),night);
  const p=cam.position;
  const sunset=ss(81,33,hypot(p.x-87,p.z+157))*(1-night)*(1-.631*cloudiness);
  polarSun.value=sunset;
  // Preserve moonlit habitats and the polar sunset.
  const fair=summerLight.value=(1-ss(.02,.85,night))*(1-ss(.005,.93,cloudiness))*(1-.94*sunset);
  daylight.color.lerp(C(0xc6ebff),fair);
  daylight.groundColor.lerp(C(0xbcc9d1),fair*.92);
  daylight.intensity*=1+.439*fair;
  scene.environmentIntensity*=1+.163*fair;
  sun.color.lerp(C(0xfff5dc),fair);
  sun.intensity*=1-.154*fair;
  sunDir.set(-.343,.413-.193*sunset+.267*fair,-.931).normalize();
  sun.color.lerp(C(0xffb270),sunset);sun.intensity*=1-.323*sunset;
  const redGrove=ss(24,8,hypot(p.x-36,p.z-14))*(1-night);
  sun.color.lerp(C(0xffb36a),redGrove*.58);
  const atrium=ss(20,9,hypot(p.x,p.z-40))*(1-cloudiness)*(1-night);
  sun.intensity*=1+.165*atrium;
  daylight.intensity*=1-.11*atrium-.062*redGrove;
  daylight.groundColor.lerp(C(0x8983a8),sunset);
  daylight.color.lerp(C(0xc4caec),sunset);daylight.intensity*=1-.146*sunset;
  sun.target.position.set(Math.round(p.x/2)*2,p.x>76||p.z< -78?Math.round((p.y-1.63)/2)*2:2,Math.round(p.z/2)*2);
  if(p.x< -193){
    daylight.intensity*=1.047;sunDir.set(-.991,.791+.148*fair,-.496).normalize();
    sun.intensity*=1.21;
    sun.target.position.set(-314,17,112)
  }
  sun.position.copy(sun.target.position).addScaledVector(sunDir,75);
  scene.fog.color.copy(C(0xa4c3de)).lerp(C(0xb4cadb),cloudiness).lerp(C(0xd6e3e3),fogRatio).lerp(C(0x384667),night);
  scene.fog.color.lerp(C(0xc59499),sunset).lerp(C(0x66b4ee),fair);
  scene.fog.density=(lerp(.00758,.0157,night)+fogRatio*.024+wetCloud*.0041)*lerp(1,.52,ss(5,27,p.y))*(1-.214*sunset)*(p.x< -193?.478:1)*(1-.233*fair);
}


// Split distant habitats before frustum culling. The shadow and mirror
// cameras get their own frustum tests on the very same instance buffers.
function clusterInstances(mesh,mat,data,cast=true,size=30,alternate=null,near=21,parent=scene){
 const chunks=new Map();
 for(let t of data){
   const key=floor(t[0]/size)+':'+floor(t[2]/size);
   if(!chunks.has(key))chunks.set(key,[]);
   chunks.get(key).push(t)
 }
 for(const list of chunks.values()){
   const item=stamp(mesh,mat,list,cast,true,parent);
   if(!alternate)continue;
   item.computeBoundingSphere();
   const center=item.boundingSphere.center,limit=near+item.boundingSphere.radius;
   const hull=item.boundingSphere.clone();hull.radius+=.81;
   item.boundingSphere=hull;
   sceneryLevels.push({item,mesh,alternate,center,limit})
 }
}
const sceneryLevels=[];

// The atlas is shared between the terrain sampler, trail paint, spawn positions and paper map.
const places=[
  {name:'风铃花原',sub:'花丛里的小伙伴',x:0,z:44,yaw:0,hue:'#a0d16c'},
  {name:'祈愿花庭',sub:'古树下听一曲花铃',x:0,z:12,yaw:0,hue:'#f496ac'},
  {name:'星落湖',sub:'木栈桥边钓星鱼',x:-28,z:9,yaw:PI/2,hue:'#66ccdd'},
  {name:'月光菌林',sub:'萤光蘑菇与夜行动物',x:-35,z:-24,yaw:0,hue:'#ae98e7'},
  {name:'霜晶峡谷',sub:'雪松、冰晶和白绒毛',x:26,z:-27,yaw:-.14,hue:'#c4e7ed'},
  {name:'赤霞龙岭',sub:'龙背上的穿环旅行',x:36,z:14,yaw:-.41,hue:'#efa65c'}
];
for(const [i,a] of frontier.entries())places.push({...a,z:a.z+[13.44,17,13][i],yaw:0});
const teaHouse={x:-24.9,z:40.9,y:2.49,r:4.58};
places.push({name:'喵喵区',sub:'鱼干、软垫和五只晒太阳的小猫',x:teaHouse.x,z:teaHouse.z+3.82,yaw:0,hue:'#c59868'});
places.push({name:'杻阳泽',sub:'听鹿蜀回应你的歌声',x:-314,z:171,yaw:0,hue:'#e0bd73'});
const pxZ=(x,z)=>hypot(x,z);
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
function area(x,z){
 if(x< -193)return 10;
 const far=beyond(x,z);if(far>=0)return far;
 if(hypot(x-teaHouse.x,z-teaHouse.z)<7.6)return 9;
 if(hypot(x+39,z-6)<19)return 2;
 if(z< -11&&x< -7)return 3;
 if(z< -13&&x>=-7)return 4;
 if(x>22)return 5;
 return z>21?0:1;
}
const routes=[[[0,67],[-2,54],[0,44],[.2,35],[-1.5,23],[0,12],[0,4]],
 [[0,10],[-12,6],[-22,9],[-31,9]], [[-14,7],[-17,-10],[-35,-24],[-39,-40]],
 [[-35,-24],[-17,-37],[-2,-35],[16,-30],[26,-27],[33,-38]],
 [[0,8],[9,-6],[16,-19],[26,-27]],[[26,-27],[44,-13],[43,1],[36,14],[28,27],[12,34],[0,35]],
 [[0,12],[12,15],[26,11],[36,14],[40,6]],
 [[0,35],[-14,31],[-21,21],[-22,9]]];
const segments=routes.flatMap(route=>route.slice(1).map(([x,z],i)=>{
 let [a,b]=route[i],dx=x-a,dz=z-b;return [a,b,dx,dz,1/(dx*dx+dz*dz)]
}));
function track(x,z){
 let nearest=1e5;
 for(let i=0;i<segments.length;i++){
  const [a,b,u,v,k]=segments[i],dx=x-a,dz=z-b,t=cl((dx*u+dz*v)*k);
  nearest=min(nearest,(dx-u*t)**2+(dz-v*t)**2)
 }
 return min(sqrt(nearest),abs(hypot(x,z)-9.5))
}
const edge=(x,z)=>{let a=atan2(z,x);return 70+3*sin(5*a)+3*cos(3*a)+2*sin(a*9)};
const lake=(x,z)=>hypot(x+39,(z-6)*1.14)+.71*sin(.37*x+z*.19)+.33*cos(z*.56);
const bumps=(x,z)=>sin(x*.26+sin(z*.09))*.235+.187*sin(z*.283+x*.085)+.075*cos(x*.52+z*.34);
function ground(x,z){
 let r=hypot(x,z),d=lake(x,z),coast=ss(edge(x,z)-7,edge(x,z)+1,r);
 let h=1.04+bumps(x,z)+.11*sin(x*.071-z*.23);
 h+=ss(9,51,-z)*3.55+ss(15,46,x)*1.89+1.3*gauss((x+13)/12)*gauss((z-21)/9);
 h+=2.65*gauss((r-56)/8)*(1+.5*cos(.17*x)*sin(.2*z));
 h=lerp(.95,h,ss(3,13,r));
 h=lerp(-1.66,h,ss(12,19.5,d));
 return lerp(h,-2.6,coast);
}
const pier=(x,z)=>x>=-32&&x<=-20&&abs(z-9)<1.92;
function foot(x,z){
 if(x< -193)return bankRise(x+314,z-112);
 if(x<-19&&z>34){const r=hypot(x-teaHouse.x,z-teaHouse.z);if(r<5.36)return max(ground(x,z),teaHouse.y-.19*cl(Math.ceil((r-teaHouse.r)*4.3),0,4))}
 return trailHeight(x,z)??(pier(x,z)?max(.91,ground(x,z)):ground(x,z))}
buildCrossings();
function surfaceColor(x,z,h){
  let t=bumps(x*2,z*2),n=sin(x*4.28+cos(z*3.65))*cos(z*3.4)+.51*sin(z*9.5+x*6.45);
  let c=C(0x82bc62).lerp(C(0xc7d95d),cl(.32+.62*t+.2*sin(x*.6-z*.4)));
  c.lerp(C(0x70a998),ss(-3,-16,z));
  c.lerp(C(0x557aa1),ss(-8,-24,z)*ss(-6,-18,x));
  c.lerp(C(0xd1ebf4),ss(-11,-26,z+t*3)*ss(-12,9,x+t));
  c.lerp(C(0xf2ad4b),ss(15,38,x)*ss(-22,1,z));
  c.lerp(C(0xccbf78),ss(21,15,lake(x,z)));
  c.lerp(C(0xefd394),ss(.82,.24,h));
  const pathWidth=track(x,z)-.15*sin(x*1.45+z*1.41)-.09*n;
  let path=C(0xf4d495).lerp(C(0x96a4bd),ss(-5,-25,z)*ss(-4,-18,x)).lerp(C(0xbcdae3),ss(-7,-29,z)*ss(-12,12,x));
  c.lerp(path,ss(2.28,1.26,pathWidth)*ss(.14,.59,h));
  c.multiplyScalar(1+.038*n+.077*t+.032*cos(x*2-z)*cos(x+3*z));
  return c;
}
const size=166,sub=low?306:436;
const terrain=new T.PlaneGeometry(size,size,sub,sub);terrain.rotateX(-PI/2);
const dataT=terrain.attributes.position,tint=[];
for(let i=0;i<dataT.count;i++){
 let x=dataT.getX(i),z=dataT.getZ(i),y=ground(x,z);
 dataT.setY(i,y);let c=surfaceColor(x,z,y);tint.push(c.r,c.g,c.b);
}
terrain.computeVertexNormals();terrain.setAttribute('color',new T.Float32BufferAttribute(tint,3));
const island=grp(scene),terrainPaint=landMaterial();
// All tiles share the original height samples and smoothed edge normals.
// The underwater perimeter is outside the navigable and visible shore.
for(let x=0;x<sub;x+=83)for(let z=0;z<sub;z+=83){
  const g=new T.BufferGeometry(),ix=[];
  for(let j=z;j<min(z+83,sub);j++)for(let i=x;i<min(x+83,sub);i++){
    let s=j*(sub+1)+i;
    if(dataT.getX(s)**2+dataT.getZ(s)**2>76*76)continue;
    ix.push(s,s+sub+1,s+1,s+sub+1,s+sub+2,s+1)
  }
  if(!ix.length)continue;
  for(let [key,attr] of Object.entries(terrain.attributes))g.setAttribute(key,attr);
  g.setIndex(ix);
  const u=(x+min(sub,x+83))*.5,v=(z+min(sub,z+83))*.5;
  g.boundingSphere=new T.Sphere(V((u/sub-.5)*size,3,(v/sub-.5)*size),.71*83*size/sub+1.59);
  obj(island,g,terrainPaint).castShadow=false;
}
const waterMat=new T.ShaderMaterial({uniforms:{tm:skyTime,dark:shade},vertexShader:`
varying vec3 w;
void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
fragmentShader:`
 varying vec3 w; uniform float tm,dark;
 void main(){
   vec3 V=normalize(cameraPosition-w);
   float d=distance(w,cameraPosition);
   vec2 p=w.xz;
   float wave=sin(p.x*4.+tm*1.8+sin(p.y*1.9+tm))+sin(p.y*9.+p.x*1.7-tm*1.5)+.4*sin(p.y*19.+tm*3.);
   float lake=length((p+vec2(39.,-6.))*vec2(1.,1.14))+.71*sin(.37*p.x+p.y*.19)+.33*cos(p.y*.56);
   float f=pow(1.-max(.0,V.y),3.);
   vec3 c=mix(vec3(.035,.63,.698),vec3(.37,.88,.816),smoothstep(7.,16.,lake));
   c=mix(c,vec3(.67,.919,1.),f*.87)+wave*.019;
   float foam=smoothstep(2.03,2.38,wave)*(1.-smoothstep(18.,80.,d))+.65*smoothstep(14.74,15.14,lake+wave*.145)*(1.-smoothstep(15.25,15.35,lake));
   c+=vec3(.58,.54,.4)*foam;
   c=mix(c,vec3(.71,.91,.98),smoothstep(32.,140.,d));
   c=mix(c,vec3(.18,.23,.47)+c*.127+vec3(.3,.46,.57)*foam,dark);
   gl_FragColor=vec4(c,1.);
 }`});
const water=placeWater();
function placeWater(){const o=obj(scene,new T.PlaneGeometry(800,800),waterMat);o.rotation.x=-PI/2;o.castShadow=false;return o}
const sky=new T.Mesh(new T.SphereGeometry(410,48,30),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{fair:summerLight,cloudSheet:{value:tex.cloudlight},twilight:polarSun,tm:skyTime,dark:shade,climate:storm,sunDir:{value:sunDir},hdri:{value:tex.sky}},
 vertexShader:`varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
 fragmentShader:seascapeGL+`varying vec3 ray;uniform sampler2D hdri;uniform float twilight,tm,dark;uniform vec4 climate;uniform vec3 sunDir;
 float h(vec2 p){vec3 s=fract(p.xyx*vec3(.1031,.1030,.0973));s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){
  vec3 d=normalize(ray);float a=max(0.,dot(d,sunDir));
  vec3 c=mix(vec3(.805,.95,.993),vec3(.115,.57,.92),smoothstep(.0,.79,d.y));
  vec3 nc=mix(vec3(.445,.345,.67),vec3(.025,.056,.21),smoothstep(.0,.62,d.y));
  vec2 uv=d.xz/max(.055,d.y+.061)*2.45+vec2(tm*.012,0.);
  float m=.57*n(uv)+.235*n(uv*2.27)+.125*n(uv*4.19)+.07*n(uv*9.33);
  float cover=smoothstep(.491,.649,m)*smoothstep(.023,.184,d.y);
  c=mix(c,mix(vec3(.80,.913,1.),vec3(1.,.99,.926),smoothstep(.54,.716,m)),cover);
  nc=mix(nc,vec3(.354,.272,.57),cover*.53);
  vec2 pts=uv*26.;nc+=smoothstep(.976,.997,h(floor(pts)))*(1.-smoothstep(.01,.127,length(fract(pts)-.5)))*.95;
  vec3 photo=texture2D(hdri,vec2(atan(d.z,d.x)*.15915494+.118,asin(clamp(d.y,-1.,1.))*.31830988+.50)).rgb;
  photo=clamp((photo-.42)*1.21+.47,0.,1.);
  c=mix(c,photo*vec3(.941,1.082,1.18),smoothstep(.0,.46,d.y)*.636);
  float cumulus=n(vec2(uv.x*.422,uv.y*.281+tm*.008));
  vec3 skyCast=mix(vec3(.727,.786,.862),vec3(.516,.608,.711),climate.z)+.306*(.48*cumulus+.52*m-.526);
  c=mix(c,skyCast,climate.x*(.762+.238*smoothstep(.21,.62,m)));
  c=mix(c,vec3(.839,.891,.927),climate.y*.717);
  nc=mix(nc,vec3(.168,.212,.31)+.121*m,climate.x*.81);
  if(dark>.087&&d.y>.07){
    float angle=atan(d.x,-d.z);
    float phase=angle*3.11+.56*sin(2.38*angle+tm*.2);
    float h1=d.y-.511-.086*sin(phase+tm*.21)-.052*sin(2.3*phase);
    float strand=n(vec2(angle*127.-tm*.726,d.y*3.));
    float curtain=smoothstep(-.087,.013,h1)*(1.-smoothstep(.047,.44,h1))*(.384+.535*strand);
    vec3 arc=mix(vec3(.087,.69,.546),vec3(.423,.136,.635),smoothstep(.031,.298,h1));
    nc+=arc*curtain*(1.-smoothstep(1.016,2.3,abs(angle)));
  }
  vec3 sunset=mix(vec3(1.19,.634,.352),vec3(.46,.39,.64),smoothstep(.018,.524,d.y));
  sunset=mix(sunset,vec3(.181,.377,.724),smoothstep(.46,.94,d.y));
  c=mix(c,sunset+.093*vec3(m+.6*photo.r),twilight*.891);
  c=mix(c,nc,dark);
  c+=mix(vec3(1.,.81,.45),vec3(.44,.72,1.),dark)*(.338*pow(a,7.)+.893*pow(a,180.)+smoothstep(.9996,.99985,a))*(1.-climate.x*.946);
  vec3 outputLight=pow(max(c,vec3(.0)),vec3(2.2));
  if(fair>.001){
    vec3 noon=cloudDome(d,tm);
    vec2 winds=vec2((d.x-.261*d.z)*6.87+tm*.006,d.y*79.+.66*d.z+1.98*sin(d.x*3.17+d.z));
    float wisps=n(winds)*.62+n(winds*2.14)*.38;
    noon+=vec3(.014,.041,.061)*smoothstep(.562,.894,wisps)*smoothstep(.24,.62,n(d.xz*13.2+tm*.016))*smoothstep(.08,.291,d.y)*(1.-smoothstep(.46,.841,d.y));
    noon+=vec3(1.,.964,.821)*(.068*pow(a,9.)+.73*pow(a,182.)+4.5*smoothstep(.9994,.99987,a));
    outputLight=mix(outputLight,noon,fair);
  }
  gl_FragColor=vec4(outputLight,1.);
 }`}));
scene.add(sky);sky.renderOrder=10;
// Distant ridges, floating crags and ribbons of falling water.
// Distant juniper thickets are seated on the actual sampled outcrop vertices.
// Their broken silhouette and isolated buttresses give scale on the flight path.
const cragTops=[];
function ridgeCover(mesh,radius,height,idx){
 if(hypot(mesh.position.x,mesh.position.z)>183||height<24)return;
 const attr=mesh.geometry.attributes.position;
 const saved=seed;seed=92785+idx*911;
 for(let j=0;j<11;j++){
   const u=floor(rand()*38),v=min(36,floor(ran(20,37.5)));
   const f=V().fromBufferAttribute(attr,u+38*v).add(mesh.position);
   cragTops.push([f.x,f.y,f.z,cl(height*.056,1.49,4.67)*ran(.62,1.14),j%3===0])
 }
 seed=saved
}
const peaks=[],clouds=[],rocks=[],glints=[],skyRoots=[],islets=[];
for(let i=0;i<72;i++){
 let a=i*TAU/72,d=ran(95,151),h=ran(10,47),r=ran(9,26);
 if(cos(a)>-.22){d+=188+37*cos(a*4);h*=1.56;r*=1.35}
 peaks.push([d*cos(a),h*.32,d*sin(a),r,h*1.51,r*.76,choose([0x455877,0x455a73,0x556f7c]),0,a,ran(-.25,.25)]);
}
for(let i=0;i<peaks.length;i++){
 const [x,y,z,r,h,,c]=peaks[i];const rock=pillar(world,c,x,y,z,r*1.74,h,ran(.03,.32),i*1.617);
 ridgeCover(rock,r,h,i)
}
for(let i=0;i<22;i++){
 let a=TAU*i/22,d=ran(83,148),h=ran(17,46);
 for(let j=0;j<10;j++)clouds.push([d*cos(a)+ran(-18,18),h+ran(-1,3),d*sin(a)+ran(-6,6),ran(7,17),ran(2,6),ran(6,14),0xfff5fd]);
}
// The panorama supplies the distant cloud bank.
function floating(x,y,z,r,waterfall=false){
 const g=grp(world,x,y,z);islets.push({x,y,z,r});
 pillar(g,0x857667,0,-r*.84,0,.96*r,1.68*r,.08,x).rotation.x=PI;
 for(let j=0;j<13;j++){
  let a=j/13*TAU;
  peb(g,choose([0x737672,0x988363,0x948771]),cos(a)*r*.65,-r*.32,sin(a)*r*.65,.32*r,ran(.39,.88)*r,.3*r);
  peb(g,choose([0x8aa048,0x677e36]),cos(a)*r*.735,-.014*r,sin(a)*r*.735,.36*r,.16*r,.32*r);
 }
 peb(g,0x7c973e,0,0,0,.988*r,.214*r,r);
 for(let j=0;j<5;j++)peb(g,0x7786a5,ran(-.9,.9)*r,-ran(.57,1.044)*r,ran(-.8,.8)*r,ran(.04,.118)*r);
 for(let k=0;k<3;k++){
  let a=k*2.25;let X=cos(a)*r*.48,Z=sin(a)*r*.48;
  skyRoots.push([x+X,y,z+Z,r]);
  tube(g,0x74504a,[[X,0,Z,.067*r],[X-.047*r,.328*r,Z+.059*r,.034*r],[X+.067*r,.53*r,Z,.029*r],[X+.04*r,.749*r,Z,.007*r]],13,17);
  for(let j=0;j<6;j++){
    let b=j*2.39;
    tube(g,0x74504a,[[X+.058*r,.49*r,Z,.024*r],[X+.132*r*cos(b),.616*r,Z+.11*r*sin(b),.016*r],[X+.176*r*cos(b),.699*r,Z+.166*r*sin(b),.003*r]],7,9)
  }
  // Save blossom colours for the long-range crown meshes.
  skyRoots[skyRoots.length-1].petals=Array.from({length:3},()=>choose([0xff96b2,0xffb78c,0xffda9e]))
 }
 if(waterfall){
   let a=atan2(-x,-z),f=grp(scene,x,y,z);f.rotation.y=a;
   const curtain=obj(f,grid(77,61,(u,v)=>[(u-.5)*(r*.316+v*v*2.39),-v*y*1.21+.119*r,r*(.822+.278*ss(-.013,.161,v))+.151*sin(39*u)+.296*sin(9*u+3*v)+.109*sin(23*v+u*6)*v],false),
     new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{tm:skyTime,dark:shade},
     vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`varying vec2 st;uniform float tm,dark;
     float h(vec2 p){vec3 s=fract(p.xyx*vec3(.1031,.1030,.0973));s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);}
     float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
     void main(){
       float t=sqrt(st.y+.053)*37.-tm*8.17;
       float push=noise(vec2(st.x*8.2,t*.288))-.5;
       
       float branch=st.x+.013*sin(21.*st.y+9.*st.x)+(.006+.066*st.y)*push;
       vec2 uv=vec2(branch*69.+.42*sin(t*1.37+st.x*36.),t);
       float n=noise(uv*vec2(.58,1.13))+.77*noise(uv*vec2(1.34,3.74))+.39*noise(uv*4.7);
       float grain=noise(vec2(branch*19.3,st.y*7.8+push*.5))+noise(uv*vec2(.126,1.94))*.32;
       float wisps=noise(uv*vec2(.37,2.3))*.51+noise(uv*2.66)*.41;
       float edge=abs(st.x*2.-1.)+.162*(wisps-.41);
       float a=smoothstep(.21,.836,grain+.171*n+.231*push-.478*pow(edge,4.))*(1.-smoothstep(.81,1.,edge));
       float broken=noise(vec2(branch*93.+st.y*6.,t*5.2));
       a*=mix(1.,.16+1.23*smoothstep(.16,.88,broken),smoothstep(.37,.91,st.y));
       vec3 color=mix(vec3(.184,.512,.625),vec3(.934,1.011,1.069),smoothstep(.65,1.61,n+.31*wisps));
       gl_FragColor=vec4(color*(1.-.656*dark),(1.-smoothstep(.71,.913,st.y))*a*(.202+.251*grain+.331*wisps+.217*push+.078*st.y));
     }`}));
   curtain.castShadow=false;curtain.renderOrder=2;
 }
}
for(const a of [[-31,21,-39,4.7,true],[19,32,-25,5,true],[-56,26,3,7,true],[47,20,35,6,true],[-46,26,56,5],[2,25,-71,9,true],[72,32,-40,8],[32,14,75,4],[-67,40,-36,7]])floating(...a);

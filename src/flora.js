// Wind driven meadow and pennant leaves
const trunks=[],crowns=[],leaves=[],pins=[],blooms=[],petals=[],buds=[],blades=[],herbs=[],mineral=[],shrooms=[];
function leafMat(){
  let m=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});
  m.onBeforeCompile=s=>{
    s.uniforms.clock=skyTime;s.uniforms.flow=storm;
    s.vertexShader='uniform float clock;uniform vec4 flow;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 place=instanceMatrix[3].xyz;
    float w=clock*1.85+place.x*.791+sin(place.z*.52)+place.z*.61;
    float bend=position.y*(.69+.642*max(0.,position.y));
    float gust=sin(dot(place.xz,vec2(.37,.283))-clock*1.696);
    transformed.x+=(.097*sin(w)+.036*cos(w*2.31)+(.149+.117*gust)*flow.w)*bend;
    transformed.z+=.091*sin(w*.84)*bend;`)
  };return m
}
const leafM=leafMat();
const leafGeo=grid(6,12,(u,v)=>{
 const s=sin(PI*v);
 return [(u-.5)*s*(.733+.055*sin(26.*v)),v*(1.-.128*v)-.051*s*abs(u-.5),-v*v*.76+.107*s*sin(PI*u)+.049*sin(v*16.)*s*(u-.41)]
},false,true);
function tuft(x,y,z,r,col,n=10){
 for(let i=0;i<n;i++)herbs.push([x,y-.05,z,r*ran(.21,.44),r*ran(.54,1.2),r,col,ran(-.45,.24),TAU*i/n,ran(-.35,.35)])
}
function petalsAt(x,y,z,s,c,wide=false){
 let n=wide?7:5;
 for(let j=0;j<n;j++){
   let a=j*TAU/n+.3,r=s*.612;
   petals.push([x+r*cos(a),y+.125*s,z+r*sin(a),s*.63,s*.255,s*.435,c,0,-a,.26])
 }
 buds.push([x,y+.175*s,z,s*.412,s*.36,s*.412,0xffc555]);
}
// Silky corolla surfaces with rolled edges, flaring away from the calyx.
const silky=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
silky.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight+=.148*diffuseColor.rgb;
     #include <opaque_fragment>`)
};
function tinted(g,fn){
 const uv=g.attributes.uv,tint=[];
 for(let k=0;k<uv.count;k++)tint.push(...fn(uv.getX(k),uv.getY(k)));
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3));return g
}
const petalSurface=(u,v)=>{
  let w=sin(PI*pow(u,.79))**.536,q=2.*v-1.;
  return [(u-.5)*2.-.129*q*q, q*q*w*.528+u*u*.514-.16*sin(3*PI*u)+.025*sin(v*11.),q*w]
},petalDye=(u,v)=>[.811+.325*u,.427+.697*u,.371+.885*u];
const petalModel=tinted(grid(5,5,petalSurface,false,true),petalDye),farPetal=tinted(grid(3,2,petalSurface,false,true),petalDye);
const bellShape=(u,v)=>{
 let a=TAU*u,r=.083+.809*ss(.01,.72,v)+.19*sin(5*a)*v*v;
 return [r*sin(a),.661*v-.792*v*v+.935*r*cos(a),1.926*v-1+.217*sin(5*a)*v*v]
};const bellDye=(u,v)=>{let b=ss(.05,1,v),n=.716+.262*cos(5*u*TAU);return [.55+.693*b,.336+.749*b*n,.456+.951*b]};
const bellModel=tinted(grid(13,5,bellShape),bellDye),hangingBloom=tinted(grid(8,3,bellShape),bellDye);
const meadow=[0xfff3ca,0xffdc49,0xff8a89,0xfffdf1,0xbd91ff],violets=[0x7cdfff,0xc798ff,0xff78eb,0xe5e3ff];
for(let i=0;i<(low?18500:35900);i++){
 let x=ran(-70,70),z=ran(-70,70);
 if(hypot(x,z)>69)continue;
 let y=ground(x,z),t=track(x,z);if(y<.24||t<1.59+ran(-.2,.44)||hypot(x,z)<6)continue;
 let biome=area(x,z);
 const mixHue=biome===3?[0x377d8a,0x5192a8,0x6cb8b3]:biome===4?[0xb1cdda,0x92c3d2]:biome===5?[0xd68a37,0xdca944,0xe5b43e]:[0x70b956,0x94b840,0x87bf39,0x4da657];
 let r=ran(.13,.37)*(1+.27*sin(x*2+z*.73)),color=choose(mixHue);
 if(biome===4&&rand()<.85)continue;
 for(let j=0;j<4;j++)blades.push([x+ran(-.23,.23),y-.065,z+ran(-.19,.19),r*.41,r*ran(.65,1.34),r*.4,color,ran(-.27,.27),ran(0,TAU),ran(-.57,.57)]);
 if(i%8===0&&t<8&&rand()<.57)tuft(x,y,z,ran(.28,.72),color);
 if(i%4===0&&t<9.5&&rand()<.64&&biome!==4){
   let c=choose(biome===3?violets:meadow);
   for(let k=0;k<3;k++){
     let a=x+ran(-.44,.44),b=z+ran(-.44,.44),h=ground(a,b),r=ran(.16,.46);
     blooms.push([a,h+r*.43,b,.012,r,.012,0x649136]);
     petalsAt(a,h+r*.92,b,ran(.055,.128),c)
   }
 }
}
for(let i=0;i<1480;i++){
 const x=ran(-59,59),z=ran(-59,59),y=ground(x,z);if(y<.14||track(x,z)<2.53||hypot(x,z)<7)continue;
 const m=area(x,z),r=ran(.07,.51)*lerp(.8,3.65,ss(43,64,hypot(x,z)));
 rocks.push([x,y-r*.18,z,r*1.5,r*.78,r,choose(m===4?[0x9daac2,0xc1deec,0x757999]:m===5?[0xb46d49,0xdc966a]:[0x657777,0xa1a491,0x7b907a]),ran(-.23,.23),ran(0,TAU),ran(-.3,.3)]);
}
function puff(x,y,z,r,list,lush=false){
 const c=choose(list),h=ran(.49,.8);
 crowns.push([x,y,z,r,h*r,.88*r,c,ran(-.2,.2),ran(0,6.28),ran(-.17,.17)]);
 const count=(lush?182:76)*(low?.53:1);
 for(let i=0;i<count;i++){
   let a=ran(0,TAU),b=ran(-1.1,1.08),k=ran(.77,1.04),s=r*ran(.076,.201);
   leaves.push([x+r*k*cos(b)*sin(a),y+r*k*h*sin(b),z+r*k*.88*cos(b)*cos(a),s*1.08,s*1.51,s*1.09,choose(list),ran(-2.36,-.81),a+PI,ran(-.9,.9)]);
 }
}
const roses=[0xff789f,0xffa6b4,0xffbdc5,0xffd2bc,0xfb8fbc],greens=[0x3c9574,0x62b879,0x92c954,0xa5ce58,0x6fbe71],russet=[0xf46d31,0xf59839,0xffbd3b,0xffcd68,0xf48e4d];
function tree(x,z,h,list=greens,big=false,base=ground(x,z)){
 let g=grp(world,x,base,z),bark=big?0x765067:0x74504a,l=big?.079:.057;
 barrier(x,z,h*l*1.27+.18);
 let sl=ran(-.065,.065);
 tube(g,bark,[[0,-.1*h,0,h*l*1.79],[0,.17*h,0,h*l],[sl*h,.42*h,.012*h,.76*l*h],[-sl*h,.69*h,.053*h,.56*l*h],[.06*h,.962*h,0,.021*h]],big?28:16,big?32:18);
 for(let i=0;i<(big?12:5);i++){
   const a=i*2.399,dx=cos(a),dz=sin(a),r=h*(big?ran(.23,.55):ran(.16,.35)),k=ran(.65,.95);
   tube(g,bark,[[sl*h,h*(big?.295:.37),0,l*h*.65],[r*.41*dx,h*(k-.216),r*.42*dz,l*h*.48],[r*dx,h*k,r*dz,l*h*.2]],big?12:9,big?15:9);
   let X=x+dx*r,Y=base+h*k,Z=z+dz*r;
   puff(X,Y,Z,h*ran(.19,.297),list,big);
   for(let s of [-1,1]){
    let xt=r*dx,zt=r*dz,twig=[xt+r*.419*s*dz,h*(k+.065),zt-r*.554*s*dx];
    tube(g,bark,[[xt*.396,h*(k-.218),zt*.404,l*h*.447],[xt*.719+r*.216*s*dz,h*(k-.136),zt*.757-r*.273*s*dx,l*h*.243],[...twig,.004]],7,9);
    for(let j=0;j<7;j++){const a=i*19+j*2.391+s;
     leaves.push([twig[0]+x+.09*h*cos(a),twig[1]+base+.058*h*sin(a*2.31),twig[2]+z+.097*h*sin(a),h*.086,h*.111,h*.078,list[j%list.length],-1.9,a,.27*s])}
   }
   if(big){
     for(let j=-1;j<=1;j++){
       let X2=X+r*.32*(dx+dz*j),Z2=Z+r*.34*(dz-dx*j),Y2=Y+h*(ran(-.15,.05));
       tube(g,bark,[[r*dx*.59,h*(k-.154),r*dz*.59,.268],[X2-x,h*(k-.11),Z2-z,.168],[X2-x,Y2-base,Z2-z,.072]],7,7);
       puff(X2,Y2,Z2,ran(2.1,4.2),roses,true);
       const len=ran(2,6);
       pole(g,0xed9b59,[X2-x,Y2-base,Z2-z],[X2-x,Y2-base-len,Z2-z],.014);
       ball(g,gold,X2-x,Y2-base-len,Z2-z, .205,.437,.205,gem);
       glow(scene,X2,Y2-len,Z2,2.1,0xffaf56,.64);
     }
   }
   if(i<5)tube(g,bark,[[0,h*.25,0,l*h*.78],[h*l*dx,.035*h,h*l*dz,l*h*.647],[dx*h*.22,-h*.025,dz*h*.22,.013]],9,9)
 }
 puff(x,base+h,z,h*.273,list,big)
}
function fir(x,z,h){
 const y=ground(x,z);barrier(x,z,.083*h);
 tube(world,0x74504a,[[x,y-.32,z,h*.088],[x+.017*h,y+h*.102,z,h*.044],[x-.013*h,y+h*.431,z+.03*h,h*.037],[x,y+.973*h,z,.003*h]],16,22);
 for(let j=0;j<16;j++){
  let a=j*2.4,t=j/16,d=h*(.213-.111*t),b=y+(.217+t*.639)*h;
  if(j<6)tube(world,0x74504a,[[x,y+.163*h,z,.034*h],[x+.042*h*cos(a),y+.04*h,z+.042*h*sin(a),.032*h],[x+.173*h*cos(a),y-.121,z+.151*h*sin(a),.003]],7,7);
  tube(world,0x74504a,[[x,y+(.314+t*.585)*h,z,h*.018],[x+.46*d*cos(a),b+.024*h,z+.46*d*sin(a),h*.013],[x+d*cos(a),b,z+d*sin(a),.004]],6,6)
 }
 for(let j=0;j<4;j++){
   let r=h*(.263-.039*j),Y=y+h*(.398+j*.164);
   for(let l=0;l<2;l++)pins.push([x,Y+l*h*.062,z,r*(1-.04*l),h*.429,r*(1-.04*l),l?0xdfecfa:0x31738a,0,j*.7,0]);
 }
}
function fungus(x,z,h){
 const y=ground(x,z),r=h*ran(.32,.55),tilt=ran(-.16,.16);
 barrier(x,z,.136*h);
 const c=choose([0x7e4ab0,0xb73c86,0x3356a2,0xc64d73]);
 shrooms.push({x,y,z,r,h:h*.816,c,tilt,big:true});
 for(let i=0;i<26;i++)rand()
}
function crystals(x,z,h){
 let y=ground(x,z);barrier(x,z,h*.18);
 for(let i=0;i<7;i++){
  let a=i*2.4,s=i?ran(.22,.68):1;
  let g=grp(world,x+cos(a)*h*.103,y-.126,z+sin(a)*h*.103);
  g.rotation.order='YXZ';g.rotation.y=-a;g.rotation.z=i?-ran(.234,.73):.08;
  cyl(g,choose([0x51d4eb,0x65b9f4,0x928fe5,0x55cee8]),0,h*s*.354,0,.125*s*h,h*s*.73,h*s*.115,6).userData.finish=6;
  cyl(g,choose([0x92fff8,0xa3edff,0xbcfafe]),0,h*s*.835,0,.115*s*h,h*s*.235,.001,6).userData.finish=6;
 }
 glow(scene,x,y+.84*h,z,.9*h,0x62deff,.59)
}
tree(0,0,18.5,roses,true);
for(let [x,z,k] of [[-6.6,37,7.9],[7,34,8.9],[-11,26,9.1],[13,22,7],[-15,17,10],[11,4,8.9],[8,46,7.8],[-8,48,8.4]])tree(x,z,k,abs(x)>9?greens:roses);
for(let i=0;i<177;i++){
 let x=ran(-66,66),z=ran(-64,62),r=hypot(x,z),h=ran(4.3,10.1);
 if(ground(x,z)<.69||r<14||r>67||track(x,z)<4.55||abs(x)<11&&z>18&&z<49||blocks.some(o=>hypot(o.x-x,o.z-z)<4.4))continue;
 const m=area(x,z);
 if(m===3)fungus(x,z,h);
 else if(m===4)(rand()>.3?fir:crystals)(x,z,h);
 else tree(x,z,h,m===5?russet:rand()<.29?roses:greens);
}
for(let [x,z,h] of [[-39,-28,7],[-30,-25,8],[-31,-37,10],[-43,-36,5],[-41,-22,4],[-26,-19,4.5],[-30,-31,2.4]])fungus(x,z,h);
for(let [x,z,h] of [[20,-31,5],[33,-29,4.3],[31,-42,7],[28,-49,9],[26,-45,3],[13,-36,4.4]])crystals(x,z,h);
for(let i=0;i<127;i++){
 let a=TAU*i/127,r=ran(56,67),x=cos(a)*r,z=sin(a)*r,y=ground(x,z),m=area(x,z);
 if(y<.3||track(x,z)<3||m===2)continue;
 let h=ran(1,9)*(z<0?1.5:.58);
 let c=choose(m===4?[0x577c9e,0x8898b1]:m===5?[0xa85638,0xcc8050]:[0x686587,0x6c7d94]);
 pillar(world,c,x,y+.36*h,z,h*.411+2.1,h*1.45,.54,i*.76).rotation.z=ran(-.18,.18);
 if(m===4)ball(world,0xf0f5ff,x,y+1.043*h,z,h*.156+1.01,h*.092+.42,h*.17+1.05,loRound);
 barrier(x,z,h*.37+1.55)
}


// The silhouette of each crown is made of hundreds of small leafy sprays.
// The two branch masks are generated once with individual petioles and midribs.
function twigAtlas(needles=false){
 const can=document.createElement('canvas');can.width=can.height=512;
 const c=can.getContext('2d');
 function line(x,y,a,b,w,k){
   c.strokeStyle='rgba('+[k,k,k,1]+')';c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 }
 function blade(x,y,a,l,r,k){
    c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(-r,-.36*l,-r*.62,-.77*l,0,-l);c.bezierCurveTo(r*.84,-.74*l,r*.96,-.28*l,0,0);
    c.fillStyle='rgb('+[k,k,k]+')';c.fill();
    line(0,0,0,-.91*l,1.3,min(255,k+41));c.restore()
 }
 function fork(x,y,a,l,n){
   let X=x+sin(a)*l,Y=y-cos(a)*l;
   line(x,y,X,Y,n*1.19+2,132);
   if(n>0){
     for(let k of [-1,0,1])fork(lerp(x,X,k===0?1:.684),lerp(y,Y,k===0?1:.684),a+k*ran(.52,1.08),l*ran(.61,.78),n-1)
   }
   if(n<2)for(let i=0;i<(needles?28:7);i++){
      let t=rand();blade(lerp(x,X,t),lerp(y,Y,t),a+ran(.22,1.17)*(i%2?1:-1),needles?ran(21,62):ran(21,56),needles?ran(1.8,4.4):ran(7.5,18.7),floor(ran(154,256)))
   }
 }
 fork(256,509,0,157,3);
 let t=new T.CanvasTexture(can);t.anisotropy=4;return t
}
function frondMat(pine=false){
 const m=leafMat(),old=m.onBeforeCompile;
 m.map=twigAtlas(pine);m.alphaTest=.418;m.alphaToCoverage=true;
 m.customProgramCacheKey=()=>pine?'pineLeaf':'leaves';
 m.onBeforeCompile=s=>{
   old(s);
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight+=diffuseColor.rgb*(.24+.21*max(0.,normal.z));
     #include <opaque_fragment>`)
 };
 return m;
}
const frond=grid(2,3,(u,v)=>[(u-.5)*1.117,v,-.385*v*v-.14*abs(u-.5)],false);
const pineNeedles=[],greenBush=[],grassNear=[];
for(let [x,y,z,r,h,d,c,,angle] of pins){
 if(c===0x31738a)continue;
 for(let i=0;i<63;i++){
  let a=TAU*i*.38197,t=i/63,R=(1-t)*r;
  pineNeedles.push([x+.536*R*sin(a),y+h*(t-.399),z+.536*R*cos(a),.528*r+.42*R,.341*r+.725*R,r*.56,i%4===3?0x428585:0xe6f1fd,-2.08,a+PI,ran(-.29,.29)])
 }
}
for(let i=0;i<2900;i++){
 let x=ran(-61,61),z=ran(-61,61),y=ground(x,z),dist=track(x,z);
 if(y<.38||dist<2.19||hypot(x,z)<4.5)continue;
 let color=choose(area(x,z)===4?[0xc2e5ec,0x619095]:area(x,z)===3?[0x51c6bb,0x6ca6da,0x8177af]:area(x,z)===5?[0xe89046,0xe85830,0x839646]:[0x8ab24d,0x4d9660,0x428954,0x547b36]);
 const r=ran(.19,1.18)*ss(1.57,3.84,dist);
 for(let j=0;j<9;j++)greenBush.push([x,y-.038,z,r*.97,ran(.67,1.28)*r,r,color,ran(-1.01,.032),TAU*j/9,ran(-.39,.39)]);
}
// Segmented leaf blades curve away from each clump. Store the longitudinal tint in vertex color.
const tuft3=new T.BufferGeometry();
{
 const v=[],c=[],ix=[],uv=[];
 for(let i=0;i<11;i++){
  let x=ran(-.418,.418),z=ran(-.418,.418),l=ran(.39,1.377),d=ran(.017,.034),a=ran(0,TAU),u=cos(a),w=sin(a),b=ran(-.426,.417);
  const strips=low?2:3;
  const start=v.length/3;
  for(let j=0;j<=strips;j++){
    let t=j/strips,curve=.562*l*t*t+.152*sin(t*1.66+i)*t,sweep=b*t+sin(i*.629)*.123*t*t;
    const X=x+curve*w+u*sweep,Z=z-curve*u+w*sweep,Y=(t-.129*t*t*t)*l;
    const width=d*(.981-t*t*.958)*(.909+.217*sin(PI*t));
    const turn=a+t*b*2.17,dx=cos(turn)*width,dz=sin(turn)*width,sa=v.length/3;
    v.push(X-dx,Y,Z-dz,X+dx,Y,Z+dz);
    const k=(.296+.704*ss(.05,.874,t))*(.888+.211*sin(i*8.643));
    c.push(.788*k,k*.917,.869*k,1.126*k,1.201*k,.963*k);uv.push(0,t,1,t);
    if(j)ix.push(sa-2,sa-1,sa,sa,sa-1,sa+1);
  }
 }
 tuft3.setIndex(ix);tuft3.setAttribute('position',new T.Float32BufferAttribute(v,3));tuft3.setAttribute('color',new T.Float32BufferAttribute(c,3));tuft3.setAttribute('uv',new T.Float32BufferAttribute(uv,2));tuft3.computeVertexNormals();
  const attr=tuft3.attributes.normal;
  for(let i=0;i<attr.count;i++){
    let normal=V().fromBufferAttribute(attr,i);normal.y=1.15;normal.normalize();attr.setXYZ(i,...normal.toArray())
  }
}
const grasses=leafMat();grasses.vertexColors=true;grasses.customProgramCacheKey=()=>'bent-blades';
const baseWind=grasses.onBeforeCompile;
grasses.onBeforeCompile=s=>{
 baseWind(s);
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(!gl_FrontFacing)normal=-normal;');
 s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`transformed.y*=1.-smoothstep(8.9,15.62,distance(place,cameraPosition));vColor.rgb*=mix(.815,1.34,smoothstep(.1,1.,position.y));\n#include <project_vertex>`);
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  float glint=pow(1.-abs(normal.z),2.);
  outgoingLight+=diffuseColor.rgb*(.106+.212*glint);
  #include <opaque_fragment>`)
};
for(let i=0;i<blades.length;i++){
 const [x,y,z,w,h,d,c,rx,ry,rz]=blades[i],forest=area(x,z)===3;
 grassNear.push([x,ground(x,z)-.046,z,.289,h*(forest?.79:.895),.296,forest?[0x236768,0x357663,0x599451,0x598e77][i%4]:c,rx*.23,ry,rz*.34])
}
const highFoliage=[];
function tiles(g,m,d,maxD){
 let bins={},cell=maxD<=20?7:maxD<=25?9:13;
 for(let i of d){const x=floor(i[0]/cell),z=floor(i[2]/cell);(bins[x+';'+z]??=[]).push(i)}
 for(let k in bins){
  let [x,z]=k.split(';').map(Number),unit=stamp(g,m,bins[k]);
  if(g===petalModel||g===bellModel){
    unit.computeBoundingSphere();
    sceneryLevels.push({item:unit,mesh:g,alternate:g===petalModel?farPetal:hangingBloom,center:unit.boundingSphere.center,limit:12.75});
  }
  highFoliage.push({x:cell*(x+.5),z:cell*(z+.5),unit,maxD})
 }
}




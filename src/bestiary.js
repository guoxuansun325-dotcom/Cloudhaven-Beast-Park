// Miniature fauna. Articulated parts are built from tapered cross sections.
// Only a single geometry batch per material per joint survives construction.
const coatOfSilk=batchM.clone();
coatOfSilk.customProgramCacheKey=()=>'field-pelt';
coatOfSilk.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 nap;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n nap=position;');
 s.fragmentShader='varying vec3 nap;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 towards=normalize(vViewPosition);
 float rim=pow(clamp(1.-abs(dot(normal,towards)),0.,1.),2.6);
 vec3 halfLight=normalize(towards+vec3(-.41,.78,.47));
 float gleam=pow(max(0.,dot(normal,halfLight)),25.);
 vec3 amber=vec3(1.,.79,.49);
 float edge=pow(max(0.,dot(normal,normalize(vec3(-.72,.54,-.26)))),3.);
 float jade=clamp(diffuseColor.b-diffuseColor.r*.89,0.,1.);
 float fleece=sin(nap.x*308.+sin(nap.y*44.)*4.+nap.z*161.)*cos(nap.y*81.+nap.z*197.);
 float filament=cos(514.*nap.y+48.*sin(nap.x*12.+nap.y*5.)+81.*nap.z);
 float mottled=sin(71.*nap.x+5.*cos(11.*nap.y))*sin(113.*nap.z+35.*nap.y);
 outgoingLight=outgoingLight*(.968+.056*fleece+.041*filament+.039*mottled)
  +diffuseColor.rgb*(.085+rim*.266)+vec3(.071,.056,.048)*rim
  +(.042+.095*jade)*gleam*vec3(.77,.91,1.)+amber*edge*(.13+.39*rim);
 #include <opaque_fragment>`)
};
function fasten(joint){
 if(!joint.children.length)return;
 merge(joint);
 for(const m of joint.children)if(m.material===batchM)m.material=coatOfSilk;
}
function plumeFeather(group,c,a,b,r,lift=0,thin=.34){
 const p=V(...a),q=V(...b),side=V().crossVectors(q.clone().sub(p),V(0,1,0)).normalize();
 if(side.lengthSq()<.01)side.set(1,0,0);
 const g=grid(9,10,(u,v)=>{
   const mid=p.clone().lerp(q,v);mid.y+=lift*sin(PI*v);
   const dir=q.clone().sub(p);dir.y+=lift*PI*cos(v*PI);dir.normalize();
   const norm=V().crossVectors(dir,side).normalize(),w=r*pow(sin(PI*v),.71)*(.89+.35*v);
   return mid.addScaledVector(side,w*cos(TAU*u)).addScaledVector(norm,w*thin*sin(TAU*u)).toArray()
 });
 return finishAs(obj(group,g,c),3)
}
function coronet(o,s,x,y,z,r,col,split=false){
 const F=(pts,m)=>tube(o,m,pts.map(([u,v,w,k])=>[x+s*u*r,y+v*r,z+w*r,r*k]),9,15);
 F([[0,0,0,.091],[.14,.18,-.093,.078],[.198,.376,-.168,.046],[.116,.514,-.31,.031],[.263,.78,-.41,.001]],col);
 if(split){
  F([[.159,.283,-.133,.053],[.311,.427,-.12,.034],[.363,.589,-.158,.001]],col);
  F([[.147,.526,-.302,.035],[.111,.672,-.433,.022],[.121,.762,-.566,.001]],col)
 }
 for(let j=0;j<3;j++)ring(o,0xf7cd78,x+s*.033*j*r,y+.036*j*r,z-.019*j*r,(.091-.004*j)*r,.013*r,true,13)
}
function flowerRosette(o,x,y,z,r,c,levels=2){
 for(let j=0;j<levels;j++)for(let k=0;k<8;k++){
  let a=k*PI/4+j*.38,l=r*(1-j*.238),v=j*.343;
  plumeFeather(o,j?0xfff3dc:c,[x,y,z],[x+cos(a)*l,y+r*(.246+v),z+sin(a)*l],l*.247,-r*.087,.32)
 }
 ball(o,0xffb633,x,y+.17*r,z,.219*r,.28*r,.218*r)
}
// Sample actual triangle area in joint space. Fibres share the colour of the
// root vertex, including masks, and are batched with the skin before animation.
function combCoat(m,n,len,seed,flow=-.36,faceGroom=false){
 m.userData.cuticle=1;
 const joint=m.parent,g=m.geometry,{position:P,normal:N,color:rgb}=g.attributes;
 m.updateMatrix();const mat=m.matrix,normal=new T.Matrix3().getNormalMatrix(mat);
 const I=g.index?.array||Uint32Array.from({length:P.count},(_,i)=>i),area=[],p=V(),q=V(),r=V(),a=V(),b=V(),norm=V(),mid=V(),side=V();
 let total=0;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const fetch=j=>{p.fromBufferAttribute(P,I[j]).applyMatrix4(mat);q.fromBufferAttribute(P,I[j+1]).applyMatrix4(mat);r.fromBufferAttribute(P,I[j+2]).applyMatrix4(mat)};
 for(let j=0;j<I.length;j+=3){
   fetch(j);total+=a.subVectors(q,p).cross(b.subVectors(r,p)).length();
   area.push(total)
 }
 const pos=new Float32Array(n*9),nor=new Float32Array(n*9),col=new Float32Array(n*9),color=C(),m2=C();
 let face=0;
 for(let i=0;i<n;i++){
   const u=(i+rnd())*total/n;
   while(face<area.length-1&&area[face]<u)face++;
   let j=3*face;fetch(j);
   let t=sqrt(rnd()),s=rnd(),A=1-t,B=t*(1-s),D=t*s;
   mid.copy(p).multiplyScalar(A).addScaledVector(q,B).addScaledVector(r,D);
   norm.fromBufferAttribute(N,I[j]).multiplyScalar(A).addScaledVector(a.fromBufferAttribute(N,I[j+1]),B).addScaledVector(b.fromBufferAttribute(N,I[j+2]),D).applyNormalMatrix(normal);
   // The coat lies close to the muzzle and parts over the cheeks.
   let xx=mid.x,yy=mid.y,zz=mid.z;
   const zone=faceGroom?ss(.15,.36,zz):0;
   const spread=faceGroom?ss(.016,.154,abs(xx))*(xx>0?1:-1):0;
   const bend=sin(yy*29+zz*16+sin(xx*23)*1.4);
   const fall=faceGroom?-.38+ss(-.12,.11,yy)*.84:-.63;
   const h=len*(.41+.68*rnd())*(1-.61*zone)*(.82+.23*bend);
   const w=min(.00291,len*.055)*(.44+.71*rnd());
   side.set(rnd()-.5,rnd()-.5,rnd()-.5).cross(norm).normalize();
   a.copy(mid).addScaledVector(norm,-h*.08);
   b.set(spread*.87+.13*bend+.206*(rnd()-.5),fall+.32*(rnd()-.5),flow+.158*sin(18*xx+12*yy)+.124*(rnd()-.5));
   b.addScaledVector(norm,-b.dot(norm)).normalize().multiplyScalar(h);
   b.add(mid).addScaledVector(norm,h*(.28+.19*rnd()));
   p.copy(a).addScaledVector(side,w);q.copy(a).addScaledVector(side,-w);
   if(rgb)color.fromBufferAttribute(rgb,I[j]).multiplyScalar(A).add(m2.fromBufferAttribute(rgb,I[j+1]).multiplyScalar(B)).add(m2.fromBufferAttribute(rgb,I[j+2]).multiplyScalar(D));
   else color.copy(m.material.color);
   color.multiplyScalar(.61+.65*rnd()+.138*bend);p.toArray(pos,i*9);q.toArray(pos,i*9+3);b.toArray(pos,i*9+6);
   for(let v=0;v<3;v++){
     norm.toArray(nor,i*9+v*3);m2.copy(color).multiplyScalar(v===2?1.54:.68).toArray(col,i*9+v*3)
   }
  }
  const f=new T.BufferGeometry();
  for(const [name,values] of [['position',pos],['normal',nor],['color',col]])f.setAttribute(name,new T.BufferAttribute(values,3));
  finishAs(obj(joint,f,batchM),2)
}
function handRaised(model){
 const {kind:k,tint}=model;
 const light=0xfff2cd,nightInk=0x2b2130,russet=0xc64d20,caramel=0xe58732,jade=0x188475,cyan=0x60dbc8,ice=0xe8faff,onyx=0x292131;
 const root=new T.Group(),parts=[],fins=[],paws=[],trains=[],special=[];
 const joint=(x=0,y=0,z=0)=>{const o=grp(root,x,y,z);parts.push(o);return o};
 const body=joint(),head=joint(),tail=joint();trains.push(tail);
 let eye=null,eyeR=.09,look=.8,view=-.41,soar=false;
 const sides=[-1,1],p=(o,c,...q)=>ball(o,c,...q),line=(o,c,L,n=10,l=14,f=1)=>tube(o,c,L,n,l,f);
 const dot=(o,c,x,y,z,r)=>ball(o,c,x,y,z,r,r,r,loRound);
 const eyes=(x,y,z,r,tone=0x975026,div=.42)=>{
    eye=orchardEyes(head,k,x,y,z,r,tone,div);eyeR=r
 };
 const feet=(s,x,y,z)=>{let g=joint(s*x,y,z);paws.push(g);return g};
 const wing=(s,x,y,z)=>{const g=joint(s*x,y,z);fins.push([g,s]);return g};
 const plume=plumeFeather;
 const limb=(o,c,a,b,r,w)=>line(o,c,[[...a,r],[(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r*.75+w*.25],[...b,w]],8,6);
 const plush=(c,b=light,r=0)=> (x,y,z)=>C(c).lerp(C(b),ss(-.09+r,-.42+r,y+.036*cos(x*14))).multiplyScalar(.866+.13*ss(-1,.31,y)+.038*sin(x*52+y*61+z*19));
 const glint=(o,x,y,z,r)=>dot(o,lit(tint||0xffdf95),x,y,z,r);
 const sprout=(o,x,y,z,r,c)=>{
   line(o,0x366044,[[x,y,z,.021*r],[x+.02*r,y+.23*r,z,.019*r],[x-.09*r,y+.34*r,z,.013*r]]);
   for(const s of sides)plume(o,c,[x,y+.184*r,z],[x+s*.34*r,y+(.351+.114*s)*r,z-.093*r],r*.122,.064*r)
 };
 function torso(c,y,w,h,d,fn=plush(c)){
   sectionSurface(body,[[-1,0,.012,.012],[-.831,.04,.734,.72],[-.47,.02,.99,.99],[.04,-.043,.97,1],[.48,-.013,.92,.904],[.79,.141,.715,.781],[1,.322,.024,.026]].map(([z,t,u,v])=>[z*d,y+t*h,w*u,h*v]),'z',(x,l,z)=>fn(x/w,(l-y)/h,z/d),36,35)
 }
 function smile(o,x,y,z,w,c=0x552c2b){
   line(o,c,[[x-w,y+.22*w,z-w*.12,.006],[x-w*.5,y,z,.01],[x,y+.09*w,z+.013,.009],[x+w*.5,y,z,.01],[x+w,y+w*.22,z-.014,.006]],6,9)
 }
 function broadFace(c,w,h,d,fn,eyeTone=0x87421f,baby=false){
   if(!['elephant','tapir','ibex','zebra','qilin','ram','bear'].includes(k)){
     velvetFace(head,k,w,h,d,fn||plush(c,light,-.14),c,eyes);return
   }
   const base=fn||plush(c,light,-.14);
   const warmth=({ram:.591,elephant:.43,qilin:.21,ibex:.366,bear:.35})[k]||0;
   plump(head,0,0,0,w,h,d,c,(x,y,z)=>{
      let pigment=base(x,y,z);
      if(warmth){
        const cheek=gauss((abs(x)-.548)/.196)*gauss((y+.215)/.136)*ss(.38,.72,z);
        pigment.lerp(C(k==='elephant'?0xe47672:0xfd8b72),warmth*cheek)
      }
      return pigment
   });
   eyes(w*.501,k==='ram'?.016:.006,d*.865,(baby?.201:.172)*w,eyeTone,.49);
   if(['elephant','tapir','ibex','zebra','qilin','ram','bear'].includes(k))return;
   for(let s of sides) p(head,light,s*w*.176,-h*.291,d*.89,w*.251,h*.209,d*.218);
   p(head,nightInk,0,-h*.174,d*1.085,w*.153,h*.116,.078*d);
   smile(head,0,-h*.389,d*1.066,.182*w)
 }
 const knobs=(c,w,h,detail)=>{for(const s of sides){
   const g=grp(head,s*w,h,0);g.rotation.z=-s*.311;
   combCoat(p(g,c,0,0,0,detail,detail*1.084,detail*.535),782,.041,268);
   p(g,0xd99688,0,.008,.035,detail*.722,detail*.784,detail*.42)
 }};
 function animalLegs(c,H,W,L,w,hoof=false,dark=nightInk){
  for(let s of sides)for(let hind of [false,true]){
   let g=feet(s,W,H,L*(hind?-1:1)),q=hind?-.078:.064;
   const tibia=line(g,c,[[0,0,0,w],[0,-H*.29,-q,w*1.04],[0,-H*.569,q,w*.789],[0,-H*.86,-.013,w*.608],[0,-H+.068,.023,w*.61]],13,16);
   if(!['elephant','zebra','qilin'].includes(k))combCoat(tibia,1631,k==='bear'?.068:.048,79);
   const pad=p(g,hoof?k==='qilin'?0xa96b32:dark:c,0,-H+.076,.055,w*(hoof?.83:1.08),.085,w*(hoof?1.05:1.36));
   if(!hoof&&k!=='elephant')combCoat(pad,1257,.043,382);
   if(k==='zebra')for(let j=1;j<=5;j++){
     let t=j/7,r=w*(1.29-.82*t);
     p(g,nightInk,0,-H*t,.029*sin(t*7)*(hind?1:-1),r,.041,r)
   }
   if(!hoof)for(let j=-1;j<=1;j++){const toe=p(g,k==='elephant'?0xceb198:k==='sunlion'?0xe5ac69:c,j*w*.492,-H+.059,w*.978+.037,.33*w,.049,w*.574);if(k!=='elephant')combCoat(toe,201,.032,33+j)}
  }
 }
 function beard(o,c,w,y,z,n=11){
  for(let j=0;j<n;j++){
   let a=TAU*j/n,x=cos(a),h=sin(a);
   line(o,j%3?c:light,[[w*x*.47,y+w*h*.48,z+.016,w*.225],[w*x*.86,y+w*h*.8,z-.059,w*.215],[w*x*1.16,y+w*h*1.198-.07,z-.194,w*.119],[w*(1.25*x-.1*h),y+w*1.352*h-.12,z-.36,.002]],8,8)
  }
 }
 function seedbling(o,c,x,y,z,r){
   p(o,c,x,y,z,r,r*1.26,r*.82);p(o,0x874022,x,y+r*.845,z,r*1.08,r*.481,r*.94);
   line(o,0x50301e,[[x,y+r,z,.014],[x+.02,y+r*1.56,z,.01]])
 }
 const mini=['squirrel','hedgehog','meerkat','hamster','raccoon'].includes(k);
 const beast=['sunlion','ram','baize','ibex','qilin','zebra','tapir','elephant','bear'].includes(k);
 if(mini){
   const sq=k==='squirrel',hog=k==='hedgehog',ham=k==='hamster',coon=k==='raccoon',sentinel=k==='meerkat';
   const c=sq?0xb95421:hog?0xdba864:ham?0xf19935:coon?0x776657:0xa27754;
   const h=sentinel?1.27:hog?.479:ham?.704:coon?.816:.977;
   look=h;head.position.set(0,h,hog?.456:coon?.434:.204);
   torso(c,h*.564,ham?.483:sentinel?.219:.341,h*(hog?.735:.461),hog?.65:coon?.532:.344,plush(c,light,.15));
   const w=ham?.486:hog?.311:sentinel?.313:coon?.366:.384;
   broadFace(c,w,w*.887,w*.868,(x,y,z)=>{
     let v=plush(c,light,-.076)(x,y,z);
     if(coon||sentinel)v.lerp(C(0x3a2a26),ss(.342,.161,abs(y-x*x*.208+.068))*ss(.042,.228,abs(x))*.992);
     return v
   },coon?0x698778:0x894720,true);
   if(!sq&&!coon)knobs(c,w*.724,w*.698,hog?.082:sentinel?.101:.134);
   if(coon)for(let s of sides)ear(head,s,.242,.179,-.082,.126,.244,c,0xf3cb93,.37);
   if(sq)for(let s of sides){
     ear(head,s,.25,.235,-.01,.15,.33,c,0xedaa78,.29);
     for(let j=0;j<17;j++)line(head,c,[[s*(.194+.008*j),.319,.054,.014],[s*(.243+.008*j),.434,.039,.013],[s*(.315+.004*j),.581+.057*cos(j),-.036,.001]],5,7)
   }
   for(const s of sides){
     let leg=feet(s,ham?.236:.19,h*.294,coon?-.287:hog?-.268:-.037);
     combCoat(p(leg,c,0,-.08,0,.157,h*.208,.198),825,.045,261);
     const sole=p(leg,sq?0xad5326:sentinel?0x795535:ham?0xffbd94:light,0,.066-h*.294,.113,.109,.072,.172);
     combCoat(sole,427,.03,174);
     for(let t=-1;t<=1;t++)p(leg,sq?0x93451c:sentinel?0x775338:0xf0c6a0,.054*t,.041-h*.294,.221,.033,.033,.079);
     let arm=feet(s,hog?.19:ham?.258:sentinel?.217:.224,h*.64,hog?.336:coon?.328:ham?.306:.216);
     const handZ=hog?.017:ham?.219:coon?.061:.162,hx=-s*(ham?.076:coon?.041:.077),dy=-h*(ham?.084:.213),pawColor=ham?0xf2ab8e:sentinel||coon?0x4f3227:sq?0xb76637:light;
     const armHair=line(arm,c,[[0,.019,0,.102],[.006*s,dy*.41,handZ*.586,.086],[hx*.68,dy*.85,handZ*.94,.071],[hx,dy,handZ,.052]],12,11);
     combCoat(armHair,945,.044,43);
     const palm=p(arm,pawColor,hx,dy,handZ,.063,.057,.054);
     if(!ham)combCoat(palm,267,.028,221);
     for(let toe=-1;toe<=1;toe++)line(arm,pawColor,[[hx+.026*toe,dy-.016,handZ+.014,.023],[hx+.028*toe,dy-.049,handZ+.043,.019],[hx+.029*toe,dy-.057,handZ+.053,.01]],7,6);
     if(hog||coon||ham){
       let leg=feet(s,ham?.275:.186,h*.343,hog?.321:coon?.291:.085);
       combCoat(p(leg,c,0,-h*.109,0,.116,h*.239,.118),1220,.049,449);
       for(let toe=-1;toe<=1;toe++)p(leg,coon?0x362628:0xf1b789,.048*toe,.049-h*.343,.091,.036,.041,.088)
     }
     if(ham||sq||sentinel||coon){
       for(let j=0;j<4;j++)line(head,0xd7b389,[[s*w*.252,-.097,w*1.09,.0025],[s*w*.793,-.09-j*.022,w*.993,.0012],[s*w*1.366,-.058-j*.048,w*.874,.00036]],4,6);
     }
   }
   tail.position.set(0,.256,-.247);
   if(sq){
     const brush=line(tail,c,[[0,0,0,.127],[.091,.164,-.387,.266],[.304,.547,-.616,.334],[.441,1.122,-.636,.316],[.484,1.433,-.346,.251],[.393,1.31,-.081,.037]],24,29);
     combCoat(brush,16400,.148,37,.441);
     seedbling(body,0x713918,0,.468,.397,.153);
     for(let j=0;j<39;j++){
       let t=(j+.5)/39,a=j*2.4,l=.14*sqrt(1-(2*t-1)**2);
       const scale=p(body,j%3?0x9c5322:0x673115,l*cos(a),.29+.347*t,.416+l*sin(a),.045,.063,.049,loRound);
       scale.rotation.set(.44,a,.018,'YXZ')
     }
   }
   if(sentinel)line(tail,0x98603a,[[0,.05,0,.081],[0,-.178,-.31,.066],[.16,-.202,-.747,.043],[.234,-.165,-.982,.012]]);
   if(hog){
     for(let j=0;j<221;j++){
       let a=j*2.4,t=(j+.38)/221,b=sqrt(1-t*t),v=V(b*cos(a),t,b*sin(a));
       let q=V(v.x*.302,.361+t*.22,-.079+v.z*.552);
       const end=q.clone().addScaledVector(v,.247+.042*cos(a*22)).add(V(0,.024,-.091));
       plume(body,[0x487349,0x668530,0xbabc3c,0x958f32][j%4],q.toArray(),end.toArray(),.066,.061,.71);
       limb(body,0xb1c341,q.toArray(),end.toArray(),.007,.002)
     }
     sprout(head,0,.17,0,.76,0x91c441)
   }
   if(coon){
    for(let j=0;j<9;j++){
      const ring=p(tail,j%2?0x38292a:0xae9879,.074*j,.011*j*j,-.103*j,.164,.17,.178);
      combCoat(ring,512,.065,112+j)
    }
    line(body,0x583a27,[[-.31,.69,.179,.038],[-.298,.43,.421,.029],[0,.383,.559,.044],[.298,.43,.421,.029],[.31,.69,.179,.038]]);
    p(body,0xe4aa52,0,.393,.595,.058,.049,.019);
    for(let s of sides)line(body,0xb94925,[[.281*s,.314,-.067,.024],[.26*s,.531,-.41,.024],[.27*s,.84,-.312,.027],[.247*s,.678,.131,.021]]);
    for(let j=0;j<2;j++){
     let g=grp(body,0,.726+.155*j,-.359);g.rotation.z=PI/2;
     cyl(g,light,0,0,0,.112,.754);
     for(let s of sides){cyl(g,0x884321,0,s*.412,0,.061,.099);ring(g,0xad3b2c,0,s*.186,0,.115,.022,true,14)}
    }
   }
 }

 const afterSkin=[];
 if(k==='baize'){
   look=.58+.357;
   head.position.set(0,look,.639);
   eye=whiteMuzzle(head);
   for(const s of sides)oracleCrown(head,s);
   afterSkin.push(skyScrolls(head));
   oracleBody(body,head,tail,feet,afterSkin);
 }else if(beast){
   const c={sunlion:0xd68926,ram:0xe3d3ab,ibex:0x80afc3,qilin:0x69b9af,zebra:0xf8ecd9,tapir:0x494052,elephant:0x737f93,bear:0xf9f6e8}[k];
   const hoof=['ibex','qilin','zebra','ram'].includes(k),antler=k==='qilin'||k==='ibex',trunk=k==='tapir'||k==='elephant';
   const large=k==='bear'||k==='elephant',furry=k==='sunlion';
   let H=hoof?(k==='ram'?.642:.898):large?.63:.58,W=large?.482:.395,L=large?.849:.735;
   const colors=(x,y,z)=>{
     let color=plush(c,k==='tapir'?0x836c81:light,-.22)(x,y,z);
     if(k==='zebra')color.lerp(C(0x251d21),ss(-.146,.18,sin(22*z+1.74*cos(5*y+3*z)+y*2.18+sin(3*x-2*y))));
     if(k==='tapir')color.lerp(C(0xaba3bc),ss(.109,.363,y)*ss(.678,.37,abs(z)));
     if(k==='elephant')color.lerp(C(0xe5f6fc),ss(1.11,1.35,sin(11*z+2*y)+cos(8*y+3*x))*.54);
     if(antler)color.lerp(C(jade),.37*ss(.16,-.33,y));
     return color
   };
   torso(c,H,W,W*.975,L,colors);
   animalLegs(c,H,W*.593,.406,hoof?.112:large?.194:.143,hoof);
   look=H+(hoof&&k!=='ram'?.644:trunk?.289:.357);
   let w=large?.451:hoof?.312:.376;
   head.position.set(0,look,hoof?.608:.639);
   if(hoof||furry){
    const neck=line(body,c,[[0,H,.321,.32],[0,H+.182,.451,.306],[0,look,.524,.217]],17,14);
    if(k==='zebra'){
      const geo=neck.geometry,attr=geo.attributes.position,tones=[];
      for(let j=0;j<attr.count;j++)tones.push(...C(sin(49*attr.getY(j)-attr.getZ(j)*19+abs(attr.getX(j))*3)>.14?0x342925:0xf6ebcf).toArray());
      geo.setAttribute('color',new T.Float32BufferAttribute(tones,3));neck.material=batchM
    }
    for(let i=0;i<13;i++){
     let v=i/13;
     line(body,k==='zebra'?nightInk:k==='qilin'?cyan:light,[[0,H+.58*v,.22+v*.14,.078],[0,H+.58*v+.063,.05+v*.16,.064],[0,H+.58*v+.099,-.04+v*.21,.003]],7,8)
    }
   }
   broadFace(c,w,w*.965,w*.91,k==='elephant'?(x,y,z)=>C(c).lerp(C(0xd4b2a0),ss(.219,.049,abs(y-.09))*ss(.192,.38,abs(x))*.44).multiplyScalar(1-.57*gauss((abs(x)-.515)*5.71)*gauss(4*y)):k==='zebra'?(x,y,z)=>C(c).lerp(C(0x332521),ss(-.19,.183,cos(21*abs(x)+.94*cos(y*7)-9*y+3*z))*ss(-.61,-.306,y)):plush(c,k==='tapir'?0xb3a3b0:light,-.24),tint||0x9f4f1f);
   if(hoof||k==='bear'){
     const zebra=k==='zebra',bear=k==='bear',u=zebra?.445:bear?.39:.329;
     const furColor=zebra?0x6e5c50:bear?0xe6daca:k==='ram'?0xefccab:k==='qilin'?0xe6dcbb:0xbadcde;
     const bridge=sectionSurface(head,[[.046,-.077,.19,.182],[.192,-.086,.202,.173],[u-.051,-.127,.146,.107],[u,-.142,.118,.083],[u+.037,-.14,.016,.022]],'z',
       (x,y,z)=>C(furColor).lerp(C(c),ss(u,.144,z)*.82).multiplyScalar(.84+.2*sin(x*16+z*33)),33,19);
     combCoat(bridge,2389,bear?.039:.023,38,-.62,false);
     const tone=zebra?0x493b36:bear?0x292020:k==='ram'?0xb96f61:k==='ibex'?0xa56969:0x573830;
     const scale=zebra?1.43:bear?1.32:k==='ram'?.702:.765;
     sectionSurface(head,[[u-.031,-.1,.048,.018],[u+.001,-.094,.083,.045],[u+.038,-.099,.067,.03],[u+.051,-.102,.008,.007]].map(([z,y,w,h])=>[z,y,w*scale,h*scale]),'z',()=>C(tone),21,12,(x,y,z)=>[x*(1+5*(y+.099)),y+.72*x*x,z+.008]);
     for(const s of sides){
       p(head,0x241618,s*.042*scale,-.093,u+.047,.013*scale,.009*scale,.007).rotation.z=-s*.32;
       line(head,0x6f4537,[[0,-.118,u+.042,.0027],[0,-.163,u+.037,.002],[.039*s,-.175,u+.032,.0028],[.076*s,-.153,u+.021,.0008]],6,8)
     }
   }
   if(hoof)for(let s of sides)ear(head,s,w*.705,w*.415,-.031,w*.382,.305,c,0xf5b69b,.826);
   else if(k!=='elephant')knobs(c,.28,.26,.137);
   if(furry){
    afterSkin.push(sunTresses(head));
    if(k==='sunlion')for(let side of sides){
      combCoat(p(head,0xbf752b,.295*side,.215,.133,.112,.133,.082),1348,.054,84);
      combCoat(p(head,0x995634,.295*side,.221,.174,.061,.07,.044),982,.022,180)
    }
    if(k==='sunlion'){
      ring(head,lit(0xffcf5d),0,.032,-.108,.609,.006,false,49);
      for(let i=0;i<14;i++){let a=TAU*i/14;glint(head,.607*cos(a),.036+.617*sin(a),-.115,.025);
       for(let v=0;v<2;v++){
         const b=a+PI*v/14;
         plume(head,lit(v?0xf7ad29:0xffdf88),[.551*cos(b),.036+.551*sin(b),-.115],[(v?.68:.782)*cos(b),.036+(v?.68:.782)*sin(b),-.115],.012,.01,.82)
       }}
    }
   }
   if(k==='ram'){
    woolLoops(body,head,H,afterSkin);
    for(let s of sides)line(head,0xaa7845,Array.from({length:26},(_,j)=>{let a=j*.288,d=.255-.006*j;return [s*(.301+sin(a)*d),.052+cos(a)*d,.011*j,.101-.0029*j]}),11,32)
   }
   if(antler)for(let s of sides){
     coronet(head,s,.171,.204,-.041,k==='qilin'?.979:1.12,k==='qilin'?0xffbe61:0x92e6ff,k==='qilin');
     if(k==='qilin'){
      line(head,0xf5d487,[[.133*s,-.134,.433,.014],[.376*s,-.164,.516,.013],[.529*s,-.31,.414,.009],[.518*s,-.317,.3,.002]],7,14)
     }else for(let j=0;j<6;j++)p(head,0xa0edff,s*(.19+.019*j),.304+.078*j,-.111-.029*j,.083-j*.007,.031,.073,loRound)
   }
   if(trunk){
    const big=k==='elephant';
    const xy=new T.CatmullRomCurve3([V(0,-.046,.232),V(0,-.151,.411),V(0,-.339,.49),V(big?-.079:.031,-(big?.491:.374),big?.664:.55),V(big?-.216:.084,big?-.429:-.383,big?.738:.63)]);
    const trunkGeo=line(head,c,Array.from({length:91},(_,i)=>{
      const t=i/90;
      return [...xy.getPointAt(t).toArray(),(.064+.102*(1-t)**2+.009*ss(.886,1,t))*(1+(big?.038:.019)*sin(148*t))]
    }),26,90);
    finishAs(trunkGeo,5);
    const tip=xy.getPointAt(1);
    p(head,big?0x516079:0x815b4c,...tip.toArray(),.072,.061,.049);
    for(let s of sides){
      p(head,0x392328,tip.x+s*.027,tip.y+.014,tip.z+.043,.014,.015,.008).rotation.z=-s*.39
    }
    if(big)for(let s of sides){
      const o=wing(s,.268,look+.103,.531);
      bendEar(o,s);
      line(head,light,[[s*.113,-.176,.291,.05],[s*.176,-.33,.44,.032],[s*.207,-.286,.513,.001]])
    }
    if(!big)for(const side of sides){
      const path=[];
      for(let j=0;j<7;j++){
        const z=j*.112-.379,dy=.052+.101*sin(j*2.45),x=side*(W+.017)*sqrt(1-(dy/W)**2)*sqrt(1-.5*(z/L)**2);
        path.push([x,H+dy,z,.005]);
        dot(body,lit(0xffde88),x,H+dy,z,j%2?.023:.016);
        limb(body,lit(0xffd06c),[x,H+dy-.04,z],[x,H+dy+.04,z],.007,.005)
      }
      line(body,0xffce8c,path,5,15);
      for(let j=0;j<9;j++)dot(head,0xffe9b7,side*(.09+.021*j),.125+.032*cos(j*4),.312-.011*j,.009)
    }
   }
   tail.position.set(0,H+.061,-L*.86);
   line(tail,c,[[0,0,0,.072],[.19,.041,-.296,.047],[.357,-.135,-.424,.035],[.451,-.292,-.474,.014]]);
   if(k==='bear'||k==='ram'||k==='tapir')tail.scale.setScalar(k==='bear'?.504:k==='ram'?.86:.892);
   if(k==='ram'||k==='tapir'||k==='bear'){
     if(k==='bear')combCoat(p(tail,c,.412,-.236,-.418,.119,.103,.115),923,.081,52);
     else{
      const tuft=p(tail,k==='ram'?0xeedab7:0x27223f,.436,-.232,-.469,.09,.127,.129);
      combCoat(tuft,521,.048,3042)
     }
   }
   if(k!=='bear'){
     if(furry||antler||k==='zebra'){
       const fan=curlBrush(tail,3103);
       for(let j=0;j<17;j++){
         let a=j*2.4,d=.068*cos(a),e=.074*sin(a);
         fan.add([[.362,-.134,-.43],[.432+d,-.254+e,-.46],[.47+d,-.387+e,-.489],[.532+.046*e,-.49+.067*sin(6*j),-.582+d]],.045,k==='zebra'?j%2?0x382321:0x1b1012:k==='sunlion'?0xd98638:0xffe6be,17,2)
       }
       fan.sew()
     }else{
     const shade=k==='zebra'?nightInk:antler?cyan:k==='sunlion'?caramel:k==='tapir'?0x332347:light;
     for(let j=-2;j<=2;j++)plume(tail,shade,[.356,-.139,-.422],[.514+j*.044,-.487+.063*abs(j),-.584+.031*j],.068,.035,.72)
     }
   }
 }
 const avian=['kingfisher','puffin','falcon','swan','ibis','crane','pheasant'].includes(k);
 if(avian){
   const [c,breast,accent,bill,length,H,r,dy]={
    kingfisher:[0x158394,0xf88a29,0x1b466a,0x2a2329,.52,.47,.295,.347],
    puffin:[0x373342,0xffefd7,0x635969,0xf66d22,.267,.579,.361,.333],
    falcon:[0x625744,0xffdeab,0x2b313e,0xe6b139,.195,.532,.281,.409],
    swan:[0xbfb4a6,0xc1b5a9,0xa78b82,0xe16b25,.347,.433,.238,.894],
    ibis:[0xe1c5b6,0xe0c7b1,0xed9f86,0x312335,.587,.759,.211,.703],
    crane:[0xb7aba0,0x90837d,0x282831,0x453630,.55,.956,.221,.916],
    pheasant:[0xc13516,0xf09c51,0xc12812,0xffcb68,.202,.539,.27,.439]
   }[k];
   const long=dy>.6,flying=!!model.alt;
   look=H+dy;const d=long?.681:.488;
   torso(c,H,long?.389:.329,long?.311:.367,d,(x,y,z)=>C(c).lerp(C(breast),ss(.234,-.23,y-.394*z)));
   head.position.set(0,look,d*.754);
   if(long)line(body,k==='crane'?0x514749:c,[[0,H,d*.48,.225],[0,H+.191,d*.697,.184],[0,H+dy*.51,d*.536,.125],[0,H+dy*.816,d*.39,.112],[0,look,d*.786,.124]],15,23);
   plump(head,0,0,0,r,r*.945,r*1.06,c,(x,y,z)=>{
     if(k==='swan')return C(c).lerp(C(0x312028),ss(.639,.811,z-.51*abs(y+.058))*ss(-.42,-.087,y));
     if(k==='puffin')return C(c).lerp(C(ice),ss(.239,.471,z+.086*abs(x)-.42*y));
     if(k==='ibis')return C(c).lerp(C(0xdc3929),ss(.26,.634,z));
     if(k==='falcon')return C(0x354250).lerp(C(0xffefd4),ss(.045,-.092,y)*ss(.128,.326,abs(x-.013)-.15*abs(z-.44))*ss(.045,.157,abs(z-.492)));
     if(k==='kingfisher')return C(c).lerp(C(0x1963b1),ss(.03,.36,y)).lerp(C(0xf99237),ss(.24,.049,abs(y+.18))*ss(.19,.49,abs(x)));
     if(k==='crane')return C(accent).lerp(C(0xcd191d),ss(.579,.71,y)).lerp(C(light),ss(.26,.52,abs(x)-.25*y));
     return C(c).lerp(C(light),ss(.211,.081,abs(y+.214))*ss(.382,.69,abs(x)))
   });
   eyes(r*.622,.011,r*.799,r*.172,0xa6591f,.631);
   birdBeak(head,k,r,length,bill);
   for(let s of sides){
    const g=wing(s,.248,H+.111,-.013);
    flightFan(g,s,k,flying,c,accent);
    if(!flying&&k!=='swan'){
      let leg=feet(s,.145,H,-.026);
      const tone=long?0x68433c:caramel;
      line(leg,tone,[[0,-.06,0,.076],[0,-H*.53,-.046,.044],[0,-H+.051,.02,.031]]);
      for(let j=-1;j<2;j++)limb(leg,tone,[0,-H+.056,0],[.083*j,-H+.03,.194-.041*abs(j)],.031,.011)
    }
   }
   tail.position.set(0,H,-d*.746);
   for(let j=-5;j<=5;j++){
    let fl=k==='pheasant',z=fl?-1.27+.11*abs(j):-.422;
    if(fl){
      const h=.845-.084*abs(j),x=.083*j;
      const curve=t=>[x*t,h*t+.285*sin(PI*t),z*t];
      line(tail,0xffbf49,Array.from({length:15},(_,i)=>[...curve(i/14),.012-.008*i/14]),6,16);
      for(let l=0;l<29;l++)for(let s of sides){
        const t=l*.034,rad=.082*sqrt(1-t);
        const end=curve(t+.076);
        end[0]+=rad*s;end[1]+=.037;
        plume(tail,l%5?(abs(j)%2?0xf04718:0xf76c20):0xffb139,curve(t),end,.023,.026,.53)
      }
      glint(tail,x,h,z,.023)
    }else plume(tail,accent,[0,0,0],[.061*j,.123,z],.093,.05,.438);
    
   }
   if(k==='pheasant'||k==='ibis'||k==='crane'){
     const crest=curlBrush(head,472);
     const crown=k==='crane';
     const f=crown?121:k==='ibis'?8:12;
     for(let j=0;j<f;j++){
       const u=j/f-.5,theta=j*2.4;
       const col=crown?j%3?0xf9cc68:0xc88a2a:k==='ibis'?j%2?0xffefd6:0xffc6ae:j%2?0xf06422:0xfdb936;
       const plume=Array.from({length:6},(_,h)=>{
         const v=h/5;
         return [u*(.066+.456*v)+.061*sin(theta)*v,
           .139+(.344+.105*cos(theta))*sin(v*(crown?1.31:2.06))-.171*u*u*v,
           -.042-(crown?.209+.204*sin(theta):.426+.058*cos(theta))*v*v]
       });
       crest.add(plume,crown?.012:.038,col,crown?6:14,1.01)
     }
     crest.sew()
   }
   if(k==='swan')flowerRosette(tail,0,.242,.23,.529,0xdf7081);
   if(k==='falcon'){
     const a=body.children[0].geometry.attributes;
     for(let i=0;i<a.position.count;i++){
       let p=V().fromBufferAttribute(a.position,i);
       if(p.y>H+.051||p.z<.094)continue;
       if(cos(i*4.947)<.134)continue;
       let n=V().fromBufferAttribute(a.normal,i);
       p.addScaledVector(n,.004);
       for(let s of sides){
          const end=p.clone().addScaledVector(V(s*.021,.037,-.008),1);
          end.addScaledVector(n,-n.dot(end.clone().sub(p)));
          tube(body,0x674644,[[...p.toArray(),.004],[...p.clone().lerp(end,.58).toArray(),.009],[...end.toArray(),.001]],4,4)
       }
     }
   }
   if(k==='swan')for(let j=0;j<15;j++)dot(body,0xffc173,.155*cos(j*TAU/15),H+.35+.013*cos(j*2),.406+.182*sin(j*TAU/15),.028);
   view=-.746
 }

 if(['newt','seal','pangolin','turtle'].includes(k)){
   let seal=k==='seal',shell=k==='turtle',pang=k==='pangolin',red=k==='newt',c=seal?0x9d9fa5:red?0x554352:pang?0x876141:0x58866a;
   let h=seal?.34:.35;
   const spot=(x,y,z)=>ss(1.21,1.74,cos(16*z+1.81*cos(11*y)+3*x)+cos(14*y+5*z+1.16*cos(11*x)));
   torso(c,h,shell?.511:.389,shell?.281:.314,shell?.658:.775,(x,y,z)=>C(c).lerp(C(red?0xff6631:light),max(ss(-.35,-.67,y),red?ss(1.15,1.56,sin(z*27)+cos(y*21))*.88:0)).lerp(C(0x354253),seal?spot(x,y,z)*ss(-.52,-.24,y)*.996:0));
   look=seal?.603:.441;head.position.set(0,look,.635);
   if(pang){
    finishAs(line(head,0x926141,[[0,0,-.191,.267],[0,0,.083,.234],[0,-.079,.357,.134],[0,-.145,.5,.046]],27,28),5);
    eyes(.181,.013,.201,.05);p(head,0x2a1814,0,-.132,.502,.069,.041,.051)
   }else if(!shell){
     let w=red?.434:seal?.37:.287;
    broadFace(c,w,w*(red?.591:.887),w*.81,seal?(x,y,z)=>plush(c)(x,y,z).lerp(C(0x445262),spot(x,y,z)*ss(.11,.47,y)*.73):plush(c,red?0xf25e31:light),shell?0x479e65:0x713316,true)
   }
   if(shell){
     // Short beak, paired nostrils and facial plates follow the snout.
     head.position.set(0,.426,.696);look=.426;
     const skin=(x,y,z)=>{
       const r=hypot(y+.007,x*.54),v=sin(z*65+sin(34*y))+sin(x*82+y*57)+.61*sin(r*86-z*9);
       const col=C(0x344f43).lerp(C(0x99824c),ss(-.36,1.8,v)*.84);
       col.lerp(C(0xecd294),ss(-.039,-.115,y+.036*z));
       return col.lerp(C(0xffdd82),ss(1.73,2.5,v)*.81)
     };
     sectionSurface(head,[[-.321,-.036,.159,.143],[-.106,.009,.237,.194],[.043,.016,.256,.197],[.166,-.002,.219,.163],[.254,-.036,.146,.109],[.302,-.044,.071,.058],[.318,-.048,.007,.006]],'z',skin,60,51);
     eyes(.184,.014,.217,.048,0xc47b2c,.753);
     for(const s of sides){
       line(head,0xdfb46b,[[.226*s,-.042,-.111,.008],[.245*s,.037,.062,.006],[.206*s,.079,.128,.012],[.137*s,.072,.219,.004]],6,16);
       line(head,0x563122,[[.203*s,-.06,.157,.005],[.143*s,-.081,.246,.008],[.069*s,-.089,.293,.006],[0,-.097,.3,.003]],7,16);
       p(head,0x3b2619,s*.047,.013,.287,.016,.009,.008);
       for(let j=0;j<7;j++)dot(head,0xf4cf78,(.238-.025*cos(j*PI/7))*s,.012-.071*j/7,-.164+.21*j/7,.009)
     }
     // Individually offset scutes with growth rings and fine amber rims.
     const tiles=[],palette=[];
     for(const [n,a,offset] of [[1,0,0],[6,.47,.18],[10,.918,.5],[14,1.386,0]]){
       for(let j=0;j<n;j++){
        const w=TAU*(j+offset)/n;
        tiles.push([cos(w)*sin(a),cos(a),sin(w)*sin(a)])
       }
     }
     const shellGeo=grid(213,61,(u,v)=>{
       const a=TAU*u,t=PI*v*.5,x=sin(t)*cos(a),y=cos(t),z=sin(t)*sin(a);
       let e=3,k=3,id=0;
       for(let l=0;l<tiles.length;l++){
         const b=tiles[l],d=1-x*b[0]-y*b[1]-z*b[2];
         if(d<e){k=e;e=d;id=l}else if(d<k)k=d
       }
       const edge=k-e,r=sqrt(max(e,0)),grain=sin(221*x+53*y)*sin(233*z-66*y);
       const ring=sin(r*115+sin(31*x)*.87+cos(17*z)),rim=ss(.019,.002,edge);
       const f=1+.035*ss(.018,.067,edge)+.0035*ring+.007*grain+.016*cos(a*14)*v**6;
       let color=C(0x173934).lerp(C(0x74703c),.413+.185*ring+.128*cos(id*3.7)+.089*grain);
       color.lerp(C(0xca8833),rim).lerp(C(0xffcf69),ss(.005,0,edge)).lerp(C(0x32292b),ss(.0018,0,edge)*.624);
       palette.push(...color.toArray());return [.618*f*x,.349+.483*f*y,.777*f*z-.082]
     },true,true);
     shellGeo.setAttribute('color',new T.Float32BufferAttribute(palette,3));obj(body,shellGeo,0xffffff);
     for(let r of [0,1])line(body,r?0xe1b668:0x624b2f,Array.from({length:99},(_,j)=>{
        const a=TAU*j/98,f=1+.017*cos(a*14);
        return [.636*f*cos(a),.346+.022*r+.008*cos(a*14),.802*f*sin(a)-.082,r?.013:.022]
     }),7,98);
     for(let l=0;l<8;l++){
       const u=TAU*l/8;
       const leaf=p(body,l%2?0x47845d:0x658645,.254*cos(u),.825,-.079+.254*sin(u),.306,.033,.181);
       leaf.rotation.set(-.05,-u,-.114,'YXZ');
       for(let j=0;j<3;j++)dot(body,0xb7efe0,(.298+.087*j)*cos(u),.869-j*.011,-.08+(.298+.087*j)*sin(u),.013);
       for(let s of sides)line(body,0xa3bd5c,[[.181*cos(u),.86,-.079+.181*sin(u),.004],[.347*cos(u+.089*s),.85,-.079+.347*sin(u+.089*s),.006],[.496*cos(u+.138*s),.822,-.079+.496*sin(u+.138*s),.002]],5,8)
     }
     flowerRosette(body,0,.843,-.092,.385,0xff7296,2);
     glint(body,0,1.047,-.092,.082);
     for(let j=0;j<26;j++){
       const a=j*TAU/13+.13*floor(j/13),r=j<13?.29:.173,h=j<13?1.069:1.153;
       const dye=[];
       const petal=grid(11,17,(u,v)=>{
         let x=u*2-1,l=.049+v*r-.064*sin(PI*v)+.037*x*x;
         let w=x*.108*pow(sin(v*PI),.71),y=lerp(.853,h,v)-.034*x*x*sin(v*PI);
         dye.push(...C(0xffedf5).lerp(C(j%3?0xe74970:0xee739b),ss(.16,.93,v)*(.71+.18*cos(19*x))).toArray());
         return [l*cos(a)-w*sin(a),y,l*sin(a)+w*cos(a)-.082]
       },false);
       petal.setAttribute('color',new T.Float32BufferAttribute(dye,3));obj(body,petal,0xffffff)
     }
     for(let j=0;j<19;j++){
       const a=j*TAU/19;
       line(body,lit(0xffd54e),[[.045*cos(a),.906,.045*sin(a)-.082,.005],[.082*cos(a),1.09+.025*cos(j*7),.082*sin(a)-.082,.009]],6,6)
     }
   }

   for(const side of sides){
    for(const hind of [false,true]){
     let leg=feet(side,shell?.338:.249,h*.81,hind?-.369:.364);
     if(shell){
       line(leg,c,[[0,0,0,.131],[side*.142,-.117,.048,.124],[side*.192,-.196,.121,.09],[side*.223,-.204,.182,.066]],13,14);
       for(let n=-1;n<=1;n++){
         line(leg,0xd3ad6f,[[side*(.203+n*.043),-.186,.145,.029],[side*(.221+n*.051),-.21,.221,.026],[side*(.222+n*.061),-.257,.26,.002]],7,8);
         for(let j=0;j<5;j++)p(leg,0x8e8147,(.089+j*.036+.011*n)*side,-.002-j*.035,.077+.047*n+.019*j,.033,.029,.036,loRound)
       }
       continue
     }
     let a=seal?-.34:hind?-.134:.11;
     line(leg,c,[[0,0,0,.114],[side*.139,-.147,a*.33,.101],[side*.24,-.21,a,.078],[side*.343,-.217,a*.89,.027]],10,10,.741);
     for(let j=-1;j<=1;j++)limb(leg,pang?0xb98b58:c,[side*.167,-.194,a],[side*(seal?.488:.336),-.237,a+.091*j],.06,.014)
    }
    if(red)for(let j=0;j<3;j++){
      let g=wing(side,.268,look+.07,.555),dy=.382-j*.193;
      line(g,0xd13f2a,[[0,0,0,.032],[side*.201,dy*.57,-.019,.027],[side*.417,dy,-.068,.003]]);
      for(let v of sides)for(let l=0;l<29;l++){
        let u=l/29,x=.081+.323*u,y=dy*(.21+.79*u);
        line(g,l%3?0xf34426:0xffb552,[[side*x,y,-.024-.045*u,.009],[side*(x+.061),y+.071*v,-.04+.028*sin(l*3),.005],[side*(x+.107),y+(.085+.024*sin(18*u))*v,-.135+.027*sin(11*u),.001]],4,5)
      }
    }
    if(seal){
     for(let j=0;j<6;j++)line(head,0x665044,[[side*.117,-.101,.339,.0024],[side*.277,-.082-j*.017,.347,.0014],[side*.439,-.039-j*.036,.364,.00036]],5,6);
     plume(tail,c,[0,0,0],[side*.303,.317,-.426],.188,.046,.418)
    }
   }
   tail.position.set(0,.307,-.566);
   if(pang||red){
     line(tail,c,[[0,0,0,.201],[.073,-.092,-.367,.172],[.294,-.146,-.667,.103],[.69,-.233,-.79,.001]],17,20);
     for(let i=0;i<9;i++){
      const v=i/9;plume(tail,pang?0x99603a:0xff512b,[.51*v*v,.151-.203*v,-.762*v],[.55*v*v+.073,.249-.286*v,-.762*v-.181],.132-.114*v,.025,.61)
     }
   }
   view=-.686
 }
 if(['moth','butterfly','bee','mantis','bat'].includes(k)){
   const bee=k==='bee',bat=k==='bat',mantis=k==='mantis',blue=k==='butterfly';
   const c=bee?0xffbf34:bat?0x7f617f:mantis?0xa4a955:blue?0x925c44:0xd7a492;
   look=bee?.674:.631;head.position.set(0,look,bee?.598:.26);
   if(bee)torso(c,.487,.339,.333,.569,(x,y,z)=>C(c).lerp(C(0x362227),ss(-.03,.18,sin(z*10))));
   else plump(body,0,.391,-.073,mantis?.126:bat?.226:.111,.409,.21,c,plush(c));
   if(mantis){
    sectionSurface(head,[[-.2,.028,.016,.026],[-.122,.051,.148,.152],[.027,0,.269,.179],[.121,0,.26,.129],[.164,-.017,.095,.061],[.172,-.032,.041,.024]],'y',(x,y,z)=>plush(c,0xffda72)(x,y*4,z).lerp(C(0xf5e0a6),ss(.077,0,abs(x)-.5*y)*.37));
    eyes(.213,.066,.098,.084,0xab9e44,.74)
   }else broadFace(c,bat||bee?.296:.203,bat||bee?.279:.185,bat||bee?.264:.18,bee?(x,y,z)=>C(0xffbd24).lerp(C(0x433133),ss(.19,.51,z-.63*y)):plush(c),blue?0x38ddff:0x995e23,true);
   for(let s of sides){
     if(bat){
      ear(head,s,.194,.132,0,.131,.319,c,0xd97997,.283);
      p(body,0xf9c464,0,.217,.202,.106,.103,.093);ring(body,0xc59432,0,.197,.202,.096,.013,true,13)
     }else line(head,nightInk,[[s*.053,.125,.028,.01],[s*.128,.334,.005,.011],[s*.251,.452,-.011,.011],[s*.253,.493,-.017,.009]]);
     let g=wing(s,mantis?.081:.113,.593,-.062);
     if(mantis){
       line(g,0x8f8a36,[[0,0,0,.038],[s*.343,-.227,.253,.049],[s*.462,.215,.454,.088],[s*.343,.361,.452,.029],[s*.304,.127,.453,.002]]);
       for(let j=0;j<4;j++)limb(g,0xd0ef87,[s*.401,.086*j,.451],[s*.319,.086*j-.069,.461],.027,.006);
       for(let j=0;j<3;j++)line(body,0x536c35,[[s*.084,.29,-.078,.032],[s*.576,.37,-.33*j,.026],[s*.62,-.011,-.344*j,.01]])
     }else if(bee){
        for(let j=0;j<2;j++){
         let w=grp(g);w.rotation.x=-.37-.84*j;w.rotation.z=s*(.133-.211*j);w.scale.x=.95;
         finishAs(plump(w,s*.366,.152,.018,.426,.189,.016,ice,(x,y,z)=>C(0x996b46).lerp(C(0xefcb9a),.67*ss(.249,.66,x*x+y*y))),8);
         for(let i=0;i<7;i++){
           const b=.024+i*.042;
           line(w,0xb8854f,[[s*.04,.111,.038,.006],[s*.33,.163+(b-.135)*.63,.05,.005],[s*.668,b,.036,.003]],5,8);
           if(i<6)limb(w,0xebbb5a,[s*.433,b,.051],[s*.528,b+.052,.041],.003,.002)
         }
        }
        for(let l=0;l<3;l++)line(body,0x36202a,[[s*.205,.363,.168-l*.193,.046],[s*.311,.168,.12-l*.198,.023],[s*.218,.061,.143-l*.199,.036]]);
        dot(body,0xe9961e,s*.287,.169,-.247,.091)
     }else if(bat){
      for(let i=0;i<4;i++){
        let limbAt=j=>[s*(1.161-.17*j),.3-.203*j,.091*sin(j)];
        let A=[s*.434,.277,0],B=limbAt(i),D=limbAt(i+1);
        const geom=grid(27,22,(u,v)=>{const p=V(...B).lerp(V(...D),u);p.x-=s*.102*sin(u*PI);p.z+=.078*sin(PI*u)*sin(PI*v)+.009*cos(u*41+v*3);return V(...A).lerp(p,v).toArray()},false);
        obj(g,geom,0x8f5b74);limb(g,0xe5af83,A,B,.028,.009);
        if(i===3)patch(g,c,[[0,0,0],A,D,[0,-.202,.036]],[[0,1,2],[0,2,3]])
      }
      limb(g,c,[0,0,0],[s*.43,.277,0],.054,.029)
     }else{
      for(let j=0;j<2;j++){
       const cols=[],geometry=grid(128,46,(u,v)=>{
        let a=TAU*u,sc=1+(blue?.034:.031)*cos(10*a)+.012*sin(19*a);
        let x=.435+.461*v*cos(a)*sc,y=.346*v*sin(a)*sc;
        const vein=abs(sin(atan2(y,x)*13.2+.2*sin(7*x)));
        const spot=hypot(x-.617,y-.026);
        let base=C(blue?0x255690:0x834267).lerp(C(blue?0x49c8f1:0xe79caf),.93*ss(.12,.556,x));
        base.lerp(C(0xffdb85),ss(.1,.01,abs(x-.418+.221*y))*ss(.79,.392,v)*.78);
        base.lerp(C(blue?0x141936:0x70384d),max(ss(.782,.915,v),ss(.212,.03,vein)*.91));
        if(v>.833&&v<.933&&cos(19*a)>.18)base.lerp(C(blue?0xffce6a:0xffcd90),.929);
        if(v>.982)base.lerp(C(0xfce8ce),.87);
        if(spot<.087&&(!blue||j))base=C(spot<.045?nightInk:spot<.061?0x402454:0xffc574);
        base.multiplyScalar(.896+.14*sin(178*a+v*28)+.083*cos(v*89));
        cols.push(...base.toArray());
        return [s*x*(j?.846:1.094),y+(j?-.463:.74)*x,.042*sin(4*x)+.131*y*y+.087*j]
       },true,true);
       geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));obj(g,geometry,0xffffff)
      }
      if(blue)line(g,0x1b2541,[[s*.511,-.291,.068,.069],[s*.59,-.52,.062,.035],[s*.723,-.665,.083,.008]]);
      if(!blue)line(g,0xd093ea,[[s*.415,-.298,.025,.071],[s*.592,-.548,.06,.045],[s*.746,-.912,.1,.004]])
     }
   }
   view=-.21
 }
 if(['sprite','cap','lily','clam'].includes(k)){
   const snow=k==='sprite',pink=k==='clam',mush=k==='cap';
   let c=snow?0xc2e7fc:pink?0xffccbf:mush?0xffdb98:0xfef6dd;
   look=snow?.544:.568;head.position.set(0,look,0);
   broadFace(c,.383,.354,.363,pink?(x,y,z)=>C(0xfce2cf).lerp(C(0x8fcbe3),ss(.32,.72,x+.2*sin(y*12))*.54).lerp(C(0xf999b9),ss(.34,.78,-x+.26*cos(y*8))*.54):plush(c),snow?0x5acdd9:0x833821,true);
   for(let s of sides){
    
    const paw=p(feet(s,.141,.14,.071),mush?0xffdfb9:c,0,-.011,.021,.139,.142,.16);
    if(mush||(!snow&&!pink))combCoat(paw,1588,.054,800);
    if(mush){
      const paw=p(wing(s,.241,.396,0),0xffdfb9,s*.146,0,.023,.183,.125,.126);
      combCoat(paw,1461,.044,78)
    }else plume(wing(s,.241,.396,0),snow?ice:pink?0xffc8b0:0x76a14e,[0,0,0],[s*.417,.018,.053],.161,.036,.55)
   }
   if(mush||(!snow&&!pink)){
     let y=.243,m=grid(128,40,(u,v)=>{
        let a=TAU*u,l=.6*pow(v,.716)*(1+.088*cos(a*7)+.011*cos(36*a)*v*v);return [l*cos(a),y+(mush?.459:.543)*(1-v*v)+.054*cos(7*a)*v,l*sin(a)]
     },true,true),clrs=[];
     for(let i=0;i<m.attributes.position.count;i++){
       let a=m.attributes.uv.getX(i)*TAU,v=m.attributes.uv.getY(i);
       clrs.push(...C(mush?0xb73038:0xeec977).lerp(C(light),mush?.43*ss(.71,.93,cos(32*a+4*v)*sin(43*v)):ss(.09,.62,v)*(.68+.28*cos(14*a))).toArray())
     }
     m.setAttribute('color',new T.Float32BufferAttribute(clrs,3));obj(head,m,0xffffff);
     const underside=grid(196,12,(u,v)=>{
        let a=TAU*u,r=(.126+.475*v)*(1+.088*cos(a*7));
        return [r*cos(a),.243+.054*cos(7*a)*v+.044*sin(PI*v)+.019*cos(53*a)*v,r*sin(a)]
     });
     finishAs(obj(head,underside,mush?0xf0c59b:0xffe9bb),3);
     for(let n=0;n<7;n++){
       const a=TAU*(n+.5)/7;
       if(!mush){
         const trail=Array.from({length:10},(_,i)=>{
           let t=(i+1)/10,l=.548*pow(t,.716);
           return [l*cos(a),y+.549*(1-t*t)-.053*t,l*sin(a),.009]
         });
         line(head,0xe4c981,trail,6,14);
         const bead=p(head,0x9ce4e3,.544*cos(a),y-.093,.544*sin(a),.038,.061,.038);
         dot(head,lit(0xfffffa),bead.position.x-.009,y-.066,bead.position.z+.026,.013)
       }
     }
     if(mush)for(let j=0;j<47;j++){
       let a=j*2.399,t=sqrt((j+.8)/47)*.953,l=.6*pow(t,.716)*(1+.088*cos(a*7)),r=.026+.027*sin(j*7)**2;
       const o=p(head,0xffefcf,l*cos(a),y+.459*(1-t*t)+.054*cos(7*a)*t,l*sin(a),r,.024,r,loRound);
       o.quaternion.setFromUnitVectors(V(0,1,0),V(t*cos(a),.49,t*sin(a)).normalize())
     }
     if(!mush)sprout(head,0,.742,0,.74,0x819e42)
   }else if(snow){
     for(let j=0;j<6;j++){
       let g=grp(head);g.rotation.z=j*PI/3;
       line(g,0x72c0ff,[[0,.236,0,.069],[0,.568,0,.043],[0,.832,0,.008]]);
       for(let s of sides)for(let h of [.357,.498])limb(g,ice,[0,h,0],[.143*s,h+.153,0],.042,.007);
       for(let l of [.357,.498])for(let s of sides)line(g,0xeffbff,[[0,l,0,.017],[.075*s,l+.088,.025,.032],[.146*s,l+.155,0,.002]],5,4);
       p(g,0xc6ebf7,0,.831,0,.048,.048,.048);glint(g,-.013,.856,.029,.017);plume(g,0xb7e7fe,[0,.384,0],[0,.785,0],.082,0,.894)
     }
   }else{
     for(let l=0;l<2;l++){
      let o=l?joint(0,.097,-.306):body;
      if(l)special.push(o);
      const pigment=[];
      let shell=grid(186,45,(u,t)=>{
        let a=(2*u-1)*1.016,q=cos(a),w=sin(a),ridge=.5+.5*cos(15*PI*u*2),
        v=t*(.985+.019*ridge),curl=.052*ridge*t+.247*t*t*t-.124*sin(PI*t);
        const shade=C(0xbd786e).lerp(C(0xffcea1),ridge*.42+t*.368).lerp(C(0xffe6be),ss(.913,1,t)).multiplyScalar(.94+.06*cos(t*81));
        pigment.push(...shade.toArray());
        return [w*v*.821,l?1.049*q*v:.073+curl,l?curl-.161:v*(.47+.649*q)-.416]
      },false,!l);
      shell.setAttribute('color',new T.Float32BufferAttribute(pigment,3));finishAs(obj(o,shell,0xffffff),6);
     }
     p(body,0xfbe2c7,0,.203,.39,.153,.15,.155);
     dot(body,lit(ice),-.066,.274,.508,.03)
   }
 }

 if(k==='crab'){
   look=.443;
   plump(body,0,.345,0,.472,.191,.317,0x6b94be,plush(0x6993b4));
   head.position.set(0,.443,.254);
   eyes(.181,.124,.068,.066,0x4388b0,.104);
   smile(head,0,-.021,.037,.108);
   for(let s of sides){
    limb(head,0x7ec7d2,[s*.15,-.054,0],[s*.181,.124,.051],.048,.031);
    for(let j=0;j<3;j++)line(feet(s,.306,.308,.081-.104*j),0x74b8c1,[[0,0,0,.071],[s*(.284+.076*j),.069,-j*.091,.049],[s*.442,-.156,-.148*j,.034],[s*.487,-.317,-.18*j,.01]],8,10);
    const g=wing(s,.356,.341,.12);
    line(g,0x71b4c1,[[0,0,0,.067],[s*.289,.075,.055,.096],[s*.321,.139,.281,.11]]);
    for(let j of sides)line(g,0x84dee3,[[.334*s,.151,.296,.104],[s*(.334+.126*j),.299,.382,.076],[s*(.331+.051*j),.452,.42,.006]])
   }
   for(let j=0;j<7;j++){
     const t=j*2.4;
     line(body,0xa8f7ff,[[0,.41,-.065,.107],[.18*cos(t),.694+.15*sin(t),-.133+.188*sin(t),.071],[.25*cos(t),.867+.21*sin(t),-.186+.207*sin(t),.002]],5,5)
   }
 }
 if(['koi','ray','narwhal'].includes(k)){
    view=-.956;
    const koi=k==='koi',ray=k==='ray',c=ray?0x23738c:koi?0xffefe2:0x5a87ab;
    look=.423;head.position.set(0,look,.613);
    const skin=(x,y,z)=>{
      const m=.66*sin(z*10+abs(x)*5)+.46*cos(abs(x)*8+y*5)+.19*sin(z*29+y*17)+.31;
      return C(koi?0xfff4de:ray?0x35468e:0x7389a3).lerp(C(koi?0xea3518:ray?0x46e1c4:0x8b9ccc),ss(.267,.491,m)).lerp(C(ice),ss(-.07,-.26,y-.45)).multiplyScalar(.912+.122*cos(51*x+42*z))
    };
    sectionSurface(body,[[-.992,.41,.024,.024],[-.64,.414,.134,.134],[-.167,.41,.247,.298],[.319,.429,.319,.361],[.608,.441,.256,.254],[.73,.407,.113,.134]].map(([x,y,w,h])=>[x,y,w,h*(ray?.55:1)]),'z',skin,36,38);
    plump(head,0,0,0,.284,ray?.131:.258,.246,c,(x,y,z)=>skin(.27*x,.42+.25*y,.5+.38*z));
    eyes(.196,.029,.183,koi?.047:.051,0xe9a12b,.859);
    smile(head,0,-.06,.23,.093);
    tail.position.set(0,.411,-.661);
    for(let side of sides){
     const g=wing(side,.213,.41,.23);
     let wingDye=[];
     const geom=grid(72,36,(u,v)=>{
       const z=sin(PI*v),wave=sin(35*u+v*4);
       let shade=C(c).lerp(C(ray?0x95ffec:koi?0xff832e:0xb5e8f4),ss(.04,.61,v+.071*wave+.27*cos(u*41)));
       if(ray)shade=C(0x351875).lerp(C(0x29ccec),ss(.233,.978,v+.167*sin(18*u+7*v)+.066*wave));
       if(v>.862||u<.047)shade.lerp(C(koi?0xffdd93:ice),.74);
       shade.multiplyScalar(.89+.113*sin(113*u+1.36*v));wingDye.push(...shade.toArray());
       return [side*(v*(ray?1.27:koi?.54:.613)+.058*z*wave),v*(ray?.041:-.24)+.084*sin(5*v+u*1.7)+(ray?.108*u*u*sin(PI*v*2):0),.423-(ray?1.12:.571)*u*(1-v*.85)-v*(ray?.301:.821)]
     },false);
     geom.setAttribute('color',new T.Float32BufferAttribute(wingDye,3));obj(g,geom,0xffffff);
     if(ray)for(let j=0;j<83;j++){
       let u=(.617*j)%1,v=.09+.824*((.387*j)%1);
       const x=side*(v*1.27+.058*sin(PI*v)*sin(35*u+v*4)),y=.041*v+.084*sin(5*v+u*1.7)+.108*u*u*sin(PI*v*2),z=.423-1.12*u*(1-.85*v)-v*.301;
       dot(g,lit(j%3?ice:0x9afff4),x,y,z,j%7?.008:.016)
     }
     if(ray)line(head,cyan,[[.183*side,0,.027,.067],[.301*side,.033,.29,.052],[.41*side,.172,.445,.004]]);
     if(koi)line(head,0xffcc6a,[[side*.082,-.061,.222,.014],[side*.261,-.083,.304,.011],[side*.381,-.264,.114,.003]]);
     for(let j=0;j<8;j++){
      if(!ray)plume(tail,koi?j%2?light:0xf87139:c,[0,0,-.108],[(koi?.122:.63)*side*(1-j*.081),koi?side*(.511-.054*j):.083,-.881+.066*j],.114,.121,.296);
      glint(body,side*.173,.574+.064*sin(j),.281-j*.104,.016)
     }
    }
    if(k==='narwhal'){
      const a=body.children[0].geometry.attributes;
      for(let i=16;i<a.position.count;i++){
        const v=V().fromBufferAttribute(a.position,i);
        if(v.y<.317||cos(i*37.112)<.241)continue;
        let d=.007+.007*abs(sin(i*33));
        p(body,i%7?0xc7dafa:0xffedd0,v.x+.008*sin(i*31),v.y+.007*cos(i*51),v.z+.019*sin(483*i),d,d,d*1.21,loRound)
      }
    }
    if(ray)line(tail,0x69f2d3,[[0,0,.227,.093],[0,0,-.512,.057],[.082,.017,-.936,.024],[.099,.113,-1.492,.001]]);
    if(k==='narwhal'){
      line(head,0xffdfa0,[[0,.132,.148,.066],[0,.214,.585,.041],[0,.301,1.032,.002]]);
      line(head,light,Array.from({length:99},(_,j)=>{let a=j*.631,u=j/99;return [.061*(1-u)*sin(a),.14+.161*u+.06*(1-u)*cos(a),.137+.869*u,.011*(1-u)]}),5,102)
    }
    if(koi)for(let j=0;j<14;j++)plume(body,0xfaa849,[0,.651,.347-.047*j],[0,.935-.024*j,.021-.061*j],.049,.047,.49)
 }
 if(k==='bat'){
    p(body,0x492531,0,.175,.284,.021,.045,.018);
    line(body,0x89401f,[[-.192,.529,.147,.024],[0,.315,.199,.022],[.192,.529,.147,.024]]);
    for(const [o,s] of fins)limb(o,0xeba94d,[0,0,.011],[s*.43,.278,.027],.015,.009)
 }
 if(k==='mantis')for(const [g,s] of fins){
   line(g,0xaeeb51,[[s*.351,-.18,.308,.008],[s*.457,.217,.55,.013],[s*.356,.345,.451,.004]]);
   line(head,0xb2cb50,[[s*.049,-.154,.148,.009],[s*.102,.137,.143,.008],[s*.216,.173,.039,.005]])
 }
 if(k==='ram'){
   for(let s of sides)for(let j=0;j<20;j++){
      const a=j*.281,d=.255-.006*j;
      const spiral=p(head,j%2?0xc38741:0xeeae55,s*(.301+sin(a)*d),.052+cos(a)*d,.011*j,.107-.0029*j,.035,.107-.0029*j,loRound);
      spiral.rotation.z=s*(PI/2-a)
   }
 }
 if(k==='ibex'||k==='qilin'||k==='sunlion')afterSkin.push(riverWhiskers(head,k));
 if(!eye)throw Error('Missing model: '+k);
 if(['qilin','pangolin','newt','koi'].includes(k))tileArmour(body,k);
 const furryHead=mini||beast||avian||['bee','bat','lily','cap','sprite','seal','moth','butterfly'].includes(k);
 if(furryHead&&k!=='elephant'&&k!=='baize'){
   const length=({squirrel:.069,meerkat:.085,raccoon:.081,hamster:.08,hedgehog:.057,sunlion:.058,ibex:.061,ram:.065,seal:.033,bear:.104,bee:.101,lily:.063,cap:.063,sprite:.055,bat:.046,tapir:.031,zebra:.032,qilin:.027})[k]??(avian?.038:.039);
   for(const [bone,z] of [[head,0],[body,1]]){
     let m=bone.children.find(o=>o.isMesh&&o.geometry.attributes.color);
     if(m)combCoat(m,quality===0?4890:avian?8950:length>.045?17900:12800,length*(z?1.33:1),model.i*553+z,-.71,!z);
   }
 }
 const finish=({crab:7,ibex:7,sprite:7,clam:6,turtle:4,pangolin:4,mantis:4,elephant:5,newt:5,narwhal:5,ray:8,koi:4,butterfly:8,moth:8,bat:8,qilin:4})[k]??(avian?3:0);
 for(const joint of parts)bakeFauna(joint,finish);
 for(const sew of afterSkin)sew();
 head.add(eye.pair,eye.eyelid);
 const focus=V(0,look,head.position.z);
 const pose=(t,walk,joy,age,attentive,dt)=>{
   let q=sin(2.178*t),wave=sin(6*age),flap=sin((k==='bee'?28:k==='butterfly'?10:k==='ray'?2.52:5.64)*t);
   let blink=eye.noBlink?0:gauss(((t%4.159)-3.716)*18*(eye.tempo||1))+joy*gauss((age-.41)*12);
   eye.pair.visible=blink<.5;eye.pair.scale.y=max(.56,1-blink*.84);
   eye.eyelid.visible=!eye.pair.visible;
   body.scale.y=1+.019*q+.032*joy;
   head.rotation.set(.051*q-.099*attentive+.219*joy*wave+(['qilin','swan','pangolin'].includes(k)?.42*joy:0),.066*sin(1.52*t)+.169*joy+attentive*((beast||mini||avian||k==='seal'||k==='turtle')?.225:0),.041*sin(t*3.12)+.17*joy);
   head.position.y=look+.017*q+(k==='clam'?.341*joy:0);
   paws.forEach((bone,j)=>{let p=j===0||j===3?0:PI;
    bone.rotation.x=.371*walk*sin(t*8.11+p)+(j===0||mini&&j===3?-.72*joy*(.6+.4*wave):0)
   });
   for(let [o,s] of fins){
    const slow=avian&&!model.alt;
    o.rotation.z=s*(k==='crab'?.22*q+.491*joy*wave:k==='ray'?.467*flap:slow?.067*q+.89*joy: .086*q+.271*flap+.387*joy*wave);
    o.rotation.y=s*(k==='bee'||k==='bat'||k==='butterfly'||k==='moth'?.69*flap:slow?-.981*joy:.131*q);
    o.rotation.x=joy*.191*wave
   }
   tail.rotation.y=(.162+.31*joy)*sin(t*3.43);
   tail.rotation.x=(k==='narwhal'||k==='seal'?.206:.053)*q+.275*joy;
   for(const o of special)o.rotation.x=.064*q-.438*joy;
   root.rotation.z=(model.alt?.077:.019)*q+(k==='bat'?TAU*ss(.18,1.34,age):k==='ray'?joy*.818:0);
   root.rotation.y=(k==='bee'||k==='sprite'||k==='koi')?TAU*ss(.18,1.44,age):0
 };
 return {root,head,view,pose,focus}
}

// Forest floor. Pileus, hymenium, annulus and stipe are a single continuous surface.
// Rows increase from buried foot to crown. A high-detail mesh replaces the far impostor at close range.
const wildSeed=seed;seed=561331;
const mushroomLODs=[],rootGlints=[],sprouts=[];
const toadSkin=new T.MeshStandardMaterial({roughness:.521,side:T.DoubleSide});
toadSkin.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{wet:humidity,cycle:skyTime,nightStrength:shade,velvet:{value:tex.moss},flute:{value:tex.bark},granite:{value:tex.rock}});
 s.vertexShader='varying vec3 fLocal;varying vec4 fZone;attribute vec3 profile;varying float key;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   vec3 cent=instanceMatrix[3].xyz;
   key=fract(dot(cent.xz,vec2(7.638,4.102)));
   fLocal=position.xyz;fZone=vec4(profile,length(instanceMatrix[1].xyz));
   transformed.x+=.119*key*position.y*position.y+.034*position.y*sin(5.7*position.y+key*6.);
   transformed.z+=.076*sin(position.y*4.47+key*6.28)*position.y;
   transformed.y+=.067*sin(position.z*5.+key*8.)*profile.z;
 `);
 s.fragmentShader='varying vec3 fLocal;varying vec4 fZone;varying float key;uniform float wet,cycle,nightStrength;uniform sampler2D velvet,flute,granite;\n'+s.fragmentShader
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 dye=diffuseColor.rgb;
    vec3 ink=dye/max(.06,max(dye.r,max(dye.g,dye.b)));
    float r=length(fLocal.xz),theta=atan(fLocal.z,fLocal.x);
    float stem=fZone.x,under=fZone.y,top=fZone.z,large=smoothstep(.9,2.,fZone.w);
    float dist=length(vViewPosition);
    float filterWidth=1.-smoothstep(5.,22.,dist/fZone.w);
    vec2 matUV=fLocal.xz*.487+key*.875;
    float p=texture2D(velvet,matUV).g;
    float dust=texture2D(granite,matUV*4.8).r;
    float tissue=texture2D(flute,vec2(theta*1.27324,fLocal.y*.749)).g;
    float freckles=texture2D(velvet,vec2(theta*2.54648,fLocal.y*4.81)).g;
    float broken=texture2D(granite,vec2(theta*3.8197,fLocal.y*3.1)).g;
    ink=mix(ink,vec3(.033,.575,.906),large*.823);
    tissue+=large*(freckles*.481+broken*.326-.316);
    float an=theta*(41.+30.*large);
    float branch=an+.843*sin(an*.338)+p*3.6+2.*r;
    float blades=pow(.5+.5*sin(branch),.86);
    float val=mix(.442,1.,blades)*filterWidth+(1.-filterWidth)*.794;
    float grooves=smoothstep(.535,.982,r)*val;
    vec2 cells=matUV*(11.+8.*key);
    vec2 id=floor(cells),c=fract(cells)-.5;
    vec2 jitter=fract(sin(vec2(dot(id,vec2(43.21,9.7)),dot(id,vec2(72.49,18.35))))*45213.78);
    float flake=length((c+.41*(jitter-.5))*vec2(1.,1.17))+(dust-.68)*.144;
    float spot=(1.-smoothstep(.063,.134,flake-.061*jitter.y))*smoothstep(.30,.65,jitter.x)*(1.-smoothstep(.56,.938,r));
    float veins=cos(branch*2.22+18.*r)*.16;
    float edge=smoothstep(.741,.998,r+p*.036);
    float glowline=pow(edge,4.)*(.897+.103*sin(an));
    float fibrils=.87+.14*sin(theta*58.+fLocal.y*11.+tissue*4.)+.095*sin(theta*22.+tissue*5.);
    vec3 root=mix(vec3(.178,.082,.034),vec3(.921,.794,.622),smoothstep(-.041,.33,fLocal.y));
    root=mix(root,ink,.226+.12*large);
    root*=mix(.68,1.32,tissue)*mix(1.,fibrils,filterWidth);
    root*=mix(1.,.741+.683*freckles+.412*(broken-.41),large);
    root*=.53+.43*smoothstep(.005,.65,abs(fLocal.y-.126));
    vec3 pleat=mix(vec3(.89,.698,.446),ink,.416+.46*large)*val;
    root*=mix(vec3(1.),vec3(.42,.692,.78),large);
    vec3 crown=mix(.19*ink,.82*ink,smoothstep(.06,.89,r+p*.155));
    crown=mix(crown,vec3(.973,.84,.72),spot*.926+glowline*.284);
    crown*=clamp(.54+.67*p+.544*(dust-.48)+veins*filterWidth*r,.25,1.36);
    diffuseColor.rgb=(stem*root+under*pleat+top*crown)*(1.-.162*wet);
    roughnessFactor=clamp(.63-.384*top-.173*wet+.163*p-.158*spot,.119,.88);
    diffuseColor.rgb*=1.-.316*large*stem;
    // Height derivatives retain the irregular striations as the camera moves.
    float relief=stem*(tissue+large*.61*freckles)+under*val*filterWidth+top*(p+.29*dust+.052*veins+.31*spot);
    vec3 dpdx=dFdx(-vViewPosition),dpdy=dFdy(-vViewPosition);
    vec3 t=cross(dpdy,normal),b=cross(normal,dpdx);float det=dot(t,dpdx);
    float h=min(.0078*fZone.w,.028);
    normal=normalize(normal*max(1e-10,abs(det))-sign(det)*h*(t*dFdx(relief)+b*dFdy(relief)));
    vec3 bio=mix(vec3(.045,.95,.798),ink,.838-.371*large);
    float backlight=.235+.698*nightStrength;
    float breath=.917+.083*cos(1.9*cycle+key*19.);
    float frost=.089*top*(.72+p)+.282*top*grooves+.49*top*spot;
    totalEmissiveRadiance+=bio*backlight*breath*(.093*stem*smoothstep(.14,1.,fLocal.y)+large*.31*stem*pow(smoothstep(.64,.939,fLocal.y),2.)*fibrils+under*val*val*(.486+1.628*smoothstep(.18,.982,r))+.654*glowline+frost);
    totalEmissiveRadiance+=vec3(.31,.77,.82)*pow(1.-abs(dot(normalize(vViewPosition),normal)),4.)*top*.31;
 `)
};
function mushroomShape(v,hi,giant=false,macro=false){
 const capH=[giant?.166:.231,.367,.149,.245][v],skew=v*1.874,fat=giant?.342:v===1?.118:.157;
 const steps=macro?164:giant?146:hi?43:12;
 let rows=[],sides=[],uv=[],profile=[],idx=[];
 const row=(r,h,part)=>rows.push([r,h,part]);
 for(let j=0;j<=(hi?12:5);j++){
   const t=j/(hi?12:5);
   row(fat*(.72+.927*exp(-t*8)+.47*exp((t-1)*12)+.087*sin(t*6.3+skew)),lerp(giant?-.35:-.213,.918,t),0)
 }
 if(hi&&!giant&&v!==1){
   let i=10,sl=.683;
   rows.splice(i,0,[fat*1.063,sl-.016,0],[fat*1.72,sl-.067,0],[fat*1.665,sl-.017,0],[fat*1.11,sl+.016,0])
 }
 row(fat*1.195,.929,1);
 const n=macro?19:hi?9:3;
 for(let j=1;j<=n;j++){
   let t=j/n;
   row(lerp(fat*1.18,.995,t),.929+.074*t-.036*sin(t*PI),1)
 }
 if(hi){row(1.007,1.002,1);row(1.009,1.006,2)}
 row(1,1.012,2);
 const m=macro?24:hi?13:5;
 for(let j=1;j<=m;j++){
   let t=j/m;
   row(max(.00056,cos(PI*.5*t)**(v===1?1.54:.91)),1.012+capH*(sin(t*PI*.5)+.107*ss(.72,.999,t)),2)
 }
 for(let j=0;j<rows.length;j++){
   let [r,h,section]=rows[j];
   for(let i=0;i<steps;i++){
     let a=TAU*i/steps,cap=section!==0;
     let flutes=.048*sin(a*3+skew)+.029*cos(a*7-skew)+.011*sin(a*13);
     let notch=cap?.023*pow(max(0,cos(a*12-1.24)),5)*r:0;
     let k=r*(1+flutes+.089*cos(a*2+skew)-notch+.015*sin(19*a+h*7));
     const wav=.026*sin(3*a+skew)+.012*sin(a*7-1.28)+.01*cos(a*11)+.036*cos(a-skew);
     let Y=h+(cap?r*wav:.017*r*sin(6*a))+(section===1&&(macro||giant)?.0236*sin((giant?55:41)*a+.537*sin(11*a)+r*.61)*sin(PI*r):0);
     if(giant&&section===0){k*=1+.068*sin(22*a+2.15*h)+.028*sin(41*a);k*=.63+.46*ss(.512,.949,h)+.41*ss(.32,0,h)}
     const bend=h<.933?h:.933;
     sides.push(k*sin(a)+.113*sin(bend*4.77+skew)*bend,Y,k*cos(a)+.074*sin(5.1*bend+skew));
     profile.push(+(section===0),+(section===1),+(section===2));uv.push(i/steps,h);
     if(j>0){let a=(j-1)*steps+i,b=(j-1)*steps+(i+1)%steps;idx.push(a,b,a+steps,b,b+steps,a+steps)}
   }
 }
 const g=new T.BufferGeometry();g.setIndex(idx);
 for(const [id,list,n] of [['position',sides,3],['profile',profile,3],['uv',uv,2]])g.setAttribute(id,new T.Float32BufferAttribute(list,n));
 g.computeVertexNormals();g.userData.crownSteps=steps;g.userData.crownRows=m;return g
}
const shroomBins=new Map(),fungusLarge=[],mushroomMesh=new Map();
function recordFungus(x,y,z,r,h,c,angle,tilt,big=false){
 const choice=big?0:floor(rand()*4);
 const a=[x,y,z,r,h,r*ran(.87,1.08),c,tilt*.52,angle,tilt];
 if(big){fungusLarge.push(a);return}
 const fine=!low&&hypot(x+37.75,z+24.3)<1.16;
 const key=[floor(x/6),floor(z/6),choice,+fine].join(':');
 let bin=shroomBins.get(key);if(!bin){bin={x:floor(x/6)*6+3,z:floor(z/6)*6+3,choice,fine,data:[]};shroomBins.set(key,bin)}
 bin.data.push(a);
 if(h>.348)rootGlints.push([x,y,z,h,c]);
 sprouts.push([x,y,z,h,r,c]);
}
for(const {x,y,z,h,r,c,tilt,angle,big} of shrooms){
 if(big){
   recordFungus(x,y,z,r,h,c,rand()*TAU,tilt,true);
   glow(scene,x,y+h*.85,z,r*2.5,0x43dcdc,.32);continue
 }
 const color=choose([0x0fbcb4,0x9179db,0x3098c4,0xca536d,0xf09056,0x837fff,0x4ab9a1]);
 recordFungus(x,y,z,r,h,color,angle,tilt);
 if(h>.38&&rand()<.61)for(let j=0;j<3;j++){
   let q=angle+j*1.54,d=r*ran(1.17,2.09),X=x+cos(q)*d,Z=z+sin(q)*d;
   let s=ran(.27,.63);
   recordFungus(X,ground(X,Z),Z,r*s,h*s,color,-q,-tilt)
 }
}
// A nurse patch at the fork. Young fruiting bodies emerge from a shared cushion of moss.
for(let [x,z,h,r,a,t,c] of [
 [-37.826,-24.25,.382,.177,1.2,.046,0xd56333],
 [-37.791,-24.055,.231,.103,2.62,-.21,0xcd652c],
 [-37.696,-24.354,.158,.075,.42,.19,0xe48848],
 [-37.608,-24.218,.131,.054,2.42,-.068,0xf1a155],
 [-37.903,-24.544,.273,.114,1.84,-.017,0x699ddb],
 [-37.867,-24.662,.214,.086,1.33,.133,0x6383c9],
 [-37.722,-24.509,.076,.042,2.28,.179,0x919dcb],
 [-37.546,-23.877,.09,.043,.7,-.357,0x77c4ac]
])recordFungus(x,ground(x,z),z,r,h,c,a,t);
for(let j=0;j<4;j++)mushroomMesh.set(j,[mushroomShape(j,true),mushroomShape(j,false)]);
const photoCaps=Array.from({length:4},(_,i)=>mushroomShape(i,true,false,true));
for(const {choice,x,z,data,fine} of shroomBins.values()){
 const [usual,far]=mushroomMesh.get(choice);
 const high=fine?photoCaps[choice]:usual;
 const near=stamp(high,toadSkin,data,true),distant=stamp(far,toadSkin,data);
 mushroomLODs.push({x,z,near,distant});
}
stamp(mushroomShape(0,true,true),toadSkin,fungusLarge,true);
function updateFungi(camPos){
 for(let {x,z,near,distant} of mushroomLODs){
   let d=hypot(camPos.x-x,camPos.z-z),r=quality===2?11:quality===1?7.8:5.27;
   near.visible=d<r;distant.visible=d>=r&&d<(quality===0?26:44)
 }
}
seed=wildSeed;

// Pinnae alternate along a curved midrib. The same moving surface carries light and shade.
seed=52019;
const curledLeaf=tinted(grid(6,14,(u,v)=>{
 let c=(u-.5)*2,w=(sin(PI*pow(v,.84))**.653)*(.928+.072*cos(18*v*PI)),spine=1-abs(c);
 return [c*w*.186,v-.182*v*v,-v*v*.746-.069*w*spine+.027*w*cos(17*v)*abs(c)]
},false),(u,v)=>[.172+.965*v,.317+.947*v,.181+.719*v]);
const plumage=leafMat();plumage.vertexColors=true;plumage.customProgramCacheKey=()=>'pinnae';
const foil=plumage.onBeforeCompile;
plumage.onBeforeCompile=s=>{
 foil(s);s.uniforms.wetness=humidity;s.uniforms.leafGrain={value:tex.moss};
 s.vertexShader='varying vec2 veinUV;\n'+s.vertexShader.replace('#include <project_vertex>','veinUV=uv;\n#include <project_vertex>');
 s.fragmentShader='varying vec2 veinUV; uniform float wetness; uniform sampler2D leafGrain;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float axis=abs(veinUV.x-.5)*2.;
   float rib=1.-smoothstep(.024,.058,axis);
   float specks=texture2D(leafGrain,veinUV*vec2(.79,1.27)).g;
   float line=sin(veinUV.y*81.-axis*7.+3.8*specks);
   float midrib=1.-smoothstep(.012,.071,axis);
   float thin=pow(max(0.,cos(veinUV.y*256.-axis*24.+7.9*specks)),3.);
   float close=1.-smoothstep(1.3,5.6,length(vViewPosition));
   float ridge=smoothstep(.594,.962,line)*axis;
   float through=pow(1.-abs(normal.z),2.);
   outgoingLight*=mix(1.,.65+.562*specks+.184*ridge+.158*thin+.17*midrib,close);
   outgoingLight+=diffuseColor.rgb*vec3(.078,.052,.006)*smoothstep(.63,.713,specks);
   outgoingLight*=1.-.155*smoothstep(.816,1.,axis);
   outgoingLight+=diffuseColor.rgb*(.113+.407*through+rib*.613);
   outgoingLight+=vec3(.23,.311,.297)*wetness*pow(through,4.);
   #include <opaque_fragment>`)
};
function broadFern(){
 let points=[],tints=[],uv=[],ids=[];
 const path=t=>[.034*sin(5*t),.115*t+.575*sin(2.38*t),-.947*pow(t,1.66)];
 for(let k=0;k<26;k++){
   const v=k/25,p=path(v),r=.008*(1.1-v),i=points.length/3;
   points.push(p[0]-r,p[1],p[2],p[0]+r,p[1],p[2]);uv.push(.41,v,.59,v);tints.push(.92,.932,.472,.919,.887,.71);
   if(k)ids.push(i-2,i-1,i,i,i-1,i+1)
 }
 for(let j=0;j<16;j++)for(let side of [-1,1]){
   const v=.2+j*.049+.014*side,[x,y,z]=path(v),w=(sin(PI*v)**.862)*(.811+.168*sin(j*9.71));
   const fall=pow(v,2)*.105;
   for(let g=0;g<=4;g++){
    let q=g*.25;
    let r=.039*sin(PI*q)**.719*(1-.45*v);
    for(let k of [-1,0,1]){
      const px=x+side*(.186*w*q+.034*q*q),py=y+.092*q+.023*sin(q*PI)-.037*q*q+r*k*(1.-1.5*v)-fall*q;
      const pz=z-.163*q*q*(.65+w*.327)-.071*q*v+.009*abs(k)+k*r;
      points.push(px,py,pz);
      let light=.394+.551*v+.33*q+.084*sin(j*5.46)+.136*(1-abs(k));
      tints.push(light*.887,light,light*.911);uv.push(.5+.5*k,q)
    }
    if(g){let i=points.length/3-3;for(let k=0;k<2;k++,i++)ids.push(i-3,i-2,i,i,i-2,i+1)}
   }
 }
 const g=new T.BufferGeometry();
 for(let [name,a,n] of [['position',points,3],['color',tints,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,n));
 g.setIndex(ids);g.computeVertexNormals();return g
}
const fernGeometry=broadFern();
const prairie=[],frondSpots=[],sorrel=[],debris=[],mossFluff=[];
function groundRosette(x,z,r,b){
 const y=ground(x,z);
 const pal=b===3?[0x339071,0x449361,0x4c9982,0x62ac6b,0x557542]:b===5?[0x89822b,0xc48129,0xac4920,0xc46234]:[0x549649,0x75a93c,0x4c9b47,0x739e31];
 const f=rand()>.54,turn=ran(0,PI),c=choose(pal);
 for(let j=0;j<(f?7:9);j++){
   const a=j*2.4+turn,t=r*ran(.51,1.22);
   if(f)frondSpots.push([x,y-.028,z,t,t,t,j%3?c:choose(pal),ran(-.231,.523),a,ran(-.172,.231)]);
   else sorrel.push([x,y-.054,z,.839*t,t,t,j%3?c:choose(pal),ran(-.606,.197),a,.18*sin(a)])
 }
}
for(let j=0;j<5400;j++){
 const x=ran(-56,56),z=ran(-52,54),d=track(x,z),b=area(x,z);
 if(ground(x,z)<.37||d<1.74||b===4||hypot(x,z)>61)continue;
 if(j%3===0&&d<8)groundRosette(x,z,ran(.267,b===3?.486:.701),b);
 if(d<7.9){
   for(let i=0;i<19;i++){
    let X=x+ran(-.48,.48),Z=z+ran(-.48,.48),r=ran(.084,.279);
    const color=choose(b===3?[0x247458,0x38844e,0x85a94e]:b===5?[0xbaa230,0xd19529,0xe7a343]:[0x6cb633,0x87b935,0x62a836,0x9ab93d]);
    prairie.push([X,ground(X,Z)-.029,Z,.219,r,.24,color,.056,rand()*TAU,.091])
   }
 }
}
for(let [x,y,z,h,r,color] of sprouts){
  if(rand()<.341)groundRosette(x+ran(-.426,.426),z+ran(-.284,.386),ran(.103,.272),3);
  for(let i=0;i<11;i++){
   let a=rand()*TAU,t=ran(r*.27,r*3.55),X=x+t*cos(a),Z=z+t*sin(a);
   const b=ran(.054,.161);
   mossFluff.push([X,ground(X,Z)-.018,Z,.115,b,.111,choose([0x528a42,0x49a775,0x6a962b,0x399c65]),.25,a,.263])
  }
}
for(let j=0;j<6200;j++){
  let x=ran(-49,-16),z=ran(-45,-12);
  if(ground(x,z)<.3)continue;
  let y=ground(x,z)+.023,a=rand()*TAU,k=ran(.019,.104);
  debris.push([x,y,z,k*.436,k*.297,k,choose([0xa25822,0xd88c2c,0xffbc64,0xd66d2f,0x77982e]),.197,a,ran(-.11,.389)])
}
for(const [x,y,z,r,h,d] of fungusLarge){
 for(let i=0;i<37;i++){
   const angle=rand()*TAU,dist=r*ran(.48,.979);
   groundRosette(x+cos(angle)*dist,z+sin(angle)*dist,ran(.146,.481),3)
 }
}
tinted(leafGeo,(u,v)=>[.226+.846*v,.347+.791*v,.21+.89*v]);
tiles(leafGeo,plumage,herbs.filter(outsideDeck),22);tiles(leafGeo,plumage,weeds.filter(outsideDeck),21);
for(let i=0;i<68;i++){
 let a=rand()*TAU,r=.16+.548*sqrt(rand()),x=-37.698+r*cos(a),z=-24.19+r*sin(a);
 groundRosette(x,z,ran(.063,.174),3);
}
tiles(fernGeometry,plumage,frondSpots.filter(outsideDeck),13.5);
tiles(curledLeaf,plumage,sorrel.filter(outsideDeck),14);
tiles(tuft3,grasses,prairie,13.9);tiles(tuft3,grasses,mossFluff,12.5);
const litterLeaf=grid(4,8,(u,v)=>{
  const c=u*2.-1.,w=pow(sin(v*PI),.7)*(.84+.139*sin(v*24.));
  return [c*w, .368*abs(c)*w+.461*v*v+.28*sin(v*5.1)*c,2.*v-1.]
},false);
tinted(litterLeaf,(u,v)=>[.57+.395*v,.466+.375*v,.302+.628*v]);
tiles(litterLeaf,plumage,debris,14.9);
// Water beads attach to evaluated cap vertices, including the stipe bend and local tilt.
const dewData=[],bead=V(),basis=new T.Euler(0,0,0,'YXZ');
const frac=x=>x-floor(x);
for(const {data,choice,fine} of shroomBins.values()){
 const geo=fine?photoCaps[choice]:mushroomMesh.get(choice)[0];
 const high=geo.attributes.position;
 const {crownSteps,crownRows}=geo.userData;
 for(let [x,y,z,w,h,d,c,rx,ry,rz] of data){
   if(h<.124)continue;
   const key=frac(Math.fround(Math.fround(Math.fround(x)*Math.fround(7.638))+Math.fround(Math.fround(z)*Math.fround(4.102))));
   basis.set(rx,ry,rz,'YXZ');
   let n=low?4:fine?61:12;
   let resetSeed;for(let j=0;j<n;j++){
     if(j===12)resetSeed=seed;
     let id=high.count-crownSteps-1-floor(rand()*crownSteps*(crownRows-2));
     bead.fromBufferAttribute(high,id);
     const {x:a,y:b,z:k}=bead;
     bead.x=(a+.119*key*b*b+.034*b*sin(5.7*b+key*6.))*w;
     bead.z=(k+.076*sin(b*4.47+key*6.28)*b)*d;
     bead.y=(b+.067*sin(k*5.+key*8.))*h;
     bead.applyEuler(basis);
     const size=ran(.008,.033)*w;
     dewData.push([x+bead.x,y+bead.y+size*.19,z+bead.z,size,size*.882,size,c,rx,ry,rz])
   }if(n>12)seed=resetSeed;
 }
}
const dewM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{damp:humidity},
 vertexShader:`varying vec3 nn;uniform float damp;varying vec3 tint;
 void main(){
   vec3 world=(instanceMatrix*vec4(position*(.754+.716*damp),1.)).xyz;
   nn=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*normal);
   tint=instanceColor;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,
 fragmentShader:`varying vec3 nn;varying vec3 tint;
 void main(){
   vec3 n=normalize(nn);
   float edge=pow(1.-max(n.z,0.),2.52);
   float sun=pow(max(0.,dot(n,normalize(vec3(-.468,.55,.895)))),47.);
   float bottom=pow(max(0.,dot(n,normalize(vec3(.318,-.682,.66)))),9.);
   gl_FragColor=vec4(vec3(.06,.084,.113)+.37*tint+sun*4.17+bottom*(vec3(.561,.624,.64)+tint)+.71*edge, .488+.325*edge+.667*sun);
 }`});
tiles(new T.SphereGeometry(1,8,6),dewM,dewData,6.7);
seed=wildSeed;


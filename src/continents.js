// A continuous walking circuit, with orbital silhouettes and local biomes.
const districtGroups=[];
function sectorNodes(a){
 const far=grp(scene),near=grp(scene),set=grp(near),cliffs=grp(far),trees=grp(far);
 const state={a,near,far,set,trees,cliffs,grass:[],rocks:[],blooms:[],twigs:[],leaves:[],lowLeaves:[],caps:[],dust:[]};
 districtGroups.push(state);return state
}
const tableRock=detailSurface(new T.MeshStandardMaterial({roughness:.83,side:T.DoubleSide}),'lava-tuff',['cliff','rock'],outcropGL);
const meadowPaint=detailSurface(new T.MeshStandardMaterial({vertexColors:true,roughness:.897,side:T.DoubleSide}),'sky-sod',['grass','sand','snow','rock','mud','grassN'],`
 // Aerial texture, broken tussocks, then the normal map of the individual blades.
 vec2 p0=p.xz,uv=p0*vec2(.296,.358);
 vec2 wide=mat2(.031,-.024,.024,.031)*p0;
 float snow=1.-smoothstep(-123.,-112.,p.z);
 float savanna=smoothstep(13.,26.,p.z);
 vec3 fold=texture2D(t_moss,wide*.821).rgb;
 vec2 patchUV=wide+.082*(fold.rg-.4);
 vec3 tussock=texture2D(t_grass,patchUV).rgb;
 vec3 bed=texture2D(t_grass,uv*.64).rgb;
 vec3 fine=texture2D(t_grass,uv*2.45).rgb;
 float earth=texture2D(t_mud,p0*.084).g;
 float pebble=luma(texture2D(t_rock,p0*.179).rgb);
 float grassL=dot(tussock-vec3(.444,.38,.144),vec3(.37,.45,.18));
 float scatter=(fold.g-.414)*.81+.86*grassL+.34*(earth-.35);
 float trail=(1.-snow)*smoothstep(.063,.181,paint.b+scatter*.107);
 float warm=smoothstep(-.114,.17,scatter+.068*n.x+.011);
 float grit=smoothstep(.114,.32,1.-n.y+.425*(earth-.38)+.71*(pebble-.614)-grassL*.48);
 float speckle=clamp(.959+grassL*2.27+1.81*(luma(bed)-.369)+2.38*(luma(fine)-.367),.41,1.54);
 vec3 field=mix(vec3(.044,.121,.061),vec3(.32,.437,.112),warm);
 vec3 ochre=mix(vec3(.207,.143,.044),vec3(.629,.46,.129),warm);
 float leafSun=(1.-stoneNight)*(1.-cloudfront.x);
 float spring=smoothstep(.066,.535,.58*fold.r+.29*tussock.g+.084*sin(.13*p.z));
 field=mix(field,mix(vec3(.051,.191,.056),vec3(.273,.572,.078),warm),leafSun);
 ochre=mix(ochre,vec3(.183,.361,.059),leafSun*spring*.718);
 vec3 turf=mix(field,ochre,savanna)*.793+paint*.237;
 vec3 scree=mix(vec3(.148,.143,.103),vec3(.54,.443,.267),smoothstep(.493,.739,pebble));
 vec3 meadow=mix(turf*speckle,scree,grit*(1.-trail));
 vec3 sand=texture2D(t_sand,uv*.93).rgb;
 meadow=mix(meadow,paint*(.43+.92*luma(sand)+.91*(earth-.35)+.61*(pebble-.6)+.71*scatter),trail);
 vec3 ice=texture2D(t_snow,uv*.73).rgb;
 float rind=texture2D(t_snow,uv*5.19).r;
 vec3 whitecap=paint*(.193+1.22*(luma(ice)*.73+(.48*rind-.217)*fade))*(.816+.39*earth);
 diffuseColor.rgb=mix(meadow,whitecap,snow)*(1.-.291*moisture*(1.-snow));
 diffuseColor.rgb*=mix(vec3(.48,.729,.741),vec3(1.),smoothstep(.02,1.68,p.y));
 vec2 blades=texture2D(t_grassN,uv).xy*2.-1.;
 vec2 foldN=texture2D(t_grassN,patchUV).xy*2.-1.;
 vec2 relief=(blades*.54*fade+foldN*.316)*(1.-snow*.7);
 normal=normalize(normal+mat3(viewMatrix)*vec3(relief.x,0.,-relief.y));
 roughnessFactor=.87-.417*moisture*(1.-snow)-.32*snow*smoothstep(.41,.67,rind);
 totalEmissiveRadiance+=vec3(.7,.81,1.)*smoothstep(.73,.83,texture2D(t_rock,uv*3.8).r)*snow*fade*.198;
 perturb(normal,(scatter+grit*.142+.183*speckle)*(1.-snow),.046+.122*(1.-fade));`);
function shapeDistrict(s){
 const {a,near,far,cliffs}=s,{id,x,z,r}=a;
 let colors=[];
 const polar=(u,v)=>{
   const b=u*TAU,k=fringe(a,b)*v,U=k*cos(b),W=k*sin(b),X=x+U,Z=z+W,Y=highland(a,X,Z);
   let n=.267*sin(U*.68+sin(W*.651))+.12*sin(W*1.94)+.274*cos(W*.222+.122*U)+.4;
   let shade=C(id===6?0xb49349:id===7?0x547441:0xf9ffff);
   shade.lerp(C(id===6?0x847337:id===7?0x93b558:0xaac7dd),cl(n));
   const path=abs(U-.97*sin(.283*W))*ss(0,8,W)+36*ss(7,0,W);
   if(id!==8)shade.lerp(C(id===6?0xc98f53:0xc3b487),.762*ss(2.7,1.23,path+n*.262));
   colors.push(shade.r,shade.g,shade.b);
   return [X,Y,Z]
 };
 const top=grid(low?146:224,low?87:131,polar);
 top.setAttribute('color',new T.Float32BufferAttribute(colors,3));obj(far,top,meadowPaint).castShadow=false;
 const rampart=grid(224,26,(u,v)=>{
   const b=u*TAU,R=fringe(a,b),X=cos(b),Z=sin(b),Y=highland(a,x+R*X,z+R*Z);
   const k=R*(1-v**1.67*.89)*(1+.007*sin(b*61)*sin(13*v))+(sin(b*19)+.62*cos(38*b+v*2.9))*sin(v*PI)*2.4;
   return [x+X*k,Y+.008-v*(id===8?8:23+r*.209+4*sin(5*b)+2.2*cos(13*b)),z+Z*k]
 });
 obj(far,rampart,detailCliff(id)).castShadow=false;
 for(let i=0;i<46;i++){
   const b=i*2.4,R=fringe(a,b)*.928,X=x+R*cos(b),Z=z+R*sin(b),Y=highland(a,X,Z);
   if(nearWay(X,Z,5)||id===8&&Y<.41)continue;
   let h=id===8?ran(3,11):ran(10,26);
   pillar(cliffs,choose(id===6?[0x70463b,0x7e5446,0x9e7554]:id===7?[0x40504e,0x536669,0x695b61]:[0x77a8bb,0x7c909a]),X,Y-h*.521,Z,ran(2.86,6),h,ran(.24,.7),i*.411).rotation.z=PI;
 }
 for(let j=0;j<(low?2500:6200);j++){
   const b=rand()*TAU,R=sqrt(rand())*(r-1.53),X=x+R*cos(b),Z=z+R*sin(b),Y=highland(a,X,Z);
   if(Y<.17||!within(a,X,Z,-1.34)||nearWay(X,Z,1.861))continue;
   const U=X-x,W=Z-z,center=abs(U-.97*sin(.283*W));
   if((center<1.9&&W>6)||(id===6&&hypot(U,W-9)<5.7)||(id===7&&hypot(U,W-16)<5.4)||(id===8&&abs(U)<16&&W<15&&W>0))continue;
   const k=ran(.119,.424)*(id===8?.36:1);
   if(j%11===0){
     const d=ran(.051,.617);
     s.rocks.push([X,Y-d*.137,Z,d,d*ran(.321,.851),d*ran(.614,1.266),choose(id===8?[0xc9edfe,0x536676,0x96b8d0]:id===6?[0x8c5137,0xc5926b,0x946448]:[0x89846f,0x65724c,0x92a591]),.047,b,ran(-.167,.184)])
   }
   if(id===8)continue;
   const color=choose(id===6?[0xc78b3b,0xd9b252,0xdac480,0x9e8939,0x737831]:[0x4d821e,0x719531,0x8e8b39,0x4f8226,0x769849]);
   for(let i=0;i<3;i++)s.grass.push([X+.16*i,Y-.041,Z+ran(-.32,.32),.444,k*ran(.6,1.25),.471,color,0,b,.031]);
   if(j%8===0){
     for(let l=0;l<6;l++)s.twigs.push([X,Y-.041,Z,k*.832,ran(.61,1.48)*k,k,color,ran(-1.19,.19),l,0]);
     for(let t=0;t<3;t++)s.blooms.push([X+ran(-.171,.171),Y+.49*k,Z+ran(-.171,.171),.048,.051,.047,choose(id===6?[0xffefbf,0xffbe1c,0xd38618]:[0xffd595,0xf9c2e5,0xad89df]),-.85,rand()*TAU,.341])
   }
 }
}
const cliffKinds=new Map();
function detailCliff(id){
 if(!cliffKinds.has(id)){
   let m=tableRock.clone();m.onBeforeCompile=tableRock.onBeforeCompile;m.customProgramCacheKey=tableRock.customProgramCacheKey;
   m.color.setHex(id===6?0x936049:id===7?0x44605d:0x7492a4);cliffKinds.set(id,m)
 }
 return cliffKinds.get(id)
}
function nearWay(x,z,w){
 for(const b of skyways){
   const s=x-b.ax,t=z-b.az,d=cl(s*b.u+t*b.v,0,b.len);
   if(hypot(s-d*b.u,t-d*b.v)<w)return true
 }
 return false
}
function flatTop(s,x,z,h,tropical=false){
 const {a,trees}=s,y=highland(a,x,z);
 if(nearWay(x,z,4))return;
 const lean=h*ran(-.13,.136);
 tube(trees,0x74504a,[[x,y-.42,z,.076*h],[x+lean*.55,y+h*.314,z-.058*h,.047*h],[x+lean,y+h*.632,z,.033*h],[x+lean*.695,y+h*.813,z+.074*h,.016*h]],10,15);
 for(let j=0;j<7;j++){
   const b=j*2.4,t=cos(b),v=sin(b);
   tube(trees,0x74504a,[[x+lean*.24,y+.166*h,z-.022*h,h*.035],[x+.061*h*t,y+.047*h,z+.061*h*v,.028*h],[x+.154*h*t,y+.019*h,z+.127*h*v,.016*h],[x+.211*h*t,y-.06*h,z+.198*h*v,.001]],8,10)
 }
 outcrops.push({x,z,r:h*.076+.17});
 const palette=tropical?[0x476328,0x678d36,0x477137,0x91af54]:[0x4e681e,0x687c21,0x495322,0x98a137,0x737222];
 for(let j=0;j<9;j++){
   const b=j*2.4,R=(.106+j*.048)*h,X=x+lean+cos(b)*R,Z=z+sin(b)*R,Y=y+h*(1-.019*j+.096*sin(j*1.48));
   tube(trees,0x74504a,[[x+lean*.88,y+h*(.54+j*.016),z,.031*h],[lerp(x+lean,X,.37),Y-h*.17,lerp(z,Z,.392),.024*h],[X,Y-.077*h,Z,.013*h],[X+.06*h,Y,Z+.071*h,.005*h]],6,9);
   for(let k=0;k<3;k++){
     const u=X+.124*h*cos(b+2.095*k),v=Z+.154*h*sin(b+2.095*k);
     pole(trees,0x74504a,[X,Y-.077*h,Z],[u,Y-.014*h,v],.01*h,.003*h,5);
     s.caps.push([u,Y,v,h*.206,h*(tropical?.106:.068),h*.187,choose(palette),.05,b,.036]);
     for(let t=0;t<5;t++)s.leaves.push([u+.14*h*cos(t*2.4),Y+h*ran(-.064,.04),v+.13*h*sin(t*2.4),.318*h,.261*h,.217*h,choose(palette),ran(-2.42,-.422),t*1.416,ran(-.71,.71)])
   }
 }
}
function hangingVale(s){
 const {a}=s;
 for(let j=0;j<25;j++){
  let t=j*2.4,r=ran(15,39),u=cos(t)*r,v=sin(t)*r;
  if(abs(u)<9||a.id===7&&v<0&&abs(u)<22)continue;
  flatTop(s,a.x+u,a.z+v,ran(5,10.7),a.id===7)
 }
 if(a.id===6){
   flatTop(s,121,49,10.6);flatTop(s,153,37,11.6);flatTop(s,145,53,7.84);
   for(let k=0;k<14;k++){
     const x=ran(93,175),z=ran(14,31);
     if(!within(a,x,z,-4)||nearWay(x,z,6))continue;
     const y=highland(a,x,z),h=ran(2,12);
     pillar(s.cliffs,0xb3815d,x,y+.39*h,z,h*.46,h,ran(.44,.87),k*3);
     outcrops.push({x,z,r:h*.414})
   }
 }
}
// Windbreaks follow the actual height function. Tall clumps survive beyond
// the near-grass culling distance and break the skyline viewed edge-on.
function breakTheRidge(s){
 const old=seed,{a,far}=s;
 seed=8015+37*a.id;
 const hay=a.id===6;
 const clumps=[],brush=[],fans=[],shale=[];
 const tuft=geo('wild-oats',()=>{
   const points=[],rgb=[],index=[];
   const vertex=(x,y,z,u)=>{points.push(x,y,z);rgb.push(.29+.86*u,.314+.79*u,.23+.67*u)};
   for(let i=0;i<10;i++){
     let theta=i*2.4,x=cos(theta),z=sin(theta),k=ran(.09,.38),X=x*k,Z=z*k,h=ran(.51,1.12),w=ran(.04,.081),dx=x*k*.82+.17,dz=z*k*.82;
     const v=points.length/3;
     vertex(X+w*z,-.095,Z-w*x,0);vertex(X-w*z,-.095,Z+w*x,0);
     vertex(X+.27*dx+w*z*.62,h*.55,Z+.27*dz-w*x*.62,.67);
     vertex(X+.27*dx-w*z*.62,h*.55,Z+.27*dz+w*x*.62,.67);
     vertex(X+dx,h,Z+dz,1);
     index.push(v,v+1,v+2,v+2,v+1,v+3,v+2,v+3,v+4)
   }
   let g=new T.BufferGeometry();g.setIndex(index);
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
   // Bend the normals up to keep backlit grass translucent from above.
   const normal=g.attributes.normal;
   for(let i=0;i<normal.count;i++){
     const v=V().fromBufferAttribute(normal,i);v.y=.82;v.normalize();normal.setXYZ(i,v.x,v.y,v.z)
   }
   return g
 });
 const grassLight=leafMat(),wind=grassLight.onBeforeCompile;
 grassLight.vertexColors=true;
 grassLight.customProgramCacheKey=()=>'alpine-grass';
 grassLight.onBeforeCompile=mat=>{
    wind(mat);
    mat.fragmentShader=mat.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      if(!gl_FrontFacing)normal=-normal;
    `).replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*.106;
      #include <opaque_fragment>
    `)
 };
 // Lay drifts on exposed slopes and leave space for the migration corridor.
 const hues=hay?[0xb99a54,0xe1b65b,0x998338,0xa88a42,0x91783a]:[0x668033,0x748936,0x9b9e3d,0x859b37,0x5f893d,0x507d44];
 for(let i=0;i<(low?360:634);i++){
    const phi=i*2.39996,r=a.r*sqrt(ran(.17,1.015));
    const ax=cos(phi)*r,az=sin(phi)*r,dx=a.x+ax,dz=a.z+az;
    if((abs(ax)<9&&az>0)||abs(ax)<21&&abs(az)<18||nearWay(dx,dz,4.5))continue;
    const color=choose(hues),scale=ran(.31,.725),hedge=i%13===0;
    for(let k=0;k<(hedge?6:13);k++){
      const x=dx+ran(-1.951,1.97),z=dz+ran(-.99,.99)+.4*sin(x),y=highland(a,x,z);
      if(!within(a,x,z,-.97)||nearWay(x,z,2.66))continue;
      const d=scale*ran(.65,1.29);
      if(hedge){
        const tint=choose(hay?[0x9e792a,0x69702b,0xbe9536]:[0x365928,0x496827,0x788a32]);
        brush.push([x,y+.109,z,d*1.68,d*1.06,d*1.54,tint,.16,k,.1]);
        for(let q=0;q<11;q++){
          const a=q*2.4;
          fans.push([x+d*cos(a),y+.16*d,z+d*sin(a),d*1.84,d*1.68,d*1.36,tint,ran(-1.36,-.38),1.57-a,.19])
        }
      }else{
        clumps.push([x,y-.056,z,d*1.42,d,d*1.37,color,0,i+.27*k,0]);
        if(k===2&&i%3===0)shale.push([x,y-d*.165,z,d*1.23,d*.816,d*1.79,hay?0x99845f:0x8d8c77,.09,i,.247])
      }
    }
 }
 const ridgeGrass=stamp(tuft,grassLight,clumps,false,true,far);
 if(ridgeGrass)highFoliage.push({unit:ridgeGrass,x:a.x,z:a.z,maxD:142});
 stamp(canopyShape,canopyMat,brush,false,true,far);
 stamp(frond,canopySpray,fans,false,true,far);
 stamp(wornBoulder(5,false),tableRock,shale,false,true,far);
 seed=old
}
// Long shots of the drift islands: split rock aprons, lichen and wind-blown blossom.
function cragGardens(){
 const old=seed;seed=67279;
 const aprons=[],spring=[],runners=[];
 for(const tree of skyRoots){
   const [x,y,z,r]=tree;
   for(let k=0;k<59;k++){
      const phi=k*2.4,rho=ran(.127,.309)*r;
      spring.push([x+rho*cos(phi),y+r*ran(.657,.849),z+rho*sin(phi),r*.202,r*.19,r*.22,tree.petals[k%3],ran(-2.39,-.74),1.57-phi,ran(-.8,.8)])
   }
 }
 for(const {x,y,z,r} of islets){
   for(let j=0;j<31;j++){
     const t=j*2.4,u=cos(t),v=sin(t),depth=ran(.138,.684);
     const w=r*ran(.061,.181),h=depth*r;
     aprons.push([x+.9*r*u,y-h*.58,z+.9*r*v,w,h*.58,w*.79,choose([0x8c7e69,0x6f6e59,0x6f7763,0x948773]),-.21,1.57-t,.07]);
     for(let k=0;k<5;k++){
       let a=t+.048*k;
       runners.push([x+.97*r*cos(a),y+.035*r,z+.97*r*sin(a),.171*r,ran(.122,.48)*r,.124*r,choose([0x526c27,0x849035,0x697827,0x869648]),-2.98,1.57-a,.243*sin(a*7)])
     }
   }
 }
 stamp(wornBoulder(4,false),tableRock,aprons);
 stamp(frond,canopySpray,runners);
 stamp(frond,canopySpray,spring);
 seed=old
}
function districtFinish(s){
 const {a,far,near,cliffs,set,trees}=s;
 if(a.id!==8){nativeBorder(s);veilTheRim(s);breakTheRidge(s)}
 merge(cliffs,true);merge(set,true);merge(trees,true);
 clusterInstances(canopyShape,canopyMat,s.caps.map(([x,y,z,w,h,d,...p])=>[x,y,z,.81*w,.745*h,.82*d,...p]),true,48,wornBoulder(6,false),31,far);
 stamp(frond,canopySpray,s.leaves,false,true,far);
 // Bright outer shoots extend above each acacia crown.
 const tips=[];
 for(const [x,y,z,w,h,d,c] of s.caps)for(let k=0;k<8;k++){
   const a=k*2.39996+x,t=.36+.37*abs(sin(x*18.+k*2.17));
   tips.push([x+w*t*cos(a),y+h*(.32+.22*cos(k*14.)),z+d*t*sin(a),w*.886,h*1.18,d*.768,c,-.437-.527*sin(k*3.8+x),-1.57-a,.34*cos(k)])
 }
 stamp(frond,canopySpray,tips,false,true,near);
 clusterInstances(stoneShape,tableRock,s.rocks,true,21,wornBoulder(3,false),11,near);
 stamp(frond,canopySpray,s.twigs,false,true,near);stamp(hangingBloom,silky,s.blooms,false,true,near);
 // Reduce the cost of grass on the opposite side of the island.
 const chunks=new Map();
 for(const p of s.grass){
   const key=floor(p[0]/12)+','+floor(p[2]/12);if(!chunks.has(key))chunks.set(key,[]);
   chunks.get(key).push(p)
 }
 for(const row of chunks.values()){
   const unit=stamp(tuft3,grasses,row,false,true,near);
   highFoliage.push({unit,x:row[0][0],z:row[0][2],maxD:26})
 }
}

function timberWalks(){
 for(const b of skyways){
   const bridge=grp(scene),n=Math.ceil(b.len/.39),sideAngle=atan2(b.u,b.v);
   const loc=(d,w,h)=>[b.ax+b.u*d+b.v*w,b.height(d)+h,b.az+b.v*d-b.u*w];
   for(let j=0;j<n;j++){
     let t=(j+.5)*b.len/n;
     const plank=box(bridge,choose([0xa56547,0xad6242,0xbc7553,0xac6d4a]),...loc(t,0,-.086),ran(3.13,3.28),.193+.01*sin(j*6.087),b.len/n-.021+.009*cos(3.489*j));
     plank.userData.finish=0;plank.rotation.set(-Math.atan((b.height(t+.126)-b.height(t-.126))/.252),sideAngle,0,'YXZ');
     for(const sign of [-1,1]){
       const w=sign*(1.284+.019*sin(98.63*j));
       cyl(bridge,0x463a34,...loc(t,w,.017),.032,.011,.029,8);
       cyl(bridge,0xa37a55,...loc(t,w,.025),.017,.008,.014,6)
     }
   }
   const sections=Math.ceil(b.len/3.65);
   for(let j=0;j<=sections;j++){
     let t=j*b.len/sections,A=(j+1)*b.len/sections;
     for(let side of [-1,1]){
       const w=side*1.512,h=j%4===0?3.432:1.097;
       pole(bridge,0x513429,loc(t,w,-.489),loc(t,w,h),.102,.081);
       for(let h1 of [.19,.95])cyl(bridge,0xbb8644,...loc(t,w,h1),.112,.111);
       for(let k=0;k<4;k++)ring(bridge,k%2?0xcd9b5c:0xc38f54,...loc(t,w,.824-.038*k),.109,.021,true,10);
       if(j%4===0){
         cyl(bridge,0x86653c,...loc(t,w,h),.189,.107,.136);ball(bridge,lit(0xffd583),...loc(t,w,h+.189),.111,.196,.111);
         if(j<sections)tube(bridge,0x402f25,Array.from({length:17},(_,k)=>[...loc(lerp(t,min(b.len,t+4*b.len/sections),k/16),w,3.131-1.39*sin(k*PI/16)),.047]),6,20)
       }
       if(j===sections)continue;
       // A three-strand lay follows the sag of each span. Vary the strand
       // radii and pigment around the circumference to retain a braided edge.
       const rope=grid(low?9:15,low?32:92,(u,v)=>{
         const a=u*TAU+v*TAU*7,twist=cos(3*u*TAU),r=(.044+.007*twist+.0026*cos(6*u*TAU))*(1.07+.074*cos(v*TAU));
         const h=.996-.151*4*v*(1-v);
         return loc(lerp(t,A,v),w+cos(a)*r,h+sin(a)*r)
       },true,true);
       const tint=[];
       for(let i=0;i<rope.attributes.uv.count;i++){
         const a=rope.attributes.uv.getX(i)*TAU;
         const c=C(0xb5976d).multiplyScalar(.719+.271*cos(a*3)+.123*sin(i*17.367));
         tint.push(c.r,c.g,c.b)
       }
       rope.setAttribute('color',new T.Float32BufferAttribute(tint,3));
       const braid=obj(bridge,rope,0xffffff);braid.userData.finish=0;
       for(const h1 of [-.281,.491])tube(bridge,h1<0?0x332b26:0xbc874f,[[...loc(t,w,h1),.051],[...loc((t+A)*.5,w,h1-(h1<0?0:.151)),.044],[...loc(A,w,h1),.051]],6,6);
       for(let k=1;k<6;k++){
         let d=lerp(t,A,k/6);
         const knot=ring(bridge,0x6a4d36,...loc(d,w,.996-.604*k/6*(1-k/6)),.058,.016,false,8);
         knot.rotation.y=sideAngle;
         pole(bridge,0x745440,loc(d,w,-.08),loc(d,w,1.024-.159*sin(k*PI/6)),.013,.012,4)
       }
     }
   }
   merge(bridge,true)
 }
}
const cascades=new T.ShaderMaterial({uniforms:{tm:skyTime,grain:{value:windMap},dark:shade},transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:`varying vec2 vv;varying float dist;
 void main(){vv=uv;vec4 p=modelViewMatrix*vec4(position,1.);dist=-p.z;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform float tm,dark;uniform sampler2D grain;varying vec2 vv;varying float dist;
 void main(){
   vec2 p=vec2(vv.x*.91+sin(vv.y*11.+vv.x*4.)*.02,sqrt(vv.y+.089)*1.93-tm*.411);
   float a=texture2D(grain,p*vec2(1.811,.551)).g;
   float b=texture2D(grain,p*vec2(.282,.044)+vec2(.14,.016*tm)).r;
   float e=1.-smoothstep(.383,1.,abs(vv.x*2.-1.)+.57*(a-.52)+.17*sin(b*11.+p.x*17.));
   float run=texture2D(grain,vec2(vv.x*2.814+.03*sin(vv.y*9.374),vv.y*.11-tm*.27)).g;
   float spray=texture2D(grain,p*vec2(.66,2.18)).b;
   e*=smoothstep(.0,.105,vv.y+.044*(a-.71)+.017*sin(36.*vv.x));
   e*=.67+.49*spray;
   e*=smoothstep(.271,.628,run+.184*a)*(.387+.47*b+.226*run);
   vec3 c=mix(vec3(.162,.443,.524),vec3(.911,1.,1.048),smoothstep(.171,.581,a*b+.316*b+.208*(spray-.41)));
   gl_FragColor=vec4(c*(1.-dark*.742),(.629+.358*b)*e*(1.-smoothstep(.77,.996,vv.y))*(1.-smoothstep(75.,194.,dist)));
 }`});
function plume(parent,x,y,z,width,depth){
 let o=obj(parent,grid(28,36,(u,v)=>[width*(u-.5)*(.858+.338*v)+.088*sin(u*17+v*24),-depth*v,1.735*ss(.0,.34,v)+.153*sin(u*39)+.32*sin(u*8+v*9)],false),cascades,x,y,z);
 o.castShadow=false;o.renderOrder=2
}
function gatesOfCloud(s){
 const {far,set,cliffs,near}=s;
 const x=216,z=-82,base=58;
 // Hollow arch spanning the flyway. Separate basalt voussoirs taper around the opening.
 const at=(t,r,d)=>[x+r*cos(t),base+6+r*sin(t),z+d];
 for(const side of [-1,1]){
   const X=x+side*18;
   for(let j=0;j<12;j++){
     let a=j*2.4,u=X+cos(a)*4.2,v=z+sin(a)*4.7,h=ran(7,19.8);
     pillar(cliffs,choose([0x455f5c,0x737c6e,0x616562]),u,base+h*.372-1.5,v,ran(2.2,3.86),h*1.31,.63,j*1.42)
   }
   for(let j=0;j<3;j++)pillar(cliffs,0x536766,X+(j-1)*2,base+3,z+1.2,3.8,11.2,.664,3.655*j);
   plume(far,X+side*1.19,base+13.52,z+5.71,5.61,17.6);
   for(let j=0;j<29;j++)s.leaves.push([X+ran(-3.36,3.32),base+ran(10.7,14.41),z+ran(3.3,6.6),2.05,ran(1.4,4.56),2.71,choose(greens),-2.79,ran(-1.8,1.8),-.372]);
   outcrops.push({x:X,z,r:6.35});
 }
 const rockBatches=[];
 for(const side of [-1,1])for(let j=-5;j<=5;j++){
    rockBatches.push([x+side*19.19+.51*j,base+13.58+.258*cos(j*4),z+5.59,1.026,.511+.37*cos(j*2.69),.897,0x47583c,.07,j,.19]);
 }
 for(let i=0;i<39;i++){
   const a=PI*(i+.5)/39,R=17.86+ran(-.092,.23);
   let q=box(cliffs,choose([0x797969,0x8a856f,0x857b69,0x65685b]),...at(a,R,0),5.71+ran(0,.47),1.487,ran(4.73,5.27));q.rotation.z=a;q.userData.finish=2;
   for(let r of [14.83,19.92]){
      let b=box(cliffs,r<15?0xcf9b56:0x594637,...at(a,r,2.38),.51,PI*r/39,.647);b.rotation.z=a
   }
   if(i%3===1){
     const q=ball(cliffs,lit(0xffdf90),...at(a,16.83,2.772),.616,.21,.211,gem);q.rotation.z=a
   }
   for(let k=0;k<4;k++){
     const [X,Y,Z]=at(a,20.828,ran(-2.035,2.15));
     rockBatches.push([X,Y,Z,ran(.72,1.942),ran(.793,1.812),1.47,choose([0x65614b,0x507032,0x769848]),.091,k*.39,a]);
     if(i%2===0)s.leaves.push([X,Y,Z+1.25,1.7,ran(1.91,4.86),1.7,choose(greens),-2.69,k*.71,.084])
   }
 }
 // Continuous mouldings follow the voussoirs. Small radial cuts catch the sun.
 const prevSeed=seed;seed=86617;
 for(const d of [-1,1]){
   for(const [r,w] of [[14.76,.126],[15.21,.074],[15.48,.043],[18.66,.052],[19.27,.223],[19.66,.089]]){
     tube(cliffs,r===19.27?0x556151:0xb6975f,Array.from({length:67},(_,i)=>[...at(i*PI/66,r,d*2.708),w]),7,68)
   }
   for(let i=0;i<39;i++){
     const a=(i+.5)*PI/39,t=d*2.788;
     for(const k of [-1,1]){
       pole(cliffs,0x967548,at(a+.035*k,15.51,t),at(a+.035*k,18.652,t),.054,.048,5);
       for(let j=0;j<3;j++){
         let r=15.719+j*1.083;
         pole(cliffs,0xcdaf68,at(a,r,t),at(a+.028*k,r+.51,t),.038,.052,5);
         pole(cliffs,0x8d844e,at(a,r+1,t),at(a+.028*k,r+.51,t),.036,.041,5)
       }
     }
     if(i%3===1){
       ring(cliffs,0xe2b461,...at(a,16.829,t),.582,.082,false,21);
       for(let j=0;j<10;j++){
          const [X,Y,Z]=at(a,16.829,t),alpha=TAU*j/10+a;
          pole(cliffs,0xd9a858,[X+.589*cos(alpha),Y+.589*sin(alpha),Z],[X+.784*cos(alpha),Y+.784*sin(alpha),Z],.061,.004,6)
       }
     }
   }
 }
 for(let i=0;i<117;i++){
   let a=ran(.062,PI-.052),[X,Y,Z]=at(a,20.819,ran(2.751,3.184)),h=ran(.67,4.62)*(1+.62*abs(cos(a)));
   let path=[];
   for(let j=0;j<=7;j++){
     let x=X+.178*sin(i+j*.98),y=Y-h*j/7,z=Z+.078*cos(i+j);
     path.push([x,y,z,.041*(1-j/8)]);
     if(j!==7)s.leaves.push([x,y,z,.841,ran(.52,1.417),.697,choose([0x48642e,0x97a74b,0x578034]),-2.74,ran(-1,1),ran(-.61,.61)]);
     if(i%4===1&&j>3)rockBatches.push([x,y,z,.196,.357,.172,j<6?0x8873ac:0xbab1df,-.08,1,0])
   }
   tube(cliffs,0x504728,path,5,9)
 }
 seed=prevSeed;
 clusterInstances(stoneShape,rockMat,rockBatches,true,51,wornBoulder(3,false),30,far);
 for(let j=0;j<6;j++){
   let a=PI*(j+1)/7;
   const [X,Y,Z]=at(a,13.083,1.3);
   let p=at(a,14.83,1.3);pole(cliffs,0xc9ae5a,p,[X,Y,Z],.036,.036,5);ball(cliffs,lit(0xffefbd),X,Y,Z,.197,.383,.197,gem)
 }
 // A chime dais and stone avenue at the rim of the vale.
 const Y=highland(s.a,216,-48);
 for(let r of [3.4,3.18,2.86,1.49]){
   ring(set,0xb58642,x,Y+.063,-48,r,.047,true,68)
 }
 for(let k=0;k<32;k++){
   let a=TAU*k/32;const o=box(set,0x596569,x+sin(a)*2.957,Y-.069,-48+cos(a)*2.957,.527,.202,.764);
   o.rotation.y=a;o.userData.finish=2
 }
 for(let side of [-1,1]){
    for(let j=0;j<6;j++){
      let X=x+side*(3.88+j*.647),Z=-49-j*3.19,Y=highland(s.a,X,Z),h=j===0?3.967:j*.452+1.12;
      cyl(set,0x4e605b,X,Y+h*.5,Z,.308,h,.234,12);
      for(let t of [.145,.861,.948])cyl(set,0xba8d55,X,Y+h*t,Z,.312,h*.058,.329,12);
      let orb=ball(set,lit(0xffe7a4),X,Y+h+.352,Z,.187,.445,.187,gem);
      glow(near,X,Y+h+.372,Z,2.13,0xffbf51,.561);outcrops.push({x:X,z:Z,r:.51})
    }
    for(let j=0;j<3;j++){
      let X=x+side*(2.61+.382*j),Z=-50.17,h=.984+.367*j;
      pole(set,0x64442a,[X,Y,Z],[X,Y+h,Z],.064,.049);
      cyl(set,0xb48442,X,Y+h+.316,Z,.137,.744,.142,14);
      ring(set,0x674729,X,Y+h+.536,Z,.149,.027,true,16)
    }
 }
}
function blueFjord(s){
 const {a,near,far,cliffs}=s;
 let snow=[],floe=[],spires=[];
 const glacier=grid(13,6,(u,v)=>{
   let r=(1+.092*sin(6*u*TAU)+.051*sin(v*12+31*u))*(1-.084*v-.085*v**6);
   return [cos(TAU*u)*r,v*2.-1.+.09*sin(4*TAU*u)*v,sin(TAU*u)*r]
 },true,true).toNonIndexed();glacier.computeVertexNormals();
 const blue=detailSurface(new T.MeshStandardMaterial({roughness:.394,side:T.DoubleSide}),'tide-glass',['snow','cliff'],`
   float scar=luma(rockTri(t_cliff,p*vec3(.63,.073,.63),n));
   float frost=luma(rockTri(t_snow,p*.432,n));
   float edge=smoothstep(.17,.74,n.y);
   diffuseColor.rgb=mix(paint*(.398+.611*scar),vec3(.689,.882,.911),edge)*(.591+.571*frost);
   totalEmissiveRadiance+=paint*vec3(.017,.158,.191)*(1.-edge);
   perturb(normal,scar,.064*fade);`);
 for(let i=0;i<125;i++){
    let side=i%2?-1:1,x=87+side*ran(14.9,44),z=ran(-191,-129),y=highland(a,x,z);
    if(!within(a,x,z)||nearWay(x,z,4)||abs(z+148)<4&&abs(x-87)<25)continue;
    let h=ran(.613,11.56)*ss(12,32,abs(x-87)),r=ran(1.17,4.18);
    spires.push([x,y+.419*h-.413,z,r,h*.624+.42,r*.82,choose([0x68b5c7,0x5c90af,0x7ac3d5,0x7093aa]),ran(-.115,.115),i*2.41,ran(-.156,.191)]);
    snow.push([x,y+h-.05,z,r*1.053,.47+h*.103,.966*r,0xe4f8ff,0,i*2.41,.009]);
    outcrops.push({x,z,r:.987*r})
 }
 for(let i=0;i<74;i++){
   const x=87+ran(-26,26),z=ran(-213,-162),r=ran(.341,2.441);
   if(highland(a,x,z)>.32)continue;
   floe.push([x,-.311,z,r,.411+ran(.028,.315),r*.623,choose([0xb1dfea,0xcee7f7,0xdef9ff]),ran(-.09,.09),rand()*TAU,.032])
 }
 for(let j=0;j<46;j++){
   let b=j*.192,x=87+sin(b)*ran(41,62),z=-227+ran(-12,5),h=ran(5.103,24.7);
   spires.push([x,h*.308,z,ran(3,8),h*.71,4.63,0x8bb1c7,.05,b,ran(-.29,.29)]);
   snow.push([x,h*.977,z,5.36,h*.135,4.85,0xf4f9fb,.06,b,.156])
 }
 // Snow grows an irregular cornice along the tidal contour, with a blue ice underside.
 const prev=seed;seed=8408;
 const rim=[],drops=[],pits=[],flakes=[];
 for(let i=0;i<240;i++){
   const x=73+.131*i,u=x-87;
   let z=-157+3.7-u*u*.041-.59*sin(u*.431)+ran(.26,1.08);
   const y=highland(a,x,z),w=ran(.112,.534);
   rim.push([x,y-.126,z,w,.158+w*.31,w*1.34,choose([0xefebff,0xf2ffff,0xb1d8fe]),-.126,i*.231,.073]);
   if(y>.148)for(let j=0;j<4;j++){
     let h=ran(.086,.649),r=ran(.019,.068);
     drops.push([x+ran(-.093,.093),y-h*.5-.039,z-w*ran(.76,1.23),r,h,r,choose([0xbcefff,0x78c6eb,0xc7f9ff]),-.065,TAU*rand(),ran(-.118,.119)])
   }
 }
 for(let i=0;i<750;i++){
   let x=ran(77,101),z=ran(-158,-143),y=highland(a,x,z),r=ran(.031,.272)*(.41+.59*abs(sin(x*2+z*1.61)));
   if(y<.021||rand()>.196&&z>-152.28+.811*sin(x))continue;
   flakes.push([x,y-.029,z,r,r*.51,r*.966,0xc6e9f9,-.03,ran(-PI,PI),.16])
 }
 for(let line=0;line<3;line++)for(let i=0;i<54;i++){
   const f=i/54,x=78.51+11.15*f+sin(PI*f)*1.11+(line-1)*.56,z=-147.448+sin(PI*f)*.857-6.083*f**3+(line-1)*.563+(i%2?.113:-.113);
   const y=highland(a,x,z);
   if(y<.58)continue;
   const yaw=atan2(11.15+3.487*cos(PI*f),2.69*cos(PI*f)-18.249*f*f)+(i%2?-.227:.227);
   const nx=(highland(a,x+.02,z)-y)*50,nz=(highland(a,x,z+.02)-y)*50;
   for(let k=-1;k<=1;k++){
     let dx=.031*k*cos(yaw),dz=-.031*k*sin(yaw);
     pits.push([x+dx,y+.004+nx*dx+nz*dz,z+dz,.021,.008,k?.062:.088,0x7d9cb6,-nz*cos(yaw)-nx*sin(yaw),yaw-k*.24,nx*cos(yaw)-nz*sin(yaw)])
   }
 }
 stamp(stoneShape,blue,rim,true,true,near);stamp(stoneShape,blue,flakes,true,true,near);
 stamp(new T.CylinderGeometry(.94,.034,1,7,3),blue,drops,false,true,near);
 stamp(loRound,new T.MeshLambertMaterial({transparent:true,opacity:.54,depthWrite:false}),pits,false,true,near);
 seed=prev;
 stamp(glacier,blue,spires,true,true,far);stamp(stoneShape,blue,snow,true,true,far);stamp(stoneShape,blue,floe,false,true,near);
}

function skylineIslands(){
 const cap=[],crowns=[],leaves=[],mount=grp(scene);
 for(let k=0;k<35;k++){
   const x=ran(34,301),z=ran(-159,122),r=ran(3.4,13.7),y=ran(28,79);
   if(hypot(x,z)<99||nearWay(x,z,r+9)||frontier.some(a=>within(a,x,z,r+6))||abs(z+65)<47&&abs(x-216)<27||abs(x-87)<45&&z< -107)continue;
   cloudMasts.push({x,z,h:y+1.321*r,r:r*1.21});
   const island=grp(mount,x,y,z);
   pillar(island,0x59636f,0,-r*.831,0,r,r*1.97,.031,k*2.18).rotation.x=PI;
   for(let j=0;j<12;j++){
     const a=j*2.4,X=cos(a)*r*.691,Z=sin(a)*r*.691;
     pillar(island,choose([0x5a626b,0x5d4c47,0x77774e]),X,-r*.446,Z,r*.314,r*ran(.788,1.4),.132,a).rotation.x=PI;
     cap.push([x+X,y+.081*r,z+Z,r*.412,r*.136,r*.416,0x788344,.131,a,.041]);
     for(let l=0;l<6;l++)leaves.push([x+X*1.36,y+.134*r,z+Z*1.36,(.12+.097*cos(l*2.4))*r,ran(.18,.673)*r,.16*r,choose([0x69792a,0x415129,0x52652b,0x938737]),-2.93,l*1.68,ran(-.361,.32)])
   }
   cap.push([x,y+.096*r,z,.88*r,.249*r,.84*r,0x698343]);
   for(let j=0;j<4;j++){
     let X=x+cos(j*2.4)*.426*r,Z=z+sin(j*2.4)*.426*r,h=r*ran(.516,1.09);
     tube(mount,0x74504a,[[X,y,Z,.059*r],[X+.017*r,y+h*.35,Z-.07*r,.038*r],[X+.08*r,y+h*.54,Z,.024*r],[X+.05*r,y+h,Z,.005*r]],11,16);
     for(let k=0;k<5;k++){
       const a=k*2.39;
       tube(mount,0x74504a,[[X+.072*r,y+h*.53,Z,.02*r],[X+.117*r*cos(a),y+h*.76,Z+.146*r*sin(a),.012*r],[X+.195*r*cos(a),y+h,Z+.191*r*sin(a),.002*r]],6,7)
     }
     for(let m=0;m<7;m++)crowns.push([X+.186*r*cos(m*2.4),y+h+sin(m)*.103*r,Z+.2*r*sin(m*2.4),.253*r,.19*r,.228*r,choose(j%2?greens:roses),.034,m*2.41,.13])
   }
   if(k%3)plume(scene,x,y+.14*r,z+.92*r,r*.55,y*.876)
 }
 merge(mount,true);
 clusterInstances(wornBoulder(5,true),tableRock,cap,true,95,wornBoulder(5,false),36);clusterInstances(canopyShape,canopyMat,crowns,false,95,wornBoulder(2,false),32);stamp(frond,canopySpray,leaves)
}
function makeContinents(){
 const save=seed;seed=830145;
 for(const a of frontier){
   const s=sectorNodes(a);shapeDistrict(s);
   if(a.id!==8)hangingVale(s);
   if(a.id===7){
     gatesOfCloud(s);
     const saved=seed;seed=34954;
     // Broken sandstone terraces and windswept copses on the exposed southern approach.
     const terraceRocks=[],heather=[];
     for(let j=0;j<127;j++){
       const t=j*2.39996,r=ran(18.31,47.47),x=a.x+cos(t)*r,z=a.z+sin(t)*r;
       if(abs(x-a.x)<6.61||z<a.z-8||nearWay(x,z,4))continue;
       const y=highland(a,x,z),scale=ran(.55,2.71);
       if(j%5===0)flatTop(s,x,z,ran(2.44,5.123),true);
       for(let k=0;k<16;k++){
         const X=x+ran(-3.48,3.48),Z=z+ran(-2.51,2.51),Y=highland(a,X,Z),q=scale*ran(.17,.972);
         terraceRocks.push([X,Y-.17*q,Z,q,.67*q,q*1.154,choose([0x605d49,0x999470,0x50603d,0x635c47]),-.13,t,.21]);
         if(k%2===0)heather.push([X,Y+.316*q,Z,q*.954,q*.333,q*.784,choose([0x779438,0x5d812e,0x7f7338,0x58632b]),.11,t,-.24]);
       }
     }
     clusterInstances(wornBoulder(2,true),tableRock,terraceRocks,true,36,wornBoulder(2,false),33,s.far);stamp(wornBoulder(5,false),tableRock,heather,false,true,s.far);seed=saved
   }
   if(a.id===8)blueFjord(s);
   districtFinish(s)
 }
 timberWalks();skylineIslands();cragGardens();
 seed=save
}
makeContinents();
function sceneryRange(){
 for(let {a,near,far} of districtGroups){
  let distance=hypot(cam.position.x-a.x,cam.position.z-a.z);
  far.visible=distance<(quality===0?174:273);near.visible=distance<(quality===0?62:83)
 }
}

function nativeBorder(s){
 const {a,near}=s;
 const stalks=[],ears=[],rosettes=[],pollen=[],under=[],safari=a.id===6;
 for(let j=0;j<493;j++){
   let t=rand()*TAU,r=ran(3.189,18.996),X=a.x+cos(t)*r,Z=a.z+(safari?8:15)+sin(t)*r;
   if(abs(X-a.x)<(safari?2.314:2.82)&&Z>a.z+(safari?2:5))continue;
   if(nearWay(X,Z,1.74))continue;
   const dye=choose(safari?[0xa18d3e,0xdcac4e,0x9e8536,0xdace77]:[0x688733,0x73ab4d,0x678332,0x91a336]);
   for(let k=0;k<9;k++){
     let x=X+ran(-.68,.68),z=Z+ran(-.68,.68),y=highland(a,x,z),h=ran(.19,.833);
     under.push([x,y-.061,z,.382,h*ran(.43,.87),.412,dye,ran(-.24,.16),rand()*TAU,.061]);
     if(k%3)continue;
     let skew=ran(-.46,.41),U=x+sin(skew)*h,V=y+cos(skew)*h;
     stalks.push([.5*(x+U),.5*(y+V),z,.0051,h,.0053,dye,0,0,-skew]);
     if(safari){
       for(let m=0;m<4;m++)ears.push([U,V-.037*m,z,.024,.067,.019,choose([0xecd390,0xeac36c,0xffeeae]),.02,t,-skew+.176*cos(m*3.11)])
     }else{
       let hue=choose([0xf1e7d8,0xdb9ab6,0xae86dc,0xe6b7cf]);
       for(let i=0;i<6;i++){
          let b=TAU*i/6;rosettes.push([U+.059*cos(b),V,z+.059*sin(b),.057,.023,.036,hue,0,-b,.357])
       }
       pollen.push([U,V+.019,z,.029,.026,.031,0xf9ce53])
     }
   }
 }
 stamp(new T.CylinderGeometry(.67,1,1,4,1,true),white,stalks,false,true,near);
 if(safari){
   // Each wild oat has a central rachis and a spray of tapered grains with awns.
   const hull=[],dye=[],indices=[];
   for(let j=0;j<19;j++){
      const a=j*2.4,y=-.112+j*.0086,s=.62+.32*sin(PI*j/18);
      for(let k=0;k<4;k++){
        const t=k/3,r=s*(.002+.016*t*t+.003*t),z=y+.055*s*t;
        const w=.001+.0047*s*sin(PI*t),u=hull.length/3;
        for(let i of [-1,1]){
          hull.push(r*cos(a)-i*w*sin(a),z,r*sin(a)+i*w*cos(a));
          dye.push(.39+.81*t,.287+.846*t,.11+.967*t)
        }
        if(k)indices.push(u-2,u-1,u,u,u-1,u+1)
      }
      const u=hull.length/3;
      for(let i of [-.0011,.0011])hull.push(.013*cos(a)+i,y+.039,.013*sin(a)+i);
      hull.push(.034*cos(a),y+.081,.034*sin(a));
      for(let i=0;i<3;i++)dye.push(1.21,1.31,1.15);
      indices.push(u,u+1,u+2)
   }
   const awn=new T.BufferGeometry();awn.setIndex(indices);
   awn.setAttribute('position',new T.Float32BufferAttribute(hull,3));
   awn.setAttribute('color',new T.Float32BufferAttribute(dye,3));awn.computeVertexNormals();
   const oats=ears.filter((e,i)=>i%4===0).map(([x,y,z,w,h,d,c,rx,ry,rz],i)=>[x,y,z,1.09,.92+.16*sin(i),1.13,c,0,0,stalks[i][9]]);
   tiles(awn,silky,oats,21);
 }
 tiles(tuft3,grasses,under,17.5);
 stamp(petalModel,silky,rosettes,false,true,near);stamp(stone,white,pollen,false,true,near);
}
function veilTheRim(s){
 const {a,far}=s;
 const last=seed;seed=a.id*316579;
 const greenery=[],edgeRocks=[],laces=[],sluices=grp(far);
 for(let k=0;k<347;k++){
   const ang=TAU*k/347,dx=cos(ang),dz=sin(ang),r=fringe(a,ang);
   const x=a.x+r*dx,z=a.z+r*dz,h=highland(a,x,z);
   if(nearWay(x,z,3.367))continue;
   const scale=ran(1.08,2.61);
   edgeRocks.push([x,h-.716*scale,z,scale*ran(.62,1),scale*1.073,scale*.827,choose(a.id===6?[0x88573f,0xb38653,0x986d52]:[0x6b7361,0x515433,0x4b6745,0x555842]),0,ang,.362*cos(ang*24)]);
   if(k%2===0){
     const v=ran(1.074,3.134);
     greenery.push([x,h+.167,z,v,v*.312,v*.829,choose(a.id===6?[0x877634,0x907335,0x9a842e]:[0x596637,0x717044,0x666f3f,0x6a7831]),.085,ang,ran(-.22,.147)])
   }
   if(k%4!==0){
      for(let j=0;j<3;j++)laces.push([x+dx,h+.227,z+dz,ran(.81,1.97),ran(1.72,5.11),1.02,choose(a.id===6?[0x927433,0xb8994b,0x9a842e]:[0x657637,0x455c2b,0x37492a,0x929448]),-2.76,atan2(dx,dz)+j*1.41,ran(-.39,.381)])
   }
 }
 for(let t of a.id===6?[.884,2.656,5.891]:[.513,1.398,2.49,3.466,5.451]){
   const r=fringe(a,t),X=a.x+r*cos(t),Z=a.z+r*sin(t),Y=highland(a,X,Z);
   const mouth=grp(sluices,X,Y,Z);mouth.rotation.y=PI*.5-t;
   for(let j=-1;j<=1;j++)plume(mouth,j*1.839,.44-j*j*.086,j*j*.741+1.127,ran(1.964,4.744),Y*ran(.844,1.112));
   for(let j=0;j<9;j++)edgeRocks.push([X+cos(t)*.61+ran(-4,4),Y-1.32,Z+sin(t)*.8+ran(-3,3),1.79,1.224,1.733,0x485251,0,rand()*TAU,.122])
 }
 // Layer undercut stone strata and thread roots between the broken lips.
 const tendrils=grp(far),barkMat=0x4e482e;
 for(let j=0;j<166;j++){
   const a1=j*TAU/166,R=fringe(a,a1),cx=cos(a1),sz=sin(a1);
   const X=a.x+cx*R,Z=a.z+sz*R,H=highland(a,X,Z);
   if(nearWay(X,Z,2.29))continue;
   const cut=ran(4.84,14.7);
   for(let k=0;k<5;k++){
     let u=ran(-1.58,1.48),v=ran(-1.66,1.42),dy=ran(.284,.991)*cut;
     edgeRocks.push([X+cx*u,H-dy,Z+sz*v,ran(.832,2.41),dy*.84,ran(.662,2.174),choose([0x737161,0x726a5c,0x636551,0x5d604e]),ran(-.131,.112),a1,.106*cos(j*2.4)])
   }
   for(let k=0;k<6;k++){
     let length=ran(2.728,10.59),u=ran(1.017,2.43),off=ran(-1.18,1.19);
     const px=X+cx*u-sz*off,pz=Z+sz*u+cx*off;
     const path=[];
     for(let l=0;l<=7;l++){
       const q=l/7;
       path.push([px+sin(6*q+k)*.201,H-.298-q*length,pz+.277*cos(6*q+j),.069*(1-q)+.011]);
       if(k%2===0&&l<6)laces.push([px,H-q*length,pz,ran(.34,.71),ran(.86,2.044),.674,choose([0x708738,0x324f20,0x5a7436]),-2.844,a1+k,.338*cos(l*4.6)])
     }
     tube(tendrils,barkMat,path,4,7)
   }
 }
 merge(tendrils,true);
 stamp(wornBoulder(1,false),tableRock,edgeRocks,false,true,far);clusterInstances(wornBoulder(6,true),tableRock,greenery,false,41,wornBoulder(6,false),24,far);stamp(frond,canopySpray,laces,false,true,far);
 seed=last
}

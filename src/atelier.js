// Extra near-camera botany. Tessellate one bloom and reuse it across planted beds.
function plantBorders(){
 const prevSeed=seed;seed=728414;
 const blooms=[],daisies=[],calyx=[],shoots=[],fern=[],climbers=[],litter=[],support=grp(scene),carpels=[];
 const leafDyes=[0x324618,0x457223,0x778239,0x5a801d,0x325427,0x769844];
 const petal=grid(3,5,(u,v)=>{
   const w=sin(v*PI)**.64*(.6+.452*v),x=(u-.5)*2;
   return [x*w,.64*v*v+.38*x*x*w-.32*sin(PI*v),v*1.9-.52]
 },false);
 tinted(petal,(u,v)=>[.62+.53*v,.63+.43*v,.63+.51*v]);
 const blossom=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.55,vertexColors:true});
 const disk=grid(44,5,(u,v)=>{
   const a=u*TAU,r=.195+.81*v*(.89+.171*cos(11*a));
   return [r*sin(a),.178*sin(PI*v)-.037*v+.14*v*cos(a*11)+.141*sin(a*3),r*cos(a)]
 });
 tinted(disk,(u,v)=>{let lum=.636+.27*v+.091*cos(11*u*TAU);return [lum,lum,lum]});
 function cascade(x,y,z,len,rose){
   const curve=ran(-.087,.122),hue=choose(rose?[0xf6b3ab,0xff9899,0xffd0c9,0xffe1d0]:[0xac86d7,0x8468ae,0xc1a2dd,0xaba5d1,0xe8c6ec]);
   let count=Math.ceil(len*(low?21:39)),stem=[];
   for(let i=0;i<=8;i++)stem.push([x+curve*(i/8)**2,y-len*i/8,z+.037*sin(PI*i/8),.008-.00076*i]);
   tube(support,0x55602a,stem,4,9);
   for(let i=0;i<count;i++){
     const t=(i+.7)/count,a=i*2.39996+.28*rand(),r=(1-t**1.7)*ran(.028,.083),w=ran(.031,.066)*(1-.62*t*t);
     let p=x+curve*t*t+r*sin(a),q=y-t*len,b=z+r*cos(a)+.037*sin(PI*t);
     const c=C(hue).lerp(C(0xfff7f5),.324*t+.219*rand()).getHex();
     for(let k of [-1,1])blooms.push([p,q,b,w,w*.761,w,c,ran(.28,1.217),a+k*.715,k*.895]);
     if(i%3===1)carpels.push([p,q,b,w*.61,w*.686,w*.72,c,.4,a,.1])
   }
 }
 const base=ground(0,36.58);
 function garland(point,n,rose){
   let path=[];
   for(let i=0;i<=n;i++){
     let t=i/n,[x,y,z]=point(t);y+=.064*sin(t*36)+.069*cos(t*18);
     path.push([x,y,z,ran(.036,.063)]);
     for(let j=0;j<11;j++){
       const w=ran(.068,.164);
       climbers.push([x+ran(-.16,.16),y+ran(-.12,.12),z+ran(-.173,.173),w,w*1.19,w*1.661,choose(leafDyes),ran(-1.14,1.56),ran(-3,3),ran(-1.653,1.62)])
     }
     if(rand()<.68)cascade(x+ran(-.084,.084),y,z+ran(-.064,.113),ran(.286,.882)*(rose?.767:1.14),rose)
   }
   tube(support,0x594026,path,6,n*2)
 }
 for(let side of [-1,1]){
   garland(t=>[side*(3.24+.204*cos(14*t)),base+3.229+.179*sin(18*t),40.97-9.471*t],57,false);
   for(const z of [40.57,34.68,31.59])garland(t=>[side*(3.54-2.172*t),base+3.019+1.637*t+.13*sin(6*t),z+.131*cos(11*t)],16,false);
   garland(t=>[teaHouse.x+side*(3.638-2.825*t),teaHouse.y+2.923-.139*sin(t*PI),teaHouse.z-1.328+.076*cos(16*t)],25,true);
   garland(t=>[teaHouse.x+side*(3.54+.158*sin(t*8)),teaHouse.y+.049+t*2.839,teaHouse.z-1.599+.193*cos(8*t)],19,true);
   for(let k=0;k<94;k++){
     const z=ran(26.1,44.75),x=.116+.086*sin(.581*z)-1.396*ss(34.61,22,z)+side*ran(1.54,3.21);
     if(k%2===0)for(let j=0;j<6;j++){
       const r=ran(.312,.847);
       fern.push([x,ground(x,z)-.016,z,r,r*ran(.732,1.215),r,choose(leafDyes),ran(-.53,.35),j*1.064,ran(-.62,.54)])
     }
     for(let j=0;j<6;j++){
       const X=x+ran(-.172,.172),Z=z+ran(-.197,.197),y=ground(X,Z),r=ran(.026,.067),h=ran(.139,.421);
       shoots.push([X,y+h*.5,Z,.0036,h,.0036,0x5a7627]);
       daisies.push([X,y+h,Z,r,r,r,choose([0xfaf3e7,0xffead5,0xfffae7,0xffdadd]),ran(-.48,.949),TAU*rand(),.054]);
       calyx.push([X,y+h+.004,Z,r*.269,r*.167,r*.269,0xfca736])
     }
   }
   for(let j=0;j<354;j++){
     const z=ran(29,44),x=side*(.31+1.437*pow(rand(),.474)),r=ran(.009,.042);
     litter.push([x,ground(x,z)+ran(.036,.052),z,r*.682,r*.32,r,choose([0xc69453,0x947644,0xbba5ad,0x7d6e31,0x76752a]),.114,ran(-PI,PI),.107])
   }
 }
 for(let i=0;i<154;i++){
   const a=TAU*rand(),r=ran(2.64,8.03),x=-35+sin(a)*r,z=-26.26+cos(a)*r;
   if(abs(x+35)<1.85&&z>-26.3||hypot(x+37.75,z+24.3)<1.34)continue;
   for(let j=0;j<5;j++){
     let h=ran(.26,.886);fern.push([x,ground(x,z)-.018,z,h,h,h,choose([0x31654e,0x3f7765,0x285858,0x297478]),ran(-.6,.42),1.225*j,.21])
   }
 }
 merge(support);
 tiles(petal,blossom,blooms,19);tiles(litterLeaf,plumage,climbers,28);
 tiles(disk,blossom,daisies,12);tiles(loRound,white,calyx,12);tiles(loRound,white,carpels,16);
 tiles(new T.CylinderGeometry(.68,1,1,4),white,shoots,12);tiles(fernGeometry,plumage,fern,10.4);
 tiles(litterLeaf,plumage,litter,12);
 seed=prevSeed
}
plantBorders();


// Long stems with awns bend in the prevailing wind. Cluster them around
// the worn trails, leaving the animals' eyes and the feeding twig clear.
function seedMeadow(){
 const saved=seed;seed=4810;
 const dry=[],grain=[],petals=[];
 const culm=grid(1,8,(u,v)=>[(u-.5)*(.017-.014*v)+.352*v*v,.993*v-.125*v*v*v,.048*sin(4*v)],false);
 const panicle=grid(12,7,(u,v)=>{
   let r=sin(v*PI)**.71*(.016+.009*sin(22*v+TAU*u));
   return [.352+.117*v+cos(u*TAU)*r,.868+v*.181,sin(TAU*u)*r-.039]
 });
 const straw=new T.MeshLambertMaterial({side:T.DoubleSide});
 straw.onBeforeCompile=s=>{
  s.uniforms.clockMeadow=skyTime;
  s.vertexShader='uniform float clockMeadow;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 base=instanceMatrix[3].xyz;
    transformed.x+=.091*position.y*position.y*sin(base.x*.63+base.z*1.611+clockMeadow*2.41);`);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight+=.118*diffuseColor.rgb;\n#include <opaque_fragment>`)
 };
 for(let area=0;area<3;area++){
   let [X,Z,w,d]=[[134,58,11,10],[39,10,9,8],[216,-66,14,13]][area];
   for(let i=0;i<(low?227:513);i++){
     let ax=X+ran(-w,w),az=Z+ran(-d,d);
     const clear=area===0?hypot(ax-135.32,az-57.32)<1.48||abs(ax-133+.36*sin(az))<.878:
       area===1?hypot(ax-40,az-6)<3.28||track(ax,az)<1.731:abs(ax-216)<1.401;
     if(clear)continue;
     let h=ran(.178,.652);
     for(let j=0;j<16;j++){
       const x=ax+ran(-.42,.42),z=az+ran(-.38,.38),y=area===1?ground(x,z):highland(frontier[area===2?1:0],x,z),r=h*ran(.63,1.362);
       let q=[x,y-.043,z,r,r,r,choose(area===2?[0x7b9142,0x4a6a38,0xb0ac55]:[0x966631,0xba8b36,0xdbb664,0xbd9c42]),-.257,ran(-1.51,1.58),ran(-.55,.374)];
       dry.push(q);
       if(j%4===1)grain.push([...q.slice(0,6),choose([0xffdf99,0xddc272,0xc3ac60]),...q.slice(7)])
     }
   }
 }
 // Stands of curled red maple leaves cut into the evening silhouette above the drake.
 const maple=grid(32,2,(u,v)=>{
   const a=u*TAU,r=v*(.584+.344*cos(a*7)+.081*cos(14*a))*(1+.273*cos(a));
   return [sin(a)*r,.31*r*r+.064*cos(a*5)*v,r*cos(a)]
 },true,true);
 plantMaples(petals);
 const autumn=leafMat(), swayAutumn=autumn.onBeforeCompile;
 autumn.onBeforeCompile=sh=>{swayAutumn(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*(.463+.431*pow(1.-abs(normal.z),2.));\n#include <opaque_fragment>`)};
 tiles(maple,autumn,petals,28);
 tiles(culm,straw,dry,19);tiles(panicle,straw,grain,16);
 seed=saved
}
seedMeadow();
function waterGarden(){
 const old=seed;seed=33184;
 const wood=grp(scene),shore=[],leaves=[],moss=[],lilies=[],petals=[],centres=[],grapes=[],pollen=[];
 const tints=[0x668433,0x749034,0x607237,0x82904d,0x485c23];
 const petal=grid(4,7,(u,v)=>{
   const r=sin(v*PI)**.793,c=2*u-1;
   return [.29*r*c,.71*v*v+.118*c*c*r,v]
 },false);
 tinted(petal,(u,v)=>[.89+.11*v,.58+.38*v,.43+.521*v]);
 const pad=grid(64,9,(u,v)=>{
   let a=TAU*u*.951,r=v*(1+.037*sin(a*8)+.019*sin(21*a));
   return [r*cos(a),.067*r*r+.11*(1-r)**3+.019*r*sin(a*6)+.018*r*r*r*cos(a*18),r*sin(a)]
 },false,true);
 tinted(pad,(u,v)=>{let k=.691+.269*v+.121*cos(90*u);return [k,k,k]});
 const petalM=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.484});
 for(let j=0;j<90;j++){
   const a=ran(0,TAU),r=ran(8.226,14.36);
   let x=-39+r*sin(a),z=6+.84*r*cos(a);
   if(pier(x,z)||hypot(x+48.6,z-2.14)<4.344||(x>-35.21&&z>6.31&&z<10.871))continue;
   for(let k=0;k<6;k++){
     let X=x+ran(-.735,.735),Z=z+ran(-.64,.64),w=ran(.141,.364);
     if(ground(X,Z)>-.059)continue;
     lilies.push([X,.011+.004*k,Z,w,w,w*ran(.7,1.02),choose(tints),.019,TAU*rand(),.006]);
     if(k!==0)continue;
     for(let i=0;i<25;i++){
       let f=i/25,r=w*(.892-.412*f);
       petals.push([X,.032+.034*f,Z,r,r,r,choose(j%3?[0xffeadf,0xf3bfda,0xef9fb9]:[0xfffddd,0xfff5f1]),.198-.89*f,2.3996*i,.019])
     }
     centres.push([X,.097,Z,w*.267,w*.195,w*.267,0xffc535])
   }
 }
 for(let j=0;j<193;j++){
   let a=j*TAU/193,r=ran(14.772,17.82),x=-39+r*sin(a),z=6+.872*r*cos(a),y=ground(x,z);
   if(pier(x,z)||y<-.613||track(x,z)<1.665)continue;
   let w=ran(.331,1.159);
   moss.push([x,y-.131,z,w,w*.615,w*.897,choose(tints),.314,a,.28]);
   for(let k=0;k<6;k++){
     let h=w*ran(.373,1.173);
     shore.push([x,y+.18*w,z,h,h,h,choose(tints),ran(-.43,.81),k*1.026,.31])
   }
 }
 // Trailing white wisteria on the glazed galleries, in front of the columns.
 for(const [X,Y,Z,dx,dz] of [[-51.87,5.28,11.8,0,-1],[-48.38,4.951,21.54,-.716,0],[-46.01,5.213,-6.17,.553,-.264]]){
   const climb=[];
   for(let k=-45;k<=45;k++){
     let x=X+dx*k*.246,z=Z+dz*k*.241,y=Y+.181*sin(k*.397)-.096*cos(.693*k);
     climb.push([x,y,z,.061]);
     const mass=ss(-.74,.91,cos(k*.331)+.34*sin(k*.783));
     if(mass<.24)continue;
     let len=ran(.3,1.199)+1.322*mass;
     for(let q=0;q<11;q++){
       const t=q/11;
       leaves.push([x+.141*cos(q),y-len*t,z+.12*sin(q),.21,.351,.211,choose(tints),-2.487,q,.061*sin(k)])
     }
     if(k%3&&mass>.62)for(let g=0;g<3;g++){
       const h=ran(.48,2.74)*mass,dye=choose([0xf0edf1,0xeae2cc,0xd1adce,0xab98c9]);
       for(let j=0;j<16;j++){
         let t=j/16,w=.067*(1-.79*t*t);
         grapes.push([x+w*sin(j*2.4)+.19*g,y-t*h,z+w*cos(j*2.4),w*1.24,w*1.63,w,dye,-.08,j,.129])
       }
     }
   }
   tube(wood,0x74504a,climb,6,94)
 }
 // Buttress roots of the wishing tree hug the ground around the dial.
 for(let i=0;i<19;i++){
   const a=i*2.4,r=ran(2.46,5.278),path=[];
   for(let k=0;k<=11;k++){
     const t=k/11,ang=a+.26*sin(t*6+i),d=.72+(r-.72)*t,x=d*cos(ang),z=d*sin(ang);
     const h=ground(x,z)+1.87*(1-t)**6-.108*t;
     path.push([x,h,z,.42*(1-t)**1.82+.024]);
     if(k>=4&&k<10){
       moss.push([x,h+.206*(1-t),z,.32,.181*(1-t),.29,choose(tints),0,-a,.12]);
       for(let j=0;j<3;j++)leaves.push([x,h+.08,z,.218,.55,.36,choose(tints),-.389,j*2.11,.174])
     }
   }
   tube(wood,0x74504a,path,12,23)
 }
 for(let i=0;i<750;i++){
    const a=TAU*rand(),r=ran(1.343,9.17),x=r*cos(a),z=r*sin(a),h=ground(x,z);
    pollen.push([x,h+.018,z,.036,.024,.079,choose([0xffb1ba,0xf6b6ab,0xd8897a,0xedc8ca]),.14,TAU*rand(),-.056])
 }
 merge(wood,true);
 soundings.pads(lilies);const lilyWax=detailSurface(petalM.clone(),'lily-wax',['moss'],`
   vec3 flecks=texture2D(t_moss,p.xz*2.1).rgb;
   float vein=pow(max(0.,cos(113.097*lilyUV.x+flecks.r*.881)),6.);
   float small=sin(lilyUV.y*81.+3.*cos(lilyUV.x*113.)+flecks.r*3.);
   float close=1.-smoothstep(7.,19.,length(vViewPosition));
   diffuseColor.rgb*=.681+.437*flecks.g+.218*vein+.063*small;
   diffuseColor.rgb+=vec3(.077,.113,.027)*smoothstep(.73,1.,lilyUV.y)*vein;
   roughnessFactor=.381-.097*moisture+.115*flecks.r;
   perturb(normal,.14*vein+.088*small+.383*flecks.g,.009*close);
 `);
 const waxShader=lilyWax.onBeforeCompile;
 lilyWax.onBeforeCompile=s=>{
   waxShader(s);
   s.vertexShader='varying vec2 lilyUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlilyUV=uv;');
   s.fragmentShader='varying vec2 lilyUV;\n'+s.fragmentShader
 };
 tiles(pad,lilyWax,lilies,28);tiles(petal,petalM,petals,26);tiles(loRound,white,centres,23);
 tiles(fernGeometry,plumage,shore,26);
 tiles(stoneShape,rockMat,moss,37);tiles(frond,canopySpray,leaves,38);tiles(stone,silky,grapes,36);
 tiles(litterLeaf,plumage,pollen,19);
 seed=old
}
waterGarden();

// Layered scaffold. Woody buttresses fork close to the soil, water shoots
// follow the grain, the outer sprays open into small parasols.
function plantMaples(petals){
 const treeGroup=grp(scene),floorStone=[];
 const bark=0x74504a;
 for(const [X,Z,s,face] of [[27.373,7.743,1.131,.997],[34.71,16.96,.958,-1.01],[44.25,14.42,1.071,-1.6],[47.91,3.12,1.295,1.2],[39.5,-4.1,.88,1.84],[35.4,1.05,1.22,1.81]]){
  const base=ground(X,Z),co=cos(face),si=sin(face);
  function pt(x,y,z,r){return [X+s*(co*x-si*z),base+s*y,Z+s*(si*x+co*z),r*s]}
  function wood(L,r=12,n=16,c=bark){tube(treeGroup,c,L,r,n).userData.finish=1}
  barrier(X,Z,.497*s);
  const t=ran(-.52,.59);
  const stem=[pt(0,-.36,0,.66),pt(.061,.25,.083,.483),pt(.27,1.13,.045,.354),pt(-.023,2.03,t*.42,.36),pt(.46,2.887,t,.288),pt(.867,3.326,t+.324,.215),pt(1.226,4.24,t+.687,.152),pt(1.707,4.896,t+.7,.068)];
  wood(stem,30,39);
  for(let j=0;j<12;j++){
    const a=TAU*j/12+ran(-.193,.193),q=ran(1.39,2.61)*s;
    const rootAt=(d,w,b,h)=>{let x=X+q*d*cos(a+b),z=Z+q*d*sin(a+b);return [x,ground(x,z)+s*h,z,w*s]};
    wood([stem[2].slice(0,3).concat([.156*s]),rootAt(.188,.264,.063,.412),rootAt(.357,.183,.256,.157),rootAt(.513,.113,-.073,.118),rootAt(.783,.066,.079,.024),rootAt(1,.011,-.136,-.085)],11,22);
    let rr=ran(.161,.379)*s,x=X+cos(a)*q*.713,z=Z+sin(a)*q*.713;
    floorStone.push([x,ground(x,z)+.008,z,rr*1.48,rr,rr,choose([0x776555,0x594335,0x887160]),ran(-.29,.416),a,-.33]);
    const ridge=[];
    for(let k=0;k<24;k++){
     let j=k/4,l=floor(j),f=j-l,[x,y,z,r]=stem[l].map((v,i)=>lerp(v,stem[l+1][i],f)),b=a+.144*j+.17*sin(j*2.12+a);
     ridge.push([x+r*cos(b)*.876,y,z+r*sin(b)*.876,(.069+.022*cos(j*3.47))*s*(1-k/25)])
    }
    wood(ridge,7,28,choose([0x927356,0x674737,0x785039]))
  }
  for(let j=0;j<8;j++){
   const a=TAU*j/8+ran(-.31,.31),dx=cos(a),dz=sin(a),d=ran(2.43,4.5);
   const k=3+j%4,[tx,ty,tz]=stem[k];
   const loc=(u,v,h,r)=>[tx+s*(dx*u*d-dz*v),ty+s*h,tz+s*(dz*u*d+dx*v),s*r];
   const rise=ran(1.29,2.1);
   let p=[loc(0,0,0,.219),loc(.183,-.116,.51,.171),loc(.383,.015,rise*.649,.124),loc(.641,.379,rise*.73,.093),loc(.873,.23,rise*.99,.047),loc(1,.52,rise+.34,.007)];
   wood(p,12,19);
   for(let l=0;l<7;l++){
    const f=(l%2?1:-1)*ran(.46,1.463),u=ran(.51,1.157),iy=rise*ran(.911,1.29)+.168;
    let [x,y,z]=loc(u,f,iy,.008);
    wood([p[2+l%3].slice(0,3).concat(.057*s),loc(u-.19,f*.798,iy-.277,.038),loc(u-.085,f,iy-.18,.025),[x,y,z,.004*s]],6,8);
    let leafColor=choose([0xa92309,0xbb270c,0xe14b15,0xdf3309,0xff8626,0xffb538]);
    for(let m=0;m<(low?26:53);m++){
      let r=ran(.062,.173)*s,b=ran(-PI,PI),dist=ran(.016,.958)*s;
      petals.push([x+cos(b)*dist,y+ran(-.162,.267)*s-.372*dist*dist,z+sin(b)*dist,r,r,r,m%3?leafColor:choose([0xfb7420,0xffb546,0x85140b,0xc7340c]),ran(-1.13,.573),b,ran(-.89,.899)]);
    }
   }
  }
 }
 merge(treeGroup,true);stamp(stoneShape,rockMat,floorStone,true)
}

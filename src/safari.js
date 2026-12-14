// The reticulated coat lives in anatomical coordinates so the markings move
// with the neck, ears and shoulder. Spots do not slide across the walking calf.
const dapple=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.876,vertexColors:true});
dapple.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 restCoord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestCoord=position;');
 s.fragmentShader='varying vec3 restCoord;\n'+s.fragmentShader.replace('void main() {',`
   vec3 gHash(vec3 x){
     x=fract(x*vec3(.10311,.10301,.09737));x+=dot(x,x.yxz+33.33);
     return fract((x.xxy+x.yzz)*x.zyx);
   }
   void main() {`).replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 p=restCoord*vec3(3.46,3.063,3.143);
     p+=.047*sin(p.zxy*4.11)+.019*sin(15.38*p.yzx+1.82*sin(p*18.));
     vec3 k=floor(p),rel=fract(p);
     float d1=8.,d2=8.,tone=0.;
     for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int l=-1;l<=1;l++){
       vec3 n=vec3(i,j,l),hash=gHash(k+n);
       float r=length(rel-n-.137-hash*.721);
       if(r<d1){d2=d1;d1=r;tone=hash.x;}else d2=min(r,d2);
     }
     float spot=smoothstep(.041,.125,d2-d1)*smoothstep(.12,.218,diffuseColor.g);
     spot*=smoothstep(-1.49,-.771,restCoord.y);
     float dappled=.5+.25*sin(51.*restCoord.x+29.*restCoord.z)+.25*sin(87.*restCoord.y+12.*restCoord.z);
     float hairs=.051*sin(restCoord.x*666.+sin(restCoord.y*217.)*7.+restCoord.z*751.);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.276,.097,.028)*(.536+.715*tone),spot*.924)*(.806+.286*dappled+hairs);
   `)
};
function giraffe(){
 const root=grp(nullRoot),body=grp(root),legs=[],neck=grp(root,0,2.859,.705),head=grp(neck,0,1.946,0),muzzle=grp(head,0,-.024,.208),tail=grp(root,0,2.638,-1.066);
 const honey=0xe8bb78,blond=0xf3d293,coffee=0x4c281b;
 const skin=()=>C(honey);
 function patchCoat(p){
   merge(p);for(const o of p.children)if(o.material===batchM)o.material=dapple
 }
 sectionSurface(body,[[-1.198,2.394,.017,.021],[-1.033,2.417,.307,.419],[-.674,2.385,.459,.663],[-.223,2.332,.452,.644],[.215,2.369,.469,.721],[.644,2.507,.47,.802],[.927,2.606,.324,.614],[1.104,2.642,.032,.026]],'z',(x,y)=>C(honey).lerp(C(0xffe5b7),ss(2.086,1.669,y)),49,48);
 patchCoat(body);
 for(let s of [-1,1])for(let f of [true,false]){
   const g=grp(root,s*.278,2.44,f?.668:-.737),shin=grp(g),hoof=grp(g);legs.push(g);
   sectionSurface(shin,[[.118,.069,.059,.081],[.279,.024,.076,.076],[.439,.004,.051,.063],[.796,-.011,.047,.054],[1.137,f?.036:-.212,.071,.091],[1.297,f?.016:-.18,.089,.093],[1.472,f?-.021:-.109,.072,.092],[1.721,f?-.077:.062,.096,.147],[2.083,f?-.083:.089,.173,.211],[2.452,.01,.169,.244],[2.728,0,.127,.157],[2.907,.027,.016,.037]].map(([a,b,w,h])=>[a-2.44,b,w,h]),'y',skin,18,32);
   patchCoat(shin);
   for(let j of [-1,1])ball(hoof,0x473428,j*.043,-2.358,.092,.049,.093,.157).rotation.x=-.097;
   merge(hoof)
 }
 const coat=grp(neck),fringe=grp(neck);
 sectionSurface(coat,[[-.247,.039,.213,.293],[.02,.035,.366,.463],[.324,-.016,.278,.37],[.818,-.027,.201,.294],[1.357,-.034,.161,.201],[1.775,-.031,.157,.192],[1.98,-.032,.162,.174],[2.09,0,.029,.049]],'y',skin,38,38);
 patchCoat(coat);
 for(let j=0;j<65;j++){
   const t=j/64,y=.139+t*1.821,z=-.429+.231*sin(t*1.411),r=.121-.073*t;
   tube(fringe,j%2?0x593422:0x704226,[[0,y,z+.126,.047],[0,y+.023,z,.035],[.012*sin(j),y+.073,z-r,.006]],6,5)
 }
 merge(fringe);
 // A bent rest shape keeps the muzzle on the offered branch, and offsets the
 // mane by the same arc as the vertebrae. Normals are morphed with the skin.
 const cervical=[coat,fringe].map(group=>{
   const mesh=group.children[0],geo=mesh.geometry,bend=geo.clone(),v=bend.attributes.position;
   for(let i=0;i<v.count;i++){
     const y=v.getY(i),z=v.getZ(i),t=cl(y/1.946);
     const arch=sin(PI*t),angle=-.548*cos(PI*t)*ss(-.1,.218,y)*ss(2.075,1.78,y);
     v.setY(i,y-sin(angle)*z);
     v.setZ(i,z*cos(angle)-.341*arch)
   }
   bend.computeVertexNormals();
   for(const k of ['position','normal'])geo.morphAttributes[k]=[bend.attributes[k]];
   mesh.updateMorphTargets();return mesh
 });
 const mask=grp(head);
 sectionSurface(mask,[[-.339,.015,.026,.014],[-.236,.016,.192,.213],[-.088,.041,.216,.278],[.092,.038,.208,.267],[.248,-.04,.166,.176],[.419,-.113,.129,.117],[.586,-.123,.151,.117],[.687,-.145,.071,.063],[.709,-.151,.021,.014]],'z',(x,y,z)=>C(0xd5a35d).lerp(C(0xffe1a9),ss(-.013,-.186,y)).lerp(C(0x795744),ss(.419,.622,z)).multiplyScalar(.874+.141*cos(x*58+11*sin(y*33)+37*z)+.064*sin(y*129+x*72)),48,43);
 for(let s of [-1,1]){
  tube(mask,0xb37c46,[[.113*s,.197,-.063,.063],[.124*s,.314,-.068,.049],[.149*s,.481,-.127,.039]],10,14);
  ball(mask,coffee,.149*s,.49,-.132,.062,.068,.062);
  for(let i=0;i<32;i++){
    const a=2.4*i,x=.149*s+.041*sin(a),z=-.132+.04*cos(a);
    pole(mask,i%2?coffee:0x281d16,[x,.509,z],[x+.032*sin(a),.554+.026*sin(i*17),z+.031*cos(a)],.012,.001,4)
  }
  tube(mask,0x8b572e,[[s*.17,.073,.231,.017],[s*.21,.126,.112,.042],[s*.192,.127,.013,.033],[s*.196,.087,-.092,.004]],11,16);
  tube(mask,0xfbe1b0,[[s*.167,.023,.176,.014],[s*.206,-.013,.129,.024],[s*.211,.019,.061,.017]],7,10);
  for(let i=0;i<28;i++){
    const x=s*(.129+.029*sin(i*3.497)),y=-.152+.023*cos(i*2.64),z=.492+.097*sin(i*5.83);
    pole(mask,i%2?0xc3a97d:0x493322,[x,y,z],[x+.056*s,y-.028+.026*sin(i*5),z+.051],.002,.0001,4)
  }
  ball(mask,0x472920,.102*s,-.111,.642,.035,.024,.042).rotation.z=s*.583;
  const ear=grp(mask,.152*s,.119,-.141);ear.rotation.z=-s*1.11;
  sectionSurface(ear,[[0,0,.031,.034],[.091,.031,.074,.052],[.191,.046,.098,.045],[.336,.064,.054,.022],[.403,.076,.001,.005]],'y',(x,y,z,u,v)=>C(0xc3884a).lerp(C(0xffdfb5),ss(.367,.969,sin(u*TAU))).lerp(C(coffee),ss(.762,.993,v)),20,18);
  for(let l=0;l<11;l++){
    const t=l/10,X=(.168+t*.077)*s,z=.179-.096*t,y=.076+sin(t*PI)*.048;
    tube(mask,0x2c1712,[[X,y,z,.0027],[X+.018*s,y+.016,z+.014,.002],[X+.034*s,y+.037,z+.028,.0001]],4,4)
  }
  tube(mask,0x503121,[[.107*s,-.204,.627,.008],[.159*s,-.184,.564,.011],[.142*s,-.176,.421,.006],[.141*s,-.155,.352,.002]],6,9)
 }
 for(let j=0;j<26;j++){
   const t=j*.394;
   ball(mask,j%2?0x8d4c27:0x9f592c,.12*sin(t),.212+.052*cos(t),.103+.076*sin(j*7),.025,.026,.03,loRound)
 }
 merge(mask);fitEyes(head,'giraffe',.198,.045,.109,.055,1.03,true);
 const eye=eyeGroups.get(head);head.add(eye.pair,eye.eyelid);
 ball(muzzle,0xc39966,0,-.196,.237,.131,.086,.201);ball(muzzle,0x54372a,0,-.173,.392,.129,.038,.102);
 const tongue=ball(muzzle,0x755367,0,-.175,.413,.078,.032,.143);
 tube(tail,0xbd814e,[[0,0,.12,.041],[0,-.47,-.168,.023],[0,-.913,-.147,.021]],8,10);
 tube(tail,coffee,[[0,-.823,-.147,.042],[.021,-1.171,-.098,.069],[0,-1.386,-.05,.001]],10,10);merge(tail);
 const shadow=contact(root,2.26,3.32);shadow.position.y=.073;
 function pose(t,reach=0,bite=0,walk=0){
   for(const mesh of cervical)mesh.morphTargetInfluences[0]=.184+.816*reach;
   neck.rotation.x=lerp(.524+.037*sin(t*1.447),1.939,reach);
   neck.rotation.z=(.054*sin(t*.844)+.022*sin(t*2.2))*(1-reach);
   head.rotation.set(-neck.rotation.x+.295+.092*sin(t*1.532)*(1-reach)-.184*reach,.367*sin(t*.857+.344)*(1-reach)+.086*reach,.052*sin(t*1.921),'YXZ');
   tail.rotation.z=.337*sin(2.46*t);
   muzzle.rotation.x=.146*bite+.024*sin(4*t);
   tongue.visible=bite>.08;tongue.scale.z=.081+.131*bite;
   const blink=gauss(((t%4.51)-2.613)*11);
   eye.pair.scale.y=max(.12,1-blink);eye.pair.visible=blink<.62;eye.eyelid.visible=!eye.pair.visible;
   legs.forEach((g,k)=>g.rotation.x=.163*walk*sin(t*3.4+(k===0||k===3?0:PI)));
 }
 return {root,head,pose}
}
const family=[];
const acaciaLeaf=grp(scene);
function safariSetup(){
 const save=seed;seed=3445;
 for(let [x,z,r,yaw] of [[135.29,57.153,1,-.511],[130.7,54.51,.663,1.22],[142.3,47,.913,-.59],[123,34,.861,1.24]]){
   const rig=giraffe();scene.add(rig.root);rig.root.position.set(x,foot(x,z),z);rig.root.rotation.y=yaw;rig.root.scale.setScalar(r);
   rig.pose(0);family.push({...rig,x,z,r,yaw});outcrops.push({x,z,r:.964*r})
 }
 const stick=grp(acaciaLeaf);
 tube(stick,0x746137,[[.611,-1.471,.453,.026],[.37,-.714,.264,.021],[.21,-.239,.066,.014],[0,.093,0,.006]],8,13);
 for(let i=0;i<15;i++){
  let s=i%2?1:-1,d=i/15;
  let X=.318*(1-d),H=-.496+d*.551;
  const leaf=obj(stick,leafGeo,choose([0x68a242,0x82bc37,0x789936,0xa0c655]),X,H,.042,.086,.173,.204);
  leaf.rotation.set(.293,d*1.8,-s*(.83+.283*sin(i)))
 }
 merge(stick);acaciaLeaf.visible=false;
 seed=save
}
safariSetup();
guide.push(['giraffe','金合欢长颈鹿','把嫩枝举到鼻尖，等它低下头，再轻轻递过去。','递嫩叶',6]);

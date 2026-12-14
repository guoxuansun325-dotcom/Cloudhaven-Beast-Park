// The sunny terrace. Local +Z points from a kitten's chest towards the visitor.
// Keep entry 16 attached to the ginger kitten depicted in the earlier field journal.
const catProfiles=[
 {id:17,breed:'缅因猫',game:'逗羽毛',bio:'一对长耳簇，大尾巴。喜欢盯住翠羽，抬起大爪扑它。',y:.893,body:[1.102,1.163,1.095],skull:[.989,1.01,1.046],voice:614},
 {id:18,breed:'布偶猫',game:'踩奶',bio:'一双蓝眼睛，胸前围着长毛。最喜欢在软垫上交替踩奶。',y:.807,body:[1.052,1.033,1.11],skull:[1,.974,1],voice:473},
 {id:16,breed:'苏格兰折耳猫',game:'滚球',bio:'小耳朵向前折。看见毛线球，会伸爪把它拨回去。',y:.677,body:[1.064,.871,.985],skull:[1.022,.993,.976],voice:741},
 {id:19,breed:'英国短毛猫',game:'追星光',bio:'蓝白圆脸，双眼颜色不同。会追着小星星跑神，最馋鱼干。',y:.778,body:[1.036,1.012,1.043],skull:[1,1,1],voice:556},
 {id:20,breed:'暹罗猫',game:'学猫叫',bio:'脸、耳、爪尖和尾巴都是深色。听见呼唤会仰头回话。',y:.918,body:[.784,1.203,.901],skull:[.98,1.014,1.042],voice:391}
];
book.catGames??=[];
if(book.returns&&!book.seen.includes(19)){book.seen.push(19);save()}
const terrace=grp(scene,teaHouse.x,teaHouse.y,teaHouse.z),cats=[],catSeed=seed;
seed=14811;
const fishSnack=grp(terrace);
function buildTerrace(){
 const floor=grp(terrace),a=teaHouse;
 for(let n=0;n<5;n++){
   let r=a.r+n*.228;
   cyl(floor,0x865139,0,-.147-n*.19,0,r,.205,r,80);
   cyl(floor,0xb98050,0,-.062-n*.19,0,r+.028,.04,r+.028,80);
   ring(floor,0xe7b372,0,-.04-n*.19,0,r,.019,true,96)
 }
 for(let j=-16;j<=16;j++){
   let z=j*.272,w=2*sqrt(a.r*a.r-z*z);
   const plank=box(floor,choose([0xb9885f,0xb88550,0xcd9560,0xd79c6b]),0,-.029,z,w,.058,.267);
   plank.userData.finish=1;
   for(let s of [-1,1])cyl(floor,0x4c3225,(w*.5-.21)*s,.002,z,.018,.005)
 }
 for(let r of [2.92,3.01,3.9,3.98])ring(floor,0xf5c986,0,.004,0,r,.011,true,108);
 for(let i=0;i<16;i++){
   const t=TAU*i/16;
   cyl(floor,0x735039,5.21*cos(t),-1.56,5.21*sin(t),.153,1.46)
 }
 for(let s of [-1,1]){
   let x=3.54*s;
   for(let [z,y,r] of [[-1.62,3.012,.11],[-.84,1.57,.148]]){
     cyl(floor,0x844431,x,y*.5,z,r,y,r*.86,16);
     for(let i=0;i<20;i++)ring(floor,0xdebd86,x,.285+i*.047,z,r,.027,true,14);
     cyl(floor,0xc77145,x,y,z,.461,.139,.452,34);cyl(floor,0xedc18a,x,y+.061,z,.409,.052,.397,34)
   }
   for(let k of [-1,1]){
     const x=s*(2.79+k*.21),z=-1.68;
     pole(floor,0x683c21,[x,3.076,z],[x,2.11,z],.012);
     ball(floor,k<0?0xf59c59:0x79acaf,x,2.3,z,.086,.106,.086);
     cyl(floor,0x9f4b27,x,2.124,z,.11,.14,.042,16);
     tube(floor,0xdf693e,[[x,2.11,z,.016],[x+.089*s,1.93,z,.031],[x+.062*s,1.72,z,.037]],7,7,.42)
   }
 }
 // Striped linen over the rear oak beam.
 tube(floor,0x70422b,[[-3.92,2.84,-1.58,.102],[0,2.752,-1.58,.105],[3.92,2.84,-1.58,.102]],14,36);
 for(let j=0;j<19;j++){
   const shade=j%2?0x4a9992:0xffdfab;
   let cloth=grid(7,21,(u,v)=>{
      const x=-3.602+(j+u)*7.204/19;
      return [x,2.862+.45*v-.26*sin(PI*v)+.088*(abs(x)/3.56)**2-.06*sin(u*PI),-1.52-1.85*v]
   },false);
   obj(floor,cloth,shade);
   obj(floor,grid(16,4,(u,v)=>[-3.602+(j+u)*7.204/19,2.87+.008*(-3.602+(j+u)*7.204/19)**2-v*(.219+.091*sin(u*PI)),-1.506+.045*v],false),shade)
 }
 for(let j=-3;j<=3;j++){
   let k=2.583+.023*j*j;
   const col=[0xff7d45,0xe2c863,0x6ccfc1][(j+3)%3];
   pole(floor,0x805531,[j,k,-1.56],[j,k-.32,-1.56],.009);
   ball(floor,col,j,k-.407,-1.56,.156,.197,.156);
   cyl(floor,0x692424,j,k-.613,-1.56,.067,.056);
   cyl(floor,0xd99458,j,k-.232,-1.56,.081,.051)
 }
 merge(floor,true);
 const fish=grp(fishSnack);
 ball(fish,0xe7b470,0,0,0,.146,.061,.043);
 for(let s of [-1,1]){
   tube(fish,0xc97442,[[-.1,0,0,.029],[-.154,s*.038,0,.037],[-.21,s*.086,0,.004]],8);
   ball(fish,0x4a2515,.087,.015,.032*s,.013);
   for(let j=0;j<4;j++)pole(fish,0x9d5a28,[-.082+j*.04,-.021,.044*s],[-.054+j*.04,.032,.044*s],.005)
 }
 merge(fish);fishSnack.visible=false
}
buildTerrace();
function buildKitten(index,name,x,z,size,colors,pad,iris){
 const profile=catProfiles[index];
 const h=.157,root=grp(terrace,x,h,z),cushion=grp(terrace,x,0,z);
 root.scale.setScalar(size);

 ball(cushion,pad,0,.091,0,.688,.102,.579);
 ring(cushion,pad,0,.122,0,.543,.09,true,47).scale.y=.937;
 ring(cushion,0xf7dca7,0,.181,0,.59,.014,true,47).scale.y=.931;
 for(let i=0;i<44;i++)ball(cushion,0xffe4a3,.629*cos(i*TAU/44),.096,.564*sin(i*TAU/44),.012,.022,.013,gem);
 // Embroidered rosettes on the edge. The stitching is batched with the bolster.
 for(let j=0;j<22;j++){
   const a=(j+.5)*TAU/22;
   const x=.636*cos(a),z=.636*sin(a);
   for(let q=0;q<5;q++){
    const theta=q*TAU/5;
    const u=cos(theta)*.024,v=sin(theta)*.025;
    ball(cushion,q%2?0xf4c675:0xf6deb1,x-u*sin(a),.126+v,z+u*cos(a),.009,.014,.011,gem)
   }
   ball(cushion,0xb57536,x,.126,z,.014,.014,.014,gem);
   if(j%2===0){
     const u=.653*cos(a),v=.653*sin(a);
     ball(cushion,0xe4ab57,u,.094,v,.017,.021,.017,gem);
     cyl(cushion,0xd09b52,u,.056,v,.024,.059,.011,8)
   }
 }
 const thread=new T.MeshStandardMaterial({vertexColors:true,roughness:.728,side:T.DoubleSide});
 thread.customProgramCacheKey=()=>'damask';
 thread.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 clothP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nclothP=position;');
   sh.fragmentShader='varying vec3 clothP;\n'+sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     float a=atan(clothP.z,clothP.x);
     vec2 patchUV=vec2(a*18./6.28318,clothP.y*8.);
     vec2 q=fract(patchUV)-.5;
     float border=abs(abs(q.y)-.45);
     float petal=abs(length(q)-.207-.064*cos(6.*atan(q.y,q.x)));
     float embroidery=1.-smoothstep(.014,.051,min(border,petal));
     float weave=sin(437.*a+129.*clothP.y)*sin(726.*clothP.y);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77,.49,.212),.76*embroidery)*(.943+.122*weave);
     roughnessFactor=.81-.389*embroidery;`)
 };
 merge(cushion);for(const m of cushion.children)m.material=thread;
 contact(cushion,1.76,1.54);
 const torso=grp(root),head=grp(root,0,profile.y,.129),mask=grp(head),jaw=grp(head,0,-.132,.194),tail=grp(root,0,.148,-.237);
 const eyes=[],ears=[],fur=[];
 const chest=sculptKitten(torso,mask,head,jaw,index,colors,iris,eyes,ears,fur);
 const paws=kittenPaws(torso,tail,chest,colors,fur,index);
 torso.scale.set(...profile.body);
 head.scale.set(...profile.skull);
 for(const strand of fur)if(strand.parent===root)strand.scale.copy(torso.scale);
 ring(torso,pad,0,.573,.018,.239,.026,true);
 ball(torso,brass,0,.538,.267,.053);
 ring(torso,0xe7a144,0,.542,.266,.052,.006,true);
 merge(torso);
 chest.attach(torso,fur);
 const {kittenZ}=kittenSkull(index),chinZ=kittenZ(0,-.153);
 const lick=ball(head,0xe99998,0,-.151,chinZ,.024,.023,.011);lick.name='tongue';
 lick.visible=false;
 const cat={kitten:true,chinZ,lick,index,i:profile.id,profile,name,anchor:root,x:teaHouse.x+x,z:teaHouse.z+z,s:size,fur,level:profile.y*size+h,root,eyes,ears,mask,head,jaw,tail,torso,paws,meal:-100,playAt:-100,angle:0,seen:false};
 guide[cat.i]=['kitten'+index,name+' · '+profile.breed,profile.bio,'喂小鱼干',9];
 cats.push(cat);return cat
}
buildKitten(0,'栗子',-3.02,.432,1.126,[0xa17350,0x302421,0xffeacf],0x578d96,0xaec161);
buildKitten(1,'年糕',-1.457,-.085,1.092,[0xfff3df,0x78554b,0xfff6e6],0xba6143,0x56b8fb);
buildKitten(2,'煎蛋',0,.98,.917,[0xffb04d,0xc0621e,0xffefd5],0x407879,0xa09f5d);
const duskCat=buildKitten(3,'小满',1.58,.18,1.12,[0x707b90,0x35415b,0xfff3e3],0xab4441,0x77bbb3);
buildKitten(4,'芝麻',3.063,.953,1.01,[0xe4c098,0x654b42,0xffeed5],0x769157,0x48c1ff);
const felineAt=id=>cats.find(a=>a.i===id);
seed=catSeed;

const maw=grp(duskCat.head,0,-.093,.35),lip=grp(maw);
// Stretch the fur from the rim of the mouth to the lower jaw as it opens.
const jowl=grid(92,21,(u,v)=>{
 const a=u*TAU;
 return [cos(a)*(1.071+.177*sin(PI*v)),sin(a)*(1.095+.212*v)+v*.439,-.018-v*1.21]
});
const cuff=tinted(jowl,(u,v)=>{
 const a=u*TAU,q=ss(.4,.9,v)*.88+.064*sin(319*u+v*.217);
 const c=C(0xffedd9).lerp(C(0x394168),cl(q));return c.toArray()
});
obj(lip,cuff,0xffffff);
const throat=new T.ShaderMaterial({uniforms:{clock:{value:0}},vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 q;uniform float clock;
 void main(){
 float d=length(q),a=atan(q.y,q.x),g=pow(d,3.);
 vec3 col=vec3(.002,.001,.011)+vec3(.279,.022,.096)*g+vec3(.062,.012,.285)*smoothstep(.24,.72,d);
 float s=sin(39.*a+clock*3.+d*7.)*sin(21.*a-clock*2.-d*16.);
 col+=pow(abs(s),8.)*g*vec3(.43,.16,.49);
 float disc=abs(d-.36+.012*sin(4.*a+clock*2.));
 col+=vec3(.39,.65,1.45)*(.009/(disc+.006))*smoothstep(.24,.38,d);
 col+=vec3(.8,.27,.111)*.42*smoothstep(.72,.95,d);
 gl_FragColor=vec4(col,1.);
 }`});
const entry=obj(maw,new T.CircleGeometry(1,100),throat);entry.castShadow=false;
ring(lip,0x6f273d,0,0,-.028,1,.083,false,79);
ring(lip,0xdd7980,0,0,.007,.938,.044,false,79);
for(const s of [-1,1]){
 for(let j=0;j<6;j++){
   const a=.27+j*.204,x=s*cos(a),y=sin(a),l=j===2?.249:.11;
   tube(lip,0xffefce,[[x*.956,y*.962,.047,.057],[x*(.92-l*.32),y*(.9-l*.53),.105,.036],[x*(.9-l*.56),y*(.91-l),.137,.001]],11,11)
 }
 tube(lip,0xffdccd,[[.54*s,-.791,.051,.086],[.49*s,-.722,.085,.046],[.467*s,-.653,.116,.001]],11);
}
merge(lip);maw.visible=false;
const pupilVortex=grp(maw);
for(let j=0;j<80;j++){
 const a=j*2.4,r=.136+.706*(j/80)**.57;
 const o=ball(pupilVortex,lit(j%2?0xffd98b:0xc5faff),r*cos(a),r*sin(a),.014,.005+(j%7)*.0011,.006,.007,gem);
}
merge(pupilVortex);
let newestMeal=null;
function chooseCat(mouseX,mouseY){
 let best=null,price=Infinity,click=mouseX!=null;
 for(let c of cats){
   const d=hypot(player.x-c.x,player.z-c.z);if(d>3.54)continue;
   const v=V(c.x,teaHouse.y+c.level,c.z+.12);
   if(click){
     v.project(cam);
     if(v.z>1)continue;
     const err=hypot((v.x-(mouseX/innerWidth*2-1))*cam.aspect,v.y-(1-mouseY/innerHeight*2));
     if(err<.595/max(.71,d)&&err<price){price=err;best=c}
   }else{
     v.sub(cam.position).normalize();
     let f=v.dot(cam.getWorldDirection(V())),score=(1-f)*6+d*.421;
     if(f>min(.797,.31+d*.261)&&score<price){best=c;price=score}
   }
 }
 return best
}
function serveFish(cat){
 if(mode!=='walk'||now-cat.meal<2.28)return;
 if(hypot(player.x-cat.x,player.z-cat.z)>3.64)return;
 cat.playAt=-100;cat.meal=now;newestMeal=cat;cat.seen=true;collect('seen',cat.i);
 cat.angle=atan2(player.x-cat.x,player.z-cat.z);
 catVoice(cat,0,1,.451);
 if(cat===duskCat){swallow();return}
 toast(['栗子伸出大爪子，接住了小鱼干','年糕吃饱了，歪过头蹭蹭你','煎蛋把鱼干吃得干干净净','','芝麻吃完了，喵了一声'][cat.index],2.3)
}
function catsStep(dt){
 const near=hypot(cam.position.x-teaHouse.x,cam.position.z-teaHouse.z);
 terrace.visible=near<96;
 for(const a of cats)a.root.visible=near<34||!!pocket.phase;
 if(near>34&&!pocket.phase){fishSnack.visible=false;return}
 fishSnack.visible=false;
 for(let a of cats){
   for(const patch of a.fur)patch.visible=near<13||!!pocket.phase;
   const t=now+a.index*2.56,d=hypot(player.x-a.x,player.z-a.z),age=now-a.meal;
   const bite=ss(.31,.93,age)*(1-ss(1.11,1.77,age)),awake=ss(4.2,1.7,d),nuzzle=ss(1.19,1.57,age)*ss(2.77,1.77,age);
   const portal=a===duskCat&&pocket.phase;
   const angle=portal?a.angle:atan2(player.x-a.x,player.z-a.z);
   // Each cat has its own perch. The head turns before the shoulders.
   const home=[.42,-.29,.09,-.32,-.47][a.index],delta=wrap(angle-home);
   const notice=portal||age<2.75||playing(a)?1:ss(4.19,2.42,d);
   const turn=cl(delta,-.519,.519),body=home+(delta-turn)*notice;
   const idle=.21*sin(.712*t)+.119*sin(t*1.135);
   const turnGoal=portal?a.angle:body;
   a.root.rotation.y+=wrap(turnGoal-a.root.rotation.y)*(dt?1-exp(-dt*(portal?6.22:2.87)):1);
   const glance=lerp(idle,cl(wrap(angle-a.root.rotation.y),-.719,.719),notice);
   const gape=portal?pocket.gape:0;
   const pitch=-Math.atan2(player.y-teaHouse.y-.157-a.profile.y*a.s,max(.641,d-.127));
   const drowse=(1-notice)*ss(.54,.963,cos(t*.634+a.index*2.453));
   const look=lerp(-.134+.097*sin(t*.84)+.244*drowse,cl(pitch,-.738,.256),max(notice,ss(5.44,1.85,d)*.716));
   a.head.rotation.set(lerp(look+.376*bite+.019*sin(t*3),-.119,gape),glance*(1-gape),(.054*cos(t)+nuzzle*.246+.071*awake*sin(t*1.433))*(1-gape));
   a.head.position.y=a.profile.y+.011*sin(t*2.4)-.066*bite;
   a.mask.position.y=gape*.115;
   a.eyes.forEach((e,i)=>{
      e.position.y=gape*.115;
      const field=e.material.uniforms;
      const blink=ss(.211,.038,abs((t%(4.98+a.index*.31))-2.817));
      const slow=ss(.481,.187,abs((t%(8.7+a.index*.223))-4.334));
      const focus=playing(a)&&a.index!==1?.14:1;
      field.closure.value=max(blink*focus,slow*focus,nuzzle,drowse,(a.index===4?.022:.091)+.042*sin(t*1.7)+bite*.258)*(1-gape)+.116*gape;
      field.shade.value=(1-.461*night)*(.998-.191*storm.value.x);
      field.dilation.value=(a.index===4?-.075:0)+.036*night+.013*awake-.011*sin(t*.521);
      field.look.value.set(.021*sin(t*1.83)+.018*cos(t*3.12)+idle*.267*(1-notice),.081-bite*.194+.018*sin(t*1.526));
      a.ears[i].rotation.z=(i?1:-1)*(.058*sin(t*3)+.167*pow(abs(sin(t*1.92+i)),18)+.26*gape)*(a.index===2?.163:1)
   });
   const sway=sin(t*[1.21,.928,1.947,1.33,2.131][a.index]);
   a.tail.rotation.z=a.index<3?.022*sway:.054+.138*sin(t*2);
   a.tail.rotation.y=(a.index<3?.144:.449)*sway;
   const tongue=ss(1.05,1.19,age)*ss(1.454,1.25,age);
   a.lick.visible=tongue>.05&&!portal;
   a.lick.scale.set(.021*tongue,.024*tongue,.011*tongue);
   a.lick.position.set(-.016*tongue,-.147+.019*tongue,a.chinZ+.009+.014*tongue);
   a.jaw.visible=gape>.16;
   a.jaw.position.y=-.139-.229*gape;
   a.jaw.position.z=.206+gape*.107;
   a.jaw.scale.setScalar(gape);
   animatePlay(a,dt,t,notice,gape);
   if(a===newestMeal&&age<1.15&&pocket.phase!=='out'){
     fishSnack.visible=true;const k=ss(.029,1.137,age);
     const lips=a.head.localToWorld(V(0,-.127,.397));
     terrace.worldToLocal(lips);
     fishSnack.position.set(a.root.position.x+sin(angle)*1.31,1.04,a.root.position.z+cos(angle)*1.31).lerp(lips,k);
     fishSnack.position.y+=.09*sin(PI*k);
     fishSnack.rotation.set(.05,angle,.7*cos(k*4.12));fishSnack.scale.setScalar(ss(0,.18,age)*ss(1.15,.89,age));
     if(a!==duskCat&&age>=.968&&age-dt<.968)spark(a.x,teaHouse.y+1.18,a.z,10,true)
   }
 }
 const k=pocket.gape;
 maw.visible=k>.014;maw.scale.set(.019+.169*k,.009+.166*k,.061+.114*k);maw.position.set(0,-.137-.059*k,.374+.019*k);
 throat.uniforms.clock.value=now;pupilVortex.rotation.z=now*1.671
}







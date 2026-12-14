// Small props stay in the animal's coordinate system. Animations use the same
// clock as feeding, so freeze-frame photography and resumed play agree.
const playDuration=[4.54,5.4,4.89,4.9,4.16];
function playTime(c){return now-c.playAt}
function playing(c){return playTime(c)>=0&&playTime(c)<playDuration[c.index]}
function catVoice(c,start=0,tone=1,length=.49){
 const f=c.profile.voice*tone;
 note(f*.72,.143,.081,start,'sine',f,.055);
 note(f,length,.116,start+.094,'triangle',f*.707,.092);
 note(f*1.991,length*.771,.049,start+.093,'sine',f*1.42,.068);
 note(f*1.02,length,.074,start+.11,'sine',f*.736,.079)
}
function catAction(c){
 if(!c?.kitten||mode!=='walk'||modal||cameraMode||pocket.phase||hypot(player.x-c.x,player.z-c.z)>3.64)return;
 if(now-c.meal<2.28){toast(c.name+' 还在吃小鱼干',1.17);return}
 if(playing(c)&&playTime(c)<.78)return;
 c.playAt=now;c.seen=true;
 collect('seen',c.i);collect('catGames',c.i);
 if(c.index===4){
   note(519,.35,.086,0,'sine',721,.077);note(656,.33,.084,.142,'triangle',512,.093);
 }else if(c.index!==1)catVoice(c,.042,1,.292);
 const hint=['栗子瞄准了羽毛尖','年糕找到了最软的地方','看煎蛋把球拨回来','星光绕着小满的鼻尖打转','听，芝麻在回你话'];
 toast(hint[c.index],1.63)
}
function playProps(c){
 const prop=grp(c.root);prop.visible=false;prop.name='play-prop';
 const fx=[];
 if(c.index===0){
   // A barred feather lure, hanging by a slender cord.
   for(let j=0;j<3;j++){
     const quill=grp(prop);quill.rotation.z=[-.58,.218,.768][j];quill.rotation.y=(j-1)*.614;
     const geo=tinted(grid(9,38,(u,v)=>{
       const t=2*u-1,b=.049*pow(max(0,sin(v*PI)),.623);
       return [t*b*(1-.18*v)+.035*v*v,-.274*v,.018*t*t+.093*v*v+.012*sin(t*5+v*3)]
     },false),(u,v)=>{
       const ripple=cos(139*v-13*abs(u-.5));
       return C([0x139fa7,0xfeb45b,0x35d8d8][j]).lerp(C(0xfdf2cb),ss(.4,.68,sin(v*22+abs(u-.5)*2))*ss(.21,.51,v)).multiplyScalar(.91+.168*ripple).toArray()
     });
     obj(quill,geo,0xffffff);
     tube(quill,0xfff7cb,[[0,0,0,.004],[.009,-.138,.024,.003],[.035,-.274,.093,.0008]],6,12)
   }
   ball(prop,brass,0,0,0,.047);ring(prop,0xf5b354,0,.04,0,.031,.006);
   tube(prop,0x7b5531,[[0,.043,0,.004],[.01,.65,.011,.003],[0,1.94,0,.0025]],6,9);
   merge(prop)
 }else if(c.index===1){
   for(const s of [-1,1]){
     const g=grp(prop,s*.147,0,.358);
     ball(g,0xe38893,0,0,0,.187,.115,.187);
     for(let k=-3;k<=3;k++){
       const rr=sqrt(1-(k*.25)**2);
       const stitch=ring(g,k%2?0xffbfc2:0xd7778c,k*.047,0,0,.186*rr,.004);
       stitch.rotation.y=PI/2;stitch.scale.y=.619
     }
     merge(g);fx.push(g)
   }
 }else if(c.index===2){
   const yarn=grp(prop);
   ball(yarn,0xbb334d,0,0,0,.134);
   for(let i=0;i<29;i++){
     const thread=ring(yarn,[0xf86965,0xf79885,0xb43952,0xf57772][i%4],0,0,0,.135+sin(i*2.1)*.002,.006);
     thread.rotation.set(i*.221,1.461*floor(i/7)+i*.059,.6*i)
   }
   merge(yarn);fx.push(yarn);
   const shadow=contact(prop,.397,.361);fx.push(shadow)
 }else if(c.index===3){
   const g=grp(prop);
   const star=new T.Shape();
   for(let j=0;j<=10;j++){
     const a=j*PI/5,r=j%2?.04:.091;
     if(j===0)star.moveTo(0,.091);else star.lineTo(r*sin(a),r*cos(a))
   }
   obj(g,new T.ExtrudeGeometry(star,{steps:1,depth:.017,bevelSize:.009,bevelThickness:.008,bevelSegments:2}),lit(0xffdf70));
   glow(g,0,0,.024,.65,0xffb346,.86);fx.push(g);
   for(let i=0;i<19;i++)fx.push(ball(prop,lit(i%2?0x92fbf6:0xffdc79),0,0,0,.017,.017,.017,gem))
 }else{
   // The edge of the opening follows the same surface as the nose.
   const {kittenZ}=kittenSkull(c.index);
   const mouth=grid(44,15,(u,v)=>{
     const x=(u-.5)*.091,y=-.142+.011*gauss(x/.015)-.05*v*sqrt(max(0,1-(x/.0455)**2));
     return [x,y,kittenZ(x,y)+.0057]
   },false);
   c.mouth=obj(c.head,tinted(mouth,(u,v)=>C(0x230f16).lerp(C(0xb55c65),ss(.57,1,v)).toArray()),0xffffff);
   c.mouth.name='calling';c.mouth.visible=false;
   for(let i=0;i<3;i++){
     let n=grp(prop);
     const col=lit([0xffef8a,0x72f2ff,0xffb096][i]);
     ball(n,col,0,0,0,.036,.024,.021).rotation.z=.4;
     pole(n,col,[.027,0,0],[.027,.14,0],.007);
     tube(n,col,[[.027,.14,0,.009],[.081,.112,0,.015],[.094,.088,0,.005]],6,10);
     merge(n);glow(n,.02,.061,0,.28,0xffdb72,.39);fx.push(n)
   }
 }
 return {prop,fx}
}
function starArc(t){
 const a=t*2.381;
 return V(.502*sin(a),.732+.297*cos(a*1.45),.618+.117*cos(a))
}
for(let cat of cats){
 Object.assign(cat,playProps(cat));
 cat.pawRest=cat.paws.map(p=>p.position.clone());
 cat.breath=cat.torso.scale.clone()
}
function animatePlay(c,dt,t,notice,gape){
 const j=c.index,head=c.head,arms=c.paws,age=playTime(c),len=playDuration[j],active=playing(c);
 const k=active?ss(0,.37,age)*ss(len,len-.471,age):0;
 const fed=now-c.meal,food=ss(.04,.71,fed)*ss(1.61,1.017,fed);
 const {prop,fx}=c;
 const idle=(1-k)*(1-gape)*(1-food);
 const pulse=(at,width)=>gauss((age-at)/width);
 const reward=(at)=>age>=at&&age-dt<at;
 const rest=(1-notice)*idle;
 const moment=(phase,period,width)=>gauss(((t+phase)%period-period*.5)/width);
 const eye=(closed,x=0,y=0)=>{
   for(const e of c.eyes){
     let u=e.material.uniforms;
     u.closure.value=max(closed,u.closure.value);u.look.value.x+=x;u.look.value.y+=y
   }
 };
 function lift(i,a,b=0,z=0){
   let leg=arms[i];
   leg.rotation.x-=a;leg.rotation.z+=b;leg.position.z+=z
 }
 prop.visible=active;
 c.torso.scale.copy(c.breath);c.torso.scale.x*=1+.012*sin(t*2.84);c.torso.scale.z*=1+.019*sin(t*2.84);
 head.position.z=.129;head.position.x=0;
 arms.forEach((a,i)=>{a.position.copy(c.pawRest[i]);a.rotation.set(0,0,0);a.scale.setScalar(1)});
 if(j===0){
    // A hunting pause before each strike, with a quick follow-through.
    const perk=pow(max(0,sin(t*1.561)),8)*rest;
    // An ear turns first, then the face follows an imaginary bird overhead.
    const bird=rest*moment(2.42,10.81,1.14);
    head.rotation.x-=.374*bird;head.rotation.y+=.509*bird;
    c.ears[1].rotation.z-=.315*moment(2.78,10.81,.761)*rest;
    lift(1,.23*perk+.714*food,.086*food);
    head.rotation.z-=.146*perk;
    c.tail.rotation.y+=.071*sin(t*2.37);
    if(active){
      const first=pulse(1.22,.29),second=pulse(2.795,.287),third=pulse(3.826,.219);
      const strike=first+second+third;
      lift(0,1.719*second,-.236*second,.116*second);lift(1,1.741*(first+third),.292*(first+third),.12*(first+third));
      const x=.432*sin((age-.463)*2.3),y=1.014+.139*cos(age*4.5)-.087*strike;
      const pick=(v,b,side)=>lerp(v,b,side);
      prop.position.set(pick(x,.298*(first+third)-.284*second,strike),lerp(y,.882,strike),.81-.039*strike);
      prop.rotation.z=.409*cos(age*4.51)+.48*(pulse(1.44,.14)-pulse(2.977,.142));
      prop.scale.setScalar(k);
      head.rotation.y+=x*k*.98;head.rotation.x+=k*(.179-.211*cos(4.5*age));head.position.z+=.069*strike;
      head.position.y+=.078*strike-.082*(pulse(.86,.251)+pulse(2.39,.283));
      eye(.074*strike,x*.151,.047*k);
      if(reward(1.23)||reward(2.79)||reward(3.81))note(1210,.32,.069,0,'sine',1890)
    }
 }else if(j===1){
    const softness=ss(-.19,1,cos(t*.871))*rest;
    head.position.y-=softness*.087;head.rotation.z+=softness*.229+.276*food;
    head.position.x+=.086*food;eye(.794*softness);
    if(active){
      const a=age*9.56;
      for(let i=0;i<2;i++){
        const push=.5+.5*sin(a+i*PI);
        lift(i,k*(.747-.469*push),.048*k*(i?1:-1),k*.063);
        arms[i].position.y+=(.051-.079*push)*k;
        const h=(1-.682*push)*k;
        fx[i].scale.set(1+.096*push,h,.621+.038*push);
        fx[i].position.y=.013+.046*h;
      }
      head.rotation.x+=k*.493;head.rotation.z+=k*.123*sin(age*3.477);
      head.position.y-=k*(.075+.014*cos(2*a));head.position.z+=k*.087;eye(.89*k);
      if(floor(age*3.04)>floor((age-dt)*3.04))note(72,.319,.054,0,'triangle',37,.057)
    }
 }else if(j===2){
    const tuck=rest*ss(-.53,.926,sin(.912*t));
    head.position.y-=.079*tuck;
    const groom=idle*moment(2.6,13.1,1.32)*(.43+.57*(1-notice));
    if(groom>.004){
      head.rotation.x+=.72*groom;head.rotation.z+=.172*groom;
      head.position.y-=.078*groom;head.position.z+=.025*groom;
      lift(0,groom*(1.29+.119*sin(t*8)),.078*groom,-.127*groom);
      eye(.784*groom)
    }head.rotation.z+=.23*notice*idle*sin(t*.89);
    arms.forEach((a,i)=>{a.position.x*=1-tuck*.36;lift(i,tuck*.359)});
    if(active){
      const pass=cl((age-.27)/1.04,0,3);
      const x=-.373*cos(pass*PI),z=.512+.219*abs(sin(PI*pass));
      const r=pulse(1.31,.236)+pulse(3.39,.22),l=pulse(.27,.179)+pulse(2.35,.264);
      lift(0,.519*l,-.385*l);lift(1,.541*r,.38*r);
      prop.position.set(x,.148+.041*abs(sin(PI*pass)),z);
      fx[0].scale.setScalar(k);fx[0].rotation.set(z/.132,.19*age,-x/.136);
      fx[1].position.y=-prop.position.y+.009;fx[1].scale.set(.35*k,1,.317*k);
      head.rotation.x+=.69*k;head.rotation.y+=x*1.06*k;
      head.position.y-=.086*k;head.position.x+=x*.176*k;eye(.031,x*.125,-.145*k);
      c.tail.rotation.y+=.69*k;
      if(reward(.27)||reward(1.31)||reward(2.35)||reward(3.39))note(447,.13,.117,0,'triangle',136)
    }
 }else if(j===3){
    const curious=moment(.639,8.414,.997)*idle;
    head.rotation.z-=.284*curious;head.position.x+=.041*curious;
    head.position.z+=.05*curious;head.rotation.x+=.124*curious;
    if(active){
      for(const [i,p] of fx.entries()){
        const uv=starArc(max(0,age-i*.034));
        p.position.copy(uv);p.rotation.z=age*2.79;
        if(i)p.scale.setScalar(.017*(1-i/20)*k);else p.scale.setScalar(k)
      }
      const u=fx[0].position;
      head.rotation.y+=k*u.x*.863;head.rotation.x+=k*(.298-.97*(u.y-.668));
      head.rotation.z-=k*u.x*.259;
      lift(0,k*ss(-.19,-.483,u.x)*1.237,-.127*k);
      lift(1,k*ss(.19,.483,u.x)*1.237,.127*k);
      eye(.022,k*u.x*.217,k*(u.y-.714)*.225);
      if(reward(.51)||reward(1.74)||reward(3.06))note(1251,.546,.057,0,'sine',947)
    }
 }else{
    head.rotation.z+=.189*sin(1.611*t)*idle;
    c.tail.rotation.z+=.112*sin(2.37*t);
    c.mouth.visible=false;
    const reply=active?pulse(.86,.233)+pulse(1.696,.29)+pulse(2.829,.36):0;
    if(active){
      for(let i=0;i<3;i++){
        const at=[.713,1.471,2.533][i],t=age-at;
        if(reward(at))catVoice(c,0,[1.15,1.47,.923][i],[.491,.594,.829][i]);
        const q=fx[i],s=i%2?-1:1;
        q.position.set(s*(.253+t*.242),.809+t*.416,.427-t*.104);
        q.rotation.z=.166*s+.194*sin(6*t);
        q.scale.setScalar(ss(0,.123,t)*ss(1.35,.719,t)*1.04)
      }
      head.rotation.x-=.283*reply;head.rotation.z+=k*.217*sin(age*4.23);head.position.y+=.048*reply;
      eye(.341*reply);
      const open=ss(.026,.78,reply);
      c.mouth.visible=open>.01;c.mouth.scale.y=open;c.mouth.position.y=-.138*(1-open);
      c.mouth.position.z=(1-open)*.012;
      c.lick.visible=open>.23;c.lick.scale.set(.022*open,.01*open,.01*open);
      c.lick.position.set(0,-.14-.033*open,c.chinZ+.006-.011*open)
    }
 }
}


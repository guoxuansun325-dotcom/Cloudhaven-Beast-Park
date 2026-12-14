// 阿霁. The body is one deforming surface with a moving spine.
// Crests, four jointed paws, flame fins and pearl tassels follow local tangents.
function createLoong(){
 const root=new T.Group(),head=grp(root),n=36,rings=76,sea=0x297f7c,foam=0x97d4ca,flame=0xf4ac32,straw=0xffdf87,belly=0xffedcf;
 const skin=grid(n,rings,(u,v)=>[cos(u*TAU),sin(u*TAU),-v]),palette=[];
 const fringe=[],sides=[-1,1],tendrils=[];
 for(let j=0;j<=rings;j++)for(let i=0;i<n;i++){
    const a=TAU*i/n,t=j/rings;
    let shade=C(sea).lerp(C(foam),.43*(.51+.49*cos(12*a+PI*j))).lerp(C(0x154055),.31*ss(.67,1,sin(a)));
    if(sin(a)<-.39)shade=C(belly).lerp(C(0xe6a458),.42*abs(cos(j*PI*.5)));
    else if(sin(a)<-.217)shade=C(straw);
    else if((j+floor(i/2))%4===0)shade.lerp(C(0x99f3e1),.3);
    palette.push(...shade.toArray())
 }
 skin.setAttribute('color',new T.Float32BufferAttribute(palette,3));
 skin.setAttribute('cuticle',new T.Float32BufferAttribute(new Float32Array((rings+1)*n).fill(4),1));
 const trunk=obj(root,skin,specimenCoat);trunk.frustumCulled=false;
 const face=(x,y,z)=>C(0x7ac3b2).lerp(C(belly),ss(-.076,-.41,y+abs(x)*.07)).lerp(C(sea),ss(.22,.87,y));
 plump(head,0,.034,0,.416,.365,.384,sea,face);
 sectionSurface(head,[[.073,-.063,.214,.195],[.261,-.043,.25,.161],[.474,-.089,.231,.143],[.602,-.068,.206,.127],[.657,-.078,.061,.051]],'z',(x,y,z)=>C(foam).lerp(C(belly),ss(-.06,-.156,y)),32,32);
 plump(head,0,-.176,.378,.221,.101,.247,belly);
 for(let s of sides){
   coronet(head,s,.191,.253,-.103,.86,0xf5b945,true);
   ear(head,s,.32,.137,-.12,.106,.327,sea,0xffad7b,.976);
   ball(head,0x16413c,s*.127,.006,.574,.043,.026,.059);
   tube(head,0x482021,[[s*.169,-.142,.299,.012],[s*.226,-.14,.431,.011],[s*.171,-.15,.577,.007],[0,-.156,.628,.006]]);
   tube(head,0xf5d675,[[s*.106,.187,.328,.011],[s*.223,.226,.294,.029],[s*.348,.228,.186,.028],[s*.463,.323,.011,.001]]);
   for(let j=0;j<7;j++){
    let a=.58+j*.461;
    const m=[straw,belly,0xf8efe4,foam][j%4];
    tube(head,m,[[s*.27,.132-.071*j,.039,.049],[s*(.393+.063*sin(a)),.169-.056*j,-.112,.11],[s*.545,.046-.066*j,-.288,.079],[s*(.591-.011*j),.146-.056*j,-.628,.001]],9,12,.64);
    if(j<4)ball(head,straw,s*(.327+j*.014),-.028-j*.024,.219-.022*j,.018)
   }
   const whisker=grp(root,s*.192,-.078,.503);
   tube(whisker,0xffcd64,[[0,0,0,.015],[s*.236,-.054,.176,.016],[s*.517,.034,.059,.012],[s*.651,.001,-.246,.011],[s*.689,-.173,-.518,.009],[s*.783,-.167,-.799,.002]],7,29);
   fasten(whisker);tendrils.push([whisker,s])
 }
 for(let j=-3;j<=3;j++){
  tube(head,j%2?straw:flame,[[.048*j,.249,.103,.069],[.072*j,.381,-.131,.071],[.061*j,.329,-.354,.056],[.08*j,.488,-.553,.001]]);
  tube(head,belly,[[.043*j,-.23,.201,.041],[.033*j,-.352,.163,.046],[.055*j,-.433,-.03,.001]])
 }
 ball(head,0xffc24b,0,.24,.296,.061,.096,.042);
 ball(head,lit(0xf1ffff),0,.24,.326,.034,.064,.021);
 const eye=orchardEyes(head,'loong',.236,.051,.301,.084,0xd89d34,.586);
 for(let s of sides){
   for(let j=0;j<14;j++){
     const a=j*.21;
     tube(head,j%3===0?0xe9a948:belly,[[s*.241,.217-.022*j,.241,.026],[s*(.332+.07*sin(a)),.151-.027*j,.131,.034],[s*(.413+.07*sin(a)),.126-.026*j,-.308,.021],[s*(.38+.13*sin(a)),.261-.027*j,-.547-.099*cos(5*a),.001]],6,11,.63)
   }
 }
 const sewMane=riverWhiskers(head,'loong');
 bakeFauna(head,4);sewMane();head.add(eye.pair,eye.eyelid);
 const radius=v=>(.207+.038*cos(PI*v))*pow(max(.003,1-v),.615);
 for(let j=3;j<=rings;j+=3){
   const g=grp(root),v=j/rings,r=radius(v),R=1.14-v*.62;
   tube(g,j%2?flame:straw,[[0,r*.71,0,.066*R],[0,r+.091*R,-.067,.064*R],[0,r+.17*R,-.169,.029*R],[0,r+.216*R,-.153,.002]],7,6);
   for(let s of sides){
    for(let i=0;i<6;i++){
     const a=-.165+i*.289,x=s*r*cos(a),y=r*sin(a),q=ball(g,i===2?0xe4c06b:i%2?0x478e85:0x6eceb9,x,y,-i*.024,r*.127,r*.266,.104*R,loRound);q.rotation.z=a*s;
    }
    if(j===9||j===36){
      tube(g,sea,[[s*r*.57,0,0,.091],[s*.32,-.111,-.156,.073],[s*.369,-.313,-.139,.052],[s*.392,-.381,.057,.061]]);
      for(let i=-1;i<=1;i++)tube(g,straw,[[s*.394,-.369,.041,.034],[s*(.382+i*.054),-.423,.117,.026],[s*(.391+i*.061),-.478,.15,.001]],7,7)
    }
    if(j>68)for(let i=0;i<4;i++){
      let a=i*.72;
      tube(g,[foam,0x0ba192,flame,straw][i],[[0,0,.071,.03],[s*.121*cos(a),.144*sin(a),-.216,.087],[s*.187*cos(a),.254*sin(a)-.081,-.417,.066],[s*.253*cos(a),.251*sin(a)+.104,-.709,.001]],8,10)
    }
   }
   if(j>71){
     const tuft=curlBrush(g,395+j);
     for(let i=0;i<23;i++){
       const a=i*2.4;
       tuft.add([[0,0,0],[.128*cos(a),.122*sin(a),-.249],[.206*cos(a),.221*sin(a),-.466],[.263*cos(a),.191+.176*sin(a),-.72-.149*cos(i*13)]],.063,i%3?0xffefcf:0xf0bd72,14,1.94)
     }
     tuft.sew()
   }
   bakeFauna(g,4);fringe.push([j,g])
 }
 const chain=Array.from({length:rings+2},()=>V()),up=V(0,1,0),lateral=V(),vertical=V(),dir=V(),zAxis=V(0,0,1);
 function sway(t,call=0){
   const pos=skin.attributes.position,nor=skin.attributes.normal;
   for(let j=0;j<chain.length;j++){
     const v=j/rings,h=ss(0,.29,v),s=4.12*v;
     chain[j].set((.41+.281*v)*sin(8.3*v-2.56*t)*h+1.014*v*v*call,.318*sin(12.9*v-2.75*t)*h-.131*s-.27*h,-s)
   }
   for(let j=0;j<=rings;j++){
     const v=j/rings,P=chain[j],r=radius(v);
     dir.subVectors(chain[max(0,j-1)],chain[j+1]).normalize();
     lateral.crossVectors(up,dir).normalize();vertical.crossVectors(dir,lateral);
     for(let i=0;i<n;i++){
       const a=TAU*i/n,u=cos(a),w=sin(a),rr=r*(1+.032*cos(a*11+3.14*j));
       const x=u*lateral.x+w*vertical.x,y=u*lateral.y+w*vertical.y,z=u*lateral.z+w*vertical.z;
       pos.setXYZ(j*n+i,P.x+rr*x,P.y+rr*y,P.z+rr*z);
       nor.setXYZ(j*n+i,x,y,z)
     }
   }
   pos.needsUpdate=nor.needsUpdate=true;skin.boundingSphere=null;
   for(const [j,g] of fringe){
    g.position.copy(chain[j]);g.quaternion.setFromUnitVectors(zAxis,dir.subVectors(chain[j-1],chain[j+1]).normalize())
   }
   head.rotation.set(.061*sin(t*2)+.146*call*cos(t*5),.086*sin(t*1.2),.1*cos(t*2.1)+.171*call);
   for(const [o,s] of tendrils){
    o.position.set(s*.192,-.078,.503).applyQuaternion(head.quaternion);
    o.rotation.set(.19*sin(t*3+s),.173*s*sin(t*2),.139*cos(t*2))
   }
   eye.pair.scale.y=max(.026,1-gauss(((t%3.74)-3.18)*18))
 }
 sway(0);
 return {root,head,pose:sway,view:-.813}
}
const cloudWarden=createLoong();
const dragonEscort=grp(scene);
dragonEscort.add(cloudWarden.root);
let lastSummon=-100,ringAfterBoard=false;
function beckon(){
 if(mode!=='balloon')return;
 if(balloon.age<=3.26){ringAfterBoard=true;toast('升空后，阿霁会循着铃声来找你');return}
 if(now-lastSummon<6.24){lastSummon=max(lastSummon,now-1.4);balloon.pan=balloon.tilt=0;chime(1.223);return}
 lastSummon=now;balloon.pan=balloon.tilt=0;
 mark(loonIndex);chime(1.223);
 toast('阿霁循着铃声来了　·　它会在篮边停一会儿',2.37)
}
function boardForLoong(){
 turnLeaf();if(modal)closeModal();
 if(mode!=='balloon')liftOff();
 if(balloon.age>3.26)beckon();else{ringAfterBoard=true;toast('等气球升空，风铃会唤来阿霁',2.68)}
}
function escortFrame(t){
 const aboard=mode==='balloon',b=balloon;
 if(!aboard){ringAfterBoard=false;lastSummon=-100}
 if(aboard&&b.age>3.26&&ringAfterBoard){ringAfterBoard=false;beckon()}
 const host=aboard?gondola:flotilla[1].g;
 dragonEscort.visible=aboard?b.age>1.9:cam.position.distanceTo(host.position)<125;
 if(!dragonEscort.visible)return;
 const age=t-lastSummon,call=ss(0,1.36,age)*ss(8,6.24,age);
 const a=aboard?b.age*.597-3.1:t*.356,r=aboard?5.6:6.66;
 const approach=ss(1.9,3.77,b.age);
 const d=(cam.aspect<.78?2.93:2.21);
 let x=r*sin(a),y=aboard?.131+.79*sin(a*1.81)+4.76*(1-approach):4.15+1.61*sin(a*2.17),z=-r*cos(a);
 // Approach along the near arc, always outside the basket and its rigging.
 // Unwrap around the endpoint of each approach or departure, never halfway through a turn.
 const basis=a+(age<4?-age:8-age)*.597;
 const theta=(a-basis+wrap(basis))*(1-call)+.074*sin(2*t)*call;
 const orient=aboard&&call>0?(wrap(PI/2-basis)+basis-a)*(1-call)-.573*call:PI/2-a;
 if(aboard){
   const range=lerp(r,d,call);
   x=range*sin(theta);z=-range*cos(theta);
   y=lerp(y,cl(Math.tan(player.pitch)*d,-.74,.21)+.086*sin(3.29*t),call)
 }
 dragonEscort.position.set(x,y,z).applyQuaternion(host.quaternion).add(host.position);
 dragonEscort.rotation.set(-.12+.093*sin(t*1.87),host.rotation.y+orient,.14*cos(t*1.34),'YXZ');
 dragonEscort.scale.setScalar(aboard?lerp(1.017,.922,call):1.34);
 cloudWarden.pose(t,call)
}






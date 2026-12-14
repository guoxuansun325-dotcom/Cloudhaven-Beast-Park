// Cloud locks. Each guide describes an entire curl in joint-local coordinates.
// Elliptical cross-sections travel in a parallel-transport frame. The fur rows
// and the fine longitudinal sheen use the same coordinates even at a tight turn.
const combedCloud=batchM.clone();
combedCloud.customProgramCacheKey=()=>'cloud-lock-1';
combedCloud.onBeforeCompile=shader=>{
 shader.vertexShader=`
 attribute vec3 fibreDir;
 varying vec3 sweep;
 varying vec2 floss;
 `+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n floss=uv;sweep=normalMatrix*fibreDir;');
 shader.fragmentShader=`
 varying vec3 sweep;
 varying vec2 floss;
 `+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 n=normalize(normal),t=normalize(sweep+vec3(.00001)),v=normalize(vViewPosition);
  vec3 light=normalize(vec3(-.53,.83,.52));
  vec3 halfVec=normalize(v+light);
  float run=floss.y,across=floss.x;
  float width=fwidth(across);
  float wave=sin(4.*run+3.*across)+.29*sin(13.*run+across);
  float fibre=across+.305*wave+.081*sin(11.*run+1.733*across);
  float flake=.5+.5*sin(47.1*fibre+29.*run+4.*sin(fibre*3.+run*4.));
  
  float tight=1.-smoothstep(.068,.317,width);
  float threads=(flake-.5)*.183*tight+.112*sin(6.28318*fibre)+tight*(.133*sin(16.34*fibre+run*2.)+.102*cos(31.416*fibre-1.3*wave)+.044*cos(42.73*fibre+run*7.));
  float lum=dot(t,halfVec);
  float satin=pow(max(0.,1.-lum*lum),19.)*max(0.,dot(n,halfVec));
  float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
  vec3 albedo=clamp(diffuseColor.rgb,vec3(.003),vec3(1.2));
  float key=dot(n,light)*.5+.5;
  vec3 warm=vec3(.94,.715,.496),cold=vec3(1.,.976,.94);
  vec3 coat=mix(albedo*mix(warm,cold,key)*(.136+1.116*key*key),outgoingLight,.316);
  coat*=1.+threads*(1.-smoothstep(.31,.73,width));
  coat+=sqrt(albedo)*(.127*satin+.064*edge)*vec3(1.,.93,.81);
  coat=clamp(coat,vec3(.003),vec3(2.));
  outgoingLight=coat/(1.+.49*max(0.,max(coat.r,max(coat.g,coat.b))-.73));
  #include <opaque_fragment>`)
};
function cloudGroom(joint,seed=521,compact=false){
 const guide=[];
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function lock(knots,dye=0xfff1db,aspect=.92,roll=.58){
   const points=knots.map(q=>V(...q.slice(0,3)));
   const path=new T.CatmullRomCurve3(points,false,'centripetal');
   // Radius interpolated on the same knot intervals. Keep end curls narrow.
   const last=points.length-1,steps=last*(compact?low?2:3:low?3:6);
   const rows=[],phase=rand()*TAU,offset=rand()*6;
   let axis;
   for(let j=0;j<=steps;j++){
     const v=j/steps,f=v*last,l=min(last-1,floor(f)),u=f-l;
     const p=path.getPoint(v),d=path.getTangent(v);
     let w=lerp(knots[l][3],knots[l+1][3],u);
     const slope=(knots[min(l+1,last)][3]-knots[max(0,l-1)][3])*.5;
     const endSlope=(knots[min(l+2,last)][3]-knots[l][3])*.5;
     w+=(1-u)*u*((1-2*u)*(knots[l][3]-knots[l+1][3])+(1-u)*slope-u*endSlope);
     if(!axis)axis=abs(d.z)>.964?V(1,0,0):V(0,0,1);
     const x=V().crossVectors(axis,d).normalize(),y=V().crossVectors(d,x).normalize();axis=y;
     rows.push({p,d,x,y,w:max(.00045,w*(.023+.977*ss(0,.177,v))*(1-.219*ss(.694,1,v))),v})
   }
   guide.push({rows,aspect,roll,phase,offset,dye:C(dye),steps})
 }
 function sew(){
   if(!guide.length)return;
   const pos=[],norm=[],colors=[],index=[],coords=[],tangent=[];
   const bump=[],P=V(),N=V(),L=V(),M=V(),A=V();
   for(let h of guide){
    for(let j=2;j<h.rows.length;j+=4){
      const {p,w}=h.rows[j];
      bump.push([p.x,p.y,p.z,w*.914,h])
    }
   }
   for(let h of guide){
     const {rows,aspect,phase,offset,roll,dye,steps}=h;
     const maxR=rows.reduce((v,q)=>max(v,q.w),0);
     const around=compact?low?8:13:low?10:maxR>.062?24:16;
     const stride=around+1;
     const start=pos.length/3;
     for(let j=0;j<=steps;j++){
       const {p,x,y,d,w,v}=rows[j];
       const j0=rows[max(0,j-1)],j1=rows[min(steps,j+1)];
       const slope=cl((j1.w-j0.w)/max(.002,j0.p.distanceTo(j1.p)),-.83,.82);
       const env=bump.filter(([a,b,c,r,h2])=>h!==h2&&(a-p.x)**2+(b-p.y)**2+(c-p.z)**2<(r+w+.157)**2);
       const turn=v*roll+.038*sin(6*v+phase);
       for(let k=0;k<=around;k++){
         const u=k/around,a=TAU*u+turn;
         const groove=sin(5*u*TAU+phase+.258*v)+.46*sin(8*TAU*u+1.77*phase-v);
         const thick=w*(1+.043*groove);
         P.copy(p).addScaledVector(x,thick*cos(a)).addScaledVector(y,thick*aspect*sin(a));
         N.copy(x).multiplyScalar(cos(a)).addScaledVector(y,sin(a)/aspect).addScaledVector(d,-slope).normalize();
         let occlude=0;
         for(const [a,b,c,r] of env){
           L.set(a-P.x,b-P.y,c-P.z);
           const dot=N.dot(L);
           if(dot<-.024)continue;
           const len=L.length();
           occlude=max(occlude,ss(r+.122,r*.76,len)*(.38+.62*cl(dot/(len+.002))));
         }
         const rise=ss(0,.32,v);
         const level=(.473+.488*rise+.065*groove)*(.99-.728*occlude)*(1+.044*sin(offset));
         pos.push(P.x,P.y,P.z);norm.push(N.x,N.y,N.z);
         tangent.push(d.x,d.y,d.z);coords.push(u*(maxR>.065?19:11)+offset,v);
         colors.push(dye.r*level,dye.g*level*(.985-.057*occlude),dye.b*level*(.974-.14*occlude));
         const k0=start+j*stride+k;
         if(j&&k)index.push(k0-stride-1,k0-stride,k0-1,k0-1,k0-stride,k0)
       }
     }
     // Sparse surface filaments stay parallel to the parent lock, even at its tip.
     const count=compact?low?1:5:low?4:maxR>.065?29:15;
     for(let i=0;i<count;i++){
       const base=pos.length/3,a0=i*2.4+phase,shade=.67+.31*rand();
       const diameter=.00038+.0013*rand();
       const lift=.001+rand()**2*.022;
       for(let j=0;j<=steps;j++){
         const {p,x,y,d,w,v}=rows[j],a=a0+roll*v+.042*sin(9*v+phase+i);
         const distance=w+.94*lift*sin(PI*v)+(.004+lift*.56)*v*v+.003*sin(11*v+i);
         P.copy(p).addScaledVector(x,distance*cos(a)).addScaledVector(y,distance*aspect*sin(a));
         N.copy(x).multiplyScalar(cos(a)).addScaledVector(y,sin(a)).normalize();
         M.crossVectors(d,N).multiplyScalar(diameter*(1-v*v));
         for(const side of [-1,1]){
           A.copy(P).addScaledVector(M,side);pos.push(A.x,A.y,A.z);
           norm.push(N.x,N.y,N.z);tangent.push(d.x,d.y,d.z);
           colors.push(dye.r*shade,dye.g*shade,dye.b*shade);coords.push(offset+side*.02,v)
         }
         const id=base+j*2;if(j)index.push(id-2,id-1,id,id,id-1,id+1)
       }
     }
   }
   const g=new T.BufferGeometry();g.setIndex(index);
   for(let [k,a] of [['position',pos],['normal',norm],['color',colors],['fibreDir',tangent],['uv',coords]])g.setAttribute(k,new T.Float32BufferAttribute(a,k==='uv'?2:3));
   obj(joint,g,combedCloud)
 }
 return {lock,sew}
}

function oracleEyes(head){
 const pair=new T.Group(),eyelid=new T.Group();
 pair.position.y=eyelid.position.y=.024;
 eyeGroups.set(head,{pair,eyelid});
 const glass=vitreous.clone();
 glass.uniforms.tint.value.set(0xc48333);
 glass.fragmentShader=glass.fragmentShader
   .replace('vec2 uv=lensPoint.xy;','vec2 uv=lensPoint.xy*vec2(1.122,.965);')
    .replace('1.79*pow(shine,206.)','1.13*pow(shine,354.)') .replace('1.-smoothstep(.78,.942,r)','1.-smoothstep(.834,.982,r)').replace('tint*.12*caustic','tint*.283*caustic').replace('uv.y,0.,1.),1.6','uv.y,0.,1.),1.295').replace('(.542,.632','(.594,.672').replace('.12+.86*pow','.16+.71*pow')
   .replace('vec3(.0025,.0019,.003)','vec3(.014,.006,.002)');
 const lenses=[];
 for(let s of [-1,1]){
   const globe=grp(pair,.174*s,0,.288),shut=grp(eyelid,.174*s,0,.288);
   globe.rotation.y=shut.rotation.y=.531*s;
   globe.rotation.z=shut.rotation.z=.216*s;
   const boundary=(u,v)=>{
     const x=cos(TAU*u),y=sin(TAU*u);
     return [v*x*(1+.105*x*x),v*y*(.958+.081*y-.207*x*x),.449*(1-v*v)**.736]
   };
   const eye=grid(64,32,boundary,true,true);
   const lens=obj(globe,eye,glass,0,0,0,.066,.066,.068);
   for(let side of [1,-1]){
     const lip=Array.from({length:24},(_,i)=>{
       const u=i/23,[x,y]=boundary(side*u*.5,1),q=sin(PI*u);
       return [s*.066*x,.066*y,.004+.004*q,(side>0?.008:.004)*(.36+.66*q)]
     });
     tube(globe,side>0?0x663919:0xb46a2e,lip,7,25);
     tube(globe,side>0?0xb27331:0xf2be67,lip.map(([x,y,z,r])=>[x*1.056,y*1.103,z-.004,r*.916]),6,25)
   }
   tube(globe,0x602c10,[[.041*s,.048,.006,.007],[.069*s,.029,.009,.008],[.085*s,.035,.002,.005],[.099*s,.053,-.008,.001]],7,16);
   tube(shut,0x522614,[[-.078*s,.006,.01,.002],[0,-.022,.019,.007],[.075*s,.009,.008,.003]],7,17);
   globe.remove(lens);
   lens.position.copy(globe.position);lens.rotation.copy(globe.rotation);lenses.push(lens)
 }
 merge(pair);merge(eyelid);pair.add(...lenses);eyelid.visible=false;
 return {pair,eyelid}
}

function whiteMuzzle(head){
 // Profile of the forehead, eye sockets, muzzle and jaw in one closed skin.
 const section=[
  [-.239,.187,.009,.007],[-.219,.18,.104,.162],[-.165,.137,.212,.256],
  [-.082,.064,.297,.291],[.023,.002,.333,.336],[.129,-.012,.351,.347],
  [.224,-.028,.304,.295],[.309,-.037,.211,.219],[.356,-.046,.017,.018]
 ];
 const face=sectionSurface(head,section,'y',(x,y,z)=>{
   const a=abs(x),forward=ss(.096,.254,z);
   const socket=gauss((a-.174)/.099)*gauss((y-.022-.151*(a-.174))/.086)*forward;
   const line=gauss((a-.095)/.061)*gauss((y+.146)/.047)*forward;
   return C(0xf9ead4).lerp(C(0xc9936d),ss(-.096,-.215,y)*.64)
     .lerp(C(0x87431c),1.12*socket).lerp(C(0xf2a790),line*.23)
     .multiplyScalar(.838+ss(-.17,.035,y)*.106+.037*cos(19*x+28*y)-.376*ss(.209,.35,a)-.292*ss(.161,.289,y)-.21*gauss((y+.163)/.063)*ss(.099,.225,a)-.19*ss(.279,.418,z)*gauss((y+.164)/.018))
 },112,88,(x,y,z)=>{
   const a=abs(x),forward=ss(.076,.24,z);
   const snout=.113*gauss(x/.141)*gauss((y+.094)/.088);
   const cheek=.048*gauss((a-.107)/.081)*gauss((y+.117)/.068);
   const eyebrow=.021*gauss((a-.171)/.105)*gauss((y-.115)/.042);
   const socket=.027*gauss((a-.173)/.065)*gauss((y-.026)/.062);
   return [x,y,z+forward*(snout+cheek+eyebrow-socket)]
 });
 combCoat(face,low?3011:9358,.012,270,-.76,true);
 // Conform the mouth, brows and gold scrolls to the actual cheek.
 const skinAt=(x,y)=>{
   const a=face.geometry.attributes.position;
   let row=0;
   while(row<87&&a.getY((row+1)*112)<y)row++;
   function plane(row){
     const first=row*112;
     let n=first;while(n<first+27&&a.getX(n+1)>abs(x))n++;
     return lerp(a.getZ(n),a.getZ(n+1),cl((a.getX(n)-abs(x))/max(.000001,a.getX(n)-a.getX(n+1))))
   }
   return lerp(plane(row),plane(row+1),cl((y-a.getY(row*112))/(a.getY((row+1)*112)-a.getY(row*112))))
 };
 const gilt=(o,c,marks,a,b)=>{
   const path=new T.CatmullRomCurve3(marks.map(([x,y,z,w])=>V(x,y,w)));
   const paint=Array.from({length:32},(_,i)=>{
     const p=path.getPoint(i/31);
     return [p.x,p.y,skinAt(p.x,p.y)+.004,p.z]
   });
   return finishAs(tube(o,c,paint,a,b*2),c===0x8b4f35||c===0x914731?5:4)
 };
 const nose=grid(52,25,(u,v)=>{
    const t=PI*(v-.5),x=cos(t)*sin(TAU*u),y=sin(t);
    return [.065*x*(1+.239*y),-.089+.039*y+.013*x*x,.477+.03*cos(t)*cos(TAU*u)-.005*y]
 });
 finishAs(obj(head,nose,0xe89e80),5);
 for(const s of [-1,1]){
   const pit=ball(head,0x863627,.037*s,-.086,.501,.014,.0053,.0045);
   pit.rotation.z=s*.419;
   gilt(head,0x8b4f35,[[0,-.161,.45,.004],[.054*s,-.168,.428,.003],[.097*s,-.159,.403,.003],[.132*s,-.137,.379,.004],[.135*s,-.146,.372,.001]],8,20);
   gilt(head,0xbe8234,[[s*.074,.118,.327,.002],[s*.136,.165,.304,.011],[s*.196,.176,.237,.005],[s*.232,.158,.197,.001]],7,16);
   gilt(head,0xc58831,[[s*.219,.113,.227,.002],[s*.233,.097,.205,.008],[s*.262,.119,.18,.01],[s*.253,.168,.19,.001]],7,17);
   gilt(head,0xde9b3a,[[s*.153,-.066,.276,.003],[s*.211,-.074,.234,.011],[s*.224,-.102,.193,.008],[s*.199,-.109,.214,.008],[s*.198,-.093,.233,.002]],7,19);
   gilt(head,0xd59838,[[s*.193,-.064,.255,.004],[s*.242,-.029,.219,.006],[s*.265,.013,.173,.009],[s*.292,.05,.133,.002]],7,18);
   for(let j=0;j<3;j++){
      const x=s*(.258+.011*j),y=-.044+j*.019;
      gilt(head,0xd99c3a,[[x-.014*s,y-.012,0,.003],[x,y,0,.009],[x+.017*s,y+.022,0,.001]],7,12)
   }
   gilt(head,0xb5762f,[[s*.096,.142,0,.002],[s*.119,.168,0,.006],[s*.128,.149,0,.003]],6,13)
 }
 gilt(head,0xa57957,[[0,-.126,.491,.002],[0,-.144,.466,.002],[0,-.158,.45,.003]],7,10);
 for(let s of [-1,1]){
   gilt(head,0xe5a031,[[0,.088,.343,.006],[.028*s,.125,.34,.008],[.062*s,.144,.329,.009],[.109*s,.179,.313,.001]],8,14)
 }
 return oracleEyes(head)
}
function oracleCrown(head,s){
 const pigments=[];
 const ear=grid(64,33,(u,v)=>{
    let a=TAU*u,x=cos(a),y=sin(a);
    let width=.147+.035*y;
    const rim=ss(.63,.98,v);
    const color=C(0xaf6343).lerp(C(0xedb28b),ss(.15,.84,v)).lerp(C(0xffebc7),rim);
    color.multiplyScalar(.803+.159*y+.087*cos(6*a+v));
    pigments.push(...color.toArray());
    return [s*(.407+x*v*width),.164+.091*v*y*(1-.392*x*v)+.054*x*v,.072+.069*v*v-.036*x*v+.02*sin(3*a)*v]
 },true,s>0);
 ear.setAttribute('color',new T.Float32BufferAttribute(pigments,3));
 finishAs(obj(head,ear,0xffffff),1);
 for(let kind=0;kind<2;kind++){
   const radius=kind?.053:.073,front=kind?.2:.104;
   const rings=Array.from({length:74},(_,j)=>{
     const t=j/73,w=radius*(1-t)**.74*(1+.132*sin(PI*t)+.058*cos(64*t+3*t*t));
     return [s*((kind?.15:.16)+.057*sin(3.36*t)+(kind?.055:.079)*t),.222+(kind?.228:.479)*t,
      front-(kind?.084:.207)*t+.032*sin(t*TAU),w+.002]
   });
   const horn=tube(head,0xdca048,rings,22,73);
   const shades=[],uv=horn.geometry.attributes.uv;
   for(let i=0;i<uv.count;i++){
      let u=uv.getX(i),h=uv.getY(i);
      const tint=C(0x814412).lerp(C(0xf9bc50),.25+.433*h+.202*sin(TAU*5*u+4*h)).lerp(C(0xffeda8),ss(.82,1,h)*.61);
      tint.multiplyScalar(.764+.247*cos(64*h+3*h*h)+.099*sin(87*u+23*h)+.079*sin(168*u-11*h));
      shades.push(...tint.toArray())
   }
   horn.material=batchM;horn.geometry.setAttribute('color',new T.Float32BufferAttribute(shades,3));finishAs(horn,4);
 }
}

function skyScrolls(head){
 const {lock,sew}=cloudGroom(head,1906);
 const pearl=0xfff1d9,moon=0xfff6e6,cream=0xf4d7b9,sugar=0xffe6c6;
 for(const s of [-1,1]){
   const wave=(pts,c=pearl,roll=.6)=>lock(pts.map(([x,y,z,w])=>[s*x,y,z,w]),c,.94,roll*s);
   // Swept crown with a long backward hook. The upper three levels leave
   // a clean wedge for the ear between the temple and the large cheek lock.
   for(let j=0;j<4;j++){
     const h=.378-.108*j,z=-.174-.065*j,x=.271+.041*j+.019*cos(j*2.41+s);
     wave([[.078,h-.13,z+.141,.116],[x-.125,h-.008,z+.085,.133],[x-.043,h+.017,z,.117],
      [x+.074,h-.014,z-.048,.091],[x+.127,h+.006,z-.09,.066],[x+.157,h+.066,z-.125,.036],
      [x+.156,h+.112,z-.146,.013],[x+.122,h+.145,z-.149,.0009]],j%2?pearl:moon,.76)
   }
   for(let j=0;j<3;j++){
      const h=-.049-.13*j,z=-.169-.083*j,x=.388-j*.023;
      wave([[.11,h+.093,z-.05,.101],[x-.13,h+.046,z+.12,.138],[x,h+.017,z+.07,.13],
       [x+.063,h-.072,z,.092],[x+.099,h-.121,z-.091,.062],[x+.156,h-.107,z-.177,.031],[x+.181,h-.063,z-.204,.002]],j%2?cream:pearl)
   }
   wave([[.212,.077,-.162,.094],[.341,.042,-.01,.13],[.421,-.023,.01,.103],[.482,-.096,-.01,.073],[.554,-.113,-.077,.04],[.601,-.069,-.131,.021],[.583,-.024,-.144,.002]],pearl);
   wave([[.189,-.069,.086,.046],[.323,-.059,.112,.056],[.414,-.013,.086,.076],[.49,-.034,.058,.058],[.533,-.104,.022,.044],[.578,-.12,-.028,.023],[.593,-.085,-.061,.002]],moon);
   wave([[.195,-.084,.027,.021],[.281,-.093,.163,.049],[.302,-.067,.186,.043],[.338,-.065,.193,.022],[.356,-.027,.169,.017],[.339,-.019,.168,.002]],pearl);
   wave([[.236,.148,.022,.042],[.328,.202,.095,.046],[.392,.226,.119,.025],[.464,.235,.098,.015],[.554,.23,.076,.001]],moon);
   wave([[.251,-.162,.017,.031],[.351,-.122,.079,.046],[.418,-.095,.079,.035],[.471,-.126,.073,.018],[.47,-.163,.063,.003]],sugar);
   wave([[.241,.049,.074,.06],[.312,.063,.108,.044],[.355,.073,.096,.026],[.402,.051,.088,.006]],pearl);
   // Spiral curl at the cheekbone, then two staggered mandibular locks.
   wave([[.263,-.09,.048,.061],[.333,-.071,.106,.056],[.406,-.044,.123,.046],[.411,-.007,.136,.031],[.378,.013,.146,.024],[.351,-.012,.16,.016],[.364,-.033,.17,.009],[.382,-.027,.17,.001]],moon);
   for(let j=0;j<3;j++){
     const x=.294-.043*j,y=-.087-.056*j,z=.079+.052*j;
     wave([[x-.103,y+.022,z-.062,.083],[x-.006,y+.028,z,.087],[x+.091,y-.026,z+.009,.084],
       [x+.098,y-.117,z-.011,.068],[x+.146,y-.184,z-.05,.052],[x+.208,y-.185,z-.093,.032],
       [x+.226,y-.139,z-.107,.019],[x+.211,y-.108,z-.101,.008],[x+.19,y-.121,z-.094,.0007]],j===1?cream:pearl)
   }
   for(let j=0;j<3;j++){
     const x=.089+.062*j,z=.225-.037*j+.013*s,len=(j===0?.225:j===1?.208:.17)+.018*s*cos(j*4);
     wave([[x,-.136,z,.062],[x+.012,-.193,z+.005,.073],[x-.027,-.183-len*.356,z+.031,.074],
       [x-.039,-.173-len*.607,z+.04,.058],[x+.018,-.172-len*.854,z+.048,.039],[x+.078,-.181-len*.858,z+.047,.027],
       [x+.106,-.134-len*.844,z+.048,.014],[x+.083,-.108-len*.816,z+.054,.007],[x+.064,-.131-len*.813,z+.061,.001]],j===1?pearl:j===2?cream:moon)
   }
   wave([[.006,.263,-.158,.096],[.087,.361,-.111,.121],[.102,.436,-.012,.089],[.072,.476,.058,.061],[.077,.526,.057,.033],[.126,.554,.032,.001]],pearl)
 }
 lock([[0,-.119,.128,.101],[-.034,-.231,.166,.111],[.004,-.312,.217,.095],[.044,-.396,.24,.074],[.019,-.478,.214,.047],[-.04,-.507,.186,.027],[-.079,-.474,.167,.015],[-.06,-.443,.17,.001]],cream);
 lock([[-.082,.329,.026,.071],[-.075,.398,.135,.084],[-.012,.386,.207,.076],[.028,.326,.271,.068],[-.038,.25,.325,.065],[-.036,.19,.343,.039],[.014,.151,.341,.021],[.039,.167,.348,.003]],moon);
 lock([[.069,.334,.126,.067],[.103,.357,.207,.056],[.101,.297,.262,.05],[.072,.238,.298,.033],[.021,.228,.331,.019],[.013,.255,.335,.011],[.044,.266,.333,.001]],pearl);
 lock([[-.114,.316,.196,.058],[-.149,.268,.239,.05],[-.137,.219,.271,.037],[-.086,.185,.31,.016],[-.057,.192,.331,.002]],cream);
 lock([[.038,.372,.158,.041],[.047,.39,.223,.038],[.065,.335,.264,.034],[.038,.298,.308,.026],[-.018,.279,.351,.019],[-.045,.252,.382,.014],[-.032,.226,.391,.003]],cream);
 return sew
}
function oracleBody(body,head,tail,feet,after){
 const white=0xecd7bd;
 const skin=sectionSurface(body,[[-.696,.51,.023,.011],[-.624,.54,.247,.269],[-.399,.587,.364,.349],[-.097,.604,.355,.316],[.21,.584,.339,.336],[.441,.662,.322,.35],[.575,.785,.283,.246],[.724,.797,.015,.043]],'z',(x,y,z)=>C(white).lerp(C(0xb6987f),ss(.59,.25,y)*.853),52,40);
 combCoat(skin,low?4138:11282,.049,133,-.52);
 
 for(const s of [-1,1]){
  const a=skin.geometry.attributes.position;
  // Gold scroll conforms to the flank along the local body sections.
  const point=(y,z,w)=>{
   let r=0;
   while(r<39&&a.getZ(52*(r+1))<z)r++;
   const x=j=>{
     const h=(a.getY(j+13)-a.getY(j+39))*.5;
     return a.getX(j)*sqrt(max(0,1-((y-a.getY(j))/h)**2))
   };
   const b=52*r,k=cl((z-a.getZ(b))/(a.getZ(b+52)-a.getZ(b)));
   return [s*(lerp(x(b),x(b+52),k)+.017),y,z,w]
  };
  const gild=(marks)=>{
    const path=new T.CatmullRomCurve3(marks.map(m=>V(...m)));
    finishAs(tube(body,0xd59334,Array.from({length:37},(_,i)=>point(...path.getPoint(i/36).toArray())),7,40),4)
  };
  gild([[.676,-.104,.002],[.721,-.21,.009],[.662,-.287,.014],[.558,-.353,.019],[.556,-.465,.017],[.659,-.488,.012],[.687,-.393,.009],[.627,-.373,.007],[.613,-.41,.002]]);
  gild([[.849,-.154,.002],[.872,-.259,.011],[.863,-.402,.018],[.779,-.5,.011],[.691,-.584,.003]]);
  gild([[.858,-.228,.003],[.819,-.262,.014],[.845,-.302,.004]]);
  for(const back of [true,false]){
   const leg=feet(s,.218,.58,back?-.416:.351);
   const calf=sectionSurface(leg,[[-.512,.054,.074,.067],[-.469,.036,.132,.143],[-.367,0,.121,.127],[-.26,-.016,.12,.113],[-.134,back?.022:-.009,.142,.156],[.046,0,.172,.176],[.177,0,.101,.102],[.209,0,.016,.016]],'y',(x,y,z)=>C(white).multiplyScalar(.602+.23*sin(-8*y)),34,27);
   combCoat(calf,low?1782:4374,.062,732);
   for(let toe of [-1,1]){
     const hoof=sectionSurface(leg,[[-.58,.091,.061,.115],[-.556,.085,.068,.117],[-.481,.069,.056,.077],[-.453,.049,.041,.055]],'y',(x,y,z)=>C(0x674128).lerp(C(0xac7540),ss(-.561,-.497,y)*.62),24,15);
     hoof.position.x=toe*.053;hoof.rotation.y=toe*.094;finishAs(hoof,4)
   }
   const tuft=cloudGroom(leg,4412);
   for(let j=0;j<13;j++){
     const a=TAU*j/13,x=cos(a),z=sin(a),h=.061*sin(a*5);
     tuft.lock([[x*.066,-.203+.3*h,.004+z*.064,.032],[x*.116,-.326+.63*h,.019+z*.106,.048],[x*.111,-.409+.517*h,.039+z*.12,.039],[x*.131+.026*z,-.48+.36*h,.052+z*.129,.027],[x*.153+.05*z,-.493+h*.33,.06+z*.144,.001]],j%2?0xffefd8:0xf4ddc2,1,.33)
   }
   after.push(tuft.sew);
  }
 }
 tail.position.set(0,.768,-.526);
 const stem=tube(tail,0xf6e1c9,[[0,0,0,.052],[.217,.103,-.156,.05],[.389,.029,-.272,.041],[.497,-.154,-.332,.026],[.54,-.231,-.38,.037]],18,32);
 combCoat(stem,1310,.036,54);
 const fan=cloudGroom(tail,876);
 for(let i=0;i<10;i++){
   const angle=i*2.4,y=cos(angle)*.106,z=sin(angle)*.109;
   fan.lock([[.505,-.161,-.323,.012],[.539,-.244+.55*y,-.38+.55*z,.057],[.642,-.324+y,-.425+z,.062],[.72,-.374+y*.767,-.47+z*.814,.054],[.785,-.47+y*.7,-.48+.61*z,.029],[.743+y*.4,-.573+y,-.521+z*.65,.001]],i%2?0xffefd8:0xf3d6b6)
 }
 after.push(fan.sew);
}

function sunTresses(head){
 const {lock,sew}=cloudGroom(head,415,true);
 // Flame-shaped locks, their tips point into the ring of light.
 for(let j=0;j<2;j++)for(let i=0;i<21;i++){
   const a=TAU*(i+.46*j+.129*sin(i*172))/21,x=cos(a),y=sin(a);
   const d=.45+.088*(1-j)+.048*sin(i*39.8+3*j),sign=x>0?1:-1;
   const hue=[0xe2a04f,0xc87836,0xe39945,0xb66631,0xe7943f][(i+2*j)%5];
   const pts=[[.223,0,.061],[.304,.021,.083],[.361,.016,.068],[d*.884,-.021,.048],[d,.021,.023],[d+.032,.101,.001]];
   lock(pts.map(([l,q,w],idx)=>{
     const t=idx/5;
     const bend=sign*q*(.743+.187*cos(i*2.1))+.045*sin(6*t+a*4.65)*t;
     return [x*l-y*bend,(y*l+x*bend)*(1-.126*max(0,-y))-.06*t*t+.053*max(0,y),.093-.144*(1-j)-.083*t*t+.069*sin(PI*t)+.018*cos(i+3*t),w]
   }),hue,1,.814)
 }
 for(let j=-3;j<=3;j++){
   const x=j*.055,y=.04*cos(j*2);
   lock([[x,.204,.175,.056],[x-.024,.298,.179,.062],[x+.004,.376,.156,.052],[x+.041,.439+y,.097,.039],[x+.052,.466+y,-.028,.021],[x+.03,.492+y,-.069,.001]],j%2?0xffb652:0xe58a32)
 }
 return sew
}
function riverWhiskers(head,k){
 const {lock,sew}=cloudGroom(head,526,true),lion=k==='sunlion',ice=k==='ibex',long=k==='loong';
 if(!lion&&!ice){
   for(let side of [-1,1])for(let j=0;j<7;j++){
     const h=.184-.064*j,y=.175*cos(17*j),d=(long?.854:.562)+.055*sin(12*j),m=(long?1.31:.981)+.052*cos(j*21);
     lock([[.18*m*side,h,.096,.047],[.293*m*side,h-.037,.069,.081],[.351*m*side,h+.016,.009,.067],
       [.391*m*side,h+.073+y*.25,-d*.41,.063],[.429*m*side,h+.035+y*.55,-d*.67,.041],[.452*m*side,h+.086+y*.78,-d*.84,.02],[.44*m*side,h+.175+y*.73,-d,.001]],j%4?0xfff0d7:0xf6cf89,1,.361)
   }
 }
 for(let j=-5;j<=5;j++){
   const x=j*(lion?.053:.036),l=(lion?.221:long?.34:ice?.384:.408)-.024*abs(j)+.047*cos(j*23),bend=.039*sin(j*4.11),z=.165+.021*sin(j*8);
   const dye=lion?j%3?0xd38235:0xe8a140:ice?j%2?0xf3fcff:0xc7e4f7:j%2?0xffefd8:0xf6dcb1;
   lock([[x*.72,-.148,.081,.078],[x*.92,-.234,z,.073],[x-.03,-.192-.38*l,z+.045,.058],[x+.016,-.173-.72*l,z-.022,.044],[x*1.11+bend,-.15-l,z-.082,.021],[x*1.26+.043,-.177-l,z-.116,.001]],dye,1,1.01)
 }
 return sew
}
function woolLoops(body,head,H,afterSkin){
 for(let cap of [false,true]){
   const {lock,sew}=cloudGroom(cap?head:body,cap?1059:323,true);
   const n=cap?13:71;
   if(cap)ball(head,0xf7dcbb,0,.269,.02,.225,.111,.221);
   for(let j=0;j<n;j++){
     const a=j*2.4,b=cap?.18+.62*j/n:2*(j+.5)/n-1,q=sqrt(1-b*b);
     const radial=cap?V(q*cos(a),b,q*sin(a)):V(q*cos(a),q*sin(a),b);
     const center=cap?V(radial.x*.184,.211+radial.y*.076,radial.z*.178):V(radial.x*.364,H+radial.y*.349+.081,radial.z*.667);
     const U=V().crossVectors(radial,V(0,0,1)).normalize(),W=V().crossVectors(radial,U).normalize();
     const radius=(cap?.095:.151)*(1+.146*sin(j*7));
     if(!cap)ball(body,0xeacda2,...center.toArray(),radius*.91,radius*.91,radius*.91,loRound);
     const line=Array.from({length:10},(_,k)=>{
       const t=k/9,phi=t*(7.71+.61*cos(a*47))+j*18.169,R=radius*(.79-.61*t);
       const p=center.clone().addScaledVector(radial,radius*(.2+1.16*sin(t*1.674))).addScaledVector(U,R*cos(phi)).addScaledVector(W,R*sin(phi));
       return [...p.toArray(),radius*(.43+.11*sin(PI*t))*(1-.988*ss(.5,1,t))]
     });
     lock(line,j%3?0xffebce:0xf5dbb6,1,.74)
   }
   afterSkin.push(sew)
 }
}

// Local model space is in metres. A shared surface describes the cheek, eye socket,
// nose bridge, whisker roots and fur. All of them follow the animated skull.
// Each kitten has a skull profile with its own muzzle, forehead and eyelid curves.
function kittenSkull(index){
const [faceRX,faceRY,eyeX,eyeW,eyeRise,lidHeight,cheekMass,taper,bridge]=[
 [.337,.31,.13,.068,.009,.838,.048,.052,.032],
 [.348,.311,.132,.072,.005,.931,.064,.069,.004],
 [.367,.315,.134,.075,-.001,1.032,.065,-.029,-.009],
 [.355,.315,.134,.0718,.001,.977,.098,-.038,0],
 [.294,.309,.118,.069,.014,.827,.022,.232,.026]
][index],faceY=.028,eyeY=.0175;
function kittenSection(y){
 const t=(y-faceY)/faceRY,l=sqrt(max(0,1-t*t));
 return [faceRX*l*(1+taper*t+cheekMass*gauss((t+.328)/.51)),.308*l*(1+.044*t)]
}
function faceDepth(x,y,base){
 const u=abs(x);
 const nose=.023*gauss(u/.059)*gauss((y+.043)/.107)+bridge*gauss(u/(index===0?.148:.096))*gauss((y+.087)/.134);
 const muzzle=index===0?.063*exp(-pow(u/.139,4)-pow((y+.114)/.074,4)):.058*gauss((u-.061)/.092)*gauss((y+.111)/.069);
 const chin=.052*gauss(x/.124)*gauss((y+.183)/.081);
 const orbital=gauss((u-eyeX)/.088)*gauss((y-eyeY)/.076);
 const brow=.015*gauss((u-.127)/.097)*gauss((y-.102)/.049);
 const cheek=.021*gauss((u-.211)/.086)*gauss((y+.085)/.083);
 return .004+base+ss(-.002,.147,base)*(nose+muzzle+chin+cheek+brow-.009*orbital)
}
function kittenZ(x,y){
 const [w,d]=kittenSection(y);
 return faceDepth(x,y,d*sqrt(max(0,1-(x/max(.00001,w))**2)))
}
function kittenNormal(x,y){
 return V(kittenZ(x-.001,y)-kittenZ(x+.001,y),kittenZ(x,y-.001)-kittenZ(x,y+.001),.002).normalize()
}
// Curved apertures. The two lid margins move over the cornea and meet in an arc.
// The iris and pupil remain round in iris space even on the last frame of a blink.
function glassEye(parent,s,iris){
 const shut=[],xy=[],sleep=[],g=grid(56,24,(u,v)=>{
   const a=sin((u-.5)*PI),k=sqrt(max(0,1-a*a));
   const X=eyeX+eyeW*a;
   const corner=eyeRise*a-.0011*pow(abs(a),3);
   const upper=.0652*lidHeight*pow(k,index===4?1.21:.95)*(1-.036*a);
   const lower=-.0567*lidHeight*pow(k,index===4?1.16:.973);
   const Y=eyeY+corner+lerp(lower,upper,v);
   const lid=eyeY-.011+corner*.47+.019*k*k+lerp(-.0023,.0023,v)*k;
   const z=(h,dist)=>kittenZ(X,h)+.0035+.0141*max(0,1-a*a-dist*dist);
   const irisCoords=h=>[s*a,(h-eyeY)/eyeW];
   xy.push(...irisCoords(Y));sleep.push(...irisCoords(lid));
   shut.push(s*X,lid,z(lid,.615));
   return [s*X,Y,z(Y,(Y-eyeY)/.061)]
 },false);
 for(const [name,data,n] of [['closed',shut,3],['q',xy,2],['qClosed',sleep,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n));
 const m=new T.ShaderMaterial({side:T.DoubleSide,
 uniforms:{iris:{value:C(iris)},closure:{value:0},look:{value:new T.Vector2()},signX:{value:s},shade:{value:1},dilation:{value:0},slender:{value:[.35,.18,.048,.11,.4][index]}},
 vertexShader:`
 attribute vec3 closed;attribute vec2 q,qClosed;
 varying vec2 p,patchUV;varying vec3 sight;
 uniform float closure;
 void main(){
   vec3 surface=mix(position,closed,closure);
   p=mix(q,qClosed,closure);patchUV=uv;
   vec3 view=cameraPosition-(modelMatrix*vec4(surface,1.)).xyz;
   sight=normalize(view*mat3(modelMatrix));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(surface,1.);
 }`,
 fragmentShader:`
 uniform vec3 iris;uniform float closure,signX,shade,dilation,slender;
 uniform vec2 look;
 varying vec2 p,patchUV;varying vec3 sight;
 float spot(vec2 uv,vec2 at,vec2 halfSize){
    vec2 f=(uv-at)/halfSize;return dot(f,f);
 }
 void main(){
   vec2 local=p-look+vec2(signX*.052,.0)+.022*sight.xy;
   float r=length(local),a=atan(local.y,local.x);
   float v=patchUV.y,t=patchUV.x;
   float rim=min(min(v,1.-v),min(t,1.-t)*1.65);
   float radial=sin(91.*a+2.6*sin(17.*a+3.*r)+r*11.)*.063+sin(184.*a-4.*r)*.059+sin(a*42.-3.*r)*.097;
   float fibre=radial+sin(257.*a+43.*r)*.03;
   vec3 limbus=vec3(.016,.009,.011);
   float tension=slender*smoothstep(.46,1.,shade)*(1.-clamp(dilation*5.,0.,.6));
   float pupil=length(local*vec2(1.018+tension,.958-.23*tension));
   float size=.646+dilation;
   float lower=1.-smoothstep(-.63,.57,local.y);
   vec3 base=mix(iris,vec3(.88,.76,.49),.079+.064*lower);
   vec3 col=base*(.166+.539*lower+fibre*.765)*(.94+.063*sin(57.*r+3.*radial));
   col=mix(col,limbus,smoothstep(.788,.949,r+fibre*.059));
   col=mix(vec3(.006,.0038,.008)+vec3(.012,.008,.008)*smoothstep(.17,.65,r),col,smoothstep(size-.016,size+.018,pupil));
   col*=.58+.42*smoothstep(.06,.57,1.-v);
   col=mix(limbus,col,smoothstep(.025,.091,rim));
   // A small, soft sky reflection over the upper hemisphere, and two coherent
   // glints from the same sun. Both eyes move in the same head coordinate system.
   vec2 uv=p-.18*sight.xy;
   float sky=smoothstep(.052,.421,uv.y+.138*uv.x-.269*uv.x*uv.x);
   float key=spot(uv,vec2(-.26,.291+.104*slender),vec2(.102-.051*slender,.098));
   float mini=spot(uv,vec2(-.048,.377),vec2(.043,.046));
   float bounce=spot(uv,vec2(.307,-.313),vec2(.069,.046));
   float softbox=spot(uv,vec2(-.161,.287),vec2(.471,.228));
   float vis=smoothstep(.043,.139,rim);
   vec3 film=vec3(.023,.036,.054)*sky+vec3(.037,.055,.086)*exp(-softbox*1.61);
   film+=vec3(1.52,1.46,1.33)*(1.-smoothstep(.58,1.04,key))+vec3(.86,.89,1.)*(1.-smoothstep(.48,1.2,mini))+vec3(.111,.127,.139)*exp(-bounce);
   col+=film*vis;
   col=mix(col,vec3(.029,.014,.014),smoothstep(.55,.982,closure));
   gl_FragColor=vec4(col*shade,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`});
 const eye=obj(parent,g,m);eye.castShadow=false;return eye
}
return {faceRY,faceY,eyeX,eyeY,eyeW,kittenSection,faceDepth,kittenZ,kittenNormal,glassEye}
}
// Instanced, tapered guard hairs. The root field is in the local frame of each
// moving part. Bending at the tip and giving each ribbon its surface normal
// avoids the flickery black triangles of a two-sided flat fur layer.
const kittenFur=new T.MeshLambertMaterial({side:T.DoubleSide});
kittenFur.customProgramCacheKey=()=>'kitten_fur_v2';
kittenFur.onBeforeCompile=shader=>{
 shader.vertexShader='attribute vec3 bulb,comb;attribute vec4 tint;varying vec3 strand;\n'+shader.vertexShader
  .replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;')
  .replace('#include <begin_vertex>',`
    float h=position.y;
    vec3 localView=normalize((cameraPosition-(modelMatrix*vec4(bulb,1.)).xyz)*mat3(modelMatrix));
    vec3 widthAxis=normalize(cross(localView,comb)+vec3(.0000001));
    vec3 transformed=bulb+h*comb+normal*length(comb)*(.19*h*(1.-h)-.019)+widthAxis*tint.a*position.x;
    strand=tint.rgb*(.828+.353*h);
  `);
 shader.fragmentShader='varying vec3 strand;\n'+shader.fragmentShader
   .replace('#include <color_fragment>','diffuseColor.rgb*=strand;')
   .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
   .replace('#include <opaque_fragment>',`
     float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
     outgoingLight+=strand*(.099+.389*rim)+vec3(.097,.067,.046)*rim;
     #include <opaque_fragment>
   `)
};
function furPatch(){
 const root=[],axis=[],vectors=[],tones=[];
 return {
   add(p,n,d,color,w){
     root.push(p.x,p.y,p.z);axis.push(n.x,n.y,n.z);vectors.push(d.x,d.y,d.z);tones.push(color.r,color.g,color.b,w)
   },
   attach(parent,collection){
     const geometry=new T.InstancedBufferGeometry();
     geometry.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-.61,.57,0,.61,.57,0,0,1,0],3));
     geometry.setIndex([0,1,2,1,3,2,2,3,4]);
     for(const [name,data,n] of [['bulb',root,3],['normal',axis,3],['comb',vectors,3],['tint',tones,4]])geometry.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(data),n));
     geometry.instanceCount=root.length/3;geometry.boundingSphere=new T.Sphere(V(0,.09,0),1.34);
     const o=obj(parent,geometry,kittenFur);o.castShadow=false;o.raycast=()=>{};collection.push(o)
   }
 }
}

function sculptKitten(torso,mask,head,jaw,index,colors,iris,eyes,ears,fur){
 const {faceRY,faceY,eyeX,eyeY,eyeW,kittenSection,faceDepth,kittenZ,kittenNormal,glassEye}=kittenSkull(index);
 const long=index<2,furFactor=[1.84,1.79,1.1,1.02,.624][index];
 const coats=colors.map(C),cream=C(0xfff2df),dark=C(0x34262c);
 const furHead=furPatch(),furBody=furPatch(),earTufts=[];
 function pigment(p,face){
   const x=abs(p.x),z=p.z,y=p.y;
   let n=.47*sin(164*p.x+sin(49*y))+.41*cos(135*z+sin(69*y));
   const c=coats[0].clone();
   if(!face){
     let k=ss(.412,.982,cos(y*39.+.65*sin(x*41)+.59*cos(z*29)))*ss(.126,.267,x);
     if(index===1)return c.lerp(cream,.62+.38*ss(-.21,.08,z));
     if(index===4)return c.lerp(C(0xfff2d8),ss(-.26,.15,z)*.84);
     return c.lerp(coats[1],(index===3?0:.59)*k).lerp(coats[2],ss(.075,.173,z-x*.43+.014*n)).multiplyScalar(1+.081*n)
   }
   const front=ss(.008,.141,z),ex=x-eyeX,ey=y-eyeY;
   const ridge=y+.112*sin(3.64*x)+.026*sin(27*x);
   const width=.044+.34*(y-.123);
   let stripes=.74*gauss((x-width)/.023)+.65*gauss((x-.103-.473*(y-.163))/.019)+.4*gauss((x-.166-.551*(y-.179))/.028);
   stripes=ss(.074,.203,y)*stripes+ss(.174,.304,x)*ss(.451,.954,sin(68*ridge+1.731))*ss(.18,.045,y);
   if(index===4){
     const mask=1-ss(.76,1.14,hypot(x/.269,(y+.059)/.236)-n*.023);
     return c.lerp(coats[1],cl(mask*ss(-.07,.18,z))).lerp(dark,.3*exp(-((x-.119)**2+(y-.018)**2)*292)).multiplyScalar(.934+n*.069)
   }
   if(index===1){
     const vShape=ss(-.038,.0035,x-.108+.533*y+n*.006);
     const patch=ss(-.11,.042,y+x*.284-.018*cos(22*x));
     return c.lerp(coats[1],vShape*patch*ss(-.058,.131,z)*.954)
             .lerp(C(0x6d5250),.197*gauss((x-eyeX)/.068)*gauss((y-.024)/.064))
             .multiplyScalar(.981+.054*n)
   }
   if(index===0){
     const darkbar=ss(.23,.93,cos(82.*(x-.406*y+.026*sin(13*y))+n*.19));
     stripes=max(stripes,ss(.058,.18,y)*darkbar*.94,ss(.13,.28,x)*ss(.31,.798,sin(60*y-16*x))*.927);
     c.lerp(C(0xcf9a64),ss(.22,.005,x)*.53)
   }
   if(index===3)stripes=0;
   c.lerp(coats[1],cl(stripes*((index===0?.96:.78)+.108*n)));
   if(index===2)c.lerp(coats[1],.194*ss(-.03,.066,p.x+.063*sin(y*20)-z*.23));
   if(index===1)c.lerp(C(0xeac190),.473*ss(.201,.283,y+.63*x)*ss(.02,.21,z));
   if(index===0)c.lerp(coats[1],.347*gauss((x-.257)/.064)*gauss((y-.056)/.082));
   const d=sqrt((ex/.076)**2+((ey-.083*ex)/.062)**2);
   const chin=ss(-.101,-.186,y+x*.227);
   const muzzle=ss(1.18,.69,hypot((x-.051)/.106,(y+.111)/.078)+n*.059);
   const blaze=ss(.009,-.035,x-([.039,.04,.055,.078,.069][index])+.39*(y+.008)+n*.007)*ss(index===3?.196:.123,-.038,y);
   const bib=index===3?max(muzzle,chin,ss(.01,-.024,x-.085+.561*y+n*.005)):max(muzzle,chin,blaze);
   c.lerp(coats[2],cl(front*(bib+gauss((d-1.14)/.25)*.382+ss(.016,-.073,ey)*gauss((d-1.38)/.433)*.13)));
   c.lerp(dark,front*.152*gauss((d-.917)/.122));
   if(index===0||index===2)c.lerp(cream,.26*gauss((ey-.091)/.042)*gauss((ex+.03)/.066)*front);
   if(index===3)c.lerp(C(0xe7deda),.171*gauss((ex+.031)/.036)*gauss((ey-.101)/.022)*front);
   c.lerp(C(0xffb8a7),front*.179*gauss((y+.076)/.032)*gauss((x-.178)/.069));
   return c.multiplyScalar((1+.061*n)*(.881+.142*ss(-.196,.159,y)))
 }
 function skin(u,v,face){
   const a=TAU*u,b=PI*(v-.5),p=sin(b),l=cos(b);
   if(!face)return V(.265*sin(a)*l*(1-.218*p),.372+.353*p,-.039+.289*cos(a)*l);
   const y=faceY+faceRY*p,[w,d]=kittenSection(y),x=w*sin(a);
   return V(x,y,faceDepth(x,y,d*cos(a)))
 }
 for(const face of [true,false]){
   const g=grid(face?136:52,face?88:37,(u,v)=>skin(u,v,face).toArray()),base=g.attributes.position,col=[];
   for(let j=0;j<base.count;j++)col.push(...pigment(V().fromBufferAttribute(base,j),face).toArray());
   g.setAttribute('color',new T.Float32BufferAttribute(col,3));obj(face?mask:torso,g,0xffffff);
   const patch=face?furHead:furBody,total=face?(low?16300:47100):(low?4210:12300);
   for(let i=0;i<total;i++){
     const u=i%4&&face?ran(-.304,.304):rand(),v=.5+Math.asin(ran(-.998,.998))/PI;
     const p=skin(u,v,face),x=p.x,y=p.y,z=p.z,h=y-(face?faceY:.387);
     const n=face&&z>.143?kittenNormal(x,y):V(x,h*1.218,z+(face?0:.032)).normalize();
     const a=abs(x),sn=x<0?-1:1,cheek=ss(.112,.329,a)*gauss((y+.066)/.164);
     let comb=V(.43*x,-1,-.34),length=ran(.022,.05)*furFactor;
     if(face){
       const ex=a-eyeX,ey=y-eyeY-.086*ex,d=hypot(ex/eyeW,ey/.059);
       if(z>.152&&(a<.042&&abs(y+.074)<.032||a<.082&&abs(y+.139)<.006))continue;
       if(z>.18&&d<1.044){
         patch.add(p,n,V(sn*.0019,.0041,.0019),pigment(p,true).multiplyScalar(ran(.81,1.18)),.00086);
         continue
       }
       let field=ss(-.051,.123,y);
       comb.set(2.91*x+sn*.321*cheek,field*1.48-.61-.417*cheek,-.228-.977*cheek);
       if(z>.153&&d<1.42)comb.lerp(V(ex*sn,ey,0).normalize(),ss(1.42,1,d));
       length=(ran(.012,.024)+cheek*ran(.017,.036)+.009*ss(.127,.302,y))*lerp(1,furFactor,ss(.093,.25,a));
       if(long){
         const ruff=ss(.128,.229,a)*ss(.081,-.129,y);
         length+=ruff*ran(.033,.088);comb.y-=ruff*.79;
       }
       if(z>.16)length*=lerp(.32,1,ss(.88,1.66,d))*lerp(.4,1,ss(.105,.23,a)+.3*field);
     }
     comb.add(V(ran(-.301,.301),ran(-.22,.22),ran(-.19,.19)));
     comb.addScaledVector(n,-n.dot(comb)).normalize().addScaledVector(n,ran(.178,.617)).normalize().multiplyScalar(length);
     const c=pigment(p,face).multiplyScalar(ran(.817,1.219));
     patch.add(p,n,comb,c,ran(.00072,.00151)*(low?1.43:1))
   }
 }
 for(const s of [-1,1]){
   const ear=grp(mask,s*[.209,.207,.232,.217,.183][index],index===2?.165:.147,-.021),tufts=furPatch();ears.push(ear);earTufts.push(tufts);
   // The ear is one tapered cup with a raised outer margin and a furred interior.
   function pinna(u,v){
      const a=u*TAU,sh=pow(1-v,index===4?.787:.594),w=[.129,.136,.128,.127,.162][index]*sh*(1+.11*sin(v*PI)),k=cos(a);
      if(index===2){
         const curve=sin(PI*v),t=sin(a);
         return V(s*(.056*v+w*t),.011+.079*curve-.038*v-.049*t*sh+.054*k*sh*sin(PI*v),.044+.202*v+.083*sh*k)
      }
      const x=s*([.075,.101,0,.064,.221][index]*v+w*sin(a)),y=[.36,.285,0,.234,.321][index]*v+.017*sin(a)*sh,z=.006-.063*v+sh*(.118*k-.072*max(0,k)**5+.034);
      return V(x,y,z)
   }
   function earColor(u,v){
     const a=cos(TAU*u),edge=ss(.33,.67,a)*ss(.011,.274,v)*ss(.93,.651,v);
     if(index===2)return coats[0].clone().lerp(coats[1],.263+.31*gauss((v-.36)/.223)).multiplyScalar(.93-.45*ss(.53,.906,v));
     const hair=index===4||index===1?coats[1]:coats[0];
     return hair.clone().lerp(coats[2],(index===4?.038:.251)*gauss((a-.47)/.213)).lerp(C(index===4?0x9c6760:0xe4a298),edge).multiplyScalar(.726+.31*ss(.01,.65,v))
   }
   let pin=tinted(grid(54,33,(u,v)=>pinna(u,v).toArray()),(u,v)=>earColor(u,v).toArray());
   obj(ear,pin,0xffffff);merge(ear);
   for(let j=0;j<(low?950:2800);j++){
     const u=rand(),v=rand()*.977,q=pinna(u,v),a=u*TAU;
     let tufty=index!==2&&cos(a)>.32&&cos(a)<.874,side=sin(a);
     const col=earColor(u,v).lerp(coats[2],(tufty?.516:rand()*.135)*(index===4?.163:1)).multiplyScalar(ran(.78,1.24));
     const n=V(s*side,.36,cos(a)).normalize();
     const d=V(s*(.24+ran(-.31,.263)-(tufty?side*1.03:0)),.776+rand()*.4,tufty?.512:-.213).normalize().multiplyScalar(ran(.014,tufty?.064:.027));
     if(index===2)d.set(.001*s,-.009*rand(),.022);
     if(index===4)d.multiplyScalar(.39);
     if(index===0&&tufty)d.multiplyScalar(1.54);
     tufts.add(q,n,d,col,ran(.00051,.00124))
   }
   if(index===0)for(let j=0;j<439;j++){
     const q=pinna(rand(),ran(.918,.998));
     tufts.add(q,V(s*.58,.63,.22),V(s*ran(.012,.04),ran(.055,.132),ran(-.031,.009)),coats[1].clone().lerp(coats[0],rand()*.44),ran(.00063,.00176))
   }
   eyes.push(glassEye(head,s,index===3&&s<0?0xe0a058:iris));
   // Follow the deformed muzzle, keeping whisker pads flush with the cheek.
   for(let j=0;j<9;j++){
     const x=s*(.072+.021*(j%3)+.009*floor(j/3)),y=-.097-floor(j/3)*.013+.0064*(j%3),z=kittenZ(x,y);
     ball(mask,0x91736a,x,y,z+.0003,.0027,.0021,.0019,loRound);
     if(j===4||j===6)continue;
     const len=ran(.216,.366),slope=.02-.0164*j+ran(-.019,.014);
     tube(mask,0xfff1d9,[[x,y,z,.00116],[x+s*.079,y+.011+.38*slope,z+.025,.00091],[x+len*s*.71,y+.018+.734*slope,z+.017,.00079],[x+s*len,y+slope-.058,z-.042,.00013]],5,14)
   }
   for(let j=0;j<3;j++){
     const x=s*(.134+.024*j),y=.134+.009*j,z=kittenZ(x,y);
     tube(mask,0xf0ded2,[[x,y,z,.00116],[x+.045*s,y+.061,z+.042,.000886],[x+.119*s,y+.114-.026*j,z-.014,.00009]],4,12)
   }
   const smile=[[0,-.129,.0031],[.018,-.14,.0026],[.037,-.143,.0024],[.058,-.14,.0021],[.068,-.135,.00053]];
   tube(mask,0x522f32,smile.map(([x,y,r])=>[x*s,y,kittenZ(x,y)+.0026,r]),9,17)
 }
 // Soft inverted triangle with nostrils and a short philtrum.
 const noseAt=kittenZ(0,-.075)+.003;
 const nose=grid(52,26,(u,v)=>{
   let a=TAU*u,b=(v-.5)*PI,l=cos(b),y=sin(b);
   return [.0323*l*sin(a)*(1+.665*y-.102*y*y),-.075+.0234*y+.004*sin(a)**2,noseAt+.019*cos(a)*l+.001*y]
 });
 obj(mask,tinted(nose,(u,v)=>C(index===4?0x190e15:0x7b454a).lerp(C(index===4?0x69413a:0xe49a97),ss(0,.79,v)).toArray()),0xffffff);
 for(const s of [-1,1]){
   let o=ball(mask,0x633d40,s*.0195,-.076,noseAt+.013,.007,.004,.003);o.rotation.z=s*.456
 }
 tube(mask,0x683737,[[0,-.094,noseAt+.001,.0036],[0,-.11,kittenZ(0,-.11)+.003,.0036],[0,-.13,kittenZ(0,-.13)+.003,.0037]],9,14);
 ball(jaw,0xffefda,0,-.009,.052,.119,.042,.058);
 ball(jaw,0xdc8e8a,0,.021,.067,.061,.013,.034);
 ears.forEach(o=>mask.remove(o));merge(mask);mask.add(...ears);merge(jaw);
 furHead.attach(mask,fur);ears.forEach((o,i)=>earTufts[i].attach(o,fur));
 return furBody
}

// Coat the legs, paws and plume in the same light and fur as the bib.
function kittenPaws(torso,tail,chest,colors,fur,index){
 const plume=furPatch(),fawn=C(0xfff2e0),base=C(colors[0]),stripe=C(colors[1]);
 function cover(parent,cloud,surface,tone,density,len,radial=false){
   const g=tinted(grid(30,28,(u,v)=>surface(u,v).toArray()),(u,v)=>tone(v,u).toArray());
   obj(parent,g,0xffffff);
   const n=low?density*.35:density;
   for(let i=0;i<n;i++){
     const u=rand(),v=ran(.006,.994),p=surface(u,v);
     const along=surface(u,v+.002).sub(p).normalize(),side=surface(u+.002,v).sub(p).normalize();
     const normal=side.cross(along).normalize();
     const dir=along.multiplyScalar(radial?.837:-.781).addScaledVector(normal,ran(.316,.723));
     dir.add(V(ran(-.21,.21),ran(-.2,.2),ran(-.172,.172))).normalize().multiplyScalar(len*ran(.47,1.13));
     cloud.add(p,normal,dir,tone(v,u).multiplyScalar(ran(.817,1.226)),ran(.00082,.00164))
   }
 }
 const paws=[],slim=index===4,long=index<2;
 const factor=[1.14,1.02,.79,1,1.243][index],wide=[1.07,1.083,1.034,1.05,.746][index];
 const legLength=.46*factor,thickness=[1.13,.985,.993,1,.73][index];
 for(let s of [-1,1]){
   const side=index===2&&s===1?base.clone().lerp(stripe,.17):base;
   const legFur=furPatch(),shoulder=grp(torso.parent,s*.135*wide,legLength,.113);
   paws.push(shoulder);
   function plush(parent,fluff,x,y,z,w,h,d,tone,n,l){
     cover(parent,fluff,(u,v)=>{const a=u*TAU,b=PI*(v-.5);return V(x+w*sin(a)*cos(b),y+h*sin(b),z+d*cos(a)*cos(b))},tone,n,l)
   }
   plush(torso,chest,s*.184*wide,.189,-.124,.146*wide,.184,.188,v=>
     side.clone().lerp(stripe,index===0||index===2?.33*ss(.44,.884,sin(v*24)):0),2150,long?.061:.031);
   const mitt=index===4?stripe:index===2?C(0xffd68c):fawn;
   cover(shoulder,legFur,(u,v)=>{
     const t=v*PI,r=(.079+.012*v+.024*gauss((v-.78)/.23))*ss(0,.126,v)*ss(1,.875,v)*thickness,a=u*TAU;
     return V(s*(-.016+.026*v+.022*sin(t))+r*sin(a),.031-legLength+(legLength+.03)*v,.127-.157*v+.932*r*cos(a))
   },v=>side.clone().lerp(stripe,index===0||index===2?.568*ss(.29,1,cos(31*v)):0).lerp(mitt,slim?ss(.94,.34,v):ss(.36,.236,v)),3550,long?.042:slim?.014:.024);
   plush(shoulder,legFur,-s*.011,.07-legLength,.12,.1*thickness,.073,.123*thickness,()=>mitt.clone(),1460,.014);
   for(let i=-1;i<2;i++)ball(shoulder,mitt.getHex(),-s*.011+i*.047*thickness,.06-legLength,.12+(.076-.018*i*i)*thickness,.045*thickness,.049,.049*thickness);
   for(let i=-1;i<=1;i++)ball(shoulder,index===4?0x59353c:0xe49387,-s*.011+i*.039*thickness,.017-legLength,.163-.023*i*i,.018,.009,.021);
   ball(shoulder,index===4?0x59353c:0xdf8d8a,-s*.011,.005-legLength,.093,.046,.014,.039);
   merge(shoulder);legFur.attach(shoulder,fur)
 }
 if(long){
   // Collar and the long down lying over the chest.
   const scarf=furPatch(),grey=index===0;
   const ruff=(u,v)=>{
     const a=u*TAU,flute=.02*cos(13*a+3*v)+.012*cos(23*a+4*v);
     const r=.167+.108*sin(v*PI)+flute+.031*cos(a);
     return V(sin(a)*r,.707-.306*v-.083*cos(a)*v,.039+r*.91*cos(a)-.013*v)
   };
   const c=(u,v)=>fawn.clone().lerp(sideMane,ss(.82,-.47,cos(u*TAU))*ss(.12,.66,v));
   const sideMane=grey?base:C(0xe6dac6);
   obj(torso,tinted(grid(88,27,(u,v)=>ruff(u,v).toArray(),true,true),(u,v)=>c(u,v).toArray()),0xffffff);
   for(let k=0;k<(low?2810:8930);k++){
     const u=rand(),v=rand(),a=TAU*u;
     const n=V(sin(a),-.128,cos(a)).normalize();
     const ray=V(.647*sin(a)+.222*cos(18*a),-1.22,.517*cos(a)+.237*sin(13*a)).normalize().multiplyScalar(ran(.061,.147));
     scarf.add(ruff(u,v),n,ray,c(u,v).multiplyScalar(ran(.737,1.163)),ran(.00089,.0021))
   }
   scarf.attach(torso.parent,fur)
 }
 const paths=[
  [[0,.05,0],[-.34,.027,0],[-.55,.025,.24],[-.51,.044,.53],[-.297,.076,.724],[-.129,.105,.697]],
  [[0,.046,0],[.277,.028,-.064],[.469,.024,.053],[.557,.04,.284],[.491,.061,.497],[.297,.099,.626]],
  [[0,.033,0],[.278,.042,.012],[.391,.024,.219],[.399,.009,.493],[.207,.005,.675],[.046,.004,.681]],
  [[0,.04,0],[.301,.067,-.12],[.435,.131,-.092],[.537,.316,-.127],[.505,.486,-.111],[.394,.503,-.113]],
  [[0,.037,0],[.223,.087,-.102],[.368,.254,-.094],[.444,.59,-.082],[.383,.807,.003],[.297,.844,.074]]
 ];
 const path=new T.CatmullRomCurve3(paths[index].map(p=>V(...p)));
 const frames=path.computeFrenetFrames(100,false);
 const pathAt=v=>path.getPointAt(v),basis=(b,v)=>{const t=v*100,k=min(99,floor(t));return b[k].clone().lerp(b[k+1],t-k)};
 cover(tail,plume,(u,v)=>{
   const r=[.103,.089,.064,.076,.045][index]*ss(1,.866,v)*(.95+(index<2?.491:.159)*sin(PI*v)),a=u*TAU;
   return pathAt(v).addScaledVector(basis(frames.normals,v),r*cos(a)).addScaledVector(basis(frames.binormals,v),r*sin(a))
 },v=>base.clone().lerp(stripe,index===4||index===1?.93:index===3?.061:.819*ss(-.487,.649,cos(34*v))).lerp(fawn,index===4||index===1?0:ss(.777,.921,v)),long?15100:7800,long?.096:slim?.019:.043,true);
 merge(tail);plume.attach(tail,fur);return paws
}

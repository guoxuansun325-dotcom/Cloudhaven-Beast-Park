// Rounded cornea with a graded limbal ring, iris fibres and reflected sky.
// Both the blink and the eyelid stay attached to the original head joint.
const vitreous=new T.ShaderMaterial({
 vertexShader:`
 varying vec3 lensPoint,eyeNormal,toVisitor;
 void main(){
   lensPoint=position;
   vec4 mv=modelViewMatrix*vec4(position,1.);
   eyeNormal=normalMatrix*normal;
   toVisitor=-mv.xyz;
   gl_Position=projectionMatrix*mv;
 }`,
 uniforms:{tint:{value:C(0xdb8828)}},
 fragmentShader:`
 uniform vec3 tint;
 varying vec3 lensPoint,eyeNormal,toVisitor;
 void main(){
   vec3 v=normalize(toVisitor),n=normalize(eyeNormal),ray=reflect(-v,n);
   vec2 uv=lensPoint.xy;
   float r=length(uv);
   float a=atan(uv.y,uv.x);
   float threads=.66+.17*cos(41.*a+r*2.)+.108*cos(73.*a-4.*r)+.13*sin(117.*a+3.*r);
   float pupil=smoothstep(.542,.632,r+.021*cos(34.*a));
   float outer=1.-smoothstep(.78,.942,r);
   float caustic=.12+.86*pow(clamp(.57-.57*uv.y,0.,1.),1.6);
   vec3 ink=vec3(.055,.023,.012);
   vec3 iris=tint*(.031+.783*threads*caustic)*(.71+.29*cos(r*19.-13.));
   iris+=tint*.12*caustic*exp(-109.*(r-.694)*(r-.694));
   vec3 col=mix(ink,mix(vec3(.0025,.0019,.003),iris,pupil),outer);
   float horizon=smoothstep(.18,.86,ray.y+.048*cos(ray.x*17.)+.022*sin(34.*ray.x));
   float fres=pow(1.-max(0.,dot(v,n)),3.);
   col+=vec3(.48,.67,.86)*(.098*horizon+.041*fres)*(.76+.24*cos(ray.x*13.));
   vec3 h=normalize(vec3(-.59,.67,.87)+v);
   float shine=max(dot(h,n),0.);
   col+=vec3(1.,.905,.77)*(1.79*pow(shine,206.)+.039*pow(shine,16.));
   col+=vec3(.54,.82,1.)*.63*pow(max(0.,dot(n,normalize(v+vec3(.89,.51,.21)))),412.);
   vec2 sparkle=uv-vec2(-.22,.233)-.25*v.xy;
   col+=vec3(.69,.602,.447)*exp(-114.*dot(sparkle,sparkle));
   col+=vec3(.29,.21,.135)*smoothstep(.84,.965,r)*max(0.,-.65-uv.y);
   col*=1.-.61*smoothstep(.57,1.,uv.y);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`
});
function orchardEyes(head,k,x,y,z,r,tone,div){
 return fitEyes(head,k,x,y,z,r,div)
}



// Finish codes: hide, undercoat, hair, feather, horn/scale, skin, nacre, ice, silk.
const specimenCoat=batchM.clone();
specimenCoat.customProgramCacheKey=()=>'fauna-light-2';
specimenCoat.onBeforeCompile=s=>{
 s.vertexShader=`varying vec3 grain;
 attribute float cuticle;
 varying float finishType;
 `+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n grain=position;finishType=cuticle;');
 s.fragmentShader=`varying vec3 grain;
 varying float finishType;
 float furHash(vec2 p){
   vec3 b=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
   b+=dot(b,b.yzx+19.19);
   return fract((b.x+b.y)*b.z);
 }
 float furNoise(vec2 p){
   vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
   return mix(mix(furHash(a),furHash(a+vec2(1.,0.)),b.x),mix(furHash(a+vec2(0.,1.)),furHash(a+1.),b.x),b.y);
 }
 `+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 Vv=normalize(vViewPosition);
 vec3 norm=normal;
 float grazing=clamp(abs(dot(norm,Vv)),0.,1.);
 float rim=pow(1.-grazing,2.6);
 vec3 direction=normalize(vec3(-.56,.79,.58));
 vec3 halfL=normalize(Vv+direction);
 float key=max(.0,dot(norm,halfL));
 float bounce=max(0.,dot(norm,normalize(vec3(.63,.31,-.29))));
 float sk=finishType;
 vec3 base=max(diffuseColor.rgb,vec3(.001));
 vec3 ivory=vec3(1.,.821,.551);
 vec3 skyFill=vec3(.58,.82,1.);
 vec3 pigment=sqrt(base);
 vec2 uv=vec2(grain.x+grain.z*.41,grain.y-grain.z*.71);
 float speck=furNoise(uv*104.)-.5;
 float cloud=furNoise(uv*23.)-.5;
 float silk=sin(uv.x*93.+cloud*4.+grain.z*112.);
 float glint=pow(key,26.);
 float luma=dot(outgoingLight,vec3(.28,.56,.16));
 float fade=1.-smoothstep(.0028,.014,length(fwidth(grain)));
 vec3 bounceLight=pigment*ivory*(.09+.48*rim)*pow(bounce,3.);
 vec3 fill=base*.118+pigment*vec3(.074,.076,.089);
 vec3 result=outgoingLight;
 if(sk>.5&&sk<3.5){
   // Broken, directional highlights on the fibres and contour.
   float u=grain.x*1.32+grain.z*.64+grain.y*.21+.015*sin(33.*grain.y+grain.z*17.)+.009*cloud;
   float comb=furNoise(vec2(591.*u,52.*grain.y))-.5;
   float strands=furNoise(vec2(312.*u+grain.z*43.,22.*grain.y))-.5;
   float shine=pow(key,6.);
   float grainAmount=sk>2.5?.56:.32;
   vec3 groom=result*(.947+.225*cloud+fade*(.24*speck+grainAmount*comb+.34*strands));
   result=groom+fill+pigment*ivory*(.083*shine+.208*rim)+bounceLight;
   if(sk>1.5&&sk<2.5)result+=pigment*ivory*(.085+.113*glint+.252*rim);
   if(sk>2.5)result+=skyFill*pigment*glint*.113;
 }else if(sk>3.5){
   float micro=furNoise(uv*273.)-.5;
   vec3 baseShine=vec3(.49,.79,.87)*rim;
   result=result*(.949+.19*cloud+fade*(.26*speck+.29*micro)) + fill;
   if(sk<4.5){
     result+=ivory*(.27*glint+.54*pow(key,81.))*(.65+.58*speck)+baseShine*.202+bounceLight;
   }else if(sk<5.5){
     float crease=furNoise(vec2(22.*uv.x,137.*uv.y+1.56*cloud+1.4*silk));
     result*=.836+.248*crease+.085*cloud;
     result+=ivory*(.042*glint+.023*pow(key,87.))+rim*pigment*.184+bounceLight;
   }else{
     float curve=1.-grazing;
     vec3 spectral=.5+.5*cos(vec3(1.01,1.32,1.65)*12.*curve+vec3(0.,2.,4.)+.51*cloud);
     if(sk<6.5)result+=spectral*.219+ivory*.396*pow(key,39.)+skyFill*(.16*rim+.23*pow(bounce,17.));
     else if(sk<7.5)result+=skyFill*(.126+.61*rim+.40*pow(bounce,7.))+.89*ivory*pow(key,78.)+spectral*.069;
     else result+=.068*spectral+.095*ivory*glint+baseShine*.253;
   }
 }else result+=fill*.76+pigment*.054*glint+bounceLight;
 // Smooth highlight shoulder retains feather detail at the bright lakeside.
 float energy=max(result.r,max(result.g,result.b));
 outgoingLight=result/(1.+.41*max(0.,energy-.592));
 #include <opaque_fragment>`)
};
function bakeFauna(joint,mode=0){
 if(!joint.children.length)return;
 let keys=[],count=0;
 joint.updateWorldMatrix(true,true);
 joint.traverse(o=>{
   if(!o.isMesh||o.material.isMeshBasicMaterial)return;
   let n=o.geometry.attributes.position.count;
   const c=o.material.color;
   let finish=o.userData.cuticle??mode;
   if(!o.geometry.attributes.color&&(c.r>.58&&c.g>.208&&c.b<c.r*.36)&&finish===0)finish=4;
   keys.push([count,count+n,finish]);count+=n
 });
 merge(joint);
 for(const m of joint.children)if(m.material===batchM){
   const buffer=new Uint8Array(count);
   for(const [x,y,id] of keys)buffer.fill(id,x,y);
   m.geometry.setAttribute('cuticle',new T.BufferAttribute(buffer,1));m.material=specimenCoat
 }
}
function finishAs(m,code){m.userData.cuticle=code;return m}

// The eye sockets, nose bridge, and cheeks are one continuous surface.
function velvetFace(h,k,w,height,d,paint,c,eyes){
 const whisk=['meerkat','squirrel','sunlion','hamster','hedgehog','raccoon','bear','seal','baize'].includes(k);
 const tiny=['moth','butterfly','clam','sprite','cap','lily','bee','bat'].includes(k);
 const vole=k==='hamster',baize=k==='baize',lion=k==='sunlion',hedge=k==='hedgehog',fur=k==='raccoon'||k==='meerkat';
 const ex=vole?.428:tiny?.423:lion?.472:k==='bee'?.412:.486;
 const yEye=vole?-.017:baize?.074:.038;
 const snout=hedge?.41:baize?.331:fur?.288:vole?.226:tiny?.125:lion?.254:.206;
 const blush=['cap','lily','clam','sprite'].includes(k);
 const creamColor=vole?0xffebd2:fur?0xe7ceaa:lion?0xffdda8:0xffefd8;
 const pigments=[];
 const g=grid(83,58,(u,v)=>{
    const y=sin(PI*(v-.5)),f=cos(PI*(v-.5)),x=f*sin(TAU*u),z=f*cos(TAU*u);
    const dx=abs(x),eye=gauss((dx-ex)/.216)*gauss((y-yEye)/.205)*ss(.31,.61,z);
    const cheek=gauss((dx-.34)/.376)*gauss((y+.27)/.246);
    const muzzle=gauss(x/(hedge?.356:.392))*gauss((y+.245)/.337);
    const forehead=gauss((dx-.443)/.326)*gauss((y-.251)/.159);
    const mask=ss(.139,.714,z);
    let col=paint(x,y,z);
    if(whisk){
      const pale=max(ss(.28,.70,muzzle+.21*cheek),ss(-.157,-.51,y+.129*sin(6*x*x)));
      col.lerp(C(creamColor),pale*(.48+.46*mask));
      col.lerp(C(creamColor),.59*forehead*mask);
      if(fur){
       const band=ss(.266,.064,abs(y+.097-.394*x*x))*ss(.092,.28,dx);
       col.lerp(C(0x301e19),band*.946);
       col.lerp(C(0xffecd2),ss(.158,.028,abs(y+.358-.218*x*x))*max(0,z));
      }
      if(vole)col.lerp(C(creamColor),.84*ss(.411,.051,y+.25+.19*sin(5*x*x))*cheek)
    }
    if(blush)col.lerp(C(0xec7662),.86*gauss((dx-.538)/.19)*gauss((y+.173)/.089)*mask);
    if(lion||k==='seal')col.lerp(C(0xf38169),(lion?.48:.43)*gauss((dx-.55)/.215)*gauss((y+.227)/.122)*mask);
    if(baize)col.lerp(C(0xb58741),ss(.057,.012,abs(y-.209-.111*cos(12*dx)))*ss(.268,.479,dx)*mask);
    if(whisk){
      const nasal=gauss((abs(x)-.138)/.092)*gauss((y+.217)/.106)*mask;
      col.multiplyScalar(1-.31*nasal-.204*gauss((y+.344)/.084)*gauss(x/.239)*mask)
    }
    col.multiplyScalar((1.-eye*(lion||k==='seal'?.515:.777))*(.79+.21*ss(-.88,.51,y))*(.91+.09*cos(16*x+4*z)*cos(y*19)));
    pigments.push(col.r,col.g,col.b);
    return [x*w*(1-.08*y+(vole?.125:.033)*cheek),y*height,d*(z+mask*(snout*muzzle+.071*cheek-.049*eye+.057*forehead))];
 });
 g.setAttribute('color',new T.Float32BufferAttribute(pigments,3));finishAs(obj(h,g,0xffffff),1);
 const rr=(k==='bee'?.226:vole?.178:whisk?.183:tiny?.202:.18)*w;
 eyes(ex*w,yEye*height,d*(sqrt(1-ex*ex)-.032),rr,0xbc762b,lion?.441:k==='seal'?.396:.316);
 const pink=vole||baize||blush;
 const noseColor=vole?0xcc7663:baize?0xa46348:lion?0x582b24:0x36221e;
 const noseZ=d*(.993+snout);
 if(k==='bee'||k==='moth'||k==='butterfly'||blush||k==='newt'){
    for(let s of [-1,1])if(k==='newt'||k==='bee')ball(h,0x412922,s*w*.116,-.116*height,noseZ-.021*d,w*.029,w*.023,w*.029);
 }else{
    const nose=grid(28,14,(u,v)=>{
      const t=PI*(v-.5),x=cos(t)*sin(TAU*u),y=sin(t);
      return [w*(hedge?.11:lion?.128:vole?.081:.097)*x*(1+.32*y),height*(-.217+.069*y),noseZ+d*(.072*cos(t)*cos(TAU*u)+.022*y)]
    });
    finishAs(obj(h,nose,noseColor),4);
    for(let s of [-1,1])ball(h,pink?0x692b26:0x160f0f,s*w*.067,-.204*height,noseZ+d*.055,w*.023,.014*height,d*.02,loRound);
    tube(h,0x48241d,[[0,-height*.228,noseZ,.006],[0,-height*.304,noseZ-.026*d,.004]],6,5)
 }
 const lipY=tiny?-.224:-.331;
 for(const side of [-1,1]){
  const pts=Array.from({length:14},(_,j)=>{
   let u=j/13,x=u*(tiny?.195:vole?.124:.166),y=lipY+.049*u*u-.016*sin(u*PI);
   let z=sqrt(1-x*x-y*y)+snout*gauss(x/.388)*gauss((y+.245)/.337)+.071*gauss((x-.34)/.376)*gauss((y+.27)/.246);
   return [x*w*side,y*height,d*(z+.013),w*(tiny?.015:.011)*(1-.69*u)]
  });
  tube(h,0x76402b,pts,6,14);
  if(whisk)for(let j=0;j<3;j++)for(let t=0;t<3;t++){
    const x=.173+.05*t+.015*(j%2),y=-.189-.046*j;
    let z=sqrt(1-x*x-y*y)+snout*gauss(x/.391)*gauss((y+.245)/.337)+.069*gauss((x-.34)/.376)*gauss((y+.27)/.246);
    ball(h,0x9f775c,side*w*x,height*y,d*(z+.006),w*.005,w*.006,w*.004,loRound);
  }
 }
}

// Tangent-following locks. The fan of fibres tapers, twists and separates at the tips.
function curlBrush(joint,seed){
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const positions=[],normals=[],shades=[],index=[];
 const U=V(),W=V(),dir=V(),base=V(),vv=V(),N=V(),switchUp=V();
 const add=(pts,r,c,num=28,twist=1.22,segments=10)=>{
   const path=new T.CatmullRomCurve3(pts.map(p=>V(...p)),false,'catmullrom',.52);
   const dirs=[],origin=[],xaxis=[],yaxis=[];
   for(let j=0;j<=segments;j++){
    let t=j/segments;
    origin.push(path.getPoint(t));
    dirs.push(path.getTangent(t));
    if(!j)switchUp.set(.01,.041,1);else switchUp.copy(yaxis[j-1]);
    xaxis.push(V().crossVectors(switchUp,dirs[j]).normalize());yaxis.push(V().crossVectors(dirs[j],xaxis[j]).normalize());
   }
   const color=C(c),fuzz=rand()*TAU;
   if(low)num=Math.ceil(num*.58);
   for(let i=0;i<num;i++){
    const angle=i*2.4,dist=sqrt((i+.261)/num),r0=dist*r;
    const guard=i%3===1;
    const wide=r*(guard?.038+.029*rand():.081+.083*rand())*(1-.656*dist),len=.83+.342*rand(),value=.69+.399*rand();
    const fly=guard?.013+.018*rand():0;
    const first=positions.length/3;
    for(let j=0;j<=segments;j++){
      const t=j/segments,phi=angle+t*twist+.248*sin(7*t+fuzz+i*.29);
      U.copy(xaxis[j]);W.copy(yaxis[j]);dir.copy(dirs[j]);
      N.copy(U).multiplyScalar(cos(phi)).addScaledVector(W,sin(phi));
      const weight=r0*(.778+.319*sin(PI*t)-.74*t*t)+.021*dist*t*t+fly*(.35+.8*t)*sin(4*t+i*11.82);
      base.copy(origin[j]).addScaledVector(N,weight).addScaledVector(dir,(len-1)*t*t*r*4);
      vv.crossVectors(dir,N).normalize();
      N.multiplyScalar(.71).addScaledVector(W,.17).addScaledVector(dir,-.19).normalize();
      let w=wide*(1.-t*t*t)*(.82+.31*sin(PI*t)),m=(.556+.54*t+.069*cos(2*phi))*value;
      for(let s of [-1,1]){
        const q=s*w;
        positions.push(base.x+q*vv.x,base.y+q*vv.y,base.z+q*vv.z);
        normals.push(N.x,N.y,N.z);shades.push(color.r*m,color.g*m,color.b*m)
      }
      if(j){let z=first+j*2;index.push(z-2,z-1,z,z,z-1,z+1)}
    }
   }
 };
 const sew=()=>{
   if(!index.length)return;
   const g=new T.BufferGeometry();g.setIndex(index);
   for(const [attr,b] of [['position',positions],['normal',normals],['color',shades]])g.setAttribute(attr,new T.Float32BufferAttribute(b,3));
   finishAs(obj(joint,g,batchM),2)
 };
 return {add,sew,rand}
}
// Scales are overlapping domes with a thinner doubled rim at the rear.
// Mount them on the parameter rows of the anatomical surface so they follow
// the actual cross section instead of an ellipsoid fitted by eye.
function tileArmour(body,k,width=36){
 const primary=body.children.find(m=>m.geometry?.attributes.color);
 const a=primary.geometry.attributes.position,n=primary.geometry.attributes.normal,c=primary.geometry.attributes.color;
 const steps=a.count/width-1;
 const fish=k==='koi',qilin=k==='qilin',pang=k==='pangolin',newt=k==='newt';
 const count=fish?21:newt?19:qilin?18:16,spacing=fish?.046:qilin?.056:newt?.043:.069;
 const geoPos=[],groups=[],dye=[];
 const p=V(),u=V(),v=V(),z=V(),s=V(),cc=C();
 for(let j=0;j<count;j++){
  const rings=fish?20:newt?18:pang?19:16;
  for(let i=0;i<rings;i++){
    const index=Math.round(width*((i+.5*(j%2))/rings))%width+width*Math.round((.1+j*.79/(count-1))*steps);
    p.fromBufferAttribute(a,index);
    u.fromBufferAttribute(n,index).normalize();
    if(u.y<-.37||p.z>(fish?.48:.546))continue;
    v.crossVectors(u,V(0,0,1)).normalize();z.crossVectors(u,v).normalize();
    const radius=spacing*(.52+.57*sin(PI*(j+.5)/count));
    const base=geoPos.length/3;
    for(let r=0;r<7;r++)for(let b=0;b<14;b++){
      const l=r/6,theta=b*TAU/14,ax=cos(theta),bx=sin(theta);
      const back=(bx*l+.5),heel=(r===5?.114:0);
      s.copy(p).addScaledVector(v,ax*l*radius*1.69).addScaledVector(z,back*radius*1.54)
        .addScaledVector(u,radius*(.26+.24*bx*l+.33*(1-l*l)+heel));
      geoPos.push(s.x,s.y,s.z);
      cc.fromBufferAttribute(c,index);
      if(pang)cc.lerp(C([0x864024,0x99542d,0xa86638,0x9e724a][(i+j*31)%4]),.74);
      if(qilin)cc.lerp(C(0x469d93),.69);
      const highlight=qilin?0xebb658:pang?0xc68a50:newt?0xff7433:0xffdf9d;
      cc.multiplyScalar(.82+.26*cos(theta+.867)+.14*sin(2.371*i+34*j));
      if(r===5)cc.lerp(C(highlight),cl((qilin?.966:newt?.194:.66)*(.69+.335*bx)));
      if(r===6)cc.multiplyScalar(.327);
      dye.push(cc.r,cc.g,cc.b);
      if(r){
        let x=base+(r-1)*14+b,y=base+(r-1)*14+(b+1)%14;
        groups.push(x,x+14,y,y,x+14,y+14)
      }
    }
  }
 }
 const g=new T.BufferGeometry();g.setIndex(groups);
 g.setAttribute('position',new T.Float32BufferAttribute(geoPos,3));g.computeVertexNormals();
 g.setAttribute('color',new T.Float32BufferAttribute(dye,3));finishAs(obj(body,g,0xffffff),4)
}
function bendEar(o,side){
 const pigment=[];
 const wing=grid(76,37,(u,v)=>{
  const a=TAU*u,x=cos(a),y=sin(a);
  let f=1.+.054*sin(3*a)+.018*sin(17*a)+.008*sin(27*a);
  const outer=ss(.92,.991,v);
  const c=C(0xb36976).lerp(C(0xe99d8f),v*.77).lerp(C(0x839aae),ss(.672,.937,v)*.676)
     .lerp(C(0xffcf73),outer).multiplyScalar(.74+.111*cos(21*a+v*3.41)+.041*cos(43*a-7*v));
  pigment.push(...c.toArray());
  return [side*(.331+.449*x*v*f),-.014+.474*y*v*f+.046*x*v,.13+.072*v*v+.023*cos(a*11)*v+.035*sin(a*4+v)]
 },true,side===1);
 wing.setAttribute('color',new T.Float32BufferAttribute(pigment,3));finishAs(obj(o,wing,0xffffff),5);
 for(let i=0;i<14;i++){
   const a=-1.89+i*.297;
   const twig=Array.from({length:10},(_,j)=>{
     const t=j/10,angle=a+.054*sin(t*5+i);
     let x=.331+.45*cos(angle)*t,y=-.014+.473*sin(angle)*t+.046*cos(angle)*t;
     return [side*(x-.238*(1-t)**2),y,.135+.072*t*t+.023*cos(angle*11)*t+.035*sin(angle*4+t),.003*(1-t)+.0007]
   });
   tube(o,i%2?0xaf7678:0xc38681,twig,5,10)
 }
}

// A feather is a cupped vane, with two differently swept flags and a quill.
// The attached joints are shared with flight and perching animations.
function flightFan(o,s,k,flying,c,accent){
 const swan=k==='swan',falcon=k==='falcon',ibis=k==='ibis',fire=k==='pheasant',crane=k==='crane',king=k==='kingfisher';
 const light=ibis?0xffc0af:king?0x46b8d1:fire?0xffad3d:falcon?0xdabf93:swan?0xfff7de:crane?0xece3c8:0x9c978e;
 const shade=swan?0xc3a49f:ibis?0xde8376:fire?0xa72d1d:king?0x233d6e:falcon?0x463932:0x262331;
 for(let layer=0;layer<3;layer++){
  let rows=13-layer;
  for(let i=0;i<rows;i++){
    const t=i/(rows-1),w=1-layer*.225;
    const u=flying?V(.041*s,-t*.108,.26-.37*t):V(s*.046,.031-t*.074,.235-.23*t);
    const end=flying?V(s*(1.145-.433*t+.059*sin(PI*t)),.126-.392*t*t,.161-1.126*t):
       V(s*(.179+.107*sin(t*PI)),.171-.47*t,-.813+.606*t*t);
    end.lerp(u,1-w);end.x+=layer*.019*s;end.y+=layer*.027;
    const amount=(.107-.017*layer)*(.883+.113*sin(i*342));
    const side=flying?V(.444*s,.1,.9).normalize():V(0,1,-.129).normalize();
    const lift=flying?V(0,1,0):V(s,.42,0).normalize();
    const pigment=[];
    const paint=C(layer===0?shade:layer===1?accent:c).lerp(C(light),.128+.114*cos(i*1.84));
    const geo=grid(10,25,(l,v)=>{
      let a=2*l-1,tip=sin(PI*Math.pow(v,.82)),barbs=sin(96*v-6*abs(a)+i);
      const edge=(1-.139*Math.pow(max(0,sin(36*v+2*i+a)),6)*abs(a));
      const offset=a*amount*(.958+.25*a)*sqrt(max(0,tip))*edge;
      const curve=(.119+.012*sin(i*32))*sin(PI*v)+amount*(.162-.269*abs(a))+.005*barbs*abs(a);
      const d=paint.clone().multiplyScalar(.46+.38*v+.14*barbs+.126*l);
      if(falcon||king||fire)d.lerp(C(light),ss(.83,.984,cos(30*v-3*abs(a)))*.5);
      d.lerp(C(light),.66*ss(.777,1,v)+.184*(1-ss(.03,.22,abs(a))));
      pigment.push(...d.toArray());
      return u.clone().lerp(end,v).addScaledVector(side,offset).addScaledVector(lift,curve).toArray()
    },false,s<0);
    geo.setAttribute('color',new T.Float32BufferAttribute(pigment,3));
    finishAs(obj(o,geo,0xffffff),3);
    const quill=Array.from({length:11},(_,j)=>{
      let v=j*.099;
      return [...u.clone().lerp(end,v).addScaledVector(lift,(.119+.012*sin(i*32))*sin(PI*v)+amount*.175).toArray(),.004*(1-v)+.00049]
    });
    tube(o,light,quill,4,12)
  }
 }
}
function birdBeak(head,k,r,length,bill){
 const puff=k==='puffin',falcon=k==='falcon',ibis=k==='ibis',swan=k==='swan',crane=k==='crane',king=k==='kingfisher';
 const base=puff?.137:swan?.093:falcon?.094:.073;
 const depth=puff?.155:swan?.067:falcon?.099:crane?.052:.067;
 const hook=ibis?.211:falcon?.119:swan?.059:crane?.089:.04;
 const ebony=0x271c21,light=puff?0xffbe28:falcon?0xe8a226:0xf8ab46;
 for(let side of [1,-1]){
   const pts=[];
   const skin=grid(28,39,(a,t)=>{
     const f=sin(a*TAU),b=cos(a*TAU);
     const x=base*f*(1-.31*t)*(1-t**(swan?7:2.12));
     const y=-.055-.023*t-hook*t**(falcon?4:2)+side*(.002+.5*(1+b)*depth*(side===1?1:.586)*(1-t**1.46))+.012*f*f;
     const z=r*.71+(length+r*.28)*t;
     let c=C(bill);
     if(puff)c=C(t<.307?0x545364:t<.4?0xffbf42:t<.584?0xec6331:t<.66?0xff9e36:0xbb3624);
     if(swan||falcon)c.lerp(C(ebony),swan?ss(.317,.221,t):ss(.5,.72,t));
     if(king||crane||ibis)c.lerp(C(0x94684f),.28*max(0,b));
     c.lerp(C(ebony),ss(-.762,-1,b)*.779);
     c.multiplyScalar((.95+.126*b)*(side===1?1:.591));
     pts.push(...c.toArray());
     return [x,y,z]
   },true,side<0);
   skin.setAttribute('color',new T.Float32BufferAttribute(pts,3));finishAs(obj(head,skin,0xffffff),4);
   if(!puff)ball(head,ebony,side*base*.78,-.055+.713*depth-hook*.09,r*.71+(length+r*.28)*.281,.007,.006,.018);
 }
}

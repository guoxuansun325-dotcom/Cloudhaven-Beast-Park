function buildButter(scene){
const qs=new URLSearchParams(),small=false, studio={uniforms:{lift:{value:0}}},pointer={x:0,y:0};let petAt=-99;
const {sin,cos,pow,sqrt,atan2,exp,abs,min,max,PI,hypot}=Math, TAU=PI*2;
const V=(...a)=>new T.Vector3(...a), clamp=(v,a=0,b=1)=>max(a,min(b,v)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const bell=x=>exp(-x*x), blob=(x,y)=>exp(-x*x-y*y), sp=(x,p)=>Math.sign(x)*pow(abs(x),p);
let seed=342201;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function rgb(hex){return V((hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255)}
function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function place(parent,g,m,x=0,y=0,z=0){
  let o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o
}
const dog=group(scene), body=group(dog), head=group(dog,0,2.015,.79);
const std=(color,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const flat=color=>new T.MeshBasicMaterial({color});
const unit=new T.SphereGeometry(1,48,32);
function oval(parent,m,x,y,z,w,h,d){
  let o=place(parent,unit,m,x,y,z);o.scale.set(w,h,d);return o;
}
function strand(parent,mat,r,coords){
  const path=new T.CatmullRomCurve3(coords.map(a=>V(...a)));
  return place(parent,new T.TubeGeometry(path,Math.max(coords.length*3,16),r,9,false),mat)
}
function sections(rows,t){ // Uniform cubic Hermite through hand drawn sections
  let f=clamp(t)*(rows.length-1),k=min(rows.length-2,Math.floor(f)),a=f-k;
  const [A,B,C,D]=[rows[max(0,k-1)],rows[k],rows[k+1],rows[min(k+2,rows.length-1)]];
  return B.map((b,i)=>b+.5*a*(C[i]-A[i]+a*(2*A[i]-5*b+4*C[i]-D[i]+a*(3*(b-C[i])+D[i]-A[i]))));
}
// The U seam is welded. Each ring can shift its center and change its section independently.
function surface(n,m,coords,flip=false,loop=true){
  const pos=[],idx=[],uv=[];
  let step=loop?n:n+1;
  for(let j=0;j<=m;j++)for(let i=0;i<step;i++){
    const u=i/n,v=j/m,p=coords(loop?(u-.5)*TAU:u,v);
    pos.push(p.x,p.y,p.z);uv.push(u,v);
    if(i<n&&j<m){
      let a=j*step+i,b=j*step+(i+1)%step,c=a+step,d=b+step;
      if(flip)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c);
    }
  }
  let g=new T.BufferGeometry();
  g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
// Fibres are actual tapered, bent ribbons. Root normals are transported into
// the light frame so their highlights stay attached when the puppy turns.
function coatMat(defines){
  const strands=!!defines.FIBRES;
  const m=new T.MeshLambertMaterial({side:T.DoubleSide});
  m.customProgramCacheKey=()=>strands?'dogFur':'dogSkin';
  m.onBeforeCompile=s=>{
   const attrs=strands?'attribute vec3 root,axis,delta;attribute vec2 strandData;':'';
   s.vertexShader=attrs+'attribute vec3 pigment;varying vec3 strandColor;\n'+s.vertexShader
   .replace('#include <beginnormal_vertex>',strands?'vec3 objectNormal=normalize(axis+normalize(delta)*.081);':'vec3 objectNormal=normal;')
   .replace('#include <begin_vertex>',strands?`
      float h=position.y;
      vec3 sight=normalize(cameraPosition-(modelMatrix*vec4(root,1.)).xyz);
      vec3 across=normalize(cross(delta,sight*mat3(modelMatrix))+vec3(.0000001));
      vec3 transformed=root+h*delta+axis*(length(delta)*(.19*h*(1.-h)-.035))+across*(position.x*strandData.x);
      strandColor=pow(pigment,vec3(2.17))*(.531+.69*sqrt(h)+strandData.y*.235+.11*cos(36.*root.y+62.*root.z+48.*root.x));
   `:'vec3 transformed=position;strandColor=pow(pigment,vec3(2.17))*.785;');
   s.fragmentShader='varying vec3 strandColor;\n'+s.fragmentShader
    .replace('#include <color_fragment>','diffuseColor.rgb*=strandColor;')
    .replace('#include <normal_fragment_begin>',`float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;`)
    .replace('#include <opaque_fragment>',`
      float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight+=strandColor*(.061+.617*edge)+vec3(.1,.067,.028)*edge;
      #include <opaque_fragment>`);
  };return m
}
const undercoat=coatMat({}), furMat=coatMat({FIBRES:1});
const detail=low?.147:.269;
let fibreCount=0;
function coat(parent,g,paint,comb,density=9000,width=.005){
  const vp=g.attributes.position,vn=g.attributes.normal,ix=g.index.array;
  const colors=[],p=V(),n=V(),a=V(),b=V(),c=V(),ab=V(),ac=V(),na=V(),nb=V(),nc=V();
  for(let i=0;i<vp.count;i++){
    p.fromBufferAttribute(vp,i);n.fromBufferAttribute(vn,i);
    let col=paint(p,n);colors.push(col.x,col.y,col.z);
  }
  g.setAttribute('pigment',new T.Float32BufferAttribute(colors,3));
  let base=place(parent,g,undercoat);base.receiveShadow=base.castShadow=true;
  if(!detail)return base;
  const roots=[],normals=[],deltas=[],data=[],tints=[];
  for(let i=0;i<ix.length;i+=3){
    a.fromBufferAttribute(vp,ix[i]);b.fromBufferAttribute(vp,ix[i+1]);c.fromBufferAttribute(vp,ix[i+2]);
    ab.subVectors(b,a);ac.subVectors(c,a);
    const count=Math.floor(.5*ab.clone().cross(ac).length()*density*detail+rand());
    if(!count)continue;
    na.fromBufferAttribute(vn,ix[i]);nb.fromBufferAttribute(vn,ix[i+1]);nc.fromBufferAttribute(vn,ix[i+2]);
    for(let k=0;k<count;k++){
      let u=rand(),v=rand();if(u+v>1){u=1-u;v=1-v}
      p.copy(a).addScaledVector(ab,u).addScaledVector(ac,v);
      n.copy(na).multiplyScalar(1-u-v).addScaledVector(nb,u).addScaledVector(nc,v).normalize();
      const style=comb(p,n);if(!style)continue;
      const [x,y,z,len,lift=.42,spread=.21]=style;
      const dir=V(x,y,z);dir.addScaledVector(n,-dir.dot(n)).normalize();
      dir.addScaledVector(n,lift).add(V(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(spread*2));
      dir.normalize().multiplyScalar(len*(.61+rand()*.69+pow(rand(),12)*.35));
      const col=paint(p,n);
      roots.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);deltas.push(dir.x,dir.y,dir.z);
      data.push(width*(.58+.68*rand())/sqrt(detail),rand()*2-1);
      tints.push(col.x,col.y,col.z);
    }
  }
  let hairs=new T.InstancedBufferGeometry();
  hairs.setAttribute('position',new T.Float32BufferAttribute([-1,0,0, 1,0,0, -.62,.58,0, .62,.58,0, 0,1,0],3));
  hairs.setIndex([0,1,2,1,3,2,2,3,4]);
  for(let [name,arr,size] of [['root',roots,3],['axis',normals,3],['delta',deltas,3],['strandData',data,2],['pigment',tints,3]])
    hairs.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(arr),size));
  hairs.setAttribute('normal',hairs.attributes.axis);
  hairs.instanceCount=roots.length/3;fibreCount+=hairs.instanceCount;
  let shell=place(parent,hairs,furMat);shell.castShadow=false;shell.receiveShadow=true;shell.frustumCulled=false;shell.raycast=()=>{};
  return base;
}
const honey=()=>rgb(0xe28334), milk=()=>rgb(0xfff5dd),toast=()=>rgb(0x9c451c);
const wisps=(x,y,z)=>.019*sin(38*x+sin(23*y)+12*z)+.005*sin(69*y-47*z+23*x)+.004*cos(75*x-43*y);


// Face. A single surface runs from nape to forehead, brows, nose bridge and jowls.
const faceWidth=y=>.905*pow(max(0,1-(y/.821)**2),.467)*(1-.036*y+.074*bell((y+.26)/.235));
const faceDepth=y=>.782*pow(max(0,1-(y/.821)**2),.44);
function cheeks(x,y){
  const a=abs(x);
  return .285*bell(pow(a/.39,2))*bell((y+.294)/.254)
      +.058*blob((a-.157)/.118,(y+.32)/.124)
      -.055*blob((a-.425)/.177,(y-.02)/.161)
      +.036*blob((a-.43)/.247,(y-.203)/.086)
      +.224*blob(x/.341,(y+.564)/.167)+.032*blob((a-.157)/.135,(y+.34)/.089);
}
function faceZ(x,y){
  let c=sqrt(max(0,1-(x/faceWidth(y))**2));
  return c*faceDepth(y)+cheeks(x,y)*smooth(.1,.65,c);
}
const skull=surface(176,118,(u,v)=>{
  const y=.82099*sin((v-.5)*PI),x=faceWidth(y)*sin(u);
  return V(x,y,faceDepth(y)*cos(u)+cheeks(x,y)*smooth(.1,.65,cos(u)));
});
function facePaint({x,y,z}){
  const a=abs(x),j=wisps(x,y,z), front=smooth(.04,.55,z), eye=blob((a-.425)/.202,(y-.018)/.19)*front;
  const brow=blob((a-.446)/.148,(y-.251+.12*(a-.45))/.065)*front;
  const blaze=.059+.159*bell((y+.248)/.242)+.027*bell((y-.53)/.128);
  const white=smooth(-.027,.028,blaze-abs(x-.019*sin(y*8)-.011)+j)*smooth(-.12,.29,z);
  let line=-.243+.068*bell((a-.28)/.22)-.021*bell((a-.52)/.17)+.133*smooth(.55,.96,a)-.36*smooth(.22,-.32,z);
  const mask=smooth(-.035,.035,line-y+j+.014*sin(17*x));
  const shade=.11+.36*smooth(.3,.9,y)+.29*smooth(.45,-.33,z);
  return honey().lerp(rgb(0xb65220),shade).lerp(rgb(0xffca76),.19*bell((y+.035)/.25))
      .lerp(rgb(0xffe3ab),brow*.96).lerp(milk(),max(mask,white))
      .lerp(rgb(0x622810),eye*.82)
      .multiplyScalar(1-.16*blob((a-.67)/.24,(y-.53)/.16)-.34*blob(x/.199,(y+.253)/.097)*front-.085*blob(x/.27,(y+.54)/.14)*front-.085*bell((y+.72)/.09));
}
coat(head,skull,facePaint,({x,y,z})=>{
  const a=abs(x),f=smooth(.43,.74,z),eye=blob((a-.425)/.216,(y-.018)/.196)*f;
  const muzzle=smooth(.46,.24,a)*smooth(-.04,-.26,y)*f;
  const part=smooth(.07,.91,a),forehead=smooth(.02,.45,y);
  const noseBridge=bell(x/.174)*f;
  return [x*(1.25+f)+.068*forehead,
    mix(-1,1.15,max(forehead,noseBridge))-.28*cos(12*x),-.68,
    (.054+.076*part+.024*forehead)*(1-.94*eye)*(1-.82*muzzle),.35+.1*part,.18]
},14700,.0044);
const earBases=[];
for(const s of [-1,1]){
  // The front wall of the pinna is scooped out. The folded rim is part of the same mesh.
  const base=group(head,s*.57,.414,-.064);earBases.push({base,s});
  const earRows=[
    [-.215,-.062,.145,.12,-.05],[-.024,.016,.313,.189,-.03],[.185,.115,.385,.197,-.008],
    [.407,.209,.36,.173,.006],[.633,.31,.278,.142,.01],[.828,.39,.185,.107,.014],
    [.953,.426,.09,.068,.016],[.985,.43,.001,.001,.01]
  ];
  const earGeo=surface(100,84,(u,v)=>{
    const [y,off,w,d,z]=sections(earRows,v),c=cos(u);
    const inner=smooth(.49,.90,c)*smooth(.06,.32,y)*smooth(.904,.63,y);
    return V(s*off+w*sin(u),y,z+d*c-.172*inner-.07*s*sin(u)*w);
  });
  const shape=({x,y,z})=>{
    const h=clamp((y+.215)/1.2), l=(x-s*(.455*y+.027)) / (.315*(1-.45*h)+.001);
    return min(.752-abs(l)-.41*smooth(.56,.86,y), (y-.106)*2.7, (.845-y)*3.8, (z+.046)*6);
  };
  coat(base,earGeo,(p,n)=>{
    let {x,y,z}=p;const q=shape(p)+wisps(x,y,z)*2;
    return honey().lerp(toast(),.35+.61*smooth(.64,1,y)).lerp(rgb(0xffdb9c),smooth(-.23,.04,q))
      .lerp(rgb(0xeb927a),smooth(.01,.18,q)).lerp(rgb(0x8f3a2b),smooth(.15,.51,q)*.78)
      .multiplyScalar(.83+.17*smooth(.05,.52,y))
  },p=>{
    const q=shape(p);
    if(q>.09)return [s*.2,1,0,.023,.22,.33];
    return [s*.39+.32*sin(15*p.x),.8,-.28,
        (.057+.063*bell((p.y-.205)/.16)+.029*bell(q/.18))*(1-.62*smooth(.73,.98,p.y)),.39,.25];
  },11000,.004);
}
// Dark glassy eyes. Procedural amber iris, limbus, softbox reflection, tiny secondary glints.
const black=std(0x271413,.55), liner=std(0x361816,.73), eyes=[];
const eyeMaterial=new T.ShaderMaterial({
  vertexShader:`varying vec3 N,W;varying vec3 sphere;
    void main(){vec4 p=modelMatrix*vec4(position,1.); W=p.xyz;N=normalize(mat3(modelMatrix)*normal);
    sphere=position;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`varying vec3 N,W,sphere;
    float fall(float x){return exp(-x*x);}
    void main(){
      vec3 n=normalize(N),v=normalize(cameraPosition-W);
      vec2 P=sphere.xy-vec2(-.018,.037);
      float d=length(P),a=atan(P.y,P.x);
      vec3 iris=vec3(.268,.127,.068)*(.96-.54*P.y+.082*sin(49.*a+3.*d)+.052*sin(102.*a));
      iris+=vec3(.39,.225,.091)*fall((d-.714)*10.)*max(0.,-P.y);
      vec3 c=mix(vec3(.044,.027,.035),iris,smoothstep(.626,.674,d)*(1.-smoothstep(.779,.954,d)));
      vec3 q=reflect(-v,n);
      c+=vec3(.114,.142,.171)*smoothstep(.12,.94,q.y);
      c+=vec3(.088,.074,.056)*smoothstep(.59,.93,-q.y);
      float h=distance(q,normalize(vec3(-.49,.765,.53)));
      float b=distance(q,normalize(vec3(.29,.44,1.)));
      c+=vec3(1.,.984,.92)*(1.-smoothstep(.174,.244,h))+.13*fall(h/.44);
      c+=.68*(1.-smoothstep(.074,.099,b));
      c+=vec3(.16,.16,.178)*pow(1.-max(0.,dot(v,n)),3.);
      gl_FragColor=vec4(pow(c,vec3(2.2)),1.);
    }`
});
for(const s of [-1,1]){
  const root=group(head,s*.422,.022,faceZ(.422,.022)+.014);
  root.rotation.y=s*.424;root.scale.set(.921,.86,.875);
  const lid=group(root);
  oval(lid,liner,0,0,-.019,.174,.157,.088);
  let ball=oval(lid,eyeMaterial,0,.001,.001,.163,.148,.101);ball.rotation.y=-s*.201;
  const arc=strand(root,black,.014,[[-.150,-.014,.044],[-.104,.024,.036],[0,.047,.038],[.103,.024,.036],[.15,-.014,.044]]);
  strand(lid,liner,.012,[[-s*.154,.006,.044],[-s*.112,.106,.059],[0,.143,.058],[s*.122,.087,.051],[s*.16,-.011,.038]]);
  eyes.push({lid,arc,ball,s});
}
// A pitted triangular nose, paired nostril creases and a short philtrum.
const noseMat=std(0x261c1e,.447);
const dots=new Uint8Array(128*128);for(let i=0;i<dots.length;i++)dots[i]=rand()*255;
let grain=new T.DataTexture(dots,128,128,T.RedFormat);grain.magFilter=T.LinearFilter;
grain.minFilter=T.LinearFilter;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.needsUpdate=true;
noseMat.bumpMap=grain;noseMat.bumpScale=.0023;
const nose=group(head,0,-.202,1.059);
const noseG=surface(80,52,(u,v)=>{
  let a=(v-.5)*PI,l=sin(a),h=pow(max(0,cos(a)),.78);
  const x=.176*h*(.964+.33*l)*sp(sin(u),.91);
  return V(x,.117*l+.018*bell(x/.08)*smooth(.66,1,l),.122*sp(cos(u),.8)*h-.028*blob((abs(x)-.099)/.036,(l+.1)/.33)*max(0,cos(u)));
});
place(nose,noseG,noseMat);
for(const s of [-1,1]){
  const slit=oval(nose,flat(0x100a0b),s*.10,-.004,.086,.041,.025,.016);
  slit.rotation.y=s*.55;slit.rotation.z=.42*s;
  strand(nose,black,.007,[[s*.085,-.018,.085],[s*.122,-.018,.067],[s*.151,.01,.043]]);
}
// Smile follows the cheeks, including the curved side view.
const maw=std(0x35141b,.92), lip=std(0x3b1c16,.93), mouthPt=(t,h,extra=.018)=>{
  const x=t*.31, a=abs(t);
  const top=-.378-.036*bell((a-.46)/.292)+.014*a**2;
  const bottom=-.364-.226*pow(max(0,1-pow(a,1.72)),1.52);
  const y=mix(top,mix(bottom,top,smooth(.94,1,a)),h);
  return V(x,y,faceZ(x,y)+extra+.003*sin(h*PI)*(1-a));
};
place(head,surface(84,22,(u,v)=>mouthPt(2*u-1,1-v,.015),false,false),maw);
for(let j of [0,1]){
 let pts=Array.from({length:35},(_,i)=>mouthPt(i/17-1,j,.016).toArray());
 strand(head,lip,j?.009:.013,pts);
}
strand(head,lip,.011,[[0,-.305,1.079],[0,-.343,faceZ(0,-.343)+.024],[0,-.39,faceZ(0,-.39)+.013]]);
for(let s of [-1,1]){
  for(let [x,y,r] of [[.211,-.272,.012],[.264,-.309,.010],[.18,-.333,.010]]){
    oval(head,std(0x805137),s*x,y,faceZ(x,y)+.009,r,r,.01)
  }
}
const tongue=group(head,0,-.439,.994);
const tongueM=std(0xf67281,.41);tongueM.vertexColors=true;
const tongueG=surface(60,48,(u,v)=>{
  const h=1-v,x=.129*sin(u)*sqrt(max(.00001,1-pow(h,3.48)))*(.8+.279*sin(h*PI)+.08*h);
  return V(x,-h*.228,.015+.122*sin(h*1.81)+.041*cos(u)*sqrt(max(0,1-h*h))-.013*bell(x/.016)*(1-h));
});
let pink=[];for(let i=0;i<tongueG.attributes.position.count;i++){
  const [x,y]=V().fromBufferAttribute(tongueG.attributes.position,i).toArray();
  const f=clamp(-y/.223),k=(.22+.78*smooth(.05,.55,f))*(1-.29*bell(x/.014)*(1-f));
  pink.push(k,k*(.63+.57*f),k*(.71+.33*f))
}
tongueG.setAttribute('color',new T.Float32BufferAttribute(pink,3));place(tongue,tongueG,tongueM);


// A saddle-shaped back and a sloping chest. Sections are [z, centre Y, half width, depth].
const ribcage=[
 [-1.607,1.08,.001,.001],[-1.535,1.03,.32,.332],[-1.34,.994,.535,.511],[-1.02,1.005,.647,.596],
 [-.65,1.022,.64,.581],[-.19,1.033,.616,.573],[.206,1.054,.634,.613],[.509,1.087,.666,.7],
 [.745,1.114,.62,.703],[.977,1.149,.464,.55],[1.123,1.145,.285,.341],[1.192,1.114,.001,.001]];
const trunk=surface(108,110,(u,v)=>{
  const [z,y,w,h]=sections(ribcage,v);
  const Y=y-cos(u)*h;
  const band=smooth(-.264,-.1,.96*(Y-1.38)+.278*(z-.483));
  return V(sin(u)*w*(1-.085*band),Y,z-.065*band)
});
coat(body,trunk,({x,y,z})=>{
  const a=abs(x),f=wisps(x,y,z),bottom=.665+.054*sin(z*4)+.157*bell((z+1.6)/.18)+f;
  const bib=smooth(.54,.693,z+.24*smooth(1.35,.7,y)+.09*sin(4*y)+f);
  const bandHeight=.96*(y-1.38)+.278*(z-.483);
  const medal=blob(x/.157,(y-.916)/.149)*smooth(.97,1.14,z);
  const shade=1-.18*bell((bandHeight+.123)/.124)-.29*medal-.16*smooth(.82,.4,y)-.35*blob((z-.74)/.73,(y-1.49)/.49)-.17*blob((z+1.36)/.26,(y-1.39)/.22);
  return honey().lerp(rgb(0xbb5624),.49*smooth(.85,1.66,y)).lerp(milk(),max(bib,smooth(.06,-.04,y-bottom)))
    .multiplyScalar(shade*(1-.13*bell((a-.39)/.22)*bell((y-.65)/.38)))
},({x,y,z})=>[x*.72,-.92,z>.54?.18:-.97,
  (.078+.058*bell((z-.72)/.61))*(1-.88*bell((.96*(y-1.38)+.278*(z-.483))/.192)),.48,.29],8400,.0053);
const neck=surface(90,50,(u,v)=>{
  let k=bell((v-.496)/.342);
  return V((.49+.164*k)*sin(u),1.017+.926*v-.18*cos(u),
    .478+.158*v+(.517+.093*k+.099*k*smooth(.1,-.47,cos(u)))*cos(u));
});
coat(body,neck,({y,z})=>honey().lerp(milk(),smooth(.34,.7,z)).multiplyScalar(.72),
    p=>[p.x,-1,-.5,.042],6300,.005);
const pawCenters=[],stride=[];
let handshake,pads;
for(const s of [-1,1])for(const back of [true,false]){
  const x=s*(back?.448:.37),z=back?-1.005:.653+(s===1?.045:-.04);
  const leg=group(dog,x,0,z);leg.rotation.y=s*(back?.19:.079);
  const shape=back?[
    [.003,.015,.022,.105],[.008,.176,.24,.122],[.119,.221,.302,.11],[.229,.21,.252,.081],
    [.313,.191,.21,.00],[.425,.186,.202,-.043],[.55,.219,.25,.024],[.704,.25,.333,.093],
    [.905,.251,.374,.064],[1.16,.215,.28,.02],[1.382,.01,.01,0]
  ]:[
    [.003,.015,.02,.137],[.009,.186,.237,.136],[.13,.229,.305,.122],[.225,.228,.27,.099],
    [.33,.202,.205,.034],[.463,.184,.199,.008],[.648,.205,.225,0],[.847,.224,.236,-.026],
    [1.055,.167,.18,-.054],[1.246,.01,.01,-.032]];
  const limb=surface(88,62,(u,v)=>{
    let [y,w,d,z0]=sections(shape,v),a=cos(u);
    const groove=bell((abs(u)-.395)/.065)*smooth(.296,.135,y);
    return V(w*sin(u),y-.022*groove*bell((y-.21)/.085),z0+d*a-.043*groove);
  });
  coat(leg,limb,({x,y,z})=>{
    const socks=(back?.362:.49)+.049*sin(11*x+z*5)+wisps(x,y,z);
    const dip=blob((abs(x)-.085)/.019,(y-.157)/.093)*smooth(.29,.362,z);
    return honey().lerp(milk(),smooth(socks+.041,socks-.039,y)).multiplyScalar(
        1-.41*dip-.26*smooth(.41,.94,y)-.095*bell((y-.32)/.072)-.074*smooth(.04,-.14,z))
  },({x,y,z})=>[x*.55,-1,.31,
      (.04+.032*smooth(.27,.46,y))*(.48+.52*smooth(.08,.19,y)),.27,.19],9600,.0041);
  if(s===1 && !back){
    // When offered, this paw pivots from the shoulder and turns its pads toward the visitor.
    handshake=group(dog,x,.744,z);
    handshake.add(leg);leg.position.set(0,-.744,0);
    pads=group(leg);
    const bean=std(0x874337,.84),beanPink=std(0xa95647,.79);
    oval(pads,bean,0,-.009,.056,.106,.022,.086);
    for(let sign of [-1,1]){
      oval(pads,bean,sign*.067,-.009,.019,.063,.021,.059);
      oval(pads,beanPink,sign*.134,.008,.168,.04,.031,.051).rotation.y=sign*.42;
      oval(pads,beanPink,sign*.05,-.002,.239,.044,.03,.057).rotation.y=sign*.17;
    }
  }
  const axle=s===1&&!back?handshake:group(dog,x,.744,z);
  if(axle!==handshake){axle.add(leg);leg.position.set(0,-.744,0)}
  stride.push({axle,k:s*(back?1:-1)});
  pawCenters.push([x+s*(back?.019:.011),0,z+.118]);
}
// The tail follows a curved spine. Its end curls towards the back, with a cream tip.
const tail=group(dog,0,1.198,-1.29);
const tailPath=new T.CatmullRomCurve3([
  V(0,0,0),V(.10,.056,-.275),V(.23,.25,-.582),V(.27,.58,-.718),
  V(.257,.844,-.633),V(.168,1.003,-.41),V(.042,1.015,-.243),V(-.083,.955,-.111)]);
const plume=surface(64,85,(u,v)=>{
  let p=tailPath.getPoint(v),t=tailPath.getTangent(v);
  const side=V(1,0,0).cross(t).normalize(), right=t.clone().cross(side);
  const r=sections([[.14],[.169],[.21],[.238],[.233],[.175],[.119],[.001]],v)[0];
  return p.addScaledVector(side,r*cos(u)).addScaledVector(right,r*sin(u)*.91);
});
coat(tail,plume,({x,y,z})=>{
  const band=smooth(.665,.81,y+.22*(z+.62)+wisps(x,y,z)*2);
  return honey().lerp(rgb(0xbf5423),.44).lerp(milk(),band).multiplyScalar(.82+.18*smooth(.12,.57,y))
},({x,y,z})=>[-.13,-z-.41,y-.51,.106+.046*bell((y-.6)/.37),.43,.24],8700,.0053);
// Turquoise woven collar, edge piping, brass clasp and a stamped paw medallion.
const collar=group(body,0,1.38,.483);
collar.rotation.x=.282;
const leather=std(0x403a2c,.748),edging=std(0x967449,.57);
const bandGeo=surface(112,32,(u,v)=>{
  let [y,w]=sections([[-.125,-.06],[-.123,-.016],[-.111,.002],[-.079,.008],[.076,.009],[.109,.004],[.121,-.015],[.124,-.07],[.103,-.08],[-.113,-.08],[-.125,-.06]],v);
  return V((.716+w)*sin(u),y,(.798+w)*cos(u))
});
leather.side=T.DoubleSide;leather.bumpMap=grain;leather.bumpScale=.001;place(collar,bandGeo,leather);
for(const j of [-1,1]){
  const curve=new T.CatmullRomCurve3(Array.from({length:48},(_,i)=>V(.723*sin(TAU*i/48),j*.091,.806*cos(TAU*i/48))),true);
  place(collar,new T.TubeGeometry(curve,120,.012,8,true),edging)
}
const gold=std(0xf6b542,.32,.41),bronze=std(0x9b5220,.46,.22);
// Topstitched edges, keeper and rivets.
const thread=new T.InstancedMesh(new T.CapsuleGeometry(.0038,.023,3,5),std(0x7fd9c5,.88),208);
const helper=new T.Object3D();
for(let k=0;k<208;k++){
  const a=k*TAU/104;
  helper.position.set(.726*sin(a),k<104?-.064:.064,.809*cos(a));
  helper.rotation.set(0,a,PI*.5,'YXZ');helper.updateMatrix();thread.setMatrixAt(k,helper.matrix)
}
collar.add(thread);
const keeper=group(collar,0,-.038,.799);
oval(keeper,leather,0,-.008,0,.056,.108,.021);
oval(keeper,gold,0,.008,.016,.024,.022,.014);
for(const sign of [-1,1]){
  const rivet=oval(collar,gold,sign*.544,.0,.534,.032,.032,.018);rivet.rotation.y=sign*.87;
}
const badge=group(body,0,1.076,1.275);
place(badge,new T.TorusGeometry(.064,.018,14,40),gold,0,.013,0);
const coin=group(badge,0,-.166,0);
const disc=place(coin,new T.CylinderGeometry(.14,.14,.039,64),gold);
disc.rotation.x=PI*.5;
place(coin,new T.TorusGeometry(.131,.012,10,64),gold,0,0,.022);
oval(coin,bronze,0,-.024,.023,.053,.041,.007);
for(const s of [-1,1]){
  oval(coin,bronze,.036*s,-.046,.023,.028,.025,.006);
  oval(coin,bronze, .066*s,.019,.023,.017,.024,.007).rotation.z=-s*.5;
  oval(coin,bronze,.026*s,.055,.023,.02,.027,.007).rotation.z=-s*.21;
}


function pose(t,walk=0){
  const age=t-petAt,joy=smooth(0,.15,age)*smooth(2.2,.79,age);
  const offer=smooth(.19,.68,age)*smooth(2.37,1.83,age);
  const bend=offer*(1.357+.084*sin(10*age));
  pads.position.y=.042*(1.-smooth(.12,.43,offer));
  pads.visible=offer>.15;
  for(const {axle,k} of stride){
    const force=walk*(1-offer);
    axle.rotation.x=force*k*.536*sin(t*13.44);
    axle.position.y=.744+.121*force*max(0,k*cos(t*13.44))
  }
  handshake.rotation.set(handshake.rotation.x-bend,.192*offer,.124*offer,'YXZ');
  studio.uniforms.lift.value=smooth(0,.84,offer);
  const breath=sin(t*3.15), pant=sin(t*10.7);
  const wave=(t+3)%10.9, listen=smooth(.1,.47,wave)*smooth(2.43,1.88,wave);
  const yaw=.362+.09*sin(t*1.73)+.102*listen+.244*pointer.x;
  const tilt=.096+.032*sin(2*t)-listen*.32+joy*.148*sin(age*8);
  body.scale.y=1+.009*breath+.013*offer;
  body.position.x=-.037*offer; head.position.x=-.102*offer;
  head.scale.set(.675,.708,.972);
  head.position.z=1.003;head.position.y=1.957+.013*breath+.038*listen+.064*joy*sin(age*10.5);
  head.rotation.set(-.045+.024*sin(2.3*t)-.119*listen-.14*pointer.y-.167*joy,yaw+.104*offer,tilt-.157*offer,'YXZ');
  for(const {base,s} of earBases){
    const flick=bell((t%5.5-1.34-.156*s)/.18);
    base.rotation.set(.075+.092*flick+.11*joy*cos(15*age+s),s*(.188-.096*listen),s*(.04+.019*breath-.16*flick-.073*joy)-.057*listen);
  }
  let blink=max(bell(((t+1)%4.71-3.03)/.075),bell((t%10.9-8.48)/.069),.99*smooth(.091,.218,age)*smooth(.856,.735,age));
  for(const {lid,arc,ball,s} of eyes){
    lid.scale.y=max(.17,1-blink*.863);
    lid.scale.z=1.-blink*.71;
    lid.visible=blink<.56;arc.visible=!lid.visible;
    ball.rotation.y=-s*.201+pointer.x*.07;ball.rotation.x=-pointer.y*.07;
  }
  tail.rotation.y=.165+.33*sin(t*5.37)+.10*sin(t*10.74+.94)+joy*.45*sin(15*age);
  tail.rotation.x=.058*sin(t*5.37-1.1)+joy*.14;
  tail.rotation.z=-.09+.08*cos(t*5.37);
  tongue.rotation.x=.067*pant+.15*joy*sin(17*age);
  tongue.scale.y=1+.045*pant+.13*joy;
  badge.rotation.z=.039*sin(t*3)+.21*joy*cos(11*age);
}
return {dog,pose,wave:(now)=>petAt=now}; }

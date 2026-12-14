// Linear HDR pipeline • oblique reflection, depth-aware ambient occlusion, light shafts and bloom
const target=(w,h,depth)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:depth,depthTexture:depth?new T.DepthTexture(w,h,T.UnsignedIntType):null});
const mainRT=target(1,1,true),reflectRT=target(1,1,true),glowRT=target(1,1,false);
mainRT.samples=low?0:min(2,renderer.capabilities.maxSamples);
const mirror=new T.PerspectiveCamera(),reflectVP=new T.Matrix4();
const stage=new T.Scene(), lens=new T.OrthographicCamera(-1,1,1,-1,.1,4);
const panel=new T.Mesh(new T.PlaneGeometry(2,2));stage.add(panel);panel.frustumCulled=false;
const lensSettings={value:V(4,0,1)};
let cameraMode=false,camZoom=1,camSaved=null;
let quality=low?0:params.has('ultra')?2:1;
function fovSet(){
 const fov=cam.aspect<.85?min(89,76+(.85-cam.aspect)*34):66;
 cam.fov=2*Math.atan(Math.tan(fov*PI/360)/camZoom)*180/PI;cam.updateProjectionMatrix();
}
const resolution={value:new T.Vector2(1,1)},screenSun={value:V()},sunVis={value:1};
const quad=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const threshold=new T.ShaderMaterial({uniforms:{image:{value:mainRT.texture},res:resolution},vertexShader:quad,
 fragmentShader:`varying vec2 v;uniform sampler2D image;uniform vec2 res;
 void main(){
  vec3 light=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec3 c=texture2D(image,v+vec2(float(i),float(j))*1.295/res).rgb;
   light+=c*smoothstep(.745,1.62,max(c.r,max(c.g,c.b)));
  }
  gl_FragColor=vec4(light/9.,1.);
 }`});
const whirl={value:new T.Vector2()};
// Spatially blended corrections from the reference workprints. These follow
// the camera in world space, even between the named habitats and on a flight.
const clearGrade={value:0};
const curve={value:new T.Vector4()},cast={value:new T.Vector3()};
function printLight(){
 clearGrade.value=inSky()?0:summerLight.value;
 const p=cam.position;
 const zone=(x,z,r,w)=>1-ss(r,w,hypot(p.x-x,p.z-z));
 const atrium=zone(0,40,9,20),forest=zone(-35,-24,9,23),
       pass=zone(36,14,8,21),cove=zone(87,-157,38,67),
       lake=zone(-39,7,10,24),prairie=zone(134,50,29,59),
       cat=zone(-24.9,41,4,11),high=ss(11,30,p.y)*(1-prairie),glacier=zone(26,-27,14,24);
 const clear=1-.8*storm.value.y-.4*storm.value.z,day=1-night;
 const amber=day*max(0,clear);
 const ridge=zone(166,2,13,35);
 const bridge=ridge*(1-ss(60,75,p.y)),panorama=ridge-bridge,gate=zone(216,-60,20,40),flower=zone(0,12,7,19);
 const airborne=mode==='fly'?1:0;
 const sailing=mode==='balloon'?1:0;
 const closeup=forest*(1-ss(1.5,3.4,lensSettings.value.x))*ss(1.1,1.4,camZoom);
 curve.value.set(1.122+.091*lake+.115*cove-.077*storm.value.y,
    (.037*atrium+.054*prairie-.052*pass-(.078+.098*storm.value.z+(mode==='fish'?.058:0))*lake-.101*high-.238*cove+.168*bridge+.129*gate-.103*flower+.021*sailing-.121*panorama)*day-.052*night+.025*forest+.047*glacier-.104*closeup,
    1.066+.083*pass+.103*forest+.022*cat+.139*prairie-.108*glacier+.153*bridge+.24*panorama+.11*high+.146*airborne-.204*closeup,
    cove*day);
 cast.value.set(amber*(.025*atrium+.046*prairie+.026*cat+.014*lake+.032*high+.026*pass-.063*cove-.05*bridge+.031*panorama+.079*airborne+.02*flower)+.012*glacier+.036*storm.value.z*lake+.042*closeup,
   -.037*cat-.034*pass-.019*cove+.024*glacier-.018*high+.027*storm.value.z*lake,forest*(1-closeup));
 if(p.x< -193){curve.value.set(1.208,.049*day-.078*night,1.185,0);cast.value.set(.018*amber,-.017,0)}
 if(inSky()){curve.value.set(1.08,-.112,.651,0);cast.value.set(.07,.015,0)}
}
const grade=new T.ShaderMaterial({uniforms:{clearGrade,curve,filmBias:cast,whirl,image:{value:mainRT.texture},depth:{value:mainRT.depthTexture},glow:{value:glowRT.texture},res:resolution,lightAt:screenSun,intensity:sunVis,dark:shade,atm:storm,lensSettings},
 vertexShader:quad,fragmentShader:`
 varying vec2 v;uniform sampler2D image,depth,glow;
 uniform vec4 curve;uniform vec3 filmBias;
 uniform float clearGrade,intensity,dark;uniform vec2 whirl;uniform vec4 atm;
 uniform vec2 res; uniform vec3 lightAt,lensSettings;
 uniform sampler2D airLayer;uniform float useVeil;
 #ifdef WALK_KERNEL
  const int AO_TAPS=6, BLOOM_TAPS=9, RAY_TAPS=11;
 #else
  const int AO_TAPS=9, BLOOM_TAPS=15, RAY_TAPS=26;
 #endif
 float zAt(vec2 p){float z=texture2D(depth,p).r;return .042/(1.-z*(1.-.042/490.));}
 float grains(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 vec3 aces(vec3 x){return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);}
 void main(){
  vec3 col=texture2D(image,v).rgb;
  float z=zAt(v);
  // Depth-dependent circle of confusion with a near-foreground rejection pass.
  if(lensSettings.y>.005){
    float defocus=abs(1.-lensSettings.x/z);
    float radius=clamp(defocus*lensSettings.y*.015,0.,.042);
    if(radius*res.y>.51){
     float wSum=1.;
     vec3 sum=col;
     vec2 p=vec2(1.,0.);
     for(int j=0;j<38;j++){
       p=mat2(-.737369,.67549,-.67549,-.737369)*p;
       float rr=sqrt((.5+float(j))/38.);
       vec2 uv=v+radius*rr*p*vec2(res.y/res.x,1.);
       float Z=zAt(uv);
       float w=1.-smoothstep(.014,.19,(z-Z)/z);
       if(z<lensSettings.x)w=1.;
       vec3 c=texture2D(image,uv).rgb;
       w*=1.+.16*dot(c,c);
       sum+=c*w;
       wSum+=w;
     }
     col=sum/wSum;
    }
  }
  float occlusion=0.;
  float rnd=grains(gl_FragCoord.xy);
  if(z<52.){
   float rad=clamp(.331*res.y/z,3.,58.);
   vec2 ray=vec2(cos(rnd*6.283),sin(rnd*6.283));
   for(int j=0;j<AO_TAPS;j++){
     ray=mat2(-.737,.676,-.676,-.737)*ray;
     float k=.19+.832*float(j)/float(AO_TAPS-1);
     vec2 off=ray*rad*k/res;
     float diff1=z-zAt(v+off),diff2=z-zAt(v-off);
     float bias=.006+.0014*z;
     float a=clamp(diff1-bias,0.,.45),b=clamp(diff2-bias,0.,.45);
     float f1=(1.-smoothstep(.23,1.31,diff1))*smoothstep(0.,.069*k+.011,a);
     float f2=(1.-smoothstep(.23,1.31,diff2))*smoothstep(0.,.069*k+.011,b);
     occlusion+=(f1+f2)*smoothstep(-.005,.085*k+.002,diff1+diff2);
   }
  }
  col*=1.-min(.46,occlusion*.468/float(AO_TAPS))*(1.-smoothstep(24.,52.,z))*(1.-smoothstep(6.,28.,z)*min(1.,atm.z+.843*atm.y));
  vec3 bloom=vec3(0.);
  vec2 ray=vec2(.0039,.0021);
  for(int i=0;i<BLOOM_TAPS;i++){
    ray=mat2(-.787,.722,-.722,-.787)*ray;
    bloom+=texture2D(glow,v+ray*vec2(res.y/res.x,1.)*(1.+3.64*float(i)/float(BLOOM_TAPS-1))).rgb;
  }
  col+=bloom*(.21-.137*clearGrade)/float(BLOOM_TAPS);
  vec2 delta=lightAt.xy-v;float haze=0.;
  if(intensity>.001){
   for(int i=0;i<RAY_TAPS;i++){
    vec2 point=v+delta*(float(i)+rnd)*.99788/float(RAY_TAPS);
    float Z=zAt(point);
    haze+=smoothstep(12.,92.,Z)*(.39+.61*float(i)/float(RAY_TAPS-1));
   }
   haze*=26./float(RAY_TAPS);
   float d=length(delta*vec2(res.x/res.y,1.));
   float open=smoothstep(.18,.975,haze/17.7);
   float veil=.00147*exp(-2.38*d)+.0039*exp(-12.*d);
   col+=vec3(1.,.709,.356)*intensity*(1.-.63*clearGrade)*(haze*veil*(.8+1.41*smoothstep(3.,18.,z))+open*exp(-19.*d)*.239);
  }
  if(useVeil>.5){
    vec2 texel=1./vec2(textureSize(airLayer,0));vec4 total=vec4(0.);
    for(int u=-1;u<=1;u++)for(int k=-1;k<=1;k++){
      #ifdef WALK_KERNEL
       if(u*k!=0)continue;
      #endif
      vec4 a=texture2D(airLayer,v+vec2(float(u),float(k))*.94*texel);
      float b=exp(-abs(min(z,185.)-a.g)*.98/max(.81,z*.237));
      total+=vec4(a.r,a.b,a.a,1.)*b;
    }
    vec3 mist=total.xyz/max(.29,total.w);
    float gold=mist.z*(1.-atm.x);
    vec3 skyLight=mix(vec3(.261,.397,.521),vec3(.897,.626,.362),.79*gold);
    skyLight=mix(skyLight,mix(vec3(.159,.505,.947),vec3(.708,.99,1.17),gold),clearGrade);
    skyLight=mix(skyLight,vec3(.411,.483,.533),atm.y*.91);
    skyLight=mix(skyLight,vec3(.683,.349,.274),curve.w*(.12+.69*gold));
    skyLight=mix(skyLight,vec3(.026,.079,.15),dark);
    col=mix(col,skyLight,mist.y*(.762-.33*curve.w)*(1.-clearGrade*mix(.713,.962,step(395.,z))));
    col+=mix(vec3(1.,.821,.543),vec3(.87,.967,1.),clearGrade)*mist.x*(1.-clearGrade*.53);
  }
  col+=vec3(.004,.009,.018)*smoothstep(7.,47.,z)*(1.-.79*clearGrade);
  col*=lensSettings.z;
  col*=1.+clearGrade*mix(.159,.002,step(395.,z));
  col*=mix(vec3(1.06,1.029,.986),vec3(.941,.989,1.06),atm.x)*(1.-.163*atm.z);
  col=mix(col,aces(col*.852),.968);
  col=mix(col,col*vec3(.91,.968,1.13),.691*(1.-smoothstep(.02,.286,dot(col,vec3(.23,.68,.09)))));
  col=pow(max(col,vec3(0.)),vec3(.476));
  col=mix(vec3(dot(col,vec3(.255,.68,.065))),col,.814+.146*clearGrade);
  col=col*vec3(1.013,1.004,.982)+vec3(.011,.015,.023);
  // Edge-preserving local contrast. Bound the contribution of emissive
  // highlights so that a star or a lantern cannot outline its neighbours.
  vec3 weights=vec3(.2126,.7152,.0722);
  float y=dot(weights,col);
  #ifndef WALK_KERNEL
  vec2 hop=vec2(max(1.25,res.y*.0023))/res;
  vec3 frame=texture2D(image,v).rgb;
  vec3 ring1=texture2D(image,v+vec2(hop.x,0.)).rgb+texture2D(image,v-vec2(hop.x,0.)).rgb+
    texture2D(image,v+vec2(0.,hop.y)).rgb+texture2D(image,v-vec2(0.,hop.y)).rgb;
  float micro=log2((.062+dot(frame,weights))/(.062+.25*dot(ring1,weights)));
  y+=.043*clamp(micro,-.9,.9)*(1.-smoothstep(.14,1.35,abs(lensSettings.x/z-1.)*lensSettings.y*9.));
  #endif
  float tone=clamp(y,0.,1.);
  float mid=4.*tone*(1.-tone);
  float l=y+(curve.x-1.)*(tone-.47)*mid+curve.y*mid;
  // Keep rolloff gentle across the transition to fog.
  float knee=smoothstep(.42,.96,tone)*(1.-smoothstep(.86,1.1,tone));
  l-=knee*(.033+.092*dark+.072*curve.w)*(1.-.88*atm.y);
  float split=smoothstep(.12,.98,tone);
  vec3 tint=vec3(filmBias.x,filmBias.y,-filmBias.x);
  tint+=vec3(-.091,-.018,.107)*curve.w*(1.-split);
  tint+=vec3(-.038,.013,.03)*filmBias.z*(1.-split);
  // Clear weather has its own sky white point. Suppress the warm lens
  // bias on the sky and mix it lightly into the sunlit ground.
  float skyPixel=step(395.,z);
  float key=clearGrade*(1.-skyPixel);
  float bright=y+.031*mid+.102*(tone-.45)*mid;
  l=mix(l,mix(bright,y+.019,skyPixel),clearGrade*.793);
  float chroma=mix(curve.z,mix(1.159,1.073,skyPixel),clearGrade*.866);
  col=vec3(l)+(col-vec3(dot(col,weights)))*chroma+mid*tint*(1.-.784*clearGrade);
  col+=key*(1.-tone)*vec3(.013,.032,.055);
  col*=1.-(.184-.116*clearGrade)*dot(v-.5,v-.5)*1.22;
  col+=(rnd-.5)*.008;
  if(whirl.x>.001){
    vec2 delta=(v-.5);
    float d=length(delta);
    vec3 zoom=vec3(0.);
    for(int i=0;i<12;i++){
      float k=float(i)*.044*whirl.x;
      zoom+=pow(aces(texture2D(image,.5+mat2(1.-k,k*.23,-k*.23,1.-k)*delta).rgb),vec3(.47));
    }
    col=mix(col,zoom/12.,whirl.x*.88)+whirl.x*vec3(.11,.064,.214)*d;
  }
  col=mix(col,vec3(.016,.008,.059),whirl.y);
  gl_FragColor=vec4(col,1.);
 }`});
// Fewer full-screen taps while exploring. The full kernel stays in use
// for the camera, high-resolution exports and ultra quality.
const walkingGrade=new T.ShaderMaterial({
 uniforms:grade.uniforms,vertexShader:quad,defines:{WALK_KERNEL:1},fragmentShader:grade.fragmentShader
});
// Store bathymetry at the same world coordinates as the three walkable shores.
// R/G/B = depth at Starfall, Ice Bay, Niu Marsh. A = shadows under floating pads.
const soundings=(()=>{
  const side=384,buf=new Uint8Array(side*side*4);
  const pack=y=>Math.round(255*cl(-y*.454545));
  for(let j=0;j<side;j++)for(let i=0;i<side;i++){
    const u=(i+.5)/side-.5,v=(j+.5)/side-.5,idx=(i+side*j)*4;
    buf[idx]=pack(ground(-39+u*40,6+v*40));
    buf[idx+1]=pack(highland(frontier[2],87+u*96,-157+v*96));
    buf[idx+2]=pack(bankRise(u*164,v*164));
  }
  const map=new T.DataTexture(buf,side,side);
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  function pads(rows){
    for(const [x,,z,w] of rows){
      let a=((x+39)/40+.5)*side,b=((z-6)/40+.5)*side,r=(w+.112)*side/40;
      for(let j=floor(b-r);j<=b+r;j++)for(let i=floor(a-r);i<=a+r;i++){
        const idx=(i+j*side)*4+3;
        buf[idx]=max(buf[idx],floor(255*ss(1,.42,hypot(i+.5-a,j+.5-b)/r)))
      }
    }
    map.needsUpdate=true
  }
  return {map,pads}
})();
// Repeatable distance-to-ridge field for wave caustics and the edges of foam.
// Mip levels let the filaments fall away in the distance without glittering.
const capillaryMap=(()=>{
 const n=256,m=12,b=new Uint8Array(n*n*4);
 let r=589;
 const next=()=>((r=Math.imul(1664525,r)+1013904223)>>>0)/4294967296;
 const seed=Array.from({length:m*m},()=>[.14+.72*next(),.14+.72*next()]);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=(x+.5)*m/n,v=(y+.5)*m/n;
    let a=8,d=9,du=0,dv=0;
    for(let j=floor(v)-1;j<=floor(v)+1;j++)for(let i=floor(u)-1;i<=floor(u)+1;i++){
      const p=seed[(i+m)%m+((j+m)%m)*m];
      const dx=u-i-p[0],dy=v-j-p[1],r=dx*dx+dy*dy;
      if(r<a){d=a;a=r;du=dx;dv=dy}else if(r<d)d=r
    }
    const edge=sqrt(d)-sqrt(a),offset=4*(x+y*n);
    b[offset]=255*exp(-edge*edge*161);b[offset+1]=255*cl(sqrt(a));
    b[offset+2]=255*cl(du*.51+.5);b[offset+3]=255*cl(dv*.51+.5)
 }
 const map=new T.DataTexture(b,n,n);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;map.needsUpdate=true;
 return map
})();
const waterBirds=animals.filter(a=>a.i===5);
const wakes=waterBirds.map(()=>V());
Object.assign(waterMat.uniforms,{islandFoot:{value:islets.map(({x,z,r})=>new T.Vector3(x,z,.83*r))},cloudSheet:{value:tex.cloudlight},fair:summerLight,lakeSun:{value:sunDir},bathymetry:{value:soundings.map},cellTex:{value:capillaryMap},sandTex:{value:tex.sand},gravelTex:{value:tex.rock},callTime:{value:47},dusk:polarSun,wakes:{value:wakes},atm:storm,refl:{value:reflectRT.texture},reflection:{value:reflectVP},mirrorPower:{value:0},noiseTex:{value:tex.snow}});
waterMat.fragmentShader=seascapeGL+`
 varying vec3 w;
 uniform vec3 wakes[3];uniform float callTime,tm,dark,mirrorPower,dusk;uniform vec4 atm;
 uniform sampler2D refl,noiseTex,bathymetry,cellTex,sandTex,gravelTex,surfaceWind;uniform vec3 lakeSun;
 uniform mat4 reflection;
 uniform vec3 islandFoot[${islets.length}];
 void main(){
   vec3 V=normalize(cameraPosition-w);float d=distance(w,cameraPosition);vec2 p=w.xz;
   // Interference of capillary waves, a longer swell and a circular waterfall wake.
   vec2 wind=vec2(.026,.017)*tm;
   vec2 q=p*vec2(.592,.868);
   vec2 sw=texture2D(noiseTex,p*.073+wind*.341).rg-.653;
   float phase=dot(q,vec2(.721,1.414))+sw.r*1.32;
   float x=sin(phase*3.06+tm*.84)+.54*sin(dot(q,vec2(4.62,-9.11))+2.4*tm-1.69*sw.x);
   vec2 r=p-vec2(-48.6,2.14);float impact=length(r);
   vec2 v1=normalize(vec2(.73,.97));
   vec2 ripples=v1*.022*x+.028*vec2(-.96,.29)*sin(dot(p,vec2(-4.21,2.86))+2.*tm+3.*sw.r);
   vec2 uvP=p*vec2(.397,.314)+wind*1.313;
   vec2 uvB=mat2(.63,.49,-.49,.63)*uvP*1.231-2.*wind;
   vec2 n1=texture2D(noiseTex,uvP*.48).rg;
   vec2 n2=texture2D(noiseTex,uvB*.48).rg;
   vec2 delta=vec2(n1.x-n2.x,texture2D(noiseTex,uvP*.67+.47).r-texture2D(noiseTex,uvB+.108).r);
   vec2 fineFlow=texture2D(noiseTex,p*vec2(1.217,3.746)+wind*2.1).rg-texture2D(noiseTex,p*vec2(1.412,2.917)-wind*2.9).gr;
   ripples+=delta*.245+fineFlow*.282*(1.-smoothstep(8.,34.,d));
   ripples+=r/max(.001,impact)*sin(impact*7.51-4.1*tm+delta.x*10.+1.8*sw.y+sin(p.x*5.)*.28)*.079*(1.-smoothstep(1.,7.,impact));
   vec2 boxCoord=p*1.864;
   float drops=0.;
   for(int i=0;i<3;i++){
     vec2 dr=p-wakes[i].xy;float radius=length(dr);
     float phaseD=(radius-.23*wakes[i].z)*33.-tm*5.3;
     float crest=(1.-smoothstep(.09,1.07,radius))*sin(phaseD)*smoothstep(.081,.18,radius);
     ripples+=dr/max(.008,radius)*.078*crest;
     drops+=max(0.,crest)*.647;
   }
   if(atm.z>.01)for(int row=-1;row<=1;row++)for(int j=-1;j<=1;j++){
     vec2 cell=floor(boxCoord)+vec2(float(row),float(j));
     float rnd=fract(sin(dot(cell,vec2(76.18,96.77)))*8949.);
     float t=fract(tm*1.42+rnd*20.);
     vec2 ctr=cell+.2+.6*fract(vec2(91.936,32.177)*rnd);
     vec2 v=boxCoord-ctr;
     float distR=length(v);
     float ring=distR-t*.618+dot(delta,vec2(.032,-.033))*t;
     float fadeI=(1.-t)*(1.-smoothstep(9.,26.,d));
     float outer=exp(-ring*ring*4134.);
     float inner=exp(-pow(abs(ring+.104),2.)*841.)*smoothstep(.11,.42,t);
     float pulse=(outer+.535*inner)*fadeI*atm.z;
     float flash=(1.-smoothstep(.015,.044,distR))*(1.-smoothstep(0.,.22,t));
     vec2 direction=v/max(distR,.001);
     drops+=pulse*(.24+.344*abs(direction.x)+.529*max(0.,direction.y))+.921*flash*atm.z;
     ripples+=direction*(pulse*.175+.29*flash*atm.z);
   }
   float response=0.;
   if(p.x< -193.){
      vec2 lakeCoord=p-vec2(-314.,112.);
      vec2 hoofPoint=mat2(.387,-.922,.922,.387)*lakeCoord;
      float hoofRange=length(vec2(abs(hoofPoint.x)-3.86,hoofPoint.y>0.?hoofPoint.y-9.37+3.16*sign(hoofPoint.x):hoofPoint.y+11.76-1.233*sign(hoofPoint.x)));
      float arc=length(lakeCoord)+sw.x*.86+.23*delta.x;
      float beat=arc-max(0.,callTime-1.21)*8.;
      float plume=1.-smoothstep(.87,7.3,hoofRange);
      float crown=sin(8.76*hoofRange-3.71*tm+sw.x*4.27);
      response=plume*pow(.5+.5*crown,6.)*.529+.256*plume;
      response+=exp(-.054*beat*beat)*pow(.5+.5*cos(4.34*beat),4.)*smoothstep(1.5,2.6,callTime);
      ripples*=.526;
      ripples+=normalize(lakeCoord+.001)*(.187*response+.026*crown*plume);
   }
   ripples*=1.+.77*atm.w;
   vec3 N=normalize(vec3(ripples.x,1.,ripples.y));
   vec4 uv=reflection*vec4(w,1.);
   vec2 uvR=(uv.xy/uv.w)*.5+.5+ripples*vec2(.082,.129);
   float lake=length((p+vec2(39.,-6.))*vec2(1.,1.14))+.71*sin(.37*p.x+p.y*.19)+.33*cos(p.y*.56);
   float bay=1.-smoothstep(55.,85.,distance(p,vec2(87.,-157.)));
   float marsh=1.-smoothstep(-223.,-193.,p.x);
   vec4 star=texture2D(bathymetry,(p-vec2(-39.,6.))*.025+.5);
   float H=star.r;
   if(bay>.001)H=texture2D(bathymetry,(p-vec2(87.,-157.))/96.+.5).g;
   if(marsh>.001)H=texture2D(bathymetry,(p-vec2(-314.,112.))/164.+.5).b;
   H*=2.2;
   float ndv=clamp(dot(V,N),.0,1.);
   vec3 under=refract(-V,N,.7502);
   vec2 bed=p+under.xz*(H/max(.44,-under.y));
   vec2 current=bed+.068*sin(bed.yx*3.37+tm*.864)+.043*sin(bed*2.73+tm*.743)+.32*delta;
   vec2 stones=texture2D(cellTex,bed*.455+.113*sw).rg;
   vec3 sand=texture2D(sandTex,bed*.56).rgb;
   vec3 mineral=texture2D(gravelTex,bed*.761).rgb;
   float tint=smoothstep(.24,.72,sand.g+.61*sw.r);
   vec3 bedLight=mix(vec3(.098,.218,.131),vec3(.67,.62,.38),tint)*
                 (.72+.88*mineral.g-.43*stones.r-.39*stones.g);
   vec2 ca1=texture2D(cellTex,current*.162+wind*.294).rg;
   vec2 ca2=texture2D(cellTex,mat2(.138,-.129,.129,.138)*current-wind*.31).rg;
   float ca=(ca1.r*.599+ca2.r*.501+ca1.r*ca2.r*.93)*(.32+ca1.g*.88);
   float sunlit=(1.-.97*atm.x)*(1.-dark);
   bedLight*=1.+1.74*ca*sunlit;
   // Beer-Lambert: short wavelengths travel farther through the water.
   float travel=(H+.23+.23*sw.x)/max(.64,-under.y);
   vec3 T=exp(-vec3(2.76,1.42,1.09)*travel);
   vec3 deep=mix(vec3(.004,.069,.126),vec3(.006,.226,.221),smoothstep(.02,.49,sand.r*.44+sw.g));
   deep=mix(deep,vec3(.009,.183,.168),marsh);
   deep=mix(deep,vec3(.014,.141,.217),bay);
   // Light returned through a clear blue water column. The broad sand
   // shelves and the scattered reefs move with the refracted footprint.
   float reef=smoothstep(.35,.735,.41*mineral.r+.813*sand.g+.44*sw.y+.178*stones.g);
   float shoal=smoothstep(.289,.935,.51*sand.g+.37*sw.r+.114*x+.39*reef+.145*sin(p.x*.872+cos(p.y*.651)));
   vec3 pool=mix(vec3(.002,.124,.426),vec3(.004,.656,.902),shoal);
   pool+=vec3(.012,.163,.188)*ca*(1.17-.241*H);
   deep=mix(deep,pool,.944*fair);
   bedLight=mix(bedLight,bedLight*vec3(.41,1.39,1.89),fair);
   vec3 col=mix(deep,bedLight,T);
   col+=vec3(.009,.136,.129)*exp(-H*.707)*(1.+ca*.713)*sunlit;
   col*=.965+.238*sw.g+.066*x;
   vec3 mc=mix(vec3(.43,.771,.95),vec3(.087,.139,.33),dark);
   float f=.108+.793*pow(1.-ndv,4.31);
   f=mix(f,.284+.631*pow(1.-ndv,3.),marsh);
   f=mix(f,.283+.64*pow(1.-ndv,3.21),bay);
   vec3 reflectionColor=mix(mc,texture2D(refl,clamp(uvR,.002,.998)).rgb,mirrorPower*max(marsh,max(bay,1.-smoothstep(19.,26.,lake))));
   f=mix(f,.193+.708*pow(1.-ndv,3.48),fair);
   col=mix(col*(1.-.78*dark),reflectionColor,f);
   // Umbra beneath lilies and the slow dispersion of white water.
   col*=1.-.67*star.a;
   vec2 flux=p+.184*sin(2.43*p.yx+tm*.74)+delta*.221;
   vec2 lace=texture2D(cellTex,flux*.539-.33*wind).rg;
   vec2 froth=texture2D(cellTex,flux*1.28+.49*wind).rg;
   float foamNoise=lace.g*.628+.322*froth.g+.319*lace.r+.232*delta.r;
   float front=impact+.16*sin(4.*p.x+tm)+.35*sin(p.y*3.5)+sw.y*1.55;
   float turbulence=1.-smoothstep(.35,3.24,front);
   float foam=smoothstep(.58,1.28,turbulence+foamNoise)*(.41+.54*froth.g+.21*froth.r);
   foam*=(1.-smoothstep(2.2,4.4,impact))*(.76+.29*lace.g);
   float edge=H+.036*x+.341*delta.x;
   float shore=(1.-smoothstep(.012,.147,abs(edge-.046)))*smoothstep(.154,.748,foamNoise);
   col=mix(col,vec3(.55,.877,.86)*(1.-.679*dark),clamp(foam+shore*.79,0.,1.));
   // Secondary glints from the bright sky above the pool, softened with distance.
   float skyDot=dot(normalize(vec3(N.x+.29*delta.r,N.y,N.z+.36*fineFlow.y)),normalize(V+normalize(vec3(-.86,.266,.39))));
   float flash=pow(clamp(skyDot,.0,1.),1624.)*smoothstep(.18,.65,froth.g+.171*lace.r)+.017*pow(max(0.,skyDot),63.);
   col+=vec3(1.291,1.047,.748)*flash*sunlit*(1.-bay)*(1.-marsh)*(1.-star.a)*smoothstep(.16,.541,H);
   float spec=max(0.,dot(N,normalize(V+lakeSun)));
   float glitter=pow(spec,756.);
   col+=sunlit*(glitter*vec3(6.3,5.81,4.1)+vec3(.59,.456,.321)*pow(spec,92.));
   col=mix(col,vec3(.089,.213,.257)*(1.-.721*dark),atm.x*.234);col*=1.-.107*atm.z;
   // Small ripples retain highlights even in deep, cold water.
   float crest=clamp(.47+sw.x*2.1+delta.y*.46,0.,1.);
   col*=mix(vec3(1.),vec3(.269,.399,.59)*(.76+.463*crest),bay*.864);
   col*=mix(vec3(1.),vec3(.61,.813,.813),atm.z*(1.-bay));
   col+=drops*.159+vec3(1.38,.87,.364)*response;
   float tide=smoothstep(68.,137.,length(p));
   float glint=pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.343,.219,-.931)))),184.);
   col+=vec3(2.91,1.0,.31)*glint*dusk;
   vec3 sea=mix(vec3(.036,.32,.451),vec3(.433,.694,.759),pow(1.-max(.001,V.y),3.2));
   float bank=texture2D(noiseTex,p*.0071+wind*.079).g;
   sea=mix(sea,vec3(.651,.812,.846),.64*smoothstep(.54,.816,bank))*(1.-.738*dark);
   col=mix(col,mix(mc,sea,tide),smoothstep(35.,131.,d)*(p.x< -193.?.154:1.));
   col=mix(col,mix(vec3(.6,.747,.863),vec3(.921,.447,.322),dusk)*(1.-.774*dark),smoothstep(157.,318.,d));
   if(fair>.001){
     // Offshore streaks: a different spatial scale from the pond.
     float openSea=(1.-marsh)*(1.-bay)*smoothstep(21.,27.,lake);
     // Long waves and capillary glints use different spatial bands.
     // Avoid the fixed interference grid of the small pond on open water.
     vec2 drift=wind*vec2(.19,.243);
     vec2 bumps=texture2D(surfaceWind,p*vec2(.016,.025)-drift).rg-.5;
     vec2 stream=mat2(.866,.5,-.5,.866)*p;
     vec2 flecks=texture2D(surfaceWind,stream*vec2(.049,.107)+drift*1.717+bumps*.21).rg-.5;
     vec2 seaSlope=(bumps*.16+flecks*.218+delta*.12)*(1.-.658*smoothstep(54.,194.,d));
     float swell=texture2D(gravelTex,p*.013+wind*.016).g;
     float margin=texture2D(sandTex,p*.031+sw*.19).g;
     float sandbar=smoothstep(.496,.856,.719*swell+.429*margin+.113*sin(phase*.084)+sw.g*.391+.194*bumps.y);
     float shallow=1.-smoothstep(34.,158.,d);
     vec3 channel=mix(vec3(.002,.067,.378),vec3(.003,.652,.944),sandbar*shallow);
     vec3 ray=reflect(-V,normalize(vec3(seaSlope.x,1.,seaSlope.y)));
     vec3 reflected=cloudDome(vec3(ray.x,abs(ray.y),ray.z),tm);
     vec3 ocean=mix(channel,reflected*.431,.087+.141*pow(1.-ndv,3.1));
     vec2 proj=.5+.5*uv.xy/uv.w+seaSlope*vec2(.123,.392);
     vec2 edgeMix=smoothstep(vec2(.003),vec2(.046),min(proj,1.-proj));
     vec3 mirrored=texture2D(refl,clamp(proj,.002,.998)).rgb;
     float silhouette=1.-smoothstep(.018,.262,dot(mirrored,vec3(.21,.64,.15)));
     ocean=mix(ocean,mirrored,(.167+.674*silhouette+.142*pow(1.-ndv,4.))*mirrorPower*edgeMix.x*edgeMix.y);
     ocean=mix(ocean,vec3(.088,.371,.951),smoothstep(162.,344.,d));
     if(openSea>.01){
       float shade=0.;
       for(int j=0;j<${islets.length};j++){
         vec3 shelf=islandFoot[j];
         vec2 toCenter=(p-shelf.xy)/shelf.z;
         shade=max(shade,1.-smoothstep(.16,2.65,dot(toCenter,toCenter)));
       }
       ocean*=mix(vec3(1.),vec3(.51,.679,.744),shade);
     }
     col=mix(col,ocean,openSea*fair);
     vec2 refraction=delta*2.56+fineFlow*.81+ripples*1.09;
     refraction=mix(refraction,seaSlope*5.1+flecks*.391+fineFlow*.64,openSea);
     float glints=smoothstep(.398,.721,refraction.x*.76+refraction.y+.12*x*(1.-openSea));
     float shine=smoothstep(.391,.69,lace.g+.729*froth.g+.43*froth.r);
     col+=vec3(1.71,2.29,2.82)*glints*shine*fair*(1.-star.a)*(1.-smoothstep(41.,146.,d))*(.99-.61*marsh);
   }
   gl_FragColor=vec4(col,1.);
 }`;
function reflect(){
 mirror.position.copy(cam.position);mirror.position.y*=-1;
 let v=cam.getWorldDirection(V());v.y*=-1;
 mirror.up.set(0,1,0).applyQuaternion(cam.quaternion);mirror.up.y*=-1;
 mirror.lookAt(v.add(mirror.position));mirror.updateMatrixWorld();
 mirror.projectionMatrix.copy(cam.projectionMatrix);
 let plane=new T.Plane(V(0,1,0),-.017).applyMatrix4(mirror.matrixWorldInverse),p=mirror.projectionMatrix.elements;
 let clip=new T.Vector4(...plane.normal.toArray(),plane.constant);
 let q=new T.Vector4((Math.sign(clip.x)+p[8])/p[0],(Math.sign(clip.y)+p[9])/p[5],-1,(1+p[10])/p[14]);
 clip.multiplyScalar(2/clip.dot(q));p[2]=clip.x;p[6]=clip.y;p[10]=clip.z+1-.0002;p[14]=clip.w;
 reflectVP.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
 water.visible=false;renderer.shadowMap.autoUpdate=false;
 gaussianLayer.update(mirror,reflectRT.width,reflectRT.height);renderer.setRenderTarget(reflectRT);renderer.render(scene,mirror);
 water.visible=true;renderer.shadowMap.autoUpdate=true;
}
function renderSize(scale){
 const w=innerWidth,h=innerHeight;
 cam.aspect=w/h;fovSet();
 const qualityCap=[1180000,3600000,8294400][quality];
 const density=[min(devicePixelRatio,1.14),cl(devicePixelRatio,1.122,1.85),cl(devicePixelRatio*1.768,1.85,2.8)][quality];
 let d=scale||min(density,sqrt(qualityCap/(w*h)),renderer.capabilities.maxTextureSize/max(w,h));
 renderer.setPixelRatio(d);renderer.setSize(w,h,false);
 const X=floor(w*d),Y=floor(h*d);
 resolution.value.set(X,Y);
 const reflectionScale=quality===2?.68:quality===1?.535:.43;
 mainRT.setSize(X,Y);reflectRT.setSize(max(1,floor(reflectionScale*X)),max(1,floor(reflectionScale*Y)));glowRT.setSize(max(1,floor(.28*X)),max(1,floor(.28*Y)))
}
let drawReport={},savingPhoto=false;
function draw(){
 printLight();whirl.value.set(pocket.transit,pocket.veil);
 if(inSky())return drawCosmos();
 sceneryRange();meadowField(cam.position);
 spiritVale.visible=cam.position.x< -193;
 if(spiritVale.visible&&!spirit)spiritMotion(now);
 for(let i=0;i<wakes.length;i++){const a=waterBirds[i];wakes[i].set(a.x,a.z,a.s)}
 for(const {item,mesh,alternate,center,limit} of sceneryLevels){
   item.geometry=quality===2||center.distanceTo(cam.position)<limit*(quality===0?.68:1)?mesh:alternate
 }
 updateFungi(cam.position);sky.position.copy(cam.position);cam.updateMatrixWorld();
 // A reflected pass is useful off the boardwalk and at low altitude
 // over open water. Skip it for the long, high-altitude routes.
 const coastal=hypot(cam.position.x,cam.position.z)>66&&cam.position.y<23&&cam.position.x> -173;
 const nearLake=(coastal||spiritVale.visible||hypot(cam.position.x+39,cam.position.z-6)<28||hypot(cam.position.x-87,cam.position.z+157)<57)&&mode!=='fly';
 for(let tile of highFoliage)tile.unit.visible=hypot(tile.x-cam.position.x,tile.z-cam.position.z)<tile.maxD*(quality===0?.758:quality===1?1:1.143);
 const v=sunDir.clone().multiplyScalar(116).add(cam.position).project(cam);
 screenSun.value.set(.5+.5*v.x,.5+.5*v.y,0);
 sunVis.value=(spiritVale.visible?.263:1.249)*(1-storm.value.x*.937)*(1-night)*ss(.95,.47,abs(v.x)*.41)*ss(2.7,.88,v.y)*ss(.21,.83,sunDir.dot(cam.getWorldDirection(V())));
 if(nearLake)reflect();
 renderer.shadowMap.autoUpdate=false;
 renderer.shadowMap.needsUpdate=!drawReport.calls||cameraMode||cam.position.distanceToSquared(shadowPos)>1.7||now>(draw.lastShadow||0);
 if(renderer.shadowMap.needsUpdate){shadowPos.copy(cam.position);draw.lastShadow=now+.117}
 waterMat.uniforms.mirrorPower.value=nearLake?1:0;
 gaussianLayer.update(cam,mainRT.width,mainRT.height);renderer.setRenderTarget(mainRT);renderer.render(scene,cam);
 drawReport={splats:gaussianLayer.active,totalSplats:gaussianLayer.count,calls:renderer.info.render.calls,tris:renderer.info.render.triangles};
 if(clayMode)return workprint();
 lightAir();panel.material=threshold;renderer.setRenderTarget(glowRT);renderer.render(stage,lens);
 panel.material=quality===2||cameraMode||fixed||savingPhoto?grade:walkingGrade;
 renderer.setRenderTarget(null);renderer.render(stage,lens)
}
renderSize();addEventListener('resize',()=>renderSize());

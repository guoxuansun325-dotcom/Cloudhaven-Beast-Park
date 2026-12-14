// 曦澜 · a separate adult, built around the calf's longitudinal stations.
// Angle zero is the dorsal ridge, PI the throat. All filigree is registered
// in these coordinates so each side follows the same living surface.
function dawnWhale(g,trunk,tail,surface,lip){
 g.name='曦澜 · 鲸群之母';
 const left=grp(g,-.626,-.148,.272),right=grp(g,.626,-.148,.272),trims=grp(trunk),jewels=grp(trunk),whisk=grp(trunk);
 const umber=0x754119,bronze=0xba6c24,amber=0xeaa237,gilt=0xffcb62,pale=0xfff1b4,blue=0x059da9,aqua=0x56f3e3,sea=0x045274;
 const era={value:0},bloom={value:0},clockAge={value:0};
 const noiseMap=tex.rock;
 let rnd=327071;
 const R=()=>{rnd=(Math.imul(rnd,1664525)+1013904223)>>>0;return rnd/4294967296};
 const sun=V(-.54,.825,-.26).normalize();
 function finish(container,flex=0){
  merge(container);
  for(const mesh of container.children){
   const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.243,metalness:.41});
   material.customProgramCacheKey=()=>'auric-stream-'+flex;
   material.onBeforeCompile=sh=>{
     Object.assign(sh.uniforms,{stage:{value:flex},tide:era,peal:bloom,songAge:clockAge});
     sh.vertexShader='uniform float stage,tide; varying vec3 skinV;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       skinV=position;
       if(stage==1.){
        float f=smoothstep(.0,2.88,abs(position.x));
        transformed.y+=f*(.177*sin(tide*2.24-abs(position.x)*1.65)+.074*sin(4.2*position.z+tide*2.847));
        transformed.z+=f*.08*cos(tide*1.89-abs(position.x)*2.08);
       }else if(stage==2.){
        float f=smoothstep(.0,3.46,1.13-position.z);
        transformed.y+=f*.26*sin(2.52*tide+2.27*position.z+position.x);
        transformed.x+=f*.096*cos(tide*2.44+position.z*2.75);
       }`);
     sh.fragmentShader='uniform float tide,peal,songAge; varying vec3 skinV;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       float soft=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
       float hot=pow(max(0.,sin(skinV.z*7.8+abs(skinV.x)*8.8+tide*2.7)),14.);
       vec3 enamel=diffuseColor.rgb;
       float glint=pow(max(0.,dot(normalize(normal),normalize(vec3(.62,.82,.45)))),8.);
       float facing=abs(dot(normalize(normal),normalize(vViewPosition)));
       glint+=.45*pow(max(0.,dot(normal,vec3(-.46,.66,.592))),10.);
       outgoingLight=outgoingLight*.139+enamel*(.109+.319*facing+.225*soft+hot*.29+.082*peal);
       outgoingLight+=vec3(.99,.67,.29)*glint*(.52+hot*.72);
       float place=(2.46-skinV.z)*.316+abs(skinV.x)*.37;
       float note=songAge-7.71-place;
       float pulse=exp(-note*note*5.62)+.57*exp(-pow(abs(songAge-4.17-place),2.)*4.2);
       outgoingLight+=mix(vec3(1.06,.6,.163),vec3(.066,.851,.84),step(enamel.r,enamel.g))*(.02+pulse*.715);
       #include <opaque_fragment>`)
   };
   mesh.material=material;mesh.castShadow=false
  }
 }
 // Projected opal platelets and constellation dust form one static mesh.
 const dust=geo('dawn-bead',()=>new T.SphereGeometry(1,7,5));
 const pearl=(parent,c,pt,r)=>ball(parent,c,...pt,r,r,r,dust);
 function rail(parent,c,n,fn,sec=6){
   const path=Array.from({length:n+1},(_,i)=>fn(i/n));
   const g=grid(sec,n,(u,v)=>{
     const j=Math.round(v*n),p=path[j],v1=path[max(0,j-1)],v2=path[min(n,j+1)];
     const dx=v2[0]-v1[0],dy=v2[1]-v1[1],dz=v2[2]-v1[2],d=hypot(dx,dy,dz)||1;
     const e=hypot(dx,dz)||.00001,t=u*TAU,cs=cos(t)*p[3],sn=sin(t)*p[3];
     return [p[0]+cs*dz/e-sn*dx*dy/e/d,p[1]+sn*e/d,p[2]-cs*dx/e-sn*dz*dy/e/d]
   },true,true);
   return obj(parent,g,c)
 }
 function filament(parent,c,points,n=10){
   return tube(parent,c,points.map(([x,y,z,r])=>[x,y,z,r*.681]),n,max(14,points.length*5))
 }
 // Brushed lapis with a narrow iridescent transition zone, golden throat grooves.
 function pigment(kind){
  return new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{tide:era,peal:bloom,stone:{value:noiseMap},oSun:{value:sun}},
   defines:{PORCELAIN:kind},
   vertexShader:`
    uniform float tide;
    varying vec3 N,eye,P; varying vec2 xy; varying vec3 solar; uniform vec3 oSun;
    void main(){
     xy=uv;P=position;vec3 q=position;
     #if PORCELAIN==1
       float f=smoothstep(.0,2.88,abs(q.x));
       q.y+=f*(.177*sin(tide*2.24-abs(position.x)*1.65)+.074*sin(4.2*position.z+tide*2.847));
       q.z+=f*.08*cos(tide*1.89-abs(position.x)*2.08);
     #endif
     vec4 p=modelViewMatrix*vec4(q,1.);
     N=normalMatrix*normal;eye=-p.xyz;solar=normalize(mat3(viewMatrix)*oSun);
     gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`
   varying vec3 N,eye,P,solar;varying vec2 xy;
   uniform float tide,peal;uniform sampler2D stone;
   float line(float u,float r){return exp(-u*u/(r*r));}
   void main(){
     vec3 e=normalize(eye),n=normalize(N);
     if(dot(n,e)<0.)n=-n;
     vec2 q=vec2(P.z+.27*abs(P.x),P.y+.47*abs(P.x));
     vec3 raw=texture2D(stone,q*vec2(1.21,2.93)).rgb;
     float zoom=texture2D(stone,q*vec2(7.11,12.23)+.57*raw.st).r;
     float grain=raw.r*.8+zoom*.2;
     float f=clamp(dot(n,e),0.,1.);
     float rim=pow(1.-f,2.84);
     float diff=clamp(.37+.63*dot(n,solar),0.,1.);
     float luster=pow(max(0.,dot(n,normalize(e+solar))),83.);
     float shimmer=pow(.5+.5*cos(3.17*P.z+12.*P.y+tide*1.7),4.);
     vec3 deep=vec3(.001,.004,.027),peacock=vec3(.002,.097,.166),opal=vec3(.039,.568,.499),milk=vec3(.713,.62,.477);
     vec3 col;
     #if PORCELAIN==0
      float a=3.141593-abs(xy.x*6.283185-3.141593);
      float boundary=2.252+.079*sin(P.z*1.91)+.108*sin(P.z*3.24-1.4)+.36*(1.-smoothstep(-2.46,-.76,P.z));
      boundary=mix(boundary,2.098,smoothstep(.26,1.6,P.z));
      float r=a-boundary+(grain-.21)*.126+.019*sin(13.7*P.z+sin(21.*a));
      float tideMark=smoothstep(-.588,-.017,r);
      float m=sin(P.z*8.4+25.*a+1.6*sin(2.34*P.z)+11.*grain);
      vec3 velvet=mix(deep,vec3(.002,.026,.087),(.37+.23*m+.4*grain)*.85);
      velvet=mix(velvet,peacock,.81*tideMark*tideMark);
      velvet+=vec3(.022,.21,.229)*line(r+.055,.122)*(.4+grain);
      velvet*=.53+1.19*grain+.89*diff;
      float crease=pow(.5+.5*cos(32.*a),3.3);
      float grooves=smoothstep(-1.7,.34,P.z);
      vec3 cream=mix(vec3(.208,.32,.393),milk,.421+.51*f+.086*sin(7.*a+P.z));
      cream*=.846+.088*cos(32.*a)-.201*crease*grooves+.166*diff;
      cream+=vec3(.039,.025,.009)*sin(a*86.+grain*3.);
      col=mix(velvet,cream,smoothstep(-.018,.112,r));
      col+=opal*.17*line(r+.108,.023)*shimmer;
     #else
      float side=xy.x,span=xy.y;
      float veining=sin(24.*side+3.*sin(4.61*span)+.6*sin(17.*span+5.*side)+9.*grain);
      float pool=clamp(.773*side+.383*span+.083*veining+.53*grain-.238,.02,1.);
      col=mix(deep,peacock,smoothstep(.04,.79,pool));
      col=mix(col,opal,smoothstep(.63,1.23,pool));
      col*=.27+diff*.463+grain*1.26;
      col+=vec3(.03,.12,.16)*pow(.5+.5*veining,5.)*.23;
      col+=vec3(.04,.19,.14)*smoothstep(.85,1.,span);
     #endif
     col+=vec3(.084,.243,.372)*rim*(.19+.21*grain+.109*peal)+vec3(1.,.77,.47)*(.54*luster+pow(rim,3.)*.639);
     col+=vec3(.062,.166,.306)*peal*(.013+.077*shimmer);
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
   }`
  })
 }
 const main=grid(low?184:292,low?92:163,(u,v)=>surface(TAU*u,lerp(-3.68,2.605,v)),false,true);
 obj(trunk,main,pigment(0));
 const end=(a,z,d=0)=>surface(a,cl(z,-3.677,2.604),d);
 const vein=(s,c,pts,width=.009,depth=.009,segments=32)=>{
    const path=new T.CatmullRomCurve3(pts.map(([z,a,r=1])=>V(z,a,r)),false,'catmullrom',.49);
    rail(trims,c,segments,t=>{
      const b=path.getPoint(t);
      return [...end(s*b.y,b.x,depth),max(.00019,b.z*width)]
    },7)
 };
 const scales=(s,z,a,r)=>{
   const center=V(...end(s*a,z,.018)),normal=V(...end(s*a,z,.1)).sub(center).normalize();
   const bead=ball(jewels,aqua,...center.toArray(),r,r*.724,r*.43,loRound);
   bead.quaternion.setFromUnitVectors(V(0,0,1),normal);
   rail(jewels,gilt,16,t=>[...end(s*(a+sin(t*TAU)*r*.91),z+cos(t*TAU)*r*1.08,.021),.0044])
 };
 for(const s of [-1,1]){
   // Gold inlay follows the natural pleats rather than floating above them.
   for(let j=0;j<11;j++){
     const a=PI-(j+.5)*PI/32,z0=-2.28+.117*j,z1=2.578-.018*j;
     rail(trims,j%4===1?blue:j%2===0?gilt:bronze,64,t=>{
       let z=lerp(z0,z1,t),r=sin(PI*t);
       return [...end(a*s,z,.004),(.0049+.0016*cos(j))*pow(r,.47)+.0003]
     })
   }
   rail(trims,0x120e22,46,t=>{let z=.816+t*1.787;return [...end(lip(z)*s,z,.007),.006+.014*sin(t*PI)]});
   rail(trims,gilt,44,t=>{let z=.91+t*1.69;return [...end((lip(z)+.052)*s,z,.012),.008*sin(t*PI)+.001]});
   // A breaking wave under the jaw and linked smaller waves along the ribs.
   function breaker(z,a,w,h,sgn=1){
     const paint=(c,D,f=1,d=.011)=>vein(s,c,D.map(([u,v,r])=>[z+sgn*w*u,a+h*v,r]),f*min(.0109,abs(h)*.024),d,39);
     paint(bronze,[[0,0,.01],[.32,.06,.72],[.72,.27,.92],[.96,.66,1.24],[.87,.932,1.53],[.602,.985,1.06],[.564,.79,.56],[.686,.83,.01]],1.14,.007);
     paint(gilt,[[0,0,.01],[.32,.06,.72],[.72,.27,.92],[.96,.66,1.24],[.87,.932,1.21],[.602,.985,.746],[.564,.79,.45],[.686,.83,.01]],.833,.016);
     paint(pale,[[.376,.057,.01],[.808,.23,.47],[1.043,.571,.84],[1.036,.916,.65],[.888,1.091,.08]],.63,.017);
     for(let i=0;i<5;i++){
       const u=i*.055,v=i*.069;
       paint(i===0?gilt:i%2?blue:aqua,[[.04+v,.025+v,.001],[.46-u*.26,.181+v,.82],[.836-u,.466+v*.64,1],[.826-u,.716+v*.493,.64],[.713-u*.38,.775+v*.48,.02]],i%2?.94:.66,.009)
     }
     for(let k=0;k<4;k++){
       const at=.977-.104*k;
       paint(k%2?pale:gilt,[[at,.59,.05],[at-.041,.85,1.03],[at-.145,.986,.747],[at-.241,1.01,.042]],.63,.021)
     }
     for(let n=0;n<7;n++){
       let v=.844+.216*R(),u=.381+R()*.57;
       pearl(trims,n%2?pale:gilt,end(s*(a+h*v),z+sgn*w*u,.016),abs(h)*(.012+.018*R()))
     }
   }
   breaker(.754,PI-.037,1.347,-.766);
   breaker(1.51,PI-.066,.878,-.576);
   breaker(1.996,PI-.01,.545,-.846);
   for(let k=0;k<4;k++)breaker(.765-k*.642,2.87-.026*k,.831-.089*k,-.426-.067*k,-1);
   vein(s,gilt,[[-2.93,2.89,0],[-1.74,2.737,1.18],[-.063,2.983,1],[1.31,3.076,.689],[2.473,3.126,.12]],.013,.014,96);
   vein(s,gilt,[[2.577,1.923,0],[2.365,2.027,1],[2.122,1.979,.913],[1.724,1.91,.63],[1.405,1.935,.18],[.869,2.039,.886],[.42,2.02,0]],.012,.014,58);
   // Paired temple fans, ivory arcs and small teardrop scales framing the eye.
   vein(s,gilt,[[1.537,1.627,0],[1.163,1.656,.62],[.79,1.528,1],[.529,1.58,.62],[.364,1.528,0]],.015);
   for(let i=0;i<6;i++)vein(s,i%2?amber:pale,[[1.061-i*.099,1.57,.03],[.894-i*.09,1.481,.85],[.704-i*.079,1.487,0]],.008);
   vein(s,gilt,[[1.077,1.841,0],[.918,1.905,.53],[.528,1.991,1],[.178,1.852,.79],[-.064,1.817,1.09],[-.29,1.944,.06]],.018);
   vein(s,gilt,[[.55,1.969,.06],[.284,1.873,.81],[.064,1.754,1.13],[-.049,1.788,1],[-.026,1.845,.52],[.055,1.802,0]],.014);
   for(let i=0;i<8;i++)scales(s,.871-(i%4)*.086-.105*(i>>2),1.872-.035*(i%4)+.082*(i>>2),.038+.014*sin(i*2.31));
   for(let i=0;i<15;i++){
     const r=.012+.014*R();
     pearl(jewels,i%3?pale:aqua,end(s*(1.131+.098*cos(i*1.66)),2.527-.113*i,.009),r)
   }
   // A split rack growing back from the brow, with a turquoise drop at its root.
   const base=end(s*1.129,1.823);
   const crown=grp(trims,...base);crown.scale.set(s*1.146,1.49,1.152);
   filament(crown,0xf4ac56,[[0,0,0,.058],[.082,.134,-.212,.061],[.136,.219,-.617,.053],[.318,.318,-1.071,.041],[.412,.371,-1.463,.026],[.431,.507,-1.752,.002]],13);
   filament(crown,0xd4812f,[[.24,.28,-.883,.045],[.391,.193,-1.08,.039],[.557,.12,-1.45,.032],[.553,.173,-1.77,.019],[.484,.24,-1.939,.001]],10);
   for(let i=0;i<5;i++){
     const x=.043+i*.09,y=.118+.071*i,z=-.216-.292*i;
     filament(crown,i%2?amber:gilt,[[x,y,z,.032],[x+.012,y+.119,z-.101,.023],[x-.059,y+.169,z-.196,.001]],9);
     if(i>1)filament(crown,gilt,[[.4+(i-2)*.072,.167,z-.28,.026],[.495+(i-2)*.063,.08,z-.38,.019],[.526+(i-2)*.064,.061,z-.51,.001]],8)
   }
   // Raised teardrop with a gold lip and a small pearl reflection.
   for(let j=0;j<2;j++){
      const gemShape=grid(23,19,(u,v)=>{
        const r=pow(sin(v*PI),.68)*(.052+.059*v)*(j?.803:1);
        return [.061+.016*j+cos(TAU*u)*r*.495,.047+sin(TAU*u)*r*.75,.158-.257*v]
      },true,true);
      obj(crown,gemShape,j?0x23dccb:0xd98f33);
   }
   pearl(crown,0xfffadd,[.11,.076,.039],.011);
   filament(crown,pale,[[.035,.063,-.072,.007],[.142,.232,-.597,.01],[.341,.331,-1.08,.005],[.434,.41,-1.56,.001]],6);
   // Pendant whiskers continue moving after the flipper stroke.
   for(let i=0;i<2;i++){
     let A=end(s*(1.357+i*.105),.725-.126*i);
     const path=t=>[A[0]+s*(2.036+.227*i)*t,A[1]+(-.201-.084*i)*sin(t*TAU*.871)+2.178*t+.362*i*t,A[2]-(3.417+i*.497)*t,.0038+.0113*(1-t)**2];
     rail(whisk,i?gilt:pale,58,path,7);
     const P=path(1);ball(whisk,gilt,...P.slice(0,3),.041,.038,.085).rotation.y=-s*.47;
     ball(whisk,aqua,P[0],P[1]-.014,P[2]-.017,.036,.036,.061).rotation.y=-s*.47
   }
   // A constellation winds from the shoulder to the fluke.
   let last;
   for(let i=0;i<23;i++){
     let z=.326-i*.142,a=2.06+.149*sin(i*1.05)+.117*R();
     const pt=end(s*a,z,.017);
     if(i)rail(trims,amber,7,t=>[...end(s*lerp(a,last[0],t),lerp(z,last[1],t),.015),.0029]);
     last=[a,z];pearl(trims,pale,pt,.008+.013*R());
     if(i%3===1){
       for(let dir of [-1,1])rail(trims,pale,8,t=>[...end(s*(a+(.5-t)*.136),z+dir*(.5-t)*.114,.03),.0001+.007*(1-abs(2*t-1))**3])
     }
   }
   for(let i=0;i<596;i++){
     let z=-3.318+R()*5.83;
     let a=.12+R()*1.79+.084*sin(7*z);
     if(z<1.19&&z>.36&&a>1.44)continue;
     pearl(trims,i%5===0?aqua:i%4?0x79b5c7:pale,end(s*a,z,.004),.002+.012*pow(R(),4))
   }
 }
 finish(trims);finish(jewels);finish(whisk,2);
 const [xe,ye,ze]=surface(1.724,.814,.009);
 const eyes=fitEyes(trunk,'matriarch',xe,ye,ze,.132,1.581);
 trunk.add(eyes.pair,eyes.eyelid);
 // Real tapered offset sheets give each wing a rolled edge and split ends.
 const thin=pigment(1);
 for(const s of [-1,1]){
   const fin=s<0?left:right,hem=grp(fin);
   for(let lobe=0;lobe<3;lobe++){
     function point(u,v){
       const w=2*u-1;
       const radius=(lobe===0?.243+.23*sin(PI*v):.043+.074*sin(PI*v))*(1-v)**.618;
       const bend=sin(v*PI*.931);
       let x=(lobe===0?2.671:lobe===1?2.406:2.278)*v;
       let y=-.322*bend+.109*sin(v*PI*2.49)-.13*v+.078*w*bend;
       let z=-(lobe===0?1.323:lobe===1?1.895:2.174)*v**1.42+w*radius;
       y+=lobe===0?.128*sin(PI*u)*bend:lobe===1?.288*v:-.161*v;
       return [s*x,y,z]
     }
     const sheet=grid(24,68,point,false,s<0);
     obj(fin,sheet,thin);
     for(let j=0;j<2;j++)rail(hem,gilt,63,t=>[...point(j,t),(.008+.005*(1-t))*(1-.83*t)]);
     for(let j=0;j<(lobe?2:8);j++){
       rail(hem,j%2?aqua:pale,58,t=>{
         let x=.12+t*.86,u=lobe?.34+j*.36:.135+.097*j+.098*sin(10*t+j*1.194)*sin(PI*t);
         return [...point(u,x),.001+.005*sin(t*PI)**.73]
       });
     }
     if(!lobe){
       for(let i=0;i<97;i++){
         const r=.002+.012*pow(R(),4);
         pearl(hem,i%4?pale:aqua,point(R(),.07+R()*.84),r)
       }
       for(let j=0;j<5;j++)rail(hem,gilt,22,t=>{
         const angle=5*t;
         return [...point(.254+.143*(1-t)*sin(angle),.295+.128*j+.063*(1-t)*cos(angle)),.011*(1-t)+.0001]
       });
     }
     if(lobe!==1){
       const D=point(.5,1);
       rail(hem,gilt,16,t=>[D[0]+s*t*.082,D[1]-.096*t,D[2]-.035*t,.002+.018*sin(t*PI)**.74]);
       ball(hem,aqua,D[0]+s*.076,D[1]-.083,D[2]-.03,.018,.027,.021)
     }
   }
   finish(hem,1)
 }
 const goldEdge=grp(tail);
 for(let s of [-1,1]){
   function tip(u,v){
     let f=(u*2-1),w=(.219+.498*sin(PI*v)**.63)*(1-v)**.622;
     return [s*1.798*v,.233+.398*v*v-.163*sin(PI*v)+.095*f*sin(PI*v),-1.01+.183*sin(PI*v)-.893*v*v+f*w]
   }
   obj(tail,grid(19,44,tip,false,s>0),pigment(2));
   for(let k=0;k<7;k++)rail(goldEdge,k%2?aqua:gilt,45,t=>[...tip(k/6,t),k===0||k===6?.012:.004])
 }
 finish(goldEdge);
 const shafts=dawnArc(g,era,bloom);
 g.userData.breathe=(t,age)=>{
   shafts(age);clockAge.value=age;
   era.value=t;bloom.value=.84*ss(3.73,6.42,age)*ss(13.18,8.77,age);
   let blink=gauss((age-11.16)*5.24);
   eyes.pair.scale.y=1-.731*blink;eyes.eyelid.visible=blink>.65;eyes.pair.visible=!eyes.eyelid.visible
 };
 g.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false}});
 return g
}

// Dawn through suspended sea mist. A halo follows the head in perspective,
// at a depth behind the whale, so its light is occluded by the gate and fins.
function dawnArc(body,tide,peal){
 const distance={value:0};
 const sky=new T.ShaderMaterial({
   uniforms:{tide,peal,age:distance},depthTest:true,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
   vertexShader:`
   varying vec2 ab; varying float veil;
   uniform float age;
   void main(){
     vec4 anchor=modelViewMatrix*vec4(0.,.128,1.08,1.);
     float scale=length(modelViewMatrix[0].xyz);
     float facing=-anchor.z/max(.1,length(anchor.xyz));
     veil=smoothstep(.18,.68,facing)*smoothstep(.15,.82,-anchor.z/scale);
     float width=mix(1.04,1.67,smoothstep(3.9,8.41,age));
     ab=position.xy*4.05;
     anchor.xyz*=1.+scale*1.86/max(.18,-anchor.z);
     anchor.xy+=ab*width*scale*(1.+scale*1.86/max(.18,-(modelViewMatrix*vec4(0.,.128,1.08,1.)).z));
     gl_Position=projectionMatrix*anchor;
   }`,
   fragmentShader:`
   varying vec2 ab; varying float veil;
   uniform float tide,peal,age;
   float shine(float x,float s){return exp(-x*x/(s*s));}
   float lobes(float p,float n,float sharp){return pow(max(.0,.5+.5*cos(n*p)),sharp);}
   void main(){
     float r=length(ab); if(r>1.984||veil<.002)discard;
     float phi=atan(ab.y,ab.x);
     float t=tide*.073,band=r-1.;
     float a=phi+t,b=phi-t*.61;
     float aa=clamp(fwidth(r)*.51,.0004,.03);
     float roll=.5+.5*sin(4.*phi+tide*.71);
     float bay=smoothstep(.0,.37,sin(phi*2.-t)+.2);
     float inner=shine(band,.18)*.086+shine(band,.047)*.098;
     float solar=shine(band,.0035+aa)*.0046/(aa+.0026);
     float line=shine(band+.026,.00146+aa)*.002/(aa+.0013);
     float crown=shine(band-.051,.0017+aa)*.002/(aa+.0012);
     float teeth=lobes(a,108.,3.)*(.34+.66*lobes(a,12.,1.3))*shine(band-.073,.034);
     float petal=lobes(a,12.,2.24);
     float petals=shine(band-.064-.064*petal,.0014+aa)*(.00166/(aa+.001))*(.55+.45*petal);
     float rays=.26*lobes(a+.037*sin(b*7.),23.,4.)+.31*lobes(b,17.,2.)+.19*lobes(b+.019*sin(a*14.),67.,6.);
     float beams=shine(r-.864,.58)*rays+shine(band,.379)*lobes(a,12.,26.);
     float star=lobes(a,12.,90.)*shine(band-.081,.067)+lobes(a,12.,12.)*shine(band-.081,.012);
     float warmup=smoothstep(3.02,4.41,age)*(1.-smoothstep(10.14,12.63,age));
     float answer=smoothstep(7.33,8.65,age)*(1.-smoothstep(9.15,10.22,age));
     float ripple=shine(r-.25-(age-4.09)*.58,.041)+shine(r-.3-(age-7.98)*.53,.057);
     float fade=1.-smoothstep(1.54,1.96,r);
     vec3 sun=vec3(1.6,.766,.251),glace=vec3(.32,.76,1.17);
     vec3 col=inner*sun+vec3(1.66,1.32,.727)*(solar*(.69+.39*roll)+line*.36+crown*.2*bay);
     col+=sun*(.49*teeth+.21*petals+.79*star);
     col+=mix(sun,glace,.35+.31*sin(phi*4.+t))*beams*(.164+.369*answer);
     col+=mix(glace,sun,.46)*(.178*ripple+.062*shine(r,.89));
     gl_FragColor=vec4(col,veil*warmup*fade*(.62+.422*answer));
     #include <colorspace_fragment>
   }`
 });
 const plate=new T.Mesh(new T.PlaneGeometry(1,1),sky);plate.frustumCulled=false;plate.renderOrder=7;body.add(plate);
 // Tiny radial diffraction flares ride a loose spiral outside her outline.
 const buffer=new T.BufferGeometry(),attribs=[],coords=[],indices=[];
 for(let j=0;j<(low?70:174);j++){
   for(let i=0;i<4;i++){
     coords.push(i&1?1:-1,i>1?1:-1,0);
     attribs.push(j*2.399963,((j*283)%379)/379,((j*139)%329)/329);
   }
   let k=j*4;indices.push(k,k+1,k+2,k+2,k+1,k+3)
 }
 buffer.setIndex(indices);buffer.setAttribute('position',new T.Float32BufferAttribute(coords,3));buffer.setAttribute('seed',new T.Float32BufferAttribute(attribs,3));
 const stars=new T.Mesh(buffer,new T.ShaderMaterial({
   uniforms:sky.uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    attribute vec3 seed; uniform float age,tide,peal;varying vec2 pt;varying float fade,kind;
    void main(){
     float a=seed.x+tide*(.19+.069*seed.y),v=fract(seed.y+tide*.087),r=.76+.59*seed.z+.467*sin(v*3.14159);
     vec3 center=vec3(r*cos(a),r*sin(a)*.732,2.36-v*6.52);
     float w=.5+.5*cos(seed.x*86.2+tide*(2.46+seed.z*1.62));
     float p=pow(w,5.);
     kind=seed.z;pt=position.xy;
     vec4 q=modelViewMatrix*vec4(center,1.);
     fade=(.16+.84*p)*smoothstep(0.,.086,v)*(1.-smoothstep(.56,1.,v))*smoothstep(.8,3.,-q.z);
     float scale=length(modelViewMatrix[0].xyz);
     q.xy+=pt*scale*(.047+.068*seed.y+.078*p)*(.77+.58*peal);
     gl_Position=projectionMatrix*q;
    }`,
   fragmentShader:`
    varying vec2 pt;varying float fade,kind;
    void main(){
     float d=length(pt);
     float core=exp(-135.*d*d),halo=exp(-7.8*d*d);
     float glint=exp(-abs(pt.x*pt.y)*154.-2.31*d)*(1.-smoothstep(.55,.98,d));
     gl_FragColor=vec4(mix(vec3(.61,1.376,1.513),vec3(2.26,1.33,.419),smoothstep(.03,.6,kind)),(.78*glint+.234*halo+core*1.45)*fade);
     #include <colorspace_fragment>
    }`
 }));
 stars.frustumCulled=false;stars.renderOrder=9;body.add(stars);
 return k=>{distance.value=k;plate.visible=k>2.99&&k<12.65;stars.visible=k>2.38&&k<14.53}
}

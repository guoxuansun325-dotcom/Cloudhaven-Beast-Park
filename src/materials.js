// Textures: offline pack generated from Poly Haven photographs in textures.cjs.
const photos=/*TEXTURE_PACK*/,tex={},pending=[];
for(const id in photos){
 let im=new Image(),t=new T.Texture(im);tex[id]=t;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
 im.src='data:image/webp;base64,'+photos[id][1];
 pending.push(im.decode().then(()=>{t.needsUpdate=true}))
}
const initTex=(s,list)=>{
 let code='';
 for(const id of list){s.uniforms['t_'+id]={value:tex[id]};code+='uniform sampler2D t_'+id+';\n'}
 return code
};
const helpersGL=`
 varying vec3 mapCoord;
 float luma(vec3 a){return dot(a,vec3(.29,.6,.11));}
 float grain(vec2 v){return fract(sin(dot(v,vec2(71.815,49.82)))*45423.43);}
 vec3 layered(sampler2D tex,vec2 uv){
    vec3 a=texture2D(tex,uv).rgb;
    vec3 b=texture2D(tex,mat2(.63,-.49,.49,.63)*uv+.573).rgb;
    return mix(a,b,smoothstep(.03,.89,.5+.27*sin(uv.x*2.+uv.y*3.)+.28*cos(uv.x*3.-uv.y*1.7)));
 }
 vec3 rockTri(sampler2D co,vec3 p,vec3 n){
   vec3 w=pow(abs(n),vec3(4.));
   w/=max(w.x+w.y+w.z,.001);
   return texture2D(co,p.yz).rgb*w.x+texture2D(co,p.xz).rgb*w.y+texture2D(co,p.xy).rgb*w.z;
 }
 void perturb(inout vec3 N,float h,float amp){
   vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
   vec3 x=cross(b,N),y=cross(N,a);float det=dot(a,x);
   vec3 bump=sign(det)*(dFdx(h)*x+dFdy(h)*y);
   N=normalize(max(abs(det),1.e-9)*N-bump*amp);
 }
`;
function detailSurface(m,style,resources,expr){
  m.customProgramCacheKey=()=>style;
  m.onBeforeCompile=s=>{
   s.uniforms.stoneNight=shade;s.uniforms.moisture=humidity;s.uniforms.cloudfront=storm;s.uniforms.windTime=skyTime;
   if(!resources.includes('moss'))resources.push('moss');
   const pre='uniform float moisture,windTime,stoneNight;uniform vec4 cloudfront;\n'+initTex(s,resources);
   s.vertexShader='varying vec3 mapCoord;\n'+s.vertexShader.replace('#include <project_vertex>',`
     vec4 localP=vec4(transformed,1.);
     #ifdef USE_INSTANCING
       localP=instanceMatrix*localP;
     #endif
     mapCoord=(modelMatrix*localP).xyz;
     #include <project_vertex>`);
   s.fragmentShader=s.fragmentShader.replace('void main() {',helpersGL+pre+'\nvoid main() {').replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec3 p=mapCoord;
     vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);
     vec3 paint=diffuseColor.rgb;
     float fade=1.-smoothstep(17.,58.,length(vViewPosition));
     `+expr).replace('#include <opaque_fragment>',`
     vec2 qShadow=mapCoord.xz*.0147+windTime*vec2(.00187,.00072);
     float cloudD=texture2D(t_moss,qShadow).r;
     outgoingLight*=1.-(.144+.241*cloudfront.x)*smoothstep(.391,.681,cloudD);
     #include <opaque_fragment>`)
  };
  m.needsUpdate=true;
  return m;
}
function landMaterial(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.877});
 return detailSurface(m,'woodland-ground',['grass','sand','mud','snow','moss','forest','forestN','sandN','grassN'],`
   vec2 xz=p.xz;
   float noise=texture2D(t_moss,xz*.126+.31).g-.392;
   vec2 uv0=xz*.243,uv1=xz*.279,uv2=xz*.443;
   vec3 a=texture2D(t_grass,uv0).rgb;
   vec3 b=texture2D(t_sand,uv1).rgb;
   vec3 sprig=texture2D(t_forest,uv2).rgb;
   vec3 f=layered(t_mud,xz*.297);
   float cold=smoothstep(10.,27.,-p.z-3.*noise);
   float forest=cold*(1.-smoothstep(-17.,-5.,p.x+noise*8.));
   float ice=cold*(1.-forest)*smoothstep(-16.,5.,p.x);
   float autumn=smoothstep(14.,31.,p.x+noise*4.)*(1.-cold);
   float path=smoothstep(.35,.82,paint.r-paint.b*.42+noise*.53);
   float road=path*(1.-forest)*(1.-ice);
   vec3 grass=pow(a,vec3(1.91))*mix(vec3(.394,1.56,1.496),vec3(.954,.856,.64),autumn)+.099*paint;
   vec3 soil=pow(b,vec3(1.93))*vec3(.984,1.026,1.263)+vec3(.061,.038,.027);
   vec3 c=mix(grass,soil,road);
   vec3 leafBed=mix(f*vec3(.77,1.031,1.149),sprig*vec3(.61,.812,.818),.717+.217*noise);
   c=mix(c,leafBed*leafBed*.926,forest);
   vec3 fresh=texture2D(t_snow,xz*.261).rgb;
   c=mix(c,fresh*fresh*vec3(1.025,1.157,1.39),ice);
   float macro=texture2D(t_moss,xz*.043).g;
   c*=.749+.396*smoothstep(.162,.687,macro);
   c*=.64+.36*smoothstep(.04,.628,p.y);
   float rain=moisture*(1.-ice);
   float slick=smoothstep(.414,.671,macro+noise*.372)*rain;
   diffuseColor.rgb=c*(1.-rain*.335);
   vec3 nT=mix(texture2D(t_grassN,uv0).rgb,texture2D(t_sandN,uv1).rgb,road);
   nT=mix(nT,texture2D(t_forestN,uv2).rgb,forest)*2.-1.;
   vec3 worldDetail=vec3(nT.x,0.,-nT.y);
   normal=normalize(normal+mat3(viewMatrix)*worldDetail*(.615-.428*slick)*fade*(1.-.748*ice));
   roughnessFactor=mix(.91,.419,rain)-.201*slick;
   float skyFres=pow(1.-max(.002,dot(normalize(vViewPosition),normal)),3.4);
   totalEmissiveRadiance+=slick*skyFres*vec3(.109,.165,.231);
 `)
}
// World-space rock fabric. Three frequencies survive the mip chain at
// walking, airship and skyline distances. The same strata cross mesh seams.
const outcropGL=`
   vec3 bedP=p*vec3(.041,.057,.041);
   vec3 strata=rockTri(t_cliff,bedP,n);
   vec3 flakes=rockTri(t_rock,p*vec3(.121,.163,.121)+vec3(.29,.37,.11),n);
   // Microfractures only need one oblique projection. The larger scales
   // keep their world-space triplanar projection, including on overhangs.
   vec3 grit=texture2D(t_cliff,vec2(.515*p.x+.287*p.z,.614*p.y-.296*p.z+.19*p.x)).rgb;
   vec2 sip=texture2D(t_moss,vec2((p.x+p.z*.27)*.079,(p.z-p.x*.33)*.073+p.y*.009)).rg;
   float slab=luma(strata)-.356,chip=luma(flakes)-.618,grainR=luma(grit)-.354;
   // Two crossing sets of joints. Use low-frequency displacement first,
   // then cut the edge with fine stone and slope-dependent fragments.
   vec2 projection=vec2(p.x*.818+p.z*.574,p.z*.816-p.x*.578);
   float fallLine=projection.x+.153*p.y+.27*sin(.63*projection.y)+.72*slab+.54*chip;
   float rake=p.y+.264*projection.y+.39*sin(.714*projection.x)+1.71*slab+.57*chip+.68*(sip.r-.27);
   float dip=rake*(1.89+.223*sin(.074*projection.x))+.81*sin(rake*.721);
   float fw=fwidth(dip);
   float flakeDist=1.-smoothstep(72.,174.,length(vViewPosition));
   float split=abs(sin(fallLine*1.087+.63*sin(.37*p.y)));
   float shear=abs(sin(dip));
   float fissure=(1.-smoothstep(.026,.127+min(fw,.65),min(split,shear)))*(1.-smoothstep(.27,1.1,fw));
   fissure*=smoothstep(.235,.468,sip.g+chip*.924+slab*.341)*flakeDist;
   float wall=1.-smoothstep(.15,.8,n.y);
   float bed=(.547*sin(dip)+.39*sin(.703*rake+chip*2.)+.45*sin(1.97*fallLine))*flakeDist;
   float streak=texture2D(t_moss,vec2(.319*projection.x+.016*p.y,.127*projection.y+.037*p.y)).g;
   float drain=smoothstep(.244,.581,.62*streak+.38*sip.g+.304*slab-.32*chip);
   float rust=smoothstep(.25,.49,sip.x+slab*.727+bed*.046-.083*drain);
   float groove=clamp(.912+1.97*slab+1.74*chip+.912*grainR+.104*bed-.56*fissure,.25,1.7);
   float green=smoothstep(.045,.19,paint.g-max(paint.r,paint.b)*.816);
   float glacier=smoothstep(.082,.27,paint.b-paint.r)*smoothstep(.137,.296,paint.g);
   float jade=texture2D(t_moss,projection*.391+p.y*vec2(.033,.222)).g;
   float herb=smoothstep(.438,.753,n.y*.71+.314*green+1.31*(sip.g-.384)+.891*(jade-.389)+.335*drain+.527*chip);
   float wet=(1.-smoothstep(.083,.451,p.y+.11*(streak-.4)))*smoothstep(-.31,-.08,p.y);
   wet=max(wet,(1.-smoothstep(1.5,4.8,distance(p,vec3(-48.6,.3,2.14))))*.77);
   float lowland=1.-smoothstep(47.,107.,length(vViewPosition));
   vec3 stoneC=mix(paint,vec3(.193,.178,.154),.161+.62*green);
   stoneC*=mix(vec3(.67,.788,.876),vec3(1.167,1.03,.866),rust);
   stoneC*=1.-.318*drain*wall;
   stoneC+=vec3(.127,.116,.104)*smoothstep(.133,.238,slab+chip*.673+.394*grainR);
   vec3 lichen=mix(vec3(.022,.061,.025),vec3(.177,.237,.049),smoothstep(.24,.57,jade+.104*bed));
   lichen*=.684+.629*drain+.396*streak;
   lichen=mix(lichen,vec3(.397,.531,.628),glacier);
   diffuseColor.rgb=mix(stoneC,lichen,herb*.917)*groove;
   diffuseColor.rgb*=1.-.255*moisture-.36*wet;
   diffuseColor.rgb*=mix(vec3(.648,.766,.897),vec3(1.),smoothstep(-.84,.34,n.y));
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(.093,.123,.154)*(.79-.67*stoneNight);
   float skyRim=pow(1.-clamp(dot(normalize(vViewPosition),normal),.0,1.),3.);
   totalEmissiveRadiance+=vec3(.133,.193,.247)*skyRim*(wet+.38*moisture)*(1.-.77*stoneNight);
   perturb(normal,slab+.697*chip+.092*bed-.166*fissure+.147*grainR+.192*jade*herb,.079+.21*(1.-lowland));
`;
function massMaterial(){
 return detailSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'structures',['wood','bark','cliff','rock','moss'],`
   // vertex classification is stored in the auxiliary uv attribute
   float hardness=vSurface;
   float value=1.;
   if(hardness<.5){
     vec3 wood=rockTri(t_wood,p*vec3(.253,.735,.411),n);
     value=clamp(luma(wood)/.394,.21,1.51);
     diffuseColor.rgb=paint*mix(1.,value,.68);
   }else if(hardness<1.5){
     vec2 uv=vec2((p.x+p.z)*.48,p.y*.255);
     vec3 bark=rockTri(t_bark,p*vec3(.515,.279,.515),n);
     value=clamp(luma(bark)/.327,.162,1.93);
     float u=texture2D(t_moss,uv*.36).g;
     float fissure=rockTri(t_bark,p*vec3(1.79,.831,1.79),n).g;
     value=clamp(value*(.672+.996*fissure),.194,1.897);
     diffuseColor.rgb=mix(paint*vec3(1.18,1.19,1.018)+vec3(.037,.023,.018),vec3(.148,.204,.062),smoothstep(.377,.644,u+.126*n.y)*.623)*(.122+pow(value,1.43));
     diffuseColor.rgb+=vec3(.16,.143,.109)*smoothstep(.516,.715,fissure+.143*u);
   }else if(hardness<2.5){
     ${outcropGL}
   }else if(hardness>5.5){
     vec3 crystal=rockTri(t_cliff,p*vec3(.68,.218,.68)+vec3(.56,0.,.84),n);
     vec3 internal=rockTri(t_rock,p*.41+vec3(1.38,.12,.267)*n,n);
     float inclusions=luma(internal);
     value=clamp(luma(crystal)*3.01,.387,1.67);
     float b=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);
     float sparkle=smoothstep(.614,.813,inclusions+.122*sin(.45*p.y+6.5*p.x));
     float vein=abs(sin(8.*p.y+3.*p.x+4.6*p.z+1.8*inclusions));
     float crack=(1.-smoothstep(.014,.095,vein))*smoothstep(.47,.68,inclusions);
     float inner=pow(abs(dot(n,normalize(vec3(.77,.36,.52)))),7.);
     diffuseColor.rgb=paint*(.43+value*.458+.424*inner)+vec3(.93,.98,1.)*(sparkle*.236+.5*crack+.6*b);
   }else if(hardness>4.5){
     value=rockTri(t_bark,p*.31,n).r*1.27;
     diffuseColor.rgb=paint*vec3(.48,1.07,1.17)*(.637+.64*value);
   }else if(hardness>3.5){
     float skin=luma(rockTri(t_rock,p*.28,n));
     float veins=luma(rockTri(t_wood,p*vec3(.22,.54,.18),n));
     value=skin*.6+veins*.4;
     diffuseColor.rgb=mix(paint,vec3(.76,.65,.998),.536*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.))*(.524+1.169*value);
     diffuseColor.rgb+=vec3(.43,.56,.97)*smoothstep(.639,.814,skin);
   }else{
     vec3 a=rockTri(t_moss,p*.421,n);
     value=clamp(luma(a)*2.47,.4,1.62);
     diffuseColor.rgb=paint*mix(.69,1.19,smoothstep(.46,1.21,value));
   }
   diffuseColor.rgb*=1.-moisture*.235*(1.-step(3.5,hardness))*(1.-step(1.5,hardness)+step(2.5,hardness));
   perturb(normal,value,mix(.009,.032,step(.55,hardness))*(.29+.71*fade));
 `);
}
const mass=massMaterial();
const decorate=mass.onBeforeCompile;
mass.onBeforeCompile=s=>{
 decorate(s);s.vertexShader='attribute float finish; varying float vSurface;\n'+s.vertexShader.replace('void main() {','void main() {\n vSurface=finish;');
 s.fragmentShader='varying float vSurface;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    if(vSurface>5.5){
      vec3 ref=reflect(-normalize(vViewPosition),normal);
      float shine=pow(max(dot(ref,normalize(mat3(viewMatrix)*vec3(-.57,.61,-.56))),0.),15.);
      outgoingLight+=vec3(.57,1.015,1.37)*shine*.871+diffuseColor.rgb*(.134+.361*abs(normal.x));
    }else if(vSurface>4.5)outgoingLight+=diffuseColor.rgb*vec3(.242,.327,.496);
    #include <opaque_fragment>`);
};
const rockMat=detailSurface(new T.MeshLambertMaterial(),'stone',['rock','cliff','moss'],outcropGL);
// Relief of wind-eroded pillars, tapering branches of stone and hanging moss.
function pillar(parent,c,x,y,z,r,h,cap=.1,phase=0){
 // A weathered limestone mass. Continuous drainage channels cross softer strata.
 // Close the base on inverted spires, visible from the air.
 let g=grid(38,37,(u,row)=>{
   let v=max(0,(row*37-5)/32),footR=min(1,row*7.4);
   let a=TAU*u,top=ss(.891,1,v),t=v*.984+.016*top;
   const gully=abs(sin(7*a+.628*sin(a*4+phase+v*2.1)+phase+.499*v));
   let flint=.177*sin(3*a+phase+v)+.117*cos(5*a-v*1.77)+.051*sin(11*a+.56*v+phase);
   const seam=v*(14.5+4.6*sin(phase))+sin(3*a+phase+2.*v)*1.143+.41*sin(13*a+2.2*v)+phase;
   let talus=(.071*ss(.58,.97,cos(seam))+.024*cos(seam*2.3))*(.42+.58*ss(3,23,v*h));
   const dome=pow(max(0,cos(PI*top*.5)),.45);
   let w=r*(.862+flint+.181*gully+talus+.037*sin(a*18+63*v)-.098*ss(.74,.98,cos(9*a+phase+2*flint+v))+.033*sin(a*13+2.56*seam))*(lerp(1,cap,t)+.127*sin(PI*t)+.091*ss(.23,.016,v))*dome;
   const rim=.149*r*sqrt(1-footR*footR)*(1+.263*footR*sin(5*a+phase));
   w*=footR;
   return [w*cos(a)+h*.065*sin(phase)*v,h*(t-.5+.048*dome*t*(sin(a*3+phase)+.52*sin(7*a-2*phase)))-rim,w*sin(a)+.069*r*sin(6*t+phase)*v]
 },true,true);
 const o=obj(parent,g,c,x,y,z);o.userData.finish=2;
 return o
}
function texturedGeometry(m,v){
 let a=m.geometry.attributes.position;
 for(let j=0;j<a.count;j++){
  let x=a.getX(j),y=a.getY(j),z=a.getZ(j);
  let k=1+v*(.5*cos(x*7-y*4.2)+.43*sin(z*9.7-x*7)+.19*cos(z*24+y*17));
  a.setXYZ(j,x*k,y*k,z*k)
 }
 m.geometry.computeVertexNormals();
}








// Analytic, view-dependent lens and its reflected ray. The sky is continuous in all flight directions.
const deepSky=`
varying vec3 ray;uniform float epoch;
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float value(vec2 p){
 vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(b),hash(b+vec2(1.,0.)),f.x),mix(hash(b+vec2(0.,1.)),hash(b+1.),f.x),f.y);
}
float fractal(vec2 p){
 float h=0.,w=.517;
 for(int i=0;i<6;i++){
   h+=w*value(p);p=mat2(1.64,1.167,-1.167,1.64)*p+vec2(1.177,3.151);w*=.497;
 }
 return h;
}
vec3 stars(vec2 p,float scale){
 vec2 cell=floor(p*scale);vec2 v=fract(p*scale)-vec2(hash(cell),hash(cell+31.398))*.76-.12;
 float br=hash(cell+4.119);
 float r=length(v);
 float point=exp(-r*r*(450.-348.*br));
 float streak=exp(-80.*min(abs(v.x),abs(v.y))-12.*r)*smoothstep(.991,1.,br);
 return mix(vec3(.52,.74,1.8),vec3(1.634,1.134,.58),hash(cell-3.135))*(point+streak)*pow(br,18.)*(.993+.36*sin(epoch*2.+876.*br));
}
vec3 nebula(vec3 d){
 vec2 p=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)));
 vec2 u=vec2(sin(p.x+.22),p.y+.252*sin(1.72*p.x-.422));
 float f=fractal(u*2.48+vec2(8.1,.0014*epoch));
 float g=fractal(u*4.09+3.3*f);
 float h=fractal(u*9.+vec2(4.91*g,.841*f));
 float band=exp(-2.5*abs(u.y-.428+f*.9));
 vec3 col=vec3(.0023,.0034,.019)+.041*vec3(.26,.58,.938)*(1.-abs(d.y));
 vec3 c=mix(vec3(.643,.117,.936),vec3(.027,.558,.886),smoothstep(.254,.69,f));
 float density=pow(max(0.,g+.36*h-.25),3.);
 col+=c*band*(.069+.97*density)*(.19+f*2.41);
 col+=vec3(.34,.29,.7)*pow(g,6.)*(.52+h*3.)*band;
 col+=vec3(.131,.039,.11)*pow(1.-abs(d.y),18.);
 col+=stars(p,81.)*.721+stars(p,45.)*2.2+stars(p,172.)*.27;
 return col;
}
float plasma(float r,float a){
 float wave=sin(321.*r-1.27*epoch+4.*sin(a*3.+10.*r))*.5+.5;
 float m=fractal(vec2(16.*r-.062*epoch,2.88*sin(a+.27*epoch)+r*9.));
 return (.59+wave*.334)*(.12+3.8*m*m);
}
vec3 singularity(vec3 from, vec3 rd){
 vec3 toward=vec3(0.,10.,0.)-from;float b=length(toward);
 vec3 fw=toward/max(.001,b),right=normalize(cross(fw,vec3(.0001,1.,.0))),up=cross(right,fw);
 float face=dot(rd,fw);
 if(face<.01)return nebula(rd);
 vec2 p=vec2(dot(rd,right),dot(rd,up))*b/(max(.27,face)*8.35);
 float r=length(p);

 float a=atan(p.y,p.x);
 vec3 lensed=normalize(rd+fw*(.139/(.22+abs(r-1.02))));
 vec3 col=nebula(lensed)*.72;
 vec2 uv=mat2(.979,-.202,.202,.979)*p;
 float x=uv.x,y=uv.y;
 float edge=abs(r-1.);
 float left=1.12-.64*clamp(x*.54,-1.,1.);
 vec3 copper=mix(vec3(1.43,.367,.045),vec3(1.79,.785,.352),.6-.36*x/max(.2,r));
 col+=vec3(.164,.034,.13)*exp(-edge*2.);
 // The bending at the far side lifts the back of the disk above the shadow.
 float arc=exp(-1.15*x*x);
 float broad=y>0.?1.19:.978;
 float curve=broad*sqrt(max(0.,1.-.645*x*x))+.107*x*x;
 float band=mix(abs(y),abs(abs(y)-curve),1.-smoothstep(.97,1.39,abs(x)));
 float rim=r-1.-(.192+.063*sign(y))*pow(abs(sin(a-.204)),2.);
 float h=abs(y+.251*exp(-.329*x*x)-.031*sin(3.5*x+epoch*.68)) / (1.+.183*abs(x));
 float tail=1.-smoothstep(1.172,3.891,abs(x));
 float visible=smoothstep(.952,1.066,r);
 vec3 disk=copper*(.0081/(.004+h*h)*.23+.022/(.052+h*h)) *tail;
 if(h<.64&&tail>.0)disk+=copper*plasma(h*1.34+.23*r,a)*exp(-15.*h)*tail*3.03;
 col+=(disk*left+vec3(.2,.048,.003)*tail*exp(-3.*h))*visible;
 float farRing=exp(-abs(rim)*15.8);
 if(farRing>.01){
   float flicker=plasma(rim+.036*sin(a*3.24-epoch*.4),a);
   col+=copper*farRing*flicker*(.48+.8*abs(sin(a-.204)))*left*visible;
 }
 col+=vec3(2.1,1.17,.51)*(.0028/(edge+.0033)+1.09*exp(-edge*217.));
 col+=vec3(.321,.246,1.66)*.008/(.012+abs(r-.956));
 col=mix(vec3(.0002,.00014,.00068),col,smoothstep(.939,.992,r));
 // The near side of the disk crosses the shadow in front of the horizon.
 float front=abs(y+.147-.035*x*x+.009*sin(x*4.-epoch*.451));
 float bound=1.-smoothstep(1.46,3.146,abs(x));
 if(front<.57&&bound>0.){
   float turb=plasma(front*.812+.032*x,a);
   vec3 glow=vec3(1.82,.576,.143)*left*(.33+.82*turb);
   col+=glow*bound*(.516*exp(-front*94.)+.0013/(.039+front*front*11.)+.28*exp(-front*189.));
   col+=vec3(2.29,1.54,.728)*exp(-front*159.)*bound*left;
 }
 return col;
}
void main(){
 vec3 d=normalize(ray),o=cameraPosition;
 vec3 col;
 vec3 center=vec3(0.,10.,0.)-o;
 float along=dot(d,center),impact=length(center-d*along);
 float forward=max(.001,dot(d,-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])));
 gl_FragDepth=1.;
 if(along>0.&&impact<8.71){
    float z=max(.045,forward*(along-sqrt(max(0.,75.87-impact*impact))));
    gl_FragDepth=clamp(490./489.958*(1.-.042/z),0.,1.);
 }
 if(d.y<-.001&&(-o.y/d.y<max(along+4.,15.)||impact>10.3)){
   float k=-o.y/d.y;vec2 hit=o.xz+k*d.xz;
   float amount=smoothstep(0.,.082,-d.y)*(.14+.86*(1.-smoothstep(50.,278.,k)));
   vec2 uv=hit*vec2(1.25,7.);
   float w=value(uv+vec2(.15,-.63)*epoch)+.61*value(uv*2.76+epoch*.32);
   vec3 n=normalize(vec3((value(uv*.64-epoch*.45)-.5)*.044,1.,(w-.814)*.146)*amount+vec3(0.,1.-amount,0.));
   vec3 rr=reflect(d,n);
   col=singularity(o*vec3(1.,-1.,1.),rr)*(.768-.42*abs(d.y))*(.597+w*.419);
   col+=vec3(.016,.181,.319)*pow(w*.722,5.)*amount+vec3(.001,.017,.049);
 }else col=singularity(o,d);
 gl_FragColor=vec4(col,1.);
}
`;
function makeCosmos(){
 const world=new T.Scene(),restore=seed;seed=37213;
 const epoch={value:0};
 const sky=new T.Mesh(new T.SphereGeometry(405,54,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:true,
  uniforms:{epoch},vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:deepSky}));
 sky.frustumCulled=false;sky.renderOrder=-11;world.add(sky);
 world.fog=new T.FogExp2(0x383264,.0062);
 world.add(new T.HemisphereLight(0xb69bff,0x396cc4,1.68));
 const key=new T.PointLight(0xffb857,2790,143,1.89);key.position.copy(horizonPoint);world.add(key);
 const fill=new T.DirectionalLight(0x82ddff,2.25);fill.position.set(0,42,-66);world.add(fill);
 const scenery=grp(world),rays=[],arches=[],crags=[];
 function colonnade(x,y,z,h,tilt){
    let g=grp(scenery,x,y,z);
    g.rotation.z=tilt;
    const nightRock=0x384066;
    cyl(g,nightRock,0,h*.448,0,.98,h*.873,.716,19);
    for(let [w,t,b] of [[1.41,.4,0],[1.26,.39,.42],[1.124,.22,.767],[.99,.26,h*.837],[1.071,.2,h*.873],[1.279,.48,h*.892],[1.43,.26,h*.925]]){
      cyl(g,0x846d90,0,b,0,w,t,w,18);cyl(g,lit(0xffc783),0,b+t*.46,0,w+.021,.038,w+.021,18)
    }
    for(let k=0;k<10;k++){
      let a=k*TAU/10;
      pole(g,0x6f6b9b,[cos(a),.73,sin(a)],[cos(a)*.729,h*.817,sin(a)*.729],.067,.036)
    }
    const top=h*.93;
    for(const y of [top-.08,top+.06,.997])ring(g,0xfab26a,0,y,0,1.407,.059,true,28);
    if(abs(x)<26)for(let i=0;i<12;i++){
      let a=TAU*i/12;
      const point=(r,k,s)=>[r*cos(a),top+k,r*sin(a),s];
      tube(g,0xcaa260,[point(1.34,0,.12),point(.96,.395,.134),point(.844,.682,.061),point(.921,.986,.005)],6,9);
      ball(g,lit(0xffd084),1.035*cos(a),top+.31,1.035*sin(a),.064,.08,.064,gem)
    }
    ball(g,lit(0xffde99),0,top+.91,0,.422,.94,.422,gem);
    glow(world,x-sin(tilt)*h,h+y,z,6,0xffac58,.81)
 }
 for(let j=0;j<3;j++){
   let count=18+6*j;
   for(let i=0;i<count;i++){
      const a=TAU*i/count,r=79+36*j+ran(-8,8),x=r*sin(a),z=-r*cos(a);
      if(abs(x)<36&&z<0)continue;
      const h=ran(8,46),y=ran(-7,14);
      colonnade(x,y,z,h,ran(-.22,.22));
      for(let k=0;k<12;k++)peb(scenery,choose([0x352d52,0x47365c,0x826070]),x+ran(-5,5),y-ran(2,15),z+ran(-6,5),ran(1,4),ran(3,14),ran(1,5)).rotation.z=ran(-.5,.5)
   }
 }
 // A shattered moon clock. Its parallel gilded orbits frame both sides of the flight corridor.
 for(let s of [-1,1]){
   for(let j=0;j<5;j++){
     const x=s*(10.426+j*2.893),z=38-j*9.291,h=[9.33,14.64,10,21.8,10][j];
     colonnade(x,-1.768,z,h,-s*.087);
     for(let i=0;i<15;i++){
       const d=ran(.39,1.944);
       const outcrop=ball(scenery,0x312b47,x+ran(-2.7,2.7),ran(-.242,1.284),z+ran(-2.291,2.871),d,d*ran(.784,2),d,stoneShape);outcrop.rotation.z=ran(-.76,.76);crags.push(outcrop)
     }
   }
 }
 for(let j=0;j<3;j++){
    const frame=grp(world,0,10.6,-16-j*15);
    const R=26+j*9;
    ring(frame,0xb5936d,0,0,0,R,.31,false,155);
    ring(frame,lit(0xffcc81),0,0,.27,R,.063,false,158);
    ring(frame,lit(0x95ffff),0,0,0,R+1.43,.043,false,139);
    for(let i=0;i<108;i++){
      const a=i*TAU/108,m=i%9===0,d=m?2.37:i%3?.43:.852;
      pole(frame,lit(0xffcf8e),[R*cos(a),R*sin(a),0],[(R+d)*cos(a),(R+d)*sin(a),0],m?.139:.056);
      if(m){
        let n=ball(frame,lit(0xfff1bc),cos(a)*(R+1.43),sin(a)*(R+1.43),0,1.71,.613,.57,gem);n.rotation.z=a
      }
    }
    merge(frame);frame.rotation.x=.2+j*.23;frame.rotation.y=.47-j*.492;arches.push(frame)
 }
 // A path of polished steps can be followed or flown over.
 for(let i=0;i<29;i++){
   const z=12+1.607*i,y=.712+.568*cos(i*.232),x=1.7*sin(i*.122);
   let block=grp(scenery,x,y,z);block.rotation.y=.13*cos(i*.124);
   box(block,0x273d65,0,0,0,4.63,.442,1.437);
   box(block,0x7381a6,0,.247,0,4.66,.057,1.409);
   for(let s of [-1,1]){
     box(block,lit(0x82e6fb),s*2,.28,0,.079,.031,1.374);
     box(block,lit(0xe7a25c),s*2.23,.28,0,.037,.031,1.374);
     if(i%4===0)ball(block,lit(0xffda7b),s*2.213,.553,0,.107,.263,.113,gem)
   }
   if(i%4===0){
     for(const r of [.436,.549])ring(block,lit(0xe8af6c),0,.291,0,r,.013,true);
     for(let j=0;j<16;j++){
       let a=TAU*j/16;
       pole(block,lit(0xe49a4e),[.321*cos(a),.296,.321*sin(a)],[.612*cos(a),.296,.612*sin(a)],.009,.012,5)
     }
   }
   for(const k of [-1,1]){
     box(block,0xd3a061,k*1.817,.282,0,.074,.051,1.438);
     for(let j=0;j<5;j++){
       let o=box(block,lit(0xcd8651),k*2.111,.308,.3*j-.6,.084,.018,.089);o.rotation.y=.785
     }
   }
 }
  // Prismatic growth follows the exposed faces of the rock, with shorter
 // secondary crystals near the foot of each larger outcrop.
 const claws=[],grit=[],spangles=[],last=seed;seed=57641;
 const mineral=grid(6,4,(u,v)=>{
    let k=Math.round(4*v),r=[.79,1,.941,.671,.004][k]*(1+.1*cos(TAU*u*3));
    return [r*cos(TAU*u)+.17*v*v,[0,.19,.72,.842,1][k]+.042*sin(TAU*u)*v,r*sin(TAU*u)]
 },true,true).toNonIndexed();mineral.computeVertexNormals();
 for(const o of crags){
   const {x,y,z}=o.position;
   for(let i=0;i<33;i++){
     const a=ran(-3.14,3.14),el=ran(-.57,1.51);
     const pos=V(cos(a)*cos(el),sin(el),sin(a)*cos(el)).multiply(o.scale).applyQuaternion(o.quaternion).multiplyScalar(.848).add(o.position);
     const {x:X,y:Y,z:Z}=pos,b=ran(.123,.39)*o.scale.x;
     grit.push([X,Y,Z,b,b*1.36,b*.95,choose([0x495671,0x92626b,0x654679]),a*.56,el,a]);
     if(i%2===0||Z<z-.52)continue;
     const col=choose([0x5ec4ff,0x239abd,0x8c5adb,0x412576,0x9f6ac5,0xe69344]);
     for(let k=0;k<7;k++){
       const X1=X+ran(-b,b),Z1=Z+ran(-b,b),d=(k?ran(.22,.83):1.25)*(.39+b*1.24),r=d*ran(.086,.191);
       claws.push([X1,Y-.11,Z1,r,d,r*.92,col,ran(-.85,.867),ran(0,TAU),ran(-.68,.68)]);
       if(k===0)spangles.push([X1,Y+.575*d,Z1,.022,.042,.023,col])
     }
   }
 }
 const glass=detailSurface(new T.MeshStandardMaterial({metalness:.29,roughness:.162,side:T.DoubleSide}),'geodes',['rock','moss'],`
   float vein=rockTri(t_rock,p*.76,n).g;
   float sparkle=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
   float cut=pow(abs(dot(n,normalize(vec3(-.43,.39,.764)))),14.);
   diffuseColor.rgb*=.26+.64*vein;
   totalEmissiveRadiance+=paint*(.087+.063*sin(2.*windTime+p.z)+.443*vein+.853*sparkle)+vec3(1.,.9,.67)*(cut*.362+sparkle*.089);
   perturb(normal,vein,.012);`);
 stamp(mineral,glass,claws,false,true,world);
 stamp(stoneShape,new T.MeshStandardMaterial({roughness:.46,metalness:.16,color:0x625577}),grit,false,true,world);
 stamp(gem,lit(0xfff7f4),spangles,false,false,world);
 seed=last;
 merge(scenery);
 const obsidian=detailSurface(new T.MeshStandardMaterial({vertexColors:true,metalness:.27,roughness:.278,side:T.DoubleSide}),'basalt-clock',['cliff','rock','moss'],`
   float basalt=rockTri(t_cliff,p*vec3(.41,.227,.41),n).r;
   float fleck=rockTri(t_rock,p*.96,n).g;
   float veins=1.-smoothstep(.005,.018,abs(basalt+.214*fleck-.302));
   float top=abs(n.y);
   vec3 metal=vec3(.71,.328,.083)*veins;
   diffuseColor.rgb=paint*(.329+1.09*basalt+.84*fleck)+metal*.72;
   float ripple=sin(p.z*3.9+basalt*21.+fleck*4.);
   float path=pow(max(0.,1.-.5*abs(p.x-.942*ripple)),4.)*top;
   totalEmissiveRadiance+=paint*(.173+.39*basalt)+metal*.224+vec3(1.,.53,.143)*path*(.146+.318*fleck);
   perturb(normal,basalt+fleck*.714+veins*.143,.088-.056*top);
   roughnessFactor=.409+.254*basalt+.084*top;
   metalnessFactor=.146+.274*veins;`);
 obsidian.onBeforeCompile=((decorate)=>shader=>{
   decorate(shader);
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 stoneGlow=outgoingLight/(1.+outgoingLight*.872);
     float wetPath=(1.-smoothstep(3.72,5.74,abs(p.x)))*top;
     float glimmer=pow(max(0.,cos(p.z*37.+12.*basalt+8.1*fleck)),6.);
     float w=pow(.5+.5*cos(p.z*6.7+17.*fleck+basalt*15.),3.);
     vec3 goldReflection=vec3(.93,.483,.166)*(.047+.927*glimmer+.33*w)*path;
     outgoingLight=mix(stoneGlow,stoneGlow*vec3(.104,.117,.148)*(.54+1.17*fleck)+goldReflection,wetPath);
     #include <opaque_fragment>`)
 })(obsidian.onBeforeCompile);
 for(const child of scenery.children)if(child.material===batchM)child.material=obsidian;
 for(let j=0;j<21;j++){
   const a=TAU*j/21,r=23+rand()*26,drift=ran(-.22,.22);
   let f=koi([1,0,2,0,1][j%5]);world.add(f.root);
   coatReplace(f.root,batchM,fishM);
   f.root.scale.setScalar(j%5===0?3.487:ran(.896,2.76));
   const g=grp(f.root);
   for(let i=0;i<16;i++)ball(g,lit(0xb4ffff),.024*sin(i),.03*cos(i),-.628-i*.08,.019*(1-i/18),.017,.023,gem);
   merge(g);glow(f.root,0,0,-.44,1.26,j%2?0xff8d52:0x66dfff,.63);
   rays.push({f,a,r,h:ran(5,21)+(j%5?0:3.16),drift})
 }
 const points=[],lights=[];
 for(let i=0;i<(low?3500:10000);i++){
   const a=rand()*TAU,r=ran(10,110);
   points.push(r*cos(a),i%3===0?ran(.8,38):10+3.85*sin(a*2+r*.17)+.27*r*sin(a+.123)+ran(-1.24,1.24),r*sin(a));
   lights.push(...C(choose([0xffb45a,0xc2efff,0x61c7ff,0xffedc0])).multiplyScalar(ran(.35,2.386)).toArray())
 }
 const field=new T.BufferGeometry();field.setAttribute('position',new T.Float32BufferAttribute(points,3));field.setAttribute('color',new T.Float32BufferAttribute(lights,3));
 const sparks=new T.Points(field,new T.PointsMaterial({size:.146,map:soft,transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending}));world.add(sparks);
 seed=restore;
 return {world,sky,tick(t){
    epoch.value=t;sparks.rotation.y=t*.061;sparks.position.y=sin(t*.57)*.346;
    arches.forEach((o,i)=>o.rotation.z=t*(i%2?-.043:.027));
    rays.forEach(({f,a,r,h,drift},i)=>{
      let k=a+.107*t+drift*.125*t;
      f.root.position.set(r*sin(k),h+1.28*sin(k*7),r*cos(k));f.root.rotation.set(.17*sin(k*3),k+PI*.5,.29*cos(k*5),'YXZ');
      if(f.tail)f.tail.rotation.y=.52*sin(t*4.01+i)
    })
 }}
}


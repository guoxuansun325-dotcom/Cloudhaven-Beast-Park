// The glasshouse modules are made in Blender. All geometry is in metres and uses +Z as the facade normal.
function glassGarden(){
 const old=seed;seed=6417;
 const pack=/*IRONWORK*/;
 const palette=pack.colors.map(x=>C(parseInt(x,16))),models={},frames={},foundations=[],pediments=[],orchids=[],pots=[],backs=[],hanging=[];
 for(let name in pack){
  if(name==='colors')continue;
  const [n,code]=pack[name],raw=Uint8Array.from(atob(code),c=>c.charCodeAt(0)),data=new Int16Array(raw.buffer,0,n*4);
  const g=new T.BufferGeometry(),p=[],c=[];
  for(let j=0;j<n;j++){let i=j*4;p.push(data[i]/3000,data[i+1]/3000,data[i+2]/3000);c.push(...palette[data[i+3]].toArray())}
  g.setIndex(new T.BufferAttribute(new Uint16Array(raw.buffer,n*8),1));
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
  models[name]=g;frames[name]=[]
 }
 const frameSurface=detailSurface(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.49,metalness:.265}),'ironwork',['wood','rock'],`
   float wear=rockTri(t_rock,p*vec3(.59,.794,.937),n).r;
   float oxidation=rockTri(t_moss,p*.73,n).g;
   float patina=smoothstep(.392,.64,oxidation+.303*wear-.171);
   float k=smoothstep(.025,.082,paint.r-paint.b);
   diffuseColor.rgb=mix(paint*(.554+wear*.753),vec3(.054,.126,.117),patina*(.34+.387*k));
   roughnessFactor=.313+.366*wear-.174*moisture;
   metalnessFactor=.214+.374*k;
   perturb(normal,wear,.0029);
   totalEmissiveRadiance+=.053*paint;
 `);
 const glazing=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{clouds:{value:tex.sky},grain:{value:tex.snow},wet:humidity,sun:{value:sunDir},dark:shade,atm:storm,tm:skyTime},
 vertexShader:`varying vec3 w,localP,ng;
 void main(){
   w=(instanceMatrix*vec4(position,1.)).xyz;localP=position;ng=normalize(mat3(instanceMatrix)*normal);
   gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
 }`,
 fragmentShader:`varying vec3 w,localP,ng;uniform sampler2D clouds,grain;uniform float wet,dark,tm;uniform vec3 sun;uniform vec4 atm;
 void main(){
   vec3 V=normalize(cameraPosition-w);vec3 N=normalize(ng);if(dot(V,N)<0.)N=-N;
   vec2 uv=vec2(localP.x+localP.z,localP.y+localP.z);
   vec2 cell=floor(uv*2.);
   float k=fract(sin(dot(cell,vec2(12.36,4.824)))*11974.29);
   float vapor=texture2D(grain,w.xy*.398+w.zy*.224).r;
   float drops=texture2D(grain,uv*vec2(4.,.36)+vec2(0.,tm*.024)).r;
   N=normalize(N+vec3(.019*(k-.5),.046*(vapor-.64)+wet*.15*(drops-.6),.016*(k-.5)));
   vec3 R=reflect(-V,N);
   vec3 sky=texture2D(clouds,vec2(atan(R.z,R.x)*.15915494+.118,asin(clamp(R.y,-1.,1.))*.31830988+.5)).rgb;
   float f=.071+.81*pow(1.-abs(dot(V,N)),3.54);
   vec3 c=mix(vec3(.032,.095,.085),sky*sky*vec3(.77,.941,1.11),smoothstep(-.16,.42,R.y));
   c=mix(c,vec3(.377,.436,.497),.57*atm.x);
   c*=.72+.39*k;
   c+=vec3(3.,2.49,1.7)*pow(max(dot(R,sun),.0),174.)*(1.-atm.x);
   c=mix(c,c*vec3(.08,.12,.21)+vec3(.318,.143,.04)*(.543+.59*k)*smoothstep(4.8,1.7,localP.y),dark);
   gl_FragColor=vec4(c,.38+.18*k+.48*f+.145*wet);
 }`.replace('smoothstep(4.8,1.7,localP.y)','(1.-smoothstep(1.7,4.8,localP.y))')});
 function hall(x,y,z,yaw,count,s=1,open=false){
   const pt=(u,v,w)=>[x+(u*cos(yaw)+w*sin(yaw))*s,y+v*s,z+(w*cos(yaw)-u*sin(yaw))*s];
   const module=(name,u,v,w,a=0,stretch=1)=>frames[name].push([...pt(u,v,w),s*stretch,s,s,0xffffff,0,yaw+a,0]);
   for(let j=0;j<count;j++){
    const u=(j-(count-1)*.5)*3;
    for(let k of [0,-7.3]){
     for(let m of ['order','fan','wall','pane'])module(m,u,0,k,k?PI:0)
    }
    module('vault',u,0,0);module('skylight',u,0,0);
    foundations.push([...pt(u,-1.98,-3.65),s*3.008,s*3.979,s*7.56,0x73634c,0,yaw]);
    for(let row=0;row<5;row++)for(let t=0;t<3;t++){
     const a=u+t-1+.18*(row%2);
     foundations.push([...pt(a,-.179-row*.363,.149),s*.989,s*.353,s*.3,choose([0x858173,0x776f5f,0x827666,0x75634d]),0,yaw])
    }
    for(let k=-1;k<2;k++){
     const [X,,Z]=pt(u+k,0,0);barrier(X,Z,s*.572);
     const [b,,d]=pt(u+k,0,-7.3);barrier(b,d,s*.567);
    }
    for(let j=0;j<8;j++){
      let a=u+ran(-1.34,1.34),d=ran(-6.6,-.4),h=ran(.92,3.71),r=ran(.71,1.9);
      for(let k=0;k<8;k++)orchids.push([...pt(a,0,d),r,h*ran(.76,1.16),r,choose([0x355f31,0x6b8e42,0x336128,0x294b2d,0x83934c]),ran(-.9,.12),k*2.399,ran(-.17,.17)]);
    }
    for(let k of [-1,1])hanging.push([...pt(u+.74*k,3.05,-1.1),s*.088,s*.145,s*.088,0xffe4ac])
   }
   for(let side of [-1,1]){
    let a=count*1.5*side;
    for(let k of [-1,0,1])for(let m of ['order','fan','wall','pane'])module(m,a,0,-3.65+k*2.444,side*PI*.5, .814);
    for(let m of ['lunette','endglass'])module(m,a,0,-3.65,side*PI*.5);
    for(let j=0;j<8;j++){const [X,,Z]=pt(a,0,-j);barrier(X,Z,.594*s)}
   }
 }
 hall(-52.14,1.69,11.8,PI*.5,7,1.124);
 hall(-48.38,1.96,21.82,PI,5,.947);
 hall(-46.16,2.56,-6.46,PI*.142,4,.824);
 // Two adjoining botanical galleries frame the open path.
 for(let side of [-1,1]){
  hall(side*5.98,ground(side*6,26)-.096,25.953,-side*PI*.5,5,.763);
 }
 // A covered promenade on the southern approach. Open on all sides.
 const base=ground(0,36.58),lift=.081;
 for(let j=0;j<3;j++){
   const Z=39.1-j*3;
   for(let m of ['vault','skylight'])frames[m].push([3.65,base-.19,Z,1,1,1,0xffffff,0,PI*.5]);
   for(let s of [-1,1]){
     for(let m of ['order','fan'])frames[m].push([s*3.65,base-.19,Z,1,1,1,0xffffff,0,-s*PI*.5]);
     for(let k of [-1,1]){
       const x=s*3.65,z=Z+k*1.5;
       foundations.push([x,base-.365,z,.427,.52,.461,0x6b6252]);barrier(x,z,.231);
       for(let u=0;u<4;u++)backs.push([x+.139*s,base+2.8,z+ran(-.11,.111),.451,ran(.475,1.58),.41,choose([0x3d671e,0x638334,0x98a753]),-2.63,u*1.63,.144])
     }
   }
 }
 for(let z of [40.6,31.6])frames.lunette.push([0,base-.19,z,1,1,1,0xffffff,0,0]);
 for(let m in models){
   let clear=['pane','skylight','endglass'].includes(m);
   if(clear)stamp(models[m],glazing,frames[m]).renderOrder=1;
   else clusterInstances(models[m],frameSurface,frames[m],true,24)
 }
 stamp(cube,rockMat,foundations,true);
 stamp(loRound,lit(0xffdd91),hanging);
 tiles(frond,canopySpray,orchids,50);tiles(frond,canopySpray,backs,39);
 seed=old
}
glassGarden();

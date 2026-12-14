// Close-up grooming. One instanced ribbon pass per moving part. Root probabilities
// follow triangle area, so ears and legs get the same coverage as the cheeks.
const fiberData=new Map(),fibers=[];
function coatPart(part,kind,face=false){
 const o=part.children.find(o=>o.isMesh&&o.material===batchM);
 if(!o)return;
 let key=kind+':'+(face?'face':part.userData.role||'body');
 if(!fiberData.has(key)){
   const g=o.geometry,ix=g.index.array,{position,normal,color}=g.attributes;
   let roots=[],axis=[],dirs=[],tints=[],rad=[],a=V(),b=V(),c=V(),ab=V(),ac=V(),A=V(),B=V(),D=V(),N=V(),P=V(),dir=V(),cross=V(),t=V();
   const wild=['deer','fox','snow','bunny','moon'].includes(kind);
   let feather=kind==='owl'||kind==='duck'||kind==='penguin';
   const density=(part.userData.role?.startsWith("limb")?.71:1)*(low?3340:13600)*(face?1.56:.982)*(kind==='deer'?.712:1);
   for(let i=0;i<ix.length;i+=3){
     let J=ix[i],K=ix[i+1],L=ix[i+2];
     a.fromBufferAttribute(position,J);b.fromBufferAttribute(position,K);c.fromBufferAttribute(position,L);
     ab.subVectors(b,a);ac.subVectors(c,a);
     let area=cross.crossVectors(ab,ac).length()*.5;
     const ct=floor(rand()+area*density);if(!ct)continue;
     A.fromBufferAttribute(normal,J);B.fromBufferAttribute(normal,K);D.fromBufferAttribute(normal,L);
     for(let j=0;j<ct;j++){
       let u=rand(),v=rand();if(u+v>1){u=1-u;v=1-v}
       P.copy(a).addScaledVector(ab,u).addScaledVector(ac,v);
       N.copy(A).multiplyScalar(1-u-v).addScaledVector(B,u).addScaledVector(D,v).normalize();
       const {x,y,z}=P;
       if(wild&&face&&((kind==='deer'&&y>.214)||(z>.275&&abs(x)<.111)))continue;
       if(!wild&&face&&z>.306&&abs(x)<.354&&y>-.09&&y<.15)continue;
       if(face&&z>.491&&abs(x)<.126)continue;
       if(face&&y>.43&&kind==='deer')continue;
       const back=ss(.42,-.14,z);
       let l=(.021+.024*abs(x)+.013*back)*(feather?.69:1)*(face?1:1.28);
       if(face){
         if(z>.31&&y<.18)l*=.37;
         if(wild){l*=.681;if(z>.034&&y<.128&&y>-.072)l*=.38;if(y>.128&&abs(x)>.153)l*=.52}
         dir.set(x*2.3,y>.129?1:-.946,-.81);
       }else if(part.userData.role?.startsWith('tail')){
         dir.set(x,kind==='panda'?.13:1,-.531);l*=1.63
       }else dir.set(x*.804,-1,-.867);
       const tail=part.userData.role?.startsWith('tail'),limb=part.userData.role?.startsWith('limb');
       const fox=kind==='fox'||kind==='snow',rabbit=kind==='moon'||kind==='bunny';
       const guard=sin(x*80+z*41+y*32)*sin(47*y+11*z)+.391*cos(y*110+x*61);
       if(fox&&!face&&!limb){
         if(tail){l*=1.354;dir.set(.41*x+.09*guard,.141+.368*y,-1)}
         else{l*=1.01+.978*ss(.092,.638,z);dir.set(1.28*x,-.87,-.45+.48*z)}
       }
       if(face&&fox&&z<.194&&y<.151){
         const fan=ss(.1,.227,abs(x));l*=1+fan*2.1;dir.set(7*x,-.49+.143*guard,-.69)
       }
       if(face&&wild){
         const d=kind==='deer',u=(abs(x)-(d?.162:rabbit?.157:.146))/.066;
         const v=(y-(d?.048:rabbit?.038:.034))/.052;
         l*=lerp(.082,1,ss(.53,1.33,hypot(u,v)+2.71*abs(z-(d?.185:rabbit?.166:.207))))
       }
       if(rabbit&&!limb&&!face)l*=1.56;
       if(kind==='duck')l*=face?1.8:1.575;
       if(kind==='owl'&&!face)l*=1.92;
       if(kind==='deer'&&!face&&!limb&&!tail)l*=1.164;
       dir.addScaledVector(N,-dir.dot(N)).normalize().addScaledVector(N,.514+.093*guard);
       dir.x+=ran(-.24,.24);dir.y+=ran(-.26,.21);dir.z+=ran(-.26,.26);
       dir.normalize().multiplyScalar(l*ran(.618,1.57)*(1+.217*guard));
       t.fromBufferAttribute(color,J).multiplyScalar(1-u-v);
       cross.fromBufferAttribute(color,K);t.addScaledVector(cross,u);cross.fromBufferAttribute(color,L);t.addScaledVector(cross,v);
       let q=ran(.61,1.365)*(1+.129*guard);
       if(fox&&tail)q*=1+.245*sin(z*41+y*27+x*86+.78*sin(z*81));
       if(rabbit||kind==='owl')q*=1+.319*sin(y*76+x*28+sin(z*97));
       roots.push(x,y,z);axis.push(N.x,N.y,N.z);dirs.push(...dir.toArray());tints.push(t.x*q,t.y*q,t.z*q);rad.push(ran(.00145,.00389)*(low?1.6:1));
     }
   }
   const strands=new T.InstancedBufferGeometry();
   strands.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,0,1,0],3));
   for(let [key,arr,size] of [['p0',roots,3],['axis',axis,3],['dir',dirs,3],['dye',tints,3],['r',rad,1]])strands.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(arr),size));
   strands.setAttribute('normal',strands.attributes.axis);strands.setAttribute('color',strands.attributes.dye);strands.instanceCount=roots.length/3;
   fiberData.set(key,strands);
 }
 let blade=new T.Mesh(fiberData.get(key),hairM);
 part.add(blade);blade.receiveShadow=true;blade.frustumCulled=false;blade.raycast=()=>{};return blade
}
const hairM=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
hairM.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 p0,axis,dir,dye;attribute float r;\n'+s.vertexShader
   .replace('#include <color_vertex>',`
     vec3 sight=normalize(cameraPosition-(modelMatrix*vec4(p0,1.)).xyz);
     float tip=position.y;
     float f=pow(1.-abs(dot(normalize(mat3(modelMatrix)*axis),sight)),2.);
     vColor=vec4(dye*(.691+.694*tip+.69*f),1.);
   `)
   .replace('#include <beginnormal_vertex>',`vec3 objectNormal=axis;`)
   .replace('#include <begin_vertex>',`
     vec3 side=normalize(cross(dir,sight*mat3(modelMatrix))+vec3(.00001));
     float d=length(cameraPosition-(modelMatrix*vec4(p0,1.)).xyz);
     float vis=1.-smoothstep(4.2,10.,d);
     vec3 transformed=p0+dir*tip*vis+side*(position.x*r)-axis*.0015;
   `);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    float fuzz=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.8);
    outgoingLight+=diffuseColor.rgb*(.057+.68*fuzz)+vec3(.098,.057,.031)*fuzz;
    #include <opaque_fragment>`).replace('#include <normal_fragment_begin>',`
     float faceDirection=1.;
     vec3 normal=normalize(vNormal);
     vec3 nonPerturbedNormal=normal;`)
};
function groom(a){
 const bp=[];
 for(const [index,k] of [a.body,a.head,...(a.tails||[]),...(a.legs||[]),...(a.wings||[])].entries()){
    if(k===undefined)continue;
    if(k!==a.body&&k!==a.head)k.userData.role=a.tails?.includes(k)?'tail'+a.tails.indexOf(k):'limb'+index;
    const b=coatPart(k,a.kind,k===a.head);if(b)bp.push(b)
 }
 return bp
}
// Small highlights trace rows of overlapping scale plates along the drake and koi.
function scales(materialName,isFish=false){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.081,side:T.DoubleSide});
  m.customProgramCacheKey=()=>materialName;
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 dP,dN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndP=position;dN=normal;');
    s.fragmentShader='varying vec3 dP,dN;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec3 n=abs(normalize(dN));
      vec2 uv=vec2(dP.z+dP.x*.33,dP.y+dP.x*.54)*${isFish?'vec2(23.,32.)':'vec2(11.6,14.8)'};
      vec2 cell=vec2(uv.x+mod(floor(uv.y),2.)*.5,uv.y);
      vec2 a=fract(cell)-vec2(.5,.91);
      float u=length(a*vec2(1.82,.98));
      float plates=smoothstep(.64,.946,u);
      float ridge=1.-smoothstep(.018,.126,abs(u-.94));
      float vis=(1.-smoothstep(${isFish?'3.,9.':'7.,28.'},length(vViewPosition)))*smoothstep(.07,.19,max(diffuseColor.g,diffuseColor.r));
      float jitter=fract(62.637*fract(dot(floor(cell),vec2(.196,.724))));
      diffuseColor.rgb*=mix(1.,1.03+.163*(jitter-.5)-.236*plates+.235*ridge,vis);
      normal=normalize(normal+vis*vec3(.136*a.x,.184*a.y,.06)*plates);
      roughnessFactor=clamp(.392-.14*ridge,.12,1.);
      float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      totalEmissiveRadiance+=diffuseColor.rgb*(.168+.53*rim)+vec3(.094,.057,.031)*rim;
    `)
  };return m
}
const scalesM=scales('scales'),fishM=scales('koi',true);
function coatReplace(root,from,to){
  root.traverse(m=>{if(m.material===from)m.material=to})
}
coatReplace(animals[dragonIndex].root,batchM,scalesM);coatReplace(ride,batchM,scalesM);
for(let f of [...swimFish,...trophies])coatReplace(f.root,batchM,fishM);
for(let a of animals){
  // Project a soft foot contact decal on a local patch of the actual hillside.
  if(!a.swim&&!a.floating){
   a.shade.visible=false;
   const mesh=new T.PlaneGeometry(1,1,9,9);mesh.rotateX(-PI*.5);
   const length=a.i===13?7.31:a.i===0?1.97:2.68*a.s,width=length*.864;
   const s=obj(scene,mesh,shadowMat);s.scale.set(width,1,length);
   s.frustumCulled=false;
   a.decal=s;
  }
}
const localLight=new T.PointLight(0xffdcad,1,9,2);scene.add(localLight);
localLight.castShadow=false;
const glowLights=[];
for(let i=0;i<3;i++){let l=new T.PointLight(0x67ffff,9,9);scene.add(l);glowLights.push(l)}
const lamps=scene.children.filter(o=>o.isSprite&&o.material.color.g>.41).map(o=>o.position);
const bloomSources=rootGlints.map(([x,y,z,h,c])=>({position:V(x,y+h*.69,z),height:h,color:c}));
let lampTime=-1;
const ambientAni=[];
const snowDust=new T.BufferGeometry(),dustPos=[];
for(let i=0;i<2600;i++)dustPos.push(ran(-7,54),ran(-2,28),ran(-56,-12));
snowDust.setAttribute('position',new T.Float32BufferAttribute(dustPos,3));
const flakes=new T.Points(snowDust,new T.PointsMaterial({map:soft,color:0xedf7ff,size:.11,opacity:.906,transparent:true,depthWrite:false}));scene.add(flakes);
function detailsFrame(t,dt){
 const eye=cam.position;
 for(let a of animals){
   const d=hypot(a.x-eye.x,a.z-eye.z,a.anchor.position.y+1-eye.y);
   a.anchor.visible=!(mode==='fly'&&a.i===13)&&d<=(a.i===13?50:a.i===0?15:35);
   if(!a.anchor.visible){if(a.decal)a.decal.visible=false;continue}
   if(a.decal){
     const g=a.decal,attr=g.geometry.attributes.position;
     g.visible=true;g.position.set(a.x,0,a.z);g.renderOrder=1;
     if(d<13||!a.decalReady||Math.floor(t*5)%2===0){
      for(let j=0;j<attr.count;j++){
       const x=a.x+attr.getX(j)*g.scale.x,z=a.z+attr.getZ(j)*g.scale.z;
       attr.setY(j,foot(x,z)+.044)
      }
      attr.needsUpdate=true;a.decalReady=true
     }
   }
   if(![0,9,13].includes(a.i)&&!a.fibers&&d<9.5)a.fibers=groom(a);
   if(a.fibers)for(let f of a.fibers)f.visible=d<(quality===0?5.7:10.7);
 }
 syncNearbyLights(eye,t,dt);
 flakes.position.set(1.12*sin(t*.83)+(currentArea===8?65:0),0,.28*cos(2*t)-(currentArea===8?128:0));
 let pts=flakes.geometry.attributes.position;
 for(let i=0;i<pts.count;i++)pts.setY(i,2+(dustPos[i*3+1]+30-(t*(.82+.11*(i%6)))%30)%30);
 pts.needsUpdate=true;
}
function syncNearbyLights(eye,t,dt){
 localLight.position.copy(eye).add(V(.2,.831,.031));localLight.intensity=(night*2.42+.833);
 if(t>lampTime||dt===0){
   const closeup=area(eye.x,eye.z)===3;
   if(closeup)bloomSources.sort((a,b)=>a.position.distanceToSquared(eye)-b.position.distanceToSquared(eye));
   lamps.sort((a,b)=>a.distanceToSquared(eye)-b.distanceToSquared(eye));
   for(let i=0;i<glowLights.length;i++){
     let p=lamps[i],l=glowLights[i];
     if(closeup&&i>0){
       let s=bloomSources[i-1];
       l.position.copy(s.position);l.color.set(s.color);
       l.intensity=1.71*s.height*s.height;l.distance=2.48*s.height;continue
     }
     l.position.copy(p);
     const fungal=area(p.x,p.z)===3;
     l.color.set(fungal?0x63f5fe:0xffbc56);
     l.intensity=night*(fungal?27:14)+1.21;
     l.distance=9.8
   }
   lampTime=t+.29
 }
}

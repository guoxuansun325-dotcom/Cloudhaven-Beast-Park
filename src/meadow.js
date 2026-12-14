// A small, recyclable field of rooted plants. Each square has its own random
// stream, so camera cuts and quality changes never advance the park's RNG.
const meadowField=(()=>{
 const reach={value:14}, grass=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 grass.customProgramCacheKey=()=>'meadow-v1';
 grass.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{gustTime:skyTime,air:storm,reach,beam:{value:sunDir},evening:shade});
   s.vertexShader='attribute float isStem;uniform float gustTime,reach;uniform vec4 air; varying float bladeV;\n'+s.vertexShader.replace('#include <project_vertex>',`
     vec3 root=instanceMatrix[3].xyz;
     float aft=distance(root,cameraPosition);
     float variation=fract(dot(root.xz,vec2(25.2737,52.719)));
     float stalkHeight=mix(1.,.37+.88*variation,isStem);
     transformed.y*=stalkHeight;
     transformed.x+=isStem*(variation-.52)*.59*position.y*position.y;
     transformed.z+=isStem*sin(root.z*5.31)*.083*position.y;
     float along=transformed.y;
     vColor.rgb*=mix(1.,.39+.51*variation,isStem);
     float w=sin(dot(root.xz,vec2(.81,.47))-gustTime*2.4+.68*sin(.83*root.z));
     float g=sin(.39*root.x-.209*root.z-gustTime*1.64);
     float sweep=.11*w+.065*g+.036*sin(root.z*3.01-gustTime*3.64)+air.w*(.18+.13*g);
     float lod=1.-smoothstep(.57*reach,reach,aft);
     bladeV=along;
     vec4 b=instanceMatrix*vec4(transformed,1.);
     b.xz+=vec2(.81,.52)*sweep*along*along*instanceMatrix[1].y;
     b.y=root.y+(b.y-root.y)*lod-.042*(1.-lod)-.17*abs(sweep)*along*along*instanceMatrix[1].y;
     vColor.rgb*=1.+.105*g+.113*w;
     vec4 mvPosition=modelViewMatrix*b;
     gl_Position=projectionMatrix*mvPosition;
   `).replace('#include <worldpos_vertex>','vec4 worldPosition=modelMatrix*b;');
   s.fragmentShader='uniform vec3 beam;uniform float evening;uniform vec4 air; varying float bladeV;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     if(!gl_FrontFacing)normal=-normal;
   `).replace('#include <opaque_fragment>',`
     float through=pow(max(0.,dot(normalize(-vViewPosition),mat3(viewMatrix)*beam)),4.);
     float silk=smoothstep(.24,1.32,bladeV);
     outgoingLight+=diffuseColor.rgb*silk*(.19+through*.91*vec3(1.,.79,.38))*(1.-.86*evening)*(1.-.68*air.x);
     #include <opaque_fragment>`);
 };
 function tuft(){
   const vertices=[],normals=[],colors=[],index=[];
   function row(x,y,z,a,w,n,tone,join){
     const start=vertices.length/3,dx=w*cos(a),dz=w*sin(a);
     for(const j of [-1,1]){
       vertices.push(x+j*dx,y,z+j*dz);
       const v=V(sin(a)*n+j*.29*cos(a),1,-cos(a)*n+j*.29*sin(a)).normalize();
       normals.push(v.x,v.y,v.z);
       colors.push(...tone.map(t=>t*(1+j*.14)))
     }
     if(join)index.push(start-2,start-1,start,start,start-1,start+1)
   }
   for(let i=0;i<9;i++){
     const a=2.39996*i,h=.54+.43*(.5+.5*cos(i*5.18)),r=.085+.38*abs(sin(5*i+.3));
     const bow=.31+.56*(1.-h)+.18*sin(i*1.21),width=.022+.016*(.5+.5*cos(i*2.88));
     for(let j=0;j<=3;j++){
       const t=j/3,offset=r+bow*t*t,tilt=t*.14*sin(i);
       const k=(.16+.94*ss(.0,.88,t))*(.88+.21*sin(3.83*i));
       row(offset*sin(a)+tilt,h*t*(1.-.16*t*t*bow),-offset*cos(a),a+.87*t*sin(i*1.56),width*(1.-.978*t*t),.67-.51*t,[k*(.64+.55*t),k*(.954+.123*t),k*(1.15-.47*t)],j>0)
     }
   }
   const stalkStart=vertices.length/3;
   // One drooping panicle, with staggered, alternating spikelets.
   for(let j=0;j<5;j++){
     const t=j/4;
     row(.295*t*t,1.18*t,.1*t,0,.011-.007*t,.17,[.24+1.68*t,.29+1.097*t,.12+.809*t],j>0)
   }
   for(let i=0;i<8;i++){
     let t=i/8,x=.204+.094*t,y=1.01+.177*t,a=i*2.399;
     for(let j=0;j<3;j++){
       const u=j*.5;
       row(x+u*(.036+.041*cos(a)),y+.106*u,.09+.052*u*sin(a),a,.001+.012*sin(PI*u),.27,[2.04+.857*u,1.51+.54*u,1.44+1.031*u],j>0)
     }
   }
   const geom=new T.BufferGeometry();
   for(const [k,data] of Object.entries({position:vertices,color:colors,normal:normals}))geom.setAttribute(k,new T.Float32BufferAttribute(data,3));
   const stems=new Float32Array(vertices.length/3);stems.fill(1,stalkStart);
   geom.setAttribute('isStem',new T.BufferAttribute(stems,1));
   geom.setIndex(index);return geom
 }
 const g=tuft(),pool=[],live=new Map(),cell=6,count=458;
 const palette=[
   [0x6f933a,0x56954d,0x86a141,0x477348,0x63863c],
   [0x49824e,0x839738,0x486e30,0x8b9735],
   [0x31774e,0x718e37,0x3b794c,0x71964a],
   [0x226458,0x1d715d,0x648539,0x43927a],
   [0xafc5cd,0x9facb3,0xd4e4da],
   [0x9d5225,0xad6a2a,0xb89133,0xce9335,0x828032,0x796426],
   [0x967739,0x977134,0xc9a356,0xb9933d,0xb99c4b,0x737337],
   [0x5b7932,0x569148,0x899b35,0x9d963f]
 ].map(p=>p.map(c=>C(c)));
 const o=new T.Object3D(),tint=C(0xffffff);
 function patch(i,j){
   let state=Math.imul(i+4682,0x19ca15b5)^Math.imul(j+587,0x4bbde31);
   const random=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
   let h=pool.pop(),n=0;
   for(let k=0;k<count;k++){
     const x=(i+random())*cell,z=(j+random())*cell;
     let region,y,trail;
     if(x< -193){
       if(hypot(x+314,z-112)>80)continue;
       y=bankRise(x+314,z-112);region=2;trail=abs(x+314)
     }else if(x>76||z< -78){
       const a=frontier[x>166?1:0];if(!within(a,x,z,-1.1))continue;
       region=a.id;
       const u=x-a.x,v=z-a.z;
       trail=v>4?abs(u-.97*sin(.283*v)):6;
       y=highland(a,x,z);
     }else{
       if(hypot(x,z)>69||hypot(x,z)<5.3||pier(x,z)||hypot(x+24.9,z-40.9)<5.75)continue;
       y=ground(x,z);region=area(x,z);trail=track(x,z);
       if(region===9)region=1;
       if(region===4&&random()>.147)continue;
     }
     if(y<.058||!palette[region])continue;
     const folds=.41*sin(x*1.48+1.37*cos(z*1.98))+.32*sin(z*2.33+x*.57)+.26*cos(x*3.15+z*4.56);
     const wild=ss(1.24,2.47,trail+folds*.44+.36*random());
     if(wild<.023||random()>.76+.36*folds+.25*wild)continue;
     const scale=(.64+.49*random()+.41*folds)*(.41+.59*wild);
     let height=[.228,.198,.363,.221,.105,.375,.475,.335][region]*scale;
     if(region>=6&&hypot(x-frontier[region-6].x,z-frontier[region-6].z)<12)height*=.686;
     const breadth=.332*(.709+.48*scale);
     const c=palette[region];
     tint.copy(c[floor(random()*c.length)]).multiplyScalar(.61+.39*random()+.239*folds);
     if(!h){
       h=new T.InstancedMesh(g,grass,count);h.receiveShadow=true;
       h.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(h)
     }
     o.position.set(x,y-.044,z);o.rotation.y=random()*TAU;o.scale.set(breadth,height,breadth);
     o.updateMatrix();h.setMatrixAt(n,o.matrix);h.setColorAt(n++,tint)
   }
   if(!n){if(h)pool.push(h);return null}
   h.count=n;h.instanceMatrix.needsUpdate=h.instanceColor.needsUpdate=true;
   h.computeBoundingSphere();h.boundingSphere.radius+=.4;h.visible=true;
   return h
 }
 function cull(p,range){
   for(const h of live.values())if(h){
      const b=h.boundingSphere;
      h.visible=b.center.distanceToSquared(p)<(range+b.radius)**2;
   }
 }
 return p=>{
   const range=[5.55,10.3,14][quality];
   const x=floor(p.x/cell),z=floor(p.z/cell),r=quality+1;
   if(live.x===x&&live.z===z&&live.r===r){cull(p,range);return;}
   live.x=x;live.z=z;live.r=r;reach.value=range;
   for(const [k,h] of live){
     const [i,j]=k.split(':').map(Number);
     if(abs(i-x)<=r&&abs(j-z)<=r)continue;
     if(h){h.visible=false;pool.push(h)}
     live.delete(k)
   }
   for(let i=x-r;i<=x+r;i++)for(let j=z-r;j<=z+r;j++){
     const k=i+':'+j;if(!live.has(k))live.set(k,patch(i,j))
   }
   cull(p,range);
 }
})();
// Recesses in the glasshouse footing collect alluvium, then moss and ferns.
// Keep the middle of the pool free for the residents and the fishing float.
function springRocks(){
 const saved=seed;seed=316557;
 const talus=[],speck=[],ferns=[],moss=[],runners=[],vines=[],loosestrife=[];
 const shades=[0x49463b,0x545045,0x766756,0x5f5c51,0x726953,0x4c5651];
 for(let i=0;i<39;i++){
   const z=-1.4+.568*i;
   const x=-51.97+.26*cos(.98*z)+.24*sin(1.85*z);
   const high=.46+.57*gauss((z-3)/3.23)+.47*gauss((z-14)/2.346)+ran(.08,.58);
   const span=ran(.52,1.009);
   talus.push([x,.087,z,span,high,span*ran(1,1.592),choose(shades),.16,rand()*TAU,ran(-.24,.081)]);
   for(let j=0;j<6;j++){
     const u=x+ran(.35,1.413),v=z+ran(-.38,.38),w=ran(.133,.79);
     talus.push([u,ran(-.167,.094),v,w,w*ran(.49,.91),w*1.37,choose(shades),.03*j,rand()*TAU,.083]);
   }
   for(let k=0;k<4;k++){
     const X=x+ran(-.27,.36)*span,Z=z+ran(-.31,.31);
     moss.push([X,high*.797,Z,span*ran(.56,.94),high*ran(.194,.318),.613,choose([0x56833e,0x5d6733,0x74943f]),0,rand()*TAU,.067]);
     for(let j=0;j<3;j++){
       const w=ran(.36,1.36);
       runners.push([X,high*.919,Z,w,w*ran(.56,1.27),w,choose([0x2c622c,0x589731,0x718834,0x428759]),ran(-.46,.41),j*2.399+k,.28]);
       if(i%3===0)loosestrife.push([X,high*.971,Z,.071,ran(.26,.871),.073,choose([0x966bc4,0xbba4eb,0xc8588f]),ran(-.39,.27),k,.12])
     }
     if(k===0)for(let j=0;j<7;j++){
        const w=ran(.649,1.433);
        ferns.push([X,high*.956,Z,w,w,w,choose([0x529739,0x82a732,0x459342]),-.167,j*2.4+i,.135])
     }
   }
 }
 // Rooted drifts on the steep exposed banks, up to the wall rather than over it.
 for(let i=0;i<1187;i++){
    const a=rand()*TAU,r=ran(14.85,18.74),x=-39+r*cos(a),z=6+.874*r*sin(a);
    const y=ground(x,z);
    if(y<-.12||pier(x,z)||track(x,z)<2.1||x< -51.19&&z>0||y>2.28)continue;
    const k=ran(.067,.54);
    speck.push([x,y-.051,z,k,k*.624,k*.83,choose(shades),0,rand()*TAU,.093]);
    if(i%5)continue;
    for(let n=0;n<5;n++){
       const h=ran(.35,.793);
       runners.push([x,y+k*.141,z,h,h,h,choose([0x568537,0x649639,0x377438]),-.219,n*2.4,.17])
    }
 }
 for(let k=0;k<236;k++){
   const z=ran(.342,16.08),l=ran(.511,1.71)*(.78+cos(z*2.36)*.35);
   vines.push([-51.815,1.771,z,ran(.434,.802),l,.334,choose([0x324a1c,0x356638,0x425e29,0x7e8639]),-2.968,-1.507,.153*sin(z*2.62)])
 }
 tiles(wornBoulder(1,true),rockMat,talus,36);tiles(wornBoulder(3,false),rockMat,speck,29);
 tiles(wornBoulder(4,false),rockMat,moss,33);tiles(fernGeometry,plumage,ferns,28);
 tiles(curledLeaf,plumage,runners,29);tiles(frond,canopySpray,vines,33);
 tiles(hangingBloom,silky,loosestrife,29);
 seed=saved
}
springRocks();

function juniperRidges(){
 const saved=seed;seed=42862;
 const trees=[],shoulder=[];
 const leaf=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 const pine=grid(9,12,(u,v)=>{
   const a=u*TAU+.063*sin(v*41),k=Math.round(v*12);
   const w=(.223+.097*cos(a*3+4*v))*(1.-v*.94)*(k%2===0?1.04:.42);
   return [cos(a)*w-.076*v*v,v+.083*sin(4.71*v+3*a)*(1-v),sin(a)*w]
 },true,true);
 const shades=[];
 for(let i=0;i<pine.attributes.position.count;i++){
   const v=pine.attributes.position.getY(i);
   const k=.49+.58*v+.13*cos(i*7.68);
   shades.push(k*.96,k,k*.92)
 }
 pine.setAttribute('color',new T.Float32BufferAttribute(shades,3));
 for(const [x,y,z,h,spur] of cragTops){
   const rockHeight=spur?h*ran(1.03,2.49):h*.437;
   const cold=z< -76&&x>0;
   shoulder.push([x,y-h*.236,z,h*.758,rockHeight,h*.972,choose([0x445560,0x4e6065,0x535c5e,0x6b736f]),.137,x,.073]);
   for(let k=0;k<9;k++){
      const a=k*2.4,r=sqrt(rand())*.61;
      const size=h*ran(.48,1.22);
      const base=y-h*.36+rockHeight*(.75-r*r*.885);
      trees.push([x+h*r*cos(a),base,z+h*r*sin(a),size,size*ran(.752,1.321),size,choose(cold?[0x486868,0x6e9090,0x385153]:[0x284035,0x415c38,0x435e49,0x223e31]),.03,a,.103])
   }
 }
 clusterInstances(wornBoulder(2,false),rockMat,shoulder,false,80);
 clusterInstances(pine,leaf,trees,false,80);
 seed=saved
}
juniperRidges();


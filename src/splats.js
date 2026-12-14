// Anisotropic, depth-sorted 3-D Gaussian splatting. These ellipsoids are authored
// against the surfaces of this island in meters. Each record is four RGBA32F texels:
// center/alpha, upper triangular covariance (6 floats), class, phase, radiance and range.
function gaussianGarden(){
 const stride=16,wide=2048,perRow=wide/4,cap=low?315392:647168;
 const data=new Float32Array(cap*stride),bins=new Map();
 const old=seed;seed=77483;
 const col=new T.Color(),A=V(),B=V(),D=V(),rot=new T.Quaternion(),axisRot=new T.Euler(0,0,0,'YXZ');
 let N=0;
 const partial=(i,j)=>A[i]*A[j]+B[i]*B[j]+D[i]*D[j];
 function place(x,y,z,w,h,d,yaw,tilt,tint,power,alpha,group,range,pitch=0){
   if(N>=cap)return;
   const i=N*stride;
   if(group===0){w*=.36;h*=.732;d*=.282;alpha*=.75}
   if(group===1){w*=.461;h*=.352;d*=.303;alpha*=.848}
   rot.setFromEuler(axisRot.set(pitch,yaw,tilt,'YXZ'));
   A.set(w,0,0).applyQuaternion(rot);B.set(0,h,0).applyQuaternion(rot);D.set(0,0,d).applyQuaternion(rot);
   data[i]=x;data[i+1]=y;data[i+2]=z;data[i+3]=alpha;
   data[i+4]=partial('x','x');data[i+5]=partial('x','y');data[i+6]=partial('x','z');
   data[i+7]=partial('y','y');data[i+8]=partial('y','z');data[i+9]=partial('z','z');
   data[i+10]=group;data[i+11]=rand();
   col.set(tint);
   data[i+12]=col.r*power;data[i+13]=col.g*power;data[i+14]=col.b*power;data[i+15]=range;
   const u=floor(x/8),v=floor(z/8),key=(u+48)*2304+(v+48)*16+group;
   let tile=bins.get(key);
   if(!tile){tile={x:u*8+4,z:v*8+4,ids:[],r:0,minY:1000,maxY:-1000,far:0,group};bins.set(key,tile)}
   tile.r=max(tile.r,3*max(w,h,d));tile.minY=min(y,tile.minY);tile.maxY=max(y,tile.maxY);tile.far=max(tile.far,range);tile.ids.push(N++)
 }
 function dust(x,y,z,r,c,p=.9){
    place(x,y,z,r,r*.64,r*.873,0,.51,c,p,.69,2,25)
 }
 // 0: organic matter, 1: outer canopy, 2: bioluminescence, 3: valley mist,
 // 4: rain front, 5: lit aerosols, 6: ground contact, 7: waterfall spray.
 for(const [x,y,z,h,r,c] of sprouts){
   place(x,y+.014,z,r*.89,r*.11,r*.81,0,0,0x211822,.48,.8,6,16);
   place(x,y+h*.87,z,r*1.2,r*.51,r*1.213,0,.047,c,1.239,.141,2,21);
   place(x,y+.064,z,r*1.35,.068,r*1.31,0,0,c,1.071,.144,2,15);
   const n=low?19:47;
   for(let j=0;j<n;j++){
     let angle=ran(0,TAU),length=r*ran(.251,2.04),X=x+cos(angle)*length,Z=z+sin(angle)*length,Y=ground(X,Z);
     let size=ran(.009,.034)*(h+.69);
     const color=choose([0x38704a,0x287756,0x668246,0x579264,0x8fb842,0x2e8c76]);
     place(X,Y+1.06*size,Z,.46*size,size,.608*size,angle,ran(-1.15,1.22),color,ran(.498,1.86),.89,0,12);
     if(j%6===1)dust(X,Y+2.26*size,Z,.0049,c,1.55);
     if(j%15===0)dust(X,Y+h*ran(.2,1.63),Z,.0028,0xd3ffd2,3.457)
   }
 }
 for(let [x,y,z,r,h,d,c] of crowns){
   let n=low?36:min(343,floor(41+59*r));
   const palette=roses.includes(c)?roses:russet.includes(c)?russet:greens;
   for(let j=0;j<n;j++){
    let a=rand()*TAU,b=ran(-1.21,1.36),l=ran(.77,1.169),u=cos(a)*cos(b),v=sin(b),w=sin(a)*cos(b);
    let X=x+u*r*l,Y=y+v*h*l,Z=z+w*d*l;
    let k=ran(.024,.088)*min(2.71,r),gloss=cl(.771+.386*v-.21*u-.146*w,.198,1.53);
    let co=choose(palette);
    place(X,Y,Z,k*1.51,k*.71,k,ran(0,TAU),b,co,gloss*ran(.46,1.24),.67,1,82);
    if(!low&&j%2===0)place(X+k,Y+k*.74,Z,k*.892,k*.296,k*.581,ran(-3,3),ran(-1.2,1.2),co,gloss*1.628,.869,1,46);
   }
 }
 for(let i=0;i<380;i++){
    const a=ran(0,TAU),q=ran(11,81),x=sin(a)*q,z=cos(a)*q,y=max(.15,ground(x,z))+ran(.3,3.3);
    place(x,y,z,ran(1.4,4.8),ran(.15,.733),ran(1.8,6.9),a,ran(-.041,.05),0xc2e6f3,.75,ran(.047,.167),3,115);
    if(i%2===0)place(x,y+ran(-.4,4.1),z,ran(4,10),ran(.9,3.24),ran(2,5),a,.01,0xcbd8e5,.769,.185,4,133)
 }
 for(let k=0;k<48;k++){
   let a=k*2.399,r=ran(7,49),x=cos(a)*r,z=sin(a)*r;
   if(k<5){x=[-3.83,2.5,-2.55,-5,4][k];z=[31,29,17,35,35][k]}
   for(let j=-2;j<=2;j++){
    const val=j===0?.069:.027,sunY=ground(x,z)+4.49;
    place(x+ran(-.54,.54),sunY,z+j*.449,ran(.097,.52),ran(1.69,4.16),ran(.344,.66),atan2(-.78,-.56),-.946,0xffda9b,1.185,val,5,47)
   }
 }
 for(let i=0;i<380;i++){
   let a=rand()*TAU,r=ran(.01,3.06);
   place(-48.6+r*cos(a),ran(.09,1.31),2.19+r*sin(a),.315,.128,.392,a,ran(-.35,.35),0xb8dfe1,.911,.026,7,61)
 }
 // Lichen follows the actual transformed rock surfaces, including their nonuniform scale.
 for(const [x,y,z,r,h,d,,ax,ay,az] of rocks){
   if(r<.219)continue;
   const turns=new T.Quaternion().setFromEuler(new T.Euler(ax,ay,az,'YXZ'));
   const n=low?13:min(105,floor(89*r));
   place(x,y+h*.041,z,r*.873,.104,d*.843,ay,.015,0x201c21,.48,.7,6,28);
   for(let j=0;j<n;j++){
     const a=rand()*TAU,b=ran(.012,1.47),u=cos(a)*cos(b),v=sin(b),w=sin(a)*cos(b);
     let t=1.024+.145*(.5*cos(u*7-v*4.2)+.43*sin(w*9.7-u*7)+.19*cos(w*24+v*17));
     const center=V(u*r*t,v*h*t,w*d*t).applyQuaternion(turns);
     let k=ran(.011,.067)*min(1.13,r+.28);
     const hue=z<-16&&x>-8?0xd6f8f8:choose([0x618352,0x95a752,0x4a703d,0x6a6642,0x648647]);
     place(x+center.x,y+center.y,z+center.z,k*1.36,k*.71,k,a,b,hue,ran(.52,1.114),.826,0,22)
   }
 }
 const stems=low?1440:5200;
 for(let j=0;j<stems;j++){
   const x=ran(-57,59),z=ran(-54,54),y=ground(x,z);
   if(y<.281||track(x,z)<1.23||hypot(x,z)>63)continue;
   const reg=area(x,z),aut=reg===5;
   const palette=reg===4?[0xe7f6ff,0xa6c8d9]:reg===3?[0x458a62,0x4a8361,0x86aa57,0x366d56]:aut?[0x996231,0xea9147,0xd2a938]:[0x6ca638,0x699e36,0x8fbb32,0x589443,0x4d8437];
   let w=ran(.085,.312),tone=choose(palette);
   place(x,y+.013,z,w*1.161,.047,w,0,0,0x292817,.527,.531,6,22);
   for(let j=0;j<30;j++){
    let X=x+ran(-w,w),Z=z+ran(-w,w),Y=ground(X,Z),h=ran(.007,.068)*(reg===4?.53:1.);
    place(X,Y+1.17*h,Z,h*.391,h,h*.42,rand()*TAU,ran(-.647,.597),j%2?tone:choose(palette),ran(.524,1.16),.847,0,17);
   }
 }
 // Dense bryophyte cushions. Stems and spore capsules share the same growth point.
 for(let i=0;i<(low?97:433);i++){
   let a=ran(0,TAU),r=1.13*sqrt(rand()),x=-37.58+cos(a)*r,z=-24.235+sin(a)*r;
   let width=ran(.032,.134),m=ran(.012,.034);
   let g=ground(x,z);
   place(x,g+.006,z,width*.732,.021,width*.798,a,0,0x192b18,.28,.72,6,10);
   for(let j=0;j<62;j++){
     let u=ran(0,TAU),d=sqrt(rand()),dx=cos(u)*width*d,dz=sin(u)*width*d;
     let h=.005+.863*m*(1.-.68*d*d)+ran(-.003,.002);
     let X=x+dx,Z=z+dz,Y=ground(X,Z)+.013+h*.422;
     let moss=choose([0x589448,0x3b7234,0x689343,0x78a42a,0x439470,0x9bbb37]);
     place(X,Y,Z,.0069,h*.677,.008,u,ran(-.731,.64),moss,ran(.879,1.61),.954,0,7.);
     place(X+dx*.028,Y+h*.776,Z+dz*.048,.0077,.0031,.0089,u,-.031,moss,ran(1.264,2.42),.908,0,6.);
     if(j===2)dust(X,Y+h*.836,Z,.00197,0xb0e627,1.61)
   }
 }
 for(const b of blocks)if(b.r>.262){
   let r=min(4.84,b.r*1.61),x=b.x,z=b.z,y=ground(x,z);
   place(x,y+.046,z,r,.17,r,0,0,0x141211,.661,.583,6,33)
 }
 // Layers of cloud stay below the sky bridges. Thin banks sweep along
 // the fjord, and fine pollen catches the sun above each new trail.
 for(let j=0;j<135;j++){
   const X=ran(62,283),Z=ran(-204,104),Y=ran(4,17);
   if(hypot(X-87,Z+157)<64||hypot(X,Z)<88)continue;
   let scale=ran(1.54,5.119);
   for(let i=0;i<47;i++){
    let k=ran(.464,1.52),a=rand()*TAU,h=sin(a)*scale*1.357;
    place(X+cos(a)*scale*3+ran(-3,3),Y+.64*k+ran(-.68,.711),Z+h,scale*k*1.23,scale*k*.37,scale*.82,.71,.077,i%2?0xe1eee9:0xb7d3e1,1.13,.114,3,145)
   }
 }
 for(let a of frontier){
   for(let i=0;i<(low?5359:17570);i++){
     let v=TAU*rand(),k=sqrt(rand())*a.r,x=a.x+cos(v)*k,z=a.z+sin(v)*k;
     const y=highland(a,x,z);if(y<.43||!within(a,x,z,-.5))continue;
     const snow=a.id===8;
     let c=choose(snow?[0xffffff,0xb4cce0,0x81b5c3]:a.id===7?[0x7da253,0xd9b382,0x91b53e]:[0xafa848,0x8a6f2c,0xd8b050]);
     let r=ran(.047,.243);
     place(x,y+.023,z,r,r*(snow?.077:.267),r*1.39,v,.094,c,.986,.468,0,31);
     if(i%8===0)place(x,y+ran(.14,5.39),z,.023,.031,.016,v,.23,snow?0xebf7ff:0xffdd93,1.816,.666,5,21)
   }
 }
 // Dense downwind banks beyond the cliff. Cooler bases and small warm caps
 // keep a readable parallax break beneath the airborne viewpoints.
 for(let j=0;j<147;j++){
   const a=TAU*j/147,d=ran(51,111),x=216+d*cos(a),z=-65+d*sin(a),y=ran(17,32);
   if(hypot(87-x,z+157)<57||hypot(x-134,z-50)<46)continue;
   const span=ran(4.14,8.68);
   for(let k=0;k<(low?16:37);k++){
     const g=ran(.149,.941),h=ran(-.467,.72),c=span*g;
     const light=C(0x88a1bc).lerp(C(0xfff9e9),ss(-.34,.56,h)).getHex();
     place(x+ran(-span,span),y+h*span,z+ran(-span,span),1.23*c,c*.72,c*.969,ran(0,TAU),ran(-.3,.3),light,1.07,.449,3,198)
   }
 }
 for(let j=0;j<554;j++){
    const s=j%2?1:-1;
    place(216+s*19.16+ran(-2.38,2.38),ran(59.13,61.43),-74.31+ran(-2.51,2.51),.738,.516,.846,.391,.231,0xd9e8e8,1.017,.043,7,67)
 }
 seed=old;
 const count=N,rows=Math.ceil(N/perRow);
 const atlasS=new T.DataTexture(data.subarray(0,rows*stride*perRow),wide,rows,T.RGBAFormat,T.FloatType);
 atlasS.needsUpdate=true;atlasS.generateMipmaps=false;
 const quadGS=new T.InstancedBufferGeometry();
 quadGS.setIndex([0,1,2,2,1,3]);
 quadGS.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));
 const indices=new T.InstancedBufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage);
 quadGS.setAttribute('gIndex',indices);
 const cameraPixels={value:new T.Vector2(1,1)},mistColor={value:scene.fog.color},density={value:.015};
 const batch=new T.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:true,side:T.FrontSide,blending:T.NormalBlending,
  uniforms:{gaussTex:{value:atlasS},sizeVP:cameraPixels,mistColor,density,tm:skyTime,dark:shade,atm:storm},
  vertexShader:gaussianVS,fragmentShader:gaussianFS
 });
 const splatMesh=new T.Mesh(quadGS,batch);
 scene.add(splatMesh);splatMesh.frustumCulled=false;splatMesh.renderOrder=2;
 const tiles=[...bins.values()];
 for(let b of tiles){
   b.ids=Uint32Array.from(b.ids);
   b.bound=new T.Sphere(V(b.x,(b.minY+b.maxY)*.5,b.z),hypot(5.657,.5*(b.maxY-b.minY))+b.r)
 }
 const counts=new Int32Array(8192),depths=new Uint16Array(count),visible=new Uint32Array(count);
 const clipMatrix=new T.Matrix4(),test=new T.Frustum();
 let active=0;
 function update(eye,w,h){
   if(params.has('nosplats')){splatMesh.visible=false;return}
   cameraPixels.value.set(w,h);density.value=scene.fog.density;
   const e=eye.matrixWorldInverse.elements,p=eye.position;
   test.setFromProjectionMatrix(clipMatrix.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
   const budget=quality===0?.669:quality===1?1:1.227;
   counts.fill(0);active=0;
   for(let b of tiles){
     let dx=p.x-b.x,dz=p.z-b.z,rad=6.2+b.r+b.far*budget;
     if(dx*dx+dz*dz>rad*rad||!test.intersectsSphere(b.bound))continue;
     if(b.group===4&&storm.value.y+.35*storm.value.x<.02)continue;
     const ids=b.ids;
     for(let k=0;k<ids.length;k++){
       const i=ids[k],j=i*stride;
       let z=-(e[2]*data[j]+e[6]*data[j+1]+e[10]*data[j+2]+e[14]);
       if(z<=.08||z>data[j+15]*budget)continue;
       const depth=min(8191,(z*62)|0);
       visible[active]=i;depths[active]=depth;counts[depth]++;active++
     }
   }
   let offset=0;
   for(let b=8191;b>=0;b--){let k=counts[b];counts[b]=offset;offset+=k}
   for(let j=0;j<active;j++)indices.array[counts[depths[j]]++]=visible[j];
   indices.clearUpdateRanges();if(active)indices.addUpdateRange(0,active);indices.needsUpdate=true;
   quadGS.instanceCount=active;splatMesh.visible=active>0
 }
 return {update,count,get active(){return active}}
}

const gaussianVS=`
uniform highp sampler2D gaussTex;uniform vec2 sizeVP;
uniform vec3 mistColor;uniform float density,dark,tm;
uniform vec4 atm;
attribute float gIndex;
varying vec2 unitCoord;
varying vec4 sampleColor;
void main(){
 int i=int(gIndex);
 ivec2 uv=ivec2((i%512)*4,i/512);
 vec4 center=texelFetch(gaussTex,uv,0);
 vec4 a=texelFetch(gaussTex,uv+ivec2(1,0),0);
 vec4 b=texelFetch(gaussTex,uv+ivec2(2,0),0);
 vec4 col=texelFetch(gaussTex,uv+ivec2(3,0),0);
 int mode=int(b.z);float t=b.w*6.283185;
 float alpha=center.a;
 vec3 shade=col.rgb;
 if(mode==1){
   center.xz+=vec2(.071,.037)*sin(center.x*.786+tm*1.63+center.z*.793)*(1.+atm.w);
 }else if(mode==2){
   alpha*=.806+.187*sin(2.*tm+t);
 }else if(mode==3||mode==4||mode==7){
   center.xz+=vec2(.918,.63)*sin(tm*.21+t);
   center.y+=.124*sin(tm*.987+t);
   if(mode==4)alpha*=.37*atm.x+atm.y;
   if(mode==3)alpha*=(col.a>190.?mix(.207,.921,smoothstep(44.,62.,cameraPosition.y)):.424)+1.87*atm.y;
   if(mode==3)alpha*=.42+.58*max(dark,max(atm.x,atm.y));
   if(mode==7){center.y+=.29*sin(2.36*tm+t);alpha*=.766+.233*cos(tm*2.+t);}
 }else if(mode==5){
   alpha*=(1.-atm.x)*(1.-dark)*(.72+.282*sin(tm*.31+t));
 }
 vec4 view=viewMatrix*vec4(center.xyz,1.);
 float z=-view.z;
 vec4 clip=projectionMatrix*view;
 if(z<.065||abs(clip.x)>1.56*clip.w||abs(clip.y)>1.56*clip.w||alpha<.002){
   gl_Position=vec4(2.,2.,2.,1.);return;
 }
 // World covariance -> camera frame -> tangent projection using the perspective Jacobian.
 mat3 S=mat3(a.x,a.y,a.z, a.y,a.w,b.x, a.z,b.x,b.y);
 mat3 R=mat3(viewMatrix);
 S=R*S*transpose(R);
 vec2 f=vec2(projectionMatrix[0][0],projectionMatrix[1][1])*sizeVP*.5;
 vec3 u=vec3(1.,0.,view.x/z)*(f.x/z);
 vec3 v=vec3(0.,1.,view.y/z)*(f.y/z);
 float xx=dot(u,S*u),xy=dot(u,S*v),yy=dot(v,S*v);
 float area0=max(.0000001,xx*yy-xy*xy);
 xx+=.205;yy+=.205;
 alpha*=sqrt(min(1.,area0/max(.00001,xx*yy-xy*xy)));
 float h=.5*(xx+yy),d=length(vec2(.5*(xx-yy),xy));
 vec2 radii=sqrt(max(vec2(.002),vec2(h+d,h-d)));
 vec2 major=abs(xy)>.000001?normalize(vec2(xy,h+d-xx)):(xx>=yy?vec2(1.,0.):vec2(0.,1.));
 vec2 minor=vec2(-major.y,major.x);
 vec2 shift=position.x*major*radii.x+position.y*minor*radii.y;
 alpha*=1.-smoothstep(.78*col.a,col.a,z);
 if(mode>=3&&mode<=5)alpha*=smoothstep(2.,9.,z);
 if(mode==0||mode==1){
    shade*=mix(vec3(.81,.821,.786),vec3(.187,.232,.379),dark)*(1.-.347*atm.x);
 }else if(mode==2){shade*=.642+dark*.427;}
 else if(mode!=6)shade*=mix(vec3(1.),vec3(.211,.263,.528),dark);
 float fog=1.-exp(-density*density*z*z);
 sampleColor=vec4(mix(shade,mistColor,mode==3&&col.a>190.?fog*.69:fog),alpha);
 unitCoord=position.xy*2.93;
 gl_Position=clip;
 gl_Position.xy+=clip.w*5.86*shift/sizeVP;
}`;
const gaussianFS=`
varying vec2 unitCoord;
varying vec4 sampleColor;
void main(){
 float d=dot(unitCoord,unitCoord);
 float a=sampleColor.a*exp(-.5*d);
 if(d>8.5849||a<.0039)discard;
 gl_FragColor=vec4(sampleColor.rgb,min(.991,a));
}`;
const gaussianLayer=gaussianGarden();

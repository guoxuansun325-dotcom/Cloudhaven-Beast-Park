// A pair of tip vortices and a softer central wash. Sample the animated flukes
// in world space; no face-on squares and no dependence on the render frame rate.
function flukeCurrent(body,tail){
 const N=low?64:108,rows=3,n=(N+1)*rows,geo=new T.BufferGeometry();
 const p=new Float32Array(n*6),axis=new Float32Array(n*6),uv=[],indices=[];
 for(let j=0;j<rows;j++)for(let i=0;i<=N;i++){
   const a=(j*(N+1)+i)*2;
   uv.push(i/N,-1,j-1,i/N,1,j-1);
   if(i<N)indices.push(a,a+2,a+1,a+1,a+2,a+3)
 }
 function attr(key,src){
   const a=new T.BufferAttribute(src,3);a.setUsage(T.DynamicDrawUsage);geo.setAttribute(key,a);return a
 }
 const pos=attr('position',p),dir=attr('direction',axis);
 geo.setAttribute('stream',new T.Float32BufferAttribute(uv,3));geo.setIndex(indices);
 const mist=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{time:{value:0},song:{value:0},nightSky:{value:0},sweep:{value:0}},
  vertexShader:`
  attribute vec3 direction,stream;
  varying vec3 st;
  varying float see;
  uniform float time,song,sweep;
  void main(){
   st=stream;
   vec4 q=modelViewMatrix*vec4(position,1.);
   vec3 v=normalize(mat3(modelViewMatrix)*direction);
   vec3 across=cross(normalize(-q.xyz),v);
   float proj=length(across);
   float u=st.x;
   see=smoothstep(.04,.34,proj)*smoothstep(.05,.65,-q.z);
   float w=(.134+.53*sqrt(u)+.19*u)*mix(1.46,1.,abs(st.z));
   w*=(1.+.16*sweep+.23*song)*(.92+.13*sin(u*8.-time*1.8+st.z));
   q.xyz+=across/max(.0001,proj)*w*st.y*length(modelViewMatrix[0].xyz);
   gl_Position=projectionMatrix*q;
  }`,
  fragmentShader:`
  varying vec3 st;varying float see;
  uniform float time,nightSky,song,sweep;
  float sq(float x){return x*x;}
  float silk(float d,float r){return exp(-sq(d/max(.001,r)));}
  float hash(float x){return fract(sin(x*72.351+7.3)*437.277);}
  void main(){
   float u=st.x,v=st.y,l=st.z,t=time,a=8.7*u-2.67*t+l*1.51;
   float tip=abs(l),front=smoothstep(.0,.062,u);
   float life=front*pow(max(0.,1.-u),1.23)*smoothstep(.0,.51,1.-abs(v))*see;
   float w=.22*sin(a+.57*sin(10.*u-t))+.119*cos(1.7*a+u*4.4+t*.95);
   float y=v-w;
   float dd=min(.38,fwidth(y)*.62);
   float bend=.32*sin(a*1.23+1.86*l)+.156*sin(22.*u-3.24*t+1.1*l);
   float foam=.48+.3*sin(a*1.26+3.*v)+.18*cos(23.*u+4.2*v-4.61*t);
   float broad=silk(y,.46+.092*sin(a))*(.344+.37*foam);
   float thread=0.;
   for(int k=0;k<5;k++){
     float j=float(k)-2.;
     float q=y-.151*j-.099*j*cos(.91*a+.69*j)-.18*sin(1.1*a+1.66*j+.31*l);
     float rad=.018+.012*(1.+sin(3.66*j+l))+.014*u;
     float wid=sqrt(rad*rad+dd*dd);
     float tangle=.51+.49*sin(a-.48*j+1.93*sin(2.6*a+3.92*j+.17*t));
     thread+=silk(q,wid)*rad/wid*(.136+.45*tangle);
   }
   float core=silk(y-.09*bend,.072+dd)*.080/(.08+dd);
   float shine=silk(y-bend,.035+dd)*.038/(.04+dd);
   float wave=silk(u-.5-.54*sin(t*2.61+l),.17);
   float value=(.53*broad+.87*thread+.391*core+.55*shine)*(.84+.31*foam);
   vec3 jade=mix(vec3(.024,.416,.781),vec3(.073,.805,.751),.5+.5*sin(5.*u+t*.8+l));
   vec3 gold=vec3(1.36,.70,.185),moon=vec3(1.23,1.64,1.77);
   vec3 col=mix(jade,gold,(1.-tip)*.83+.114*(1.+sin(2.*a+u)));
   col=mix(col,moon,clamp(.75*core+.42*thread+.22*shine,0.,.93));
   col+=(.203+.58*song)*wave*(core+thread)*moon;
   // Diffraction highlights ride the eddies; their coverage falls off radially.
   float glints=0.;
   for(int k=0;k<2;k++){
    float ix=float(k),h=11.+4.*ix,flow=u*h-t*(1.48+ix*.58)+l*3.17;
    float seg=floor(flow)+l*63.+ix*117.;
    float b=hash(seg),xx=fract(flow)-.5;
    float yy=v-.7*(hash(seg+.21)*2.-1.)-.089*sin(a+seg);
    vec2 r=vec2(xx*2.19,yy);
    float size=.017+.033*b,base=max(.008,min(.16,fwidth(r.y)*.6));
    float shimmer=pow(.5+.5*sin(t*3.1+seg*5.19),3.);
    glints+=(silk(length(r),size+base)*size/(size+base)+.28*silk(length(r),.11))*(.3+.93*shimmer);
    glints+=shimmer*.29*(silk(r.x,.012+base)*silk(r.y,.19)+silk(r.y,.014+base)*silk(r.x,.133));
   }
   float shineLife=front*smoothstep(0.,.26,1.-u)*see*smoothstep(.0,.18,1.-abs(v));
   float strength=value*life*mix(.43,.831,tip)*(1.+.31*song+.16*sweep);
   float light=glints*shineLife*(.546+.318*song);
   col=mix(col,vec3(2.45,1.91,.97),light/(light+strength+.01));
   float alpha=min(.95,strength+light);
   gl_FragColor=vec4(mix(col,vec3(1.4,.739,.223),nightSky*(1.-tip)*.59)*(.91-.075*nightSky),alpha);
   #include <colorspace_fragment>
  }`
 });
 const ribbon=new T.Mesh(geo,mist);ribbon.frustumCulled=false;ribbon.renderOrder=6;body.add(ribbon);
 const pool=Array.from({length:112},()=>({t:-10,p:V(),q:new T.Quaternion()}));
 let head=0,count=0,cut=-1,last=-1,drift=0;
 const prev=V(),delta=V(),inv=new T.Quaternion(),q=new T.Quaternion(),v=V(),local=V();
 const rot=new T.Quaternion();
 return (t,id)=>{
   const scale=body.scale.x,dt=t-last;
   if(id!==cut||dt<0||dt>.26||scale<.006){
     cut=id;count=0;head=0;drift=0
   }
   ribbon.visible=scale>.012;
   if(!ribbon.visible){last=t;return}
   if(count&&dt>0){
     const rate=body.position.distanceTo(prev)/(dt*scale);
     drift=lerp(drift,ss(.73,8.,rate),1-Math.exp(-5*dt))
   }
   if(!count||t-pool[head].t>=1/70){
     head=(head+1)%pool.length;count=min(pool.length,count+1);
     const a=pool[head];a.t=t;a.p.copy(body.position);a.q.copy(body.quaternion);
   }
   prev.copy(body.position);last=t;
   inv.copy(body.quaternion).invert();
   const ec=id===14?ss(145.,148.9,t)*ss(155.4,152.,t):id===15?.44:0;
   const uni=mist.uniforms;uni.song.value=ec;uni.time.value=t;uni.nightSky.value=id===15?1:0;uni.sweep.value=drift;
   let cursor=0;
   for(let i=0;i<=N;i++){
     const u=i/N,age=u*(1.126-.247*drift),birth=t-age;
     while(cursor+1<count&&pool[(head-cursor-1+pool.length)%pool.length].t>birth)cursor++;
     const A=pool[(head-cursor+pool.length)%pool.length],B=pool[(head-min(count-1,cursor+1)+pool.length)%pool.length];
     const mix=cl((A.t-birth)/max(.0001,A.t-B.t));
     q.copy(A.q).slerp(B.q,mix);
     delta.copy(A.p).lerp(B.p,mix).sub(body.position).applyQuaternion(inv).multiplyScalar(1/scale);
     // Air flowing back along the body keeps a readable trail while hovering.
     // Limit inherited camera motion on the bridge, dragon and balloon rides.
     delta.multiplyScalar(.67/(1.+delta.length()*.197));
     rot.copy(inv).multiply(q);
     const angle=.27*sin(birth*3.13),wave=1.18*age-2.86*birth;
     for(let j=0;j<3;j++){
       const l=j-1,spread=abs(l),phase=wave+1.63*l;
       const reach=l===0?-1.13:-1.397,py=spread?.319:.19;
       local.set(l*1.281,py*cos(angle)-reach*sin(angle),-2.58+reach*cos(angle)+py*sin(angle));
       if(i===0)local.set(l*1.281,py,reach).applyQuaternion(tail.quaternion).add(tail.position);
       v.copy(local).applyQuaternion(rot).lerp(local,.22*u);
       v.add(delta);
       v.z-=u*(5.08+.942*drift+.77*ec+.48*l-.98*(1-spread));
       v.x+=u*(-l*.912+.528*sin(phase*.86)+.22*sin(7.67*u-1.32*t));
       v.y+=u*(.46+.68*cos(phase)+.413*sin(u*9.1-t*1.98+l*1.26)+.311*ec);
       const k=(j*(N+1)+i)*6;v.toArray(p,k);v.toArray(p,k+3)
     }
   }
   for(let i=0;i<n;i++){
     const a=(i%(N+1)===0?i:i-1)*6,b=(i%(N+1)===N?i:i+1)*6;
     v.fromArray(p,b).sub(local.fromArray(p,a)).normalize();
     v.toArray(axis,i*6);v.toArray(axis,i*6+3)
   }
   pos.needsUpdate=dir.needsUpdate=true
 }
}

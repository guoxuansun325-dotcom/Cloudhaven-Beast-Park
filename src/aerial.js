// Integrate the actual directional shadow down each camera ray. Quadrature is at reduced
// resolution, reconstructed using scene depth to limit light leaks around near subjects.
const veilRT=new T.WebGLRenderTarget(256,144,{type:T.HalfFloatType,depthBuffer:false});
const veilUV={value:new T.Matrix4()},sunSpace={value:new T.Matrix4()},shadowZ={value:null};
// Tileable value noise in two bands. Each ray samples the same evolving
// air mass, including when walking across a bridge or changing lenses.
const windMap=(()=>{
 const size=256,bytes=new Uint8Array(size*size*4);
 let state=64074;
 function octave(n){
    const grid=Float32Array.from({length:n*n},()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    return (x,y)=>{
      const u=x*n/size,v=y*n/size,i=floor(u),j=floor(v),s=ss(0,1,u-i),t=ss(0,1,v-j);
      const row=r=>lerp(grid[r*n+i],grid[r*n+(i+1)%n],s);
      return lerp(row(j),row((j+1)%n),t)
    }
 }
 const a=octave(4),b=octave(8),c=octave(16),d=octave(32),e=octave(64);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(x+size*y)*4;
    bytes[i]=255*(.5*a(x,y)+.29*b(x,y)+.13*c(x,y)+.08*d(x,y));
    bytes[i+1]=255*(.53*b(y,x)+.24*c(y,x)+.15*d(y,x)+.08*e(y,x));
    bytes[i+2]=255*e(x,y);bytes[i+3]=255
 }
 const tex=new T.DataTexture(bytes,size,size);
 tex.wrapT=tex.wrapS=T.RepeatWrapping;
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex
})();
waterMat.uniforms.surfaceWind={value:windMap};
const volumePass=new T.ShaderMaterial({uniforms:{
 depth:{value:mainRT.depthTexture},invView:veilUV,projectSun:sunSpace,shadowZ,
 windField:{value:windMap},seconds:skyTime,dark:shade,weather:storm,key:{value:sunDir},eye:{value:cam.position}
},vertexShader:quad,fragmentShader:`
 varying vec2 v;uniform highp sampler2DShadow shadowZ;uniform sampler2D depth;
 uniform sampler2D windField;uniform float seconds;uniform vec4 weather;uniform float dark;uniform mat4 invView,projectSun;uniform vec3 eye,key;
 void main(){
  float d=texture2D(depth,v).x;
  vec4 w=invView*vec4(v*2.-1.,d*2.-1.,1.);
  vec3 delta=w.xyz/w.w-eye;
  float dist=length(delta);vec3 dir=delta/max(.001,dist);
  float len=min(27.,dist);
  vec3 p=(projectSun*vec4(eye,1.)).xyz,dl=(projectSun*vec4(dir*len,0.)).xyz;
  float rnd=fract(dot(gl_FragCoord.xy,vec2(.754877,.56984)));
  float illum=0.;
  for(int i=0;i<40;i++){
   float t=(float(i)+rnd)/40.;
   vec3 u=p+t*dl;
   float x=0.;
   if(all(greaterThan(u,vec3(.0)))&&all(lessThan(u,vec3(1.))))x=texture(shadowZ,u);
   float h=eye.y+t*len*dir.y;
   illum+=x*exp(-max(h-2.,0.)*.191-.061*len*t);
  }
  // Integrate extinction separately from the shorter shadow frustum.
  float rayLen=min(dist,151.);
  float scatter=0.;
  vec2 drift=vec2(.00271,.00098)*seconds*(1.+.91*weather.w);
  float marsh=1.-smoothstep(-224.,-193.,eye.x);
  for(int j=0;j<14;j++){
    float s=(float(j)+rnd)/14.;
    float along=rayLen*s*s;
    vec3 pos=eye+dir*along;
    vec2 uv=pos.xz*.0094-drift+vec2(.0041,-.003)*pos.y;
    vec2 mistF=texture2D(windField,uv).rg;
    vec2 billow=texture2D(windField,uv*2.34+mistF*.171+drift*1.59).gr;
    float valley=smoothstep(67.,103.,length(pos.xz))*(1.-marsh)*smoothstep(-157.,-105.,pos.z);
    float dense=smoothstep(.273,.679,.69*mistF.r+.31*billow.x);
    float floorY=mix(1.46,23.,valley)+mix(4.4,18.6,valley)*(mistF.y-.46);
    float sheet=pos.y-floorY-(billow.y-.5)*(5.9+5.24*valley);
    float band=exp(-abs(sheet)*mix(.414,.137,valley));
    float ground=exp(-abs(pos.y-1.1)*.153);
    float roll=(.004+.019*dense)*band*(.5+valley*.811);
    roll+=.0061*ground*dense+weather.y*(.012+.039*dense)*(.24+.76*ground);
    roll+=weather.z*.007*dense;
    float ridgeFog=exp(-abs(pos.y-16.-14.*(mistF.g-.5))* .116);
    float crest=exp(-abs(pos.y-38.-15.*(billow.r-.5))*.178);
    roll+=smoothstep(17.,45.,along)*(.019*ridgeFog+.029*crest*valley)*(dense+.168);
    roll+=.0023*dense*(1.-smoothstep(21.,76.,pos.y));
    scatter+=roll*s*smoothstep(3.6,14.6,along);
  }
  float extinction=1.-exp(-scatter*rayLen*(2./14.)*(1.-.58*marsh));
  float phase=pow(clamp(.5+.5*dot(dir,key),0.,1.),6.5);
  illum*=len*.000287*(.296+4.33*phase)*(1.-.937*weather.x)*(1.-.92*dark);
  float z=.042/(1.-d*(1.-.042/490.));
  gl_FragColor=vec4(illum,min(z,185.),extinction,phase);
 }`});
function lightAir(){
 grade.uniforms.useVeil.value=0;
 if(quality===0||!renderer.shadowMap.enabled||!sun.shadow.map?.depthTexture)return;
 const factor=quality===2?.478:.348;
 veilRT.setSize(Math.ceil(resolution.value.x*factor),Math.ceil(resolution.value.y*factor));
 shadowZ.value=sun.shadow.map.depthTexture;
 sunSpace.value.copy(sun.shadow.matrix);
 veilUV.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
 panel.material=volumePass;
 renderer.setRenderTarget(veilRT);renderer.render(stage,lens);
 grade.uniforms.useVeil.value=1;
}
grade.uniforms.airLayer={value:veilRT.texture};
grade.uniforms.useVeil={value:0};
const daylightProbe=new T.PMREMGenerator(renderer);
pending.push(tex.sky.image.decode().then(()=>{
 const env=tex.sky.clone();env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true;
 const envRT=daylightProbe.fromEquirectangular(env);
 scene.environment=envRT.texture;
 env.dispose();daylightProbe.dispose()
}));

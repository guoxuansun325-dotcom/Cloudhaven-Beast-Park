// Virtual plaster workprint. Read the same camera depth after instance transforms,
// leaf clipping, deformation and occlusion. No scene materials are modified.
let clayMode=false;
const relief=new T.ShaderMaterial({
 uniforms:{Z:{value:mainRT.depthTexture},litImage:{value:mainRT.texture},px:resolution,proj:{value:new T.Vector2()},astral:{value:0}},
 vertexShader:quad,depthTest:false,depthWrite:false,
 fragmentShader:`
 varying vec2 v;
 uniform sampler2D Z,litImage;
 uniform vec2 px,proj;
 uniform float astral;
 float at(vec2 p){return .042/(1.-texture2D(Z,p).r*(1.-.042/490.));}
 vec3 viewAt(vec2 p){return vec3((2.*p-1.)*proj,-1.)*at(p);}
 vec3 tangent(vec3 p,vec2 stepUV){
   vec3 a=p-viewAt(v-stepUV),b=viewAt(v+stepUV)-p;
   float sa=abs(a.z),sb=abs(b.z);
   if(max(sa,sb)<0.00025*abs(p.z))return a+b;
   return sa<sb?a:b;
 }
 void main(){
   vec3 p=viewAt(v);
   float z=-p.z;
   float bg=.787+.159*smoothstep(.19,1.,v.y);
   if(z>325.){
     // The pocket's curved event horizon is a ray function in the sky shader.
     if(astral>.5){
       float l=dot(texture2D(litImage,v).rgb,vec3(.24,.62,.14));
       bg=.31+.65*(1.-exp(-1.51*sqrt(max(l,0.))));
     }
     gl_FragColor=vec4(vec3(bg),1.);return;
   }
   vec2 dx=vec2(1./px.x,0.),dy=vec2(0.,1./px.y);
   vec3 n=normalize(cross(tangent(p,dx),tangent(p,dy))+vec3(0.,0.,1.e-16));
   vec3 sun=normalize(vec3(-.64,.8,.41));
   float lit=.628+.239*max(0.,dot(n,sun))+.103*n.y+.068*n.z;
   float ao=0.;
   vec2 rot=vec2(.896,.445);
   float footprint=(2.*proj.y*z)/px.y;
   for(int i=0;i<32;i++){
     float f=(float(i)+.5)/32.;
     float radius=1.6+px.y*.054*f*f;
     vec3 w=viewAt(v+rot*radius/px)-p;
     float r=length(w),range=max(footprint*9.,z*(.027+.16*f));
     float occ=clamp((dot(w,n)-footprint*.19)/max(.000001,r)-.079,0.,1.);
     ao+=occ*(1.-smoothstep(.07*range,range,r));
     rot=mat2(-.7373688,.6754903,-.6754903,-.7373688)*rot;
   }
   lit*=1.-min(.742,ao*.081);
   float mist=1.-exp(-.0051*max(z-3.,0.));
   float val=mix(lit,bg,mist*.884);
   gl_FragColor=vec4(vec3(clamp(val,.128,.985)),1.);
 }`});
function workprint(){
 const m=cam.projectionMatrix.elements;
 relief.uniforms.proj.value.set(1/m[0],1/m[5]);relief.uniforms.astral.value=inSky()?1:0;
 panel.material=relief;renderer.setRenderTarget(null);renderer.render(stage,lens)
}
function printMode(value){
 clayMode=value;
 $('clay').setAttribute('aria-pressed',String(value));$('clay').textContent=value?'实景 V':'白模 V';
 draw()
}

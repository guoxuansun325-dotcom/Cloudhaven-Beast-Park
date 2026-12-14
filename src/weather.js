// Weather runs on park time, including while flying. Camera, map and journal stop that clock.
// vec4 channels: cloud cover, fog, precipitation, wind. Wet surfaces dry more slowly than the sky clears.
const forecasts=[
 {id:'sun',name:'晴朗',fields:[0,0,0,.145]},
 {id:'cloud',name:'多云',fields:[.653,.084,0,.738]},
 {id:'fog',name:'薄雾',fields:[.491,.883,0,.236]},
 {id:'shower',name:'太阳雨',fields:[.26,.107,.458,.51]},
 {id:'rain',name:'阵雨',fields:[.917,.31,.965,.996]}
];
let weatherIndex=max(0,forecasts.findIndex(a=>a.id===params.get('weather'))),automaticWeather=!params.has('weather');
const climateFrom=new T.Vector4(),climateGoal=new T.Vector4();
let weatherStart=now,fadeDuration=.01,weatherNext=now+79+Math.random()*41,frontCount=0;
climateFrom.fromArray(forecasts[weatherIndex].fields);climateGoal.copy(climateFrom);
storm.value.copy(climateGoal);humidity.value=climateGoal.z;
function weatherLabel(){
 const current=forecasts[weatherIndex];
 const freezing=(currentArea===4||currentArea===8)&&current.fields[2]>.1;
 label('weatherText',(freezing?'飘雪':current.name)+' · '+(automaticWeather?'自动':'固定'));
 for(let item of $('forecasts').children){
   item.setAttribute('aria-pressed',String(automaticWeather?item.dataset.key==='auto':item.dataset.key===current.id))
 }
 $('weatherIcon').setAttribute('d',freezing?'M12 2v20M3 7l18 10M3 17L21 7M9 4l3 3 3-3M9 20l3-3 3 3':
  weatherIndex===0?'M12 7a5 5 0 1 0 .001 10A5 5 0 0 0 12 7 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M20 4l-1.6 1.6M4 20l1.6-1.6':
  weatherIndex===2?'M4 7h16M1 12h16m-11 5h16M20 12h2':
  'M6 15C0 15 0 7 6 7Q11 -1 16 7C23 6 24 15 18 15Z'+(weatherIndex>2?' M7 18l-1 3m6-3-1 3m6-3-1 3':''))
}
function newWeather(i,random=false){
 weatherIndex=i;automaticWeather=random;weatherStart=now;frontCount++;
 climateFrom.copy(storm.value);climateGoal.fromArray(forecasts[i].fields);
 fadeDuration=random?10.4+Math.random()*6.2:2.39;
 weatherNext=now+fadeDuration+(i===4?34:47)+Math.random()*55;
 closeWeather();weatherLabel()
}
function autoWeather(){
 automaticWeather=true;weatherNext=now+17+Math.random()*20;weatherLabel();closeWeather();
 toast('已恢复随机天气',1.68)
}
function changeWeather(d){
 let map=[ [1,1,2,3,3,4], [0,2,3,4,4], [0,0,1,3], [0,0,2,4], [0,1,2,3] ];
 if(automaticWeather&&now>=weatherNext){
   let options=map[weatherIndex];newWeather(options[floor(Math.random()*options.length)],true)
 }
 storm.value.lerpVectors(climateFrom,climateGoal,ss(0,fadeDuration,now-weatherStart));
 const val=storm.value,amount=cl(val.z*1.42);
 humidity.value=lerp(humidity.value,amount,1-exp(-d*(amount>humidity.value?.61:.043)));
 let cold=ss(9,24,-cam.position.z)*ss(-12,4,cam.position.x)*ss(176,128,cam.position.x);
 const fraction=val.z*(1.-cold);
 rainUniforms.rainfall.value=fraction;
 rainfall.visible=rainRings.visible=fraction>.005;
 if(rainfall.visible){
   rainfall.position.set(0,0,0);
   rainRings.position.set(Math.round(cam.position.x*.5)*2,0,Math.round(cam.position.z*.5)*2);
   if(rainRings.position.x!==dropX||rainRings.position.z!==dropZ)repositionDrops()
 }
 flakes.material.opacity=.687+.312*val.z;
 flakes.material.size=.069+.084*val.z;
 flakes.geometry.setDrawRange(0,floor(1018+1501*val.z));
 motes.material.opacity=(.41+night*.46)*(1.-.89*val.z);
 if(rainGain&&ctx){
   rainGain.gain.setTargetAtTime(.136*fraction,ctx.currentTime,.135);
   windMixer.gain.setTargetAtTime(.112+.134*val.w,ctx.currentTime,.158)
 }
 if(weatherLabel.last!==currentArea){weatherLabel.last=currentArea;weatherLabel()}
}
const rainUniforms={rainfall:{value:0},atmo:storm,t:skyTime,dark:shade,sun:{value:sunDir},res:resolution};
const rainG=new T.InstancedBufferGeometry(),rainSource=[];
const stormSeed=seed;seed=8448;
for(let j=0;j<(low?5180:12960);j++)rainSource.push(rand(),rand(),rand(),rand());
rainG.setIndex([0,1,2,2,1,3]);
rainG.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));
rainG.setAttribute('offset',new T.InstancedBufferAttribute(new Float32Array(rainSource),4));rainG.instanceCount=rainSource.length/4;
const rainM=new T.ShaderMaterial({uniforms:rainUniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`
  attribute vec4 offset;uniform vec2 res;uniform float rainfall,t,dark;uniform vec3 sun;uniform vec4 atmo;
  varying vec2 v;varying float strength;
  void main(){
    v=position.xy;
    float rnd=offset.w;
    float size=34.;
    vec3 motion=vec3(1.47*atmo.w,-10.2-rnd*5.1,-.67*atmo.w);
    vec3 raw=offset.xyz*size+motion*t;
    vec3 pos=mod(raw-cameraPosition+.5*size,vec3(size))-.5*size;
    float dist=length(pos);
    vec3 point=cameraPosition+pos;
    float gust=sin(.66*t+point.z*.074)*.384;
    point.x+=gust;
    vec3 p=(viewMatrix*vec4(point,1.)).xyz;
    vec3 vel=mat3(viewMatrix)*motion;
    float fall=.0057+.0047*rnd;
    vec3 q=p+vel*fall*position.y;
    vec4 projected=projectionMatrix*vec4(q,1.);
    vec2 norm=normalize(vec2(-vel.y,vel.x)+vec2(.0001));
    float r=max(.588,min(1.57,4.49/dist))*clamp(pow(res.y/790.,.818),.91,2.7);
    projected.xy+=norm*r*position.x*2./res*projected.w;
    gl_Position=projected;
    float sunlight=pow(max(0.,dot(normalize(pos),sun)),7.);
    strength=smoothstep(.4,2.,dist)*(1.-smoothstep(10.,16.,dist))*(.43+.474*rnd)*rainfall;
    strength*=(.75+sunlight*(1.-atmo.x)*1.02)*(1.-.266*dark);
   }`,
 fragmentShader:`
  varying vec2 v;varying float strength;
  void main(){
    float k=clamp((1.-abs(v.y))*(1.-v.x*v.x),0.,1.);
    gl_FragColor=vec4(.704,.846,.995,strength*k);
  }`
});
const rainfall=new T.Mesh(rainG,rainM);rainfall.frustumCulled=false;rainfall.renderOrder=4;scene.add(rainfall);
// Rain drops on actual terrain, above exposed boardwalks and the animal paths.
let dropX=Infinity,dropZ=Infinity;
const dropGeom=new T.InstancedBufferGeometry(),dropOffsets=[];
for(let i=0;i<780;i++)dropOffsets.push(ran(-9,9),0,ran(-9,9),rand());
dropGeom.setIndex([0,1,2,2,1,3]);
dropGeom.setAttribute('position',rainG.attributes.position);
const onGround=new T.InstancedBufferAttribute(new Float32Array(dropOffsets),4);
dropGeom.setAttribute('ground',onGround);dropGeom.instanceCount=dropOffsets.length/4;
const ringDrops=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:rainUniforms,
 vertexShader:`
 attribute vec4 ground;uniform float t,rainfall;varying float age,fade;varying vec2 uv2d;
 void main(){
  age=fract(t*1.92+ground.w*17.);uv2d=position.xy;
  vec3 p=ground.xyz;
  p.xz+=position.xy*(.009+.064*age);
  p.y+=.011;
  fade=rainfall*(1.-age)*.35;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`
 varying float age,fade;varying vec2 uv2d;
 void main(){float d=abs(length(uv2d)-.931);
    gl_FragColor=vec4(.674,.818,.93,fade*(1.-smoothstep(.06,.194,d)));
 }`
});
const rainRings=new T.Mesh(dropGeom,ringDrops);rainRings.frustumCulled=false;rainRings.renderOrder=3;scene.add(rainRings);
function repositionDrops(){
 dropX=rainRings.position.x;dropZ=rainRings.position.z;
 for(let j=0;j<onGround.count;j++)onGround.setY(j,foot(onGround.getX(j)+dropX,onGround.getZ(j)+dropZ)+.017);
 onGround.needsUpdate=true
}
seed=stormSeed;
function closeWeather(){
 $('forecasts').hidden=true;$('weather').setAttribute('aria-expanded','false')
}
for(let item of [{id:'auto',name:'随机变化'},...forecasts]){
 let b=document.createElement('button');b.textContent=item.name;b.dataset.key=item.id;
 b.addEventListener('click',()=>item.id==='auto'?autoWeather():newWeather(forecasts.indexOf(item)));
 $('forecasts').append(b)
}
$('weather').onclick=()=>{let q=$('forecasts');q.hidden=!q.hidden;$('weather').setAttribute('aria-expanded',String(!q.hidden))};
addEventListener('pointerdown',e=>{if(!e.target.closest('#barometer'))closeWeather()});
function climateReport(){return {name:forecasts[weatherIndex].id,random:automaticWeather,next:weatherNext-now,changes:frontCount,amount:storm.value.toArray(),wetness:humidity.value}}

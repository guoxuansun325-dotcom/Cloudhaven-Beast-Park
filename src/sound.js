// Web Audio • quiet strings, wind, wooden steps, bell calls and water sounds.
let ctx,master,air,rainGain,windMixer,muted=false,beat=0,beatDue=0,lastBird=0,nextStep=0;
function startSound(){
 if(muted||fixed&&!(params.has('test')&&params.has('record')))return;
 if(!ctx){
  try{
   ctx=new AudioContext();master=ctx.createGain();master.gain.value=.34;master.connect(ctx.destination);
   const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=b.getChannelData(0);let v=0;
   for(let i=0;i<d.length;i++){v=(v+(Math.random()*2-1)*.07)/1.015;d[i]=v}
   air=ctx.createBiquadFilter();air.frequency.value=480;air.type='lowpass';
   let source=ctx.createBufferSource(),g=ctx.createGain();source.buffer=b;source.loop=true;source.connect(air);air.connect(g);g.connect(master);g.gain.value=.128;source.start();windMixer=g;
   const drops=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),p=drops.getChannelData(0);
   for(let i=0;i<p.length;i++)p[i]=(Math.random()+Math.random()-1)*(.74+.122*Math.sin(i*.00011));
   const tap=ctx.createBufferSource(),pass=ctx.createBiquadFilter();
   pass.type='lowpass';pass.frequency.value=4700;rainGain=ctx.createGain();rainGain.gain.value=0;
   tap.buffer=drops;tap.loop=true;tap.connect(pass).connect(rainGain).connect(master);tap.start()
  }catch{return}
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
function note(f,d=.38,v=.095,dt=0,kind='sine',to=f,att=.017){
 if(!ctx||muted)return;
 let n=ctx.currentTime+dt,o=ctx.createOscillator(),g=ctx.createGain();o.type=kind;
 o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+d*.67);
 g.gain.setValueAtTime(.00001,n);g.gain.linearRampToValueAtTime(v,n+att);g.gain.exponentialRampToValueAtTime(.00001,n+d);
 o.connect(g).connect(master);o.start(n);o.stop(n+d+.02)
}
function chime(k=1){[523.25,659.25,784,1046.5].forEach((f,i)=>note(f*k,.93-i*.064,.115-i*.013,i*.112))}
function chirp(i){
 let p=[441,784,920,412,682,455,215,992,346,1050,576,905,653,139,80,183,631][i]??(314+((i*173)%557));
 note(p,.36,.275,0,'sine',p*1.4,.063);note(p*1.31,.41,.193,.197,'triangle',p*.891,.072)
}
// A blown note with a short reed attack, a breath and a soft release.
// The first demonstration is quick, the player's calls can ring out.
function whalePipe(f,delay,dur){
 if(!ctx||muted||params.has('score'))return;
 const at=ctx.currentTime+delay;
 const envelope=(node,gain,sustain)=>{
   const g=ctx.createGain(),p=g.gain;
   p.setValueAtTime(.00001,at);p.linearRampToValueAtTime(gain,at+.036);
   p.linearRampToValueAtTime(gain*sustain,at+dur*.69);
   p.exponentialRampToValueAtTime(.00001,at+dur+.024);
   node.connect(g);g.connect(master)
 };
 for(const [n,v] of [[1,.27],[2,.069],[3,.022]]){
   let o=ctx.createOscillator(),p=o.frequency;
   p.setValueAtTime(f*n*.923,at);p.exponentialRampToValueAtTime(f*n,at+.052);
   p.linearRampToValueAtTime(f*n*1.004,at+dur*.51);
   p.linearRampToValueAtTime(f*n,at+dur*.79);p.linearRampToValueAtTime(f*n*.965,at+dur);
   envelope(o,v,.86);o.start(at);o.stop(at+dur+.042)
 }
 const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*(dur+.03)),ctx.sampleRate);
 const data=b.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 const puff=ctx.createBufferSource(),reed=ctx.createBiquadFilter();
 puff.buffer=b;reed.type='bandpass';reed.frequency.value=f*4.5;reed.Q.value=.92;
 puff.connect(reed);envelope(reed,.091,.17);puff.start(at)
}
function audioFrame(d,walk){
 if(!ctx||muted)return;
 const flying=mode==='fly';
 air.frequency.setTargetAtTime(flying?1420:mode==='fish'?985:410,ctx.currentTime,.12);
 if(walk&&now>nextStep&&mode==='walk'&&lift<.03){nextStep=now+(keys.ShiftLeft?.27:.43);note(pier(player.x,player.z)?282:128,.136,.139,0,'triangle',49)}
 if(now>lastBird){lastBird=now+ran(5.2,12);
  if(night<.53){let f=ran(1290,1790);note(f,.177,.071,0,'sine',f*1.63);note(f*1.59,.252,.037,.164,'sine',f*.89)}
  else{note(426,.67,.052,0,'sine',379,.185);note(407,.49,.037,.436,'sine',356,.126)}
 }
 if(params.has('score'))return;
 if(now>beatDue){
   const melody=[7,14,12,16,19,0,21,19,16,12,9,7,5,0,7,9,12,14,19,21,24,0,21,16,19,14,12,7,9,0,0,0];
   const r=196*(night>.53?.89:1),i=beat%32,transpose=flying?5:0;
   if(i%4===0){
    let b=r*2**(([0,5,-3,0,5,-3,-5,0][i>>2]+transpose)/12);
    for(let j of [1,1.5,2])note(b*j/2,4.34,.019,0,'sine',b*j/2,.56)
   }
   if(melody[i]){
    const f=r*2**((melody[i]+transpose)/12);
    note(f,1.78,.028);note(f*2.001,.72,.008,.006);note(f,1.584,.009,.375);
   }
   beat++;beatDue=now+(flying?.318:.514)*(i%4===2?1.52:1)
 }
}

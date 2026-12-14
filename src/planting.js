// Recessed running-bond flagstones and gravel over the actual graded terrain.
function planting(){
 const saved=seed;seed=40578;
 const pavers=[],grit=[],herbage=[],rosettes=[],stalks=[],centers=[],hearts=[],wisps=[],pendants=[],twigs=grp(scene);
 const slab=grid(22,8,(u,v)=>{
   const a=TAU*(u+.011),t=PI*(v-.5);
   const oval=(s,p)=>Math.sign(s)*pow(abs(s),p);
   const r=oval(cos(t),.194)*(.994+.017*sin(13*a)+.009*sin(9*a+1.95*t));
   return [r*oval(sin(a),.261),oval(sin(t),.261)+.027*sin(a*15)*cos(t),r*oval(cos(a),.261)]
 });
 const limestone=detailSurface(new T.MeshStandardMaterial({roughness:.832}),'limestone',['rock','sand','mud'],`
   float b=luma(rockTri(t_rock,p*.873,n));
   float r=luma(texture2D(t_sand,p.xz*.871).rgb);
   float m=texture2D(t_mud,p.xz*.47).g;
   float patches=smoothstep(.04,.31,m+.053*(b-.31))*.81;
   diffuseColor.rgb=paint*(.161+.69*b+.433*r)*mix(vec3(.79,.723,.623),vec3(1.16,1.09,1.),patches);
   diffuseColor.rgb*=mix(.64,1.,smoothstep(.4,.98,n.y))*(1.-moisture*.384);
   // Shallow wet inclusions between the worn areas of the flagstones.
   float waterline=smoothstep(.283,.525,.51*m+.55*b+.21*r+.271*moisture);
   float film=waterline*fade*smoothstep(.57,.981,n.y);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.59,.63,.667),film);
   roughnessFactor=mix(.793,.189,film);
   perturb(normal,b*.74+r*.384,(.024-.018*film)*fade);
   // Local parallax proxy for the arched glazing, broken up by the stone.
   vec3 ray=reflect(normalize(p-cameraPosition),n);
   vec2 glassUV=p.xz+(5.76-p.y)*ray.xz/max(.22,ray.y);
   glassUV+=vec2(.18*b-.077,.123*r);
   vec2 rib=abs(fract(glassUV*vec2(.81,.69))-.5);
   float windowLight=1.-smoothstep(.419,.476,max(rib.x,rib.y));
   float fres=pow(1.-clamp(ray.y,0.,1.),3.4);
   float glazing=1.-smoothstep(3.7,6.8,abs(glassUV.x));
   float beamMask=smoothstep(.2,.6,texture2D(t_moss,glassUV*.142).r);
   vec3 skyTint=mix(vec3(.155,.259,.382),vec3(.858,.693,.429),beamMask);
   totalEmissiveRadiance+=skyTint*film*(.122+.957*fres)*mix(.23,windowLight,glazing)*clamp(directionalLights[0].color.g*.64,0.,1.);`);
 const place=(x,z,w,d,c,turn=0)=>{
   const y=ground(x,z),dx=(ground(x+.1,z)-ground(x-.1,z))*5,dz=(ground(x,z+.1)-ground(x,z-.1)) *5;
   pavers.push([x,y-ran(.045,.061),z,w,.081,d,c,-dz,turn,dx])
 };
 const center=z=>.116+.086*sin(.581*z)-1.396*ss(34.61,22,z);
 const hues=[0xb6a693,0xa79a84,0xb9ac9c,0x9d8e7a,0xad9f89,0x998c7f];
 for(let i=0;i<67;i++){
   const z=45.3-.368*i;
   const X=center(z),fray=ss(42.19,45.27,z)+ss(24.22,20.82,z);
   let x=-1.513;
   while(x<1.456){
     let w=ran(.434,.932);
     if(1.51-x-w<.27)w=1.51-x;
     if(rand()>.026+fray*.937)place(X+x+.5*w,z,w*.5-.006,ran(.172,.181),choose(hues),ran(-.016,.016));
     x+=w
   }
   for(let s of [-1,1]){
     let X1=X+s*1.654;
     if(i%2===0&&rand()>fray)place(X1,z-.184,.135,.36,choose([0x867d6b,0x9e927c,0x9c8d72]));
     for(let j=0;j<17;j++){
       let x=X1+s*ran(.112,.538),Z=z+ran(-.22,.22),r=ran(.009,.052);
       grit.push([x,ground(x,Z)+.007,Z,r,r*.492,r*ran(.7,1.16),choose(hues),ran(-.7,.7),rand()*TAU,ran(-.37,.37)]);
       if(j%2===0)herbage.push([x,ground(x,Z)-.018,Z,.117,ran(.06,.204),.115,choose([0x779327,0x558128,0x758f42,0x606d24]),0,rand()*TAU,0])
     }
     if(rand()<.351)continue;
     for(let k=0;k<7;k++){
       const x=X1+s*ran(.298,1.71),Z=z+ran(-.37,.37),h=ran(.121,.38),y=ground(x,Z)+h,r=ran(.021,.05);
       stalks.push([x,y-h*.5,Z,.004,h,.004,0x476626]);
       centers.push([x,y,Z,r*.491,r*.252,r*.462,0xb17914]);
       for(let j=0;j<9;j++){
         const a=j*TAU/9;
         rosettes.push([x+r*.656*cos(a),y,Z+r*.656*sin(a),r*.503,r*ran(.167,.417),r*.213,choose([0xe0dfce,0xfff3de,0xf6eddc]),0,-a,ran(-.242,.475)])
       }
     }
   }
 }
 stamp(slab,limestone,pavers);tiles(stone,rockMat,grit,22);tiles(tuft3,grasses,herbage,25);
 tiles(new T.CylinderGeometry(.69,1,1,5),white,stalks,23);tiles(loRound,white,centers,22);tiles(petalModel,silky,rosettes,24);
 // Climbing stems, racemes and compound leaves follow both sides of the arcade.
 const climb=ground(0,36.58);
 for(let s of [-1,1])for(let j=0;j<4;j++){
   let X=s*3.51,Z=40.59-j*3;
   let b=ran(2.818,3.284)+climb;
   let arc=[];
   for(let k=0;k<=18;k++){
     let t=k/18;
     let x=X+.132*cos(12*t),z=Z+.156*sin(12*t),y=lerp(ground(X,Z)-.063,b,t);
     arc.push([x,y,z,.043-.022*t]);
     if(k>6)for(let a=0;a<4;a++)wisps.push([x,y,z,.249,ran(.268,.591),.31,choose([0x416627,0x4a781e,0x365829]),ran(-1.88,.16),a*1.54,ran(-1.2,1.2)])
   }
   tube(twigs,0x51472d,arc,7,35);
   if(j===3)continue;
   let count=low?19:35;
   for(let a=0;a<count;a++){
     let f=a/count,X1=X+ran(-.254,.187),Y1=b+.197*sin(f*TAU)+ran(-.093,.124),Z1=Z-f*3;
     for(let k=0;k<6;k++)wisps.push([X1,Y1,Z1,ran(.27,.59),ran(.31,.704),.537,choose([0x617e24,0x2b511a,0x4b7621,0x869839,0x465f20]),ran(-2.91,-.051),k*1.12,ran(-.79,.791)]);
     if(rand()<.275)continue;
     let len=ran(.274,.874)*(1.12+.282*sin(8.36*f)),dt=ran(-.152,.151);
     let c=choose([0xb19ad7,0xbcabe4,0xd4c0e7,0x835daa,0xe9cfea,0x8f74bc]);
     for(let k=0;k<26;k++){
       let t=k/25,angle=2.4*k,r=.056*pow(1.163-t,.68),x=X1+r*cos(angle)+dt*t,y=Y1-t*len,z=Z1+r*sin(angle)+.074*t*t;
       const tint=C(c).lerp(C(0xf5e4f0),.552*t*t).multiplyScalar(ran(.614,1.11));
       pendants.push([x,y,z,r*.883,r*.622,r*1.317,tint.getHex(),ran(.364,1.073),PI*.5-angle,ran(-.6,.6)])
     }
   }
 }
 merge(twigs);tiles(frond,canopySpray,wisps,44);tiles(hangingBloom,silky,pendants,35);
 seed=saved
}
planting();
// Wind-packed snow at the base of the cirque. The caps and the little
// splinters sit on the same slope and stop short of the walking tracks.
function seasonalFloor(){
 let old=seed;seed=529354;
 const rime=[],glass=[],snowy=[],twigs=[],leaves=[],grassTufts=[],seedheads=[];
 const cap=grid(24,11,(u,v)=>{
   let a=TAU*u,q=v*1.753,r=sin(q)*(.95+.064*cos(4*a)+.034*cos(11*a));
   return [cos(a)*r,cos(q)+.063*sin(3*a)*sin(3*q),sin(a)*r]
 });
 const powder=detailSurface(new T.MeshStandardMaterial({roughness:.791,side:T.DoubleSide}),'drifts',['snow'],`
    float wind=luma(rockTri(t_snow,p*vec3(.542,.76,.48),n));
    float fadeN=smoothstep(.08,.6,n.y);
    diffuseColor.rgb=paint*(.562+.73*wind)*mix(vec3(.46,.614,.75),vec3(1.),fadeN);
    perturb(normal,wind,.018*fade);`);
 const crystal=grid(6,3,(u,v)=>{
   const a=TAU*u+.25,h=[-.071,.71,.878,1.][Math.round(v*3)];
   const w=(h<0?1:h>=1?.011:.914)*(1+.22*cos(4*a));
   return [sin(a)*w+.18*h,h+.059*sin(a+.51)*sin(v*PI),cos(a)*w]
 },true).toNonIndexed();
 crystal.computeVertexNormals();
 const frost=detailSurface(new T.MeshStandardMaterial({roughness:.206,metalness:.173,side:T.DoubleSide}),'aurora-ice',['snow','cliff'],`
   float brine=rockTri(t_cliff,p*vec3(.7,.452,.622),n).g;
   float sparkle=rockTri(t_snow,p*2.35,n).g;
   float slit=abs(sin(dot(p,vec3(7.,18.,-13.))+brine*3.63));
   float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
   diffuseColor.rgb=paint*(.69+.72*brine)+vec3(.207,.414,.637)*(rim+.281*smoothstep(.778,.89,sparkle));
   totalEmissiveRadiance+=paint*(.076+.176*rim+.163*(1.-smoothstep(.0,.086,slit)));
   perturb(normal,brine,.006*fade);`);
 for(let i=0;i<326;i++){
   let x=ran(12,46),z=ran(-48,-19),y=ground(x,z),q=track(x,z);
   if(y<1.14||q<1.835||hypot(x-26,z+31)<3.23||hypot(x-30,z+31)<1.51)continue;
   const s=ran(.391,1.61)*ss(1.718,4,q)+.127;
   snowy.push([x,y-.07*s,z,s,ran(.175,.422)*s,s*ran(.45,.968),choose([0xc8dcea,0xe6eff9,0xccd7de]),0,ran(0,TAU),0]);
   if(i%3!==0)continue;
   for(let j=0;j<11;j++){
     let a=rand()*TAU,d=rand()*.392,h=s*ran(.32,1.47)*(1.18-d*1.61),r=h*ran(.061,.174);
     glass.push([x+cos(a)*d,y,z+sin(a)*d,r,h,r*.837,choose([0x9ecfed,0x9babc7,0x629cbe,0xc3e3e8]),d*1.6,a+PI*.5,ran(-.31,.312)])
   }
 }
 for(let i=0;i<825;i++){
   let x=ran(19,36),z=ran(-39,-22);
   if(track(x,z)<1.796||hypot(x-25.721,z+30.17)<1.215)continue;
   for(let n=0;n<4;n++){
     let a=rand()*TAU,k=ran(.084,.281);
     rime.push([x,ground(x,z)-.028,z,k*.612,k,k*.714,choose([0x93acb3,0xcfdfde,0xe5edea,0x748697]),ran(-.4,.2),a,ran(-.941,.94)])
   }
 }
 tiles(cap,powder,snowy,48);tiles(crystal,frost,glass,47);tiles(frond,canopySpray,rime,29);
 // A curled maple leaf has a shallow central furrow, five lobes, and a serrated rim.
 const maple=tinted(grid(55,4,(u,v)=>{
   let a=u*TAU,k=pow(.5+.5*cos(5*a),.53),r=v*(.51+.48*k+.063*sin(24*a))*(.82+.18*cos(a));
   return [r*sin(a),.213*r*r+.053*sin(4*a)*v+.092*k*v,r*cos(a)]
 },true,true),(u,v)=>[1.08,.73+.231*v,.67+.251*v]);
 for(let i=0;i<165;i++){
   let x=ran(23,51),z=ran(-3,25);
   if(ground(x,z)<.47)continue;
   for(let k=0;k<12;k++){
     const X=x+ran(-1.252,1.252),Z=z+ran(-.972,.972),r=ran(.059,.157);
     leaves.push([X,ground(X,Z)+.024,Z,r,r,r*1.07,choose([0xc4661b,0x963116,0x943d20,0xe2901f,0xcf4218]),ran(-.2,.214),rand()*TAU,ran(-.195,.209)])
   }
   if(track(x,z)<2||hypot(x-40,z-6)<2.911)continue;
   for(let k=0;k<17;k++){
      let X=x+ran(-.62,.62),Z=z+ran(-.47,.47),Y=ground(X,Z),h=ran(.386,1.131),q=ran(.011,.341);
      grassTufts.push([X,Y-.09,Z,.349,h*.78,.31,choose([0xd19d57,0xe4b463,0xa36a27,0x887236]),0,rand()*TAU,.11]);
      if(k%3)continue;
      twigs.push([X+h*.5*sin(q),Y+h*.5*cos(q),Z,.006,h,.006,0x83592b,0,0,-q]);
      seedheads.push([X+h*sin(q),Y+h*cos(q),Z,.098,h*.32,.183,choose([0xf9ecb4,0xefce90,0xe3c089]),-.39,ran(-.9,.9),-q-.154])
   }
 }
 tiles(maple,silky,leaves,23);tiles(tuft3,grasses,grassTufts,31);
 tiles(new T.CylinderGeometry(.622,1,1,5),white,twigs,32);tiles(frond,canopySpray,seedheads,32);
 seed=old
}
seasonalFloor();

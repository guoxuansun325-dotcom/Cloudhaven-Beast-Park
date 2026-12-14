// Orbital profiles are measured in units of the original socket, not the skull.
// width, lid height, outer canthus rise, corner taper, iris, iris radius,
// pupil half-axes (in iris radii), skin edge, orbital style, upper lid overhang.
const orbitProfiles={
 matriarch:[1.1,.862,.12,.254,0xca7827,.93,.697,.73,0x553215,'ocean',.128],
 bee:        [0.85,1.19,-0.21,0.06,0x3b5767,1,0.81,0.81,0x37291d,"facet",0],
 lily:       [0.83,0.97,0.02,0.21,0x4da685,0.98,0.69,0.74,0x6e5737,"petal",0.16],
 squirrel:   [0.83,1.03,0.12,0.18,0x6f3918,0.98,0.83,0.87,0x80441c,"nut",0.04],
 crane:      [0.75,0.72,0.11,0.29,0xbf531a,0.69,0.55,0.55,0xa96345,"bird",0.11],
 mantis:     [0.98,0.87,0.26,0.08,0x95ba46,1.06,0.22,0.23,0x567531,"facet",0.02],
 tapir:      [0.873,0.766,-0.06,0.26,0x605076,0.844,0.714,0.77,0x614f5b,"fold",0.13],
 turtle:     [1,0.76,-0.05,0.2,0xb1ac4a,0.82,0.53,0.53,0x717846,"scale",0.12],
 kingfisher: [0.83,0.82,0.16,0.34,0x613a1c,0.92,0.81,0.81,0x182c36,"bird",0.1],
 cap:        [0.68,1.08,-0.06,0.08,0x96441d,0.98,0.85,0.98,0x682923,"bean",0.08],
 moth:       [0.93,1.16,-0.31,0.05,0x835781,1,0.76,0.77,0x64405e,"facet",0.03],
 seal:       [1.091,1.032,-0.019,0.15,0x355970,0.967,0.807,0.819,0x788697,"wet",0.056],
 ibex:       [1.078,0.998,0.069,0.27,0x287ec2,0.869,0.616,0.674,0x8cb3c6,"wool",0.091],
 ray:        [0.943,0.798,0.08,0.3,0x299292,0.889,0.7,0.739,0x216b85,"tide",0.103],
 pheasant:   [0.94,0.74,0.21,0.38,0xf69626,0.81,0.62,0.62,0xab3916,"plume",0.07],
 pangolin:   [0.69,0.82,0.01,0.27,0x513025,0.83,0.84,0.84,0x644437,"fold",0.14],
 newt:       [1,0.964,0.015,0.079,0xd4762a,0.898,0.637,0.67,0x552e3a,"scale",0.061],
 meerkat:    [1.03,0.7,0.19,0.4,0x9d652e,0.81,0.67,0.67,0x483325,"mask",0.24],
 zebra:      [1.023,0.763,0.095,0.295,0x764021,0.872,0.73,0.755,0x383030,"wool",0.126],
 sunlion:    [1.124,0.957,0.041,0.215,0xc57028,0.88,0.653,0.69,0x7b472a,"mane",0.075],
 elephant:   [1.075,0.942,0.011,0.284,0x874822,0.866,0.657,0.693,0x96847e,"fold",0.116],
 koi:        [0.93,0.98,-0.03,0.04,0xe9c878,0.87,0.56,0.56,0xc47339,"fish",0.02],
 falcon:     [1.12,0.77,0.27,0.39,0x8f5723,0.92,0.82,0.84,0xdf9b1a,"raptor",0.22],
 qilin:      [1.167,0.97,0.116,0.299,0x158f75,0.9,0.633,0.68,0x815d35,"plume",0.092],
 bat:        [0.76,1.1,0.02,0.07,0x934979,0.94,0.81,0.91,0x4b2639,"night",0.04],
 ram:        [1.106,1.046,-0.019,0.224,0x924620,0.879,0.676,0.707,0xc78e5d,"wool",0.083],
 puffin:     [0.81,0.91,-0.17,0.24,0x847169,0.83,0.74,0.75,0xd86526,"puffin",0.08],
 crab:       [0.83,1.17,0.06,0.12,0x428eb4,1.14,0.66,0.72,0x334570,"facet",0],
 bear:       [0.72,0.69,-0.06,0.31,0x603a20,0.79,0.75,0.75,0x443536,"fold",0.22],
 narwhal:    [0.83,0.72,-0.04,0.28,0x4a8eb4,0.78,0.73,0.73,0x273758,"wet",0.2],
 sprite:     [0.91,0.92,-0.11,0.16,0x8d8adf,0.86,0.58,0.76,0x555783,"petal",0.05],
 hamster:    [0.74,1.04,-0.05,0.06,0x6d3826,0.99,0.9,0.91,0x83523e,"nut",0],
 hedgehog:   [0.7,0.89,0.07,0.21,0x5d3212,0.84,0.83,0.84,0x624430,"nut",0.1],
 butterfly:  [0.82,1.19,-0.2,0.12,0x398f9a,0.99,0.7,0.72,0x2b283b,"facet",0],
 raccoon:    [1.027,0.801,0.103,0.31,0x905b37,0.837,0.724,0.762,0x281f29,"mask",0.129],
 ibis:       [0.85,0.82,0.05,0.21,0xee9437,0.78,0.59,0.59,0xa43721,"bird",0.13],
 swan:       [0.87,0.66,0.21,0.44,0x605046,0.74,0.8,0.8,0x402328,"plume",0.17],
 clam:       [0.86,0.73,0.02,0.22,0x965d92,0.83,0.76,0.78,0x813550,"pearl",0.1],
 loong:      [1.038,0.79,0.167,0.308,0xd09a37,0.867,0.602,0.734,0x75472b,"plume",0.081],
 deer:       [1.168,0.86,0.095,0.28,0x975122,0.89,0.715,0.747,0x63351e,"wool",0.118],
 moon:       [1.07,1.03,0.15,0.19,0x8864ca,0.93,0.71,0.74,0x584368,"night",0.07],
 bunny:      [0.99,1.08,0.02,0.17,0x955a50,0.99,0.81,0.86,0x80524a,"nut",0.06],
 snow:       [1.128,0.757,0.212,0.406,0x638caa,0.831,0.587,0.747,0x605a62,"mask",0.11],
 fox:        [1.16,0.711,0.193,0.41,0xbb6b24,0.831,0.56,0.725,0x613522,"mask",0.117],
 otter:      [1.01,0.9,0.01,0.18,0x5f4029,0.96,0.8,0.84,0x4a2c27,"wet",0.14],
 capy:       [1.11,0.667,-0.052,0.4,0x895434,0.74,0.73,0.754,0x624232,"fold",0.142],
 panda:      [1.01,0.83,-0.06,0.22,0x68301e,0.91,0.74,0.8,0x412824,"nut",0.12],
 duck:       [0.93,1.07,-0.07,0.08,0x52311c,0.94,0.86,0.86,0x754120,"bean",0.04],
 owl:        [1.1,0.99,0.05,0.08,0xffbf3e,0.932,0.59,0.59,0x9c6234,"raptor",0.02],
 penguin:    [1.07,0.78,0.11,0.24,0x6c6260,0.79,0.85,0.85,0x383139,"wet",0.09],
 dragon:     [1.11,0.764,0.162,0.339,0xebb14e,0.824,0.54,0.76,0x475743,"scale",0.12],
 giraffe:    [1.15,0.917,0.061,0.3,0x8f4820,0.909,0.761,0.791,0x573228,"lash",0.135],
 whale:      [1,0.763,-0.047,0.253,0x49839d,0.825,0.72,0.747,0x324968,"ocean",0.109],
 lushu:      [1,0.782,0.032,0.286,0xb5762c,0.862,0.68,0.72,0x764b2a,"lash",0.107]
};
const orbitMaterials=new Map();
function animalCornea(k,profile){
 if(orbitMaterials.has(k))return orbitMaterials.get(k);
 const [,height,,,c,r,u,v,,style]=profile;
 const facet=style==='facet',marine=['ocean','wet','tide'].includes(style);
 let phase=[...k].reduce((t,char)=>t*1.215+char.charCodeAt(0),0)%31;
 const m=new T.ShaderMaterial({
  uniforms:{irisColor:{value:C(c)},shape:{value:new T.Vector4(r,u,v,height)},kind:{value:new T.Vector4(
    ['wool','mane','lash','plume','wet'].includes(style)||k==='elephant'?1:.37,
    ['petal','plume','night','pearl','tide'].includes(style)?1:0,
    marine?1.38:style==='nut'?.95:style==='bean'?1.09:.75,phase)},
    sec:skyTime,twilight:shade},
  defines:facet?{COMPOUND:1}:{},
  vertexShader:`
   varying vec3 localP,ng,view;
   void main(){
     localP=position;
     // The rim moves with the blink. Read the iris in uncompressed eye space.
     localP.y*=clamp(length(modelViewMatrix[1].xyz)/length(modelViewMatrix[0].xyz),.12,1.);
     vec4 p=modelViewMatrix*vec4(position,1.0);
     ng=normalMatrix*normal;
     view=-p.xyz;
     gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
  varying vec3 localP,ng,view;
  uniform vec3 irisColor;
  uniform vec4 shape,kind;
  uniform float sec,twilight;
  float bell(vec2 d){return exp(-dot(d,d));}
  vec2 cell(vec2 p){
    vec2 grid=vec2(1.,1.73205),a=mod(p,grid)-.5*grid,b=mod(p+.5*grid,grid)-.5*grid;
    return dot(a,a)<dot(b,b)?a:b;
  }
  void main(){
    vec3 n=normalize(ng),v=normalize(view);
    vec2 q=localP.xy;
    float seed=kind.w,h=shape.w;
    float a=sec*(.56+seed*.011)+seed;
    vec2 glance=vec2(tanh(4.4*sin(a)*cos(.86*a)),tanh(4.*sin(a*.91+1.8)))*vec2(.047,.023);
    vec2 uv=(q-glance+vec2(0.,-.083*h))/shape.x;
    float r=length(uv),phi=atan(uv.y,uv.x);
    float dy=clamp(.52-.54*q.y/h,0.,1.);
    float lid=.52+.48*smoothstep(-.69,.26,-q.y/h);
    vec3 ink=vec3(.004,.003,.006)+irisColor*.009;
    vec3 col;
    #ifdef COMPOUND
      vec2 pix=vec2(q.x,q.y/h);
      vec2 hex=cell(pix*12.);
      float facet=1.-smoothstep(.35,.55,length(hex));
      vec2 cellOrigin=pix*12.-hex;
      float quant=fract(sin(dot(floor(cellOrigin*2.),vec2(115.3,47.11)))*313.21);
      float velvet=1.-smoothstep(.1,1.06,length(pix));
      float focus=smoothstep(.12,shape.y+.18,length(pix-n.xy*.16-vec2(.02,-.1)));
      col=mix(ink,irisColor,focus*(.44+.39*velvet)*(.58+.28*facet+.24*quant));
      col+=vec3(.011,.026,.038)*facet*(.48+quant)*velvet;
      n=normalize(n+vec3(hex*.069,0.));
    #else
      float dilation=1.+.122*twilight+.019*sin(a*.78);
      vec2 axes=shape.yz*dilation;
      axes.x=min(axes.x,axes.y);
      vec2 po=abs(uv)/axes;
      float pupil=length(po);
      float aa=min(.31,max(.018,.54*fwidth(pupil)));
      float t=phi+sin(15.*phi+seed)*.014;
      float flake=.94+.19*cos(47.*t+3.*r)+.122*sin(98.*t-7.*r)+.07*sin(158.*phi+14.*r);
      vec3 hue=mix(irisColor,vec3(.82,.47,.125),.115+kind.y*.097);
      vec3 color=irisColor*(.121+.924*pow(dy,2.02))*flake;
      color+=hue*(.123+kind.y*.13)*exp(-43.*pow(abs(pupil-1.18),2.))*dy;
      color+=irisColor*kind.y*.41*exp(-129.*pow(abs(r-.84),2.))*dy;
      color+=mix(irisColor,vec3(1.,.57,.16),.15*kind.x)*(.23+.36*kind.x)*pow(dy,3.)*exp(-72.*pow(abs(r-.83),2.))*flake;
      color=mix(ink,color,smoothstep(1.-aa,1.+aa,pupil+.012*sin(phi*34.)));
      col=mix(color,ink+irisColor*.023,smoothstep(.805,1.037,r));
      // A small crescent of warm sclera at the lower corners.
      col=mix(col,vec3(.84,.624,.47),kind.x*smoothstep(1.019,1.194,r)*smoothstep(.38,.756,dy));
    #endif
    vec3 ray=reflect(-v,n);
    float sky=smoothstep(-.03,.98,ray.y+.026*cos(ray.x*6.));
    float fres=pow(1.-clamp(dot(v,n),.0,1.),3.);
    vec2 f=vec2(q.x,q.y/h)-.087*v.xy;
    vec2 gl=f-vec2(-.308+.064*sin(seed*2.),.321+.066*cos(seed));
    float soft=bell(gl/vec2(.34,.235));
    float sharp=bell(gl/vec2(.025*kind.z+.059,.095+.011*cos(seed*9.)));
    float mote=bell((gl-vec2(.748,-.248))/vec2(.044,.057));
    float edge=bell((f-vec2(.365,-.62))/vec2(.192,.083));
    float key=pow(max(0.,dot(n,normalize(v+vec3(-.44,.78,.76)))),234.);
    col=col*lid+vec3(.09,.159,.21)*(.168*sky+.153*fres+.16*soft)*kind.z;
    col+=vec3(1.,.964,.848)*kind.z*(2.09*sharp+.009*key+(.85+.19*sin(seed))*mote)*(.93-.39*twilight);
    col+=vec3(.55,.85,1.)*(.028+.038*kind.y)*edge;
    col+=vec3(.68,.81,.93)*.041*kind.z*bell((f-vec2(-.03,.292))/vec2(.61,.19));
    col*=.98-.49*twilight;
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`
 });
 orbitMaterials.set(k,m);return m
}

// Loft each lens to exactly the same limbus used by its two lids. Only the
// soft tissue is batched. The optical surface retains its own local frame.
function fitEyes(head,k,x,y,z,r,div,legacy=false){
 const profile=orbitProfiles[k];
 if(!profile)throw Error('Missing eye profile for '+k);
 const [scale,h,rise,cut,,,,,skin,style,shelf]=profile;
 const R=r*scale, pair=new T.Group(),eyelid=new T.Group(),lenses=[];
 const jewel=style==='facet',plume=style==='plume',seal=style==='wet',fold=style==='fold';
 const hooved=style==='wool'||style==='lash';
 const wet=style==='ocean'||seal,upperWidth=hooved?.085:fold?.078:plume?.079:.059;
 const iris=animalCornea(k,profile);
 const shadow=wet?0x192837:jewel?0x192626:style==='night'?0x281935:0x27181b;
 const offset=legacy?.19:k==='sunlion'?.237:k==='seal'?.173:fold?.052:.092;
 const cheekLift=({ram:.244,ibex:.246,sunlion:.258,seal:.195,elephant:.282,qilin:.24,bear:.221,deer:.226,moon:.224})[k]??(hooved?.179:jewel?.013:.105);
 pair.position.y=eyelid.position.y=y;
 for(const side of [-1,1]){
   const g=grp(pair,x*side,0,z+r*offset);
   g.rotation.y=side*div;
   const closed=grp(eyelid,x*side,0,z+r*offset);closed.rotation.copy(g.rotation);
   // Elliptic under the lower lid, drawn to a point towards the outer corner.
   function form(a,v){
     const X=cos(a)*v,Y=sin(a)*v;
     const dy=Y*h*(1-cut*X*X*(Y>0?.52:1))*(1-(Y>0?shelf*Y:-cheekLift*Y));
     const depth=jewel?.446:seal?.347:legacy?.413:hooved?.254:fold?.239:.316;
     return [X,dy+rise*X*side-.471*cheekLift*X*X,.069+depth*(1-v*v)+.024*Y]
   }
   const surface=grid(56,17,(u,v)=>form(TAU*u,v),true,true);
   const lens=obj(g,surface,iris,0,0,0,R,R,R);lens.castShadow=false;
   function point(t,a,b=1,lift=0){
      let [X,Y,Z]=form(PI*t*a,1);
      return [R*X*b,R*(Y*b+lift*a),R*Z]
   }
   for(let dir of [-1,1]){
     const upper=dir===1;
     function seam(color,thick,b=1,raise=0,dz=0){
       tube(g,color,Array.from({length:23},(_,i)=>{
         const t=i/22,s=sin(t*PI),[X,Y,Z]=point(t,dir,b,raise*s);
         return [X,Y,Z+R*dz,thick*R*(.55+.45*s**.6)]
       }),7,22)
     }
     seam(shadow,upper?upperWidth:.037,1,.006,.019);
     seam(skin,upper?.075:.054,1.032,upper?upperWidth-.018:.029,-.034);
     // Blend the corners into the surrounding tissue, including oblique views.
     obj(g,grid(31,5,(u,v)=>{
       const [X,Y,Z]=point(u,dir,1.017+v*.087,sin(PI*u)*(.014+v*.092));
       return [X,Y,Z+R*(.038-.296*v*v)]
     },false,dir===1),skin);
     if((upper&&(style==='raptor'||style==='lash'))||style==='ocean')
        seam(upper?skin:0x587089,.036,1.09,.236,-.098);
     if(upper&&k==='elephant')seam(0x847879,.018,1.05,.17,-.096);
     if(!upper&&wet)seam(0x729099,.018,.99,-.056,.038);
   }
   if(plume||style==='mask'||style==='mane'||k==='puffin'){
     const up=k==='puffin'?-1:1,len=plume?1.38:1.29;
     tube(g,shadow,[[.57*R*side,(rise*.57+.48*h*up)*R,.114*R,.025*R],[.91*R*side,(rise+.19*h*up)*R,.094*R,.078*R],[1.13*R*side,(rise+.21*up)*R,.032*R,.048*R],[len*R*side,(rise+up*(plume?.524:.34))*R,-.068*R,.001*R]],7,14)
   }
   if(hooved||k==='elephant'||plume||k==='lily'||k==='deer'){
     const count=k==='giraffe'?9:plume?4:k==='elephant'?4:3;
     for(let j=0;j<count;j++){
       const t=.132+.251*j/count, [X,Y,Z]=point(side>0?t:1-t,1);
       const a=(.52+.31*cos(t*4.9))*(k==='giraffe'?.91:plume?.57:.36);
       tube(g,shadow,[[X,Y,Z+.039*R,.034*R],[X+side*.104*R,Y+.045*R,Z+.113*R,.023*R],[X+side*a*R*1.27,Y+R*a*.83,Z+.111*R,.001*R]],5,6)
     }
   }
   tube(closed,shadow,Array.from({length:15},(_,j)=>{
     let a=j/7-1;return [R*a,R*(rise*a*side+(style==='bean'||k==='lily'?.21:-.111)*(1-a*a)),R*(.113+.137*(1-a*a)),R*(.027+.051*(1-a*a))]
   }),7,16);
   g.remove(lens);lens.position.copy(g.position);lens.rotation.copy(g.rotation);lenses.push(lens)
 }
 merge(pair);merge(eyelid);pair.add(...lenses);eyelid.visible=false;
 const eyes={pair,eyelid,noBlink:jewel||k==='koi',tempo:.82+((k.charCodeAt(0)+k.length*19)%14)*.029};
 eyeGroups.set(head,eyes);return eyes
}

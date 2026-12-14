// 杻阳泽 / 鹿蜀. All surfaces made in anatomical space, longitudinal axis +Z.
// Separate atlas, poll, ears and tail let the head incline without sliding the feet.
const marshX=-314,marshZ=112;
function bankRise(u,v){
 const distance=hypot(u,v),beach=ss(51,61,distance+.97*sin(.383*u)+.434*cos(v*.728)+12*gauss((u+22)/8.75)*ss(17,39,v));
 return -1.18+beach*(2.02+.36*sin(.19*u)*cos(.281*v)+.23*cos(.257*u+.29*v))+
  ss(59,87,distance)*(1.7+.72*sin(v*.231)+1.43*cos(u*.123))
}
function lushuAnatomy(parent){
 const root=grp(parent),trunk=grp(root),throat=grp(root,0,1.76,.551),nape=grp(throat);
 const poll=grp(throat,0,1.114,.747),skull=grp(poll),crest=grp(poll),eyes=[],ears=[],tail=grp(root,0,1.872,-1.244);
 root.rotation.y=-1.173;root.scale.setScalar(13.55);root.position.y=-1.417;
 const saveSeed=seed;seed=963019;
 const ivory=0xffebca,dark=0x202131,copper=0xbd7040;
 function markings(x,y,z,zone=0){
    const turn=z+.095*sin(5.2*y+z*4.2)+.086*sin(3.2*y+2*z)+.056*cos(x*11+y*4.7);
    const s=turn*26+.97*sin(11.2*turn)+.061*sin(z*105+y*61)+.074*sin(x*141-z*107);
    const branch=.66*sin(s)+.332*sin(1.81*s+.656*y)+.18*cos(35*y+9*z);
    let col=C(0xbd7846).lerp(C(0xf2b362),ss(-.192,-1.18,z)).lerp(C(0x603328),ss(1.45,2.18,y));
    col.lerp(C(0x251f24),ss(-.08,.11,branch)*ss(.983,1.391,y));
    col.lerp(C(ivory),max(ss(1.269,.919,y),zone?ss(2.11,2.791,y):0));
    return col
 }
 const ridge=(x,c,w)=>gauss((x-c)/w);
 function chest(x,y,z){
   let m=1+.094*ridge(z,.55+.125*(y-1.45),.167)*ridge(y,1.63,.38)+.1*ridge(z,-.933,.231)*ridge(y,1.517,.338);
   m+=.033*ridge(y,1.63-abs(z)*.162,.092)+.0067*sin(32*z+3.04*cos(2.81*y))*ridge(z,-.02,.496);
   return [x*m,y+.071*ridge(z,.458,.192)*ss(1.79,2.12,y),z]
 }
 sectionSurface(trunk,[[-1.365,1.546,.005,.04],[-1.29,1.551,.214,.318],[-1.111,1.579,.372,.467],[-.877,1.571,.451,.525],[-.61,1.536,.416,.477],[-.37,1.496,.381,.471],[-.121,1.481,.417,.53],[.161,1.491,.447,.577],[.452,1.523,.429,.599],[.706,1.496,.382,.553],[.89,1.469,.306,.402],[1.003,1.521,.114,.217],[1.03,1.533,.001,.014]],'z',(x,y,z)=>markings(x,y,z),88,134,chest);
 sectionSurface(nape,[[-.432,.086,.17,.206],[-.117,.012,.383,.398],[.093,.041,.366,.495],[.316,.173,.303,.466],[.562,.352,.232,.403],[.783,.501,.211,.325],[1.01,.63,.199,.277],[1.171,.745,.168,.207],[1.249,.833,.069,.091],[1.262,.864,.008,.008]],'y',(x,y,z)=>markings(x,y+1.76,z+.551,1),88,92,(x,y,z)=>[x*(1+.069*sin(z*19-y*16)*ridge(y,.3,.681)),y,z]);
 for(const s of [-1,1])for(const fore of [true,false]){
   const advance=fore?-s*.233:s*.091;
   const rows=fore?[[.082,.692,.097,.123],[.151,.703,.1,.13],[.221,.663,.079,.081],[.32,.611,.074,.083],[.393,.601,.094,.088],[.495,.605,.069,.072],[.73,.617,.062,.077],[.846,.644,.085,.091],[.921,.641,.085,.112],[1.06,.584,.099,.142],[1.268,.526,.142,.184],[1.449,.636,.186,.227],[1.638,.642,.176,.227],[1.841,.583,.15,.194],[1.955,.539,.063,.045]]:
   [[.076,-.868,.085,.114],[.14,-.876,.091,.106],[.237,-.92,.072,.086],[.317,-.959,.074,.087],[.405,-.961,.089,.089],[.501,-.955,.056,.069],[.75,-.964,.071,.093],[.811,-.968,.079,.139],[.908,-.902,.093,.138],[1.093,-.786,.126,.198],[1.246,-.761,.197,.273],[1.445,-.868,.219,.306],[1.65,-.934,.203,.268],[1.876,-.967,.127,.173],[1.969,-.95,.035,.045]];
   const drift=y=>advance*ss(1.37,.2,y);
   sectionSurface(trunk,rows,'y',(x,y,z)=>markings(x,y,z).lerp(C(dark),ss(.67,.365,y+.036*sin(z*51))).lerp(C(ivory),ss(.352,.208,y)),42,67,
      (x,y,z)=>[x+s*((fore?.239:.248)+.052*ss(1.44,.615,y)+.013*sin(5*y)),y,z+drift(y)]);
   const hoof=grp(trunk,s*.287,0,rows[0][1]+advance);
   sectionSurface(hoof,[[-.019,.037,.081,.106],[.024,.059,.119,.143],[.062,.044,.118,.134],[.142,.018,.097,.115],[.174,.003,.092,.106]],'y',(x,y,z,u,v)=>C(0x202126).lerp(C(0x907556),.61+.117*sin(93*u)+.233*v),42,18);
 }
 const facePaint=(x,y,z)=>C(0xf9eacf).lerp(C(0xb89f89),.64*ridge(z,.12,.141)*ridge(y,-.21,.162)).lerp(C(0x4a434b),ss(.594,.873,z-.12*y)*.754);
 sectionSurface(skull,[[-.217,-.049,.044,.037],[-.125,-.052,.187,.191],[.008,-.017,.227,.248],[.112,-.053,.246,.264],[.184,-.091,.222,.235],[.279,-.148,.189,.208],[.384,-.233,.159,.187],[.537,-.343,.143,.16],[.61,-.381,.167,.146],[.689,-.42,.148,.108],[.74,-.425,.066,.069],[.755,-.43,.004,.009]],'z',facePaint,80,83,(x,y,z)=>[x*(1+.086*ridge(z,.14,.04)*ridge(y,.024,.074)),y+.024*ridge(x,0,.043)*ridge(z,.279,.14),z]);
 sectionSurface(skull,[[.043,-.18,.103,.092],[.169,-.223,.178,.156],[.28,-.296,.14,.106],[.436,-.428,.087,.092],[.591,-.505,.117,.072],[.696,-.493,.087,.044],[.714,-.485,.003,.002]],'z',facePaint,41,44);
 for(let s of [-1,1]){
    let ear=grp(poll,.117*s,.154,-.036);ears.push(ear);ear.rotation.set(-.36,s*.091,-s*.435);
    sectionSurface(ear,[[0,0,.047,.056],[.096,0,.074,.048],[.209,.018,.068,.048],[.323,.042,.038,.029],[.416,.073,.002,.006]],'y',(x,y,z,u,v)=>C(0xd7bb8d).lerp(C(0x693f38),ss(.34,1,sin(u*TAU))*ss(.91,.59,v)).lerp(C(dark),ss(.838,1,v)),36,34,(x,y,z,u,v)=>[x,y,z-.068*pow(max(0,sin(u*TAU)),2)*sin(PI*v)]);
    tube(skull,0x35252a,[[s*.137,-.397,.449,.006],[s*.147,-.463,.583,.011],[s*.128,-.494,.685,.008],[0,-.496,.733,.001]],7,13);
    const nostril=grp(skull,s*.115,-.377,.671);nostril.rotation.set(-.465,s*.811,-.418*s);
    ball(nostril,0x291d1b,0,0,0,.033,.042,.013);
    tube(nostril,0x887061,Array.from({length:21},(_,k)=>{
      let a=TAU*k/20;return [.039*cos(a),.045*sin(a),.001,.009+.005*sin(a)]
    }),8,26);
    for(let i=0;i<21;i++){
      const a=i*2.41;
      pole(skull,0xffebd1,[s*.106,-.469,.626+.05*cos(a)],[s*(.147+.027*cos(a)),-.53-.032*sin(a),.68+.043*cos(a)],.00182,.0001,4)
    }
    tube(skull,0xc2986e,[[.165*s,.109,.243,.009],[.201*s,.072,.154,.027],[.238*s,.046,.097,.024],[.217*s,.033,-.03,.001]],8,16);
    for(let side of [-1,1]){
      tube(skull,side>0?0x7e614c:0xbda28a,Array.from({length:15},(_,j)=>{
         let t=j/14;
         return [s*(.141+.091*sin(t*PI*.77)),.004-.023*t+side*.043*sin(PI*t),.284-.176*t,.006+.013*sin(t*PI)]
      }),7,22)
    }
    // The swept, branched gold crest is a crown growing from the temple.
    const tine=grp(crest);tine.scale.x=s;
    const beam=[[.144,.143,.021,.067],[.198,.303,-.114,.053],[.279,.491,-.384,.042],[.443,.641,-.737,.037],[.547,.644,-.989,.026],[.688,.724,-1.296,.013],[.779,.867,-1.49,.00053]];
    tube(tine,0xf4bf59,beam,18,56,.837);
    const path=new T.CatmullRomCurve3(beam.map(([x,y,z])=>V(x,y,z)));
    for(let j=0;j<7;j++){
       const v=(j+.57+.229*s)/8.1,p=path.getPoint(v),x=p.x,y=p.y,z=p.z,
         e=j%3===2?-1:1,l=ran(.188,.396)+.126*(1-v),wi=ran(.152,.571);
       const hook=[[x,y,z,.03-.019*v],[x+wi*.25,y+e*l*.19,z-.113,.022-.014*v],[x+wi*.46,y+e*l*.631,z-.157,.013-.006*v],[x+wi*.653,y+e*l*.767,z-.318,.008],[x+wi*.852,y+e*l*.844,z-.411,.005],[x+wi,y+e*l,z-.519,.00014]];
       tube(tine,0xf8c573,hook,9,31,.669);
       const end=hook[5];
       tube(tine,0xedab44,[[...hook[2].slice(0,3),.009],[x+wi*.623,y+e*l*.959,z-.176,.006],[x+wi*.58,y+e*l*1.26,z-.226,.0032],[x+wi*.59,y+e*l*1.29,z-.312,.0003]],7,16);
       ball(tine,lit(0xffeda3),...end.slice(0,3),.009);
       glow(poll,end[0]*s,end[1],end[2],.239,0xffc469,.981);
       if(j%2===1)for(let k=0;k<6;k++){
         const t=k/6;
         ball(tine,0xffd276,end[0]+.018*sin(4*t),end[1]-.12*t,end[2]-.042*t,k===5?.012:.004)
       }
    }
    for(let k=0;k<3;k++){
      tube(tine,0xffde86,Array.from({length:42},(_,j)=>{
        const p=path.getPoint(j/41),r=.041*(1-j/41),a=j*.761+k*2.094;
        return [p.x+r*sin(a),p.y+r*cos(a),p.z,.0054*(1-j/42)]
      }),6,48)
    }
 }
 const joint=livingPelt(trunk,nape,root,throat);
 merge(trunk);merge(skull);
 const softEye=fitEyes(poll,'lushu',.191,-.017,.193,.054,1.071,true);
 poll.add(softEye.pair,softEye.eyelid);eyes.push(softEye);
 const tassels=adornLushu(root,throat,skull,crest,poll);
 const shortFur=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.626,vertexColors:true});
 shortFur.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 faceUV;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfaceUV=position;');
   sh.fragmentShader='varying vec3 faceUV;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     float hair=sin(812.*faceUV.y+362.*faceUV.z+312.*faceUV.x+.927*sin(faceUV.z*133.));
     float vein=sin(106.*faceUV.y+71.*faceUV.z+123.*faceUV.x+1.27*cos(51.*faceUV.z));
     outgoingLight*=.99+.072*hair+.046*vein;
     outgoingLight+=vec3(.183,.118,.062)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
     #include <opaque_fragment>`)
 };
 skull.children[0].material=shortFur;
 riverHair(nape,0);riverHair(tail,1);
 for(let s of [-1,1])for(let front of [true,false])riverHair(grp(root,s*.286,0,front?.648-s*.233:-.947+s*.091),2);
 seed=saveSeed;
 return {root,throat,poll,skull,eyes,ears,tail,trunk,crest,joint,tassels}
}

const spiritVale=grp(scene,marshX,0,marshZ);
let spirit=null;
function ensureSpirit(){
 if(spirit)return;
 const old=seed;seed=925989;
 spirit=lushuAnatomy(spiritVale);sculptVale();landscapeVale();seed=old
}
function sculptVale(){
 const old=seed;seed=104156;
 const cliffs=grp(spiritVale),shore=grp(spiritVale);
 const land=grid(156,93,(u,v)=>{
    const a=u*TAU,r=v*121,x=r*cos(a),z=r*sin(a);
    return [x,bankRise(x,z)-7*ss(87,121,r),z]
 });
 const colors=[];
 for(let i=0;i<land.attributes.position.count;i++){
   let y=land.attributes.position.getY(i),c=C(0x584533).lerp(C(0x4a5531),ss(.4,2,y));
   colors.push(...c.toArray())
 }
 land.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 obj(spiritVale,land,landMaterial());
 for(let j=0;j<29;j++){
   let a=j*2.4,r=ran(137,193),x=r*cos(a),z=r*sin(a),h=ran(30,94)*(.28+.71*abs(cos(a))),w=ran(12.4,26.7);
   for(let k=0;k<7;k++){
      let H=h*ran(.4,1.03);
      pillar(cliffs,choose([0x515350,0x696d69,0x655f5c,0x777669]),x+w*cos(k*2.41),H*.39,z+w*sin(k*2.41),w*ran(.581,1.016),H*1.13,ran(.454,.821),j*1.384+k)
   }
 }
 for(let i=0;i<579;i++){
    let a=ran(-PI,PI),r=ran(43,81),x=cos(a)*r,z=sin(a)*r;
    if(z>19||hypot(x-34,z-39)<9)continue;
    let h=ran(.19,1.37)*(1+ss(38,56,r)*2.1);
    const rock=ball(shore,choose([0x4a4c36,0x5c5243,0x464c42,0x7f7263]),x,bankRise(x,z)-.18*h,z,h*1.41,h,h*1.064,stoneShape);
    rock.userData.finish=2;rock.rotation.set(.23,i,.451*cos(i*8))
 }
 merge(cliffs,true);merge(shore,true);
 seed=old
}
let songStart=-52;
function callSpirit(){
 if(now-songStart<8.85)return;
 songStart=now;
 if(!book.lushu){book.lushu=true;save()}
 toast('鹿蜀俯首　·　听见它的回声了吗',4);
 for(const [t,h,k] of [[0,392,1.07],[.496,587.33,.96],[1.02,784,.981],[1.77,98,1.36],[2.81,164.814,1.2],[3.274,196,1.34],[4.84,246.94,.793],[6.41,146.832,1.123]]){
   for(let j=1;j<=5;j++)note(h*j,t<1.5?2.1:4.13,(t<1.5?.078:.168)/pow(j,1.56),t,'sine',h*k*j,t<1?.027:.381);
   if(t>1.5)note(h*.5,5,.105,t,'sine',h*.5*k,.34)
 }
}
function spiritMotion(t){
 if(cam.position.x>=-193)return;
 ensureSpirit();
 const a=t-songStart,v=ss(.87,4.551,a)*ss(9.974,6.072,a),b=sin(t*.977);
 soar(t,v);waterMat.uniforms.callTime.value=a;
 const {throat,poll,tail,eyes,ears}=spirit;
 throat.rotation.set(.038+.036*b+v*.79,.091*sin(t*.493)+.358*v,.039*b,'YXZ');
 spirit.tassels.forEach((o,i)=>o.rotation.set(.128*sin(t*1.7+i)+.271*v,.234*cos(t*.744+i),.081*sin(t*2.31+i)));
 spirit.joint.rotation.copy(throat.rotation);
 poll.rotation.set(-.079+.044*sin(.776*t+1.82)+v*.153,.409+.067*sin(.511*t)+.129*v,-.042*b-.102*v,'YXZ');
 tail.rotation.set(.054*sin(t*.88),-.158+.155*sin(t*.71),.077*b);
 for(const [i,o]of ears.entries())o.rotation.x=-.23+.14*sin(t*1.69+i)-.214*gauss((a-1.681-.193*i)/.358);
 for(const {pair,eyelid} of eyes){
   const blink=gauss(((t%6.893)-4.696)*7.7)+.235*v;
   pair.scale.y=max(.12,1-blink);pair.visible=blink<.58;eyelid.visible=!pair.visible
 }
}
ticker.push(spiritMotion);

// Surface nets on a metric distance field. Interpolate measured contours of
// the rough lofts. Blend shoulders, hips, legs and cervical base before meshing.
function livingPelt(trunk,nape,root,throat){
 const h=low?.027:.0185,N=2*Math.ceil(.62/h),M=Math.ceil(3.2/h),K=Math.ceil(3.57/h);
 const size=N*M*K,F=new Float32Array(size).fill(10),I=new Int32Array(size),D=[1,N,N*M],B=[-N*h*.5,-.088,-1.549];
 const lo=(p,d)=>max(0,Math.floor((p-B[d])/h)-1),hi=(p,d)=>min([N,M,K][d],Math.ceil((p-B[d])/h)+2);
 function loft(o,axis,n,k,blend,base=[0,0,0]){
    const pos=o.geometry.attributes.position,across=3-axis;
    let rows=[];
    for(let j=0;j<=k;j++){
      let xmin=4,xmax=-4,ymin=4,ymax=-4;
      for(let i=0;i<n;i++){
         let a=j*n+i,x=pos.getX(a),y=axis===1?pos.getZ(a):pos.getY(a);
         xmin=min(xmin,x);xmax=max(xmax,x);ymin=min(ymin,y);ymax=max(ymax,y)
      }
      const ord=axis===1?pos.getY(j*n):pos.getZ(j*n);
      rows.push([ord+base[axis],(xmin+xmax)*.5,(ymin+ymax)*.5+base[across],.5*(xmax-xmin),.5*(ymax-ymin)])
    }
    let j=0;
    for(let slice=lo(rows[0][0]-.12,axis);slice<hi(rows[k][0]+.12,axis);slice++){
       let a=slice*h+B[axis];while(j<k-1&&a>rows[j+1][0])j++;
       const t=cl((a-rows[j][0])/max(.00001,rows[j+1][0]-rows[j][0]));
       let [z,cx,cy,r,s]=rows[j].map((q,l)=>lerp(q,rows[j+1][l],t));
       if(r<.00001||s<.00001)continue;
       const da=abs(a-z),scale=min(r,s),left=lo(cx-r-.14,0),right=hi(cx+r+.14,0);
       for(let u=lo(cy-s-.14,across);u<hi(cy+s+.14,across);u++){
          let dy=(u*h+B[across]-cy)/s,at=u*D[across]+slice*D[axis];
          let Y=axis===1?a:u*h+B[1];
          let softness=blend*lerp(.21,1,ss(.75,1.22,Y));
          if(axis===2)softness=.071;
          for(let x=left;x<right;x++){
             let dx=(B[0]+x*h-cx)/r;
             let d=(sqrt(dx*dx+dy*dy)-1)*scale;
             if(da>.00001)d=hypot(max(d,0),da);
             let v=F[at+x],k=max(0,softness-abs(v-d))/softness;
             F[at+x]=min(v,d)-.25*softness*k*k
          }
       }
    }
 }
 const skins=[trunk.children[0],nape.children[0],...trunk.children.filter(o=>o.isMesh&&o.geometry.attributes.position.count===42*68)];
 loft(skins[0],2,88,134,.1);
 loft(skins[1],1,88,92,.212,[0,1.76,.551]);
 for(const leg of skins.slice(2))loft(leg,1,42,67,.176);
 for(const o of skins)o.removeFromParent();
 const P=[],indices=[],corner=[0,1,N,N+1,N*M,N*M+1,N*M+N,N*M+N+1],edges=[];
 for(let n=0;n<8;n++)for(let d=0;d<3;d++)if(!(n&(1<<d)))edges.push([n,n+(1<<d),d]);
 for(let z=0;z<K-1;z++)for(let y=0;y<M-1;y++)for(let x=0;x<N-1;x++){
    const ix=x+N*(y+M*z);
    let mask=0;for(let l=0;l<8;l++)if(F[ix+corner[l]]<0)mask|=1<<l;
    if(mask===0||mask===255)continue;
    let dx=0,dy=0,dz=0,m=0;
    for(const [a,b,d] of edges){
       if(((mask>>a)&1)===((mask>>b)&1))continue;
       let q=F[ix+corner[a]],t=q/(q-F[ix+corner[b]]);
       dx+=(a&1)+(d===0?t:0);dy+=((a>>1)&1)+(d===1?t:0);dz+=((a>>2)&1)+(d===2?t:0);m++;
    }
    I[ix]=P.length/3;P.push(B[0]+h*(x+dx/m),B[1]+h*(y+dy/m),B[2]+h*(z+dz/m));
    for(let d=0;d<3;d++){
      if((F[ix]<0)===(F[ix+D[d]]<0))continue;
      let u=D[(d+1)%3],v=D[(d+2)%3],a=I[ix],b=I[ix-u],c=I[ix-u-v],e=I[ix-v];
      if(F[ix]<0)indices.push(a,b,c,a,c,e);else indices.push(a,e,c,a,c,b)
    }
 }
 // Relax the contour, leaving small ridges of scapula and the tendons intact.
 const pack=new Float32Array(P.length),degree=new Uint16Array(P.length/3);
 for(let j=0;j<3;j++){
   pack.fill(0);degree.fill(0);
   for(let i=0;i<indices.length;i++){
     const a=indices[i],b=indices[i%3===2?i-2:i+1];degree[a]++;
     for(let l=0;l<3;l++)pack[a*3+l]+=P[b*3+l]
   }
   for(let i=0;i<P.length;i++)if(degree[floor(i/3)])P[i]=lerp(P[i],pack[i]/degree[floor(i/3)],.49)
 }
 const skinIndex=[],skinWeight=[],color=[];
 for(let i=0;i<P.length;i+=3){
   const x=P[i],y=P[i+1],z=P[i+2];
   const w=ss(1.685,2.336,y+.233*(z-.51))*ss(-.036,.41,z);
   const t=z+.136*sin(y*4.3+z*3.67)+.044*sin(10.2*y+2.17*z)+.108*x*x;
   P[i]*=1+.017*cos(y*33-z*14)*ss(.893,1.563,y)*ss(2.84,1.98,y)+.013*sin(y*43+z*33)*ss(1.471,.846,y);
   let c=C(0xc4925e).lerp(C(0xfce4be),ss(1.651,1.153,y)).lerp(C(0xfff3de),max(w,ss(.93,.514,y)));
   color.push(...c.multiplyScalar(.92+.075*sin(t*7)).toArray());
   skinIndex.push(0,1,0,0);skinWeight.push(1-w,w,0,0)
 }
 const geo=new T.BufferGeometry();geo.setIndex(indices);
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(skinIndex,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(skinWeight,4));geo.computeVertexNormals();
 const equine=new T.MeshStandardMaterial({roughness:.754,vertexColors:true});
 equine.customProgramCacheKey=()=>'lushu velvet';
 equine.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 origin;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n origin=position;');
   shader.fragmentShader='varying vec3 origin;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec3 p=origin;
     float u=p.y,v=p.z;
     float bridal=smoothstep(1.78,2.38,u)*smoothstep(.21,.71,v);
     float back=v+.154*sin(3.9*u+2.7*v+.51)+.042*sin(8.7*u+2.7*v)+.11*p.x*p.x;
     float neck=.69*v-.721*u+.031*sin(12.*v-5.*u)+.153*p.x;
     float stripe=back;
     float a=28.71*stripe+1.72*sin(11.64*stripe)+.11*sin(71.*v+87.*u)+.075*sin(133.*v+31.*u);
     float edge=sin(a)+.267*sin(2.683*a+.177)+.18*cos(23.*u-5.3*v);
     float band=smoothstep(.11,.38,edge-.54+.377*cos(2.*v+7.*u));
     float curl=sin(37.*neck+1.3*sin(16.*neck)+.23*sin(48.*v));
     band=mix(band,smoothstep(.53,.94,curl)*smoothstep(.024,.641,abs(p.x)*3.),bridal);
     float stripeFade=smoothstep(.759,1.26,u+.214*sin(7.7*v))*(1.-smoothstep(2.29,2.89,u));
     float hair=sin(p.x*782.+v*841.+u*233.+3.*sin(u*118.+v*91.));
     float coarse=cos(126.*p.x+300.*v+57.*u+4.*sin(23.*u+41.*v));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.019,.016),.937*band*stripeFade);
     vec3 up=normalize(vec3(viewMatrix[1]));
     float top=dot(normal,up);
     float fold=smoothstep(.08,.35,abs(p.x))*.39+.61;
     float belly=1.-.293*smoothstep(.14,.74,-top)*smoothstep(.8,1.32,p.y);
     float girth=abs(u-1.91+.178*(v-.818));
     float occlusion=1.-.395*exp(-10.7*girth)*smoothstep(.54,.943,v);
     float veins=sin(73.*u+163.*p.x+sin(52.*v-15.*u)+1.34*cos(95.*u+37.*v));
     float fringe=sin(239.*u+163.*v+8.2*veins+1.39*hair);
     diffuseColor.rgb*=belly*occlusion*mix(.79,1.,fold)*(.952+.093*hair+.062*coarse+.058*fringe);
     normal=normalize(normal+vec3(.029*veins,.042*hair,.036*fringe));
     float key=max(0.,dot(normal,mat3(viewMatrix)*normalize(vec3(-.792,.74,.31))));
     totalEmissiveRadiance+=diffuseColor.rgb*vec3(.81,.532,.297)*pow(key,3.);
     float edgeLight=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
     totalEmissiveRadiance+=vec3(1.,.648,.324)*(.008+edgeLight*.698);
   `)
 };
 const m=new T.SkinnedMesh(geo,equine),fixed=new T.Bone(),joint=new T.Bone();
 m.add(fixed);fixed.add(joint);joint.position.copy(throat.position);
 m.bind(new T.Skeleton([fixed,joint]));m.frustumCulled=false;root.add(m);
 m.castShadow=m.receiveShadow=true;
 return joint
}
// Wind-combed locks with a solid tapered core and finer satin ribbons. The
// free ends oscillate with phase delay proportional to arc length.
function riverHair(parent,type,socket=0){
 const hair=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.57,vertexColors:true});
 hair.customProgramCacheKey=()=>'river-hair'+type;
 hair.onBeforeCompile=shader=>{
    shader.uniforms.riverTime=skyTime;
    shader.vertexShader='uniform float riverTime; varying vec2 brush;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      brush=uv;
      float wave=riverTime*1.685+position.z*3.811-position.y*2.864;
      transformed+=uv.y*uv.y*vec3(.076*sin(wave*.74),.074*sin(wave)+.026*cos(2.12*wave),.034*sin(wave+.42))*${type===2?'0.083':'1.'};`);
    shader.fragmentShader='varying vec2 brush;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      float edge=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
      float strand=sin(brush.x*231.+1.137*sin(13.*brush.y));
      diffuseColor.rgb*=.83+.142*strand+.161*cos(82.*brush.x+3.*brush.y);
      totalEmissiveRadiance+=diffuseColor.rgb*(.041+.436*edge+.032*brush.y)+vec3(1.,.57,.31)*edge*.127;
      roughnessFactor=.511+.173*strand;
    `)
 };
 const pos=[],uv=[],idx=[],color=[],mane=type===0,short=type===2;
 const locks=short?16:mane?61:66;
 for(let j=0;j<locks;j++){
    let layer=rand(),side=j%2?1:-1,d=ran(.061,.343),phase=ran(0,TAU),f=j/locks,
      width=short?.031:ran(.034,.102),span=mane?ran(.911,2.241):ran(2.411,4.961);
    const roots=short?0:1;
    const hue=C(choose(short?[0xdbc9ae,0xffefd4,0xf3e8d6]:mane?[0xffdfaf,0xffead2,0xc6ac9b,0xf2ded3,0xe1d2c8,0xe3b788,0xfdf7f5]:[0xa80c12,0xce2015,0xef3011,0x770d1b,0xfb4921,0xae1220,0x891821]));
    const drift=ran(-.29,.3);
    const path=t=>{
      const wave=sin(t*9.761+phase*.73);
      if(short)return [sin(phase)*(.078+.067*t),.491-.493*t+.022*wave,cos(phase)*.077-.231*t*t+.042*sin(t*7+phase)];
      if(mane){
        let h=1.236-f*.717,z=.694-.799*f;
        return [side*(.066+(.148+.186*layer)*sin(2.27*t)+.092*t*wave),h+(.114+.173*layer)*sin(PI*t*2.15)-(.176+.282*f)*t+.189*wave*t+1.267*t*drift,z-span*t*(.764+.414*f)]
      }
      return [d*sin(phase)*(.38+1.19*t)+.212*sin(4.61*t+.558*phase),.366*sin(PI*t*2.783+phase*.378)-.222*t+.162*sin(12.13*t+phase)*t+2.36*drift*t+.381*cos(phase)*t,-t*span]
    };
    const steps=short?13:low?19:32;
    for(let k=0;k<(short?12:low?9:26);k++){
       const x=ran(-1,1),y=ran(-1,1),a=ran(0,TAU),fly=k>1&&rand()>.81;
       const radius=k===0?width:k<=2?width*.284:ran(.0011,.0061),l=k===0?1:ran(.912,fly?1.283:1.101);
       const n=k===0?8:2,col=hue.clone().multiplyScalar(k?ran(.61,1.411):.837);
       for(let i=0;i<=steps;i++){
         const t=i/steps,[X,Y,Z]=path(t*l),w=radius*pow(1.00001-t,.656)*(short?1:.881+.31*sin(5*t));
         const off=k?width*(fly?3.13:1.08)*(.346+.88*sin(2.42*t)):0;
         const id=pos.length/3;
         for(let m=0;m<n;m++){
           let u=m/n,A=u*TAU+a+.876*sin(3.86*t+j)+t*1.54;
           pos.push(X+off*(x+.291*sin(t*11+a))+cos(A)*w,Y+off*(y+.31*cos(t*13+a))+sin(A)*w,Z+(short?cos(A)*w:0));
           uv.push(k===0?u:m,t);let s=.649+.452*t+.211*abs(cos(A));
           color.push(col.r*s,col.g*s,col.b*s);
           if(i>0&&(m===0||n>2)){
             const p=id+m,b=id+(m+1)%n;idx.push(p-n,p,b-n,b-n,p,b)
           }
         }
       }
    }
 }
 const g=new T.BufferGeometry();g.setIndex(idx);
 for(let [k,data,n]of [['position',pos,3],['color',color,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(data,n));
 g.computeVertexNormals();const o=obj(parent,g,hair);o.castShadow=false;return o
}

function adornLushu(root,throat,skull,crest,poll){
 const metal=grp(root),ornaments=grp(crest),strands=[],tassels=[];
 const gold=0xffcb60,bronze=0xb37023,foxtail=0xd73311,turquoise=0x126470;
 const edge=(a,h=0,d=0)=>{
    const c=cos(a),s=sin(a);
    return [(.427+d-.069*h)*s,1.989+h-.174*c,.666+(.576+d)*c+.196*h]
 };
 const g=grid(132,13,(u,v)=>edge(TAU*u,(v-.5)*.161,.009*sin(v*PI)));
 obj(metal,g,turquoise);
 function setting(parent,x,y,z,s){
    const pin=grp(parent,x,y,z);pin.scale.setScalar(s);
    for(const [r,w] of [[.073,.008],[.103,.006],[.135,.004]])ring(pin,gold,0,0,.014,r,w,false,27);
    for(let j=0;j<12;j++){
      let a=j*TAU/12,r=j%2?.143:.176;
      tube(pin,j%2?gold:bronze,[[.06*cos(a),.06*sin(a),.034,.006],[.105*cos(a+.248),.105*sin(a+.248),.028,.011],[r*cos(a),r*sin(a),.024,.008],[.105*cos(a-.248),.105*sin(a-.248),.026,.008],[.082*cos(a),.082*sin(a),.028,.004]],5,10);
      ball(pin,j%3?gold:0x55b7bb,r*cos(a),r*sin(a),.03,.014,.014,.016,loRound)
    }
    ball(pin,0x29a092,0,0,.038,.067,.068,.037);
    return pin
 }
 function chain(p,at,count,r,colors){
   for(let j=0;j<=count;j++){
     const a=at(j/count),w=r*(1+.14*cos(j*1.67));
     ball(p,colors[j%colors.length],...a,w,w,w,loRound);
     if(j>0)pole(p,bronze,at((j-1)/count),a,.0032,.0032,4)
   }
 }
 for(const h of [-.084,.081,-.063,.059]){
   tube(metal,gold,Array.from({length:81},(_,j)=>[...edge(TAU*j/80,h,.009),abs(h)>.07?.011:.005]),7,116)
 }
 for(let j=0;j<34;j++){
   let a=j*TAU/34;
   const curve=Array.from({length:14},(_,k)=>{
      const f=k/13;return [...edge(a+.084*f+.036*sin(f*TAU),.036*cos(f*TAU),.018),.005]
   });
   tube(metal,0xc68e40,curve,5,17);
   const p=edge(a,.007,.017);
   ball(metal,j%2?0x0ba6a7:gold,...p,.013,.018,.012,loRound)
 }
 setting(metal,0,1.81,1.259,.981);
 // Carved jade bi, smooth turned inner lip and engraved wire curls.
 const bi=grp(metal,0,1.449,1.231);bi.rotation.x=-.117;
 const profile=[[.042,-.018],[.044,-.031],[.128,-.035],[.147,-.018],[.15,.004],[.141,.023],[.127,.036],[.06,.032],[.043,.021],[.042,-.018]];
 obj(bi,grid(70,9,(u,v)=>{let [r,h]=profile[Math.round(9*v)];return [r*cos(TAU*u),r*sin(TAU*u),h]}),0x9cccc0);
 ring(bi,gold,0,0,.036,.046,.005);ring(bi,bronze,0,0,0,.15,.006);
 for(let k=0;k<10;k++){
    let a=k*TAU/10;
    tube(bi,0xc2b37a,Array.from({length:17},(_,j)=>{
       let t=j/16,u=a+t*6.8,r=.036*(1-.711*t);
       return [.094*cos(a)+r*sin(u),.094*sin(a)+r*cos(u),.036,.0034]
    }),4,16)
 }
 for(let s of [-1,1]){
   let pin=setting(metal,...edge(s*1.239,0,.017),.722);pin.rotation.y=s*1.293;
   chain(metal,t=>[.042*s,1.69-.111*t,1.256],5,.015,[gold,0x40b8ac]);
   for(let j=0;j<3;j++){
     const dx=.086+j*.058;
     const path=t=>edge(s*(.16+1.079*t),-.067-dx*sin(PI*t),.02+.054*sin(t*PI));
     chain(metal,path,24+j*3,.012,j===0?[gold,0xffead2,0xe5f3cf]:j===1?[bronze,0xffcc76,0x1a7a7f]:[gold,0xaa1e0c,0xe54222])
   }
   for(const [a,d] of [[.39,.631],[1.299,.33],[1.71,.656]]){
      const [x,y,z]=edge(a*s,-.02,.034);
      chain(metal,t=>[x+s*.103*t,y-d*t,z+.07*t],Math.ceil(d/.042),.021,[gold,bronze,0x109096,0xf5eba1,0xbd3816]);
      let q=grp(root,x+s*.103,y-d,z+.07);tassels.push(q);
      for(let j=0;j<24;j++){
         const c=j*2.4,h=.163+.094*rand();
         tube(q,j%3?0xbd2016:0xf84a18,[[.011*cos(c),.01,.011*sin(c),.009],[.022*cos(c),-.089,.022*sin(c),.009],[.066*cos(c)+.026*s,-h,.042*sin(c),.002]],5,6)
      }
      for(let r=0;r<4;r++)ring(q,r===2?turquoise:gold,0,-.023*r,0,.029,.009,true,14);
      merge(q)
   }
   // Temple chains and garnet drops under the swept crest.
   chain(ornaments,t=>[s*(.155+.091*sin(2.187*t)),.17-.416*t,.104-.172*t],22,.011,[gold,0xc7ede3,0x328f8a]);
   chain(ornaments,t=>[s*(.189+.078*t),.18-.353*t,.008-.304*t],18,.016,[gold,0x176967,0xeec486]);
   let pendant=setting(ornaments,.203*s,.166,.083,.452);pendant.rotation.y=s*1.118;
   for(let j=0;j<3;j++)tube(ornaments,j===0?0x095264:gold,Array.from({length:23},(_,i)=>{
     let t=i/22;return [.197*s*t,.114+.067*t-.034*cos(PI*t)+.012*j,.301-.216*t*t,.012-j*.003]
   }),7,26);
   for(let j=0;j<6;j++){
     const t=(j+.2)/6,x=s*(.246+.416*t),y=.48+.428*t,z=-.301-.849*t;
     tube(ornaments,gold,[[x,y,z,.01],[x+s*.116,y+.037,z-.092,.012],[x+s*.145,y+.126,z-.19,.005],[x+s*.234,y+.277,z-.198,.0005]],6,14);
     if(j%2===1)chain(ornaments,u=>[x,y-.146*u,z],10,.006,[gold,0x38b6ab])
   }
 }
 setting(ornaments,0,.1,.294,.391);
 const gilt=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.582,roughness:.27});
 gilt.customProgramCacheKey=()=>'ornate enamel';
 gilt.onBeforeCompile=sh=>sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
   float sheen=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
   outgoingLight+=diffuseColor.rgb*(.213+.649*sheen);
   outgoingLight+=vec3(1.,.74,.37)*pow(max(0.,dot(normal,normalize(vec3(-.62,.74,.19)))),18.)*.591;
   #include <opaque_fragment>`);
 merge(crest);merge(metal);for(let p of [metal,crest])for(let o of p.children)if(o.isMesh&&!o.material.isMeshBasicMaterial)o.material=gilt;
 const frontal=grp(poll);frontal.add(crest);frontal.scale.set(1.086,1.186,1.173);
 return tassels
}

// The valley is streamed once. Its coordinates stay local to the lake so
// one metre in the animal's silhouette is one metre on the far shore, too.
const craneFlight=[];
function landscapeVale(){
 const waterSilk=cascades.clone();waterSilk.uniforms=cascades.uniforms;
 waterSilk.fragmentShader=waterSilk.fragmentShader.replace('(.324+.5*b)*e','(.126+.328*b)*e*(.319+.565*run)*(.56+.27*sin(45.*vv.x+11.*a+7.*b)+.12*sin(93.*vv.x+6.*run))');
 const monument=grp(spiritVale),copse=grp(spiritVale),foliage=[],brush=[],talus=[],sedges=[],maples=[];
 const pinehues=[0x536337,0x796d37,0x52603a,0x213e34,0x305444,0x465534,0x384734];
 const spray=(x,y,z,w,h,color)=>{
   foliage.push([x,y,z,w*.617,h*.596,w*.553,color,ran(-.2,.2),rand()*PI,ran(-.14,.16)]);
   for(let l=0;l<6;l++){
     const a=l*2.41;
     brush.push([x+.49*w*cos(a),y+ran(-.36,.53)*h,z+.424*w*sin(a),1.212*w,1.652*w,1.216*w,color,-2.012,a,ran(-.62,.62)])
   }
 };
 function incense(x,y,z,h,n){
   const a=ran(0,TAU),c=cos(a),s=sin(a);
   const point=(d,t,j,k,r)=>[x+h*(c*d+cos(j)*k),y+h*t,z+h*(s*d+sin(j)*k),h*r];
   const b=t=>t*.229+.052*sin(9*t);
   tube(copse,0x74504a,[[0,-.148,.077],[.25,.25,.046],[.57,.64,.033],[.91,.89,.018],[1,.98,.004]].map(([t,v,r])=>point(b(t),v,0,0,r)),9,14);
   for(let i=0;i<n;i++){
     let f=i/n,t=.356+.534*f,k=i*2.401+a,r=(.558-f*.272)*ran(.56,1.063);
     const [X,Y,Z]=point(b(t),t+.11,k,r,0);
     tube(copse,0x74504a,[point(b(t),t-.033,0,0,.02),point(b(t),t+.065,k,r*.41,.014),point(b(t),t+.042,k,r*.756,.011),[X,Y,Z,.003*h]],6,7);
     let color=choose(pinehues),w=h*(.183-.079*f);
     spray(X,Y,Z,w,w*.438,color);
     for(let q=0;q<3;q++)spray(X+.728*w*cos(q*2.4),Y+ran(-.24,.24)*w,Z+.72*w*sin(q*2.4),w*.571,w*.28,q===0?0x68723d:color)
   }
 }
 const mist=(x,y,z,w,h,c=0xf8f3dc,opacity=.196)=>{
   let o=new T.Sprite(new T.SpriteMaterial({map:mistTex,color:c,opacity,depthWrite:false,transparent:true,fog:true}));
   o.position.set(x,y,z);o.scale.set(w,h,1);spiritVale.add(o)
 };
 for(const [x,z,r,h,f] of [[-50,-12,11,54,1],[-43,-28,10,50,0],[-62,-46,14,73,0],[-40,-18,8,27,1],[-50,5,7,23,0],[-71,12,16,74,0],[74,-43,14,67,1],[73,-23,11,59,0],[77,-18,11,47,0],[75,-6,9,27,0],[-17,-77,19,43,1],[23,-76,14,37,0],[-119,44,18,62,0],[110,46,11,52,0],[0,128,20,61,1]]){
   for(let i=0;i<7;i++){
     const a=i*2.41,q=(i?ran(.7,1.32):0)*r,X=x+cos(a)*q,Z=z+sin(a)*q,H=h*(i?ran(.179,.837):1),R=r*(i?ran(.344,.762):1);
     let P=ran(.523,.84);
     pillar(monument,choose([0x635f55,0x777765,0x727064,0x4d514b,0x67645f]),X,H*.446-1.23,Z,R,H*1.12,P,0);
     for(let j=0;j<13;j++){
        let b=j*2.4,d=ran(.131,.931)*R*P,w=ran(1.34,3.683);
        const xx=X+cos(b)*d,zz=Z+sin(b)*d,yy=H-.869-.011*H;
        if(j===0&&i<5)incense(xx,yy-1.71,zz,ran(4.31,8.189),5);
        spray(xx,yy,zz,w,w*1.055,choose(pinehues))
     }
   }
   if(f){
     // Rounded rock lip extends behind the full width of the source.
     const shelf=z+r*1.288;
     pillar(monument,0x575b50,x,h*.356-1,shelf-5.76,6.46,h*.941,.88,0);
     for(let m=-6;m<=6;m++){
       const y=h*.813+.417*sin(m*4.1),X=x+m*.889;
       peb(monument,0x51524b,X,y-3.36,shelf-3.91,3.483,4.826,4.318);
       peb(monument,0x585747,X,y,shelf-.963,2.06,1.217+.356*sin(2*m),1.721);
       if(m%3===1)incense(X,y,shelf-1.27,3.91,5);
       spray(X,y+.47,shelf-.81,1.81,1.178,0x4b5b31)
     }
     for(let j=-3;j<=3;j++){
       const X=x+j*.91,Z=z+1.288*r+.27*sin(2*j);
       const height=h*.817+ran(-.457,.71),span=ran(1.61,3.6);
       const curtain=grid(18,47,(u,v)=>{
         const edge=sin(u*22.73+j*6.31),k=sin(PI*v);
         return [(u-.5)*span*(.66+.34*v)+.183*edge+.63*k*sin(8.1*v+j)+1.91*v*v+.181*sin(17*v+24*u+j),
           -.854*h*v-.372*sin(11*u)*k,
           -2.14+5.164*(1.-exp(-13.*v))+.173*sin(27*u+4*v)+.61*k*sin(j*16+v*4.5)]
       },false);
       const fall=obj(spiritVale,curtain,waterSilk,X,height,Z);fall.castShadow=false;fall.renderOrder=2;
       mist(X,1.3,Z+3,13,7,0xe6f4f8,.41)
     }
   }
   mist(x,.253*h,z+7,46,16,0xc2dde8,.41);
   for(let j=0;j<24;j++){
      let a=TAU*j/24,v=.215+.484*((j*.618)%1),u=x+r*.874*cos(a),w=z+r*.806*sin(a);
      let y=h*v,sz=ran(1.24,3.078);
      peb(monument,0x58634a,u,y-.74,w,sz*1.21,sz*1.62,sz*1.43);
      for(let k=0;k<7;k++)spray(u+cos(k*2.4)*sz,y+sin(k*2.4)*.93+sz*.722,w+sin(k*2.4)*sz,sz*.893,sz*.741,choose(pinehues));
      if(j%6===0)incense(u,y,w,sz*2.29,4)
   }
 }
 for(let i=0;i<310;i++){
   let a=i*2.4,r=ran(45,86),x=r*cos(a),z=r*sin(a);
   if(z>13||hypot(x+32,z-19)<10)continue;
   let h=ran(1.06,4.459);
   if(x>27&&z>0&&z<19)continue;
   spray(x,bankRise(x,z)+h*.561,z,h*.891,h,choose(pinehues));
   if(i%7===0)incense(x,bankRise(x,z),z,ran(4.221,12.561),6);
 }
 for(let j=0;j<36;j++){
    let a=TAU*j/36,x=40*cos(a),z=38*sin(a);
    if(z<17)mist(x,1.43+sin(a*9),z,29,ran(3.4,7.8),0xfffaef,.384)
 }
 // A timber pavilion with two swept tiled roofs, flared ridge ends, lattice
 // rails, brackets, stone steps and a finial. The lower deck sits on piles.
 const tx=-29.4,tz=20,ty=1.517,pav=grp(monument,tx,ty,tz);
 const sienna=0x8b3921,bro=0xc6883a,ink=0x293539;
 for(let j=0;j<4;j++)cyl(pav,0x887a68,0,-.456+j*.143,0,3.97-j*.129,.174,3.94-j*.127,8);
 for(let k=0;k<8;k++){
   let b=TAU*k/8,p=grp(pav);p.rotation.y=b;
   cyl(p,sienna,0,1.5,2.816,.114,3.258,.094,14);
   for(let y of [.054,.253,2.546,2.791,3.013])cyl(p,bro,0,y,2.816,.158,.098,.144,16);
   for(let u of [-1,1])tube(p,sienna,[[0,2.624,2.812,.079],[u*.42,2.957,2.714,.068],[u*.951,3.041,2.413,.033]],7,9);
   if(k%4!==0){
     const rib=grp(pav);rib.rotation.y=b+PI/8;
     for(let y of [.214,.71,2.965])box(rib,sienna,0,y,2.603,2.16,.084,.117);
     for(let j=0;j<8;j++)box(rib,0x824028,-.958+j*.267,.454,2.603,.052,.5,.065);
   }
   for(const [y,r,h]of [[3.07,4.31,1.847],[4.391,2.367,1.477]]){
     const roof=(t,v)=>{
       const a=b+PI/8,rad=r*(1.-.998*v),edge=(t-.5)*.76537;
       return [(sin(a)*.924+edge*cos(a))*rad,y+h*(.289*v+.711*v*v)+.418*(1.-v)*pow(abs(t*2-1),4),(cos(a)*.924-edge*sin(a))*rad]
     };
     obj(pav,grid(18,9,roof,false),ink);
     for(let j=0;j<=12;j++)tube(pav,j?0x405454:bro,Array.from({length:8},(_,i)=>[...roof(j/12,i/7),j?.026:.084]),6,9);
     tube(pav,sienna,Array.from({length:11},(_,i)=>[...roof(i/10,0),.081]),7,12)
   }
   if(k%2===1){
     pole(p,bro,[0,3.312,3.73],[0,2.949,3.73],.013);ball(p,lit(0xffd98b),0,2.716,3.73,.146,.289,.146);
     glow(spiritVale,tx+3.73*sin(b),ty+2.716,tz+3.73*cos(b),1.629,0xff922c,.775)
   }
 }
 for(let j=0;j<5;j++)ball(pav,bro,0,5.92+.148*j,0,.168-.029*j,.144,.168-.029*j);
 for(let i=0;i<137;i++){
    let x=tx+ran(-10,10),z=tz+ran(-4.7,4.9),h=ran(.591,1.51);
    talus.push([x,.03-.0014*(x-tx)**2,z,ran(1.183,2.73),h,h*1.483,choose([0x54483f,0x8c744f,0x364534]),-.31,i*2.4,.115*sin(i)])
 }
 for(let [x,z,h]of [[-36.5,14,10],[-44,17,18],[-40,13,7],[-35,17,5],[46,3,6],[45,1,9]])incense(x,0,z,h,10);
 for(let [x,z,r]of [[-23,22,1],[-21.43,21,.73]]){
  const deer=animals.find(a=>a.i===3).root.clone();spiritVale.add(deer);
  deer.position.set(x,1.186,z);deer.scale.setScalar(r);deer.rotation.y=1.43
 }
 // Foreground breaks up the curving bank.
 for(let i=0;i<1497;i++){
   let a=ran(0,TAU),d=ran(53,63)+2*sin(12*a),x=cos(a)*d,z=sin(a)*d;
   if(abs(x)<3&&z>0)continue;
   let r=ran(.051,.582),y=bankRise(x,z);
   if(y<-.419)continue;
   talus.push([x,y-r*.279,z,1.374*r,r,r,choose([0x52483b,0x77695b,0x302e29,0x9a937e]),ran(-.46,.49),a,.28]);
   if(i%3===0)for(let k=0;k<11;k++)sedges.push([x,y-.076,z,.186,ran(.466,1.08),.86,choose([0x71833d,0xa1853f,0xb19961]),-.32,k*2.41,ran(-.316,.367)])
 }
 for(let s of [-1,1]){
   const X=s*(s===1?8.511:9.981),Z=55.123;
   incense(X,bankRise(X,Z)-.77,Z,5.21,7);
   for(let i=0;i<18;i++){
      let x=X-s*ran(1.498,4.49),y=ran(1.083,1.863),z=Z+ran(-1.317,.131);
      tube(copse,0x74504a,[[X,.23,Z,.106],[x+.44*s,y*.77,z+.11,.032],[x,y,z,.001]],7,12);
      for(let k=0;k<27;k++){
        let d=ran(.089,.221);
        maples.push([x+ran(-.642,.643),y+ran(-.137,.18),z+ran(-.56,.56),d,d,d,choose(s>0?[0xce3307,0xd4610d,0xf99b24]:[0xda9606,0x947536,0x888236]),-.8,k,ran(-1.06,.69)])
      }
   }
 }
 stamp(grid(28,2,(u,v)=>{let a=TAU*u,r=(.59+.41*cos(7*a))*v;return [sin(a)*r,.42*v*r,cos(a)*r]},true,true),leafM,maples,false,true,spiritVale);
 stamp(leafGeo,leafM,sedges,false,true,spiritVale);
 stamp(wornBoulder(1,false),rockMat,talus,true,true,spiritVale);
 // Split the basin into small cells so the opposite valley isn't drawn in every view.
 const divide=(geometry,mat,data,cell)=>{
    const chunks=new Map();
    for(const p of data){
       const key=floor(p[0]/cell)+'/'+floor(p[2]/cell);
       if(!chunks.has(key))chunks.set(key,[]);
       chunks.get(key).push(p)
    }
    for(const list of chunks.values())stamp(geometry,mat,list,false,true,spiritVale)
 };
 const willowPad=grid(13,8,(u,v)=>{
   const a=TAU*u,k=sin(PI*v)*(.726+.144*cos(6*a+v)+.113*sin(9*a+9*v)+.118*cos(3*a+v));
   return [k*cos(a),-.44*cos(PI*v)+.21*sin(v*8+4*a)*k,k*sin(a)]
 },true,true);
 divide(willowPad,canopyMat,foliage,48);
 divide(frond,canopySpray,brush,48);
 for(let side of [-1,1])for(let j=0;j<26;j++){
    const x=side*(1.78+rand()*5.17),z=54+rand()*2.477,r=ran(.096,.286);
    peb(monument,choose([0x544732,0x635b49,0x927955]),x,.06+.044*j/26,z,1.496*r,r,.9*r)
 }
 merge(copse,true);merge(monument,true);
 flockOfCranes()
}
function flockOfCranes(){
 const shell=0xfffbf2,carbon=0x201f27;
 for(let i=0;i<7;i++){
  const bird=grp(spiritVale),body=grp(bird),fans=[];
  sectionSurface(body,[[-.637,.037,.004,.005],[-.321,.018,.13,.104],[-.072,0,.174,.186],[.311,0,.131,.123],[.423,.018,.037,.061]],'z',(x,y,z)=>C(z<-.342?carbon:shell),16,17);
  tube(body,shell,[[0,.021,.296,.113],[0,.053,.44,.074],[0,.069,.714,.038],[0,.17,.971,.052]],10,18);
  ball(body,shell,0,.187,.999,.071,.082,.135);
  ball(body,0xbc2423,0,.237,.975,.056,.046,.099);
  pole(body,0x826548,[0,.192,1.069],[0,.173,1.379],.036,.002);
  for(let s of [-1,1]){
    tube(body,carbon,[[.069*s,-.13,.021,.024],[.069*s,-.181,-.221,.019],[.085*s,-.127,-1.057,.005]],6,8);
    const wing=grp(bird,.086*s,.036,.048);fans.push(wing);wing.scale.x=s;
    obj(wing,grid(12,16,(u,v)=>[v*1.241,.087*sin(u*PI)+.16*sin(v*PI*1.32),.283-.513*u-.089*v],false),shell);
    for(let j=0;j<19;j++){
      let d=j/18;
      obj(wing,grid(4,9,(u,v)=>[.038+1.166*d+v*.436*d*d+(u-.5)*.194*pow(sin(v*PI),.514),.162*sin(d*PI*1.32)-.142*v*v+.043*sin(PI*u),.017+.182*d-(.615+.237*sin(d*PI))*v+.129*sin(v*PI*.89)],false),j>11?carbon:shell)
    }
    merge(wing)
  }
  merge(body);bird.scale.setScalar(1.274+.218*sin(i*2.04));craneFlight.push({bird,fans})
 }
}
function soar(t,call){
 for(const [j,{bird,fans}] of craneFlight.entries()){
   const a=t*.088+[-1.027,-.952,.611,.714,.824,1.106,-1.249][j],r=38+4*sin(j*27),h=35+6.579*cos(j*.791);
   bird.position.set(r*sin(a)+call*5, h+4.51*sin(.33*t+2.461*j)+call*(1+j*.83), -.296*r*cos(a)+6.1*sin(j*4.31)+13);
   bird.rotation.set(.1*sin(t*.471+j),PI*.5-a,.067*sin(.891*t+2*j));
   for(let i=0;i<2;i++)fans[i].rotation.z=(i?1:-1)*(.119+.77*sin(t*3.84+j*4.21)*(.53+.47*sin(t*.51+j)))
 }
}

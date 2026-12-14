 function words(c,w,h){
   c.save();c.textAlign='center';c.textBaseline='middle';
   const mobile=w<h,unit=min(h/930,w/1320);
   function veil(color,a){
     if(a<=.001)return;
     c.globalAlpha=a;c.fillStyle=color;c.fillRect(0,0,w,h);c.globalAlpha=1
   }
   // Short eyelid cuts only at changes of location. Holds stay completely live in the game canvas.
   let left=cuts[index+1]-clock;
   if(clock-flashAt<.235)veil('#fffbea',.158*(1-ss(0,.235,clock-flashAt)));
   const ink='#061d2a',pale='#fff4d7',ochre='#ffd881';
   if([2,4,8,10,13,15].includes(index)){
     veil(index===8||index===10?'#fffaeb':ink,1-ss(0,index===8?.72:.368,local))
   }
   if([1,3,7,9,12,14].includes(index))veil(index===7||index===9?'#fffaeb':ink,1-ss(0,.34,left));
   if(!index)veil(ink,1-ss(0,.72,clock));
   if(index===15)veil(ink,.93*ss(7.67,10.69,local));
   function type(str,x,y,px,alpha,family='Georgia',color=pale,weight=500,gap=0){
     if(alpha<=0)return;
     c.font=weight+' '+px+'px "'+family+'","Noto Serif SC","Microsoft YaHei",serif';
     c.globalAlpha=alpha;c.fillStyle=color;c.letterSpacing=gap+'px';
     c.shadowBlur=px*.239;c.shadowColor='#001622';c.shadowOffsetY=px*.056;
     c.lineWidth=px*.063;c.lineJoin='round';c.strokeStyle='#0918259d';c.strokeText(str,x,y,w*.91);c.fillText(str,x,y,w*.91);
     c.shadowBlur=c.shadowOffsetY=0;c.globalAlpha=1
   }
   for(const [a,b,str] of cap){
     if(clock<a||clock>b)continue;
     const fade=ss(a,a+.25,clock)*ss(b,b-.27,clock);
     const y=h*(mobile?.725:(hold?.766:.882)),size=mobile?w/22:h*.042;
     const grd=c.createLinearGradient(0,y-size*2.4,0,y+size*2.7);
     grd.addColorStop(0,'#00101f00');grd.addColorStop(.53,'#05182656');grd.addColorStop(1,'#04193100');
     c.globalAlpha=fade;c.fillStyle=grd;c.fillRect(0,y-2.4*size,w,5.1*size);c.globalAlpha=1;
     let parts=[str];
     if((mobile && str.length>32)||str.length>55){
       const spaces=Array.from(str.matchAll(/ /g),m=>m.index);
       const at=spaces.sort((a,b)=>Math.abs(a-str.length/2)-Math.abs(b-str.length/2))[0];
       if(at)parts=[str.slice(0,at),str.slice(at+1)]
     }
     parts.forEach((line,j)=>type(line,w*.5,y+size*((1-fade)*.18+(j-(parts.length-1)*.5)*1.24),size,fade,'Segoe UI','#fff8e7',635,.005*size));
   }
   if(clock>165.6){
     const a=ss(165.68,166.74,clock),f=ss(170,169.39,clock);
     type('Taking Little Whale Home',w*.505,h*.467,84*unit,a*f,'Georgia',pale,520,1*unit);
     type('Protect wildlife and the places they call home.',w*.502,h*.592,27*unit,a*f,'Segoe UI',ochre,620,1*unit);
     if(clock>169.4)veil(ink,1-f)
   }
   c.restore()
 }

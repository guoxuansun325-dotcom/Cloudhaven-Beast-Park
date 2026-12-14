// A small, subject-centred print of the latest photo at each stop. Separate keys keep progress saves cheap.
const negatives=[0,1,2].map(i=>{
 try{let v=localStorage.getItem(saveKey+'.print.'+i);if(!fixed&&v?.startsWith('data:image/webp;base64,'))return v}catch{}
 return null
});
function fillFrame(c,img,x,y,w,h,fx=.5,fy=.5){
 const scale=max(w/img.width,h/img.height),sw=w/scale,sh=h/scale;
 c.drawImage(img,cl(img.width*fx-sw*.5,0,img.width-sw),cl(img.height*fy-sh*.5,0,img.height-sh),sw,sh,x,y,w,h)
}
function rememberPrint(i,point){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 const w=canvas.width=i===1?1440:712,h=canvas.height=i===1?700:476;
 c.imageSmoothingQuality='high';
 fillFrame(c,screen,0,0,w,h,.5+point.x*.46,.5-point.y*.46);
 const v=canvas.toDataURL('image/webp',.91);if(!v.startsWith('data:image/'))return;
 negatives[i]=v;
 try{if(!fixed)localStorage.setItem(saveKey+'.print.'+i,v)}catch{}
}
async function printJourney(b){
 b.disabled=true;
 try{
 const images=await Promise.all(negatives.map(async(src,i)=>{
   const img=new Image();img.src=src||venuePhotos[i];
   try{await img.decode()}catch{img.src=venuePhotos[i];await img.decode()}
   return img
 }));
 const sheet=document.createElement('canvas'),c=sheet.getContext('2d');
 const W=sheet.width=1600,H=sheet.height=1984;
 const ink='#113f40',paper='#fff5da',red='#b04d29',gold='#dcb978',sung='Georgia,serif',sans='"Segoe UI",sans-serif';
 const write=(s,x,y,sz,col=ink,align='left',f=sung,bold=700)=>{
   c.textAlign=align;c.fillStyle=col;c.font=bold+' '+sz+'px '+f;c.fillText(s,x,y,x===0?182:x===80?670:545)
 };
 function rule(x,y,w,col,width=2){c.fillStyle=col;c.fillRect(x,y,w,width)}
 function circle(x,y,r,col,w){c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 c.fillStyle=paper;c.fillRect(0,0,W,H);c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(31,31,W-62,H-62);
 c.strokeStyle='#b69b65';c.lineWidth=1.5;c.strokeRect(42,42,W-84,H-84);
 write('Cloudhaven Isles',80,155,75);write('Cloudhaven Beast Park  /  Travel Postcard',84,218,30,red,'left',sans,500);
 write('C L O U D H A V E N   /   I S L E S',1318,128,28,ink,'right','Georgia');
 write('I S L A N D   P A S S A G E   •   0 1',1318,184,24,red,'right','Georgia');
 c.save();c.translate(1436,152);circle(0,0,75,ink,3);circle(0,0,68,ink,1);
 for(let i=0;i<8;i++){
    c.rotate(PI*.25);const l=i%2?58:33;
    c.beginPath();c.moveTo(-11,0);c.lineTo(0,-l);c.lineTo(11,0);c.fillStyle=i%2?ink:red;c.fill()
 }
 c.restore();rule(80,256,1440,ink,3);
 c.imageSmoothingQuality='high';
 for(const [i,x,y,w,h] of [[1,80,290,1440,700],[0,80,1020,705,476],[2,815,1020,705,476]]){
   fillFrame(c,images[i],x,y,w,h);
   const fade=c.createLinearGradient(0,y+h-170,0,y+h);fade.addColorStop(0,'#03192000');fade.addColorStop(1,'#051b20ee');c.fillStyle=fade;c.fillRect(x,y+h-170,w,170);
   write(frontier[i].name,x+35,y+h-42,42,paper);
   write(negatives[i]?'My photo':'Park view',x+w-32,y+h-43,23,paper,'right',sans,400)
 }
 rule(80,1535,1440,ink);
 for(let i=0;i<4;i++){
   let done=book.stamps.includes(i),col=done?[red,ink,'#3a5a7a','#9d592a'][i]:'#a79e85';
   c.save();c.translate(242+i*372,1695);c.rotate([-.09,.04,-.08,.076][i]);
   if(!done)c.setLineDash([10,9]);circle(0,0,118,col,4);c.setLineDash([]);
   circle(0,0,108,col,1.8);write('0'+(i+1),0,-45,33,col,'center','Georgia');
   write(postcards[i],0,13,25,col,'center');rule(-65,35,130,col,2);
   write(done?'✦  Visited  ✦':'Unvisited',0,72,24,col,'center',sans,500);c.restore()
 }
 rule(80,1856,1440,ink);
 const d=new Date(),pad=n=>String(n).padStart(2,'0');
 write([d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('  /  '),80,1913,29,ink,'left','Georgia');
 write('Stamps  '+book.stamps.length+' / 4   My photos  '+negatives.filter(Boolean).length+' / 3',1520,1913,27,ink,'right',sans,500);
 const a=document.createElement('a');a.href=sheet.toDataURL('image/jpeg',.95);a.download='Cloudhaven Isles-Travel Postcard.jpg';a.click();b.textContent='Save another copy ↓'
 }catch(e){console.warn(e);b.textContent='Try saving again'}finally{b.disabled=false}
}


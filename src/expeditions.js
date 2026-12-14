// Illustrated journeys lead to live encounters. The postcard uses real photographs.
const venuePhotos=/*TOURS*/;
function showExpeditions(el){
 label('title','今日奇观');label('subtitle','印章 '+book.stamps.length+'/4　·　照片 '+negatives.filter(Boolean).length+'/3');
 const stops=[
   ['金合欢云原','先举起一枝嫩叶，等长颈鹿靠近。鼻尖凑到跟前时，把枝叶递过去。','举起嫩枝'],
   ['鲸鸣天门','敲响低、高、中三个音，听鲸歌从石拱后传来。抬头看，幼鲸跟在最后。','奏响风铃'],
   ['暮色冰湾','站在雪坡旁，看企鹅从左边结队经过。跟着领队走到冰沿，留意第一朵水花。','观看归海'],
   ['云海航线','乘热气球环游群岛，俯瞰浮岛的岩柱和吊桥。飞经三座外岛，就能收下旅行印章。','乘热气球']
 ];
 el.innerHTML='<div class="tickets">'+stops.map(([dest,p,cta],i)=>
 '<button class="ticket" data-tour="'+i+'"><div class="plate" style="--painting:var(--view'+i+')"><em>'+['壹','贰','叁','肆'][i]+'</em><b>'+(spots[i]||'热气球环游')+'</b><span>'+dest+'</span></div><div class="ticketText"><p>'+p+'</p><div><small class="'+(book.stamps.includes(i)?'stamped':'')+'">'+(book.stamps.includes(i)?postcards[i]:'待盖章')+(negatives[i]?' · 已拍':'')+'</small><strong>'+cta+' ›</strong></div></div></button>').join('')+'</div><div class="souvenir"><p class="footnote">'+(touch?'轻点相机取景，再点「保存照片」。':'按 G 取景，C 拍照。')+'每站的新照片都会收进明信片。</p><button class="brush" id="printCard">保存旅行明信片</button></div>';
 $('printCard').onclick=e=>printJourney(e.currentTarget);
 el.querySelectorAll('[data-tour]').forEach(b=>b.onclick=()=>{
   const id=+b.dataset.tour;
   if(id===3){if(mode==='balloon')closeModal();else liftOff();return}
   visit(6+id);step(0);act(['safari','concert','parade'][id]);step(0);draw()
 })
}
function bridgeStart(n){
 const b=skyways[n];if(!b)return;
 teleport(b.from);
 const x=b.ax+b.u,z=b.az+b.v;
 Object.assign(player,{x,z,y:foot(x,z)+1.63,yaw:atan2(-b.u,-b.v),pitch:Math.atan((b.height(5)-b.height(1))*.25)-.095})
}
function traverse(n){
 closeModal();bridgeStart(n);
 const b=skyways[n];
 step(0);toast(places[b.from].name+'　→　'+places[b.to].name+'　·　向前过桥');chime(.78);draw()
}



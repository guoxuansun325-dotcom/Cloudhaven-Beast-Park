// This atlas uses painted landmarks, so hotspots and the heading needle share
// a calibrated coordinate system in the 1254 px original instead of raw metres.
const chartStops=[[335,963],[279,753],[116,805],[149,636],[396,619],[475,768],[731,897],[1011,587],[590,278],[193,916],[153,379]];
const chartBridges=[[532,888],[875,763],[774,393],[438,471]];
const scrollChapters={adventures:'壹',map:'贰',book:'叁',help:'肆'};
const onFront=()=>$('loading').classList.contains('ready')&&!$('loading').hidden;
function openFolio(){
 $('arrival').hidden=true;$('warming').hidden=true;$('loading').hidden=false;$('loading').classList.add('ready');
 $('begin').hidden=$('frontHelp').hidden=false;
 $('world').inert=$('hud').inert=true;
}
function turnLeaf(){
 if(!onFront())return;
 $('loading').hidden=true;$('world').inert=$('hud').inert=false;
 lastFrame=performance.now();keysOff()
}
function arrive(id){
 if(fixed||clean||cameraMode||onFront())return;
 if(mode!=='walk')return;
 const entry=$('arrival');entry.querySelector('b').textContent=places[id].name;
 clearTimeout(arrive.timer);entry.hidden=false;
 entry.getAnimations().forEach(a=>{a.cancel();a.play()});
 arrive.timer=setTimeout(()=>entry.hidden=true,2280)
}
$('enter').onclick=()=>{turnLeaf();startSound();chime(.872);arrive(currentArea)};
$('byTour').onclick=()=>openModal('adventures');
$('byMap').onclick=()=>openModal('map');
$('frontHelp').onclick=()=>openModal('help');
$('veil').addEventListener('click',e=>{
 if(e.target.closest('[data-id],[data-creature],[data-tour],[data-cross],#gotoBeast'))turnLeaf()
},true);
for(const tab of $('binding').children)tab.onclick=()=>{if(modal!==tab.dataset.page)openModal(tab.dataset.page)};
function atlas(){
 const box=$('atlas');
 const point=([x,y])=>'left:'+x/12.54+'%;top:'+y/12.54+'%';
 const pins=places.map((p,i)=>'<button class="pin '+(i===currentArea?'here':'')+'" aria-label="'+p.name+'" title="'+p.name+'" data-pin="'+i+'" style="'+point(chartStops[i])+'">'+(i+1)+'</button>').join('');
 const bridges=skyways.map((b,i)=>'<button data-cross="'+i+'" class="cross" title="'+places[b.from].name+' 到 '+places[b.to].name+'" style="'+point(chartBridges[i])+';--direction:'+atan2(b.v,b.u)+'rad" aria-label="踏上通向'+places[b.to].name+'的吊桥"><i>➜</i></button>').join('');
 box.innerHTML=pins+bridges;
 // Preserve a moving indicator while on tour. Map each bridge and island in
 // its own frame so a player walking between shrines can still see where they are.
 let x=cam.position.x,z=cam.position.z,b=crossing(x,z),spot;
 const project=(q,id)=>{
   // Register the seven painted stops on the main island with a continuous
   // displacement field. Each small island keeps its own local scale.
   if(id>=6&&id!==9){
     const a=places[id],s=id===10?1.12:3.46;
     return [chartStops[id][0]+s*(q.x-a.x),chartStops[id][1]+s*(q.z-a.z)]
   }
   let bx=0,by=0,w=0;
   for(const j of [0,1,2,3,4,5,9]){
     const dx=q.x-places[j].x,dz=q.z-places[j].z,t=1/(1+dx*dx+dz*dz);
     bx+=(chartStops[j][0]+4.47*dx)*t;
     by+=(chartStops[j][1]+4.47*dz)*t;w+=t
   }
   return [bx/w,by/w]
 };
 const id=area(x,z);
 if(b){
   const t=cl(((x-b.ax)*b.u+(z-b.az)*b.v)/b.len);
   const a=project({x:b.ax,z:b.az},b.from),c=project({x:b.bx,z:b.bz},b.to);
   const middle=chartBridges[skyways.indexOf(b)];
   spot=a.map((v,i)=>t<=.5?lerp(v,middle[i],2*t):lerp(middle[i],c[i],2*t-1))
 }else if(mode==='fly'||mode==='balloon'){
   const nearest=places.map((p,i)=>[hypot(x-p.x,z-p.z),i]).sort((a,b)=>a[0]-b[0])[0][1];
   spot=project({x,z},nearest)
 }else{
   spot=project({x,z},id);
   if(hypot(x-places[id].x,z-places[id].z)<5)spot=chartStops[id]
 }
 const aimOnChart=cam.getWorldDirection(V());
 const anchored=chartStops.concat(chartBridges).some(p=>hypot(p[0]-spot[0],p[1]-spot[1])<34);
 box.insertAdjacentHTML('beforeend','<span id="bearing" class="'+(anchored?'anchored':'')+'" style="'+point(spot.map(a=>cl(a,27,1227)))+';transform:rotate('+atan2(aimOnChart.x,-aimOnChart.z)+'rad)"></span>');
 const pair=id=>{
   for(let o of box.children)o.classList.toggle('lit',o.dataset.pin===id);
   for(let o of $('areas').children)o.classList.toggle('lit',o.dataset.id===id);
   const l=$('whither');l.textContent=id==null?'点数字前往，点箭头上桥，点青龙乘气球':places[id].name+'　·　'+places[id].sub
 };
 for(let o of [...box.querySelectorAll('button'),...$('areas').children]){
   const k=o.dataset.pin??o.dataset.id;
   const hi=()=>{if(k!=null)pair(k);else $('whither').textContent='踏上吊桥　·　'+o.title};
   o.onpointerenter=o.onfocus=hi;o.onpointerleave=o.onblur=()=>pair();
   if(o.dataset.pin!=null)o.onclick=()=>{turnLeaf();visit(+k)};
   if(o.dataset.cross!=null)o.onclick=()=>traverse(+o.dataset.cross)
 }
 box.insertAdjacentHTML('beforeend','<button id="cloudCall" title="乘热气球，唤小青龙" style="'+point([687,688])+'"><img alt="" src="'+portrait(loonIndex)+'"><b>唤青龙</b></button>');
 const bell=$('cloudCall');
 bell.onclick=boardForLoong;
 bell.onfocus=bell.onpointerenter=()=>$('whither').textContent='云海航线　·　乘上热气球，摇铃唤阿霁';
 bell.onblur=bell.onpointerleave=()=>pair()
}
function chartPage(el){
 label('title','云栖群岛');label('subtitle','已探索　'+book.visits.length+' / '+places.length);
 el.innerHTML='<div class="mapgrid"><figure><div id="atlas"></div><figcaption id="whither">点数字前往，点箭头上桥，点青龙乘气球</figcaption></figure><div id="areas">'+places.map((a,i)=>'<button class="destination '+(i===currentArea?'at':'')+'" data-id="'+i+'"><i>'+String(i+1).padStart(2,'0')+'</i><span><b>'+a.name+'</b><small>'+variety[i]+' 种 · '+homeRoster[i].filter(n=>n>=newIndex).slice(-2).map(n=>guide[n][1]).join('、')+'</small></span><em>'+(i===currentArea?'此处':book.visits.includes(i)?'重访':'前往')+'</em></button>').join('')+'</div></div>';
 atlas()
}
function fieldBook(el){
 label('title','奇兽手记');label('subtitle','已结识　'+book.seen.length+' / '+guide.length);
 el.innerHTML='<div class="pages"><section id="folioPortrait"><div class="plateIndex"></div><img alt=""><h2></h2><p></p><button id="gotoBeast" class="brush"></button></section><section id="catalog"><div class="byHome"><select aria-label="按栖息地查看" id="habitatSelect"><option value="all">全园 · 55 种常驻与 2 种巡游</option>'+places.map((p,i)=>'<option value="'+i+'">'+String(i+1).padStart(2,'0')+' '+p.name+' · '+variety[i]+' 种</option>').join('')+'<option value="air">云海航线 · 2 种</option><option value="new">新朋友 · '+wildCatalogue.length+' 种</option></select><button id="myHome">本区</button><button id="fresh">新朋友</button></div><button class="lushuLeaf" data-id="10"><i class="piece crest"></i><b>鹿蜀</b><small>杻阳泽　·　'+(book.lushu?'已听长歌':'循声访兽')+'</small><em>›</em></button><div id="friends">'+[loonIndex,14,...homeRoster.flatMap(row=>[...row.filter(i=>i>=newIndex),...row.filter(i=>i<newIndex)])].map(i=>[guide[i],i]).map(([d,i])=>'<button class="animal" data-creature="'+i+'"><img alt="" src="'+portrait(i)+'"><b>'+d[1]+'</b><small>'+(isKit(i)&&book.catGames.includes(i)?'✓ ':book.seen.includes(i)?'◆ ':'')+homeLabel(i)+'</small><span class="fact">'+d[2]+'</span></button>').join('')+'</div><div class="fishlist"><b>星落湖鱼谱</b><small>放流 '+book.caught+' 尾</small>'+fishNames.map((n,i)=>'<span class="'+(book.fish.includes(i)?'':'new')+'">'+n+'</span>').join('')+'</div><p class="footnote">金环　'+book.gates.length+' / 8'+(book.returns?'　　星海归客 × '+book.returns:'')+'</p></section></div>';
 const feature=i=>{
   const a=guide[i],leaf=$('folioPortrait'),pick=isKit(i)?'陪它'+felineAt(i).profile.game:i===14?'起飞观鲸':a[3];
   leaf.querySelector('.plateIndex').textContent='第 '+String(i+1).padStart(2,'0')+' 录　 /　'+homeLabel(i);
   const img=leaf.querySelector('img');img.src=portrait(i);img.alt=a[1];
   leaf.querySelector('h2').textContent=a[1];leaf.querySelector('p').textContent=a[2];
   label('gotoBeast',i===14||i===loonIndex?pick:'去找它　·　'+pick);
   $('gotoBeast').onclick=()=>findAnimal(i);
   for(const b of $('friends').children)b.classList.toggle('lit',+b.dataset.creature===i)
 };
 for(const b of $('friends').children)b.onfocus=b.onpointerenter=()=>feature(+b.dataset.creature);
 const select=$('habitatSelect');
 const filter=val=>{
   select.value=val;
   const home=Number(val),sky=val==='air',all=val==='all',fresh=val==='new';
   const entries=Array.from($('friends').children);
   for(const b of entries){
     const i=+b.dataset.creature;
     b.hidden=!(all||(fresh?i>=newIndex:sky?i===14||i===loonIndex:homeRoster[home]?.includes(i)))
   }
   el.querySelector('.lushuLeaf').hidden=!all&&home!==10;
   el.querySelector('.fishlist').hidden=!all&&home!==2;
   el.querySelector('.footnote').hidden=!all;
   for(const b of entries)if(!b.hidden){feature(+b.dataset.creature);break}
 };
 select.onchange=()=>filter(select.value);
 $('myHome').onclick=()=>filter(mode==='balloon'||mode==='fly'?'air':String(currentArea>=0?currentArea:0));
 $('fresh').onclick=()=>filter(select.value==='new'?'all':'new');
 feature(facing?.i!=null&&guide[facing.i]?facing.i:0)
}
function manual(el){
 label('title','游园指南');label('subtitle','云栖奇兽园');
 const pages=[
 ['山中漫步','拖动画面环顾四周。WASD 行走，按住 Shift 奔跑，空格跳跃。P 锁定鼠标，Esc 释放。触屏用左侧摇杆移动，右手滑动转向。'],
 ['结识奇兽','靠近动物，按 E 或轻点它喂食、抚摸。Q 可邀伙伴同行，在猫舍中可以陪猫玩耍。B 打开手记，选中名字就能去找它。'],
 ['观鲸与巡游','K 打开奇观卷。给长颈鹿递叶、敲风铃回应鲸歌，或随企鹅走到冰沿。M 打开地图，点数字到站，点桥上箭头步行过桥。'],
 ['登云访兽','R 骑龙，F 切换自由驾驶。L 乘气球，Q 唤小青龙。W 加速，S 减速，E 落地。按 Y 去杻阳泽，再按 E 呼唤鹿蜀。'],
 ['天气与时辰','轻点地名下的天气，选择自动变化或固定天气。T 轮换天气，N 切换昼夜。月光菌林自带夜色。U 调画质，V 开关声音。'],
 ['留影与垂钓','对准新朋友，按 G 开相机，J 依次看写真和参考机位。点画面对焦，V 看白模，C 保存。湖畔按 E 下竿，咬钩再按 E，收线时让标记留在金色区域。Q 收竿。']
 ];
 el.innerHTML='<div class="mancols">'+pages.map(([name,text],i)=>'<section><b><i>'+['壹','贰','叁','肆','伍','陆'][i]+'</i>'+name+'</b><p>'+text+'</p></section>').join('')+'</div><div class="manualEnd"><small>游园足迹和奇兽手记留存在本机浏览器。</small><button class="brush" id="frontReturn">回到封面</button></div>';
 $('frontReturn').onclick=()=>{closeModal();openFolio()}
}

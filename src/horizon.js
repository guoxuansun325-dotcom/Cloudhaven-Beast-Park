// The outlying islands are measured in the same world coordinates as the original park.
// Each sector owns its high-detail instances. The silhouette is visible from other islands.
const frontier=[
 {id:6,x:134,z:50,r:48,h:28,name:'金合欢云原',sub:'举起嫩叶，等长颈鹿靠近',hue:'#e7b970',base:0xba8752},
 {id:7,x:216,z:-65,r:52,h:58,name:'鲸鸣天门',sub:'奏响风铃，唤来迁徙的鲸群',hue:'#6fd9c3',base:0x628986},
 {id:8,x:87,z:-157,r:48,h:3,name:'暮色冰湾',sub:'跟随企鹅列队入海',hue:'#90cdec',base:0xa7c6db}
];
const skyways=[],outcrops=[],cloudMasts=[];
function fringe(a,t){
 return a.r*(1+.046*sin(5*t+.79*a.id)+.047*cos(7*t-a.h)+.021*sin(16*t)+.015*sin(24*t))
}
function within(a,x,z,margin=0){
 const u=x-a.x,v=z-a.z;
 return abs(u)<a.r*1.15+margin&&abs(v)<a.r*1.15+margin&&hypot(u,v)<fringe(a,atan2(v,u))+margin
}
function highland(a,x,z){
 const u=x-a.x,v=z-a.z,r=hypot(u,v),id=a.id;
 const n=.45*sin(u*.234+cos(v*.193))+.37*cos(v*.277+sin(u*.166))+.111*sin((v-u)*.54);
 if(id===8){
   const shore=v-3.7+u*u*.041+.59*sin(u*.431);
   let h=lerp(-2.08,2.27,ss(-3.83,4.37,shore))+.241*n;
   h+=ss(12,27,abs(u))*(1.16+1.61*sin(v*.314)+1.71*n);
   return h+ss(24,43,r)*ss(-12,12,v)*2.47
 }
 let h=a.h+(n+.837*sin(u*.126+v*.147)+.36*cos(.19*v-u*.14))*ss(6,22,hypot(u,v-(id===6?8:11)));
 h+=ss(19,42,r)*(2.283*sin(.132*u+.196*v)+.73*n+1.68);
 if(id===6)h+=5.73*gauss((u+23)/13)*gauss((v+20)/16)+3.15*gauss((u-34)/8)*gauss((v-17)/11);
 if(id===7)h-=2.51*gauss((v+8)/8)*gauss((u+2)/22);
 return h
}
function crossing(x,z){
 for(const b of skyways){
   const s=x-b.ax,t=z-b.az,d=s*b.u+t*b.v;
   if(d>=0&&d<=b.len&&abs(s*b.v-t*b.u)<1.616)return b
 }
}
function beyond(x,z){
 if(x<28&&z>-75)return -1;
 for(const a of frontier)if(within(a,x,z))return a.id;
 const b=crossing(x,z);
 return b?((x-b.ax)*b.u+(z-b.az)*b.v<b.len*.5?b.from:b.to):-1
}
function trailHeight(x,z){
 if(x<28&&z>-75)return null;
 const b=crossing(x,z);
 if(b)return b.height((x-b.ax)*b.u+(z-b.az)*b.v);
 for(const a of frontier)if(within(a,x,z))return highland(a,x,z);
 return null
}
function buildCrossings(){
 const links=[
   [5,6,55,28,96,42],
   [6,7,155,19,191,-35],
   [7,8,184,-89,118,-131],
   [8,4,69,-124,28,-54]
 ];
 for(const [from,to,ax,az,bx,bz] of links){
   const len=hypot(bx-ax,bz-az),u=(bx-ax)/len,v=(bz-az)/len;
   const y0=trailHeight(ax,az)??ground(ax,az),y1=trailHeight(bx,bz)??ground(bx,bz);
   const height=d=>{
     const t=cl(d/len),x=ax+d*u,z=az+d*v;
     let h=lerp(y0,y1,t)+sin(t*PI)*(len*.043);
     for(const a of frontier)if(within(a,x,z))h=max(h,highland(a,x,z));
     if(hypot(x,z)<68)h=max(h,ground(x,z));
     return h+.055
   };
   skyways.push({from,to,ax,az,bx,bz,len,u,v,height})
 }
}
function outerWalkable(x,z){
 const b=crossing(x,z);
 if(b)return abs((x-b.ax)*b.v-(z-b.az)*b.u)<1.373;
 for(let a of frontier)if(within(a,x,z,-.82)&&highland(a,x,z)>.22){
   for(const o of outcrops)if((x-o.x)**2+(z-o.z)**2<o.r*o.r)return false;
   return true
 }
 return false
}
function longFlightFloor(x,z){
 let height=10.5;
 for(const a of frontier){
   const d=hypot(x-a.x,z-a.z);
   height=max(height,(highland(a,x,z)+10.6)*ss(a.r+29,a.r+3,d));
 }
 for(const p of cloudMasts)height=max(height,p.h*ss(p.r+10,p.r,hypot(x-p.x,z-p.z)));
 const w=crossing(x,z);if(w)height=max(height,trailHeight(x,z)+4.3);
 return height
}


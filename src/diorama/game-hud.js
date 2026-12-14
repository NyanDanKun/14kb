import {floorAt,visible} from './swarm.js'
const {sin,cos,max,min,abs,hypot,atan2}=Math
const clamp=(v,l,r)=>min(r,max(l,v))
export function anchor(el,x,y,w,h,half,top){
 const X=clamp(x,half+10,w-half-10),Y=clamp(y,top,h-20)
 el.style.transform='translate('+Math.round(X)+'px,'+Math.round(Y)+'px) translate(-50%,-100%)'
}
export function onScreen([x,y,k],w,h){
 return k>0&&x>-8&&x<w+8&&y>-12&&y<h+12
}
function plate(g,c,x,y,k,span,w,h,placed,items){
 const size=clamp(.138*k,11,w<560?14:18)
 g.font='800 '+size+'px Arial'
 g.textBaseline='middle'
 const width=min(w-10,max(span+k*.095,g.measureText(c.title).width+size*1.45))
 const left=clamp(x,width/2+4,w-width/2-4)
 // Never hide the centre mark or a nearer face behind a distant sign.
 if(y<size*2||y>h+size||abs(left-x)>width*.4)return
 if(abs(left-w*.5)<width*.5+22&&abs(y-size-h*.5)<size+22)return
 if(placed.some(v=>v.title===c.title||abs(left-v.x)<(v.w+width)*.5+4&&abs(y-v.y)<size+v.size+5))return
 for(const it of items){
   if(it.k<=k)break
   if(abs(it.x-left)<width*.5+it.k*.19&&abs(it.y-y+size)<size+it.k*.16)return
 }
 placed.push({x:left,y,w:width,size,title:c.title})
 g.save()
 g.translate(left,y)
 g.rotate(sin(c.stride*.47)*.022)
 g.fillStyle='#19233e'
 g.beginPath();g.roundRect(-width/2,-size*1.91,width,size*2,6);g.fill()
 g.fillStyle=['#ffb44d','#ff785f','#ffd870'][c.i]
 g.beginPath();g.roundRect(-width/2+1.8,-size*1.91+1.8,width-3.6,size*2-5.6,4);g.fill()
 g.fillStyle='#291d2c';g.textAlign='center'
 g.fillText(c.title,0,-size*.96)
 g.restore()
}
// Screen points are shared by the reticle, labels, and touch hit tests.
// No picking buffer or synchronous WebGL readback is necessary.
export function targets(g,w,h,screen,pack,streets,p){
 const items=[]
 for(const c of pack){
   if(c.done)continue
   const y=floorAt(c),[x,v,k]=screen(c.x,y+.475,c.z)
   if(!k||x<-.4*k||x>w+.4*k||v<-.4*k||v>h+.6*k||!visible(streets,p,c))continue
   items.push({x,y:v,k,c})
 }
 items.sort((a,b)=>b.k-a.k)
 const placed=[]
 for(const {c,k} of items)if(c.angry&&k>26&&placed.length<Math.min(12,Math.ceil(w/95))){
   const a=cos(c.yaw),b=sin(c.yaw)
   const grip=s=>screen(c.x+s*a+.045*b,floorAt(c)+.974+.029*abs(sin(c.stride)),c.z-s*b+.045*a)
   const [l,t]=grip(-.282),[r,v]=grip(.282)
   plate(g,c,(l+r)*.5,max(t,v),k,abs(r-l),w,h,placed,items)
 }
 return items
}
// Each visible cookie inside the arcade reticle gets one pellet.
// Fill the rest of the fan with bright free-flying crumbs.
function reach(it,x,y,r){
 return !it.c.done&&hypot(x-it.x,(y-it.y)*.85)<r+it.k*.46
}
const radius=(w,h)=>max(54,min(w,h)*.153)
export function volley(items,x,y,w,h,seed){
 const r=radius(w,h)
 const hits=items.filter(it=>reach(it,x,y,r)).slice(0,12)
 const dots=hits.map(it=>[it.x,it.y,clamp(.36+26/it.k,.41,.71)])
 for(let i=dots.length;i<20;i++){
   const a=i*2.4+seed,d=r*Math.sqrt((i+.5)/20)
   dots.push([x+d*cos(a),y+d*sin(a),.58+i%4*.104])
 }
 return {dots,hits}
}
// Resolve one contact per pellet when it reaches the cookie on screen.
// Targets are locked for this brief animation, even while the player turns.
export function contacts(fan,t,collect){
 for(let i=0;i<fan.hits.length;i++){
   if(fan.hits[i]&&t>=fan.dots[i][2]){
     collect(fan.hits[i].c)
     fan.hits[i]=null
   }
 }
}
export function spray(g,w,h,dots,t,calm){
 if(!dots||t>1||calm&&t>.33)return
 const unit=min(.84*h,.98*w),x=w*.5+.086*unit,y=h*.5+.104*unit
 g.save()
 g.lineCap='round'
 for(let i=0;i<dots.length;i++){
   const [u,v,end]=dots[i],f=calm?1:min(1,.14+t*.86/end)
   if(!calm&&t>end+.08)continue
   const a=x+(u-x)*f,b=y+(v-y)*f,s=clamp(unit/245,1.25,3)*(1.4-f*.5)
   g.globalAlpha=min(1,(1-t)*2.9)
   if(!calm){
     g.strokeStyle='#fff9d5b0';g.lineWidth=s*.84
     g.beginPath();g.moveTo(a,b);g.lineTo(a+(x-u)*.105,b+(y-v)*.105);g.stroke()
   }
   g.fillStyle='#fffbd5';g.strokeStyle='#b96423';g.lineWidth=.95
   g.beginPath();g.arc(a,b,s,0,7);g.fill();g.stroke()
 }
 g.restore()
}
export function aim(g,w,h,items,kick,hit,pack,p,calm){
 g.save()
 const ready=items.some(it=>reach(it,w*.5,h*.5,radius(w,h)))
 g.translate(w*.5,h*.5)
 // Pointers for off-screen thieves.
 for(const c of pack)if(!c.done&&(!c.angry||!items.length)&&!items.some(v=>v.c===c)){
   const a=atan2(c.x-p.x,p.z-c.z)+p.yaw
   g.save();g.rotate(a);g.translate(0,-min(w,h)*.254)
   g.beginPath();g.moveTo(0,-6);g.lineTo(-8,3);g.lineTo(8,3);g.closePath()
   g.fillStyle='#ff6844';g.strokeStyle='#16213d';g.lineWidth=3;g.stroke();g.fill();g.restore()
   if(c.angry)break
 }
 const r=ready?10:14+kick*11
 for(let j=0;j<4;j++){
   g.rotate(Math.PI*.5)
   g.beginPath();g.moveTo(0,r);g.lineTo(0,r+7)
   g.strokeStyle='#132239da';g.lineWidth=5;g.stroke()
   g.strokeStyle=ready?'#ffc14d':'#fff';g.lineWidth=2.3;g.stroke()
   if(hit>.1){g.strokeStyle='#fff1a8';g.beginPath();g.moveTo(6,6);g.lineTo(14,14);g.stroke()}
 }
 g.beginPath();g.arc(0,0,2.6,0,7);g.fillStyle=ready?'#ff7931':'#fff';g.strokeStyle='#14243a';g.stroke();g.fill()
 if(kick>.53&&!calm){
   const unit=min(.84*h,.98*w)
   g.translate(.086*unit,.104*unit)
   g.globalAlpha=kick;g.rotate(kick)
   const gradient=g.createRadialGradient(0,0,2,0,0,unit*.14)
   gradient.addColorStop(0,'#fffdf0');gradient.addColorStop(.35,'#ffc14d');gradient.addColorStop(1,'#f35c1600')
   g.fillStyle=gradient;g.beginPath()
   for(let i=0;i<22;i++){g.rotate(Math.PI/11);g.lineTo(0,unit*(i%2?.043:.14))}
   g.fill()
 }
 g.restore()
}

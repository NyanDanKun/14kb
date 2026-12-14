import {factoryView,conveyor,portLift} from './gallery.js'
import {rankingView} from './ranking.js'
import {services} from './network.js'
import {animation} from './look.js'
import {cameraFor,projectPoint,overview,tracking,interpolate,vistas,destination,place} from './ride.js'
import {routes,lines,terminals,angle,traffic,duration,gap} from './traffic.js'
import {waterTraffic} from './river.js'
import {kit} from './model.js'
import {renderer} from './render.js'
import {district,lamps} from './district.js'
import {sky} from './sky.js'
import {atmosphere} from './weather.js'
import {daylight} from './lighting.js'
import {assembly} from './assembly.js'
import {walkMode} from './walk.js'
import {venues} from './visits.js'
import {streetFlight} from './pavement.js'

const $=q=>document.querySelector(q)
const town=$('#town'),world=$('#world'),city=$('#city'),fx=$('#fx'),tip=$('#tip'),back=$('#back')
const context=fx.getContext('2d')
const pins=[$('#mail'),$('#depot'),$('#museum'),$('#tower'),$('#hall')]
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const minmax=(v,l,h)=>Math.max(l,Math.min(v,h))
const controls=animation(reduced)
const tones=['#ffbf2c','#35cfb0','#ff6454','#96a6ff','#ff9849','#0b9c9c','#f9ac18','#e9453e']
const level=()=>tour===null?zoom:rideSize
const moving=()=>!flight&&!detail&&!pointer&&!walk.active()&&controls.active(level())
const playing=()=>!paused||moving()||walk.input()||lights.changing
let sunDirty=false,interior='',tour=null,rideSize=1,basis,flight,rebake=true,liftPan=0
const mood=__CITY_WEATHER__
const lights=daylight(mood,reduced,()=>{
 if(!pending)last=0
 queue()
})
let W,H,pixel,size,centerX,centerY,ratio,tight,plan=false,sector=2,pan=0,zoom=1,detail='',t=0,paused=reduced
let drawSky,scene,render,camera,pose,active,last=0,pending=0
const tourBuild=assembly(reduced,()=>({scene,render,drawSky,W,H,context}),()=>{
   sunDirty=true;last=0;refresh(true);queue()
})
let pointer,hover,opening=0,quality=1,frames=0,spent=0,adapt=false
const walk=walkMode({
 state:()=>({scene,basis,w:W,h:H,time:t,locked:!render||!!flight||!!detail||tour!==null,paused}),
 wake:queue,
 resume:()=>pause(false),
 relight:()=>{sunDirty=true},
 change(fly){
   atRest();controls.reset(level());touches.clear();pointer=pinch=null
   if(fly&&!reduced){
     flight={street:true,from:basis,end:basis.yaw,time:performance.now(),ms:1160}
     town.setAttribute('data-flying','')
   }else{flight=null;town.removeAttribute('data-flying')}
   last=0;buffers();refresh();queue()
 }
})
// Slow, sustained frame delivery gets a smaller drawing buffer. The HUD and
// text stay at CSS resolution. Skip interaction, tab and resize stalls.
function point(x,y,z){
 const [u,v,k]=projectPoint(basis,x,y,z)
 return [centerX+u,centerY+v,k]
}
function position(el,x,y,dx='-50%',dy='-100%'){
 el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate('+dx+','+dy+')'
}
function hud(){
 if(walk.active())return
 if(tour!==null){
   const [district,notice,alert]=place(pose,tour)
   const name=$('#location strong'),status=$('#location small')
   if(name.textContent!==district)name.textContent=district
   if(status.textContent!==notice)status.textContent=notice
   $('#location').classList.toggle('alert',!!alert)
   $('#out').disabled=rideSize<=.73
   $('#in').disabled=rideSize>=1.72
   return
 }
 if(flight)return
 // Keep the port and city hall accessible from the skyline even on a portrait viewport.
 const home=zoom<=1.18&&Math.abs(pan)<=W*.10&&Math.abs(liftPan)<=H*.065
 const pos=[[-13.42,5.89,21.47],[0,21.9,-34.2],[-76,9.1,-42],[40.65,32.95,-63.8],[28.8,9.75,22.4]]
 const gapX=tight?92:116,gapY=tight?42:56
 const placed=[]
 const ceiling=home?$('#title').getBoundingClientRect().bottom+(tight?50:67):0
 for(const i of [1,3,2,0,4]){
   const p=pins[i]
   let [x,y,k]=point(...pos[i])
   // When the heading pushes the badge down, point at the left pier
   // instead of masking the stepped roof and its beacon.
   if(i===3){
     const [edge,top]=point(37.43,26.3,-60.6)
     const flank=home&&y<ceiling&&edge>placed[0][0]+gapX+78&&edge<W
     p.classList.toggle('flank',flank)
     if(flank){x=edge-(tight?62:75);y=top+31}
   }
   const off=i===2&&x<(tight?44:57)||i===4&&x>W-(tight?44:57)
   p.classList.toggle('edge',off)
   p.hidden=!home&&(!k||x<-18||x>W+18||y<(tight?120:145)||y>H-68)
   if(p.hidden)continue
   x=minmax(x,tight?49:63,W-(tight?49:63))
   if(home){
     // The two taller landmarks rise toward the title on square screens.
     y=Math.max(y,ceiling)
     if(i===2&&off)y=Math.max(ceiling,H*.505)
     if(i===4&&off)y=Math.max(ceiling,H*.71)
     if(i===1)x=minmax(x,gapX+42,W-gapX-42)
   }
   for(const [a,b] of placed)if(Math.abs(a-x)<gapX&&Math.abs(b-y)<gapY)y=b+gapY
   placed.push([x,y])
   position(p,x,y)
 }
 const pier=$('#pier')
 const [X,Y]=point(-7.18,3.35,-1.925)
 pier.hidden=!render||X<24||X>W-24||Y<80||Y>H-50||W<670
 position(pier,X,Y)
 const link=$('#showcase')
 link.hidden=detail!=='gallery'||!render
 if(!link.hidden){
   const [x,y]=point(-76,3.15,-44.45)
   link.style.cssText='left:'+x+'px;top:'+y+'px;width:'+size*4.5+'px;height:'+size*3.7+'px'
 }
 $('#out').disabled=zoom<=.81
 $('#in').disabled=zoom>=4.59
}
function buffers(){
 const max=tour!==null||walk.walking?1260000:2240000
 ratio=Math.min(1.7,Math.max(tight?1.25:1.55,devicePixelRatio),Math.sqrt(max/(W*H)))*quality
 pixel=Math.min(1.35,devicePixelRatio)*quality
 for(const c of [city,fx]){
   const mult=c===city?ratio:pixel
   const w=Math.round(W*mult),h=Math.round(H*mult)
   if(c.width!==w)c.width=w
   if(c.height!==h)c.height=h
 }
 context.setTransform(pixel,0,0,pixel,0,0)
}
function measure(){
 frames=0;spent=0;last=0
 W=town.clientWidth;H=town.clientHeight
 tight=W<=700
 buffers()
 drawSky=sky($('#sky'),mood)
}
function getTarget(){
 if(walk.active())return walk.view(W,H)
 if(detail){
   if(detail==='ai')return {x:28.8,y:4.42,z:22.8,yaw:-.32,tilt:.222,dist:18,size:Math.min(W/(tight?14.2:26),H/(tight?25:12.5)),ax:tight?.5:.27,ay:tight?.25:.51}
   if(detail==='rating')return rankingView(W,H)
   if(detail==='gallery')return factoryView(W,H)
   return {x:0,y:4,z:-40,dist:43,yaw:.145,tilt:.318,size:Math.min(W/(tight?28:58),H/(tight?30:22)),ax:tight?.5:.27,ay:tight?.268:.49}
 }
 if(tour!==null)return tracking(pose,tour,W,H,rideSize)
 const target=overview(W,H,zoom,pan,liftPan,plan,sector)
 pan=target.dx;liftPan=target.dy
 world.toggleAttribute('data-drag',target.bx>0||target.by>0)
 document.body.classList.toggle('zoom',zoom>1.18||Math.abs(pan)>W*.1||Math.abs(liftPan)>H*.065)
 return target
}
function cameraView(){
 const target=getTarget()
 let cur=target
 if(flight){
   const k=(performance.now()-flight.time)/flight.ms
   if(k>=1){
     if(interior!==detail)sunDirty=true
     interior=detail;flight=null;town.removeAttribute('data-flying')
     buffers();rebake=true
   }else{
     if(k>.55&&interior!==detail){sunDirty=true;interior=detail}
     // Unwrap across the +/-pi seam while the tracked bus rounds a corner.
     flight.end+=angle(target.yaw-flight.end)
     cur=(flight.street?streetFlight:interpolate)(flight.from,{...target,yaw:flight.end},k)
   }
 }
 size=cur.size;basis=cur
 const passage=!flight&&walk.opening()
 if(!walk.indoor||passage)drawSky?.(cur,t,lights.night)
 centerX=W*cur.ax;centerY=H*cur.ay
 const followed=tour===null?null:tour<5?pose.buses[tour]:pose.cars[tour-5]
 camera=cameraFor(cur,W,H,lights.weather,
   followed?[followed[0],.86,followed[2],followed[3]]:[0,-120,0,0])
 camera.indoor=walk.indoor
 if(passage){
   const {d,room,start}=passage
   const street=[d.x,d.y,d.z,d.w],local=[0,0,d.inside,d.w]
   const offset=camera.indoor?1:-1
   const lens=camera.lens.map((v,i)=>v+offset*(street[i]-local[i]))
   camera.gate={room:local,street,lens,h:d.h,weather:camera.weather,
     fixed:camera.indoor?townObjects():room.fixed,roomScene:room,start}
 }
 if(camera.indoor)camera.weather=[0,0,0]
 hud()
}
function townObjects(){
 const a=[...scene.fixed,[interior==='gallery'?scene.salon:scene.museum]]
 const taken=walk.taken
 if(taken>=0)a[a.indexOf(scene.stands[taken])]=scene.taken[taken]
 if(interior==='rating')a.splice(a.indexOf(scene.tower),1)
 if(interior==='gallery')a.push(...scene.displays.visible)
 if(interior!=='rules')a.push([scene.roof])
 if(walk.room?.exterior)a.push(...walk.room.fixed)
 if(walk.atLift)a.push(...scene.visit('rating').fixed)
 return a
}
function objects(){return walk.indoor?walk.room.fixed:townObjects()}
function paint(rebuild=false,dt=0){
 if(!render)return
 if(tourBuild.active()){tourBuild.redraw();return}
 if(!walk.indoor)pose=traffic(scene,t)
 const step=walk.walking&&!flight&&walk.update(dt,t,pose)
 if(step)rebake=true
 if(rebake||tour!==null||flight)cameraView()
 else if(!walk.indoor||camera.gate)drawSky?.(basis,t,lights.night)
 camera.time=t
 if(camera.gate){
   const g=camera.gate
   if(walk.indoor){
     pose=traffic(scene,t)
     g.mobiles=pose.models
     g.extras=[...waterTraffic(scene,pose,t),...scene.hands()]
   }else{
     g.mobiles=[]
     g.extras=g.roomScene.animate?.(t-g.start)||[]
   }
 }
 const mobiles=walk.indoor?[]:pose.models
 const extras=walk.indoor?[]:waterTraffic(scene,pose,t)
 if(!flight)walk.extras(extras,scene.bar)
 if(walk.atLift)extras.push(...scene.visit('rating').animate(0))
 if(!walk.indoor){
   if(interior!=='gallery')extras.push(...portLift(scene.displays,t))
   if(interior!=='rules')extras.push(...scene.hands())
 }
 if(flight||step||lights.changing||pointer?.moved||moving()||tour!==null){
   render.drive(camera,objects(),mobiles,extras,sunDirty);sunDirty=false
 }else{
   if(rebake){render.bake(camera,objects(),rebuild||sunDirty);sunDirty=false;rebake=false}
   render.frame(camera,mobiles,extras)
 }
 if(tour===null&&!detail&&!flight&&!walk.active()){
   // Accessible shortcut to the nearest bus, independent of canvas hit tests.
   const nearest=pose.buses.reduce((best,[x,,z],i)=>{
     const [a,,b]=pose.buses[best]
     return Math.hypot(x,z+30.45)<Math.hypot(a,b+30.45)?i:best
   },0)
   const [x,y,z]=pose.buses[nearest],v=$('#vehicle')
   v.dataset.id=nearest
   const [X,Y,u]=point(x,y+.93,z)
   position(v,X,Y,'-50%','-50%')
   v.style.width=4.03*u+'px';v.style.height=1.84*u+'px'
   v.hidden=u===0||X<0||X>W||Y<0||Y>H
 }
 context.clearRect(0,0,W,H)
 if(!walk.indoor)atmosphere(context,W,H,size,point,t,pose.buses,lamps,tour,walk.walking||flight?.street,lights.night)
 if(!flight&&walk.walking)walk.overlay(context,W,H,dt,point)
}
function refresh(rebuild=false){
 rebake=true
 if(render)paint(rebuild)
 else cameraView()
}
function queue(){
 if(!pending&&!document.hidden&&render&&!tourBuild.active()&&(flight||(!detail&&playing()&&!document.querySelector('dialog[open]'))))pending=requestAnimationFrame(loop)
}
function loop(now){
 pending=0
 if(document.hidden||(!flight&&(detail||!playing()||document.querySelector('dialog[open]'))))return
 if(!last)last=now
 if(now-last>=30||flight||moving()){
   const dt=now-last
   if(!flight&&dt>0&&dt<220&&!pointer&&quality>.8){
     spent+=dt
     if(++frames>=48){
       if(spent/frames>55){quality=.78;adapt=true}
       spent=0;frames=0
     }
   }
   const seconds=Math.min(.14,dt*.001)
   // Use elapsed time for the sky. Capping the physics tick must not
   // stretch dusk to many seconds on a slow renderer.
   if(lights.step(dt))rebake=true
   if(!paused&&!detail)t+=seconds
   if(moving()){
     const [value,x,y]=controls.tick(now,level(),W,H,basis,plan,sector)
     if(tour===null){zoom=value;pan=x;liftPan=y}
     else rideSize=value
     rebake=true
   }
   last=now
   if(adapt){adapt=false;measure();refresh()}
   else paint(false,seconds)
 }
 queue()
}
function ride(id){
 if(detail||!render||walk.active())return
 if(id!==tour&&!reduced){
   flight={from:basis,end:basis.yaw,time:performance.now(),ms:id===null?970:1210}
   town.setAttribute('data-flying','')
 }
 const riding=id!==null
 tour=id;rideSize=1;last=0;controls.reset(level())
 $('#location').classList.toggle('service',id>=5)
 $('#prev').setAttribute('aria-label',id>=5?'Предыдущая машина':'Предыдущий рейс')
 $('#next').setAttribute('aria-label',id>=5?'Следующая машина':'Следующий рейс')
 document.body.classList.toggle('touring',riding)
 $('header').inert=riding
 $('.places').inert=riding
 $('#ride').hidden=$('#ridebar').hidden=!riding
 $('#tip').hidden=riding
 if(riding){
   $('#ride b').textContent=id>=5?destination(id):'Автобус '+destination(id)
   $('#ride i').style.background=tones[id]
   if(!$('#ride').contains(document.activeElement))$('#rideExit').focus({preventScroll:true})
 }else $('#routes').focus({preventScroll:true})
 buffers()
 refresh()
 queue()
}
function cycle(sign){
 if(tour===null)return
 ride(tour>=5?5+(tour-5+sign+3)%3:(tour+sign+5)%5)
}
$('#rideExit').onclick=()=>ride(null)
// Start with the platform scene even when a visitor has lingered on the map.
$('#tip').onclick=()=>{
 directory.close()
 const i=pose.locations.findIndex(p=>p.phase<3.45||p.phase>=duration-gap+3.45)
 ride(Math.max(0,i))
}
$('#prev').onclick=()=>cycle(-1)
$('#next').onclick=()=>cycle(1)
$('#vehicle').addEventListener('click',()=>ride(+$('#vehicle').dataset.id))
$('#boardTrip').onclick=e=>{
 const line=Number(e.currentTarget.value)
 $('#departures').close()
 walk.exit(false)
 pause(false)
 ride(line)
}
// Tiny route plans use the driving curves. There are no map images to load.
function diagram(path){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=176;c.height=84
 const loop=Array.from({length:181},(_,i)=>{
   const [x,,z,a]=path.road(i*path.length/180)
   return [x-1.43*Math.cos(a),z+1.43*Math.sin(a)]
 })
 const X=loop.map(p=>p[0]),Z=loop.map(p=>p[1])
 const left=Math.min(...X),right=Math.max(...X),top=Math.min(...Z),bottom=Math.max(...Z)
 const k=Math.min(156/(right-left),68/(bottom-top))
 const px=x=>88+(x-(left+right)/2)*k,py=z=>42+(z-(top+bottom)/2)*k
 g.fillStyle='#b5e4ec';g.fillRect(px(left)-7,py(-18)-3,px(right)-px(left)+14,6)
 g.strokeStyle='#284b62';g.lineWidth=4;g.lineJoin='round'
 g.beginPath()
 for(const [x,z] of loop)g.lineTo(px(x),py(z))
 g.closePath();g.stroke()
 g.fillStyle='#ffb62a';g.beginPath();g.arc(px(path.bay),py(-30.45),6,0,Math.PI*2);g.fill()
 c.setAttribute('aria-hidden','true')
 return c
}
const directory=$('#lines')
for(let i=0;i<routes.length+services.length;i++){
 const e=document.createElement('button'),caption=document.createElement('span')
 e.style.setProperty('--dot',tones[i])
 const title=document.createElement('b'),line=document.createElement('small')
 title.textContent=i<5?destination(i)+' · '+terminals[i]:destination(i)
 line.textContent=i<5?['Депо, мосты и набережная','Школа и западный парк','Фабрика и портовые склады','Небоскрёбы и башня рейтинга','Два берега и горный мост'][i]:services[i-5][1]
 caption.append(title,line);e.append(caption)
 if(i<5)e.append(diagram(lines[i]))
 e.onclick=()=>{directory.close();ride(i)}
 directory.querySelectorAll('div')[i<5?0:1].append(e)
}
document.addEventListener('keydown',e=>{
 if(walk.active()||detail||document.querySelector('dialog[open]'))return
 if(tour===null){
   if(plan&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
     e.preventDefault();look(e.key==='ArrowLeft'?-1:1)
   }
   return
 }
 if(e.key==='Escape'){e.preventDefault();ride(null)}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();cycle(e.key==='ArrowLeft'?-1:1)}
})

function pause(state){
 paused=!!state
 const el=$('#pause')
 el.title=paused?'Продолжить':'Пауза';el.setAttribute('aria-label',el.title)
 el.innerHTML=paused?'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24"><path stroke-width="3.5" d="M8 6v12m8-12v12"/></svg>'
 last=0;queue()
}
$('#pause').onclick=()=>pause(!paused)
$('#west').onclick=()=>look(-1)
$('#east').onclick=()=>look(1)
let beforePlan
function look(delta=0,where=2){
 if(flight||tour!==null||detail)return
 sector=delta?(sector+delta+vistas.length)%vistas.length:where
 $('#vistas').hidden=!plan
 $('#vistas strong').textContent=vistas[sector][0]
 if(plan){zoom=1;pan=0;liftPan=0}
 else if(beforePlan){[zoom,pan,liftPan]=beforePlan;beforePlan=null}
 controls.reset(zoom)
 if(!reduced){
   flight={from:basis,end:basis.yaw,time:performance.now(),ms:delta?1110:905}
   town.setAttribute('data-flying','')
 }
 buffers();refresh();queue()
}
function overviewMode(on,where=2){
 if(flight||detail||tour!==null)return
 if(on&&!plan)beforePlan=[zoom,pan,liftPan]
 plan=on
 document.body.classList.toggle('plan',plan)
 $('#plan').setAttribute('aria-pressed',plan)
 $('#plan span').textContent=plan?'В город':'Панорама'
 look(0,where)
}
$('#pier').onclick=()=>overviewMode(true,3)
$('#plan').onclick=()=>{
 if(!render||detail||flight)return
 if(tour!==null){ride(null);return}
 overviewMode(!plan)
}
function setZoom(z,point){
 if(detail||!render||flight)return
 controls.aim(z,tour!==null,point)
 if(reduced&&moving()){
   const [value,x,y]=controls.tick(performance.now(),level(),W,H,basis,plan,sector)
   if(tour===null){zoom=value;pan=x;liftPan=y}
   else rideSize=value
   refresh()
 }else queue()
}
$('#in').onclick=()=>setZoom(controls.target*1.33)
$('#out').onclick=()=>setZoom(controls.target/1.33)
function locate(x,y){
 if(detail||!render||flight||tour!==null)return null
 for(const [i,[X,Y,Z,a]] of pose.buses.entries()){
   const [u,v,size]=point(X,Y+.8,Z)
   if(!size)continue
   const wide=size*(2.05*Math.abs(Math.cos(a-basis.yaw))+.83)
   if(Math.abs(x-u)<Math.max(17,wide)&&Math.abs(y-v)<Math.max(14,size*(1+.46*Math.abs(Math.sin(a-basis.yaw)))))return busTargets[i]
 }
 for(const [i,[X,Y,Z]] of pose.cars.entries()){
   const [u,v,s]=point(X,Y+.57,Z)
   if(s&&Math.abs(x-u)<Math.max(14,s*1.34)&&Math.abs(y-v)<Math.max(13,s*.85))return busTargets[5+i]
 }
 for(const [i,X,Y,Z,w,h] of [[0,-14.55,2.65,20.55,2.16,2.81],[1,0,5.8,-36,12.6,6.8],[1,0,14.1,-34,3.8,7.2],[2,-76,4,-43,7.6,4],[3,40.65,17,-63.8,3.4,15.5],[4,28.8,3.5,22.4,4.35,3.7],[5,-7.18,1.45,-1.92,2.24,1.65]]){
   let [u,v,size]=point(X,Y,Z)
   if(Math.abs(x-u)<size*w&&Math.abs(y-v)<size*h)return i===5?$('#pier'):pins[i]
 }
}
const busTargets=Array.from({length:8},(_,i)=>({click:()=>ride(i)}))
function hoverAt(target){
 if(target===hover)return
 hover?.classList?.remove('hover')
 hover=target;hover?.classList?.add('hover')
 world.style.cursor=hover?'pointer':''
}
const touches=new Map()
let pinch
function fingers(){
 const [[x,y],[a,b]]=touches.values()
 return {d:Math.max(1,Math.hypot(x-a,y-b)),center:[(x+a)/2,(y+b)/2]}
}
function atRest(){controls.edge(.5,.5);hoverAt(null)}
world.onpointerdown=e=>{
 if(walk.active()){walk.down(e);return}
 if(detail||flight||e.button!==0)return
 if(e.pointerType==='touch'){
   world.setPointerCapture(e.pointerId)
   touches.set(e.pointerId,[e.clientX,e.clientY])
   if(touches.size===2){
     cancelAnimationFrame(pointer?.request)
     pinch={...fingers(),start:level()}
     pointer=null;controls.reset(level());return
   }
   if(touches.size>2)return
 }
 if(pointer||tour!==null)return
 controls.reset(level())
 pointer={x:e.clientX,y:e.clientY,start:pan,startY:liftPan,id:e.pointerId}
 world.setPointerCapture(e.pointerId)
}
world.onpointermove=e=>{
 if(walk.active()){walk.move(e);return}
 if(touches.has(e.pointerId)){
   touches.set(e.pointerId,[e.clientX,e.clientY])
   if(pinch&&touches.size>=2){
     const {d,center}=fingers()
     setZoom(pinch.start*d/pinch.d,center);return
   }
 }
 if(pointer){
   if(e.pointerId!==pointer.id)return
   const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
   if(pointer.moved||Math.hypot(dx,dy)>6&&world.hasAttribute('data-drag')){
     pointer.moved=true
     if(!pointer.request)pointer.request=requestAnimationFrame(()=>{
       if(!pointer||e.pointerId!==pointer.id)return
       pointer.request=0;pan=pointer.dest;liftPan=pointer.destY;refresh()
     })
     pointer.dest=pointer.start+dx;pointer.destY=pointer.startY+dy
   }
 }else if(e.pointerType==='mouse')hoverAt(locate(e.clientX,e.clientY))
}
town.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||walk.active()||flight||detail||pointer||tour!==null||!render)return
 if(e.target.closest('.bottom,#vistas')){atRest();return}
 controls.edge(e.clientX/W,e.clientY/H);queue()
})
town.onpointerleave=atRest
world.onpointerleave=()=>hoverAt(null)
window.addEventListener('blur',atRest)
function release(e){
 if(walk.active()){walk.up(e);return}
 touches.delete(e.pointerId)
 if(touches.size<2)pinch=null
 if(!pointer||pointer.id!==e.pointerId)return
 cancelAnimationFrame(pointer.request)
 const start=pointer;pointer=null
 if(start.moved){pan=start.dest;liftPan=start.destY;refresh()}
 else if(e.type==='pointerup'&&Math.hypot(start.x-e.clientX,start.y-e.clientY)<9)locate(e.clientX,e.clientY)?.click()
}
world.onpointerup=world.onpointercancel=release
function transition(next){
 controls.reset(level())
 detail=next
 $('#showcase').hidden=true
 if(render&&!reduced){
   flight={from:basis,end:basis.yaw,time:performance.now(),ms:next==='rating'?1240:905}
   town.setAttribute('data-flying','')
   buffers();refresh();queue()
 }else{
   interior=detail;refresh(true)
 }
}
const visit=$('#visit')
const postOffice=$('#postOffice')
$('#mail').addEventListener('click',()=>{postOffice.hidden=!render})
$('#apply').addEventListener('close',()=>{postOffice.hidden=true})
postOffice.onclick=e=>{
 $('#apply').close()
 walk.visit('mail',e)
}
visit.onclick=e=>{
 if(!detail||!render)return
 const id=detail,d=active
 clearTimeout(opening)
 active=null
 if(d?.open)d.close()
 document.body.classList.remove('explore')
 back.hidden=visit.hidden=true
 town.inert=$('header').inert=false
 detail=interior=''
 sunDirty=true
 walk.visit(id,e)
}
function openSection(id){
 if(detail||tour!==null)return
 const d=id==='ai'?$('#ai'):id==='rules'?$('#station'):id==='rating'?$('#rating'):$('#exhibition')
 document.body.classList.add('explore')
 town.inert=true;$('header').inert=true
 back.hidden=false
 visit.hidden=!render
 visit.querySelector('span').textContent=venues[id][1]
 active=d
 transition(id)
 back.focus()
 opening=setTimeout(()=>{
   d.show()
   d.scrollTop=0
   d.querySelector('.close').focus({preventScroll:true})
 },reduced?0:560)
}
function exit(){
 if(!detail)return
 clearTimeout(opening)
 document.body.classList.remove('explore')
 back.hidden=visit.hidden=true
 town.inert=false;$('header').inert=false
 const lastPlace=detail
 active=null
 transition('')
 last=0;queue()
 ;(plan?$('#plan'):lastPlace==='ai'?pins[4]:lastPlace==='rules'?pins[1]:lastPlace==='rating'?pins[3]:pins[2]).focus({preventScroll:true})
}
back.onclick=()=>active?.open?active.close():exit()
for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>openSection(b.dataset.open)
for(const d of document.querySelectorAll('dialog')){
 d.addEventListener('beforetoggle',()=>{atRest();controls.reset(level())})
 d.addEventListener('close',()=>{if(active===d)exit();last=0;queue()})
}
document.addEventListener('keydown',e=>{
 if(tourBuild.active())return
 if(e.key==='Escape'&&tour===null&&!detail&&!e.defaultPrevented&&!document.querySelector('dialog[open]')){
   if(plan)$('#plan').click()
   else if(!flight&&(zoom!==1||pan||liftPan)){
     beforePlan=[1,0,0];look()
   }
 }
 if(e.key==='Escape'&&detail){e.preventDefault();back.click()}
})
town.addEventListener('wheel',e=>{
 if(!render||walk.active()||detail||e.ctrlKey||e.metaKey)return
 e.preventDefault()
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?H:1)
 setZoom(controls.target*Math.exp(-minmax(delta,-160,160)*.00245),[e.clientX,e.clientY])
},{passive:false})
// A paused city still keeps local time. Redraw once on the minute, and
// resynchronise after a suspended tab, with no extra animation loop.
let minuteTimer
function syncTime(){
 clearTimeout(minuteTimer)
 if(document.hidden)return
 if(render&&!flight&&(paused||detail||document.querySelector('dialog[open]')))paint()
 minuteTimer=setTimeout(syncTime,60020-Date.now()%60000)
}
document.addEventListener('visibilitychange',()=>{last=0;syncTime();queue()})
let resize
window.addEventListener('resize',()=>{
 clearTimeout(resize)
 resize=setTimeout(()=>{measure();refresh()},90)
})
function init(){
 measure();cameraView()
 const gl=city.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(gl){
   try{
     const {model,atlas}=kit(gl)
     scene=district(model)
     conveyor(scene,refresh)
     render=renderer(gl,atlas,lamps)
     const rooms={}
     scene.visit=id=>{
       if(!rooms[id]){
         rooms[id]=venues[id][4](model,scene)
         render.uploadSigns()
       }
       return rooms[id]
     }
     refresh(true)
     document.body.classList.add('ready')
     $('.tools').hidden=false;$('.overview').hidden=false
     $('#stroll').hidden=false
     town.dataset.ready='true'
     pause(paused)
     syncTime()
     if(location.hash==='#200')tourBuild.open()
     return
   }catch(e){console.error(e);render=null}
 }
 town.dataset.ready='fallback'
 $('#vehicle').hidden=true
 $('.tools').hidden=true
 $('.overview').hidden=true
 tip.hidden=true

}
city.addEventListener('webglcontextlost',e=>{e.preventDefault();render=null;document.body.classList.remove('ready')})
city.addEventListener('webglcontextrestored',init)
init()
if(location.hash==='#rating')openSection('rating')

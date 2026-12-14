import {starts,pedestrian,neighborhood,turnMouse} from './walker.js'
import {unit,width,height,north,groundPoint,eyes,elevation} from './pavement.js'
import {doors} from './doors.js'
import {docks} from './scooters.js'
import {projectPoint} from './ride.js'
import {hunt} from './hunt.js'
import {basketball} from './basketball.js'
import {colours} from './chase.js'
import {cacheSpot} from './arcade-model.js'
import {venues,nearby,visitor,interiorUI} from './visits.js'
const {sin,cos,min,max,hypot,abs}=Math
const $=s=>document.querySelector(s)
const clamp=(x,a,b)=>min(b,max(a,x))
const coarse=matchMedia('(pointer:coarse)').matches

// A cropped plan of the very same collision field. Bake on first use and
// copy just the neighbourhood under the player on subsequent frames.
function compass(streets){
 const sheet=document.createElement('canvas')
 sheet.width=width;sheet.height=height
 const c=sheet.getContext('2d'),im=c.createImageData(width,height)
 const palette=[[91,192,206],[248,251,243],[227,217,187],[107,143,134]]
 for(let i=0;i<streets.map.length;i++){
   const rgb=palette[streets.map[i]]
   for(let k=0;k<3;k++)im.data[4*i+k]=rgb[k]
   im.data[4*i+3]=255
 }
 c.putImageData(im,0,0)
 const g=$('#map canvas').getContext('2d')
 const dot=(x,z,r,col)=>{
   g.fillStyle=col;g.beginPath();g.arc(x,z,r,0,7);g.fill()
 }
 let stamp=-1
 return (p,pose,t,force,marks,armed)=>{
   if(!force&&abs(stamp-t)<.1)return
   stamp=t
   g.save();g.translate(124,124)
   g.fillStyle='#63c5d8';g.fillRect(-124,-124,248,248)
   const f=p.board?5.35:7.1
   g.drawImage(sheet,(p.x+95)*unit-124*unit/f,(p.z+north)*unit-124*unit/f,248*unit/f,248*unit/f,-124,-124,248,248)
   for(const id in doors){
     const d=doors[id],x=(d.x-p.x)*f,y=(d.z-p.z)*f
     if(hypot(x,y)>121)continue
     g.fillStyle='#17364b';g.fillRect(x-8,y-11,16,18)
     g.fillStyle='#ffce66';g.fillRect(x-5,y-8,10,15)
     g.fillStyle='#17364b';g.fillRect(x+1,y-1,3,3)
   }
   for(const [x,,z] of pose.buses)dot((x-p.x)*f,(z-p.z)*f,6,'#e96032')
   for(const [x,z] of docks){
     const u=(x-p.x)*f,v=(z-p.z)*f
     dot(u,v,16,'white');dot(u,v,13,'#008576')
     g.fillStyle='white';g.textAlign='center';g.font='bold 18px Arial';g.fillText('P',u,v+6)
   }
   if(!armed&&hypot(p.x-cacheSpot.x,p.z-cacheSpot.z)<16){
     const x=(cacheSpot.x-p.x)*f,y=(cacheSpot.z-p.z)*f
     dot(x,y,15,'#122c42');dot(x,y,12,'#ffbf31')
     g.fillStyle='#122c42';g.textAlign='center';g.font='bold 20px Arial';g.fillText('✦',x,y+7)
   }
   for(const c of marks){
     if(c.done)continue
     const x=(c.x-p.x)*f,z=(c.z-p.z)*f,k=min(1,105/hypot(x,z))
     if(armed&&c.angry){dot(x*k,z*k,4.3,'#192642');dot(x*k,z*k,3,c.fleeing?'#ffbd42':'#ff6444');continue}
     dot(x*k,z*k,13,'#192642');dot(x*k,z*k,10,'white')
     dot(x*k,z*k,8,colours[c.i])
   }
   g.rotate(-p.yaw)
   g.fillStyle='#1a5f9044';g.beginPath();g.moveTo(0,0);g.arc(0,0,94,-2.22,-.92);g.fill()
   g.beginPath();g.moveTo(0,-22);g.lineTo(14,13);g.lineTo(0,8);g.lineTo(-14,13);g.closePath()
   g.strokeStyle='white';g.lineJoin='round';g.lineWidth=7;g.stroke();g.fillStyle='#143b63';g.fill()
   g.restore()
 }
}

export function walkMode({state,change,wake,resume,relight}){
 const stroll=$('#stroll'),world=$('#world'),ghost=$('#dropPin'),pad=$('#pad'),board=$('#board')
 const keys=new Set()
 const ui=interiorUI(),use=$('#usePlace')
 let outside,action=''
 let person,placing=false,manual=false,drag,stick,look,atlas,streets,spot,dirty=false,tipTime,steer=0
 const active=()=>!!person||placing
 const refresh=()=>{dirty=true;wake()}
 const game=hunt({recapture:capture,locked:()=>aiming,refresh})
 const court=basketball(refresh)
 const input=()=>!!(person&&(keys.size||stick||person.goal||person.committed||dirty||steer||person.motion||!person.room&&(game.busy||court.busy)))
 const blocked=()=>state().locked||document.querySelector('dialog[open]')
 // Capture on the actual gesture, before the camera flight uses up activation.
 // Only mouse users enter this mode. Touch keeps the independent stick and swipe.
 const captured=()=>document.pointerLockElement===world
 let aiming=false,locked=false
 function aim(on){
   aiming=on
   document.body.classList.toggle('aiming',on)
   dirty=true;wake()
 }
 function release(){
   reset()
   locked=false
   if(captured())document.exitPointerLock()
   aim(false)
 }
 function capture(){
   if(captured()||!person)return
   aim(true)
   // Some embedded browsers disallow pointer lock. In that case use
   // ordinary relative movement within the canvas until Esc or blur.
   try{world.requestPointerLock?.()?.catch(()=>{})}catch{}
 }
 document.addEventListener('pointerlockchange',()=>{
   // Esc can be handled by the browser itself. A delayed unlock from a
   // previous click must not cancel a newer request still in flight.
   if(captured()){
     if(!person||!aiming)release()
     else locked=true
   }else if(locked)release()
 })
 document.addEventListener('mousemove',e=>{
   // Ignore events between a lock transition and pointerlockchange.
   // Without lock, only accept moves from the canvas itself.
   if(!aiming||!person||locked!==captured()||(!locked&&!world.contains(e.target))||blocked())return
   if(!turnMouse(person,e.movementX,e.movementY))return
   steer=0
   person.goal=null;dirty=true;wake()
 })
 function reset(){
   keys.clear();game.stop();stick=drag=look=null;steer=0
   pad.classList.remove('active')
   pad.querySelector('i').style.transform=''
   if(person)person.goal=null
 }
 function show(fly=true,through=false){
   if(!person||person.room)court.clear()
   if(!through)document.body.classList.remove('crossingDoor')
   document.body.classList.toggle('walking',active())
   document.body.classList.toggle('placing',placing)
   $('#walkUI').hidden=!active()
   $('#pick').hidden=!placing
   $('#street').hidden=!person
   $('#restart').hidden=!state().paused
   $('#outside').hidden=!person?.room
   if(!person?.room){
     ui.clear()
     $('#restart span').textContent='Запустить транспорт'
   }
   ghost.hidden=true
   $('#stops').hidden=!!drag
   for(const el of document.querySelectorAll('header,.bottom,.places,#vistas'))el.inert=active()
   if(!through)change(fly)
   if(!manual)(placing?$('#stops button'):person?$('#street'):stroll).focus({preventScroll:true})
 }
 function choose(held=false){
   if(blocked())return
   release()
   const s=state().scene.streets
   if(streets!==s){streets=s;streets.finish();atlas=null}
   const wasWalking=!!person
   const indoor=!!outside
   if(person?.board||indoor)relight()
   outside=null;person=null;placing=true;manual=held;spot=null
   game.enter(null)
   $('#walkUI').classList.remove('riding')
   show(!indoor&&(wasWalking||!held))
 }
 function enter(e,x,z,yaw=0,pitch=-.11){
   const point=streets.snap(x,z)
   if(!point)return
   reset()
   atlas??=compass(streets)
   person=pedestrian(streets,...point,yaw,pitch)
   game.enter(person,streets)
   dirty=true;tipTime=0;placing=false;manual=false
   show()
   if(e.pointerType==='mouse'||(!coarse&&!e.pointerType&&e.detail))capture()
 }
 // Enter at a street door or from its panorama label. Keep the street
 // avatar so a round trip also restores the direction of view and game.
 function visit(id,e){
   const scene=state().scene
   if(!person){
     if(streets!==scene.streets){streets=scene.streets;streets.finish();atlas=null}
     // A shortcut has no approach to retrace. Step off the threshold and
     // look out onto the square instead of into the door at arm's length.
     const [,,x,z]=venues[id],spot=streets.snap(x,z+.55)
     if(!spot)return
     atlas??=compass(streets)
     person=pedestrian(streets,...spot,Math.PI-.31,-.055)
     game.enter(person,streets)
   }
   reset()
   outside=person
   person=visitor(id,scene.visit(id));person.start=state().time
   manual=placing=false
   action=''
   ui.show(person)
   relight();dirty=true;show(false)
   if(!coarse&&e?.pointerType==='mouse')capture()
 }
 function leaveBuilding(){
   if(!outside)return
   reset();person=outside;outside=null;action=''
   tipTime=0;dirty=true;relight();show(false)
 }
 // A crossing is part of the current step. Keep the held keys, active
 // touch, gaze and pointer lock, and don't re-enter the render loop.
 function pass(p){
   const id=p.id||p.through,d=doors[id],lift=id==='rating'
   const x=lift?0:d.x,z=lift?0:d.z-d.inside
   if(!p.room){
     outside=p
     person=visitor(id,state().scene.visit(id))
     person.start=p.previewStart??state().time
     person.x=p.x-x;person.z=(lift?d.z:d.inside)-.027
     p.z=d.z+.145
     ui.show(person)
   }else{
     person=outside;outside=null
     person.x=p.x+x;person.z=d.z+.047
     person.previewStart=p.start
     tipTime=10
   }
   const side=p.room?1:-1
   person.goal=p.goal?[p.goal[0]+side*x,p.goal[1]+side*z]:null
   person.yaw=p.yaw;person.tilt=p.tilt
   person.through=null
   action='';steer=0;game.stop()
   document.body.classList.add('crossingDoor')
   show(false,true)
   relight()
 }
 function opening(){
   const p=person
   if(!p||p.room?.exterior)return
   const id=p.id||nearby(p)
   if(!id||id==='rating')return
   const d=doors[id],inside=!!p.room
   const x=inside?-p.x:d.x-p.x,z=(inside?d.inside:d.z)-p.z
   if((sin(p.yaw)*x+cos(p.yaw)*z)>abs(sin(p.yaw))*d.w+abs(Math.tan(p.tilt))*1.7+.03)return
   if(!inside)p.previewStart??=state().time
   return {d,id,room:p.room||state().scene.visit(id),start:p.previewStart}
 }
 function interact(e){
   if(!person||blocked()||!action)return false
   if(!person.room)return false
   if(action==='lift'){
     person.travel();dirty=true;wake()
   }else{
     release();ui.open(action)
   }
   return true
 }
 use.onclick=interact
 $('#readPage').onclick=()=>{if(person?.id==='ai'){release();ui.open('ai')}}
 $('#wallCopy').onclick=async()=>{
   try{
     await navigator.clipboard.writeText($('#prompt').value)
     $('#wallCopy span').textContent='Скопировано'
   }catch{$('#readPage').click()}
 }
 $('#outside').onclick=leaveBuilding
 function exit(fly=true){
   if(!active())return
   if(person?.board)relight()
   release();placing=manual=false;person=outside=null
   game.enter(null)
   show(fly)
 }
 function locate(e){
   const {basis,w,h}=state()
   const hit=groundPoint(basis,e.clientX,e.clientY,w,h)
   spot=hit&&streets.snap(...hit)
   ghost.hidden=!spot
   if(!spot)return
   const [x,z]=spot
   const [u,v]=projectPoint(basis,x,elevation(x,z),z)
   ghost.style.left=w*basis.ax+u+'px'
   ghost.style.top=h*basis.ay+v+'px'
   ghost.querySelector('span').textContent=neighborhood(x,z)
 }
 for(const [title,...args] of starts){
   const b=document.createElement('button')
   b.textContent=title
   b.onclick=e=>enter(e,...args)
   $('#stops').append(b)
 }
 $('#leave').onclick=()=>aiming?release():outside?leaveBuilding():exit()
 $('#restart').onclick=()=>{resume();$('#restart').hidden=true}
 $('#map').onclick=()=>choose()
 stroll.onclick=()=>{if(!active())choose()}
 stroll.onpointerdown=e=>{
   if(blocked()||e.button!==0||active())return
   stroll.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 }
 // Keep the original button and pointer capture alive when dragging into
 // the scene. A small tap instead presents an accessible set of start points.
 stroll.onpointermove=e=>{
   if(e.pointerId!==drag?.id)return
   if(!placing){
     if(hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
     const hand=drag;choose(true);drag=hand;$('#stops').hidden=true
   }
   locate(e)
 }
 stroll.onpointerup=stroll.onpointercancel=e=>{
   if(e.pointerId!==drag?.id)return
   drag=null
   if(!placing)return
   if(e.type==='pointerup'&&spot)enter(e,...spot,state().basis.yaw)
   else exit()
 }
 function toggleScooter(){
   const p=person
   if(!p||p.room||blocked())return
   p.toggle()
   steer=0
   // When taking a scooter, turn just far enough to ride past the rack.
   if(p.board){
     for(let j=0;j<=18;j++){
       const delta=Math.ceil(j/2)*.101*(j%2?-1:1),a=p.yaw+delta
       let clear=true
       for(let d=.18;d<4.3;d+=.16){
         if(streets.ground(p.x-d*sin(a),p.z-d*cos(a))!==2){clear=false;break}
       }
       if(clear){steer=delta;break}
     }
     if(matchMedia('(prefers-reduced-motion:reduce)').matches){p.yaw+=steer;steer=0}
   }
   $('#walkUI').classList.toggle('riding',p.board)
   board.querySelector('b').textContent=p.board?'Припарковать':'Взять самокат'
   relight();dirty=true;wake()
 }
 board.onclick=toggleScooter
 const desk=$('#cityDesk')
 desk.onclick=()=>{
   if(blocked()||desk.hidden||!person)return
   release()
   const ai=$('#ai')
   ai.showModal();ai.scrollTop=0
 }
 function moveStick(e){
   const r=pad.getBoundingClientRect(),u=e.clientX-r.left-r.width/2,v=e.clientY-r.top-r.height/2
   const k=max(r.width*.28,hypot(u,v))
   stick={id:e.pointerId,x:u/k,y:v/k}
   pad.querySelector('i').style.transform='translate('+u/k*r.width*.266+'px,'+v/k*r.width*.266+'px)'
   pad.classList.add('active')
   person.goal=null;wake()
 }
 pad.onpointerdown=e=>{
   if(!person||stick||blocked())return
   pad.setPointerCapture(e.pointerId);moveStick(e)
 }
 pad.onpointermove=e=>{if(stick?.id===e.pointerId&&person)moveStick(e)}
 pad.onpointerup=pad.onpointercancel=e=>{
   if(stick?.id===e.pointerId){
     stick=null;pad.classList.remove('active');pad.querySelector('i').style.transform=''
   }
 }
 function down(e){
   if(blocked()||e.button!==0||look)return
   if(person&&e.pointerType==='mouse'){
     if(aiming){
       if(person.room)interact(e)
       else if(!court.throw())game.hold(e.pointerId)
     }
     else capture()
     return
   }
   look={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:person?.yaw,tilt:person?.tilt}
   world.setPointerCapture(e.pointerId)
   if(placing)locate(e)
 }
 function move(e){
   if(blocked())return
   if(placing){locate(e);return}
   if(look?.id!==e.pointerId||!person)return
   const dx=e.clientX-look.x,dy=e.clientY-look.y
   if(hypot(dx,dy)<4&&!look.moved)return
   steer=0
   look.moved=true
   const {w}=state(),unit=2.46/min(1090,max(415,w))
   person.yaw=look.yaw+dx*unit
   person.tilt=clamp(look.tilt-dy*unit,-1.13,.91)
   person.goal=null;dirty=true;wake()
 }
 function up(e){
   if(look?.id!==e.pointerId)return
   const moved=look.moved
   look=null
   if(e.type!=='pointerup'||blocked())return
   const {basis,w,h}=state()
   if(placing){
     locate(e)
     if(spot)enter(e,...spot,basis.yaw)
   }else if(!moved&&person){
     if(!person.room&&game.armed){game.action(e.clientX,e.clientY);return}
     const hit=groundPoint(basis,e.clientX,e.clientY,w,h,person.room?person.height:elevation(person.x,person.z))
     if(!hit)return
     const len=hypot(hit[0]-person.x,hit[1]-person.z)
     person.goal=hit.map((x,i)=>{const a=i?person.z:person.x;return a+(x-a)*min(1,12/len)})
     wake()
   }
 }
 const codes=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']
 document.addEventListener('keydown',e=>{
   if(!active()||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return
   if(e.code==='Escape'){
     e.preventDefault()
     if(!e.repeat)placing?exit():release()
     return
   }
   if(blocked())return
   if(placing)return
   if(e.code==='Tab'&&aiming)release()
   if(e.code==='KeyM'&&!e.repeat){choose();return}
   if(e.code==='KeyE'&&!e.repeat&&interact(e))return
   if(person.room){
     if(e.code==='KeyQ'&&!e.repeat){leaveBuilding();return}
     if(e.code==='KeyP'&&person.id==='ai'&&!e.repeat){release();ui.open('ai');return}
     if(!codes.includes(e.code))return
   }
   if(e.code==='KeyF'&&!e.repeat){game.toggle();return}
   if(e.code==='KeyE'&&!e.repeat){if(!game.armed&&!game.start())toggleScooter();return}
   if(e.code==='KeyV'&&game.armed&&!e.repeat){game.sound();return}
   if(e.code==='KeyP'&&!e.repeat){desk.click();return}
   if(e.code==='Space'&&(aiming||!e.target.closest('button'))){
     if(e.repeat||court.throw()||game.hold('space'))e.preventDefault()
     return
   }
   if(!codes.includes(e.code))return
   e.preventDefault();person.goal=null;keys.add(e.code);wake()
 })
 document.addEventListener('keyup',e=>{
   if(e.code==='Space')game.stop('space')
   keys.delete(e.code)
 })
 for(const type of ['pointerup','pointercancel'])document.addEventListener(type,e=>game.stop(e.pointerId),true)
 function blur(){if(drag&&placing)exit();else if(active()||aiming)release();else reset()}
 window.addEventListener('blur',blur)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
 function view(w,h){
   if(person)return person.view(w,h)
   if(manual)return state().basis
   const dist=80
   return {x:0,y:0,z:-6,yaw:0,tilt:.72,dist,ax:.5,ay:.49,size:min(w/67,h/83)}
 }
 function update(dt,t,pose){
   if(!person)return false
   const key=k=>+keys.has(k)
   let p=person
   const turn=key('ArrowLeft')-key('ArrowRight')
   if(turn)steer=0
   const align=steer*min(1,dt*11)
   steer-=align
   if(abs(steer)<.003)steer=0
   p.yaw+=turn*dt*1.67+align
   const dx=key('KeyD')-key('KeyA')+(stick?.x||0)
   const dz=key('KeyS')+key('ArrowDown')-key('KeyW')-key('ArrowUp')+(stick?.y||0)
   const moved=p.move(dx,dz,dt,t,pose,key('ShiftLeft')||key('ShiftRight'))
   if(p.through){pass(p);p=person;dirty=true}
   const fresh=dirty||moved||!!turn||!!align
   dirty=false
   if(p.room){
     action=ui.update(p,state().w,state().h)
     return fresh
   }
   court.update(p,dt,game.armed||!!p.board)
   game.update(dt,court.active)
   const door=doors[nearby(p)]
   action=''
   use.hidden=true
   atlas(p,pose,t,fresh||game.busy,game.marks,game.armed)
   const dock=p.parking()
   board.hidden=!dock&&!p.board
   desk.hidden=game.armed||p.board||p.z<25||p.z>34||abs(p.x-28.8)>4.4
   const label=(e,s)=>{if(e.textContent!==s)e.textContent=s}
   label($('#quarter span'),neighborhood(p.x,p.z))
   label(board.querySelector('b'),p.board?(dock?'Припарковать':'Сойти'):'Взять самокат')
   tipTime+=dt
   const intro=!game.underway&&tipTime<9&&p.steps<65
   const atDoor=door&&cos(p.yaw)>.45&&abs(p.x-door.x)<1.5&&p.z-door.z<4
   label($('#hint span'),p.note||(atDoor?(p.board?'Сойди с самоката для входа':'Пройди через открытую дверь'):'')||court.hint||game.hint||(game.armed?'':aiming?(intro&&!p.board?'WASD — идти · Shift — бег · Мышь — обзор':''):
     coarse?(intro&&!p.board?'Слева джойстик · Свайп для обзора':''):'Клик по улице — обзор мышью'))
   return fresh
 }
 function extras(list,bar){
   const p=person
   if(p?.room){
     if(p.room.animate)list.push(...p.room.animate(p.room.exterior?p.height:state().time-p.start))
     return
   }
   court.extras(list,state().scene.hoops)
   if(p?.board)list.push([bar,p.x,eyes(p.x,p.z,true),p.z,p.yaw,0,0,0,-p.tilt])
   if(p){
     const {cookies,arcade}=state().scene
     game.extras(list,cookies,arcade)
   }
 }
 return {active,input,down,move,up,view,update,extras,visit,exit,opening,
   get atLift(){return person&&!person.room&&Math.abs(person.x-40.65)<17&&Math.abs(person.z+59.34)<16},
   overlay(...args){if(!person?.room){game.overlay(...args);court.overlay(...args)}},
   get room(){return person?.room},get indoor(){return !!person?.room&&!person.room.exterior},get taken(){return docks.indexOf(person?.rack)},get walking(){return !!person}}
}

import {thieves,advance,clearWay,colours,snatchTime,flee} from './chase.js'
import {cacheSpot} from './arcade-model.js'
import {swarm,visible,floorAt} from './swarm.js'
import {crumbs} from './crumbs.js'
import {anchor,onScreen,targets,volley,spray,aim,contacts} from './game-hud.js'
const {sin,cos,abs,min,max,hypot,atan2,round}=Math
const $=s=>document.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const touch=matchMedia('(pointer:coarse)').matches
const label=(el,str)=>{if(el.textContent!==str)el.textContent=str}
const limit=touch?5:4
const range=(p,c)=>hypot(c.x-p.x,c.z-p.z)
export function hunt({recapture,refresh,locked}){
 const button=$('#hunt'),track=$('#tracker'),prize=$('#prize'),card=$('#caught')
 const cache=$('#cache'),wave=$('#wave'),counter=wave.querySelector('strong'),mute=$('#mute'),fire=$('#fire'),fx=crumbs()
 const held=new Set(),interval=.16
 let fan,muted=false
 function sound(){
   muted=!muted;fx.mute(muted)
   mute.setAttribute('aria-pressed',muted)
   mute.title=(muted?'Включить':'Выключить')+' звук (V)'
 }
 mute.onclick=sound
 let p,streets,pack=[],clock=0,waiting=0,notice=0,origin,target,left=0,finished=false,enabled=!reduced
 let arena,items=[],age=0,cool=0,hit=0,near=false,frameW,frameH,steps=0,bob=0,walk=0
 function toast(text,seconds){
   prize.textContent=text
   notice=seconds
 }
 function clearCard(){
   target=null;card.hidden=true
 }
 function reset(){
   onCourt=false
   pack=[];waiting=clock=0;arena=null;items=[];near=false;hit=cool=0
   clearCard();fx.reset();stop();fan=null
   wave.hidden=cache.hidden=fire.hidden=track.hidden=true
   $('#street').classList.remove('arcade')
   toast('',0)
   button.hidden=!p
   status()
 }
 function status(){
   const active=enabled&&!finished
   const n=pack.filter(c=>c.done).length
   label(button.querySelector('span'),arena?'К прогулке':finished?'Ещё раз':active?
     pack.some(c=>c.stolen)?'Данные · '+n+'/'+pack.length:'Охота на куки':'Поймать куки')
   button.title=arena?'Закончить игру':active?'Завершить охоту':'Начать охоту'
   button.classList.toggle('hunting',active||!!arena)
 }
 function enter(person,map){
   if(arena)enabled=false
   p=person;streets=map;age=0
   reset()
 }
 function toggle(){
   if(!p)return
   enabled=arena?false:!enabled||finished
   finished=false
   reset();refresh()
 }
 button.onclick=toggle
 function redeem(){
   if(!target||card.hidden||!p||arena)return false
   target.done=true
   clearCard();fx.collect()
   finished=pack.every(c=>c.done)
   toast(finished?'Все данные снова у тебя!':'Блок возвращён',finished?3.5:1.35)
   track.hidden=true;status();refresh()
   return true
 }
 $('#removeCookie').onclick=redeem
 function escape(){
   const c=target
   clearCard()
   if(flee(streets,c,p,pack))toast('Убежал! Ищи новую метку',1.65)
 }
 function start(){
   if(!p||p.board||!near||arena)return false
   reset()
   enabled=false;finished=false
   arena=swarm(streets,p)
   label(counter,'0')
   pack=arena.pack
   $('#street').classList.add('arcade')
   fire.hidden=!touch;wave.hidden=false
   fx.collect()
   toast('Дробовик найден!',1.4)
   status();refresh()
   if(!touch&&!locked())recapture()
   return true
 }
 cache.onclick=()=>start()
 function action(x=frameW/2,y=frameH/2){
   if(!arena)return redeem()
   if(cool>0)return true
   fan=volley(items,x,y,frameW,frameH,age*17)
   cool=interval;fx.pop(!!fan.hits.length);refresh()
   return true
 }
 function collect(c){
   if(!arena.hit(c))return
   fx.burst(c.x,floorAt(c)+.49,c.z,c.i)
   if(arena.score===1)toast('Нашествие куки!',1.15)
   label(counter,String(arena.score))
   hit=.16
 }
 function hold(id){
   if(arena)held.add(id)
   return action()
 }
 function stop(id){
   if(id===undefined)held.clear()
   else held.delete(id)
 }
 fire.onpointerdown=e=>{
   if(e.button!==0||!arena)return
   e.preventDefault();fire.setPointerCapture(e.pointerId);hold(e.pointerId)
 }
 fire.onlostpointercapture=e=>stop(e.pointerId)
 fire.onclick=e=>{if(!e.detail)action()}
 let onCourt=false
 function update(dt,court){
   if(onCourt!==court)button.hidden=!!(court&&!clock)
   onCourt=court
   if(!p)return
   age+=dt
   if(notice>0&&(notice-=dt)<=0)toast('',0)
   if(arena){
     cool=max(0,cool-dt);hit=max(0,hit-dt)
     walk=max(0,walk-dt*6)
     if(steps!==p.steps){bob+=dt*10;walk=1;steps=p.steps}
     if(fan){
       contacts(fan,1-cool/interval,collect)
       if(!cool)fan=null
     }
     arena.tick(dt,frameW,frameH)
     if(held.size&&!cool)action()
     return
   }
   near=!p.board&&range(p,cacheSpot)<2.71&&visible(streets,p,cacheSpot)
   if(!enabled||finished)return
   if(!pack.length){
     if(onCourt){waiting=0;return}
     if(waiting===0)origin={x:p.x,z:p.z}
     if(range(origin,p)>.55){waiting=0;return}
     waiting+=dt
     if(waiting<.72)return
     if(abs(p.tilt)>.41||p.committed||streets.ground(p.x,p.z)!==2){waiting=0;return}
     pack=thieves(streets,p)
     if(pack.length<3){pack=[];enabled=false;status();toast('Выйди на просторный тротуар и начни охоту',3);return}
     origin={x:p.x,z:p.z}
   }
   if(clock<snatchTime&&range(origin,p)>1.8){reset();return}
   const last=clock
   clock+=dt
   if(target&&(left-=dt)<=0)escape()
   let nearest,dist=Infinity
   for(const c of pack){
     if(c.done)continue
     advance(c,clock,dt,p)
     const d=range(p,c)
     if(c.stolen&&d<dist){nearest=c;dist=d}
   }
   if(last<snatchTime&&clock>=snatchTime){
     toast('Куки украли данные! Найди их на карте',3.3);status()
   }
   if(!nearest||clock<3.3||p.board||target&&!card.hidden){track.hidden=true;return}
   if(nearest.hidden&&(!nearest.next||hypot(nearest.u-p.x,nearest.v-p.z)>.14)){
     nearest.next=nearest.bearing(p,nearest)
     nearest.u=p.x;nearest.v=p.z
   }
   const aim=nearest.next||nearest
   const angle=atan2(aim.x-p.x,p.z-aim.z)+p.yaw
   track.hidden=false
   track.style.setProperty('--packet',colours[nearest.i])
   track.querySelector('i').style.transform='rotate('+angle+'rad)'
   label(track.querySelector('b'),max(1,round(dist))+' м')
 }
 function overhead(w,h,screen){
   if(p.committed||finished||clock<3.3){card.hidden=true;return}
   for(const c of pack){
     if(c.done||!c.hidden||target&&c!==target||range(c,p)>3.35)continue
     const pt=screen(c.x,floorAt(c)+.85,c.z)
     if(!onScreen(pt,w,h)||!clearWay(streets,p,c))continue
     if(!target){
       target=c;left=limit
       card.style.setProperty('--packet',colours[c.i])
       label($('#askCookie'),['Запомнить маршрут?','Удалить куки?','Поделиться данными?'][c.i])
       label($('#removeCookie b'),c.i===1?'Удалить':'Отказаться')
       if(notice>0)toast('',0)
     }
     track.hidden=true;card.hidden=false
     card.style.setProperty('--left',max(0,left/limit))
     card.classList.toggle('urgent',left<1.25)
     anchor(card,pt[0],pt[1]-10,w,h,97,141)
     return
   }
   card.hidden=true
 }
 function overlay(g,w,h,dt,point){
   frameW=w;frameH=h
   if(arena){
     items=targets(g,w,h,point,pack,streets,p)
     spray(g,w,h,fan?.dots,1-cool/interval,reduced)
     aim(g,w,h,items,cool/interval,hit,pack,p,reduced)
   }else{
     overhead(w,h,point)
     const pt=point(cacheSpot.x,.68,cacheSpot.z)
     const show=near||!p.board&&range(p,cacheSpot)<6&&onScreen(pt,w,h)&&visible(streets,p,cacheSpot)
     cache.hidden=!show||!card.hidden
     if(!cache.hidden){
       cache.classList.toggle('near',near)
       label(cache.querySelector('span'),near?'Взять дробовик':'Дробовик')
       const fixed=near&&!onScreen(pt,w,h)
       anchor(cache,fixed?w/2:pt[0],fixed?h*.67:pt[1],w,h,104,135)
     }
   }
   fx.draw(g,w,h,dt,(...v)=>{const pt=point(...v);return pt[2]?pt:null})
 }
 function extras(list,models,props){
   if(!p)return
   if(!arena&&range(p,cacheSpot)<26){
     const {x,z}=cacheSpot
     list.push([props.stand,x,0,z],[props.prop,x,.304+(reduced?0:.028*sin(age*2.5)),z,.37],[props.glare,x,.144,z,age*.77])
   }
   if(arena){
     const k=reduced?0:max(0,cool/interval)**2
     const sway=reduced?0:walk*.013
     const pose=[.208+sin(bob)*sway,-.236+cos(2*bob)*sway*.61,-.788+k*.074,.177+k*.013,k,0,0,.097+k*.18]
     list.held=[[props.prop,...pose],[props.hands,...pose]]
   }
   for(const c of pack){
     if(c.done||!arena&&clock<c.i*.22)continue
     const {x,z,yaw}=c,y=floorAt(c)
     if(arena&&frameW){
       const dx=x-p.x,dz=z-p.z,depth=-dx*sin(p.yaw)-dz*cos(p.yaw)
       const f=max(.55*frameW,min(.88*frameW,.78*frameH))
       if(depth<-.8||abs(dx*cos(p.yaw)-dz*sin(p.yaw))>(depth+1.8)*frameW/(2*f)+.7)continue
     }
     const stride=sin(c.stride)
     const bounce=c.hidden?.009*(1+sin(clock*4+c.i)):.029*abs(stride)
     list.push([c.angry?models.angry:models.body,x,y+bounce,z,yaw])
     if(c.stolen&&!c.angry)list.push([models.loot[c.i],x,y+bounce,z,yaw])
     for(const s of [-1,1]){
       const step=.071*s*stride
       list.push([models.foot,x+s*.127*cos(yaw)+step*sin(yaw),y+abs(step)*.57,z-s*.127*sin(yaw)+step*cos(yaw),yaw,0,0,0,-step*3.4])
     }
   }
 }
 return {enter,toggle,extras,update,overlay,action,start,hold,stop,sound,
   get armed(){return !!arena},
   get underway(){return clock>=snatchTime},
   get hint(){
     if(arena)return arena.score?'':touch?'Коснись куки или зажми кнопку огня':'Зажми ЛКМ или пробел · Звук V'
     if(enabled&&!finished&&!pack.length&&abs(p.tilt)>.41)return 'Посмотри вдоль улицы, чтобы начать охоту'
     return ''
   },
   get marks(){return pack},
   get busy(){return notice>0||fx.busy||target||!!arena||enabled&&!finished&&p&&(!pack.length?!onCourt&&abs(p.tilt)<=.41&&streets.ground(p.x,p.z)===2:pack.some(c=>!c.hidden&&!c.done))}}
}

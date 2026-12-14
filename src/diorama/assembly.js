import {overview,interpolate,cameraFor,projectPoint} from './ride.js'
import {traffic} from './traffic.js'
import {waterTraffic} from './river.js'
import {lamps} from './district.js'
import {atmosphere} from './weather.js'

const $=q=>document.querySelector(q)
const clamp=x=>Math.max(0,Math.min(1,x))
// The walkthrough reuses the live WebGL renderer, its meshes and the traffic
// simulation. A private clock keeps seeking independent of the user's trip.
export function assembly(reduced,state,restore){
 const panel=$('#assembly'),grid=$('#cells'),list=$('#parts'),run=$('#run')
 const weights=panel.dataset.parts.split(',').map(Number)
 const steps=[
   ['#ffcc50','Обложка города','Пока загружается 3D-сцена, видна миниатюра города. Вместе с заголовком и первыми стилями она помещается в первые 14 КБ.'],
   ['#f4acc4','Интерфейс города','Метки над зданиями работают как меню. Фабрика открывает галерею работ, а башня — рейтинг проектов.'],
   ['#4ed7c5','Рельеф и улицы','Реку задаёт кривая. По ней браузер строит берега, а деревья собирает из нескольких простых фигур.'],
   ['#ff9373','Здания','Одна функция рисует целую улицу. Меняем высоту, цвет фасада и число окон, чтобы дома отличались.'],
   ['#83baff','Транспорт','Пять автобусов собраны по одной схеме. Код задаёт маршруты и повороты колёс. Кадры поездки рисует браузер.'],
   ['#e69bff','Прогулка и игры','Прогулка, самокаты, баскетбол и погоня за куки работают в том же городе. Все печеньки используют общую модель.'],
   ['#b1dc6d','Графика и свет','Один параметр меняет небо, окна, воду и фонари. Для ночи вторая копия города не нужна.']
 ]
 const count=steps.length,last=count-1
 let frame,previous,elapsed=0,index=0,playing=false,sun=-1,drawn=-1,manual=false
 const cells=[],groups=[]
 const active=()=>panel.open
 function add(i,amount){
   for(let j=0;j<amount;j++){
     const dot=document.createElement('i')
     dot.dataset.part=i
     if(i>=0)dot.style.background=steps[i][0]
     grid.append(dot);cells.push(dot)
   }
 }
 function setup(){
   // The second step adds the real city labels to the same first-frame image.
   const cover=document.createElement('img'),keys=panel.querySelector('.mapKeys')
   cover.src=$('#preview').src
   cover.alt='Панорама города'
   keys.parentNode.prepend(cover)
   keys.querySelector('strong').prepend($('.brand svg').cloneNode(true))
   for(const id of ['museum','depot','tower'])keys.append($('#'+id+' span').cloneNode(true))
   steps.forEach(([color,name],i)=>{
     add(i,weights[i])
     const b=document.createElement('button')
     b.style.setProperty('--t',color)
     b.innerHTML=name+'<b>≈ '+weights[i]+' КБ</b>'
     b.onclick=()=>select(i,false)
     groups.push(b);list.append(b)
   })
   add(-1,200-cells.length)
   const free=200-weights.reduce((a,b)=>a+b,0)
   list.insertAdjacentHTML('afterend','<footer>Свободно ≈ '+free+' КБ<span>Доли оценены при сборке</span></footer>')
   grid.onclick=e=>{
     const i=+e.target.dataset.part
     if(i>=0)select(i,false)
   }
 }
 function fly(i){
   for(const a of panel.getAnimations({subtree:true}))a.cancel()
   if(reduced)return
   const box=grid.getBoundingClientRect(),{W,H}=state()
   const small=W<760&&H>W,cover=i<2&&panel.querySelector('figure').getBoundingClientRect()
   if(i===1){
     const keys=panel.querySelector('.mapKeys')
     keys.parentNode.querySelector('img').animate({top:['4%','25%']},{duration:650,easing:'ease-in-out'})
     let delay=410
     for(const control of [keys.firstElementChild,...keys.querySelectorAll('span+span'),keys.children[1]]){
       control.animate({opacity:[0,1],scale:['.65','1']},{delay,duration:300,fill:'backwards',easing:'ease-out'})
       delay+=245
     }
   }
   const tx=cover?cover.x+cover.width/2:W*(small?.5:.63),ty=cover?cover.y+cover.height/2:H*(small?.52:.45)
   let n=0
   for(const el of cells)if(+el.dataset.part===i){
     const r=el.getBoundingClientRect()
     const x=tx-r.x+(i===3?n/weights[i]*2-1:Math.sin(n*17))*(cover?cover.width*.38:W*.23),y=ty-r.y+Math.cos(n*47)*(cover?cover.height*.29:H*.07)
     const move=(a,b,s)=>'translate('+a+'px,'+b+'px) scale('+s+')'
     el.animate([{transform:'none'},{transform:move(.43*x,.48*y-box.height*.41,1.36),opacity:1,offset:.55},
       {transform:move(x,y,.95),opacity:1,offset:.88},{transform:move(x,y,1.9),opacity:0}],
       {duration:930,delay:890*n++/weights[i],easing:'ease-in-out'})
   }
 }
 const duration=4850
 function label(){
   run.textContent=elapsed===duration&&index===last?'↻  Ещё раз':playing?'Ⅱ  Пауза':'▶  Пуск'
 }
 function select(i,auto){
   index=i;playing=auto;manual=!auto&&!reduced;previous=0;elapsed=reduced&&!playing?duration:0
   panel.dataset.step=i
   if(i===2)document.body.style.setProperty('--reveal',reduced?'100%':'0%')
   const [color,title,text]=steps[i]
   panel.style.setProperty('--tone',color)
   panel.querySelector('aside strong').textContent='0'+(i+1)+' / 0'+count+'  ·  '+title+'  ≈ '+weights[i]+' КБ'
   panel.querySelector('aside p').textContent=text
   for(const [j,b] of groups.entries())b.setAttribute('aria-pressed',i===j)
   for(const el of cells)el.style.opacity=+el.dataset.part===i||+el.dataset.part<0?'1':'.42'
   label();fly(i);redraw()
 }
 function toggle(){
   if(!playing&&elapsed===duration){
     if(index===last)select(0,true)
     else select(index+1,true)
   }else{
     playing=!playing;manual=false;previous=0;label();redraw()
     for(const a of panel.getAnimations({subtree:true}))playing?a.play():a.pause()
   }
 }
 const next=d=>select((index+d+count)%count,false)
 run.onclick=toggle
 run.previousElementSibling.onclick=()=>next(-1)
 run.nextElementSibling.onclick=()=>next(1)
 panel.onkeydown=e=>{
   if(e.key==='Escape'){e.stopPropagation();return}
   if(['ArrowLeft','ArrowRight',' '].includes(e.key)){
     e.preventDefault();e.stopPropagation()
     if(e.key===' ')toggle()
     else next(e.key==='ArrowLeft'?-1:1)
   }
 }
 function tick(now){
   frame=0
   if(!active())return
   if(previous&&now-previous<30&&(playing||manual)){redraw();return}
   if(previous&&!document.hidden&&(manual||playing))elapsed=Math.min(duration,elapsed+now-previous)
   previous=now
   if(playing&&elapsed===duration){
     if(index<last){select(index+1,true);return}
     playing=false;label()
   }
   panel.style.setProperty('--progress',((index+elapsed/duration)/count))
   if(index===2)document.body.style.setProperty('--reveal',(reduced?100:100*clamp((elapsed-300)/1510))+'%')
   // Only the last five stages need WebGL. The two intro steps have no backdrop.
   if(index>=2)draw(index-1,elapsed/1000)
   if(manual&&elapsed>=(index===last?4000:2500))manual=false
   if((playing||manual)&&!document.hidden)redraw()
 }
 function redraw(){if(active()&&!frame)frame=requestAnimationFrame(tick)}
 function open(){
   if(!state().render||active())return
   if(!cells.length)setup()
   panel.showModal()
   document.body.classList.add('assembling')
   run.focus()
   sun=drawn=-1
   select(0,!reduced)
 }
 for(const el of document.querySelectorAll('[data-assembly]'))el.onclick=e=>{
   e.preventDefault()
   if(state().render)open()
   else window.open(panel.querySelector('a').href,'_blank','noopener')
 }
 panel.addEventListener('close',()=>{
   document.body.classList.remove('assembling')
   document.body.style.removeProperty('--reveal')
   cancelAnimationFrame(frame);frame=0
   restore()
 })
 document.addEventListener('visibilitychange',()=>{previous=0;redraw()})
 function draw(i,s){
   const {W,H,render,scene,drawSky,context}=state()
   if(!render)return
   const small=W<760&&H>W,ax=small?.5:.5+Math.min(342,W*.32)/W*.46
   const ay=small?.54:.46,m=Math.min(W*(small?1:.68),H*(small?.58:1))
   const aerial={...overview(W,H),ax,ay:ay+.085,size:m/44}
   const street={x:-5.6,y:.85,z:5.45,dist:11,size:m/(small?8:10.7),yaw:-.38,tilt:.32,ax,ay}
   const feet={x:0,y:.65,z:.4,dist:2.75,size:m/(small?4.1:3.54),yaw:0,tilt:.17,ax,ay}
   const k=reduced?1:clamp((s-.48)/1.64)
   const p=i<=2?aerial:i===3?interpolate(aerial,street,k):i===4?interpolate(street,feet,k):interpolate(feet,aerial,k)
   const night=i===5?reduced?1:clamp((s-1.47)/2.34):0
   const t=28.55+(i-3)*duration/1000+s
   const camera=cameraFor(p,W,H,[night,0,(1-night)*(.18+3*night)])
   camera.time=t
   const rise=i===2?k:1
   const fixed=[...scene.fixed,[scene.museum],[scene.roof]]
   const empty=i===1||!rise
   camera.rise=rise<1?rise:0
   const pose=traffic(scene,t),extras=waterTraffic(scene,pose,t)
   if(i===4||i===5&&k<1)pose.models=pose.models.filter(([mesh,x,,z])=>!mesh.dye||Math.abs(x)>3||z>4||z<0)
   if(!empty)extras.push(...scene.hands())
   if(i===4||i===5&&k<1){
     const {body,foot,loot}=scene.cookies
     for(let j=0;j<3;j++){
       const x=(j-1)*1.11,z=(j===1?.45:0)+.52*Math.sin((t-34)*.94),y=Math.abs(Math.sin(t*9+j))*.05
       extras.push([body,x,y,z,0],[loot[j],x,y,z,0])
       for(let side of [-1,1])extras.push([foot,x+side*.127,0,z+side*Math.sin(t*9+j)*.09,0])
     }
   }
   drawSky?.(p,t,night)
   render.drive(camera,empty?fixed.filter(([o])=>o.terrain):fixed,i<3?[]:pose.models,extras,sun!==rise||drawn!==i)
   sun=rise;drawn=i
   context.clearRect(0,0,W,H)
   const point=(...v)=>{
     const [x,y,u]=projectPoint(p,...v)
     return [W*ax+x,H*p.ay+y,u]
   }
   if(i>=3)atmosphere(context,W,H,p.size,point,t,pose.buses,lamps,null,false,night)
 }
 return {open,active,redraw}
}

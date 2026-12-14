import {civic} from './civic.js'
import {lookout,shaft,altitude} from './lookout.js'
import {dispatch} from './dispatch.js'
import {mill} from './mill.js'
import {sight} from './pavement.js'
import {routes,terminals} from './traffic.js'
import {doors} from './doors.js'
const {min,max,abs,hypot,cos,sin,round,ceil}=Math
const $=q=>document.querySelector(q)
const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches

// Each address has a safe landing on the pavement, including when entering
// from a cutaway on the skyline. Kept separate from interior coordinates.
export const venues={
 ai:['Мэрия','Войти в мэрию',28.8,28.7,civic],
 rules:['Депо','Войти в депо',0,-33.45,dispatch],
 gallery:['Фабрика','Войти на фабрику',-76,-40.2,mill],
 rating:['Башня рейтинга','Войти в лифт',40.65,-55.03,lookout],
 mail:['Почта','Войти на почту',-15.615,23.73,(m,s)=>civic(m,s,true)]
}
export function nearby(p){
 for(const id in doors){
   const {x,z}=doors[id]
   if(p.z>=z&&hypot(p.x-x,p.z-z)<17)return id
 }
}
const byLift=p=>abs(p.x-shaft[0])<3.03&&abs(p.z-shaft[1])<.62
const ease=v=>v*v*(3-2*v)
// Retain the same movement convention as on the street. Interior furniture
// has a tiny local footprint list rather than another city-sized nav grid.
export function visitor(id,room){
 const [x,z,yaw,tilt]=room.entry
 const lift=room.exterior
 const door=doors[id]
 const origin=lift?x:0,limit=lift?door.z:door.inside
 const p={x,z,yaw,tilt,goal:null,id,room,height:0,motion:null,
   view(w,h){
     return sight(p.x,p.z,p.yaw,p.tilt,false,w,h,p.height+(lift?.054:.054*min(1,limit-p.z)))
   },
   travel(){
     const up=!p.height
     if(p.motion||!lift||!up&&!byLift(p))return
     p.goal=null
     const angle=2.352-p.yaw
     p.motion={up,t:0,from:p.tilt,seatX:p.x-x,seatZ:p.z-z,angle:up?Math.atan2(sin(angle),cos(angle)):0,
       dx:up?-2.68:p.x-x,dz:up?.295:p.z-z}
   },
   move(dx,dz,dt,t,pose,run){
     p.through=null
     if(p.motion){
       const m=p.motion
       const prev=m.t,u=m.t=reduced?1:min(1,m.t+dt/5.2)
       p.yaw+=m.angle*(ease(min(1,u*3))-ease(min(1,prev*3)))
       const position=m.up?u:1-u
       const side=ease(max(0,(position-.79)/.21))
       p.height=altitude*ease(min(1,position/.79))
       const seat=m.up?1-ease(min(1,u*5)):0
       p.x=x+side*m.dx+seat*m.seatX;p.z=z+side*m.dz+seat*m.seatZ
       p.tilt=m.from+((m.up?.356:-.015)-m.from)*ease(u)
       if(u===1)p.motion=null
       return true
     }
     if(p.goal){
       dx=p.goal[0]-p.x;dz=p.goal[1]-p.z
     }else{
       const a=cos(p.yaw),b=sin(p.yaw)
       ;[dx,dz]=[dx*a+dz*b,dz*a-dx*b]
     }
     const len=hypot(dx,dz)
     if(len<.047){p.goal=null;return false}
     if(!dt)return false
     const speed=dt*(run?3.8:2.17)
     const scale=p.goal?min(1,speed/len):speed/max(len,1)
     const parts=ceil(scale*len/.07)
     const [left,right,near,far]=room.bounds
     const free=(a,b)=>{
       if(!p.height&&abs(a-origin)<door.w-.096&&b>=limit){
         if(dz>0)p.through='out'
         return false
       }
       if(lift&&!p.height)return abs(a-x)<1.11&&b>z-.054&&b<limit
       return a>=left&&a<=right&&b>=near&&(b<=far||!lift&&b<limit&&abs(a)<door.w-.096)&&
        !room.blocks.some(([cx,cz,w,d])=>abs(a-cx)<w*.5+.17&&abs(b-cz)<d*.5+.17)
     }
     const before=[p.x,p.z]
     for(let i=0;i<parts&&!p.through;i++){
       const x=p.x+dx*scale/parts,z=p.z+dz*scale/parts
       if(free(x,p.z))p.x=x
       if(free(p.x,z))p.z=z
     }
     if(p.x===before[0]&&p.z===before[1]){p.goal=null;return false}
     return true
   }
 }
 return p
}
const steps=[
 ['Первый кадр','В первый рейс положи HTML и стили, которые сразу покажут замысел. В нашем городе это заголовок и лёгкая картинка с панорамой.'],
 ['Сцена обретает форму','Здесь уже можно описать геометрию. Один набор деталей и несколько правил собирают разные дома, деревья и целые улицы.'],
 ['Свет и материалы','Вместо фотографии каждого фасада можно передать программу, которая рисует окна, смешивает цвета и расставляет тени.'],
 ['Город оживает','Часть места отведи под интерактивность. Например, маршруты автобусов задаются точками, а движение между ними считает браузер.'],
 ['Последние штрихи','Место для самой запоминающейся детали. Это может быть вид с крыши, музыка или целая игра. Если всё готово раньше, последний автобус можно не заполнять.']
]
function timetable(i){
 const dialog=$('#departures')
 $('#boardTrip').value=i
 const buttons=[...dialog.querySelectorAll('button[data-trip]')]
 for(const [j,b] of buttons.entries())b.setAttribute('aria-pressed',i===j)
 $('#lineName').textContent=terminals[i]+' · рейс 0'+(i+1)
 $('#lineTotal').textContent=14*(2**(i+1)-1)+' из 434 КБ'
 $('#lineLoad').textContent='+'+routes[i]+' КБ'
 $('#lineTask').textContent=steps[i][0]
 $('#lineDetail').textContent=steps[i][1]
 const g=$('#lineMap').getContext('2d')
 g.clearRect(0,0,264,144)
 g.drawImage(document.querySelectorAll('#lines canvas')[i],0,0,264,144)
}
export function interiorUI(){
 const wall=$('#noticePage'),use=$('#usePlace'),name=$('#quarter span'),note=$('#hint span'),meter=$('#altimeter')
 const panel=$('#departures')
 const label=(el,v)=>{if(el.textContent!==v)el.textContent=v}
 wall.querySelector('p').textContent=$('#prompt').value
 for(const [i,n] of routes.entries()){
   const b=document.createElement('button')
   b.textContent=n+' КБ';b.dataset.trip=i
   b.onclick=()=>timetable(i)
   panel.querySelector('section').append(b)
 }
 function clear(){
   document.body.removeAttribute('data-visit')
   previous=''
   meter.hidden=wall.hidden=use.hidden=true
   $('#leave span').textContent='←  В город'
 }
 function show(p){
   document.body.dataset.visit=p.id
   wall.querySelector('p').scrollTop=0
   $('#wallCopy span').textContent='Скопировать'
   $('#leave span').textContent='←  На улицу'
   $('#map').title='Карта города'
   label(name,venues[p.id][0])
   $('#cityDesk').hidden=$('#board').hidden=true
   $('#restart').querySelector('span').textContent=p.id==='gallery'?'Запустить конвейер':'Запустить движение'
   wall.hidden=p.id!=='ai'
   note.textContent=''
 }
 // Project the HTML notice onto the inner face of the wooden frame.
 // Use homogeneous coordinates so the text remains real, sharp DOM type.
 function notice(p,w,h){
   const v=p.view(w,h),a=cos(v.yaw),b=sin(v.yaw),c=cos(v.tilt),d=sin(v.tilt)
   function project(x,y,z,i=0){
     const k=b*x+a*z,q=i-k*c-y*d
     return [(a*x-b*z)*v.size+q*w*v.ax,(k*d-y*c)*v.size+q*h*v.ay,0,q]
   }
   wall.style.transform='matrix3d('+[...project(0,0,3.88/640),...project(0,-2.4/396,0),0,0,1,0,...project(3.6-v.x,3.167-v.y,-2.15-v.z,1)]+')'
 }
 // A small floor plan replaces the street map while inside. Its axes match
 // the local coordinates used by collision checks and the first-person view.
 const map=$('#map canvas').getContext('2d')
 let previous=''
 function floorPlan(p){
   const key=[p.id,round(20*p.x),round(20*p.z),round(60*p.yaw)].join('/')
   if(key===previous)return
   previous=key
   const {room,id}=p
   const [x,u,z,v]=room.bounds,k=189/max(u-x,v-z)
   const X=a=>124+(a-(u+x)/2)*k,Y=a=>124+(a-(v+z)/2)*k
   const rect=(x,z,w,d,c)=>{map.fillStyle=c;map.fillRect(X(x),Y(z),w*k,d*k)}
   map.fillStyle='#679c9c';map.fillRect(0,0,248,248)
   rect(x,z,u-x,v-z,'#faebcc')
   for(const [a,b,w,h] of room.blocks)rect(a-w/2,b-h/2,w,h,'#3f6b73')
   const stops=room.platforms||[room.action||shaft]
   const dot=(a,b,r,c)=>{
     map.fillStyle=c;map.beginPath();map.arc(X(a),Y(b),r,0,7);map.fill()
   }
   if(room.exit)rect(-.62,room.exit[1]-.17,1.24,.49,'#15af8f')
   if(id==='ai'||id==='mail'){
     dot(-2.2,-.2,12,'#e67043');dot(2.65,-.2,12,'#ffa91c')
   }else for(const [i,[a,b]] of stops.entries()){
     dot(a,b,12,'#17324a')
     dot(a,b,9,['#ffb00b','#26b7a3','#ec5750','#6a83db','#f09735'][i])
   }
   map.save();map.translate(X(p.x),Y(p.z));map.rotate(-p.yaw)
   map.fillStyle='#1a729638';map.beginPath();map.moveTo(0,0);map.arc(0,0,87,-2.22,-.92);map.fill()
   map.beginPath();map.moveTo(0,-20);map.lineTo(14,14);map.lineTo(0,8);map.lineTo(-14,14);map.closePath()
   map.lineWidth=7;map.lineJoin='round';map.strokeStyle='white';map.stroke();map.fillStyle='#183446';map.fill()
   map.restore()
 }
 function update(p,w,h){
   const {room,id}=p
   floorPlan(p)
   if(id==='ai')notice(p,w,h)
   const dist=([x,z])=>hypot(p.x-x,p.z-z)
   const door=room.exit&&dist(room.exit)<1.68&&cos(p.yaw)<-.47
   const set=(title,key,tip='')=>{
     use.hidden=!title
     label(use.querySelector('span'),title)
     label(note,tip)
     return key
   }
   if(door)return set('','','Через дверь — на улицу')
   if(id==='ai'||id==='mail'){
     const post=id==='mail'
     const a=p.x-sin(p.yaw)*1.45
     if(a<-.41)return set(post?'Подать работу':'Регистрация работы','apply')
     if(a>.41)return post?set('Взвесить HTML','weight'):set('Открыть промт','ai')
     return set('','',post?'← Подать работу     ·     Весы →':'← Регистрация     ·     Промт для ИИ →')
   }
   if(id==='rules'){
     const i=room.platforms.reduce((a,v,j)=>dist(v)<dist(room.platforms[a])?j:a,0)
     const close=dist(room.platforms[i])<2.32
     return set(close?'Рейс 0'+(i+1)+' · '+routes[i]+' КБ':'Все рейсы',close?'trip'+i:'trip0',close?'':'Подойди к своему автобусу')
   }
   if(id==='gallery')return set('Работы лиги','exhibition',dist(room.action)>3?'Подойди к конвейеру':'')
   const top=p.height===altitude&&!p.motion
   label(name,top?'Смотровая площадка':'Панорамный лифт')
   meter.hidden=!p.motion
   if(p.motion){
     label(meter,(p.motion.up?'↑  ':'↓  ')+round(p.height/altitude*16)+' / 16')
     return set('','')
   }
   if(top&&!byLift(p))return set('','', 'Лифт отмечен на плане')
   return set(top?'Спуститься на лифте':'Подняться на крышу','lift',top?'Можно обойти башню по кругу':'')
 }
 function open(key){
   if(key.startsWith('trip')){timetable(+key.slice(-1));key='departures'}
   const el=$('#'+key)
   el.showModal();el.scrollTop=0
 }
 return {show,update,open,clear}
}

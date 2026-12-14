// All of these are local illustrations. Clicking a vehicle explains its
// network role without contacting a crawler, analytics or third party.
export const services=[
 ['Поисковый робот','Обходит страницы','Робот идёт по ссылкам, чтобы найти новые страницы для поисковой выдачи.'],
 ['Аналитика','Собирает события','Счётчик может отправить на сервер событие, например просмотр страницы или нажатие кнопки.'],
 ['Подключение','Едет к другому серверу','Для загрузки ресурса с другого сервера браузеру может понадобиться ещё одно соединение.']
]
const {sin,cos,PI,atan2,hypot}=Math
export const boulevard=x=>14.5+3.68*sin((x+8)*PI/26.15)**2
export const south=x=>32+6.8*sin((x+8)*.053)**2-3.34*sin((x+8)*.108)**3
// The front boulevard, the southern half of the rotary and the park road.
// Sample their actual painted centrelines, with a small smoothing kernel at joins.
const points=[]
function road(n,fn){
 for(let j=0;j<n;j++)points.push(fn(j/n))
}
road(46,t=>[-8+22*t,boulevard(-8+22*t)])
road(32,t=>[18.15-4.04*cos(t*PI),14.93+4.04*sin(t*PI)])
road(22,t=>[22.19+12.31*t,14.5])
road(50,t=>[34.5+6*sin(t*PI)**2,14.5+t*(south(34.5)-14.5)])
road(96,t=>[34.5-t*42.5,south(34.5-t*42.5)])
road(35,t=>[-8,32-17.5*t])
const len=points.length
const at=i=>points[(i+len)%len]
const path=points.map((_,i)=>{
 let x=0,z=0
 for(let j=-6;j<=6;j++){
   const [u,v]=at(i+j),w=(7-Math.abs(j))/49
   x+=w*u;z+=w*v
 }
 return [x,z]
})
const lengths=[0]
for(let j=0;j<len;j++){
 const [x,z]=path[j],[u,v]=path[(j+1)%len]
 lengths.push(lengths[j]+hypot(u-x,v-z))
}
function pos(t){
 const d=((t%30+30)%30)/30*lengths[len]
 let lo=0,hi=len
 while(lo+1<hi){
   let m=(lo+hi)>>1
   if(lengths[m]>d)hi=m
   else lo=m
 }
 const [x,z]=path[lo],[u,v]=path[hi%len],k=(d-lengths[lo])/(lengths[hi]-lengths[lo])
 return [x+k*(u-x),z+k*(v-z)]
}
// Three cars, one green phase per car. Keep the original lane timing on
// the west arm where the school bus and the delivery van share the road.
export const offsets=[4.5,14.5,24.5]
export const green=9.6
function drive(t){
 const phase=(t%30+30)%30,release=offsets[0]+green-10
 if(phase<1.1||phase>=24)return phase
 if(phase<2.1)return 1.6-.5*(phase-2.1)**2
 if(phase<release)return 1.6
 if(phase<release+1)return 1.6+.5*(phase-release)**2
 // Recover the stop and both ramps gradually, before the park.
 const k=(24-phase)/(23-release)
 return phase-(release-1.1)*k*k*(3-2*k)
}
export function serviceAt(t){
 const d=drive(t)
 const [x,z]=pos(d),[a,b]=pos(d-.18),[u,v]=pos(d+.18)
 return [x,-.082,z,atan2(b-v,u-a)]
}
export function serviceModels(model){
 return ['#0b9c9c','#ffb71b','#e9453e'].map((tone,i)=>{
   const g=model(),{box:b,cyl:c,ball}=g
   const cream='#fff4d9',ink='#213447',glass='@#184662',tire='#282c34'
   const w=[.79,1.29,1.09][i]
   b(0,.36,0,w*2,.412,1.06,tone,.116)
   b(0,.207,0,w*2+.02,.136,1.13,cream,.045)
   b(i===1?.768:-.102,.718,0,i===1?.782:w*1.301,.505,.981,glass,.108)
   b(i===1?.75:-.102,.975,0,i===1?.84:w*1.342,.135,1.007,cream,.061)
   if(i===1)b(-.476,.867,0,1.649,1.054,1.11,tone,.106)
   if(!i){
     c(-.11,1.197,0,.044,.084,.425,ink,7)
     ball(-.11,1.414,0,.147,.147,.147,'!#ffcc55',8)
   }
   for(let k of [-1,1]){
     b(w,.422,k*.344,.043,.136,.225,'!#ffefb3',.035)
     b(-w,.421,k*.367,.043,.134,.163,'!#ff5338')
     for(let h of [-1,1]){
       c(h*w*.617,.216,k*.486,.218,.218,.16,tire,10,PI/2)
       c(h*w*.617,.216,k*.576,.107,.107,.022,cream,8,PI/2)
     }
     if(i===1){
       b(-.48,.867,k*.56,1.04,.755,.02,cream,.05)
       for(let j=0;j<3;j++)b(-.738+j*.245,.743+j*.069,k*.579,.169,.19+j*.142,.023,ink)
     }else{
       b(.071,.729,k*.496,.09,.506,.067,tone)
       if(i===0)ball(.408,.774,k*.21,.063,.088,.073,'!#a9fcff',7)
     }
   }
   return g.ready()
 })
}

import {serviceAt,offsets} from './network.js'
// Each line describes intersections, not animation keyframes. Construct tangent
// straights and circular corners once, sampled by distance at the rear axle.
const {PI,cos,sin,atan2}=Math
export const routeX=18.15,front=5.45,rear=-30.45,turnRadius=4.4,axle=.90,wheelbase=axle+1.43
export const routes=[14,28,56,112,224],duration=90,gap=duration/5,channel=-18
export const terminals=['Центральный','Школьный','Портовый','Деловой','Большое кольцо']
const mod=(v,m)=>(v%m+m)%m
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
export const angle=d=>atan2(sin(d),cos(d))
const bearing=(a,b)=>atan2(a[1]-b[1],b[0]-a[0])
function roadPath(points,R=turnRadius){
 let [x,z]=points[0],heading=bearing(points[0],points[1]),total=0
 const tangents=[]
 function add(dist,turn=0){
   const u=x,v=z,a=heading,r=R*Math.sign(turn)
   const point=r?d=>[u+r*(sin(a+d/r)-sin(a)),v+r*(cos(a+d/r)-cos(a))]
              :d=>[u+d*cos(a),v-d*sin(a)]
   tangents.push({at:total,point})
   ;[x,z]=point(dist)
   total+=dist;heading+=turn
 }
 for(let i=1;i<points.length;i++){
   const here=points[i],next=points[i+1]
   const turn=next?angle(bearing(here,next)-heading):0
   const len=Math.hypot(here[0]-x,here[1]-z)-R*Math.tan(Math.abs(turn)*.5)
   if(len<0)throw Error("Insufficient turning radius")
   add(len)
   if(Math.abs(turn)>1e-5)add(Math.abs(turn)*R,turn)
 }
 let j=0
 const arc=d=>{
   while(j+1<tangents.length&&d>=tangents[j+1].at)j++
   return tangents[j].point(d-tangents[j].at)
 }
 // Arc tables are shared by the wheels, the cabin, and the chase camera.
 const count=Math.ceil(total/.08),step=total/count
 const raw=Array.from({length:count},(_,i)=>arc(i*step))
 const path=raw.map((_,i)=>{
   let x=0,z=0
   for(let k=-9;k<=9;k++){
     const [u,v]=raw[mod(i+2*k,count)],w=(10-Math.abs(k))/100
     x+=u*w;z+=v*w
   }
   return [x,z]
 })
 const at=i=>path[mod(i,count)]
 for(let i=0;i<count;i++)at(i).push(bearing(at(i-1),at(i+1)))
 for(let i=0;i<count;i++){
   const a=at(i-2)[2],b=at(i+2)[2]
   at(i).push(Math.atan(wheelbase*angle(b-a)/(4*step)),bearing(at(i-56),at(i+82)))
 }
 function road(d){
   const i=mod(d,total)/step,k=i%1,p=at(Math.floor(i)),q=at(Math.floor(i)+1)
   const lerp=j=>p[j]+(j===2||j===4?angle(q[j]-p[j]):q[j]-p[j])*k
   const a=lerp(2)
   return [lerp(0)+1.43*cos(a),-.104,lerp(1)-1.43*sin(a),a,lerp(3),lerp(4)]
 }
 function nearest(x,z){
   let index,dist=Infinity
   for(let i=0;i<count;i++){
     const v=(at(i)[0]-x)**2+(at(i)[1]-z)**2
     if(v<dist){dist=v;index=i}
   }
   const [u,v,a]=at(index)
   return index*step+(x-u)*cos(a)-(z-v)*sin(a)
 }
 return {road,length:total,nearest}
}
const X=routeX
export const crossings=[
 {x:X,arrive:68,depart:69.75,label:'TIMEOUT',message:'Ждём ответа'},
 {x:-X,arrive:10,depart:11.75,label:'TCP RESET',message:'Соединение сброшено'}
]
export const loading=5.42,pallet=14
export const drops=[{x:.9,label:'Браузер',name:'Сердце'},{x:10,label:'Почта',name:'Письмо'}]
const gate=(t,end)=>clamp(Math.min(t*4,(end-t)*4))
const mix=(a,b,t)=>a+(b-a)*t
function leg(t,start,end,x,y){
 const T=end-start,tau=Math.min(1.05,T*.4),u=Math.min(T,Math.max(0,t-start))
 const k=u<tau?u*u/(2*tau):u>T-tau?T-tau-(T-u)**2/(2*tau):u-tau/2
 return x+(y-x)*k/(T-tau)
}
export const lines=routes.map((_,id)=>{
 const bay=id*5-10,origin=[bay+1.43,rear]
 const coast=[[-38,rear],[-44,rear+1.62],[-50,rear+1.62],[-56,rear]]
 const outbound=[
   [[-X,rear],[-X,front]],
   [[-X,rear],[-X,14.5],[-43,14.5],[-53,24.5],[-53,32],[-8,32],[-8,front]],
   [...coast,[-91,rear],[-91,-56.8],[-61,-56.8],[-61,front]],
   [[-X,rear],[-X,front]],
   [...coast,[-61,rear],[-61,14.5],[-8,14.5],[-8,front]]
 ][id]
 const inbound=id===3?[[61,front],[61,-56.8],[34.5,-56.8],[34.5,rear]]
   :id===4?[[110,front],[110,rear]]:[[X,front],[X,rear]]
 const path=roadPath([origin,...outbound,...inbound,origin])
 const bridges=crossings.map((b,k)=>{
   if(k===1?id===2||id===4:id>=3)return null
   const at=path.nearest(b.x,channel)
   return {...b,at,stop:at-(k?10.1:10.8)}
 })
 if(id===3)bridges[1].arrive+=1
 const unload=drops.map((p,i)=>{
   const arrive=[34,43,51,22,35][id]+i*7.5
   return {...p,arrive,depart:arrive+3.86,stop:path.nearest(p.x-3.21,front)}
 })
 const stops=[bridges[1],...unload,bridges[0],{stop:path.length,arrive:duration}].filter(Boolean)
 function distance(t){
   let time=loading,x=0
   for(const stop of stops){
     if(t<=(stop.depart??duration))return leg(t,time,stop.arrive,x,stop.stop)
     x=stop.stop;time=stop.depart
   }
   return path.length
 }
 return {...path,distance,bridges,bay,unload}
})
// The port avenue and the western park both follow the wheel paths.
const port=lines[2],west=port.nearest(-57,rear),east=port.nearest(-37,rear)
export function harbourRoad(t){
 const [x,,z,a]=port.road(west+t*(east-west))
 return [x-1.43*cos(a),z+1.43*sin(a)]
}
const park=lines[1],start=park.nearest(-X,10.45),end=park.nearest(-8,10.45)
const count=Math.ceil((end-start)/.35)
export const detour=Array.from({length:count+1},(_,i)=>{
 const [x,,z,a]=park.road(start+(end-start)*i/count)
 return [x-1.43*cos(a),z+1.43*sin(a)]
})
function cargo(scene,models,bus,loc){
 const [x,y,z,a]=bus,t=loc.phase
 const c=cos(a),s=sin(a)
 const {bay,unload}=loc.line,doorX=bay-1.78
 let aboard=0
 for(let j=0;j<pallet;j++){
   const far=j>=7,dest=unload[far?1:0],col=6-j%7
   const m=scene.people[far?4:0] // red heart first, blue mail second
   const dt=t-dest.arrive,off=dt-.215-col*.292
   const on=t-.25-j*.265
   const seat=-1.78+j%7*.49,row=far?-.279:.279
   if(t>=loading){
     const refill=ease((t-7-j*.89)/1.6)
     if(refill>0)models.push([m,doorX+(j%7)*.51,0,rear-2.72-(far?.51:0)-(1-refill)*.68,0])
   }
   if(t<loading){
     if(on<0){
       // Each bay has two colour-sorted rows. Both groups remain visible
       // while the next load accumulates at the station.
       const step=Math.max(0,j%7-Math.max(0,(t-.25-(far?7*.265:0))/.265))
       models.push([m,doorX+step*.51,0,rear-2.72-(far?.51:0),0])
       continue
     }
     if(on<.5){
       const k=ease(on/.5)
       models.push([m,doorX,k*.65,mix(rear-2.72-(far?.51:0),rear-.38,k),a])
       continue
     }
   }else if(off>=0){
     if(off>=gap-.42)continue
     const x1=dest.x-.61-(6-col)*.485
     if(off<.535){
       const k=ease(off/.535)
       models.push([m,mix(x+seat,dest.x,k),.65,mix(z+row,z+.41,k),a])
     }else if(off<.924){
       const k=ease((off-.535)/.389)
       models.push([m,dest.x,.65*(1-k),mix(z+.41,front+1.66,k),a])
     }else if(off<1.492){
       const k=ease((off-.924)/.568)
       models.push([m,mix(dest.x,x1,k),.24*k,mix(front+1.66,7.56,k),a])
     }else{
       // A column of pixels unfolds upwards, then the finished panel retracts
       // through the slot in the station plinth ahead of the next delivery.
       const k=ease((off-1.492)/.354),sink=ease((dt-7.09-.061*col)/.88)
       if(sink<1)models.push([scene.tiles?.[(far?7:0)+6-col]??m,x1,.24,7.56,0,0,0,(.32+.68*k)*(1-sink)])
     }
     if(off<.535)aboard++
     continue
   }
   const k=ease((on-.5)/.72)
   const X=mix(1.78,seat,k),Z=mix(.38,row,k)
   models.push([m,x+c*X+s*Z,y+.754,z-s*X+c*Z,a])
   aboard++
 }
 loc.aboard=aboard
}
export function traffic(scene,time){
 const {rides,people}=scene,buses=[],models=[],locations=[]
 for(let i=0;i<5;i++){
   const line=lines[i],phase=mod(time-i*gap,duration),d=line.distance(phase)
   const [x,y,z,a,steering,heading]=line.road(d)
   const door=Math.max(gate(phase,loading),...line.unload.map(p=>gate(phase-p.arrive,p.depart-p.arrive)))
   models.push([rides[i],x,y,z,a,door,0,steering])
   buses.push([x,y,z,a])
   locations.push({line,d,phase,heading,steering})
 }
 for(let i=0;i<5;i++){
   cargo(scene,models,buses[i],locations[i])
   models[i][6]=locations[i].aboard
 }
 const bridges=crossings.map(({arrive,depart},k)=>{
   const u=mod(time-arrive+1.52,gap)
   const lift=ease(u/1.18)*(1-ease((u-1.76)/(depart-arrive-.26)))
   // No live deck can lift until both the tail and the front overhang clear.
   const clear=locations.every(({d,line})=>!line.bridges[k]||d<line.bridges[k].at-8.12||d>line.bridges[k].at+5.28)
   return clear?lift:0
 })
 for(let i=0;i<14;i++){
   const u=mod(time*.036+1.87*i,2)
   let x=(Math.min(u,2-u)-.5)*20,z=i%2?1.73:-10.32
   if(i===0){x=6.87+sin(time*.5)*1.54;z=9.48}
   models.push([people[(i+1)%5],x,0,z,0])
 }
 scene.signals?.(time,models)
 const cars=offsets.map(k=>serviceAt(time+k))
 if(scene.cars)cars.forEach((v,i)=>models.push([scene.cars[i],...v]))
 return {models,buses,bridges,locations,cars}
}

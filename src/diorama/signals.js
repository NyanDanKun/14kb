import {lines,gap,duration} from './traffic.js'
import {boulevard,green} from './network.js'

// Find each end of the occupied interval on the eastbound approach.
// Include the rear overhang at the mail stop and both curved approaches
// from the school. The timings are derived once, not sampled every frame.
function arrivals(x){
 const mail=x===-11.86
 const spans=[]
 lines.forEach((line,id)=>{
   if(mail&&id!==4)return
   function when(edge){
     const stop=line.unload[0].arrive
     let a=stop-9,b=stop+14
     for(let i=0;i<14;i++){
       const t=(a+b)/2,[u,,v]=line.road(line.distance(t))
       if(u<x+edge||!mail&&v>11.6)a=t
       else b=t
     }
     return b+id*gap
   }
   spans.push([when(-3.35)-.54,when(3.35)+.12])
 })
 return spans
}
const paths=[[-6,-4.94,1.8,8.34],[4.85,5.94,1.8,8.34,3.62],[-11.86,-12.95,11.3,17.7],[2,.92,14.1,21.1]]
const lights=new Map(paths.map(([x])=>[x,x===2?[[green,12.48]]:arrivals(x)]))
// Road lamps are indexed red / amber / green. The crossing stays closed
// through amber. A walker can reserve enough clear time to reach the kerb.
function phase(x,t,margin=0){
 const period=x===2?10:duration
 for(const [start,end] of lights.get(x)){
   const u=((t-start)%period+period)%period
   if(u<end-start)return 2
   if(u<end-start+.6||u+margin>=period)return 1
 }
 return 0
}
export const canCross=(x,t,margin=0)=>!lights.has(x)||phase(x,t,margin)===0

export function buildSignals(model,ground){
 const {box:b,cyl:c}=ground
 const ink='#243b49',dark='#142635',gold='#ffa927',cream='#fff1c6'
 const led=['!#ff2618','!#ffb600','!#06fca0'],half=Math.PI/2
 for(let i=0;i<12;i++)b(2,-.067,boulevard(2)+(i-5.5)*.51,1.44,.012,.254,cream)
 b(.75,-.067,boulevard(.75),.116,.012,5.19,cream)
 // The pole, housing, visors and dark lenses stay in the cached street.
 // Swap only the lit elements of the pair in a single draw per crossing.
 const pairs=[]
 for(const [x,a,n,s,bottom=a] of paths){
   const mesh=led.map(()=>model(0,-1,0))
   for(const [u,z] of [[a,n],[bottom,s]]){
     c(u,.052,z,.093,.123,.312,ink,8)
     c(u,1.15,z,.037,.053,2.03,ink,7)
     for(const h of [.26,.39,1.866])c(u,h,z,.056,.056,.066,gold,7)
     b(u,1.45,z,.38,.743,.206,ink,.042)
     b(u,1.82,z,.4,.041,.278,gold)
     for(const d of [-1,1]){
       const v=z+d*.11
       b(u,1.45,v,.332,.676,.015,dark)
       b(u,1.46,v+d*.039,.353,.026,.113,ink)
       for(const [i,g] of mesh.entries()){
         const y=i?1.632:1.291,k=i?0:.067,lit=led[i?0:2]
         const w=v+d*.014
         // Upright on red, walking on green. Shapes still read without hue.
         g.cyl(u,y+.099,w,.034,.034,.016,lit,8,half)
         g.box(u,y+.014,w,.056,.101,.016,lit)
         for(const a of [-1,1]){
           g.box(u+a*(.055+k*.1),y+.012,w,.027,.097,.014,lit,0,0,0,a*k*12)
           g.box(u+a*(.023+k*.48),y-.074,w,.032,.116,.016,lit,0,0,0,a*k*10)
         }
       }
     }
     b(u,2.286,z,.232,.806,.336,ink,.044)
     b(u,2.686,z,.304,.037,.354,cream)
     for(const [i,g] of mesh.entries()){
       const h=2.531-i*.246
       c(u-.117,h,z,.107,.107,.033,dark,10,0,0,half)
       b(u-.164,h+.11,z,.155,.022,.24,ink)
       g.cyl(u-.138,h,z,.086,.086,.014,led[i],10,0,0,half)
     }
   }
   pairs.push([x,mesh.map(g=>[g.ready(),0,1,0,0])])
 }
 return {signals(t,models){for(const [x,variants] of pairs)models.push(variants[phase(x,t)])}}
}

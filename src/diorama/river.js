import {crossings,gap,routeX,channel} from './traffic.js'
import {berth} from './quay.js'
import {fleet} from './fleet.js'
// Flat throats at the two abutments keep the piers square with the road.
// The river, embankments and boat pilots all sample the same centre line.
export function meander(x){
 const u=Math.abs(x)
 if(u>=14)return -Math.sign(x)*1.65*Math.min(1,Math.max(0,(u-22)/9))**2
 const a=x*Math.PI/14
 return -4.58*Math.sin(a)*Math.cos(a*.5)**2
}
const ink='#214759',cream='#fbebc6',white='#fff8de'
const colours=['#ec5836','#157e91']
// A separate arch stays open to walkers as the adjacent road lifts for
// the launches. Both landings meet the pavement flat.
const walkX=-14.03
export function bridgeHeight(x,z){
 const d=z-channel
 return Math.abs(x-walkX)>.86||Math.abs(d)>=6?0:1.36*Math.cos(d*Math.PI/12)**2
}
function arch(g){
 const {box:b,cyl:c,rod:r}=g
 const teal='#186359',brass='#f9b53c'
 for(let j=0;j<=24;j++){
   const z=channel-6+j*.5,y=bridgeHeight(walkX,z)
   // The top faces pass through the same samples used for the camera.
   const next=bridgeHeight(walkX,z+.5),a=-Math.atan2(next-y,.5)
   function beam(x,lift,w,h,col){
     b(x,(y+next-h*Math.cos(a))*.5+lift,z+.25-h*.5*Math.sin(a),w,h,Math.hypot(.5,next-y)+.005,col,0,a)
   }
   if(j<24)beam(walkX,0,1.72,.105,j%2?'#e7b780':'#eec28e')
   for(const s of [-1,1]){
     const x=walkX+s*.80
     if(j<24){
       beam(x,.062,.123,.238,teal)
       beam(x,.814,.082,.072,brass)
       r(x,y+.381,z,x,next+.381,z+.5,.021,teal,5)
     }
     if(j%2)continue
     c(x,y+.417,z,.032,.052,.752,teal,7)
     if(!j||j===24){
       b(x,.157,z,.2,.314,.204,cream,.025)
       c(x,.92,z,.085,.068,.226,'!#ffdf97',8)
       c(x,1.055,z,.031,.119,.091,teal,8)
     }
   }
 }
}
// Separate, local hinge geometry so one scalar opens a pair of leaves.
function leaf(g,side,color){
 const {box:b,rod:r}=g
 b(0,-.196,side*2,5.85,.18,3.994,'~#59707b')
 for(let s of [-1,1]){
   b(s*2.8,-.253,side*2,.23,.38,4,color)
   b(s*2.51,-.093,side*2,.06,.018,4,cream)
   for(let j=0;j<=4;j++)b(s*2.8,.27,j*side,.103,.78,.108,color)
   for(let j=0;j<4;j++){
     r(s*2.8,.07,side*j,s*2.8,.615,side*(j+1),.047,color,5)
     r(s*2.8,.615,side*j,s*2.8,.07,side*(j+1),.047,color,5)
   }
   b(s*2.8,.654,side*2,.129,.12,4,color)
   b(s*2.8,.736,side*2,.09,.058,4,cream)
   b(s*2.8,.762,side*3.98,.16,.13,.16,'!#ff5315')
   b(s*1.12,-.41,side*2,.135,.32,3.94,ink)
 }
 for(let j=0;j<4;j++){
   b(0,-.367,side*(.32+j),5.58,.154,.12,ink)

 }
}
function tug(g){
 const {box:b,cyl:c}=g
 b(0,.144,0,3.17,.427,1.31,ink,.19)
 b(0,.367,0,3.19,.174,1.361,'#fe6538',.08)
 b(0,.476,0,3.12,.068,1.31,cream)
 b(.59,.781,0,1.01,.611,1.07,cream,.068)
 b(.59,.91,0,1.049,.315,1.099,'@#257087',.035)
 b(.59,1.15,0,1.24,.153,1.18,'#f6b32e',.047)
 for(let i=0;i<3;i++)b(-1.22+i*.47,.807,0,.43,.592,1.02,['#f5ad3d','#449497','#ec684d'][i])
 for(let s of [-1,1])for(let x of [-1,0,1])c(x,.29,s*.69,.16,.16,.086,'#193e50',12,Math.PI/2)
 c(.59,1.57,0,.028,.038,.76,ink)
 c(.59,1.978,0,.062,.062,.12,'!#fff7c4')
}
export function river(model,ground){
 const {box:b,cyl:c,sign}=ground
 const leaves=[]
 const bank=(side,x)=>channel+meander(x)+4*side
 ground.strip(-31,31,x=>bank(-1,x),x=>bank(1,x),-1.145,-1.86,'#30b3bf')
 for(const side of [-1,1]){
   const z=channel+side*4
   const edge=x=>bank(side,x),road=()=>side>0?-10.8:-27.55
   // Each strip is a single continuous ruled surface, including the quay wall.
   ground.strip(-31,31,edge,road,-.105,-1.75,'~#707984')
   for(const [a,b] of [[-31,-21.17],[-15.05,15.05],[21.17,31]]){
     const path=()=>side>0?(Math.abs(a+b)>36?-11.4:-10.6):-27.41
     ground.strip(a,b,x=>edge(x)-side*.018,path,0,-.212,side>0?'#e3cfae':'#d9cdba')
     ground.strip(a,b,x=>edge(x)-side*.05,x=>edge(x)+side*.34,.024,-1.19,'#b08363')
     ground.strip(a,b,x=>edge(x)-side*.083,x=>edge(x)+side*.33,.049,-.107,'#ffe0aa')
     const gate=side>0&&a<berth.x&&b>berth.x
     const walk=a<walkX&&b>walkX
     const posts=walk?[walkX+.91]:[]
     for(let i=a+.54;i<b-.25;i+=1.33)
       if((!walk||i>walkX+1.1)&&(!gate||Math.abs(i-berth.x)>berth.gate+.24))posts.push(i)
     if(gate)posts.push(berth.x-berth.gate,berth.x+berth.gate)
     posts.sort((u,v)=>u-v)
     for(const [k,i] of posts.entries()){
       const Z=edge(i)+side*.22
       c(i,.252,Z,.047,.076,.55,ink,7)
       const p=posts[k+1]
       if(p!==undefined&&!(gate&&i<berth.x&&p>berth.x)){
         ground.rod(i,.399,Z,p,.399,edge(p)+side*.22,.027,ink,5)
       }
     }
   }
   for(let i=0;i<2;i++){
     const {x,label}=crossings[i],tone=colours[i]
     const segment=model()
     leaf(segment,side,tone)
     leaves.push({mesh:segment.ready(),side,i,x,z:z-side*8})
     for(let dx of [-2.85,2.85]){
       const X=x+dx
       b(X,-.68,z,.84,1.15,.87,'#857765',.06)
       b(X,.91,z+side*.26,.405,2.09,.42,tone,.04)
       b(X,1.956,z+side*.26,.57,.12,.57,cream)
       c(X,2.13,z+side*.26,.193,.193,.26,'!#ffcf5d',10)
       b(X,.01,z+side*.45,.69,.245,.96,ink,.044)
       b(X,.664,z+side*.26,.433,.214,.46,cream)
     }
     // Road names are on the two approaches and readable in either direction.
     const board=x+(i?2.22:2.85)
     for(let yaw of [0,Math.PI])sign(board,1.47,z+side*.26+.24*Math.cos(yaw),1.72,.46,label,cream,ink,yaw)
     b(board,1.47,z+side*.26,1.81,.527,.472,ink,.035)
     b(x,-.087,z+side*.84,4.75,.017,.142,'#f3c45d')
   }
 }
 const ship=model(),footbridge=model()
 tug(ship);arch(footbridge)
 return {leaves,ship:ship.ready(),footbridge:footbridge.ready(),offshore:fleet(model)}
}
// The two launches are half a circuit apart. Arrival at each bridge is
// unchanged. Only the eastbound run spends time alongside the pontoon.
const start=crossings[1].arrive,half=2*gap,speed=6
const offset=crossings[0].arrive-start
const east=offset+gap*Math.round(1-offset/gap)
const ramp=1.4,hold=2.2
// Each bridge uses 1 s at full speed + 1 s easing to cruise. The two
// half-speed docking ramps together cost another ramp seconds of cruise.
const cruise=(2*routeX-3*speed)/(east-3-ramp-hold)
const moor=1.5+ramp*.5+(routeX+berth.x-1.5*speed)/cruise
const arrival=(start+moor)%half
export const dockSchedule={arrive:arrival,depart:arrival+hold,period:half}
function approach(t,length,span){
  // Integral of smoothstep: velocity and acceleration meet at each joint.
  const integral=x=>x*x*x*(1-.5*x)
  if(t<=1)return speed*t
  if(t<=2)return speed*t+(cruise-speed)*integral(t-1)
  if(t<span-ramp)return speed*1.5+cruise*(t-1.5)
  return length-cruise*ramp*integral((span-t)/ramp)
}
export function sailing(t){
 const {PI,sin,cos,atan2}=Math
 const u=((t-start)%(half*2)+half*2)%(half*2)
 const lane=1.04,r=9.74
 const slope=x=>(meander(x+.03)-meander(x-.03))/.06
 // Keep full speed for the first and last second near each bridge.
 // The longer bus headway is absorbed by both bends and the S-channel.
 function travel(q,span,length){
   const t=Math.min(q,span-q)
   const v=(length*.5-1.5*speed)/(span*.5-1.5)
   const u=Math.min(1,Math.max(0,t-1))
   const dist=speed*t+(v-speed)*(u*u*.5+Math.max(0,t-2))
   return q<span*.5?dist:length-dist
 }
 function bend(q,side){
   const b=travel(q,gap,PI*r)/r
   const x=side*(routeX+r*sin(b)),dx=side*r*cos(b)
   return [x,channel+meander(x)+side*lane*cos(b),atan2(side*lane*sin(b)-slope(x)*dx,dx)]
 }
 function docking(q){
   if(q>=moor&&q<=moor+hold)return [berth.x,berth.z,0]
   const x=q<moor?approach(q,routeX+berth.x,moor)-routeX
     :routeX-approach(east-q,routeX-berth.x,east-moor-hold)
   const s=slope(x),z=channel+meander(x)+lane*Math.hypot(1,s)
   // Align parallel before closing the last lateral gap so the bow and
   // stern clear the fenders. Outside the bend use the ordinary lane.
   const k=Math.min(1,Math.abs(x-berth.x)/3.5),f=k*k*(3-2*k)
   return [x,berth.z+f*(z-berth.z),-Math.atan(s)*f]
 }
 if(u<east)return docking(u)
 if(u<east+gap)return bend(u-east,1)
 if(u<3*gap){
   const x=routeX-travel(u-east-gap,half-east,2*routeX),s=slope(x)
   return [x,channel+meander(x)-lane*Math.hypot(1,s),PI-Math.atan(s)]
 }
 return bend(u-3*gap,-1)
}
export function waterTraffic(scene,pose,t){
 const moving=scene.leaves.map(({mesh,x,z,i,side})=>[mesh,x,0,z,0,0,5,0,-side*pose.bridges[i]*1.19])
 moving.push([scene.spray,0,0,0,0,t])
 scene.offshore(moving,t)
 const launches=moving.launches=[]
 for(const offset of [0,2*gap]){
   const [x,z,a]=sailing(t+offset)
   // Pack the falloff near the mooring into the heading vector's length.
   const power=1+Math.min(1,Math.hypot(x-berth.x,z-berth.z)*1.67)
   launches.push(x,z,Math.cos(a)*power,Math.sin(a)*power)
   moving.push([scene.ship,x,-1.23+.033*Math.sin(t*2.7+offset),z,a])
 }
 return moving
}

import {overview,projectPoint} from './ride.js'
const {sin,cos,abs,exp,log}=Math
const bound=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
// Cursor anchor on the ground plane. Sky rays are limited at the horizon,
// otherwise a slight change near the horizon would move the view by miles.
function anchor(p,w,h,x,y){
 const a=p.yaw,c=cos(p.tilt),s=sin(p.tilt),f=p.dist*p.size
 const up=(h*p.ay-y)/f
 const d=bound((p.dist*s+p.y)/Math.max(.001,s-up*c),p.dist*.2,p.dist*2.7)
 const r=(x-w*p.ax)*d/f,z=p.dist*c-d*(c+s*up)
 return [p.x+r*cos(a)+z*sin(a),p.y+p.dist*s+d*(up*c-s),p.z-r*sin(a)+z*cos(a)]
}
export function zoomAt(p,w,h,next,x,y,plan,sector){
 const sample=anchor(p,w,h,x,y)
 let u=p.dx*next*overview(w,h,1,0,0,plan,sector).size/p.size,v=p.dy
 const view=dx=>overview(w,h,next,dx,v,plan,sector)
 for(let i=0;i<2;i++){
   const a=view(u),delta=a.dx>0?-1:1,b=view(a.dx+delta)
   const [left]=projectPoint(a,...sample),[right]=projectPoint(b,...sample)
   if(abs(right-left)<.05)break
   u=a.dx+bound((x-w*.5-left)*delta/(right-left),-w*.4,w*.4)
 }
 const a=view(u)
 v+=y-a.ay*h-projectPoint(a,...sample)[1]
 return [a.dx,v]
}
export function animation(reduced){
 let dx=0,dy=0,vx=0,vy=0,pivot,last=0,target=1
 function reset(value){
   dx=dy=vx=vy=last=0;target=value;pivot=null
 }
 function edge(x,y){
   if(reduced)return
   const velocity=(p,s)=>Math.sign(.5-p)*bound((abs(.5-p)-.5+s)/s,0,1)**2
   dx=velocity(x,.23);dy=velocity(y,.135)
 }
 function aim(z,following,point){
   reset(bound(z,following?.72:.8,following?1.73:4.6))
   pivot=point
 }
 function active(z){return !!(dx||dy||vx||vy||target!==z)}
 function tick(now,z,w,h,p,plan,sector){
   const dt=last?bound((now-last)/1000,.001,.067):.016
   last=now
   const k=reduced?1:1-exp(-dt*14)
   let next=z*exp(log(target/z)*k)
   if(abs(next-target)<.0015||reduced)next=target
   if(p.dx===undefined)return [next]
   let x=p.dx,y=p.dy
   if(z!==next){
     if(pivot)[x,y]=zoomAt(p,w,h,next,...pivot,plan,sector)
     else {x*=next/z;y*=next/z}
   }
   const ease=(v,d)=>abs(v-d)<.007?d:v+(d-v)*k
   vx=ease(vx,dx);vy=ease(vy,dy)
   x+=vx*dt*w*.54;y+=vy*dt*h*.34
   if(abs(x)>=p.bx&&x*vx>=0)vx=dx=0
   if(abs(y)>=p.by&&y*vy>=0)vy=dy=0
   return [next,x,y]
 }
 return {edge,reset,aim,active,tick,get target(){return target}}
}

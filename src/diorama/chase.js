import {unit} from './pavement.js'

const {atan2,hypot,abs,sin,cos,min,max,round}=Math
export const colours=['#ff584d','#0bd8ae','#ae87ff']
export const snatchTime=1.34
export function clearWay(streets,a,b){
 // Trace the grid exactly, including very short visits to corner cells.
 const ax=a.x*unit,az=a.z*unit,bx=b.x*unit,bz=b.z*unit
 let x=round(ax),z=round(az)
 const X=round(bx),Z=round(bz),sx=Math.sign(bx-ax),sz=Math.sign(bz-az)
 const ok=(i,j)=>streets.ground(i/unit,j/unit)===2
 while(x!==X||z!==Z){
   const tx=x===X?Infinity:(x+sx*.5-ax)/(bx-ax)
   const tz=z===Z?Infinity:(z+sz*.5-az)/(bz-az)
   if(abs(tx-tz)<1e-9&&(!ok(x+sx,z)||!ok(x,z+sz)))return false
   if(tx<=tz)x+=sx
   if(tz<=tx)z+=sz
   if(!ok(x,z))return false
 }
 return streets.ground(b.x,b.z)===2
}

// Search only the connected pavement around this drop point. A thief
// cannot disappear through a wall or hide across the river or traffic.
function escapes(streets,p){
 const r=13*unit,w=r*2+1,base=r*w+r
 const x0=round(p.x*unit)-r,z0=round(p.z*unit)-r
 const at=k=>({x:(x0+k%w)/unit,z:(z0+Math.floor(k/w))/unit})
 const prev=new Int32Array(w*w),depth=new Uint8Array(w*w),queue=[base]
 prev[base]=-1
 const offsets=[1,-1,w,-w]
 for(let j=0;j<queue.length;j++){
   const k=queue[j]
   if(k<w||k>=w*w-w||!(k%w)||k%w===w-1||depth[k]>=unit*19)continue
   for(const d of offsets){
     const l=k+d
     if(prev[l])continue
     const v=at(l)
     if(streets.ground(v.x,v.z)!==2){prev[l]=-2;continue}
     prev[l]=k;depth[l]=depth[k]+1;queue.push(l)
   }
 }
 const used=[],paths=[]
 for(const length of [6.5,10,13.5]){
   let best=-Infinity,goal
   for(const k of queue){
     if(depth[k]<unit*3||depth[k]>unit*17)continue
     const v=at(k),dx=v.x-p.x,dz=v.z-p.z,d=hypot(dx,dz)
     if(d<2.9)continue
     let spread=7
     for(const u of used)spread=min(spread,hypot(v.x-u.x,v.z-u.z))
     if(spread<2.6)continue
     const front=-(dx*sin(p.yaw)+dz*cos(p.yaw))/d
     const space=offsets.every(s=>prev[k+s*2]>0&&prev[k+s]>0)
     const score=spread*.68-abs(d-length)-.24*(depth[k]/unit-d)+(space?2.5:0)+front*(used.length?.46:3)
     if(score>best){best=score;goal=k}
   }
   if(!goal)break
   const hide=at(goal),path=[hide]
   used.push(hide)
   // Remove collinear steps and stair-stepping, but never cut a corner.
   for(let k=prev[goal];k!==base;k=prev[k])
     if(!clearWay(streets,path.at(-1),at(prev[k])))path.push(at(k))
   path.push(at(base));paths.push(path.reverse())
 }
 // The compass can retrace this same search from either bank. Keep
 // only parent links, so no new pathfinding runs on animation frames.
 function trace(point){
   const x=round(point.x*unit)-x0,z=round(point.z*unit)-z0,steps=[]
   if(x<0||x>=w||z<0||z>=w)return steps
   for(let k=x+w*z;prev[k]>0||k===base;k=prev[k])steps.push(k)
   return steps
 }
 function bearing(p,c){
   if(clearWay(streets,p,c))return c
   const a=trace(p),b=trace(c)
   if(!a.length||!b.length)return c
   while(a.length>1&&b.length>1&&a.at(-2)===b.at(-2)){a.pop();b.pop()}
   for(const k of b.concat(a.reverse())){
     const v=at(k)
     if(clearWay(streets,p,v))return v
   }
   return c
 }
 return {paths,bearing}
}

export function thieves(streets,p){
 const {paths,bearing}=escapes(streets,p)
 if(!paths.length)return []
 // Three short approaches inside the player's field of view. If a wall
 // blocks the approach, look for space either side rather than clipping.
 const origin=paths[0][0],directions=[]
 return paths.map((path,i)=>{
   let best=-Infinity,angle,reach
   for(let j=-64;j<=64;j++){
     const delta=j*.049,theta=p.yaw+delta,dx=-sin(theta),dz=-cos(theta)
     let d=0
     const at=s=>({x:origin.x+dx*s,z:origin.z+dz*s})
     while(d<4.3){
       if(!clearWay(streets,at(d),at(d+.14)))break
       d+=.14
     }
     if(d<.65)continue
     const spread=directions.some(a=>cos(theta-a)>.972)
     const score=min(2.28,d)*2.1-abs(delta-[0,.343,-.343][i])*4-(spread?2.4:0)
     if(score>best){best=score;angle=theta;reach=d}
   }
   if(!reach){
     const a=path[1]
     angle=atan2(origin.x-a.x,origin.z-a.z)
     reach=hypot(a.x-origin.x,a.z-origin.z)
   }
   directions.push(angle)
   const along=d=>({x:origin.x-d*sin(angle),z:origin.z-d*cos(angle)})
   const from=along(reach),snatch=along(min(i?1.83:2.02,reach*.94))
   // Turn back towards the pavement route without cutting through walls.
   if(clearWay(streets,snatch,path[1]))path.shift()
   return {i,...from,from,snatch,yaw:angle,path,bearing,j:0,hop:0,stride:0,stolen:false,done:false,hidden:false}
 })
}

export function flee(streets,c,p,pack){
 const {paths,bearing}=escapes(streets,{x:c.x,z:c.z,yaw:atan2(p.x-c.x,p.z-c.z)})
 let best=-Infinity,path
 for(const route of paths){
   const q=route.at(-1)
   let score=min(10,hypot(q.x-p.x,q.z-p.z))
   for(const other of pack)if(other!==c&&!other.done){
     const end=other.path.at(-1)
     score+=min(3,hypot(end.x-q.x,end.z-q.z))
   }
   if(score>best){best=score;path=route}
 }
 if(!path)return false
 Object.assign(c,{path,bearing,j:0,hidden:false,next:null})
 return true
}

export function advance(c,time,dt,p){
 const a=time-c.i*.22
 if(c.done)return
 if(a<2.19){
   const u=min(1,max(0,a/1.3))
   c.x=c.from.x+(c.snatch.x-c.from.x)*u
   c.z=c.from.z+(c.snatch.z-c.from.z)*u
   const jump=max(0,min(1,(a-.91)/.47,(2.19-a)/.55))
   c.hop=.61*jump*(2-jump)
   c.stride=a*18
   c.stolen=a>=snatchTime
   return
 }
 c.stolen=true;c.hop=0
 const to=c.path[c.j]||p,dx=to.x-c.x,dz=to.z-c.z
 const yaw=atan2(dx,dz)-c.yaw
 c.yaw+=atan2(sin(yaw),cos(yaw))*min(1,dt*13)
 if(!c.hidden){
   const dist=hypot(dx,dz),u=min(1,dt*3.84/max(.0001,dist))
   c.x+=u*dx;c.z+=u*dz;c.stride+=dt*19
   if(u===1&&++c.j===c.path.length)c.hidden=true
 }else c.stride=0
}

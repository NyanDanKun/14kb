import {unit} from './pavement.js'
import {elevation} from './pavement.js'
const {round,hypot,atan2,sin,cos,abs,min,max,floor}=Math
export const secrets=['Пароль','Геопозиция','История браузера','Телефон','Почта','Фотографии','Контакты','Поиски','Переписка','Покупки','IP-адрес','Вкладки']
export const crowdSize=56
const walkable=k=>k===1||k===2
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function visible(streets,p,q){
 const d=distance(p,q),n=Math.ceil(d*unit*1.25)
 for(let i=1;i<=n;i++){
   const a=i/n
   if(!walkable(streets.ground(p.x+(q.x-p.x)*a,p.z+(q.z-p.z)*a)))return false
 }
 return true
}

// All bandits share one local flow field. Remember several hundred
// accessible entrances, so refilling a busy street doesn't start 56 searches.
function lanes(streets){
 const r=unit*17,w=2*r+1,root=r*w+r,prev=new Int32Array(w*w),queue=new Int32Array(w*w)
 const directions=[1,-1,w,-w],spots=[]
 let ox,oz
 const at=k=>({x:(ox+k%w)/unit,z:(oz+floor(k/w))/unit})
 function refresh(p){
   if(ox!==undefined&&hypot(ox+r-p.x*unit,oz+r-p.z*unit)<unit*.94)return
   ox=round(p.x*unit)-r;oz=round(p.z*unit)-r
   prev.fill(-1);queue[0]=root;prev[root]=root
   let n=1
   for(let i=0;i<n;i++){
     const k=queue[i]
     if(k<w||k>=w*w-w||k%w===0||k%w===w-1)continue
     for(const delta of directions){
       const v=k+delta
       if(prev[v]!==-1)continue
       if(!walkable(streets.ground((ox+v%w)/unit,(oz+floor(v/w))/unit))){prev[v]=-2;continue}
       prev[v]=k;queue[n++]=v
     }
   }
   spots.length=0
   for(let i=0;i<n;i+=max(1,floor(n/570))){
     const q=at(queue[i]),d=distance(q,p)
     if(d<2.4||d>16.5)continue
     q.open=visible(streets,p,q)
     spots.push(q)
   }
 }
 function turn(c,p){
   const x=round(c.x*unit)-ox,z=round(c.z*unit)-oz
   let k=x+w*z
   if(x<0||z<0||x>=w||z>=w||prev[k]<0)return
   if(visible(streets,c,p))return p
   let q=at(k)
   for(let j=0;j<13&&k!==root;j++){
     k=prev[k]
     const v=at(k)
     if(!visible(streets,c,v))break
     q=v
   }
   return q
 }
 function spawn(p,pack,index,half,quiet){
   // A few runners emerge behind the player. The main rush fills the
   // viewing angle, adapting to a portrait screen and bending streets.
   const lane=quiet?[0,.67,-.67][index%3]:2*((index*.618034)%1)-1
   const side=!quiet&&index%9===7
   const angle=p.yaw+(side?lane*3.25:lane*half*.94)
   const depth=quiet?4.5:4+11*((index*.381976+index*.07)%1)
   const dx=-sin(angle)*depth,dz=-cos(angle)*depth
   let best=Infinity,q
   for(const v of spots){
     const u=v.x-p.x-dx,b=v.z-p.z-dz
     const vx=v.x-p.x,vz=v.z-p.z
     const front=-vx*sin(p.yaw)-vz*cos(p.yaw)
     const outside=front<Math.sqrt(vx*vx+vz*vz)*cos(half*.94)
     let cost=u*u+b*b+(side?0:(v.open?0:124)+(outside?106:0))
     if(cost>=best)continue
     for(const c of pack){
       const x=c.x-v.x,z=c.z-v.z,d=x*x+z*z
       if(d<.87)cost+=(.87-d)*23
       if(cost>=best)break
     }
     if(cost<best){q=v;best=cost}
   }
   return q
 }
 return {refresh,turn,spawn}
}

export function swarm(streets,p){
 const routes=lanes(streets),pack=[]
 let score=0,serial=0,reserve=1,clock=0
 function tick(dt,w=960,h=630){
   clock+=dt;routes.refresh(p)
   const half=Math.atan(.5*w/max(.55*w,min(.88*w,.78*h)))
   for(let j=pack.length-1;j>=0;j--){
     const c=pack[j]
     if(c.done){pack.splice(j,1);continue}
     const d=distance(c,p)
     c.age+=dt
     const aim=routes.turn(c,p)
     // Replace stragglers on the other side of a block, without popping
     // figures out of an open street. No contact can end a sandbox session.
     const behind=(c.x-p.x)*sin(p.yaw)+(c.z-p.z)*cos(p.yaw)
     c.unseen=behind>-.15*d?c.unseen+dt:0
     if(!aim||c.stuck>1.6||d>16.5||c.unseen>1.5||aim!==p&&c.age>c.timeout){
       pack.splice(j,1);continue
     }
     const phase=clock*1.65+c.seed
     if(score){
       if(d<c.near)c.fleeing=true
       if(d>c.far||aim!==p)c.fleeing=false
     }
     const sign=c.fleeing?-1:1
     const dx=aim.x-c.x,dz=aim.z-c.z,len=hypot(dx,dz)||.001
     const sweep=score&&aim===p?sin(phase)*.34:0
     let vx=(sign*dx+sweep*dz)/len,vz=(sign*dz-sweep*dx)/len
     if(score&&d<1.8){vx=-dx/len;vz=-dz/len}
     // Soft separation gives the crowd different paths around a corner.
     for(const b of pack){
       if(b===c||b.done)continue
       const x=c.x-b.x,z=c.z-b.z
       if(abs(x)>.85||abs(z)>.85)continue
       const l=x*x+z*z
       if(l<.72){const k=2.95*(.72-l)/max(.08,Math.sqrt(l));vx+=k*x;vz+=k*z}
     }
     const speed=score?c.speed*(c.fleeing?1.25:1):d<3.62?0:1.48
     const step=min(len,dt*speed)/max(1,hypot(vx,vz))
     const dest={x:c.x+vx*step,z:c.z+vz*step}
     if(!visible(streets,c,dest)){
       if(c.fleeing)c.fleeing=false
       dest.x=c.x+dx*step/len;dest.z=c.z+dz*step/len
     }
     const moved=distance(c,dest)
     if(speed&&moved>.001&&visible(streets,c,dest)){
       c.x=dest.x;c.z=dest.z;c.stuck=0
       c.stride+=moved*8
     }else if(speed)c.stuck+=dt
     else c.stride=0
     // Hold the sign towards the viewer while backpedalling, then turn
     // on the longer runs. Passers-by keep their old comical shoes.
     const turn=c.fleeing&&d>5&&c.id%2?-1:1
     const a=atan2(turn*dx,turn*dz)-c.yaw
     c.yaw+=atan2(sin(a),cos(a))*min(1,dt*10)
     c.hop=.27*sin(Math.PI*min(1,c.age*2.55))+(score?.29*max(0,sin(phase*2.6))**6:0)
   }
   reserve=min(16,reserve+dt*(score?42:4))
   const cap=score?crowdSize:3
   while(pack.length<cap&&reserve>=1){
     reserve--
     const id=serial++,q=routes.spawn(p,pack,id,half,!score)
     if(!q)break
     pack.push({x:q.x,z:q.z,i:id%3,id,title:secrets[id%secrets.length],angry:!!score,stolen:true,
       seed:id*2.4,near:1.95+id%6*.36,far:6.4+(id%8)*.8,speed:1.26+(id%9)*.165,timeout:4.8+id%3,
       fleeing:!!score&&id%5===2,stride:0,yaw:atan2(p.x-q.x,p.z-q.z),age:0,hop:0,done:false,stuck:0,unseen:0})
   }
 }
 function hit(c){
   if(!c||c.done)return false
   c.done=true
   score++
   if(score===1){
     for(const b of pack)b.angry=true
     reserve=14
   }
   return true
 }
 return {tick,hit,pack,get score(){return score}}
}
export const floorAt=c=>elevation(c.x,c.z)+c.hop

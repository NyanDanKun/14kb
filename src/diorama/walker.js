import {canCross} from './signals.js'
import {docks} from './scooters.js'
import {sight} from './pavement.js'
import {boulevard} from './network.js'
import {doors,threshold} from './doors.js'

const {min,max,hypot,abs,cos,sin,ceil}=Math
// Pointer lock can report a cursor recenter as a single screen-sized
// displacement. Drop that sample, never clamp it into a smaller turn.
// Ordinary deltas are applied immediately, even during a fast sweep.
export function turnMouse(p,dx,dy){
 const span=max(abs(dx),abs(dy))
 if(!(span>0&&span<=180))return false
 p.yaw-=dx*.00265
 p.tilt=min(.91,max(-1.13,p.tilt+dy*.00265))
 return true
}
export const starts=[
 ['Площадь',-1.7,1.7,-.34,-.075],
 ['Самокаты',10.05,2.01,-1.13,.134],
 ['Мост',-14.03,-12.38,0,-.10],
 ['Депо',0,-33.08,0,-.165],
 ['Почта',-15.59,24.54,.012,-.044],
 ['Парк',2,23.16,0,.018],
 ['Порт',-73,-35,.29,-.16],
 ['Башня',40.65,-55.1,0,-.2],
 ['Рынок',21.14,11.11,0,-.093],
 ['Склады',-42.74,-26.9,.67,-.14],
 ['Мэрия',28.8,32.8,0,-.109],
 ['Фабрика',-76,-38.7,0,-.119],
 ['Школа',-22.33,25.75,0,-.096],
 ['Баскетбол',-30.414,25.6,0,-.055],
 ['Пентхаусы',91,-87.1,0,-.51],
 ['Каскады',107.1,-18,-1.57,-.12]
]
export const crosswalks=[[-6,3.07,7.44],[4.85,3.07,7.44],[-11.86,12.38,16.65],[2,15.58,19.86]]
export function neighborhood(x,z){
 if(z< -87)return z< -118.4?'Пентхаус':z< -115.75?'Терраса':'Горная тропа'
 if(x>109&&z< -43)return 'Горная ярмарка'
 return x>23&&x<34&&z>17.8&&z<35.1?'Ратушная площадь':
 abs(x+14.03)<1&&abs(z+18)<6?'Пешеходный мост':
 x< -31&&x>=-60&&z< -25&&z>=-43?'Портовые склады':
 x>20&&x<31&&z> -10.6&&z<11.5?'Старый рынок':
 x< -60?(z< -20?'Порт':'Пляж'):x>30&&z< -22?'Деловой квартал':x>80?'Верховье реки':
 z< -25&&abs(x)<12||z< -31&&abs(x)<17?'Автобусное депо':z< -27.4?'Проспект TCP':
 z< -9?'Набережная':z>17&&x< -10?'Школьный квартал':z>20?'Южный парк':
 z>10?'Южный бульвар':abs(x)>15?'Старый город':z>2.32?'Остановки TCP':'Площадь у фонтана'
}
export function pedestrian(streets,x,z,yaw,tilt){
 let crossing=null
 const p={x,z,yaw,tilt,board:false,note:'',goal:null,steps:0,
   view:(w,h)=>sight(p.x,p.z,p.yaw,p.tilt,p.board,w,h),
   parking:()=>docks.find(([x,z])=>hypot(x-p.x,z-p.z)<3.08),
   get committed(){return !!crossing},
   toggle(){
     if(!p.board&&!p.parking())return
     p.rack=p.board?null:p.parking()
     p.board=!p.board;p.goal=null
   },
   move(dx,dz,dt,t,pose,run=false,enter=true){
     p.note=''
     p.through=null
     if(crossing){
       const delta=crossing.z-p.z,k=min(1,dt*crossing.speed/abs(delta))
       p.x+=(crossing.x-p.x)*min(1,dt*7)
       p.z+=delta*k
       if(k===1)crossing=null
       p.steps++
       return true
     }
     if(p.goal){
       dx=p.goal[0]-p.x;dz=p.goal[1]-p.z
       if(hypot(dx,dz)<.12){p.goal=null;return false}
     }else{
       const a=cos(p.yaw),b=sin(p.yaw)
       ;[dx,dz]=[dx*a+dz*b,dz*a-dx*b]
     }
     const speed=p.board?6.8:run?4.52:2.26,len=hypot(dx,dz)
     if(!len||!dt)return false
     const scale=p.goal?min(1,speed*dt/len):speed*dt/max(1,len)
     const parts=ceil(len*scale/.067)
     dx*=scale/parts;dz*=scale/parts
     const before=[p.x,p.z]
     const can=(x,z)=>{
       const id=threshold(x,z)
       if(id&&z<=doors[id].z){
         if(enter&&!p.board&&dz<0&&p.z>=doors[id].z)p.through=id
         return false
       }
       if(z< -58.62&&z> -60.47&&abs(x-40.65)<1.51)return false
       const k=streets.ground(x,z)
       if(k!==1&&k!==2)return false
       for(const [X,,Z,a] of [...pose.buses,...pose.cars]){
         const u=x-X,v=z-Z
         if(abs(u)>3||abs(v)>3)continue
         if(abs(u*cos(a)-v*sin(a))<2.57&&abs(u*sin(a)+v*cos(a))<.99)return false
       }
       // At a signalled crossing, wait on the safe side and finish the
       // short crossing even if a key is released in the middle of the road.
       for(const [u,n,s] of crosswalks){
         if(abs(x-u)>.86||z<n||z>s)continue
         const end=dz>0?s+.18:n-.18
         if(!canCross(u,t,(s-n+.3)/speed+.17)){
           p.note=canCross(u,t)?'Дождись следующего зелёного':'Красный · ждём зелёный'
         }else if(dz){
           crossing={x:u,z:end,speed};p.goal=null
         }
         return false
       }
       if(x> -10.3&&x<12.5&&z>3.32&&z<7.12||
          x> -15.3&&x< -10.33&&z>12.6&&z<16.32||
          x> -3.9&&x<10.3&&abs(z-boulevard(x))<1.79){
         p.note='Пройди по зебре'
         return false
       }
       return true
     }
     for(let i=0;i<parts&&!crossing&&!p.through;i++){
       // For a head-on collision with a slim trunk, slide around the
       // nearer side. Never sidestep into traffic, water or a wall.
       const x=p.x+dx,z=p.z+dz
       const tree=streets.ground(x,z)===3&&streets.trunk?.(x,z)
       if(tree){
         const step=hypot(dx,dz),u=dz/step,v=-dx/step
         const side=(p.x-tree.x)*u+(p.z-tree.z)*v
         // Probe a line beside the trunk, not a fixed distance from
         // the player. Otherwise a nearby wall can flip the chosen side.
         function lane(sign){
           const d=sign*(tree.r+.27)-side
           if(streets.ground(p.x+u*step*sign,p.z+v*step*sign)!==2)return -1
           let reach=0
           while(reach<1.52&&streets.ground(p.x+u*d-v*reach,p.z+v*d+u*reach)===2)reach+=.1
           return reach
         }
         const a=lane(1),b=lane(-1)
         const k=(a===b?side<0?-1:1:a>b?1:-1)*step
         if(max(a,b)>=0&&can(p.x+u*k,p.z+v*k)){
           p.x+=u*k;p.z+=v*k
           continue
         }
       }
       if(dx&&can(p.x+dx,p.z))p.x+=dx
       if(dz&&!crossing&&can(p.x,p.z+dz))p.z+=dz
     }
     const moved=p.x!==before[0]||p.z!==before[1]
     if(!moved&&!p.note.includes('зелёный'))p.goal=null
     if(moved)p.steps++
     return moved
   }
 }
 return p
}

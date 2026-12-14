import {towers} from './plant.js'
import {rear,turnRadius} from './traffic.js'
const {cos,sin}=Math
let last,smoke,shade
function tint(day,night,t){
 const n=day.map((v,i)=>Math.round(v+(night[i]-v)*t))
 return '#'+(0x1000000+(n[0]<<16)+(n[1]<<8)+n[2]).toString(16).slice(1)
}
export function atmosphere(c,W,H,u,point,t,buses,lamps,tour,street=false,night=0){
 const wet=__CITY_WEATHER__==='rain'
 const power=wet?1:Math.min(1,night*1.28)
 if(!street&&last!==night){
   last=night
   smoke=tint([255,255,255],[198,217,246],night)
   shade=tint([248,255,253],[146,172,232],night)
 }
 function glow(x,y,r,colour,alpha){
   let g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,colour);g.addColorStop(1,colour+'00')
   c.fillStyle=g;c.globalAlpha=alpha;c.fillRect(x-r,y-r,2*r,2*r)
 }
 c.save()
 const following=tour!==null&&tour<5
 const [tx,ty]=following?point(...buses[tour]):[0,0]
 if(!street)for(const [x,y,z,r] of towers){
   // The industrial model is translated as a unit behind the far road.
   const [X,Y,u]=point(x,y,z-10)
   if(!u||X<-u*10||X>W+u*7||Y<-u||Y>H*1.05)continue
   for(let i=0;i<15;i++){
     const k=(i/15+t*.167+x+32)%1
     const spread=(1+1.43*k)*r*u
     const sx=X+u*(2.32*k*k+.39*Math.sin(6*k+t*.6)),sy=Y-u*(k*4.65+.17)
     const alpha=(1-k)*(following?Math.min(1,Math.max(.08,Math.hypot(tx-sx,ty-sy)/u-2.35)):1)
     glow(sx,sy,spread,smoke,.45*alpha)
     glow(sx-spread*.39,sy+.08*u,spread*.68,shade,.31*alpha)
   }
 }
 let [cx,cy]=point(8.87,3.13,-4.04)
 if(!street)for(let i=0;i<7;i++){
   let p=(t*.34+i/7)%1
   glow(cx+u*p*(.72+.15*cos(p*8)),cy-u*1.63*p,u*(.21+p*.42),'#fff6e6',.53*(1-p))
 }
 if(!street&&power){
   c.globalCompositeOperation='screen'
   for(let [x,z] of lamps){
     let [px,py,u]=point(x,2.22,z)
     if(!u)continue
     glow(px,py,u*.73,'#ffba42',wet?.22:.53*power)
     glow(px,py,u*.28,'#fff9b9',.74*power)
   }
   for(let [x,y,z,a] of buses){
     // Keep the original occlusion shortcut by the station, not on the far avenue.
     const far=z<=rear+turnRadius
     if(z<1.6&&!far&&tour===null)continue
     const [bx,by,u]=point(x,y,z)
     if(!u||bx<-5*u||bx>W+5*u||by<-5*u||by>H+5*u)continue
     const head=(X,Z,Y)=>point(x+cos(a)*X+sin(a)*Z,y+Y,z-sin(a)*X+cos(a)*Z)
     for(let d of [-1,1]){
       const [px,py]=head(2.33,d*.43,.51)
       const [endX,endY]=head(4.54,d*.43,.02)
       if(far)glow(...head(-2.295,d*.466,.5).slice(0,2),u*.22,'#ff5035',.6*power)
       glow(px,py,u*.26,'#ffdfa1',.83*power)
       const g=c.createLinearGradient(px,py,endX,endY)
       g.addColorStop(0,'#ffec9c');g.addColorStop(1,'#ffec9c00')
       c.globalAlpha=.51*power;c.fillStyle=g
       c.beginPath();c.moveTo(px,py);c.lineTo(...head(4.54,d*.43+.61,.02));c.lineTo(...head(4.54,d*.43-.61,.02));c.fill()
     }
   }
 }
 if(wet){
   c.strokeStyle='#ecfbff';c.globalAlpha=.46;c.lineWidth=1
   c.beginPath()
   for(let i=0;i<Math.min(560,W*.38);i++){
     let x=((i*89.3-t*67)%W+W)%W,y=(i*79.12+t*(276+(i%8)*19))%H
     c.moveTo(x,y);c.lineTo(x-1.5,y+7+i%5)
   }
   c.stroke()
 }
 c.restore()
}

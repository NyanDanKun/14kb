export const courtX=-30.414,courtZ=23.317,rimY=1.537,rimZ=3.554,rimR=.24
const {PI,sin,cos,min,max,hypot,abs,sign}=Math
const r=.116,rest=.163+r
const sides=[-1,1]
export function basketballModel(model){
 const g=model(),net=model(),shadow=model(),seam='#432626'
 g.ball(0,0,0,r,r,r,'$#ee6915',24)
 // Intersecting narrow bands make the rotation visible even at a distance.
 const band=(x,t,a)=>g.tube(x,0,0,t,t,.007,seam,24,false,a,0,x?PI/2:0)
 band(0,r+.001,0);band(0,r+.001,PI/2)
 for(const s of sides)band(s*.07,.095,0)
 for(let i=0;i<10;i++){
   const a=PI*i/5
   for(const s of sides){
     const b=a+s*PI/5
     net.rod(rimR*sin(a),0,rimR*cos(a),.142*sin(b),-.276,.142*cos(b),.005,'*#fffbe3',4)
   }
   net.rod(.142*sin(a),-.276,.142*cos(a),.142*sin(a+PI/5),-.276,.142*cos(a+PI/5),.005,'*#fffbe3',4)
 }
 shadow.cyl(0,0,0,.107,.109,.004,'#205665',12)
 return {ball:g.ready(),net:net.ready(),shadow:shadow.ready()}
}
export function basketball(refresh){
 const button=document.createElement('button')
 button.id='shootHoop';button.className='dock';button.hidden=true
 button.style.cssText='padding:11px 17px;gap:9px;background:var(--sun);font-weight:700;white-space:nowrap'
 button.innerHTML='<svg viewBox="0 0 24 24" stroke="#452721" stroke-width="1.6"><circle fill="#fa7e30" cx="12" cy="12" r="10"/><path fill="none" d="M5 5l14 14M5 19 19 5M2 11q10 1 11 11M11 2q1 10 11 11"/></svg>Бросить<span aria-live="polite" style="font-size:14px;border-left:1px solid #0003;padding-left:9px"></span>'
 document.querySelector('#guide').prepend(button)
 const score=button.lastChild,touch=matchMedia('(pointer:coarse)').matches
 let player,shot,total=0
 const hand=[.317,-.269,-.86]
 const show=s=>{if(score.textContent!==s)score.textContent=s}
 function clear(){
   player=shot=null;button.hidden=true
 }
 function grip(){
   const {x,z,yaw:a,tilt:b}=player,[u,v,w]=hand,d=w*cos(b)-v*sin(b)
   return {x:x+u*cos(a)+d*sin(a),y:1.26+v*cos(b)+w*sin(b),z:z-u*sin(a)+d*cos(a)}
 }
 // Select the rim by gaze, even when the player is nearer the opposite end.
 function target(){
   const {x,z,yaw,tilt}=player
   let best=.58,pick
   for(const side of sides){
     const end=courtZ+side*rimZ,u=courtX-x,v=end-z,d=hypot(u,v)
     const facing=-(u*sin(yaw)+v*cos(yaw))/d
     if(d<.98||facing<=best)continue
     best=facing
     const pitch=tilt+Math.atan2(rimY-1.26,d)
     const ready=abs(u*cos(yaw)-v*sin(yaw))<.18+d*.12&&abs(pitch)<.235
     pick={side,end,d,ready,pitch}
   }
   return pick
 }
 function toss(){
   if(!player)return false
   const aim=target()
   if(shot||!aim)return true
   // Assist close shots. A wider miss follows the actual look direction.
   const {side,end,d,ready,pitch}=aim,{x,y,z}=grip()
   const t=.47+.093*d
   const dx=ready?courtX:player.x-d*sin(player.yaw)
   const dz=ready?end:player.z-d*cos(player.yaw)
   const dy=ready?rimY:rimY-min(1,max(-1,pitch*d))
   shot={x,y,z,side,end,d,vx:(dx-x)/t,vz:(dz-z)/t,vy:(dy-y)/t+4.9*t,age:0,points:0}
   refresh()
   return true
 }
 button.onclick=toss
 function advance(s,dt){
   s.age+=dt
   if(s.back){
     const f=min(1,(s.age-s.back)/.52),gripNow=grip()
     for(const k of ['x','y','z'])s[k]=s.from[k]*(1-f)+gripNow[k]*f
     s.y+=2*f*(1-f)
     if(f===1)shot=null
     return
   }
   // Integrate in short steps to keep the board and rim solid at lower fps.
   const y=s.y
   s.x+=s.vx*dt;s.z+=s.vz*dt;s.y+=(s.vy-4.9*dt)*dt;s.vy-=9.8*dt
   const board=s.side*(s.z-courtZ)
   if(board>3.9-r&&s.side*s.vz>0&&abs(s.x-courtX)<.64&&s.y>1.31&&s.y<2.23)s.vz*=-.68
   if(y>rimY&&s.y<=rimY&&!s.drop){
     const gap=hypot(s.x-courtX,s.z-s.end)
     if(gap<rimR-r){
       s.drop=s.age;s.points=s.d>2.11?3:2;total+=s.points
       s.vx*=.04;s.vz*=.04
     }else if(gap<rimR+r){
       s.vy*=-.39;s.vz=-s.side*1.8;s.vx=sign(s.x-courtX)*1.17
       s.y=rimY+.013
     }
   }
   if(abs(s.x-courtX)>2.28&&s.vx*(s.x-courtX)>0)s.vx*=-.53
   if(abs(s.z-courtZ)>4.13&&s.vz*(s.z-courtZ)>0)s.vz*=-.53
   if(s.y<rest){
     s.y=rest;s.vy*=-.47;s.vx*=.6;s.vz*=.6
     if(s.points)s.vz=-s.side*1.12
     if(s.bounced){s.back=s.age;s.from={x:s.x,y:s.y,z:s.z}}
     s.bounced=true
   }
 }
 function update(p,dt,blocked){
   if(blocked||abs(p.x-courtX)>2.42||abs(p.z-courtZ)>4.34){
     if(player)clear()
     return
   }
   if(!player)button.hidden=false
   player=p
   while(shot&&dt>0){
     const h=min(.009,dt)
     advance(shot,h);dt-=h
   }
   const narrow=innerWidth<innerHeight
   hand[0]=narrow?.28:.317;hand[1]=narrow?-.184:-.269
   show('Счёт '+total)
 }
 function extras(list,{ball,net,shadow}){
   for(const side of sides){
     const t=shot?.drop&&side===shot.side?max(0,1-(shot.age-shot.drop)/.41):0
     list.push([net,courtX,rimY,courtZ+side*rimZ,0,0,0,1+sin(7*t)*t*.36])
   }
   if(player&&!shot){
     list.held=[[ball,...hand,.46,0,0,0,.47]]
     return
   }
   const {x,y,z,age}=shot||{x:courtX+1.475,y:rest,z:courtZ+1.11,age:0}
   list.push([ball,x,y,z,.46+age*1.4,0,0,0,.47+age*6.2])
   if(y<.78)list.push([shadow,x,.201,z])
 }
 function overlay(g,w,h,dt,project){
   if(!player)return
   g.save()
   g.strokeStyle='#183349';g.lineWidth=3
   if(!shot){
     const ready=target()?.ready
     g.fillStyle=ready?'#72ffab':'#fff'
     g.beginPath();g.arc(w/2,h*.502,ready?5:3,0,7);g.stroke();g.fill()
   }else if(shot.points){
     const [x,y,s]=project(courtX,rimY,shot.end),t=shot.age-shot.drop
     if(s&&t<1){
       const text='+'+shot.points,v=y-30-50*t
       g.textAlign='center';g.font='900 32px Arial';g.lineWidth=6
       g.globalAlpha=min(1,3*(1-t));g.fillStyle='#ffdf70'
       g.strokeText(text,x,v);g.fillText(text,x,v)
     }
   }
   g.restore()
 }
 return {clear,update,extras,overlay,throw:toss,
   get active(){return !!player},get busy(){return !!shot},
   get hint(){
     if(!player)return ''
     if(shot)return shot.points?'Точно! +'+shot.points:shot.bounced?'Мимо! Ещё раз?':'Бросок…'
     const aim=target()
     return !aim?'Повернись к кольцу':!aim.ready?'Наведи точку на кольцо':(touch?'':'ЛКМ или пробел · ')+(aim.d>2.11?'3 очка':'2 очка')
   }}
}

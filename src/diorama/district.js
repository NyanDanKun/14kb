import {rankingFacade} from './ranking.js'
import {entrances} from './doors.js'
import {canopy} from './canopy.js'
import {serviceModels} from './network.js'
import {square} from './square.js'
import {fountain} from './fountain.js'
import {cookieModels} from './cookie-model.js'
import {arcadeModel} from './arcade-model.js'
import {quay} from './quay.js'
import {suburb} from './suburb.js'
import {basketballModel} from './basketball.js'
import {metro} from './metro.js'
import {uptown} from './uptown.js'
import {outskirts} from './outskirts.js'
import {ridge} from './ridge.js'
import {plant} from './plant.js'
import {downtown} from './downtown.js'
import {oldtown} from './oldtown.js'
import {river,meander} from './river.js'
import {rear,drops} from './traffic.js'
import {station,clockHands} from './station.js'
import {post} from './post.js'
import {gallery,exhibit} from './gallery.js'
import {bus} from './bus.js'
import {pavement} from './pavement.js'
import {buildSignals} from './signals.js'
import {scooters,handlebar} from './scooters.js'
import {streets as streetDetails} from './streets.js'
import {protocols} from './protocols.js'
export const lamps=[[-9.5,1.52],[-3.65,1.52],[3.65,1.52],[9.5,1.52],[-11.4,8.18],[6.2,8.18]]
export const level=-.105
export function district(model){
 const streets=pavement(),scan=streets.scan
 const ground=model(),{box:b,cyl:c,ball:s,rod:r,sign}=ground
 const ink='#253c45',copper='#d3964f',white='#fff4ce',cream='#ffeac6',ash='#d5c1a1',leaf='#779649'
 let n=928361
 const rand=()=>((n=n*16807%2147483647)/2147483647)
 function tree(x,z,h,kind=0){
   const form=kind===2?2:kind===3?1:h>2.5?3:0
   canopy(ground,x,z,h,form,kind===1?3:rand()>.54?0:1,kind===2?.76:1)
 }
 function bush(x,z,w,h=.48){
   b(x,.13,z,w+.12,.28,.71,'#c88959',.077)
   b(x,.28,z,w+.16,.095,.75,cream,.033)
   for(let j=0;j<w*4;j++){
     let d=.21+rand()*.17
     s(x-w*.49+rand()*w,.32+rand()*.12,z+rand()*.19-.1,d,h*(.68+rand()*.35),d,rand()>.54?'#739b39':'#3e834e',7)
   }
 }
 // Old town. The outer lanes become pavement at each of the stops.
 b(0,-1.94,-16.25,61.5,.54,53.12,'#884c37',.22)
 b(0,-1.68,-16.25,61.87,.124,53.47,copper,.059)
 for(const [low,high] of [[-10.8,10.5],[-43,-27.55]]){
   const z=(low+high)/2
   b(0,-.967,z,61.96,1.433,high-low,'#ac7153',.12)
   b(0,-.315,z,62,.154,high-low,'#76544c',.06)
   b(0,level-.096,z,62,.192,high-low,'~#67727a')
 }
 b(0,-.086,-38.24,61.8,.172,9.47,'#d5cdbb',.066)
 b(0,-.086,-4.28,30.1,.172,12.64,'#e3cfae')
 const islands=[[-15.21,-10.92],[-5.14,15.21]]
 const sidewalk=x=>islands.some(([lo,hi])=>x>lo+.35&&x<hi-.35)
 for(const [lo,hi] of islands)b((lo+hi)/2,-.086,9.252,hi-lo,.172,2.484,ash,.067)
 for(let i=-20;i<=20;i++)b(i*.732,-.048,2.04,.72,.146,.18,cream,.021)
 for(let i=-28;i<=28;i++)if(sidewalk(i*.735))b(i*.735,-.048,8.036,.722,.145,.17,cream,.021)
 function arrow(x,z,a){
   b(x,-.092,z,1.48,.012,.124,white,0,0,a)
   for(const s of [-1,1]){
     const dx=.427,dz=s*.201
     b(x+dx*Math.cos(a)+dz*Math.sin(a),-.091,z-dx*Math.sin(a)+dz*Math.cos(a),.809,.013,.138,white,0,0,a+s*.63)
   }
 }
 for(let d of [-1,1]){
   for(let i=0;i<12;i++)b(d<0?-6:4.85,-.094,2.48+i*.46,1.22,.009,.23,white)
   b(d*18.14,-.092,d>0?-10.77:-7.435,5.55,.012,.12,'#ffcf6a')
   arrow(18.15*d,-3.5,d*Math.PI/2)
   arrow(d*9.3,5.34,0)
   arrow(d*7.7,-29.47,Math.PI)
   for(let i=0;i<22;i++){
     b(d*15.28,-.089,-13+i*.628,.075,.011,.61,white)
     b(d*20.91,-.089,-13+i*.628,.065,.011,.61,white)
   }
   for(let i=0;i<8;i++){
     b(d*(.95+i*1.77),-.088,7.73,1.46,.011,.077,'#ffc737')
     b(d*(.95+i*1.77),-.088,-27.79,1.46,.011,.077,cream)
   }
   for(let i=0;i<48;i++){
     const z=-13.58+i*.327
     if(d>0?Math.abs(z+11.95)>.84&&z<.98:Math.abs(z+6.31)>.84&&Math.abs(z+10.89)>.84)
       b(d*15,-.05,z,.139,.14,.313,cream)
   }
   for(let i=0;i<6;i++){
     b(d*(21.95+i*1.52),-.05,-27.77,1.495,.166,.93,'#c6c2ad')
     b(d*(21.95+i*1.52),-.094,rear,.78,.012,.081,white)
   }
 }
 // The one-way bay has a marked entrance from the east and a west exit.
 for(let j=-5;j<=5;j++){
   b(j*2.12,-.087,-32.255,1.88,.013,.086,'#ffca34')
   b(j*2.12,-.086,-28.42,1.88,.013,.098,cream)
 }
 for(let i=-2;i<=2;i++){
   const x=i*5
   b(x-2.31,-.085,-30.37,.062,.012,3.22,'#ffdf85')
   for(let s of [-1,1])b(x+s*.27,-.086,-28.81,.42,.012,.083,'#ffca34')
 }
 arrow(0,rear,Math.PI)
 const water=river(model,ground)
 // Quays, shared courtyards and planted terraces on the inside bends.
 for(const side of [-1,1]){
   for(const x of [-29,-24,-13.6,-10.5,-6.9,-3.4,0,3.2,6.2,9.4,12.8,23.4,26,29.3]){
     if(side>0&&x>-10&&x<-2)continue
     const rim=-18+side*4+meander(x)
     const depth=side*((side>0?-10.6:-27.41)-rim)
     if(depth<1.65)continue
     const z=rim+side*(depth*.6)
     if(x===-13.6)continue
     if(depth>3.2||Math.abs(x)>21){
       const h=1.6+rand()*1.58
       const span=Math.min(2.28,depth*.46)
       b(x,.042,z,2.25,.134,span,'#fff0cc',.054)
       b(x,.125,z,2.07,.083,span-.18,'#a2b16f')
       tree(x,z,h,x>0?0:2)
       if(span>1.29)tree(x-.64,z+.23,h*.67,x<0?0:2)
     }
     else bush(x,z,1.18,.4)
   }
 }
 // The avenue continues west and east past the platforms.
 for(const d of [-1,1]){
   for(const x of [2.8,9.36,12.15,23.7,27.9])bench(d*x,-26.95)
 }
 // The receivers are on the south bank, on the door side of the eastbound buses.
 for(const [i,p] of drops.entries()){
   const x=p.x-2.065,col=i?'#287371':'#bb5533'
   b(x,-.091,7.36,4.73,.182,1.48,'#e7d2aa',.04)
   b(x,.004,6.73,4.67,.023,.103,'#fff6b3')
   b(x,.113,7.56,3.68,.236,.645,ink,.04)
   b(x,.236,7.56,3.62,.026,.468,'#112638')
   for(const dx of [-1.994,1.994])b(x+dx,1.22,7.95,.096,2.44,.147,col)
   b(x,2.252,7.95,4.07,.537,.285,col,.044)
   for(const d of [-1,1])sign(x,2.247,7.95+d*.148,3.77,.391,i?'ПОЧТА':'БРАУЗЕР',cream,col,d>0?0:Math.PI)
 }
 square(ground)
 for(let i=-10;i<11;i++)b(i,.002,1.096,.012,.007,1.68,'#c8b390')
 for(let z of [.51,1.42])b(0,.002,z,20.77,.009,.012,'#c8b390')
 for(let i=-19;i<=19;i++)if(sidewalk(i*1.08))b(i*1.08,.003,9.26,.014,.008,2.31,'#b0a28c')
 // Roadside gardens. Break the skyline with pines beyond the roofs.
 for(let d of [-1,1]){
   for(let z of [-5.05,-3.37,-1.69])tree(d*10.26,z,2.87+rand()*1.79,z===-3.37?1:2)
   tree(d*10.29,.24,2.65,0)
   if(d>0)tree(5.28*d,-4.22,2.76,2)
   if(d>0)tree(5.19*d,-.54,2.21,3)
   tree(d*11.36,9.12,3.18,d>0?1:0)
   tree(d*12.81,8.69,2.76,2)
   if(d>0)tree(d*9.63,9.48,1.95,3)
   for(let i=0;i<3;i++)if(d>0)bush(d*(8.36+1.86*i),9.74,1.74)
   bush(d>0?3.43:-4.13,9.51,d>0?1.16:2)
   bush(d*3.71,.65,1.25,.32)
   if(d>0)for(let i=0;i<3;i++)tree(4.75+1.69*i,-6.1,2+rand()*1.9,i===2?0:2)
 }
 for(let i=0;i<20;i++){
   let x=rand()*14-4
   if(x>.82&&x<3.2)x+=4.2
   c(x,.02,10.0,.037,.04,.16,leaf,5)
   s(x,.15,10.0,.065,.079,.065,rand()<.5?'#ff8b26':'#ffedd1',6)
 }
 function lamp(x,z){
   c(x,.2,z,.094,.145,.4,ink,10);c(x,1.13,z,.033,.062,2.14,ink,9)
   for(let y of [.4,1.92,2.08])c(x,y,z,.086,.086,.06,copper,10)
   c(x,2.22,z,.164,.106,.31,'!#ffee9d',6)
   c(x,2.427,z,.04,.202,.133,ink,6);s(x,2.54,z,.04,.063,.04,copper)
   for(let d of [-1,1])r(x+d*.095,2.07,z,x+d*.155,2.36,z,.017,ink,5)
 }
 lamps.forEach(([x,z])=>lamp(x,z))
 for(let x of [-8.43,7.86]){
   c(x,.826,1.79,.03,.05,1.65,ink)
   b(x,1.6,1.78,1.08,.42,.071,white,.031)
   sign(x,1.607,1.824,.98,.336,'TCP  →','#faffeb','#266566')
 }
 function bench(x,z,dir=1){
   for(let i=0;i<4;i++)b(x,.3,z+i*.118,1.32,.058,.101,'#b86031',.012)
   for(let i=0;i<2;i++)b(x,.465+i*.147,z+(dir>0?-.06:.42),1.3,.125,.055,'#c77441')
   for(let a of [-.49,.49]){
     b(x+a,.139,z+.18,.066,.284,.444,ink)
     b(x+a,.481,z+(dir>0?-.106:.47),.067,.39,.06,ink)
   }
 }
 for(let d of [-1,1]){
   if(d>0)bench(d*7.98,8.53,-1)
   bench(d*3.71,1.16)
   b(d*6.93,.32,1.53,.33,.64,.33,'#39766c',.062)
   b(d*6.93,.663,1.53,.355,.09,.355,ink,.026)
 }
 const signals=buildSignals(model,ground)
 // The bookshop's hire point faces the northbound road to the old town.
 // Raised refuges join the bus platforms, the crossing on the park loop
 // and the paths through the school and the crescent.
 b(-5.8,-.083,8.95,1.39,.161,1.93,ash,.034)
 for(let i=0;i<12;i++)b(-13.84,-.089,2.48+i*.46,1.35,.01,.23,white)
 // Thin rail on the front edge of the promenade.
 for(const [a,z] of [[-15,-12.75],[-4.96,1.12],[2.89,14.95]]){
   const steps=Math.ceil((z-a)/.82)
   for(let i=0;i<=steps;i++)c(a+(z-a)*i/steps,.217,10.15,.026,.038,.44,ink,6)
   for(let y of [.2,.431])b((a+z)*.5,y,10.15,z-a,.044,.044,ink)
 }
 const hall=model(0,0,-40),facade=model(0,0,-40)
 station(hall,facade)
 const mail=model(-14.55,0,20.55),museum=model(-76,0,-47.6)
 post(mail);gallery(museum)
 const salon=model(-76,0,-47.6)
 const displays=exhibit(salon,model)
 const industry=model(0,0,-10),skyline=model(0,0,-10),village=model()
 plant(industry);downtown(skyline);oldtown(village)
 streetDetails(ground)
 entrances(ground)
 protocols(ground)
 const fixed=[ground,industry,skyline,village].map(g=>[g.ready(1,scan)])
 const tower=rankingFacade(model),cars=serviceModels(model)
 const stands=scooters(model),taken=scooters(model,true)
 fixed.push(tower,[hall.ready(2.6,scan)],[mail.ready(.88,scan)],[water.footbridge],...stands)
 fixed[0][0].terrain=water.footbridge.terrain=true
 for(const build of [metro,quay,suburb,outskirts,uptown,ridge]){
   const section=model()
   build(section)
   const mesh=section.ready(1,scan)
   mesh.terrain=build===metro||build===quay||build===ridge
   fixed.push([mesh])
 }
 const rides=['#ffb00b','#26b7a3','#ec5750','#6a83db','#f09735'].map((col,i)=>{
   let g=model();bus(g,col,[14,28,56,112,224][i]+'');return g.ready()
 })
 const colors=['#ff5541','#a48aff','#ffbd21','#23dbb6','#3fabfb']
 const packet=model()
 packet.box(0,.292,0,.373,.569,.31,'+#ffffff',.027)
 const mesh=packet.ready()
 const people=colors.map(col=>({...mesh,dye:[1,3,5].map(j=>parseInt(col.slice(j,j+2),16)/255)}))
 // Each packet expands into a column of an icon, one per platform.
 const tiles=Array.from({length:14},(_,i)=>{
   const g=model(),mail=i>=7
   const bits=mail?[127,65,99,85,73,65,127]:[54,127,127,62,28,8,0]
   for(let j=0;j<7;j++){
     const lit=bits[j]&(1<<(i%7))
     const col=mail?(lit?'#fff3cb':'#167394'):(lit?'#f84537':'#fff0cb')
     g.box(0,1.691-j*.254,0,.464,.241,.307,'*'+col)
   }
   return g.ready()
 })
 return {...water,...signals,streets,stands,taken,hands:clockHands(model),bar:handlebar(model),spray:fountain(model),cookies:cookieModels(model),arcade:arcadeModel(model),hoops:basketballModel(model),fixed,tower,cars,displays,museum:museum.ready(1,scan),salon:salon.ready(),roof:facade.ready(2.6),rides,people,tiles}
}

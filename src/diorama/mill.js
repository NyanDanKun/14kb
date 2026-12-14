// Two feeds meet at the yellow gantry. Empty cases come from the rear,
// a diorama arrives from the left and the packed page exits to the right.
export function mill(model,scene){
 const g=model(),{box:b,cyl:c,rod:r,sign}=g
 const blue='#164354',ink='#132f40',iron='#3d6673',aqua='#238e94',mint='#85d4c4'
 const gold='#ffb323',cream='#fff1cf',brick='#b75638',red='#ee532b',light='!#ffe3a6'
 const both=[-1,1],pi=Math.PI,X=1.75,Z=-3
 const blocks=[[-2.9,.22,1.72,.98],[-9,4.43,2.14,5.85],[9.34,4.91,1.4,5.8]]
 // Glazed clerestory, exposed trusses and enamel pendant lights.
 b(0,-.12,0,20,.24,20,'#93a4a2')
 b(0,8.61,0,20,.22,20,iron)
 for(let i=-4;i<=4;i++){
   b(i*2,.001,0,.019,.005,20,'#748785')
   b(0,.001,i*2,20,.005,.019,'#748785')
   b(i*2,8.43,0,.095,.142,20,blue)
   b(0,8.43,i*2,20,.142,.095,blue)
 }
 for(const s of both){
   b(10.1*s,4.28,0,.2,8.56,20,brick)
   b(0,4.28,s*10.1,20,8.56,.2,brick)
   for(const [y,h,col] of [[.25,.5,ink],[1.19,1.38,aqua],[1.95,.13,cream],[5.5,.24,blue],[8.13,.39,blue]]){
     b(9.94*s,y,0,.12,h,20,col)
     b(0,y,s*9.94,20,h,.12,col)
   }
   for(let j=-2;j<=2;j++){
     const u=j*4
     for(const v of [0,1]){
       const bay=(x,z,w,h,d,col)=>b(v?x:z*s,h/2+5.68,v?z*s:x,v?w:d,h,v?d:w,col)
       bay(u,9.9,3.79,2.24,.17,ink)
       for(let k=-1;k<=1;k++)bay(u+k*1.18,9.8,1.13,2.14,.05,k?'!#acdce8':'!#c9e6e2')
       b(v?u:9.722*s,6.94,v?9.722*s:u,v?3.74:.074,.072,v?.074:3.74,iron)
     }
   }
   for(const z of [-8,-1,6]){
     b(9.74*s,4.23,z,.37,8.46,.37,blue)
     r(9.62*s,5.68,z,6.76*s,7.55,z,.15,iron)
     for(let j=0;j<6;j++)r(j*1.58*s,j%2?8.22:7.48,z,(j+1)*1.58*s,j%2?7.48:8.22,z,.068,iron)
     for(const y of [7.44,8.25])b(s*4.9,y,z,9.8,.135,.21,blue)
     for(const x of [(z===-1?5.14:3.33)*s,8*s]){
       r(x,7.53,z,x,6.28,z,.033,ink)
       c(x,6.29,z,.14,.551,.365,aqua,12)
       c(x,6.082,z,.5,.52,.072,light,12)
     }
   }
   // Conveyor portals, with the interior face hidden behind dark shutters.
   b(9.88*s,2.93,Z,.21,5.86,5.76,ink)
   for(const k of both)b(9.632*s,2.87,Z+2.76*k,.47,5.74,.26,gold)
   b(9.62*s,5.86,Z,.47,.44,5.86,gold)
   sign(s*9.37,5.86,Z,4.8,.408,s<0?'01   /   СБОРКА':'03   /   ОТГРУЗКА',ink,gold,-s*pi/2)
   for(const x of [s*5.6,s*6.74])b(x,.007,4.92,.089,.009,10,gold)
 }
 // Supply conduit, return track and loading bay.
 for(const [y,col] of [[3.73,gold],[4.28,aqua],[4.83,cream]]){
   b(0,y,-9.57,19.54,.263,.301,col)
   for(const s of both){
     r(s*9.38,y,-9.64,s*9.38,y,9.35,.16,col)
     for(let i=-4;i<=4;i++)c(s*9.38,y,i*2,.193,.193,.107,blue,8,pi/2)
   }
 }
 b(X,2.96,-9.24,6.57,5.91,.6,ink)
 for(const s of both){
   b(X+s*3.26,2.94,-8.99,.33,5.88,.62,gold)
   b(X+s*3.26,4.02,-5.69,.33,8.04,.42,blue)
   b(X+s*2.82,7.74,-3.63,.087,1.5,.087,ink)
 }
 b(X,7.24,-3.63,6.28,.958,.28,blue)
 sign(X,7.24,-3.479,6.02,.812,'02   /   УПАКОВКА',ink,gold)
 for(let i=0;i<12;i++)c(X,.632,-5.68-i*.35,.164,.164,6,iron,8,0,0,pi/2)
 // A shipping line with a moving roller bed, axle caps and side stripes.
 b(0,.31,Z,20,.62,4.3,ink)
 for(const s of both)b(0,.58,Z+s*2.24,20,.406,.154,blue)
 b(0,.443,-.665,20,.112,.036,gold)
 for(let i=-24;i<=24;i++){
   c(i*.409,.674,-.643,.125,.125,.112,iron,8,pi/2)
   c(i*.409,.674,-.574,.061,.061,.04,cream,6,pi/2)
   if(i%3===0)b(i*.409,.247,-.589,.107,.494,.29,ink)
   b(i*.409,.013,-.28,.184,.013,.38,gold,0,0,.57)
 }
 const rollers=model()
 for(let j=-27;j<=25;j++)rollers.cyl(.409*j,.608,0,.194,.194,4.28,j%2?iron:'#6994a1',10,pi/2)
 const belt=rollers.ready()
 // Shipping desk at the front of the visitor aisle.
 const D=-2.9
 // Painted visitor lane ends at the terminal.
 b(D,.008,5.04,2.16,.008,9.92,aqua)
 for(const s of both){
   b(D+s*1.093,.009,5.04,.059,.009,9.92,cream)
   for(let i=0;i<5;i++)b(D+s*.269,.018,2.71+i*1.68,.723,.007,.198,mint,0,0,-s*.64)
 }
 // A stack of shipping labels inlaid in the concrete.
 c(.29,.013,4.84,1.499,1.499,.012,cream,40)
 c(.29,.023,4.84,1.412,1.412,.01,blue,40)
 for(const s of both)for(let i=0;i<3;i++)b(.29+s*.446,.037,4.583+i*.328,1.041,.01,.198,[gold,cream,mint][i],0,0,s*.48)
 b(D,.433,.21,1.54,.866,.79,blue,.05)
 b(D,.898,.21,1.7,.137,.88,gold,.044)
 b(D,1.162,.07,1.51,.591,.26,ink,.035)
 sign(D,1.241,.208,1.426,.369,'ПРОЕКТЫ',cream,ink)
 for(let i=0;i<4;i++)c(D-.46+i*.3,1,.44,.09,.1,.082,i?mint:red,10)
 for(let i=0;i<6;i++)b(D,.318+i*.061,.612,.84,.036,.026,ink)
 for(const s of both){
   b(D+s*.672,.472,.617,.055,.602,.036,iron)
   b(s*1.494,1.583,9.752,.16,3.166,.276,gold)
   b(s*.74,1.56,9.824,1.43,3.12,.16,blue)
   b(s*.74,1.86,9.724,1.111,1.478,.053,'@#8fcde1')
   b(s*.74,1.23,9.62,1.21,.074,.145,cream)
   for(const z of [1.5,3.4,5.3,7.2]){
     b(s*6.17,.015,z,.59,.01,.128,cream)
     for(const k of both)b(s*6.17+k*.16,.015,z-.172,.102,.011,.34,cream,0,0,-k*.82)
   }
 }
 b(0,3.41,9.774,3.16,.622,.28,aqua)
 sign(0,3.41,9.623,2.69,.56,'ВЫХОД',cream,aqua,pi)
 for(const x of [-6.1,6.1]){
   b(x,3.045,9.766,4.83,1.62,.174,ink)
   sign(x,3.045,9.666,4.73,.89,'ФАБРИКА  14',cream,ink,pi)
 }
 // Incoming pallets, red shelf beams and a bank of cooling racks.
 for(let i=0;i<4;i++){
   const y=.23+i*1.44
   b(-8.95,y,4.43,1.87,.174,5.83,red)
   for(let j=0;j<3;j++){
     const z=2.56+1.87*j
     b(-8.98,y+.716,z,1.676,1.22,1.615,[aqua,cream,'#db8454'][(i+j)%3])
     for(const s of both)b(-8.98,y+.716,z+s*.582,1.712,1.244,.087,blue)
     b(-8.115,y+.717,z,.074,.409,.648,cream)
     for(let k=-2;k<=2;k++)b(-8.066,y+.73,z+k*.088,.037,.245,.044,ink)
   }
 }
 for(const z of [1.5,3.46,5.4,7.36])b(-8.018,3,z,.151,6,.125,blue)
 for(let j=0;j<4;j++){
   const z=2.75+j*1.432
   b(9.337,1.561,z,1.26,3.122,1.408,blue)
   for(let i=0;i<8;i++){
     b(8.677,.341+i*.35,z,.129,.319,1.183,ink)
     for(const a of [0,.084,.168])b(8.596,.341+i*.35,z-.438+a,.046,.082,.031,i%3?'!#50ffbc':gold)
   }
 }
 // One reusable corrugated container. The front and left sides fold
 // telescopically into its header, leaving room to roll the exhibit in.
 const frame=model(),{box:q}=frame
 q(0,2.223,-2.105,5.56,4.446,.112,iron)
 for(let i=-6;i<=6;i++)q(i*.384,2.032,-2.031,.082,3.856,.042,blue)
 q(0,3.98,-2.006,4.834,.081,.086,light)
 q(2.739,2.223,0,.116,4.446,4.166,aqua)
 q(0,4.493,0,5.644,.141,4.32,blue)
 for(const s of both){
   for(const k of both)q(2.719*s,2.229,2.069*k,.138,4.458,.175,ink)
   q(2.721*s,4.059,0,.214,.81,4.106,blue)
   q(0,4.069,2.094*s,5.649,.812,.213,blue)
   q(0,.061,2.091*s,5.616,.122,.177,gold)
   q(s*2.334,4.075,2.202,.445,.136,.051,'!#ffd065')
 }
 frame.sign(0,4.089,2.212,3.612,.643,'14KB.RU   /   HTML',cream,blue)
 const shell=frame.ready()
 function shutter(tag){
   const side=model(),{box:v}=side
   v(0,0,0,5.346,.752,.082,aqua)
   v(-2.695,0,-2.018,.082,.752,4.026,aqua)
   for(let j=-7;j<=7;j++)if(!tag||Math.abs(j)>4)v(.354*j,0,.05,.061,.666,.051,'#3baaaa')
   for(const s of both){
     v(s*2.22,0,.086,.069,.748,.06,cream)
     v(s*2.22,.176,.116,.196,.083,.04,blue)
   }
   if(tag){
     v(0,0,.089,3.1,.607,.044,cream)
     side.sign(0,0,.12,2.9,.56,'index.html',ink,cream)
   }
   return side.ready()
 }
 const plain=shutter(false),file=shutter(true)
 function animate(time){
   const t=(time+2.78)%10
   const ramp=(a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)))
   const ease=v=>v*v*(3-2*v)
   const load=ease(ramp(2.28,4.71))
   const ship=ease(ramp(6.51,10))
   const open=ease(ramp(1.1,2.42))-ease(ramp(5.28,6.45))
   const x=X+11.4*ship,z=Z-8.8*(1-ease(ramp(0,1.83)))
   const sofa=scene.displays.sofa
   const list=[[belt,time*1.9%.818,0,Z],[shell,x,.802,z],
     [sofa,x-6.22*(1-load),.804,Z]]
   if(t>6.51)list.push([sofa,-12.91+8.44*ship,.804,Z])
   for(let i=0;i<5;i++){
     const y=.45+i*.741
     list.push([i===2?file:plain,x,.802+y+open*(4.05-y),z+2.026-i*.04])
   }
   return list
 }
 return {fixed:[[g.ready()]],animate,bounds:[-9.5,9.5,.08,9.48],blocks,
   entry:[0,8.35,0,-.128],action:[D,1.64],exit:[0,9.36]}
}

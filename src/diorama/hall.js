import {canopy} from './canopy.js'
import {south} from './network.js'

// Southern approach from the park road. The open central aisle runs
// all the way from the pavement across the compass rose to the portico.
export function cityHall(g){
 const X=28.8,Z=22.4,{cos,sin,PI}=Math
 const b=(x,y,z,...p)=>g.box(X+x,y,Z+z,...p)
 const c=(x,y,z,...p)=>g.cyl(X+x,y,Z+z,...p)
 const rod=(x,y,z,u,v,t,...p)=>g.rod(X+x,y,Z+z,X+u,v,Z+t,...p)
 const tri=(a,d,e,col)=>g.tri(...[a,d,e].map(([x,y,z])=>[X+x,y,Z+z]),col)
 const stone='#fff0cf',shade='#d7b693',brick='#be5d45',gold='#f2af38',slate='#1f4251',roof='#187e7a',glass='@#375c71',red='#ea4936'
 const paving='#ead7b8'
 b(0,-.085,4,9.32,.19,17,paving)
 b(-.52,-.083,-3.56,8.26,.192,2.24,paving)
 // Meet the curved pavement and the eastern pedestrian crossing.
 g.strip(X-4.66,X+3.43,()=>34.84,x=>south(x)-3.24,.018,-.18,paving)
 const path=x=>25.52+(x-33.4)*.366
 g.strip(33.37,37.39,x=>path(x)-.723,x=>path(x)+.723,.022,-.18,paving)
 for(const s of [-1,1]){
   b(s*2.02,.018,8.12,.085,.016,9.33,shade)
   b(s*3.44,.044,8.02,2.04,.08,8.34,stone)
   b(s*3.44,.086,8.02,1.89,.042,8.15,'#91b857')
   for(const z of [5.05,10.98])canopy(g,X+s*3.57,Z+z,2.98,1,1,.81)
   for(const z of [6.84,9.16]){
     b(s*3.46,.235,z,1.45,.31,1.67,'#43835a')
     b(s*3.46,.388,z,1.17,.13,1.4,'#65974b')
     for(const i of [-1,0,1])c(s*3.46,.475,z+i*.425,.257,.21,.159,i?red:gold,7)
   }
   // Banner standards with gold finials and lanterns.
   for(const z of [4.45,11.7]){
     const x=2.35*s
     c(x,.245,z,.096,.164,.48,slate,8)
     c(x,1.42,z,.035,.053,2.59,slate,7)
     c(x,2.78,z,.147,.088,.228,'!#ffe79c',6)
     c(x,2.955,z,.026,.193,.134,slate,6)
     b(2.72*s,2.49,z,.82,.051,.055,gold)
     b(2.74*s,1.953,z,.564,1.04,.042,red)
     b(2.74*s,1.54,z,.576,.065,.053,gold)
     b(2.74*s,2.05,z,.23,.23,.064,stone,0,0,0,PI/4)
   }
 }
 c(0,.019,8,1.77,1.77,.015,'#518083',32)
 c(0,.03,8,1.62,1.62,.012,stone,32)
 for(let i=0;i<8;i++){
   const a=i*PI/4
   const ray=(r,d)=>[r*cos(a+d),.042,8+r*sin(a+d)]
   tri(ray(.47,-PI/8),ray(i%2?.93:1.53,0),ray(.47,PI/8),i%2?gold:slate)
 }
 c(0,.038,8,.48,.48,.016,gold,16)

 // Brick wings, limestone quoins and individual transoms at street level.
 b(0,1.936,0,8.11,3.8,4.19,'w'+brick)
 b(0,1.97,2.104,8.12,3.78,.064,brick)
 for(const [y,h,w,col] of [[.207,.41,.2,shade],[.45,.11,.33,stone],[2.05,.125,.17,stone],[3.76,.23,.3,stone],[3.91,.093,.41,slate]])
   b(0,y,.022,8.11+w,h,4.24+w,col)
 g.roof(X,3.95,Z,8.65,4.74,.99,6.52,1.42,roof)
 for(const s of [-1,1]){
   for(const z of [-2,2.078])b(s*3.99,2,z,.214,3.37,.259,stone)
   for(const u of [2.51,3.415])for(const y of [1.269,2.897]){
     const x=s*u
     b(x,y,2.158,.674,1.165,.094,stone)
     b(x,y,2.21,.542,1.027,.045,glass)
     b(x,y,2.239,.039,1.047,.046,stone)
     b(x,y+.169,2.24,.587,.05,.04,stone)
     b(x,y-.58,2.22,.761,.107,.231,stone)
     b(x,y+.607,2.193,.741,.084,.158,shade)
   }
 }
 for(let i=0;i<4;i++)b(0,.075+i*.12,2.865,4.44-i*.11,.142,2.68-i*.458,i%2?stone:shade)
 b(0,2.119,2.24,3.58,3.38,.23,brick)
 b(0,1.94,2.375,1.852,3,.105,stone)
 b(0,1.875,2.448,1.61,2.884,.06,slate)
 for(const s of [-1,1]){
   b(s*.373,1.49,2.501,.699,2.052,.061,'#814536')
   b(s*.373,1.836,2.54,.521,1.193,.042,glass)
   b(s*.373,.889,2.54,.524,.502,.04,'#ac6140')
   b(s*.092,1.437,2.585,.04,.399,.064,gold)
   for(const x of [1.066,1.746]){
     c(s*x,2.113,3.049,.129,.168,2.82,stone,12)
     for(const y of [.635,3.569]){
       b(s*x,y,3.049,.425,.271,.428,stone)
       c(s*x,y+(y<1?.18:-.18),3.049,.19,.204,.095,gold,12)
     }
   }
   for(const y of [3.995,4.105])rod(0,y+.903,3.414,s*2.32,y,3.414,y>4?.064:.115,y>4?gold:stone,7)
 }
 b(0,3.81,2.69,4.294,.51,1.373,stone)
 b(0,3.83,3.4,4.15,.391,.067,slate)
 g.sign(X,3.83,Z+3.44,2.1,.377,'М Э Р И Я',stone,slate)
 b(0,4.074,2.746,4.62,.116,1.509,stone)
 tri([-2.19,4.089,3.392],[2.19,4.089,3.392],[0,4.95,3.392],brick)
 for(const s of [-1,1]){
   tri([s*2.24,4.08,3.393],[0,4.975,3.393],[0,4.975,1.84],roof)
   tri([s*2.24,4.08,3.393],[s*2.24,4.08,1.84],[0,4.975,1.84],roof)
 }
 c(0,4.452,3.475,.357,.357,.139,gold,20,PI/2)
 c(0,4.452,3.549,.283,.283,.062,slate,20,PI/2)
 g.sign(X,4.452,Z+3.587,.408,.366,'14',stone,slate)

 // Ribbed copper cupola and flag remain visible above the housing.
 c(0,4.889,0,1.653,1.759,.374,stone,16)
 c(0,5.54,0,1.461,1.461,1.047,glass,16)
 for(let i=0;i<16;i++){
   const a=i*PI/8
   c(1.448*cos(a),5.526,1.448*sin(a),.089,.106,.992,stone,7)
 }
 c(0,6.055,0,1.65,1.53,.194,stone,16)
 c(0,6.188,0,1.725,1.723,.089,gold,16)
 for(let i=0;i<5;i++){
   const a=i*.28,d=a+.28,y=6.23+1.566*sin(a),t=6.23+1.566*sin(d)
   const u=1.674*cos(a),v=1.674*cos(d)
   g.tube(X,(y+t)/2,Z,v,u,t-y,roof,24)
   for(let j=0;j<8;j++){
     const f=j*PI/4
     rod(u*cos(f),y,u*sin(f),v*cos(f),t,v*sin(f),.028,gold,5)
   }
 }
 c(0,7.825,0,.256,.41,.185,gold,12)
 c(0,8.056,0,.212,.212,.315,slate,10)
 c(0,8.332,0,.045,.307,.266,gold,10)
 c(0,9,0,.025,.043,1.38,slate,6)
 b(.377,9.274,0,.748,.615,.054,red)
 b(1.016,9.155,.066,.582,.598,.055,red,0,0,-.24)
 b(.388,9.268,0,.25,.25,.076,stone,0,0,0,PI/4)
}

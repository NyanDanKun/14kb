import {clockHands} from './station.js'

// The five gates mirror the arcade on the outside of the depot.
export function dispatch(model,scene){
 const g=model(),{box:b,cyl:c,rod:r,sign,ball}=g
 const {sin,cos,PI}=Math,half=PI/2,sides=[-1,1]
 const cream='#fff1ce',floor='#efd8ab',stone='#cb9d67',brick='#ba5636'
 const iron='#143945',teal='#086961',green='#1fa68c',gold='#ffc151'
 const wood='#985635',lamp='!#ffecae',glass='#85c7ca',ink='#112b3c'
 const routes=['#ffb00b','#26b7a3','#ec5750','#6a83db','#f09735']
 const platforms=[],blocks=[],bays=[]
 const start=5.92
 // Stone concourse, sunken bays and brass-inlaid wayfinding bands.
 b(0,-.133,2.23,20,.266,9.12,floor)
 b(0,-.228,-5.294,20,.26,6.16,'#52626a')
 b(0,.004,-2.116,19.85,.015,.199,gold)
 for(let j=-8;j<=8;j++){
   b(j*1.08,.003,.928,.024,.009,.199,stone)
   b(j*1.08,.003,3.968,.024,.009,.199,stone)
 }
 for(const z of [.78,1.07,3.82,4.12])b(0,.003,z,19.9,.01,.044,teal)
 for(const x of [-8.48,8.48])b(x,.003,2.438,.046,.012,8.45,teal)
 // Five barrel vaults with a coloured destination plate suspended in each.
 for(let i=0;i<5;i++){
   const x=(i-2)*3.2,hue=routes[i]
   platforms.push([x,-1.18])
   bays.push([scene.rides[i],x,-.086,-5.2,-half])
   b(x,-.092,-5.252,1.66,.009,4.82,'#34444b')
   b(x,-.086,-5.219,1.47,.008,4.536,'#232e37')
   for(const d of sides){
     b(x+d*1.28,-.089,-5.34,.061,.014,5.66,cream)
     b(x+d*.63,2.96,-2.688,.027,1.103,.04,iron)
     b(x+d*.54,.012,-1.154,.165,.016,1.155,hue)
   }
   for(let n=0;n<3;n++)for(const s of sides)
     b(x+s*.136,.014,-1.48+n*.336,.36,.015,.083,teal,0,0,-s*.55)
   b(x,2.504,-2.688,1.901,.574,.13,iron,.056)
   b(x,2.504,-2.615,1.816,.493,.034,hue,.015)
   sign(x,2.505,-2.594,1.71,.404,(14<<i)+' КБ',ink,hue)
   const angle=j=>j*PI/12
   for(let j=0;j<12;j++){
     const a=angle(j),q=angle(j+1)
     const edge=(v,z)=>[x+1.59*cos(v),2.676+.989*sin(v),z]
     for(const z of [-8.08,-5.28,-2.24])r(...edge(a,z),...edge(q,z),.079,teal,6)
     if(!(j%2))r(...edge(a,-8.15),...edge(a,-2.22),.042,iron,6)
   }
   b(x,3.48,-5.15,.178,.068,4.87,lamp)
   b(x,3.45,-2.688,1.59,.06,.081,teal)
 }
 for(let i=0;i<6;i++){
   const x=3.2*(i-2.5)
   for(const z of [-8.05,-5.28,-2.265])c(x,1.42,z,.086,.122,2.95,teal,10)
   for(const [y,radius,height,col] of [[.236,.17,.51,iron],[.493,.18,.058,gold],[2.565,.156,.222,green],[2.696,.192,.044,gold]])
     c(x,y,-2.265,radius,radius,height,col,10)
   b(x,1.462,-2.155,.07,1.398,.042,cream)
 }
 b(0,3.788,-2.295,20,.155,.192,iron)
 b(0,3.91,-2.295,20,.074,.212,gold)
 // The clock is on the cross-beam, above the central platform.
 const cy=3.97,cz=-2.035
 for(const [rad,d,col] of [[.795,.04,iron],[.705,.12,gold],[.625,.158,'!#fff5d5']])
   c(0,cy,cz+d,rad,rad,.064,col,40,half)
 for(let i=0;i<12;i++){
   const a=i*PI/6,m=i%3?.51:.443
   r(sin(a)*m,cy+cos(a)*m,cz+.2,sin(a)*.558,cy+cos(a)*.558,cz+.2,.02,ink)
 }
 c(0,cy,cz+.256,.061,.061,.036,brick,12,half)
 const hands=clockHands(model,1,[[0,cy,cz,0]],0)
 // Glazed clerestory and curved wrought-iron roof trusses.
 b(0,3.47,-8.28,20,6.98,.224,brick)
 b(0,3.42,6.86,20,6.86,.215,cream)
 b(0,6.875,-.69,20,.116,15.049,glass)
 for(let i=-5;i<=5;i++){
   const x=i*1.77
   b(x,3.39,-8.133,1.615,5.99,.092,'#6ebdc2')
   b(x,3.39,-8.064,.066,5.99,.044,iron)
   b(x,6.775,-.69,.083,.158,14.96,teal)
 }
 for(let j=1;j<7;j++)b(0,j,-8.042,19.72,.063,.085,iron)
 for(const z of [-7.96,-2.72,1.74,6.52]){
   for(const d of sides){
     const corner=i=>[d*i*1.202,6.436-.044*i*i,z]
     for(let i=0;i<8;i++){
       const x=d*i*1.202
       r(...corner(i),...corner(i+1),.116,teal)
       r(...corner(i),x,6.794,z,.043,iron,6)
       r(...corner(i+1),x,6.794,z,.037,iron,6)
     }
   }
 }
 for(let i=-2;i<=2;i++){
   const x=i*3.52,y=4.866-.049*x*x*.34
   c(x,(6.83+y)*.5,1.74,.025,.025,6.83-y,iron,7)
   c(x,y,1.74,.098,.389,.239,teal,12)
   c(x,y-.125,1.74,.39,.39,.058,gold,12)
   ball(x,y-.171,1.74,.307,.131,.306,lamp)
 }
 // Side windows, planters, benches and a pair of brass ticket windows.
 for(const s of sides){
   const x=s*9.83
   b(x,3.413,-.75,.252,6.9,15.02,cream)
   b(x-s*.15,.599,-.75,.114,1.198,15.02,teal)
   b(x-s*.19,1.205,-.75,.221,.122,15.02,wood)
   for(let j=-2;j<=2;j++){
     const z=j*2.842-.75
     b(x-s*.15,3.491,z,.132,4.376,2.428,iron)
     for(const d of sides)b(x-s*.23,3.491,z+d*.578,.036,4.16,1.079,glass)
     for(let i=0;i<3;i++)b(x-s*.263,2.456+i*1.112,z,.062,.066,2.325,teal)
   }
   for(const z of [-1.12,5.59]){
     const u=s*9.025
     c(u,.336,z,.387,.268,.642,brick,10)
     c(u,.658,z,.416,.416,.108,stone,10)
     c(u,1.06,z,.056,.075,.916,wood,8)
     for(const [h,a,tone] of [[1.576,.48,'#519551'],[2.033,.348,'#89b53f']])
       ball(u,h,z,a,a*1.14,a,tone,9)
     blocks.push([u,z,.84,.84])
   }
   for(const side of [true,false]){
     const seat=(u,y,d,w,h,t,col,f)=>side?
       b(s*(9.064+d),y,2.219+u,t,h,w,col,f):b(s*7.72+u,y,5.69+d,w,h,t,col,f)
     blocks.push(side?[s*9.064,2.219,.726,2.75]:[s*7.72,5.69,2.75,.726])
     for(const d of sides){
       seat(d,.232,0,.112,.435,.424,iron)
       seat(d,.794,.269,.093,.65,.098,teal)
     }
     for(let i=-1;i<=1;i++){
       seat(0,.449,i*.198,2.677,.091,.174,wood,.022)
       seat(0,.848+i*.175,.246,2.677,.15,.119,wood,.024)
     }
   }
   b(s*.646,1.385,6.647,1.266,2.782,.158,iron)
   b(s*.66,1.41,6.553,1.115,2.57,.069,glass)
   b(s*.22,1.31,6.432,.058,.567,.119,gold)
   for(let i=-1;i<=1;i++)b(s*.66,1.28+i*.77,6.497,1.219,.078,.047,teal)
   const u=s*4.21
   b(u,.592,6.41,3.88,1.162,.48,teal)
   b(u,.976,6.126,3.961,.104,.675,wood)
   b(u,.922,5.787,3.966,.033,.028,gold)
   for(let i=-2;i<=2;i++)b(u+i*.675,.472,6.145,.073,.892,.073,green)
   blocks.push([u,6.193,3.967,.871])
   b(u,2.065,6.66,3.764,2.301,.248,wood)
   b(u,2.133,6.502,3.428,1.794,.084,glass)
   for(let j=-3;j<=3;j++)b(u+j*.549,2.392,6.437,.053,1.469,.092,gold)
   b(u,1.681,6.411,3.379,.077,.159,gold)
   for(const d of sides){
     b(u+.841*d,1.179,6.112,.391,.281,.255,iron,.035)
     b(u+.841*d,1.186,5.978,.338,.156,.025,teal)
     b(u+.841*d,1.214,5.964,.235,.026,.012,lamp)
   }
   b(u,3.525,6.645,3.581,.554,.235,teal)
   sign(u,3.524,6.519,3.312,.430,s<0?'СПРАВОЧНАЯ':'КАССЫ',cream,teal,PI)
 }
 b(0,3.167,6.658,2.656,.551,.22,teal)
 sign(0,3.165,6.536,2.348,.459,'ВЫХОД',cream,teal,PI)
 return {
   fixed:[[g.ready()],...bays],
   animate:()=>hands(),
   bounds:[-9.31,9.31,-1.81,6.12],blocks,
   entry:[0,start,0,-.095],platforms,exit:[0,6.12]
 }
}

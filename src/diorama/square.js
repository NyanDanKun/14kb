import {basin} from './fountain.js'
// Central riverside plaza. Keep the long view through to the depot open.
export function square(g){
 const {box:b,rod:r,cyl:c,tri,ball,roof,sign}=g
 const {sin,cos,PI}=Math, both=[-1,1], tau=2*PI
 const gold='#ee9c22',brass='#ffce55',ivory='#fff1c7',sand='#c79062',stone='#f1c181'
 const green='#1c6460',ink='#193d49',red='#cc4029',oak='#904a31',water='#23bad4'
 const Z=-3.17
 // A shallow pool with a gilded folded paper boat. Pairs of triangles
 // meet at different depths to catch the light along each crease.
 const disk=(y,top,base,h,col,n=32)=>c(0,y,Z,top,base,h,col,n)
 disk(.031,2.29,2.34,.062,sand)
 disk(.101,2.157,2.19,.107,ivory)
 disk(.238,1.946,1.986,.169,green)
 disk(.183,2.018,2.041,.049,brass)
 basin(g,0,Z)
 disk(.48,.744,.853,.174,green)
 disk(.572,.725,.764,.043,brass)
 disk(.65,.573,.707,.153,green)
 disk(.759,.632,.62,.086,gold,16)
 disk(.946,.359,.54,.316,'#2498a5',12)
 disk(1.106,.457,.432,.083,gold,16)
 disk(1.214,.818,.41,.152,green)
 disk(1.292,.848,.818,.047,brass)
 disk(1.32,.756,.756,.038,water)
 disk(1.409,.36,.472,.172,green,12)
 const prow=k=>[k*1.189,2.142,Z-k*.22]
 const keel=k=>[k*.603,1.48,Z-k*.105]
 for(const d of both){
   const fold=[.025*d,1.856,Z+.489*d],bottom=[.025*d,1.48,Z+.252*d]
   tri(fold,keel(1),keel(-1),gold)
   for(const k of both){
     tri(fold,prow(k),keel(k),k*d>0?brass:gold)
     tri(fold,keel(k),bottom,'#cb6821')
     tri(fold,prow(k),[0,1.64,Z],'#a86a20')
   }
   tri([0,2.582,Z],fold,keel(d),'#ffeb86')
   tri([0,2.582,Z],fold,keel(-d),brass)
 }
 for(let j=0;j<16;j++){
   const a=j*PI/8,u=cos(a),v=sin(a)
   r(.493*u,.806,Z+.493*v,.36*u,1.085,Z+.36*v,.036,'#76ced1',5)
   b(1.973*u,.257,Z+1.973*v,.074,.074,.026,brass,0,0,PI/2-a,PI/4)
 }
 // Four low flower beds preserve broad walking paths to the water.
 for(const d of both)for(const f of both){
   const x=d*3.87,z=Z+f*1.885
   b(x,.073,z,1.932,.146,1.823,sand)
   b(x,.155,z,1.984,.085,1.881,ivory)
   b(x,.215,z,1.764,.066,1.662,'#8fb142')
   b(x+d*.637,.378,z,.386,.289,1.616,'#4a803d')
   b(x-d*.182,.378,z+f*.641,1.253,.289,.335,'#628c37')
   for(let i=-2;i<=2;i++){
     c(x+i*.244-.154*d,.41,z+f*.231,.135,.112,.335,i%2?'#f96533':'#ffbe30',6)
   }
   c(x-.344*d,.391,z-.292*f,.227,.191,.278,green,8)
   ball(x-.344*d,.784,z-.292*f,.362,.467,.36,'#468845',7)
   ball(x-.344*d,1.064,z-.292*f,.271,.333,.268,'#81b744',6)
 }

 // Small open-air café, with a recessed serving window and a low canopy.
 const x=7.85,z=-3.598,F=z+.944
 b(x,.056,z+.196,3.709,.112,2.616,stone)
 b(x,1.092,z,3.254,1.984,1.884,'#ee9861')
 b(x,.457,z,3.287,.689,1.909,green)
 b(x,.819,z,3.347,.084,1.987,ivory)
 b(x,2.073,z,3.449,.147,2.015,ivory)
 b(x,2.174,z,3.555,.106,2.112,ink)
 roof(x,2.216,z,3.521,2.114,.57,2.633,1.203,green)
 b(x,2.798,z,2.736,.125,1.282,ink)
 c(8.87,2.925,-4.04,.122,.137,.363,oak,9)
 c(8.87,3.116,-4.04,.155,.155,.082,ink,9)
 for(const k of both){
   b(x+1.623*k,1.389,z,.077,.978,1.386,ink)
   b(x+1.668*k,1.389,z,.042,.828,1.263,'@#527984')
   b(x+1.703*k,1.389,z,.064,.972,.081,ivory)
   for(const j of both)b(x+1.591*k,1.136,z+j*.946,.113,1.956,.117,ivory)
   r(x+k*1.412,1.252,F,x+k*1.412,1.549,F+.724,.029,green,6)
 }
 b(x,1.338,F,2.912,1.069,.105,ink)
 b(x,1.315,F+.056,2.741,.839,.056,'@#4c616c')
 b(x,.869,F+.211,3.079,.112,.507,oak)
 for(let i=-1;i<=1;i++)b(x+i*.669,1.339,F+.11,.065,.907,.068,ivory)
 for(let i=-5;i<=5;i++){
   const u=x+i*.301,col=i%2?red:ivory
   b(u,1.826,F+.399,.301,.084,1.026,col,0,.373)
   b(u,1.55,F+.859,.301,.186,.078,col)
   c(u,1.479,F+.858,.146,.146,.076,col,10,PI/2)
 }
 for(let i=0;i<3;i++){
   const u=x-.95+i*.401
   c(u,.947,F+.307,.122,.122,.031,stone,9)
   c(u,1.038,F+.307,.096,.071,.143,ivory,9)
   c(u,1.112,F+.307,.077,.077,.01,oak,9)
   b(u+.092,1.052,F+.306,.086,.062,.049,ivory)
 }
 b(x,2.488,F+.016,1.939,.607,.192,brass)
 b(x,2.488,F+.13,1.876,.527,.066,green)
 sign(x,2.488,F+.174,1.628,.491,'КАФЕ',ivory,green)

 // Contrasting parasols give a readable landmark at both viewing scales.
 for(const k of both){
   const u=x+k*1.027,v=-.613-k*.164,H=1.64-k*.081
   c(u,H*.5,v,.029,.035,H,oak,7)
   c(u,.493,v,.382,.379,.081,ivory,10)
   c(u,.062,v,.132,.217,.124,ink,8)
   c(u,H+.059,v,.034,.058,.124,brass,8)
   const point=j=>[u+.824*cos(j*tau/10),H-.31,v+.824*sin(j*tau/10)]
   for(let j=0;j<10;j++){
     const A=point(j),B=point(j+1),tone=j%2?ivory:k>0?red:gold
     tri([u,H,v],A,B,tone)
     tri(A,[A[0],A[1]-.089,A[2]],B,tone)
     tri(B,[B[0],B[1]-.089,B[2]],[A[0],A[1]-.089,A[2]],tone)
   }
   for(const i of both){
     const X=u+i*.576
     b(X,.276,v,.329,.083,.375,oak)
     for(const j of both)b(X,.123,v+j*.116,.259,.242,.051,green)
     b(X+i*.145,.437,v,.062,.349,.389,green)
   }
 }
}

// The lift rides the actual south face of the tower. The walkable deck
// wraps around the stepped crown and keeps its skyline visible from above.
export const shaft=[40.65,-59.34],altitude=26.45
export function lookout(model){
 const [x,z]=shaft,deck=model(x,altitude,-63.8),car=model()
 const blue='#173665',navy='#132d46',brass='#f6ba4a',glow='!#ffda8a',cream='#f5e0ac'
 const {box:b,cyl:c}=deck
 for(const i of [-1,1])for(const side of [false,true]){
   const beam=(x,y,z,w,h,d,col)=>side?b(i*z,y,x,d,h,w,col):b(x,y,i*z,w,h,d,col)
   if(side)beam(0,-.162,3.97,10.44,.319,2.51,blue)
   else if(i<0)beam(0,-.162,3.97,5.424,.319,2.51,blue)
   for(let k=-10;k<=10;k++){
     if(!side&&i>0&&Math.abs(k)<3)continue
     if(!side&&Math.abs(k)>5)continue
     beam(k*.49,.006,4.22,.474,.03,2.03,k%2?'#ad7754':'#bf8860')
   }
   // Sill, inset brass trim and a slender guard rail.
   for(const [y,h,col] of [[-.09,.168,brass],[.126,.25,navy],[.399,.038,cream],[.688,.067,brass]])
     beam(0,y,5.18,10.47,h,.117,col)
   for(let j=-6;j<=6;j++)beam(j*.856,.384,5.174,.049,.592,.048,navy)
 }
 for(const d of [-1,1]){
   b(d*2.1,-.159,4.151,1.4,.315,2.128,blue)
   b(d*1.321,-altitude/2,3.56,.087,altitude,.149,brass)
   b(d*1.342,.38,3.905,.099,.764,.524,blue)
   c(4.14*d,.437,-3.93,.05,.111,.809,blue,10)
   b(d*4.14,.908,-3.93,.381,.253,.32,brass,.072)
   for(const e of [-.093,.093])c(4.14*d+e,.912,-3.93,.072,.072,.457,navy,9,Math.PI/2)
 }
 const v=car.box
 v(0,-.05,0,2.811,.124,2.141,blue)
 v(0,.02,0,2.679,.034,2.035,cream)
 for(const d of [-1,1]){
   v(d*1.033,.048,0,.046,.021,1.59,brass)
   v(0,.048,d*.783,2.11,.021,.047,brass)
   v(d*1.302,1.265,-.839,.134,2.651,.134,blue)
   v(d*1.307,1.28,-.74,.061,2.619,.051,glow)
   v(d*1.303,1.279,.845,.078,2.566,.081,brass)
   v(d*1.34,2.431,0,.14,.239,2.037,navy)
 }
 v(0,1.224,-.972,2.65,2.542,.066,navy)
 for(const s of [-1,1]){
   for(let i=0;i<5;i++)v(s*(.602+i*.146),1.225,-.922,.036,2.44,.028,blue)
   v(s*.49,1.225,-.916,.032,2.44,.041,brass)
 }
 v(0,1.428,-.912,.803,.72,.065,brass,.024)
 v(0,1.428,-.875,.757,.675,.018,navy)
 car.sign(0,1.56,-.862,.55,.255,'↑ 16',glow.slice(1),navy)
 car.sign(0,1.309,-.862,.669,.131,'СМОТРОВАЯ',cream,navy)
 v(0,1.201,-.86,.341,.013,.016,glow)
 v(0,.751,-.818,2.658,.049,.068,brass,.021)
 v(0,2.609,0,2.858,.24,2.131,blue)
 v(0,2.47,0,2.051,.051,1.423,glow)
 const rail=model()
 rail.box(0,.173,.935,2.693,.305,.116,blue)
 rail.box(0,.696,.919,2.72,.063,.089,brass,.02)
 for(let i=-1;i<=1;i++)rail.box(i*.716,.486,.935,.031,.413,.051,navy)
 const cabin=car.ready(),barrier=rail.ready()
 return {fixed:[[deck.ready()]],entry:[x,z,2.352,-.015],exterior:true,
   bounds:[x-4.92,x+4.92,-68.72,-58.948],blocks:[[x,-63.8,6.47,6.47]],
   animate:height=>height?[[cabin,x,height,z],[barrier,x,height,z]]:[[cabin,x,height,z]]}
}

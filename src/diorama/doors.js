// The plane at the front of each jamb connects two coordinate systems.
// Dimensions are in scene units. The rear of the lift is already in town.
export const doors={
 ai:     {x:28.8,z:25.047,y:.506,w:.762,h:2.25,inside:3.61,steps:1.63},
 rules:  {x:0,z:-34.146,y:.205,w:1.18,h:2.65,inside:6.345,steps:.73},
 gallery:{x:-76,z:-42.48,y:.043,w:1.36,h:2.98,inside:9.529,steps:.48},
 mail:   {x:-15.615,z:22.31,y:.202,w:.487,h:1.77,inside:3.61,steps:.57},
 rating: {x:40.65,z:-58.62,y:.054,w:1.12,h:2.4,steps:.24}
}
const {abs,min,max}=Math
export function threshold(x,z){
 for(const id in doors){
   const d=doors[id]
   if(abs(x-d.x)<d.w-.096&&z>d.z-.11&&z<d.z+d.steps+.16)return id
 }
}
export function stepHeight(x,z){
 for(const id in doors){
   const d=doors[id],u=(d.z+d.steps-z)/d.steps
   if(abs(x-d.x)<d.w+.13&&u>0&&z>d.z-.16)return d.y*min(1,max(0,u))
 }
 return 0
}
// Brass trim, a pool of light and opened leaves on the actual pavement.
export function entrances(g){
 for(const id in doors){
   if(id==='rating')continue
   const {x,y,z,w,h}=doors[id]
   const b=(a,b,c,...args)=>g.box(x+a,y+b,z+c,...args)
   const frame=id==='ai'?'#63382b':id==='gallery'?'#183c59':'#154547'
   const gold='#efb451',lit='!#fff1b3'
   b(0,-.03,0,2*w+.06,.066,.175,gold)
   b(0,h+.07,-.075,2*w+.26,.148,.272,frame)
   b(0,h+.012,.068,2*w+.12,.025,.035,lit)
   for(const s of [-1,1]){
     b(s*(w+.052),h/2,-.073,.113,h,.193,frame)
     b(s*(w+.033),h/2,.035,.029,h,.018,gold)
     const l=id==='ai'?.676:id==='mail'?.372:.821
     const a=s*.42
     const leaf=(u,v,k,...args)=>b(s*(w+.057+Math.sin(.42)*u+Math.cos(.42)*k),v,Math.cos(.42)*u-Math.sin(.42)*k,...args,0,0,a)
     leaf(l/2,h/2,0,.074,h,l,frame)
     for(const v of [-1,1]){
       leaf(l/2,h*.619,v*.039,.014,h*.61,l*.789,'@#548590')
       leaf(l/2,h*.187,v*.042,.014,h*.184,l*.78,id==='ai'?'#b2643f':'#256677')
       leaf(l/2,h*.334,v*.046,.014,.034,l*.905,gold)
     }
     leaf(l*.802,h*.48,-.077,.049,.383,.055,gold)
   }
 }
}

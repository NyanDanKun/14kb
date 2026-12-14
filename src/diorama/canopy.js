// Shade trees share the street mesh. The first fork starts above the
// collision scan and both eye heights, even for a young tree in a planter.
const {sin,cos,abs,min,max,hypot,atan2}=Math
const leaves=[
 ['#347451','#579440','#8cb743','#71a648'],
 ['#236756','#338660','#70af68','#459852'],
 ['#628339','#85a834','#b2c850','#9cba41'],
 ['#b55b2f','#e99231','#ffc254','#f4ac37'],
 ['#ad4149','#e56864','#ffa692','#f68a78']
]
// Flush stone tree surrounds in the paved shopping streets.
export function treePit({box},x,z){
 box(x,.017,z,.585,.076,.585,'#c49e77')
 box(x,.052,z,.465,.024,.465,'#765442')
}
export function canopy(g,x,z,h,form=0,tone=0,size=1){
 const {tube,crown,cyl}=g
 const phase=x*1.73+z*3.11,k=abs(sin(phase)),r=min(.13,.044+h*.019)
 const base=1.7+k*.133,H=max(1.12,.69+h*.34,h-base)
 const w=min(1.29,h*.205+.26)*size
 const wood=k<.6?'#905838':'#7a4c35'
 const col=leaves[tone]
 g.trunk?.(x,z,r*1.25)
 // A narrow tapered trunk with a flared root. Extend below grade at
 // the unpaved edges of the waterfront, where the grass sits lower.
 const top=base+.32*H
 tube(x,(top-.18)/2,z,.6*r,r,top+.18,wood,6)
 tube(x,.123,z,.89*r,1.41*r,.33,wood,6)
 if(form===2){
   // Three short overlapping skirts keep the underside of a pine closed.
   for(let i=0;i<3;i++){
     const d=H*(.51-i*.04)
     cyl(x,base+H*i*.289+d/2,z,.014,w*(.97-i*.177),d,
       ['#1c5d51','#287965','#399166'][i],7)
   }
   return
 }
 const slim=form===1,wide=form===3
 const radius=slim?.56:wide?1.13:1
 const width=w*radius,depth=H*(slim?1.24:wide?.78:1)
 // The same azimuth locates the fork and its cluster. Street coordinates
 // determine the lean independently of the seeded building layout.
 const n=slim?2:3
 for(let j=0;j<n;j++){
   const a=phase+j*(slim?2.79:2.18),u=cos(a),v=sin(a)
   const l=width*(slim?.36:.51),dx=u*l,dz=v*l
   const rise=.27+depth*(.18+.076*j)
   tube(x+dx/2,base-.163+rise/2,z+dz/2,r*.26,r*.54,hypot(l,rise),
     wood,4,false,atan2(dz,rise),0,-atan2(dx,hypot(rise,dz)))
   const ry=depth*((slim?.359:.308)+.034*sin(a))
   crown(x+dx,base+ry+j*.047*depth,z+dz,width*.69,ry,width*.68,col[j===2?3:j],a)
   if(tone===4){
     for(const s of [-1,1]){
       const d=width*(slim?.87:1.02)
       crown(x+d*u+s*v*.095,base+ry*(1+s*.35)+j*.047*depth,z+d*v-s*u*.095,
         .124,.107,.124,s>0?'#ffd6ad':'#ffb499',a)
     }
   }
 }
 crown(x+.117*w*cos(phase-1),base+.593*depth,z+.123*w*sin(phase-1),
   width*.847,depth*.441,width*.816,col[2],phase-1)
}

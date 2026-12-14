// Two meshes for the offshore traffic. The bow and the wake point along
// the same local axis, so both turn with the tangent of the sailing lane.
const navy='#153851',white='#fff3dd',glass='#18485b',red='#ec5836',light='!#ffce61'
function vessel(g,cargo){
 const {box:b,tri,rod,roof}=g
 const length=cargo?15:7,width=cargo?2.67:1.56,h=cargo?2.26:1.24
 const bow=length*.63
 // The waterline, upper hull and swept prow share the same outline.
 function hull(low,high,paint){
   const nose=y=>[length+y*.59,y,0]
   b((bow-length)/2,(low+high)/2,0,length+bow,high-low,width*2,paint)
   for(const s of [-1,1]){
     const a=[bow,low,s*width],d=[bow,high,s*width]
     tri(a,d,nose(high),paint)
     tri(a,nose(high),nose(low),paint)
     if(high===h)tri(d,nose(h),[bow,h,0],white)
   }
 }
 hull(-.26,.38,cargo?red:navy)
 hull(.38,h,cargo?navy:white)
 for(const s of [-1,1]){
   const foam=(x,z)=>[length*x,.073,width*z*s]
   tri(foam(1,0),foam(.5,1.16),foam(-.8,1.52),'#b9f3ea')
   tri(foam(.92,.39),[length*.63,.218,width*s],foam(.2,1.41),'#e4faff')
   tri(foam(-.47,.82),foam(-.84,1.4),foam(-1.8,1.87),'#89dada')
   tri(foam(-.92,.5),foam(-1,.97),foam(-2.31,1.98),'#d2f4ef')
   tri(foam(-1,0),foam(-1,.64),foam(-1.96,.18),'#84cdda')
 }
 if(cargo){
   b(-2.75,h,0,24.6,.22,5.46,white)
   const colours=[red,'#147a84','#f9b12d','#2c5c85','#da482d','#ebd3a7','#469c92']
   for(let i=0;i<7;i++)for(let j=0;j<(i%3?2:3);j++)
     b(7.95-i*2.87,h+.56+j*.94,0,2.76,.94,4.93,colours[(i*5+j*2)%7])
   b(-11.25,4.45,0,3.4,4.4,4.21,white)
   b(-10.88,6,0,3.22,.65,5.49,'@#23526a')
   b(-10.88,6.5,0,3.5,.36,5.78,white)
   b(-13.64,5.48,0,1.18,2.6,2.17,red)
   b(-13.64,6.9,0,1.22,.58,2.22,navy)
   b(-10.4,7.9,0,.18,2.41,.18,white)
   b(-10.4,8.14,0,.21,.16,2.52,white)
   b(-10.4,9.14,0,.37,.32,.39,light)
   for(let i=0;i<4;i++)b(-12.46+i*.78,5,0,.49,.39,4.24,'@#1b4459')
   rod(11,2,0,11.5,4.97,0,.117,white,5)
   b(11.5,5,0,.31,.4,.34,light)
 }else{
   b(-1.31,h,0,11.54,.21,3.28,white)
   b(-7,.59,0,1.03,.13,2.95,white)
   b(-1,.85,0,7.2,.24,3.14,'@#18485b')
   for(let i=0;i<4;i++)b(-3.49+i*1.85,.85,0,.082,.31,3.17,white)
   b(3.41,.85,0,.89,.24,3.14,glass)
   for(let i=0;i<2;i++){
     const x=-1-i*.41,y=h+i*1.04,w=8-i*2.57,d=2.69-i*.71
     roof(x,y,0,w,d,.96,w-2,d-.48,glass)
     b(x-.43,y+.94,0,w-.75,.22,d+.22,white)
   }
   rod(-1,3.34,0,-2.33,4.98,0,.155,white,6)
   b(-2,4.49,0,.6,.14,1.71,white)
   b(-2.3,5,0,.28,.26,.29,light)
   for(let s of [-1,1]){
     g.ball(-2.84,3.63,.62*s,.29,.36,.29,white,6)
     rod(3.16,1.6,s*1.5,4.4,1.6,s*1.5,.04,white,4)
     rod(4.4,1.6,s*1.5,7.38,1.6,0,.04,white,4)
     b(4.4,1.42,s*1.5,.07,.41,.07,white)
     rod(-4.24,1.28,s*1.24,-2.93,3.36,s*.92,.15,white,6)
     b(-4.84,1.49,s*1.21,1.78,.43,.24,white)
     b(-1.2,1.57,s*1.36,3.88,.11,.13,'@#204a58')
   }
   b(7.38,1.42,0,.07,.41,.07,white)
 }
 return g.ready()
}
export function fleet(model){
 const cargo=vessel(model(),true),yacht=vessel(model(),false)
 return (moving,t)=>{
   function lane(mesh,n,x,u,v,a){
     for(let i=0;i<n;i++,a+=2*Math.PI/n){
       const c=Math.cos(a),s=Math.sin(a)
       moving.push([mesh,x+u*c,-1.16+.023*Math.sin(t*1.85+i),v*s-7,Math.atan2(-v*c,-u*s)])
     }
   }
   // The inner loop turns inshore of the islets and off the breakwater.
   lane(cargo,2,-224,42,123,t*.008-.5)
   lane(yacht,3,-136,19,77,t*.022-.17)
 }
}

import {detour,harbourRoad} from './traffic.js'
import {south} from './network.js'

// Street-level additions to the outer blocks. These faces share the static
// city mesh and its walking mask. The brick courses come from the shader.
export function streets({tri,box,cyl,rod}){
 const {sin,cos,PI,hypot,abs}=Math
 const stone='#e5ceaa',kerb='#fff0ce',face='#b89374',ochre='#fab73c'
 const sides=[-1,1],avenues=[-91,-61,-34.5,34.5,61,91]
 function quad(a,b,c,d,tone){
   tri(a,b,c,tone)
   tri(b,d,c,tone)
 }
 // A cross section from the carriageway to the shopfront. Drop the front
 // edge at a crossing, with a flared transition either side of the ramp.
 function ribbon(points,w,y){
   let last
   for(const item of points){
     const [x,z,dx,dz,low]=item
     const at=(r,h)=>[x+dx*r,h,z+dz*r]
     const p=[at(0,-.164),at(0,low?-.081:y),at(.148,low?-.027:y),at(.34,y),at(w,y),at(w,-.164)]
     if(last){
       quad(last[0],p[0],last[1],p[1],face)
       quad(last[1],p[1],last[2],p[2],kerb)
       if(low||last[1][1]<0){
         quad(last[2],p[2],last[3],p[3],low&&last[1][1]<0?ochre:stone)
         quad(last[3],p[3],last[4],p[4],stone)
       }else quad(last[2],p[2],last[4],p[4],stone)
       quad(last[4],p[4],last[5],p[5],face)
     }
     if(points.length>1&&(!last||points[points.length-1]===item))quad(p[0],p[1],p[5],p[4],face)
     last=p
   }
 }
 // Crossings are painted as flat quads; the asphalt inset interrupts the
 // original road centre dashes. 'across' means pedestrians go east-west.
 function crossing(x,z,r,across=false,angle=0){
   const n=Math.round(r*3.65),a=angle+(across?PI/2:0),c=cos(a),s=sin(a)
   function paint(l,h,w,y,tone){
     const p=(i,j)=>[x+i*c-j*s,y,z+j*c+i*s]
     quad(p(-w,l),p(-w,h),p(w,l),p(w,h),tone)
   }
   const y=x===18.15&&z>8?-.054:z<-43?-.084:z>17||x< -37&&z<0?-.068:-.079
   // The quay pinches the west lane. Its centre line stays at x = -91.
   if(x<-90)paint(.276,.51,.824,y,'~#67727a')
   else paint(-.115,x===-39.25?.578:.115,.824,y,'~#67727a')
   const step=2*r/n
   for(let j=0;j<n;j++)paint((j+.26)*step-r,(j+.76)*step-r,.648,y+.009,'#fff8df')
 }
 function walk(a,b,f,side,cuts=[],vertical=false,w=1.03){
   const line=[]
   const point=(u,low=false)=>line.push(vertical?[f,u,side,0,low]:[u,f,0,side,low])
   point(a)
   for(const u of cuts){
     if(u<a+.85||u>b-.85)continue
     point(u-.82);point(u-.626,true);point(u+.626,true);point(u+.82)
   }
   point(b)
   ribbon(line,w,vertical?.044:.033)
 }
 const row=(z,r,l,h,side,cuts)=>walk(l,h,z+r*side,side,cuts)
 const lane=(x,r,a,b,side,cuts)=>walk(a,b,x+r*side,side,cuts,true)
 // Inner boulevards have narrower carriageways and terminate in gardens.
 for(const x of [-15.5,15.5,108.225]){
   for(const [a,b,z] of [[-84.25,-72.35,-74.1],[-69.25,-58.35,-62.7]]){
     for(const s of sides)lane(x,1.17,a,b,s,[z])
     crossing(x,z,1.17,true)
   }
 }
 for(const z of [-85.8,-70.8,-56.8]){
   const cuts=z===-85.8?[]:z===-70.8?[-2.31,12.99]:[-10.1,2.51,11.15]
   for(const s of sides)if(s>0||z!==-85.8)row(z,1.55,-14.33,14.33,s,cuts)
   for(const x of cuts)crossing(x,z,1.55)
 }
 // Same cut kerbs either side of the river. Keep the two short delivery
 // lanes and the turning paths of buses open all the way to the square.
 for(const s of sides){
   const x=s*18.15,market=s>0?-3.65:-.55
   const near=s>0?[-11.95,1.84]:[-10.89,-6.31]
   const landing=-25.07
   for(const z of [...near,landing])crossing(x,z,2.75,true)
   for(const k of sides){
     lane(x,2.75,-27.65,-22.76,k,[landing])
     if(k===s){
       lane(x,2.75,-13.44,market-.84,k,near)
       lane(x,2.75,market+.84,8.09,k,near)
     }else lane(x,2.75,-13.44,2.77,k,near)
   }
 }
 const depot=[-30,-14.1,14.1,30]
 walk(-31,31,-33.18,-1,depot,false,.82)
 for(const [a,b] of [[-31,-20.9],[-15.4,15.4],[20.9,31]])
   walk(a,b,-27.76,1,depot,false,.7)
 for(const u of depot)crossing(u,-30.45,2.69)
 for(const x of [-18.15,-8,18.15]){
   const z=x<0?10.98:9.13
   for(const k of sides)lane(x,2.75,8.06,x<0?11.93:10.08,k,[z])
   crossing(x,z,2.75,true)
 }
 // A two-sided street sign, including the small walking symbol, rendered
 // with the same solid colours as the buildings, without another texture.
 function sign(x,z,along){
   const ink='#213c4c',blue='#1068a6'
   cyl(x,.895,z,.029,.043,1.79,ink,7)
   cyl(x,.133,z,.058,.08,.262,ink,7)
   const w=along?.06:.53,d=along?.53:.06
   box(x,1.68,z,w,.53,d,kerb)
   box(x,1.68,z,along?.073:.478,.478,along?.478:.073,blue)
   for(const s of sides){
     const at=(u,y,v=.041)=>along?[x+s*v,1.68+y,z-s*u]:[x+s*u,1.68+y,z+s*v]
     tri(at(-.206,-.155),at(.206,-.155),at(0,.191),'#fffcdb')
     const point=(u,y)=>at(u,y,.052)
     for(const [a,b,u,v] of [[.021,.064,-.016,-.034],[-.012,-.026,-.076,-.103],[-.012,-.026,.06,-.102],[-.005,.032,.079,-.019]])
       rod(...point(a,b),...point(u,v),.014,ink,4)
     box(...point(.028,.089),.038,.04,.038,ink)
   }
 }
 for(const s of sides){
   sign(s*20.99,-25.99,false)
   sign(s*28.99,-27.49,true)
   sign(s*15.19,s>0?-10.94:-5.28,false)
 }
 sign(22.01,2.88,false)
 sign(-21.61,-9.88,false)
 const half=2.29
 // Uphill streets. Keep the landings clear of lamp posts and trees.
 for(const x of avenues){
   const mid=x===-91||x===34.5?-68.31:-66.77
   const plaza=x===34.5?-48.84:x===61?-49.15:-52.85
   const access=x===34.5?-38.44:x===-91?-48.8:-46.4
   for(const side of sides){
     if(x===-91&&side<0)continue
     for(const [a,b,cuts] of [[-84.25,-72.35,[-75.7]],[-69.25,-58.35,[mid]],[-55.25,-32.87,[plaza,access]]])
       lane(x,half,a,b,side,cuts)
   }
   for(const z of [-75.7,mid,plaza,access]){
     if(x===-91)crossing(x+.395,z,1.895,true)
     else crossing(x,z,half,true)
   }
 }
 const blocks=[[-88.71,-63.29,-85.9,-65.5],[-58.71,-36.79,-55.8,-38.8],
   [-32.21,-17.02,-25.7],[17.02,32.21,30.35],[36.79,58.71,57.1],
   [63.29,88.71,78.94],[93.29,106.7,96.3,104.4]]
 for(const z of [-85.8,-70.8,-56.8]){
   for(const [a,b,...landings] of blocks){
     const cuts=z===-85.8?[]:a===36.79&&z===-70.8?[40]:a===63.29&&z===-56.8?[66.3,78.94]:landings
     for(const k of sides)if(z!==-85.8||k>0)row(z,1.55,a,b,k,cuts)
     for(const x of cuts)crossing(x,z,1.55)
   }
 }
 // Western harbour edge, past the three piers. No through road on the
 // seaward side of the junction, so the walk continues uninterrupted.
 walk(-84.25,-27.38,-92.5,-1,[-75.7,-68.31,-52.85,-48.8],true)

 // Waterfront boulevards. The short approach streets end in a continuous
 // footway, the three bridges keep an opening for traffic in both directions.
 const pier=[-86.5,-65,-57.38,-39.25,39.9,55,66.3,86,96.3,105.9]
 const shops=[-57,-39.4,39.9,55,66.3,85.1,96.3,105.9]
 const strip=[[-58.71,-36.79],[36.79,58.71],[63.29,88.71],[93.29,107.71]]
 for(const x of pier)crossing(x,-30.45,2.42)
 for(const x of shops)crossing(x,5.45,2.42)
 for(const [a,b] of [[-88.71,-63.29],[-32.21,-30.93],[30.93,32.21],...strip.slice(1)])
   row(-30.45,2.42,a,b,-1,pier)
 for(const [a,b] of [[-92.5,-63.29],[-58.71,-55.73],[-40.69,-30.93],[30.93,58.71],[63.29,107.71]])
   row(-30.45,2.42,a,b,1,pier)
 for(const [a,b] of [[-58.71,-30.93],[30.93,58.71],[63.29,107.71]])
   row(5.45,2.42,a,b,-1,shops)
 for(const [a,b] of strip)row(5.45,2.42,a,b,1,shops)
 // West-side curve into the freight terminal. The inner edge follows
 // the exact bends used by the bus, the forecourt fills the crescent.
 function curve(fn,steps,r,k,w=1.04,y=.038,edge=()=>1,cuts=[]){
   const points=[]
   const times=Array.from({length:steps+1},(_,i)=>i/steps)
   for(const [t,unit] of cuts)for(const d of [-.82,-.625,.625,.82])times.push(t+d*unit)
   if(cuts.length)times.sort((a,b)=>a-b)
   let prev,gap
   for(const t of times){
     const [x,z]=fn(t),[a,b]=fn(Math.max(0,t-1/steps)),[c,d]=fn(Math.min(1,t+1/steps))
     const len=hypot(c-a,d-b),dx=(b-d)*k/len,dz=(c-a)*k/len
     const point=[x+dx*r,z+dz*r,dx,dz]
     const dist=edge(point[0],point[1])
     if(prev&&(dist>=0)!==(gap>=0)){
       // Include the exact end section instead of a step-wide gap.
       const s=gap/(gap-dist)
       points.push(point.map((v,i)=>prev[i]+s*(v-prev[i])))
       if(dist<0){
         ribbon(points,w,y)
         points.length=0
       }
     }
     if(dist>=0)points.push([...point,cuts.some(([a,b])=>abs(t-a)<=b*.626)])
     prev=point
     gap=dist
   }
   ribbon(points,w,y)
 }
 for(const k of sides)curve(t=>{
   const [x,z]=harbourRoad(.06+.76*t)
   const taper=Math.min(1,t*5,(1-t)*5)
   return [x,-30.45+(z+30.45)*taper*taper]
 },28,2.42,k,k<0?1.23:1.36)
 row(-30.45,2.42,-58.71,-55.48,-1,pier)
 row(-30.45,2.42,-40.75,-36.79,-1,pier)
 for(const k of sides){
   const x=34.5*k
   walk(2.04,11.94,x-half*k,-k,[11.03],true,1.31)
   crossing(x,11.03,half,true)
   lane(x,half,7.87,11.94,k,[11.03])
   row(14.5,2.56,k<0?-32.21:22.7,k<0?-20:32.21,-1,[-30.6,29.82])
 }
 for(const x of [-61,61,91,110]){
   for(const k of sides){
     if(x===110&&k===1||x===-61&&k===-1)continue
     lane(x,half,7.87,11.94,k,x===61||x===91?[8.94]:[])
   }
   if(x===61||x===91)crossing(x,8.94,half,true)
 }
 const gardens=[-52.7,-38.9,43.5,55,66.3,84.3,96.3,104]
 for(const [a,b] of strip)row(14.5,2.56,a,b,-1,gardens)
 for(const x of gardens)crossing(x,14.5,2.56)

 // The school road bifurcates at the triangular grove. One footway
 // follows the diagonal back to the villas and one rounds the coast.
 const turn=detour.filter(([x,z])=>x< -39&&z>=14.5&&z<=32)
 const school=[-40.8,-29.34,-22.33]
 row(14.5,2.56,-40.5,-20,1,[-38.9,-30.6])
 row(14.5,2.56,-64.86,-49.27,1,[-52.7])
 row(32,2.56,-55.35,-53.93,-1)
 row(32,2.56,-48.81,-20,-1,school)
 row(32,2.56,-53.6,-20,1,school)
 for(const x of school)crossing(x,32,2.56)
 const coast=t=>[-53-14*sin(t*PI/2),32-17.5*(1-cos(t*PI/2))]
 const bay=t=>[-67+6*(1-cos(t*PI/2)),14.5-7*sin(t*PI/2)]
 const spur=[[34.5,6],[61,-4],[91,5.4],[110,-3.1]]
 for(const [x,drift] of spur)crossing(x+drift,(14.5+south(x))/2,2.36,true)
 function branch([x,drift],z){
   return x+drift*sin((z-14.5)/(south(x)-14.5)*PI)**2
 }
 const ramps=[30.7,44.4,75.4,95.3].map(x=>{
   const a=Math.atan((south(x+.01)-south(x-.01))*50)
   crossing(x,south(x),2.45,false,a)
   return [(x-15)/95,cos(a)/95]
 })
 for(const k of sides){
   curve(t=>turn[Math.round((turn.length-1)*t)],Math.ceil(turn.length/2),2.63,k,1.02,.049,
     (x,z)=>k<0?1:Math.min(z-17.06,29.44-z))
   curve(coast,24,2.5,k,1.08,.042,(x,z)=>k<0?1:Math.min(z-17.06,29.44-z))
   // Clip at each junction: no curb across a side street. Use the same
   // offsets as metro.js to keep both edges parallel through the bends.
   for(const road of spur){
     const end=south(road[0])
     curve(t=>{
       const z=14.5+t*(end-14.5)
       return [branch(road,z),z]
     },44,2.36,k,.94,.039,(x,z)=>Math.min(z-17.06,south(x)-2.45-z),[[.5,1/(end-14.5)]])
   }
   curve(t=>[15+t*95,south(15+t*95)],132,2.45,k,1.03,.047,
     (x,z)=>k>0?1:Math.min(...spur.map(road=>abs(branch(road,z)-x)-2.36)),ramps)
 }
 curve(bay,24,2.5,-1,1.08,.042,x=>-63.38-x)
 walk(1.99,5.55,-63.38,-1,[],true)
 for(const [a,b] of [[22.9,32.57],[37.78,57.24],[62.8,89.02],[94.12,106.76]])
   row(14.5,2.56,a,b,1,[29.82,...gardens])
}

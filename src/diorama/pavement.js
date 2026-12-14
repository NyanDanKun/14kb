import {docks} from './scooters.js'
import {bridgeHeight,meander} from './river.js'
import {outerBank} from './shore.js'
import {berth} from './quay.js'
import {hillFloor} from './hillside.js'
import {doors,stepHeight,threshold} from './doors.js'

// A small top-down mask generated from the same scaled meshes that go to
// WebGL. No retained vertices, second scene, physics engine or map download.
const {abs,min,max,round,cos,sin,hypot}=Math
export const unit=7,width=210*unit,north=130,height=(north+50)*unit
// The mask already rounds each obstacle out to whole cells. Leave a
// slim margin for the camera, including at the edge of a sideways view.
const clearance=.087
const px=x=>round((x+95)*unit),pz=z=>round((z+north)*unit)
export function pavement(){
 const map=new Uint8Array(width*height)
 // Retain just the trunk centres, binned by metre. The walker queries
 // this only on a collision, never as part of drawing the street.
 const trees=new Map()
 const key=(x,z)=>Math.floor(x)+Math.floor(z)*256
 scan.trunk=(x,z,r)=>{
   if(x< -95||x>112||z< -88||z>47)return
   const k=key(x,z)
   if(!trees.has(k))trees.set(k,[])
   trees.get(k).push({x,z,r})
 }
 function trunk(x,z){
   const k=key(x,z)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const bin=trees.get(k+i+256*j)
     if(bin)for(const t of bin)if(max(abs(t.x-x),abs(t.z-z))<t.r+clearance+.19)return t
   }
 }
 // 0 water, 1 asphalt, 2 pavement, 3 obstacle. Surface boxes may overlap
 // (e.g. the paved forecourt is laid over the road). Solid geometry wins.
 function fill(l,r,n,s,v){
   l=max(0,px(l));r=min(width-1,px(r));n=max(0,pz(n));s=min(height-1,pz(s))
   if(l>r)return
   for(let y=n;y<=s;y++){
     const row=y*width
     if(v>=4)map.fill(v,row+l,row+r+1)
     else for(let j=row+l;j<=row+r;j++)if(map[j]<v)map[j]=v
   }
 }
 function scan(d,ids){
   for(let i=0;i<ids.length;i+=3){
     const a=ids[i]*12,b=ids[i+1]*12,c=ids[i+2]*12
     const low=min(d[a+1],d[b+1],d[c+1]),high=max(d[a+1],d[b+1],d[c+1])
     if(low>1.43||high<-.172)continue
     const solid=high>.205
     // Include the shallow sloping tops of the dropped kerbs in the walk.
     if(!solid&&(low<high-.08||d[a+4]<.9))continue
     const margin=solid?clearance:0
     fill(min(d[a],d[b],d[c])-margin,max(d[a],d[b],d[c])+margin,
       min(d[a+2],d[b+2],d[c+2])-margin,max(d[a+2],d[b+2],d[c+2])+margin,
       solid?4:high<-.129?1:d[a+9]===3||high<-.049?2:3)
   }
 }
 function ground(x,z){
   if(z< -87)return hillFloor(x,z)==null?0:2
   if(x< -93.8||x>(z< -43?112.51:111)||z>46)return 0
   if(z> -24&&z< -12&&abs(x+14.03)<1.06)return abs(x+14.03)<.57?2:0
   if(abs(z+18)<4.13&&abs(abs(x)-18.15)<3.1)return 0
   return map[pz(z)*width+px(x)]
 }
 function finish(){
   for(const [x,z] of docks)fill(x-1-clearance,x+1+clearance,z-.5-clearance,z+.5+clearance,4)
   // A triangle's enclosing rectangle can protrude past a curving quay.
   // Clip the shared walk/scooter map once, also preserving the pier and
   // the three fixed spans. The two movable decks are never drop targets.
   for(let i=px(-94);i<=px(112);i++){
     const x=i/unit-95
     if(abs(abs(x)-61)<3.9||x>106.15||abs(x+14.03)<.86)continue
     const edge=s=>abs(x)<=31?-18+meander(x)+s*4:outerBank(x,s)
     const n=pz(edge(-1)-.18)
     const s=x< -88.4?height:pz((abs(x-berth.x)<berth.width/2?berth.edge:edge(1))+.18)
     for(let j=n;j<min(height,s);j++)map[j*width+i]=0
   }
   // Flood from the square. Unreachable rooms inside hollow houses are
   // never a valid drop point even when a click lands on the roof.
   const stack=[pz(1)*width+px(0)]
   map[stack[0]]+=4
   const add=i=>{if(map[i]>0&&map[i]<4){map[i]+=4;stack.push(i)}}
   while(stack.length){
     const k=stack.pop()
     if(k%width)add(k-1)
     if((k+1)%width)add(k+1)
     add(k-width);add(k+width)
   }
   for(let i=0;i<map.length;i++){
     const v=map[i]
     map[i]=!v?0:v<=4?3:v===6?1:2
   }
   // A raised walkway across the operating drawbridges is always open.
   for(let j=pz(-24);j<=pz(-12);j++)map.fill(2,j*width+px(-14.72),j*width+px(-13.34))
   for(const x of [-18.15,18.15])fill(x-2.86,x+2.86,-22,-14,1)
   // The access steps are higher than ordinary kerbs. Keep a path through
   // their centre, leaving the open leaves and the columns solid.
   for(const {x,z,w,steps} of Object.values(doors)){
     for(let j=pz(z-.25);j<pz(z-.08);j++)
       map.fill(3,j*width+px(x-w),j*width+px(x+w)+1)
     for(let j=pz(z-.08);j<=pz(z+steps+.12);j++)
       map.fill(2,j*width+px(x-w+.105),j*width+px(x+w-.105)+1)
   }
   for(let j=0;j<pz(-87);j++){
     map.fill(3,j*width,(j+1)*width)
     for(let i=px(89);i<px(111);i++)
       if(hillFloor(i/unit-95,j/unit-north)!=null)map[j*width+i]=2
   }
 }
 // Snap to land and prefer a nearby sidewalk over the live traffic lane.
 function snap(x,z,range=7){
   let score=Infinity,spot
   for(let i=-range*4;i<=range*4;i++)for(let j=-range*4;j<=range*4;j++){
     const u=x+i/4,v=z+j/4,k=ground(u,v)
     if(k!==2)continue
     const weight=i*i+j*j
     if(weight>=score||weight>range*range*16)continue
     const d=doors[threshold(u,v)]
     if(d&&v<d.z)continue
     if(v< -58.62&&v> -60.47&&abs(u-40.65)<1.51)continue
     score=weight;spot=[u,v]
   }
   return spot
 }
 return {map,scan,finish,ground,snap,trunk}
}
export function elevation(x,z){
 return z< -87?hillFloor(x,z)||0:bridgeHeight(x,z)+stepHeight(x,z)
}
export function eyes(x,z,board){
 return 1.26+elevation(x,z)+(board?.096:0)
}
export function sight(x,z,angle,tilt,board,W,H,level){
 // The near plane is .06 * dist. Bring it inside the smaller body
 // without changing eye position or field of view.
 const dist=1,d=dist*cos(tilt),eye=level==null?eyes(x,z,board):1.26+level
 const focal=max(.55*W,min(.88*W,.78*H))
 return {x:x-d*sin(angle),y:eye-dist*sin(tilt),z:z-d*cos(angle),
   ax:.5,ay:.502,dist,tilt,yaw:angle,size:focal/dist}
}
// Invert the camera on a horizontal plane. A ray above the horizon has no hit.
export function groundPoint(p,u,v,W,H,y=0){
 const {dist,yaw,tilt}=p,f=dist*p.size,a=cos(yaw),b=sin(yaw),c=cos(tilt),d=sin(tilt)
 const right=(u-W*p.ax)/f,down=(v-H*p.ay)/f
 if(d+c*down<.012)return
 const scale=(p.y+d*dist-y)/(d+c*down),depth=(c-d*down)*scale-c*dist
 return [p.x+a*scale*right-b*depth,p.z-b*scale*right-a*depth]
}
export function streetFlight(from,to,u){
 // Interpolating world eyes and focal lengths avoids the old spike in zoom
 // on the way down from a 50-unit diorama lens to a 2-unit street lens.
 const t=u*u*(3-2*u),mix=(a,b)=>a+t*(b-a)
 const eye=p=>[p.x+p.dist*cos(p.tilt)*sin(p.yaw),p.y+p.dist*sin(p.tilt),p.z+p.dist*cos(p.tilt)*cos(p.yaw)]
 const a=eye(from),b=eye(to),dx=b[0]-a[0],dz=b[2]-a[2]
 const high=min(44,hypot(dx,dz)*.37+4)*4*t*(1-t)
 const yaw=mix(from.yaw,to.yaw),tilt=mix(from.tilt,to.tilt)+.49*4*t*(1-t)
 const dist=mix(from.dist,to.dist),k=cos(tilt)*dist
 return {x:mix(a[0],b[0])-k*sin(yaw),y:mix(a[1],b[1])+high-dist*sin(tilt),
  z:mix(a[2],b[2])-k*cos(yaw),ax:mix(from.ax,to.ax),ay:mix(from.ay,to.ay),dist,
  yaw,tilt,size:mix(from.dist*from.size,to.dist*to.size)/dist}
}

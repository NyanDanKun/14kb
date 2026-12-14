import {headwaters} from './headwaters.js'
import {foothills} from './foothills.js'
import {canopy} from './canopy.js'
import {bend as naturalBank,bank,sand} from './shore.js'
import {boulevard,south} from './network.js'
import {detour,harbourRoad} from './traffic.js'
import {gable} from './suburb.js'
import {cottage} from './facade.js'
import {cityHall} from './hall.js'
// The inner station loop joins two quays, a western park loop and the
// cross-town avenues. All y coordinates are relative to the paving.
export function metro(g){
 const {box:b,cyl:c,rod:r,strip,roof,tri}=g
 const {sin,cos,abs}=Math
 const lawn='#99b56f',grass='#89a366',paving='#e6d1ad',road='~#67727a',line='#fff2cc',steel='#284d61'
 // Independent seeds keep all city lots stable when the forest changes.
 let seed=54404148
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 function tree(x,z,h,pine=false){
   const seed=random()
   if(x>111||z>46){
     // Forest beyond the playable area. Its silhouette is visible in the
     // overview, but the entire crown can be two simple tapered layers.
     c(x,h*.29,z,.053*h,.074*h,.62*h,'#834d32',5)
     for(let j=0;j<2;j++)c(x,h*(.5+j*.239),z,.01,h*(.252-j*.071),h*.61,j?'#33835b':'#246a56',7)
   }else canopy(g,x,z,h,pine?2:seed<.24?1:seed<.58?0:3,
     seed>.96?4:seed>.88?3:Math.floor(seed*7)%3)
 }
 function pad(x1,x2,z1,z2,y,col,h=.08){
   b((x1+x2)*.5,y-h*.5,(z1+z2)*.5,abs(x2-x1),h,abs(z2-z1),col)
 }
 function street(x1,z1,x2,z2,w,avoid=[]){
   const u=x1===x2,d=Math.hypot(x2-x1,z2-z1)
   pad(x1-(u?w/2:0),x2+(u?w/2:0),z1-(u?0:w/2),z2+(u?0:w/2),u?-.105:-.102,road)
   for(let j=2;j<d-1;j+=3.2){
     const x=x1+(x2-x1)*j/d,z=z1+(z2-z1)*j/d
     if(avoid.some(t=>abs(t-(u?z:x))<3.88))continue
     b(x,-.089,z,u?.105:1.38,.009,u?1.38:.105,line)
   }
 }
 // A curved ribbon follows the same arcs as the rear axle. The front
 // overhang sweeps outside the curve, including at the two shallow bends.
 const loop=[[-18.15,8.01],...detour,[-8,8.01]]
 let previous
 for(let i=0;i<loop.length;i++){
   const [x,z]=loop[i],[x0,z0]=loop[Math.max(0,i-1)],[x1,z1]=loop[Math.min(loop.length-1,i+1)]
   const a=Math.atan2(z1-z0,x1-x0)
   const edge=t=>[x-sin(a)*t,-.099,z+cos(a)*t]
   const pair=[edge(-2.81),edge(2.81)]
   if(previous){
     tri(previous[0],previous[1],pair[0],road)
     tri(previous[1],pair[0],pair[1],road)
   }
   if(i%4===1&&x<-42&&z>15&&z<29.1){
     for(let d of [-2.48,2.48]){
       const [u,,v]=edge(d)
       b(u,-.087,v,1.52,.01,.095,line,0,0,-a)
     }
   }
   previous=pair
 }
 pad(-31,112,10.48,80,-.16,lawn,.4)
 for(const [l,h] of [[-31,-21.1],[-15.2,-10.95],[-5.05,15.2],[21.1,31]])
   pad(l,h,10.48,11.56,-.045,paving)
 for(const x of [-18.15,-8,18.15])pad(x-2.95,x+2.95,8,11.66,-.094,road)
 // Low meadows fill the corners beyond the quays. No exposed board edge.
 pad(-1200,300,-1100,200,-1.16,'#36a9c4',.08)
 // The high ridge feeds the eastern river. Its opposite bank opens out
 // towards the water rather than rising into a second mountain range.
 pad(110,125,-89,-43,-.16,grass,.28)
 pad(112,125,10.5,83,-.21,grass,.28)
 const east=112.61,highlands=foothills(g,east)
 const avenues=[-110,-91,-61,-34.5,-18.15,-8,18.15,34.5,61,91,110]
 street(-61,14.5,-7.85,14.5,5.9,[...avenues,-43])
 street(18.15,14.5,110,14.5,5.9,avenues)
 street(-53,32,-8,32,5.65,[-53,-8])
 street(18.15,8,18.15,14.5,5.88,[14.5])

 // Each outer river bend is wider than the two narrow movable spans.
 for(const d of [-1,1]){
   const [l,h]=d<0?[-94,-31]:[31,east]
   // The inlet becomes open water, with a shallow beach along the
   // convex shore. Road segments end only at junctions or the harbour.
   const west=d<0
   if(!west){
     strip(l,h,x=>bank(x,-1),x=>bank(x,1),-1.145,-1.8,'#31b4c2')
     headwaters(g,h,bank,highlands)
   }
   for(const s of [-1,1]){
     const beach=west&&s>0,edge=x=>bank(x,s)
     const end=()=>s>0?west?80:10.5:west?-89:-43
     // The beach turns south before reaching the end of the peninsula.
     const start=beach?-88.4:l
     strip(start,h,edge,end,-.139,-1.6,s===1?lawn:grass)
     if(beach){
       strip(start,sand,x=>edge(x)-1.15,x=>edge(x)+2.57,-.076,-1.21,'#f4ce89')
       strip(start,sand,x=>edge(x)-1.65,x=>edge(x)-1.12,-.94,-1.27,'#85e0d9')
     }
     for(const [from,to] of [[31,58.4],[63.6,west?beach?-sand:94:107.4]]){
       const a=d>0?from:-to,z=d>0?to:-from
       // Project the stone beyond the grass. Coincident vertical faces
       // used to flicker green along the whole wall at street level.
       strip(a,z,x=>edge(x)-.074*s,x=>edge(x)+.31*s,.012,-1.3,'#c88d60')
       strip(a,z,x=>edge(x)-.091*s,x=>edge(x)+.334*s,.047,-.096,'#ffe0aa')
       strip(a,z,x=>edge(x)+.13*s,west&&s<0&&from>61?()=>-27.425:x=>edge(x)+1.74*s,-.021,-.176,paving)
       // The sand starts just beyond the last bridge post.
       if(beach&&from>61)continue
       const lo=from===31?31:65,hi=to===58.4?57:west?to:106
       const n=Math.ceil((hi-lo)/1.37)
       for(let j=0;j<=n;j++){
         const x=d*(lo+(hi-lo)*j/n),u=x+d*(hi-lo)/n
         const z=edge(x)+s*.17
         b(x,.293,z,.084,.53,.084,steel)
         if(j<n){
           const dz=edge(u)-edge(x)
           // Short chords keep the collision boxes tight around a bend.
           const parts=1+Math.floor(abs(dz)/.285)
           for(let k=0;k<parts;k++)r(x+(u-x)*k/parts,.524,z+dz*k/parts,
             x+(u-x)*(k+1)/parts,.524,z+dz*(k+1)/parts,.032,steel,5)
         }
       }
     }
     // Pedestrian streets between the blocks open directly onto the quay.
     for(const x of west?[-34.5]:[34.5,91])
       pad(x-1.18,x+1.18,edge(x)+s*.86,s<0?-27.425:2.45,-.032,paving,.18)
     for(let j=33;j<(west?89:109);j+=3.12){
       const x=d*j,e=edge(x),z=naturalBank(x,s)+s*1.65
       if(abs(j-110)>4&&abs(j-61)>4.1&&(s===1?z<-8.75:z>(west?-24.73:-26.85))){
         const h=1.64+random()*2.06,u=e+s*2.99
         // Keep the seed stable for the rest of town when a verge is
         // too narrow for a crown between the pavement and the buildings.
         if(west&&s<0&&j<46){
           const v=x+(j===33?.81:j<37?-.71:j>45?.64:0)
           tree(v,edge(v)-(j>45?2.37:j>42?2.67:2.99),h)
         }
         else if(j>37&&abs(j-91)>2&&abs(j-61)>5.6&&(s>0?u< -8.8:u> -24.94))tree(x,u,h,j>90)
         else random()
       }
       b(x+random(),-1.135,e-s*(.77+random()*3.28),.3+random()*.95,.01,.08,'#a1e2dd')
     }
   }
   for(const x of west?[34.5,61,91]:[34.5,61,91,110]){
     const X=d*x
     if(x!==110)street(X,-43,X,-30.45,5.2,[-30.45])
     if(west&&x===91)continue
     const span=x===61||x===110,n=bank(X,-1),s=bank(X,1),z=(s+n)/2
     street(X,span?-30.45:5.45,X,14.5,5.2,[-30.45,5.45,14.5,...(span?[n,s]:[])])
     if(!span)continue
     b(X,-.34,z,5.27,.416,s-n+.14,steel)
     for(const side of [-1,1]){
       const landing=side<0?n:s
       b(X,-.83,landing,5.25,1.14,.18,'#c88d60')
       // The highland road touches the edge of the map on its east side.
       const walk=x!==110||side<0,u=X+side*(walk?4:2.53)
       if(walk)pad(X+side*2.6,X+side*4.15,-27.425,2.45,-.013,paving,.272)
       const count=Math.ceil((s-n)/1.37)
       for(let j=0;j<=count;j++)b(u,.267,n+(s-n)*j/count,.088,.551,.09,steel)
       b(u,.524,z,.075,.066,s-n,steel)
       b(u,-.102,z,.219,.294,s-n+.03,'#c88d60')
       // Crossing at each paired landing, clear of the pylons and stays.
       if(x===61)for(let j=-4;j<=4;j++)
         b(X+j*.555,-.077,landing+side*.966,.288,.022,1.245,line)
     }
   }
   street(d*31,-30.45,west?-36.95:112.6,-30.45,6.05,avenues)
   if(west){
     street(-57.05,-30.45,-93.6,-30.45,6.05,avenues)
     parkway(harbourRoad,3.03)
     // Raised walk and a line of bollards on the dock side of the curve.
     strip(-55,-39,()=>-33.56,x=>harbourRoad((x+57)/20)[1]-3.08,-.035,-.18,paving)
     for(let j=0;j<7;j++){
       const [x,z]=harbourRoad((j+2)/10)
       c(x,.113,z-3.29,.076,.118,.318,steel,7)
       c(x,.272,z-3.29,.097,.092,.09,line,7)
     }
   }
   street(d*31.9,5.45,west?-63.6:112.6,5.45,6,avenues)
   const north=bank(d*61,-1),quarter=(bank(d*61,1)-north)/4,Z=north+2*quarter
   const paint=d>0?'#268387':'#d95d36'
   // A pair of cable-stayed bridges. The two piers are outside the fairway.
   for(const side of [-1,1]){
     const X=61*d+2.724*side
     b(X,.08,Z,.19,.45,4*quarter,paint)
     for(const k of [-1,1]){
       const z=Z+quarter*k
       b(X,-.86,z,1.19,1.59,1.36,'#bc9f82')
       b(X,4.18,z,.62,8.49,.73,paint)
       b(X,8.52,z,.756,.31,.838,line)
       for(let j=1;j<5;j++)for(const s of [-1,1]){
         r(X,5+j*.71,z,X,.23,z+s*j*quarter*.23,.05,line,5)
       }
     }
   }
   for(const s of [-1,1])b(d*61,6.71,Z+quarter*s,5.5,.654,.6,paint)
 }
 // Blocks on the south bank: the promenade remains clear along the
 // middle sightline. Tall buildings are reserved for the opposite bank.
 // Mark crossings at the pedestrian approaches. The two lanes at
 // the station remain free of markings where vehicles sweep through.
 for(const x of [-30.6,-11.86,29.82]){
   for(let i=-4;i<=4;i++)b(x,-.074,14.5+i*.6,1.46,.018,.292,line)
   for(let a of [-1,1])b(x+a*1.19,-.074,14.5+a*1.47,.122,.019,2.54,line)
 }
 const wall=['#e4bd7a','#d58f6b','#f7dfb8','#a7c69f','#f0b993']
 const tiles=['#486752','#699063','#315b4d','#557460']
 function block(lo,hi,near,far,n){
   pad(lo,hi,near,far,-.005,paving,.18)
   pad(lo+.65,hi-.65,near+.75,far-.75,.012,grass)
   for(let j=0;j<n;j++){
     const span=(hi-lo-2)/n,x=lo+1+span*(j+.5),z=near+(far-near)*(.44+random()*.14)
     const w=Math.min(5.1,span-.64),d=3+1.1*random()
     const floors=2+Math.floor(random()*2),h=x<0?2:floors
     const paint=wall[Math.floor(random()*5)]
     // Mix in the depth so the regular spacing of the lots never locks
     // an entire row of houses to the same roof and chimney.
     const style=(Math.floor(abs(x)*.69+z*.28)+j)%4,tile=tiles[style]
     const front=z+d*.5
     b(x,h/2,z,w,h,d,'w'+paint)
     b(x,h,z,w+.24,.22,d+.28,line)
     if(style===1){
       gable(g,x,h+.106,z,w+.16,d+.12,w*.334,tile,paint,false)
       if(w>2.5)for(const sign of [-1,1]){
         const Y=h+.106+w*.117,Z=z+sign*(d*.5+.061)
         b(x,Y,Z,.542,.528,.09,line)
         b(x,Y,Z+sign*.052,.407,.39,.051,'@#315064')
         b(x,Y,Z+sign*.079,.033,.443,.035,line)
         b(x,Y,Z+sign*.078,.427,.031,.032,line)
       }
     }else{
       const rise=style===3?1.32:style===2?1.15:.772,ridge=style===3?w*.29:w*.73
       roof(x,h+.107,z,w+.38,d+.44,rise,ridge,.116,tile)
       b(x,h+.119+rise,z,ridge+.085,.079,.15,steel)
       if(style===2&&w>2.5){
         b(x,h+.454,front-.489,1.098,.702,1.164,paint)
         b(x,h+.494,front+.106,.609,.46,.062,'@#315064')
         gable(g,x,h+.805,front-.489,1.11,1.17,.444,tile,line)
       }
     }
     cottage(g,x,z,w,d,h,style,paint,tile)
     b(x,.103,z,w+.21,.197,d+.21,steel)
     const chimney=x+(style%2?-.24:.24)*w
     b(chimney,h+.866,z-.356,.378,1.64,.43,'#9c5136')
     b(chimney,h+1.68,z-.356,.46,.112,.51,line)
     // Covered porch with a short path and a low hedge beside the gate.
     b(x,.117,front+.45,1.469,.214,.917,paving)
     b(x,1.244,front+.337,1.47,.14,.907,tile,0,.168)
     for(const s of [-1,1])b(x+s*.593,.688,front+.655,.106,.971,.108,line)
     pad(x-.43,x+.43,front+.88,far-.68,.034,paving)
     if(span>3){
       const len=span*.5-.774
       b(x+.61+len/2,.249,far-1.02,len,.46,.475,style%2?'#3c7951':'#619446')
       b(x+.61+len/2,.511,far-1.02,len*.81,.097,.227,style%2?'#ecae45':line)
     }
     for(let i of [-1,1])tree(x-.36*span,z+i*(d*.5+1.27),1.75+random()*1.43,i<0)
   }
 }
 // Smooth parkways. Tangents and lane markings share the same strip
 // and roll through the wide bends without seams at the segment joins.
 function parkway(route,w,dash=true){
   let prev,last=0
   for(let j=0;j<=120;j++){
     const t=j/120,[x,z]=route(t),[u,v]=route(t+.0001)
     const angle=Math.atan2(v-z,u-x)
     const edge=(d,y)=>[x-sin(angle)*d,y,z+cos(angle)*d]
     const ends=[edge(-w-.55,-.097),edge(-w,-.086),edge(w,-.086),edge(w+.55,-.097)]
     if(prev){
       for(let k=0;k<3;k++){
         if(k!==1&&(j<7||z<16.36&&x< -4.82&&x>-10.92))continue
         const col=k===1?road:paving
         tri(prev[k],prev[k+1],ends[k],col);tri(prev[k+1],ends[k],ends[k+1],col)
       }
       last+=Math.hypot(prev[1][0]-ends[1][0],prev[1][2]-ends[1][2])
       if(dash&&last>2.9&&j<118){
         b(x,-.077,z,1.31,.01,.11,line,0,0,-angle)
         last=0
       }
     }
     prev=ends
   }
 }
 const pi=Math.PI
 // The station forecourt opens out along a green crescent. The through
 // lane turns away from the bus platforms and meets a small rotary.
 const bend=boulevard
 parkway(t=>[-8+26.15*t,bend(-8+26.15*t)],2.93,false)
 strip(-4.79,12.09,()=>11.53,x=>Math.max(11.95,bend(x)-3.52),-.033,-.17,paving)
 strip(-3.37,11.6,()=>11.92,x=>Math.max(12.02,bend(x)-3.95),.002,-.17,grass)
 for(let i=0;i<9;i++){
   const x=-2.24+1.6*i,z=(bend(x)+8.06)/2
   if(i===2||i===3)continue
   if(i===0||i===8)tree(x,z,1.69,i===0)
   else{
     b(x,.263,z,1.42,.55,.78,i%2?'#438458':'#79a33b',.115)
     for(let j=-2;j<=2;j++)c(x+j*.249,.57,z+.188*sin(i+j),.117,.13,.124,(i+j)%3?'#ffb136':'#f45534',6)
   }
 }
 for(let x=-3.8;x<12;x+=1.32){
   const slope=Math.atan((bend(x+.05)-bend(x-.05))*10)
   for(const d of [-2.62,2.62])b(x-d*sin(slope),-.073,bend(x)+d*cos(slope),1.09,.009,.083,'#f9c14f',0,0,-slope)
 }
 // Low planted island. All three arms converge under its asphalt disk.
 const X=18.15,Z=14.93
 c(X,-.132,Z,5.82,5.82,.131,road,56)
 c(X,-.05,Z,2.35,2.37,.217,paving,40)
 c(X,.086,Z,2.12,2.15,.12,grass,32)
 for(let j=0;j<24;j++){
   const a=j*pi/12
   b(X+4.04*cos(a),-.053,Z+4.04*sin(a),.536,.007,.089,line,0,0,-a-pi/2)
   c(X+1.68*cos(a),.211,Z+1.68*sin(a),.262,.256,.21,j%2?'#e87437':'#ecb639',6)
 }
 tree(X,Z,3.26,true)
 // Coastal turn and the winding southern park road at the foot of the hill.
 parkway(t=>[-53-14*sin(t*pi/2),32-17.5*(1-cos(t*pi/2))],2.77)
 parkway(t=>[-67+6*(1-cos(t*pi/2)),14.5-7*sin(t*pi/2)],2.77)
 street(-61,5.45,-61,9.6,5.2)
 street(-67,14.5,-61,14.5,5.62)

 parkway(t=>[-8+118*t,south(-8+118*t)],2.74)
 for(const [x,drift] of [[34.5,6],[61,-4],[91,5.4],[110,-3.1]]){
   parkway(t=>[x+drift*sin(t*pi)**2,14.5+(south(x)-14.5)*t],2.58)
 }
 // Soft shoulders around the junctions.
 for(const x of [34.5,61,91,110,-61]){
   const z=x===-61?14.5:south(x)
   if(x>0)b(x,-.096,z,5.24,.051,5.33,road)
   b(x,-.096,14.5,5.24,.051,5.54,road)
 }
 cityHall(g)
 // Keep the seed of the remaining park lots after replacing one cottage.
 for(let i=0;i<8;i++)random()
 for(const [x,y,n] of [[44.4,53.55,1],[64.5,87.5,4],[99.8,103.9,1]])
   block(x,y,17.7,Math.min(28.03,south(x)-4,south(y)-4),n)
 block(14.4,24,21.7,30.36,2)
 for(let j=0;j<13;j++){
   const x=15.2+j*7.44,z=south(x)+5.08
   block(x-3.4,x+3.4,z,z+10.6,1)
   if(j%2===0)tree(x-2.94,z+1.53,3.4,true)
 }
 for(let j=0;j<6;j++){
   const x=-15.1-j*7.12
   if(j===2)garden(x)
   else block(x-3.37,x+3.37,35.44,45.94,1)
 }
 // A low vine pergola, two fruit trees and beds on the school sightline.
 function garden(x){
   pad(x-3.37,x+3.37,35.44,45.94,-.005,paving,.18)
   for(const s of [-1,1]){
     const u=x+1.91*s,h=s>0?2.23:2.65
     pad(u-1.22,u+1.22,36.08,45.29,.012,grass)
     canopy(g,u,37.39,h,3,s>0?2:3)
     for(const z of [39.65,43.19]){
       b(u,.137,z,1.574,.259,2.25,'#aa6742')
       b(u,.346,z,1.418,.225,2.092,'#438458')
       b(u,.495,z,.932,.155,1.678,s>0?'#f1b148':line)
     }
     for(const z of [38.56,40.47])b(x+s*.78,.923,z,.147,1.858,.147,line)
     b(x+s*.78,1.88,39.516,.171,.167,2.628,'#834d32')
     b(x+s*.78,2.044,39.516,.72,.28,s>0?2.06:2.634,'#497949')
   }
   for(let j=0;j<4;j++)b(x,2.051,38.536+j*.654,2.33,.184,.212,line)
 }
 for(let j=0;j<64;j++){
   const x=13+random()*96,z=south(x)+3.84+random()*.79
   tree(x,z,1.3+random()*2.3,j%3===0)
 }
 // Small harbour at the foot of the western avenue.
 for(let j=0;j<3;j++){
   const z=-35.2-j*7.15,l=7.36+j*1.37
   b(-93.28-l/2,-.35,z,l,.36,1.26,'#bd865d')
   for(const d of [-1,1])for(let k=1;k<l;k+=2.41)c(-93.5-k,-.703,z+d*.543,.096,.12,1.23,steel,6)
   for(let k=0;k<2;k++){
     const x=-96.13-k*3.16,Z=z-1.65
     b(x,-.94,Z,2.46,.58,1.08,line,.172)
     b(x,-.68,Z,1.73,.176,.787,'#995137')
     r(x,-.62,Z,x,2.67,Z,.036,steel)
     tri([x,2.6,Z],[x,-.36,Z],[x-1.17,-.36,Z],line)
     tri([x,1.9,Z],[x+.09,-.36,Z],[x+.968,-.36,Z],j?'#f4a642':'#e66c45')
   }
 }
 for(let i=0;i<104;i++){
   const x=-95-random()*142,z=29-random()*104
   b(x,-1.138,z,random()*2.7+.35,.01,.09,i%3?'#6fcadd':'#fff6d4')
 }
 for(let j=0;j<24;j++){
   const x=-63-random()*15,z=37+random()*13
   tree(x,z,1.84+random()*3,j%3===1)
 }
 // The diagonal cuts off a triangular garden west of the boulevard.
 for(let j=0;j<18;j++){
   const z=18+random()*6,x=-57.1+random()*Math.max(0,7.7-(z-18))
   tree(x,z,1.6+random()*1.34,j%3===0)
 }
 function park(lo,hi,z1,z2){
   const x=(lo+hi)/2,z=(z1+z2)/2
   pad(lo,hi,z1,z2,-.015,paving,.2)
   for(const k of [-1,1])for(const s of [-1,1]){
     const l=k===1?x+.76:lo+.68,h=k===1?hi-.68:x-.76
     const a=s===1?z+.75:z1+.66,t=s===1?z2-.66:z-.75
     pad(l,h,a,t,.033,lawn)
     for(let u=l+1.02;u<h-.56;u+=2.47){
       const q=s>0?t-.77:a+.85
       if(abs(u)>2.6)tree(u,q,1.16+random()*(abs(u)>7?2.51:1.19))
       else b(u,.236,q,1.67,.46,.66,'#6b9a47')
     }
   }
   c(x,.071,z,2.32,2.34,.14,paving,18)
   c(x,.18,z,1.6,1.72,.36,'#f2c694',18)
   c(x,.367,z,1.44,1.46,.048,'#49bcca',18)
   c(x,.685,z,.176,.427,.63,'#fff1cb',10)
   c(x,1.07,z,.79,.28,.165,paving,13)
 }

 strip(-5,13.69,x=>bend(x)+3.58,()=>23.47,-.019,-.17,paving)
 strip(-4.18,12.77,x=>bend(x)+3.98,()=>24.11,.014,-.16,lawn)
 pad(1.22,2.78,10.85,bend(2)-3.38,.013,paving)
 pad(1.22,2.78,bend(2)+3.28,23,.028,paving)
 park(-5,13.69,22.25,28.64)
 for(const x of [-3.95,-2.46,11.81,13.06])tree(x,bend(x)+4.94,1.83)
 for(let j=0;j<8;j++){
   const x=-65.9-j*1.32,z=-12.35+sin((-x-31)*.178)*1.03+.004*(-x-31)**2+(-x-62)**2*.015+Math.max(-x-70,0)**2*.171+1.47
   c(x,.87,z,.034,.061,1.78,steel,7)
   c(x,1.78,z,.06,1.05,.519,j%2?'#ff8247':line,10)
   b(x+.49,.023,z+.57,.61,.094,1.78,'#eeb659',0,0,-.23)
 }
 for(let i=0;i<7;i++)tree(-41-i*.86,18.7+i*1.47,1.63+random()*.56,true)
 // Footpath up to the lookout and a dark frame of conifers. Leave
 // clear sky above the station and enough space to see a bus turn.
 for(const d of [-1,1]){
   for(let j=0;j<19;j++){
     tree(d*(3.9+random()*5.37),36.22+j*1.53,2.45+random()*3.54,true)
   }
   for(let j=0;j<10;j++){
     const x=d*(4+random()*4.86)
     c(x,.319,41+random()*11,.57,1.23,.79,'#618e48',6)
   }
 }
 pad(-1.63,1.63,34.81,70,-.026,paving,.2)
 pad(-10.67,10.67,34.81,36.36,-.019,paving,.2)
 for(let i=0;i<140;i++){
   const x=random()*175-81
   if(abs(x)>9)tree(x,abs(x)<56&&x<0?47+random()*26:54+random()*21,2+random()*3,true)
 }
}

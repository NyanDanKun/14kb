// A single cross section builds the bed, wet rock, meadow and ridge. Its
// first edge coincides with the canal at the far end of the city bridge.
export function headwaters(g,start,bank,highlands){
 const {tri,crown,tube}=g,{sin,cos,min,max,abs}=Math
 let seed=714
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const north=bank(start,-1),south=bank(start,1),mid=(north+south)*.5
 const smooth=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
 // Each pool feeds a rounded lip. The current accelerates on the way down,
 // then fans out across the next pool rather than following a flat ramp.
 const drops=[[7,3.4,1.63],[18,3.14,4.13],[31,4.5,2.46],[41,2.2,2.24],[56,4.2,4.47],[71,4.9,3.92]]
 function level(t,blend=0){
   let y=-1.145+.05*t
   for(const [a,d,h] of drops)y+=h*smooth((t-a+blend)/(d+2*blend))
   return y
 }
 function sheet(a,b,c,d,col){
   tri(a,b,c,col)
   tri(a,c,d,col)
 }
 const dry=['#9b836f','#ae967b','#a08c7c','#b59880']
 const wet=['#675750','#6c625a','#776451']
 const green=['#679b57','#6b9e58','#709f58','#659659']
 const shade=['#296448','#367e51']
 function boulder(x,y,z,r){
   const h=r*(.32+.35*rand()),glaze=rand()>.67?'#619251':dry[seed%4]
   const ring=[]
   for(let i=0;i<5;i++){
     const u=cos(i*1.257+z)*r,v=sin(i*1.257+z)*r
     ring.push([[x+u,y-.66*r,z+v],[x+.747*u,y+h*(.67+.27*sin(i+x)),z+.648*v]])
   }
   for(let i=0;i<5;i++){
     const [a,b]=ring[i],[c,d]=ring[(i+1)%5]
     sheet(a,b,d,c,r>1?dry[seed%4]:wet[seed%3])
     tri(b,d,[x,y+h,z],glaze)
   }
 }
 function fir([x,y,z],h){
   tube(x,y,z,h*.03,h*.047,h,'#71523c',4)
   for(let k=0;k<2;k++)
     tube(x,y+h*(.48+.254*k),z,.003,h*(.268-.081*k),h*(.705-k*.111),shade[k],6)
 }
 let last,bluff,previous,edgeRow
 for(let j=0;j<=200;j++){
   // Ten sections per ridge interval keep both seams on the same mesh.
   const index=min(19,Math.floor(j/10)),v=j/10-index
   const outer=k=>highlands[index][k].map((a,i)=>a*(1-v)+highlands[index+1][k][i]*v)
   const x=outer(34)[0],t=x-start,grow=smooth(t/9),soft=level(t,5)
   const z=mid+grow*(2.76*sin(.231*t-.86)+1.68*sin(.124*t-1))
   const narrow=level(t+1.5)-level(t-1.5)
   const r=1.63+((south-north)*.5-1.63)*Math.exp(-t*.047)+grow*(.49*sin(t*.381)-.19*narrow)
   // Vary the break line across the current. Cool dark seams under both
   // banks give way to the pool and thin bright strands on each cascade.
   const row=[]
   for(let k=-5;k<=5;k++){
     const u=k/5
     const a=t+grow*(u*.67*cos(t*.38)+.193*sin(k*2.31))
     const y=level(a)
     const p=[x,y,z+r*u]
     row.push(p)
     if(!last||k===-5)continue
     const i=k+5,side=i===1||i===10
     const slope=y-last[i][1]
     const col=slope>.089?['#4cced6','#5bd3db','#58cdd1','#46c7cb','#5ed5cd'][(i+Math.floor(t/8))%5]:
       side?'#258798':i===2||i===9?'#269eae':'#2bb3bf'
     sheet(last[i-1],last[i],p,row[i-1],col)
     if(slope>.09&&rand()<.236){
       const [l,bottom,q]=last[i]
       const w=r*(.027+rand()*.038)
       sheet([l,bottom+.032,q],[l,bottom+.026,q-w],[x,y+.019,p[2]-w*.59],[x,y+.027,p[2]],'#a4efe9')
     }
     // The whitewater belongs at the foot of the falls, not on the face.
     for(const [at] of drops)if(abs(a-at)<.32){
       const d=r*.074+.06+rand()*.18
       crown(x,y+.028,p[2],d*.98,d*.52,d*1.17,'#d6f3ea',k)
       const l=.24+rand()*.96
       sheet([x,y+.051,p[2]-d],[x,y+.054,p[2]+d],[x-l,y-.031*l,p[2]+d*.33],[x-l,y-.028*l,p[2]-.04],'#78dad9')
       if(rand()<.32)crown(x-.1,y+d*1.12,p[2],.043,.059,.043,'#dffafa',k)
     }
   }
   // Split three of the rapids around rocks in the stream.
   if(j===17||j===43||j===82){
     const [a,y,w]=row[j===17?8:j===43?4:6]
     boulder(a,y+.19,w,r*.36)
     boulder(a-.43,y+.03,w+r*.28,r*.26)
   }
   const land=[]
   for(const s of [-1,1]){
     const i=s<0?0:1,edge=row[i*10],y=edge[1],rim=edge[2]
     const wave=sin(.75*t+2*s)+.64*cos(t*1.612-s)+.37*sin(t*2.11)
     const shore=[x,y+1.006+grow*(wave*.255-.45),rim+s*(.54+.171*wave)]
     const shelf=[x,soft+1.006+grow*(.67+.56*wave+.52*sin(t*.39+s)),rim+s*(2.22+.457*wave)]
     const knoll=[x,soft+1.006+grow*(1.69+1.25*sin(t*.26+s*2)+.59*wave),rim+s*(4.86+.718*wave)]
     const ridge=[x,soft+1.006+grow*(2.98+2.618*sin(t*.261+s)+1.86*cos(t*.18-s)),
       mid+s*max(s*(knoll[2]-mid)+1.34,12.86+1.64*sin(.168*t+s))]
     const horizon=outer(s<0?34:50)
     const wing=[x,(soft+1.006)*.45+horizon[1]*.55+grow*(2.35+2.27*sin(.157*t+s*2)),mid+s*(18.46+1.37*sin(t*.18))]
     land.push([edge,shore,shelf,knoll,ridge,wing,horizon])
     if(j>0){
       sheet(last[i*10],edge,shore,previous[i][1],wet[(j+i)%3])
       tri(previous[i][1],shore,bluff[i][2],dry[(j+i)%4])
     }
     if(t>1&&rand()<.258)boulder(x,y+.073,rim+s*(rand()*.576),.31+rand()*.712)
     if(j&&j%5===0){
       const a=bluff[i],b=land[i]
       tri(a[2],b[2],b[1],dry[seed%4])
       const color=index>=18?'#84a8a3':index>=12?'#699c79':index>=7?'#73a467':'#80a959'
       for(let l=2;l<5;l++){
         const tone=green[(l+j+i)%4]
         tri(a[l],b[l],b[l+1],l===3&&y>9&&wave>.81?dry[(i+j)%4]:tone)
         tri(a[l],b[l+1],a[l+1],tone)
       }
       if(j%10)tri(a[5],b[5],edgeRow[i][6],color)
       else{
         sheet(a[5],b[5],b[6],edgeRow[i][6],color)
         // Follow the join between the forest and the crags, without
         // changing the random sequence that sculpts the rapids.
         const fill=.51+.316*cos(j*2.56+s)
         const p=b[5].map((v,k)=>v*(1-fill)+b[6][k]*fill)
         if(j<172&&sin(j*.4+i)>-.53)fir(p,3.28+1.43*sin(j+i))
         else{
           const old=seed
           boulder(...p,1.624+.65*cos(j))
           seed=old
         }
         if(j<102&&j%30===0)fir(b[6],2.31+.71*sin(j+i))
       }
       if(t>4&&rand()<.3)fir(wing,2.8+rand()*3.4)
       if(t>2&&sin(t*.411+s*2)+rand()>-.23){
         fir(knoll,2.14+rand()*3.28)
         if(rand()<.48)fir(shelf,1.17+rand()*1.93)
       }
       if(rand()<.31)fir(ridge,2.16+rand()*2.265)
       if(rand()<.27)boulder(...shelf,min(1.16+rand()*1.483,t*.7))
     }
   }
   if(j%10===0)edgeRow=land
   if(j%5===0)bluff=land
   previous=land
   last=row
 }
 // Close the source against the actual silhouette of the eastern ridge.
 const section=[...bluff[0].slice(1).reverse(),...last,...bluff[1].slice(1)]
 const peaks=highlands[24].slice(34,51)
 let a=0,b=0
 while(a<section.length-1||b<peaks.length-1){
   const p=section[a],q=peaks[b]
   const near=b===peaks.length-1||a<section.length-1&&section[a+1][2]<peaks[b+1][2]
   tri(p,q,near?section[++a]:peaks[++b],'#8faeb0')
 }
}

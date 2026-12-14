// Both sides of the gorge use this same grid. Its first strip is a low
// meadow between the pavement and the rising flank of the mountain.
export function foothills(g,east){
 const {sin,cos,min,max,abs}=Math
 const {tri,crown,tube,box,cyl}=g
 let seed=8121
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const pick=a=>a[Math.floor(rand()*a.length)]
 const hill=[],timber='#895136',milk='#fff2d5'
 const greens=['#33755a','#26685a','#347957'],light=['#489357','#338060','#4b9464']
 function grove(x,y,z,h){
   const top=pick(greens),tip=pick(light)
   if(x>144||z>48){
     // At the back of the stand the whole tree fits in a single cone.
     tube(x,y+h*.391,z,.002,.319*h,1.211*h,top,4)
   }else{
     tube(x,y+h*.041,z,.033*h,.046*h,.83*h,timber,4)
     tube(x,y+.489*h,z,.003,.24*h,.64*h,top,5)
     tube(x,y+.739*h,z,.003,.181*h,.59*h,tip,5)
   }
 }
 // Long folds carry through several strips. Low ridges soften towards the
 // road while the bare, much cooler summits remain visible above the trees.
 for(let i=0;i<=24;i++){
   const x=i<4?east+(130-east)*i/4:114+i*4,col=hill[i]=[]
   for(let j=0;j<=92;j++){
     const z=j*3.5-162,f=sin(.122*z+.079*x)+.76*cos(.187*z-.143*x)+.42*sin(.258*z+.36*x)
     const peak=max(0,i-14)
     const y=i?max(-.163,-.183+(i-1)*.889+min(1,(i-1)/3)*(2.11*f+.37*rand())
       +peak*(1.153+.38*sin(.121*z+.05*x)+.36*cos(.184*z-.08*x))):-.139
     const p=col[j]=[x,y,z]
     if(!i||!j||j>34&&j<=50)continue
     const a=hill[i-1][j-1],b=hill[i-1][j],c=col[j-1]
     const tone=i>18?'#8faeb0':i>12?'#699c79':i>7?'#73a467':i>2?'#80a959':'#89a366'
     tri(a,b,p,tone);tri(p,c,a,tone)
     if(z< -88||z>91||i<2||i>19)continue
     // Sample the actual faces, not a generic ground plane. The bases
     // follow each fold and the stands open up around rock outcrops.
     const patch=sin(z*.3+i)+cos(z*.49-i*1.79)
     const n=patch>.41?2:patch<-.4?0:1
     for(let k=0;k<n;k++){
       const u=.12+.78*rand(),v=.09+.83*rand()
       const X=x+(a[0]-x)*u,Z=z-3.5*v
       const Y=y*(1-max(u,v))+a[1]*min(u,v)+(u>v?b:c)[1]*abs(u-v)
       const size=1.6+rand()*3.92
       if(i>3&&patch>1.48&&k===1)crown(X,Y,Z,size*.54,size*.32,size*.41,'#ab967f',X)
       else grove(X,Y,Z,size)
     }
   }
 }
 // The produce stalls face the ends of the two streets. A sandy path
 // follows the verge, winding between them instead of marking a map edge.
 let last
 for(let i=0;i<=46;i++){
   const z=i-89,x=111.45+.54*cos(i*.447)
   const a=[x-.696,-.109,z],b=[x+.696,-.109,z]
   if(i){
     tri(...last,a,'#d6b581');tri(last[1],a,b,'#d6b581')
   }
   last=[a,b]
 }
 for(const z of [-85.8,-70.8,-56.8])box(110.83,-.152,z,1.72,.102,1.862,'#d6b581')
 const produce=['#e64427','#fbab28','#73a541']
 for(const [z,paint] of [[-80,'#dc6748'],[-74,'#e8ae35'],[-68,'#1e8782'],[-57,'#d75d3a']]){
   const x=113.97
   cyl(x-.34,-.166,z,2.583,2.61,.156,'#dabf8f',10)
   for(const d of [-1,1]){
     for(const k of [-1,1])box(x+d,.714,z+k*1.36,.072,1.62,.072,timber)
     for(let i=-4;i<=4;i++){
       const v=z+i*.37,color=i%2?milk:paint
       box(x+d*.702,1.774,v,1.56,.061,.37,color,0,0,0,-d*.437)
       box(x+d*1.389,1.334,v,.084,.231,.37,color)
     }
     tri([x-1.406,1.448,z+d*1.644],[x+1.406,1.448,z+d*1.644],[x,2.12,z+d*1.644],paint)
   }
   box(x-.893,.19,z,.64,.557,2.612,timber)
   for(const y of [.053,.205,.357])box(x-1.22,y,z,.027,.119,2.55,'#ba7644')
   for(let j=0;j<3;j++){
     const v=z+(j-1)*.846
     box(x-.91,.502,v,.724,.131,.799,'#d08c49')
     for(let k=0;k<6;k++){
       const X=x-1.07+.291*(k%2),Z=v+.258*(Math.floor(k/2)-1)
       const p=(j-z)%3
       crown(X,.595,Z,.144,.138,.144,produce[p],k)
       if(p!==2)crown(X,.716,Z,.063,.039,.042,'#397142',k)
     }
   }
 }
 for(const z of [-60,-50]){
   const x=114.31
   for(const s of [-1,1]){
     box(x,.157,z+s*.646,1.53,.147,.159,timber)
     box(x,.229,z+s*.646,.441,.952,.121,timber)
     box(x+s*.717,.256,z,.356,.101,1.948,'#b96c3b')
   }
   box(x,.686,z,.963,.09,2.117,'#c87e41')
   tube(x,1.411,z,.032,.043,1.523,timber,6)
   cyl(x,2.014,z,.064,1.633,.548,z===-60?'#ea9f37':'#179493',10)
 }
 for(const z of [-86,-83,-77,-71,-64,-62.7,-53,-47,-44,-39,-37,14,16,23,29,36,42,45]){
   const x=114.83+rand(),h=1.6+rand()
   tube(x,.8,z,.079,.17,2,timber,6)
   crown(x,h+.42,z,1.306,h*.65,1.296,pick(['#679742','#90b441','#cf753c']),z)
   for(let i=0;i<4;i++)crown(x-rand()*2,.046,z+rand()*2-1,.631,.482,.69,pick(light),i)
 }
 return hill
}

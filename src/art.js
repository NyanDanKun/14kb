
// Low-resolution artwork, drawn once per viewport change. No bitmaps on the critical path.
(()=>{
const scene=document.querySelector('#land'), bus=document.querySelector('#bus')
const ink='#161c3a', cream='#fff9db'
let ctx,W,H,seed
const random=()=> (seed=seed*16807%2147483647)/2147483647
const rr=n=>Math.floor(random()*n)
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function dash(x,y,n,c){box(x,y,n,1,c)}
function edge(x,y,w,h,c,k=1){box(x+k,y,w-2*k,h,c);box(x,y+k,w,h-2*k,c)}
function stroke(x,y,X,Y,c,k=1){
 const n=Math.max(Math.abs(X-x),Math.abs(Y-y))
 for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,k,k,c)
}
function disc(x,y,r,c){for(let i=-r;i<=r;i++){let d=Math.round(Math.sqrt(r*r+r*.25-i*i));dash(x-d,y+i,d*2+1,c)}}
function cloud(x,y,s=1){
 const shape=[3,4,4,6,7,7,11,13,14,14,13,11,10,7,7,5,5,2,1]
 shape.forEach((a,i)=>{
  box(x+3*s*i,y-a*s,3*s,a*s,'#fffbed')
  let b=i<6?2:i<10?3:i<14?5:2
  box(x+3*s*i,y-Math.min(a,b)*s,3*s,Math.min(a,b)*s,'#d4effb')
 })
 box(x-5*s,y-2*s,15*s,2*s,'#fffbed')
 box(x+37*s,y+2*s,10*s,s,'#fffbed')
 box(x-8*s,y-4*s,4*s,s,'#fffbed')
}
function pine(x,y,h,c,lit){
 box(x-1,y-h,2,h,c)
 for(let t=2;t<h-3;t++){
  let d=Math.floor((t%Math.ceil(h/5)*.48+t*.13+random()*1.5)*.95)
  dash(x-d,y-h+t,d*2+1,c)
  if(lit&&t%4>1)dash(x+d-Math.floor(d*.5),y-h+t,1+Math.floor(d*.5),lit)
 }
}
function city(x,y,w,h,c,a,t){
 box(x,y-h,w,h,c)
 box(x+1,y-h-2,w-3,2,c)
 if(random()>.5)box(x+3,y-h-5,1,4,c)
 if(a)box(x,y-h,2,h,a)
 for(let j=2;j<h-1;j+=4)for(let i=3;i<w-1;i+=3) if(random()<.55)box(x+i,y-h+j,2,2,random()<.25?cream:t)
}
function landscape(){
 seed=1472
 let bounds=scene.getBoundingClientRect()
 let small=bounds.width<=760
 let scale=small?Math.max(1.45,bounds.width/265):Math.max(2.25,Math.min(bounds.width/480,3.6))
 W=scene.width=Math.round(bounds.width/scale)
 H=scene.height=Math.round(bounds.height/scale)
 ctx=scene.getContext('2d')
 const road=H-(small?22:18), base=road-9
 let sky=ctx.createLinearGradient(0,0,0,base)
 sky.addColorStop(0,'#80c5fc');sky.addColorStop(.52,'#b9e6ff');sky.addColorStop(1,'#fff2cf')
 box(0,0,W,H,sky)
 const sunX=Math.round(W*(small?.79:.815)),sunY=small?base-108:Math.round(base*.31)
 disc(sunX,sunY,small?17:20,'#fff3b2');disc(sunX,sunY,small?15:18,'#fffad8')
 cloud(W*.49,small?base-114:base*.2,.95);cloud(W*.89,sunY+3,1.5);cloud(W*.67,sunY+6,.65)
 cloud(-31,small?base-96:base*.53,small?1.2:.88)
 if(!small){cloud(W*.355,base*.62,.62);cloud(W*.97,14,.67)}
 for(let k=0;k<18;k++){
  let x=rr(W),y=rr(Math.max(10,sunY))
  if(x<W*.46||Math.abs(x-sunX)<24)continue
  dash(x,y,rr(11)+2,'#c9edff')
 }
 for(let [x,y] of [[.613,0],[.634,-5],[.659,3],[.872,-14]]){
   let n=Math.floor(W*x),v=sunY+y-6
   dash(n-3,v-1,2,ink);dash(n-1,v,2,ink);dash(n+1,v-1,2,ink)
 }
 // Blue foothills
 for(let k=0;k<3;k++){
  let n=0
  for(let i=0;i<W;i++){
   n=n*.94+random()*1.2-.6
   let a=small?1:Math.max(.42,Math.min(1,(i/W-.33)*7))
   let d=Math.round((Math.sin(i*.044+k*5)*7+Math.sin(i*.092)*3+38-8*k+n)*a)
   box(i,base-d,1,d,['#b5d7f1','#95bee8','#7299d3'][k])
  }
 }
 for(let x=-4;x<W;){
  let w=7+rr(12), l=x/W
  let m=small?1:l<.4?.28:l<.5?.6:1
  let h=Math.floor((13+rr(36))*m)
  city(x,base,w,h,'#88acdf','#b5d9f1','#a5cbec');x+=w+rr(4)
 }
 const tower=(x,h)=>{
  x=Math.floor(x);let t=base-h
  box(x-1,t-18,2,22,'#5977ad')
  for(let i=0;i<4;i++)box(x-1,t-i*4,2,2,'#f76d5d')
  box(x-3,t-4,6,2,'#435c9f')
  city(x-6,base,13,h,'#6688c4','#a8c6e6','#afcee4')
  box(x-5,t,3,h,'#99b9dc')
  for(let y=t+4;y<base;y+=4)dash(x-6,y,13,'#5274b6')
 }
 tower(W*.94,small?59:Math.round(base*.47))
 tower(W*.495,small?47:Math.round(base*.37))
 for(let i=-10;i<W;){
   const h=small||i>W*.44?13+rr(25):7+rr(8)
   const w=7+rr(13)
   city(i,base,w,h,'#5173ad','#91acd2','#a5d6e8')
   i+=w+rr(8)
 }
 for(let i=0;i<W;i+=2)if(random()<.16)pine(i,base,8+rr(12),'#325981')
 // highway verge
 for(let i=-4;i<W;i+=4){
  let y=base-rr(small?8:5),r=3+rr(5)
  disc(i,y,r,'#246579');disc(i+1,y-2,r-2,'#369976')
  if(rr(2))disc(i+2,y-3,2,'#8ebd57')
 }
 for(let [x,h] of [[.006,43],[.024,30],[.04,18],[.99,58],[.953,38],[.93,26]])pine(Math.round(W*x),base,h,'#174357','#296269')
 box(0,base,W,9,'#418458');box(0,base,W,2,'#c7e65f')
 for(let i=0;i<W;i+=3){
  let y=base-rr(4)
  box(i,y,1,4,rr(2)?'#7cb646':'#cbe964')
  if(!rr(7))dash(i,base-2,2,'#ffb142')
 }
 box(0,road-5,W,5,'#283751');box(0,road-4,W,2,'#ebe9da')
 for(let i=-5;i<W;i+=15){box(i,road-4,1,2,'#6f83a3');dash(i,road-2,14,'#91a8be')}
 box(0,road,W,H-road,'#343c56')
 dash(0,road+2,W,'#7c849c')
 for(let i=0;i<W;i+=4)dash(i,road+rr(14)+3,rr(4)+1,'#414b66')
 for(let i=0;i<W;i+=39)box(i,road+(small?15:12),19,2,'#fff4c7')
 box(0,H-3,W,3,'#20263f');dash(0,H-3,W,'#535978')
}
function renderBus(){
 ctx=bus.getContext('2d')
 const deep='#1c2545', shade='#34466a',gold='#ffb324',lt='#ffdb4b',sun='#fff282',brown='#c35b28',amber='#ed8120',pale='#fffae3'
 const b=box,d=dash,e=edge
 // road shadow and exhaust
 e(14,81,157,5,'#222742',2);e(8,82,169,2,'#232740')
 b(1,76,12,2,'#d3edf4');b(0,73,7,1,'#f8ffff');b(12,71,11,1,'#fafbff')
 // roof, ventilation and running lamps
 e(39,6,32,7,ink,2);b(42,7,26,4,'#fbecab');b(44,8,22,1,'#867972')
 e(91,5,36,6,ink,2);b(94,6,29,4,'#fff3b2');b(96,8,26,1,brown)
 e(23,9,130,68,ink,5);e(19,13,140,61,ink,3)
 b(33,10,117,2,sun)
 b(158,17,3,52,ink);b(161,25,2,44,ink);b(163,35,2,34,ink);b(165,44,2,27,ink)
 e(21,12,135,62,gold,4);b(25,11,125,4,lt);d(26,11,122,sun)
 b(22,16,132,1,sun)
 b(21,18,136,32,deep)
 b(157,27,2,23,deep);b(159,36,3,14,deep)
 b(21,49,142,22,lt);b(22,50,142,2,sun)
 b(20,62,145,11,amber);b(20,66,145,6,gold)
 b(21,71,143,3,brown);b(21,59,143,2,brown)
 b(21,60,143,1,amber)
 b(21,62,143,1,sun)
 b(153,49,11,3,gold)
 for(let i of [26,32,133,139,146]){
   b(i,13,4,2,brown);b(i+1,13,2,1,pale)
 }
 function glass(x,y,w,h){
  b(x,y,w,h,'#36749b');b(x,y,w,3,'#254365');b(x,y+4,w,h-5,'#5aa4bf')
  for(let j=0;j<h-5;j++){
   let q=w-4-Math.floor(j*.6)
   if(q>0&&q<w-3)d(x+q,y+4+j,3,'#84ccda')
   if(q>3)d(x+q-3,y+4+j,1,'#86d7e1')
  }
  d(x,y+h-2,w,'#377391');d(x,y,w,'#678aa1')
 }
 const colors=[['#fe6683','#ffacab','#c53561'],['#4adbbb','#b1ffcd','#139686'],['#ae88f5','#eed1ff','#8553c9'],['#ff9947','#ffe69d','#d75135']]
 for(let j=0;j<4;j++){
  let x=24+j*21
  glass(x,20,18,25);d(x,24,18,deep)
  let [color,hi,shadow]=colors[j],y=30+(j%2)*2
  e(x+1,y,16,17,ink,2);b(x+2,y+2,14,14,color);b(x+4,y+1,10,2,hi)
  b(x+2,y+4,1,7,hi);b(x+14,y+4,2,10,shadow)
  b(x+6,y+6,2,4,ink);b(x+11,y+6,2,4,ink)
  b(x+4,y+10,2,1,hi)
 }
 b(22,45,87,4,ink);d(24,46,82,shade)
 // double doors
 b(108,17,21,56,ink)
 for(let x of [110,120]){
  glass(x,20,7,27);glass(x,50,7,18)
  b(x,69,7,2,shade);d(x,48,7,'#5a6682')
 }
 b(107,18,1,54,brown)
 // driver's cabin and destination panel
 b(129,16,26,33,ink);glass(131,26,25,19)
 for(let i=0;i<4;i++)b(156+i,27+5*i,1,18-5*i,'#6397b5')
 stroke(145,44,155,38,deep);stroke(132,44,142,39,deep)
 function digits(s,x,y,col){
  const glyph={'1':[2,6,2,2,7],'4':[5,5,7,1,1],K:[5,5,6,5,5],B:[6,5,6,5,6],'5':[7,4,7,1,7],'0':[7,5,5,5,7]}
  for(let c of s){
   glyph[c].forEach((n,j)=>{for(let i=0;i<3;i++)if(n&(4>>i))b(x+i,y+j,1,1,col)})
   x+=4
  }
 }
 digits('14KB',135,19,'#ffdf68')
 b(155,21,14,2,ink);b(168,21,2,9,ink);e(166,26,6,10,ink);b(168,28,2,6,'#6784a4')
 // panels, side stripes, badging and vents
 b(22,49,2,21,gold);d(24,54,81,'#fff280')
 d(24,57,81,'#e08924')
 b(52,50,1,21,'#d58325');b(84,50,1,21,'#dc8520')
 for(let i=0;i<3;i++)b(28,65+2*i,8,1,'#753d33')
 for(let x of [26,55,87,132]){b(x,51,2,1,ink);b(x,63,2,1,brown)}
 b(21,52,4,8,ink);b(21,53,3,3,'#ec4a3a');b(21,57,3,2,pale)
 b(131,54,32,3,amber);d(131,54,32,brown)
 e(144,58,15,9,ink);digits('05',148,60,cream)
 e(17,69,12,5,ink);b(18,70,9,2,'#b4c0cf')
 e(156,67,14,7,ink,2);b(157,69,11,2,'#eceddb')
 e(157,52,10,8,ink);b(159,53,6,5,pale);b(159,57,6,1,'#ffcc44')
 e(160,61,7,4,ink);d(162,62,4,'#ff7446')
 // tires
 for(let x of [43,134]){
   disc(x,72,12,ink);disc(x,72,10,'#364264');disc(x,73,9,deep)
   disc(x,73,6,ink);disc(x,73,5,'#94a3b8');disc(x,72,4,pale)
   disc(x,73,3,'#647393');disc(x,73,1,deep)
   d(x-3,63,6,'#65728a')
 }
}
renderBus();landscape();new ResizeObserver(landscape).observe(scene)
})()


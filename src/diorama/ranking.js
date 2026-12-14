// The upper five floors have a removable facade. The same pitch and
// camera scale align the HTML plaques with the 3D floor slabs.
const X=40.65,Z=-63.8,top=26,step=1.6,face=3.2
export function rankingHall(g){
 const {box:b,cyl:c}=g
 const ink='#102448',tile='#1c4f86',brass='#ffc245',white='#fff1d1',lamp='!#ffdb8c'
 b(X,.946,Z,6.65,1.892,6.62,ink)
 b(X,.85,Z+3.34,2.92,1.695,.097,'@#5489c0')
 b(X,1.919,Z,6.79,.276,6.81,white)
 b(X,2.108,Z,6.81,.114,6.848,brass)
 b(X,14.19,Z-.6,6.19,23.72,5.18,'w#163368')
 for(const d of [-1,1]){
   b(X+d*3.08,14.19,Z,.236,23.78,6.39,ink)
   for(let k=-1;k<=1;k++)b(X+d*3.205,14.17,Z+k*2.78,.087,23.86,.252,brass)
   b(X+d*3.044,14.15,Z+face,.279,23.88,.309,white)
   b(X+d*2.87,14.15,Z+face,.094,23.86,.32,brass)
   b(X+d*2.55,.863,Z+3.318,.75,1.311,.086,'@#5489c0')
 }
 // A brass-framed lift shaft flanks the recessed display bays.
 for(let i=0;i<5;i++){
   const y=top-step*(i+.5)
   b(X,y,Z+2.55,6,step,1.16,ink)
   b(X-.44,y,Z+3.124,4.63,1.377,.051,tile)
   b(X-.44,y+.633,Z+3.169,4.427,.026,.045,lamp)
   b(X-.44,y-.63,Z+3.168,4.422,.036,.034,brass)
   b(X-.44,y-.727,Z+3.097,4.818,.112,.235,'#917052')
   b(X-.44,y-.68,Z+3.203,4.817,.032,.054,white)
 }
 for(const x of [1.943,2.711])b(X+x,22,Z+3.16,.052,8,.085,brass)
 b(X+2.3,22,Z+3.139,.064,7.91,.058,'#8aada7')
 glazed(g,5,15)
 for(let i=0;i<=15;i++){
   const y=top-i*step
   b(X,y,Z-3.21,6.28,.126,.106,ink)
   for(const d of [-1,1])b(X+d*3.2,y,Z,.09,.112,6.39,'#5489c0')
 }
 // Five setbacks crown the five public floors. The vertical corner piers
 // stop above the parapet, leaving the removable facade clear.
 b(X,26,Z,6.76,.281,6.76,ink)
 b(X,26.195,Z,6.91,.114,6.91,'l'+brass)
 b(X,26.311,Z,6.74,.119,6.74,white)
 let y=26.37
 for(let i=0;i<5;i++){
   const w=6.01-i*1.154,h=1.314-i*.175
   b(X,y+h/2,Z,w,h,w,i%2?'l#3970aa':ink)
   for(const s of [-1,1]){
     const u=w*.498*s
     for(const side of [-1,1]){
       b(X+u,y+.56*h,Z+side*w*.494,.264,1.122*h,.256,brass)
       b(X+u,y+1.12*h,Z+side*w*.494,.271,.097,.26,lamp)
     }
     if(i<3)for(let k=-1;k<=1;k++){
       b(X+k*w*.25,y+h/2,Z+u,.108,h,.111,brass)
       b(X+u,y+h/2,Z+k*w*.25,.111,h,.108,brass)
     }
   }
   b(X,y+h,Z,w+.291,.097,w+.291,'l'+brass)
   y+=h
 }
 g.roof(X,y,Z,1.606,1.606,.674,.269,.269,brass)
 c(X,y+1.244,Z,.046,.132,1.332,'l'+brass,8)
 c(X,y+1.976,Z,.107,.128,.252,lamp,8)
}
function glazed(g,a,b){
 const {box}=g
 for(let i=a;i<b;i++){
   const y=top-(i+.5)*step
   box(X,y,Z+3.221,5.625,1.63,.075,i<5?'@#1c4f86':i%3===2?'l#163368':'l#1c4f86')
   box(X,y-.714,Z+3.298,5.678,.179,.11,'#102448')
   box(X,y-.608,Z+3.315,5.674,.036,.09,'#5489c0')
 }
 const y=top-(a+b)*step/2
 for(let i=-4;i<=4;i++)box(X+i*.604,y,Z+3.327,Math.abs(i)===3?.131:.057,(b-a)*step,.118,Math.abs(i)===3?'l#ffc245':'#102448')
}
export function rankingFacade(model){
 const g=model()
 glazed(g,0,5)
 return [g.ready()]
}

function bindLift(d){
 const list=d.querySelector('.tenants'),cab=d.querySelector('.cab')
 let current=0
 function move(i){
   if(i!=null)current=i
   const pitch=list.firstElementChild.getBoundingClientRect().height
   const room=list.clientHeight-pitch
   const y=i==null?room*list.scrollTop/Math.max(1,list.scrollHeight-list.clientHeight):i*pitch-list.scrollTop
   cab.style.transform='translateY('+Math.max(0,Math.min(room,y))+'px)'
 }
 list.onscroll=()=>move()
 // With just three places every plate is visible. Let the wheel move
 // the lift between them, while longer lists use native scrolling.
 list.onwheel=e=>{
   if(!e.ctrlKey&&!e.metaKey&&list.scrollHeight<=list.clientHeight+1&&e.deltaY)
     move(Math.max(0,Math.min(list.children.length-1,current+Math.sign(e.deltaY))))
 }
 for(const [i,li] of Array.from(list.children).entries()){
   li.onpointerenter=()=>move(i)
   li.addEventListener('focusin',()=>move(i))
 }
 d.addEventListener('close',()=>{current=0;list.scrollTop=0;cab.style.transform='none'})
}
export function rankingView(w,h){
 const size=Math.min(w/7.04,94,Math.max(45,(h-112)/(step*5)))
 const start=Math.max(h<460?68:86,(h-size*step*5)*.5)
 const d=document.getElementById('rating')
 if(!d.style.getPropertyValue('--unit'))bindLift(d)
 d.style.setProperty('--unit',size+'px')
 d.style.setProperty('--start',start+'px')
 return {x:X,y:top,z:Z+face,yaw:0,tilt:0,dist:13,size,ax:.5,ay:start/h}
}

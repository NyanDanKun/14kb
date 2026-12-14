// The bandits face +Z. The body and its stolen packet share an origin,
// while a single sneaker can stride independently on either foot.
export function cookieModels(model){
 const foot=model()
 const mask='#192642',ink='#15152b',ivory='#fff1c8',shoe='#da3b28',half=Math.PI/2
 const sides=[-1,1],y=.495
 // A small box bounds a projected contact shadow. Its six faces have
 // consistent winding, so each covered pixel is shaded only once.
 const bounds=model()
 for(let i=0;i<3;i++)for(const side of sides){
   const vertex=(u,v)=>{
     const p=[]
     p[i]=side;p[(i+1)%3]=u;p[(i+2)%3]=v*side
     return [p[0]*.49,p[1]*.64-.31,p[2]*.49]
   }
   const a=vertex(-1,-1),b=vertex(1,-1),c=vertex(1,1),d=vertex(-1,1)
   bounds.tri(a,b,c,mask);bounds.tri(a,c,d,mask)
 }
 const shade=bounds.ready()
 function bandit(angry,far=false){
 const body=model(),{tri}=body
 // Retain the mask, hands and expression but spend fewer vertices on
 // bevels and chocolate pieces when a character is only a few pixels tall.
 const box=far?(x,y,z,w,h,d,col,r,...a)=>body.box(x,y,z,w,h,d,col,0,...a):body.box
 const ball=far?(x,y,z,w,h,d,col)=>body.ball(x,y,z,w,h,d,col,5):body.ball
 const cyl=body.cyl,rod=body.rod
 const segments=far?20:64
 // One rolled scallop profile, baked a shade darker along its edge.
 function rim(i,r,z){
   const a=2*Math.PI*i/segments,k=r+.0055*Math.cos(16*a)+.003*Math.sin(5*a)
   return [Math.cos(a)*k,y+Math.sin(a)*k,z]
 }
 for(let i=0;i<segments;i++){
   const a=rim(i,.28,-.051),b=rim(i+1,.28,-.051)
   const c=rim(i,.28,.051),d=rim(i+1,.28,.051)
   tri(a,b,c,'#b36029');tri(b,d,c,'#b36029')
   for(const s of sides){
     const p=rim(i,.257,s*.078),q=rim(i+1,.257,s*.078)
     const u=s>0?c:a,v=s>0?d:b
     tri(u,v,p,'#e88b37');tri(v,q,p,'#e88b37')
     tri([0,y,s*.078],s>0?p:q,s>0?q:p,'#ffb852')
   }
 }
 // Irregularly spaced, inset chocolate chunks on both sides.
 for(const [u,v,r] of [[-.157,.154,.04],[.124,.173,.034],[.024,.224,.023],
   [-.068,.154,.02],[-.213,-.058,.023],[.207,-.07,.03],[-.104,-.186,.037],
   [.062,-.214,.022],[.162,-.125,.022],[-.035,-.136,.019]]){
   for(const s of sides){
     const x=u*s
     if(far){
       if(r>.025)box(x,y+v,.08*s,r*1.5,r*1.5,.012,'#682e22',0,0,0,u*5)
     }else{
       cyl(x,y+v,.08*s,r*.71,r,.018,'#682e22',6,s*half)
       cyl(x+r,y+v-.032,.078*s,.008,.009,.007,'#c67229',5,s*half)
     }
   }
 }
 // Dark domino mask with a knot and two trailing ribbon ends.
 box(0,.535,0,.563,.101,.19,mask,.033)
 box(-.166,.554,-.163,.213,.055,.033,mask,.007,0,-.75,-.32)
 box(-.162,.485,-.159,.217,.057,.033,ink,.007,0,-.65,.51)
 ball(-.08,.53,-.127,.055,.057,.053,mask,7)
 // When there isn't room for a full caption, the packet is still visible.
 if(angry){
   box(0,1.035,.045,.624,.122,.033,mask,.012)
   for(let i=-1;i<=1;i++)box(i*.11,1.035,.045,.049,.048,.039,'#ffbf51')
 }
 for(const s of sides){
   const x=.104*s
   ball(x,.532,.092,.129,.101,.037,mask,10)
   ball(x,.528,.119,.078,.077,.027,ivory,10)
   ball(x+.014,.531,.143,.039,.052,.015,angry?'#b51b0a':ink,9)
   ball(x+.001,.552,.157,.012,.013,.004,'!#fff9e4',6)
   ball(s*.142,.433,.082,.031,.014,.008,'#e97748',7)
   if(angry){
     box(s*.106,.598,.165,.194,.05,.024,ink,.01,0,0,s*.38)
     rod(s*.216,.391,.03,s*.345,.567,.037,.036,mask)
     rod(s*.345,.567,.037,s*.287,.823,.041,.033,mask)
     rod(s*.282,.78,.045,s*.282,1.03,.045,.017,'#8f4526')
     ball(s*.287,.818,.053,.056,.062,.055,ivory,8)
     ball(s*.256,.821,.098,.029,.037,.026,ivory,6)
     box(s*.047,.399,.105,.042,.046,.02,ivory,.006)
     continue
   }
   // Bent arms and pairs of mitten thumbs wrap around the parcel.
   rod(s*.204,.399,.03,s*.262,.29,.128,.033,mask)
   rod(s*.262,.29,.128,s*.157,.291,.225,.034,mask)
   ball(s*.257,.295,.128,.036,.037,.037,mask,6)
   ball(s*.144,.291,.224,.056,.061,.063,ivory,8)
   ball(s*.139,.333,.252,.028,.036,.033,ivory,6)
 }
 // A lopsided grin sits just above the packet.
 for(let i=-2;i<2;i++){
   const lip=t=>angry?.422-.007*t*t:.403+.006*t*t+.003*t
   rod(i*.029,lip(i),.084,(i+1)*.029,lip(i+1),.084,.009,ink,5)
 }
 return {...body.ready(),shade,cookie:true,far:angry&&!far?bandit(true,true):null}
 }
 // A small pitch of the foot counteracts its forward travel at hip level.
 foot.cyl(0,.199,0,.031,.037,.204,mask,8)
 foot.box(0,.029,.029,.145,.052,.229,ivory,.024)
 foot.box(0,.073,.028,.143,.084,.22,shoe,.038)
 foot.box(0,.072,.101,.145,.066,.093,ivory,.031)
 foot.cyl(0,.121,-.019,.064,.068,.035,shoe,10)
 for(const z of [.031,.057])foot.box(0,.114,z,.08,.011,.012,ivory)
 const loot=['#ff5145','#03d8ae','#ab78ff'].map((col,i)=>{
   const g=model()
   g.box(0,.292,.233,.234,.168,.163,col,.024)
   g.box(0,.292,.316,.201,.133,.017,'l'+col,.008)
   for(const s of sides){
     g.box(s*.061,.378,.24,.021,.009,.156,ivory)
     g.box(s*.061,.292,.326,.021,.17,.01,ivory)
     g.box(s*.062,.373,.321,.022,.019,.019,ivory,0,-.785)
     const k=i===1?s*.35:(i-1)*.344
     g.box(s*.109,.614+k*.023,.108,.102,.02,.04,ink,0,0,0,s*k)
     g.box(s*.274,.535,0,.019,.041,.126,'l'+col)
   }
   g.box(0,.292,.333,.041,.041,.009,'!#fff7c2',0,0,0,.785)
   // The stolen packet's colour remains visible from behind.
   g.box(0,.535,-.097,.487,.041,.012,'l'+col)
   return g.ready()
 })
 const shoeFar=model()
 shoeFar.cyl(0,.199,0,.031,.037,.204,mask,5)
 shoeFar.box(0,.029,.029,.145,.052,.229,ivory)
 shoeFar.box(0,.073,.028,.143,.084,.22,shoe)
 shoeFar.box(0,.072,.101,.145,.066,.093,ivory)
 return {body:bandit(false),angry:bandit(true),foot:{...foot.ready(),cookie:true,far:shoeFar.ready()},loot}
}

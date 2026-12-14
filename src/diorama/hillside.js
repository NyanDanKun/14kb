// The three flights and two switchbacks use the same coordinates for
// their treads, handrails and continuous eye height. d = -world Z.
const deck=15.3
const stairs=[
 [91,87.85,94.1,0,4.3,22],
 [104,96.9,104,4.3,8.85,24],
 [104,106.5,115.75,8.85,deck,34]
]
export const trail=[[91,-87.8],[91,-95.5],[104,-95.5],[104,-121]]
// Seating, low table, bar and wall cabinets. The centre aisle is unobstructed.
const furniture=[
 [-3.37,122.72,4.24,1.12],[-4.97,121.17,1.11,2.29],
 [-2.98,121.09,1.49,1.23],[3.63,120.86,3.47,1.72],
 [3.72,124.08,4.13,.93],[-.14,123.88,2.94,.48],
 [-5.77,119.16,.76,.76],[5.77,119.16,.76,.76]
]
export function hillFloor(x,z){
 const d=-z,u=x-104
 if(d<87||d>124.37||x<89.89||u>6.14)return
 if(d<87.85&&Math.abs(x-91)<1.1)return 0
 if(d>=94.1&&d<=96.9&&x>=90.31&&x<=104.65){
   // Leave room to read the signs and turn, even when running into a bend.
   if((d<95.04&&x>92.1)||(d>95.96&&x<102.9))return
   return 4.3
 }
 if(d>=104&&d<=106.5&&Math.abs(u)<1.1)return 8.85
 if(d>=115.75&&Math.abs(u)<6.14){
   if(d<115.99&&Math.abs(u)>1.1)return
   if(Math.abs(d-118.4)<.33&&Math.abs(u)>1.35)return
   for(const [a,b,w,l] of furniture)if(Math.abs(u-a)<w/2+.18&&Math.abs(d-b)<l/2+.18)return
   return deck
 }
 for(const [a,b,c,h,k] of stairs)
   if(d>=b&&d<=c&&Math.abs(x-a)<1.1)return h+(k-h)*(d-b)/(c-b)
}

export function hillside(g,terrain){
 const {box:b,rod:r,cyl:c,sign,ball,tri}=g
 const both=[-1,1],ivory='l#fff0ce',stone='#bc8c67',jade='l#196456',ink='l#164652',gold='l#e9a33d',wood='#a65e37',lamp='!#fff2ac'
 function rail(x,d,a,v,y,h,n){
   const beam=(q,tone,t)=>r(x,y+q,-d,a,h+q,-v,t,tone,6)
   beam(.82,gold,.044);beam(.412,ink,.027)
   for(let i=0;i<=n;i++){
     const f=i/n,X=x+f*(a-x),Y=y+f*(h-y),Z=f*(d-v)-d
     b(X,Y+.418,Z,.066,.84,.066,ink)
     if(!(i%4)&&y<deck)b(X,Y+.89,Z,.117,.13,.117,lamp)
   }
 }
 // Sandstone stairs with porcelain nosings and continuous brass rails.
 for(const [x,d,end,y,h,n] of stairs){
   const rise=(h-y)/n,run=(end-d)/n
   for(let i=0;i<n;i++){
     const D=d+i*run,Y=y+(i+1)*rise
     b(x,Y-.407,-D-run/2,2.794,.81,run,i%2?'#c99267':'#c18c63')
     b(x,Y-.022,-D-run/2+.009,2.774,.044,run+.019,ivory)
   }
   for(const s of both){
     const a=x+s*1.318
     rail(a,d,a,end,y,h,n/2)
     const angle=Math.atan2(h-y,end-d)
     b(a,(h+y)/2-.56,-(d+end)/2,.235,1.43,Math.hypot(h-y,end-d),jade,0,angle)
   }
 }
 // Lettering faces the arriving walker at each bend.
 function arrow(x,y,d,w,title,yaw=0){
   b(x,y,-d,w+.102,.55,.112,gold,0,0,yaw)
   sign(x+.063*Math.sin(yaw),y,-d+.063*Math.cos(yaw),w,.469,title,ivory.slice(1),ink.slice(1),yaw)
 }
 for(const s of both){
   b(91+s*1.32,1.812,-88.94,.177,2.193,.177,ink)
   b(91+s*1.32,3.211,-88.94,.153,.203,.153,lamp)
 }
 arrow(91,2.811,88.818,2.92,'↑  ПЕНТХАУСЫ')
 b(91,.006,-87.425,2.8,.035,.85,'#ebc597')
 b(97.5,3.674,-95.5,15.8,1.238,2.8,stone)
 b(97.5,4.23,-95.5,15.87,.14,2.8,ivory)
 for(let i=0;i<28;i++)b(90.075+i*.55,4.281,-95.5,.527,.052,2.26,i%2?'#dfa86a':'#e6b275')
 b(104,7.978,-105.25,2.8,1.73,2.5,stone)
 b(104,8.78,-105.25,2.8,.14,2.5,ivory)
 for(const s of both){
   const x=97.5+s*7.816
   rail(x,94.1,x,96.9,4.3,4.3,2)
   rail(97.5-s*5.18,95.5-s*1.31,x,95.5-s*1.31,4.3,4.3,12)
   rail(104+s*1.318,104,104+s*1.318,106.5,8.85,8.85,2)
 }
 for(const [x,d] of [[91,96.81],[105.316,95.5]])b(x,4.992,-d,.098,1.32,.098,ink)
 arrow(91,5.774,96.81,1.526,'№ 14   →')
 arrow(105.316,5.774,95.5,1.526,'←   № 14',-Math.PI/2)
 arrow(104,5.774,94.19,1.712,'В ГОРОД   →',Math.PI)
 arrow(89.684,5.774,95.5,1.712,'←   В ГОРОД',Math.PI/2)
 for(const [x,d] of [[104,94.19],[89.684,95.5]])b(x,4.992,-d,.098,1.32,.098,ink)
 // Laurel and flowering rock roses at the edges of the landings.
 for(const [x,d] of [[89,90],[93,91],[89,93.7],[95,97.4],[98,97.5],[101,97.7],
   [102.1,100],[106,98],[106.6,104],[102,109],[106,112],[100.4,114.3],[108.5,114.5]]){
   const y=terrain(x,d-89)
   for(let j=-1;j<=1;j++){
     const a=x+j*.48,q=y+.48-.27*Math.abs(j)
     ball(a,q-.173,-d,.5,.538,.524,j?'#407846':'#619646',6)
     for(let i=0;i<3;i++)ball(a+.277*Math.cos(i*3),q+.244,-d+.303*Math.sin(i+x),.125,.119,.126,i?'#e87749':gold,5)
   }
 }

 // A fully open loggia. The sliding doors are folded at the sides.
 // Helpers place everything relative to the same terrace floor.
 const block=(x,y,d,w,h,l,col,...more)=>b(104+x,deck+y,-d,w,h,l,col,...more)
 const round=(x,y,d,t,a,h,col,n=12)=>c(104+x,deck+y,-d,t,a,h,col,n)
 block(0,-4.63,120.32,12.88,9,8.78,stone)
 for(let j=0;j<3;j++){
   block(0,-.11-j*1.34,120.25,13.16,.223,9,ivory)
   if(j)block(0,.268-j*1.34,115.728,12.85,.46,.238,'#4d9355')
 }
 block(0,-.018,120.25,12.84,.047,8.78,'#d4925b')
 for(let i=0;i<25;i++)block(0,.007,115.973+i*.35,12.8,.014,.337,i%3?'#eab780':'#e2ad78')
 block(0,1.76,124.597,13.1,3.53,.21,ivory)
 block(0,3.452,121.168,13.97,.325,8.746,ivory)
 block(0,3.624,121.153,13.47,.049,8.287,'#7faeb0')
 block(0,3.29,121.174,13.662,.17,8.609,'#ac673a')
 for(let i=-12;i<=12;i++)block(i*.532,3.193,121.2,.089,.106,8.596,'#79472e')
 for(const s of both){
   const x=104+s*6.37
   rail(104+s*1.318,115.89,x,115.89,deck,deck,4)
   rail(x,115.89,x,121.44,deck,deck,6)
   for(const d of [118.4,121.47,124.375])block(s*6.397,1.62,d,.188,3.24,.181,ink)
   block(s*6.406,1.533,123.08,.237,3.23,3.01,ivory)
   block(s*3.919,.146,118.4,4.972,.286,.17,jade)
   for(const a of [1.54,4.061,5.73])block(s*a,1.621,118.4,.123,3.24,.171,ink)
   for(let j=0;j<6;j++)block(s*(5.97+j*.087),1.66,118.42+Math.sin(j*2.5)*.06,.097,2.893,.15,j%2?ivory:'#f4d8a2')
   round(s*5.77,.31,119.16,.38,.273,.6,wood)
   for(let j=-1;j<=1;j++)ball(104+s*5.77+j*.17,deck+1.019,-119.16+j*.09,.176,.796-.24*Math.abs(j),.194,j?'#7ea849':jade,7)
 }
 arrow(104,deck+2.784,118.4,2.962,'ПЕНТХАУС  14')

 // Sunset print, record console, low lounge and a kitchen island.
 block(-3.24,.036,121.475,5.16,.035,3.969,'#b35934')
 for(const s of both)for(let i=0;i<3;i++)block(-3.26,.059,121.45+s*(1.422+i*.153),4.97,.017,.05,ivory)
 const sofa=(x,d,w,l)=>{
   block(x,.279,d,w,.408,l,ink,.041)
   block(x,.507,d,w,.249,l, jade,.075)
 }
 sofa(-3.37,122.72,4.24,1.12)
 sofa(-4.97,121.03,1.11,2.03)
 block(-5.381,.716,121.782,.261,.804,3.037,jade,.084)
 block(-3.249,.716,123.15,4.06,.804,.282,jade,.084)
 for(let j=0;j<4;j++)block(-4.482+j*.927,.917,122.951,.878,.648,.298,'l#257669',.079,-.193)
 for(const x of [-4.572,-4.072,-1.694])block(x,.9,122.64,.608,.547,.218,x< -4?gold:ivory,.068,-.3,0,Math.sin(x*6)*.2)
 round(-2.98,.262,121.09,.408,.296,.42,wood)
 round(-2.98,.51,121.09,.75,.75,.091,ivory,16)
 round(-3.23,.66,121,.11,.086,.227,ink)
 block(-2.791,.579,121.168,.35,.061,.437,wood,0,0,.28)
 block(-3.23,1.98,124.433,3.39,1.991,.1,wood)
 block(-3.23,1.98,124.353,3.235,1.844,.095,'l#fa9856')
 g.cyl(101.337,deck+2.31,-124.27,.405,.405,.036,lamp,20,Math.PI/2)
 for(let i=0;i<3;i++){
   const z=-124.239+i*.02,h=deck+1.081,u=i===1?101.438:99.49+i*.29
   tri([99.163,h,z],[u,h+1.211-i*.304,z],[102.378,h,z],[jade,'#428884',ink][i])
 }
 block(-.14,.441,123.88,2.94,.77,.48,wood)
 for(let j=0;j<16;j++)block(-1.436+.091*j,.466,123.621,.071,.52,.056,[ivory,jade,stone,gold][j%4])
 for(let j=0;j<2;j++){
   block(.77,.453+j*.292,123.624,.926,.25,.05,stone)
   block(.77,.453+j*.292,123.584,.23,.042,.04,gold)
 }
 round(.889,1.015,123.85,.136,.26,.431,jade)
 round(.889,1.269,123.85,.091,.114,.107,jade)
 // Porcelain-topped bar, three stools and warm spun brass pendants.
 for(const [x,d,w,l] of [[3.63,121.163,3.47,1.072],[3.72,124.08,4.13,.93]]){
   block(x,.505,d,w,1.01,l,jade)
   for(let i=-2;i<=2;i++)block(x+i*w/5,.539,d-l/2,w*.186,.802,.065,ink)
   block(x,1.058,d,w+.124,.115,l+.147,ivory)
 }
 for(let j=0;j<3;j++){
   const x=2.506+j*1.111
   round(x,.397,120.338,.075,.113,.748,wood,8)
   round(x,.741,120.338,.321,.285,.104,gold)
   round(x,2.766,121.126,.024,.024,.91,ink,6)
   round(x,2.288,121.126,.116,.327,.302,gold)
   round(x,2.106,121.126,.231,.211,.084,lamp)
 }
 for(let j=0;j<2;j++){
   const y=1.81+j*.707
   block(3.72,y,124.276,4.02,.079,.447,wood)
   for(let i=0;i<7;i++)round(2.24+.42*i,y+.192,124.21,.079,.152,.284,[jade,wood,ivory,gold][(j+i)%4],8)
 }
}

// The same toy prop is displayed on the plinth and in the player's view.
// All dimensions, flourishes and enamel colours belong to the arcade.
export const cacheSpot={x:0,z:-6.33}
export function arcadeModel(model){
 const skin=model(),hands=model(),stand=model(),glare=model()
 const {box:b,cyl:c,rod:r}=skin,half=Math.PI/2
 const blue='$#213040',edge='$#415267',carbon='$#0f1621',gold='$#bd7430',bright='$#ffbd56',ruby='$#ce4820',nut='$#874124',cream='!#fff7cd'
 const sides=[-1,1]
 for(const s of sides){
   const x=s*.034
   function roll(z,len,radius,tone){c(x,.022,z,radius,radius,len,tone,18,half)}
   roll(-.18,.745,.033,blue)
   roll(-.544,.012,.035,edge)
   roll(-.505,.025,.034,gold)
   roll(-.412,.012,.034,edge)
   roll(-.417,.004,.035,bright)
   roll(-.068,.026,.036,carbon)
   roll(.04,.224,.0375,edge)
   for(let i=0;i<8;i++)roll(.051+i*.009,.004,.038,blue)
   b(s*.067,-.005,.211,.014,.107,.19,gold,.006)
   b(s*.075,-.007,.21,.006,.092,.17,blue,.003)
   for(const u of [.15,.268])c(s*.08,-.009,u,.011,.011,.007,bright,8,0,0,half)
   for(let i=0;i<3;i++)b(s*.079,-.007,.195+.017*i,.004,.045,.007,bright,0,.29)
 }
 b(0,.057,-.146,.018,.012,.767,carbon,.003)
 b(0,.064,-.16,.004,.003,.719,bright)
 b(0,.073,-.478,.015,.018,.05,ruby,.004)
 b(0,.077,-.461,.009,.016,.03,'!#ff7552',.004)
 b(0,-.019,-.179,.14,.062,.21,nut,.023)
 for(let i=0;i<11;i++)b(0,-.022,-.272+.017*i,.144,.06,.009,i%5?nut:gold,.004)
 b(0,-.032,.119,.135,.085,.406,blue,.019)
 b(0,.005,.212,.148,.124,.215,edge,.022)
 b(0,.011,.221,.15,.116,.175,blue,.02)
 b(0,.009,.304,.145,.123,.022,gold,.01)
 for(const s of sides)b(.047*s,.062,.215,.01,.006,.161,bright,.003)
 b(0,.066,.215,.048,.015,.142,carbon,.006)
 for(let i=0;i<5;i++)b(0,.075,.179+i*.018,.039,.003,.008,i<3?'!#5effd7':edge)
 b(0,-.033,.44,.112,.123,.29,nut,.029,-.22)
 b(0,-.059,.591,.139,.169,.167,nut,.028,-.135)
 for(const s of sides)for(let i=0;i<3;i++)r(.048*s,.02,.33+i*.011,.043*s,-.061,.36+i*.011,.004,gold)
 // The back of the glove and the four finger seams remain visible in motion.
 const glove='$#154f57',dark='$#113043'
 for(let i=0;i<4;i++){
   const z=-.237+.037*i
   hands.box(-.018,-.069,z,.19,.093,.038,glove,.018,0,0,-.22)
   hands.box(-.09,-.023,z,.053,.093,.038,dark,.017,0,0,.12)
 }
 hands.ball(-.076,-.093,-.124,.096,.079,.126,glove,11)
 hands.box(-.115,-.053,-.076,.065,.07,.151,glove,.03,.19,-.17)
 hands.rod(-.091,-.102,-.111,-.225,-.28,.054,.086,'$#102c40',14)
 hands.rod(-.107,-.127,-.089,-.125,-.153,-.067,.094,gold,14)
 hands.rod(-.122,-.148,-.071,-.222,-.255,.04,.099,glove,14)
 hands.rod(-.21,-.24,.027,-.422,-.462,.246,.108,dark,16)
 hands.rod(-.213,-.247,.032,-.222,-.256,.041,.11,gold,16)
 hands.rod(-.226,-.26,.045,-.241,-.276,.061,.109,glove,16)
 hands.rod(-.244,-.279,.064,-.252,-.287,.072,.109,glove,16)
 hands.ball(.02,-.09,.366,.098,.074,.114,glove,12)
 hands.rod(.065,-.095,.33,.182,-.24,.521,.078,dark,14)
 for(let j=0;j<3;j++)hands.box(.089,-.04-j*.026,.355,.044,.028,.108,glove,.012,-.22)
 for(const [y,t,bot,h,col] of [[.035,.72,.75,.07,blue],[.083,.68,.72,.027,gold],[.111,.63,.675,.032,carbon],[.128,.619,.622,.012,'!#ffaa22'],[.14,.584,.59,.02,blue]]){
   stand.cyl(0,y,0,t,bot,h,col,32)
 }
 for(const s of sides)for(const j of [-1,1]){
   stand.box(s*.308,.157,j*.047,.038,.105,.039,gold,.008)
 }
 for(let i=0;i<16;i++){
   const a=i*Math.PI/8
   glare.box(.615*Math.cos(a),.017,.615*Math.sin(a),.043,.026,.118,i%4?'!#ffb640':'!#fff2ab',.004,0,-a)
   if(!(i%2))glare.box(.484*Math.cos(a),.188+.146*Math.sin(i*5),.484*Math.sin(a),.022,.035,.022,cream,0,0,0,.65)
 }
 return {prop:skin.ready(),hands:hands.ready(),stand:stand.ready(),glare:glare.ready()}
}

// Local grain and rolled highlights follow the moving object even at night.
export const finish=`
 if(kind>9.5){
   vec3 V=normalize(mobileModel==3?-p:lens.xyz+vec3(view.y*view.z,view.w,view.x*view.z)/lens.w-p);
   vec3 refl=reflect(-V,N);
   float roof=smoothstep(.02,.28,refl.y);
   vec3 env=mix(vec3(.18,.095,.043),vec3(.44,.70,1.),roof);
   float strip=pow(max(0.,1.-abs(refl.y-.5)*2.),6.);
   float rim=pow(max(0.,1.-abs(dot(N,V))),3.);
   bool wood=c.r>.38&&c.r<.59&&c.g<.3;
   if(wood){
     float u=tex.x*810.+sin(tex.y*19.+tex.x*32.)*3.+sin(tex.y*71.+tex.x*213.)*.68;
     c*=.93+.11*sin(u)+.063*sin(u*.448);
   }
   bool fabric=c.g>c.r*1.8;
   rgb=c*(.56+.32*sky+.39*direct)+env*(.068+.19*rim+.42*strip)*(wood?.3:fabric?.28:1.);
   if(fabric)rgb*=.93+.07*sin(tex.x*1350.)*sin(tex.y*1120.);
   rgb+=vec3(1.,.88,.63)*pow(max(0.,dot(refl,light)),39.)*.55;
   rgb*=mix(vec3(1.),vec3(.72,.84,1.),night);
   if(mobileModel==3)rgb+=vec3(1.,.42,.085)*door*(.18+max(0.,-N.z))*.72;
 }`

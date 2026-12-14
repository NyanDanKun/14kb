// The reception desk and the noticeboard share a civic interior. The
// post office reuses its joinery with mail slots, a scale and parcels.
export function civic(model,scene,post=false){
 const g=model(),{box:b,rod:r,cyl:c,ball:s,sign}=g
 const {sin,cos,PI}=Math,H=PI/2
 const panel=post?'#96462f':'#116563',ink=post?'#593734':'#123f49',gold='#eab253',paper='#fff1cc',plaster='#ffe3bc',dark='#713b2d',oak='#aa613b',tile='#ebce9b',lit='!#ffefbd',red='#db5436'
 // Painted panelling under a coffered ceiling.
 b(0,-.09,0,8,.18,8,tile)
 b(0,4.32,0,8,.25,8,paper)
 for(const i of [-1,1])for(const side of [0,1]){
   const l=(x,y,z,w,h,d,col)=>side?b(i*z,y,x,d,h,w,col):b(x,y,i*z,w,h,d,col)
   l(0,2.1,4.07,8.4,4.2,.16,plaster)
   l(0,.44,3.96,8,.88,.13,panel)
   for(const [y,h,k] of [[.1,.19,ink],[.87,.073,oak],[.94,.036,gold],[3.58,.135,panel],[3.68,.045,gold],[4.07,.26,panel]])
     l(0,y,3.89,8,h,.19,k)
   for(let j=-5;j<=5;j++)l(j*.717,.47,3.88,.058,.67,.06,ink)
   for(let j=-1;j<=1;j++){
     l(0,4.098,1.21*j,8,.16,.082,oak)
     l(0,4.004,1.21*j,8,.032,.097,gold)
   }
   for(let j=0;j<5;j++)l(0,.004,j*.83,8,.006,.017,'#bc985d')
   for(const q of [3.28,3.35])l(0,.016,q,6.7,.006,.035,ink)
 }
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)
   b(i*.83,.01,j*.83,.128,.008,.128,ink,0,0,.785)
 // A compass rose in the stone.
 c(0,.022,.39,1.16,1.16,.014,ink,40)
 c(0,.031,.39,1.085,1.085,.012,paper,40)
 for(let i=0;i<16;i++){
   const a=i*PI/8
   const v=(d,t)=>[d*cos(t),.04,.39+d*sin(t)]
   g.tri(v(.37,a-.18),v(i%2?.665:1.03,a),v(.37,a+.18),i%2?gold:panel)
 }
 c(0,.035,.39,.38,.38,.016,ink,28)
 for(const d of [-1,1]){
   // Tall arched windows overlooking a painted skyline.
   const x=d*2.05
   for(const [rad,z,col] of [[.89,-3.86,paper],[.81,-3.795,ink],[.743,-3.748,'!#ade3f0']]){
     b(x,1.84,z,2*rad,1.76,.07,col)
     c(x,2.72,z,rad,rad,.07,col,28,H)
   }
   for(let i=-2;i<=2;i++){
     const height=.5+.14*((5*i*d+12)%4)
     b(x+i*.286,1.05+height*.5,-3.682,.29,height,.035,i%2?'#659fae':'#74bdc5')
     for(const a of [-.051,.051])b(x+i*.286+a,1+height,-3.65,.048,.089,.032,paper)
   }
   for(const u of [-1,1])b(x+.264*u,2.166,-3.612,.044,2.36,.055,ink)
   for(const y of [1.885,2.68])b(x,y,-3.593,1.56,.063,.063,ink)
   b(x,.994,-3.662,1.78,.132,.47,paper,.029)
   for(const j of [-1,1]){
     const X=3.33*d,Z=3.32*j
     c(X,1.95,Z,.151,.19,3.66,paper,12)
     for(const [y,h,rad,col] of [[.28,.48,.263,ink],[.55,.07,.243,gold],[3.435,.12,.239,gold],[3.577,.18,.312,panel]])
       c(X,y,Z,rad,rad,h,col,12)
   }
   const Z=d*1.91
   c(0,3.773,Z,.031,.031,.697,dark,8)
   c(0,3.43,Z,.16,.275,.135,gold,16)
   s(0,3.28,Z,.282,.239,.282,lit,12)
   c(0,3.064,Z,.115,.063,.09,gold,12)
   // The leaves are on the pavement. Frame the opening from this side.
   const width=post?.487:.762,head=post?1.77:2.25
   b((width+.042)*d,head*.5,3.682,.089,head,.14,ink)
   b((width+.103)*d,head*.5,3.693,.028,head,.14,gold)
   b(.503*d,head+.089,3.675,1.011,.184,.15,ink)
   b(.503*d,head+.062,3.593,1.011,.037,.026,gold)
   b(1.116*d,1.407,3.754,.236,2.81,.248,ink)
 }
 b(0,2.809,3.743,2.478,.446,.247,ink)
 sign(0,2.82,3.611,1.55,.282,'НА УЛИЦУ',paper,ink,PI)
 b(0,2.04,-3.842,1.98,3.061,.189,panel)
 for(const d of [-1,1])b(.934*d,2.079,-3.728,.028,2.91,.063,gold)
 c(0,2.374,-3.704,.659,.659,.129,gold,32,H)
 c(0,2.374,-3.616,.589,.589,.088,ink,32,H)
 if(!post)sign(0,2.376,-3.55,.842,.668,'14',gold,ink)
 else{
   b(0,2.373,-3.542,.813,.49,.05,paper)
   for(const i of [1,-1])r(.416*i,2.602,-3.5,0,2.324,-3.5,.022,red,6)
 }
 sign(0,1.401,-3.7,1.64,.276,post?'ПОЧТА':'МЭРИЯ',paper,panel)
 // Potted palms and a bench underneath the windows.
 for(const d of [1,-1]){
   b(d*1.92,.414,-3.145,1.398,.121,.58,oak,.041)
   for(const k of [-1,1])b(d*1.92+k*.488,.218,-3.145,.088,.427,.39,ink)
   const X=d*1.239
   c(X,.283,-2.975,.234,.175,.56,red,10)
   for(let k=-3;k<=3;k++){
     const a=k*2.4
     r(X,.48,-2.975,X+.327*cos(a),1.016+.052*k,-2.975+.32*sin(a),.023,panel,5)
     s(X+.316*cos(a),1.007+.052*k,-2.975+.307*sin(a),.132,.274,.111,k%2?'#4b9250':'#74ac4a',7)
   }
 }
 // Reception. Drawers, outgoing mail, velvet writing pad and a brass bell.
 b(-2.811,.512,-.21,.98,1.01,3.888,panel)
 b(-2.825,1.055,-.21,1.185,.112,4.044,oak,.036)
 for(const y of [.146,.896])b(-2.312,y,-.21,.063,.053,3.94,gold)
 for(let j=-2;j<=2;j++){
   const z=-.21+j*.727
   b(-2.31,.52,z,.07,.55,.65,ink)
   b(-2.26,.52,z,.05,.474,.562,panel)
   for(let i=0;i<5;i++){
     b(-3.886,1.282+i*.312,z,.175,.301,.706,oak)
     b(-3.767,1.282+i*.312,z,.077,.246,.612,dark)
     b(-3.714,1.299+i*.312,z,.032,.079,.166,gold)
   }
 }
 for(const z of [-2.07,1.65])c(-2.482,2.105,z,.045,.045,2.08,gold,9)
 b(-2.482,2.911,-.21,.17,.613,3.889,ink)
 sign(-2.384,2.911,-.21,3.58,.39,post?'ПРИЁМ РАБОТ':'РЕГИСТРАЦИЯ',paper,ink,H)
 b(-2.689,1.122,-.39,.739,.022,1.082,ink)
 for(let i=0;i<6;i++)b(-2.635,1.134+i*.013,-.366,.459,.012,.59,paper,0,0,.067*i)
 c(-2.596,1.128,.658,.155,.176,.036,ink,12)
 s(-2.596,1.162,.658,.122,.105,.122,gold,12)
 c(-2.596,1.273,.658,.033,.042,.076,gold,9)
 for(let i=0;i<4;i++){
   const z=-1.64+i*.178
   b(-2.774,1.347,z,.397,.46,.154,[panel,gold,red,ink][i])
   b(-2.566,1.264,z,.023,.054,.124,paper)
 }
 const blocks=[[-3.115,-.21,1.92,4.08],[0,-3.51,5.73,1.21]]
 if(!post){
   // Project a real HTML page onto this wooden frame (see visits.js).
   for(const [x,w,h,col] of [[3.819,4.335,2.837,ink],[3.736,4.154,2.655,gold],[3.672,4.03,2.534,paper]])
     b(x,1.967,-.21,.124,h,w,col)
   b(3.623,.667,-.21,.403,.12,4.2,oak)
   blocks.push([3.74,-.21,.68,4.3])
 }else{
   // Postal scales with a circular dial and a hand-wrapped box.
   b(3.11,.44,-.204,1.481,.88,3.694,oak)
   b(3.11,.89,-.204,1.552,.088,3.744,dark)
   b(2.873,1.063,-.19,.86,.242,1.481,panel,.056)
   c(2.88,1.328,-.19,.369,.369,.289,ink,16)
   b(2.88,1.511,-.19,.943,.109,1.377,gold)
   c(2.478,1.307,-.19,.331,.331,.084,paper,24,0,0,H)
   r(2.426,1.307,-.19,2.426,1.464,-.34,.02,red,6)
   for(const [z,y] of [[-1.4,.93],[1,.93],[1,1.56],[-.19,1.562]]){
     b(2.984,y+.319,z,.813,.627,.77,'#df9b57')
     b(2.984,y+.319,z,.821,.637,.09,paper)
     b(2.984,y+.319,z,.081,.636,.781,paper)
   }
   b(3.87,2.914,-.21,.235,.622,3.74,ink)
   sign(3.735,2.914,-.21,3.53,.426,'ПРОВЕРИТЬ ВЕС',paper,ink,-H)
   blocks.push([3.093,-.21,1.76,4])
 }
 return {fixed:[[g.ready()]],bounds:[-3.62,3.62,-3.55,3.46],blocks,entry:[0,3.212,0,-.109],exit:[0,3.6]}
}

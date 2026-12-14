// All three faces and the concourse clock use the viewer's local civil time.
// Tilt the hands in YZ, then yaw the plane to point out of its wall.
export function clockHands(model,scale=2.6,faces=[
  [0,5.196,2.059,0],[-1.092,5.196,1.009,-1],[1.092,5.196,1.009,1]
],offsetZ=-40){
  const parts=[[.33,.083,.213],[.456,.052,.237]].map(([length,width,depth])=>{
    const g=model()
    g.box(0,length*.5-.015,0,.021,length+.03,width,'#142837')
    return [g.ready(scale),depth]
  })
  const turn=Math.PI/6
  const poses=faces.flatMap(([x,y,z,side])=>parts.map(([piece,d])=>[
    piece,scale*(x+side*d),scale*y,offsetZ+scale*(z+(side?0:d)),
    (1+side)*Math.PI/2,0,0,0
  ]))
  let previous,result
  return (date=new Date())=>{
    const minutes=date.getMinutes(),hours=date.getHours()%12+minutes/60
    if(hours!==previous){
      previous=hours
      result=poses.map((pose,i)=>[...pose,i%2?minutes*turn/5:hours*turn])
    }
    return result
  }
}

// The station is built in two pieces. The entire canopy, facade and clock
// tower travel with the roof. All the furniture stays on the plinth.
export function station(body, cover) {
  const pi = Math.PI, both = [-1, 1]
  const honey = '#e8a75f', cream = '#ffe6b8', ivory = '#fff3d8'
  const sandstone = '#f3ab60', stone = '#d8b492', brick = '#b64d31'
  const copper = '#129a8b', patina = '#065654', ribs = '#076960'
  const brass = '#ffc14b', iron = '#223949', frame = patina, glass = '@#184652'
  const wood = '#a75831', walnut = '#653728', floor = '#f7d395'
  const { box:b, cyl:c, rod:r, ball, sign:s } = cover
  const { box:a, sign:label } = body

  // Run a bay or a clock in the same local coordinates on any of three walls.
  // u = along facade, v = height, d = projection beyond plaster.
  function face(g, x, z, side = 0) {
    const point = (u,v,d) => side ? [x+side*d,v,z-side*u] : [x+u,v,z+d]
    return {
      block(u,v,d,w,h,t,col) {
        g.box(...point(u,v,d),side?t:w,h,side?w:t,col)
      },
      disk(u,v,d,rad,t,col,n=20) {
        g.cyl(...point(u,v,d),rad,rad,t,col,n,side?0:pi/2,0,side*pi/2)
      },
      line(u,v,p,q,d,rad,col) {
        g.rod(...point(u,v,d),...point(p,q,d),rad,col)
      }
    }
  }
  function arch(f,radius,foot,spring,entrance=false) {
    const { block, disk, line } = f
    const middle = (spring+foot)/2
    // Layer the jambs under each circular head, keeping the glazing inset.
    for (const [offset,d,col] of [[.115,.034,cream],[.044,.059,frame],[0,.08,glass]]) {
      const R=radius+offset
      block(0,middle,d,2*R,spring-foot,.044,col)
      disk(0,spring,d+.004,R,.044,col)
    }
    block(0,spring,.12,2*radius+.09,.075,.042,frame)
    for (const k of both) {
      block(k*(radius+.083),middle,.094,.088,spring-foot,.095,cream)
      block(k*(radius+.088),spring,.093,.176,.102,.156,ivory)
      line(0,spring,k*radius*.71,spring+radius*.71,.116,.018,frame)
    }
    block(0,spring+radius+.045,.08,.15,.214,.155,ivory)
    block(0,spring+radius/2,.12,.041,radius,.042,frame)
    block(0,middle,.12,.063,spring-foot,.048,frame)
    if (entrance) {
      for (const k of both) {
        block(k*radius*.53,middle,.116,.04,spring-foot,.042,frame)
        block(k*.081,.918,.155,.03,.334,.048,brass)
      }
      block(0,.29,.114,radius*2,.276,.055,frame)
      block(0,1.5,.114,radius*2,.075,.05,frame)
    } else {
      block(0,1.48,.116,2*radius,.053,.04,frame)
      block(0,foot-.045,.084,2*radius+.327,.114,.205,ivory)
      block(0,foot-.18,.043,2*radius+.038,.137,.094,sandstone)
    }
  }

  // Every five world units a queue lines up under its own iron vault.
  // Local coordinates here are in 2.6 m modules; the westbound bus stops
  // beside the flush stone kerb and all the supports sit between queues.
  const span=5/2.6, edge=span*2.5, front=1.80, trim='#913929'
  const colours=['#ffb00b','#26b7a3','#ec5750','#6a83db','#f09735']
  const bayName=i=>(14<<i)+' КБ'
  const curb=(39-31.68)/2.6
  a(0,-.038,(curb-2.3)/2,edge*2+.32,.076,curb+2.3,stone)
  a(0,.004,curb-.052,edge*2+.24,.008,.104,'#fff5aa')
  for(let i=-2;i<=2;i++){
    const x=i*span
    a(x,.003,curb-.453,span-.048,.006,.77,'#e9cd9e')
    a(x,.008,curb-.163,span-.083,.005,.056,colours[i+2])
    for(const j of [-.5,.5])a(x+j*.426,.007,curb-.458,.009,.004,.526,stone)
    for(const j of [0,1]){
      a(x,.038+j*.075,1.969-j*.09,span-.036,.075,.262,cream)
    }
  }
  a(0,.07,-.217,edge*2,.14,4.094,stone)
  a(0,.138,-.174,2*edge-.24,.022,4.008,floor)
  a(0,1.77,-2.2,2*edge,3.28,.2,honey)
  b(0,1.77,front-.102,edge*2,3.28,.204,brick)
  // Bold brick piers and fine stone bands remain legible from the river.
  for(const k of both) {
    a(k*(edge-.1),1.77,-.206,.2,3.28,4.02,brick)
    for(const j of [-1,0,1]) arch(face(body,k*edge,j*1.21-.218,k),.39,.8,2.17)
    for(const i of [1,2]){
      arch(face(cover,k*i*span,front),.60,.14,2.225,true)
      for(const v of [1.49,1.57])b(k*i*span,v,1.937,1.197,.033,.035,brass)
    }
    for(const [h,w,y,col] of [[.29,.26,.253,stone],[.087,.307,.427,cream],[.094,.243,3.017,cream]]) {
      a(k*(edge-.1),y,-.25,w,h,4.115,col)
      if(y>2)b(k*2.835,y,front-.08,3.945,h,w,col)
    }
    for(const j of both){
      const part=j===1?cover:body
      const z=j===1?1.748:-2.196
      part.box(k*(edge-.068),1.768,z,.217,3.262,.26,trim)
      for (let t=0;t<6;t++) part.box(k*(edge-.068),.656+.405*t,z,.267,.357,.318,cream)
      part.box(k*(edge-.068),3.058,z,.312,.151,.422,cream)
    }
    const x=k*1.5*span
    b(x,1.706,front,.182,2.875,.222,trim)
    b(x,1.716,front+.105,.067,2.58,.056,cream)
    for(const y of [.377,1.364,2.26,2.941])b(x,y,front+.047,.241,.111,.241,cream)
  }
  for(const [w,h,d,y,col] of [[9.779,.13,4.238,3.16,cream],[9.88,.065,4.271,3.245,stone],
    [9.94,.146,4.353,3.343,ivory],[10.011,.103,4.413,3.455,patina]]) b(0,y,-.244,w,h,d,col)
  for (let i=-15;i<=15;i++) if(Math.abs(i)>3) b(i*.302,3.077,front+.07,.13,.092,.122,ivory)

  // Each pair of bays shares a glazed train shed. The six facets of
  // each barrel share their end points with the two fanlights and ribs.
  const high=3.5, reach=1.974
  for(const k of both){
    const x=k*3.044
    b(x,high+.017,-.244,reach*2,.045,4.402,patina)
    const arc=i=>[x-reach*Math.cos(i*pi/6),high+1.236*Math.sin(i*pi/6)]
    for(let i=0;i<6;i++){
      const [u,y]=arc(i),[v,h]=arc(i+1)
      const len=Math.hypot(v-u,h-y),angle=Math.atan2(h-y,v-u)
      const panel=(z,d,t,col)=>b((u+v)/2,(y+h)/2,z,len+.022,t,d,col,0,0,0,angle)
      panel(-.246,4.391,.084,i===2||i===3?'l#57afaf':copper)
      for(const side of both){
        const z=-.246+side*2.17
        cover.tri([x,high,z],[u,y,z],[v,h,z],i%2?'@#337782':'@#295f70')
        panel(z,.149,.143,patina)
        if(side>0){
          panel(z+.077,.05,.062,cream)
          if(i)r(x,high,z+.042,u,y,z+.042,.022,cream,5)
          b((u+v)*.31+x*.38,high*.38+(y+h)*.31,z+.045,len*.64,.05,.042,ribs,0,0,0,angle)
        }
      }
      for(let j=-2;j<=2;j++)panel(j*.71-.246,.044,.121,ribs)
    }
    b(x,high+.048,2.012,3.942,.119,.073,cream)
    c(x,high+.111,2.047,.185,.185,.066,brass,12,pi/2)
    c(x,high+.111,2.082,.131,.131,.034,patina,12,pi/2)
  }
  // Clocks have dark enamel cases, brass bezels and luminous porcelain faces.
  const tz=1.009
  function clock(f) {
    const {disk,line} = f
    const y=5.196
    for(const [radius,offset,col] of [[.804,.046,cream],[.729,.113,iron],
      [.668,.144,brass],[.614,.163,'!#fff1cf']]) disk(0,y,offset,radius,.066,col,32)
    for(let j=0;j<12;j++){
      const x=Math.sin(j*pi/6), h=Math.cos(j*pi/6), inner=j%3?.49:.435
      line(x*inner,y+h*inner,x*.556,y+h*.556,.207,j%3?.017:.028,iron)
    }
    disk(0,y,.251,.067,.036,brick,12)
  }
  b(0,3.233,tz,2.184,6.204,2.1,brick)
  arch(face(cover,0,tz+1.05),.793,.144,2.26,true)
  clock(face(cover,0,tz+1.05))
  for (const k of both) {
    clock(face(cover,k*1.092,tz,k))
    for (const j of both) {
      b(k*1.021,5.19,tz+j*.987,.198,1.874,.198,cream)
      b(k*1.021,6.018,tz+j*.987,.246,.142,.243,ivory)
    }
    b(k*1.025,2.069,2.078,.201,3.862,.231,cream)
    b(k*1.025,.383,2.078,.312,.485,.354,stone)
    b(k*1.025,.654,2.078,.359,.08,.386,ivory)
    // Bronze sconces either side of the vestibule.
    b(k*1.025,1.728,2.218,.102,.337,.102,iron)
    b(k*1.025,1.662,2.314,.144,.218,.144,'!#ffd684')
    c(k*1.025,1.805,2.314,.062,.151,.095,iron,4)
  }
  for (const [y,w,h,col] of [[3.386,2.34,.109,cream],[3.503,2.473,.135,patina],
    [3.641,2.287,.143,cream],[4.181,2.337,.081,ivory],[6.139,2.359,.128,cream],
    [6.241,2.498,.09,ivory],[6.333,2.616,.102,patina]]) b(0,y,tz,w,h,w-.066,col)
  // Verdigris cupola with a flared eave and small illuminated lantern.
  b(0,6.414,tz,2.625,.1,2.565,copper)
  for(const [lo,hi,R,T,tone] of [
    [6.433,6.517,1.466,1.287,patina],[6.516,6.934,1.296,1.062,'l'+copper],
    [6.934,7.19,1.062,.691,'l'+copper],[7.19,7.276,.691,.374,'l'+copper],
    [7.276,7.342,.45,.45,brass],[7.342,7.605,.352,.352,'@#287f80'],
    [7.605,7.664,.475,.389,patina],[7.664,7.881,.389,.105,copper]
  ])c(0,(lo+hi)/2,tz,T,R,hi-lo,tone,12)
  for(let j=0;j<12;j++){
    const a=j*pi/6,point=(rad,h)=>[rad*Math.cos(a),h,tz+rad*Math.sin(a)]
    r(...point(1.303,6.517),...point(1.068,6.934),.021,ribs,5)
    r(...point(1.068,6.934),...point(.697,7.19),.021,ribs,5)
    if(!(j%2))r(...point(.35,7.339),...point(.35,7.614),.033,brass,5)
  }
  c(0,8.114,tz,.02,.032,.54,iron,8)
  ball(0,7.884,tz,.088,.102,.088,brass,7)
  ball(0,8.408,tz,.057,.057,.057,brass,7)
  for (let i=0;i<7;i++)
    b(-.08-i*.149,8.199-.042*Math.sin(i*.91),tz+.066*Math.sin(i*.76),.152,.349-.017*i,.044,i<4?'#f64a36':'#d93632')

  // Entrance nameplate and five iron barrel vaults. Their front frames
  // are open down to the platforms, so the data stays visible in line.
  b(0,2.213,2.247,2.056,.51,.136,brass)
  b(0,2.213,2.325,1.977,.437,.045,iron)
  s(0,2.213,2.364,1.852,.386,'ДЕПО',ivory,iron)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*span
    b(x,.517,2.723,.06,1.034,.06,frame)
    b(x,.108,2.723,.103,.216,.103,patina)
    b(x,.773,2.723,.091,.083,.091,brass)
    b(x,.993,2.238,.062,.084,1.04,frame)
    for(const k of both)if(i>0&&i<5 || k===1&&i===0 || k===-1&&i===5)
      r(x,.706,2.723,x+k*.338,1.054,2.723,.026,frame,5)
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*span
    const top=j=>1.045+.349*(1-(j/4)**2)
    for(let j=-4;j<4;j++){
      const y=(top(j)+top(j+1))/2,ang=Math.atan2(top(j+1)-top(j),span/8)
      const w=span/(8*Math.cos(ang))+.008
      const u=x+span*(j+.5)/8
      b(u,y,2.334,w,.037,1.093,'@#8acea9',0,0,0,ang)
      for(const z of [2.222,2.872])b(u,y,z,w+.008,.071,.042,patina,0,0,0,ang)
      if(j%2===0)b(x+span*j/8,top(j)+.012,2.334,.043,.061,1.093,ribs)
    }
    b(x,1.006,2.732,span,.055,.088,iron)
    for(const k of both)b(x+k*.332,1.191,2.758,.035,.301,.032,iron)
    b(x,1.069,2.789,1.206,.321,.063,colours[i])
    b(x,1.069,2.822,1.124,.269,.036,iron)
    s(x,1.069,2.85,1.072,.216,bayName(i),'#ffcc66',iron)
  }

  // Cutaway: tiled floor, oak seating and a five-line departure hall.
  for(let i=-6;i<=6;i++) a(i*.704,.151,-.175,.012,.006,3.806,stone)
  for(let i=-2;i<=2;i++) a(0,.151,i*.704,9.238,.006,.012,stone)
  a(0,.164,.287,1.408,.023,2.901,'#b84536')
  a(0,.177,.287,1.268,.014,2.866,brass)
  a(0,.187,.287,1.208,.011,2.791,'#c64e39')
  for (let i=0;i<5;i++) a(0,.194,-.753+i*.583,.168,.01,.168,'#eb9d56',0,pi/4)
  for (const k of both) {
    a(k*4.593,.616,-.196,.066,.963,3.779,frame)
    a(k*4.566,1.124,-.196,.119,.063,3.779,walnut)
    // Brass wall lights and their opal globes.
    for(const j of both) {
      a(k*4.548,2.19,j*1.27,.158,.335,.137,brass)
      body.rod(k*4.531,2.09,j*1.27,k*4.261,2.09,j*1.27,.048,iron)
      body.cyl(k*4.261,2.133,j*1.27,.114,.079,.101,brass,10)
      body.ball(k*4.261,2.284,j*1.27,.14,.161,.14,'!#fff2bf')
    }
    for(const j of [-.62,.69]) {
      const x=k*2.412
      for(const side of both) a(x+side*.69,.308,j,.102,.311,.496,iron)
      for(let i=-1;i<=1;i++) a(x,.473,j+i*.161,1.85,.09,.143,wood)
      a(x,.69,j-.21,1.85,.362,.091,wood)
      a(x,.894,j-.21,1.916,.064,.129,walnut)
    }
    a(k*3.063,1.661,-2.063,1.116,2.103,.153,cream)
    a(k*3.063,1.684,-1.967,.911,1.704,.05,glass)
    a(k*3.063,1.684,-1.921,.055,1.704,.044,frame)
    a(k*3.063,1.784,-1.921,.971,.064,.044,frame)
    a(k*3.063,.841,-1.817,1.244,.118,.426,walnut)
    label(k*3.063,2.74,-1.932,1.061,.299,'КАССА',cream,frame)
  }
  a(0,2.10,-2.021,3.442,1.953,.207,brass)
  a(0,2.10,-1.889,3.347,1.856,.114,iron)
  label(0,2.83,-1.807,2.45,.312,'РАСПИСАНИЕ',cream,iron)
  for(let i=0;i<5;i++) {
    const y=2.515-.271*i
    a(-1.426,y,-1.802,.13,.137,.061,colours[i])
    label(-.841,y,-1.812,.619,.216,'0'+(i+1),cream,iron)
    label(.665,y,-1.812,1.125,.226,bayName(i),'#ffcc66',iron)
  }
  a(0,.644,-1.624,3.387,.947,.581,frame)
  a(0,1.116,-1.621,3.511,.092,.716,wood)
  for(const k of both) {
    a(k*.951,.433,1.445,.422,.536,.242,k===1?'#d8654d':'#3c8aaa',.051)
    a(k*.951,.732,1.445,.19,.105,.084,walnut)
    for(const j of both) {
      a(k*.951+j*.106,.433,1.445,.044,.544,.254,walnut,.011)
      a(k*.951+j*.106,.541,1.579,.059,.056,.018,brass)
    }
    // Clipped trees flank the doors.
    body.cyl(k*3.978,.361,1.58,.241,.178,.429,brick,12)
    body.cyl(k*3.978,.539,1.58,.267,.267,.092,sandstone,12)
    body.cyl(k*3.978,.593,1.58,.208,.208,.017,walnut,12)
    body.cyl(k*3.978,.752,1.58,.051,.061,.343,wood,9)
    body.ball(k*3.978,1.084,1.58,.309,.336,.309,'#398553',9)
    body.ball(k*3.978,1.415,1.58,.194,.242,.194,'#76a947',9)
  }
}

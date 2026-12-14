import {canopy} from './canopy.js'
// Mouth centres and clear radii, also used by the plume animation.
export const towers=[[-20.19,8.3,-28.98,1.475],[-15.45,6.6,-29.47,1.174]]

export function plant(g){
  const {box:b,cyl:c,tube,ball,rod,sign}=g
  const milk='#f5efdc',ivory='#fff5d6',stone='#b0bfc0',slate='#527580',ink='#244859'
  const blue='#347a90',aqua='#40b4ae',gold='#ffc13f',red='#f06952',glass='@#4194af'
  const pi=Math.PI, sin=Math.sin,cos=Math.cos

  // Two continuous shells, pinched a little below the upper third.
  for(const [x,h,z,mouth] of towers){
    const r=mouth*1.11
    const wall=(a,d,rb,rt,col,inward=false)=>tube(x,h*(a+d)/2,z,r*rt,r*rb,h*(d-a),col,28,inward)
    const radius=t=>Math.hypot(.786,(t-.68)*(t<.68?2.35:1.93))
    let prev=.112
    for(const t of [.24,.36,.46,.55,.624,.68,.742,.795,.842,.885,.937,.98]){
      wall(prev,t,radius(prev),radius(t),t===.842||t===.937?red:milk)
      prev=t
    }
    // Turn the lip in on itself. Recess the dark floor well below the opening.
    wall(.98,.986,radius(.98),1.025,stone)
    wall(.986,.998,1.025,1.025,ivory)
    wall(.998,1,1.025,mouth/r,ivory)
    wall(.93,1,.823,mouth/r,slate,true)
    wall(.78,.93,.721,.823,ink,true)
    c(x,.777*h,z,.722*r,.722*r,.006*h,'#132e40',28)
    c(x,.014*h,z,1.735*r,1.735*r,.028*h,slate,28)
    c(x,.031*h,z,1.715*r,1.715*r,.012*h,ivory,28)
    c(x,.079*h,z,1.29*r,1.452*r,.087*h,ink,24)
    c(x,.111*h,z,1.575*r,1.588*r,.019*h,stone,28)
    for(let j=0;j<14;j++){
      const a=j*pi/7
      for(const k of [-1,1])rod(x+1.639*r*cos(a),.033*h,z+1.639*r*sin(a),
        x+1.544*r*cos(a+k*.204),.11*h,z+1.544*r*sin(a+k*.204),.043*r,milk,5)
    }
    for(let i=0;i<4;i++){
      const a=i*pi/2
      c(x+r*1.024*cos(a),h-.055,z+r*1.024*sin(a),.051,.058,.079,'!#fc6557',7)
    }
  }

  // Turbine hall with a stepped sawtooth roof.
  const L=-26.18
  b(L,.11,-29.182,5.452,.22,4.715,slate)
  b(L,1.355,-29.182,5.26,2.513,4.556,'#f2ba7a')
  b(L,2.092,-26.866,5.078,.717,.076,glass)
  b(L,2.608,-29.177,5.446,.174,4.723,ivory)
  b(L,1.614,-26.792,5.391,.146,.31,ivory)
  for(let j=-3;j<=3;j++)b(L+j*.807,2.068,-26.792,.069,.843,.12,milk)
  for(let j=-1;j<=1;j++){
    const z=-29.17+j*1.481
    b(L,2.915,z,5.063,.548,1.251,slate)
    b(L,3.075,z+.636,4.879,.693,.046,glass)
    b(L,3.228,z,5.314,.143,1.605,blue,0,-.338)
    b(L,3.489,z+.758,5.34,.111,.115,aqua)
    for(let k=-2;k<=2;k++)b(L+k*.931,3.036,z+.687,.064,.756,.074,ivory)
    b(-23.503,1.607,z,.119,1.676,1.087,ink)
    for(let k=0;k<5;k++)b(-23.421,1.006+k*.297,z,.065,.106,.988,stone)
  }
  b(L-.529,.737,-26.884,1.607,1.338,.156,ink)
  for(const k of [-1,1])b(L-.529+k*.372,.737,-26.777,.674,1.194,.087,glass)
  b(L-.529,.094,-25.593,1.947,.177,2.712,ivory)
  b(L-.529,1.46,-26.629,2.275,.226,.636,red)
  sign(L-.529,2.086,-26.689,2.91,.653,'ЭНЕРГИЯ',ivory,ink)

  // Water mains with return lines, flanged joints and visible bends.
  for(let i=0;i<2;i++){
    const y=.578+i*.443,z=-25.458-i*.12,col=i?gold:aqua
    const x1=-24.867+i*.414,x2=-14.537-i*.418
    rod(x1+.29,y,z,x2-.29,y,z,.176,col,10)
    for(const [x,s] of [[x1,1],[x2,-1]]){
      rod(x,y,-27.42,x,y,z-.29,.176,col,10)
      rod(x,y,z-.29,x+.29*s,y,z,.176,col,10)
      for(const j of [0,1])ball(x+j*.29*s,y,z-(1-j)*.29,.177,.177,.177,col,6)
      c(x,y,-26.291,.227,.227,.148,slate,10,pi/2)
    }
    for(let j=-2;j<=2;j++){
      const x=-19.58+j*2.014
      c(x,y,z,.21,.21,.16,i?red:slate,10,0,0,pi/2)
      if(!i)b(x,.48,z,.167,.96,.262,slate)
    }
  }

  // The data centre now sits behind the departure hall.
  const back=fn=>(x,y,z,...rest)=>fn(x-1.9,y,z-11.35,...rest)
  dataCentre(back(b),back(c),back(sign))
  function dataCentre(b,c,sign){
    // Data centre, horizontal strips of glazing and a pixel mosaic service core.
    const X=-6.641,Z=-29.33
    b(X,.113,Z,7.682,.226,4.782,slate)
    b(X,2.05,Z,7.437,3.864,4.546,milk)
    for(let i=0;i<3;i++){
      const y=.936+i*1.254
      b(X,y,Z,7.526,.854,4.642,ink)
      b(X,y,Z,7.564,.669,4.679,glass)
      for(let j=-5;j<=5;j++)b(X+j*.684,y,-26.954,.073,.773,.109,ink)
      for(let j=-3;j<=3;j++)b(-2.837,y,Z+j*.663,.099,.756,.084,ink)
      b(X,y+.552,Z,7.715,.287,4.818,ivory)
      b(X,y+.388,Z,7.657,.072,4.76,aqua)
    }
    b(X,4.018,Z,7.39,.123,4.455,slate)
    b(-4.217,2.289,-27.28,1.801,4.355,1.246,blue)
    b(-4.223,4.521,-27.28,1.902,.152,1.342,gold)
    for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      const code=[7,5,2,6,7][j]
      b(-4.724+k*.514,1.828+j*.51,-26.599,.388,.388,.165,
        code>>k&1?['!#71e4ce',aqua,'!#ffe187'][k]:'#20566b')
    }
    b(-6.726,.89,-26.868,2.653,1.651,.514,ink)
    for(const s of [-1,1])b(-6.726+s*.526,.839,-26.586,.983,1.366,.085,glass)
    b(-6.726,1.621,-26.339,3.046,.216,1.14,gold)
    b(-6.726,.084,-25.467,3.125,.16,2.492,milk)
    sign(-6.726,2.375,-26.84,2.89,.826,'ЦОД 01',milk,ink)
    // Rooftop cooling fans and solar array.
    for(let j=0;j<3;j++){
      const x=-9.02+j*1.472
      b(x,4.302,-30.239,1.352,.492,1.546,stone)
      c(x,4.582,-30.239,.589,.589,.126,milk,16)
      c(x,4.65,-30.239,.516,.516,.05,ink,16)
      for(let k=0;k<3;k++)b(x,4.678,-30.239,.955,.041,.089,slate,0,0,k*pi/3)
      c(x,4.701,-30.239,.133,.133,.07,gold,8)
    }
    for(let i=0;i<6;i++){
      const x=-9.518+i*.763
      b(x,4.32,-28.241,.719,.14,1.417,'#235874',0,.249)
      for(const z of [-.366,0,.366])b(x,4.391-z*.25,-28.236+z,.715,.022,.035,'#73bed0',0,.249)
    }
    b(-3.996,4.414,-30.257,1.463,.701,1.763,ivory)
    b(-3.996,4.763,-30.257,1.558,.154,1.879,blue)
    for(let i=0;i<2;i++){
      const x=-4.315+.633*i,h=1.181-i*.4
      c(x,4.831+h/2,-30.287,.033,.064,h,slate,7)
      c(x,4.831+h,-30.287,.074,.074,.142,'!#ff6749',7)
      for(let k=0;k<3;k++)b(x,4.191+.171*k,-29.35,.527,.077,.076,slate)
    }
  }
  // Green buffer along the promenade, with breaks for both entrances.
  for(const [x,z,h] of [[-28.575,-25.652,2.778],[-23.315,-30.754,2.337],[-22.826,-26.697,2.018],
    [-17.419,-31.752,2.675],[-13.544,-26.93,2.648]]){
    canopy(g,x,z,h,1,x< -20?2:1)
  }
  for(const [x,w] of [[-28.514,1.47],[-22.455,4.257],[-18.34,2.919]]){
    b(x,.138,-24.647,w,.27,.662,'#bd8055')
    b(x,.297,-24.647,w+.082,.136,.751,ivory)
    b(x,.522,-24.647,w-.051,.431,.658,'#72aa49',.176)
  }
  b(-14.36,1.167,-24.65,2.102,.803,.13,blue)
  for(const s of [-1,1])b(-14.36+s*.731,.493,-24.65,.111,.837,.109,ink)
  sign(-14.36,1.176,-24.563,2.031,.685,'14KB',ivory,blue)
}

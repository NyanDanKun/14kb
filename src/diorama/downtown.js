import {canopy} from './canopy.js'
// North bank. The staggered glazing uses only flat colours and short strips
// of lit glass. No transparent faces or extra reflection pass.
export function downtown(g) {
  const {box:b,cyl:c,ball:s,roof,sign}=g
  const pale='#fff0d2',rock='#e7c79e',navy='#224353',azure='#5176ae'
  const silver='#e5e4dc',cobalt='#29578d',mist='#c7e9ef',metal='#799ca8'
  const both=[-1,1]
  function plinth(x,z,w,d,col=rock) {
    b(x,.182,z,w,.364,d,col)
    b(x,.82,z,w-.34,1.03,d-.34,navy)
    b(x,1.388,z,w,.194,d,pale)
    for(let k=-2;k<=2;k++) {
      b(x+k*w*.18,.835,z+d*.5-.126,.104,1.04,.165,col)
      if(k!==2)b(x+(k+.5)*w*.18,.796,z+d*.5-.158,w*.14,.735,.037,k%2?'@#5eafb4':'#678ab9')
    }
    for(const k of both)b(x+w*.5-.156,.828,z+k*d*.231,.074,.751,d*.333,'@#5176ae')
  }
  // A small recessed lobby and drop-off canopy facing the promenade.
  function entry(x,z,color) {
    b(x,.144,z,2.01,.288,.54,rock)
    b(x,.061,z+.31,2.26,.122,.372,pale)
    b(x,.807,z,1.338,1.069,.167,navy)
    for(const k of both){
      b(x+k*.307,.802,z+.084,.527,.91,.033,'@#d1dde5')
      b(x+k*.851,.679,z+.318,.061,1.034,.067,navy)
    }
    b(x,1.238,z+.137,2.012,.115,.703,color)
  }
  // Shifting the bright pane half a bay on each floor creates one contiguous
  // diagonal sky reflection, even when the whole building is only 30px wide.
  function ribbon(x,z,width,depth,y,count,rise,light,dark,trim,phase=0) {
    const top=y+count*rise
    b(x,y+count*rise*.5,z,width,count*rise,depth,dark)
    const f=z+depth*.5
    for(let i=0;i<count;i++){
      const Y=y+(i+.5)*rise
      const u=(i+phase)%7
      b(x,Y-rise*.417,z,width+.088,rise*.164,depth+.091,trim)
      b(x+width*(u-3)*.107,Y+.04,f,width*.326,rise*.802,.024,light)
      if((i+phase)%3===1)b(x+width*(u<3?.276:-.276),Y+.049,f+.006,width*.289,rise*.619,.029,'@'+dark)
      b(x+width*.5,Y+.038,z+depth*((i+phase)%3-1)*.256,.029,rise*.76,depth*.324,(i+phase)%4===1?'@'+light:light)
    }
    b(x,top,z,width+.134,.133,depth+.128,trim)
    return top
  }
  // Behind the hall, preserve the wider drum as a roofline accent.
  const dx=8.617,dz=-40.061
  plinth(dx,dz,5.952,6.49)
  entry(dx,dz+3.27,azure)
  c(dx,5.875,dz,1.767,1.767,8.858,'#3a5c94',20)
  for(let i=0;i<13;i++){
    const y=1.494+.67*i
    c(dx,y,dz,1.886,1.886,.093,i%3===0?pale:mist,20)
    for(let j=-2;j<=3;j++){
      const t=(j+.5)*Math.PI*.1
      const col=Math.abs((i%6-2.5)*.207-t)<.315?'#b8e0ee':(i+2*j+8)%5===0?'@#3a5c94':'#84b0d4'
      b(dx+1.756*Math.sin(t),y+.332,dz+1.756*Math.cos(t),.529,.544,.034,col,0,0,t)
    }
  }
  c(dx,10.218,dz,1.81,1.81,.219,navy,20)
  c(dx,10.372,dz,1.935,1.935,.13,pale,20)
  c(dx,10.469,dz,1.696,1.696,.096,'#7f9d54',20)
  c(dx+.39,10.784,dz-.13,.834,.834,.694,'#29578d',14)
  c(dx+.39,11.146,dz-.13,.899,.899,.09,mist,14)
  plinth(.67,-40.16,6.28,6.79)
  entry(.67,-36.75,silver)
  ribbon(.67,-40.31,5.76,5.392,1.464,5,.659,'#659bc1','#345794',pale)
  ribbon(1.05,-40.53,4.057,4.821,4.762,3,.683,'#d1dde5','#678ab9',pale)
  b(2.01,7.082,-40.58,1.256,.598,1.286,rock)

  // Small office spire next to the clock. Keep the gold for the ranking tower.
  const tx=15.389,tz=-30.095
  plinth(tx,-28.993,4.603,6.738)
  entry(tx,-25.611,silver)
  let bottom=1.478
  for(const [w,d,n] of [[4.276,3.957,8],[3.336,3.228,4],[2.378,2.481,3]]) {
    const h=ribbon(tx,tz,w,d,bottom,n,.657,'#98bbdd','#678ab9','#345794',n)
    for(const k of both) {
      for(let j=0;j<2;j++){
        const x=tx+k*(w*.5-.093-j*.219)
        b(x,(h+bottom)/2,tz+d*.5,.134,h-bottom+.198,.247,j===0?pale:silver)
      }
      b(tx+w*.5,(h+bottom)/2,tz+k*(d*.5-.099),.123,h-bottom+.191,.198,pale)
    }
    b(tx,h+.078,tz,w+.126,.136,d+.15,rock)
    bottom=h+.109
  }
  b(tx,6.706,tz+1.667,.302,10.66,1.021,silver)
  b(tx,6.726,tz+2.171,.124,10.732,.067,pale)
  b(tx,11.74,tz,1.243,.778,1.23,'@#345794')
  roof(tx,12.083,tz,1.789,1.789,.882,.751,.751,silver)
  c(tx,13.618,tz,.038,.166,1.393,navy,8)
  c(tx,14.324,tz,.075,.075,.162,'!#d3dce2',7)
  b(tx,2.004,-26.922,3.592,1.029,2.387,navy)
  b(tx,2.597,-26.92,3.694,.165,2.448,pale)
  sign(tx,2.032,-25.703,2.613,.633,'14 KB',pale,navy)

  // A blue stair of three interlocking volumes.
  plinth(19.979,-28.533,4.095,5.418,cobalt)
  for(let i=0;i<3;i++){
    const x=18.78+1.185*i,z=-28.67-.287*i
    const h=ribbon(x,z,1.146,3.924,1.467,6+i*2,.673,'#d8e8ef','#3a5c94',cobalt,i)
    b(x-.511,(h+1.397)*.5,z+.018,.158,h-1.183,4.097,'#e5e4dc')
    b(x,h+.108,z,1.248,.137,4.142,silver)
    b(x,h+.218,z,.95,.091,3.612,'#79934d')
  }
  b(19.801,1.497,-25.834,3.73,.25,.463,silver)

  // Blue curtain wall. Vertical fins reach a sloping white roofline.
  const ax=24.429,az=-30.174
  plinth(24.458,-29.466,4.58,5.815)
  ribbon(ax,az,3.954,3.683,1.473,11,.702,'#abcedb','#5176ae','#abcedb',1)
  const slope=-.589
  for(let i=-4;i<=4;i++) {
    const x=.437*i, h=10.476+x*slope
    b(ax+x,(h+9.121)/2,az,.445,h-9.121,3.678,i<-2?'#a6cfe1':'#d8e8ef')
    b(ax+x-.181,(h+1.303)/2,az+1.868,.054,h-1.362,.104,i%2===0?pale:mist)
  }
  b(ax,10.613,az,4.764,.255,3.886,mist,0,0,0,Math.atan(slope))
  for(let i=0;i<4;i++)b(ax-.89,11.28,az-1.275+.856*i,1.883,.054,.753,'#29578d',0,0,0,Math.atan(slope))
  b(ax+1.871,5.416,az,.244,8.128,3.887,pale)

  // A dark, low pavilion at the end of the quay, facing a pocket garden.
  plinth(27.99,-27.876,2.719,5.429)
  ribbon(27.907,-28.248,2.541,3.85,1.469,5,.641,'#98bbdd','#29578d',pale)
  b(28.546,3.157,-26.216,.617,3.627,.273,silver)
  b(27.749,4.94,-28.65,1.578,.541,1.651,azure)
  b(27.749,5.242,-28.65,1.701,.119,1.761,pale)

  // Planters, avenue lamps, benches and public steps along the water.
  function tree(x,z,h,i) {
    c(x,.147,z,.447,.386,.271,rock,8)
    canopy(g,x,z,h,i%2,i%3?1:3,.91)
  }
  function bed(x,y,z,w) {
    b(x,y+.124,z,w,.245,.424,pale)
    for(let i=0;i<5;i++)s(x+w*(i-2)*.18,y+.322,z,.26,i%2?.208:.262,.244,i%2?'#609639':'#3a8556',6)
  }
  b(21.307,.022,-23.798,16.02,.042,.218,pale)
  for(let i=13;i<29;i++)b(i+.638,.012,-24.636,.024,.023,1.389,'#bba886')
  for(const x of [13.794,19.938,25.172,28.349]) {
    c(x,.931,-24.187,.037,.066,1.852,navy,6)
    c(x,1.854,-24.187,.124,.094,.351,'!#ffdf8f',6)
    c(x,2.068,-24.187,.052,.176,.115,azure,6)
  }
  for(const x of [16.314,18.319,22.589,27.104]){
    b(x,.221,-24.972,1.194,.441,.554,rock)
    b(x,.445,-24.972,1.268,.099,.604,cobalt)
    b(x,.599,-25.18,1.248,.231,.128,'#bd773d')
  }
  const xs=[13.278,17.447,20.901,22.845,25.826,28.679]
  xs.forEach((x,i)=>tree(x,-24.941-(i%3)*.208,1.926+(i%4)*.339,i))
  bed(15.03,2.682,-26.577,2.938)
  bed(22.967,1.474,-26.977,1.629)
  bed(22.049,0,-25.194,1.209)
  for(const k of both)b(15.081+k*1.536,2.807,-27.31,.317,.276,1.076,azure)
  for(let i=0;i<3;i++){
    b(23.985,.074+i*.131,-25.901-i*.173,3.478-i*.343,.148,1.24-i*.265,rock)
  }
  c(24.087,.462,-26.252,.607,.705,.17,pale,12)
  c(24.087,.569,-26.252,.53,.53,.061,'#5176ae',12)
  c(24.087,.79,-26.252,.033,.113,.479,mist,7)
}

// Red-roofed corner post office, with an espresso counter tucked into the arcade.
export function post(g){
  const {box:b,ball,cyl:c,sign,rod:r,roof}=g
  const both=[-1,1], half=Math.PI/2
  const butter='#ffe3ac', terra='#b93322', rust='#973426', poppy='#ea442a'
  const cream='#ffe6bb', milk='#fff5d8', stone='#c7a28a', blue='#1c4f57'
  const green='#267972', ink='#263747', oak='#a45b35', gold='#ffba39'
  const glass='@#3b6476', plum='#852e35', slate='#423542'
  b(0,1.89,0,4.04,3.78,3.26,butter)
  for(const [y,h,w,d,col] of [
    [.11,.22,4.28,3.47,stone],[.26,.08,4.18,3.4,cream],
    [1.856,.16,4.14,3.34,terra],[1.965,.093,4.32,3.49,cream],
    [3.626,.077,4.19,3.39,cream],[3.715,.12,4.26,3.48,milk],
    [3.795,.08,4.44,3.64,rust]
  ]) b(0,y,0,w,h,d,col)
  for(const i of both)for(const j of both){
    // Alternating corner stones give a sense of scale even at street distance.
    for(let k=0;k<12;k++){
      const h=k%2?.193:.268
      b(i*1.933,.41+k*.278,j*1.536,h,.239,h,k%2?cream:'#efb28b')
    }
    r(i*2.084,.13,j*1.652,i*2.084,3.75,j*1.652,.031,rust)
  }
  for(let i=1;i<=55;i++){
    const u=((i*47)%79)/79-.5,y=.36+.146*((i*29)%23)
    const col=i%3?'#e8aa68':'#f4c67d'
    b(u*3.64,y,1.633,.215,.091,.014,col)
    b(2.023,y,-u*2.99,.014,.091,.199,col)
  }

  // Upper sash windows and the wraparound shopfront.
  function windowAt(side,u,upper){
    const y=upper?2.825:1.011, w=upper?.679:.908, h=upper?.91:1.095
    const q=(x,v,z,W,H,D,col)=>side?b(2.02+z,v,-u-x,D,H,W,col):b(u+x,v,1.63+z,W,H,D,col)
    q(0,y,.027,w+.132,h+.124,.065,cream)
    q(0,y,.066,w,h,.049,blue)
    q(0,y,.092,w-.085,h-.085,.02,glass)
    q(0,y,.11,.046,h,.024,cream)
    q(0,y+.173,.11,w,.042,.024,cream)
    q(0,y-h/2-.042,.098,w+.196,.09,.205,milk)
    if(!upper)return
    q(0,3.354,.085,w+.229,.093,.166,milk)
    for(const s of both){
      const x=s*(w/2+.129)
      q(x,y,.064,.138,h,.071,green)
      for(const dy of [-.318,0,.318])q(x,y+dy,.102,.145,.052,.022,blue)
    }
    if(side)return
    b(u,2.328,1.848,.759,.147,.232,terra)
    b(u,2.405,1.848,.792,.055,.254,rust)
    for(let i=0;i<5;i++){
      const x=u+(i-2)*.146,d=1.884+(i%2)*.043
      ball(x,2.47,d,.125,.087,.106,i%2?'#4e8443':'#76a84e',6)
      ball(x+.018,2.53+(i%2)*.035,d+.057,.069,.069,.066,[poppy,gold,milk,'#ff6591',poppy][i],6)
    }
  }
  for(const x of [-1.235,0,1.235])windowAt(false,x,true)
  for(const z of [-.741,.741]){
    windowAt(true,z,true)
    windowAt(true,z,false)
  }
  for(const x of [.085,1.225])windowAt(false,x,false)

  // Arched post office entrance and brass-lettered sign.
  const door=-1.21
  for(const [z,w,col] of [[1.692,.506,cream],[1.754,.414,blue],[1.791,.344,glass]]){
    b(door,.65,z,2*w,1.092,.067,col)
    c(door,1.196,z+.006,w,w,.067,col,18,half)
  }
  b(door,.136,1.81,1.044,.243,.371,cream)
  b(door,.064,1.987,1.204,.128,.293,stone)
  b(door,.39,1.844,.728,.269,.072,green)
  b(door,.943,1.843,.054,1.18,.045,blue)
  b(door,1.19,1.846,.793,.062,.056,blue)
  for(const s of both){
    b(door+s*.074,.704,1.885,.034,.178,.042,gold)
    r(door,1.19,1.844,door+s*.233,1.427,1.844,.017,blue)
  }
  b(door,2.604,1.967,1.549,.375,.219,gold,.043)
  sign(door,2.608,2.081,1.453,.316,'ПОЧТА',milk,plum)
  // Gilded envelope plaque on the side facing the station.
  b(2.107,1.871,0,.082,.419,.815,plum)
  b(2.16,1.871,0,.055,.319,.594,gold)
  for(const s of both){
    r(2.194,1.838,0,2.194,2.006,s*.277,.016,rust)
    r(2.194,1.871,s*.074,2.194,1.73,s*.272,.013,rust)
  }

  // Red enamel mail box, its little canopy and the posting slot.
  c(-.175,.22,2.31,.056,.079,.44,ink,10)
  b(-.175,.595,2.31,.357,.513,.331,poppy,.058)
  b(-.175,.856,2.31,.394,.079,.376,plum,.039)
  b(-.175,.702,2.483,.24,.045,.019,ink)
  b(-.175,.543,2.482,.175,.123,.02,milk)
  // Fabric stripes and a scalloped valance thrown over the espresso counter.
  for(let i=0;i<11;i++){
    const x=.667+(i-5)*.218,col=i%2?milk:poppy
    b(x,1.586,1.914,.218,.072,.618,col,0,.416)
    b(x,1.389,2.183,.218,.172,.071,col)
    c(x,1.323,2.184,.106,.106,.07,col,10,half)
  }
  b(.655,.706,1.869,2.138,.099,.361,oak)
  for(const s of both){
    const x=.64+s*.648
    c(x,.056,2.589,.131,.174,.063,ink,10)
    c(x,.278,2.589,.029,.038,.444,ink,8)
    c(x,.509,2.589,.274,.274,.06,cream,16)
    for(const k of both){
      const X=x+.367*k,Z=2.589+.098*k
      c(X,.169,Z,.057,.093,.296,blue,7)
      c(X,.317,Z,.138,.133,.059,oak,10)
      b(X+.104*k,.438,Z,.06,.241,.222,green)
      c(x+.136*k,.597,2.599,.057,.047,.096,milk,9)
      c(x+.136*k,.645,2.599,.04,.04,.008,oak,8)
    }
  }
  c(1.288,.764,2.589,.018,.021,1.528,oak,8)
  c(1.288,1.275,2.589,.069,.492,.23,'#ffae33',10)
  c(1.288,1.15,2.589,.486,.48,.077,milk,10)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    r(1.288,1.428,2.589,1.288+.488*Math.cos(a),1.167,2.589+.488*Math.sin(a),.012,milk,5)
  }

  // Eight overlapping courses, with dark seams along the fall of the roof.
  const tile=['#ea442a','#f95237','#b93322','#ea442a']
  for(let i=0;i<8;i++){
    const w=4.49-i*.308,d=3.684-i*.444
    roof(0,3.813+i*.126,0,w,d,.148,w-.322,d-.458,tile[i%4])
  }
  for(const s of both){
    for(const k of both)r(k*2.207,3.858,s*1.808,k*1.011,4.845,s*.062,.049,'#ffa06b')
    for(let j=-5;j<=5;j++)r(j*.192,3.822,s*1.826,j*.192,4.834,s*.058,.016,'#b93322',5)
  }
  b(0,4.849,0,2.175,.117,.218,rust,.053)
  // Chimney and a tiny round attic window.
  {
    const x=-1.431
    b(x,4.556,-.618,.421,.967,.393,terra)
    b(x,5.024,-.618,.507,.118,.485,cream)
    c(x,5.173,-.618,.152,.141,.218,rust,10)
    c(x,5.285,-.618,.104,.106,.016,slate,10)
  }
  b(0,4.273,1.083,.681,.576,.391,butter)
  roof(0,4.537,1.104,.806,.621,.276,.065,.473,rust)
  c(0,4.382,1.281,.234,.234,.073,cream,16,half)
  c(0,4.382,1.321,.178,.178,.038,glass,16,half)
  b(0,4.382,1.345,.333,.032,.03,cream)
  b(0,4.382,1.345,.033,.346,.029,cream)
  // Corner turret and a letter on each street-facing side. Both stay
  // legible from the school and from the right-hand approach to the square.
  const x=1.294,z=1.049
  const ring=(y,h,R,T,col)=>c(x,y+h/2,z,T,R,h,col,8,0,half/4)
  ring(3.79,1.474,.781,.781,butter)
  ring(4.311,.114,.869,.869,rust)
  ring(4.425,.07,.845,.845,milk)
  for(const side of [0,1]){
    const at=(u,y,d)=>side?[x+d,y,z-u]:[x+u,y,z+d]
    b(...at(0,4.826,.746),.604,.427,.062,rust,0,0,side*half)
    b(...at(0,4.826,.789),.522,.343,.044,'l'+milk,0,0,side*half)
    for(const k of both)r(...at(0,4.788,.819),...at(k*.251,4.966,.819),.021,terra,5)
  }
  ring(5.163,.097,.892,.892,milk)
  ring(5.26,.108,.989,.782,rust)
  ring(5.368,.459,.782,.394,'l'+poppy)
  ring(5.827,.735,.394,.058,'l'+terra)
  ball(x,6.58,z,.113,.14,.113,gold,8)
}

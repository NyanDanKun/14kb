import {projectPoint} from './ride.js'
// Harbour works. The facade and open hall share the same footprint.
// Render the quayside crane, container yard and stack in both views.
const ink='#162b44',blue='#293d52',glass='@#39667c',gold='#ff900c',ivory='#ffe6b6'
const shade='#9f3d1c',brick='#db5a23',brickLight='#f48136',light='!#ffe084'
const pi=Math.PI,both=[-1,1]
function cargo(b,x,y,z,col){
  b(x,y+.775,z,3.165,1.52,1.643,col)
  for(let s of both){
    b(x,y+.77,z+s*.826,3.18,1.181,.053,'#354052')
    for(let i=-5;i<=5;i++)b(x+i*.283,y+.77,z+s*.866,.249,1.191,.095,col)
    for(let k of both)b(x+s*1.594,y+.77,z+k*.53,.059,1.479,.05,ivory)
  }
}
// One rigid boom, a pair of telescoping cables and a shared freight case.
// Reuse the vertical scale channel of the pixel displays for both cables.
function lift(model){
  const arm=model(),load=model(),lines=model()
  const {box:b,rod:r}=arm,x=0,z=0
  b(x+1,7.57,z,3.757,1.826,2.347,brick)
  b(x+1,8.392,z,3.876,.214,2.43,ink)
  b(x-.816,7.773,z,1.25,1.506,2.09,gold)
  b(x-.816,7.939,z,1.27,.884,2.11,glass)
  for(let s of both){
    const Z=z+.828*s
    r(x-1.1,7.24,Z,x-8.42,10.59,Z,.15,'l'+gold)
    r(x-1.12,8.76,Z,x-8.42,10.59,Z,.15,'l'+gold)
    r(x-.16,8.45,Z,x+1.44,11.96,Z,.146,gold)
    r(x+2.61,8.46,Z,x+1.44,11.96,Z,.138,gold)
    r(x-8.42,10.59,Z,x+1.44,11.96,Z,.049,ink)
    for(let i=0;i<5;i++){
      const u=i/5,v=(i+1)/5
      const p=k=>[x-1.12-7.29*k,7.274+3.311*k,Z]
      r(...p(u),x-1.12-7.29*(u+.1),8.76+1.83*(u+.1),Z,.075,gold)
      r(...p(v),x-1.12-7.29*(u+.1),8.76+1.83*(u+.1),Z,.075,gold)
    }
  }
  b(x-8.42,10.61,z,.431,.445,2.146,ink)
  for(const s of both)lines.box(0,-.5,.828*s,.093,1,.093,'*'+ink)
  load.box(0,1.642,0,2.84,.252,1.958,gold)
  cargo(load.box,0,0,0,brick)
  return [arm.ready(),load.ready(),lines.ready()]
}
export function portLift({crane:[boom,load,cables]},t){
  // Raise first, slew high over the avenue, then lower onto the marked bay.
  const u=Math.abs((t+12.4)%30-15)
  const ramp=v=>.5-.5*Math.cos(pi*Math.min(1,Math.max(0,v)))
  const y=.03+5.84*ramp((Math.min(u,15-u)-.65)/2.82),a=pi*ramp((u-3.29)/8.42)
  const x=-86.18,z=-40.84,X=x-8.42*Math.cos(a),Z=z+8.42*Math.sin(a)
  return [[boom,x,0,z,a],[load,X,y,Z,a],[cables,X,10.59,Z,a,0,0,10.59-1.642-y]]
}
function yard({box:b,cyl:c,rod:r}){
  b(0,-.09,9.35,24.8,.18,9.5,'#b9ac9b')
  b(0,.015,13.87,24.76,.04,.42,ivory)
  for(let i=-3;i<=3;i++){
    b(i*3.43,.024,9.45,.09,.03,6.33,ivory)
    for(let s of both)b(i*3.43+.66*s,.024,12.593,1.35,.03,.105,ivory)
  }
  // A braced portal crane with the spreader suspended over the yard.
  const x=-10.18, z=6.76
  for(let side of both){
    b(x+side*1.86,.084,z,.209,.17,12.222,ink)
    b(x+side*1.86,.318,z,.645,.432,5.134,blue)
    for(let s of both){
      const end=z+2.044*s
      r(x+side*1.86,.52,end,x+side*.815,6.181,z+s*.8,.245,gold)
      b(x+side*1.86,.38,end,.88,.649,.944,ink)
      r(x+side*.88,5.9,z+s*.86,x+side*1.6,1.73,z-1.806*s,.086,ink)
    }
  }
  c(x,6.35,z,1.58,1.42,.74,blue,10)
  b(-19.625,-.649,z,4.159,1.18,2.658,blue)
  b(-19.625,-.099,z,4.433,.184,2.841,'#cc9661')
  for(let k of both)b(-21.63,.04,z+k*1.222,.271,.282,.279,ink)
  for(const [X,Z,hue] of [[-10.2,.71,gold],[-10.2,2.71,blue],[-5.144,8.23,blue],
    [-5.135,10.191,gold],[8.54,7.62,brick],[8.54,9.621,'#288b81']])cargo(b,X,0,Z,hue)
  cargo(b,8.54,1.557,7.62,gold);cargo(b,-10.2,1.55,.71,brick)
  // Iron-banded tapering brick chimney and small side annex.
  b(9.944,1.932,-.356,3.503,3.86,7.722,brick)
  b(9.944,3.876,-.356,3.801,.267,7.883,blue)
  for(let i=0;i<2;i++){
    const X=i?10.383:9.797,Z=i?1.513:-2.613,H=i?9.32:14.181
    c(X,4+H/2,Z,.562,.917,H,brick,14)
    for(let j=1;j<=6;j++){
      const u=j/6,d=.973-.362*u
      c(X,3.871+u*H,Z,d,d,j>=5?.571:.149,j>=5?'l'+ivory:shade,14)
    }
    c(X,4.24+H,Z,.71,.708,.194,ink,14)
    c(X,4.347+H,Z,.51,.51,.057,'#291f2a',14)
  }
}
function shell(g,open){
  yard(g)
  const {box:b,tri,cyl:c,sign}=g
  b(0,.141,-.881,16.38,.281,10.841,ink)
  b(0,.29,-.863,16.28,.068,10.885,ivory)
  b(0,3.444,-6.101,16.104,6.574,.381,brick)
  // Clerestory on each tooth. Thin folded iron and brass ridge flashings.
  for(let i=-2;i<=1;i++){
    let X=i*4
    for(let s of both) {
      const z=-.84+5.23*s
      tri([X,6.317,z],[X+4,6.317,z],[X+4,8.638,z],s<0?shade:brick)
      b(X+2.916,6.862,z+s*.051,1.58,.594,.145,glass)
      b(X+2.916,6.524,z+s*.098,1.757,.088,.148,ivory)
      b(X+2.916,6.862,z+s*.118,.077,.626,.089,ivory)
    }
    b(X+2,7.51,-.84,4.9,.222,10.912,blue,0,0,0,.519)
    b(X+4,7.49,-.84,.181,2.242,10.471,glass)
    for(let i=-3;i<=3;i++)b(X+3.86,7.616,-.84+i*1.45,.156,2.285,.123,ink)
    b(X+4,8.683,-.84,.319,.211,11.034,ink)
    b(X+2,7.574,4.622,4.845,.137,.124,ivory,0,0,0,.519)
  }
  for(let s of both){
    b(7.961*s,3.345,-.866,.289,6.318,10.491,brick)
    for(let i=-2;i<=2;i++){
      let z=i*1.959-.83
      b(s*8.116,3.518,z,.147,4.798,1.56,shade)
      b(s*8.195,3.623,z,.149,4.362,1.28,glass)
      b(s*8.283,1.401,z,.18,.141,1.51,ivory)
      for(let j=2;j<=5;j++)b(s*8.283,j,z,.075,.078,1.27,ink)
    }
    b(s*7.85,3.176,4.471,.623,6.354,.625,brickLight)
  }
  b(0,6.202,4.451,16.359,.359,.574,ink)
  b(0,6.412,4.463,16.44,.096,.641,ivory)
  if(open){
    for(let i=-9;i<=9;i++)b(i*.782,6.166,4.774,.476,.083,.084,light)
    return
  }
  b(0,6.185,4.777,6.43,1.149,.258,gold)
  sign(0,6.179,4.923,6.25,.964,'ФАБРИКА  14',ivory,ink)
  b(0,3.06,4.259,15.77,5.912,.353,brick)
  for(let i=-2;i<=2;i++){
    const x=i*3.032
    for(let j=0;j<2;j++){
      const y=2.191+j*2.458
      b(x,y,4.449,2.522,2.116,.088,shade)
      b(x,y,4.519,2.333,1.936,.083,glass)
      b(x,y-1.082,4.549,2.624,.187,.337,ivory)
      for(let k=-1;k<=1;k++)b(x+k*.593,y,4.578,.087,1.946,.088,ink)
      for(let s of both)b(x,y+s*.341,4.584,2.392,.082,.096,ink)
    }
    if(i<2)b(x+1.516,3.189,4.515,.342,5.86,.382,brickLight)
  }
  b(0,1.663,4.639,5.489,3.334,.527,ink)
  for(let s of both){
    b(1.277*s,1.601,4.943,2.49,3.112,.123,blue)
    for(let j of both)b(1.277*s,1.601,5.024,3.715,.127,.113,ivory,0,0,0,j*.887)
  }
  b(0,3.361,5.087,6.13,.191,1.23,blue,0,.108)
  b(0,3.273,5.676,6.13,.136,.086,gold)
  for(let s of both)c(s*2.413,3.072,5.442,.21,.27,.201,light,8)
}
export function gallery(g){shell(g,false)}

// Open exhibition. The framed room extends into the visitor space.
function room(g){
  const {box:b,ball,cyl,rod}=g
  const mint='#8fd5bd',cream='#fff1cc',gold='#ffc45b',brass='#bd7439',dark='#143f49'
  const wood='#875035',sand='#e0ad72',rust='#ac4534',wine='#702c34',white='#ffe9c5'
  const both=[-1,1],pi=Math.PI
  b(0,.06,-.08,4.62,.12,3.61,wood)
  b(0,.12,-.08,4.58,.06,3.58,gold)
  for(let i=-8;i<=8;i++) b(i*.267,.15,-.08,.263,.024,3.56,i%2?sand:'#eebf83')
  b(0,1.79,-1.738,4.52,3.28,.2,mint)
  b(0,3.436,-1.726,4.66,.14,.33,cream)
  b(0,3.318,-1.63,4.43,.055,.073,gold)
  for(const s of both){
    const x=s*2.161
    for(const [z,h,d] of [[-1.043,3.25,1.4],[.134,1.96,.955],[1.108,.76,.995]]){
      b(x,.15+h/2,z,.205,h,d,mint)
      b(x,.163+h,z,.302,.112,d+.048,cream)
      b(x,.087+h,z,.244,.045,d+.01,gold)
    }
    b(x,.247,-.06,.274,.178,3.396,cream)
    b(x,.324,-.06,.296,.054,3.414,brass)
    b(x,.533,1.595,.226,.773,.08,cream)
    b(x,.528,1.635,.108,.688,.022,gold)
    for(const y of [.97,1.63]){
      b(s*2.04,y,.125,.072,.547,.607,brass)
      b(s*1.996,y,.125,.041,.49,.555,cream)
      b(s*1.968,y,.125,.026,.405,.484,y<1?'#405ba0':'#e67958')
      cyl(s*1.946,y,.125,.146,.146,.02,gold,16,0,0,pi/2)
    }
  }
  // Gilded picture frame with a luminous morning beyond the window.
  for(const [w,h,z,c] of [[3.96,2.801,-1.561,wood],[3.874,2.74,-1.51,gold],
    [3.721,2.584,-1.482,brass],[3.641,2.501,-1.458,cream],[3.56,2.422,-1.426,'!#9ad9ed']])
    b(0,1.798,z,w,h,.085,c)
  cyl(.449,2.354,-1.355,.266,.266,.038,'!#ffedaf',24,pi/2)
  for(let i=-5;i<=5;i++){
    const t=Math.sin(i*16.7)
    ball(i*.237,1.22+.21*t,-1.334,.448,.509,.039,i%2?'#619897':'#84b69b',8)
  }
  for(const x of [-.99,0,.99])b(x,1.803,-1.26,.06,2.442,.082,cream)
  b(0,2.039,-1.256,2.148,.066,.102,cream)
  b(0,.621,-1.207,3.566,.122,.209,cream)
  rod(-1.81,3.03,-1.159,1.81,3.03,-1.159,.043,brass)
  for(const s of both){
    ball(s*1.832,3.03,-1.159,.088,.088,.088,gold,8)
    for(let j=0;j<7;j++){
      const x=s*(.904+j*.126)
      cyl(x,1.777,-1.144,.091,.122,2.344,j%2?'#117475':'#21928a',10)
      b(x,2.981,-1.142,.045,.113,.064,gold)
    }
  }
  // Carpet, sofa and cushions.
  for(const [w,h,y,c] of [[3.41,1.747,.183,wine],[3.316,1.655,.2,sand],
    [3.17,1.515,.214,rust],[2.98,1.351,.227,wine]]) b(0,y,-.179,w,.022,h,c)
  for(let j=-5;j<=5;j++)b(.238*j,.243,.368,.124,.013,.124,j%2?gold:rust,0,0,pi/4)
  for(const s of both){
    for(const z of [-.933,-.336])cyl(s*.963,.332,z,.064,.04,.213,wood,8)
    b(s*.477,.911,-.956,.973,.837,.282,white,.117,-.143)
    b(s*.463,.655,-.564,.91,.265,.722,'#fff2d8',.091)
    b(s*1.006,.774,-.614,.279,.588,.888,white,.114)
    b(s*.638,1.006,-.664,.475,.492,.207,s<0?rust:'#8e9c48',.067,-.163,0,s*.23)
  }
  b(0,.464,-.617,2.154,.248,.844,'#e8bd91',.083)
  b(-.392,.91,-.432,.406,.269,.143,gold,.04,-.144,0,.103)
  // Sleeping ginger cat with a tucked-in tail.
  const ginger='#ec8331'
  ball(.217,.914,-.486,.279,.169,.191,ginger)
  ball(.075,.935,-.345,.145,.143,.134,'#ffa446')
  for(const s of both){
    cyl(.075+s*.091,1.057,-.364,.007,.067,.129,ginger,5,0,0,-s*.26)
    b(.075+s*.057,.939,-.216,.04,.015,.018,wood)
  }
  ball(.076,.897,-.211,.052,.035,.032,cream,8)
  rod(.418,.858,-.341,.231,.84,-.265,.05,'#c56329')
  ball(.213,.841,-.26,.051,.055,.055,cream,8)
  // Pleated floor lamp and potted fig.
  cyl(-1.495,.282,-.545,.18,.2,.085,brass)
  cyl(-1.495,1.014,-.545,.029,.029,1.482,wood,10)
  cyl(-1.495,1.825,-.545,.214,.37,.518,'!#ffce69',18)
  for(const [y,r] of [[1.573,.372],[2.089,.218]])cyl(-1.495,y,-.545,r,r,.035,brass,18)
  rod(-1.312,1.591,-.485,-1.312,1.389,-.485,.01,brass)
  ball(-1.312,1.38,-.485,.043,.05,.043,gold,7)
  cyl(1.541,.476,-.583,.246,.176,.48,'#ca6247',12)
  cyl(1.541,.702,-.583,.267,.267,.079,sand,12)
  for(let i=0;i<7;i++){
    const x=1.535+Math.sin(i*2.55)*.223,z=-.569+.153*Math.cos(i*2.55),y=.935+i*.11
    rod(1.541,.698,-.583,x,y,z,.019,'#477352')
    ball(x,y,z,.169,.222,.098,i%2?'#4c9c66':'#80b95c',8)
  }
}

// Only the work currently displayed and its neighbours ride the roller bed.
// All approved submissions reuse the same shipping case and share a draw mesh.
export function exhibit(g,model){
  shell(g,true)
  const {box:b,cyl:c,rod:r}=g
  b(0,3.193,-.623,15.74,6.312,.334,brick)
  for(let i=-2;i<=2;i++){
    const x=i*3.024
    b(x,3.531,-.395,2.853,4.807,.196,shade)
    b(x,3.531,-.263,2.574,4.596,.153,'@#589ea5')
    for(let j=-1;j<=1;j++)b(x+j*.627,3.531,-.157,.077,4.596,.083,ink)
    for(let j=-2;j<=2;j++)b(x,3.543+j*.877,-.102,2.651,.106,.098,ink)
    b(x,1.204,-.182,2.793,.203,.411,ivory)
    b(x,5.963,-.182,2.816,.128,.434,ivory)
    if(i<2) b(x+1.511,3.546,-.199,.204,5.818,.575,brickLight)
    r(x,7.289,2.371,x,5.79,2.371,.047,ink)
    c(x,5.807,2.371,.138,.398,.297,blue,10)
    c(x,5.617,2.371,.352,.357,.089,light,10)
  }
  b(0,.892,2.741,15.757,.291,3.875,ink)
  for(let i=-7;i<=7;i++){
    b(i,.597,4.174,.173,.539,.243,blue)
    b(i,.398,4.174,.384,.114,.416,ink)
  }
  for(let s of both){
    b(0,1.04,2.739+s*1.971,15.883,.361,.102,gold)
    b(0,.913,2.739+s*1.984,15.897,.049,.113,ink)
    for(let i=-18;i<=18;i++) b(i*.428,1.051,2.739+s*2.036,.079,.208,.039,ink,0,0,0,-.537)
  }
  const rolls=model(),sofa=model()
  room(sofa)
  for(let i=-18;i<=18;i++) {
    const x=i*.434
    rolls.cyl(x,1.173,2.73,.203,.203,3.923,'#527784',9,pi/2)
    rolls.cyl(x,1.186,4.789,.097,.097,.17,ivory,8,pi/2)
  }
  function shipment(empty){
    const {box:b,ready}=model()
    b(0,.12,0,4.62,.24,3.552,'#8a4e34')
    for(let i=-4;i<=4;i++)b(i*.517,.247,0,.478,.073,3.56,'#d49553')
    b(0,1.65,0,4.17,2.731,2.713,empty?blue:brick)
    for(let s of both){
      b(1.714*s,1.65,0,.215,2.788,2.853,ink)
      b(1.714*s,1.65,1.437,.093,2.45,.037,ivory)
      b(0,1.65+1.282*s,1.413,4.1,.153,.101,gold)
    }
    b(0,1.639,1.364,empty?2.173:3.26,1.866,.137,ink)
    if(empty)for(let i of [0,1])b(0,1.633,1.493,i?.293:1.297,i?1.297:.293,.184,ivory)
    return ready()
  }
  const town=model(),put=town.box
  put(0,.16,0,4.66,.32,3.62,blue,.09)
  put(0,.32,0,4.51,.03,3.52,'#85c7bc')
  put(0,.35,.35,4.53,.04,.68,'#3487ac')
  for(const z of [-1.19,-.4,1.15]){
    for(let i=-2;i<=2;i++){
      const x=i*.846,h=z===1.15?.48:.83+1.91*Math.cos(i*1.61+z)**2
      put(x,.35+h*.5,z,.68,h,.64,z===1.15?ivory:blue,.025)
      for(let j=.62;j<h+.32;j+=.24)put(x,j,z,.708,.097,.658,j>1?light:gold)
      put(x,h+.401,z,.738,.119,.705,z===1.15?brick:ivory,.016)
    }
  }
  put(0,.409,.35,.5,.13,.79,ivory)
  return {visible:[],crane:lift(model),sofa:sofa.ready(),town:town.ready(),rolls:rolls.ready(),empty:shipment(true),parcel:shipment(false)}
}

export function factoryView(w,h){
  const mobile=w<=700
  return {x:-76,y:3.15,z:-44.45,yaw:-.136,tilt:.216,dist:15.5,
    size:mobile?Math.min(w/7.24,h/14.8):Math.min(w/16.35,h/9.26),
    ax:mobile?.5:.27,ay:mobile?.259:.499}
}

export function conveyor(scene,refresh){
  const d=scene.displays,dialog=document.getElementById('exhibition')
  const link=document.getElementById('showcase'),panel=dialog.querySelector('#gallery')
  const cards=[...panel.querySelectorAll('.show')]
  const links=[...panel.querySelectorAll('.belt button:not(.sample)')]
  const samples=[...panel.querySelectorAll('.sample')]
  let index=0,position=0,frame=0,drag,ignore=false
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  const model=i=>i===0?d.sofa:i===1?d.town:i===cards.length-1?d.empty:d.parcel
  // Project up to three live HTML cover labels onto crate faces. Reuse the
  // same inline images as the gallery, without spending slots in the sign atlas.
  const view=factoryView(1000,800),labels=new Map()
  function caption(i,offset){
    let plate=labels.get(i)
    if(!plate){
      plate=document.createElement('span')
      plate.className='shipment'
      plate.setAttribute('aria-hidden','true')
      const image=cards[i].querySelector('img')
      if(image)plate.append(image.cloneNode(false))
      else plate.textContent=cards[i].querySelector('h3').textContent
      link.append(plate)
      labels.set(i,plate)
    }
    const [x,y,k]=projectPoint(view,-76+offset,3.016,-43.425)
    plate.style.left=(50+x*100/(view.size*4.5))+'%'
    plate.style.top=(50+y*100/(view.size*3.7))+'%'
    plate.style.width=3.05*k*100/(view.size*4.5)+'%'
    plate.style.opacity=Math.min(1,Math.max(0,(6.38-Math.abs(offset))*1.8))
  }
  function visible(){
    for(const [i,label] of labels){
      if(Math.abs(i-position)>1.4){label.remove();labels.delete(i)}
    }
    d.visible=[[d.rolls,-76-(position*12%1)*.434,0,-47.6]]
    for(let i=Math.max(0,Math.ceil(position-1.4));i<Math.min(cards.length,position+1.4);i++){
      const offset=(i-position)*5.208
      d.visible.push([model(i),-76+offset,1.377,-44.86])
      if(i>=2&&i<cards.length-1)caption(i,offset)
    }
  }
  function update(){
    cards.forEach((el,i)=>el.hidden=i!==index)
    samples.forEach((el,i)=>el.setAttribute('aria-pressed',index===i))
    panel.querySelector('output').textContent=(index+1)+' / '+cards.length
    links[0].disabled=!index
    links[1].disabled=index===cards.length-1
    const action=cards[index].querySelector('.btn')
    link.href=action.href||'#apply'
    link.title=action.href?'Открыть «'+cards[index].querySelector('h3').textContent+'»':'Подать работу'
    link.setAttribute('aria-label',link.title)
  }
  function advance(delta){
    const i=Math.max(0,Math.min(cards.length-1,index+delta))
    if(index===i)return
    const start=performance.now(),from=position
    const arrow=document.activeElement
    index=i;update()
    if(arrow?.disabled&&links.includes(arrow))links.find(b=>!b.disabled).focus({preventScroll:true})
    dialog.scrollTop=0
    cancelAnimationFrame(frame)
    function step(now){
      const t=reduced||!dialog.open?1:Math.max(0,Math.min(1,(now-start)/490))
      position=from+(index-from)*t*t*(3-2*t)
      visible()
      if(dialog.open)refresh(t===1)
      frame=t<1?requestAnimationFrame(step):0
    }
    step(start)
  }
  links[0].onclick=()=>advance(-1)
  links[1].onclick=()=>advance(1)
  samples.forEach((btn,i)=>btn.onclick=()=>advance(i-index))
  dialog.onkeydown=event=>{
    if(['ArrowLeft','ArrowRight'].includes(event.key)){
      event.preventDefault();advance(event.key==='ArrowRight'?1:-1)
    }
  }
  for(const el of [link,panel]){
    el.onpointerdown=e=>{
      ignore=false;drag=[e.clientX,e.clientY]
      if(el===link)el.setPointerCapture(e.pointerId)
    }
    el.onpointercancel=()=>{drag=null}
    el.onpointerup=e=>{
      if(!drag)return
      const dx=e.clientX-drag[0]
      if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(e.clientY-drag[1])*1.33){
        ignore=true;advance(dx<0?1:-1)
      }
      drag=null
    }
    el.onclick=e=>{
      if(ignore&&e.detail){e.preventDefault();ignore=false;return}
      if(el===link&&(index===1||index===cards.length-1)){e.preventDefault();cards[index].querySelector('.btn').click()}
    }
    el.ondragstart=e=>e.preventDefault()
    el.onwheel=e=>{
      if(e.ctrlKey||e.metaKey)return
      if(el===panel&&dialog.scrollHeight>dialog.clientHeight+1&&Math.abs(e.deltaX)<Math.abs(e.deltaY))return
      e.preventDefault()
      const speed=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
      if(!frame&&Math.abs(speed)>3)advance(Math.sign(speed))
    }
  }
  visible();update()
}

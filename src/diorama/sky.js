import {overview,direction} from './ride.js'
const rain=__CITY_WEATHER__==='rain'
const {sin,cos,min,max,PI}=Math
function surface(w,h){
  const el=document.createElement('canvas')
  el.width=Math.ceil(w);el.height=Math.ceil(h)
  return el
}
// Sew the panels, monogram, rigging and wicker once at a useful zoom size.
function balloon(i){
  const img=surface(256,360),c=img.getContext('2d')
  c.setTransform(216,0,0,216,128,130)
  const cream='#fff3c6',gold='#f6aa3b',blue='#203854',red=i?'#ec9225':'#df4828'
  function rect(x,y,w,h,tone){
    c.fillStyle=tone;c.fillRect(x,y,w,h)
  }
  function coin(x,y,r,tone){
    c.fillStyle=tone;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
  }
  function rig(x,v){
    c.beginPath();c.moveTo(x,.48);c.lineTo(v,.872);c.stroke()
  }
  c.strokeStyle=blue;c.lineWidth=.013
  for(const sign of [-1,1]){
    rig(sign*.22,sign*.11);rig(sign*.19,sign*.034)
  }
  rect(-.112,.856,.224,.136,'#884223')
  for(let k=0;k<7;k++)rect(k*.031-.109,.89,.024,.085,k>4?'#ad5428':'#d88b3e')
  rect(-.134,.845,.268,.043,blue)
  rect(-.122,.85,.239,.014,cream)
  coin(0,.734,.027,'#ffb23a')
  function panel(w,colour){
    c.beginPath();c.moveTo(-w*.215,.645)
    c.bezierCurveTo(-w*.4,.47,-w,.24,-w,-.104)
    c.bezierCurveTo(-w,-.697,w,-.697,w,-.104)
    c.bezierCurveTo(w,.24,w*.4,.47,w*.215,.645)
    if(colour){c.fillStyle=colour;c.fill()}
  }
  const fabric=[.51,.473,.391,.269,.128]
  for(let j=0;j<fabric.length;j++){
    const w=fabric[j]
    panel(w,j%2?cream:red)
    const seam=c.createLinearGradient(-w,0,w,0)
    for(const [k,col] of [[0,'#55213866'],[.05,'#ffffff22'],[.9,'#ffffff00'],[1,'#5b283260']])seam.addColorStop(k,col)
    panel(w,seam)
  }
  c.save();panel(.51);c.clip()
  function band(y,thick,col){
    c.beginPath();c.moveTo(-.6,y)
    c.quadraticCurveTo(0,y+.16,.6,y)
    c.lineWidth=thick;c.strokeStyle=col;c.stroke()
  }
  band(-.18,.158,blue);band(-.18,.12,gold);band(-.18,.084,blue)
  for(const x of [-.452,-.344,-.217,.217,.344,.452])coin(x,-.1-x*x*.222,.021,cream)
  band(.402,.024,cream);band(.47,.098,blue);band(.526,.02,gold)
  const shadow=c.createRadialGradient(-.2,-.3,0,-.2,-.3,.816)
  shadow.addColorStop(0,'#fffbd87c');shadow.addColorStop(.54,'#fffae000');shadow.addColorStop(1,'#47113671')
  panel(.51,shadow);c.restore()
  coin(0,-.096,.179,gold);coin(0,-.096,.16,blue)
  rect(-.109,.619,.218,.039,blue);rect(-.084,.655,.168,.035,gold)
  c.resetTransform();c.textAlign='center';c.font='bold 39px Arial'
  c.fillStyle=cream;c.fillText(i?'28':'14',128,123)
  return img
}
export function sky(canvas,mood=__CITY_WEATHER__){
  const {width:w,height:h}=canvas.getBoundingClientRect()
  const ratio=min(1.5,window.devicePixelRatio||1,Math.sqrt(2600000/(w*h)))
  canvas.width=Math.round(w*ratio)
  canvas.height=Math.round(h*ratio)
  if(!canvas.width||!canvas.height)return
  const screen=canvas.getContext('2d')
  screen.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
  const ref=overview(w,h),sprites=[],clouds={}
  let c=screen
  const narrow=w<h
  const unit=Math.min(w,h*1.7)
  // Sky, horizon, reflected light, cloud highlights, birds and two light sources.
  const colours=rain?[
    ['#7e99b0','#acc6d4','#e6e2df','#c6dce1','#94b5c8','#f1f4f7','#c6d8e2','#8da8be','#29516c','#eaf9ff69','#6776a030']
  ]:[
    ['#88d4ee','#b7e6f6','#ffebd2','#f2f4dc','#bfece8','#fffef4','#f4f6fc','#c5dfed','#29516c','#fff3b989','#ecdbff56'],
    ['#635784','#aa7798','#ffb47f','#ffdf94','#f8ae92','#ffe3c5','#eea099','#965e89','#473159','#ffb97670','#fc9c7256'],
    ['#111a3a','#263b70','#696197','#41477b','#1f2f58','#a6b2e0','#697fb4','#414d8a','#1e294b','#738bf43d','#9b8cf452']
  ]
  let night,phase,mix,tone
  function light(n){
    night=n
    phase=n>.5?1:0
    mix=n*2-phase
    const a=colours[phase],b=colours[phase+1]
    if(!mix||mix===1){tone=mix?b:a;return}
    tone=a.map((colour,i)=>colour.replace(/[\da-f]{2}/g,(pair,j)=>
      Math.round(parseInt(pair,16)*(1-mix)+parseInt(b[i].slice(j,j+2),16)*mix).toString(16).padStart(2,'0')))
  }
  function wash(y,end,...stops){
    const grad=c.createLinearGradient(0,y,0,end)
    for(const [i,col] of stops)grad.addColorStop(i,col)
    c.fillStyle=grad
  }
  function glow(x,y,rx,ry,color){
    c.save()
    c.translate(x,y)
    c.scale(rx,ry)
    const grad=c.createRadialGradient(0,0,0,0,0,1)
    grad.addColorStop(0,color)
    grad.addColorStop(1,color.slice(0,7)+'00')
    c.fillStyle=grad
    c.fillRect(-1,-1,2,2)
    c.restore()
  }
  const stars=[]
  let seed=427
  const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
  if(!rain)for(let i=0;i<min(450,w*h/5100);i++){
    const x=random()*1.9-.45,y=random()*.57,r=.4+random()**4*1.15
    stars.push([direction(ref,w,h,x,y),r])
  }
  // Reuse both layers of billowing cloud banks in the full 360° panorama.
  function cloudImage(flip,[,,,,,snow,pearl,shadow]){
    const sprite=surface(448,196)
    c=sprite.getContext('2d')
    c.setTransform(420,0,0,420,224,119)
    const puffs=[[-.346,.021,.157,.088],[-.225,-.023,.133,.133],
      flip<0?[-.108,-.035,.181,.16]:[-.069,-.071,.188,.186],
      flip<0?[.128,-.072,.201,.182]:[.127,-.041,.161,.142],
      [.267,.013,.122,.099],[.374,.043,.125,.06],[.072,.04,.242,.099],[-.206,.053,.179,.071]]
    c.beginPath()
    for(const [x,y,u,v] of puffs){
      c.moveTo(x*flip+u,y)
      c.ellipse(x*flip,y,u,v,0,0,Math.PI*2)
    }
    c.clip()
    wash(-.253,.144,[0,snow],[.33,pearl],[.87,shadow],[1,pearl])
    c.fillRect(-.6,-.32,1.2,.5)
    for(const [x,y,u,v] of puffs){
      glow(x*flip+u*.42,y+v*.55,u*1.06,v*1.04,shadow+'92')
      glow(x*flip-u*.41,y-v*.61,u*1.37,v*1.36,snow+'ff')
    }
    return sprite
  }
  function cloud(x,y,s,alpha,flip=1,offset=0){
    clouds[flip]??=colours.map(palette=>cloudImage(flip,palette))
    sprites.push([clouds[flip],direction(ref,w,h,x,y,offset),s*unit,alpha,.0025+.021*s])
  }
  const opacity=rain?.66:.96
  cloud(.075,narrow?.285:.267,narrow?.28:.181,opacity)
  cloud(.915,narrow?.25:.225,narrow?.234:.158,opacity,-1)
  cloud(.992,.347,narrow?.18:.084,opacity*.64)
  if(!narrow){
    cloud(.183,.187,.058,opacity*.66,-1)
    cloud(.761,.304,.069,opacity*.62)
  }
  for(const k of [-1,1]){
    cloud(.5,.26,.14,opacity*.87,k,k*1.04)
    cloud(.5,.32,.115,opacity*.82,k,k*1.52)
    cloud(.5,.12,.197,opacity,k,k*1.93)
    cloud(.5,.286,.127,opacity*.69,k,k*2.56)
  }
  cloud(.5,.16,.228,opacity,1,3.03)
  const flocks=[0,1.05,2.41,3.64,5.17].map((angle,i)=>direction(ref,w,h,.219,(w/h<.81?.376:.31)-(i%3)*.036,angle))
  const balloons=rain?[]:[[.116,.254,.077,.19],[.846,.202,.925,.337]].map(([x,y,u,v],i)=>[
    balloon(i),direction(ref,w,h,...(w/h<.8?[u,v]:[x,y])),min(w*(i?.044:.065),h*(i?.057:.082))*(w/h<.8?1.19:1)
  ])
  const lights=[direction(ref,w,h,.08,.07),direction(ref,w,h,1,.34)]
  const moon=direction(ref,w,h,...(w/h<=.8?[.69,.355]:w/h<1.51?[.929,.149]:[.788,h<510?.187:.137]))
  // A stationary camera reuses the colour wash, sun and stars.
  const density=min(1,Math.sqrt(950000/(w*h)))
  const base=surface(w*density,h*density),back=base.getContext('2d',{alpha:false})
  back.setTransform(base.width/w,0,0,base.height/h,0,0)
  let previous,last=-1,empty
  function background(p){
    c=back
    const f=p.dist*p.size
    const horizon=h*p.ay-f*Math.tan(p.tilt)
    wash(horizon-f*.66,horizon+f*.42,[0,tone[0]],[.34,tone[1]],[.64,tone[2]],[.79,tone[3]],[1,tone[4]])
    c.fillRect(0,0,w,h)
    empty=horizon<-.36*h
    if(empty)return
    for(const [i,ray] of lights.entries()){
      const [x,y,k]=ray(p)
      if(k)glow(x,y,w*.5*k,h*.65*k,tone[9+i])
    }
    if(night<=.4)return
    c.globalAlpha=(night-.4)/.6
    for(const [ray,r] of stars){
      const [x,y]=ray(p)
      if(x<0||x>w||y<0||y>h)continue
      if(r>1.19)glow(x,y,6*r,6*r,'#d0eaff60')
      c.fillStyle=r>1.19?'#fff7db':'#e7fbff9c'
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
    }
    const [x,y,k]=moon(p),r=min(unit*.026,h*.034)*k
    if(k){
      glow(x,y,r*5,r*5,'#ffdd9759')
      glow(x,y,r*1.69,r*1.69,'#fff7abbd')
      c.fillStyle='#fff3ce'
      c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
      c.fillStyle='#e6b07d66'
      for(const [u,v,d] of [[-.43,.25,.2],[-.13,.57,.104],[.4,-.27,.14],[.6,-.02,.07]]){
        c.beginPath();c.arc(x+u*r,y+r*v,r*d,0,PI*2);c.fill()
      }
    }
    c.globalAlpha=1
  }
  // Birds ease into short glides between beats. Project the whole flock
  // from one bearing, then stagger the wing phases and the V formation.
  function fly(x,y,s,t,j){
    const phase=t*6.7+j*2.55
    const flex=.3+sin(phase)*(.35+.34*sin(t*2.25+j*.74))
    c.save()
    c.translate(x,y)
    c.rotate(.15*sin(t*1.44+j*.21))
    c.scale(s,s)
    c.fillStyle=tone[8]
    c.beginPath()
    c.moveTo(-1,-flex)
    c.quadraticCurveTo(-.38,-.44,0,-.11)
    c.quadraticCurveTo(.52,-.52,1,-flex-.09)
    c.quadraticCurveTo(.45,-.25,.074,.03)
    c.lineTo(-.056,.18);c.lineTo(-.105,.04)
    c.quadraticCurveTo(-.38,-.26,-1,-flex)
    c.fill();c.restore()
  }
  return (p,t=0,level=mood==='night'?1:0)=>{
    level=rain?0:max(0,min(1,level))
    if(previous===p&&level===night){
      if(empty||Math.abs(t-last)<.052)return
    }else{
      previous=p
      if(level!==night)light(level)
      background(p)
    }
    last=t
    c=screen
    c.drawImage(base,0,0,w,h)
    if(empty)return
    const wind={...p}
    for(const [img,ray,s,alpha,speed] of sprites){
      wind.yaw=p.yaw+speed*t*(rain?2:1)
      const [x,y,k]=ray(wind),size=k*s/420
      if(!k||x<-224*size||x>w+224*size||y<-90*size||y>h+119*size)continue
      const a=alpha*(1-night*.5/.96)
      // Source-over weighting preserves the cloud silhouette between tints.
      if(mix<1){
        c.globalAlpha=a*(1-mix)/(1-a*mix)
        c.drawImage(img[phase],x-224*size,y-119*size,448*size,196*size)
      }
      if(mix){
        c.globalAlpha=a*mix
        c.drawImage(img[phase+1],x-224*size,y-119*size,448*size,196*size)
      }
    }
    c.globalAlpha=1
    for(const [i,[img,ray,s]] of balloons.entries()){
      wind.yaw=p.yaw+.019*sin(.132*t+3*i)
      const [x,y,k]=ray(wind),r=s*k
      if(!k||x<-r||x>w+r||y<-r||y>h+r)continue
      c.save();c.translate(x,y+k*h*.008*sin(.57*t+i*1.46))
      c.rotate(.047*sin(t*.8+i));c.scale(r/216,r/216)
      c.drawImage(img,-128,-130)
      if(night){
        c.globalAlpha=night
        glow(0,148,81,85+34*sin(2*t+i),'#ffae47bd')
      }
      c.restore()
    }
    wind.yaw=p.yaw+.033*t
    for(let i=0;i<flocks.length;i++){
      const [x,y,k]=flocks[i](wind)
      if(!k||x<-w*.26||x>w*1.26||y<-h*.21||y>h*1.21)continue
      const size=k*max(6.1,unit*(i%2?.0063:.0084))
      c.globalAlpha=rain?.58:.76-night*.15
      for(let j=0;j<(i%2?3:5);j++){
        const shift=j%2?1:-1,row=Math.ceil(j/2)
        const u=x-size*(row*2.73+.26*j+sin(t*.85+j)*.44)
        const v=y+size*(shift*row*1.54+sin(t*.91-j*.44)*.62+.76*cos(t*.34+i))
        fly(u,v,size*(1-j*.082),t,j+i)
      }
    }
    c.globalAlpha=1
  }
}

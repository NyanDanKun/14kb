// Keep debris in street coordinates so looking around leaves it behind.
const {random,sin,cos,min,max,abs,PI}=Math
const ribbons=['#ff5145','#06dab1','#ac83ff']
const whole=2*PI

// Bake the arcade sounds once, entirely in memory. Each new pop needs
// only a buffer source even when many cookies break at the same time.
function bake(audio,kind){
 const rate=24000,n=rate/2,buf=audio.createBuffer(2,n,rate)
 const L=buf.getChannelData(0),R=buf.getChannelData(1)
 if(kind==='collect'){
   for(const [j,f] of [523,659,784].entries())for(let i=0;i<rate*.26;i++){
     const t=i/rate,a=t*whole*f
     L[j*1272+i]+=(sin(a)+.19*sin(2*a))*.116*min(1,t*310)*Math.exp(-24*t)
   }
   R.set(L)
   return buf
 }
 // A falling kick and two differently coloured noise bands. The dry
 // attack is centred. Short offset reflections spread out behind it.
 let phase=0,lo=0,mid=0,slow=0
 for(let i=0;i<n;i++){
   const t=i/rate,noise=random()*2-1
   lo+=.17*(noise-lo)
   mid+=.64*(noise-mid)
   slow+=.043*(lo-slow)
   phase+=whole/rate*(49+164*Math.exp(-84*t))
   const punch=(sin(phase)+.34*sin(2*phase))*Math.exp(-21*t)
   const boom=(lo-slow)*1.54*Math.exp(-27*t)
   const snap=(mid-lo)*(.51*Math.exp(-54*t)+.83*Math.exp(-205*t))
   const pop=(.348*punch+boom+snap)*min(1,t*2100)
   const l=(L[i-887]||0)*.207+(R[i-1921]||0)*.148+(L[i-3011]||0)*.068
   const r=(R[i-1139]||0)*.198+(L[i-1733]||0)*.16+(R[i-2803]||0)*.07
   L[i]=pop+l
   R[i]=pop+r
 }
 // Scatter the dry, bright wafer crackles to alternate sides.
 if(kind==='hit')for(let j=0;j<9;j++){
   const start=520+j*281+Math.floor(random()*174)
   for(let i=0;i<760;i++){
     const t=i/rate
     const a=(random()-.5)*.63*min(1,t*3300)*Math.exp(-152*t)/(1+j*.21)
     L[start+i]+=a*(j%2?.61:1)
     R[start+i]+=a*(j%2?1:.61)
   }
 }
 return buf
}

function bakery(){
 const level=.2
 let audio,mix,muted=false
 const bank={},active=new Set()
 function play(kind){
   if(muted)return
   try{
     if(!audio){
       const Context=window.AudioContext||window.webkitAudioContext
       if(!Context)return
       audio=new Context()
       mix=audio.createGain()
       mix.gain.value=level
       // Reserve headroom for overlapping tails and bound the peak of
       // the entire bus, including simultaneous pickup chimes.
       const limit=audio.createWaveShaper()
       limit.curve=Float32Array.from({length:1025},(_,i)=>.82*Math.tanh(6*(i/512-1)))
       mix.connect(limit);limit.connect(audio.destination)
     }
     if(audio.state==='suspended')audio.resume().catch(()=>{})
     const s=audio.createBufferSource()
     s.buffer=bank[kind]??=bake(audio,kind)
     if(kind!=='collect')s.playbackRate.value=.94+random()*.12
     s.connect(mix)
     s.onended=()=>active.delete(s)
     s.start()
     active.add(s)
   }catch{} // The game remains playable if Web Audio is unavailable.
 }
 function mute(on){
   muted=on
   if(!mix)return
   const now=audio.currentTime
   mix.gain.setTargetAtTime(on?0:level,now,.004)
   if(on)for(const s of active)s.stop(now+.023)
 }
 return {play,mute}
}

export function crumbs(){
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
 const sound=bakery(),pieces=[],clouds=[]
 let miss=0,fresh=0
 function burst(x,y,z,i){
   const tint=ribbons[i%3]
   clouds.push({x,y,z,tint,age:0})
   if(clouds.length>24)clouds.shift()
   fresh=min(clouds.length,fresh+1)
 }
 function scatter({x,y,z,tint},count){
   const phase=random()*whole
   for(let j=0;j<count;j++){
     const u=j/count
     const kind=u<.15?0:u<.3?1:u<.44?2:u<.7?3:4
     const a=phase+j*2.4,r=.08+random()*.096,s=1.23+random()*2.14
     pieces.push({
       kind,tint,angle:a,spin:(random()-.5)*23,
       size:[.078,.032,.039,.017,.012][kind]*(.66+random()*.58),
       x:x+r*cos(a),y:y+random()*.22-.08,z:z+r*sin(a),floor:y-.47,
       dx:cos(a)*s,dy:1.38+sin(a*2.31)*2.81+random()*.52,dz:sin(a)*s,
       life:(kind===4?.33:.64)+random()*.31,age:0
     })
   }
 }
 function draw(g,w,h,dt,screen){
   if(!pieces.length&&!clouds.length&&!miss)return
   // Share one bounded confetti budget across all hits in this frame.
   if(fresh&&!calm){
     const count=min(46,Math.floor(96/fresh))
     for(let i=clouds.length-fresh;i<clouds.length;i++)scatter(clouds[i],count)
     if(pieces.length>184)pieces.splice(0,pieces.length-184)
   }
   fresh=0
   const edge=min(w,h)
   g.save()
   function disk(x,y,r,col){
     g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,whole);g.fill()
   }
   for(let j=clouds.length-1;j>=0;j--){
     const c=clouds[j],k=c.age/(calm?.16:.34)
     c.age+=dt
     if(k>=1){clouds.splice(j,1);continue}
     const pt=screen(c.x,c.y,c.z)
     if(!pt||pt[2]<=0)continue
     const [x,y,u]=pt,r=min(u,edge)*(.22+(calm?0:.44*k*(2-k)))
     g.globalAlpha=(1-k)*.84
     g.strokeStyle=c.tint;g.lineWidth=max(1,r*.055)
     g.beginPath();g.arc(x,y,r,0,whole);g.stroke()
     if(calm)continue
     g.strokeStyle='#fff9d9';g.lineWidth=max(1,r*.028)
     g.beginPath();g.arc(x,y,r*1.06,0,whole);g.stroke()
     g.globalAlpha=(1-k)**2*.64
     for(let a=0;a<whole;a+=whole/9)
       disk(x+r*.58*cos(a),y+r*.49*sin(a)-r*k*.31,r*(.33+.1*sin(5*a)),'#fff1c9')
   }
   for(let j=pieces.length-1;j>=0;j--){
     const p=pieces[j],a=p.age
     if(a>=p.life){pieces[j]=pieces[pieces.length-1];pieces.pop();continue}
     p.age+=dt
     p.x+=p.dx*dt;p.z+=p.dz*dt
     p.y+=(p.dy-6.5*dt)*dt;p.dy-=13*dt
     if(p.y<p.floor){
       p.y=p.floor;p.dy=abs(p.dy)*.31
       p.dx*=.58;p.dz*=.58;p.spin*=.4
     }
     p.angle+=p.spin*dt
     const pt=screen(p.x,p.y,p.z)
     if(!pt||pt[2]<=0)continue
     const [x,y,u]=pt,r=max(1,p.size*min(edge*1.2,u))
     if(x< -2*r||x>w+2*r||y< -2*r||y>h+2*r)continue
     g.save()
     g.globalAlpha=min(1,(p.life-a)*5)
     g.translate(x,y);g.rotate(p.angle)
     g.scale(r,r*(.38+.62*abs(cos(p.angle*1.63))))
     if(p.kind===0){
       // Snap the golden crust into irregular wedges, with a darker
       // baked edge and inset chocolate on the broken face.
       for(const col of ['#8e401b','#ffb950']){
         g.fillStyle=col;g.beginPath()
         g.moveTo(-.94,.42);g.lineTo(-.69,-.63);g.lineTo(-.09,-.94)
         g.lineTo(.81,-.75);g.lineTo(.62,-.39);g.lineTo(.95,-.18)
         g.lineTo(p.spin*.042,.94);g.lineTo(-.51,.53);g.closePath();g.fill()
         g.translate(-.09,-.25)
       }
       disk(-.29,-.11,.18+abs(p.spin)*.009,'#6c3422')
       disk(.27,.38,.11,'#ad5627')
       g.fillStyle='#ffe1a2';g.fillRect(.12,-.59,.47,.1)
     }else if(p.kind===2){
       g.fillStyle=p.tint;g.fillRect(-1.65,-.44,2.15,.84)
       g.rotate(.81);g.fillRect(.12,-.62,1.32,.75)
       g.fillStyle='#ffffff8a';g.fillRect(.12,-.62,1.32,.31)
     }else if(p.kind===4){
       g.fillStyle='#fff8db'
       g.fillRect(-1.7,-.34,3.4,.68);g.fillRect(-.31,-1.9,.62,3.8)
     }else{
       g.fillStyle=p.kind===1?'#49231f':'#bc662d'
       g.fillRect(-.89,-.67,1.78,1.65)
       g.fillStyle=p.kind===1?'#83402c':'#ffcf69'
       g.fillRect(-1,-1,1.67,1.43)
     }
     g.restore()
   }
   if(miss>0){
     const t=1-miss/.16
     miss=max(0,miss-dt)
     g.save();g.translate(w/2,h/2)
     g.globalAlpha=1-t;g.fillStyle='#ffedb6'
     for(let i=0;i<7;i++){
       g.rotate(whole/7)
       g.fillRect(16+(calm?0:t*32),-1.3,7+4*sin(i*2),2.6)
     }
     g.restore()
   }
   g.restore()
 }
 return {burst,draw,mute:sound.mute,
   pop(hit){miss=hit?0:.16;sound.play(hit?'hit':'miss')},
   collect(){sound.play('collect')},
   reset(){pieces.length=clouds.length=miss=fresh=0},
   get busy(){return !!(pieces.length||clouds.length||miss)}
 }
}

import {dock,east,centre} from './banks.js'
import {canopy} from './canopy.js'
import {basin} from './fountain.js'
// The same kit of bays makes both the shopfronts on the ring and the
// smaller, quieter streets beside the river. Coordinates are world-space.
export function oldtown(g){
  const {box:b,ball,cyl:c,roof,sign,tri}=g
  const both=[-1,1], cream='#ffedc6', wood='#a65431', iron='#233c4a'
  const shade='#356354', pane='@#325774', pale='#e6c8a1', red='#c44830'
  function house(x,z,w,d,levels,id,name='',turn=0,lantern=false){
    const area=x<-19?dock:x>19?east:centre
    const color=area.walls[id%area.walls.length],tile=area.roofs[id%area.roofs.length],awning=[red,shade,iron][id%3]
    const eaves=1.21+(levels-1)*.945,base=eaves+.066
    const point=(u,v)=>turn?[x+turn*v,z-turn*u]:[x+u,z+v]
    function block(u,y,v,W,H,D,col){
      const [X,Z]=point(u,v)
      b(X,y,Z,turn?D:W,H,turn?W:D,col)
    }
    const front=d/2
    block(0,eaves*.5,0,w,eaves,d,color)
    block(0,.108,0,w+.066,.216,d+.066,'#ad8064')
    block(0,1.13,0,w+.099,.08,d+.099,cream)
    block(0,eaves-.036,0,w+.088,.096,d+.088,cream)
    block(0,eaves+.039,0,w+.124,.059,d+.124,tile)
    // The canal houses face the street with their gables. The florist
    // spans two narrow lots, each with a ridge and an attic window.
    const gable=area===dock?id!==3&&id!==4:area===centre?id===1||id===2||id===6:id===5
    const mansard=area===east&&id!==5&&id!==0
    const n=gable&&w>2.65?2:1,span=(w+.132)/n
    const h=gable?Math.min(1.27,span*.56+id%2*.11):mansard?.88:.54+id%3*.096
    const top=base+h,cap=area===centre?centre.roofs[3]:iron
    if(gable){
      for(let j=0;j<n;j++){
        const u=span*(j-(n-1)/2),r=span/2,f=front+.066
        function p(a,y,v){
          const [X,Z]=point(u+a,v)
          return [X,base+y,Z]
        }
        for(const k of both){
          const a=p(k*r,0,-f),q=p(0,h,f)
          tri(a,q,p(0,h,-f),tile)
          tri(a,p(k*r,0,f),q,tile)
          tri(p(-k*r,0,k*f),p(k*r,0,k*f),p(0,h,k*f),color)
          const [X,Z]=point(u+k*r/2,f+.01)
          b(X,base+h/2,Z,Math.hypot(r,h)+.04,.08,.088,cream,0,0,turn*Math.PI/2,-k*Math.atan2(h,r))
        }
        block(u,top,0,.11,.083,d+.237,cap)
        const [X,Z]=point(u,f+.029)
        for(const [r,l,col] of [[.202,.069,cream],[.144,.115,pane]]){
          c(X,base+h*.373,Z,r,r,l,col,8,turn?0:Math.PI/2,0,turn*Math.PI/2)
        }
      }
    }else{
      function hip(y,width,depth,rise,W,D){
        roof(x,y,z,turn?depth:width,turn?width:depth,rise,turn?D:W,turn?W:D,tile)
      }
      if(mansard){
        hip(base,w+.132,d+.132,.63,w*.82,d*.72)
        hip(base+.63,w*.82,d*.72,h-.63,w*.671,.123)
      }else hip(base,w+.132,d+.132,h,w*.777,.123)
      block(0,top,0,w*(mansard?.68:.795),.067,.163,cap)
      const count=w>2.1?2:1
      for(let i=0;i<count;i++){
        const u=(i-(count-1)/2)*w*.414
        const v=front-(mansard?.196:.272)
        block(u,base+.219,v,.478,.438,.528,cream)
        block(u,base+.221,v+.269,.266,.312,.025,pane)
        const [X,Z]=point(u,v)
        roof(X,base+.438,Z,turn?.613:.546,turn?.546:.613,.189,turn?.54:.031,turn?.031:.54,tile)
      }
    }
    const stack=w*(lantern?.241:-.241),chimney=top+(gable?.186:.397)
    block(stack,(base+chimney)/2,-d*.178,.217,chimney-base,.235,wood)
    block(stack,chimney,-d*.178,.283,.105,.304,cream)
    if(lantern){
      const [X,Z]=point(-w*.326,.13)
      c(X,top-.227,Z,.358,.358,1.002,color,8)
      c(X,top+.168,Z,.369,.369,.29,pane,8)
      c(X,top+.33,Z,.433,.433,.095,cream,8)
      c(X,top+.736,Z,.047,.505,.777,tile,8)
      c(X,top+1.17,Z,.029,.054,.282,iron,6)
    }
    // Shop windows, an inset door and a striped cloth canopy.
    block(0,.538,front+.023,w*.847,.907,.066,awning)
    block(-w*.146,.56,front+.061,w*.485,.609,.031,pane)
    block(w*.258,.527,front+.061,w*.212,.789,.029,pane)
    block(-w*.147,.568,front+.084,.049,.642,.024,cream)
    block(w*.258,.218,front+.083,w*.231,.208,.031,awning)
    if(name){
      block(0,1.164,front+.093,w*.834,.291,.105,awning)
      const [X,Z]=point(0,front+.149)
      sign(X,1.164,Z,w*.805,.27,name,cream,awning,turn*Math.PI/2)
    }
    for(let i=-3;i<=3;i++){
      const [X,Z]=point(i*w*.13,front+.194)
      b(X,.953,Z,turn?.405:w*.13,.085,turn?w*.13:.405,i%2?awning:cream,0,turn?0:.36,0,turn?-.36*turn:0)
    }
    const bays=w>2.2?3:2
    for(let floor=1;floor<levels;floor++){
      const y=.717+floor*.945
      for(let i=0;i<bays;i++){
        const u=w*.823*((i+.5)/bays-.5)
        block(u,y,front+.027,.465,.694,.064,cream)
        block(u,y,front+.067,.358,.57,.025,pane)
        block(u,y+.084,front+.084,.375,.044,.024,cream)
        block(u,y-.333,front+.075,.539,.068,.195,pale)
        block(u,y,-front-.018,.357,.575,.055,pane)
        if((floor+id)%2)for(const s of both)block(u+s*.275,y,front+.041,.086,.587,.064,awning)
      }
      if((id+floor)%2===0){
        block(0,y-.318,front+.196,w*.823,.068,.376,cream)
        block(0,y-.083,front+.352,w*.821,.045,.046,iron)
        for(let i=-2;i<=2;i++)block(i*w*.198,y-.215,front+.352,.029,.231,.027,iron)
        block(.071,y-.224,front+.228,w*.546,.188,.161,shade)
        for(let i=-2;i<=2;i++)block(.058+i*w*.109,y-.125,front+.274,.112,.108,.092,i%2?red:'#ffd240')
      }
      if(floor===2)block(0,y-.492,0,w+.066,.053,d+.071,pale)
    }
    for(const s of both){
      for(let floor=0;floor<levels;floor++){
        for(const j of both)block(s*(w/2+.015),floor*.945+.7,d*.226*j,.048,.506,.332,pane)
      }
      block(s*(w/2+.032),1.087,0,.064,.087,d+.115,pale)
    }
  }

  // Low-poly plane trees and slim poplars break up the repeating rooflines.
  function tree(x,z,h,type=0){
    canopy(g,x,z,h,type===1?1:0,type===2?3:type,.88)
  }
  function lamp(x,z){
    b(x,.707,z,.054,1.414,.054,iron)
    b(x,1.543,z,.182,.282,.182,'!#ffdb8f')
    roof(x,1.683,z,.295,.295,.151,.054,.054,iron)
  }
  function bench(x,z){
    for(const s of both)b(x+.356*s,.128,z,.062,.256,.339,iron)
    b(x,.28,z,.939,.067,.366,wood)
    b(x,.425,z-.16,.937,.243,.057,'#cb693a')
  }
  function fruit(x,z,tone){
    b(x,.233,z,1.244,.461,.571,wood)
    for(const s of both)b(x+s*.571,.749,z,.056,.784,.054,wood)
    for(let j=-1;j<=1;j++){
      b(x+j*.383,.477,z,.367,.071,.511,cream)
      for(const t of both)for(const k of both)ball(x+j*.383+t*.081,.547,z+k*.091,.099,.093,.101,[red,'#ffb21d','#91bc4b'][j+1],5)
    }
    for(let i=-3;i<=3;i++)for(const s of both)b(x+i*.204,1.098,z+s*.205,.204,.059,.475,i%2?tone:cream,0,.422*s)
  }
  // Each bank has one short delivery lane from the ring. Its closed end
  // is a single walkable stone court shared by the neighbouring shops.
  function quarter(side,z){
    const ring=21.22,back=30.96,end=26.8,north=z-.84,south=z+.84
    function pave(l,r,a,f){
      b(side*(l+r)/2,-.0525,(a+f)/2,r-l,.105,f-a,'#dfc5a2')
    }
    pave(ring,back,-11.4,north)
    pave(ring,back,south,10.45)
    pave(end,back,north,south)
    for(const [a,f] of [[-11.4,north],[south,10.45]]){
      b(side*(ring+.072),.006,(a+f)/2,.144,.018,f-a,cream)
    }
    for(const k of both){
      b(side*(ring+end)/2,.006,z+k*.907,end-ring,.018,.134,cream)
      b(side*(end+.298),.143,z+k*.609,.116,.286,.116,iron)
    }
    b(side*(end+.065),.006,z,.13,.018,1.674,cream)
    for(let j=-2;j<=2;j++)b(side*(ring+.647),-.097,z+.266*j,.56,.012,.134,cream)
    for(let i=0;i<3;i++)b(side*(22.937+1.222*i),-.097,z,.582,.012,.054,pale)
    b(side*30.876,.005,-.475,.155,.018,21.85,pale)
    b(side*26.089,.005,10.368,9.738,.018,.147,pale)
  }
  quarter(-1,-.55)
  quarter(1,-3.65)
  function garden(x,z,w,d){
    b(x,.0185,z,w,.037,d,'#89a366')
    for(const k of both)b(x+.248*w*k,.057,z,w*.477,.062,d*.897,k>0?'#a2b16f':'#a8ae60')
  }
  function parasol(x,z,tone){
    c(x,.672,z,.035,.042,1.343,wood,6)
    c(x,.472,z,.35,.35,.068,cream,10)
    c(x,1.236,z,.059,.767,.312,tone,8)
    c(x,1.073,z,.767,.767,.065,cream,8)
    for(const k of both)b(x+k*.487,.174,z,.24,.348,.273,wood)
  }

  // West: the river's old pumping station on a lawn of its own.
  const tx=-23.246,tz=-4.842
  b(tx,.018,tz,3.176,.047,4.378,'#66895c')
  b(tx,.046,tz+1.623,.992,.05,1.709,pale)
  b(tx,.184,tz,1.899,.348,1.959,wood)
  for(const s of both)for(const t of both){
    b(tx+s*.669,1.754,tz+t*.669,.318,3.221,.318,'#d46546')
    b(tx+s*.669,.433,tz+t*.669,.471,.268,.471,cream)
  }
  b(tx,1.894,tz,1.712,.14,1.712,cream)
  b(tx,3.219,tz,1.861,.291,1.861,wood)
  c(tx,3.42,tz,1.112,.944,.279,cream,12)
  c(tx,4.17,tz,1.008,1.038,1.369,'#c35630',12)
  for(const y of [3.624,4.66,4.847])c(tx,y,tz,1.049,1.049,.09,iron,12)
  for(let i=0;i<12;i++){
    const a=(i+.5)*Math.PI/6
    b(tx+Math.sin(a),4.146,tz+Math.cos(a),.222,.599,.061,pane,0,0,a)
  }
  c(tx,5.316,tz,.14,1.216,.959,dock.roofs[0],12)
  c(tx,5.996,tz,.021,.091,.539,iron,7)
  ball(tx,6.22,tz,.11,.126,.11,'#ffac2b',6)
  tree(-24.592,-6.442,2.863,1);tree(-21.913,-3.473,2.065,2)
  bench(-24.15,-2.607);lamp(-21.694,-2.491)

  // The bakery opens onto a planted court between the old water tower
  // and an L-shaped terrace of neighbouring houses.
  house(-29.154,-9.803,2.382,2.355,2,0)
  house(-26.87,-9.905,1.902,2.149,3,4)
  house(-24.799,-9.804,1.957,2.354,2,1)
  house(-29.155,-6.884,2.12,2.36,3,3,'',1)
  house(-29.155,-4.644,2.084,2.36,2,2,'ХЛЕБ',1)
  house(-29.197,-2.4,2.107,2.289,2,5,'',1)
  garden(-22.43,-9.414,1.752,2.938)
  tree(-22.772,-10.013,2.572,1);tree(-22.071,-8.961,1.954)
  tree(-26.569,-7.097,2.293);bench(-26.411,-6.246)
  parasol(-26.55,-4.679,red);parasol(-26.539,-2.868,shade)
  lamp(-27.254,-.657)
  // The south row shares a walk behind the flower shop and orchard.
  house(-29.242,-.303,1.751,2.201,2,4,'',1)
  house(-27.951,1.966,1.987,2.168,2,5)
  house(-25.978,1.96,1.679,2.154,2,3)
  house(-24.159,1.881,1.615,2.312,3,1)
  house(-22.398,2.032,1.587,2.01,2,6)
  house(-23.338,7.305,2.931,2.809,2,2,'ЦВЕТЫ')
  tree(-27.515,3.977,2.519,1);tree(-24.644,3.973,1.69)
  tree(-21.706,4.247,1.811,1);bench(-29.028,3.689)
  lamp(-24.928,5.441);tree(-21.637,8.927,1.862,1)
  garden(-25.742,7.577,1.094,3.338)
  tree(-25.747,6.387,2.001,1);tree(-25.76,8.652,2.333,2)
  for(const s of both){
    garden(-28.794+s*.914,7.641,1.357,4.294)
    for(let i=0;i<3;i++)tree(-28.794+s*1.031,6.182+i*1.274,2.042+i*.219,(i+(s>0?1:0))%3)
  }
  bench(-28.794,5.372);lamp(-27.307,9.492)

  // East: a staggered parade of houses, market square and drinking fountain.
  house(23.213,-9.293,2.717,2.652,3,2)
  house(25.605,-9.154,1.778,2.373,2,4)
  house(27.484,-9.235,1.703,2.537,3,0)
  house(29.744,-8.487,2.873,1.706,2,5,'',-1)
  house(29.744,-5.819,2.177,1.706,2,3,'',-1)
  garden(25.159,-6.011,2.947,1.983)
  tree(24.403,-6.115,2.667);tree(25.86,-5.662,1.774,1)
  tree(21.959,-7.002,1.974,1);bench(22.79,-5.296)
  lamp(27.414,-5.576);garden(29.548,-3.62,1.973,1.428)
  tree(29.622,-3.65,2.117,2)
  // Shop doors, stalls and cafe terraces share one open square.
  house(23.343,-1.341,2.369,1.976,2,4)
  house(25.771,-1.426,2.161,2.147,2,0)
  house(29.213,-1.173,2.122,2.398,2,3,'',-1)
  house(29.154,1.044,2.033,2.282,3,1,'',-1)
  house(29.089,3.347,2.309,2.167,2,6,'',-1)
  house(28.593,7.552,2.828,2.047,2,0)
  house(23.074,7.472,2.462,2.111,2,3,'',0,true)
  house(25.679,7.352,2.415,2.346,1,2)
  tree(30.18,8.869,1.881,1);lamp(26.908,6.41);tree(27.489,5.406,2.083,2)
  garden(25.029,9.757,4.182,.811)
  tree(23.829,9.63,1.853);tree(26.322,9.762,1.988,1)
  const fx=23.486,fz=2.754
  b(24.539,.009,2.892,5.613,.023,4.738,'#eccfa3')
  c(fx,.035,fz,1.171,1.171,.032,'#c6906d',12)
  c(fx,.051,fz,1.072,1.072,.023,cream,12)
  c(fx,.119,fz,.818,.882,.148,cream,16)
  basin(g,fx,fz,true)
  c(fx,.574,fz,.126,.218,.605,pale,10)
  c(fx,.331,fz,.217,.252,.072,'#21867e',16)
  c(fx,.382,fz,.215,.229,.031,'#f8ac37',16)
  c(fx,.813,fz,.179,.149,.066,'#21867e',16)
  c(fx,.906,fz,.351,.19,.183,cream,16)
  c(fx,1.007,fz,.316,.316,.035,'#5dc6ce',16)
  ball(fx,1.12,fz,.128,.146,.128,'#3a817a',7)
  c(fx,1.124,fz,.136,.136,.029,'#f8ac37',10)
  for(const s of both){
    tree(fx+1.469*s,.811,2.039,s===1?2:0)
    tree(fx+1.489*s,4.918,2.01,1)
  }
  bench(fx,4.613);lamp(24.829,3.568)
  fruit(26.417,1.469,'#ce4161');fruit(26.417,3.362,'#297679')
  parasol(28.646,5.508,red)

  // Short rear wings instead of a continuous riverside facade. Openings
  // on both sides of the little terrace connect the station to the water.
  house(-12.953,-8.455,2.19,1.73,2,0)
  house(-10.824,-8.52,1.806,1.596,2,1)
  house(3.029,-8.41,1.956,1.762,2,2)
  house(10.564,-8.477,1.985,1.761,2,6)
  house(12.918,-8.399,2.433,1.604,1,3)
  for(const k of both){
    if(k<0)continue
    garden(k*6.551,-8.211,1.992,1.574)
    tree(k*6.878,-8.232,1.782,k>0?0:2)
    tree(k*5.986,-8.341,2.194,1)
    bench(k*1.112,-8.894);lamp(k*1.758,-7.399)
  }
  parasol(0,-8.279,shade)

  // The two groups inside the bus loop face the main station road.
  house(-13.396,-1.981,1.411,2.65,3,2,'ЧАЙ')
  house(-11.832,-1.793,1.401,2.248,2,0,'МЁД')
  house(12.563,-1.928,2.879,2.566,2,1,'КНИГИ')
  for(const s of both){
    tree(11.594*s,-4.59,2.99,1)
    tree(12.539*s,-5.08,2.365)
    tree(13.548*s,-4.21,2.442,s===1?2:0)
    lamp(13.985*s,.159)
  }
}

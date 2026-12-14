import {rankingHall} from './ranking.js'
import {canopy,treePit} from './canopy.js'
import {dock,east,centre,sheds,terraceRoof} from './banks.js'
import {shopfront} from './facade.js'
// North of the old town. Coordinates are world-space, with the carriageways
// 105 mm below the pavements. The w material supplies the individual windows.
export function uptown(g){
  const {box:b,cyl:c,roof}=g
  const both=[-1,1],sand='#dbcaad',pale='#e1c497',white='#ffedd0',slate='#345794',ice='#edf5f3'
  let seed=31415
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const pick=arr=>arr[Math.floor(random()*arr.length)]

  // One unbroken asphalt sheet. Raised city blocks cut its surface into
  // avenues. Only the six through roads reach the southern boundary.
  const avenues=[-91,-61,-34.5,34.5,61,91]
  const cross=[-85.8,-70.8,-56.8]
  const rows=[[-83.85,-72.75],[-68.85,-58.75],[-54.85,-43]]
  const lots=[[-88.4,-63.6,3],[-58.4,-37.1,3],
    [-31.9,-17.2,2],[-13.8,13.8,4],[17.2,31.9,2],
    [37.1,58.4,3],[63.6,88.4,3],[93.6,106.45,2]]
  // The western edge is the quayside of the last through road, x = -91.
  b(8.2,-.1275,-66,203.6,.045,46,'~#67727a')
  function paint(x,z,w,d,tone=white){b(x,-.095,z,w,.014,d,tone)}
  for(const x of avenues){
    for(const [a,z] of rows){
      for(let i=0;i<3;i++)paint(x,a+1.92+(z-a-3.84)*i/2,.112,1.614)
    }
  }
  for(const z of cross){
    for(const [a,f] of lots){
      const count=Math.round((f-a)/4.39)
      for(let i=0;i<count;i++)paint(a+(i+.5)*(f-a)/count,z,2.123,.11)
    }
  }
  // The two narrow inner boulevards end at a T junction. Only the eastern
  // hillside has a peripheral loop and a car exit through the verge.
  const medians=[[108.225,3.55],[-15.5,3.4],[15.5,3.4]]
  for(const [x,w] of medians){
    b(x,-.057,-48.925,w,.114,11.85,sand)
    for(let i=0;i<7;i++)paint(x,-83.024+3.71*i,.094,1.514)
  }
  for(const [x,y] of [[-93.6,51.84],[54.16,110]])
    b((x+y)/2,-.057,-88.375,y-x,.114,1.25,'#91a755')

  // Keep three seeded choices per tree so that shopfronts stay in place.
  function tree(x,z,h){
    canopy(g,x,z,h,pick([0,1,0,1,3]),pick([0,1,0,1,2,3,4]),.84+.19*random())
  }
  function park(x,z,w,d){
    b(x,.044,z,w,.088,d,'#89a366')
    b(x,.093,z,.649,.046,d,pale)
    for(const k of both){
      for(let i=-1;i<2;i++)tree(x+k*w*.272,z+i*d*.314,1.92+random()*1.717)
    }
  }
  // The upper bank steps from low brick sheds to the central tiled
  // neighbourhood, then terraces and the glass offices to the east.
  function home(x,z,w,d,h,variant){
    const bank=x< -15?dock:x>15?east:centre
    const col=pick(bank.walls),tile=pick(bank.roofs),face=z+d/2
    if(bank===dock&&variant!==3){
      w+=.69
      h=1.8+(h-2)*.689
      b(x,h/2,z,w,h,d,'w'+col)
      b(x,h-.048,z,w+.173,.147,d+.159,white)
      sheds(g,x,h,z,w+.12,d+.116,variant,col,tile)
      shopfront(g,x,face,w,1,col,white,tile,variant)
      b(x,1.126,face+.177,w*.906,.104,.525,variant===1?'#d3612d':tile)
      return
    }
    b(x,h/2,z,w,h,d,'w'+col)
    b(x,.146,z,w+.074,.292,d+.117,'#b5967d')
    b(x,h-.036,z,w+.23,.169,d+.21,bank===east?ice:white)
    if(bank===east){
      terraceRoof(g,x,h+.046,z,w,d,variant,tile)
    }else if(h<=5 && variant!==3){
      roof(x,h+.038,z,w+.324,d+.303,.685+(variant%2)*.42,variant?w*.772:.31,variant?.195:d*.754,tile)
      b(x-w*.213,h+.731,z-.494,.452,1.427,.511,'#ae5b40')
    }else{
      b(x,h+.106,z,w-.253,.182,d-.251,tile)
      b(x+w*.219,h+.411,z-.214,w*.34,.619,d*.421,col)
    }
    if(variant%2){
      b(x-w*.268,h*.497,face,.449,h,.363,bank===east?tile:white)
      for(let i=2;i<h;i+=2)b(x+.472,i,face,w*.534,.134,.589,bank===east?ice:white)
    }else{
      shopfront(g,x,face,w,1,col,bank===east?ice:white,tile,variant)
      b(x,1.127,face+.137,w*.917,.116,.507,tile)
    }
  }
  // A lower business district surrounds the gold-topped ranking tower.
  function office(x,z,w,d,h,style){
    const tone=pick(east.walls),trim=pick([ice,slate,'#b0d2e2','#eff1e9'])
    if(style!==0)h-=1.5
    b(x,h*.5,z,w,h,d,'w'+tone)
    b(x,.537,z,w+.441,1.074,d+.443,slate)
    b(x,1.064,z,w+.73,.212,d+.707,ice)
    b(x,h,z,w+.253,.241,d+.265,ice)
    terraceRoof(g,x,h+.119,z,w,d,style,east.roofs[style])
    for(let i=3;i<h;i+=style===1?3:2)b(x,i,z,w+.154,.121,d+.152,trim)
    for(const k of both){
      const X=x+k*w*(style===2?.329:.468)
      b(X,h*.5+.083,z+d*.495,.222,h+.135,.287,style===3?slate:trim)
    }
    if(style<2)b(x-w*.5,h*.414,z-.166,.294,h*.786,d*.431,'#9bc3c9')
  }
  function drum(x,z,h,r){
    const n=14
    c(x,h/2,z,r,r,h,'w#659bc1',n)
    for(let i=1;i<=h;i+=2)c(x,i,z,r+.089,r+.089,.172,'#d3edea',n)
    c(x,h+.177,z,r+.183,r+.183,.389,slate,n)
    c(x,h+.71,z,r*.74,r*.74,.803,'@#5176ae',n)
    c(x,h+1.207,z,r*.815,r*.815,.245,ice,n)
    c(x,h+1.52,z,r*.536,r*.536,.516,'#62898e',n)
  }
  function slope(x,z,h,w,d,side){
    const pitch=.693*side
    b(x,h/2,z,w,h,d,'w#659bc1')
    for(let i=-3;i<=3;i++){
      const xx=i*w/7,H=h+w*.347+xx*pitch
      b(x+xx,(h+H)/2,z,w/7,H-h,d,'#84b0d4')
      b(x+xx,H*.5,z+d*.506,.106,H,.173,i%2?ice:'#bfdad3')
    }
    b(x,h+w*.347+.108,z,w*1.27,.37,d+.281,ice,0,0,0,Math.atan(pitch))
    for(let i=0;i<3;i++)b(x,h+w*.347+.35,z+(i-1)*d*.28,w*1.024,.086,d*.249,slate,0,0,0,Math.atan(pitch))
  }
  // On the coast, small boathouses and gardens alternate with open
  // walks. One low roof here leaves a view down the entire avenue.
  function marina(x,z,w,d,style){
    if(style===0){
      b(x,.033,z,w-.715,.066,d-.594,'#9fb45b')
      b(x,.071,z,w-.681,.076,.88,pale)
      for(const k of both){
        tree(x+k*w*.254,z+k*d*.239,1.75+random()*.791)
        b(x-k*w*.24,.214,z+k*.951,1.369,.423,.466,'#b16b41')
      }
      return
    }
    const length=w*.674,depth=d*.518
    const tone=pick(dock.walls)
    b(x,.866,z,length,1.732,depth,tone)
    roof(x,1.704,z,length+.329,depth+.469,.759,length*.689,.113,pick(dock.roofs))
    b(x,.713,z+depth*.5,length*.664,1.254,.139,'@#355b68')
    for(const k of both)b(x+k*length*.357,.816,z+depth*.5,.137,1.63,.248,white)
    b(x,1.485,z+depth*.5+.129,length*.847,.151,.653,white,0,.21)
    if(style===2)tree(x-length*.599,z-.196,2.223)
  }
  for(let row=0;row<rows.length;row++){
    const [a,f]=rows[row]
    for(let block=0;block<lots.length;block++){
      const [l,r,n]=lots[block], dx=(r-l)/n, dz=(f-a)/2
      b((l+r)/2,-.053,(a+f)/2,r-l,.106,f-a,sand)
      if(row===2&&(l===-88.4||l===-13.8))continue
      b((l+r)/2,.012,f-.136,r-l-.131,.024,.241,white)
      for(let j=0;j<2;j++)for(let i=0;i<n;i++){
        const x=l+(i+.5)*dx, z=a+(j+.5)*dz
        if(l===37.1 && row===1 && i===0){
          if(j===0)rankingHall(g)
          continue
        }
        if(l===-88.4 && (i===0 || (row===1&&j===1) || (row===2&&i===1))){
          marina(x,z,dx,dz,(i+2*row+j)%3)
          continue
        }
        if(row===1&&j===0&&i===1&&l===17.2){drum(x,z,11,2.064);continue}
        if(row===1&&j===1&&i===2&&l===37.1){drum(x,z,14,2.017);continue}
        if(row===0&&j===0&&i===2&&l===37.1){slope(x,z,14,4.953,3.912,-1);continue}
        if((row===2&&j===1&&i===1&&[-58.4,-13.8,37.1,63.6].includes(l))||
           (j===0&&row===1&&i===0&&[-58.4,17.2,93.6].includes(l))||
           (l<0&&((row===0&&j===1&&i===1)||(row===1&&j===1&&i===2)))){
          park(x,z,dx-1.04,dz-1.099)
          continue
        }
        const X=x+(random()-.5)*.414,Z=z+(random()-.5)*.423
        const w=Math.min(dx-2.15,dx*(.596+.206*random())),d=dz*(.576+.191*random())
        // Low waterfront opening to the west. The east steps up towards
        // the ranking tower, with an unobstructed approach from the south.
        const peak=Math.max(0,1-Math.abs(X-47)/34)
        const depth=(2-row)*.5+(1-j)*.17
        const h=X<15
          ? (row===0 && i===0 && j===0 && l===-58.4 ? 6 : 2+Math.floor(random()*(row===2?3:4)))
          : Math.floor((X>84?2:3)+random()*3+peak*(3.4+depth*4.9+random()*4.45))
        const style=Math.floor(random()*4)
        if(h>=9)office(X,Z,w,d,h,style)
        else home(X,Z,w,d,h,style)
      }
      for(let j=0;j<n;j++){
        const u=l+j*dx+(j?.01:.574)
        treePit(g,u,f-.013)
        tree(u,f-.013,1.442+.924*random())
      }
      for(let j=1;j<n;j++)tree(l+j*dx,(a+f)/2,1.827+1.211*random())
    }
  }
  for(const [x] of medians){
    b(x,.034,-48.917,2.481,.068,9.512,'#92ae52')
    for(let i=0;i<4;i++)tree(x+.48*(i%2?1:-1),-52.465+i*2.285,2.458+.95*random())
  }
  for(const k of both){
    for(const road of avenues)for(const [a,f] of rows){
      if(road===-91&&k===-1)continue
      const x=road+3.017*k,z=a+1.084
      b(x,1.043,z,.104,2.086,.104,slate)
      b(x-.147*k,2.103,z,.434,.241,.163,'!#ffda82')
      b(x,1.181,f-1.375,.172,2.364,.172,slate)
      b(x,2.284,f-1.375,.583,.445,.237,'@#397d7c')
    }
  }
}

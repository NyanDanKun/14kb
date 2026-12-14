import {hillside} from './hillside.js'
// d measures distance north from the back kerb. The western shore meets
// the city at (-94, -.14, -89). The shared sea plane lives in metro.js.
export function ridge(g){
  const {box,tri,cyl,ball,roof}=g
  const {sin,cos,min,max,floor,abs}=Math
  let seed=17891
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const pick=a=>a[floor(rand()*a.length)]
  const rock='#d0ae82',sand='#e3bc84',ivory='#fff3d3',mist='#b4d6cf',terra='#df7851',wood='#a4603e'
  const hedge='#438659',pine='#246853',lagoon='#5ccaca',glass='@#689f9e',deep='#4f8794'
  const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(c,d,a,col)}
  const ground=['#a7c669','#b9cb6b','#96be68','#a0bf61','#adc767']
  const grove=['#79ad66','#83b068','#6da46b','#91b565']
  const near=['#70a384','#80ad89','#72a686','#8bb18a']
  const far=['#8baeb1','#a4bbc0','#94b2b3','#96b6bd']
  // The fields rise gently until the eastern foothills, then steepen in steps.
  const plain=(x,d)=>-.14+min(1,d/9)*(.46+.27*sin(.115*x+.07*d)+.15*cos(.157*x-.08*d))
  function rise(x,d){
    if(!d)return -.14
    const side=min(1,max(0,(x-7+3*sin(.075*d))/57))
    const profile=side*side*(3-2*side)
    const base=plain(x,d)*(1-profile)
    const ripple=sin(.079*x+.118*d)+.54*cos(.133*x-.117*d)+.21*sin(x*.32)
    if(d>=60){
      const back=d>70
      return base+min(36.8,profile*((back?30.2:22.5)+(back?3.6:2.8)*ripple+
        (rand()-.5)*(back?6.4:3.5)+(d===81?-2:0)))
    }
    const y=.373*d+.91*sin(.455*d-.83)+ripple*(.52+d*.032)
    return base+max(.05,min(21.5,y+(rand()-.5)*.61))*profile
  }
  const fields=['#d7c56d','#a2bd60','#afc766','#9abb59','#cbc565','#96b568']
  const grid=[]
  for(let j=0;j<=20;j++){
    const d=j===20?81:j*4
    const row=grid[j]=[]
    for(let i=0;i<=33;i++){
      const x=i*5
      row.push([x,rise(x,d),-89-d])
      if(!i||!j)continue
      const prev=grid[j-1]
      const palette=x<15?fields:d>71?far:d>=60?near:d>=39?grove:ground
      const col=pick(palette)
      tri(prev[i-1],prev[i],row[i],col)
      tri(prev[i-1],row[i],row[i-1],rand()>.45?pick(palette):col)
    }
  }
  function height(x,d){
    const ix=x/5,iz=d/4,i=floor(ix),j=floor(iz),u=ix-i,v=iz-j
    const a=grid[j],b=grid[j+1]
    return a[i][1]*(1-max(u,v))+b[i+1][1]*min(u,v)+(u>v?a[i+1][1]:b[i][1])*abs(u-v)
  }

  // A pair of coves, a narrow headland and ribbons of sand and shallow water.
  const shore=[-94,-89,-80,-69,-62,-58,-56,-57,-61,-68,-64,-54,-46,-40,-37,-36,-38,-35,-26,-16,-6]
  const coastColours=['#81dcca','#caeee0','#ffdf9c','#efce84']
  let prev
  for(let j=0;j<shore.length;j++){
    const x=shore[j],d=j===20?81:j*4,z=-89-d,s=min(1,d*.127)
    const edge=[[x-5.63*s,-1.134,z],[x-3.53*s,-1.114,z],[x-2.92*s,-1.097,z],[x-1.21*s,-.542,z]]
    for(let i=0;i<10;i++){
      const u=x*(1-i*.1)
      edge.push([u,plain(u,d),z])
    }
    edge.push(grid[j][0])
    if(j)for(let i=0;i<edge.length-1;i++){
      const col=i<4?coastColours[i]:fields[(floor(i/2)*5+floor(j/3)*3+i)%fields.length]
      quad(prev[i],prev[i+1],edge[i+1],edge[i],col)
    }
    prev=edge
  }
  // Sparse hedgerows follow the edges of the larger open fields.
  for(const [j,i] of [[2,2],[3,8],[6,5],[8,1],[10,7],[12,3],[14,8]]){
    const d=j*4
    for(let k=0;k<5;k++){
      const x=shore[j]*(1-i*.1)+k*1.86
      const h=1.223+rand()*1.189,y=plain(x,d),z=-89-d
      cyl(x,y+h*.27,z,h*.069,h*.085,h*.73,wood,5)
      ball(x,y+h*.718,z,h*.447,h*.42,h*.42,pick([hedge,'#659c44','#8caa4d']),5)
    }
  }
  // Two panels per sail, with a crease to catch the raking light.
  function yacht(x,z,k,bow){
    const p=(u,v,w=0)=>[x+bow*u*k,-1.16+v*k,z+w*k]
    const hull=(u,v,w,l,h,d,col)=>box(...p(u,v,w),l*k,h*k,d*k,col)
    hull(0,.308,0,5.81,.574,1.452,ivory)
    hull(-.113,.134,0,5.747,.223,1.49,deep)
    hull(-.475,.699,0,2.343,.368,.978,'#dbe0d7')
    hull(.321,4,0,.109,7.5,.098,wood)
    const sail=(top,foot,outer,fold)=>{
      tri(top,fold,foot,'#e5f2f5')
      tri(top,outer,fold,'#fffaf0')
    }
    sail(p(.144,7.512),p(.144,1.273),p(-3.146,1.185),p(-1.565,1.096,.44))
    sail(p(.503,6.277),p(.503,1.234),p(3.288,.718),p(1.936,.828,.365))
    tri(p(.286,7.724),p(-1.166,7.516),p(.286,7.222),terra)
    for(const side of [-1,1])tri(p(2.57,.059,.66*side),p(-3,.059,.925*side),p(-6.8,.059,1.827*side),'#a8e7dd')
  }
  for(const boat of [[-119,-101,.89,1],[-82,-116,.78,-1],[-114,-133,.562,1],
    [-73,-151,.94,1],[-44,-161,.614,-1],[-143,-139,.733,-1]])yacht(...boat)
  function islet(x,z,k){
    for(let i=-2;i<=2;i++){
      const u=x+i*3.428*k,v=z+cos(i*2)*1.27*k,r=(3.7+rand())*k
      const h=(1.57-.51*abs(i)+rand()*.65)*k
      cyl(u,-1.139,v,r*1.4,r*1.412,.07,'#64d0c5',9)
      cyl(u,-1.17+h/2,v,r*.672,r,h,sand,9)
      cyl(u,-1.17+h,v,r*.527,r*.742,.26*k,pick(grove),9)
      if(i)ball(u,-1.11+h,v,1.578*k,1.056*k,1.188*k,hedge,6)
      else if(k>1){
        const top=-1.17+h
        cyl(u,top+2.135,v,.927,1.426,4.31,ivory,10)
        cyl(u,top+2.687,v,1.089,1.241,1.073,terra,10)
        cyl(u,top+4.433,v,1.285,1.063,.355,deep,10)
        cyl(u,top+5.014,v,.746,.746,.859,'!#ffd782',8)
        cyl(u,top+5.843,v,.08,1.091,.854,terra,8)
      }
    }
  }
  islet(-120,-156,1.073)
  islet(-88,-163,.58)
  islet(-155,-121,.705)
  for(let i=0;i<49;i++){
    const j=1+i%18,z=-89-j*4,x=-160+(148+shore[j])*sin(i*4.242)**2
    const w=.61+.035*(i%23)
    tri([x-w,-1.111,z],[x+w,-1.111,z],[x+w*.43,-1.111,z-.518],'#a6e4de')
  }

  // Banked lanes. The pale edge and stone apron turn into a visible ribbon
  // at grazing angles without a decal or a second terrain mesh.
  function lane(points){
    let last
    const sample=(i,t,k)=>{
      const a=points[max(0,i-1)][k],b=points[i][k],c=points[i+1][k],d=points[min(points.length-1,i+2)][k]
      return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
    }
    for(let i=0;i<points.length-1;i++){
      const n=Math.ceil(Math.hypot(points[i+1][0]-points[i][0],points[i+1][1]-points[i][1])/1.35)
      for(let j=0;j<n;j++){
        const t=j/n,x=sample(i,t,0),d=sample(i,t,1)
        const dx=sample(i,t+.01,0)-x,dd=sample(i,t+.01,1)-d,l=Math.hypot(dx,dd)
        const at=k=>!d?[x-k,0]:[x-k*dd/l,max(0,d+k*dx/l)]
        const top=!d?-.104:max(height(x,d),height(...at(-1.14)),height(...at(1.14)))+.148-max(0,d-54)*.72
        const edge=k=>{
          const [u,v]=at(k)
          return [u,top,-89-v]
        }
        const section=[edge(-1.16),edge(-.963),edge(.963),edge(1.16)]
        for(const k of [-1.155,1.155]){
          const p=edge(k);p[1]=max(-.14,p[1]-1.95)
          if(k<0)section.unshift(p)
          else section.push(p)
        }
        if(last)for(let k=0;k<5;k++)quad(last[k],last[k+1],section[k+1],section[k],
          [sand,ivory,'#78868a',ivory,sand][k])
        last=section
      }
    }
  }
  lane([[53,0],[56,5],[70,9],[78,14],[75,18],[47,21],[39,25],[40,28],
    [48,30],[80,33],[91,37],[92,41],[81,45],[60,48],[49,51],[44,57]])

  // Slender Italian cypresses. Two tapering, faceted crowns share one seam.
  function cypress(x,d,h){
    const y=height(x,d)-.19,z=-89-d
    const col=pick([pine,'#317755','#397d55','#246756'])
    const r=.134*h
    const low=[x,y,z],peak=[x+.042*h,y+h,z]
    const rim=a=>[x+r*cos(a),y+h*.356,z+r*sin(a)]
    for(let i=0;i<6;i++){
      const a=rim(i*Math.PI/3),b=rim((i+1)*Math.PI/3)
      tri(a,b,peak,col);tri(low,b,a,pine)
    }
  }
  function cluster(x,d,h){
    for(const i of [-1,0,1])cypress(x+i*h*.245,d+rand()*.9,h*(i?rand()*.38+.46:1))
  }
  function villa(x,d,k,style){
    const z=-89-d,modern=style===0
    const paint=pick([ivory,'#fff7e4','#ffdfab','#f9d2a4'])
    const levels=[]
    for(const a of [-5.8,0,5.8])for(const b of [-3.3,3.3])levels.push(height(x+a*k,d+b*k))
    const base=max(...levels)+.115,depth=base-min(...levels)+.127
    const at=(u,y,q)=>[x+u*k,base+y*k,z+q*k]
    const block=(u,v,q,w,h,l,c)=>box(...at(u,v,q),w*k,h*k,l*k,c)
    box(x,base-depth/2,z,11.6*k,depth,6.6*k,rock)
    // Stepped garden walls below the projecting terraces.
    if(depth>1.9*k){
      box(x,base-depth*.759,z+.294*k,11.974*k,depth*.48,7.02*k,'#ce9b6e')
      box(x,base-depth*.529,z+.294*k,12.075*k,.173*k,7.118*k,ivory)
      block(0,-depth*.514/k+.21,3.636,11.773,.486,.476,hedge)
    }
    block(0,.065,0,11.82,.25,6.78,ivory)
    block(0,-.277,3.315,11.67,.415,.09,sand)
    block(-.49,1.479,-.951,8.784,2.623,4.24,paint)
    block(-.41,1.471,1.185,8.034,1.903,.179,glass)
    block(3.922,1.471,-.841,.145,1.926,3.696,deep)
    if(modern){
      const side=rand()>.5?1:-1
      if(d>17){
        block(-side*3.193,4.338,-.518,3.572,.237,3.836,wood)
        for(const j of [-1,1])block(-side*3.159+j*1.535,3.55,1.211,.151,1.373,.151,wood)
      }
      block(-.488,2.787,-.619,10.497,.381,5.757,ivory)
      block(-.614,2.535,1.355,8.725,.194,.733,wood)
      for(let j=-3;j<=3;j++)block(j*1.234-.418,1.467,1.302,.138,2.013,.137,deep)
      block(side*1.834,4.003,-1.002,5.821,2.08,3.847,paint)
      block(side*1.876,3.978,.926,5.164,1.561,.153,deep)
      block(side*1.876,3.98,1.02,4.832,1.287,.08,glass)
      if(x===94){
        block(side*1.876,3.978,-2.947,4.81,1.47,.107,deep)
        for(let j=-1;j<=1;j++)block(side*1.876+j*1.538,3.978,-3.017,1.392,1.272,.073,glass)
        block(-.39,1.4,-3.106,7.876,2.025,.094,deep)
        for(let j=-2;j<=2;j++)block(-.39+j*1.539,1.4,-3.168,1.398,1.876,.078,glass)
      }
      block(side*1.889,5.087,-.548,7.341,.395,5.266,ivory)
      block(side*1.889,5.265,-.558,6.869,.077,4.732,mist)
      block(-side*2.907,3.227,.309,2.864,.608,.73,hedge)
      for(let j=0;j<3;j++)block(side*(3.362+j*.351),3.994,1.103,.174,1.98,.225,wood)
      // The vertical glass face keeps the infinity pool visible from street level.
      block(-1.624,.284,2.394,6.814,.288,2.112,ivory)
      block(-1.624,.352,2.478,6.424,.213,2.056,lagoon)
      block(-1.624,.001,3.504,6.41,.693,.07,'#3eb5c8')
      block(-1.624,.352,3.537,6.44,.084,.052,'#bdfbfe')
      for(let i=0;i<2;i++)block(2.674+i*1.108,.388,2.38,.679,.356,1.521,i?mist:ivory)
      cypress(x-5.098*k,d+.279*k,5.23*k+depth*.37)
    }else{
      // Broad cantilever on the lower slopes. The clerestory leans
      // uphill with the terrain and leaves a deep shadow over the deck.
      const side=x%2?1:-1,rise=style===1?1.66:2.62
      const half=4.392,tilt=side*Math.atan(rise/(2*half))
      for(const i of [-1,1]){
        const q=-.951+i*2.12
        tri(at(-side*half-.49,2.784,q),at(side*half-.49,2.784,q),
            at(side*half-.49,2.784+rise,q),i>0?deep:paint)
      }
      block(-.49+side*half,2.784+rise*.5,-.951,.088,rise,4.22,glass)
      box(...at(-.49,2.802+rise/2,-.627),11.42*k,.388*k,5.97*k,ivory,0,0,0,tilt)
      box(...at(-.49,2.969+rise/2,-.637),11.21*k,.134*k,5.893*k,mist,0,0,0,tilt)
      block(3.309*side-.49,2.64,-.4,.719,1.57+2*rise,1.226,wood)
      for(let i=-2;i<=2;i++)block(i*1.854-.417,1.47,1.33,.236,1.942,.157,paint)
      for(let i=0;i<3;i++)block(side*(1.94+i*.37)-.49,2.85+rise*.318,1.227,.117,rise*.765,.166,wood)
      block(-.479,.536,2.897,8.34,.654,.837,hedge)
      if(x%2)block(-.479,2.336,1.639,8.619,.17,1.118,'#ca8b4b')
    }
    cluster(x+k*(x===94?4.49:6.16),d+(x===94?7.61:1.47*k),4.214*k)
  }
  // Only the sunny eastern slope is built up.
  for(const site of [
    [32,11,.985,1],[55,14,.814,0],[94,15,1.042,0],[111,9,.839,1],[139,13,1.434,0],
    [24,28,.786,1],[63,26,.994,0],
    [78,26,.839,1],[124,23,1.04,1],[149,29,1.251,0],
    [18,43,.756,2],[39,42,.908,0],[57,39,1.182,0],
    [76,39,1.031,1],[102,50,1.154,0],[128,43,1.238,2],[149,52,1.201,0]
  ])villa(...site)
  hillside(g,height)

  // Pockets of trees and small white cottages beyond the large villas.
  for(let i=2;i<=10;i++){
    const x=i*13.63+rand()*4,d=53+rand()*3
    if(abs(x-48)<7)continue
    for(let j=0;j<3;j++){
      const a=x+(j-1)*3.542,k=.773+rand()*.596,y=height(a,d),z=-89-d
      box(a,y+.659*k,z,2.866*k,2.579*k,2.978*k,ivory)
      box(a,y+1.336*k,z+1.504*k,1.877*k,.63*k,.082,glass)
      roof(a,y+1.913*k,z,3.162*k,3.35*k,.91*k,1.665*k,.182,rand()>.48?mist:wood)
    }
    cluster(x-5.548,d+1,3.944)
  }
  for(const [x,d] of [[16,15],[29,19],[44,35],[66,4],[86,20],[87,52],
    [86,5],[117,33],[134,7],[139,36],[154,19]]){
    cluster(x,d,3.654+rand()*3)
    const a=x-3,y=height(a,d),z=-89-d
    cyl(a,y+1.043,z,.172,.31,2.727,wood,6)
    ball(a,y+2.559,z,2.327,1.326,1.916,pick([hedge,'#7fab46','#88b654']),6)
  }
}

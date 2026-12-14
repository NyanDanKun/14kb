// Roof families continue across the river. Wall and roof picks use the
// existing lot generators, while all details below are deterministic.
export const dock={
  walls:['#efc3a1','#bb6440','#c79574','#edb678','#e4ccaf','#c9703d'],
  roofs:['#2d4859','#486373','#536476','#425567','#354253']
}
export const east={
  walls:['#d8e8ef','#abcedb','#84b0d4','#d1dde5','#659bc1','#98bbdd'],
  roofs:['#3a5c94','#5176ae','#29578d','#678ab9','#345794']
}
export const centre={
  walls:['#f6d48f','#efcda1','#ddb382','#efd8b0','#eac88d','#f5dcae'],
  roofs:['#b76441','#b65a38','#d27c4b','#934732','#c46842']
}

// The big factory has four bays. Smaller workshops repeat its slope,
// with only two or three bays and a thin glazed face under each ridge.
export function sheds({box,tri},x,y,z,w,d,style,wall,tile){
  const n=style===2&&w>4.35?3:2,step=w/n,rise=Math.min(1.42,step*.574)
  const back=z-d/2,front=z+d/2,peak=y+rise
  for(let i=0;i<n;i++){
    const a=x-w/2+i*step,b=a+step
    tri([a,y,front],[b,y,front],[b,peak,front],wall)
    tri([a,y,back],[b,peak,back],[b,y,back],wall)
    const top=[b,peak,front],far=[b,peak,back],edge=[b,y,back]
    tri([b,y,front],edge,top,'@#355567')
    tri(top,edge,far,'@#355567')
    box((a+b)/2,y+rise/2,z,Math.hypot(step,rise)+.093,.127,d+.191,tile,0,0,0,Math.atan2(rise,step))
  }
  if(style===0){
    const X=x-w*.395,Z=z-d*.28
    box(X,y+.924,Z,.416,1.974,.447,'#b45632')
    box(X,y+1.89,Z,.511,.166,.546,tile)
  }
}

// The recessed pavilion exposes a terrace on either the street side or
// the river side. Tall offices have a second setback, low shops only one.
export function terraceRoof({box,tri},x,y,z,w,d,style,tile){
  const white='#edf5f3',side=style===1?1:-1
  // Some blocks step down to a planted deck, others end in a single
  // sloping glass canopy. Keep clear of the roof edge on narrow lots.
  if(style===0){
    box(x,y+.047,z,w,.102,d,tile)
    box(x+.112*w,y+.12,z,.672*w,.094,.81*d,'#759965')
    box(x-.267*w,y+.268,z,.299*w,.384,.832*d,white)
    box(x-.267*w,y+.474,z,.239*w,.064,.746*d,'#609bc0')
    return
  }
  if(style===2){
    box(x,y+.081,z,w,.172,d,tile)
    const h=.22*w
    const span=w*.39,pitch=.197,step=span*Math.tan(pitch)
    const mid=y+h*.89,low=mid-step
    box(x,(y+low)/2,z,2*span,low-y,d*.81,'l#4070a3')
    for(const sign of [-1,1]){
      const edge=z+sign*d*.405
      tri([x-span,low,edge],[x+span,low,edge],[x-span,mid+step,edge],'l#4070a3')
    }
    box(x,y+h*.89,z,w+.033,.184,d+.109,white,0,0,0,-pitch)
    box(x-span,mid,z,.093,2*step,d*.81,'#426099')
    return
  }
  const tiers=y>8?2:1
  for(let i=0;i<tiers;i++){
    const dx=side*w*.134,dz=-d*.106
    const h=i===0&&tiers===2?1.84:1.01
    box(x,y+.05,z,w+.11,.114,d+.12,tile)
    x+=dx;z+=dz;w*=.594;d*=style===1?.484:.65
    box(x,y+h/2,z,w,h,d,i===0&&tiers===2?'w#84b0d4':style===3?'l#5489bd':'@#5489bd')
    y+=h
    box(x,y,z,w+.23,.139,d+.209,white)
  }
}

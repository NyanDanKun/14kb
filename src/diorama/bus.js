// Ground under the centre of the body is the origin. The nose points down +X.
export function bus(g,paint='#ffac13',route='14'){
  const {box,cyl,rod,sign}=g
  const ivory='#fff1ce', stripe='#e84e31', brass='#eea546', trim='#a7b8b7'
  const ink='#192635', tyre='#262436', glass='#20435a', sky='#51839a'
  const half=Math.PI/2, white='!#ffffce', ruby='!#ff4232'
  const sides=[-1,1]

  // Rolled lower body, wraparound belt and two-piece enamel roof.
  box(0,.235,0,3.94,.19,1.05,ink,.08)
  box(0,.498,0,4.56,.515,1.325,paint,.123)
  box(0,.643,0,4.575,.087,1.343,stripe,.038)
  // Open panoramic roof: the same coloured blocks are visible through the
  // windows, from above and on the platforms, including the empty return.
  box(0,.737,0,4.43,.051,1.236,ink)
  for(const s of sides){
    box(s*2.16,1.095,0,.172,.665,1.28,glass,.065)
    box(s*2.113,1.446,0,.31,.176,1.298,paint,.065)
    box(s*2.11,1.56,0,.357,.135,1.385,ivory,.065)
    box(-.005,1.409,s*.618,4.414,.139,.095,paint,.04)
    box(-.005,1.53,s*.626,4.464,.134,.139,ivory,.035)
    box(-.27,.758,s*.646,3.724,.079,.069,ivory,.018)
  }

  for(const s of sides){
    const side=(x,y,z,w,h,d,c,r=0)=>box(x,y,s*z,w,h,d,c,r)
    const disc=(x,y,z,r,t,c,n=16)=>cyl(x,y,s*z,r,r,t,c,n,half)

    // Recessed wheel wells, rubber, cream rims and painted hubcaps.
    for(const x of [-1.43,.90]){
      disc(x,.339,.656,.336,.049,'#78402e',20)
      disc(x,.30,.673,.30,.107,(x>0?'%':'')+tyre,24)
      disc(x,.30,.728,.184,.012,(x>0?'%':'')+ivory)
      disc(x,.30,.736,.134,.006,(x>0?'%':'')+stripe)
      disc(x,.30,.739,.079,.002,(x>0?'%':'')+trim,12)
    }
    side(-.21,.30,.664,1.68,.034,.015,brass)
    side(-.21,.442,.667,.637,.243,.018,stripe,.009)
    sign(-.21,.442,s*.68,.6,.211,'TCP',ivory,stripe,s===1?0:Math.PI)
    for(let i=0;i<3;i++)side(-1.948,.415+i*.058,.663,.254,.024,.015,'#9f5d33')

    for(let i=0;i<6;i++)
      side(-2.12+i*.704,1.074,.637,.052,.575,.064,ivory)
    side(-.346,.795,.679,3.63,.041,.079,ivory,.018)
    // Twin folding doors with lower step windows.
    if(s<0)side(1.78,1.071,.623,.656,.574,.055,glass,.027)
    for(const x of [1.63,1.932]){
      const mark=s>0?'^':''
      side(x,.818,.696,.278,1.097,.022,mark+paint)
      side(x,1.067,.71,.219,.512,.012,mark+glass)
      side(x,1.271,.718,.219,.104,.008,mark+sky)
      side(x,.54,.71,.19,.355,.012,mark+glass)
    }
    side(1.78,.246,.69,.68,.046,.099,trim)
    for(const x of [-2.14,2.14])side(x,1.066,.581,.118,.568,.121,paint,.054)
    // Small round mirrors outside the windscreen pillars.
    rod(2.119,1.237,s*.617,2.25,1.197,s*.71,.016,ink)
    side(2.25,1.14,.705,.094,.145,.067,ink,.033)
  }

  for(const s of sides){
    box(2.25,1.243,s*.286,.014,.153,.494,sky)
    box(2.266,.999,s*.524,.06,.38,.054,ivory,.026)
    rod(2.264,.855,s*.133,2.264,.977,s*.376,.012,ink)
    // Headlamp positions double as anchors for the night beams.
    cyl(2.282,.51,s*.43,.119,.119,.063,ink,16,0,0,half)
    cyl(2.316,.51,s*.43,.089,.089,.028,white,16,0,0,half)
    box(-2.279,.50,s*.466,.049,.173,.095,ruby,.024)
    box(s*2.261,.286,0,.178,.115,1.338,trim,.057)
    box(s*2.324,.301,0,.05,.049,1.072,ink,.024)
  }
  box(2.249,1.07,0,.04,.549,.049,ivory)
  box(2.285,.504,0,.037,.194,.47,ink,.018)
  for(let i=-1;i<=1;i++)box(2.31,.509+i*.055,0,.019,.018,.419,trim)
  for(const s of sides){
    box(s*2.267,1.436,0,.11,.223,.759,ivory,.054)
    sign(s*2.325,1.436,0,.65,.18,route,'#ffdf79',ink,s*half)
  }

}

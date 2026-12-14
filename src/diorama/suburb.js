import {canopy} from './canopy.js'
import {courtX as A,courtZ as B,rimY,rimZ,rimR} from './basketball.js'
// The same profile works as a house, a dormer or the school's pediment.
// Project both tiles past the eaves, keeping the end walls under the ridge.
export function gable({box,tri},x,y,z,w,d,rise,tile,paint,attic=w>2.5){
  const span=w/2,run=span+.12,drop=rise*run/span
  const a=Math.atan2(drop,run),length=Math.hypot(run,drop)+.028
  for(const s of [-1,1]){
    const face=z+s*d/2
    tri([x-s*span,y,face],[x+s*span,y,face],[x,y+rise,face],paint)
    box(x+s*run/2,y+rise-drop/2,z,length,.105,d+.24,tile,0,0,0,-s*a)
    if(attic)box(x,y+rise*.338,face+s*.025,.41,.46,.06,'@#315064')
  }
}
// School, play court and two cottages between the southern avenues.
export function suburb(g){
  const {box:b,cyl:c,tri,rod,sign,roof}=g
  const cream='#fff0ce',chalk='#fff9df',sand='#dfb783',stone='#bb916d'
  const pine='#315b4d',blue='#27536a',ink='#263e4d',glass='@#5393a4'
  const honey='#f7dfb8',red='#e4593f',rust='#aa6742',wood='#a6613e',green='#538e47'
  const both=[-1,1],pi=Math.PI
  function pad(x1,x2,z1,z2,y,col){
    b((x1+x2)/2,(y-.16)/2,(z1+z2)/2,x2-x1,y+.16,z2-z1,col)
  }
  // Continuous paving at zero under the post office. Its path stays clear
  // from the entrance across the pocket garden to the southern pavement.
  pad(-39.99,-10.96,17.57,28.99,0,'#e9d1ad')
  for(const [l,r,t,d] of [
    [-39.43,-34.013,18.27,22.54],[-39.43,-34.013,23.68,28.298],
    [-33.218,-27.597,18.31,28.297],[-26.793,-17.77,18.265,22.89],
    [-26.793,-23.196,23.968,28.286],[-21.462,-17.777,23.968,28.286],
    [-17.023,-15.44,24.684,28.287],[-13.66,-11.672,24.684,28.287]
  ]){
    pad(l,r,t,d,.067,stone)
    pad(l+.084,r-.084,t+.085,d-.085,.089,'#a2b16f')
  }

  // Honey-coloured school with paired classrooms and an entrance portico.
  const X=-22.33,Z=20.584
  const school=(x,y,z,w,h,d,col)=>b(X+x,y,Z+z,w,h,d,col)
  school(0,1.581,0,8.146,3.018,3.724,honey)
  school(0,.216,0,8.291,.343,3.855,rust)
  for(const y of [.433,1.749,3.071])school(0,y,0,8.37,.145,3.917,cream)
  school(0,3.188,0,8.535,.126,4.035,ink)
  roof(X,3.244,Z,8.626,4.139,.809,6.635,.154,pine)
  school(0,4.05,0,6.761,.093,.178,blue)
  for(const s of both){
    school(s*2.821,3.998,-.509,.431,.738,.437,rust)
    school(s*2.821,4.374,-.509,.525,.109,.547,cream)
    for(const i of [1.827,2.699]){
      b(X+s*i,3.722,Z+.939,.724,.073,.826,blue,0,.385)
      b(X+s*i,3.759,Z+.951,.598,.043,.697,'#74babb',0,.385)
      b(X+s*i,3.792,Z+.963,.047,.047,.723,blue,0,.385)
    }
    school(s*3.971,1.72,1.857,.166,2.707,.122,cream)
    for(const y of [1.066,2.409]){
      for(let j=0;j<4;j++){
        const x=s*(.446+j*.962)
        school(x,y,-1.899,.808,.968,.133,cream)
        school(x,y,-1.976,.672,.803,.056,glass)
        school(x,y+.169,-2.011,.704,.066,.066,blue)
      }
      for(const j of [0,1,2]){
        const x=s*(1.659+j*.891)
        school(x,y,1.891,.766,1.003,.125,cream)
        school(x,y,1.966,.618,.859,.046,glass)
        school(x,y+.143,2.003,.653,.057,.051,blue)
        school(x,y,2.001,.045,.892,.054,blue)
        school(x,y-.49,1.987,.828,.082,.222,stone)
      }
      for(const j of [-1,0,1]){
        school(s*4.082,y,j*.947,.081,.994,.767,cream)
        school(s*4.131,y,j*.947,.044,.822,.627,glass)
        school(s*4.166,y+.151,j*.947,.042,.051,.679,blue)
      }
    }
  }
  school(0,1.914,1.934,2.37,3.76,.426,cream)
  school(0,1.927,2.155,1.938,3.527,.114,'#f4c77a')
  school(0,1.013,2.233,1.644,1.563,.115,ink)
  for(const s of both){
    school(s*.374,1.017,2.306,.678,1.396,.062,pine)
    school(s*.374,1.117,2.352,.537,.959,.037,glass)
    school(s*.102,.857,2.387,.057,.332,.04,honey)
    school(s*1.056,1.061,2.423,.16,1.638,.175,cream)
    school(s*1.056,.334,2.423,.235,.294,.248,stone)
    school(s*1.056,1.725,2.423,.23,.174,.247,sand)
  }
  school(0,.106,2.589,2.743,.212,1.02,stone)
  school(0,.244,2.431,2.438,.137,.718,cream)
  school(0,1.879,2.241,2.683,.208,1.052,pine)
  school(0,2.283,2.198,2.361,.599,.203,sand)
  sign(X,2.279,Z+2.317,2.227,.531,'ШКОЛА',chalk,blue)
  // A folded notice pinned across the two locked leaves.
  school(.018,1.24,2.422,1.06,.622,.017,ink)
  school(0,1.26,2.437,1.06,.611,.014,chalk)
  school(0,1.431,2.451,.77,.012,.009,rust)
  sign(X,1.321,Z+2.452,.971,.193,'учителей',ink,chalk)
  sign(X,1.133,Z+2.453,.995,.186,'заменил ИИ','#ae3725',chalk)
  c(X,1.513,Z+2.467,.04,.04,.048,red,10,pi/2)
  tri([X+.388, .954,Z+2.45],[X+.53,1.097,Z+2.45],[X+.388,1.097,Z+2.501],sand)
  // A tall, louvred gable over the entrance breaks up the long school roof.
  school(0,3.602,1.12,2.379,1.089,2.144,cream)
  school(0,3.708,2.022,2.704,.164,.647,pine)
  school(0,4.133,1.12,2.61,.108,2.25,cream)
  gable(g,X,4.18,Z+1.12,2.578,2.23,1.023,pine,cream,false)
  for(let i=0;i<3;i++)school(0,4.287+i*.147,2.25,.932-i*.195,.089,.092,pine)
  // An open book in the round plaque below the flag.
  c(X,3.099,Z+2.239,.466,.466,.118,cream,16,pi/2)
  c(X,3.099,Z+2.317,.399,.399,.053,pine,16,pi/2)
  for(const s of both){
    const page=(u,v)=>[X+s*u,3.105+v,Z+2.374]
    const a=page(.012,.084),d=page(.256,-.105)
    tri(a,d,page(.256,.173),chalk)
    tri(a,page(.012,-.194),d,chalk)
    b(X+s*.14,2.913,Z+2.361,.273,.039,.043,honey,0,0,0,s*.334)
  }
  c(X,5.707,Z+1.55,.024,.039,1.179,ink,6)
  const flag=(x,y,z)=>[X+x,y+.897,Z+1.55+z]
  for(const [x,y,z,w,v,t,col] of [[0,5.331,0,.459,5.233,.136,red],[.459,5.233,.136,.979,5.318,-.014,'#ff754d']]){
    tri(flag(x,y,z),flag(x,y-.442,z),flag(w,v,t),col)
    tri(flag(w,v,t),flag(x,y-.442,z),flag(w,v-.442,t),col)
  }

  // Recessed blue-green court with two hoops and contrasting free-throw lanes.
  const court=(x,y,z,w,h,d,col)=>b(A+x,y,B+z,w,h,d,col)
  // All paint stays below the .205 kerb threshold of the pedestrian mask.
  court(0,.101,0,5.21,.064,9.479,'#cc7153')
  court(0,.138,0,4.786,.022,8.743,'#30969b')
  const line=(x,z,w,d)=>court(x,.167,z,w,.012,d,chalk)
  line(0,0,4.348,.053)
  c(A,.179,B,.628,.628,.012,chalk,24)
  c(A,.19,B,.568,.568,.012,'#ef9951',24)
  for(const s of both){
    line(s*2.15,0,.056,8.187)
    line(0,s*4.071,4.337,.056)
    court(0,.149,s*3.233,1.661,.022,1.64,'#da8552')
    for(const k of both)line(k*.843,s*3.249,.051,1.681)
    line(0,s*2.414,1.719,.054)
    for(const [r,z] of [[.845,2.414],[2.063,3.413]]){
      const point=(a,w)=>[A+w*Math.cos(a),.174,B+s*(z-w*Math.sin(a))]
      for(let j=0;j<16;j++){
        const a=j*pi/16,t=(j+1)*pi/16
        const u=point(a,r),v=point(t,r-.049)
        tri(u,v,point(a,r-.049),chalk);tri(u,v,point(t,r),chalk)
      }
    }
    c(A,.946,B+s*4.453,.045,.063,1.615,blue,8)
    c(A,.476,B+s*4.453,.098,.104,.696,pine,8)
    court(0,1.584,s*4.212,.09,.109,.536,blue)
    court(0,1.779,s*3.966,1.162,.723,.086,blue)
    court(0,1.779,s*3.916,1.108,.669,.02,chalk)
    court(0,rimY+.163,s*3.9,.478,.35,.023,red)
    court(0,rimY+.163,s*3.885,.408,.28,.016,chalk)
    court(0,rimY,s*3.829,.122,.051,.165,red)
    const ring=a=>[A+rimR*Math.cos(a),rimY,B+s*rimZ+rimR*Math.sin(a)]
    for(let i=0;i<18;i++)rod(...ring(i*pi/9),...ring((i+1)*pi/9),.018,'l#ef4b24',5)
    // A gap in each rail, aligned with the lane across the schoolyard.
    for(const k of both){
      for(const d of [.64,2.543,4.45])court(s*2.54,.576,k*d,.058,.917,.063,pine)
      for(const y of [.424,.988])court(s*2.54,y,k*2.55,.077,.058,3.88,pine)
    }
  }

  // Modest houses with shutters, tiled roofs and front garden paths.
  for(const s of both){
    const x=-36.671-s*.134,z=s>0?25.731:20.176,h=s>0?1.782:2.594
    const tile=s>0?'#699063':'#486752',paint=s>0?'#d8bc85':'#e3c398'
    const house=(u,v,q,w,t,d,col)=>b(x+u,v,z+q,w,t,d,col)
    house(0,h/2,0,3.891,h,2.685,paint)
    house(0,.214,0,3.994,.291,2.749,stone)
    house(0,h,0,4.128,.139,2.894,cream)
    if(s>0){
      roof(x,h+.051,z,4.274,3.08,.898,2.785,.166,tile)
      house(0,h+.957,0,2.834,.089,.178,wood)
      house(-.513,h+.363,.872,.931,.548,.668,paint)
      house(-.513,h+.401,1.217,.578,.405,.07,glass)
      gable(g,x-.513,h+.629,z+.872,1.012,.725,.433,pine,cream)
    }else gable(g,x,h+.065,z,4.004,2.795,1.471,tile,paint)
    house(1.146,h+.776,-.365,.429,.973,.432,wood)
    house(1.146,h+1.261,-.365,.546,.136,.548,cream)
    house(0,.784,1.371,.764,1.334,.129,tile)
    house(0,1.049,1.456,.499,.474,.069,glass)
    house(0,1.495,1.536,1.21,.133,.744,cream)
    house(0,.115,1.947,.921,.133,1.316,sand)
    for(const k of both){
      house(k*.485,.8,1.791,.088,1.337,.094,pine)
      for(const v of s>0?[.974]:[.977,2.017]){
        house(k*1.143,v,1.36,.763,.841,.122,cream)
        house(k*1.143,v,1.443,.638,.667,.06,glass)
        house(k*1.143,v,1.496,.052,.692,.048,cream)
        house(k*.987,v,-1.379,.822,.82,.109,cream)
        house(k*.987,v,-1.452,.662,.669,.053,glass)
        for(const d of both)house(k*1.143+d*.453,v,1.424,.153,.803,.111,pine)
        house(1.948,v,k*.694,.082,.783,.737,cream)
        house(2.002,v,k*.694,.064,.651,.582,glass)
      }
      house(k*1.145,.478,1.552,.966,.224,.338,rust)
      house(k*1.145,.614,1.552,.945,.175,.356,green)
    }
  }
  function bench(x,z){
    for(const s of both)b(x+s*.624,.227,z,.138,.336,.402,ink)
    b(x,.399,z,1.773,.124,.531,wood)
    b(x,.587,z-.237,1.773,.377,.077,'#cf7950')
  }
  bench(-24.747,24.651)
  bench(-19.848,24.651)
  // Chalk hopscotch between the benches and a low planting by the mail walk.
  for(let i=0;i<7;i++){
    const pair=i===2||i===5
    for(let j=0;j<=(pair?1:0);j++)b(X+(pair?j*.43-.215:0),.017,24.648+i*.45,
      .392,.028,.404,[red,'#58afa4',honey][i%3])
  }
  for(const x of [-16.284,-12.645]){
    b(x,.194,26.422,.861,.274,2.818,cream)
    b(x,.408,26.422,.762,.282,2.692,green)
    for(const k of [-2,-1,0,1,2])b(x+.117*(k%2),.553,26.422+k*.513,.431,.164,.395,k%2?honey:red)
  }
  for(let j=0;j<6;j++)b(-14.55,.009,24.837+j*.598,1.479,.017,.554,'#f6dfbb')
  // Sparse canopy at the street corners leaves both southern facades readable.
  for(const [x,z,h,autumn] of [[-38.84,23.791,2.707],[-34.438,27.686,2.181,1],
    [-38.733,27.65,1.784],[-33.818,18.802,2.629],[-26.689,18.581,2.489],
    [-26.022,26.756,2.866],[-23.992,27.333,1.694,1],[-18.623,26.957,2.355],
    [-17.298,19.166,1.763,1]]){
    canopy(g,x,z,h,autumn?0:3,autumn?3:0)
  }
  for(const x of [-38.142,-33.638,-27.233,-17.428]){
    c(x,.131,28.594,.113,.159,.256,ink,6)
    rod(x,.188,28.594,x,1.85,28.594,.047,pine,6)
    c(x,1.888,28.594,.167,.096,.336,'!#ffdf93',6)
    c(x,2.132,28.594,.044,.214,.188,ink,6)
  }
}

// The rack faces +Z. Its 2 × 1 footprint is shared with street navigation.
export const docks=[
  [12.3,.58,0,'Площадь'],[-7,-26.45,Math.PI,'Депо'],
  [-14.2,18.24,Math.PI,'Почта'],[28.75,9.6,0,'Сквер']
]
const ink='#193947',rubber='#202735',mint='l#13c1a7',gold='l#ffb521',ivory='#fff1ce'
const both=[-1,1]
function bars({box:b,rod:r},x,y,z,tone,riding=false){
  const w=riding?.269:.235
  r(x-w,y,z,x+w,y,z,.014,ink,8)
  for(const k of both){
    const a=x+k*w
    r(a,y,z,a-k*.126,y,z,.022,rubber,8)
    r(a,y,z,a+k*.009,y,z,.023,tone,8)
    if(riding){
      r(a-k*.134,y,z,a-k*.108,y-.022,z-.066,.009,ink)
      r(a-k*.108,y-.022,z-.066,a-k*.025,y-.025,z-.058,.008,ink)
      r(a-k*.102,y-.018,z-.059,x,y-.221,z-.064,.005,rubber,5)
      for(let i=1;i<6;i++){
        const u=a-k*.021*i
        r(u,y,z,u-k*.005,y,z,.023,'#2e3742',8)
      }
    }
  }
  b(x,y,z,.089,.067,.086,tone)
  b(x,y-.006,z-.048,.058,.028,.017,'!#fff6bc')
  if(riding){
    b(x,y+.012,z+.021,.082,.05,.092,ink,.009,.49)
    for(let j=-1;j<=1;j++)b(x+.019*j,y+.03,z+.047,.014,.008,.021,'!#70f5cd',0,.49)
  }
}
export function scooters(model,short=false){
  const g=model(),{box:b,rod:r,cyl:c,sign}=g
  b(0,.009,0,1.98,.042,.991,ink)
  b(0,.032,0,1.935,.009,.943,'#377471')
  for(const k of both){
    b(k*.957,.039,0,.023,.007,.938,ivory)
    b(0,.039,k*.457,1.923,.007,.022,ivory)
    b(k*.83,.223,-.424,.06,.394,.068,ink)
  }
  b(0,.403,-.424,1.834,.083,.087,ink)
  b(0,.412,-.377,1.822,.029,.013,gold)
  const p=-.765
  c(p,.691,.064,.026,.041,1.331,ink,8)
  c(p,.118,.064,.074,.101,.151,gold,8)
  b(p,1.432,.064,.434,.485,.072,ivory,.028)
  for(const k of both){
    sign(p,1.456,.064+k*.039,.385,.373,'P',ivory,'#14617c',k>0?0:Math.PI)
    b(p,1.238,.064+k*.039,.368,.036,.015,mint)
  }
  for(let i=0;i<3;i++){
    const x=-.348+i*.534,tone=i===1?gold:mint
    b(x-.252,.039,0,.014,.006,.861,ivory)
    if(short&&!i)continue
    b(x,.387,-.327,.1,.067,.171,ink)
    b(x,.387,-.231,.101,.073,.051,tone)
    for(const k of both){
      const z=k*.324
      r(x-.036,.132,z,x+.036,.132,z,.095,rubber,10)
      r(x-.041,.132,z,x+.041,.132,z,.052,ivory,8)
      r(x-.046,.132,z,x+.046,.132,z,.028,ink,7)
    }
    b(x,.131,0,.101,.042,.65,ink)
    b(x,.148,.021,.155,.056,.48,tone)
    b(x,.179,.021,.136,.013,.451,rubber)
    b(x,.237,.32,.103,.025,.157,ink)
    b(x,.236,.403,.066,.02,.012,'!#ff572f')
    r(x,.132,-.324,x,.929,-.155,.031,tone,7)
    r(x,.661,-.212,x,.875,-.166,.034,ink,7)
    bars(g,x,.929,-.155,tone)
  }
  const rack=g.ready()
  return docks.map(([x,z,yaw])=>[rack,x,0,z,yaw])
}
// Eye-relative, in the direction of travel (-Z before yaw).
export function handlebar(model){
  const g=model()
  g.rod(0,-.949,-.804,0,-.27,-.66,.033,mint,10)
  g.rod(0,-.526,-.714,0,-.312,-.669,.035,ink,10)
  bars(g,0,-.27,-.66,mint,true)
  return g.ready()
}

import {services} from './network.js'
import {routes,terminals,channel,loading} from './traffic.js'
const {sin,cos}=Math
export const yaw=.055,tilt=.242
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const smooth=x=>x*x*(3-2*x)
// Title, aim X/Y/Z, distance, azimuth, downward angle and focal length.
// The overview and the binocular views all look from the south bank.
export const vistas=[
 ['Устье реки',-68,1.1,-19,55,.853,.284,1.17],
 ['Школьный квартал',-20,2,20.9,33,.352,.266,1.17],
 ['Весь город',0,0,0,83,0,.267,.95],
 ['Набережная',-4.96,.8,-10.96,23,-1.43,.326,1.09],
 ['Деловой центр',39,13,-63.6,68,-.43,.139,1.46],
 ['Горный перевал',66,11,-93,71,-.319,.177,1.6],
 ['Верховье реки',124,4.3,-18,59,-1.2,.228,1.25],
 ['Промышленный порт',-78,5,-45,47,-.43,.323,1.2],
 ['Автобусное депо',0,8.7,-40,58,.19,.206,1.8],
 ['Ратушная площадь',28.8,4.42,22.8,18,-.32,.222,1.23]
]
export function overview(w,h,zoom=1,dx=0,dy=0,plan=false,sector=2){
 const tall=w/h<=.8
 const wide=plan&&sector===2
 const [,x,y,z,dist,a,pitch,lens]=plan?vistas[sector]:['',0,0,0,tall?59:49,yaw,tall?.269:tilt,1.10]
 // Slide a short distance along the rim as the visitor turns to the sides.
 // A narrow screen can still reach either end of the waterfront.
 const focal=Math.min(w*(tall?(wide?1.14:plan?(sector===7?1.09:1.42):1.0):plan&&!wide?1.1:.79),h*lens)*zoom
 const bx=focal*(wide?.69:plan?.43:1.02),by=focal*(.12+.23*clamp(zoom-1,0,1))
 dx=clamp(dx,-bx,bx);dy=clamp(dy,-by,by)
 const turn=dx/focal,azimuth=a+turn*.84
 const anchor=wide?(tall?.57:.659):plan?(sector===8?.51:sector===4?.57:.625):tall?.648:.741
 return {size:focal/dist,dist,x:x+dist*(sin(a)-sin(azimuth))*cos(pitch)-12*turn,
  y,z:z+dist*(cos(a)-cos(azimuth))*cos(pitch),
  yaw:azimuth,tilt:pitch,ax:.5,ay:anchor+dy/h,dx,dy,bx,by}
}
export function cameraFor(p,w,h,weather,focus){
 return {stage:[w/p.size,h/p.size,p.ax*2-1,1-p.ay*2],
  lens:[p.x,p.y,p.z,1/p.dist],v:[cos(p.yaw),sin(p.yaw),cos(p.tilt),sin(p.tilt)],
  weather,focus}
}
// Same homogeneous division as the GPU. Zero scale clips points behind the eye.
export function projectPoint(p,x,y,z){
 x-=p.x;y-=p.y;z-=p.z
 const a=cos(p.yaw),b=sin(p.yaw),c=cos(p.tilt),d=sin(p.tilt)
 const k=b*x+a*z,w=1-(k*c+y*d)/p.dist
 if(w<=.06)return [-1e6,-1e6,0]
 const unit=p.size/w
 return [(a*x-b*z)*unit,(k*d-y*c)*unit,unit]
}
// Aim a little down the street. Heading is a chord of the track spanning
// several metres, so the camera eases into bends before the body turns.
export function tracking(pose,id,w,h,scale=1){
 const tall=w/h<=.8
 if(id>=5){
   const [x,,z,a]=pose.cars[id-5]
   return {dist:15,x,y:.55,z,yaw:.42-.46*cos(a),tilt:.47,
      size:Math.min(w/(tall?8:14),h/9.3)*scale,ax:.5,ay:.55}
 }
 const [x,,z]=pose.buses[id],{heading:a,d,line}=pose.locations[id]
 const smoothNear=(v,r)=>smooth(clamp(1-Math.abs(v)/r,0,1))
 let wait=0,shift=0
 for(const b of line.bridges)if(b){
   const k=smoothNear(d-b.stop,11)
   wait+=k;shift+=(b.x-x)*k
 }
 const platform=smoothNear(Math.min(d,line.length-d),10)
 const unload=smoothNear(Math.max(0,line.unload[0].stop-d,d-line.unload[1].stop),9.8)
 const lead=(tall?1.28:1.9)*(1-.85*(platform+unload))
 // Keep the open side of the station and both receivers in view. The
 // view follows the tangent on long stretches and eases back at stops.
 const bend=sin(a),behind=cos(a)
 // The outer blocks sit on the near side of the two back streets.
 // Rise continuously before turning behind the sheds and the offices.
 const high=smooth(clamp((-z-31)/25,0,1))
 const low=.515+.14*bend*bend+.19*wait+.423*platform+.182*unload
 const pitch=low+high*(1.335-low)
 const yaw=(-.86*behind+.48*bend*(1-high))*(1-.88*platform-.82*unload)+.23*wait
 return {dist:20,x:x+behind*lead+.41*shift,y:.68,z:z-bend*lead+(channel-z)*.42*wait-platform*1.24+unload*1.28,
   yaw,tilt:pitch,
   size:Math.min(w/(tall?11.8:21.3),h/12.3)*scale*(1-.405*wait+.15*platform+.22*unload),ax:.49,ay:.53}
}
export function interpolate(from,to,k){
 const a=smooth(clamp(k,0,1))
 const p={...to}
 for(const key of ['x','y','z','ax','ay','tilt','dist'])p[key]=from[key]+(to[key]-from[key])*a
 p.size=from.size*(to.size/from.size)**a
 p.yaw=from.yaw+(to.yaw-from.yaw)*a
 return p
}
export function place(pose,id){
 if(id>=5)return services[id-5].slice(1)
 const [x,,z]=pose.buses[id],{line,d,phase,aboard}=pose.locations[id]
 for(const [k,b] of line.bridges.entries()){
   if(!b||Math.abs(b.stop-d)>4&&!(d>=b.stop&&d<b.at+8))continue
   const wait=pose.bridges[k]>.005&&d<b.at
   return [b.label,wait?b.message:'Проезд открыт',wait]
 }
 const weight=aboard*routes[id]/14
 if(phase<loading)return ['Депо · Перрон '+(id+1),aboard+' из 14 блоков · '+weight+' КБ']
 for(const [i,p] of line.unload.entries()){
   if(phase>=p.arrive-.5&&phase<=p.depart+.36)
     return [p.label+' · Распаковка',((i?7:14)-aboard)+' из 7 · '+p.name]
 }
 const part=x< -64||x< -55&&z<-32?'Порт · Фабрика работ':x>88?'Горный мост':x>31&&z<-22?'Деловой квартал':
   Math.abs(x)>54&&z<0?'Вантовый мост':z>21?'Западный парк':z>9?'Школьный квартал':
   z<-25?'Проспект TCP':Math.abs(x)>14?'Старый город':'Набережная'
 return [part,terminals[id]+' · '+(aboard?weight+' КБ в пути':'В депо')]
}
export function destination(id){return id>=5?services[id-5][0]:routes[id]+' КБ'}

// Inverse perspective ray from the initial view, projected into the current
// lens. Distant objects follow yaw and pitch, but never slide with the eye.
export function direction(ref,w,h,x,y,offset=0){
  const {sin,cos}=Math,f=ref.dist*ref.size
  const r=(x-ref.ax)*w/f,u=(ref.ay-y)*h/f
  const d=cos(ref.tilt)+u*sin(ref.tilt),up=u*cos(ref.tilt)-sin(ref.tilt)
  return p=>{
    const a=p.yaw-ref.yaw+offset
    const forward=d*cos(a)-r*sin(a)
    const depth=forward*cos(p.tilt)-up*sin(p.tilt)
    if(depth<.09)return [-1e6,-1e6,0]
    const unit=p.dist*p.size/depth
    return [w*p.ax+(r*cos(a)+d*sin(a))*unit,h*p.ay-(forward*sin(p.tilt)+up*cos(p.tilt))*unit,unit/f]
  }
}

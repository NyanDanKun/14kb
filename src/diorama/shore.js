// The collision mask and the promenade use the same waterline. Flatten the
// abutments so the two ends of a zebra meet a level stone landing.
const {abs,cos,sin,max,min}=Math
export function bend(x,s){
  const t=abs(x)-31
  if(x<0)return s<0?-20.35-6.49*(1-Math.exp(-t*t/490))-.42*sin(t*.228)
    :-12.35+sin(t*.178)*1.03+.004*t*t+max(0,t-31)**2*.015+max(0,t-39)**2*.171
  const edge=-18-1.65*cos(t*.093)+s*(4+1.48*(1-cos(t*.116)))
  return s<0?max(-23.96,edge):min(-8.35,edge)
}
export const sand=-65.25
export function bank(x,s){
  // Leave a continuous path between the port avenue and the harbour wall.
  const edge=u=>s<0?max(u<0?-25.51+.13*sin(.25*u):-23.13,bend(u,s)):bend(u,s)
  const bridge=x>85?110:x<0?-61:61
  const t=min(1,max(0,(abs(x-bridge)-4.25)/(x<sand&&s>0?1.25:8)))
  return edge(bridge)+(edge(x)-edge(bridge))*t*t*(3-2*t)
}
export function outerBank(x,s){
  return bank(x,s)-(s>0&&x<sand?1.15:0)
}

// The two pools share one moving mesh. The 'door' slot on this draw is
// elapsed time. The other objects keep their ordinary material and pose.
export const waterVertex=`
 if(colour.w<-.5&&colour.r>.9){
   float u=fract(door*(1.82+colour.g)+colour.g*17.);
   float a=colour.b*6.2832;
   float scale=xyz.x>10.?.56:1.;
   local.y+=scale*((.44+.27*colour.g)*u*(1.-u)-.02);
   local.xz+=scale*(.12+.113*colour.g)*u*vec2(cos(a),sin(a));
 }`
export const waterColour=`
 if(kind<-.5){
   // Octant folding gives the nearest splash centre without eight
   // separate distance tests. Both pools use the same plan at scale.
   vec2 q=p.x>10.?(p.xz-vec2(23.486,2.754))/.42:p.xz+vec2(0.,3.17);
   float radius=length(q);
   float detail=1.-smoothstep(7.,19.,range);
   if(c.r>.9)rgb=vec3(.88,1.,1.);
   else if(c.r<.1){
     float flash=sin(24.*radius-14.*door+7.*c.b);
     rgb=mix(vec3(.125,.69,.77),vec3(.89,1.,1.),clamp(c.g+.24*flash*detail,0.,1.));
   }else{
     vec2 f=abs(q);
     vec2 nearest=vec2(max(f.x,f.y),min(f.x,f.y))-vec2(1.3673,.5664);
     float d=length(nearest);
     float wave=sin(21.*q.x+door*2.+sin(19.*q.y-door))+.7*cos(31.*q.y+door*2.);
     float phase=d*39.-door*9.+dot(q,vec2(2.19,3.43))+.36*wave;
     float ring=1.-smoothstep(.04,.24,1.-cos(phase));
     vec3 sea=mix(vec3(.018,.469,.535),vec3(.099,.852,.882),smoothstep(.67,1.43,radius));
     sea*=.88+v*.12+.052*wave*detail-.21*smoothstep(1.61,1.84,radius);
     float foam=1.-smoothstep(.061,.144,d+.019*wave);
     float glint=smoothstep(1.46,1.7,wave);
     float wake=ring*(1.-smoothstep(.052,.426,d));
     rgb=mix(sea,vec3(.92,1.,.99),min(1.,foam+detail*(.64*wake+.31*glint)));
   }
   rgb*=vec3(1.)-night*vec3(.62,.27,.11)-rain*.16;
 }`

// Recessed porcelain rim. Keeping the ceramic lip separate from the
// inside wall leaves the surface visibly below the seat at eye level.
export function basin(g,x,z,small=false){
 const {cyl,tube,rod}=g,{cos,sin,PI}=Math
 const s=small?.42:1,level=small?.236:.424,top=small?1.019:1.34
 const ivory='#dbbd93',brass='#ffbf43',sand='#d0996b',teal='#206367'
 function wall(y,h,t,b,col,inset=false){
   tube(x,level+s*y,z,t*s,b*s,h*s,col,32,inset)
 }
 cyl(x,level-.079*s,z,2.041*s,1.943*s,.116*s,small?sand:teal,32)
 cyl(x,level-.021*s,z,1.838*s,1.838*s,.014*s,'#41cbd7',32)
 wall(-.008,.062,2.058,2.041,brass)
 wall(.059,.073,2.096,2.058,'#eed1a2')
 wall(.111,.032,2.061,2.096,ivory)
 wall(.13,.007,1.833,2.061,ivory)
 wall(.114,.039,1.833,1.804,'#ecc196',true)
 wall(.036,.117,1.804,1.804,teal,true)
 wall(.063,.019,1.803,1.803,brass,true)
 for(let j=0;j<8;j++){
   const a=(j+.5)*PI/4,u=cos(a),v=sin(a)
   const at=(r,h)=>[x+u*s*r,top+s*h,z+v*s*r]
   rod(...at(.732,-.049),...at(.808,.003),s*.064,'#c5862e',8)
   rod(...at(.789,-.008),...at(.826,.017),s*.076,brass,8)
   rod(...at(.817,.009),...at(.831,.021),s*.045,'#116375',8)
 }
}

// A smooth taper following the jet tangent and a handful of droplets.
// All geometry, including spray, is generated only at load time.
export function fountain(model){
 const {cos,sin,PI,hypot}=Math,mesh=model()
 const byte=x=>Math.round(x*255).toString(16).padStart(2,'0')
 for(const small of [false,true]){
   const x=small?23.486:0,z=small?2.754:-3.17,s=small?.42:1
   const level=small?.236:.424,top=small?1.019:1.34
   const edge=j=>[x+1.834*s*cos(j*PI/16),level,z+1.834*s*sin(j*PI/16)]
   for(let j=0;j<32;j++)mesh.tri([x,level,z],edge(j),edge(j+1),'f#800000')
   for(let j=0;j<8;j++){
     const a=(j+.5)*PI/4,u=cos(a),v=sin(a),r=.803*s,dx=1.48*s-r
     const rise=small?.26:.494,fall=top-level+rise+.016
     const count=small?10:16
     let last
     for(let i=0;i<=count;i++){
       const t=i/count,h=top+t*(rise-t*fall),d=r+dx*t,dy=rise-2*t*fall
       const radius=(small?.014:.024)*Math.sqrt(hypot(dx,rise)/hypot(dx,dy))
       const ring=[]
       for(let k=0;k<6;k++){
         const b=k*PI/3,f=radius*sin(b),m=radius*cos(b)/hypot(dx,dy)
         ring.push([x+u*(d-m*dy)-v*f,h+m*dx,z+v*(d-m*dy)+u*f])
       }
       if(last)for(let k=0;k<6;k++){
         const col='f#00'+byte([.92,.4,.12,.57,.14,.6][k])+byte(j/8),l=(k+1)%6
         mesh.tri(last[k],last[l],ring[k],col)
         mesh.tri(last[l],ring[l],ring[k],col)
       }
       last=ring
     }
     for(let i=0;i<6;i++){
       const seed=(i*.38+j*.73)%1,w=(.008+seed*.008)*(small?.62:1)
       const col='f#ff'+byte(seed)+byte((i/6+j*.17)%1)
       const X=x+u*s*1.48,Z=z+v*s*1.48
       const point=k=>[X+w*cos(k*PI*2/3),level,Z+w*sin(k*PI*2/3)]
       for(let k=0;k<3;k++)for(const sign of [-1,1])
         mesh.tri([X,level+sign*w*1.37,Z],point(k),point(k+1),col)
     }
   }
 }
 return mesh.ready()
}

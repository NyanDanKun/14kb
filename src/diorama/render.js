import {meander} from './river.js'
import {outerBank} from './shore.js'
import {waterVertex,waterColour} from './fountain.js'
import {finish} from './arcade-model.js'
import {windowColour} from './facade.js'
// Cached and moving cameras share the same colour and depth targets. Only
// a fixed view caches ambient occlusion across frames.
const head='#version 300 es\nprecision highp float;\nprecision highp sampler2D;\n'
const base=`
uniform vec4 pose,view,stage,lens;
uniform vec3 weather;
uniform float door;
uniform vec2 hinge;
const vec3 light=vec3(-.638,.707,.305);
vec3 project(vec3 p,vec4 v,vec2 span){
  vec3 t=vec3(v.x*p.x-v.y*p.z,p.y,v.y*p.x+v.x*p.z);
  return vec3(vec2(t.x,t.y*v.z-t.z*v.w)*2./span,-(t.z*v.z+t.y*v.w)/64.);
}
vec3 sun(vec3 p){
  return project(p+vec3(0.,-6.,18.),vec4(.431,-.902,.7071,.7071),vec2(128.,125.))*vec3(1.,1.,.55);
}
`
const vertex=base+`
uniform float construction;
uniform highp int mobileModel;
layout(location=0) in vec3 xyz;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 colour;
layout(location=3) in vec2 uv;
layout(location=4) in vec4 packet;
layout(location=5) in vec3 dye;
out vec3 p,n;
out vec4 albedo;
out vec2 tex;
void main(){
  bool cargo=colour.w==8.;
  bool crowd=mobileModel>=4;
  vec4 at=cargo||crowd?packet:pose;
  float a=at.w;
  mat3 model=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a));
  vec3 local=xyz;
  ${waterVertex}
  if(colour.w==5.){
    local.x+=door*(xyz.x<1.781?-.253:.253);
    local.z+=door*.033;
  }
  vec3 norm=normalize(normal);
  if(colour.w==6.)local.y*=hinge.x;
  if(colour.w==7.){
    float r=hinge.x;
    vec2 hub=vec2(.9,sign(local.z)*.673);
    mat2 wheel=mat2(cos(r),-sin(r),sin(r),cos(r));
    local.xz=hub+wheel*(local.xz-hub);
    norm.xz=wheel*norm.xz;
  }
  float r=crowd?dye.x:hinge.y;
  if(r!=0.){
    mat2 lift=mat2(cos(r),sin(r),-sin(r),cos(r));
    local.yz=lift*local.yz;
    norm.yz=lift*norm.yz;
  }
  p=model*local+at.xyz;
  if(construction>0.)p.y*=smoothstep(.0,.67,construction-.003*clamp(p.x+55.,0.,110.));
  n=model*norm;
  albedo=colour;
  if(colour.w>4.5&&colour.w<8.5)albedo.w=0.;
  if(cargo)albedo=vec4(dye,1.);
  if(mobileModel>=5)albedo=packet;
  tex=colour.w>9.5?vec2(xyz.x+xyz.y*.2,xyz.z):uv;
#ifdef DEPTH
  gl_Position=vec4(sun(p),1.);
#else
  if(mobileModel==3){
    float f=min(stage.y*.84,stage.x*.98);
    gl_Position=vec4(2.*p.xy*f/stage.xy,-p.z-.10,-p.z);
    return;
  }
  vec3 screen=project(p-lens.xyz,view,stage.xy);
  float w=1.+screen.z*64.*lens.w;
  gl_Position=vec4(screen.xy+stage.zw*w,w-.12,w);
#endif
}`
// The cached street, live road and moving bridge decks must agree at the joints.
const contact=`
uniform vec4 vehicles[8];
vec3 busShade(vec2 p){
  float dark=0.;
  for(int i=0;i<8;i++){
    vec4 car=vehicles[i];
    vec2 delta=p-car.xy;
    if(dot(delta,delta)>16.)continue;
    mat2 spin=mat2(car.zw,-car.w,car.z);
    vec2 q=abs(spin*delta);
    if(i>=5){
      float halfLength=i==5?.8:i==6?1.3:1.09;
      float falloff=max(q.x-halfLength,q.y-.51);
      vec2 shifted=abs(spin*(delta-vec2(.37,-.18)));
      dark=max(dark,.47*(1.-smoothstep(-.14,.22,falloff))+.23*(1.-smoothstep(-.05,.25,max(shifted.x-halfLength,shifted.y-.58))));
      continue;
    }
    vec2 offset=abs(spin*(delta-vec2(.56,-.26)));
    float a=1.-smoothstep(-.08,.29,max(q.x-2.19,q.y-.71));
    float b=1.-smoothstep(-.21,.38,max(offset.x-2.46,offset.y-.865));
    dark=max(dark,a*.45+.29*b);
  }
  return 1.-dark*vec3(1.,.92,.8);
}
`
const colour=base+contact+`
in vec3 p,n;
in vec4 albedo;
in vec2 tex;
out vec4 frag;
uniform sampler2D shadow,atlas,surface;
uniform highp int mobileModel,driving;
uniform bool indoor;
uniform vec4 jamb;
uniform vec2 opening;
uniform vec4 focus;
uniform vec2 lamps[6];
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
float visibility(vec3 N){
 vec3 s=sun(p+N*.017)*.5+.5;
 float edge=max(abs(s.x-.5),abs(s.y-.5));
 if(edge>.499)return 1.;
 float v=0.;
 vec2 d=vec2(.00034,0.);
 float angle=hash(gl_FragCoord.xy)*6.283;
 d=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*d;
 // Keep the same penumbra when the camera starts or stops.
 for(int i=0;i<6;i++){
   float t=float(i)*2.;
   vec2 sampleUV=s.xy+d*sqrt(t);
   float z=texture(shadow,sampleUV).r;
   v+=smoothstep(-.00034,.00038,z-s.z+.00024+t*.000027);
   d=mat2(-.7374,.6755,-.6755,-.7374)*d;
 }
 return mix(v/6.,1.,smoothstep(.43,.499,edge));
}
void main(){
 // The outside walls and the separate halls meet exactly at the threshold.
 // Test the sightline, not the fragment's position on the distant wall.
 // The other side shares this depth buffer, so passing buses still occlude it.
 if(opening.y!=0.&&mobileModel!=3){
   vec3 q=p-jamb.xyz;
   float farSide=opening.y;
   float z=indoor?-q.z:q.z;
   if(z*farSide<0.){
     vec3 eye=lens.xyz+vec3(view.y*view.z,view.w,view.x*view.z)/lens.w-jamb.xyz;
     vec2 cut=mix(eye.xy,q.xy,eye.z/(eye.z-q.z));
     bool inside=abs(cut.x)<jamb.w&&cut.y>=0.&&cut.y<opening.x;
     if(inside==(farSide>0.))discard;
   }else if(farSide<0.)discard;
 }
 // Reconstruct the actual street under this foot, including the slope
 // of the arch. Only the small projected shadow volumes run this code.
 if(mobileModel>=5){
   vec2 uv=gl_FragCoord.xy/vec2(textureSize(surface,0));
   float w=.06/max(.000001,1.-texture(surface,uv).r);
   vec2 screen=(uv-.5-stage.zw*.5)*stage.xy*w;
   float dist=(1.-w)/lens.w;
   float dy=abs(lens.y+screen.y*view.z+dist*view.w-albedo.y);
   float lateral=dist*view.z-screen.y*view.w;
   vec2 delta=lens.xz+vec2(view.x*screen.x+view.y*lateral,view.x*lateral-view.y*screen.x)-albedo.xz;
   float shade=(1.-smoothstep(.014,.17+dy*.07,dot(delta,delta)))*(1.-smoothstep(.11,.95,dy));
   frag=vec4(0.,0.,0.,shade*.38);
   return;
 }
 if(driving>0&&focus.y>0.&&mobileModel==0&&p.y>.28){
   vec3 pos=project(p-focus.xyz,view,vec2(2.));
   if(pos.z<-.024){
     // Project the nose and tail too. Fade nearby foliage only where
     // it actually covers the moving vehicle, including on a bend.
     vec2 axis=project(vec3(cos(focus.w),0.,-sin(focus.w)),view,vec2(2.)).xy;
     vec2 q=pos.xy*gl_FragCoord.w;
     float t=clamp(dot(q,axis)/max(.01,dot(axis,axis)),-2.15,2.15);
     if(hash(gl_FragCoord.xy)>smoothstep(1.06,1.54,length(q-axis*t)))discard;
   }
 }
 vec3 N=normalize(n);
 float kind=albedo.w,night=weather.x,rain=weather.y,evening=weather.z;
 vec3 c=kind>3.5&&kind<4.5?texture(atlas,tex).rgb:albedo.rgb;
 if(indoor){
   // Repeated pools of warm skylight. The existing screen-space pass
   // adds contact shading without a second city-sized shadow map.
   vec2 offset=mod(p.xz+vec2(2.1,1.95),vec2(4.2,3.9))-vec2(2.1,1.95);
   float pool=1./(1.+.32*dot(offset,offset));
   float key=max(0.,dot(N,vec3(-.46,.75,.47)));
   vec3 light=c*(vec3(.66,.66,.7)+vec3(.39,.31,.17)*key+vec3(.22,.17,.10)*pool);
   light*=.78+.22*smoothstep(0.,.56,p.y);
   if(kind>1.5&&kind<2.5)light+=vec3(.06,.11,.14)*(.75+.25*cos(p.y*2.));
   if(kind>.5&&kind<1.5||kind>3.5&&kind<4.5)light=c;
   frag=vec4(light,1.);
   return;
 }
 // Windows share the wall mesh, even on the tallest apartment blocks.
 float lightOn=0.,windowGlow=0.,warmth=0.;
 ${windowColour}
 float v=visibility(N);
 float direct=max(0.,dot(N,light));
 float sky=.5+.5*N.y;
 vec3 ambient=mix(vec3(.64,.55,.52),vec3(.78,.852,.99),sky)+N.z*.063;
 vec3 sunlight=vec3(.59,.462,.275)*v*direct;
 vec3 day=c*(ambient+sunlight*(1.-rain*.74));
 day+=vec3(.046,.049,.073)*(1.-v*direct)+.08*max(-N.y,0.)*vec3(1.,.57,.27);
 day*=mix(vec3(1.),vec3(.97,.91,.93),evening);
 day+=vec3(1.,.31,.075)*evening*.18*v*direct;
 day=mix(day,day*vec3(.78,.841,.94)+vec3(.015,.02,.045),rain);
 vec3 dark=c*(vec3(.25,.36,.61)*(.55+.48*sky)+vec3(.166,.132,.21)*v*direct)+vec3(.017,.029,.085);
 float lit=0.;
 if(night+evening+rain>.01){
   for(int i=0;i<6;i++){
     vec3 diff=vec3(lamps[i].x,1.55,lamps[i].y)-p;
     lit+=(.4+max(0.,dot(normalize(diff),N)))/(1.+dot(diff,diff)*1.4);
   }
   lit+=.11*exp(-abs(p.z+.36))*(1.-smoothstep(0.,4.,p.y));
 }
 vec3 rgb=mix(day,dark,night);
 float dusk=4.*night*(1.-night);
 rgb+=dusk*vec3(.135,.046,.022)*v*direct;
 rgb+=vec3(1.,.57,.21)*lit*(.5+c)*(.48*rain+1.45*night+.44*evening);
 if(kind>.5&&kind<1.5){
   rgb=kind>1.1?mix(rgb,c,night*.71):mix(c,vec3(1.,.96,.67),night*.6);
 }
 if(kind>1.5&&kind<2.5){
   float row=fract(sin(dot(floor(p.xz*1.2),vec2(12.98,78.23)))*43.1);
   rgb=mix(rgb,vec3(1.,.56+.22*row,.2+.14*row),min(1.,(night+.38*evening+.23*rain)*(.92+.18*row)));
 }
 if(kind>2.5&&kind<3.5){
   float a=hash(floor(p.xz*48.));
   rgb+=(a-.5)*.033;
   float k=pow(.5+.5*sin(p.x*2.35+p.z+.13*a),5.);
   rgb+=rain*k*vec3(.105,.135,.16);
 }
 bool deck=mobileModel==2&&pose.y==0.&&hinge.y==0.;
 if(deck&&p.y<-.077&&p.y>-.145)rgb*=busShade(p.xz);
 if(kind>3.5&&kind<4.5)rgb=mix(rgb,c,.27+.26*night);
 if(mobileModel==1)rgb*=.79+.24*smoothstep(0.,.97,p.y);
 if(lightOn>0.){
   vec3 lamp=mix(vec3(1.,.76,.38),vec3(1.,.64+.24*warmth,.26+.38*warmth),night);
   rgb=mix(rgb,lamp,lightOn*(.84*windowGlow+.28*evening));
 }
 // Light reflected from the fountain basin and its gilded paper boat.
 if(night>0.&&abs(p.x)<3.3&&abs(p.z+3.17)<3.3){
   vec3 q=p-vec3(0.,.58,-3.17);
   float pool=night*(1.-smoothstep(5.,10.8,dot(q,q)));
   rgb+=pool*vec3(.025,.37,.48)/(1.+dot(q,q)*.59);
   rgb+=pool*vec3(.56,.28,.035)*max(0.,c.r-c.b)*smoothstep(.9,1.4,p.y);
 }
 float range=1./(gl_FragCoord.w*lens.w);
 // Small staggered pavers use the world coordinates of the existing
 // sandstone. Fade seams before they can alias in the distant diorama.
 if(range<14.&&N.y>.96&&p.y>-.056&&p.y<.135&&c.r>c.g&&c.b>.43&&kind<.1){
   vec2 tile=p.xz*vec2(1.39,2.7);
   tile.x+=mod(floor(tile.y),2.)*.5;
   vec2 seams=abs(fract(tile)-.5);
   float joint=smoothstep(.472,.499,max(seams.x,seams.y));
   float shade=.035*hash(floor(tile))-.028-.145*joint;
   rgb*=1.+shade*(1.-smoothstep(6.,14.,range));
 }
 ${waterColour}
 ${finish}
 float mist=1.-exp(-max(0.,range-45.)*(.006+.006*rain));
 vec3 air=mix(vec3(.82,.895,.946),vec3(.085,.16,.309),night)+dusk*vec3(.301,.072,-.069);
 // Ease in beyond the river mouth. The far edge of the water dissolves
 // into the sky canvas instead of ending in a straight opaque line.
 // Mark the high stream before weather and mist change its colour.
 // The compositor restores opaque alpha after shading the rapids.
 float alpha=p.x>112.61&&p.x<194.&&p.z> -34.&&p.z< -5.&&c.g>.49&&c.b>c.r+.16&&c.b>c.g-.14?.992:1.;
 if(abs(p.y+1.16)<.035&&N.y>.95){
   float sea=max(smoothstep(60.,111.,-p.x),smoothstep(70.,134.,-p.z));
   mist=mix(mist,1.,sea*smoothstep(58.,244.,range));
   alpha=1.-sea*smoothstep(154.,470.,range);
 }
 rgb=mix(rgb,air-vec3(.16,.12,.08)*rain,mist);
 rgb+=.016*(hash(gl_FragCoord.xy)-.5);
 frag=vec4(rgb*alpha,alpha);
}`
const plane=`out vec2 uv;
void main(){
 uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`
// Recover the receiving plane from the nearest continuous depth on
// each axis. Only surfaces above that plane can shade it. In particular
// a road seen at a grazing angle and its paint are the same receiver.
const aoFilter=`
in vec2 uv;
uniform sampler2D background,depth;
uniform float unit;
out vec4 frag;
vec3 contactLight(float z,float distanceToTarget){
 float wDepth=.06/max(.000001,1.-z);
 float range=wDepth*distanceToTarget;
 if(range>=190.)return vec3(1.);
 vec2 size=vec2(textureSize(depth,0));
 vec2 pixel=1./size;
 vec2 right=vec2(pixel.x,0.),up=vec2(0.,pixel.y);
 vec2 a=vec2(texture(depth,uv+right).r,texture(depth,uv+up).r)-z;
 vec2 b=z-vec2(texture(depth,uv-right).r,texture(depth,uv-up).r);
 float metre=wDepth/unit;
 vec2 ray=(uv-.5-stage.zw*.5)*size*metre/range;
 vec2 slope=mix(a,b,lessThan(abs(b),abs(a)))*(range*unit/.06);
 vec3 normal=normalize(vec3(slope,-1.-dot(ray,slope)));
 // Interleave the directions between pixels instead of stamping a set
 // of axis-aligned ghost silhouettes along every object edge.
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 float angle=noise*6.283;
 vec2 d=vec2(cos(angle),sin(angle));
 float ao=0.;
 float radius=min(.52/metre,76.);
 for(int i=0;i<12;i++){
   vec2 off=round(d*(1.+radius*(float(i)+noise)/12.));
   float sampleZ=texture(depth,uv+off*pixel).r;
   float dz=range*(sampleZ-z)/max(1.-sampleZ,.000001);
   vec3 delta=vec3(off*metre*(1.+dz/range)+ray*dz,dz);
   float h=dot(normal,delta);
   float l2=dot(delta,delta);
   float hit=max(0.,h-.035)*inversesqrt(max(.002,l2));
   ao+=hit*(1.-smoothstep(.045,.72,l2));
   d=mat2(-.7374,.6755,-.6755,-.7374)*d;
 }
 return 1.-vec3(.77,.85,.94)*(ao/12.)*(1.-smoothstep(110.,190.,range));
}
`
const occlusion='uniform vec4 stage;\n'+aoFilter+`
uniform float distanceToTarget;
void main(){
 frag=texture(background,uv);
 if(frag.a>0.)frag.rgb*=contactLight(texture(depth,uv).r,distanceToTarget);
}`
const composite=base+contact+aoFilter+`
uniform vec2 walkers[16];
uniform float clock;
uniform sampler2D street;
uniform sampler2D banks,swell;
uniform vec4 launches[2];
// Reflect the existing colour buffer across a horizontal plane. In screen
// space the reflected ray is a line, and its depth is linear along it.
// Search for the quay or facade along that line, skipping foreground rails.
vec3 reflected(vec2 flow,float z,float range,float eye,vec3 tint){
 float slope=eye/range;
 float rate=1.-2.*slope*view.w;
 if(rate<.13)return tint;
 vec2 origin=uv-.5-stage.zw*.5;
 vec2 dir=2.*slope*(view.w*origin+vec2(0.,view.z/(lens.w*stage.y)));
 float span=1./(range/18.+rate);
 dir+=flow*min(length(dir)*.24,.067);
 float stepSize=span/5.;
 float lo=0.;
 for(int i=0;i<5;i++){
   float hi=lo+stepSize;
   vec2 coord=uv+dir*hi;
   float diff=(texture(depth,coord).r-z)/(1.-z);
   if(diff>-.005&&diff<hi*rate){
     for(int j=0;j<3;j++){
       float mid=(lo+hi)*.5;
       float h=(texture(depth,uv+dir*mid).r-z)/(1.-z);
       if(h>-.005&&h<mid*rate)hi=mid;
       else lo=mid;
     }
     coord=uv+dir*hi;
     vec2 edge=min(coord,1.-coord);
     vec3 sampleRGB=texture(background,coord).rgb;
     return mix(tint,sampleRGB,smoothstep(0.,.048,min(edge.x,edge.y)));
   }
   lo=hi;
 }
 return tint;
}
void water(vec2 p,float h,float z,float range,bool rapid){
 float night=weather.x,rain=weather.y;
 if(range>135.)return;
 float t=clock;
 // Three scales of a tile generated from wave directions. Mipmaps remove
 // distant glitter. Waves travel west and the small chop crosses the current.
 float eye=lens.y+view.w/lens.w-h;
 float grazing=clamp(eye/range,0.,1.);
 float lod=max(0.,log2(range*lens.w*stage.x*8./(float(textureSize(depth,0).x)*max(.27,grazing))));
 vec2 q=p;
 float falls=smoothstep(112.61,117.,p.x);
 float speed=.52+rain*.35;
 if(rapid){
   q.x+=h+1.145-.22*max(0.,p.x-112.61);
 }
 vec3 slow=textureLod(swell,(q-vec2(.087*t,.29*t))*.017,lod).rgb*2.-1.;
 vec3 a=textureLod(swell,(q+vec2(t*speed,t*.06))*vec2(.069,.121)+.06*slow.xy,lod).rgb*2.-1.;
 vec3 b=textureLod(swell,(q.yx+vec2(t*.19,t*speed*.46))*vec2(.324,.174)+.055*a.xy,lod+1.).rgb*2.-1.;
 vec3 waves=a+.62*b.yxz+.24*slow;
 float glitter=smoothstep(.685,.91,waves.y+.43*waves.x);
 vec3 foam=vec3(.89,1.,.96)-night*vec3(.63,.54,.32)-rain*.21;
 vec3 cascade=frag.rgb;
 if(rapid){
   cascade=mix(frag.rgb*(1.+waves.z*.21),foam,glitter*.66);
   if(falls>=1.){frag.rgb=cascade;return;}
 }
 vec4 row=texture(banks,vec2((p.x+94.25)/207.,.5));
 vec2 edges=row.xy*255.+row.zw-32.;
 vec2 offset=(p.y-edges)*vec2(1.,-1.);
 float shore=max(-94.-p.x,offset.x);
 float beach=max(-88.4-p.x,offset.y);
 float edge=max(0.,min(shore,beach));
 float openSea=smoothstep(6.,23.,edge);
 float shallow=1.-smoothstep(.1,2.3,edge+.14*waves.z);
 float beachSurf=1.-smoothstep(.22,2.85,beach+.18*waves.y);
 float visibility=1.-smoothstep(51.,135.,range);
 vec3 base=mix(vec3(.023,.541,.641),vec3(.195,.861,.836),shallow*.68+beachSurf*.23);
 base=mix(base,vec3(.103,.508,.66),openSea);
 base*=vec3(1.)-night*vec3(.47,.69,.53)-rain*vec3(.12,.21,.11);
 vec3 sky=mix(vec3(.73,.922,.962),vec3(.17,.24,.43),night)-rain*vec3(.15,.18,.11);
 sky+=night*(1.-night)*vec3(1.46,.24,-.67);
 vec3 refl=reflected(waves.xy,z,range,eye,sky);
 float fresnel=pow(1.-grazing,2.);
 refl+=refl*smoothstep(.37,.84,refl.x)*night*.86;
 vec3 col=mix(base,refl,(.22+.49*fresnel)*(1.-.14*rain));
 col*=1.+.086*waves.z+.061*b.z;
 col+=.043*slow.z*vec3(.4,.88,.77);
 col*=.72+.28*smoothstep(.01,.54,edge);
 float curl=1.-smoothstep(.02,.089,abs(edge-.096-.064*waves.z));
 float wash=beachSurf*(1.-smoothstep(.08,.185,abs(beach-.29-.17*sin(2.2*t+q.x)+.105*waves.z)));
 float froth=.38*curl+.73*wash;
 // A moving bow wave and a pair of tapering wakes on each launch.
 for(int i=0;i<2;i++){
   vec4 boat=launches[i];
   vec2 d=p-boat.xy;
   if(dot(d,d)>49.)continue;
   float power=length(boat.zw);
   vec2 local=mat2(boat.zw,-boat.w,boat.z)*d/max(1.,power);
   float back=1.56-local.x;
   float side=abs(local.y);
   float line=side-min(.62,1.1*back)-.112*back+.135*waves.y;
   float fade=(power-1.)*smoothstep(-.28,.37,back)*(1.-smoothstep(1.6,7.4,back));
   froth+=fade*(1.-smoothstep(.02,.19,abs(line)))*(.66+.66*waves.z+.2*b.y);
   froth+=fade*smoothstep(2.86,3.65,back)*(1.-smoothstep(.12,.98,side))*(.35+.32*waves.y);
   col*=.57+.43*smoothstep(.06,.5,max(abs(local.x)-1.52,side-.63));
 }
 vec3 old=frag.rgb/max(.001,frag.a);
 float sun=smoothstep(.666,.836,old.g+night*.48+rain*.133);
 col*=.715+.285*sun;
 col=mix(col,foam,min(.88,froth+.81*glitter*sun));
 frag.rgb=mix(frag.rgb,col*frag.a,visibility);
 if(rapid)frag.rgb=mix(frag.rgb,cascade,falls);
}
void main(){
 float z=texture(depth,uv).r;
 gl_FragDepth=z;
 frag=texture(background,uv);
 if(z>=.999999)return;
 if(unit>0.)frag.rgb*=contactLight(z,1./lens.w);
 float w=.06/(1.-z);
 vec2 screen=(uv-.5-stage.zw*.5)*stage.xy*w;
 float dist=(1.-w)/lens.w;
 float h=lens.y+screen.y*view.z+dist*view.w;
 bool rapid=frag.a>.987&&frag.a<.996;
 if((h>.04&&!rapid)||h< -1.195)return;
 float lateral=dist*view.z-screen.y*view.w;
 vec2 p=lens.xz+vec2(view.x*screen.x+view.y*lateral,view.x*lateral-view.y*screen.x);
 if(rapid&&p.x>112.61){
   frag.a=1.;
   water(p,h,z,w/lens.w,true);
   return;
 }
 if(h>.04)return;
 if(h<-.134){
   if(abs(h+1.149)<.043)water(p,h,z,w/lens.w,false);
   return;
 }
 if(h<-.04){
   if(weather.y>.01&&p.y>1.9){
     float ripple=fract(43.23*fract(dot(floor(p*vec2(9.,72.)),vec2(.0757,.343))))-.5;
     vec2 sampleUV=uv+vec2(ripple*.002,(p.y*.96+ripple*.33)/stage.y);
     vec3 reflection=texture(street,sampleUV).rgb;
     frag.rgb=mix(frag.rgb,reflection,.19+.19*ripple);
   }
   frag.rgb*=busShade(p);
 }else if(p.y>.41){
   float foot=0.;
   for(int i=0;i<16;i++){
     vec2 delta=p-walkers[i]-vec2(.07,-.03);
     foot=max(foot,1.-smoothstep(.003,.071,dot(delta,delta)));
   }
   frag.rgb*=1.-foot*.42;
 }
}`
export function renderer(gl,atlas,lamps) {
 const programs=[]
 function program(vert,frag){
   const p=gl.createProgram()
   for(let [kind,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
     let shader=gl.createShader(kind)
     gl.shaderSource(shader,head+src);gl.compileShader(shader);gl.attachShader(p,shader)
     if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   }
   gl.linkProgram(p)
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
   let map={}
   programs.push(p)
   return ()=>{gl.useProgram(p);return key=>map[key]??=gl.getUniformLocation(p,key)}
 }
 const object=program(vertex,colour),light=program('#define DEPTH\n'+vertex,'void main(){}')
 const ambient=program(plane,occlusion),copy=program(plane,composite)
 function texture(depth=false){
   let id=gl.createTexture()
   gl.bindTexture(gl.TEXTURE_2D,id)
   for(let p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,depth?gl.NEAREST:gl.LINEAR)
   for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
   return id
 }
 // The bank profile is the same one used to build the quays. Linear
 // filtering interpolates the two byte pairs between half-metre samples.
 const profile=texture()
 const bankMap=new Uint8Array(414*4)
 for(let i=0;i<414;i++){
   const x=i*.5-94
   for(let s=0;s<2;s++){
     const side=s*2-1
     const z=(Math.abs(x)<=31?-18+meander(x)+4*side:outerBank(x,side))+32
     bankMap[4*i+s]=z;bankMap[4*i+2+s]=(z%1)*255
   }
 }
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,414,1,0,gl.RGBA,gl.UNSIGNED_BYTE,bankMap)
 // Integer frequencies meet exactly at tile edges. Encode the slope and
 // height of the wave field once, with no images or per-frame uploads.
 const waves=texture(),tile=new Uint8ClampedArray(128*128*4)
 const directions=[[3,2],[2,-5],[6,-3],[7,4],[3,11],[5,-9],[12,-5],[14,8],[3,-17],[17,13]]
 // The same 128 phases recur for every row of the tile.
 const terms=directions.map(([a,b],j)=>{
   const k=24/Math.hypot(a,b),slope=[],height=[]
   for(let i=0;i<128;i++){
     const r=i*Math.PI/64+j*j
     slope.push(Math.cos(r)*k);height.push(Math.sin(r)*19)
   }
   return {a,b,slope,height}
 })
 for(let i=0;i<128*128;i++){
   let x=0,y=0,z=0
   for(let j=0;j<terms.length;j++){
     const {a,b,slope,height}=terms[j],k=(a*i+b*(i>>7))&127
     x+=slope[k]*a;y+=slope[k]*b;z+=height[k]
   }
   tile[4*i]=128+x;tile[4*i+1]=128+y;tile[4*i+2]=128+z
 }
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,128,128,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(tile.buffer))
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.REPEAT)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 const labels=texture()
 function uploadSigns(){
   gl.bindTexture(gl.TEXTURE_2D,labels)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas)
   gl.generateMipmap(gl.TEXTURE_2D)
 }
 uploadSigns()
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 function pass(w,h,color=true,depth=true){
   let f=gl.createFramebuffer(),rgb,d
   gl.bindFramebuffer(gl.FRAMEBUFFER,f)
   if(color){
     rgb=texture()
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
     gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rgb,0)
   }else{gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
   if(depth){
     d=texture(true)
     gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
     gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0)
   }
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('offscreen surface unavailable')
   return {f,rgb,d,w,h,free(){gl.deleteTexture(rgb||null);gl.deleteTexture(d||null);gl.deleteFramebuffer(f)}}
 }
 const sun=pass(2048,2048,false)
 let map,cache,cached=false
 function target(p){
   gl.bindFramebuffer(gl.FRAMEBUFFER,p?.f||null)
   gl.viewport(0,0,p?.w||gl.drawingBufferWidth,p?.h||gl.drawingBufferHeight)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 }
 function tex(u,key,i,id){
   gl.activeTexture(gl.TEXTURE0+i)
   gl.bindTexture(gl.TEXTURE_2D,id)
   gl.uniform1i(u(key),i)
 }
 function draw(u,mesh,x=0,y=0,z=0,a=0,door=0,_seats=5,steer=0,lift=0){
   gl.uniform2f(u('hinge'),steer,lift)
   gl.uniform1f(u('door'),door)
   gl.bindVertexArray(mesh.vao);gl.uniform4f(u('pose'),x,y,z,a)
   gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_INT,0)
 }
 function planeDraw(u,rgb){
   gl.bindVertexArray(null)
   tex(u,'background',0,rgb)
   tex(u,'depth',1,map.d)
   gl.drawArrays(gl.TRIANGLES,0,3)
 }
 function prepare(camera,driving=false,other=false){
   const u=object()
   const gate=camera.gate
   const indoor=other?!camera.indoor:camera.indoor
   if(gate){
     gl.uniform4fv(u('jamb'),indoor?gate.room:gate.street)
     gl.uniform2f(u('opening'),gate.h,other?-1:1)
   }else gl.uniform2f(u('opening'),0,0)
   gl.uniform1i(u('driving'),driving?1:0)
   gl.uniform1i(u('indoor'),indoor?1:0)
   gl.uniform4fv(u('focus'),camera.focus||[0,-120,0,0])
   gl.uniform4fv(u('lens'),other?gate.lens:camera.lens)
   gl.uniform4fv(u('stage'),camera.stage)
   gl.uniform4fv(u('view'),camera.v)
   gl.uniform3fv(u('weather'),indoor?[0,0,0]:camera.gate?.weather||camera.weather)
   gl.uniform2fv(u('lamps[0]'),lamps.flat())
   tex(u,'atlas',0,labels);tex(u,'shadow',1,sun.d)
   return u
 }
 function drawBlocks(u,objects,rise){
   for(const m of objects){
     if(rise)gl.uniform1f(u('construction'),m[0].terrain?0:rise)
     draw(u,...m)
   }
   if(rise)gl.uniform1f(u('construction'),0)
 }
 function scenery(camera,objects,driving,newSun){
   cached=false
   const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   if(!map||map.w!==w||map.h!==h){
     map?.free(); cache?.free()
     map=pass(w,h);cache=null
   }
   gl.enable(gl.DEPTH_TEST)
   gl.depthFunc(gl.LESS)
   if(newSun&&!camera.indoor){
     target(sun)
     const shadow=light()
     gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.7,2)
     drawBlocks(shadow,objects,camera.rise)
     gl.disable(gl.POLYGON_OFFSET_FILL)
   }
   target(map)
   const u=prepare(camera,driving)
   gl.uniform1i(u('mobileModel'),0)
   drawBlocks(u,objects,camera.rise)
   if(camera.gate){
     const far=prepare(camera,driving,true)
     for(const m of camera.gate.fixed)draw(far,...m)
   }
 }
 function bake(camera,objects,newSun=true){
   scenery(camera,objects,false,newSun)
   cache??=pass(map.w,map.h,true,false)
   target(cache)
   gl.disable(gl.DEPTH_TEST)
   const f=ambient()
   gl.uniform4fv(f('stage'),camera.stage)
   gl.uniform1f(f('distanceToTarget'),1/camera.lens[3])
   gl.uniform1f(f('unit'),map.w/camera.stage[0])
   planeDraw(f,map.rgb)
   cached=true
 }
 const cars=new Float32Array(32),spots=new Float32Array(32)
 function vehicles(u,mobiles){
   if(!mobiles.length){
     cars.fill(1000);gl.uniform4fv(u('vehicles[0]'),cars);return
   }
   for(let i=0;i<8;i++){
     const [,x,,z,a]=mobiles[i<5?i:mobiles.length+i-8]
     cars[4*i]=x;cars[4*i+1]=z
     cars[4*i+2]=Math.cos(a);cars[4*i+3]=Math.sin(a)
   }
   gl.uniform4fv(u('vehicles[0]'),cars)
 }
 // One shared VAO for all the packets in transit, walking and queuing.
 const packetData=new Float32Array((10*14+14)*7)
 const positions=gl.createBuffer()
 let packetMesh
 // Cookie meshes share the packet instance slots. Their fifth float is
 // the animated angle of one foot. No per-character GL calls or uniforms.
 const crowd=[]
 function instance(mesh,m){
   if(!mesh.batch){
     mesh.batch=gl.createBuffer()
     mesh.poses=new Float32Array(128*5)
     mesh.used=0
     gl.bindVertexArray(mesh.vao)
     gl.bindBuffer(gl.ARRAY_BUFFER,mesh.batch)
     gl.bufferData(gl.ARRAY_BUFFER,mesh.poses.byteLength,gl.DYNAMIC_DRAW)
     for(const i of [4,5]){
       gl.enableVertexAttribArray(i)
       gl.vertexAttribPointer(i,i===4?4:1,gl.FLOAT,false,20,i===4?0:16)
       gl.vertexAttribDivisor(i,1)
     }
   }
   if(!mesh.used)crowd.push(mesh)
   if(mesh.used===mesh.poses.length){
     const data=new Float32Array(mesh.used*2)
     data.set(mesh.poses);mesh.poses=data
     gl.bindBuffer(gl.ARRAY_BUFFER,mesh.batch)
     gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW)
   }
   for(let i=1;i<=4;i++)mesh.poses[mesh.used++]=m[i]
   mesh.poses[mesh.used++]=m[8]||0
 }
 function flush(mesh){
   gl.bindVertexArray(mesh.vao)
   gl.bindBuffer(gl.ARRAY_BUFFER,mesh.batch)
   gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh.poses,0,mesh.used)
   gl.drawElementsInstanced(gl.TRIANGLES,mesh.count,gl.UNSIGNED_INT,0,mesh.used/5)
   mesh.used=0
 }
 function animate(u,mobiles,extras,camera){
   gl.uniform1i(u('mobileModel'),2)
   let shade
   const [x,,z,w]=camera.lens,[a,b,t]=camera.v
   const eyeX=x+b*t/w,eyeZ=z+a*t/w
   for(const m of extras){
     const mesh=m[0]
     if(!mesh.cookie){draw(u,...m);continue}
     if(mesh.shade){
       shade=mesh.shade
       instance(shade,m)
     }
     const far=mesh.far&&(m[1]-eyeX)**2+(m[3]-eyeZ)**2>30
     instance(far?mesh.far:mesh,m)
   }
   if(shade){
     gl.uniform1i(u('mobileModel'),5)
     tex(u,'surface',2,map.d)
     gl.disable(gl.DEPTH_TEST)
     gl.enable(gl.CULL_FACE)
     gl.enable(gl.BLEND)
     gl.blendFuncSeparate(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE)
     if(shade)flush(shade)
     gl.uniform1i(u('surface'),0) // detach the depth sampler before rebuilding the street
     gl.disable(gl.BLEND)
     gl.disable(gl.CULL_FACE)
     gl.enable(gl.DEPTH_TEST)
   }
   if(crowd.length){
     gl.uniform1i(u('mobileModel'),4)
     for(const mesh of crowd)if(mesh.used)flush(mesh)
     crowd.length=0
   }
   gl.uniform1i(u('mobileModel'),1)
   let n=0
   for(const m of mobiles){
     const {dye}=m[0]
     if(!dye){draw(u,...m);continue}
     if(!packetMesh){
       packetMesh=m[0]
       gl.bindVertexArray(packetMesh.vao)
       gl.bindBuffer(gl.ARRAY_BUFFER,positions)
       gl.bufferData(gl.ARRAY_BUFFER,packetData.byteLength,gl.DYNAMIC_DRAW)
       for(const i of [4,5]){
         gl.enableVertexAttribArray(i)
         gl.vertexAttribPointer(i,i===4?4:3,gl.FLOAT,false,28,i===4?0:16)
         gl.vertexAttribDivisor(i,1)
       }
     }
     for(let i=1;i<=4;i++)packetData[n++]=m[i]
     packetData.set(dye,n);n+=3
   }
   if(n){
     gl.bindVertexArray(packetMesh.vao)
     gl.bindBuffer(gl.ARRAY_BUFFER,positions)
     gl.bufferSubData(gl.ARRAY_BUFFER,0,packetData,0,n)
     gl.drawElementsInstanced(gl.TRIANGLES,packetMesh.count,gl.UNSIGNED_INT,0,n/7)
   }
 }
 function drive(camera,objects,mobiles,extras=[],relight=false){
   scenery(camera,objects,true,!map||relight)
   frame(camera,mobiles,extras)
 }
 function frame(camera,mobiles,extras=[]){
   gl.enable(gl.DEPTH_TEST)
   gl.depthFunc(gl.ALWAYS)
   target(null)
   const backdrop=copy()
   gl.uniform1f(backdrop('unit'),cached?0:map.w/camera.stage[0])
   gl.uniform1f(backdrop('clock'),camera.time||0)
   gl.uniform4fv(backdrop('lens'),camera.lens)
   gl.uniform4fv(backdrop('stage'),camera.stage)
   gl.uniform4fv(backdrop('view'),camera.v)
   gl.uniform3fv(backdrop('weather'),camera.weather)
   // Rain reflections always sample the unoccluded scene.
   if(camera.weather[1]>.01)tex(backdrop,'street',2,map.rgb)
   tex(backdrop,'banks',3,profile)
   tex(backdrop,'swell',4,waves)
   if(extras.launches)gl.uniform4fv(backdrop('launches[0]'),extras.launches)
   vehicles(backdrop,mobiles)
   // Cabin passengers move with the bus and should never cast foot shadows.
   spots.fill(99)
   for(let i=5,k=0;i<mobiles.length&&k<spots.length;i++){
     const [,x,y,z]=mobiles[i]
     if(y<-.15||y>.04)continue
     spots[k++]=x;spots[k++]=z
   }
   gl.uniform2fv(backdrop('walkers[0]'),spots)
   // Copy depth in the shader, including on an MSAA canvas where resolving
   // a single-sample depth buffer into the default framebuffer is invalid.
   planeDraw(backdrop,cached?cache.rgb:map.rgb)
   gl.depthFunc(gl.LEQUAL)
   const u=prepare(camera)
   gl.uniform4fv(u('vehicles[0]'),cars)
   animate(u,mobiles,extras,camera)
   if(camera.gate){
     const far=prepare(camera,false,true)
     animate(far,camera.gate.mobiles,camera.gate.extras,camera)
   }
   if(extras.held){
     gl.depthRange(0,.025)
     gl.uniform1i(u('mobileModel'),3)
     for(const item of extras.held)draw(u,...item)
     gl.depthRange(0,1)
   }
 }
 return {bake,frame,drive,uploadSigns}
}

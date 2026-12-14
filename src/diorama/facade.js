// The masonry carries one UV unit per window bay, so the muntins, curtains
// and recessed glass share its draw call and need no texture downloads.
export const windowColour=`
 if(kind>8.5&&kind<9.5&&abs(N.y)<.3){
   vec2 grid=tex.x>=0.?tex:vec2(abs(N.x)>.5?p.z:p.x,p.y);
   vec3 paint=floor(c*255.+.5);
   float style=hash(paint.rg+paint.b*.27);
   float id=hash(floor(grid)+13.*style);
   vec2 q=fract(grid)-vec2(.5,.533),a=abs(q);
   float px=clamp(max(fwidth(grid.x),fwidth(grid.y))*.54,.002,.1);
   float detail=1.-smoothstep(.016,.046,px);
   float width=mix(.225,.296,style);
   float gap=max(a.x-width,a.y-.274);
   float pane=1.-smoothstep(-px,px,gap);
   vec3 glass=mix(vec3(.11,.24,.32),vec3(.41,.66,.75),id*.58+.34*min(p.y/15.,1.));
   if(detail>0.){
     vec3 frame=mix(vec3(1.,.94,.79),vec3(.84,.93,.96),step(c.r,c.b));
     float edge=1.-smoothstep(.058-px,.058+px,gap);
     float trim=1.-smoothstep(.044-px,.044+px,gap);
     c=mix(c,mix(c*.57,frame,trim),edge*detail);
     float sill=max(a.x-width-.085,abs(q.y+.335)-.023);
     c=mix(c,frame*.84,(1.-smoothstep(-px,px,sill))*detail);
     // Individual blinds plus a fixed diagonal sky reflection.
     vec3 g=glass*(.98+.89*q.y);
     g+=.083*(1.-smoothstep(.04,.045+px,abs(q.x-.41*q.y+.102)));
     if(id>.62)g=mix(g,frame*.74,.53*smoothstep(width-.098,width-.056,a.x));
     g*=1.-.36*smoothstep(.212,.235,q.y);
     glass=mix(glass,g,detail);
     float bar=min(abs(q.y-.084),style>.22?a.x:1.);
     float sash=1.-smoothstep(.014-px,.014+px,bar);
     c=mix(c,frame*.86,sash*pane*detail);
     pane*=1.-sash*detail;
   }
   c=mix(c,glass,pane);
   // Use the stable bay index for a different switch-on time per home.
   // A second tap follows the same sequence in reverse.
   float start=.18+1.48*(id-.6);
   lightOn=step(.6,id)*pane;
   windowGlow=smoothstep(start,start+.17,night);
   warmth=fract(17.*id);
 }`

const ivory='#fff3d4',gold='#e3ae4a',ink='#264256',blue='@#487487'
// Shared timber fronts for workshops, boathouses and the small shops.
// Only the frame projects into the street. Fit the ground floor to the
// full width so fragments of the apartment windows never peek around it.
export function shopfront({box,tri},x,z,w,side,wall,trim,accent,variant){
 const wide=w>2.4,left=variant%2?-1:1,span=w*.852
 const door=Math.min(.71,span*.46),dx=left*(span-door)*.5
 const panel=(u,y,v,W,H,d,col)=>box(x+u,y,z+side*v,W,H,d,col)
 panel(0,.589,.009,w-.005,.884,.024,wall)
 panel(0,.582,.035,span,1.026,.071,accent)
 panel(dx,.606,.082,door-.092,.949,.037,trim)
 panel(dx,.711,.106,door-.163,.555,.025,blue)
 panel(dx,.266,.107,door-.163,.142,.023,accent)
 panel(dx-left*(door*.5-.088),.495,.135,.039,.171,.048,gold)
 const pane=span-door-.089,mid=-left*door*.5
 panel(mid,.646,.074,pane,.73,.048,variant%2?'@#315569':'@#203f53')
 // Two reflected highlights sit just under the painted transom and
 // mullions. Give them the same surface normal on both street fronts.
 const shine=(u,shift,size,colour)=>{
   const v=x+mid+u*pane,t=z+side*.102,s=side*size*pane
   const lower=[v,.29,t],upper=[v+shift,.985,t],corner=[v+s,.29,t]
   tri(lower,corner,upper,colour)
   tri(upper,corner,[v+s+shift,.985,t],colour)
 }
 shine(-side*.39,side*.27*pane,.112,'@#467283')
 shine(-side*.233,side*.27*pane,.027,'@#3d657c')
 panel(mid,.813,.105,pane+.016,.043,.041,trim)
 if(wide){
   const n=pane>2.3?3:2
   for(let i=1;i<n;i++)panel(mid+pane*(i/n-.5),.65,.105,.041,.771,.042,trim)
 }
 panel(mid,.256,.102,pane+.084,.068,.157,trim)
}

// A box of flowers on a raised ledge is readable from the opposite curb.
export function flowers({box},x,y,z,w,side,tone){
 box(x,y,z+side*.09,w,.111,.185,tone)
 box(x,y+.084,z+side*.104,w*.93,.074,.128,'#497343')
 for(let i=-1;i<=1;i++)box(x+i*w*.29,y+.135,z+side*.117,.118,.089,.11,i?'#f78a47':ivory)
}

export function cottage(g,x,z,w,d,h,style,wall,tile){
 const {box}=g,back=z-d*.5,front=z+d*.5
 const variant=(Math.floor(Math.abs(x)*3.17)+style)%4
 const accent=['#2d675e','#995133','#2e5068','#ab4536'][variant]
 const contrast=variant===3?'#f4c960':ivory
 const bays=Math.max(1,Math.round(w*.92)),step=w/bays
 if(variant%2||w<2.5){
   shopfront(g,x,back,w,-1,wall,ivory,accent,variant)
   box(x,1.104,back-.156,w*.91,.097,.468,accent,0,-.21)
   box(x,1.064,back-.387,w*.91,.092,.047,contrast)
   if(variant%2)for(let i=-2;i<=2;i++)
     box(x+w*i*.171,1.112,back-.157,w*.084,.102,.473,ivory,0,-.21)
 }else{
   const door=x+(bays%2?0:step*.5)
   box(door,.591,back-.052,.818,1.034,.149,ivory)
   box(door,.572,back-.135,.673,.936,.057,accent)
   box(door,.775,back-.175,.483,.339,.048,blue)
   box(door,.778,back-.198,.033,.355,.043,ivory)
   box(door,.501,back-.186,.268,.042,.067,gold)
   box(door+.268,.477,back-.196,.044,.064,.044,gold)
   box(door,.096,back-.202,1.061,.186,.589,'#c9ae8d')
   box(door,1.133,back-.17,1.181,.09,.578,accent,0,-.16)
   box(door,.025,back-.875,.807,.104,.862,'#ddb88f')
   for(const s of [-1,1])flowers(g,x+s*(w-step)*.5,.242,back,.742,-1,tile)
 }
 // Framed door beneath the existing portico.
 box(x,.607,front+.051,.734,1.018,.116,accent)
 box(x,.753,front+.118,.478,.471,.031,blue)
 box(x,.357,front+.115,.503,.151,.034,tile)
 box(x+.287,.563,front+.127,.054,.058,.05,gold)
 box(x,1.035,front+.12,.49,.028,.036,ivory)
 box(x,h-.139,z,w+.102,.041,d+.131,accent)
 const base=h-1
 for(const s of [-1,1]){
   const X=x+s*(w-step)*.5
   box(x+s*(w*.5-.068),h*.5,z,.104,h-.121,d+.074,ivory)
   if(w<2.5)continue
   const Z=variant===1?front:back,k=Z===front?1:-1
   flowers(g,X,base+.187,Z,step*.664,k,accent)
   if(variant!==2)for(const j of [-1,1])
     box(X+j*step*.37,base+.538,Z+k*.034,.091,.626,.064,accent)
 }
 if(variant===2&&w>2.5){
   box(x,base+.158,back-.168,w*.469,.093,.39,ivory)
   box(x,base+.471,back-.337,w*.466,.048,.061,ink)
   for(let i=-2;i<=2;i++)box(x+w*i*.112,base+.319,back-.338,.031,.307,.033,ink)
 }
}

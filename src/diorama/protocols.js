// Enamel shop signs. The sockets below sit on the wall planes of the
// seeded lots. q counts quarter turns from south, towards the east.
export function protocols({box,sign}){
 const cream='#fff2cd',brass='#edac4a',ink='#1f3748',red='#9f3537'
 const blue='#254f88',jade='#126061',orange='#d65226',half=Math.PI/2
 // Lettering shares one atlas tile per name, including the reverse face.
 const mail=[red,brass],cargo=[ink,orange],web=[jade,brass],net=[blue,'#16a698']
 const styles={SMTP:mail,IMAP:mail,FTP:cargo,SFTP:cargo,HTTP:web,HTTPS:web,
   DNS:[blue,brass],SSH:[ink,'#129789'],TLS:net,UDP:net,MQTT:[ink,brass]}
 function place(x,z,q,name,kind){
   const a=q*half,[bg,accent]=styles[name],blade=kind===1
   const scale=blade?.68:1,y=blade?1.829:1.662
   const width=(name.length*.289+.777)*scale
   const reach=blade?.209+width/2:.157
   const X=x+Math.sin(a)*reach,Z=z+Math.cos(a)*reach
   function wall(u,h,v,w,H,d,tone){
     box(x+u*Math.cos(a)+v*Math.sin(a),h,z-u*Math.sin(a)+v*Math.cos(a),w,H,d,tone,0,0,a)
   }
   if(blade){
     // Twin brass hangers keep the blade clear of heads and awnings.
     wall(0,y+.25,.028,.162,.337,.125,ink)
     wall(0,y+.316,reach,.065,.066,reach*2+.097,ink)
     wall(0,y+.316,reach*2,.102,.101,.101,brass)
     for(const k of [-1,1])wall(0,y+.231,reach+k*width*.329,.043,.153,.042,brass)
   }else{
     wall(0,y,.064,width-.12,.418,.16,ink)
     if(kind===2){
       // Glazed doors on the previously blank short ends of the blocks.
       wall(0,.734,.038,2.157,1.461,.167,bg)
       for(const k of [-1,1]){
         wall(k*.49,.753,.129,.891,1.213,.035,'@#375774')
         wall(k*.101,.658,.174,.039,.317,.066,brass)
         wall(k*.49,1.119,.16,.904,.041,.038,bg)
       }
       wall(0,1.371,.16,2.253,.081,.407,cream)
       wall(0,1.324,.274,2.039,.028,.069,'!#ffd486')
     }
   }
   const angle=blade?a+half:a
   box(X,y,Z,width,.507*scale,.113,bg,0,0,angle)
   for(const k of [-1,1])box(X,y+k*.247*scale,Z,width+.036,.036*scale,.126,brass,0,0,angle)
   for(const face of blade?[angle,angle+Math.PI]:[angle]){
     const c=Math.cos(face),s=Math.sin(face),badge=.254*scale-width/2
     sign(X+c*.224*scale+s*.063,y,Z-s*.224*scale+c*.063,width-.516*scale,.412*scale,name,cream,bg,face)
     // Small pictograms stay sharp on approach without extra atlas cells.
     function mark(u,v,w,h,r=0,col=cream,d=.088){
       const t=badge+u*scale
       box(X+c*t+s*d,y+v*scale,Z-s*t+c*d,w*scale,h*scale,.017,col,0,0,face,r)
     }
     mark(0,0,.419,.415,0,accent,.065)
     if(name==='SMTP'||name==='IMAP'){
       mark(0,0,.313,.211)
       for(const k of [-1,1])mark(k*.072,.034,.193,.033,k*.651,red,.103)
     }else if(name==='TLS'||name==='HTTPS'){
       mark(0,-.052,.239,.183)
       mark(0,.072,.169,.159)
       mark(0,.068,.091,.078,0,accent,.104)
       mark(0,-.052,.038,.079,0,bg,.104)
     }else if(name==='FTP'||name==='SFTP'){
       for(const k of [-1,1]){
         mark(k*.077,0,.043,.27)
         for(const d of [-1,1])mark(k*.077+d*.034,k*.086,.119,.043,-d*k*.82)
       }
     }else if(name==='DNS'){
       mark(0,0,.037,.31,0,ink)
       for(const k of [-1,1]){
         mark(k*.044,k*.069,.225,.079,0,ink)
         mark(k*.15,k*.069,.064,.064,.785,ink)
       }
     }else if(name==='MQTT'){
       for(const i of [-1,0,1])mark(i*.086,i*.032,.051,.17+i*.067,0,ink)
     }else if(name==='UDP'||name==='HTTP'){
       for(const k of [-1,1])for(const i of [-1,1]){
         const dir=name==='UDP'?1:i
         mark(i*.09,k*.048,.154,.044,-dir*k*.8,name==='HTTP'?ink:cream)
       }
     }else{
       for(const k of [-1,1])mark(-.068,k*.054,.173,.052,-k*.711)
       mark(.082,-.092,.116,.049)
     }
   }
 }
 // The post office sends at the side window and receives around the back.
 place(-12.773,19.381,1,'SMTP',1)
 place(-14.55,19.116,2,'IMAP')
 // Harbour warehouses, freight elevators and the northern workshops.
 place(-45.087,-34.649,0,'FTP')
 place(-50.413,-34.622,0,'SFTP',1)
 place(-37.667,-40.617,1,'MQTT',2)
 place(-47.746,-59.692,0,'FTP',1)
 place(-40.777,-53.697,2,'SSH',2)
 place(-65.269,-73.634,0,'SFTP',1)
 place(-56.438,-5.598,-1,'UDP',2)
 // Market streets and the eastern bank.
 place(-14.101,-1.981,-1,'DNS')
 place(21.855,-9.293,-1,'DNS',1)
 place(21.843,7.472,-1,'HTTP',1)
 place(39.763,-34.525,0,'HTTP')
 place(50.413,-34.84,0,'HTTPS',1)
 place(56.455,-5.801,1,'UDP',2)
 place(72.125,.209,0,'DNS')
 place(84.79,-34.969,0,'MQTT',1)
 // Office lobbies overlooking the cross streets.
 place(28.345,-53.833,2,'TLS')
 place(47.716,-59.303,0,'HTTPS',1)
 place(86.403,-59.42,0,'SSH',1)
 place(30.676,-75.652,1,'TLS')
 place(75.944,-73.601,0,'DNS',1)
}

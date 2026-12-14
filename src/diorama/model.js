// Small indexed-mesh builder. Each building or vehicle is submitted in one draw.
const tau = Math.PI*2, sin=Math.sin, cos=Math.cos
export function kit(gl) {
  const atlas=document.createElement('canvas')
  atlas.width=1024;atlas.height=1536
  const pen=atlas.getContext('2d')
  let tile=0
  const signs=new Map()
  function model(offsetX=0,offsetY=0,offsetZ=0){
    let data=[], ids=[],rgb, flag, origin,rot
    const trees=[]
    function trunk(x,z,r){trees.push([x,z,r])}
    function set(x,y,z,col,a=0,b=0,c=0){
      // l preserves the material hue under architectural lighting at night.
      flag=col[0]==='f'?-1:col[0]==='!'?1:col[0]==='l'?1.25:col[0]==='@'?2:col[0]==='~'?3:col[0]==='^'?5:col[0]==='*'?6:col[0]==='%'?7:col[0]==='+'?8:col[0]==='w'?9:col[0]==='$'?10:0
      let h=col.slice(flag?2:1)
      if(h.length===3)h=h.split('').map(v=>v+v).join('')
      const num=parseInt(h,16)
      rgb=[(num>>16&255)/255,(num>>8&255)/255,(num&255)/255]
      origin=[x+offsetX,y+offsetY,z+offsetZ]
      rot=a||b||c?[cos(a),sin(a),cos(b),sin(b),cos(c),sin(c)]:null
    }
    function rotate(x,y,z){
      if(!rot)return [x,y,z]
      const [u,v,s,t,e,f]=rot
      let X=x*e-y*f,Y=x*f+y*e,Z=z*s-X*t
      return [X*s+z*t,Y*u-Z*v,Y*v+Z*u]
    }
    function v(x,y,z,i,j,k,U=-1,V=-1){
      let p=rotate(x,y,z),n=rotate(i,j,k)
      const id=data.length/12
      data.push(p[0]+origin[0],p[1]+origin[1],p[2]+origin[2],n[0],n[1],n[2],...rgb,flag,U,V)
      return id
    }
    function tri(a,b,c,col){
      set(0,0,0,col)
      const [x,y,z]=b.map((v,i)=>v-a[i]),[u,t,w]=c.map((v,i)=>v-a[i])
      const n=[y*w-z*t,z*u-x*w,x*t-y*u],k=(n[1]<0?-1:1)/(Math.hypot(...n)||1)
      const normal=n.map(d=>d*k)
      ids.push(v(...a,...normal),v(...b,...normal),v(...c,...normal))
    }
    function grid(w,h,fn){
      let start=data.length/12
      for(let b=0;b<=h;b++)for(let a=0;a<=w;a++){
        fn(a,b)
        if(a&&b){let m=start+(w+1)*b+a; ids.push(m-w-2,m-w-1,m,m-w-2,m,m-1)}
      }
    }
    function box(x,y,z,w,h,d,col,r=0,...angles){
      set(x,y,z,col,...angles)
      const dims=[w*.5,h*.5,d*.5]
      r=Math.min(r,...dims)
      const count=r?3:1
      for(let axis=0;axis<3;axis++)for(let side of [-1,1]){
        grid(count,count,(a,b)=>{
          let pos=[0,0,0],n=[0,0,0]
          const i=(axis+1)%3,j=(axis+2)%3
          pos[axis]=side*dims[axis]
          n[axis]=side
          for(let [idx,t] of [[i,a],[j,b]]){
            const s=t<count/2?-1:1
            pos[idx]=s*(dims[idx]-(t>0&&t<count?r:0))
            n[idx]=r&&(t===0||t===count)?s:0
          }
          if(r){
            const len=Math.hypot(...n)
            for(let i=0;i<3;i++){
              pos[i]-=r*n[i]*(1-1/len)
              n[i]/=len
            }
          }
          // Keep the window grid inside the wall, including on narrow
          // lots. Opposite walls reuse the same floor and column count.
          if(flag===9&&axis!==1){
            const span=axis===0?d:w
            const u=(pos[axis===0?2:0]/span+.5)*Math.max(1,Math.round(span*.92))
            v(...pos,...n,u,(pos[1]/h+.5)*Math.max(1,Math.round(h)))
          }else v(...pos,...n)
        })
      }
    }
    function tube(x,y,z,rt,rb,h,col,segs=16,inside=false,...angles){
      set(x,y,z,col,...angles)
      grid(segs,1,(a,b)=>{
        const t=a/segs*tau, r=b?rt:rb
        const m=inside?-1:1
        v(r*cos(t),(b-.5)*h,r*sin(t),m*cos(t),m*(rb-rt)/h,m*sin(t))
      })
    }
    function cyl(x,y,z,rt,rb,h,col,segs=16,...angles){
      tube(x,y,z,rt,rb,h,col,segs,false,...angles)
      // Flat caps keep the rims sharp even at miniature scale.
      for(let s of [-1,1]){
        const C=v(0,s*h/2,0,0,s,0),r=s>0?rt:rb
        for(let a=0;a<=segs;a++){
          const t=a/segs*tau
          let p=v(r*cos(t),s*h/2,r*sin(t),0,s,0)
          if(a) ids.push(C,p-1,p)
        }
      }
    }
    function ball(x,y,z,rx,ry,rz,col,seg=10){
      set(x,y,z,col)
      const h=Math.ceil(seg*.65)
      grid(seg,h,(a,b)=>{
        const t=a/seg*tau,f=(b/h-.5)*Math.PI
        let i=cos(t)*cos(f),j=sin(f),k=sin(t)*cos(f)
        v(rx*i,ry*j,rz*k,i/rx,j/ry,k/rz)
      })
    }
    // Two staggered pentagons and a single vertex at each pole. Each
    // foliage cluster needs twelve vertices and twenty non-zero faces.
    function crown(x,y,z,rx,ry,rz,col,phase){
      set(x,y,z,col)
      const low=v(0,-ry,0,0,-1,0),high=v(0,ry,0,0,1,0)
      for(let ring=0;ring<2;ring++)for(let i=0;i<5;i++){
        const a=phase+tau*(i+.5*ring)/5
        const f=.442*(2*ring-1)+.074*sin(3*a)
        const r=.895+.064*cos(2*a+phase),u=cos(a)*r,w=sin(a)*r
        v(rx*u,ry*f,rz*w,u/rx,f/ry,w/rz)
      }
      for(let i=0;i<5;i++){
        const a=low+2+i,b=low+2+(i+1)%5
        ids.push(low,a,b,a,a+5,b,b,a+5,b+5,high,b+5,a+5)
      }
    }
    function rod(x1,y1,z1,x2,y2,z2,r,col,seg=7){
      let i=x2-x1,j=y2-y1,k=z2-z1
      cyl((x1+x2)/2,(y1+y2)/2,(z1+z2)/2,r,r,Math.hypot(i,j,k),col,seg,Math.atan2(k,j),0,-Math.atan2(i,Math.hypot(j,k)))
    }
    function sign(x,y,z,w,h,text,fg,bg,yaw=0){
      const key=[text,fg,bg].join('/')
      if(!signs.has(key)){
        const X=(tile%4)*256,Y=(tile>>2)*64
        tile++
        if(tile>96)throw Error('sign atlas full')
        pen.fillStyle=bg.replace(/^[!@]/,'');pen.fillRect(X,Y,256,64)
        pen.fillStyle=fg.replace(/^[!@]/,'')
        pen.textAlign='center';pen.textBaseline='middle'
        pen.font='900 48px Arial'
        pen.save();pen.translate(X+128,Y+35);pen.scale(4*h/w,1)
        pen.fillText(text,0,0,228*w/(4*h));pen.restore()
        signs.set(key,[X,Y])
      }
      set(x,y,z,'#ffffff',0,yaw,0)
      flag=4
      const [X,Y]=signs.get(key)
      grid(1,1,(a,b)=>v(w*(a-.5),h*(b-.5),0,0,0,1,(X+2+a*252)/atlas.width,(Y+2+(1-b)*60)/atlas.height))
    }
    function roof(x,y,z,w,d,h,W,D,col){
      set(x,y,z,col)
      for(let s of [-1,1]){
        grid(1,1,(a,b)=>v((a-.5)*(b?W:w),b*h,s*(b?D:d)/2,0,(d-D)/2,s*h))
        grid(1,1,(a,b)=>v(s*(b?W:w)/2,b*h,(a-.5)*(b?D:d),s*h,(w-W)/2,0))
      }
      grid(1,1,(a,b)=>v((a-.5)*W,h,(b-.5)*D,0,1,0))
    }
    function strip(left,right,start,end,top,base,col){
      set(0,0,0,col)
      const count=Math.ceil((right-left)*2)
      const X=a=>left+(right-left)*a/count
      grid(count,1,(a,b)=>{
        const x=X(a)
        v(x,top,(b?start:end)(x),0,1,0)
      })
      for(const f of [start,end]){
        const dir=Math.sign(f(left)-(f===start?end:start)(left))
        grid(count,1,(a,b)=>{
          const x=X(a)
          v(x,b?top:base,f(x),dir*(f(x-.1)-f(x+.1))*5,0,dir)
        })
      }
      for(const x of [left,right])grid(1,1,(a,b)=>v(x,b?top:base,(a?start:end)(x),x===left?-1:1,0,0))
    }
    function ready(scale=1,scan){
      if(scale!==1)for(let i=0;i<data.length;i+=12){
        data[i]=offsetX+(data[i]-offsetX)*scale
        data[i+1]=offsetY+(data[i+1]-offsetY)*scale
        data[i+2]=offsetZ+(data[i+2]-offsetZ)*scale
      }
      scan?.(data,ids)
      if(scan?.trunk)for(const [x,z,r] of trees)scan.trunk(offsetX+x*scale,offsetZ+z*scale,r*scale)
      const vao=gl.createVertexArray()
      gl.bindVertexArray(vao)
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ids),gl.STATIC_DRAW)
      let off=0
      ;[3,3,4,2].forEach((n,i)=>{
        gl.enableVertexAttribArray(i)
        gl.vertexAttribPointer(i,n,gl.FLOAT,false,48,off)
        off+=4*n
      })
      const count=ids.length
      data=ids=null
      return {vao,count}
    }
    return {tri,box,cyl,tube,ball,crown,rod,roof,sign,strip,trunk,ready}
  }
  return {model,atlas}
}

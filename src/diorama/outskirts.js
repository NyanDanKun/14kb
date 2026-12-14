import {dock,east,sheds,terraceRoof} from './banks.js'
import {canopy,treePit} from './canopy.js'
import {shopfront,flowers} from './facade.js'
// Four ribbons of land east of the old island. The western bank opens
// into the estuary, leaving two inland blocks and one seafront terrace.
export function outskirts(g){
  const {box:b,cyl:c,roof}=g
  const both=[-1,1],ivory='#ffebc8',stone='#e0c297',ink='#354858',verdigris='#338382'
  let state=271828
  const rand=()=>((state=state*16807%2147483647)/2147483647)
  const pick=xs=>xs[Math.floor(rand()*xs.length)]
  function tree(x,z,h){
    const form=pick([1,0,3,0])
    const orange=rand()<.16
    canopy(g,x,z,h,form,orange?3:pick([0,1,2]),.9)
  }
  function terrace(x,z,w,d){
    b(x,-.069,z,w,.138,d,'#dcc6a4')
    for(const k of both)b(x,.009,z+k*(d*.5-.103),w,.021,.201,ivory)
  }
  function shop(x,z,w,d,h,front){
    const bank=x<0?dock:east
    const wall=pick(bank.walls),tile=pick(bank.roofs),style=rand(),ridge=style<.33
    const f=z+d*.5,trim=x<0?ivory:'#edf5f3'
    const variant=Math.floor(rand()*4)
    if(x<0&&z< -30)h=h*.72
    b(x,h*.5,z,w,h,d,'w'+wall)
    b(x,.094,z,w+.095,.188,d+.093,stone)
    b(x,h-.062,z,w+.219,.147,d+.211,trim)
    if(x>0){
      terraceRoof(g,x,h+.008,z,w,d,variant,tile)
      if(variant===2)b(x+w*.352,h*.5,f,.243,h,.185,tile)
    }else if(z< -30||!front){
      sheds(g,x,h,z,w+.115,d+.108,variant,wall,tile)
    }else{
      roof(x,h,z,w+.311,d+.307,.81,ridge?.178:w*.78,ridge?d*.804:.181,tile)
    }
    if(h>3)b(x,h-1,z,w+.091,.106,d+.122,trim)
    if(front){
      const tone=pick(x<0?['#d3612d',tile,ink]:[tile,'#29578d',ink])
      shopfront(g,x,f,w,1,wall,trim,tone,variant)
      b(x,1.179,f+.244,w*.901,.143,.754,tone,0,.282)
      for(const k of both)b(x+k*w*.276,1.188,f+.266,w*.139,.161,.753,ivory,0,.282)
      if(h>2&&style>.42){
        b(x+.193,2.011,f,w*.551,.128,.752,ivory)
        b(x+.193,2.291,f+.286,w*.55,.065,.074,tile)
        for(let i=-2;i<=2;i++)b(x+.193+w*i*.13,2.163,f+.285,.036,.237,.039,tile)
        flowers(g,x+.193,2.195,f+.289,w*.332,1,ink)
      }
    }
  }
  // Small waterside cafe with a timber deck and striped sunshades.
  function pavilion(x,z){
    b(x,.092,z+.416,6.179,.184,4.824,'#b67b4e')
    b(x,1.009,z-.656,4.496,1.694,2.374,'#efc3a1')
    b(x,1.029,z+.544,4.136,1.293,.074,'@#315c6b')
    for(let i=-2;i<=2;i++)b(x+i,1.016,z+.612,.104,1.705,.143,ivory)
    b(x,1.884,z-.656,4.929,.162,2.784,ivory)
    roof(x,1.952,z-.656,5.032,2.917,.896,3.271,.164,dock.roofs[0])
    for(let j=-5;j<=5;j++)b(x+j*.429,1.807,z+.963,.429,.092,.927,j%2?'#ec7045':ivory,0,.23)
    for(const k of both){
      const X=x+k*1.543
      c(X,.469,z+1.978,.059,.111,.567,ink,6)
      c(X,.776,z+1.978,.428,.428,.075,ivory,10)
      for(const j of both)b(X+j*.612,.394,z+1.978,.266,.422,.312,'#d9613b')
      b(x+k*3.853,.074,z-.851,1.294,.158,4.623,'#98b752')
      tree(x+k*3.853,z-.093,2.498)
      tree(x+k*3.853,z-2.321,3.143)
    }
  }
  // The wheel sits in the park overlooking the river. Both hoops,
  // twelve cabins and the support frames are part of one static mesh.
  function wheel(x,z){
    const r=3.837,y=4.657
    b(x,.116,z,5.965,.229,2.347,verdigris)
    for(const k of both){
      for(const j of both)b(x+j*1.161,y/2,z+k*.714,.175,5.181,.181,ink,0,0,0,j*.467)
      c(x,y,z+k*.811,.503,.503,.186,'#ef5941',12,Math.PI/2)
    }
    const cabins=['#fcaf21','#db4937','#30a8a7','#f07943']
    for(let i=0;i<24;i++){
      const t=i*Math.PI/12,u=t+Math.PI/24
      const X=x+Math.cos(t)*r,Y=y+Math.sin(t)*r
      for(const k of both)b(x+Math.cos(u)*3.804,y+Math.sin(u)*3.804,z+k*.438,.113,1.036,.106,ivory,0,0,0,u)
      if(i%2)continue
      b((X+x)/2,(Y+y)/2,z,.064,r,.066,ivory,0,0,0,t-Math.PI/2)
      b(X,Y-.176,z,.801,.668,.746,'@#41677a')
      b(X,Y-.449,z,.883,.379,.849,cabins[(i/2)%4])
      b(X,Y+.164,z,.887,.131,.864,ivory)
    }
  }
  function promenade(x,z,w,river,wheelPark){
    const d=river?3.45:3.05
    terrace(x,z,w,d)
    const n=Math.floor(w/3.4)
    for(let j=0;j<n;j++){
      const X=x+w*((j+.5)/n-.5)
      if(wheelPark&&Math.abs(X-x)<5.25)continue
      const Z=z+(river?-.286:.324)
      b(X,.072,Z,w/n-.471,.153,1.312,'#92b546')
      tree(X-.618,Z,1.982+rand()*1.469)
      tree(X+.69,Z,1.442+rand()*1.02)
      if(j%2){
        b(X,.199,z-.941,1.146,.324,.369,'#aa613a')
      }else{
        b(X,.846,z-.936,.093,1.694,.094,ink)
        b(X,1.74,z-.936,.236,.339,.244,'!#ffda82')
      }
    }
    if(wheelPark)wheel(x,z)
  }
  function district(x,z,w,d,n,north,harbour){
    terrace(x,z,w,d)
    const dx=w/n
    for(let row=0;row<2;row++){
      for(let i=0;i<n;i++){
        if(harbour&&(i===1||i===2))continue
        const X=x+(i+.5-n/2)*dx,Z=z+(.467*row-.253)*d
        if((!north&&i===n-1&&row===1)||(north&&row===0&&i===1&&n===5)){
          b(X,.047,Z,dx-.579,.104,d*.369,'#93b05a')
          for(const k of both){
            tree(X+k*.821,Z-.665,2.733+rand()*.98)
            tree(X+k*.842,Z+.729,1.932+rand())
          }
          continue
        }
        const h=(north?3:2)+Math.floor(rand()*(row?2:4))
        shop(X,Z+(rand()-.5)*.302,dx*(.677+rand()*.174),d*(.282+rand()*.065),h,row===1)
      }
    }
    for(let i=0;i<=n;i++){
      if(harbour&&i===2)continue
      // Keep the two end trees outside the landing at either port gate.
      const inset=i===0?x<0&&north?1.99:.729:i===n?x>90&&north?-.43:-.718:0
      const X=x+w*(i/n-.5)+inset
      const edge=z+d*.5-.235
      treePit(g,X,edge)
      tree(X,edge,1.71+rand()*1.068)
    }
    if(harbour)pavilion(x,z-.347)
  }
  for(const k of both){
    // Keep the eastern houses stable as lots are removed on the coast.
    if(k===1)state=684118751
    for(const [l,r,n] of [[37.1,58.4,4],[63.6,88.4,5],[93.6,107.4,3]]){
      if(k<0&&l===93.6)continue
      const x=k*(l+r)/2,w=r-l
      if(k<0&&l===63.6)continue
      district(x,-38.25,w,9.5,n,true,false)
      // Reserve both through sidewalks beside the fixed bridges. Set back
      // the shopfronts and street trees from the south avenue as well.
      const lo=l===63.6?65.15:l,hi=r===88.4?r:r-1.55
      const mid=k*(lo+hi)/2
      if(k>0)promenade(mid,-25.725,hi-lo,true,n===4)
      district(mid,-3.325,hi-lo,9.35,n,false,k===-1&&n===4)
      terrace(mid,1.9,hi-lo,1.1)
      promenade(x,9.975,w,false,false)
    }
  }
}

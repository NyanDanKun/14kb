// Berth centre for the helmsman, plus the outside of the rubber fenders.
// The tangent to the south bank is horizontal at the crest, x = -14/3.
export const berth={x:-14/3,z:-13.51,edge:-12.65,width:3.96,gate:1.06}

export function quay(g){
  const {box:b,cyl:c,ball,rod,roof,sign}=g
  const both=[-1,1],sea='#187977',deep='#18505b',cream='#fff0ca',ink='#213f4b'
  const red='#f05734',brass='#f8b340',pine='#c37d45',oak='#985536',light='!#ffe6ab'
  const X=-7.18,Z=-1.925
  const {x,edge,width,gate}=berth
  function lifeRing(u,y,v,back=false){
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8
      b(u+.227*Math.cos(a),y+.227*Math.sin(a),v,.107,.103,.109,(i+1)%4<2?red:cream,0,0,0,a)
    }
    b(u,y,v+(back?.073:-.073),.122,.384,.039,deep)
  }
  function lantern(u,z,h){
    c(u,h/2,z,.039,.067,h,ink,7)
    c(u,h+.119,z,.129,.105,.262,light,7)
    c(u,h+.31,z,.028,.182,.137,sea,7)
    c(u,.156,z,.076,.099,.296,ink,7)
  }
  // Open central passage with a little ticket booth on either side.
  b(X,.054,Z,4.235,.108,3.415,'#d3a368')
  b(X,.045,-.079,3.815,.083,.31,cream)
  for(const k of both){
    const u=X+k*1.331
    b(u,.92,Z,1.251,1.651,2.713,cream)
    b(u,.449,Z,1.304,.687,2.739,sea)
    for(let j=-2;j<=2;j++)b(u+j*.235,.459,Z+1.381,.037,.605,.045,deep)
    for(const j of both){
      const front=Z+j*1.369
      b(u,1.256,front,1.077,.787,.077,deep)
      b(u,1.256,front+j*.034,.94,.682,.041,'@#417789')
      b(u,1.24,front+j*.069,.054,.733,.06,cream)
      b(u,.852,front+j*.089,1.202,.083,.243,pine)
      b(u+k*.636,1.235,Z+j*.647,.067,.758,1.153,deep)
      b(u+k*.665,1.236,Z+j*.647,.048,.625,1.04,'@#416981')
      b(u+k*.682,1.234,Z+j*.647,.038,.729,.058,cream)
    }
    for(const j of both){
      b(X+k*1.94,.977,Z+j*1.396,.142,1.816,.141,deep)
      b(X+k*.717,.927,Z+j*1.41,.11,1.753,.116,deep)
    }
    lifeRing(u,.487,Z+1.474)
  }
  b(X,1.792,Z,4.271,.168,3.093,cream)
  b(X,1.903,Z,4.397,.096,3.154,deep)
  roof(X,1.946,Z,4.392,3.131,.806,2.596,.107,sea)
  b(X,2.748,Z,2.759,.093,.161,deep)
  for(const k of both)for(const j of both){
    rod(X+k*2.194,1.955,Z+j*1.555,X+k*1.297,2.753,Z+j*.052,.042,deep,6)
  }
  for(let i=-3;i<=3;i++)for(const k of both)
    b(X+i*.341,2.351,Z+k*.809,.038,.042,1.702,deep,0,.488*k)
  for(let j=-5;j<=5;j++)b(X+j*.386,1.722,-.31,.386,.085,.54,j%2?red:cream,0,.332)
  b(X,2.083,-.329,2.69,.577,.142,brass)
  b(X,2.083,-.246,2.611,.513,.053,deep)
  sign(X,2.079,-.203,2.332,.466,'ПРИЧАЛ',cream,deep)

  // A covered walk leads out of the ticket hall. Its floorboards turn
  // towards the jetty so the route still reads from the high city view.
  b(X,.038,-5.4,1.809,.077,3.761,oak)
  for(let j=0;j<16;j++)b(X,.078,-3.589-j*.237,1.823,.04,.223,j%4?pine:'#da995c')
  b(X,1.792,-5.179,2.012,.139,3.86,deep)
  roof(X,1.859,-5.179,2.088,3.915,.364,.088,3.278,sea)
  for(const k of both){
    b(X+k*.843,.554,-5.411,.058,.068,3.208,deep)
    for(let j=0;j<3;j++){
      const u=X+k*.847,v=-3.731-j*1.598
      b(u,.903,v,.11,1.724,.116,deep)
      b(u,.247,v,.158,.37,.163,cream)
      rod(u,1.373,v,u-k*.349,1.746,v,.049,deep,5)
    }
  }
  // Taper the boards around the two bends. Each plank shares the end
  // points of the previous one, so neither edge becomes a staircase.
  const n=19
  let prev
  for(let j=0;j<=n;j++){
    const t=j/n,u=X+(x-X)*t*t*(3-2*t),v=-7.238-t*3.442
    const a=Math.atan(2.87*t*(1-t))
    const row=both.map(k=>[u+k*.89*Math.cos(a),.087,v+k*.89*Math.sin(a)])
    if(prev){
      const col=j%2?pine:'#d28c52'
      g.tri(prev[0],prev[1],row[1],col)
      g.tri(prev[0],row[0],row[1],col)
      for(let i=0;i<2;i++){
        const [U,,V]=prev[i],[P,,Q]=row[i]
        g.tri(prev[i],[U,0,V],row[i],oak)
        g.tri([P,0,Q],[U,0,V],row[i],oak)
      }
    }
    prev=row
  }
  for(const k of both){
    for(let j=0;j<2;j++){
      const u=X+k*1.645,v=-4.187-j*1.732
      b(u,.139,v,.914,.27,1.518,'#b76639')
      b(u,.277,v,.991,.091,1.604,cream)
      for(let i=0;i<4;i++){
        const a=u+(i%2?.104:-.115),d=v-.497+.334*i
        ball(a,.448,d,.339,.311,.343,i%2?'#468651':'#89af42',6)
        ball(a,.739,d,.101,.089,.104,i%2?brass:red,5)
      }
    }
  }
  lantern(X-1.207,-7.398,1.694)
  lantern(x+1.286,-10.08,1.732)
  b(X-1.217,.135,-9.537,1.71,.276,.711,cream)
  for(let i=-2;i<=2;i++)ball(X-1.213+.312*i,.387,-9.547,.278,.309,.342,i%2?'#559158':'#87ae42',6)

  // At water level the tug deck is y ≈ -.72. A short floating timber
  // pontoon sits below the promenade. Bollards flank the clear stair run.
  const y=-.718
  b(x,y-.178,edge+.546,width,.237,.847,deep)
  for(let j=0;j<5;j++)b(x,y-.032,edge+.221+.176*j,width,.085,.167,j%2?pine:'#dc9451')
  b(x,y-.09,edge+.112,width,.178,.107,oak)
  for(const k of both){
    const u=x+k*1.732
    c(u,-.864,edge+.473,.109,.124,.966,oak,10)
    c(u,-.378,edge+.473,.127,.127,.077,cream,10)
    b(u,-.591,edge+.203,.105,.177,.098,ink)
    b(u,-.472,edge+.203,.221,.059,.115,brass)
    for(const i of [0,1])b(x+k*(.79+.673*i),y-.131,edge+.089,.312,.285,.178,ink,.038)
    const a=x+k*gate
    b(a,-.254,-11.866,.099,.902,.108,deep)
    rod(a,.193,-11.866,a,.621,-11.159,.045,deep,6)
    rod(a,.621,-11.159,a,.402,-10.974,.045,deep,6)
    b(a,.325,-11.159,.077,.584,.077,deep)
  }
  for(let i=0;i<5;i++){
    const h=.154*(i+1)
    b(x,y+h/2,-11.887+i*.198,1.982,h,.209,oak)
    b(x,y+h,-11.894+i*.198,2.027,.041,.208,'#efb46c')
  }
  b(x,.049,-10.912,2.016,.093,.479,pine)
  lifeRing(x-1.529,.432,-11.323,true)
  b(x-1.529,.266,-11.24,.094,.62,.104,deep)
}

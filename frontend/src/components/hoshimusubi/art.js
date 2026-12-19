// 星結びの描画用関数。形や配色はすべて Canvas 内で作る。
const tau = Math.PI*2
function randomSource(seed) {
  return () => {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
}
function stroke(c, color, width) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
function fill(c,color) {
  c.fillStyle = color
  c.fill()
}
function line(c,x,y,u,v,color,width=1) {
  c.beginPath()
  c.moveTo(x,y)
  c.lineTo(u,v)
  stroke(c,color,width)
}
function ellipse(c,x,y,rx,ry,color) {
  c.beginPath()
  c.ellipse(x,y,rx,ry,0,0,tau)
  fill(c,color)
}
function shape(c,points,color,edge,width=1) {
  c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.closePath()
  fill(c,color)
  if(edge)stroke(c,edge,width)
}
function grad(c,x,y,x2,y2,colors) {
  const g=c.createLinearGradient(x,y,x2,y2)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
function glow(c,x,y,r,col) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col)
  g.addColorStop(1,'transparent')
  ellipse(c,x,y,r,r,g)
}
function sparkle(c,x,y,r,color) {
  c.beginPath()
  c.moveTo(x,y-r)
  for(let i=0;i<4;i++){
    const t=i*Math.PI/2
    c.quadraticCurveTo(x,y,x+r*Math.cos(t),y+r*Math.sin(t))
  }
  fill(c,color)
}
export function setup(canvas,w,h,dpr=Math.min(2,window.devicePixelRatio||1)) {
  canvas.width=Math.round(w*dpr)
  canvas.height=Math.round(h*dpr)
  const c=canvas.getContext('2d')
  c.scale(dpr,dpr)
  return c
}
function grain(c,w,h,level) {
  const tile=document.createElement('canvas')
  tile.width=tile.height=180
  const ctx=tile.getContext('2d'), im=ctx.createImageData(180,180)
  const rand=randomSource(33)
  for(let i=0;i<im.data.length;i+=4) {
    const val=rand()>.5?255:0
    im.data[i]=im.data[i+1]=im.data[i+2]=val
    im.data[i+3]=rand()*level
  }
  ctx.putImageData(im,0,0)
  c.fillStyle=c.createPattern(tile,'repeat')
  c.fillRect(0,0,w,h)
}
function cloud(c,x,y,size,flip) {
  c.save()
  c.translate(x,y)
  c.scale(flip?-size:size,size)
  c.beginPath()
  for(const [a,b,len] of [[55,0,66],[72,6,79],[0,12,111],[13,18,122],[-6,24,85],[0,30,62]]){
    c.roundRect(a,b,len,6.5,3.25)
  }
  fill(c,'#926239')
  stroke(c,'#ffe2a0',.75)
  c.clip()
  for(let j=0;j<9;j++)for(let i=0;i<12;i++){
    const px=i*16+(j%2)*8,py=j*6
    for(let k=5;k>0;k--){
      c.beginPath()
      c.arc(px,py,k*1.9,Math.PI,tau)
      if(k===5)fill(c,'#98623e')
      stroke(c,'#ffdf94',.84)
    }
  }
  c.restore()
}
function pine(c,x,y,s,flip,seed) {
  const rand=randomSource(seed)
  c.save()
  c.translate(x,y)
  c.scale(flip?-s:s,s)
  const dark='#080e23'
  function branch(a,b,u,v,r) {
    c.beginPath()
    c.moveTo(a,b)
    c.bezierCurveTo(a+6,b-12,u-14,v+10,u,v)
    stroke(c,dark,r)
    for(let n=0;n<7;n++){
      const px=u+(n-3)*4,py=v+Math.abs(n-3)*1.6-rand()*3
      line(c,u-4,v+6,px,py,dark,1)
      for(let j=0;j<16;j++){
        const angle=rand()*Math.PI, len=2+rand()*5
        line(c,px,py,px+Math.cos(angle)*len,py-Math.sin(angle)*len,dark,1.4)
      }
    }
  }
  c.beginPath()
  c.moveTo(-12,0)
  c.bezierCurveTo(6,-30,37,-42,24,-74)
  c.bezierCurveTo(30,-67,30,-54,28,-50)
  c.bezierCurveTo(27,-39,1,-20,0,0)
  fill(c,dark)
  for(const [a,b,u,v,r] of [[8,-24,51,-34,3.8],[13,-35,2,-53,3],[23,-46,52,-58,3],[24,-48,79,-49,2],[25,-57,36,-79,2.5],[25,-62,15,-73,2],[30,-31,69,-27,1.8]])branch(a,b,u,v,r)
  c.restore()
}
export function landscape(canvas,w,h) {
  const c=setup(canvas,w,h,Math.min(1.65,devicePixelRatio||1))
  const rand=randomSource(371)
  const sky=c.createLinearGradient(0,0,0,h)
  ;['#04091c','#071334','#162758','#323f84','#876bad','#ed8d9e','#ffbc9b','#534e85','#0a1027'].forEach((s,i)=>sky.addColorStop([0,.18,.31,.45,.56,.68,.745,.8,1][i],s))
  c.fillStyle=sky
  c.fillRect(0,0,w,h)
  const unit=Math.min(w/380,h/690)
  glow(c,w*.3,h*.49,h*.45,'#767cde42')
  for(let i=0;i<1350;i++){
    const x=rand()*w, y=h*(.46+rand()*.298),r=rand()*rand()*w*.07
    const col=rand()>.55?'#ffc6a32b':'#51488930'
    for(let k=0;k<5;k++)ellipse(c,x+(rand()-.5)*r*2,y+rand()*r*.09,r*rand(),.2+rand()*r*.065,col)
  }
  const lake=h*.796
  c.fillStyle=grad(c,0,lake,0,h*.9,['#594d80','#a86f91','#3c3d76','#101837'])
  c.fillRect(0,lake,w,h-lake)
  const shine=w*.61
  glow(c,shine,lake,h*.11,'#ff967fb3')
  for(let i=0;i<w*4;i++){
    const y=lake+rand()*h*.12,x=rand()*w
    line(c,x,y,x+rand()*w*.045,y,Math.abs(x-shine)<rand()*w*.075?'#ffdea27c':rand()>.6?'#ffbcda32':'#31366850',.2+rand())
  }
  function ridge(y,amplitude,color,seed,end,edge=false) {
    const pts=[]
    let rough=0
    for(let x=-2;x<=w+2;x+=1){
      rough=rough*.91+(rand()-.5)*1.65
      const t=x/h
      const d=amplitude*(Math.sin(t*21+seed)*.4+Math.cos(t*55+seed)*.18+Math.sin(t*96+seed)*.08)
      const valley=edge?Math.pow(Math.abs(x/w-.5)*2,.62)*h*.083:0
      pts.push([x,y+d+rough-valley])
    }
    shape(c,pts.concat([[w+2,end],[-2,end]]),color)
  }
  ridge(h*.753,h*.023,'#705483',1,lake)
  // 富士山の稜線と雪のひだ
  c.save()
  c.beginPath()
  c.rect(0,0,w,lake)
  c.clip()
  c.translate(w*.854,h*.678)
  c.scale(unit,unit)
  const slopes=[[-191,78],[-97,49],[-61,34],[-30,19],[-7,1],[6,0],[23,12],[55,30],[106,47],[186,70],[186,130],[-191,130]]
  shape(c,slopes,grad(c,-35,4,10,73,['#846699','#353d7b','#232b55']))
  for(let i=0;i<60;i++){
    const a=rand()*16-8,b=a*4.2+(rand()-.55)*20
    const l=6+rand()*20
    shape(c,[[a,1],[b,l+Math.abs(b)*.25],[a+rand()*3,2]],a<0?'#ffc5bf8c':'#c2c4ff65')
  }
  c.restore()
  ridge(h*.769,h*.029,'#3b4174',7,lake)
  ridge(h*.783,h*.02,'#222c55',4,lake)
  for(let i=0;i<w*.26;i++){
    const x=rand()*w,y=lake-rand()*rand()*6
    ellipse(c,x,y,.33+rand()*.63,.5,'#ffd69abb')
    if(i%4===0)glow(c,x,y,5,'#ff8c53a8')
  }
  ridge(h*.894,h*.031,'#1c254c',3,h,true)
  ridge(h*.925,h*.045,'#0e1936',5,h,true)
  ridge(h*.948,h*.036,grad(c,0,h*.83,0,h,['#090e26','#04091b']),9,h,true)
  pine(c,-2,h*.854,unit*1.25,false,862)
  pine(c,w*.13,h*.872,unit*.51,false,427)
  pine(c,w+3,h*.856,unit*.78,true,259)
  pine(c,w*.82,h*.887,unit*.44,true,957)
  const clouds=document.createElement("canvas")
  const mist=setup(clouds,w+130,h*.54,1.5)
  mist.translate(65,0)
  mist.globalAlpha=.89
  if(h>730)cloud(mist,-20*unit,Math.max(73,h*.094),.93*unit,false)
  cloud(mist,w+25*unit,h*.122,.65*unit,true)
  cloud(mist,-45*unit,h*.219,.83*unit,false)
  cloud(mist,w+31*unit,h*.269,.88*unit,true)
  cloud(mist,-45*unit,h*.399,.56*unit,false)
  cloud(mist,w+26*unit,h*.435,.56*unit,true)
  mist.globalAlpha=1
  const mx=w*.759,my=h*.092,mr=unit*21
  glow(c,mx,my,mr*2.1,'#f5b47452')
  c.save()
  c.translate(mx,my)
  c.rotate(.72)
  c.beginPath()
  c.arc(0,0,mr,-1.41,1.41)
  c.arc(-.43*mr,0,mr*1.151,1.03,-1.03,true)
  c.shadowColor='#ffd58d'
  c.shadowBlur=10
  fill(c,grad(c,0,-mr,0,mr,['#ffc067','#fff8d3','#ffdb8b']))
  c.restore()
  for(let i=0;i<w*h/590;i++){
    const x=rand()*w,y=rand()*h*.54
    ellipse(c,x,y,.27+rand()*.53,.27+rand()*.53,'#d1e6ffab')
    if(i%16===0)sparkle(c,x,y,rand()*2+1,'#d0e6ff')
  }
  grain(c,w,h,17)
  return clouds
}

// 漆塗りの筒
function hemp(c,x,y,w,h,size,scale) {
  c.save()
  c.beginPath()
  c.rect(x,y,w,h)
  c.clip()
  c.translate(x+w/2,0)
  c.scale(scale,1)
  const gold=grad(c,0,65,0,282,['#ffc565','#ffef9f','#ffb042','#fff3af','#d89933'])
  const d=size*Math.sqrt(3)
  c.globalAlpha=.88
  for(let row=-1;row<12;row++){
    for(let j=-2;j<=2;j++){
      const cx=j*d+(row%2)*d/2, cy=88+row*size*1.5
      c.beginPath()
      for(let i=0;i<6;i++){
        const a=tau*i/6, b=a-Math.PI/6
        const vx=cx+size*Math.sin(a),vy=cy+size*Math.cos(a)
        c.moveTo(cx,cy)
        c.lineTo(vx,vy)
        c.lineTo(cx+size*Math.sin(a+tau/6),cy+size*Math.cos(a+tau/6))
        c.moveTo(vx,vy)
        c.lineTo(cx+.51*size*Math.sin(b),cy+.51*size*Math.cos(b))
        c.lineTo(cx,cy)
        c.moveTo(cx+.51*size*Math.sin(b),cy+.51*size*Math.cos(b))
        c.lineTo(cx+size*Math.sin(a-tau/6),cy+size*Math.cos(a-tau/6))
      }
      stroke(c,gold,.61)
      ellipse(c,cx,cy,1.7,1.7,'#fff2aa')
    }
  }
  c.restore()
}
const metal=['#914207','#f4af31','#fffbc6','#c77912','#ffeaa0','#ab5107','#fff0a7']
export function lacquer(canvas) {
  const c=setup(canvas,360,360,3)
  const gold=grad(c,80,0,228,0,metal)
  const red=grad(c,111,0,195,0,['#690700','#af1406','#ce230b','#b10b04','#810900'])
  const black=grad(c,80,0,229,0,['#100b0b','#46352c','#100a0a','#030403','#32231c','#080509'])
  const rim='#ffda77'
  shape(c,[[78,58],[115,27],[190,27],[228,58],[228,294],[193,324],[114,324],[78,294]],black,rim)
  for(const right of [true,false]){
    c.save()
    c.translate(right?193:113,0)
    c.transform(right?1:-1,-.61,0,1,0,0)
    c.fillStyle=grad(c,0,0,35,0,right?['#420400','#931100','#4c0300']:['#780400','#da320f','#920700'])
    c.fillRect(0,81,35,226)
    hemp(c,0,81,35,226,27,.7)
    for(const x of [0,3,33])line(c,x,76,x,312,rim,.7)
    for(const y of [76,306]){
      c.fillStyle=grad(c,0,y,0,y+6,metal)
      c.fillRect(0,y,35,6)
    }
    c.restore()
  }
  shape(c,[[113,78],[193,78],[193,307],[113,307]],red,rim)
  hemp(c,115,81,76,225,27,1)
  for(const y of [76,306]){
    c.fillStyle=grad(c,0,y,0,y+6,metal)
    c.fillRect(113,y,80,6)
    line(c,113,y,193,y,'#ffedaa',.84)
  }
  for(const x of [114,192])line(c,x,79,x,308,rim)
  shape(c,[[79,57],[92,44],[119,63],[113,76]],grad(c,86,60,108,42,['#765c4c','#1f1410','#050504']),rim,.8)
  shape(c,[[193,76],[187,63],[215,44],[228,57]],black,rim,.85)
  shape(c,[[91,45],[124,27],[182,27],[216,45],[187,63],[119,63]],'#090707',rim,1.35)
  c.save()
  c.clip()
  c.translate(0,17)
  c.scale(1,.32)
  hemp(c,85,25,136,130,23,1)
  c.restore()
  ellipse(c,153,44,11,5,'#ffd988')
  ellipse(c,153,44,9,4,'#100b08')
  for(const x of [113,193])line(c,x,311,x,324,rim,.8)
  const plaque=new Path2D('M153 110 Q157 115 167 117 Q177 120 178 130 Q190 136 182 154 L182 230 Q190 248 178 254 Q177 264 167 267 Q157 269 153 274 Q149 269 139 267 Q129 264 128 254 Q116 248 124 230 L124 154 Q116 136 128 130 Q129 120 139 117 Q149 115 153 110Z')
  c.fillStyle=grad(c,124,0,182,0,['#ebb470','#fff1c4','#ffecc1','#eeb965'])
  c.lineWidth=5
  c.strokeStyle='#691602'
  c.stroke(plaque)
  c.strokeStyle=rim
  c.lineWidth=3.2
  c.stroke(plaque)
  c.strokeStyle='#88230a'
  c.lineWidth=1.2
  c.stroke(plaque)
  c.fill(plaque)
  for(const y of [130,254]){
    for(let i=0;i<14;i++){
      const a=i*tau/14
      line(c,153+2*Math.cos(a),y+2*Math.sin(a),153+7*Math.cos(a),y+7*Math.sin(a),'#9c200d',1.55)
    }
  }
  c.fillStyle='#310f0a'
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='bold 28px "Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif'
  ;[...'御神籤'].forEach((s,i)=>c.fillText(s,153,159+i*33))
  c.globalCompositeOperation="source-atop"
  grain(c,360,360,16)
  c.globalCompositeOperation="source-over"
  ellipse(c,209,50,10,6,gold)
  ellipse(c,209,50,7,4,'#240905')
}
export function tassel(canvas) {
  const c=setup(canvas,110,250,2.8)
  const rand=randomSource(41)
  for(let i=0;i<60;i++){
    const d=(i-30)/30
    c.beginPath()
    c.moveTo(59+5*d,132)
    c.quadraticCurveTo(59+d*12,171,59+d*23,207+rand()*5-Math.abs(d)*6)
    stroke(c,['#4c0207','#af040d','#ec3019','#760208'][Math.floor(rand()*4)],1.28)
  }
  const thread=new Path2D('M20 15 C46 -19 42 86 60 101 C79 117 82 78 57 93 C26 114 43 70 59 92 C67 104 53 115 60 123')
  for(const [w,col] of [[8,'#4b0103'],[6,'#a60904'],[3,'#ec2b0c']]){
    c.strokeStyle=col
    c.lineWidth=w
    c.stroke(thread)
  }
  c.setLineDash([1.8,3])
  c.lineWidth=6
  c.strokeStyle='#750708'
  c.stroke(thread)
  c.setLineDash([])
  const g=c.createRadialGradient(56,118,1,59,122,9)
  ;['#ffffed','#ffca51','#c77b16','#632400','#ffca53'].forEach((s,i)=>g.addColorStop(i/4,s))
  ellipse(c,59,122,9,9,g)
  for(let i=0;i<4;i++)line(c,52,132+i*2,66,132+i*2,grad(c,52,0,66,0,['#440202','#df3016','#640104']),2)
}
export function skyAnimation(c,w,h,t,mist,offset,burst) {
  const rand=randomSource(281)
  c.clearRect(0,0,w,h)
  c.drawImage(mist,Math.sin(t*.43)*32+offset.x-65,Math.sin(t*.6)*5+offset.y,w+130,h*.54)
  for(let i=0;i<w*h/3000+45;i++){
    const x=rand()*w,y=rand()*h*.535, r=(.55+.53*Math.sin(t*(1+rand()*2)+i))*rand()*4
    if(r<.3)continue
    glow(c,x,y,r*2.4,'#9dbeff68')
    sparkle(c,x,y,r,'#f5f8ff')
  }
  for(let i=0;i<34;i++){
    const x=w*((i*.418+t*.019*(1+i%3))%1.45-.23)
    const y=h*(.515+.17*Math.abs(Math.cos(i*4)))+Math.sin(t*.52+i)*5
    c.globalAlpha=.4+.18*Math.sin(t*.9+i)
    const haze=grad(c,x-w*.15,y,x+w*.15,y,["transparent","#ffbbae60","transparent"])
    ellipse(c,x,y,w*.15,1+i%4,haze)
    ellipse(c,x+w*.02,y-4,w*.082,1,haze)
  }
  c.globalAlpha=1
  const phase=(t+.61)%4.1
  if(phase<1.45){
    const x=w*(.82-.32*phase),y=h*(.021+.096*phase),dx=Math.min(.19*w,135)
    c.globalAlpha=Math.sin(phase/1.45*Math.PI)
    line(c,x,y,x+dx,y-dx*.49,grad(c,x,y,x+dx,y-dx*.49,['#fff7c7','#ffb69180','transparent']),1.4)
    spark(c,x,y,4.7)
    c.globalAlpha=1
  }
  for(let j=0;j<w/3;j++){
    const x=rand()*w, y=h*(.796+rand()*.071),d=rand()*17
    c.globalAlpha=(.54+.45*Math.sin(t*2.9+j))*(Math.abs(x-w*.61)<w*.055?.85:.4)
    line(c,x+3*Math.cos(j+t),y,x+d,y,'#ffdeac',.86)
  }
  c.globalAlpha=1
  for(let j=0;j<54;j++){
    const x=rand()*w+Math.sin(t+j)*9, y=h*(.71-((rand()+t*.056)%.42))
    c.globalAlpha=.44+.42*Math.sin(t*1.2+j)
    glow(c,x,y,3.5,'#ffbb60')
    ellipse(c,x,y,.8,.8,'#ffe8ac')
  }
  c.globalAlpha=1
  if(burst>0 && burst<3.8) {
    c.globalAlpha=Math.min(1,3.8-burst)
    for(let i=0;i<110;i++){
      const a=rand()*tau,r=(.4+rand())*(1-Math.exp(-burst*2))
      const x=w*(.5+Math.cos(a)*r*.55)+15*Math.sin(t*2+i),y=h*(.46+Math.sin(a)*r*.43-.3*burst+.18*burst*burst)
      c.save()
      c.translate(x,y)
      c.rotate(t*3+i)
      c.fillStyle=i%2?'#ffe8a0':'#efad46'
      c.fillRect(-2,-4,5*Math.sin(i+t*4),8)
      c.restore()
    }
    c.globalAlpha=1
  }
}
function spark(c,x,y,r) {
  glow(c,x,y,r*3,'#ffb65ec9')
  sparkle(c,x,y,r,'#ffffeb')
  ellipse(c,x,y,r*.22,r*.22,'white')
}
export function orbit(c,t,front) {
  const rand=randomSource(750)
  c.clearRect(0,0,360,360)
  c.save()
  c.translate(180,247)
  c.rotate(-.23)
  c.beginPath()
  c.ellipse(0,0,151,38,0,front?0:Math.PI,front?Math.PI:tau)
  c.shadowColor='#ffc059'
  c.shadowBlur=9
  stroke(c,'#ffb965',2)
  stroke(c,'#fff6ce',.86)
  c.shadowBlur=0
  for(let i=0;i<390;i++){
    const a=(rand()*tau+t*.43)%tau
    if((a<Math.PI)!==front)continue
    const x=Math.cos(a)*151+(rand()-.5)*22,y=Math.sin(a)*38+(rand()-.5)*24*rand()
    if(i%27===0)spark(c,x,y,2.6+Math.sin(t*3+i)*1.6)
    else ellipse(c,x,y,.2+rand()*.65,.24+rand()*.6,i%2?'#ffcf77':'#fff2d1')
  }
  c.restore()
}

// おみくじ用の風景でも共通の描画関数を使う。
export {randomSource, grad, line, glow, shape, ellipse, sparkle, pine, cloud, grain, spark}

import {setup,randomSource,grad,line,glow,shape,ellipse,sparkle,pine,cloud,grain,spark} from './art.js'

// 色を空の上から地平線まで、山の遠景から近景までの順に定義。
const light = {
  sunset: ['28204c','5c417d','d45d78','ff9558','ffcf7d','fff2b2','ba6372','74446a','422955','211d43','0c1128','ffbb80','753d78','fff3da','ff9d56'],
  night:  ['03091c','0b1b43','1d3770','484888','9373ae','ffc0bd','595585','323868','1b2552','101739','060d24','665e9a','152653','d4e5ff','b6d6ff'],
  dawn:   ['14335a','287eab','76c5d7','ffb69c','ffdb94','fffcd5','b47783','747491','485982','253e60','0f2541','ffccab','3d81a5','fffce9','ffbd6c'],
  day:    ['163360','3a86bb','98d5df','ffd5b4','ffdc95','fff6bd','b67181','886389','69527c','393151','14162e','fdb580','5880ac','fffad4','ffcb7d']
}
const channels = Object.fromEntries(Object.entries(light).map(([key,list]) =>
  [key,list.map(hex=>hex.match(/../g).map(s=>parseInt(s,16)))]))
const clamp=x=>Math.min(1,Math.max(0,x))
function fade(a,b,x){
  const k=clamp((x-a)/(b-a))
  return k*k*(3-2*k)
}
const sin=Math.sin,cos=Math.cos
const stops=[[0,'sunset'],[2,'sunset'],[10,'night'],[15,'night'],[24,'dawn'],[27,'dawn'],[31,'day'],[36,'sunset']]
function palette(p){
  const j=stops.findIndex(([time])=>time>p)
  const [a,left]=stops[j-1], [b,right]=stops[j], f=fade(a,b,p)
  return channels[left].map((color,i)=>{
    const values=color.map((v,k)=>Math.round(v+(channels[right][i][k]-v)*f))
    return 'rgb('+values.join(',')+')'
  })
}
function buffer(w,h,paint,scale=1){
  const surface=document.createElement('canvas')
  paint(setup(surface,w,h,scale))
  return surface
}

export function createScenery(canvas,w,h){
  const dpr=Math.min(1.7,window.devicePixelRatio||1,Math.sqrt(2800000/(w*h)))
  const c=setup(canvas,w,h,dpr)
  const unit=Math.min(w/380,h/700)
  const lake=h*.796
  const range=Math.min(83,w*.069)
  const pad=Math.ceil(range*2.3)+8
  const rand=randomSource(7919)
  const stars=Array.from({length:Math.min(1450,w*h/660+135)},()=>({
    x:rand()*(w+pad)-pad/2,y:rand()*h*.67,r:.23+rand()**3*1.18,phase:rand()*6.28
  }))
  const shimmer=Array.from({length:Math.max(150,Math.min(w,520))},()=>({
    x:rand(),y:rand()**1.6,phase:rand()*6.28,l:rand()*14
  }))
  const distantStars=buffer(w+pad,h*.68,g=>{
    for(const s of stars){
      g.globalAlpha=.62+.35*sin(s.phase)
      ellipse(g,s.x+pad/2,s.y,s.r,s.r,'#d7e8ff')
    }
  },dpr)
  const goldCloud=buffer(176,48,g=>cloud(g,9,4,1,false),2)
  const tree=buffer(138,112,g=>pine(g,21,102,1,false,207),2)
  const texture=buffer(193,193,g=>grain(g,193,193,15))
  const paper=c.createPattern(texture,'repeat')
  // 一度作った山の輪郭を使い、描画時に色と視差だけを変える。
  function ridge(seed,base,amplitude,near){
    const noise=randomSource(seed)
    const path=new Path2D()
    let d=0
    path.moveTo(-pad,h*1.15)
    for(let x=-pad;x<=w+pad;x+=1.3){
      const s=x/h
      d=d*.9+(noise()-.5)*1.6
      const m=.39*sin(s*25+seed)+.17*cos(s*56+seed)+.09*sin(s*110+seed)
      const rise=near?Math.pow(Math.abs(x/w-.5)*2,.75)*h*.093:0
      path.lineTo(x,h*(base+amplitude*m)+d-rise)
    }
    path.lineTo(w+pad,h*1.15)
    path.closePath()
    return path
  }
  const ranges=[
    ridge(121,.746,.035,false),ridge(37,.763,.027,false),ridge(71,.787,.025,false),
    ridge(244,.932,.031,true),ridge(619,.968,.043,true)
  ]
  function paintRidge(i,dx,dy,color){
    c.save()
    c.translate(dx,dy)
    c.fillStyle=color
    c.fill(ranges[i])
    c.restore()
  }
  // 帯状の雲は奥と手前で動く速さを変える。
  const haze=buffer(500,76,g=>{
    const rng=randomSource(532)
    for(let i=0;i<205;i++){
      const x=45+rng()*410, y=38+Math.sin(x*.024)*3+(rng()-.5)*rng()*42
      const a=1-Math.abs(x-250)/210
      g.globalAlpha=.22*a
      ellipse(g,x,y,10+rng()*40,1+rng()*2.6,'#fff3da')
    }
  },1.5)
  function clouds(t,dx,dy,night){
    c.save()
    for(let i=0;i<22;i++){
      const depth=i%3, size=unit*(.52+.23*depth)
      const span=w+530*size
      const x=((i*.644+t*(.004+.003*depth))%1)*span-514*size
      const y=h*(.26+.436*((i*.3761)%1))+sin(i+t*.37)*3
      c.globalAlpha=(.21+.10*(i%4))*(1-night*.81)
      c.drawImage(haze,x+dx*(.18+.17*depth),y+dy*.23,500*size,49*size)
    }
    c.restore()
  }
  function mountain(dx,dy,pal,night){
    c.save()
    c.translate(w*.84+dx,h*.662+dy)
    c.scale(unit,unit)
    const pts=[[-216,102],[-113,57],[-67,39],[-35,24],[-8,1],[-3,-.4],[3,1],[8,0],[32,18],[66,38],[136,66],[216,95],[216,185],[-216,185]]
    shape(c,pts,grad(c,-18,2,12,96,[pal[6],pal[7],pal[8]]))
    c.clip()
    const rng=randomSource(631)
    shape(c,[[-55,42],[-13,-3],[11,-4],[54,32],[22,16],[26,23],[12,13],[13,19],[3,11],[-6,24],[-7,13],[-27,32],[-19,19]],pal[13])
    for(let i=0;i<72;i++){
      const a=rng()*18-9,b=a*6+(rng()-.5)*13
      c.globalAlpha=.21+rng()*.46
      shape(c,[[a,0],[b,Math.abs(b)*.71+rng()*22],[a+1.5,0]],a<0?pal[13]:pal[8])
    }
    c.globalAlpha=.13+.26*night
    c.fillStyle=pal[8];c.fillRect(-235,-4,470,180)
    c.restore()
  }
  function sky(t,p,dx,dy,pal,night){
    const skyGradient=c.createLinearGradient(0,0,0,lake)
    ;[0,.23,.49,.72,.9,1].forEach((pos,i)=>skyGradient.addColorStop(pos,pal[i]))
    c.fillStyle=skyGradient
    c.fillRect(0,0,w,h)
    const sx=w*(w<h ? .115+.023*sin((p-2)*Math.PI/18) : .19+.055*sin((p-2)*Math.PI/18))+dx*.065
    const sy=h*(.653+.16*fade(0,9,p)-.209*fade(16,25,p)-.192*fade(26,31,p)+.241*fade(31,36,p))+dy*.05
    const solar=1-night
    const radius=unit*(w<h?20:26)
    if(solar>.003){
      c.save()
      c.globalCompositeOperation="screen"
      c.globalAlpha=solar
      glow(c,sx,sy,radius*8.7,'#ffb041a8')
      glow(c,sx,sy,radius*4.9,'#ffdb8290')
      glow(c,sx,sy,radius*1.9,'#ffffb8dc')
      ellipse(c,sx,sy,radius,radius,grad(c,0,sy-radius,0,sy+radius,['#fffef4','#fff2a6']))
      c.restore()
    }
    const mx=w*(.76+.06*cos(t*.242))+dx*.075,my=h*(.102+.22*(1-night))+dy*.08
    c.save()
    if(night>.002){
      c.globalAlpha=night
      c.drawImage(distantStars,dx*.058+sin(.127*t)*10-pad/2,dy*.09,w+pad,h*.68)
      for(let i=0;i<stars.length;i+=14){
        const s=stars[i],x=s.x+dx*.058+sin(.127*t)*10,y=s.y+dy*.09, shine=.65+.35*sin(i+t*1.96)
        c.globalAlpha=night*shine
        glow(c,x,y,9,'#96cbff88')
        sparkle(c,x,y,1.2+4*shine,'#faffff')
      }
      c.globalAlpha=night
      const r=unit*21
      glow(c,mx,my,r*2.9,'#ffce8a70')
      c.save()
      c.translate(mx,my);c.rotate(.76)
      c.beginPath()
      c.arc(0,0,r,-1.41,1.41)
      c.arc(-.43*r,0,r*1.151,1.03,-1.03,true)
      c.shadowBlur=11;c.shadowColor='#ffdf9f'
      c.fillStyle=grad(c,0,-r,0,r,['#ffd978','#fffcec','#ffdc8a']);c.fill()
      c.restore()
      const a=((t+2.74)%4.85)/1.32
      if(a<1){
        const x=w*(.74-.43*a),y=h*(.005+.127*a),len=Math.min(155,.22*w)
        c.globalAlpha=night*sin(a*Math.PI)
        line(c,x,y,x+len,y-len*.47,grad(c,x,y,x+len,y-len*.47,['#fffed8','#fec3949b','transparent']),1.55)
        spark(c,x,y,5.6)
      }
    }
    c.restore()
    clouds(t,dx,dy,night)
    return {sun:sx,moon:mx}
  }
  function water(t,dx,dy,pal,night,sun,moon){
    const shore=lake+dy*.32, size=h*.24
    c.fillStyle=grad(c,0,shore,0,shore+size,[pal[11],pal[12],pal[8],pal[10]])
    c.fillRect(0,shore,w,h-shore)
    const rng=randomSource(238)
    for(let i=0;i<w*.165;i++){
      const x=rng()*w,y=shore-1-rng()**2*4
      c.globalAlpha=night
      ellipse(c,x,y,.68,.57,'#ffefbf')
      if(i%5===0)glow(c,x,y,6,'#ffa261ad')
    }
    c.globalAlpha=1
    for(const s of shimmer){
      const x=(s.x*w+dx*(.43+s.y*.55)+w)%w
      const y=shore+s.y*size*.78
      c.globalAlpha=(.17+.13*cos(s.phase+t*2.9))*(1-s.y)
      line(c,x,y,x+s.l*1.25,y,s.phase<3?pal[13]:pal[8],.48+1.4*s.y)
    }
    c.save()
    for(const [center,weight] of [[sun,1-night],[moon,night*.82]]){
      if(weight<.01)continue
      c.globalAlpha=weight
      c.globalCompositeOperation="screen"
      glow(c,center,shore,unit*84,night>.85?'#d4c8ff45':'#ffca7775')
      for(let i=0;i<142;i++){
        const s=shimmer[i],f=s.y
        const x=center+(s.x-.5)*(46+f*82)*unit+unit*4*sin(i+t*2.7)+dx*f*.33
        const y=shore+size*f*.73
        c.globalAlpha=weight*(1-f)*(.63+.33*cos(s.phase+t*3))
        line(c,x-s.l*.5*unit,y,x+s.l*.5*unit,y,pal[13],.74+f)
      }
    }
    c.restore()
    c.globalAlpha=1
  }

  function foreground(t,dx,dy,pal,night){
    const left=dx*.97, low=dy*.85
    paintRidge(3,dx*.69,dy*.59,pal[9])
    paintRidge(4,dx*.85,dy*.75,pal[10])
    c.save()
    c.globalAlpha=.85
    for(const [right,level,size,margin,speed] of [
      [false,.089,.9,.20,.61],[true,.111,.67,.26,.45],
      [false,.224,.8,.32,.38],[true,.276,.79,.20,.63],
      [false,.388,.61,.41,.72],[true,.448,.57,.35,.82]
    ]){
      if(h<720&&level<.11)continue
      c.save()
      c.translate((right?w:0)+dx*speed,h*level+dy*speed+sin(level*12+t*.39)*3)
      c.scale((right?-1:1)*unit*size,size*unit)
      c.drawImage(goldCloud,-margin*176-9+17*sin(t*.29+level*35),0,176,48)
      c.restore()
    }
    c.restore()
    c.save()
    c.translate(left*.68,h*.873+low)
    c.drawImage(tree,-unit*27,-unit*110,unit*165,unit*134)
    c.drawImage(tree,w*.1,-unit*39,unit*69,unit*56)
    c.restore()
    c.save()
    c.translate(w+dx*.62,h*.883+dy)
    c.scale(-1,1)
    c.drawImage(tree,-unit*24,-unit*80,unit*125,unit*102)
    c.drawImage(tree,w*.095,-unit*44,unit*74,unit*60)
    c.restore()
    c.fillStyle=grad(c,0,h*.885,0,h,['#03081c00','#050a1bd9','#050a1b'])
    c.fillRect(0,h*.885,w,h*.115)
    c.fillStyle=paper
    c.fillRect(0,0,w,h)
    c.globalCompositeOperation="screen"
    for(let j=0;j<46;j++){
      const x=w*((j*.382)%1)+sin(j+t)*11+dx*(.4+j%8*.1)
      const y=h*(.755-((j*.143+t*.045)%.47))
      c.globalAlpha=(.5+.41*sin(t*1.2+j))*(.5+.5*night)
      glow(c,x,y,4,'#ffbf68')
      ellipse(c,x,y,1,1,'#fff0a7')
    }
    c.globalAlpha=1
    c.globalCompositeOperation="source-over"
  }
  return function draw(t,p,offset,burst){
    const dx=range*(.54*sin(t*.31)+.99*offset.x)
    const dy=Math.min(21,h*.026)*(.17*cos(t*.39)+.69*offset.y)
    const pal=palette(p), night=fade(2,10,p)*(1-fade(15,24,p))
    const {sun,moon}=sky(t,p,dx,dy,pal,night)
    paintRidge(0,dx*.105,dy*.09,pal[6])
    mountain(dx*.162,dy*.13,pal,night)
    paintRidge(1,dx*.243,dy*.19,pal[7])
    paintRidge(2,dx*.38,dy*.32,pal[8])
    water(t,dx,dy,pal,night,sun,moon)
    foreground(t,dx,dy,pal,night)
    if(burst>0&&burst<3.8){
      const rng=randomSource(139)
      c.globalAlpha=clamp(3.8-burst)
      for(let i=0;i<110;i++){
        const a=rng()*Math.PI*2,r=(.4+rng())*(1-Math.exp(-burst*2))
        c.save()
        c.translate(w*(.5+cos(a)*r*.55)+15*sin(t*2+i),h*(.46+sin(a)*r*.43-.3*burst+.18*burst*burst))
        c.rotate(t*3+i)
        c.fillStyle=i%2?'#ffe8a0':'#efad46'
        c.fillRect(-2,-4,5*sin(i+t*4),8)
        c.restore()
      }
      c.globalAlpha=1
    }
  }
}

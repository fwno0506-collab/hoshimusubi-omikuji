import {setup,landscape,lacquer,tassel,skyAnimation,orbit} from './art.js'

const template = document.createElement('template')
template.innerHTML = `
<link rel="stylesheet" href="${new URL('./omikuji.css',import.meta.url)}">
<main>
  <div class="backdrop" aria-hidden="true"><canvas class="lake"></canvas><canvas class="sky"></canvas></div>
  <header>
    <div class="logo">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 2 Q22 2 25 15 Q49 10 29 23 Q42 34 24 28 Q20 48 16 28 Q-2 34 11 23 Q-9 10 15 15 Q18 2 20 2Z"/>
        <path d="M4 15 Q20 18 33 29 Q25 15 7 29 Q19 17 36 15 Q24 24 17 27 L4 15Z"/>
      </svg>星結び
    </div>
    <button class="help" aria-label="引き方と設定"><span>?</span></button>
  </header>
  <div class="heading"><h1>今日のおみくじ</h1><div class="rule"><i></i></div></div>
  <div class="stage">
    <canvas class="trail" aria-hidden="true"></canvas>
    <div class="float">
      <button class="drum" aria-label="筒を振っておみくじを引く">
        <canvas class="wood"></canvas><canvas class="tassel"></canvas><span class="stick"></span>
      </button>
    </div>
    <canvas class="orbit" aria-hidden="true"></canvas>
    <div class="halo"></div>
    <article class="panel" aria-live="polite" aria-atomic="true">
      <i class="corner"></i><i class="corner"></i><i class="corner"></i><i class="corner"></i>
      <h2 class="rank"></h2>
      <p class="message"></p>
      <div class="rule"><i></i></div>
      <dl>
        <dt>ラッキーカラー</dt><dd><i class="swatch"></i><span class="color"></span></dd>
        <dt>ラッキーアイテム</dt><dd class="item"></dd>
      </dl>
    </article>
  </div>
  <div role="alert" class="error"></div>
  <button class="cta">おみくじを引く</button>
  <dialog aria-labelledby="guide">
    <h2 id="guide">おみくじの引き方</h2>
    <p>心に願いをひとつ思い浮かべて、朱色の筒か「おみくじを引く」を押してください。</p>
    <p>運勢は大吉、吉、中吉、小吉、末吉、凶の六種類。今日の一言と、幸運を運ぶ色やアイテムもお届けします。</p>
    <p class="note" hidden></p>
    <label><input type="checkbox" checked>背景と演出を動かす</label>
    <form method="dialog"><button>閉じる</button></form>
  </dialog>
</main>`

class StarOmikuji extends HTMLElement {
  constructor(){
    super()
    this.attachShadow({mode:'open'}).append(template.content.cloneNode(true))
    this.find = selector=>this.shadowRoot.querySelector(selector)
  }
  connectedCallback(){
    const find=this.find, root=find('main'), drum=find('.drum'), button=find('.cta')
    const host=this
    const stop=new AbortController()
    const options={signal:stop.signal}
    const dialog=find('dialog')
    const note=find('.note')
    note.textContent=this.getAttribute('preview-note')||''
    note.hidden=!note.textContent
    find('.help').onclick=()=>dialog.showModal()
    const motion=find('input')
    motion.checked=!matchMedia('(prefers-reduced-motion: reduce)').matches
    root.classList.toggle('still',!motion.checked)
    lacquer(find('.wood'))
    tassel(find('.tassel'))
    const trail=setup(find('.trail'),360,360,2),ring=setup(find('.orbit'),360,360,2)
    let w,h,mist,sky,frame,last=0,clock=0,burst=-10,busy=false
    const offset={x:0,y:0}
    const resize=()=>{
      w=root.clientWidth*1.032
      h=root.clientHeight*1.032
      if(w<1||h<1)return
      mist=landscape(find('.lake'),w,h)
      sky=setup(find('.sky'),w,h,Math.min(1.45,devicePixelRatio||1))
      render()
    }
    function render(){
      if(!sky)return
      skyAnimation(sky,w,h,clock,mist,offset,clock-burst)
      if(!root.classList.contains('result')){
        orbit(trail,clock,false)
        orbit(ring,clock,true)
      }
    }
    const backdrop=find('.backdrop')
    function tick(stamp){
      if(!motion.checked || stop.signal.aborted)return
      frame=requestAnimationFrame(tick)
      if(stamp-last<30)return
      clock+=Math.min(.06,(stamp-last)/1000)
      last=stamp
      offset.x*=.94
      offset.y*=.94
      backdrop.style.transform='translate3d('+offset.x+'px,'+offset.y+'px,0)'
      render()
    }
    motion.onchange=()=>{
      root.classList.toggle('still',!motion.checked)
      cancelAnimationFrame(frame)
      burst=-10
      offset.x=offset.y=0
      backdrop.style.transform='none'
      render()
      if(motion.checked)frame=requestAnimationFrame(tick)
    }
    const ro=new ResizeObserver(resize)
    ro.observe(root)
    frame=requestAnimationFrame(tick)
    function move(e){
      if(!motion.checked)return
      const rect=root.getBoundingClientRect()
      offset.x=(.5-(e.clientX-rect.left)/w)*Math.min(w*.028,18)
      offset.y=(.5-(e.clientY-rect.top)/h)*18
    }
    root.addEventListener('pointerdown',move,options)
    root.addEventListener('pointermove',move,options)
    root.addEventListener('wheel',e=>{if(motion.checked)offset.y=-Math.sign(e.deltaY)*h*.013},{passive:true,signal:stop.signal})
    window.addEventListener('scroll',()=>{if(motion.checked)offset.y=-h*.011},{passive:true,signal:stop.signal})
    function reset(){
      root.classList.remove('result','great','draw')
      button.textContent='おみくじを引く'
      drum.disabled=false
      burst=-10
      render()
    }
    function show(data){
      const rank=find('.rank')
      rank.replaceChildren()
      for(const character of data.rank){
        const span=document.createElement('span')
        span.textContent=character
        rank.append(span)
      }
      find('.message').textContent=data.message
      find('.item').textContent=data.item
      find('.color').textContent=data.color
      find('.swatch').style.backgroundColor=data.hex
      root.classList.remove('draw')
      root.classList.add('result')
      if(data.rank==='大吉' && motion.checked){
        root.classList.add('great')
        burst=clock
      }
      button.textContent='もう一度引く'
      // 音の合図（結果カードが出たところ）
      host.onShow?.(data)
    }
    async function draw(){
      if(busy)return
      busy=true
      // 音の合図（引き始め）。タップの瞬間に呼ぶことで iPhone でも音が出る。
      // 動きがオンかどうかも渡す（札が飛ぶ音のタイミング合わせ用）。
      this.onDrawStart?.(motion.checked)
      reset()
      find('.error').textContent=''
      root.classList.add('draw')
      button.disabled=drum.disabled=true
      button.textContent='占っています…'
      try {
        const [result]=await Promise.all([
          this.onDraw(),
          new Promise(resolve=>setTimeout(resolve,motion.checked?1460:0))
        ])
        if(stop.signal.aborted)return
        show(result)
      } catch {
        // 音の合図（失敗したので、予約した音を取り消す）
        this.onDrawError?.()
        reset()
        find('.error').textContent='結果を取得できませんでした。履歴をご確認ください。'
      } finally {
        busy=false
        button.disabled=drum.disabled=false
        if(!dialog.open && !stop.signal.aborted)button.focus({preventScroll:true})
      }
    }
    drum.onclick=button.onclick=draw.bind(this)
    this.dispose=()=>{
      stop.abort()
      cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }
  disconnectedCallback(){this.dispose?.()}
}
if(!customElements.get('star-omikuji'))customElements.define('star-omikuji',StarOmikuji)


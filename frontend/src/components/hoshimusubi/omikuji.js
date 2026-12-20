import {createScenery} from './scenery.js'
import {setup,lacquer,tassel,orbit} from './art.js'

const template = document.createElement('template')
template.innerHTML = `
<link rel="stylesheet" href="${new URL('./omikuji.css',import.meta.url)}">
<main>
  <div class="backdrop" aria-hidden="true"><canvas class="scene"></canvas></div>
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
      <button class="panel-close" type="button" aria-label="結果カードを閉じる">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
      </button>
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
    <label class="moment">背景の時間帯
      <select aria-label="背景の時間帯">
        <option value="auto">自動（夕方 → 夜 → 朝）</option>
        <option value="0">夕方</option>
        <option value="12">夜</option>
        <option value="25">朝</option>
      </select>
    </label>
    <label><input type="checkbox" checked>背景と演出を動かす</label>
    <form method="dialog"><button>閉じる</button></form>
    <button class="exit" hidden>ログイン画面に戻る</button>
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
    const exitButton=find(".exit")
    exitButton.hidden=!note.textContent
    exitButton.onclick=()=>{dialog.close();this.dispatchEvent(new Event("exit-preview"))}
    find('.help').onclick=()=>dialog.showModal()
    const motion=find('input')
    motion.checked=!matchMedia('(prefers-reduced-motion: reduce)').matches
    root.classList.toggle('still',!motion.checked)
    lacquer(find('.wood'))
    tassel(find('.tassel'))
    const trail=setup(find('.trail'),360,360,2),ring=setup(find('.orbit'),360,360,2)
    let frame, last=0, clock=0, phase=0, burst=-10, busy=false, paint
    const timeOfDay=find('select')
    const offset={x:0,y:0}
    const target={x:0,y:0}
    let lastWidth=0,lastHeight=0
    const resize=()=>{
      const w=root.clientWidth,h=root.clientHeight
      if(w<1||h<1)return
      // スマホのツールバーの出入りなど、高さだけの小さな変化では背景を作り直さない。
      // 作り直しは重く、再生中の音声が途切れる原因になる（canvasはCSSで伸びる）。
      if(paint&&w===lastWidth&&Math.abs(h-lastHeight)<140)return
      lastWidth=w;lastHeight=h
      paint=createScenery(find('.scene'),w,h)
      render()
    }
    function render(){
      if(!paint)return
      paint(clock,phase,offset,clock-burst)
      if(!root.classList.contains('result')){
        orbit(trail,clock,false)
        orbit(ring,clock,true)
      }
    }
    function tick(stamp){
      if(!motion.checked || stop.signal.aborted)return
      frame=requestAnimationFrame(tick)
      if(stamp-last<30)return
      const dt=last?(stamp-last)/1000:0
      last=stamp
      clock+=dt
      if(timeOfDay.value==='auto')phase=(phase+dt)%36
      const follow=1-Math.exp(-dt*5.5)
      offset.x+=(target.x-offset.x)*follow
      offset.y+=(target.y-offset.y)*follow
      target.y*=Math.exp(-dt*1.6)
      target.x*=Math.exp(-dt*.68)
      render()
    }
    timeOfDay.onchange=()=>{
      if(timeOfDay.value!=='auto')phase=Number(timeOfDay.value)
      render()
    }
    document.addEventListener("visibilitychange",()=>{last=0},options)
    motion.onchange=()=>{
      last=0
      root.classList.toggle('still',!motion.checked)
      cancelAnimationFrame(frame)
      burst=-10
      offset.x=offset.y=target.x=target.y=0
      render()
      if(motion.checked)frame=requestAnimationFrame(tick)
    }
    const ro=new ResizeObserver(resize)
    ro.observe(root)
    frame=requestAnimationFrame(tick)
    function move(e){
      if(!motion.checked||dialog.open)return
      const rect=root.getBoundingClientRect()
      target.x=1-2*(e.clientX-rect.left)/rect.width
      target.y=1-2*(e.clientY-rect.top)/rect.height
    }
    root.addEventListener('pointerdown',move,options)
    root.addEventListener('pointermove',move,options)
    root.addEventListener('wheel',e=>{
      if(motion.checked&&!dialog.open)target.y=-Math.sign(e.deltaY)
    },{passive:true,signal:stop.signal})
    // ページ自体は固定してスクロールさせないので、視差は触れる／マウス／ホイールだけ。
    // （windowのscrollで背景を動かす処理は、画面が上下に動く原因になるため外した）
    function reset(){
      root.classList.remove('result','great','draw')
      button.textContent='おみくじを引く'
      drum.disabled=false
      burst=-10
      render()
    }
    // 結果カードを閉じて筒の画面に戻る（閉じるボタン・自動で閉じるの両方から使う）
    function closeResult(){
      if(!root.classList.contains('result'))return
      reset()
      host.onClose?.()
    }
    this.closeResult=closeResult
    find('.panel-close').onclick=closeResult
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
      host.onDrawStart?.(motion.checked)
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
        host.onDrawError?.()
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


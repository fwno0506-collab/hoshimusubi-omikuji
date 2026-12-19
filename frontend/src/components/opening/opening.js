// 映像が終わるまで後続の画面を隠す。認証はアプリ側に任せる。
const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="silent" d="m16 9 6 6m-6 0 6-6"/><path class="sound" d="M15.5 8q4 4 0 8M18.5 5q7 7 0 14"/></svg>'
class StarOpening extends HTMLElement {
  constructor(){
    super()
    const shadow=this.attachShadow({mode:'open'})
    shadow.innerHTML=`
    <style>
      :host{display:block;position:fixed;inset:0;z-index:980;background:#050a21;overflow:hidden;opacity:1;transition:opacity .68s ease;isolation:isolate}
      :host([leaving]){opacity:0;pointer-events:none}
      video{display:block;width:100%;height:100%;object-fit:cover}
      nav{position:absolute;bottom:max(24px,env(safe-area-inset-bottom));left:5%;right:5%;display:flex;justify-content:space-between;align-items:center}
      button{color:#fff7dd;background:#080e29b8;border:1px solid #ffe7aa88;border-radius:40px;font:500 14px system-ui,sans-serif;min-height:44px;padding:0 18px;cursor:pointer;touch-action:manipulation}
      button:hover,button:focus-visible{background:#263557}
      [hidden]{display:none!important}
      .audio{display:grid;place-items:center;padding:0;width:44px}
      .audio[aria-pressed=false] .sound,.audio[aria-pressed=true] .silent{display:none}
      svg{fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;width:21px;height:21px}
      .play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:16px 25px}
      .bar{position:absolute;bottom:0;left:0;background:#ffe4a4;box-shadow:0 0 8px #ffc35e;width:100%;height:2px;transform-origin:left;transform:scaleX(0);transition:transform .22s linear}
      @media(prefers-reduced-motion:reduce){:host{transition:none}}
    </style>
    <video playsinline muted preload="auto" disablepictureinpicture aria-label="星結び オープニング映像"></video>
    <button class="play" hidden>オープニングを再生</button>
    <nav><button class="audio" aria-label="音声" aria-pressed="false">${icon}</button><button class="skip">スキップ</button></nav><div class="bar"></div>`
  }
  connectedCallback(){
    const get=q=>this.shadowRoot.querySelector(q)
    const movie=get('video'), start=get('.play'), sound=get('.audio')
    let ended=false
    const finish=()=>{
      if(ended)return
      ended=true
      clearTimeout(this.timeout)
      movie.pause()
      this.setAttribute('leaving','')
      this.dispatchEvent(new CustomEvent('reveal',{bubbles:true}))
      this.fade=setTimeout(()=>this.dispatchEvent(new CustomEvent('complete',{bubbles:true})),680)
    }
    const pauseForInput=()=>{
      if(!ended){
        clearTimeout(this.timeout)
        start.hidden=false
      }
    }
    const playMovie=()=>{
      start.hidden=true
      clearTimeout(this.timeout)
      this.timeout=setTimeout(finish,14000)
      movie.play().catch(()=>{
        if(movie.error)finish()
        else pauseForInput()
      })
    }
    this.removeAttribute('leaving')
    const horizontal=matchMedia('(orientation: landscape)').matches
    const file=horizontal?new URL('./intro-w.mp4',import.meta.url):new URL('./intro-v.mp4',import.meta.url)
    movie.muted=true
    movie.defaultMuted=true
    movie.playsInline=true
    movie.onended=finish
    movie.onerror=finish
    movie.onpause=()=>{if(!movie.ended)pauseForInput()}
    movie.onplaying=()=>{start.hidden=true;clearTimeout(this.timeout)}
    movie.onwaiting=()=>{clearTimeout(this.timeout);this.timeout=setTimeout(finish,10000)}
    movie.ontimeupdate=()=>{
      if(movie.duration)get('.bar').style.transform='scaleX('+movie.currentTime/movie.duration+')'
    }
    sound.onclick=()=>{
      movie.muted=!movie.muted
      sound.setAttribute('aria-pressed',String(!movie.muted))
      if(movie.paused)playMovie()
    }
    start.onclick=playMovie
    get('.skip').onclick=finish
    movie.src=file.href
    if(matchMedia('(prefers-reduced-motion: reduce)').matches&&!this.hasAttribute('replay')){
      pauseForInput()
    }else playMovie()
  }
  disconnectedCallback(){
    const movie=this.shadowRoot.querySelector('video')
    movie.onpause=movie.onwaiting=movie.onerror=movie.onended=null
    movie.pause()
    clearTimeout(this.timeout)
    clearTimeout(this.fade)
  }
}
if(!customElements.get('star-opening'))customElements.define('star-opening',StarOpening)


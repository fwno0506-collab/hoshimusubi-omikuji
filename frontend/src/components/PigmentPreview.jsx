import { useEffect, useRef, useState } from 'react'

// 顔料の色。緑・紺・茶の3色から選ぶ
const COLORS = [
  { name: '緑', value: '#4a6b3a' },
  { name: '紺', value: '#2e3a5c' },
  { name: '茶', value: '#8a5a33' },
]

// 決まった乱数。開いたときに最初から顔料が噴霧された見た目にするため、
// 毎回同じ模様になるように種から作る
function makeRandom(seed) {
  let value = seed
  return () => {
    value = (value * 1103515245 + 12345) % 2147483648
    return value / 2147483648
  }
}

// 顔料テンプレートの完成形。
// 生成り色の地に、マウスや指を動かすと顔料が噴霧される。
// 見出しはHTMLの文字のまま上に重ねるので、模様が増えても文字は読める
const PHASES = ['朝', '夕方', '夜']
const NIGHT_COLORS = { '#4a6b3a': '#8fe388', '#2e3a5c': '#8fb4ff', '#8a5a33': '#ffb36b' }

export default function PigmentPreview({ title }) {
  const [phase, setPhase] = useState(0)
  const phaseRef = useRef(0)
  const canvasRef = useRef(null)
  const colorRef = useRef(COLORS[0].value)
  const [color, setColor] = useState(COLORS[0].value)

  // 色を選んだら、描くときに使う色も合わせる
  function chooseColor(value) {
    setColor(value)
    colorRef.current = value
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let width = 0
    let height = 0

    // 顔料の粒を1か所に噴霧する。中心ほど濃く、外ほど薄く散る
    function spray(x, y, radius, colorValue, count, random) {
      for (let i = 0; i < count; i += 1) {
        const angle = random() * Math.PI * 2
        // 中心に寄せるため、距離は2乗で小さくする
        const distance = radius * Math.pow(random(), 1.6)
        const px = x + Math.cos(angle) * distance
        const py = y + Math.sin(angle) * distance * 0.72
        const size = 0.6 + random() * 2.2
        ctx.globalAlpha = 0.05 + random() * 0.16
        ctx.fillStyle = colorValue
        ctx.beginPath()
        ctx.arc(px, py, size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    // 最初から噴霧された模様を描く（緑を中心に、紺と茶を少し）
    function drawSeedPattern() {
      const random = makeRandom(2464)
      const spots = [
        { x: 0.08, y: 0.42, r: 0.3, c: COLORS[0].value, n: 2600 },
        { x: 0.93, y: 0.3, r: 0.26, c: COLORS[0].value, n: 2200 },
        { x: 0.72, y: 0.78, r: 0.24, c: COLORS[0].value, n: 2000 },
        { x: 0.3, y: 0.12, r: 0.16, c: COLORS[0].value, n: 1200 },
        { x: 0.55, y: 0.06, r: 0.13, c: COLORS[0].value, n: 900 },
        { x: 0.16, y: 0.88, r: 0.15, c: COLORS[1].value, n: 700 },
        { x: 0.86, y: 0.92, r: 0.13, c: COLORS[2].value, n: 600 },
      ]
      spots.forEach((spot) => {
        spray(spot.x * width, spot.y * height, spot.r * width, spot.c, spot.n, random)
      })
    }

    let started = false
    function resize() {
      const rect = canvas.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      // 描いた模様を残すため、今の絵を一時的に写しておく
      const copy = document.createElement('canvas')
      copy.width = canvas.width
      copy.height = canvas.height
      if (started) copy.getContext('2d').drawImage(canvas, 0, 0)

      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (started) {
        ctx.drawImage(copy, 0, 0, width, height)
      } else {
        // 最初だけ、噴霧された模様を描いておく
        drawSeedPattern()
        started = true
      }
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  // マウスや指を動かした場所に顔料を噴霧する
  function handlePointerMove(event) {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    // 押しながらだと濃く、なぞるだけだと薄く噴霧する
    const count = event.buttons > 0 ? 260 : 90
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2
      const distance = 64 * Math.pow(Math.random(), 1.6)
      ctx.globalAlpha = 0.05 + Math.random() * 0.18
      ctx.fillStyle = phaseRef.current === 2 ? (NIGHT_COLORS[colorRef.current] || colorRef.current) : colorRef.current
      ctx.beginPath()
      ctx.arc(
        x + Math.cos(angle) * distance,
        y + Math.sin(angle) * distance * 0.72,
        0.6 + Math.random() * 2.2,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  // 模様を全部消して、生成り色の地に戻す
  function handleClear() {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()
    ctx.clearRect(0, 0, rect.width, rect.height)
  }

  // 今の模様を画像として保存する
  function handleSave() {
    const link = document.createElement('a')
    link.download = 'pigment-pattern.png'
    link.href = canvasRef.current.toDataURL('image/png')
    link.click()
  }

  return (
    <section className={`pigment-stage phase-${phase}`}>
      <canvas
        ref={canvasRef}
        className="pigment-canvas"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        aria-label="顔料を噴霧できる画面。マウスや指を動かすと模様が増えます"
      />
      <p className="stage-corner corner-tl">SAMPLE STUDIO</p>
      <p className="stage-corner corner-tc">01 噴霧 / 02 模様 / 03 証明</p>
      <p className="stage-corner corner-tr">Original Series No. 2464</p>
      <p className="stage-corner corner-bl">この面はその場で塗られています。<br />動かすと噴霧され、押しながらだと濃くなります。</p>
      <div className="pigment-text">
        <p className="pigment-eyebrow">Sample Studio — Pigment</p>
        <h2>
          同じ模様は、
          <br />
          <em>二つとない。</em>
        </h2>
        <p className="pigment-note">
          {title}。この面はその場で塗られています。
          マウスや指を動かすと顔料が噴霧され、押しながら動かすと濃くなります。下のボタンで夕方・夜にすると、地が暗くなって顔料が光って見えます。
        </p>
      </div>
      <div className="pigment-controls">
        {COLORS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={color === item.value ? 'pigment-dot is-on' : 'pigment-dot'}
            style={{ background: item.value }}
            onClick={() => chooseColor(item.value)}
            aria-label={`顔料の色を${item.name}にする`}
            title={item.name}
          />
        ))}
        <button type="button" className="pigment-clear" onClick={handleClear}>
          消す
        </button>
        <button type="button" className="pigment-clear" onClick={handleSave}>
          模様を保存
        </button>
      </div>
      <div className="phase-switch" role="group" aria-label="時間帯の切り替え">
        {PHASES.map((label, index) => (
          <button key={label} type="button" className={phase === index ? 'phase-btn is-on' : 'phase-btn'} onClick={() => { setPhase(index); phaseRef.current = index }}>{label}</button>
        ))}
      </div>
    </section>
  )
}

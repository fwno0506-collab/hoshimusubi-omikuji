import { useEffect, useRef, useState } from 'react'

// 決まった乱数。最初から生えている草花を毎回同じ並びにするため
function makeRandom(seed) {
  let value = seed
  return () => {
    value = (value * 1103515245 + 12345) % 2147483648
    return value / 2147483648
  }
}

// 草花を1本作る。x は横位置（0〜1）、height は高さ（画面の高さに対する割合）
function makePlant(random, x) {
  return {
    x,
    height: 0.34 + random() * 0.42,
    sway: random() * Math.PI * 2,
    lean: 0, // 今どれだけ傾いているか（なめらかに近づける）
    grow: 1, // 生えた直後は 0 から 1 へ伸びる
    flower: random() > 0.45,
    leaves: 3 + Math.floor(random() * 3),
  }
}

// 光へ傾く草花テンプレートの完成形。
// 線画の草花が、マウス（光）の方へ茎を曲げて傾く。
// クリックすると、その場所に種が増えて新しい草花が生える。
// 見出しはHTMLの文字のまま上に重ねる
const PHASES = ['朝', '夕方', '夜']

export default function PhototropismPreview({ title }) {
  const [phase, setPhase] = useState(0)
  const phaseRef = useRef(0) // 0=朝 1=夕方 2=夜。なめらかに近づける
  const phaseTargetRef = useRef(0)
  const canvasRef = useRef(null)
  const plantsRef = useRef(null)
  const lightRef = useRef({ x: 0.82, y: 0.2 }) // 光の位置（0〜1）。最初は右上の朝日
  const [planted, setPlanted] = useState(0)

  if (plantsRef.current === null) {
    const random = makeRandom(641)
    plantsRef.current = Array.from({ length: 26 }, (_, i) =>
      makePlant(random, 0.03 + (i / 25) * 0.94 + (random() - 0.5) * 0.02),
    )
  }

  // 自動で朝→夕方→夜→朝と進む。ボタンで手動切替もできる
  useEffect(() => {
    const timer = setInterval(() => {
      setPhase((current) => {
        const next = (current + 1) % 3
        phaseTargetRef.current = next
        return next
      })
    }, 14000)
    return () => clearInterval(timer)
  }, [phase])

  function choosePhase(next) {
    setPhase(next)
    phaseTargetRef.current = next
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const plants = plantsRef.current
    const starRandom = makeRandom(99)
    const stars = Array.from({ length: 110 }, () => ({ x: starRandom(), y: starRandom() * 0.62, r: 0.6 + starRandom() * 1.5, tw: starRandom() * Math.PI * 2 }))
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frameId = 0
    let width = 0
    let height = 0

    function resize() {
      const rect = canvas.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    // 草花を1本描く。茎は光の方へ曲がる曲線、葉と花は線画で描く
    function drawPlant(plant, time) {
      const groundY = height * 0.94
      const baseX = plant.x * width
      const stemHeight = plant.height * height * plant.grow
      const sway = reduceMotion ? 0 : Math.sin(time / 1600 + plant.sway) * 6
      const tipX = baseX + plant.lean * width * 0.16 + sway
      const tipY = groundY - stemHeight
      const controlX = baseX + plant.lean * width * 0.03
      const controlY = groundY - stemHeight * 0.55

      const nightness = Math.max(0, Math.min(1, phaseRef.current - 1))
      ctx.strokeStyle = nightness > 0.5 ? 'rgba(210, 220, 235, 0.8)' : 'rgba(74, 62, 44, 0.85)'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(baseX, groundY)
      ctx.quadraticCurveTo(controlX, controlY, tipX, tipY)
      ctx.stroke()

      // 葉。茎の途中から左右に線画の葉を出す
      for (let i = 0; i < plant.leaves; i += 1) {
        const t = 0.25 + (i / plant.leaves) * 0.55
        // 曲線の途中の点を求める
        const px = (1 - t) * (1 - t) * baseX + 2 * (1 - t) * t * controlX + t * t * tipX
        const py = (1 - t) * (1 - t) * groundY + 2 * (1 - t) * t * controlY + t * t * tipY
        const side = i % 2 === 0 ? 1 : -1
        const leafLength = 26 + plant.height * 40
        const leafTipX = px + side * leafLength + plant.lean * 14
        const leafTipY = py - leafLength * 0.55
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.quadraticCurveTo(px + side * leafLength * 0.7, py - leafLength * 0.1, leafTipX, leafTipY)
        ctx.quadraticCurveTo(px + side * leafLength * 0.35, py - leafLength * 0.62, px, py)
        ctx.stroke()
        // 葉脈
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(leafTipX, leafTipY)
        ctx.stroke()
      }

      // 花。先端に小さな花びらを線画で描く
      if (plant.flower && plant.grow > 0.7) {
        const r = 7 + plant.height * 8
        for (let i = 0; i < 8; i += 1) {
          const angle = (i / 8) * Math.PI * 2 + plant.sway
          ctx.beginPath()
          ctx.ellipse(
            tipX + Math.cos(angle) * r,
            tipY + Math.sin(angle) * r * 0.8,
            r * 0.72,
            r * 0.34,
            angle,
            0,
            Math.PI * 2,
          )
          ctx.stroke()
        }
        ctx.beginPath()
        ctx.arc(tipX, tipY, r * 0.34, 0, Math.PI * 2)
        ctx.stroke()
      } else if (plant.grow > 0.7) {
        // 花のない草は、先端につぼみの丸を描く
        ctx.beginPath()
        ctx.arc(tipX, tipY, 4.5, 0, Math.PI * 2)
        ctx.stroke()
      }
    }

    function draw(time) {
      // 時間帯をなめらかに近づける
      phaseRef.current += (phaseTargetRef.current - phaseRef.current) * 0.02
      const t = phaseRef.current
      const nightness = Math.max(0, Math.min(1, t - 1))
      const sunsetness = Math.max(0, 1 - Math.abs(t - 1))
      // 空の色。朝→夕方→夜
      const sky = ctx.createLinearGradient(0, 0, 0, height)
      const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k))
      const top = t < 1 ? mix([247,234,210],[246,190,140], t) : mix([246,190,140],[16,24,48], t-1)
      const bottom = t < 1 ? mix([217,186,138],[214,138,96], t) : mix([214,138,96],[30,42,66], t-1)
      sky.addColorStop(0, `rgb(${top.join(',')})`)
      sky.addColorStop(1, `rgb(${bottom.join(',')})`)
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, width, height)
      // 星。夜にだけ出る
      if (nightness > 0.02) {
        stars.forEach((star) => {
          ctx.globalAlpha = nightness * (0.45 + 0.55 * Math.abs(Math.sin(time / 900 + star.tw)))
          ctx.fillStyle = '#eef2ff'
          ctx.beginPath(); ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2); ctx.fill()
        })
        ctx.globalAlpha = 1
      }
      // 太陽は夕方に沈み、月は夜に昇る
      const sunY = height * (0.2 + t * 0.42)
      if (t < 1.6) {
        const glow = ctx.createRadialGradient(width*0.82, sunY, 4, width*0.82, sunY, width*0.34)
        glow.addColorStop(0, `rgba(255,${Math.round(214 - sunsetness*70)},130,${0.85 - nightness})`)
        glow.addColorStop(1, 'rgba(255,205,130,0)')
        ctx.fillStyle = glow; ctx.fillRect(0,0,width,height)
        ctx.fillStyle = 'rgba(255,226,160,0.95)'
        ctx.beginPath(); ctx.arc(width*0.82, sunY, 26, 0, Math.PI*2); ctx.fill()
      }
      if (nightness > 0.02) {
        const moonY = height * (0.46 - nightness * 0.28)
        ctx.globalAlpha = nightness
        ctx.fillStyle = '#f2ecd8'
        ctx.beginPath(); ctx.arc(width*0.82, moonY, 22, 0, Math.PI*2); ctx.fill()
        ctx.fillStyle = `rgb(${top.join(',')})`
        ctx.beginPath(); ctx.arc(width*0.82 + 10, moonY - 6, 18, 0, Math.PI*2); ctx.fill()
        ctx.globalAlpha = 1
      }
      const light = lightRef.current
      plants.forEach((plant) => {
        // 光が草花より右にあれば右へ、左にあれば左へ傾く。
        // 光に近いほど強く傾く
        // 夜は月明かり（右上）の方へ少しだけ傾いて休む
        const effectiveLight = nightness > 0.5 ? { x: 0.82, y: 0.18 } : light
        const dx = effectiveLight.x - plant.x
        const rest = 1 - nightness * 0.55
        const target = Math.max(-1, Math.min(1, dx * 2.4)) * (1.1 - effectiveLight.y * 0.5) * rest
        plant.lean += (target - plant.lean) * 0.045
        if (plant.grow < 1) plant.grow = Math.min(1, plant.grow + 0.012)
        drawPlant(plant, time)
      })
      if (!reduceMotion) frameId = requestAnimationFrame(draw)
    }

    resize()
    frameId = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  // マウスや指の位置を光の位置にする
  function handlePointerMove(event) {
    const rect = canvasRef.current.getBoundingClientRect()
    lightRef.current = {
      x: (event.clientX - rect.left) / rect.width,
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    }
  }

  // クリックした場所に種をまいて、草花を1本増やす
  function handleClick(event) {
    const rect = canvasRef.current.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const plant = makePlant(Math.random, Math.max(0.02, Math.min(0.98, x)))
    plant.grow = 0
    plantsRef.current.push(plant)
    setPlanted((count) => count + 1)
  }

  return (
    <section className={phase === 2 ? "photo-stage is-night" : "photo-stage"}>
      <canvas
        ref={canvasRef}
        className="photo-canvas"
        onPointerMove={handlePointerMove}
        onClick={handleClick}
        aria-label="光へ傾く草花の画面。マウスを動かすと草花が傾き、クリックすると種が増えます"
      />
      <p className="stage-corner corner-tl">SAMPLE STUDIO</p>
      <p className="stage-corner corner-tc">PHOTOTROPISM</p>
      <p className="stage-corner corner-tr">PLANT A SEED / LET THE SUN SET ↓</p>
      <div className="photo-text">
        <p className="photo-eyebrow">Sample Studio — Phototropism</p>
        <h2>
          ここでは全部、
          <br />
          <em>あなたへ傾く。</em>
        </h2>
        <p className="photo-note">
          {title}。草花は光の方を向きます。マウスや指が光の代わりです。
          クリックすると、その場所に種が増えます。時間は朝から夕方、夜へ進み、夜は星と月が出て草花は月明かりへ傾きます。下のボタンでも切り替えられます。
        </p>
      </div>
      <div className="phase-switch" role="group" aria-label="時間帯の切り替え">
        {PHASES.map((label, index) => (
          <button key={label} type="button" className={phase === index ? 'phase-btn is-on' : 'phase-btn'} onClick={() => choosePhase(index)}>{label}</button>
        ))}
      </div>
      <p className="photo-count">植えた数 {String(planted).padStart(2, '0')}</p>
    </section>
  )
}

import { useEffect, useRef } from 'react'

// スクロールで空が 夜→朝焼け→昼→夕方→夜 と移り変わるパララックスの入れ物。
// 中身（筒と結果カード）は sticky で画面に残り、引く操作も音声も切れない。
// 背景はCSSとSVGで自作し、外部素材は使わない。

// 時間帯ごとの色（空の上・中・下、星の濃さ、太陽の位置と色、画面に重ねる色）
const PHASES = [
  { name: '夜', top: [5, 8, 26], mid: [16, 23, 54], bottom: [49, 35, 92], stars: 1, sunX: 78, sunY: 88, sunOpacity: 0, sun: [255, 214, 140], tint: [20, 30, 90], tintOpacity: 0, bright: 1, sepia: 0, sat: 1 },
  { name: '朝焼け', top: [58, 74, 140], mid: [237, 141, 158], bottom: [255, 188, 155], stars: 0.25, sunX: 22, sunY: 62, sunOpacity: 1, sun: [255, 170, 110], tint: [255, 150, 110], tintOpacity: 0.32, bright: 1.18, sepia: 0.28, sat: 1.05 },
  { name: '昼', top: [84, 160, 224], mid: [150, 205, 242], bottom: [214, 240, 248], stars: 0, sunX: 50, sunY: 14, sunOpacity: 1, sun: [255, 236, 160], tint: [150, 205, 245], tintOpacity: 0.42, bright: 1.42, sepia: 0.05, sat: 0.82 },
  { name: '夕方', top: [64, 52, 120], mid: [232, 116, 92], bottom: [255, 170, 100], stars: 0.35, sunX: 78, sunY: 62, sunOpacity: 1, sun: [255, 130, 80], tint: [255, 120, 70], tintOpacity: 0.34, bright: 1.16, sepia: 0.38, sat: 1.08 },
  { name: '夜', top: [5, 8, 26], mid: [16, 23, 54], bottom: [49, 35, 92], stars: 1, sunX: 78, sunY: 88, sunOpacity: 0, sun: [255, 214, 140], tint: [20, 30, 90], tintOpacity: 0, bright: 1, sepia: 0, sat: 1 },
]

function mixColor(a, b, t) {
  const rgb = a.map((value, i) => Math.round(value + (b[i] - value) * t))
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`
}
function mixNumber(a, b, t) {
  return a + (b - a) * t
}

// 星の位置は決まった並び（毎回同じ空になる）
const STARS = Array.from({ length: 70 }, (_, i) => ({
  left: (i * 53.7 + ((i * i * 7) % 31)) % 100,
  top: (i * 29.3 + ((i * i * 11) % 23)) % 62,
  size: 1 + ((i * 7) % 3),
}))

export default function ParallaxStage({ children }) {
  const sectionRef = useRef(null)
  const labelRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined
    // 動きを減らす設定では、夜のまま静かにする
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    let ticking = false
    function update() {
      ticking = false
      const rect = section.getBoundingClientRect()
      const scrollable = section.offsetHeight - window.innerHeight
      const progress = scrollable > 0
        ? Math.min(1, Math.max(0, -rect.top / scrollable))
        : 0
      // 4つの区間（夜→朝焼け→昼→夕方→夜）のどこにいるか
      const scaled = progress * (PHASES.length - 1)
      const index = Math.min(PHASES.length - 2, Math.floor(scaled))
      const t = scaled - index
      const from = PHASES[index]
      const to = PHASES[index + 1]
      const style = section.style
      style.setProperty('--px-sky-top', mixColor(from.top, to.top, t))
      style.setProperty('--px-sky-mid', mixColor(from.mid, to.mid, t))
      style.setProperty('--px-sky-bottom', mixColor(from.bottom, to.bottom, t))
      style.setProperty('--px-stars', mixNumber(from.stars, to.stars, t).toFixed(2))
      style.setProperty('--px-sun-x', `${mixNumber(from.sunX, to.sunX, t).toFixed(1)}%`)
      style.setProperty('--px-sun-y', `${mixNumber(from.sunY, to.sunY, t).toFixed(1)}%`)
      style.setProperty('--px-sun-opacity', mixNumber(from.sunOpacity, to.sunOpacity, t).toFixed(2))
      style.setProperty('--px-sun-color', mixColor(from.sun, to.sun, t))
      style.setProperty('--px-tint', mixColor(from.tint, to.tint, t))
      style.setProperty('--px-tint-opacity', mixNumber(from.tintOpacity, to.tintOpacity, t).toFixed(2))
      style.setProperty('--px-bright', mixNumber(from.bright, to.bright, t).toFixed(2))
      style.setProperty('--px-sepia', mixNumber(from.sepia, to.sepia, t).toFixed(2))
      style.setProperty('--px-sat', mixNumber(from.sat, to.sat, t).toFixed(2))
      // 層ごとに違う速さで動かす（奥の雲はゆっくり、手前の山は速く）
      style.setProperty('--px-cloud-far', `${(-progress * 60).toFixed(1)}px`)
      style.setProperty('--px-cloud-near', `${(-progress * 160).toFixed(1)}px`)
      style.setProperty('--px-mtn-far', `${(progress * 26).toFixed(1)}px`)
      style.setProperty('--px-mtn-near', `${(progress * 64).toFixed(1)}px`)
      if (labelRef.current) {
        labelRef.current.textContent = PHASES[Math.round(scaled)].name
      }
    }
    function onScroll() {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section className="parallax-scroll" ref={sectionRef} aria-label="スクロールで空が変わるおみくじ">
      <div className="parallax-stage">
        <div className="px-stars" aria-hidden="true">
          {STARS.map((star, i) => (
            <span
              key={i}
              style={{ left: `${star.left}%`, top: `${star.top}%`, width: star.size, height: star.size }}
            />
          ))}
        </div>
        <div className="px-sun" aria-hidden="true" />
        <svg className="px-clouds px-clouds-far" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
          <g fill="rgba(255,255,255,.35)">
            <ellipse cx="180" cy="60" rx="150" ry="22" />
            <ellipse cx="620" cy="38" rx="190" ry="18" />
            <ellipse cx="1020" cy="72" rx="160" ry="24" />
          </g>
        </svg>
        <svg className="px-clouds px-clouds-near" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
          <g fill="rgba(255,240,220,.45)">
            <ellipse cx="300" cy="110" rx="210" ry="26" />
            <ellipse cx="900" cy="96" rx="240" ry="30" />
          </g>
        </svg>
        <svg className="px-mountains px-mountains-far" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,220 L0,150 L160,80 L320,140 L520,60 L700,130 L900,70 L1060,140 L1200,100 L1200,220 Z" fill="rgba(40,48,96,.55)" />
        </svg>
        <svg className="px-mountains px-mountains-near" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,220 L0,180 L220,110 L430,175 L640,105 L850,180 L1040,125 L1200,175 L1200,220 Z" fill="rgba(14,20,48,.8)" />
        </svg>
        <p className="px-phase">
          <span ref={labelRef}>夜</span>
          <small>スクロールで空が変わります</small>
        </p>
        <div className="px-content">
          {children}
          <div className="px-tint" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}

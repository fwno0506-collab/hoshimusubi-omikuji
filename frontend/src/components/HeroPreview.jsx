import { useState } from 'react'

// ヒーローセクションの完成形を見せる部品。
// 背景は動画または昼から夜へのグラデーションで、文字はHTMLのまま上に重ねる。
// そのため、動きがあっても文字は文字として読める
export default function HeroPreview({ title, description, motionType }) {
  // スライダーの値（0=昼、100=夜）
  const [night, setNight] = useState(20)

  if (motionType === '動画ヒーロー') {
    return (
      <section className="hero hero-video">
        {/* 背景の動画。音は出さず、繰り返し再生する */}
        <video className="hero-video-bg" src="/earthrise-hero.mp4" autoPlay muted loop playsInline />
        <div className="hero-text">
          <p className="hero-badge">Sample Studio</p>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </section>
    )
  }

  return (
    <section className="hero hero-day-night">
      {/* 夜の層。スライダーを動かすと、だんだん濃くなって夜になる */}
      <div className="hero-night" style={{ opacity: night / 100 }} />
      {/* 太陽と月。スライダーに合わせて位置が変わる */}
      <div className="hero-sun" style={{ transform: `translateY(${night * 1.2}px)`, opacity: 1 - night / 100 }} />
      <div className="hero-moon" style={{ transform: `translateY(${(100 - night) * 1.2}px)`, opacity: night / 100 }} />
      <div className="hero-text">
        <p className="hero-badge">Sample Studio</p>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <label className="hero-slider">
        昼から夜へ
        <input
          type="range"
          min="0"
          max="100"
          value={night}
          onChange={(event) => setNight(Number(event.target.value))}
        />
      </label>
    </section>
  )
}

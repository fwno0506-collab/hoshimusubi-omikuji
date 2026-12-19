// 夜空の星・流れ星・月の光（位置は固定の並びにして、毎回同じ星空になる）
const STARS = Array.from({ length: 110 }, (_, i) => ({
  left: (i * 37 + 13) % 100,
  top: (i * 53 + 7) % 100,
  size: (i % 3) + 1,
  delay: (i % 10) * 0.35,
}))
const SHOOTING = [
  { left: '72%', top: '12%', delay: '1.2s' },
  { left: '38%', top: '6%', delay: '5.4s' },
  { left: '88%', top: '28%', delay: '9.1s' },
]

export default function Stars() {
  return (
    <div className="stars" aria-hidden="true">
      <span className="nebula nebula-a" />
      <span className="nebula nebula-b" />
      {STARS.map((star, i) => (
        <span
          key={i}
          className="star"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: star.size,
            height: star.size,
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}
      {SHOOTING.map((s, i) => (
        <span key={`shoot-${i}`} className="shooting-star" style={{ left: s.left, top: s.top, animationDelay: s.delay }} />
      ))}
      <span className="moon-glow" />
      <span className="moon" />
    </div>
  )
}

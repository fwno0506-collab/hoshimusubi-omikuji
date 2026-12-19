// 夜空の星（位置は固定の並びにして、毎回同じ星空になる）
const STARS = Array.from({ length: 70 }, (_, i) => ({
  left: (i * 37 + 13) % 100,
  top: (i * 53 + 7) % 100,
  size: (i % 3) + 1,
  delay: (i % 10) * 0.35,
}))

export default function Stars() {
  return (
    <div className="stars" aria-hidden="true">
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
      <span className="moon" />
    </div>
  )
}

import { useState } from 'react'

// マウスを乗せると3Dで傾くカード。
// マウスの位置から傾きの角度を計算して、style の transform に入れる。
// 見た目は暗いパネルに細い罫線、右上に差し色の点
export default function Card3D({ title, description, no = '01', en = 'Motion' }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  function handleMouseMove(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    // カードの中でのマウスの位置を -0.5〜0.5 の割合にする
    const ratioX = (event.clientX - rect.left) / rect.width - 0.5
    const ratioY = (event.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: -ratioY * 10, y: ratioX * 10 })
  }

  function handleMouseLeave() {
    setTilt({ x: 0, y: 0 })
  }

  return (
    <div
      className="card-3d"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
    >
      <span className="card-dot" aria-hidden="true" />
      <div className="card-no">{no} / {en}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

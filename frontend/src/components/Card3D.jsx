import { useState } from 'react'

// マウスを乗せると3Dで傾くカード。
// マウスの位置から傾きの角度を計算して、style の transform に入れる
export default function Card3D({ title, description }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  function handleMouseMove(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    // カードの中でのマウスの位置を -0.5〜0.5 の割合にする
    const ratioX = (event.clientX - rect.left) / rect.width - 0.5
    const ratioY = (event.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: -ratioY * 14, y: ratioX * 14 })
  }

  function handleMouseLeave() {
    setTilt({ x: 0, y: 0 })
  }

  return (
    <div
      className="card-3d"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
    >
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

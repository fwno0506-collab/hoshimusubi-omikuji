import { useEffect, useRef } from 'react'
import { createScenery } from './scenery.js'

// おみくじ画面と全く同じ背景（Astra作の夜空Canvas：星・金の雲・湖面）。
// scenery.js の createScenery をそのまま使い、夜の時間帯（phase=12）で描く。
export default function SceneryBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches
    let paint
    let frame
    let last = 0
    let clock = 0
    let lastWidth = 0
    let lastHeight = 0
    const offset = { x: 0, y: 0 }
    const target = { x: 0, y: 0 }

    function render() {
      if (paint) paint(clock, 12, offset, -10)
    }
    function resize() {
      const w = window.innerWidth
      const h = window.innerHeight
      if (w < 1 || h < 1) return
      if (paint && w === lastWidth && Math.abs(h - lastHeight) < 140) return
      lastWidth = w
      lastHeight = h
      paint = createScenery(canvas, w, h)
      render()
    }
    function tick(stamp) {
      frame = requestAnimationFrame(tick)
      if (stamp - last < 30) return
      const dt = last ? (stamp - last) / 1000 : 0
      last = stamp
      clock += dt
      const follow = 1 - Math.exp(-dt * 5.5)
      offset.x += (target.x - offset.x) * follow
      offset.y += (target.y - offset.y) * follow
      target.y *= Math.exp(-dt * 1.6)
      target.x *= Math.exp(-dt * 0.68)
      render()
    }
    function move(event) {
      target.x = 1 - (2 * event.clientX) / window.innerWidth
      target.y = 1 - (2 * event.clientY) / window.innerHeight
    }

    resize()
    window.addEventListener('resize', resize)
    if (motion) {
      frame = requestAnimationFrame(tick)
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerdown', move)
    }
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', move)
    }
  }, [])

  return <canvas ref={canvasRef} className="scenery-background" aria-hidden="true" />
}

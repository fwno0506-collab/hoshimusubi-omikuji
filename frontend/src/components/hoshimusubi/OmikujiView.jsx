import { useLayoutEffect, useRef } from 'react'
import './omikuji.js'

// drawFortune は既存の抽選処理を呼び、表示用の値を返す関数。
// 実際のログインや履歴保存はこのコンポーネントの外で管理する。
export default function OmikujiView({ drawFortune }) {
  const view = useRef(null)
  useLayoutEffect(() => {
    const element = view.current
    element.onDraw = drawFortune
    return () => { element.onDraw = undefined }
  }, [drawFortune])

  return <star-omikuji ref={view} />
}

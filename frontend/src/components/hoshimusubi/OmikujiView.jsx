import { useLayoutEffect, useRef } from 'react'
import './omikuji.js'

// drawFortune は既存の抽選処理を呼び、表示用の値を返す関数。
// 実際のログインや履歴保存はこのコンポーネントの外で管理する。
// onDrawStart / onShow / onDrawError は効果音のための合図（引き始め・結果表示・失敗）。
export default function OmikujiView({ drawFortune, onDrawStart, onShow, onDrawError, onClose, ref }) {
  const view = useRef(null)
  useLayoutEffect(() => {
    const element = view.current
    element.onDraw = drawFortune
    element.onDrawStart = onDrawStart
    element.onShow = onShow
    element.onDrawError = onDrawError
    element.onClose = onClose
    if (ref) ref.current = element
    return () => {
      element.onDraw = undefined
      element.onDrawStart = undefined
      element.onShow = undefined
      element.onDrawError = undefined
      element.onClose = undefined
      if (ref) ref.current = null
    }
  }, [drawFortune, onDrawStart, onShow, onDrawError, onClose, ref])

  return <star-omikuji ref={view} />
}

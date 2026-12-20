import {useLayoutEffect, useRef, useState} from 'react'
import './opening.js'
import {notifyOpeningFinished, startBgmFromGesture} from '../../utils/bgm.js'
import entryImage from './entry-hoshimusubi.webp'
import entryImageMid from './entry-hoshimusubi-mid.webp'
import entryImageWide from './entry-hoshimusubi-wide.webp'

// アプリを開いた最初は「タップして始める」入口を出す。
// ブラウザの自動再生制限で、クリックなしにBGMの音は出せないため、
// 入口のクリック判定は音の解錠だけに使い、オープニングPVの間は
// BGMを流さない。PVが終わった瞬間にBGMが通常音量で即始まり、
// 画面を表示する。
export default function OpeningGate({children}) {
  const host = useRef(null)
  const begun = useRef(false)
  const [started, setStarted] = useState(false)
  const [showContent, setShowLogin] = useState(false)

  // 入口をタップ／クリック／キーで押した瞬間に1回だけ呼ばれる。
  // この操作の効いているうちに音を解錠し、オープニングを始める。
  // BGM自体はオープニングが終わった瞬間に流し始める。
  const begin = () => {
    if (begun.current) return
    begun.current = true
    startBgmFromGesture()
    setStarted(true)
  }

  useLayoutEffect(() => {
    if (!started) return undefined
    const container = host.current
    const player = document.createElement('star-opening')
    const show = () => { notifyOpeningFinished(); setShowLogin(true) }
    const cleanup = () => player.remove()
    player.addEventListener('reveal', show, {once:true})
    player.addEventListener('complete', cleanup, {once:true})
    container.append(player)
    return () => {
      player.removeEventListener('reveal', show)
      player.removeEventListener('complete', cleanup)
      player.remove()
    }
  }, [started])

  if (!started) {
    return (
      <button
        type="button"
        className="entry-gate"
        onPointerDown={begin}
        onClick={begin}
        aria-label="タップして始める"
      >
        {/* 画面の縦横比で入口画像を切り替える。縦長はスマホ用、正方形〜4:3は中間用、横長は16:9用 */}
        <picture className="entry-picture">
          <source media="(min-aspect-ratio: 29/20)" srcSet={entryImageWide} />
          <source media="(min-aspect-ratio: 9/10)" srcSet={entryImageMid} />
          <img
            className="entry-image"
            src={entryImage}
            alt="星結びおみくじ。夕方の富士山と鳥居、朱色のおみくじ筒。タップして始める"
            draggable="false"
          />
        </picture>
      </button>
    )
  }

  return (
    <>
      <div
        ref={host}
        onPointerDownCapture={() => startBgmFromGesture()}
        onClickCapture={() => startBgmFromGesture()}
      />
      {showContent ? children : null}
    </>
  )
}

import {useLayoutEffect, useRef, useState} from 'react'
import './opening.js'
import {notifyOpeningFinished} from '../../utils/bgm.js'

// アプリを開いた最初にオープニングPVを流し、終わったら画面を表示する。
export default function OpeningGate({children}) {
  const host = useRef(null)
  const [showContent, setShowLogin] = useState(false)
  useLayoutEffect(() => {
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
  }, [])
  return <><div ref={host} />{showContent ? children : null}</>
}

import {useLayoutEffect, useRef, useState} from 'react'
import './opening.js'

// クライアント側のログインルートで既存のログイン画面を囲む。
export default function OpeningGate({children}) {
  const host = useRef(null)
  const [showLogin, setShowLogin] = useState(false)
  useLayoutEffect(() => {
    const container = host.current
    const player = document.createElement('star-opening')
    const show = () => setShowLogin(true)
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
  return <><div ref={host} />{showLogin ? children : null}</>
}

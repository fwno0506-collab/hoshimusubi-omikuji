import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { getAuthStatus } from '../api/auth.js'
import { drawFortune } from '../api/fortune.js'
import Header from '../components/Header.jsx'
import Stars from '../components/Stars.jsx'
import TarotCard from '../components/TarotCard.jsx'
import Lucky from '../components/Lucky.jsx'
import { COLOR_HEX } from '../utils/colors.js'
import OmikujiView from '../components/hoshimusubi/OmikujiView.jsx'
import { speakFortune } from '../utils/speech.js'

// 占いを引く画面（おみくじは星結びの見た目、タロットは従来のカード）
export default function DrawPage() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [fortuneType, setFortuneType] = useState('おみくじ')
  const [result, setResult] = useState(null)
  const [drawing, setDrawing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    async function checkLoginStatus() {
      try {
        const status = await getAuthStatus()
        if (!status.loggedIn) {
          navigate('/login')
        } else {
          setLoginId(status.loginId)
        }
      } catch {
        setErrorMessage('サーバーに接続できません。backend が起動しているか確認してください。')
      }
    }
    checkLoginStatus()
  }, [navigate])

  // 星結びの筒から呼ばれる抽選。結果はサーバーで決まって履歴に1件保存される。
  // 文字（運勢・一言・ラッキーアイテム・ラッキーカラー）は本体の結果をそのまま渡す。
  const handleOmikujiDraw = useCallback(async () => {
    try {
      const drawn = await drawFortune('おみくじ')
      setResult(drawn)
      return {
        rank: drawn.fortune,
        message: drawn.message,
        color: drawn.luckyColor,
        hex: COLOR_HEX[drawn.luckyColor] ?? '#ffd98a',
        item: drawn.luckyItem,
      }
    } catch (error) {
      if (error.status === 401) {
        navigate('/login')
      }
      throw error
    }
  }, [navigate])

  async function handleTarotDraw() {
    setErrorMessage('')
    setDrawing(true)
    setResult(null)
    try {
      const drawn = await drawFortune('タロット')
      setTimeout(() => {
        setResult(drawn)
        setDrawing(false)
      }, 1100)
    } catch (error) {
      setDrawing(false)
      if (error.status === 401) {
        navigate('/login')
      } else {
        setErrorMessage(`占いを引けませんでした（${error.status ?? '通信エラー'}）。`)
      }
    }
  }

  return (
    <div className="night-page">
      <Stars />
      <Header loginId={loginId} />
      <main className="night-inner">
        <h1>今日の運勢</h1>
        <p className="lead-small">心を静かにして、筒を押してね。</p>
        <div className="type-selector" role="tablist" aria-label="占いの種類">
          {['おみくじ', 'タロット'].map((type) => (
            <button
              key={type}
              type="button"
              className={fortuneType === type ? 'type-button selected' : 'type-button'}
              onClick={() => { setFortuneType(type); setResult(null) }}
            >
              {type === 'おみくじ' ? '🎋 おみくじ' : '🃏 タロット'}
            </button>
          ))}
        </div>

        {fortuneType === 'おみくじ' ? (
          <>
            <div className="hoshimusubi-wrap">
              <OmikujiView drawFortune={handleOmikujiDraw} />
            </div>
            {result?.fortuneType === 'おみくじ' && (
              <div className="button-row">
                <button type="button" className="sub-button" onClick={() => speakFortune(result)}>
                  🔊 声で読む
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <div className={`fortune-card ${drawing ? 'flipping' : ''} ${result ? 'opened' : ''}`}>
              {result ? (
                <>
                  <p className="fortune-date">{result.fortuneDate} ／ {result.fortuneType}</p>
                  <TarotCard name={result.fortune} position={result.cardPosition} />
                  <p className="fortune-message">{result.message}</p>
                  <Lucky item={result.luckyItem} color={result.luckyColor} />
                </>
              ) : (
                <>
                  <p className="fortune-mark">🌙</p>
                  <p>{drawing ? '星に聞いています…' : 'カードを1枚引いてね'}</p>
                </>
              )}
            </div>
            {errorMessage && <p className="error">{errorMessage}</p>}
            <div className="button-row">
              <button type="button" className="main-button" onClick={handleTarotDraw} disabled={drawing}>
                {result ? 'もう一度引く' : 'タロットを引く'}
              </button>
              {result && (
                <button type="button" className="sub-button" onClick={() => speakFortune(result)}>
                  🔊 声で読む
                </button>
              )}
            </div>
          </>
        )}
        <p className="lead-small">引いた結果は履歴に保存されます。</p>
      </main>
    </div>
  )
}

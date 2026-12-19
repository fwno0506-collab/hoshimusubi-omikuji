import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { getAuthStatus } from '../api/auth.js'
import { drawFortune } from '../api/fortune.js'
import Header from '../components/Header.jsx'
import Stars from '../components/Stars.jsx'
import TarotCard from '../components/TarotCard.jsx'
import Lucky from '../components/Lucky.jsx'
import { speakFortune } from '../utils/speech.js'

// 占いを引く画面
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

  async function handleDraw() {
    setErrorMessage('')
    setDrawing(true)
    setResult(null)
    try {
      const drawn = await drawFortune(fortuneType)
      // カードがめくれる感じを出すため、少し待ってから結果を見せる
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
        <p className="lead-small">心を静かにして、ボタンを押してね。</p>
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

        <div className={`fortune-card ${drawing ? 'flipping' : ''} ${result ? 'opened' : ''} ${result?.fortune === '大吉' ? 'daikichi' : ''}`}>
          {result?.fortune === '大吉' && (
            <div className="confetti" aria-hidden="true">
              {Array.from({ length: 36 }, (_, i) => (
                <span key={i} style={{ left: `${(i * 29) % 100}%`, animationDelay: `${(i % 12) * 0.14}s`, transform: `rotate(${(i * 47) % 360}deg)` }} />
              ))}
              <span className="light-ring" />
            </div>
          )}
          {drawing && fortuneType === 'おみくじ' && (
            <div className="omikuji-stage" aria-hidden="true">
              <div className="omikuji-cylinder">🎋</div>
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} className="flying-slip" style={{ left: `${18 + i * 11}%`, animationDelay: `${i * 0.09}s` }}>札</span>
              ))}
            </div>
          )}
          {result ? (
            <>
              <p className="fortune-date">{result.fortuneDate} ／ {result.fortuneType}</p>
              {result.fortuneType === 'タロット' ? (
                <TarotCard name={result.fortune} position={result.cardPosition} />
              ) : (
                <p className="fortune-level">{result.fortune}</p>
              )}
              <p className="fortune-message">{result.message}</p>
              <Lucky item={result.luckyItem} color={result.luckyColor} />
            </>
          ) : (
            <>
              <p className="fortune-mark">🌙</p>
              <p>{drawing ? '星に聞いています…' : fortuneType === 'タロット' ? 'カードを1枚引いてね' : 'まだ引いていません'}</p>
            </>
          )}
        </div>

        {errorMessage && <p className="error">{errorMessage}</p>}

        <div className="button-row">
          <button type="button" className="main-button" onClick={handleDraw} disabled={drawing}>
            {result ? 'もう一度引く' : fortuneType === 'タロット' ? 'タロットを引く' : 'おみくじを引く'}
          </button>
          {result && (
            <button type="button" className="sub-button" onClick={() => speakFortune(result)}>
              🔊 声で読む
            </button>
          )}
        </div>
        <p className="lead-small">引いた結果は履歴に保存されます。</p>
      </main>
    </div>
  )
}

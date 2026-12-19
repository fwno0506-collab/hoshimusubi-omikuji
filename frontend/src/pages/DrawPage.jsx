import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { getAuthStatus } from '../api/auth.js'
import { drawFortune, getFortune } from '../api/fortune.js'
import Header from '../components/Header.jsx'
import Stars from '../components/Stars.jsx'
import TarotCard from '../components/TarotCard.jsx'
import Lucky from '../components/Lucky.jsx'
import Icon from '../components/Icons.jsx'
import { COLOR_HEX } from '../utils/colors.js'
import OmikujiView from '../components/hoshimusubi/OmikujiView.jsx'
import { speakFortune } from '../utils/speech.js'
import {
  loadSoundOn,
  saveSoundOn,
  prepareSound,
  playKarakaraSound,
  playShuSound,
  playPaperSound,
  playDaikichiSound,
} from '../utils/sound.js'

// 占いを引く画面（おみくじは星結びの見た目、タロットは従来のカード）
export default function DrawPage() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [fortuneType, setFortuneType] = useState('おみくじ')
  const [result, setResult] = useState(null)
  const [drawing, setDrawing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [soundOn, setSoundOn] = useState(loadSoundOn)
  const shuTimer = useRef(null)
  const resultIdRef = useRef(null)

  // 画面を離れるときは、予約した「シュッ」の音を取り消す
  useEffect(() => () => clearTimeout(shuTimer.current), [])

  // 音のオン／オフを切り替えて保存する。オンにしたときは紙の音で確認できる。
  function handleSoundToggle() {
    const nextSoundOn = !soundOn
    setSoundOn(nextSoundOn)
    saveSoundOn(nextSoundOn)
    if (nextSoundOn) {
      playPaperSound()
    }
  }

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

  // 音声（mp3）は裏で作られるので、できあがるまで少し待って結果に付ける。
  // 「声で読む」は引いた直後のこの画面だけ（履歴では読まない）。
  const waitForVoice = useCallback(async (id) => {
    for (let i = 0; i < 30; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000))
      if (resultIdRef.current !== id) return
      try {
        const updated = await getFortune(id)
        if (updated.hasVoice) {
          if (resultIdRef.current === id) setResult(updated)
          return
        }
      } catch {
        return
      }
    }
  }, [])

  // 星結びの筒から呼ばれる抽選。結果はサーバーで決まって履歴に1件保存される。
  // 文字（運勢・一言・ラッキーアイテム・ラッキーカラー）は本体の結果をそのまま渡す。
  const handleOmikujiDraw = useCallback(async () => {
    try {
      const drawn = await drawFortune('おみくじ')
      resultIdRef.current = drawn.id
      setResult(drawn)
      waitForVoice(drawn.id)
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
  }, [navigate, waitForVoice])

  // 引き始めの音。筒のカラカラを鳴らし、札が飛び出す頃（約790ms）にシュッを予約する。
  // 動きがオフのときは札が飛ばないので、シュッは鳴らさない。
  const handleOmikujiDrawStart = useCallback((motionOn) => {
    playKarakaraSound()
    clearTimeout(shuTimer.current)
    if (motionOn) {
      shuTimer.current = setTimeout(playShuSound, 790)
    }
  }, [])

  // 結果カードが出たときの音。紙の音を鳴らし、大吉ならキラキラ音も鳴らす。
  // カードが出るタイミングそのものに合わせるので、サーバーが遅くてもずれない。
  const handleOmikujiShow = useCallback((data) => {
    playPaperSound()
    if (data.rank === '大吉') {
      playDaikichiSound()
    }
  }, [])

  // 抽選に失敗したら、予約したシュッを取り消す
  const handleOmikujiDrawError = useCallback(() => {
    clearTimeout(shuTimer.current)
  }, [])

  async function handleTarotDraw() {
    // タップの瞬間に音を起こしておく（カードが出るときの紙の音のため）
    prepareSound()
    setErrorMessage('')
    setDrawing(true)
    setResult(null)
    try {
      const drawn = await drawFortune('タロット')
      resultIdRef.current = drawn.id
      waitForVoice(drawn.id)
      setTimeout(() => {
        setResult(drawn)
        setDrawing(false)
        playPaperSound()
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
              <Icon name={type === 'おみくじ' ? 'omikuji' : 'card'} /> {type}
            </button>
          ))}
        </div>
        <div className="button-row sound-row">
          <button
            type="button"
            className="sub-button sound-button"
            aria-pressed={soundOn}
            onClick={handleSoundToggle}
          >
            <Icon name={soundOn ? 'speaker' : 'mute'} /> {soundOn ? '音オン' : '音オフ'}
          </button>
        </div>

        {fortuneType === 'おみくじ' ? (
          <>
            <div className="hoshimusubi-wrap">
              <OmikujiView
                drawFortune={handleOmikujiDraw}
                onDrawStart={handleOmikujiDrawStart}
                onShow={handleOmikujiShow}
                onDrawError={handleOmikujiDrawError}
              />
            </div>
            {result?.fortuneType === 'おみくじ' && (
              <div className="button-row">
                <button type="button" className="sub-button" onClick={() => speakFortune(result)}>
                  <Icon name="speaker" /> 声で読む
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
                  <p className="fortune-mark"><Icon name="moon" size={56} /></p>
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
                  <Icon name="speaker" /> 声で読む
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

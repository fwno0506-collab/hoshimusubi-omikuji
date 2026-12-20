import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getAuthStatus } from '../api/auth.js'
import { drawFortune, getFortune, prepareFortune } from '../api/fortune.js'
import Stars from '../components/Stars.jsx'
import TarotCard from '../components/TarotCard.jsx'
import Lucky from '../components/Lucky.jsx'
import Icon from '../components/Icons.jsx'
import { COLOR_HEX } from '../utils/colors.js'
import OmikujiView from '../components/hoshimusubi/OmikujiView.jsx'
import { speakFortune, prepareVoicePlayback, preloadVoice, stopVoicePlayback } from '../utils/speech.js'
import {
  loadSoundOn,
  saveSoundOn,
  prepareSound,
  playKarakaraSound,
  playShuSound,
  playPaperSound,
  playDaikichiSound,
} from '../utils/sound.js'
import { startBgm, stopBgm } from '../utils/bgm.js'

// 占いを引く画面（おみくじは星結びの見た目、タロットは従来のカード）
export default function DrawPage() {
  const navigate = useNavigate()
  const [fortuneType, setFortuneType] = useState('おみくじ')
  const [result, setResult] = useState(null)
  const [drawing, setDrawing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [soundOn, setSoundOn] = useState(loadSoundOn)
  const shuTimer = useRef(null)
  const resultIdRef = useRef(null)
  // 結果カードを自動で閉じるための予約と、声の状態（鳴っていない／再生中／終わった）
  const autoCloseTimer = useRef(null)
  const voiceStateRef = useRef('none')
  const omikujiRef = useRef(null)
  // 自動再生の判定に使う最新の設定と、すでに自動再生した結果のid
  const soundOnRef = useRef(soundOn)
  useEffect(() => {
    soundOnRef.current = soundOn
  }, [soundOn])
  const autoPlayedIdRef = useRef(null)
  // カードが表示された結果のidと、表示前にできあがった声（表示の瞬間に鳴らす）
  const cardShownIdRef = useRef(null)
  const pendingVoiceRef = useRef(null)

  // おみくじ画面の間だけページ自体を固定する（上下のスクロール／バウンス防止）。
  // 画面を離れたら外すので、履歴ページは通常どおりスクロールできる。
  useEffect(() => {
    document.documentElement.classList.add('fortune-locked')
    document.body.classList.add('fortune-locked')
    return () => {
      document.documentElement.classList.remove('fortune-locked')
      document.body.classList.remove('fortune-locked')
    }
  }, [])

  // 画面を離れるときは、予約した「シュッ」の音と再生中の声を取り消す
  useEffect(() => () => {
    clearTimeout(shuTimer.current)
    clearTimeout(autoCloseTimer.current)
    stopVoicePlayback()
  }, [])

  // 音のオン／オフを切り替えて保存する。オンにしたときは紙の音で確認できる。
  function handleSoundToggle() {
    const nextSoundOn = !soundOn
    setSoundOn(nextSoundOn)
    saveSoundOn(nextSoundOn)
    if (nextSoundOn) {
      playPaperSound()
      startBgm()
    } else {
      // 音をオフにしたら、再生中の声とBGMも止める
      stopVoicePlayback()
      stopBgm()
    }
  }

  useEffect(() => {
    async function checkLoginStatus() {
      try {
        const status = await getAuthStatus()
        if (!status.loggedIn) {
          navigate('/login')
        } else {
          // 次のおみくじと声mp3を先に用意してもらう（カードと声を合わせるため）
          prepareFortune().catch(() => {})
        }
      } catch {
        setErrorMessage('サーバーに接続できません。backend が起動しているか確認してください。')
      }
    }
    checkLoginStatus()
  }, [navigate])

  // 結果カードを閉じて筒の画面に戻る（履歴の保存はそのまま）。
  // 閉じたら声も止め、次に引ける状態に戻る。
  const handleOmikujiClose = useCallback(() => {
    clearTimeout(autoCloseTimer.current)
    resultIdRef.current = null
    cardShownIdRef.current = null
    pendingVoiceRef.current = null
    voiceStateRef.current = 'none'
    stopVoicePlayback()
    setResult(null)
  }, [])

  // 一定時間後に結果カードを自動で閉じる予約（声が終わって数秒後など）
  const scheduleAutoClose = useCallback((delay) => {
    clearTimeout(autoCloseTimer.current)
    autoCloseTimer.current = setTimeout(() => {
      omikujiRef.current?.closeResult?.()
    }, delay)
  }, [])

  // 声を再生し、始まったら自動で閉じる予約を取り消し、
  // 終わったら数秒後にカードを閉じて筒に戻る（おみくじだけ）。
  const playVoice = useCallback((drawn, auto) => {
    speakFortune(drawn, {
      auto,
      onStart: () => {
        if (resultIdRef.current !== drawn.id) return
        voiceStateRef.current = 'playing'
        clearTimeout(autoCloseTimer.current)
      },
      onEnd: () => {
        if (resultIdRef.current !== drawn.id) return
        voiceStateRef.current = 'ended'
        if (drawn.fortuneType === 'おみくじ') scheduleAutoClose(4000)
      },
    })
  }, [scheduleAutoClose])

  // 声の準備：DBのmp3ができあがるまで短い間隔で確認し、先読みしておく。
  // 鳴らすのはカードが表示された瞬間（表示前にできたら待って、表示後にできたらすぐ）。
  // 「声で読む」は引いた直後のこの画面だけ（履歴では読まない）。
  const waitForVoiceAndAutoPlay = useCallback(async (drawn) => {
    const id = drawn.id
    const ready = (updated) => {
      if (resultIdRef.current !== id) return
      pendingVoiceRef.current = updated
      setResult(updated)
      preloadVoice(updated)
      if (cardShownIdRef.current === id && soundOnRef.current && autoPlayedIdRef.current !== id) {
        autoPlayedIdRef.current = id
        playVoice(updated, true)
      }
    }
    if (drawn.hasVoice || drawn.voiceFailed) {
      ready(drawn)
      return
    }
    for (let i = 0; i < 400; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 150))
      if (resultIdRef.current !== id) return
      try {
        const updated = await getFortune(id)
        if (updated.hasVoice || updated.voiceFailed) {
          ready(updated)
          return
        }
      } catch {
        return
      }
    }
    ready(drawn)
  }, [playVoice])

  // カードが表示された瞬間に、準備できている声を鳴らす
  const playPendingVoiceOnShow = useCallback(() => {
    const id = resultIdRef.current
    cardShownIdRef.current = id
    const pending = pendingVoiceRef.current
    if (pending && pending.id === id && soundOnRef.current && autoPlayedIdRef.current !== id) {
      autoPlayedIdRef.current = id
      playVoice(pending, true)
    }
  }, [playVoice])

  // 星結びの筒から呼ばれる抽選。結果はサーバーで決まって履歴に1件保存される。
  // 文字（運勢・一言・ラッキーアイテム・ラッキーカラー）は本体の結果をそのまま渡す。
  const handleOmikujiDraw = useCallback(async () => {
    try {
      const drawn = await drawFortune('おみくじ')
      resultIdRef.current = drawn.id
      cardShownIdRef.current = null
      pendingVoiceRef.current = null
      voiceStateRef.current = 'none'
      clearTimeout(autoCloseTimer.current)
      setResult(drawn)
      waitForVoiceAndAutoPlay(drawn)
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
  }, [navigate, waitForVoiceAndAutoPlay])

  // 引き始めの音。筒のカラカラを鳴らし、札が飛び出す頃（約790ms）にシュッを予約する。
  // 動きがオフのときは札が飛ばないので、シュッは鳴らさない。
  const handleOmikujiDrawStart = useCallback((motionOn) => {
    // タップの瞬間に、効果音と声の自動再生を解錠しておく（iPhone対策）
    prepareSound()
    startBgm()
    stopVoicePlayback()
    prepareVoicePlayback()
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
    playPendingVoiceOnShow()
    if (data.rank === '大吉') {
      playDaikichiSound()
    }
    // 声が鳴らない場合（音オフ等）は、表示から一定時間で閉じて筒に戻る。
    // 声が再生中なら、終わって数秒後の予約（playVoice側）に任せる。
    if (voiceStateRef.current !== 'playing') {
      scheduleAutoClose(12000)
    }
  }, [scheduleAutoClose, playPendingVoiceOnShow])

  // 抽選に失敗したら、予約したシュッを取り消す
  const handleOmikujiDrawError = useCallback(() => {
    clearTimeout(shuTimer.current)
  }, [])

  async function handleTarotDraw() {
    // タップの瞬間に音を起こしておく（紙の音と、声の自動再生のため）
    prepareSound()
    startBgm()
    stopVoicePlayback()
    prepareVoicePlayback()
    setErrorMessage('')
    setDrawing(true)
    setResult(null)
    try {
      const drawn = await drawFortune('タロット')
      resultIdRef.current = drawn.id
      cardShownIdRef.current = null
      pendingVoiceRef.current = null
      voiceStateRef.current = 'none'
      clearTimeout(autoCloseTimer.current)
      waitForVoiceAndAutoPlay(drawn)
      setTimeout(() => {
        setResult(drawn)
        setDrawing(false)
        playPaperSound()
        playPendingVoiceOnShow()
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

  // トップ（占いを引く画面）は余白なしの全画面。履歴は別ページ（/history）。
  // 画面に触れたときは効果音の仕組みだけ起こし、BGMも鳴らし始める。
  // 再生中の声は止めない。BGMは画面を移っても切れない（止まるのは音オフのときだけ）。
  return (
    <div className="fortune-fullscreen" onPointerDown={() => { prepareSound(); startBgm() }}>
      {fortuneType === 'おみくじ' ? (
        <div className="hoshimusubi-wrap">
          <OmikujiView
            ref={omikujiRef}
            drawFortune={handleOmikujiDraw}
            onDrawStart={handleOmikujiDrawStart}
            onShow={handleOmikujiShow}
            onDrawError={handleOmikujiDrawError}
            onClose={handleOmikujiClose}
          />
        </div>
      ) : (
        <div className="tarot-fullscreen">
          <Stars />
          <main className="tarot-inner">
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
            </div>
          </main>
        </div>
      )}

      {/* 全画面の上に浮かぶ小さな操作だけ（履歴は別ページへ） */}
      <div className="fortune-overlay">
        <div className="type-selector overlay-selector" role="tablist" aria-label="占いの種類">
          {['おみくじ', 'タロット'].map((type) => (
            <button
              key={type}
              type="button"
              className={fortuneType === type ? 'type-button selected' : 'type-button'}
              onClick={() => { clearTimeout(autoCloseTimer.current); setFortuneType(type); setResult(null) }}
            >
              <Icon name={type === 'おみくじ' ? 'omikuji' : 'card'} /> {type}
            </button>
          ))}
        </div>
        <div className="overlay-actions">
          {result && (
            <button type="button" className="sub-button overlay-button" onClick={() => playVoice(result, false)}>
              <Icon name="speaker" /> 声で読む
            </button>
          )}
          <button
            type="button"
            className="sub-button overlay-button"
            aria-pressed={soundOn}
            onClick={handleSoundToggle}
          >
            <Icon name={soundOn ? 'speaker' : 'mute'} /> {soundOn ? '音オン' : '音オフ'}
          </button>
          <Link to="/history" className="sub-button overlay-button">
            <Icon name="history" /> 履歴
          </Link>
        </div>
      </div>
    </div>
  )
}

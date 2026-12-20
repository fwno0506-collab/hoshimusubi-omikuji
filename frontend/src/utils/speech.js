// 「声で読む」：DBに保存済みの音声（事前録音の部品をつないだmp3）があればそれを再生し、
// 無ければブラウザの読み上げ機能で読む。
// 引いた瞬間に自動再生できるよう、タップのタイミングで再生の仕組みを解錠しておく。
// 声が始まったらBGMをフェイドアウトし、終わったらフェイドインで戻す。
import { fadeBgmForVoice } from './bgm.js'

let voiceAudio = null
// 解錠（無音再生）の後処理が、あとから始まった本物の音声を止めないための目印
let unlockToken = 0
let currentVoiceId = null
let loadedVoiceId = null
let speechKeepAlive = null
// 声の開始・終了の合図が、古い再生のものと混ざらないための目印
let voiceCallbackToken = 0

// 無音の短い音（解錠用）
const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='

function getVoiceAudio() {
  if (!voiceAudio) {
    voiceAudio = new Audio()
    voiceAudio.preload = 'auto'
  }
  return voiceAudio
}

// 引くボタンをタップした瞬間に呼ぶ。
// iPhoneでは、タップと関係ないタイミングの自動再生が止められることがあるため、
// 無音を一瞬だけ再生して、同じ再生部品をあとでmp3再生に使い回せるようにする。
export function prepareVoicePlayback() {
  try {
    // すでに本物の音声が鳴っているときは、何も触らない（触ると切れる）
    if (voiceAudio && !voiceAudio.paused && !voiceAudio.ended) {
      return
    }
    const audio = getVoiceAudio()
    unlockToken += 1
    const token = unlockToken
    audio.muted = true
    audio.src = SILENT_WAV
    const played = audio.play()
    if (played) {
      played
        .then(() => {
          // 後処理が遅れて、本物の音声が始まったあとに届いたら触らない
          if (token !== unlockToken) return
          audio.pause()
          audio.currentTime = 0
          audio.muted = false
        })
        .catch(() => {
          if (token === unlockToken) audio.muted = false
        })
    } else {
      audio.muted = false
    }
  } catch {
    // 解錠できなくても占いは止めない（ボタンで再生できる）
  }
  // ブラウザ読み上げ側もタップのタイミングで起こしておく
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.resume()
    }
  } catch {
    // 読み上げが無くても占いは止めない
  }
}

// カードが出る前に、DBのmp3を先に読み込んでおく（表示の瞬間にすぐ鳴らすため）
export function preloadVoice(result) {
  if (!result.hasVoice || loadedVoiceId === result.id) return
  try {
    const audio = getVoiceAudio()
    if (!audio.paused && !audio.ended) return
    loadedVoiceId = result.id
    audio.muted = false
    audio.src = `/api/fortunes/${result.id}/voice`
    audio.load()
  } catch {
    // 先読みできなくても、再生時に読み込む
  }
}

// 再生中の音声・読み上げを止める（次を引いたとき・音をオフにしたときだけ呼ぶ。
// 画面に触れる／動かすだけでは呼ばないので、再生中の音声は切れない）
export function stopVoicePlayback() {
  unlockToken += 1
  voiceCallbackToken += 1
  currentVoiceId = null
  fadeBgmForVoice(false)
  if (speechKeepAlive) {
    clearInterval(speechKeepAlive)
    speechKeepAlive = null
  }
  try {
    if (voiceAudio) {
      voiceAudio.pause()
      voiceAudio.currentTime = 0
    }
  } catch {
    // 止められなくても占いは止めない
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

// 保存済みmp3をDBから読み込んで再生する。無ければブラウザ読み上げ。
// auto=true のときは自動再生用（失敗しても警告は出さない）。
// onStart / onEnd は声が始まった／終わった合図（結果カードを自動で閉じる判定に使う）。
export function speakFortune(result, { auto = false, onStart, onEnd } = {}) {
  voiceCallbackToken += 1
  const token = voiceCallbackToken
  let ended = false
  const notifyEnd = () => {
    if (ended || token !== voiceCallbackToken) return
    ended = true
    onEnd?.()
  }
  const notifyStart = () => {
    if (token === voiceCallbackToken) onStart?.()
  }
  if (result.hasVoice) {
    const audio = getVoiceAudio()
    // 同じ結果の音声がすでに鳴っていたら、触らずにそのまま続ける
    if (currentVoiceId === result.id && !audio.paused && !audio.ended) {
      notifyStart()
      audio.onended = () => {
        if (currentVoiceId === result.id) fadeBgmForVoice(false)
        notifyEnd()
      }
      return
    }
    unlockToken += 1
    currentVoiceId = result.id
    fadeBgmForVoice(true)
    audio.onplaying = notifyStart
    audio.onended = () => {
      if (currentVoiceId === result.id) fadeBgmForVoice(false)
      notifyEnd()
    }
    audio.onerror = () => {
      if (currentVoiceId === result.id) fadeBgmForVoice(false)
      notifyEnd()
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    audio.pause()
    audio.muted = false
    // DBのvoice_mp3を返すAPIから、そのまま読み込んで再生する。
    // 先読み済みのときは読み込み直さない（カード表示の瞬間にすぐ鳴る）。
    if (loadedVoiceId !== result.id) {
      loadedVoiceId = result.id
      audio.src = `/api/fortunes/${result.id}/voice`
    }
    audio.currentTime = 0
    audio.play().catch(() => {
      if (currentVoiceId === result.id) currentVoiceId = null
      speakWithBrowser(result, auto, notifyStart, notifyEnd)
    })
    return
  }
  speakWithBrowser(result, auto, notifyStart, notifyEnd)
}

// 運勢の読み方。表示は漢字のまま、読み上げだけ自然な読みにする（末吉は「すえきち」）
const FORTUNE_READINGS = {
  大吉: 'だいきち',
  吉: 'きち',
  中吉: 'ちゅうきち',
  小吉: 'しょうきち',
  末吉: 'すえきち',
  凶: 'きょう',
}

function speakWithBrowser(result, auto = false, onStart, onEnd) {
  if (!('speechSynthesis' in window)) {
    if (!auto) {
      alert('このブラウザは読み上げに対応していません。')
    }
    onEnd?.()
    return
  }
  window.speechSynthesis.cancel()
  fadeBgmForVoice(true)
  const head = result.fortuneType && result.fortuneType !== 'おみくじ'
    ? `${result.fortuneType}は、${result.fortune}${result.cardPosition ? `の${result.cardPosition}` : ''}です。`
    : `今日の運勢は、${FORTUNE_READINGS[result.fortune] ?? result.fortune}です。`
  const text = `${head}${result.message}ラッキーアイテムは${result.luckyItem}、ラッキーカラーは${result.luckyColor}です。`
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ja-JP'
  utterance.rate = 0.95
  utterance.pitch = 1.15
  // 読み上げが途中で止まってしまう端末向けに、終わるまで短く起こし続ける
  if (speechKeepAlive) clearInterval(speechKeepAlive)
  speechKeepAlive = setInterval(() => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.resume()
    } else if (!window.speechSynthesis.speaking) {
      clearInterval(speechKeepAlive)
      speechKeepAlive = null
    }
  }, 5000)
  utterance.onstart = () => onStart?.()
  utterance.onend = utterance.onerror = () => {
    fadeBgmForVoice(false)
    onEnd?.()
    if (speechKeepAlive) {
      clearInterval(speechKeepAlive)
      speechKeepAlive = null
    }
  }
  window.speechSynthesis.speak(utterance)
}

// BGM（自作曲「Sacred Divination」）を小さな音量でループ再生する道具。
// 開いたらすぐ再生を試みる。ブラウザの自動再生制限で止められた場合は、
// 最初のタップ（オープニングのスキップ等を含む）で即開始する。
// 音の設定（オン／オフ）は効果音と同じものを使う。
// 占いの声が始まったらBGMを滑らかにフェイドアウトし、
// 声が終わったらフェイドインで元の音量に戻す。
import { loadSoundOn } from './sound.js'

const BGM_URL = new URL('../assets/bgm-sacred-divination.mp3', import.meta.url).href
// 通常の音量。声の間はフェイドアウトして元の3割まで下げる
// （声は聞き取りやすく、BGMがうっすら残る形）
const NORMAL_VOLUME = 0.16
const VOICE_VOLUME = NORMAL_VOLUME * 0.3
// フェイドにかける時間（ミリ秒）。急に変わらないよう、ゆっくり滑らかに変える
const FADE_OUT_MS = 1400
const FADE_IN_MS = 1800
const START_FADE_IN_MS = 900

let bgmAudio = null
let voicePlaying = false
let fadeFrame = null

function getBgmAudio() {
  if (!bgmAudio) {
    bgmAudio = new Audio(BGM_URL)
    bgmAudio.loop = true
    bgmAudio.preload = 'auto'
    bgmAudio.volume = NORMAL_VOLUME
  }
  return bgmAudio
}

function cancelFade() {
  if (fadeFrame !== null) {
    cancelAnimationFrame(fadeFrame)
    fadeFrame = null
  }
}

// 音量を、時間をかけて滑らかに target まで変える（フェイドアウト／フェイドイン）。
// 途中で別のフェイドが始まったら、前のフェイドは止めて今の音量から続ける。
function fadeVolumeTo(target, durationMs) {
  const audio = getBgmAudio()
  cancelFade()
  const startVolume = audio.volume
  if (startVolume === target) {
    return
  }
  const startTime = performance.now()
  const step = (now) => {
    // 0から1までの進み具合
    const progress = Math.min((now - startTime) / durationMs, 1)
    // 最初と最後がゆっくりになる滑らかな変化（コサインのカーブ）
    const eased = (1 - Math.cos(progress * Math.PI)) / 2
    audio.volume = startVolume + (target - startVolume) * eased
    if (progress < 1) {
      fadeFrame = requestAnimationFrame(step)
    } else {
      audio.volume = target
      fadeFrame = null
    }
  }
  fadeFrame = requestAnimationFrame(step)
}

// BGMを鳴らし始める。音がオフなら何もしない。
// タップのタイミングで呼ぶと、自動再生制限に止められにくい。
// すでに鳴っていたら何もしないので、画面を移っても切れない。
// 鳴り始めも急にならないよう、無音からフェイドインする。
export function startBgm() {
  if (!loadSoundOn()) {
    return Promise.resolve(false)
  }
  try {
    const audio = getBgmAudio()
    if (!audio.paused) {
      return Promise.resolve(true)
    }
    audio.volume = 0
    return audio.play()
      .then(() => {
        // 声が鳴っている間は元の3割まで。そうでなければ通常の音量までフェイドインする
        fadeVolumeTo(voicePlaying ? VOICE_VOLUME : NORMAL_VOLUME, START_FADE_IN_MS)
        return true
      })
      .catch(() => {
        // 自動再生が止められても占いは止めない（次のタップでまた試す）
        return false
      })
  } catch {
    // BGMで失敗しても占いは止めない
    return Promise.resolve(false)
  }
}

let bgmInitialized = false

// アプリを開いたらすぐ呼ぶ。曲を先読みして即再生を試み、
// 自動再生が止められたら最初のタップ／キー入力で即開始する。
export function initBgm() {
  if (bgmInitialized) {
    return
  }
  bgmInitialized = true
  try {
    // 先に読み込んでおくと、鳴り始めの遅れがなくなる
    getBgmAudio().load()
  } catch {
    // 先読みできなくても占いは止めない
  }
  startBgm()
  const startOnFirstTouch = () => {
    startBgm().then((started) => {
      if (started) {
        window.removeEventListener('pointerdown', startOnFirstTouch, true)
        window.removeEventListener('touchstart', startOnFirstTouch, true)
        window.removeEventListener('keydown', startOnFirstTouch, true)
      }
    })
  }
  // capture で受けると、オープニングのスキップ等のタップでも拾える
  window.addEventListener('pointerdown', startOnFirstTouch, true)
  window.addEventListener('touchstart', startOnFirstTouch, true)
  window.addEventListener('keydown', startOnFirstTouch, true)
}

// BGMを止める（音をオフにしたときだけ呼ぶ）
export function stopBgm() {
  try {
    cancelFade()
    if (bgmAudio) {
      bgmAudio.pause()
    }
  } catch {
    // 止められなくても占いは止めない
  }
}

// 占いの声が始まったらBGMをフェイドアウトし、終わったらフェイドインで戻す。
export function fadeBgmForVoice(nextVoicePlaying) {
  voicePlaying = nextVoicePlaying
  if (!bgmAudio || bgmAudio.paused) {
    return
  }
  if (voicePlaying) {
    fadeVolumeTo(VOICE_VOLUME, FADE_OUT_MS)
  } else {
    fadeVolumeTo(NORMAL_VOLUME, FADE_IN_MS)
  }
}

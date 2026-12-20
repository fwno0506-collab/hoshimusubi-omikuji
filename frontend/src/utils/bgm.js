// BGM（自作曲「Sacred Divination」）を小さな音量でループ再生する道具。
// オープニングPVが終わった瞬間に、通常音量で即流れ始める（開始時の
// フェイドインはしない）。ブラウザの自動再生制限に止められないよう、
// オープニング中のタップ／キー入力では無音で解錠だけしておく。
// 音の設定（オン／オフ）は効果音と同じものを使う。
// 占いの声が始まったらBGMを滑らかにフェイドアウトし、
// 声が終わったらフェイドインで元の音量に戻す。
import { loadSoundOn } from './sound.js'

const BGM_URL = new URL('../assets/bgm-sacred-divination.mp3', import.meta.url).href
// 通常の音量。声の間はフェイドアウトして元の3割まで下げる
// （声は聞き取りやすく、BGMがうっすら残る形）
const NORMAL_VOLUME = 0.16
const VOICE_VOLUME = NORMAL_VOLUME * 0.3
// 曲自体の冒頭約12秒は静かな導入部（実測で平均-25dB前後、12秒から-15dB前後）で、
// そのまま流すとフェイドインのように聞こえる。音がはっきり入る12秒地点から再生し、
// ループで戻るときも同じ地点から流す。
const START_OFFSET_SECONDS = 12
// 声の間のフェイドにかける時間（ミリ秒）。急に変わらないよう、ゆっくり滑らかに変える
const FADE_OUT_MS = 1400
const FADE_IN_MS = 1800

let bgmAudio = null
let voicePlaying = false
let fadeFrame = null
// オープニングPVが終わるまではBGMを鳴らさない
let openingFinished = false
// オープニング中のタップで無音解錠している最中の約束（Promise）
let unlockPromise = null

function getBgmAudio() {
  if (!bgmAudio) {
    bgmAudio = new Audio(BGM_URL)
    // ループは手動（終わったら静かな導入部を飛ばして12秒地点へ戻る）
    bgmAudio.loop = false
    bgmAudio.preload = 'auto'
    bgmAudio.volume = NORMAL_VOLUME
    bgmAudio.addEventListener('ended', () => {
      bgmAudio.currentTime = START_OFFSET_SECONDS
      if (loadSoundOn()) {
        bgmAudio.play().catch(() => {})
      }
    })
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
// 開始時のフェイドインはせず、通常音量（声の間は3割）で即鳴らす。
// すでに鳴っていたら何もしないので、画面を移っても切れない。
export function startBgm() {
  if (!loadSoundOn()) {
    return Promise.resolve(false)
  }
  try {
    const audio = getBgmAudio()
    if (!audio.paused && !audio.muted) {
      return Promise.resolve(true)
    }
    if (unlockPromise) {
      // 無音解錠が終わり次第、解錠側が鳴らし始める
      return unlockPromise
    }
    cancelFade()
    audio.muted = false
    audio.volume = voicePlaying ? VOICE_VOLUME : NORMAL_VOLUME
    if (audio.currentTime < START_OFFSET_SECONDS) {
      audio.currentTime = START_OFFSET_SECONDS
    }
    return audio.play()
      .then(() => true)
      .catch(() => {
        // 自動再生が止められても占いは止めない（次のタップでまた試す）
        return false
      })
  } catch {
    // BGMで失敗しても占いは止めない
    return Promise.resolve(false)
  }
}

// オープニング中のタップ／キー入力で、無音のまま一度だけ再生して
// ブラウザの自動再生制限を解錠しておく。音は出さず、曲の頭に戻す。
// 解錠が終わる前にオープニングが終わっていたら、そのまま鳴らし始める。
function unlockBgm() {
  if (!loadSoundOn()) {
    return Promise.resolve(false)
  }
  try {
    const audio = getBgmAudio()
    if (!audio.paused) {
      return Promise.resolve(true)
    }
    if (unlockPromise) {
      return unlockPromise
    }
    audio.muted = true
    audio.volume = voicePlaying ? VOICE_VOLUME : NORMAL_VOLUME
    unlockPromise = audio.play()
      .then(() => {
        audio.pause()
        audio.currentTime = START_OFFSET_SECONDS
        audio.muted = false
        unlockPromise = null
        if (openingFinished) {
          return startBgm()
        }
        return true
      })
      .catch(() => {
        audio.muted = false
        unlockPromise = null
        return false
      })
    return unlockPromise
  } catch {
    return Promise.resolve(false)
  }
}

// オープニングPVが終わった（スキップ含む）瞬間に呼ぶ。
// BGMを通常音量で即流れ始める。
export function notifyOpeningFinished() {
  openingFinished = true
  return startBgm()
}

let bgmInitialized = false

// アプリを開いたらすぐ呼ぶ。曲を先読みしておき、最初のタップ／キー入力で
// 解錠する（オープニング中は無音解錠だけ、終わった後は即開始）。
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
  const onFirstTouch = () => {
    const attempt = openingFinished ? startBgm() : unlockBgm()
    attempt.then((done) => {
      if (done) {
        window.removeEventListener('pointerdown', onFirstTouch, true)
        window.removeEventListener('touchstart', onFirstTouch, true)
        window.removeEventListener('keydown', onFirstTouch, true)
      }
    })
  }
  // capture で受けると、オープニングのスキップ等のタップでも拾える
  window.addEventListener('pointerdown', onFirstTouch, true)
  window.addEventListener('touchstart', onFirstTouch, true)
  window.addEventListener('keydown', onFirstTouch, true)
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

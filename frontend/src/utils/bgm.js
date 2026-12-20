// BGM（自作曲「Sacred Divination」）を小さな音量でループ再生する道具。
// オープニングPVが終わった瞬間に、通常音量で即流れ始める（開始時の
// フェイドインはしない）。ブラウザの自動再生制限に止められないよう、
// オープニング中のタップ／キー入力では無音のまま再生を始めておき、
// オープニングが終わった瞬間に音を出す（再生し直さないので確実に鳴る）。
// タップなしでオープニングが終わって自動再生に止められた場合は、
// 次のタップ／キー入力で即開始する（鳴るまで何度でも試す）。
// 音の設定（オン／オフ）は効果音と同じものを使う。
// 占いの声が始まったらBGMを滑らかにフェイドアウトし、
// 声が終わったらフェイドインで元の音量に戻す。
import { loadSoundOn } from './sound.js'

// 曲ファイル自体が、静かな導入部（冒頭約12秒）を切り取って
// 音がはっきり入る地点から始まる形になっている。
// 再生直前に再生位置を飛ばすと、ブラウザによっては再生が始まらないため、
// 位置の調整はせず先頭からそのまま流す。
const BGM_URL = new URL('../assets/bgm-sacred-divination.mp3', import.meta.url).href
// 通常の音量。声の間はフェイドアウトして元の3割まで下げる
// （声は聞き取りやすく、BGMがうっすら残る形）
const NORMAL_VOLUME = 0.16
const VOICE_VOLUME = NORMAL_VOLUME * 0.3
// 声の間のフェイドにかける時間（ミリ秒）。急に変わらないよう、ゆっくり滑らかに変える
const FADE_OUT_MS = 1400
const FADE_IN_MS = 1800

let bgmAudio = null
let voicePlaying = false
let fadeFrame = null
// オープニングPVが終わるまではBGMの音を出さない
let openingFinished = false
// 再生開始を試している最中の約束（Promise）。二重に呼ばないためのもの
let playPromise = null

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

// BGMが音を出して鳴っているか
function isBgmAudible() {
  return Boolean(bgmAudio) && !bgmAudio.paused && !bgmAudio.muted
}

// 再生を始める共通の処理。muted=true のときは無音のまま流しておく
// （オープニング中の解錠用）。成功したら true、止められたら false。
function playBgm(muted) {
  if (!loadSoundOn()) {
    return Promise.resolve(false)
  }
  try {
    const audio = getBgmAudio()
    if (!audio.paused) {
      // すでに流れている。音を出す／出さないだけ切り替える
      audio.muted = muted
      if (!muted) {
        cancelFade()
        audio.volume = voicePlaying ? VOICE_VOLUME : NORMAL_VOLUME
      }
      return Promise.resolve(true)
    }
    if (playPromise) {
      return playPromise
    }
    cancelFade()
    audio.muted = muted
    audio.volume = voicePlaying ? VOICE_VOLUME : NORMAL_VOLUME
    playPromise = audio.play()
      .then(() => {
        playPromise = null
        // 再生が始まるまでにオープニングが終わっていたら、すぐ音を出す
        if (openingFinished && audio.muted) {
          audio.muted = false
          audio.volume = voicePlaying ? VOICE_VOLUME : NORMAL_VOLUME
        }
        return true
      })
      .catch(() => {
        // 自動再生が止められても占いは止めない（次のタップでまた試す）
        playPromise = null
        return false
      })
    return playPromise
  } catch {
    // BGMで失敗しても占いは止めない
    playPromise = null
    return Promise.resolve(false)
  }
}

// BGMを音を出して鳴らし始める。音がオフなら何もしない。
// 開始時のフェイドインはせず、通常音量（声の間は3割）で即鳴らす。
// すでに鳴っていたら何もしないので、画面を移っても切れない。
export function startBgm() {
  return playBgm(false)
}

// オープニング中のタップ／キー入力で、無音のまま再生を始めておく。
// オープニングが終わった瞬間に音を出すだけなので、確実にすぐ鳴る。
function unlockBgm() {
  return playBgm(true)
}

// オープニングPVが終わった（スキップ含む）瞬間に呼ぶ。
// 無音で流しておいたBGMの音を出し、通常音量で即流れ始める。
// まだ再生が始まっていなければ、ここで再生を試みる
// （止められたら次のタップで開始する）。
export function notifyOpeningFinished() {
  openingFinished = true
  return startBgm()
}

let bgmInitialized = false

// アプリを開いたらすぐ呼ぶ。曲を先読みしておき、タップ／キー入力のたびに
// 解錠／開始を試す。BGMが音を出して鳴り始めたら、見張りをやめる。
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
  const onTouch = () => {
    if (isBgmAudible()) {
      removeListeners()
      return
    }
    const attempt = openingFinished ? startBgm() : unlockBgm()
    attempt.then(() => {
      // 音を出して鳴り始めたときだけ見張りをやめる。
      // 無音解錠だけのときや止められたときは、次のタップでもう一度試す。
      if (isBgmAudible()) {
        removeListeners()
      }
    })
  }
  const removeListeners = () => {
    window.removeEventListener('pointerdown', onTouch, true)
    window.removeEventListener('touchstart', onTouch, true)
    window.removeEventListener('keydown', onTouch, true)
  }
  // capture で受けると、オープニングのスキップ等のタップでも拾える
  window.addEventListener('pointerdown', onTouch, true)
  window.addEventListener('touchstart', onTouch, true)
  window.addEventListener('keydown', onTouch, true)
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

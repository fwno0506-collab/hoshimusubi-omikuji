// BGM（自作曲「Sacred Divination」）を小さな音量でループ再生する道具。
// ブラウザの自動再生制限でクリックなしに音は出せないため、
// 開いた最初の入口「タップして始める」のクリック判定は音の解錠だけに使い、
// オープニングPVの間は流さない。解錠のための消音再生では曲が進んでしまうため、
// PVが終わった瞬間（スキップ含む）に曲を頭（0秒）へ戻し、
// 通常音量で即開始する（開始時のフェイドインはしない）。
// 音の設定（オン／オフ）は効果音と同じものを使う。
// 占いの声が始まったらBGMを滑らかにフェイドアウトし、
// 声が終わったらフェイドインで元の音量に戻す。
import { loadSoundOn } from './sound.js'

// 曲ファイル自体が、静かな導入部（冒頭約12秒）を切り取って
// 音がはっきり入る地点から始まる形になっている。
// 再生直前に再生位置を飛ばすと、ブラウザによっては再生が始まらないため、
// 位置の調整はせず先頭からそのまま流す。
const BGM_URL = new URL('../assets/bgm-sacred-divination.mp3', import.meta.url).href
// 通常の音量。Space版で本人が「ちょうどいい」と確認した音量に合わせる
// （0.16ではテレビのスピーカー等で小さく、鳴っていることに気づけないことがあった）。
// 声の間はフェイドアウトして元の3割まで下げる
// （声は聞き取りやすく、BGMがうっすら残る形）
const NORMAL_VOLUME = 0.3
const VOICE_VOLUME = NORMAL_VOLUME * 0.3
// 声の間のフェイドにかける時間（ミリ秒）。急に変わらないよう、ゆっくり滑らかに変える
const FADE_OUT_MS = 1400
const FADE_IN_MS = 1800

let bgmAudio = null
let voicePlaying = false
// オープニングPVが終わるまではBGMを音を出して流さない。
// 入口のクリックでは消音のまま再生を始めて解錠だけしておく。
let openingFinished = false
let fadeFrame = null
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
  return Boolean(bgmAudio) && !bgmAudio.paused && !bgmAudio.muted && bgmAudio.volume > 0
}

// 入口／オープニング中の操作で呼ぶ解錠。消音のまま再生を始めておき、
// オープニングが終わった瞬間に先頭から音を出せるようにする。
// オープニングの間は音を出さない。
function unlockBgm() {
  if (!loadSoundOn()) {
    return Promise.resolve(false)
  }
  try {
    const audio = getBgmAudio()
    audio.muted = true
    audio.volume = NORMAL_VOLUME
    if (!audio.paused) {
      return Promise.resolve(true)
    }
    return audio.play().then(() => true).catch(() => false)
  } catch {
    return Promise.resolve(false)
  }
}

// オープニングが終わった瞬間に、曲を頭（0秒）へ戻して音を出す。
// 解錠のための消音再生ではオープニングの間に曲が進んでしまうため、
// そのまま消音を外すと途中から聞こえてしまう。
// 先頭へ戻るのが終わってから消音を外し、途中の音が一瞬でも出ないようにする。
function restartBgmFromHead(audio) {
  cancelFade()
  audio.volume = voicePlaying ? VOICE_VOLUME : NORMAL_VOLUME
  if (audio.paused) {
    // 止まっている場合は、先頭へ戻してから再生を始める
    try { audio.currentTime = 0 } catch { /* 先頭に戻せなくても再生は試す */ }
    audio.muted = false
    return audio.play().then(() => true).catch(() => false)
  }
  // 消音のまま再生中。先頭へ戻り終わってから消音を外す。
  // 戻るのが遅いブラウザでも止まらないよう、少し待ったらそのまま音を出す。
  audio.muted = true
  return new Promise((resolve) => {
    let done = false
    const unmute = () => {
      if (done) return
      done = true
      audio.removeEventListener('seeked', unmute)
      audio.muted = false
      resolve(true)
    }
    audio.addEventListener('seeked', unmute)
    try {
      audio.currentTime = 0
    } catch {
      unmute()
      return
    }
    setTimeout(unmute, 300)
  })
}

// 再生を始める共通の処理。成功したら true、止められたら false。
// force=true（入口のクリックなど、操作の瞬間）のときは、
// 前の再生試行がまだ終わっていなくても、それを再利用せず
// その場で新しく再生を呼ぶ。古い試行は自動再生制限で止められるため、
// 再利用するとタップしても鳴らないことがある。
// restartFromHead=true（オープニング終了の瞬間）のときは、
// 解錠用の消音再生で進んだ分を頭（0秒）へ戻してから音を出す。
function playBgm(force = false, restartFromHead = false) {
  if (!openingFinished) {
    // オープニングが終わるまでは音を出さない。操作の瞬間だけ解錠する
    return force ? unlockBgm() : Promise.resolve(false)
  }
  if (!loadSoundOn()) {
    return Promise.resolve(false)
  }
  try {
    const audio = getBgmAudio()
    if (restartFromHead) {
      return restartBgmFromHead(audio)
    }
    audio.muted = false
    if (!audio.paused) {
      // すでに流れている。音量だけ通常（声の間は3割）にそろえる
      cancelFade()
      audio.volume = voicePlaying ? VOICE_VOLUME : NORMAL_VOLUME
      return Promise.resolve(true)
    }
    if (playPromise && !force) {
      return playPromise
    }
    cancelFade()
    audio.volume = voicePlaying ? VOICE_VOLUME : NORMAL_VOLUME
    const attempt = audio.play()
      .then(() => {
        if (playPromise === attempt) {
          playPromise = null
        }
        return true
      })
      .catch(() => {
        // 自動再生が止められても占いは止めない（次のタップでまた試す）
        if (playPromise === attempt) {
          playPromise = null
        }
        return false
      })
    playPromise = attempt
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
  return playBgm()
}

// タップ／クリックの瞬間に呼ぶ。オープニングが終わるまでは解錠だけし、
// 終わった後はその操作の効いているうちに新しく再生を始める。
export function startBgmFromGesture() {
  return playBgm(true)
}

// オープニングPVが終わった（スキップ含む）瞬間に呼ぶ。
// 解錠用の消音再生で進んだ分を頭（0秒）へ戻し、
// ここで初めてBGMを通常音量で即流し始める（フェイドインはしない）。
export function notifyOpeningFinished() {
  const firstFinish = !openingFinished
  openingFinished = true
  // 2回目以降に呼ばれても、流れている曲を頭へ戻さない
  return playBgm(true, firstFinish)
}

let bgmInitialized = false

// アプリを開いたらすぐ呼ぶ。入口「タップして始める」のクリック判定は
// 解錠だけに使い、BGMはオープニングが終わった瞬間に開始する。
// ここでは念のため、タップ／クリック／キー入力で解錠・開始できるよう
// 見張りだけ用意する。
// BGMが音を出して鳴り始めたら、見張りをやめる。
export function initBgm() {
  if (bgmInitialized) {
    return
  }
  bgmInitialized = true
  const onTouch = () => {
    if (isBgmAudible()) {
      removeListeners()
      return
    }
    // 操作の効いているこの瞬間に、新しく再生を呼ぶ。
    // 前の再生試行を再利用しないことが大事
    // （古い試行は自動再生制限で止められ、タップしても鳴らない）。
    startBgmFromGesture().then(() => {
      // 音を出して鳴り始めたときだけ見張りをやめる。
      // 止められたときは、次のタップでもう一度試す。
      if (isBgmAudible()) {
        removeListeners()
      }
    })
  }
  const removeListeners = () => {
    window.removeEventListener('pointerdown', onTouch, true)
    window.removeEventListener('touchstart', onTouch, true)
    window.removeEventListener('touchend', onTouch, true)
    window.removeEventListener('mousedown', onTouch, true)
    window.removeEventListener('mouseup', onTouch, true)
    window.removeEventListener('click', onTouch, true)
    window.removeEventListener('keydown', onTouch, true)
  }
  // capture で画面全体を受けると、オープニング（全画面の重なり）の
  // どこをタップしても、スキップや音声オンボタンでも拾える。
  // ブラウザによって操作として認めるタイミングが違う（Safariは
  // pointerdownだけでは音を出せないことがある）ため、押す・離す・
  // クリック・キーの全部で試す。オープニングPVの消音は映像だけの
  // もので、BGMには影響しない。
  window.addEventListener('pointerdown', onTouch, true)
  window.addEventListener('touchstart', onTouch, true)
  window.addEventListener('touchend', onTouch, true)
  window.addEventListener('mousedown', onTouch, true)
  window.addEventListener('mouseup', onTouch, true)
  window.addEventListener('click', onTouch, true)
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

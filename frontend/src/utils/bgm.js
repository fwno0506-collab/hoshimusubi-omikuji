// BGM（自作曲「Sacred Divination」）を小さな音量でループ再生する道具。
// ブラウザの自動再生制限があるので、最初のタップで鳴り始める形にする。
// 音の設定（オン／オフ）は効果音と同じものを使う。
import { loadSoundOn } from './sound.js'

const BGM_URL = new URL('../assets/bgm-sacred-divination.mp3', import.meta.url).href
// 通常の音量と、読み上げ中に下げる音量（声が聞き取りにくくならないように）
const NORMAL_VOLUME = 0.16
const DUCKED_VOLUME = 0.04

let bgmAudio = null
let ducked = false
let fadeTimer = null

function getBgmAudio() {
  if (!bgmAudio) {
    bgmAudio = new Audio(BGM_URL)
    bgmAudio.loop = true
    bgmAudio.preload = 'auto'
    bgmAudio.volume = NORMAL_VOLUME
  }
  return bgmAudio
}

// 音量を少しずつ変える（急に変わると耳障りなので）
function fadeVolumeTo(target) {
  const audio = getBgmAudio()
  if (fadeTimer) {
    clearInterval(fadeTimer)
    fadeTimer = null
  }
  fadeTimer = setInterval(() => {
    const diff = target - audio.volume
    if (Math.abs(diff) < 0.01) {
      audio.volume = target
      clearInterval(fadeTimer)
      fadeTimer = null
      return
    }
    audio.volume += diff * 0.25
  }, 60)
}

// BGMを鳴らし始める。音がオフなら何もしない。
// タップのタイミングで呼ぶと、自動再生制限に止められにくい。
// すでに鳴っていたら何もしないので、画面を移っても切れない。
export function startBgm() {
  if (!loadSoundOn()) {
    return
  }
  try {
    const audio = getBgmAudio()
    if (!audio.paused) {
      return
    }
    audio.volume = ducked ? DUCKED_VOLUME : NORMAL_VOLUME
    audio.play().catch(() => {
      // 自動再生が止められても占いは止めない（次のタップでまた試す）
    })
  } catch {
    // BGMで失敗しても占いは止めない
  }
}

// BGMを止める（音をオフにしたときだけ呼ぶ）
export function stopBgm() {
  try {
    if (bgmAudio) {
      bgmAudio.pause()
    }
  } catch {
    // 止められなくても占いは止めない
  }
}

// 読み上げ中はBGMを少し下げる（ダッキング）。終わったら戻す。
export function setBgmDucked(nextDucked) {
  ducked = nextDucked
  if (!bgmAudio || bgmAudio.paused) {
    return
  }
  fadeVolumeTo(ducked ? DUCKED_VOLUME : NORMAL_VOLUME)
}

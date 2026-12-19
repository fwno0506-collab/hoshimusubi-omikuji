// 効果音をブラウザの中で作る小さな道具（外部の音源ファイルは使わない）
// 音は Web Audio というブラウザ標準の仕組みで、その場で合成します。

const STORAGE_KEY = 'uranai-sound'

// 音の設定を読み込む（保存がなければ「オン」）
export function loadSoundOn() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

// 音の設定を保存する（次に開いたときも同じ設定になる）
export function saveSoundOn(soundOn) {
  try {
    localStorage.setItem(STORAGE_KEY, soundOn ? 'on' : 'off')
  } catch {
    // 保存できなくても占い自体は止めない
  }
}

let audioContext = null

// 音を出す準備をする。音がオフなら何もしない。
// iPhone では、タップした瞬間に呼ばないと音が止まったままになる。
function getAudioContext() {
  if (!loadSoundOn()) {
    return null
  }
  try {
    if (!audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (!AudioContextClass) {
        return null
      }
      audioContext = new AudioContextClass()
    }
    if (audioContext.state !== 'running') {
      // iPhoneでは画面を動かした拍子に 'interrupted' になることがある
      audioContext.resume()
    }
    return audioContext
  } catch {
    return null
  }
}

// タップのタイミングで先に音を起こしておく（あとで鳴らす音のため）
export function prepareSound() {
  getAudioContext()
}

// ノイズ（ザーという音の材料）を短く作る。紙や筒の音の元になる。
function makeNoise(context, seconds) {
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * seconds), context.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1
  }
  const source = context.createBufferSource()
  source.buffer = buffer
  return source
}

// ノイズを1回鳴らす共通の処理。
// from から to へ音の高さを変え、volume は控えめな大きさにする。
function playNoise({ seconds, delay = 0, from, to, volume }) {
  const context = getAudioContext()
  if (!context) {
    return
  }
  try {
    const start = context.currentTime + delay
    const source = makeNoise(context, seconds)
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(from, start)
    filter.frequency.exponentialRampToValueAtTime(to, start + seconds)
    const gain = context.createGain()
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(volume, start + seconds * 0.3)
    gain.gain.linearRampToValueAtTime(0, start + seconds)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(context.destination)
    source.start(start)
    source.stop(start + seconds)
  } catch {
    // 音で失敗しても占いは止めない
  }
}

// 筒の中で札がぶつかる「カラカラ」。短い音を何回も重ねる。
export function playKarakaraSound() {
  for (let i = 0; i < 10; i++) {
    playNoise({
      seconds: 0.05,
      delay: i * 0.07 + Math.random() * 0.03,
      from: 1800 + Math.random() * 900,
      to: 1400,
      volume: 0.055,
    })
  }
}

// 札が飛び出す「シュッ」。音の高さを上げていく。
export function playShuSound() {
  playNoise({ seconds: 0.38, from: 700, to: 2600, volume: 0.07 })
}

// 結果カードが出る紙の音。音の高さを下げながら2回重ねる。
export function playPaperSound() {
  playNoise({ seconds: 0.22, from: 2400, to: 900, volume: 0.05 })
  playNoise({ seconds: 0.18, delay: 0.12, from: 1800, to: 700, volume: 0.035 })
}

// 大吉のキラキラ音。高い音を少しずつずらして鳴らす。
export function playDaikichiSound() {
  const context = getAudioContext()
  if (!context) {
    return
  }
  try {
    const notes = [1318.5, 1568, 2093, 2637]
    notes.forEach((frequency, index) => {
      // 紙の音の少しあとから鳴らし始める
      const start = context.currentTime + 0.18 + index * 0.09
      const oscillator = context.createOscillator()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      const gain = context.createGain()
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(0.06, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start + 0.95)
    })
  } catch {
    // 音で失敗しても占いは止めない
  }
}

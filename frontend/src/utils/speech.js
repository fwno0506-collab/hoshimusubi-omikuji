// 「声で読む」：保存済み音声（まいの声）があればそれを再生し、
// 無ければブラウザの読み上げ機能で読む
let currentAudio = null

export function speakFortune(result) {
  if (result.hasVoice) {
    if (currentAudio) {
      currentAudio.pause()
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    currentAudio = new Audio(`/api/fortunes/${result.id}/voice`)
    currentAudio.play().catch(() => speakWithBrowser(result))
    return
  }
  speakWithBrowser(result)
}

function speakWithBrowser(result) {
  if (!('speechSynthesis' in window)) {
    alert('このブラウザは読み上げに対応していません。')
    return
  }
  window.speechSynthesis.cancel()
  const head = result.fortuneType === 'タロット'
    ? `タロットは、${result.fortune}の${result.cardPosition}です。`
    : `今日の運勢は、${result.fortune}です。`
  const text = `${head}${result.message}ラッキーアイテムは${result.luckyItem}、ラッキーカラーは${result.luckyColor}です。`
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ja-JP'
  utterance.rate = 0.95
  utterance.pitch = 1.15
  window.speechSynthesis.speak(utterance)
}

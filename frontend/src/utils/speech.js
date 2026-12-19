// ブラウザの読み上げ機能で、占い結果を読む（外部のサービスは使わない）
export function speakFortune(result) {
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

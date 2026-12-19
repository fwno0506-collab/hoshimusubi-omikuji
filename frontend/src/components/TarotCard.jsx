// タロットカードの絵（記号と枠で自分で描く。逆位置は記号が逆さまになる）
const SYMBOLS = {
  愚者: '🎒', 魔術師: '🪄', 女教皇: '🌙', 女帝: '🌸', 皇帝: '👑', 教皇: '🔑',
  恋人: '💞', 戦車: '🐎', 力: '🦁', 隠者: '🏮', 運命の輪: '🎡', 正義: '⚖️',
  吊るされた男: '🙃', 死神: '🦋', 節制: '🏺', 悪魔: '😈', 塔: '🗼', 星: '⭐',
  月: '🌕', 太陽: '☀️', 審判: '🎺', 世界: '🌍',
}

export default function TarotCard({ name, position }) {
  const reversed = position === '逆位置'
  return (
    <div className="tarot-scene">
      <div className="tarot-card">
        <span className="tarot-corner tl">✦</span><span className="tarot-corner tr">✦</span>
        <span className="tarot-corner bl">✦</span><span className="tarot-corner br">✦</span>
        <span className={`tarot-symbol ${reversed ? 'reversed' : ''}`}>{SYMBOLS[name] ?? '✨'}</span>
        <span className="tarot-name">{name}</span>
        <span className="tarot-position">{position}</span>
      </div>
    </div>
  )
}

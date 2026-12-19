import Icon from './Icons.jsx'

// タロットカードの絵（細い線のSVGピクトグラムで自分で描く。逆位置は絵が逆さまになる）
const SYMBOLS = {
  愚者: 'bag', 魔術師: 'wand', 女教皇: 'moon', 女帝: 'flower', 皇帝: 'crown', 教皇: 'key',
  恋人: 'heart', 戦車: 'wheel', 力: 'lion', 隠者: 'lantern', 運命の輪: 'wheel', 正義: 'scale',
  吊るされた男: 'face', 死神: 'butterfly', 節制: 'jug', 悪魔: 'devil', 塔: 'tower', 星: 'star',
  月: 'moon', 太陽: 'sun', 審判: 'trumpet', 世界: 'globe',
}

export default function TarotCard({ name, position }) {
  const reversed = position === '逆位置'
  return (
    <div className="tarot-scene">
      <div className="tarot-card">
        <span className="tarot-corner tl"><Icon name="sparkle" size={14} /></span>
        <span className="tarot-corner tr"><Icon name="sparkle" size={14} /></span>
        <span className="tarot-corner bl"><Icon name="sparkle" size={14} /></span>
        <span className="tarot-corner br"><Icon name="sparkle" size={14} /></span>
        <span className={`tarot-symbol ${reversed ? 'reversed' : ''}`}>
          <Icon name={SYMBOLS[name] ?? 'sparkle'} size={64} />
        </span>
        <span className="tarot-name">{name}</span>
        <span className="tarot-position">{position}</span>
      </div>
    </div>
  )
}

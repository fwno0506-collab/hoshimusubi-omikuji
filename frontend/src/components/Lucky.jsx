// ラッキーアイテムとラッキーカラー（色は見本の丸で見せる）
const COLOR_HEX = {
  金色: '#f2c14e', 空色: '#7ec8e3', 桜色: '#f7b7c8', 若葉色: '#9ccc65',
  白: '#ffffff', 紺色: '#2b3a67', 橙色: '#f2994a', 紫色: '#9b7ed9',
  銀色: '#c0c6ce', 赤: '#e05252', 水色: '#a8dadc', 桃色: '#ffb7c5',
  黄緑色: '#b5d99c', 茶色: '#8b5e3c', 黒: '#222222', 黄色: '#f7d154',
}

export default function Lucky({ item, color }) {
  return (
    <div className="lucky-row">
      <span className="lucky-chip">🍀 {item}</span>
      <span className="lucky-chip">
        <span className="color-swatch" style={{ background: COLOR_HEX[color] ?? '#ffd98a' }} />
        {color}
      </span>
    </div>
  )
}

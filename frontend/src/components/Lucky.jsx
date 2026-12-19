// ラッキーアイテムとラッキーカラー（色は見本の丸で見せる）
import { COLOR_HEX } from '../utils/colors.js'
import Icon from './Icons.jsx'

export default function Lucky({ item, color }) {
  return (
    <div className="lucky-row">
      <span className="lucky-chip"><Icon name="clover" /> {item}</span>
      <span className="lucky-chip">
        <span className="color-swatch" style={{ background: COLOR_HEX[color] ?? '#ffd98a' }} />
        {color}
      </span>
    </div>
  )
}

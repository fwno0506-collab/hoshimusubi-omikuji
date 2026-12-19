import { Link } from 'react-router'
import Stars from '../components/Stars.jsx'
import Lucky from '../components/Lucky.jsx'

// ログインなしで見られる紹介トップ
export default function TopPage() {
  return (
    <main className="night">
      <Stars />
      <div className="night-inner">
        <p className="eyebrow">FORTUNE ROOM</p>
        <h1 className="big-title">よるの占い部屋</h1>
        <p className="lead">
          おみくじとタロット、2つの占いが引けます。<br />ボタンを押すと、今日の運勢と一言メッセージ、<br />
          ラッキーアイテムとラッキーカラーが出てきます。
        </p>
        <div className="sample-card daikichi">
          <p className="sample-fortune">大吉</p>
          <p>今日は小さな一歩が大きな流れになる日。</p>
          <Lucky item="丸いもの" color="金色" />
        </div>
        <p className="lead-small">引いた結果は履歴に残るので、あとから見返せます。</p>
        <div className="button-row">
          <Link className="main-button" to="/login">ログインして占う</Link>
          <Link className="sub-button" to="/guide">使い方を見る</Link>
        </div>
      </div>
    </main>
  )
}

import { Link } from 'react-router'
import Stars from '../components/Stars.jsx'
import Lucky from '../components/Lucky.jsx'
import Icon from '../components/Icons.jsx'

// ログインなしで見られる紹介トップ
export default function TopPage() {
  return (
    <main className="night">
      <Stars />
      <div className="night-inner">
        <p className="eyebrow">FORTUNE ROOM</p>
        <h1 className="big-title">星結びおみくじ</h1>
        <p className="lead">
          朱色の筒を押すと、今日の運勢と一言メッセージ、<br />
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
        <p className="ranking-link-row">
          <a
            className="ranking-link"
            href="https://muse.ai/s/2027nian-zui-qiang-yun-rankingu-xjxt6xm0zxrxe6kn/s9Neff_X-ic2E3oscTP-tBlw1N5yt6F1xLjnq8Ztfq4"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="crown" size={16} /> 2027年最強運ランキングを見る
          </a>
        </p>
      </div>
    </main>
  )
}

import { Link } from 'react-router'
import Stars from '../components/Stars.jsx'

// 使い方の説明（ログインなしでも見られる）
export default function GuidePage() {
  return (
    <main className="night">
      <Stars />
      <div className="night-inner left">
        <h1>使い方</h1>
        <ol className="guide-list">
          <li><strong>ログインする</strong> … 自分の占い履歴を守るための鍵です。</li>
          <li><strong>種類を選んで引く</strong> … おみくじ（大吉など）とタロット（大アルカナ22枚、正位置・逆位置あり）から選べます。運勢・一言・ラッキーアイテム・ラッキーカラーが出ます。</li>
          <li><strong>声で聞く</strong> … 引いた瞬間に、データベースに保存された音声が自動で再生されます。「声で読む」ボタンで聞き直しもできます（履歴では読みません）。</li>
          <li><strong>履歴で見返す</strong> … 引いた結果は全部残ります。運勢で検索したり、メモを書いたり、消したりできます。</li>
        </ol>
        <div className="button-row">
          <Link className="main-button" to="/login">ログインして占う</Link>
          <Link className="sub-button" to="/">トップへ戻る</Link>
        </div>
      </div>
    </main>
  )
}

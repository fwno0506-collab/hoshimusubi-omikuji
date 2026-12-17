import { Link } from 'react-router'
import Card3D from '../components/Card3D.jsx'
import HeroPreview from '../components/HeroPreview.jsx'

// ヒーローとカードを組み立てた、完成サンプルのホームページ。
// 完成形を見るだけの画面なので、ログインは不要
export default function SampleHomePage() {
  return (
    <main className="sample-home">
      <header className="sample-header">
        <span className="header-title">Sample Studio</span>
        <nav>
          <Link to="/templates">テンプレート一覧</Link>
          {' / '}
          <Link to="/login">ログイン</Link>
        </nav>
      </header>

      {/* 地球と月の動画ヒーロー */}
      <HeroPreview
        title="動画で魅せて、文字は文字のまま"
        description="背景は動画で動いて、見出しはHTMLの文字として読めるヒーローセクションです。"
        motionType="動画ヒーロー"
      />

      {/* 昼から夜になるヒーロー */}
      <HeroPreview
        title="スクロールで昼から夜へ"
        description="スライダーを動かすと、昼の空が夕方を過ぎて夜に変わります。"
        motionType="昼から夜"
      />

      <section className="container container-wide">
        <h2>動きのあるカード</h2>
        <div className="card-row">
          <Card3D title="3Dカード" description="マウスを乗せると、カードが3Dで傾きます。" />
          <Card3D title="動画ヒーロー" description="地球と月の動画を背景に、文字を重ねます。" />
          <Card3D title="オープニング" description="最初の画面で、動きで印象を残します。" />
        </div>
      </section>
    </main>
  )
}

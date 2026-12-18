import { Link } from 'react-router'
import Card3D from '../components/Card3D.jsx'
import HeroPreview from '../components/HeroPreview.jsx'

// ヒーローとカードを組み立てた、完成サンプルのホームページ。
// 完成形を見るだけの画面なので、ログインは不要。
// 暗い地色と差し色で、ヒーローからカードまで一つのサイトらしくつなげる
export default function SampleHomePage() {
  return (
    <main className="sample-home">
      <header className="sample-header">
        <span className="sample-brand">Sample Studio<span>.</span></span>
        <nav>
          <Link to="/templates">テンプレート一覧</Link>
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

      <section className="sample-section">
        <p className="hero-eyebrow">Templates</p>
        <h2>動きのあるカード</h2>
        <p className="sample-lead">一枚ずつがテンプレートです。マウスを乗せると、カードが静かに傾きます。</p>
        <div className="card-row">
          <Card3D no="01" en="Day / Night" title="昼から夜" description="スクロールに合わせて、空の色と太陽・月が変わります。" />
          <Card3D no="02" en="Video" title="動画ヒーロー" description="地球と月の動画を背景に、文字を重ねます。" />
          <Card3D no="03" en="Card" title="3Dカード" description="触れた方向へ傾いて、奥行きを感じさせます。" />
        </div>
      </section>

      <footer className="sample-footer">
        <span>© 2026 Sample Studio</span>
        <span className="sample-footer-note">Hero Template Room</span>
      </footer>
    </main>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import Card3D from '../components/Card3D.jsx'
import HeroPreview from '../components/HeroPreview.jsx'

// ヒーローとカードを組み立てた、完成サンプルのホームページ。
// 完成形を見るだけの画面なので、ログインは不要。
// 暗い地色と差し色で、ヒーローからカードまで一つのサイトらしくつなげる
export default function SampleHomePage() {
  // ページ全体のスクロールの進み具合（上の細い線に使う）
  const [pageProgress, setPageProgress] = useState(0)
  // ヘッダーの時計表示
  const [clock, setClock] = useState('--:-- JST')

  useEffect(() => {
    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setPageProgress(max > 0 ? window.scrollY / max : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    function tickClock() {
      const time = new Intl.DateTimeFormat('ja-JP', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Tokyo',
      }).format(new Date())
      setClock(`${time} JST`)
    }
    tickClock()
    const timer = setInterval(tickClock, 20000)
    return () => clearInterval(timer)
  }, [])

  return (
    <main className="sample-home">
      {/* スクロールの進み具合を示す、上の細い線 */}
      <div className="sample-progress" style={{ transform: `scaleX(${pageProgress})` }} aria-hidden="true" />

      <header className="sample-header">
        <span className="sample-brand">Sample Studio<span>.</span></span>
        <nav>
          <a href="#templates">テンプレート</a>
          <a href="#flow">進め方</a>
          <Link to="/templates">テンプレート一覧</Link>
          <Link to="/login">ログイン</Link>
        </nav>
        <span className="sample-clock">{clock}</span>
      </header>

      {/* 地球と月の動画ヒーロー。スクロールで動画が進む */}
      <HeroPreview
        title="動画で魅せて、文字は文字のまま"
        description="背景は動画で動いて、見出しはHTMLの文字として読めるヒーローセクションです。スクロールすると、動画が進みます。"
        motionType="動画ヒーロー"
      />

      {/* 昼から夜になるヒーロー。スクロールで昼→夕方→夜に変わる */}
      <HeroPreview
        title="スクロールで昼から夜へ"
        description="スクロールすると、昼の空が夕方を過ぎて夜に変わり、太陽と月が入れ替わります。"
        motionType="昼から夜"
      />

      <section className="sample-section" id="templates">
        <p className="hero-eyebrow">Templates</p>
        <h2>動きのあるカード</h2>
        <p className="sample-lead">一枚ずつがテンプレートです。マウスを乗せると、カードが静かに傾きます。</p>
        <div className="card-row">
          <Card3D no="01" en="Day / Night" title="昼から夜" description="スクロールに合わせて、空の色と太陽・月が変わります。" />
          <Card3D no="02" en="Video" title="動画ヒーロー" description="地球と月の動画を背景に、文字を重ねます。" />
          <Card3D no="03" en="Card" title="3Dカード" description="触れた方向へ傾いて、奥行きを感じさせます。" />
        </div>
      </section>

      {/* 進め方。暗い帯の上に3つの手順を並べる */}
      <section className="sample-flow" id="flow">
        <div className="sample-section">
          <p className="hero-eyebrow">How it works</p>
          <h2>選んで、登録して、<br />完成形を見るまで。</h2>
          <div className="sample-steps">
            <div className="sample-step">
              <div className="sample-step-no">Step 01</div>
              <h3>動きを選ぶ</h3>
              <p>昼から夜、動画ヒーロー、3Dカードから、使いたい動きを選びます。</p>
            </div>
            <div className="sample-step">
              <div className="sample-step-no">Step 02</div>
              <h3>部屋に登録する</h3>
              <p>ログインした制作者が、タイトルと説明を付けてテンプレートを登録します。</p>
            </div>
            <div className="sample-step">
              <div className="sample-step-no">Step 03</div>
              <h3>プレビューで見る</h3>
              <p>完成形をプレビューで確認します。見るだけの人にログインは要りません。</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sample-contact">
        <p className="hero-eyebrow">Preview</p>
        <div className="sample-giant">まずは、<span className="sample-serif">preview</span> から。</div>
        <p>作ったテンプレートは、完成形のまま見せられます。文字は文字のままなので、あとからの書き換えも簡単です。</p>
        <Link className="sample-btn" to="/templates">テンプレート一覧へ →</Link>
      </section>

      <footer className="sample-footer">
        <span>© 2026 Sample Studio</span>
        <span className="sample-footer-note">Hero Template Room</span>
      </footer>
    </main>
  )
}

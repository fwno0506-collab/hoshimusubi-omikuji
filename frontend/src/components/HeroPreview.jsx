import { useEffect, useRef, useState } from 'react'

// 値を 0〜1 の範囲に収める
function clamp01(value) {
  return Math.min(1, Math.max(0, value))
}

// progress が start〜end の区間のどこにあるかを 0〜1 で返す
function range(progress, start, end) {
  return clamp01((progress - start) / (end - start))
}

// ヒーローセクションの完成形を見せる部品。
// 舞台（stage）は画面より高く作り、中身を sticky で画面に貼り付ける。
// スクロールした割合（progress: 0〜1）で、空の色・太陽と月・文字の出入りを変える。
// 見た目は暗い地色に淡い文字、細い罫線、緑がかった差し色の組み合わせで、
// 文字はHTMLのまま背景の上に重ねるので、動きがあっても文字として読める
export default function HeroPreview({ title, description, motionType }) {
  const stageRef = useRef(null)
  const videoRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const isVideo = motionType === '動画ヒーロー'

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined

    // 動きを減らす設定の人には、スクロール連動をしない
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    let frameId = 0
    let shown = 0 // 画面に表示している割合（なめらかに近づける）

    function update() {
      const rect = stage.getBoundingClientRect()
      const total = stage.offsetHeight - window.innerHeight
      const target = total > 0 ? clamp01(-rect.top / total) : 0
      // 一気に飛ばず、少しずつ目標に近づけてなめらかにする
      shown += (target - shown) * 0.12
      if (Math.abs(target - shown) < 0.001) shown = target
      setProgress(shown)

      // 動画ヒーローは、スクロールの割合に合わせて動画の再生位置を進める
      const video = videoRef.current
      if (video && video.duration > 0) {
        const videoTime = shown * video.duration * 0.999
        if (Math.abs(video.currentTime - videoTime) > 0.05) {
          video.currentTime = videoTime
        }
      }

      if (shown !== target) {
        frameId = requestAnimationFrame(update)
      }
    }

    function onScroll() {
      cancelAnimationFrame(frameId)
      frameId = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // 空の段階。昼 → 夕方 → 夜
  const sunset = range(progress, 0.15, 0.5) * (1 - range(progress, 0.55, 0.9))
  const night = range(progress, 0.45, 0.95)
  const phase = night > 0.6 ? 'Night' : sunset > 0.35 ? 'Sunset' : 'Day'

  // 見出しは最初に見せて、スクロールで静かに退場させる
  const copyOut = range(progress, 0.05, 0.45)
  // 代わりに、真ん中に大きな一文が浮かび上がる
  const beatsIn = range(progress, 0.5, 0.72)
  const beatsOut = range(progress, 0.92, 1)

  return (
    <section ref={stageRef} className="hero-stage">
      <div className="hero-sticky">
        {isVideo ? (
          <>
            {/* 背景の動画。スクロールで再生位置が進むので、自動再生はしない */}
            <video
              ref={videoRef}
              className="hero-video-bg"
              src="/earthrise-hero.mp4"
              muted
              playsInline
              preload="auto"
              style={{ transform: `scale(${1 + progress * 0.12})` }}
            />
          </>
        ) : (
          <>
            {/* 昼の空 */}
            <div className="hero-sky hero-sky-day" />
            {/* 夕方の空。真ん中の区間だけ濃くなる */}
            <div className="hero-sky hero-sky-sunset" style={{ opacity: sunset }} />
            {/* 夜の空と星。後半で濃くなる */}
            <div className="hero-sky hero-sky-night" style={{ opacity: night }} />
            <div className="hero-stars" style={{ opacity: night }} />
            {/* 太陽は沈み、月が昇る */}
            <div
              className="hero-sun"
              style={{
                transform: `translate(${-progress * 60}px, ${progress * 260}px)`,
                opacity: 1 - range(progress, 0.35, 0.6),
              }}
            />
            <div
              className="hero-moon"
              style={{
                transform: `translate(${(1 - progress) * 40}px, ${(1 - progress) * 220}px)`,
                opacity: range(progress, 0.5, 0.8),
              }}
            />
          </>
        )}

        {/* 下側を暗くする霧の層。文字を読みやすくする */}
        <div className="hero-mist" />

        {/* 見出しと説明。ヒーローの下側に寄せて置く */}
        <div
          className="hero-text"
          style={{
            opacity: 1 - copyOut,
            transform: `translateY(${-46 * copyOut}px)`,
          }}
        >
          <p className="hero-eyebrow">Sample Studio — Hero Template</p>
          <h2>{title}</h2>
          <p className="hero-description">{description}</p>
        </div>

        {/* スクロールの後半で浮かぶ大きな一文 */}
        <div
          className="hero-beats"
          aria-hidden={beatsIn === 0}
          style={{
            opacity: beatsIn * (1 - beatsOut),
            transform: `translateY(${26 * (1 - beatsIn)}px)`,
          }}
        >
          <div>
            <p className="hero-eyebrow">What it does</p>
            <p className="hero-beats-big">
              背景は<em>動き</em>で魅せて、
              <br />
              文字は、文字のまま。
            </p>
          </div>
        </div>

        {/* 右下の小さな読み取り表示 */}
        <div className="hero-readout" aria-hidden="true">
          <b>{isVideo ? 'Earthrise — Video Hero' : `Day to Night — ${phase}`}</b>
          <span>Scroll {String(Math.round(progress * 100)).padStart(3, '0')}%</span>
        </div>

        <div className="hero-scroll-hint" aria-hidden="true" style={{ opacity: 1 - range(progress, 0, 0.15) }}>
          Scroll
        </div>
      </div>
    </section>
  )
}

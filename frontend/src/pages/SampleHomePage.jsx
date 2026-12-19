// テンプレートを組み立てた完成サンプルのホームページ。
// 完成形を見るだけの画面なので、ログインは不要。
// 本体は public/sample-site/ に置いた静的サイトそのもので、
// スクロールで昼から夜へ変わるヒーローや、滑り込んで傾くカードの
// 動きもそのまま動く。表示文字（テロップ）は課題用に書き換えてある。
export default function SampleHomePage() {
  return (
    <iframe
      className="sample-frame"
      src="/sample-site/index.html"
      title="完成サンプルホームページ（Sample Studio）"
    />
  )
}

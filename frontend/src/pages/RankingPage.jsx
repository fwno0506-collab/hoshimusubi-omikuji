import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import Stars from '../components/Stars.jsx'
import Icon from '../components/Icons.jsx'
import { getRanking } from '../api/ranking.js'

// 選べる星座・干支・血液型の一覧
const ZODIACS = ['牡羊座', '牡牛座', '双子座', '蟹座', '獅子座', '乙女座',
  '天秤座', '蠍座', '射手座', '山羊座', '水瓶座', '魚座']
const ETOS = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
const BLOODS = ['A', 'B', 'O', 'AB']

// 2027年最強運ランキング（ログインなしで見られる）
// 星座・干支・血液型の3つを選ぶと、APIから順位が返ってくる
export default function RankingPage() {
  const [zodiac, setZodiac] = useState('')
  const [eto, setEto] = useState('')
  const [blood, setBlood] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  // 3つ全部そろったら、サーバーへ順位を聞く
  useEffect(() => {
    if (!zodiac || !eto || !blood) {
      return
    }
    let cancelled = false
    getRanking(zodiac, eto, blood)
      .then((data) => {
        if (!cancelled) {
          setResult(data)
          setError('')
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResult(null)
          setError('順位を読み込めませんでした。少し待って、もう一度選んでください。')
        }
      })
    // 選び直したとき、古い答えで上書きしないようにする
    return () => { cancelled = true }
  }, [zodiac, eto, blood])

  return (
    <main className="night">
      <Stars />
      <div className="night-inner">
        <p className="eyebrow">2027 RANKING</p>
        <h1>2027年最強運ランキング</h1>
        <p className="lead-small">
          星座・干支・血液型を選ぶと、全576通りの中の順位が出ます。
        </p>

        <div className="ranking-result" aria-live="polite">
          {result && zodiac && eto && blood ? (
            <>
              <p className="ranking-rank"><Icon name="crown" size={22} /> {result.rank}位</p>
              <p className="lead-small">
                {result.zodiac}・{result.eto}年・{result.blood}型
              </p>
            </>
          ) : (
            <p className="lead-small">
              {error || '下の3つを選んでください。'}
            </p>
          )}
        </div>

        <section className="ranking-group">
          <h2>星座</h2>
          <div className="ranking-choices">
            {ZODIACS.map((name) => (
              <button
                key={name}
                type="button"
                className={zodiac === name ? 'choice-button selected' : 'choice-button'}
                onClick={() => setZodiac(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </section>

        <section className="ranking-group">
          <h2>干支</h2>
          <div className="ranking-choices">
            {ETOS.map((name) => (
              <button
                key={name}
                type="button"
                className={eto === name ? 'choice-button selected' : 'choice-button'}
                onClick={() => setEto(name)}
              >
                {name}年
              </button>
            ))}
          </div>
        </section>

        <section className="ranking-group">
          <h2>血液型</h2>
          <div className="ranking-choices">
            {BLOODS.map((name) => (
              <button
                key={name}
                type="button"
                className={blood === name ? 'choice-button selected' : 'choice-button'}
                onClick={() => setBlood(name)}
              >
                {name}型
              </button>
            ))}
          </div>
        </section>

        <div className="button-row">
          <Link className="main-button" to="/login">ログインして占う</Link>
          <Link className="sub-button" to="/">トップへ戻る</Link>
        </div>
      </div>
    </main>
  )
}

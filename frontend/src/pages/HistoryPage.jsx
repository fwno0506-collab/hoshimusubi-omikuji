import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getAuthStatus } from '../api/auth.js'
import { deleteFortune, getHistory } from '../api/fortune.js'
import Header from '../components/Header.jsx'
import Stars from '../components/Stars.jsx'
import Icon from '../components/Icons.jsx'

// 履歴の1行。左へスワイプするとゴミ箱が出て、離すと確認して削除する。
function HistoryRow({ result, onDelete }) {
  const [offsetX, setOffsetX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const startX = useRef(null)
  const swiped = useRef(false)

  function handlePointerDown(event) {
    startX.current = event.clientX
    setDragging(true)
    swiped.current = false
  }

  function handlePointerMove(event) {
    if (startX.current === null) return
    const dx = event.clientX - startX.current
    if (dx < -8) swiped.current = true
    setOffsetX(Math.max(-140, Math.min(0, dx)))
  }

  async function handlePointerUp() {
    const shouldDelete = offsetX < -90
    startX.current = null
    setDragging(false)
    setOffsetX(0)
    if (shouldDelete) {
      await onDelete(result)
    }
  }

  return (
    <li className="swipe-row">
      <div className="swipe-trash" aria-hidden="true"><Icon name="trash" size={26} /></div>
      <Link
        to={`/history/${result.id}`}
        className={`history-item fortune-${['大吉', '吉', '中吉', '小吉', '末吉', '凶'].includes(result.fortune) ? result.fortune : 'other'}`}
        style={{ transform: `translateX(${offsetX}px)`, transition: dragging ? 'none' : 'transform .25s ease' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={(event) => { if (swiped.current) event.preventDefault() }}
        draggable={false}
      >
        <span className="history-fortune">{result.fortune}</span>
        <span className="history-type">{result.fortuneType}{result.cardPosition ? `・${result.cardPosition}` : ''}</span>
        <span className="history-date">{result.fortuneDate}</span>
        <span className="history-message">{result.message}</span>
      </Link>
      <button
        type="button"
        className="swipe-delete-button"
        aria-label={`${result.fortune}の履歴を削除`}
        onClick={() => onDelete(result)}
      >
        <Icon name="trash" size={20} />
      </button>
    </li>
  )
}

// 履歴一覧（運勢で検索できる。左スワイプでゴミ箱へ捨てられる）
export default function HistoryPage() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [results, setResults] = useState([])
  const [keyword, setKeyword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  // 読み込みが終わるまでは「履歴がありません」と出さない（保存済みでも空に見えてしまうため）
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const status = await getAuthStatus()
        if (!status.loggedIn) {
          navigate('/login')
          return
        }
        setLoginId(status.loginId)
        setResults(await getHistory(''))
      } catch {
        setErrorMessage('履歴を読み込めませんでした。少し待ってから再読み込みしてください。')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [navigate])

  async function handleSearch(event) {
    event.preventDefault()
    try {
      setResults(await getHistory(keyword))
    } catch {
      setErrorMessage('検索できませんでした。')
    }
  }

  async function handleDelete(result) {
    if (!window.confirm(`${result.fortuneDate}の「${result.fortune}」をゴミ箱へ捨てますか？`)) {
      return
    }
    try {
      await deleteFortune(result.id)
      setResults((current) => current.filter((item) => item.id !== result.id))
    } catch {
      setErrorMessage('削除できませんでした。')
    }
  }

  return (
    <div className="night-page">
      <Stars />
      <Header loginId={loginId} />
      <main className="night-inner left wide">
        <h1>占いの履歴</h1>
        <p className="lead-small">左へスワイプすると、ゴミ箱へ捨てられます。</p>
        <form className="search-form" onSubmit={handleSearch}>
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="検索（例：吉、大吉）"
          />
          <button type="submit" className="sub-button"><Icon name="search" /> 検索</button>
        </form>
        {errorMessage && <p className="error">{errorMessage}</p>}
        {loading ? (
          <p>履歴を読み込んでいます…</p>
        ) : results.length === 0 ? (
          <p>まだ履歴がありません。<Link to="/fortune">占いを引く</Link>から始めてね。</p>
        ) : (
          <ul className="history-list">
            {results.map((result) => (
              <HistoryRow key={result.id} result={result} onDelete={handleDelete} />
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}

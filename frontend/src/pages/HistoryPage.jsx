import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getAuthStatus } from '../api/auth.js'
import { getHistory } from '../api/fortune.js'
import Header from '../components/Header.jsx'
import Stars from '../components/Stars.jsx'

// 履歴一覧（運勢で検索できる）
export default function HistoryPage() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [results, setResults] = useState([])
  const [keyword, setKeyword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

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
        setErrorMessage('履歴を読み込めませんでした。backend が起動しているか確認してください。')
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

  return (
    <div className="night-page">
      <Stars />
      <Header loginId={loginId} />
      <main className="night-inner left wide">
        <h1>占いの履歴</h1>
        <form className="search-form" onSubmit={handleSearch}>
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="検索（例：吉、タロット、月）"
          />
          <button type="submit" className="sub-button">検索</button>
        </form>
        {errorMessage && <p className="error">{errorMessage}</p>}
        {results.length === 0 ? (
          <p>まだ履歴がありません。<Link to="/fortune">占いを引く</Link>から始めてね。</p>
        ) : (
          <ul className="history-list">
            {results.map((result) => (
              <li key={result.id}>
                <Link to={`/history/${result.id}`} className={`history-item fortune-${result.fortuneType === 'タロット' ? 'tarot' : result.fortune}`}>
                  <span className="history-fortune">{result.fortune}</span>
                  <span className="history-type">{result.fortuneType}{result.cardPosition ? `・${result.cardPosition}` : ''}</span>
                  <span className="history-date">{result.fortuneDate}</span>
                  <span className="history-message">{result.message}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}

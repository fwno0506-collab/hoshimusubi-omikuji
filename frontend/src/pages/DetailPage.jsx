import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getAuthStatus } from '../api/auth.js'
import { deleteFortune, getFortune, updateMemo } from '../api/fortune.js'
import Header from '../components/Header.jsx'
import Stars from '../components/Stars.jsx'
import TarotCard from '../components/TarotCard.jsx'
import Lucky from '../components/Lucky.jsx'
import { speakFortune } from '../utils/speech.js'

// 履歴の詳細（メモの編集と削除）
export default function DetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [result, setResult] = useState(null)
  const [memo, setMemo] = useState('')
  const [message, setMessage] = useState('')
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
        const loaded = await getFortune(id)
        setResult(loaded)
        setMemo(loaded.memo ?? '')
      } catch {
        setErrorMessage('この履歴は見つかりませんでした。')
      }
    }
    load()
  }, [id, navigate])

  async function handleSaveMemo(event) {
    event.preventDefault()
    try {
      const updated = await updateMemo(id, memo)
      setResult(updated)
      setMessage('メモを保存しました。')
    } catch {
      setErrorMessage('メモを保存できませんでした。')
    }
  }

  async function handleDelete() {
    if (!window.confirm('この履歴を消しますか？')) {
      return
    }
    try {
      await deleteFortune(id)
      navigate('/history')
    } catch {
      setErrorMessage('削除できませんでした。')
    }
  }

  return (
    <div className="night-page">
      <Stars />
      <Header loginId={loginId} />
      <main className="night-inner">
        <h1>占いの詳細</h1>
        {errorMessage && <p className="error">{errorMessage}</p>}
        {result && (
          <>
            <div className={`fortune-card opened ${result.fortune === '大吉' ? 'daikichi' : ''}`}>
              <p className="fortune-date">{result.fortuneDate} ／ {result.fortuneType}</p>
              {result.fortuneType === 'タロット' ? (
                <TarotCard name={result.fortune} position={result.cardPosition} />
              ) : (
                <p className="fortune-level">{result.fortune}</p>
              )}
              <p className="fortune-message">{result.message}</p>
              <Lucky item={result.luckyItem} color={result.luckyColor} />
            </div>
            <form onSubmit={handleSaveMemo} className="memo-form">
              <label>
                自分のメモ
                <textarea value={memo} onChange={(event) => setMemo(event.target.value)} rows={3} maxLength={200} />
              </label>
              {message && <p className="message">{message}</p>}
              <div className="button-row">
                <button type="submit" className="main-button">メモを保存</button>
                <button type="button" className="sub-button" onClick={() => speakFortune(result)}>🔊 声で読む</button>
                <button type="button" className="danger-button" onClick={handleDelete}>この履歴を消す</button>
              </div>
            </form>
          </>
        )}
        <p><Link to="/history">履歴へ戻る</Link></p>
      </main>
    </div>
  )
}

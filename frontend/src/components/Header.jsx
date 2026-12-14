import { Link, useNavigate } from 'react-router'
import { logout } from '../api/auth.js'

// ログイン後の画面の上部に表示するヘッダー
export default function Header({ loginId }) {
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
      // 処理が終わったあとの画面移動は useNavigate で行う
      navigate('/login')
    } catch {
      alert('ログアウトできませんでした。もう一度お試しください。')
    }
  }

  return (
    <header className="header">
      {/* 画面内のリンクは <a href> ではなく <Link to> を使う（ページ全体を読み込み直さずに切り替わる） */}
      <Link to="/member" className="header-title">ドラッグストア 会員マイページ</Link>
      <span className="header-user">{loginId} さん</span>
      <button type="button" onClick={handleLogout}>ログアウト</button>
    </header>
  )
}

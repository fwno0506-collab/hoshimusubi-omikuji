import { Link, useNavigate } from 'react-router'
import { logout } from '../api/auth.js'
import Icon from './Icons.jsx'

// ログイン後の画面の上部に表示するヘッダー
export default function Header({ loginId }) {
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
      navigate('/login')
    } catch {
      alert('ログアウトできませんでした。もう一度お試しください。')
    }
  }

  return (
    <header className="header">
      <Link to="/fortune" className="header-title"><Icon name="moon" /> よるの占い部屋</Link>
      <nav className="header-nav">
        <Link to="/fortune">占いを引く</Link>
        <Link to="/history">履歴</Link>
        <Link to="/guide">使い方</Link>
      </nav>
      <span className="header-user">{loginId} さん</span>
      <button type="button" onClick={handleLogout}>ログアウト</button>
    </header>
  )
}

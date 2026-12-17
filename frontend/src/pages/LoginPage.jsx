import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { getAuthStatus, login } from '../api/auth.js'

export default function LoginPage() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // 画面を開いたときにログイン状態を確認し、ログイン済みならテンプレートの一覧へ移動する。
  // この GET の応答で、CSRF トークンの Cookie（XSRF-TOKEN）も受け取れる。
  //
  // 最後の [navigate] は「この値が変わったら、もう一度実行する」という指定。
  // 中で使っている値はここに書くのが React のルール（書かないと ESLint が警告を出す）。
  // navigate はふつう変わらないので、実際には画面を開いたときに1回だけ実行される。
  // ※開発中（npm run dev）は、StrictMode（main.jsx）がわざと2回実行して問題がないかを確認するため、
  //   開発者ツールで同じリクエストが2回見えるが、正常な動きである。
  useEffect(() => {
    // useEffect に渡す関数は async にできないので、中で async 関数を作って呼ぶ
    async function checkLoginStatus() {
      try {
        const status = await getAuthStatus()
        if (status.loggedIn) {
          navigate('/templates')
        }
      } catch {
        setErrorMessage('サーバーに接続できません。backend が起動しているか確認してください。')
      }
    }
    checkLoginStatus()
  }, [navigate])

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    try {
      await login(loginId, password)
      navigate('/templates')
    } catch (error) {
      if (error.status === 401) {
        setErrorMessage('ログイン ID またはパスワードが違います。')
      } else {
        // 通信そのものに失敗したとき（ネットワークが切れているなど）は、error.status がない（undefined）。
        // ?? は「左側が null か undefined のときだけ右側を使う」演算子なので、そのときは「通信エラー」と表示する
        setErrorMessage(`ログインできませんでした（${error.status ?? '通信エラー'}）。`)
      }
    }
  }

  return (
    <main className="container">
      <h1>ログイン</h1>
      <p className="app-name">ヒーローテンプレート部屋</p>
      <form onSubmit={handleSubmit}>
        <label>
          ログイン ID
          <input value={loginId} onChange={(event) => setLoginId(event.target.value)} required />
        </label>
        <label>
          パスワード
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        {errorMessage && <p className="error">{errorMessage}</p>}
        <button type="submit">ログイン</button>
      </form>
    </main>
  )
}

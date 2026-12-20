import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { getAuthStatus, login } from '../api/auth.js'
import Stars from '../components/Stars.jsx'

// 金の雲（青海波ふうの模様）を描く小さな部品。写真のログイン画面の左右の雲に合わせた見た目だけの飾り
function GoldCloud({ className, patternId }) {
  return (
    <svg className={className} viewBox="0 0 220 44" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={patternId} width="22" height="11" patternUnits="userSpaceOnUse">
          <path d="M0 11a11 11 0 0 1 22 0" fill="none" stroke="rgba(120,72,20,.55)" strokeWidth="1.4" />
          <path d="M-11 11a11 11 0 0 1 22 0M11 11a11 11 0 0 1 22 0" fill="none" stroke="rgba(120,72,20,.55)" strokeWidth="1.4" />
        </pattern>
      </defs>
      <path
        d="M6 30h120l14-9h74v12h-58l-12 8H34l-10-6H6z"
        fill="#c99a4b"
        opacity="0.92"
      />
      <path
        d="M6 30h120l14-9h74v12h-58l-12 8H34l-10-6H6z"
        fill={`url(#${patternId})`}
      />
    </svg>
  )
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // 画面を開いたときにログイン状態を確認し、ログイン済みなら占いの画面へ移動する。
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
          navigate('/fortune')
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
      navigate('/fortune')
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

  // テストアカウントを入力欄へ入れるだけのボタン（ログイン自体は「ログイン」ボタンで進む）
  function fillTestAccount() {
    setLoginId('test')
    setPassword('hoshi1234')
    setErrorMessage('')
  }

  return (
    <main className="night login-page">
      <Stars />
      <GoldCloud className="login-cloud login-cloud-left" patternId="seigaiha-1" />
      <GoldCloud className="login-cloud login-cloud-right" patternId="seigaiha-2" />
      <GoldCloud className="login-cloud login-cloud-left-low" patternId="seigaiha-3" />
      <GoldCloud className="login-cloud login-cloud-right-low" patternId="seigaiha-4" />
      <div className="night-inner login-inner">
        <p className="login-eyebrow">
          <span className="login-crescent" aria-hidden="true" />
          星 結 び
        </p>
        <h1 className="login-title">
          夜空に願いを
          <br />
          結んで引くおみくじ
        </h1>
        <p className="lead login-lead">
          ログインすると、朱色の筒を押しておみくじが引けます。
          <br />
          結果は履歴に残り、メモも書けます。
        </p>
        <div className="login-panel">
          <form onSubmit={handleSubmit}>
            <label>
              ユーザー名
              <input
                value={loginId}
                onChange={(event) => setLoginId(event.target.value)}
                placeholder="test"
                autoComplete="username"
                required
              />
            </label>
            <label>
              パスワード
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="hoshi1234"
                autoComplete="current-password"
                required
              />
            </label>
            {errorMessage && <p className="error">{errorMessage}</p>}
            <button type="submit" className="login-button">ログイン</button>
          </form>
          <div className="login-test-box">
            <p className="login-test-title">すぐ入れるテストアカウント</p>
            <p className="login-test-account">
              ユーザー名：<strong>test</strong>{}パスワード：<strong>hoshi1234</strong>
            </p>
            <button type="button" className="login-test-button" onClick={fillTestAccount}>
              テストアカウントを入力
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

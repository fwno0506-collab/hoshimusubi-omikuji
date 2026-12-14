import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { getMember, updateMember } from '../api/member.js'
import Header from '../components/Header.jsx'

// サーバーから受け取った会員情報を、フォームの入力欄に入れる形に変換する。
// ?? は「左側が null か undefined のときだけ右側を使う」演算子。
// 値が未登録（null）の項目は空文字にする（input の value に null を渡すと React が警告を出すため）
function toForm(member) {
  return {
    name: member.name ?? '',
    email: member.email ?? '',
    birthdate: member.birthdate ?? '',
  }
}

export default function MemberPage() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [form, setForm] = useState({ name: '', email: '', birthdate: '' })
  const [message, setMessage] = useState('') // 成功したときのメッセージ（緑で表示）
  const [errorMessage, setErrorMessage] = useState('') // 失敗したときのメッセージ（赤で表示）

  // 画面を開いたときに会員情報を取得する。
  // 未ログイン（401）ならログイン画面へ移動する
  //
  // 最後の [navigate] は「この値が変わったら、もう一度実行する」という指定。
  // 中で使っている値はここに書くのが React のルール（書かないと ESLint が警告を出す）。
  // navigate はふつう変わらないので、実際には画面を開いたときに1回だけ実行される。
  // ※開発中（npm run dev）は、StrictMode（main.jsx）がわざと2回実行して問題がないかを確認するため、
  //   開発者ツールで同じリクエストが2回見えるが、正常な動きである。
  useEffect(() => {
    // useEffect に渡す関数は async にできないので、中で async 関数を作って呼ぶ
    async function loadMember() {
      try {
        const member = await getMember()
        setLoginId(member.loginId)
        setForm(toForm(member))
      } catch (error) {
        if (error.status === 401) {
          navigate('/login')
        } else {
          setErrorMessage('会員情報を取得できませんでした。')
        }
      }
    }
    loadMember()
  }, [navigate])

  // 入力欄が変わったときに、form のうち、その入力欄に対応する項目だけを書き換える。
  // event.target.name には、変更された input の name 属性（'name' / 'email' / 'birthdate'）が入る。
  // そのため、input の name 属性と form の項目名は同じにしておく必要がある。
  //   ...form              → 今の form の項目をすべてコピーする
  //   [event.target.name]: → 変数の中身（例：'email'）を項目名として使い、その項目だけを上書きする
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setErrorMessage('')
    try {
      const updated = await updateMember(form)
      setForm(toForm(updated))
      setMessage('保存しました。')
    } catch (error) {
      if (error.status === 401) {
        navigate('/login')
      } else if (error.status === 400) {
        setErrorMessage('入力内容を確認してください。')
      } else {
        // 通信そのものに失敗したとき（ネットワークが切れているなど）は、error.status がない（undefined）。
        // そのときは ?? の右側の「通信エラー」を表示する
        setErrorMessage(`保存できませんでした（${error.status ?? '通信エラー'}）。`)
      }
    }
  }

  return (
    <>
      <Header loginId={loginId} />
      <main className="container">
        <h1>会員情報</h1>
        <p>ログイン ID：{loginId}</p>
        <form onSubmit={handleSubmit}>
          <label>
            氏名
            <input name="name" value={form.name} onChange={handleChange} maxLength={50} required />
          </label>
          <label>
            メールアドレス
            <input type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>
          <label>
            生年月日
            <input type="date" name="birthdate" value={form.birthdate} onChange={handleChange} required />
          </label>
          {message && <p className="message">{message}</p>}
          {errorMessage && <p className="error">{errorMessage}</p>}
          <button type="submit">保存する</button>
        </form>
      </main>
    </>
  )
}

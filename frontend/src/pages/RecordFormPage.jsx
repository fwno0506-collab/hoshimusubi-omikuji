import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getAuthStatus } from '../api/auth.js'
import { createWatchRecord, getWatchRecord, updateWatchRecord } from '../api/watchRecord.js'
import Header from '../components/Header.jsx'
import { getNowForInput, toInputValue, toServerValue } from '../utils/dateTime.js'

// 状態の選択肢
const STATUS_OPTIONS = ['元気', '連絡なし', '体調不良', 'その他']

// 登録と編集の共通画面。
// URL が /records/3/edit のように id を含むときは編集、/records/new のときは登録になる
export default function RecordFormPage() {
  const navigate = useNavigate()
  // useParams で URL の :id の部分を取り出す。登録画面では undefined になる
  const { id } = useParams()
  const isEdit = id !== undefined

  const [loginId, setLoginId] = useState('')
  const [form, setForm] = useState({
    targetName: '',
    status: STATUS_OPTIONS[0],
    memo: '',
    recordedAt: getNowForInput(), // 記録日時の初期値は現在時刻
  })
  const [errorMessage, setErrorMessage] = useState('')

  // 画面を開いたときにログイン状態を確認する。
  // 編集のときは、記録を1件取得して入力欄の初期値に入れる
  useEffect(() => {
    // useEffect に渡す関数は async にできないので、中で async 関数を作って呼ぶ
    async function loadFirst() {
      try {
        const status = await getAuthStatus()
        if (!status.loggedIn) {
          navigate('/login')
          return
        }
        setLoginId(status.loginId)

        if (id !== undefined) {
          const record = await getWatchRecord(id)
          setForm({
            targetName: record.targetName,
            status: record.status,
            // メモが未入力（null）のときは空文字にする（textarea の value に null を渡すと React が警告を出すため）
            memo: record.memo ?? '',
            recordedAt: toInputValue(record.recordedAt),
          })
        }
      } catch (error) {
        if (error.status === 401) {
          navigate('/login')
        } else if (error.status === 404) {
          setErrorMessage('記録が見つかりませんでした。')
        } else {
          setErrorMessage('記録を取得できませんでした。')
        }
      }
    }
    loadFirst()
  }, [navigate, id])

  // 入力欄が変わったときに、form のうち、その入力欄に対応する項目だけを書き換える。
  // 入力欄の name 属性と form の項目名は同じにしておく
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')

    // サーバーに送るデータ。記録日時だけ、サーバーが受け取れる形（秒付き）に変換する
    const data = { ...form, recordedAt: toServerValue(form.recordedAt) }

    try {
      if (isEdit) {
        await updateWatchRecord(id, data)
      } else {
        await createWatchRecord(data)
      }
      // 保存できたら一覧へ戻る
      navigate('/records')
    } catch (error) {
      if (error.status === 401) {
        navigate('/login')
      } else if (error.status === 400) {
        setErrorMessage('入力内容を確認してください。')
      } else {
        setErrorMessage(`保存できませんでした（${error.status ?? '通信エラー'}）。`)
      }
    }
  }

  return (
    <>
      <Header loginId={loginId} />
      <main className="container">
        <h1>{isEdit ? '見守り記録の編集' : '見守り記録の登録'}</h1>
        <form onSubmit={handleSubmit}>
          <label>
            対象者名（必須）
            <input name="targetName" value={form.targetName} onChange={handleChange} maxLength={50} required />
          </label>
          <label>
            状態
            <select name="status" value={form.status} onChange={handleChange}>
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label>
            メモ
            <textarea name="memo" value={form.memo} onChange={handleChange} maxLength={500} rows={4} />
          </label>
          <label>
            記録日時
            <input type="datetime-local" name="recordedAt" value={form.recordedAt} onChange={handleChange} required />
          </label>
          {errorMessage && <p className="error">{errorMessage}</p>}
          <button type="submit">保存する</button>{' '}
          <Link to="/records">一覧へ戻る</Link>
        </form>
      </main>
    </>
  )
}

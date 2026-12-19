import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getAuthStatus } from '../api/auth.js'
import { createTemplate, getTemplate, updateTemplate } from '../api/heroTemplate.js'
import Header from '../components/Header.jsx'

// 種類・動きの種類・状態の選択肢
const TYPE_OPTIONS = ['ヒーロー', 'カード']
const MOTION_OPTIONS = ['昼から夜', '動画ヒーロー', '3Dカード', 'オープニング', '顔料', '光へ傾く草花']
const STATUS_OPTIONS = ['下書き', '完成']

// 登録と編集の共通画面。
// URL が /templates/3/edit のように id を含むときは編集、/templates/new のときは登録になる
export default function TemplateFormPage() {
  const navigate = useNavigate()
  // useParams で URL の :id の部分を取り出す。登録画面では undefined になる
  const { id } = useParams()
  const isEdit = id !== undefined

  const [loginId, setLoginId] = useState('')
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: TYPE_OPTIONS[0],
    motionType: MOTION_OPTIONS[0],
    status: STATUS_OPTIONS[0],
  })
  const [errorMessage, setErrorMessage] = useState('')

  // 画面を開いたときにログイン状態を確認する。
  // 編集のときは、テンプレートを1件取得して入力欄の初期値に入れる
  useEffect(() => {
    async function loadFirst() {
      try {
        const status = await getAuthStatus()
        if (!status.loggedIn) {
          navigate('/login')
          return
        }
        setLoginId(status.loginId)

        if (id !== undefined) {
          const template = await getTemplate(id)
          setForm({
            title: template.title,
            // 説明が未入力（null）のときは空文字にする（textarea の value に null を渡すと React が警告を出すため）
            description: template.description ?? '',
            type: template.type,
            motionType: template.motionType,
            status: template.status,
          })
        }
      } catch (error) {
        if (error.status === 401) {
          navigate('/login')
        } else if (error.status === 404) {
          setErrorMessage('テンプレートが見つかりませんでした。')
        } else {
          setErrorMessage('テンプレートを取得できませんでした。')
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

    try {
      if (isEdit) {
        await updateTemplate(id, form)
      } else {
        await createTemplate(form)
      }
      // 保存できたら一覧へ戻る
      navigate('/templates')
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
        <h1>{isEdit ? 'テンプレートの編集' : 'テンプレートの登録'}</h1>
        <form onSubmit={handleSubmit}>
          <label>
            タイトル（必須）
            <input name="title" value={form.title} onChange={handleChange} maxLength={100} required />
          </label>
          <label>
            説明
            <textarea name="description" value={form.description} onChange={handleChange} maxLength={500} rows={4} />
          </label>
          <label>
            種類
            <select name="type" value={form.type} onChange={handleChange}>
              {TYPE_OPTIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label>
            動きの種類
            <select name="motionType" value={form.motionType} onChange={handleChange}>
              {MOTION_OPTIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label>
            状態
            <select name="status" value={form.status} onChange={handleChange}>
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          {errorMessage && <p className="error">{errorMessage}</p>}
          <button type="submit">保存する</button>{' '}
          <Link to="/templates">一覧へ戻る</Link>
        </form>
      </main>
    </>
  )
}

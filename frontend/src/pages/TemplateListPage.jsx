import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getAuthStatus } from '../api/auth.js'
import { deleteTemplate, getTemplates } from '../api/heroTemplate.js'
import Header from '../components/Header.jsx'
import { formatDateTime } from '../utils/dateTime.js'

export default function TemplateListPage() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [keyword, setKeyword] = useState('') // 検索ボックスに入力されたタイトルの一部
  const [templates, setTemplates] = useState([])
  const [errorMessage, setErrorMessage] = useState('')

  // 画面を開いたときにログイン状態を確認し、ログイン済みならテンプレートの一覧を取得する。
  // 未ログインならログイン画面へ移動する
  useEffect(() => {
    async function loadFirst() {
      try {
        const status = await getAuthStatus()
        if (!status.loggedIn) {
          navigate('/login')
          return
        }
        setLoginId(status.loginId)
        const list = await getTemplates('')
        setTemplates(list)
      } catch (error) {
        if (error.status === 401) {
          navigate('/login')
        } else {
          setErrorMessage('テンプレートの一覧を取得できませんでした。')
        }
      }
    }
    loadFirst()
  }, [navigate])

  // 今の検索キーワードで一覧を取得し直す（検索ボタン・削除のあとに使う）
  async function loadTemplates() {
    setErrorMessage('')
    try {
      const list = await getTemplates(keyword)
      setTemplates(list)
    } catch (error) {
      if (error.status === 401) {
        navigate('/login')
      } else {
        setErrorMessage('テンプレートの一覧を取得できませんでした。')
      }
    }
  }

  function handleSearch(event) {
    event.preventDefault()
    loadTemplates()
  }

  async function handleDelete(template) {
    // confirm は「OK」なら true、「キャンセル」なら false を返す
    const ok = confirm(`テンプレート「${template.title}」を削除しますか？`)
    if (!ok) {
      return
    }
    try {
      await deleteTemplate(template.id)
      await loadTemplates()
    } catch (error) {
      if (error.status === 401) {
        navigate('/login')
      } else {
        setErrorMessage(`削除できませんでした（${error.status ?? '通信エラー'}）。`)
      }
    }
  }

  return (
    <>
      <Header loginId={loginId} />
      <main className="container container-wide">
        <h1>テンプレートの一覧</h1>
        <p>
          <Link to="/templates/new">新しいテンプレートを登録</Link>
          {' / '}
          <Link to="/sample">完成サンプルホームページを見る</Link>
        </p>

        <form onSubmit={handleSearch} className="search-form">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="タイトルで検索"
          />
          <button type="submit">検索</button>
        </form>

        {errorMessage && <p className="error">{errorMessage}</p>}

        {templates.length === 0 ? (
          <p>テンプレートがありません。</p>
        ) : (
          <table className="template-table">
            <thead>
              <tr>
                <th>タイトル</th>
                <th>説明</th>
                <th>種類</th>
                <th>動きの種類</th>
                <th>状態</th>
                <th>登録日時</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {/* 一覧を表示するときは map で1件ずつ <tr> に変換する。key には重ならない id を使う */}
              {templates.map((template) => (
                <tr key={template.id}>
                  <td>{template.title}</td>
                  <td>{template.description}</td>
                  <td>{template.type}</td>
                  <td>{template.motionType}</td>
                  <td>{template.status}</td>
                  <td>{formatDateTime(template.createdAt)}</td>
                  <td>
                    <Link to={`/templates/${template.id}/preview`}>プレビュー</Link>{' '}
                    <Link to={`/templates/${template.id}/edit`}>編集</Link>{' '}
                    <button type="button" onClick={() => handleDelete(template)}>削除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </>
  )
}

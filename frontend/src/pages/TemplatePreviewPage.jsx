import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getAuthStatus } from '../api/auth.js'
import { getTemplate } from '../api/heroTemplate.js'
import Header from '../components/Header.jsx'

// テンプレートの完成形をプレビューで見せる画面
export default function TemplatePreviewPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [loginId, setLoginId] = useState('')
  const [template, setTemplate] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    async function loadFirst() {
      try {
        const status = await getAuthStatus()
        if (!status.loggedIn) {
          navigate('/login')
          return
        }
        setLoginId(status.loginId)
        const data = await getTemplate(id)
        setTemplate(data)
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

  return (
    <>
      <Header loginId={loginId} />
      <main className="container container-wide">
        <h1>プレビュー</h1>
        {errorMessage && <p className="error">{errorMessage}</p>}
        {template && (
          <>
            <p>
              {template.title}（{template.type} / {template.motionType} / {template.status}）
            </p>
            {/* 完成形は完成サンプルと同じ静的サイトそのものを表示する。
                枠の中をスクロールすると、昼から夜への変化や
                カードの滑り込みがそのまま動く */}
            <iframe
              className="preview-frame"
              src="/sample-site/index.html"
              title="テンプレートの完成形プレビュー（Sample Studio）"
            />
            <p>
              <Link to={`/templates/${template.id}/edit`}>編集する</Link>
              {' / '}
              <Link to="/templates">一覧へ戻る</Link>
              {' / '}
              <Link to="/sample">完成サンプルホームページを見る</Link>
            </p>
          </>
        )}
      </main>
    </>
  )
}

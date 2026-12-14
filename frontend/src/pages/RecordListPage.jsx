import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getAuthStatus } from '../api/auth.js'
import { deleteWatchRecord, getWatchRecords } from '../api/watchRecord.js'
import Header from '../components/Header.jsx'
import { formatDateTime } from '../utils/dateTime.js'

export default function RecordListPage() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [keyword, setKeyword] = useState('') // 検索ボックスに入力された対象者名
  const [records, setRecords] = useState([])
  const [errorMessage, setErrorMessage] = useState('')

  // 画面を開いたときにログイン状態を確認し、ログイン済みなら記録の一覧を取得する。
  // 未ログインならログイン画面へ移動する
  //
  // 最後の [navigate] は「この値が変わったら、もう一度実行する」という指定。
  // navigate はふつう変わらないので、実際には画面を開いたときに1回だけ実行される。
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
        const list = await getWatchRecords('')
        setRecords(list)
      } catch (error) {
        if (error.status === 401) {
          navigate('/login')
        } else {
          setErrorMessage('記録の一覧を取得できませんでした。')
        }
      }
    }
    loadFirst()
  }, [navigate])

  // 今の検索キーワードで一覧を取得し直す（検索ボタン・削除のあとに使う）
  async function loadRecords() {
    setErrorMessage('')
    try {
      const list = await getWatchRecords(keyword)
      setRecords(list)
    } catch (error) {
      if (error.status === 401) {
        navigate('/login')
      } else {
        setErrorMessage('記録の一覧を取得できませんでした。')
      }
    }
  }

  function handleSearch(event) {
    event.preventDefault()
    loadRecords()
  }

  async function handleDelete(record) {
    // confirm は「OK」なら true、「キャンセル」なら false を返す
    const ok = confirm(`${record.targetName} さんの記録（${formatDateTime(record.recordedAt)}）を削除しますか？`)
    if (!ok) {
      return
    }
    try {
      await deleteWatchRecord(record.id)
      await loadRecords()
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
        <h1>見守り記録の一覧</h1>
        <p>
          <Link to="/records/new">新しい記録を登録</Link>
        </p>

        <form onSubmit={handleSearch} className="search-form">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="対象者名で検索"
          />
          <button type="submit">検索</button>
        </form>

        {errorMessage && <p className="error">{errorMessage}</p>}

        {records.length === 0 ? (
          <p>記録がありません。</p>
        ) : (
          <table className="record-table">
            <thead>
              <tr>
                <th>記録日時</th>
                <th>対象者名</th>
                <th>状態</th>
                <th>メモ</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {/* 一覧を表示するときは map で1件ずつ <tr> に変換する。key には重ならない id を使う */}
              {records.map((record) => (
                <tr key={record.id}>
                  <td>{formatDateTime(record.recordedAt)}</td>
                  <td>{record.targetName}</td>
                  <td>{record.status}</td>
                  <td>{record.memo}</td>
                  <td>
                    <Link to={`/records/${record.id}/edit`}>編集</Link>{' '}
                    <button type="button" onClick={() => handleDelete(record)}>削除</button>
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

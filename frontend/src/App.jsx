import { Navigate, Route, Routes } from 'react-router'
import LoginPage from './pages/LoginPage.jsx'
import RecordFormPage from './pages/RecordFormPage.jsx'
import RecordListPage from './pages/RecordListPage.jsx'

// App.jsx には「どの URL でどの画面を表示するか」だけを書く
export default function App() {
  return (
    <Routes>
      {/* トップ（/）を開いたら、見守り記録の一覧へ移動する */}
      <Route path="/" element={<Navigate to="/records" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/records" element={<RecordListPage />} />
      {/* 登録と編集は同じ画面を使う。:id の部分は RecordFormPage で useParams を使って取り出す */}
      <Route path="/records/new" element={<RecordFormPage />} />
      <Route path="/records/:id/edit" element={<RecordFormPage />} />
    </Routes>
  )
}

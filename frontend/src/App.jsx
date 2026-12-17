import { Navigate, Route, Routes } from 'react-router'
import LoginPage from './pages/LoginPage.jsx'
import TemplateFormPage from './pages/TemplateFormPage.jsx'
import SampleHomePage from './pages/SampleHomePage.jsx'
import TemplateListPage from './pages/TemplateListPage.jsx'
import TemplatePreviewPage from './pages/TemplatePreviewPage.jsx'

// App.jsx には「どの URL でどの画面を表示するか」だけを書く
export default function App() {
  return (
    <Routes>
      {/* トップ（/）を開いたら、テンプレートの一覧へ移動する */}
      <Route path="/" element={<Navigate to="/templates" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/templates" element={<TemplateListPage />} />
      {/* 登録と編集は同じ画面を使う。:id の部分は TemplateFormPage で useParams を使って取り出す */}
      <Route path="/templates/new" element={<TemplateFormPage />} />
      <Route path="/templates/:id/edit" element={<TemplateFormPage />} />
      <Route path="/templates/:id/preview" element={<TemplatePreviewPage />} />
      {/* 完成サンプルホームページは、見るだけなのでログイン不要 */}
      <Route path="/sample" element={<SampleHomePage />} />
    </Routes>
  )
}

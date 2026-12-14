import { Navigate, Route, Routes } from 'react-router'
import LoginPage from './pages/LoginPage.jsx'
import MemberPage from './pages/MemberPage.jsx'

// App.jsx には「どの URL でどの画面を表示するか」だけを書く
export default function App() {
  return (
    <Routes>
      {/* トップ（/）を開いたら、会員情報の画面へ移動する */}
      <Route path="/" element={<Navigate to="/member" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/member" element={<MemberPage />} />
    </Routes>
  )
}

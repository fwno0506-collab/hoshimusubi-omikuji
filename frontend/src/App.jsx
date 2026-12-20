import { Route, Routes } from 'react-router'
import TopPage from './pages/TopPage.jsx'
import GuidePage from './pages/GuidePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import OpeningGate from './components/opening/OpeningGate.jsx'
import DrawPage from './pages/DrawPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import DetailPage from './pages/DetailPage.jsx'
import RankingPage from './pages/RankingPage.jsx'

// App.jsx には「どの URL でどの画面を表示するか」だけを書く
export default function App() {
  return (
    // 開いた最初は入口「タップして始める」。クリックは音の解錠だけに使い、8秒のオープニングPVが終わった瞬間にBGMが始まって画面へ進む（スキップ可）
    <OpeningGate>
      <Routes>
        {/* 紹介トップ・使い方・ランキングは、見るだけなのでログイン不要 */}
        <Route path="/" element={<TopPage />} />
        <Route path="/guide" element={<GuidePage />} />
        <Route path="/ranking" element={<RankingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/fortune" element={<DrawPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/history/:id" element={<DetailPage />} />
      </Routes>
    </OpeningGate>
  )
}

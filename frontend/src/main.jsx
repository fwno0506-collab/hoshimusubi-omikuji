import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.jsx'
import { initBgm } from './utils/bgm.js'

// 入口「タップして始める」のクリック判定は音の解錠だけに使い、BGMはオープニング終了時に開始する（ここでは見張りだけ用意）
initBgm()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter で包むと、アプリの中で React Router の機能（Routes・Link など）が使えるようになる */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

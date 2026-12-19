import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.jsx'
import { initBgm } from './utils/bgm.js'

// BGMは開いたらすぐ再生を試みる（曲の先読みもここで始める）
initBgm()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter で包むと、アプリの中で React Router の機能（Routes・Link など）が使えるようになる */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

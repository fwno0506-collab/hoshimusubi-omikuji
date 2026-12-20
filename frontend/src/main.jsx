import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.jsx'
import { initBgm } from './utils/bgm.js'

// BGMは曲を先読みし、オープニングが終わった瞬間に通常音量で即流す
initBgm()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter で包むと、アプリの中で React Router の機能（Routes・Link など）が使えるようになる */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

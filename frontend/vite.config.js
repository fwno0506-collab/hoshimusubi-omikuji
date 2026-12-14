import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // /api で始まるリクエストを Spring Boot（8080番ポート）に転送する。
    // ブラウザからは同じサーバー（5173番ポート）に送っているように見えるので、
    // ログインのセッションや CSRF トークンの Cookie をそのまま使える。
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})

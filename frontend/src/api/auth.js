import { apiGet, apiPostForm } from './client.js'

// ログイン状態を取得する → { loggedIn: true/false, loginId: 'member01' または null }
export function getAuthStatus() {
  return apiGet('/api/auth/status')
}

// ログインする（Spring Security のフォームログインなので、フォーム形式で送る）
export function login(loginId, password) {
  return apiPostForm('/api/login', { loginId, password })
}

// ログアウトする
export function logout() {
  return apiPostForm('/api/logout')
}

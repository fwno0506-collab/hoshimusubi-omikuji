import { apiGet, apiPostJson } from './client.js'

// ログイン中の会員の情報を取得する
export function getMember() {
  return apiGet('/api/member')
}

// 会員情報を更新する。form は { name, email, birthdate }
export function updateMember(form) {
  return apiPostJson('/api/member/update', form)
}

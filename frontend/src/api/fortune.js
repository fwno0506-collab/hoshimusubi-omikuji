import { apiGet, apiPostJson } from './client.js'

// 履歴の一覧（キーワードがあれば運勢で絞り込む）
export function getHistory(keyword) {
  const query = keyword ? `?keyword=${encodeURIComponent(keyword)}` : ''
  return apiGet(`/api/fortunes${query}`)
}

export function getFortune(id) {
  return apiGet(`/api/fortunes/${id}`)
}

// 占いを引く（結果はサーバーで決まって、データベースに保存される）
export function drawFortune(fortuneType) {
  return apiPostJson('/api/fortunes/draw', { fortuneType })
}

export function updateMemo(id, memo) {
  return apiPostJson(`/api/fortunes/${id}/update`, { memo })
}

export function deleteFortune(id) {
  return apiPostJson(`/api/fortunes/${id}/delete`, {})
}

// 次のおみくじと声mp3を先に用意してもらう（カード表示と声のタイミングを合わせるため）
export function prepareFortune() {
  return apiPostJson('/api/fortunes/prepare', {})
}

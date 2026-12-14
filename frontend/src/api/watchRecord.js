import { apiGet, apiPostJson } from './client.js'

// 見守り記録の一覧を取得する（新しい順）。
// keyword に対象者名の一部を渡すと、その名前を含む記録だけに絞り込む。空なら全件
export function getWatchRecords(keyword) {
  if (keyword) {
    // 日本語などをURLに入れるときは encodeURIComponent で変換しておく
    return apiGet('/api/watch-records?keyword=' + encodeURIComponent(keyword))
  }
  return apiGet('/api/watch-records')
}

// 見守り記録を1件取得する
export function getWatchRecord(id) {
  return apiGet(`/api/watch-records/${id}`)
}

// 見守り記録を登録する。form は { targetName, status, memo, recordedAt }
export function createWatchRecord(form) {
  return apiPostJson('/api/watch-records', form)
}

// 見守り記録を更新する。form は登録と同じ形
export function updateWatchRecord(id, form) {
  return apiPostJson(`/api/watch-records/${id}/update`, form)
}

// 見守り記録を削除する（送るデータはないので空のオブジェクトを渡す）
export function deleteWatchRecord(id) {
  return apiPostJson(`/api/watch-records/${id}/delete`, {})
}

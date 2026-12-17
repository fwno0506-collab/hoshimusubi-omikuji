import { apiGet, apiPostJson } from './client.js'

// テンプレートの一覧を取得する（新しい順）。
// keyword にタイトルの一部を渡すと、その言葉を含むテンプレートだけに絞り込む。空なら全件
export function getTemplates(keyword) {
  if (keyword) {
    // 日本語などをURLに入れるときは encodeURIComponent で変換しておく
    return apiGet('/api/templates?keyword=' + encodeURIComponent(keyword))
  }
  return apiGet('/api/templates')
}

// テンプレートを1件取得する
export function getTemplate(id) {
  return apiGet(`/api/templates/${id}`)
}

// テンプレートを登録する。form は { title, description, type, motionType, status }
export function createTemplate(form) {
  return apiPostJson('/api/templates', form)
}

// テンプレートを更新する。form は登録と同じ形
export function updateTemplate(id, form) {
  return apiPostJson(`/api/templates/${id}/update`, form)
}

// テンプレートを削除する（送るデータはないので空のオブジェクトを渡す）
export function deleteTemplate(id) {
  return apiPostJson(`/api/templates/${id}/delete`, {})
}

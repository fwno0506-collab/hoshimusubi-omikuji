// サーバー（Spring Boot）と通信するための共通処理。
// 画面のコンポーネントからは直接 fetch を呼ばず、auth.js や fortune.js を通して使う。

const CSRF_COOKIE_NAME = 'XSRF-TOKEN'
const CSRF_HEADER_NAME = 'X-XSRF-TOKEN'

// その時点の Cookie から CSRF トークンを読み出す。
// トークンはログイン・ログアウトのたびに入れ替わるので、起動時に1回だけ読んで保存せず、送信のたびに読み直す。
function getCsrfToken() {
  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(CSRF_COOKIE_NAME + '='))
  if (!cookie) {
    return null
  }
  return decodeURIComponent(cookie.substring(CSRF_COOKIE_NAME.length + 1))
}

// レスポンスを確認し、成功なら JSON を返す。失敗ならステータスコード（401 など）付きのエラーを投げる
async function handleResponse(response) {
  if (!response.ok) {
    const error = new Error(`サーバーからエラーが返りました（${response.status}）`)
    error.status = response.status
    throw error
  }
  const text = await response.text()
  return text ? JSON.parse(text) : null
}

// GET リクエスト（データの取得）。GET には CSRF トークンは要らない。
// 公開先（Render無料枠）は眠りから起きる間や再起動の直後に
// 接続できない・502/503/504 が返ることがあるので、少し待って何度か試し直す。
// 試し直さないと、履歴が保存されていても「履歴がありません」と表示されてしまう。
export async function apiGet(path) {
  let lastError = null
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      const response = await fetch(path)
      if ([502, 503, 504].includes(response.status) && attempt < 5) {
        await new Promise((resolve) => setTimeout(resolve, 3000))
        continue
      }
      return await handleResponse(response)
    } catch (error) {
      // 401や404など、サーバーが答えたエラーは試し直しても変わらないのでそのまま返す
      if (error.status) {
        throw error
      }
      lastError = error
      await new Promise((resolve) => setTimeout(resolve, 3000))
    }
  }
  throw lastError ?? new Error('サーバーに接続できませんでした')
}

// POST リクエストの共通処理。CSRF トークンと Content-Type（送るデータの形式）をヘッダーに付けて送る。
// 直接は使わず、下の apiPostForm・apiPostJson から呼ぶ
async function post(path, contentType, body) {
  // トークンの Cookie がまだない場合（ログアウト直後など）は、先に GET を1回送って受け取る
  if (!getCsrfToken()) {
    await fetch('/api/auth/status')
  }

  const headers = {}
  headers['Content-Type'] = contentType
  headers[CSRF_HEADER_NAME] = getCsrfToken()

  const response = await fetch(path, { method: 'POST', headers, body })
  return handleResponse(response)
}

// フォーム形式で POST する（ログイン・ログアウト。Spring Security はこの形式で受け取る）。
// params は { loginId: 'member01', password: '...' } のようなオブジェクト。送る値がなければ省略できる
export function apiPostForm(path, params = {}) {
  return post(path, 'application/x-www-form-urlencoded', new URLSearchParams(params))
}

// JSON 形式で POST する（占いを引く・メモの更新など、自分で作った API）。
// data は { title: '...', status: '...' } のようなオブジェクト
export function apiPostJson(path, data) {
  return post(path, 'application/json', JSON.stringify(data))
}

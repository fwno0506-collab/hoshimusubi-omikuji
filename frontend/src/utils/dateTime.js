// 日時の表示・入力に使う小さな関数たち（外部ライブラリは使わない）

// 数字を2桁の文字列にする（例：9 → '09'）
function twoDigits(number) {
  return String(number).padStart(2, '0')
}

// サーバーから受け取った日時を、読みやすい形にする。
// 例：'2026-12-14T09:00:00' → '2026/12/14 09:00'
// 文字列の位置で切り出すだけなので、タイムゾーンのずれは起きない
export function formatDateTime(text) {
  if (!text) {
    return ''
  }
  const year = text.substring(0, 4)
  const month = text.substring(5, 7)
  const day = text.substring(8, 10)
  const time = text.substring(11, 16) // 'HH:mm' の部分
  return `${year}/${month}/${day} ${time}`
}

// 今の日時を、<input type="datetime-local"> に入れられる形にする。
// 例：'2026-12-14T09:00'
export function getNowForInput() {
  const now = new Date()
  const date = `${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}`
  const time = `${twoDigits(now.getHours())}:${twoDigits(now.getMinutes())}`
  return `${date}T${time}`
}

// サーバーから受け取った日時を、<input type="datetime-local"> に入れられる形にする。
// 例：'2026-12-14T09:00:00' → '2026-12-14T09:00'（秒を取り除く）
export function toInputValue(text) {
  if (!text) {
    return ''
  }
  return text.substring(0, 16)
}

// 入力欄の日時を、サーバーに送る形にする。
// 例：'2026-12-14T09:00' → '2026-12-14T09:00:00'（秒がなければ ':00' を付ける）
export function toServerValue(inputValue) {
  if (inputValue.length === 16) {
    return inputValue + ':00'
  }
  return inputValue
}

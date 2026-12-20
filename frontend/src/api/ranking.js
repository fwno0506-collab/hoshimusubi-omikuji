import { apiGet } from './client.js'

// 2027年最強運ランキングの順位を取得する
// 例: getRanking('乙女座', '亥', 'O') → { rank: 283, zodiac: '乙女座', eto: '亥', blood: 'O' }
export function getRanking(zodiac, eto, blood) {
  const query = new URLSearchParams({ zodiac, eto, blood })
  return apiGet(`/api/ranking?${query.toString()}`)
}

// Gregorian civil dates are plain ISO strings. Physical instants are Unix milliseconds.
import { terms } from './terms.js'
import { standardTime, fromWall, toWall, solarTime } from './korea.js'
import { solarToLunar } from './lunar.js'

export const stems = '갑을병정무기경신임계',
  branches = '자축인묘진사오미신유술해'
export const hanS = '甲乙丙丁戊己庚辛壬癸',
  hanB = '子丑寅卯辰巳午未申酉戌亥'
export const elements = '목화토금수'
export const mainStem = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8] // 지장간 정기
export const element = (s) => Math.floor(s / 2)
export const pad = (n) => String(n).padStart(2, '0')
export const dayMs = 86400000
const yearMs = 365.2422 * dayMs
const mod = (n, b) => ((n % b) + b) % b
const pair = (n) => ({ s: mod(n, 10), b: mod(n, 12) })
export const name = (p) => stems[p.s] + branches[p.b]
export const han = (p) => hanS[p.s] + hanB[p.b]
const gods = [
  ['비견', '겁재'],
  ['식신', '상관'],
  ['편재', '정재'],
  ['편관', '정관'],
  ['편인', '정인'],
]
export function god(me, other) {
  return gods[mod(element(other) - element(me), 5)][(me + other) % 2]
}
export const addDays = (date, n) => new Date(Date.parse(date) + n * dayMs).toISOString().slice(0, 10)
export const dayPillar = (date) => pair((Date.parse(date) - Date.UTC(2000, 0, 7)) / dayMs)
export const boundaries = terms.filter((t) => t.longitude % 30 === 15)
export function termPair(ms, list = boundaries) {
  let lo = 0,
    hi = list.length
  while (lo < hi) {
    const i = Math.floor((lo + hi) / 2)
    if (list[i].ms <= ms) lo = i + 1
    else hi = i
  }
  if (!lo || lo === list.length) throw RangeError('계산 가능한 절기 범위를 벗어났어요.')
  return [list[lo - 1], list[lo]]
}
export function season(ms) {
  const [prev, next] = termPair(ms)
  const yr = new Date(prev.ms).getUTCFullYear() - (prev.name === '소한' ? 1 : 0)
  const year = pair(yr - 1984)
  const index = mod((prev.longitude - 315) / 30, 12)
  const month = { s: (year.s * 2 + 2 + index) % 10, b: (2 + index) % 12 }
  return { prev, next, year, month, yr }
}
export function pillarsAt(ms, { longitude = null, rollover = 0, unknown = false } = {}) {
  const { year, month, prev, next } = season(ms)
  const local = longitude == null ? standardTime(ms) : solarTime(ms, longitude)
  const h = Number(local.time.slice(0, 2))
  const date = h === 23 && rollover === 23 ? addDays(local.date, 1) : local.date
  const day = dayPillar(date)
  const b = Math.floor((h + 1) / 2) % 12
  const hour = unknown ? null : { s: (day.s * 2 + b) % 10, b }
  return { natal: { year, month, day, hour }, ms, local, date, prev, next }
}
export function counts(natal) {
  const totals = [0, 0, 0, 0, 0]
  for (const p of Object.values(natal))
    if (p) {
      totals[element(p.s)]++
      totals[element(mainStem[p.b])]++
    }
  return totals
}
function signature(chart) {
  return Object.values(chart.natal).filter(Boolean).map(name).join('')
}
// A missing birth hour never becomes a noon pillar. Enumerate possible year/month/day
// combinations, including split days at a term, a calendar change or solar midnight.
export function charts(input) {
  const { date, time, longitude = null, rollover = 0 } = input
  solarToLunar(date)
  if (
    ![0, 23].includes(rollover) ||
    (longitude !== null && !(Number.isFinite(longitude) && longitude >= 124 && longitude <= 132))
  )
    throw RangeError('출생지 또는 날짜 기준을 확인해 주세요.')
  const unknown = time == null
  const options = { longitude, rollover, unknown }
  if (!unknown) {
    const times = fromWall(date, time)
    // The first minute of Korean standard time started at 00:02:08.
    const partial = date === '1908-04-01' && time === '00:02' ? 8000 : 0
    if (partial) times.push(Date.parse('1908-03-31T15:32:08Z'))
    if (!times.length)
      throw RangeError(
        '시각을 확인해 주세요. 표준시 변경이나 서머타임으로 건너뛴 시각은 입력할 수 없어요.',
      )
    const list = []
    for (const ms of times) {
      const last = ms + 59999 - partial,
        end = pillarsAt(last, options)
      const slices = [pillarsAt(ms, options)]
      while (signature(slices.at(-1)) !== signature(end)) {
        const current = slices.at(-1)
        let left = current.ms,
          right = last
        while (right - left > 1) {
          const mid = Math.floor((left + right) / 2)
          if (signature(pillarsAt(mid, options)) === signature(current)) left = mid
          else right = mid
        }
        slices.push(pillarsAt(right, options))
      }
      const point = (t) =>
        time +
        ':' +
        pad(Math.floor((t - ms + partial) / 1000)) +
        (mod(t, 1000) ? '.' + String(mod(t, 1000)).padStart(3, '0') : '')
      const which = times.length === 2 ? (ms === times[0] ? '첫 번째 시각' : '두 번째 시각') : ''
      slices.forEach((chart, i) => {
        const part =
          slices.length === 1
            ? which || time
            : (which ? which + ' · ' : '') +
              (!i
                ? point(slices[1].ms) + ' 이전'
                : i === slices.length - 1
                  ? point(chart.ms) + ' 이후'
                  : point(chart.ms) + ' – ' + point(slices[i + 1].ms))
        list.push({ ...chart, label: part })
      })
    }
    return list
  }
  const noon = fromWall(date, '12:00')[0]
  // Find the first and last instants of the legal day without assuming that midnight exists.
  const edge = (d) => {
    let l = noon - 2 * dayMs,
      r = noon + 2 * dayMs
    while (r - l > 1) {
      const mid = Math.floor((l + r) / 2)
      if (toWall(mid).date < d) l = mid
      else r = mid
    }
    return r
  }
  const start = edge(date),
    end = edge(addDays(date, 1))
  const cuts = [start]
  const target = (ms) => pillarsAt(ms, options).date
  let a = start
  // Date is monotone in standard/solar time apart from a historical backward
  // clock change. Scan in 10-minute windows and refine any change to the ms.
  while (a < end - 1) {
    const b = Math.min(a + 600000, end - 1)
    const previous = target(a)
    if (previous !== target(b)) {
      let l = a,
        r = b
      while (r - l > 1) {
        const mid = Math.floor((l + r) / 2)
        if (target(mid) === previous) l = mid
        else r = mid
      }
      cuts.push(r)
    }
    a = b
  }
  const term = termPair(start)[1]
  if (term.ms < end) cuts.push(term.ms)
  cuts.push(end)
  const ordered = [...new Set(cuts)].sort((a, b) => a - b)
  const stamp = (ms) =>
    toWall(ms).time + ':' + pad(Math.floor(mod(ms + toWall(ms).offset * 60000, 60000) / 1000))
  return ordered.slice(0, -1).map((a, i) => {
    const b = ordered[i + 1]
    return {
      ...pillarsAt(Math.floor((a + b) / 2), options),
      from: a,
      until: b,
      label:
        (a === start && stamp(a).endsWith(':00') ? toWall(a).time : stamp(a)) +
        ' – ' +
        (b === end ? '24:00' : stamp(b)),
    }
  })
}

export function decades(chart, sex) {
  if (!['m', 'f'].includes(sex)) throw RangeError('대운 방향을 정하려면 성별을 선택해 주세요.')
  const { natal, prev, next, ms } = chart
  const forward = (natal.year.s % 2 === 0) === (sex === 'm')
  const direction = forward ? 1 : -1,
    term = forward ? next : prev
  const offset = Math.abs(term.ms - ms) / dayMs / 3
  const rows = Array.from({ length: 14 }, (_, i) => {
    const shift = direction * (i + 1)
    const pillar = { s: mod(natal.month.s + shift, 10), b: mod(natal.month.b + shift, 12) }
    const age = offset + 10 * i
    const start = Math.round(ms + age * yearMs)
    const end = Math.round(ms + (age + 10) * yearMs)
    return { age, pillar, start, end }
  })
  return { forward, term, rows, offset }
}

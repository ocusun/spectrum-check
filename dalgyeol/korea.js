// IANA tzdb 2026c, Asia/Seoul. [first UTC instant, seconds east of UTC, summer time].
// The pre-standard LMT offset was +08:27:52. Zone label changes alone are omitted.
const periods = [
  [null, 30472, false],
  ['1908-03-31T15:32:08Z', 30600, false],
  ['1911-12-31T15:30:00Z', 32400, false],
  ['1948-05-31T15:00:00Z', 36000, true],
  ['1948-09-12T14:00:00Z', 32400, false],
  ['1949-04-02T15:00:00Z', 36000, true],
  ['1949-09-10T14:00:00Z', 32400, false],
  ['1950-03-31T15:00:00Z', 36000, true],
  ['1950-09-09T14:00:00Z', 32400, false],
  ['1951-05-05T15:00:00Z', 36000, true],
  ['1951-09-08T14:00:00Z', 32400, false],
  ['1954-03-20T15:00:00Z', 30600, false],
  ['1955-05-04T15:30:00Z', 34200, true],
  ['1955-09-08T14:30:00Z', 30600, false],
  ['1956-05-19T15:30:00Z', 34200, true],
  ['1956-09-29T14:30:00Z', 30600, false],
  ['1957-05-04T15:30:00Z', 34200, true],
  ['1957-09-21T14:30:00Z', 30600, false],
  ['1958-05-03T15:30:00Z', 34200, true],
  ['1958-09-20T14:30:00Z', 30600, false],
  ['1959-05-02T15:30:00Z', 34200, true],
  ['1959-09-19T14:30:00Z', 30600, false],
  ['1960-04-30T15:30:00Z', 34200, true],
  ['1960-09-17T14:30:00Z', 30600, false],
  ['1961-08-09T15:30:00Z', 32400, false],
  ['1987-05-09T17:00:00Z', 36000, true],
  ['1987-10-10T17:00:00Z', 32400, false],
  ['1988-05-07T17:00:00Z', 36000, true],
  ['1988-10-08T17:00:00Z', 32400, false],
].map(([utc, seconds, summer]) => ({
  start: utc ? Date.parse(utc) : -Infinity,
  seconds,
  summer,
}))
const offsets = [...new Set(periods.map((period) => period.seconds))].sort((a, b) => b - a)

function periodAt(ms) {
  if (!Number.isFinite(ms)) throw new RangeError('시각을 확인해 주세요.')
  let i = periods.length - 1
  while (periods[i].start > ms) i--
  return periods[i]
}

// An overlap has two solutions. Never let a host's local zone resolve it silently.
export function fromWall(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return []
  const label = date + 'T' + time
  const wall = Date.parse(label + ':00Z')
  if (!Number.isFinite(wall) || new Date(wall).toISOString().slice(0, 16) !== label) return []
  const matches = []
  for (const seconds of offsets) {
    const ms = wall - seconds * 1000
    if (periodAt(ms).seconds === seconds) matches.push(ms)
  }
  return matches
}

function clock(ms, offset) {
  // Date truncates negative fractional ms toward zero. Floor explicitly before 1970, too.
  const iso = new Date(Math.floor(ms + offset * 60_000)).toISOString()
  return { date: iso.slice(0, 10), time: iso.slice(11, 16), offset }
}

export function toWall(ms) {
  return clock(ms, periodAt(ms).seconds / 60)
}

export function standardTime(ms) {
  const { seconds, summer } = periodAt(ms)
  return clock(ms, seconds / 60 - (summer ? 60 : 0))
}

// Meeus, Astronomical Algorithms, ch. 25 and 28. See docs/korea.md for limits.
const rad = Math.PI / 180
const sin = (degrees) => Math.sin(degrees * rad)
const cos = (degrees) => Math.cos(degrees * rad)

function equationOfTime(ms) {
  const t = (ms - Date.UTC(2000, 0, 1, 12)) / (36525 * 86_400_000) // J2000
  const u = t + 1 // J1900 for planetary and lunar perturbations
  const mean = (280.46646 + t * (36000.76983 + 0.0003032 * t)) % 360
  const anomaly = 357.52911 + t * (35999.05029 - 0.0001537 * t)
  const center =
    (1.914602 - t * (0.004817 + 0.000014 * t)) * sin(anomaly) +
    (0.019993 - 0.000101 * t) * sin(2 * anomaly) +
    0.000289 * sin(3 * anomaly)
  const perturbation =
    0.00134 * cos(153.23 + 22518.7541 * u) +
    0.00154 * cos(216.57 + 45037.5082 * u) +
    0.002 * cos(312.69 + 32964.3577 * u) +
    0.00179 * sin(350.74 + 445267.1142 * u - 0.00144 * u * u) +
    0.00178 * sin(231.19 + 20.2 * u)
  const node = 125.04 - 1934.136 * t
  const nutation = -0.00478 * sin(node)
  const seconds = 21.448 - t * (46.815 + t * (0.00059 - 0.001813 * t))
  const obliquity = 23 + (26 + seconds / 60) / 60 + 0.00256 * cos(node)
  const lambda = mean + center + perturbation - 0.00569 + nutation
  const rightAscension = Math.atan2(cos(obliquity) * sin(lambda), cos(lambda)) / rad
  const difference = mean - 0.0057183 - rightAscension + nutation * cos(obliquity)
  return 4 * (((difference + 540) % 360) - 180)
}

export function solarTime(ms, longitude) {
  if (!Number.isFinite(longitude) || Math.abs(longitude) > 180) {
    throw new RangeError('출생지 경도를 확인해 주세요.')
  }
  const equation = equationOfTime(ms)
  // Starting from UTC already removes the legal offset and any DST exactly once.
  return { ...clock(ms, 4 * longitude + equation), equation }
}

// GeoNames KR, selected localities, translated and rounded to 0.001°.
// https://www.geonames.org/ • https://creativecommons.org/licenses/by/4.0/
export const cities = [
  { name: '서울', longitude: 126.978 },
  { name: '부산', longitude: 129.03 },
  { name: '대구', longitude: 128.601 },
  { name: '인천', longitude: 126.705 },
  { name: '광주', longitude: 126.916 },
  { name: '대전', longitude: 127.385 },
  { name: '울산', longitude: 129.312 },
  { name: '세종', longitude: 127.292 },
  { name: '수원', longitude: 127.032 },
  { name: '성남', longitude: 127.138 },
  { name: '화성', longitude: 126.817 },
  { name: '평택', longitude: 127.089 },
  { name: '안양', longitude: 126.927 },
  { name: '안산', longitude: 126.822 },
  { name: '부천', longitude: 126.783 },
  { name: '고양', longitude: 126.835 },
  { name: '의정부', longitude: 127.047 },
  { name: '파주', longitude: 126.773 },
  { name: '이천', longitude: 127.442 },
  { name: '춘천', longitude: 127.729 },
  { name: '원주', longitude: 127.945 },
  { name: '강릉', longitude: 128.872 },
  { name: '속초', longitude: 128.592 },
  { name: '청주', longitude: 127.49 },
  { name: '충주', longitude: 127.929 },
  { name: '천안', longitude: 127.152 },
  { name: '서산', longitude: 126.452 },
  { name: '전주', longitude: 127.148 },
  { name: '군산', longitude: 126.711 },
  { name: '익산', longitude: 126.954 },
  { name: '목포', longitude: 126.392 },
  { name: '순천', longitude: 127.488 },
  { name: '여수', longitude: 127.662 },
  { name: '포항', longitude: 129.365 },
  { name: '경주', longitude: 129.212 },
  { name: '구미', longitude: 128.336 },
  { name: '안동', longitude: 128.73 },
  { name: '창원', longitude: 128.681 },
  { name: '김해', longitude: 128.881 },
  { name: '진주', longitude: 128.085 },
  { name: '거제', longitude: 128.706 },
  { name: '제주', longitude: 126.522 },
  { name: '서귀포', longitude: 126.562 },
  { name: '울릉도', longitude: 130.861 },
  { name: '독도', longitude: 131.867 },
]

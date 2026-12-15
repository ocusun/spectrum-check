// 한국 음력 월 정보. Source: korean-lunar-calendar 0.4.0, © 2022 Jinil Lee (MIT).
// Reproduction and full license: docs/lunar.md, docs/lunar-LICENSE.txt.
// 0/1: 평달 29/30일, S/L: 윤달 29/30일. 1899년은 12월부터, X는 2050년 11월 18일까지.
const years = [
  '1', '01001011S1101', '010010101110', '101001010111', // 1899–1902
  '01010S1001101', '110100100110', '110110010101', '0110L01010101', // 1903–1906
  '010101101010', '100110101101', '01S0101011101', '010010101110', // 1907–1910
  '101001S011011', '101001001101', '110100100101', '11011S0101001', // 1911–1914
  '101101010101', '010101101010', '10S1011011010', '100101011101', // 1915–1918
  '0100101S11011', '010010011011', '101001001011', '10110S1001011', // 1919–1922
  '011010101001', '101011010100', '1011S10110101', '001010110110', // 1923–1926
  '100101011011', '01S0100110111', '010010010111', '011001S010110', // 1927–1930
  '111001001010', '111010100101', '01101L0101001', '010110110101', // 1931–1934
  '001010110110', '100L010101110', '100100101110', '1100100L01101', // 1935–1938
  '110010010101', '110101001010', '110110L001010', '101101101001', // 1939–1942
  '010101101101', '0010L01011011', '001001011101', '100100101101', // 1943–1946
  '11S0100101011', '101010010101', '1101010S10101', '101101001010', // 1947–1950
  '101101010101', '01010L1010101', '010011011011', '001001011011', // 1951–1954
  '100L001010111', '010100101011', '10101001S1011', '011010010101', // 1955–1958
  '011010101010', '101011S101010', '101010110101', '010010110110', // 1959–1962
  '1010S10101110', '101001010111', '010100100111', '011S100100110', // 1963–1966
  '110110010101', '0110101S10101', '010101101010', '100110101101', // 1967–1970
  '01001S1011101', '010010101110', '101001001110', '1101S01001101', // 1971–1974
  '110100100101', '11010101S1001', '101101010100', '110101101010', // 1975–1978
  '100101L011010', '100101011011', '010010011011', '1010S10011011', // 1979–1982
  '101001001011', '1011001001S11', '011010100101', '011011010100', // 1983–1986
  '101101S110101', '001010110110', '100101011011', '01001S0110111', // 1987–1990
  '010010010111', '011001001011', '011S101001010', '111010100101', // 1991–1994
  '01101101S1001', '010110101101', '001010110110', '10010S1101110', // 1995–1998
  '100100101110', '110010010110', '1110S10010101', '110101001010', // 1999–2002
  '110110100101', '01S1101010101', '010101101100', '1010101S11011', // 2003–2006
  '001001011101', '100100101101', '11001S0101011', '101010010101', // 2007–2010
  '101101001010', '101L101001010', '101101010101', '010101011S101', // 2011–2014
  '010010111010', '101001011011', '01010S1010111', '010100101011', // 2015–2018
  '101010010101', '1011S10010101', '011010101010', '101011010101', // 2019–2022
  '01S1010110101', '010010110110', '101001S101110', '101001010111', // 2023–2026
  '010100100111', '01101S0100110', '110110010011', '010110101010', // 2027–2030
  '101S101101010', '100101101101', '01001010111S1', '010010101110', // 2031–2034
  '101001001101', '110100L001101', '110100100101', '110101010010', // 2035–2038
  '11011S1010100', '101101101010', '100101101101', '01S0101011011', // 2039–2042
  '010010011011', '1010010S10111', '101001001011', '101100100101', // 2043–2046
  '10110L0100101', '011011010100', '101011011010', '100L0101101X', // 2047–2050
]

// UTC is only an integer day index for calendar dates. Never convert a birth
// instant here. The calendar follows the entered civil date, before 시각 보정.
const dayMs = 86_400_000
const months = []
let next = Date.UTC(1900, 0, 1)
const byYear = years.map((row, i) => {
  const year = 1899 + i
  let month = i === 0 ? 11 : 0
  return Array.from(row, (code) => {
    const leap = code === 'S' || code === 'L'
    if (!leap) month++
    const days = code === 'X' ? 18 : code === '1' || code === 'L' ? 30 : 29
    const entry = { year, month, leap, days, start: next }
    months.push(entry)
    next += days * dayMs
    return entry
  })
})

function monthList(year) {
  if (!Number.isInteger(year) || year < 1899 || year > 2050) {
    throw new RangeError('음력은 1899년 12월 1일부터 2050년 11월 18일까지 지원해요.')
  }
  return byYear[year - 1899]
}

// 'days' is capped at the last supported day of the final month.
export function lunarMonths(year) {
  return monthList(year).map(({ month, leap, days }) => ({ month, leap, days }))
}

export function lunarToSolar(input) {
  const { year, month, day, leap = false } = input ?? {}
  const list = monthList(year)
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError('태어난 달은 1월부터 12월 사이로 입력해 주세요.')
  }
  if (typeof leap !== 'boolean') throw new RangeError('평달인지 윤달인지 선택해 주세요.')
  const entry = list.find((m) => m.month === month && m.leap === leap)
  if (!entry) {
    if (leap) throw new RangeError(`${year}년에는 윤${month}월이 없어요. 평달인지 확인해 주세요.`)
    throw new RangeError('음력은 1899년 12월 1일부터 2050년 11월 18일까지 지원해요.')
  }
  if (!Number.isInteger(day) || day < 1 || day > entry.days) {
    if (entry.days === 18) throw new RangeError('음력은 2050년 11월 18일까지 지원해요.')
    throw new RangeError(`음력 ${year}년 ${leap ? '윤' : ''}${month}월은 1일부터 ${entry.days}일까지예요.`)
  }
  return new Date(entry.start + (day - 1) * dayMs).toISOString().slice(0, 10)
}

export function solarToLunar(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    throw new RangeError('양력 날짜를 연도 네 자리, 월과 일 두 자리로 입력해 주세요.')
  }
  const [y, m, d] = iso.split('-').map(Number)
  const time = Date.UTC(y, m - 1, d)
  if (new Date(time).toISOString().slice(0, 10) !== iso) {
    throw new RangeError('양력 달력에 없는 날짜예요. 월과 일을 확인해 주세요.')
  }
  if (time < months[0].start || time >= next) {
    throw new RangeError('양력은 1900년 1월 1일부터 2050년 12월 31일까지 지원해요.')
  }
  // Last lunar month beginning on or before the given day.
  let lo = 0, hi = months.length
  while (lo + 1 < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (months[mid].start <= time) lo = mid
    else hi = mid
  }
  const { year, month, leap, start } = months[lo]
  return { year, month, day: 1 + (time - start) / dayMs, leap }
}

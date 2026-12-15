import test from 'node:test'
import assert from 'node:assert/strict'
import { lunarToSolar, solarToLunar, lunarMonths } from '../lunar.js'

test('한국 달력의 설·추석, 평달·윤달, 범위의 양 끝을 양방향으로 변환한다', () => {
  for (const [solar, year, month, day, leap = false] of [
    ['1900-01-01', 1899, 12, 1],
    ['1900-01-31', 1900, 1, 1],
    ['1945-08-15', 1945, 7, 8],
    ['2012-04-21', 2012, 3, 1, true], // 중국 음력과 다른 한국의 윤3월
    ['2012-05-21', 2012, 4, 1],
    ['2017-06-24', 2017, 5, 1, true],
    ['2023-03-22', 2023, 2, 1, true],
    ['2024-02-10', 2024, 1, 1],
    ['2024-09-17', 2024, 8, 15],
    ['2025-01-29', 2025, 1, 1],
    ['2025-06-25', 2025, 6, 1],
    ['2025-07-25', 2025, 6, 1, true],
    ['2025-10-06', 2025, 8, 15],
    ['2026-02-17', 2026, 1, 1],
    ['2026-09-25', 2026, 8, 15],
    ['2033-12-22', 2033, 11, 1, true],
    ['2050-12-31', 2050, 11, 18],
  ]) {
    const lunar = { year, month, day, leap }
    assert.deepEqual(solarToLunar(solar), lunar)
    assert.equal(lunarToSolar(lunar), solar)
  }
})

test('범위 밖 날짜, 없는 날과 윤달, 부정확한 자료형을 자동 보정하지 않는다', () => {
  for (const iso of [
    '1899-12-31',
    '2051-01-01',
    '1900-02-29',
    '2024-02-30',
    '2024-04-31',
    '2024-00-00',
    '2024-13-01',
    '2024-1-1',
    '2024-02-01T00:00:00Z',
    20240201,
    null,
  ]) {
    assert.throws(() => solarToLunar(iso), RangeError)
  }
  assert.equal(lunarToSolar({ year: 2025, month: 6, day: 30 }), '2025-07-24')
  for (const [year, month, day, leap = false] of [
    [1899, 11, 30],
    [2050, 11, 19],
    [2050, 12, 1],
    [2051, 1, 1],
    [2025, 6, 30, true],
    [2025, 5, 1, true],
    [2024, 2, 1, true],
    [2025, 1, 0],
    [2025, 13, 1],
    [2025, 1, 1.5],
    [2025, 6, 1, 'false'],
    ['2025', 1, 1],
  ]) {
    assert.throws(() => lunarToSolar({ year, month, day, leap }), RangeError)
  }
  assert.throws(() => lunarToSolar(null), RangeError)
  assert.throws(() => lunarMonths(2051), RangeError)
})

test('지원 구간 전체 55,152일에서 음력 순서와 일수가 맞고 양방향으로 일치한다', () => {
  let total = 0
  for (let year = 1899; year <= 2050; year++) {
    const list = lunarMonths(year)
    let expectedMonth = year === 1899 ? 11 : 0
    assert.ok(list.filter((m) => m.leap).length <= 1)
    for (const { month, leap, days } of list) {
      if (!leap) expectedMonth++
      assert.equal(month, expectedMonth)
      if (year === 2050 && month === 11) assert.equal(days, 18)
      else assert.ok(days === 29 || days === 30)
      for (let day = 1; day <= days; day++) {
        const solar = new Date(Date.UTC(1900, 0, 1 + total)).toISOString().slice(0, 10)
        const lunar = { year, month, leap, day }
        assert.equal(lunarToSolar(lunar), solar)
        assert.deepEqual(solarToLunar(solar), lunar)
        total++
      }
    }
    assert.equal(expectedMonth, year === 2050 ? 11 : 12)
  }
  assert.equal(total, 55152)
})

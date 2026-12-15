import test from 'node:test'
import assert from 'node:assert/strict'
import { cities, fromWall, toWall, standardTime, solarTime } from '../korea.js'

test('경도에 따른 서울 지방시와 1908·1912·1954·1961년 표준시 변경을 반영한다', () => {
  assert.deepEqual(fromWall('1908-03-31', '23:59'), [Date.parse('1908-03-31T15:31:08Z')])
  assert.deepEqual(fromWall('1908-04-01', '00:02'), [])
  assert.deepEqual(toWall(Date.parse('1908-03-31T15:32:08Z')), {
    date: '1908-04-01',
    time: '00:02',
    offset: 510,
  })
  assert.deepEqual(fromWall('1912-01-01', '00:29'), [])
  assert.deepEqual(fromWall('1912-01-01', '00:30'), [Date.parse('1911-12-31T15:30Z')])
  assert.deepEqual(fromWall('1954-03-20', '23:30'), [
    Date.parse('1954-03-20T14:30Z'),
    Date.parse('1954-03-20T15:00Z'),
  ])
  assert.deepEqual(fromWall('1961-08-10', '00:29'), [])
  assert.deepEqual(fromWall('1961-08-10', '00:30'), [Date.parse('1961-08-09T15:30Z')])
})

test('서머타임으로 빠진 시각과 두 번 온 시각을 모두 구분한다', () => {
  assert.deepEqual(fromWall('1948-06-01', '00:00'), [])
  assert.deepEqual(fromWall('1948-09-12', '23:45'), [
    Date.parse('1948-09-12T13:45Z'),
    Date.parse('1948-09-12T14:45Z'),
  ])
  assert.deepEqual(fromWall('1956-05-20', '00:42'), [])
  assert.deepEqual(fromWall('1987-05-10', '02:59'), [])
  assert.deepEqual(fromWall('1988-05-08', '02:30'), [])
  const pair = fromWall('1988-10-09', '02:15')
  assert.deepEqual(pair, [Date.parse('1988-10-08T16:15Z'), Date.parse('1988-10-08T17:15Z')])
  assert.deepEqual(
    pair.map((ms) => toWall(ms).offset),
    [600, 540],
  )
  assert.deepEqual(
    pair.map((ms) => standardTime(ms).time),
    ['01:15', '02:15'],
  )
})

test('표준시에서는 서머타임 1시간만 빼며 날짜도 바뀔 수 있다', () => {
  const [ms] = fromWall('1956-06-16', '00:10')
  assert.deepEqual(toWall(ms), { date: '1956-06-16', time: '00:10', offset: 570 })
  assert.deepEqual(standardTime(ms), { date: '1956-06-15', time: '23:10', offset: 510 })
  assert.deepEqual(standardTime(0), { date: '1970-01-01', time: '09:00', offset: 540 })
})

test('잘못된 날짜나 시각은 자동 보정하지 않는다', () => {
  for (const [date, time] of [
    ['1900-02-29', '12:00'],
    ['2024-04-31', '00:00'],
    ['2024-02-29', '24:00'],
    ['2024-01-01', '23:60'],
  ]) {
    assert.deepEqual(fromWall(date, time), [])
  }
  assert.deepEqual(fromWall('2000-02-29', '23:59'), [Date.parse('2000-02-29T14:59Z')])
  assert.throws(() => solarTime(0, NaN), RangeError)
})

test('진태양시는 경도와 균시차를 더한 뒤 분 단위로 내림한다', () => {
  assert.equal(cities.length, new Set(cities.map((city) => city.name)).size)
  const { longitude } = cities.find((city) => city.name === '서울')
  const [ms] = fromWall('2024-02-11', '00:10')
  const result = solarTime(ms, longitude)
  assert.equal(result.date, '2024-02-10')
  assert.equal(result.time, '23:23')
  assert.equal(result.offset, 4 * longitude + result.equation)
  assert.equal(solarTime(fromWall('1988-07-15', '00:10')[0], longitude).time, '22:32')
  assert.equal(solarTime(ms, longitude + 1).time, '23:27')
})

test('균시차를 JPL DE440과 Skyfield로 구한 정오 표본과 2초 이내로 대조한다', () => {
  // At UT1 12:00, wrap(GAST - apparent geocentric right ascension) in hours × 60.
  for (const [date, minutes] of [
    ['1900-02-11', -14.45416],
    ['1936-11-03', 16.39201],
    ['1956-06-16', -0.57075],
    ['1987-04-15', -0.1643],
    ['2000-11-03', 16.42911],
    ['2024-02-11', -14.19323],
    ['2024-11-03', 16.45038],
    ['2026-04-15', -0.0059],
    ['2050-06-16', -0.81642],
  ]) {
    const { equation } = solarTime(Date.parse(date + 'T12:00Z'), 127)
    assert.ok(Math.abs(equation - minutes) * 60 < 2, date)
  }
})

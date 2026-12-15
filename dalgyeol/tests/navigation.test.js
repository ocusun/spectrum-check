import test from 'node:test'
import assert from 'node:assert/strict'
import { move, dayPanel, decadePanel, natalPanel } from '../ui.js'
import { charts, season, name } from '../engine.js'
import { fromWall, toWall } from '../korea.js'

test('절입 가까이에서 월운과 연운을 이동할 때 다음 구간을 그대로 잇는다', () => {
  const at = (d) => season(fromWall(d, '12:00')[0])
  for (const d of ['2000-02-29', '2024-02-04', '2024-02-05', '2024-04-04', '2025-02-03', '2025-12-31']) {
    const current = at(d)
    for (const sign of [-1, 1]) {
      const month = at(move(d, 'solarMonth', sign))
      assert.equal((month.month.b - current.month.b + 12) % 12, sign === 1 ? 1 : 11)
      const year = at(move(d, 'solarYear', sign))
      assert.equal(year.yr, current.yr + sign)
    }
  }
  assert.equal(move('2024-01-31', 'month', 1), '2024-02-29')
  assert.equal(move('2050-12-31', 'day', 1), '2050-12-31')
  assert.equal(move('1900-01-01', 'day', -1), '1900-01-01')
})

test('1908년 경도 기준 개정으로 8초부터 시작하는 첫 1분을 허용한다', () => {
  assert.throws(() => charts({ date: '1908-04-01', time: '00:01' }), RangeError)
  const [first] = charts({ date: '1908-04-01', time: '00:02' })
  assert.equal(new Date(first.ms).toISOString(), '1908-03-31T15:32:08.000Z')
  assert.equal(toWall(first.ms).time, '00:02')
  assert.match(charts({ date: '1908-04-01', time: null })[0].label, /00:02:08/)
})

test('지원 시작과 종료 연도 및 입춘 시각 미상도 모든 풀이에 이용 가능하다', () => {
  for (const date of ['1900-01-01', '2024-02-04', '2050-12-31']) {
    const p = { date, time: null, sex: 'f' }
    for (const c of charts(p)) {
      assert.equal(c.natal.hour, null)
      assert.equal(name(c.natal.day).length, 2)
      const panels = [
        natalPanel(c),
        decadePanel(c, p, null),
        dayPanel(c.natal, date, 'day', true),
        ...['day', 'month', 'year'].map((k) => dayPanel(c.natal, date, k, false)),
      ]
      for (const html of panels) assert.doesNotMatch(html, /undefined|NaN|Invalid Date/)
    }
  }
})

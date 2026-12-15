import test from 'node:test'
import assert from 'node:assert/strict'
import { fortune } from '../fortune.js'

const pillar = (i) => ({ s: i % 10, b: i % 12 })
const chart = (i) => ({ year: pillar(12), month: pillar(42), day: pillar(i), hour: null })
const periods = ['day', 'month', 'year', 'decade']

test('60개 일주 × 60개 운의 간지 × 4기간에서 시주 없이도 온전한 풀이를 반환한다', () => {
  for (let a = 0; a < 60; a++) {
    for (const period of periods) {
      const items = new Set()
      for (let b = 0; b < 60; b++) {
        const result = fortune(chart(a), pillar(b), period)
        for (const key of ['title', 'overview', 'work', 'love', 'money', 'action', 'reason']) {
          assert.ok(result[key]?.trim())
          assert.doesNotMatch(result[key], /undefined|NaN|null|[<>]/)
        }
        items.add(JSON.stringify(result))
      }
      assert.equal(items.size, 60)
    }
  }
})

test('일간의 십성, 일지의 합·충, 지지 본기의 십성을 각각 구별한다', () => {
  const explain = (a, b) => fortune(chart(a), pillar(b), 'day').reason
  assert.match(explain(0, 1), /겁재.+자\(子\)와 운의 지지 축\(丑\)은 육합.+기토\(己\).+정재/)
  assert.match(explain(1, 7), /편관.+축\(丑\)과 운의 지지 미\(未\)는.+육충/)
  assert.match(explain(0, 4), /편재.+삼합에 속한 두 글자/)
  assert.match(explain(0, 0), /비견.+같은 글자.+정인/)
  assert.match(explain(7, 6), /겁재.+육합/)
})

test('운의 간지가 같아도 기간별 관심사와 질문을 바꾼다', () => {
  const readings = periods.map((period) => fortune(chart(11), pillar(0), period))
  for (const key of Object.keys(readings[0]))
    assert.equal(new Set(readings.map((item) => item[key])).size, 4)
  assert.throws(() => fortune(chart(2), pillar(3), 'week'), RangeError)
})

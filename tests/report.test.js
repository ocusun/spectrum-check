import { test } from 'node:test'
import assert from 'node:assert/strict'
import { typeAxes } from '../data/questions.js'
import { describe } from '../data/insights.js'
import { comparisonCards, preferences, radar } from '../js/chart.js'
import { decodeRef, encodeRef } from '../js/storage.js'

const example = { type: 'ENFP', axes: [75, 75, 25, 25], big: [81, 38, 31, 69, 50] }

test('16개 유형의 해설이 있고 공유 전후 유형이 같다', () => {
  const titles = new Set()
  for (let i = 0; i < 16; i++) {
    const bits = typeAxes.map((_, index) => (i >> index) & 1)
    const axes = bits.map((bit) => (bit ? 0 : 100))
    const type = typeAxes.map((p, j) => p[bits[j]]).join('')
    const result = decodeRef(encodeRef({ ...example, axes }))
    assert.equal(result.type, type)
    const data = describe(result)
    assert(data.title && data.summary && data.tip && data.emotional)
    titles.add(data.title)
    assert.equal(data.comparisons.length, 4)
  }
  assert.equal(titles.size, 16)
})

test('4축 비교 방향과 30점 차이 강조 기준을 확인한다', () => {
  const { comparisons } = describe(example)
  assert.deepEqual(
    comparisons.map((c) => c.trait),
    [31, 81, 31, 38],
  )
  assert.deepEqual(
    comparisons.map((c) => c.mismatch),
    [true, false, false, false],
  )
  const mismatch = (a, b) =>
    describe({ ...example, axes: [a, 75, 25, 25], big: [81, 38, b, 69, 50] }).comparisons[0].mismatch
  assert(mismatch(65, 35) && mismatch(35, 65))
  assert(!mismatch(64, 35) && !mismatch(50, 0) && !mismatch(10, 45))
})

test('그래프와 비교 카드에 수치가 있고 양 끝값도 표시할 수 있다', () => {
  const min = [0, 0, 0, 0, 0],
    max = [100, 100, 100, 100, 100]
  const graph = radar(min, max)
  assert.match(graph, /개방성 0, 비교 100/)
  assert.match(graph, /신경성 0, 비교 100/)
  for (const markup of [
    graph,
    preferences(example.axes),
    preferences(min.slice(0, 4), max.slice(0, 4)),
    comparisonCards(describe(example).comparisons),
  ]) {
    assert.doesNotMatch(markup, /NaN|undefined|Infinity/)
  }
})

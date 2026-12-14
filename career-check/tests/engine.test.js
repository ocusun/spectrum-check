import test from 'node:test'
import assert from 'node:assert/strict'
import { questions, traits, profiles, score, resultRows } from '../engine.js'
import { jobs } from '../jobs.js'
import { jobIcon } from '../job-icons.js'

const ids = jobs.map((job) => job.id)
const fill = (n) => questions.map(() => n)
const settingReport = (ratings) =>
  score(questions.map((q) => (q.group === 2 ? (ratings[q.key] ?? 2) : 2)))
const jobIds = (rows) => rows.map((r) => r.id)

test('문항 36개와 직업 20개의 자료, 아이콘, 가중치가 연결된다', () => {
  assert.equal(jobs.length, 20)
  assert.equal(new Set(ids).size, jobs.length)
  assert.equal(new Set(jobs.map((j) => j.name.trim())).size, jobs.length)
  assert.ok(ids.includes('athlete') && !ids.includes('swim'))
  assert.equal(new Set(ids.map(jobIcon)).size, jobs.length)
  assert.equal(traits.length, 8)
  assert.equal(questions.length, 36)
  assert.ok(questions.every((q) => q.text.trim()))
  assert.equal(new Set(questions.map((q) => q.text.trim())).size, questions.length)
  assert.deepEqual(Object.keys(profiles).sort(), [...ids].sort())
  for (const [group, keys] of [traits.keys(), traits.keys(), ids].entries()) {
    const actual = questions.filter((q) => q.group === group).map((q) => q.key)
    assert.deepEqual(actual.sort(), [...keys].sort())
  }
  for (const job of jobs) {
    const [weights, prompt] = profiles[job.id]
    assert.ok(prompt.trim())
    const matching = questions.filter((q) => q.group === 2 && q.key === job.id)
    assert.deepEqual(
      matching.map((q) => q.text),
      [prompt],
    )
    assert.equal(weights.length, traits.length)
    assert.ok(
      Array.from(weights).every((w) => Number.isFinite(w) && w >= 0) && weights.some((w) => w > 0),
    )
    const svg = jobIcon(job.id)
    assert.match(
      svg,
      /^<svg\b[^>]*>[\s\S]*<(?:path|rect|circle|ellipse|polygon|polyline|line)\b[\s\S]*<\/svg>$/,
    )
    assert.doesNotMatch(svg, /undefined|null/)
    for (const key of ['id', 'name', 'task', 'ai', 'human', 'tradeoff', 'tryIt', 'path']) {
      assert.ok(job[key].trim())
    }
  }
})

test('흥미, 경험, 근무 상황은 각각 35점, 25점, 40점까지 반영한다', () => {
  for (const [group, max] of [35, 25, 40].entries()) {
    const report = score(questions.map((q) => (q.group === group ? 4 : 0)))
    assert.ok(report.rows.every((r) => r.points === max))
  }
  for (const n of [0, 1, 2, 3, 4]) {
    const report = score(fill(n))
    assert.ok(report.flat && report.rows.every((r) => r.points === n * 25))
    assert.ok(report.rows.every((r) => !('style' in r) && !('persona' in r)))
  }
})

test('경험 판단 보류는 응답을 보존하되 중립과 동일하게 계산한다', () => {
  const report = score(questions.map((q) => (q.group === 1 ? -1 : 2)))
  assert.deepEqual(report.experience, Array(traits.length).fill(-1))
  assert.deepEqual(report.rows, score(fill(2)).rows)
})

test('누락, 범위 초과, 정수가 아닌 응답과 경험 이외의 판단 보류를 거부한다', () => {
  for (const answers of [fill(2).slice(1), [...fill(2), 2], Array(questions.length)]) {
    assert.throws(() => score(answers))
  }
  for (const bad of [-2, 5, 1.5, NaN, '3', null]) {
    assert.throws(() => score(fill(2).with(7, bad)))
  }
  questions.forEach((q, i) => {
    if (q.group !== 1) assert.throws(() => score(fill(2).with(i, -1)))
  })
})

test('한 직업의 근무 상황 응답만 바꾸면 해당 점수만 변하며 모두 1위가 될 수 있다', () => {
  for (const id of ids) {
    for (let n = 0; n <= 4; n++) {
      const { rows } = settingReport({ [id]: n })
      assert.equal(rows.find((r) => r.id === id).points, 30 + n * 10)
      assert.ok(rows.filter((r) => r.id !== id).every((r) => r.points === 50))
      if (n > 2) assert.equal(rows[0].id, id)
    }
  }
})

test('상위 3개 안에서 끝나는 동점은 추가 선택 없이 모두 포함한다', () => {
  const report = settingReport({ chef: 4, athlete: 3, fire: 3 })
  assert.equal(report.pool.length, 0)
  const [first, ...rest] = jobIds(resultRows(report))
  assert.equal(first, 'chef')
  assert.deepEqual(rest.sort(), ['athlete', 'fire'])
})

test('추천 경계에 걸친 동점은 상위 직업을 보존하고 남은 수만큼 직접 고른다', () => {
  for (const slots of [1, 2, 3]) {
    const winners = ids.slice(0, 3 - slots)
    const report = settingReport(Object.fromEntries(winners.map((id) => [id, 4])))
    const chosen = ids.slice(-slots)
    assert.equal(report.slots, slots)
    assert.equal(report.pool.length, ids.length - winners.length)
    assert.deepEqual(jobIds(resultRows(report, chosen)).sort(), [...winners, ...chosen].sort())
    assert.throws(() => resultRows(report, chosen.slice(1)))
    assert.throws(() => resultRows(report, chosen.with(0, winners[0] ?? 'unknown')))
    if (slots > 1) assert.throws(() => resultRows(report, chosen.with(0, chosen[1])))
  }
})

test('혼합 응답에서 점수가 내림차순이며 모든 직업이 단독 1위로 나타난다', () => {
  let seed = 321
  const leaders = new Set()
  for (let trial = 0; trial < 1000; trial++) {
    const answers = questions.map(() => {
      seed = (1664525 * seed + 1013904223) >>> 0
      return seed % 5
    })
    const { rows } = score(answers)
    assert.ok(rows.every((r, i) => r.points >= 0 && r.points <= (rows[i - 1]?.points ?? 100)))
    if (rows[0].points > rows[1].points) leaders.add(rows[0].id)
  }
  assert.deepEqual(leaders, new Set(ids))
})

test('영역별 소수 오차가 있어도 합산 결과가 정확히 9.5점이면 10점으로 올린다', () => {
  const answers = questions.map((q) => {
    if (q.group === 0 && q.key === 1) return 1
    if (q.group === 1 && q.key === 0) return 4
    return 0
  })
  // 간호사 기준 (1×2×35 + 4×5×25) / (4×15) = 9.5
  assert.equal(score(answers).rows.find((r) => r.id === 'nurse').points, 10)
})

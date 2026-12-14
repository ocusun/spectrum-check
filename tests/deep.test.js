import { test } from 'node:test'
import assert from 'node:assert/strict'
import { focus } from '../data/focus.js'
import { topics } from '../data/topics.js'
import { baseLink, jointInsight, pattern } from '../data/connections.js'
import {
  modules,
  topicModules,
  moduleById,
  deepQuestions,
  scoreDeep,
  recommendations,
  completedModules,
  interpretDimension,
} from '../js/deep.js'
import { encodeRef, decodeRef } from '../js/storage.js'

const focusIds = ['energy', 'planning', 'empathy', 'recovery', 'creativity']
const topicIds = ['romance', 'work', 'emotions', 'communication', 'motivation', 'family']
const neutral = { axes: [50, 50, 50, 50], big: [50, 50, 50, 50, 50] }
const example = { type: 'ESFP', axes: [75, 25, 33, 0], big: [81, 19, 94, 69, 38] }
const ids = (list) => list.map((item) => item.id)

test('맞춤 5종과 주제별 6종의 110문항은 중복 없이 두 영역을 번갈아 묻는다', () => {
  assert.deepEqual(ids(focus), focusIds)
  assert.deepEqual(ids(topics), topicIds)
  assert.deepEqual(topicModules, topics)
  assert.deepEqual(ids(modules), [...focusIds, ...topicIds])
  assert.deepEqual(
    topics.map((m) => m.category),
    ['연애', '직업', '심리', '인간관계', '자기계발', '가족'],
  )
  const itemIds = new Set()
  const texts = new Set()
  for (const m of modules) {
    assert.equal(moduleById(m.id), m)
    assert.ok(m.title && m.intro)
    assert.equal(m.dimensions.length, 2)
    for (const d of m.dimensions) {
      assert.ok(d.name && d.tip)
      assert.equal(d.items.length, 5)
      assert.ok([1, 2].includes(d.items.filter((text) => text.startsWith('-')).length))
      assert.equal(new Set([d.low, d.mid, d.high]).size, 3)
    }
    const questions = deepQuestions(m.id)
    assert.equal(questions.length, 10)
    questions.forEach((q, i) => {
      const raw = m.dimensions[i % 2].items[Math.floor(i / 2)]
      assert.equal(q.dim, i % 2)
      assert.equal(q.kind, 'likert')
      assert.equal(q.reverse, raw.startsWith('-'))
      assert.equal(q.text, raw.replace(/^-/, ''))
      assert.match(q.text, /^[가-힣]/)
      itemIds.add(q.id)
      texts.add(q.text)
    })
  }
  assert.equal(itemIds.size, 110)
  assert.equal(texts.size, 110)
})

test('두 영역은 독립적으로 0~100점으로 환산하고 역문항 한 칸은 5점씩 반대로 움직인다', () => {
  for (const { id } of modules) {
    const questions = deepQuestions(id)
    const answers = questions.map((q) => ({ id: q.id, value: 3 }))
    assert.deepEqual(scoreDeep(id, answers), [50, 50])
    for (const [i, q] of questions.entries()) {
      const expected = [50, 50]
      expected[q.dim] += q.reverse ? -5 : 5
      assert.deepEqual(scoreDeep(id, answers.with(i, { id: q.id, value: 4 })), expected)
    }
    for (const targets of [
      [1, 5],
      [5, 1],
      [2, 4],
      [5, 5],
      [1, 1],
    ]) {
      const responses = questions.map((q) => ({
        id: q.id,
        value: q.reverse ? 6 - targets[q.dim] : targets[q.dim],
      }))
      assert.deepEqual(
        scoreDeep(id, responses),
        targets.map((v) => (v - 1) * 25),
      )
    }
  }
})

test('모르는 검사, 다른 검사 응답, 누락, 중복, 범위 밖 응답은 채점하지 않는다', () => {
  const answers = deepQuestions('energy').map(({ id }) => ({ id, value: 3 }))
  assert.throws(() => deepQuestions('constructor'), RangeError)
  assert.throws(() => scoreDeep('unknown', answers), RangeError)
  assert.throws(() => scoreDeep('planning', answers), RangeError)
  for (const invalid of [
    answers.slice(1),
    [...answers, answers[0]],
    answers.with(1, answers[0]),
    answers.with(2, null),
    ...[0, 6, 2.5, NaN, '3', true, undefined].map((value) => answers.with(0, { ...answers[0], value })),
  ]) {
    assert.throws(() => scoreDeep('energy', invalid), RangeError)
  }
})

test('외향 선호 균형, 계획 격차, 사고와 친화성, 신경성, 개방성에 맞는 검사를 먼저 추천한다', () => {
  const cases = [
    ['energy', [50, 75, 25, 75], [38, 75, 50, 69, 44], /외향 50%/],
    ['planning', [75, 50, 25, 100], [50, 19, 75, 75, 50], /성실성은 19점/],
    ['empathy', [75, 50, 100, 75], [50, 75, 75, 94, 50], /친화성은 94점/],
    ['recovery', [25, 50, 25, 25], [50, 25, 25, 75, 88], /신경성은 88점/],
    ['creativity', [75, 75, 25, 75], [94, 75, 75, 75, 50], /개방성은 94점/],
  ]
  for (const [id, axes, big, reason] of cases) {
    const ranked = recommendations({ axes, big })
    assert.equal(ranked[0].id, id)
    assert.match(ranked[0].reason, reason)
    assert.deepEqual(new Set(ids(ranked)), new Set(focusIds))
    assert.ok(ranked.every((m) => Number.isFinite(m.rank) && m.reason))
  }
  assert.equal(recommendations(neutral)[0].id, 'energy')
  assert.equal(
    recommendations({ ...neutral, axes: [100, 50, 50, 50], big: [50, 50, 0, 50, 50] })[0].id,
    'energy',
  )
})

test('이미 마친 맞춤 검사보다 아직 하지 않은 검사가 먼저 나오고 완료 목록은 최신순이다', () => {
  assert.deepEqual(completedModules(neutral), [])
  const result = {
    ...neutral,
    deep: {
      energy: { at: 10, scores: [70, 45] },
      work: { at: 30, scores: [10, 20] },
      recovery: { at: 20, scores: [65, 15] },
    },
  }
  const remaining = ids(recommendations(neutral)).filter((id) => !(id in result.deep))
  assert.deepEqual(ids(recommendations(result)).slice(0, remaining.length), remaining)
  assert.deepEqual(ids(completedModules(result)), ['work', 'recovery', 'energy'])
})

test('각 영역의 구간 경계와 영역 간 20점 차이, 두 점수가 모두 높거나 낮은 경우를 구분한다', () => {
  for (const { id, dimensions } of modules) {
    for (const d of dimensions) {
      for (const [value, key] of [
        [0, 'low'],
        [33, 'low'],
        [34, 'mid'],
        [66, 'mid'],
        [67, 'high'],
        [100, 'high'],
      ]) {
        assert.ok(d[key])
        assert.equal(interpretDimension(d, value), d[key])
      }
    }
    const read = (a, b) => pattern(id, [a, b])
    const distinct = [read(70, 50), read(50, 70), read(67, 67), read(33, 33), read(50, 50)]
    assert.equal(new Set(distinct).size, 5)
    assert.ok(distinct.every((text) => typeof text === 'string' && text.length > 0))
    assert.equal(read(69, 50), read(50, 69))
    assert.equal(read(66, 67), read(50, 50))
    assert.equal(read(34, 33), read(50, 50))
    assert.equal(read(100, 80), read(70, 50))
    assert.equal(read(80, 100), read(50, 70))
  }
})

test('모든 심층 검사는 해당 기본 점수와 단위를 인용하고 고유한 질문을 제안한다', () => {
  const expected = {
    energy: '외향 선호 75%',
    planning: '계획 선호 0%',
    empathy: '사고 선호 33%',
    recovery: '신경성 38점',
    creativity: '개방성 81점',
    romance: '친화성 69점',
    work: '성실성 19점',
    emotions: '신경성 38점',
    communication: '친화성 69점',
    motivation: '성실성 19점',
    family: '친화성 69점',
  }
  const prompts = new Set()
  for (const { id } of modules) {
    const { score, prompt } = baseLink(example, id)
    assert.equal(score, expected[id])
    assert.match(prompt, /[가-힣]/)
    assert.doesNotMatch(prompt, /undefined|NaN/)
    prompts.add(prompt)
  }
  assert.equal(prompts.size, modules.length)
})

function combined(deep) {
  const result = { ...example, deep }
  return jointInsight(result, completedModules(result))
}

test('두 검사 미만이면 연결 해설이 없고 연결 규칙이 없으면 최근 두 검사를 사용한다', () => {
  const energy = { at: 5, scores: [25, 55] }
  const planning = { at: 9, scores: [45, 35] }
  const empathy = { at: 7, scores: [75, 85] }
  assert.equal(combined({}), null)
  assert.equal(combined({ energy }), null)
  const insight = combined({ energy, planning, empathy })
  assert.deepEqual(insight.first, { name: '계획 구체화', score: 45 })
  assert.deepEqual(insight.second, { name: '감정 공감', score: 75 })
  assert.ok(insight.prompt)
})

test('연결 가능한 검사 쌍 중 최신 검사에 맞는 두 영역의 실제 점수를 사용한다', () => {
  const deep = {
    planning: { at: 4, scores: [25, 80] },
    motivation: { at: 8, scores: [40, 55] },
    energy: { at: 5, scores: [35, 95] },
    work: { at: 10, scores: [60, 20] },
  }
  const work = combined(deep)
  assert.deepEqual(work.first, { name: '교류로 충전', score: 35 })
  assert.deepEqual(work.second, { name: '진행 상황 공유', score: 20 })
  assert.match(work.prompt, /동료/)
  const plan = combined({ ...deep, planning: { ...deep.planning, at: 11 } })
  assert.deepEqual(plan.first, { name: '실행 지속력', score: 80 })
  assert.deepEqual(plan.second, { name: '실행 습관', score: 55 })
  assert.match(plan.prompt, /목표/)
})

test('심층 결과로 기본 점수가 바뀌지 않고 공유 코드에 추가 점수나 응답이 들어가지 않는다', () => {
  const deep = Object.fromEntries(
    modules.map(({ id }, at) => {
      const answers = deepQuestions(id).map((q) => ({ id: q.id, value: 2 }))
      return [id, { at, scores: scoreDeep(id, answers), answers }]
    }),
  )
  const result = structuredClone({ ...example, deep })
  recommendations(result)
  jointInsight(result, completedModules(result))
  for (const { id } of modules) {
    baseLink(result, id)
    pattern(id, result.deep[id].scores)
  }
  assert.deepEqual(result, { ...example, deep })
  assert.equal(encodeRef(result), encodeRef(example))
  assert.deepEqual(decodeRef(encodeRef(result)), example)
})

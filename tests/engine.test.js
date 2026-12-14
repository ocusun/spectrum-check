import test from 'node:test'
import assert from 'node:assert/strict'
import { getQuestions, score } from '../js/engine.js'

// E, N, T, J를 모두 선택하는 경우. 문항 데이터와 독립적으로 채점 방향을 확인한다.
const poleAnswers = [0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0]
const maxBig = [5, 5, 5, 5, 5, 1, 1, 1, 1, 1, 5, 5, 5, 5, 1, 1, 1, 1, 1, 1]

function answerPairs(values) {
  const answers = []
  for (const value of values) {
    const question = getQuestions(answers)[answers.length]
    assert.equal(question.kind, 'pair')
    answers.push({ id: question.id, value, ms: 3000 })
  }
  return answers
}

function finish(pairs = poleAnswers, likert = maxBig) {
  const answers = answerPairs(pairs)
  const remaining = getQuestions(answers).slice(answers.length)
  assert.equal(remaining.length, 20)
  return answers.concat(remaining.map(({ id }, i) => ({ id, value: likert[i], ms: 1500 })))
}

test('모든 유형에 도달할 수 있고 한쪽 극으로 기울면 추가 문항이 없다', () => {
  const types = new Set()
  for (let mask = 0; mask < 16; mask++) {
    const flips = [1, 2, 4, 8].map((bit) => Number(Boolean(mask & bit)))
    const answers = finish(poleAnswers.map((v, i) => v ^ flips[i % 4]))
    const { axes, type } = score(answers)
    assert.equal(answers.length, 36)
    assert.deepEqual(
      axes,
      flips.map((flip) => (flip ? 0 : 100)),
    )
    assert.equal(type, ['EI', 'NS', 'TF', 'JP'].map((poles, i) => poles[flips[i]]).join(''))
    types.add(type)
  }
  assert.equal(types.size, 16)
})

test('2:2 동점인 축에만 두 문항을 더 묻고 이전 응답을 바꾸면 경로를 다시 계산한다', () => {
  const first = [...poleAnswers]
  first[11] ^= 1
  first[15] ^= 1
  const answers = answerPairs(first)
  const path = getQuestions(answers)
  assert.equal(path.length, 38)
  assert.deepEqual(
    path.slice(16, 19).map((q) => q.id),
    ['p23', 'p24', 'm01'],
  )
  assert.deepEqual(score(finish([...first, 0, 1])).axes, [100, 100, 100, 33])
  assert.deepEqual(score(finish([...first, 1, 0])).axes, [100, 100, 100, 67])
  answers.pop()
  assert.equal(getQuestions(answers).length, 36)
  answers.push({ id: 'p16', value: 0, ms: 2800 })
  assert.equal(getQuestions(answers)[16].id, 'm01')
  assert.deepEqual(score(finish(first.with(15, 0))).axes, [100, 100, 100, 75])
})

test('최장 경로 44문항은 중복이 없고 추가 문항에서도 동점이면 앞 글자로 표시한다', () => {
  const pairs = Array(24).fill(0)
  const answers = finish(pairs)
  assert.equal(new Set(answers.map((a) => a.id)).size, 44)
  const path = getQuestions(answers)
  assert.equal(path.filter((q) => q.kind === 'pair' && q.left && q.right && q.text).length, 24)
  assert.equal(path.filter((q) => q.kind === 'likert' && q.text).length, 20)
  const { axes, type } = score(answers)
  assert.deepEqual(axes, [50, 50, 50, 50])
  assert.equal(type, 'ENTJ')
})

test('Mini-IPIP 전체 역채점과 OCEAN 순서, 0~100 환산을 확인한다', () => {
  const result = score(finish())
  assert.deepEqual(result.big, [100, 100, 100, 100, 100])
  assert.deepEqual(result.quality, { fast: false, inconsistent: false })
  assert.deepEqual(
    score(
      finish(
        poleAnswers,
        maxBig.map((v) => 6 - v),
      ),
    ).big,
    [0, 0, 0, 0, 0],
  )
  assert.deepEqual(score(finish(poleAnswers, Array(20).fill(3))).big, [50, 50, 50, 50, 50])
  const mixed = [3, 4, 2, 5, 1, 3, 2, 4, 1, 5, 3, 4, 2, 5, 5, 3, 2, 4, 1, 5]
  assert.deepEqual(score(finish(poleAnswers, mixed)).big, [0, 25, 50, 75, 100])
  assert.deepEqual(score(finish(poleAnswers, maxBig.with(4, 4))).big, [94, 100, 100, 100, 100])
})

test('응답 시간과 역채점 후 평균 차이의 경계값을 구분한다', () => {
  const answers = finish()
  answers.slice(0, 12).forEach((a) => {
    a.ms = 849
  })
  assert.equal(score(answers).quality.fast, true)
  answers[0].ms = 850
  assert.equal(score(answers).quality.fast, false)
  const firstGap = maxBig.with(5, 4).with(15, 3)
  assert.equal(score(finish(poleAnswers, firstGap)).quality.inconsistent, false)
  const twoGaps = firstGap.with(6, 4).with(16, 3)
  assert.equal(score(finish(poleAnswers, twoGaps)).quality.inconsistent, true)
  assert.equal(score(finish(poleAnswers, Array(20).fill(5))).quality.inconsistent, true)
})

test('누락, 잘못된 경로 또는 범위 밖 응답으로는 채점하지 않는다', () => {
  const answers = finish()
  assert.throws(() => score(answers.slice(0, -1)), RangeError)
  assert.throws(() => score(answers.with(2, answers[0])), RangeError)
  assert.throws(() => score(answers.with(16, answers[17])), RangeError)
  assert.throws(() => score(answers.with(0, { ...answers[0], value: 2 })), RangeError)
  for (const value of [0, 2.5, 6, '4', NaN]) {
    assert.throws(() => score(answers.with(16, { ...answers[16], value })), RangeError)
  }
})

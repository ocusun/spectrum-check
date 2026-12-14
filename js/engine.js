import { corePairs, followUps, miniIPIP, traits, typeAxes } from '../data/questions.js'

const mean = (numbers) => numbers.reduce((sum, n) => sum + n, 0) / numbers.length

function readValue(question, answer) {
  const [min, max] = question.kind === 'pair' ? [0, 1] : [1, 5]
  if (
    answer?.id !== question.id ||
    !Number.isInteger(answer.value) ||
    answer.value < min ||
    answer.value > max
  ) {
    throw new RangeError(`올바르지 않은 응답입니다. (${question.id})`)
  }
  return answer.value
}

function axisScores(pairs, answers) {
  const picks = Object.fromEntries(typeAxes.map((axis) => [axis, []]))
  pairs.forEach((question, index) => {
    const value = readValue(question, answers[index])
    picks[question.axis].push(Number(value === question.positiveValue))
  })
  return typeAxes.map((axis) => Math.round(100 * mean(picks[axis])))
}

// 이전 문항으로 돌아가 답을 바꾸면 현재까지의 응답만으로 분기를 다시 계산한다.
function selectPairs(answers) {
  if (answers.length < corePairs.length) return corePairs
  const base = axisScores(corePairs, answers)
  const tied = typeAxes.filter((axis, index) => base[index] === 50)
  return corePairs.concat(followUps.filter((question) => tied.includes(question.axis)))
}

/** 미응답 문항까지 포함한 현재 경로. 기본 16문항을 마치면 총 문항 수가 확정된다. */
export function getQuestions(answers = []) {
  return [
    ...selectPairs(answers).map(({ id, kind, text, left, right }) => ({ id, kind, text, left, right })),
    ...miniIPIP.map(({ id, kind, text }) => ({ id, kind, text })),
  ]
}

/** answers는 출제 순서의 {id, value, ms} 배열. 양자택일은 0/1, 동의 척도는 1~5. */
export function score(answers) {
  const pairs = selectPairs(answers)
  if (answers.length !== pairs.length + miniIPIP.length) {
    throw new RangeError('현재 검사 경로와 응답 수가 일치하지 않아요.')
  }
  const axes = axisScores(pairs, answers)
  const type = typeAxes.map((axis, i) => axis[axes[i] >= 50 ? 0 : 1]).join('')

  const groups = Object.fromEntries(traits.map((trait) => [trait, { direct: [], reversed: [] }]))
  miniIPIP.forEach((question, i) => {
    const value = readValue(question, answers[pairs.length + i])
    const group = groups[question.trait]
    if (question.reverse) group.reversed.push(6 - value)
    else group.direct.push(value)
  })

  let gaps = 0
  const big = traits.map((trait) => {
    const { direct, reversed } = groups[trait]
    if (Math.abs(mean(direct) - mean(reversed)) >= 2.5) gaps++
    return Math.round((mean([...direct, ...reversed]) - 1) * 25)
  })

  // 자기 점검용 휴리스틱. 빠른 응답이나 문항 간 차이로 원점수를 보정하지 않는다.
  const quick = answers.filter(({ ms }) => Number.isFinite(ms) && ms >= 0 && ms < 850)
  const quality = { fast: quick.length * 3 >= answers.length, inconsistent: gaps >= 2 }
  return { axes, big, type, quality }
}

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
    throw new RangeError(`Invalid response. (${question.id})`)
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

// If you go back to an earlier question and change your answer, the branching is recalculated from your responses so far.
function selectPairs(answers) {
  if (answers.length < corePairs.length) return corePairs
  const base = axisScores(corePairs, answers)
  const tied = typeAxes.filter((axis, index) => base[index] === 50)
  return corePairs.concat(followUps.filter((question) => tied.includes(question.axis)))
}

/** The current path, including unanswered questions. The total number of questions is fixed once you finish the core 16. */
export function getQuestions(answers = []) {
  return [
    ...selectPairs(answers).map(({ id, kind, text, left, right }) => ({ id, kind, text, left, right })),
    ...miniIPIP.map(({ id, kind, text }) => ({ id, kind, text })),
  ]
}

/** answers is an array of {id, value, ms} in question order. Either/or questions are 0/1; the agreement scale is 1–5. */
export function score(answers) {
  const pairs = selectPairs(answers)
  if (answers.length !== pairs.length + miniIPIP.length) {
    throw new RangeError('The number of responses does not match the current test path.')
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

  // A self-check heuristic. Raw scores are not adjusted for fast responses or differences between items.
  const quick = answers.filter(({ ms }) => Number.isFinite(ms) && ms >= 0 && ms < 850)
  const quality = { fast: quick.length * 3 >= answers.length, inconsistent: gaps >= 2 }
  return { axes, big, type, quality }
}

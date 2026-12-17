import { focus } from '../data/focus.js'
import { topics } from '../data/topics.js'

export const modules = [...focus, ...topics]
export const topicModules = topics

export function moduleById(id) {
  const module = modules.find((m) => m.id === id)
  if (!module) throw new RangeError('Unknown deep-dive test.')
  return module
}

// Alternate dimensions instead of grouping similar questions together.
export function deepQuestions(id) {
  const { dimensions } = moduleById(id)
  return dimensions[0].items.flatMap((_, i) =>
    dimensions.map(({ items }, d) => ({
      id: id + '-' + i + '-' + d,
      kind: 'likert',
      dim: d,
      reverse: items[i].startsWith('-'),
      text: items[i].replace(/^-/, ''),
    })),
  )
}

export function scoreDeep(id, answers) {
  const items = deepQuestions(id)
  if (answers.length !== items.length) throw new RangeError('Please answer every question.')
  const totals = [0, 0]
  const { dimensions } = moduleById(id)
  items.forEach((item, i) => {
    const answer = answers[i]
    if (
      answer?.id !== item.id ||
      !Number.isInteger(answer.value) ||
      answer.value < 1 ||
      answer.value > 5
    ) {
      throw new RangeError('Please check your responses.')
    }
    totals[item.dim] += item.reverse ? 6 - answer.value : answer.value
  })
  return totals.map((n, d) => Math.round((n / dimensions[d].items.length - 1) * 25))
}

// These rules rank optional reading topics only. They do not alter any measured score.
export function recommendations({ axes: [e, , t, j], big: [o, c, x, a, n], deep = {} }) {
  const balance = Math.abs(e - 50)
  const gap = Math.abs(j - c)
  const rules = {
    energy: {
      rank:
        balance <= 10 ? 125 - balance : Math.abs(e - x) >= 30 ? 90 + Math.abs(e - x) / 3 : 50 - balance,
      reason:
        balance <= 10
          ? `Your Extraversion (${e}%) and Introversion (${100 - e}%) preferences are similar. Explore how you gain energy when meeting people and when resting alone.`
          : `Your Extraversion preference is ${e}%, and your Big Five Extraversion is ${x} pts. See how you are in gatherings differs from how you rest.`,
    },
    planning: {
      rank: (j - 50) * (c - 50) < 0 && gap >= 30 ? 100 + gap / 2 : gap * 0.7,
      reason: `Your Planning preference is ${j}%, and your Conscientiousness is ${c} pts. Compare your habits when making plans and when actually following through.`,
    },
    empathy: {
      rank: t > 50 && a > 50 ? 94 + Math.min(t - 50, a - 50) : Math.abs(t + a - 100) * 0.5,
      reason: `Your Thinking preference is ${t}%, and your Agreeableness is ${a} pts. Explore together how you set criteria when deciding and how you attend to the other person’s feelings.`,
    },
    recovery: {
      rank: n >= 67 ? n + 46 : n,
      reason: `Your Neuroticism is ${n} pts. Explore how you react to tension and the habits that help you return to everyday life.`,
    },
    creativity: {
      rank: o >= 67 ? o + 39 : o,
      reason: `Your Openness is ${o} pts. Explore separately the joy of coming up with ideas and the joy of trying unfamiliar things yourself.`,
    },
  }
  return focus
    .map((m) => ({ ...m, ...rules[m.id] }))
    .sort((a, b) => Number(!!deep[a.id]) - Number(!!deep[b.id]) || b.rank - a.rank)
}

export function completedModules(result) {
  const { deep = {} } = result
  return modules.filter((m) => deep[m.id]).sort((a, b) => deep[b.id].at - deep[a.id].at)
}

export function interpretDimension(dimension, value) {
  return value < 34 ? dimension.low : value >= 67 ? dimension.high : dimension.mid
}

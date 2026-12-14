import { focus } from '../data/focus.js'
import { topics } from '../data/topics.js'

export const modules = [...focus, ...topics]
export const topicModules = topics

export function moduleById(id) {
  const module = modules.find((m) => m.id === id)
  if (!module) throw new RangeError('알 수 없는 심층 검사입니다.')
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
  if (answers.length !== items.length) throw new RangeError('모든 문항에 답해 주세요.')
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
      throw new RangeError('응답을 확인해 주세요.')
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
          ? `외향 ${e}%와 내향 ${100 - e}%로 선호가 비슷해요. 사람을 만날 때와 혼자 쉴 때, 각각 어떻게 기운을 얻는지 살펴보세요.`
          : `외향 선호는 ${e}%, 빅파이브 외향성은 ${x}점이에요. 모임에서의 모습과 쉬는 방식이 어떻게 다른지 알아보세요.`,
    },
    planning: {
      rank: (j - 50) * (c - 50) < 0 && gap >= 30 ? 100 + gap / 2 : gap * 0.7,
      reason: `계획 선호는 ${j}%, 성실성은 ${c}점이에요. 계획을 세울 때와 실제로 지켜 나갈 때의 습관을 비교해 보세요.`,
    },
    empathy: {
      rank: t > 50 && a > 50 ? 94 + Math.min(t - 50, a - 50) : Math.abs(t + a - 100) * 0.5,
      reason: `사고 선호는 ${t}%, 친화성은 ${a}점이에요. 결정할 때 기준을 세우는 방식과 상대의 감정을 살피는 방식을 함께 알아보세요.`,
    },
    recovery: {
      rank: n >= 67 ? n + 46 : n,
      reason: `신경성은 ${n}점이에요. 긴장에 반응하는 모습과 일상으로 돌아올 때 도움이 되는 습관을 살펴보세요.`,
    },
    creativity: {
      rank: o >= 67 ? o + 39 : o,
      reason: `개방성은 ${o}점이에요. 아이디어를 떠올리는 즐거움과 낯선 일을 직접 시도하는 즐거움을 나눠서 살펴보세요.`,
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

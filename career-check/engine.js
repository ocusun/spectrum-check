// The same eight preferences receive separate interest and experience ratings.
// Job profiles are editorial weights, not psychometric norms.
export const traits = [
  [
    '공감과 돌봄',
    '표정이나 말투를 살피며 상대가 무엇을 필요로 하는지 알아보는 일이 재미있을 것 같아요.',
    '상대가 말로 꺼내기 전에 불편함을 알아채고 도운 적이 있어요.',
  ],
  [
    '분석과 추론',
    '흩어진 기록에서 규칙을 찾아 문제가 생긴 이유를 밝히고 싶어요.',
    '여러 단서를 하나씩 확인해 처음 예상과 다른 원인을 찾아낸 적이 있어요.',
  ],
  [
    '손기술과 조작',
    '손이나 몸을 써서 작은 차이를 조절하는 작업에 흥미가 있어요.',
    '도구나 몸의 움직임을 조금씩 바꾸면서 원하는 결과를 만든 적이 있어요.',
  ],
  [
    '설명과 지도',
    '다른 사람이 처음으로 무언가를 해내도록 가르치는 일이 즐거울 것 같아요.',
    '상대가 잘 이해하지 못할 때 예시나 시범을 바꿔 설명한 적이 있어요.',
  ],
  [
    '순간 판단과 협업',
    '계획이 갑자기 달라졌을 때 팀과 함께 우선순위를 정하는 역할을 맡고 싶어요.',
    '여러 일이 동시에 생겼을 때 동료나 친구와 역할을 나눠 급한 일부터 처리한 적이 있어요.',
  ],
  [
    '구상과 설계',
    '여러 사람의 요구를 반영해 새로운 구성이나 배치를 그려 보고 싶어요.',
    '조건에 맞는 시안을 두 가지 이상 만들어 비교하고 더 나은 쪽으로 고친 적이 있어요.',
  ],
  [
    '설득과 추진',
    '아직 아무도 맡지 않은 일을 제안하고 함께할 사람을 모으고 싶어요.',
    '의견이 다른 사람과 조건을 조율해 한 가지 제안에 동의를 얻은 적이 있어요.',
  ],
  [
    '신체 활동과 훈련',
    '움직임을 반복해서 연습하며 몸으로 해낼 수 있는 범위를 넓히고 싶어요.',
    '몸을 쓰는 활동에서 목표를 정하고 기록이나 자세의 변화를 확인한 적이 있어요.',
  ],
]
export const profiles = {
  nurse: [
    [5, 2, 3, 1, 4, 0, 0, 0],
    '교대 근무를 하며 여러 사람의 상태를 자주 살피고 작은 변화도 동료에게 바로 알리는 일이 잘 맞을까요?',
  ],
  counselor: [
    [6, 3, 0, 2, 0, 1, 0, 0],
    '무거운 이야기를 오래 듣고, 답을 서둘러 주지 않으면서 상대가 말문을 열 때까지 기다리는 일은 어떤가요?',
  ],
  teacher: [
    [3, 1, 0, 6, 1, 3, 1, 0],
    '한 학급의 수업을 준비하고 이해하는 속도가 다른 학생들에게 여러 방식으로 설명하는 일은 어떤가요?',
  ],
  athlete: [
    [0, 1, 2, 0, 1, 0, 0, 7],
    '매일 몸 상태를 기록하고 같은 동작을 수없이 다듬어, 정해진 경기 날에 실력을 보여 주는 생활은 어떤가요?',
  ],
  fire: [
    [2, 1, 3, 0, 6, 0, 0, 4],
    '체력 훈련을 꾸준히 하고 예고 없이 상황이 바뀌는 현장에서 팀과 함께 움직이는 일은 어떤가요?',
  ],
  electric: [
    [0, 3, 6, 0, 1, 1, 0, 1],
    '작업 장소가 자주 바뀌어도 도면과 실제 설비를 꼼꼼하게 대조하고 손으로 점검하는 일은 어떤가요?',
  ],
  robot: [
    [0, 5, 5, 0, 2, 1, 0, 0],
    '생산이 멈춰 시간이 촉박할 때도 기계가 어느 단계부터 잘못 움직이는지 반복해서 확인하는 일은 어떤가요?',
  ],
  security: [
    [0, 6, 0, 2, 3, 0, 1, 0],
    '많은 알림 속에서 이상한 징후를 찾고, 관련된 사람들에게 위험을 알기 쉽게 설명하는 일은 어떤가요?',
  ],
  architect: [
    [1, 3, 1, 1, 0, 6, 2, 0],
    '공간을 이용할 사람들의 의견과 예산을 반영해 도면을 여러 번 수정하는 일은 어떤가요?',
  ],
  chef: [
    [0, 0, 5, 0, 4, 3, 0, 2],
    '오래 서 있는 주방에서 동료와 속도를 맞추고, 재료 상태에 따라 맛과 모양을 조절하는 일은 어떤가요?',
  ],
  business: [
    [1, 2, 0, 0, 3, 3, 7, 0],
    '수입이 일정하지 않아도 고객을 직접 만나고, 반응에 따라 상품과 예산을 바꿔 가는 일은 어떤가요?',
  ],
  law: [
    [1, 6, 0, 2, 0, 0, 5, 0],
    '서로 다른 주장을 들은 후 방대한 자료를 읽고, 근거를 모아 글과 말로 설득하는 일은 어떤가요?',
  ],
  doctor: [
    [3, 6, 1, 2, 4, 0, 0, 0],
    '짧은 시간에 여러 사람의 이야기를 듣고, 불완전한 정보 속에서도 근거를 따져 중요한 결정을 내리는 일은 어떤가요?',
  ],
  physio: [
    [4, 2, 4, 3, 0, 0, 0, 3],
    '한 사람의 움직임을 여러 주에 걸쳐 관찰하며 곁에서 반복 훈련을 돕고 변화를 기록하는 일은 어떤가요?',
  ],
  ai: [
    [0, 5, 0, 0, 1, 5, 0, 0],
    '컴퓨터 앞에서 실험을 반복하며, 프로그램이 예상과 다른 답을 내놓는 원인을 찾아 성능을 개선하는 일은 어떤가요?',
  ],
  data: [
    [0, 7, 0, 3, 0, 1, 0, 0],
    '뒤섞인 숫자를 오래 정리하고 분석한 뒤, 결론과 한계를 회의에서 설명하는 일은 어떤가요?',
  ],
  ux: [
    [4, 2, 0, 1, 0, 6, 2, 0],
    '낯선 사람들이 화면을 쓰는 모습을 지켜보고, 의견을 들을 때마다 화면 구성을 고치는 일은 어떤가요?',
  ],
  energy: [
    [0, 4, 3, 0, 1, 4, 2, 0],
    '여러 지역을 방문해 햇빛이나 바람을 조사하고, 주민과 협의하며 발전 설비 계획을 세우는 일은 어떤가요?',
  ],
  mobility: [
    [0, 5, 3, 0, 3, 3, 0, 0],
    '도로에서 일어날 수 있는 드문 상황까지 가상으로 재현해 차량의 반응을 반복 검증하는 일은 어떤가요?',
  ],
  environment: [
    [1, 5, 2, 1, 0, 3, 3, 0],
    '야외에서 환경을 조사하고 사무실에서 조사 결과를 분석한 뒤, 지역의 오염을 줄일 대책을 제안하는 일은 어떤가요?',
  ],
}
export const scenarios = [
  'architect',
  'athlete',
  'security',
  'chef',
  'teacher',
  'electric',
  'counselor',
  'fire',
  'robot',
  'nurse',
  'data',
  'business',
  'physio',
  'environment',
  'law',
  'mobility',
  'ux',
  'doctor',
  'energy',
  'ai',
]
export const groups = [
  {
    name: '나의 흥미',
    prompt: '얼마나 마음이 끌리나요?',
    labels: ['전혀 끌리지 않아요', '별로 끌리지 않아요', '보통이에요', '꽤 끌려요', '아주 끌려요'],
  },
  {
    name: '해 본 일',
    prompt: '학교, 일터, 일상에서 얼마나 자주 해 봤나요?',
    labels: [
      '거의 없어요',
      '드물게 해 봤어요',
      '가끔 해 봤어요',
      '자주 해 봤어요',
      '아주 자주 해 봤어요',
    ],
  },
  {
    name: '근무 상황',
    prompt: '이런 환경에서 일하는 모습을 상상해 보세요.',
    labels: [
      '잘 맞지 않아요',
      '조금 부담스러워요',
      '보통이에요',
      '잘 맞을 것 같아요',
      '꼭 해 보고 싶어요',
    ],
  },
]
export const questions = [
  ...traits.map((t, i) => ({ group: 0, text: t[1], key: i })),
  ...[3, 7, 0, 4, 2, 6, 5, 1].map((i) => ({ group: 1, text: traits[i][2], key: i })),
  ...scenarios.map((id) => ({ group: 2, text: profiles[id][1], key: id })),
]
const weightedMean = (values, w) =>
  values.reduce((total, n, i) => total + n * w[i], 0) / w.reduce((a, b) => a + b, 0)

// Ratings are stored as integers from 0 to 4. An unavailable experience is neutral.
export function score(answers) {
  if (
    answers.length !== questions.length ||
    !questions.every(
      (q, i) =>
        Number.isInteger(answers[i]) &&
        ((answers[i] >= 0 && answers[i] <= 4) || (q.group === 1 && answers[i] === -1)),
    )
  )
    throw Error('모든 문항에 응답해 주세요.')
  const interest = [],
    experience = [],
    setting = {}
  questions.forEach(({ group, key }, i) => {
    ;[interest, experience, setting][group][key] = answers[i]
  })
  const adjusted = experience.map((n) => (n < 0 ? 2 : n))
  const rows = Object.entries(profiles)
    .map(([id, [weights]]) => {
      const likes = weightedMean(interest, weights) * 25
      const done = weightedMean(adjusted, weights) * 25
      const fit = setting[id] * 25
      // Sum with integers first so exact half points round consistently.
      const total = weights.reduce(
        (sum, w, i) => sum + w * (interest[i] * 35 + adjusted[i] * 25 + setting[id] * 40),
        0,
      )
      const points = Math.round(total / (4 * weights.reduce((a, b) => a + b, 0)))
      const strengths = weights
        .map((w, i) => ({ i, w, quality: interest[i] * 0.6 + adjusted[i] * 0.4 }))
        .filter((a) => a.w > 0)
        .sort((a, b) => b.w * b.quality - a.w * a.quality || b.w - a.w)
      return { id, points, likes, done, fit, strengths }
    })
    .sort((a, b) => b.points - a.points)
  // A cutoff tie is resolved only by the user's own preference, never by data order.
  const cutoff = rows[2].points
  const atCutoff = rows.filter((r) => r.points === cutoff)
  const slots = 3 - rows.filter((r) => r.points > cutoff).length
  return {
    interest,
    experience,
    setting,
    rows,
    pool: atCutoff.length > slots ? atCutoff : [],
    slots,
    flat: rows[0].points === rows.at(-1).points,
  }
}
export function resultRows(report, choices = []) {
  const { pool, slots, rows } = report
  if (!pool.length) return rows.slice(0, 3)
  if (
    choices.length !== slots ||
    new Set(choices).size !== slots ||
    !choices.every((id) => pool.some((r) => r.id === id))
  )
    throw Error('직접 체험해 보고 싶은 일을 선택해 주세요.')
  return rows.filter((r) => r.points > rows[2].points || choices.includes(r.id))
}

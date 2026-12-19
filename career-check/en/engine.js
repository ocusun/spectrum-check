// The same eight preferences receive separate interest and experience ratings.
// Job profiles are editorial weights, not psychometric norms.

export const traits = [
  [
    'Empathy and care',
    "I'd enjoy reading facial expressions and tone of voice to figure out what someone needs.",
    "I have noticed someone's discomfort and helped before they said anything.",
  ],
  [
    'Analysis and reasoning',
    'I want to find patterns in scattered records and work out why a problem happened.',
    'I have checked clues one by one and found a cause different from what I first expected.',
  ],
  [
    'Hands-on skill and control',
    "I'm interested in work where I use my hands or body to adjust small differences.",
    'I have adjusted tools or my movements little by little to get the result I wanted.',
  ],
  [
    'Explaining and guiding',
    "I'd enjoy teaching someone until they can do something for the first time.",
    "When someone didn't understand, I have changed my examples or demonstration to explain it another way.",
  ],
  [
    'Split-second judgment and teamwork',
    'When plans suddenly change, I want to help a team set priorities.',
    'When several things happened at once, I have split roles with colleagues or friends and handled the urgent things first.',
  ],
  [
    'Imagining and designing',
    "I want to sketch new layouts or arrangements that reflect many people's needs.",
    'I have made two or more drafts that fit the conditions, compared them, and improved the better one.',
  ],
  [
    'Persuading and driving things forward',
    'I want to propose work nobody has taken on yet and gather people to join in.',
    'I have negotiated conditions with people who disagreed and won agreement on one proposal.',
  ],
  [
    'Physical activity and training',
    'I want to practice movements repeatedly and expand what my body can do.',
    'In a physical activity, I have set a goal and tracked changes in my records or form.',
  ],
]

export const profiles = {
  nurse: [
    [5, 2, 3, 1, 4, 0, 0, 0],
    'How would you feel about working shifts, checking on many people often, and reporting even small changes to colleagues right away?',
  ],
  counselor: [
    [6, 3, 0, 2, 0, 1, 0, 0],
    'How would you feel about listening to heavy stories for a long time, not rushing to give answers, and waiting until the other person is ready to open up?',
  ],
  teacher: [
    [3, 1, 0, 6, 1, 3, 1, 0],
    'How would you feel about preparing lessons for a whole class and explaining things in several ways to students who learn at different speeds?',
  ],
  athlete: [
    [0, 1, 2, 0, 1, 0, 0, 7],
    'How would you feel about recording your physical condition every day, refining the same movements countless times, and showing your skill on a set competition day?',
  ],
  fire: [
    [2, 1, 3, 0, 6, 0, 0, 4],
    'How would you feel about training your fitness steadily and moving as a team at scenes where the situation changes without warning?',
  ],
  electric: [
    [0, 3, 6, 0, 1, 1, 0, 1],
    'How would you feel about carefully comparing drawings with the actual equipment and inspecting things by hand, even when your work site changes often?',
  ],
  robot: [
    [0, 5, 5, 0, 2, 1, 0, 0],
    'How would you feel about repeatedly checking from which step a machine started moving wrongly, even when production has stopped and time is tight?',
  ],
  security: [
    [0, 6, 0, 2, 3, 0, 1, 0],
    'How would you feel about finding unusual signs among many alerts and explaining risks clearly to the people involved?',
  ],
  architect: [
    [1, 3, 1, 1, 0, 6, 2, 0],
    "How would you feel about revising drawings many times to reflect the opinions and budgets of the people who will use the space?",
  ],
  chef: [
    [0, 0, 5, 0, 4, 3, 0, 2],
    'How would you feel about matching your pace with colleagues in a kitchen where you stand for long hours, adjusting taste and presentation to the state of the ingredients?',
  ],
  business: [
    [1, 2, 0, 0, 3, 3, 7, 0],
    'How would you feel about meeting customers directly and changing your product and budget based on their reactions, even when income is uneven?',
  ],
  law: [
    [1, 6, 0, 2, 0, 0, 5, 0],
    'How would you feel about listening to opposing arguments, reading vast amounts of material, and gathering evidence to persuade in writing and speech?',
  ],
  doctor: [
    [3, 6, 1, 2, 4, 0, 0, 0],
    'How would you feel about hearing many people\'s stories in a short time and making important decisions based on evidence, even with incomplete information?',
  ],
  physio: [
    [4, 2, 4, 3, 0, 0, 0, 3],
    "How would you feel about watching one person's movement over several weeks, helping with repeated training at their side, and recording the changes?",
  ],
  ai: [
    [0, 5, 0, 0, 1, 5, 0, 0],
    'How would you feel about repeating experiments at a computer, finding why a program gives unexpected answers, and improving its performance?',
  ],
  data: [
    [0, 7, 0, 3, 0, 1, 0, 0],
    'How would you feel about spending a long time organizing and analyzing jumbled numbers, then explaining your conclusions and their limits in a meeting?',
  ],
  ux: [
    [4, 2, 0, 1, 0, 6, 2, 0],
    'How would you feel about watching strangers use a screen and revising its layout every time you hear their feedback?',
  ],
  energy: [
    [0, 4, 3, 0, 1, 4, 2, 0],
    'How would you feel about visiting several regions to survey sunlight or wind, consulting with residents, and planning power generation facilities?',
  ],
  mobility: [
    [0, 5, 3, 0, 3, 3, 0, 0],
    "How would you feel about virtually recreating even rare situations that could happen on the road and repeatedly verifying a vehicle's responses?",
  ],
  environment: [
    [1, 5, 2, 1, 0, 3, 3, 0],
    "How would you feel about surveying the environment outdoors, analyzing the results in an office, and proposing measures to reduce a region's pollution?",
  ],
}

export const scenarios = [
  'architect', 'athlete', 'security', 'chef', 'teacher', 'electric', 'counselor', 'fire',
  'robot', 'nurse', 'data', 'business', 'physio', 'environment', 'law', 'mobility',
  'ux', 'doctor', 'energy', 'ai',
]

export const groups = [
  {
    name: 'My interests',
    prompt: 'How much does this draw you in?',
    labels: ['Not at all', 'Not really', 'So-so', 'Quite a lot', 'Very much'],
  },
  {
    name: 'Things I have done',
    prompt: 'How often have you done this at school, at work, or in daily life?',
    labels: ['Almost never', 'Rarely', 'Sometimes', 'Often', 'Very often'],
  },
  {
    name: 'Work setting',
    prompt: 'Picture yourself working in this kind of setting.',
    labels: [
      "It doesn't suit me",
      'A bit daunting',
      'So-so',
      'It seems like a good fit',
      "I'd really like to try it",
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
    throw Error('Please answer every question.')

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
    throw Error('Please choose the work you would like to try yourself.')

  return rows.filter((r) => r.points > rows[2].points || choices.includes(r.id))
}

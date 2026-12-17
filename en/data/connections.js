// These questions keep the original scale and its follow-up distinct.
const anchors = {
  energy: (r) => [
    `Extraversion preference ${r.axes[0]}%`,
    'What did the days when you wanted to make plans and the days when you felt energized after plans have in common?',
  ],
  planning: (r) => [
    `Planning preference ${r.axes[3]}%`,
    'What did you decide first when making a plan? What actually helped you see it through to the end?',
  ],
  empathy: (r) => [
    `Thinking preference ${r.axes[2]}%`,
    'When a friend opened up about a worry, how did you balance your criteria for judging with the way you offered comfort?',
  ],
  recovery: (r) => [
    `Neuroticism ${r.big[4]} pts`,
    'On a recent day when worry lingered, what action helped you return to everyday life?',
  ],
  creativity: (r) => [
    `Openness ${r.big[0]} pts`,
    'If you were to actually try one idea that came to mind this week, which would you choose?',
  ],
  romance: (r) => [
    `Agreeableness ${r.big[3]} pts`,
    'Was there a time you held back words you wanted to hear, out of consideration for the other person?',
  ],
  work: (r) => [
    `Conscientiousness ${r.big[1]} pts`,
    'How did you divide time to focus alone and time to update the team when a deadline felt comfortable?',
  ],
  emotions: (r) => [
    `Neuroticism ${r.big[4]} pts`,
    'In a moment when you noticed tension in your body or tone of voice, what helped your feelings settle?',
  ],
  communication: (r) => [
    `Agreeableness ${r.big[3]} pts`,
    'When your opinions differed, was there a phrase that let you convey your view while still respecting the other person?',
  ],
  motivation: (r) => [
    `Conscientiousness ${r.big[1]} pts`,
    'What small action helped you move toward your goal even on days when motivation dropped?',
  ],
  family: (r) => [
    `Agreeableness ${r.big[3]} pts`,
    'When helping family, which parts did you do together, and which choices did you leave to them?',
  ],
}

export function baseLink(result, id) {
  const [score, prompt] = anchors[id](result)
  return { score, prompt }
}

const balanced = {
  energy:
    'Whether you recharge more alone or together can depend on the people you meet and the activity.',
  planning: 'You plan and keep going to a similar degree. Look for the reason in a task that went especially smoothly.',
  empathy: 'You gave similar weight to reading the other person’s feelings and setting criteria for judgment.',
  recovery:
    'Your responses on how much tension you feel and your recovery habits are similar. Take a look at when you start resting, too.',
  creativity: 'You responded similarly to growing ideas and trying new things.',
  romance: 'You gave similar weight to expressing your feelings and checking how the other person feels.',
  work: 'There is no big difference between setting your own direction at work and updating colleagues on the process.',
  emotions: 'Your habit of noticing pressure and your habit of settling emotions appear to a similar degree.',
  communication: 'You responded similarly to conveying your view and listening to the other person’s position.',
  motivation: 'Finding meaning in a goal and turning it into action appear to a similar degree.',
  family: 'You gave similar weight to talking together and respecting each person’s choices.',
}

// Link real responses within a topic. A similar score alone need not imply a strong preference.
const patterns = {
  energy: [
    'You tend to regain energy better when you are with people.',
    'Time alone suits recharging your body and mind better.',
    'Both time laughing together and time resting alone can be sources of energy for you.',
  ],
  planning: [
    'Compared with making plans, keeping going steadily is less familiar to you.',
    'You are more used to keeping going with what you are doing than drawing up detailed plans in advance.',
    'Habits of making tasks concrete and keeping going steadily show up together.',
  ],
  empathy: [
    'Understanding the other person’s feelings is more familiar to you than sorting out decision criteria.',
    'Sorting out the grounds for judgment is more familiar to you than resonating with the other person’s emotions.',
    'You tend to understand feelings while also setting clear criteria for judgment.',
  ],
  recovery: [
    'You said you have few recovery habits you use often compared with how much stress you feel.',
    'Compared with how much tension you feel, you often use habits that help you recover.',
    'You react sensitively to stress and also often take action to recover.',
  ],
  creativity: [
    'Spreading emerging thoughts in several directions is more familiar to you than trying them yourself.',
    'Rather than expanding a thought at length, you are closer to experiencing it yourself first.',
    'The joy of widening your imagination and of trying things yourself show up together.',
  ],
  romance: [
    'Expressing your own feelings is more familiar to you than checking how the other person feels.',
    'You said you are closer to checking how the other person feels than expressing your feelings first.',
    'Both expressing your feelings and getting reassurance from the other person seem important to you.',
  ],
  work: [
    'Compared with deciding your own way of working, you do not share progress very often.',
    'Sharing progress stands out more than working your own way.',
    'You work your own way while also updating colleagues on progress often.',
  ],
  emotions: [
    'You said you use emotion-regulation habits less often compared with how much you notice stress.',
    'Actions for handling emotions are more familiar to you than watching for signs of tension.',
    'You notice signs of stress and also often use habits for handling emotions.',
  ],
  communication: [
    'Expressing your own opinions is more familiar to you than checking the other person’s perspective.',
    'Understanding the other person’s perspective is more familiar to you than revealing your own opinions.',
    'Stating your position and listening to the other person’s perspective show up together.',
  ],
  motivation: [
    'Finding meaning in a goal is more familiar to you than making action a habit.',
    'Steadily repeating actions stands out more than revisiting the meaning of a goal.',
    'Giving a goal meaning and turning it into action show up together as habits.',
  ],
  family: [
    'Talking with family is more familiar to you than leaving choices to each person.',
    'Respecting each person’s decisions stands out more than talking often.',
    'You talk with family often while also giving them room to choose for themselves.',
  ],
}

export function pattern(id, [a, b]) {
  if (a - b >= 20) return patterns[id][0]
  if (b - a >= 20) return patterns[id][1]
  if (Math.min(a, b) >= 67) return patterns[id][2]
  if (Math.max(a, b) < 34)
    return 'You said both sides are rare for you normally. Instead, think about which way feels more comfortable.'
  return balanced[id]
}

const connections = [
  ['planning', 1, 'motivation', 1, 'How do the conditions that help you stay consistent differ between a to-do list and a personal goal?'],
  [
    'empathy',
    0,
    'communication',
    1,
    'When listening to someone you care about, what question would help you understand their perspective better?',
  ],
  [
    'recovery',
    1,
    'emotions',
    1,
    'Write down one action you take in tense moments and one way you rest after a long day.',
  ],
  [
    'energy',
    0,
    'work',
    1,
    'When sharing updates with colleagues, which uses less energy: conversation or short messages?',
  ],
  ['romance', 0, 'family', 0, 'Think back, relationship by relationship, to moments when expressing your feelings to someone close felt comfortable.'],
  [
    'creativity',
    1,
    'motivation',
    1,
    'To turn a new attempt into a habit, what first step could you repeat?',
  ],
  ['communication', 0, 'family', 0, 'Think back to a day your opinions clashed with family: how did you convey your thoughts?'],
]

export function jointInsight(result, completed) {
  if (completed.length < 2) return null
  const byId = new Map(completed.map((m) => [m.id, m]))
  const latest = completed[0].id
  const matches = connections.filter(([a, , b]) => byId.has(a) && byId.has(b))
  const [a, i, b, j, prompt] = matches.find(([a, , b]) => a === latest || b === latest) ??
    matches[0] ?? [
      latest,
      0,
      completed[1].id,
      0,
      'Think back to a recent day when both sides showed up at once. What was the situation?',
    ]
  const reading = (id, d) => ({
    name: byId.get(id).dimensions[d].name,
    score: result.deep[id].scores[d],
  })
  return { first: reading(a, i), second: reading(b, j), prompt }
}

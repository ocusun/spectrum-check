// These interpretations are wording to help you reflect on your choices this time. The score ranges are not norms or diagnostic criteria.
const profiles = {
  ISTJ: {
    title: 'The Careful Record-Keeper',
    summary:
      'You find reliable methods in things you have done before. You tend to keep important commitments by breaking them into small steps and following through steadily.',
    tip: 'When you plan your next schedule, leave one slot empty for the unexpected.',
  },
  ISFJ: {
    title: 'The Attentive Companion',
    summary:
      'You remember things people said in passing and look after them when the moment comes. This thoughtfulness shows most in familiar, everyday life.',
    tip: 'This week, mark time for yourself on the calendar equal to the time you set aside for others.',
  },
  INFJ: {
    title: 'The Meaning-Seeking Guide',
    summary:
      'In long conversations, you find the values that matter to the other person. You are keen to carry those feelings into future plans.',
    tip: 'Before offering advice, briefly check whether you have understood them correctly.',
  },
  INTJ: {
    title: 'The Quiet Architect',
    summary:
      'You refine your thoughts alone and map the path to a distant goal. Among several approaches, you tend to choose the one that will hold up over time.',
    tip: 'Before finishing your plan, test your most uncertain assumption in a small way first.',
  },
  ISTP: {
    title: 'The Hands-On Problem Solver',
    summary:
      'When a problem comes up, you look into it directly and narrow down the cause. You focus best when you can adjust your approach based on tangible clues.',
    tip: 'After solving something, jot down in one line what the decisive clue was.',
  },
  ISFP: {
    title: 'The Sensory Creator',
    summary:
      'You spot details you love in the scenery and sounds right in front of you. You naturally weave your taste into small choices.',
    tip: 'Pick one scene you especially liked today and write down what you liked about it.',
  },
  INFP: {
    title: 'The Explorer of the Heart',
    summary:
      'You imagine many stories within a single scene. When making a decision, you tend to dwell on what that choice means to you.',
    tip: 'Turn an idea that stayed with you into something you can try in 10 minutes today.',
  },
  INTP: {
    title: 'The Question Collector',
    summary:
      'You question even explanations that seem obvious. You enjoy comparing hypotheses on your own and finding an answer that holds together.',
    tip: 'Try explaining the answer you have found so far to someone hearing it for the first time, in two sentences.',
  },
  ESTP: {
    title: 'The Quick-Moving Experimenter',
    summary:
      'Together with others, you read the situation and find something to try right away. You tend to check the result immediately and decide your next move.',
    tip: 'When you start a new experiment, also decide when you will pause to check in.',
  },
  ESFP: {
    title: 'The Mood Maker',
    summary:
      'Watching people’s expressions and reactions, you find something everyone can enjoy right now. Your spontaneous suggestions add fun to an ordinary day.',
    tip: 'At your next gathering, ask someone who talks less what they would like to try, too.',
  },
  ENFP: {
    title: 'The Curious Connector',
    summary:
      'You discover unexpected common ground in different people’s stories. Conversations get more fun when an idea for something to do together pops up.',
    tip: 'Pick just one of today’s ideas and decide who you will try it with, and when.',
  },
  ENTP: {
    title: 'The Perspective-Shifting Inventor',
    summary:
      'In back-and-forth conversation, you come up with new ways to solve familiar problems. You also take the opposing side to find the gaps in an argument.',
    tip: 'Before raising a different view, first point out what you would like to keep from the other person’s suggestion.',
  },
  ESTJ: {
    title: 'The Dependable Organizer',
    summary:
      'When there is something to do together, you first check the resources and time needed. You tend to make it clear who is responsible for what.',
    tip: 'Before dividing up roles, hear one thing each person would like to try.',
  },
  ESFJ: {
    title: 'The Caring Host',
    summary:
      'When you are with a group, you look out for what each person needs. You carefully reflect people’s preferences in the schedule and preparations.',
    tip: 'Next time you make plans, include the time that works best for you among the options.',
  },
  ENFJ: {
    title: 'The Growth-Minded Coordinator',
    summary:
      'You listen to what different people hope for and find a direction to move in together. You refine the plan so each person can make the most of what they do well.',
    tip: 'After setting a shared goal, let each person choose their own first step.',
  },
  ENTJ: {
    title: 'The Trailblazing Strategist',
    summary:
      'You share a big goal with others and decide what to start with. When comparing different opinions, you set the criteria for judging first.',
    tip: 'Before making a decision, ask the people involved whether any constraints have been missed.',
  },
}

function emotionalInsight(n) {
  if (n < 34)
    return 'You said you experience relatively little worry or mood change. On busy days, check in now and then on whether your body is tired, too.'
  if (n < 67)
    return 'Your responses about worry and mood changes fall in the middle range. Think back to one recent time you felt at ease and one time you felt tense.'
  return 'You said you often feel worried or notice your mood shifting. Your recent circumstances can also affect your answers. Look for what the moments when you felt lighter had in common.'
}

// The 16-type preferences and Big Five traits are measured with different questions.
// A difference is highlighted only when they fall on opposite sides and differ by 30 points or more.
const pairs = [
  {
    label: 'Extraversion preference and Extraversion',
    axisHigher: 'Even if being with people gives you energy, starting conversations at a large gathering may not feel comfortable.',
    traitHigher: 'Even on days when you chat actively at a gathering, you may need time alone to recharge.',
    high: 'You enjoy spending time with people and tend to start conversations at gatherings.',
    low: 'You prefer time alone to rest and tend to step back and take in the atmosphere at gatherings.',
    middle: 'Think separately about who gives you energy and at what kinds of gatherings you become more talkative.',
  },
  {
    label: 'Intuition preference and Openness',
    axisHigher:
      'Even if you see the big picture and possibilities first, you may be drawn more to ideas connected to everyday life than to abstract topics.',
    traitHigher:
      'Even if you check concrete facts first at work, in your free time you may enjoy exploring unfamiliar concepts and using your imagination.',
    high: 'You come up with new possibilities from the facts in front of you and are also interested in exploring abstract ideas.',
    low: 'You use concrete experience as your clues and tend to be more interested in topics you can see and verify directly.',
    middle:
      'How you take in new information and how much you enjoy imagining are a little different. Think of something you enjoyed learning recently.',
  },
  {
    // This reversal is just for plotting in the same direction. A Thinking preference and Agreeableness are not opposites.
    label: 'Thinking preference and Agreeableness (reverse-scored)',
    axisHigher:
      'Even if you use consistent criteria when judging, you can still empathize deeply with how others feel. How you reach conclusions and how much you care about others are separate things.',
    traitHigher:
      'Even if you consider how a decision will affect people, how deeply you get involved in others’ feelings day to day may vary by situation.',
    high: 'You said you value logic and criteria when judging, and keep some distance from other people’s feelings. Look at these two tendencies separately.',
    low: 'You said you consider how decisions affect people and often empathize with their feelings, too. These two tendencies can each change independently.',
    middle:
      'The criteria you use to decide and how much you empathize with others’ feelings are separate things. Look back on a moment when you disagreed with someone and what mattered to you then.',
  },
  {
    label: 'Planning preference and Conscientiousness',
    axisHigher:
      'Even if deciding plans in advance puts you at ease, keeping up with organizing and finishing things in daily life may take separate effort.',
    traitHigher:
      'Even if you change your schedule flexibly, your habits of keeping track of tasks and tidying your surroundings may be steady.',
    high: 'You like deciding your schedule in advance and tend to keep track of tasks and keep your surroundings tidy in everyday life, too.',
    low: 'You prefer adjusting your schedule to the situation and tend not to be tied down by tidiness or order in daily life.',
    middle:
      'Separate how far in advance you set your schedule from your actual habits for keeping track of tasks. A recent deadline is a good example.',
  },
]

function compare(pair, axis, trait) {
  const mismatch = (axis - 50) * (trait - 50) < 0 && Math.abs(axis - trait) >= 30
  let text = pair.middle
  if (mismatch) text = axis > trait ? pair.axisHigher : pair.traitHigher
  else if (axis >= 60 && trait >= 60) text = pair.high
  else if (axis <= 40 && trait <= 40) text = pair.low
  return { label: pair.label, axis, trait, mismatch, text }
}

export function describe({ axes, big, type }) {
  const [openness, conscientiousness, extraversion, agreeableness, neuroticism] = big
  const traits = [extraversion, openness, 100 - agreeableness, conscientiousness]
  return {
    ...profiles[type],
    emotional: emotionalInsight(neuroticism),
    comparisons: pairs.map((pair, i) => compare(pair, axes[i], traits[i])),
  }
}

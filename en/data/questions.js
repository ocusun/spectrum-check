// For each axis, we show the percentage who chose the first letter. The left/right positions are swapped for half the questions on each axis.
export const typeAxes = ['EI', 'NS', 'TF', 'JP']
export const traits = ['O', 'C', 'E', 'A', 'N']

function pair(id, leftPole, text, left, right) {
  const axis = typeAxes.find((poles) => poles.includes(leftPole))
  return { id, kind: 'pair', text, left, right, axis, positiveValue: axis.indexOf(leftPole) }
}

export const corePairs = [
  pair(
    'p01',
    'E',
    'You have a rare Saturday with no plans. How would you like to rest?',
    'Meet friends and chat.',
    'Get happily absorbed in something I love, on my own.',
  ),
  pair(
    'p02',
    'S',
    'A friend has just come back from a long trip. Which stories are you more curious about?',
    'Memorable places and food',
    'How the trip changed their thinking',
  ),
  pair(
    'p03',
    'F',
    'A friend confides that they messed up an interview. What would you say first?',
    '“You must have had high hopes — that must feel awful.”',
    '“Which question tripped you up the most?”',
  ),
  pair(
    'p04',
    'J',
    'If you were exploring an unfamiliar city for a day, how would you get around?',
    'Decide where to go and in what order beforehand.',
    'Head wherever draws me in the moment.',
  ),

  pair(
    'p05',
    'I',
    'When sharing ideas in a meeting, which way feels more comfortable?',
    'Sort out my thoughts alone, then speak.',
    'Talk it through together and refine my thoughts as we go.',
  ),
  pair(
    'p06',
    'N',
    'You are learning a new board game. What do you want to know first?',
    'The goal of the game and the overall strategy',
    'What I can do on my first turn',
  ),
  pair(
    'p07',
    'T',
    'Two clubs want to use the same practice room at the same time. What should take priority?',
    'Apply the same booking rules to everyone.',
    'Hear each club’s situation and work something out.',
  ),
  pair(
    'p08',
    'P',
    'You are signing up for a hobby class. Which appeals to you more?',
    'A class I can pick each time, depending on my mood that day',
    'A class that meets at the same time every week',
  ),

  pair(
    'p09',
    'I',
    'When you go to a new group for the first time, how do you usually fit in?',
    'Slowly get to know one or two people.',
    'Strike up conversations with lots of people first.',
  ),
  pair(
    'p10',
    'S',
    'After watching a film, what would you rather talk about?',
    'Scenes that felt vivid and lines that stuck with me',
    'The symbols and message the director hid in it',
  ),
  pair(
    'p11',
    'F',
    'You are leaving feedback on a teammate’s draft. What do you pay more attention to?',
    'Wording they can take in comfortably',
    'The reasons and evidence for the changes needed',
  ),
  pair(
    'p12',
    'P',
    'You have taken on a week-long project. How will you approach it?',
    'Decide the next step based on how things are going.',
    'Break the work down by day right at the start.',
  ),

  pair(
    'p13',
    'E',
    'Good news you have been waiting for has arrived. What do you want to do first?',
    'Contact someone right away and share the joy.',
    'Savor the feeling fully on my own.',
  ),
  pair(
    'p14',
    'N',
    'If you were turning an empty space into a small café, what comes to mind first?',
    'The special experience I want to give guests',
    'Where the tables go and the spacing between chairs',
  ),
  pair(
    'p15',
    'T',
    'You are dividing up roles with friends to prepare for an event. What matters most to you?',
    'The efficiency of everyone doing what they are good at',
    'The satisfaction of everyone getting the role they want',
  ),
  pair(
    'p16',
    'J',
    'You have made dinner plans with friends. Which feels more comfortable?',
    'Deciding the menu and restaurant in advance',
    'Deciding together after we meet',
  ),
]

// Two extra questions are asked only for axes where the first four questions were split evenly between the two poles.
export const followUps = [
  pair(
    'p17',
    'I',
    'Something complicated is weighing on you. What is your first step to untangle your thoughts?',
    'Write it out alone somewhere quiet.',
    'Talk it over with someone close.',
  ),
  pair(
    'p18',
    'E',
    'You have had a great time with people and it is time to head home. How do you feel right now?',
    'Energized — I want to hang out a little longer.',
    'It was fun, but now I want to rest on my own.',
  ),
  pair(
    'p19',
    'N',
    'You are reading an article introducing a new technology. What catches your eye first?',
    'How it could change our lives in the future',
    'Concrete examples of how it is actually used now',
  ),
  pair(
    'p20',
    'S',
    'If you were giving someone directions, how would you explain the way?',
    'Point out the buildings and signs they will pass, in order.',
    'Start with the overall layout of the neighborhood and which way to head.',
  ),
  pair(
    'p21',
    'T',
    'Two friends have had a falling-out. What would you look at first?',
    'Where exactly their accounts started to diverge',
    'What each of them was feeling as they spoke',
  ),
  pair(
    'p22',
    'F',
    'If you could choose a new team, what would draw you more?',
    'An atmosphere where people consider each other’s perspectives',
    'A way of deciding rationally, based on the evidence',
  ),
  pair(
    'p23',
    'P',
    'You like both of the two items you have been torn between. Which is closer to you?',
    'Keep my options open a little longer.',
    'Decide on one and focus on other things.',
  ),
  pair(
    'p24',
    'J',
    'It is a relaxed holiday morning. How will you start the day?',
    'Make a list of what I want to do today.',
    'Just start with whatever catches my eye.',
  ),
]

// Donnellan et al. (2006). https://ipip.ori.org/MiniIPIPKey.htm
// The original items were translated and adapted for this service. O stands for Intellect/Imagination, N for Neuroticism.
function item(id, trait, reverse, text) {
  return { id, kind: 'likert', trait, reverse, text }
}

export const miniIPIP = [
  item('m01', 'E', false, 'I tend to liven up a gathering.'),
  item('m02', 'A', false, 'I empathize easily with other people’s feelings.'),
  item('m03', 'C', false, 'I take care of household chores right away.'),
  item('m04', 'N', false, 'I have frequent mood swings.'),
  item('m05', 'O', false, 'Scenes I imagine play out vividly in my mind.'),
  item('m06', 'E', true, 'I tend not to talk much.'),
  item('m07', 'A', true, 'I am not interested in other people’s problems.'),
  item('m08', 'C', true, 'I often forget to put things back in their place.'),
  item('m09', 'N', true, 'I feel at ease most of the time.'),
  item('m10', 'O', true, 'I have little interest in abstract ideas.'),
  item('m11', 'E', false, 'At gatherings, I chat with many different people.'),
  item('m12', 'A', false, 'I feel what other people are feeling, too.'),
  item('m13', 'C', false, 'I like my surroundings to be neat and orderly.'),
  item('m14', 'N', false, 'My feelings get hurt easily.'),
  item('m15', 'O', true, 'I have difficulty understanding abstract ideas.'),
  item('m16', 'E', true, 'I tend to stay in the background rather than step forward.'),
  item('m17', 'A', true, 'I am not really interested in others.'),
  item('m18', 'C', true, 'I tend to leave my surroundings messy.'),
  item('m19', 'N', true, 'I rarely feel down.'),
  item('m20', 'O', true, 'I don’t have much imagination.'),
]

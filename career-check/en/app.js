import { jobs } from './jobs.js'
import { traits, profiles, groups, questions, score, resultRows } from './engine.js'

const app = document.getElementById('app')
const nav = document.getElementById('nav')
const modal = document.getElementById('modal')
const pop = document.getElementById('pop')

const job = (id) => jobs.find((j) => j.id === id)
const futureIds = new Set(['ai', 'data', 'ux', 'mobility', 'energy', 'environment'])

const icons = {
  nurse: '🏥', counselor: '💬', teacher: '📚', athlete: '🏅', fire: '🚒',
  electric: '⚡', robot: '🤖', security: '🛡️', architect: '🏛️', chef: '🍳',
  business: '💼', law: '⚖️', doctor: '🩺', physio: '🦵', ai: '🧠',
  data: '📊', ux: '🎨', energy: '☀️', mobility: '🚗', environment: '🌿',
}
const jobIcon = (id) => `<span class="icon" aria-hidden="true">${icons[id] || '🧭'}</span>`

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

const button = (action, label, kind = 'outline', props = '') =>
  `<button type="button" class="btn ${kind}" data-act="${action}" ${props}>${label}</button>`

const libraryButton = () => button('library', '📖 Job library')
const startButton = () => button('start', '⭐ Start the test', 'primary large')

const theme = (id) =>
  ['lilac', 'peach', 'sky', 'mint', 'gold', 'gold', 'mint', 'sky', 'peach', 'lilac'][
    jobs.findIndex((j) => j.id === id) % 10
  ]

let view = 'home',
  answers = [],
  index = 0,
  report = null,
  chosen = [],
  recommendations = [],
  selected = 0,
  timer = 0

const isActive = () => view === 'quiz' || view === 'tiebreak'

function paint(name, html) {
  clearTimeout(timer)
  timer = 0
  view = name
  document.body.dataset.view = view
  nav.innerHTML = isActive()
    ? button('quit', 'Exit ✕')
    : button('about', 'About the test', 'quiet') + libraryButton()
  app.className = 'wrap ' + name
  app.innerHTML = html
  app.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function open(title, body) {
  pop.innerHTML = `
    <h2 id="modal-title">${esc(title)}</h2>
    ${button('close', '✕', 'close', 'aria-label="Close" autofocus')}
    ${body}`
  if (!modal.open) modal.showModal()
  pop.scrollTop = 0
}

function library(scored = false) {
  const list = scored ? report.rows.map((r) => job(r.id)) : jobs
  return `
  <section class="library" aria-labelledby="library-title">
    <div class="library-head">
      <h2 id="library-title">${scored ? 'Compare all jobs' : 'Job library'} <span class="count">${jobs.length}</span></h2>
      ${button('method', 'ℹ️ How jobs were chosen', 'quiet')}
    </div>
    <div class="filters" role="group" aria-label="Filter jobs">
      ${button('filter', 'All jobs', 'filter', 'data-filter="all" aria-pressed="true"')}
      ${button('filter', 'Growth outlook · 6', 'filter', 'data-filter="future" aria-pressed="false"')}
    </div>
    <div class="grid">
      ${list
        .map((j) => {
          const row = scored ? report.rows.find((r) => r.id === j.id) : null
          return `<button type="button" class="tile ${theme(j.id)}" data-act="job" data-id="${j.id}">
            ${jobIcon(j.id)}
            <span><span class="name">${esc(j.name)}</span><span class="task">${esc(j.task)}</span></span>
            <span class="side">
              ${futureIds.has(j.id) ? '<span class="badge">Growth outlook</span>' : ''}
              ${row ? `<span class="points">${row.points} pts</span>` : ''}
            </span>
          </button>`
        })
        .join('')}
    </div>
  </section>`
}

function home() {
  answers = []
  index = 0
  report = null
  chosen = []
  recommendations = []
  selected = 0
  paint(
    'home',
    `
    <section class="hero">
      <span class="eyebrow">Career aptitude test</span>
      <h1>Which job fits you<br>in the AI era?</h1>
      <p class="lede">Explore your interests, your experience, and the work setting you want — and find 3 of 20 jobs that fit you well.</p>
      ${startButton()}
      <p class="meta">🕐 About 4 min &nbsp;·&nbsp; 36 questions &nbsp;·&nbsp; Free, no sign-up</p>
      <p class="k-note">K-Career is a Korean-made career exploration tool, part of the K-series.</p>
    </section>
    ${library()}`,
  )
}

function about() {
  open(
    'About the test',
    `
    <h3>What does it look at?</h3>
    <p>It explores 8 interest questions, 8 experience questions, and 20 work-setting questions. Choosing an answer moves you to the next question, and you can change answers with "Previous question."</p>
    <h3>How does it recommend?</h3>
    <p>The five answer levels are converted to 0, 25, 50, 75, and 100 points. If you never had a chance to experience something, it counts as the middle value, 50 points.</p>
    <p>For each job, weighted averages of your interest and experience are calculated using the weights that job places on the 8 areas. Your answer about that job's work setting is then reflected as well.</p>
    <p class="formula">Interest 35% + Experience 25% + Work setting 40%</p>
    <p>The total is rounded to a whole number. If a tie makes it hard to pick three, you narrow it down by the work you would like to try yourself. You can check each job's weights in the library.</p>
    <h3>How far can you interpret it?</h3>
    <p>This is a tool for finding areas of interest from your own answers. The questions and weights were designed in-house; it is not a standardized test that measures actual ability or your chances of getting hired.</p>
    <h3>What happens to my answers?</h3>
    <p>Your answers and scores are calculated only inside this page. They are not sent to a server or stored anywhere, and they disappear when you refresh or return to the start.</p>
    <div class="modal-actions">
      ${view === 'home' ? startButton() : button('close', 'Got it', 'primary')}
    </div>`,
  )
}

function method() {
  open(
    'How the jobs were chosen',
    `
    <p>We picked 20 jobs combining roles where the human part is large with fields that may grow. Each centers on at least one of: care and trust, skills learned through the body, hard-to-predict judgment on the scene, or responsibility for coordinating competing interests.</p>
    <h3>We looked at how work is changing</h3>
    <p>The International Labour Organization (ILO) studied occupational exposure to generative AI and found that the composition of tasks is likely to change in many jobs.</p>
    <h3>What the growth outlook mark means</h3>
    <p>Jobs related to 6 of the top 15 job groups in the World Economic Forum's 2025–2030 employment growth outlook are marked: AI developer, data scientist, UX designer, renewable energy engineer, autonomous driving engineer, and environmental engineer.</p>
    <p>The report's scope includes AI and machine learning, data analysis and science, UI/UX, renewable energy, autonomous and electric vehicles, and environmental engineering. It is an outlook based on a global employer survey, and the growth mark does not affect your recommendation score.</p>
    <p>We selected examples from several fields ourselves, referring to these two sources. This is not a ranking recommended by those organizations, and no job can guarantee long-term employment or hiring growth in any country. Robot technology and working environments keep changing, too.</p>
    <h3>References</h3>
    <div class="refs">
      <a href="https://www.ilo.org" target="_blank" rel="noopener noreferrer">ILO · Research on generative AI and jobs (2025)</a>
      <a href="https://www.weforum.org" target="_blank" rel="noopener noreferrer">World Economic Forum · Future of Jobs Report (2025), Figure 2.2</a>
    </div>
    <div class="modal-actions">${button('close', 'Got it', 'primary')}</div>`,
  )
}

const block = (title, text, kind = '') => `
  <div class="block ${kind}">
    <h4>${esc(title)}</h4>
    <p>${esc(text)}</p>
  </div>`

function details(j) {
  const weights = profiles[j.id][0]
  const max = Math.max(...weights, 1)
  return `
    <div class="blocks">
      ${block('What humans judge', j.human, 'mint')}
      ${block('How AI can help', j.ai, 'lilac')}
      ${block('Working conditions to consider', j.tradeoff)}
      ${block('How people usually prepare', j.path)}
      ${block('A small thing to try today', j.tryIt, 'gold full')}
    </div>
    <div class="weights">
      <h4>How much each area counts for this job</h4>
      <p>These weights apply to both interest and experience. The larger the value, the more that area's answers count.</p>
      ${weights
        .map(
          (v, i) => `
        <div class="weight-row">
          <span>${esc(traits[i][0])}</span><strong>${v}</strong>
          <span class="bar" aria-hidden="true"><div style="width:${(v / max) * 100}%"></div></span>
        </div>`,
        )
        .join('')}
      <p class="setting-q"><b>The work-setting question</b>“${esc(profiles[j.id][1])}”</p>
    </div>`
}

function showJob(id) {
  const j = job(id)
  const row = report?.rows.find((r) => r.id === id)
  open(
    j.name,
    `
    <div class="head">${jobIcon(id)}<p class="task"><strong>${esc(j.task)}</strong>
    ${futureIds.has(id) ? '<br><span class="badge">Growth outlook</span>' : ''}</p></div>
    ${row ? why(row) : ''}
    ${details(j)}
    <div class="modal-actions">
      ${view === 'home' ? startButton() : button('close', 'Close', 'primary')}
    </div>`,
  )
}

function question() {
  const q = questions[index]
  const group = groups[q.group]
  const n = index + 1
  const count = questions.length
  const pick = (v, label) =>
    `<button type="button" class="choice ${v === -1 ? 'no-exp' : ''}" data-act="answer"
       aria-pressed="${answers[index] === v}" data-value="${v}">
       <span class="num">${v >= 0 ? v + 1 : '–'}</span><span>${esc(label)}</span>
       <span class="tick" aria-hidden="true">✓</span>
     </button>`
  paint(
    'quiz',
    `
    <div class="progress-wrap">
      <div class="progress-label"><span>${esc(group.name)}</span><span><strong>${n}</strong> / ${count}</span></div>
      <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="${count}" aria-valuenow="${n}" aria-label="Question ${n} of ${count}">
        <div style="width:${(n / count) * 100}%"></div>
      </div>
    </div>
    <p class="q-group">${esc(group.name)}</p>
    <h2>${esc(q.text)}</h2>
    <p class="q-prompt">${esc(group.prompt)}</p>
    <div class="choices">
      ${group.labels.map((label, i) => pick(i, label)).join('')}
      ${q.group === 1 ? pick(-1, 'I never had a chance to experience this') : ''}
    </div>
    <div class="quiz-nav">
      ${button('back', index === 0 ? '← Back to start' : '← Previous question', 'quiet')}
      ${answers[index] !== undefined ? button('continue', n === count ? 'See my result →' : 'Next question →') : '<span></span>'}
    </div>`,
  )
}

function advance() {
  if (view !== 'quiz' || answers[index] === undefined) return
  if (index < questions.length - 1) {
    index++
    question()
    return
  }
  report = score(answers)
  chosen = []
  if (report.pool.length) tiebreak()
  else result()
}

function tiebreak() {
  const { pool, slots, flat } = report
  paint(
    'tiebreak',
    `
    <p class="q-group">Narrowing down by interest</p>
    <h2>If you could try one for a day,<br>which work would you like to experience?</h2>
    <p class="q-prompt">${
      flat
        ? 'Every job scored the same. Pick three you would like to try.'
        : `There are ${pool.length} jobs tied within the recommendation range. Please choose ${slots} of them yourself.`
    }</p>
    <div class="options">
      ${pool
        .map(
          (r) => `<button type="button" class="option" data-act="choose" aria-pressed="false" data-id="${r.id}">
            ${jobIcon(r.id)}<span>${esc(job(r.id).task)}</span><span class="tick" aria-hidden="true">✓</span>
          </button>`,
        )
        .join('')}
    </div>
    <div class="quiz-nav">
      ${button('back', '← Previous question', 'quiet')}
      ${button('finish', 'See my result', 'primary', 'disabled')}
    </div>`,
  )
  updateChoices()
}

function updateChoices() {
  const max = report.slots
  app.querySelectorAll('.option').forEach((el) => {
    const on = chosen.includes(el.dataset.id)
    el.setAttribute('aria-pressed', String(on))
    el.disabled = !on && chosen.length === max
  })
  const b = app.querySelector('[data-act="finish"]')
  b.disabled = chosen.length !== max
  b.textContent = `See my result (${chosen.length}/${max})`
}

function why(row) {
  const { id, strengths, points } = row
  const best = strengths.find((s) => report.interest[s.i] >= 3 || report.experience[s.i] >= 3)
  let reason = ''
  if (best) {
    const i = best.i
    const like = report.interest[i] >= 3
    const done = report.experience[i] >= 3
    reason =
      `You answered that you ${
        like && done
          ? `are very interested in “${traits[i][0]}” and have often done related things`
          : like
            ? `are very interested in “${traits[i][0]}”`
            : `have often done things related to “${traits[i][0]}”`
      }. `
  } else {
    reason = `This work calls for activities like “${traits[strengths[0].i][0]}.” `
  }
  const setting = report.setting[id]
  reason +=
    setting > 2
      ? 'You also answered positively about this job\'s work setting.'
      : setting === 2
        ? 'You rated the work setting as so-so, so take a look at what a real day looks like.'
        : 'You said the work setting feels daunting. Check the conditions below first.'
  return `
  <div class="why">
    <h4>How it connects to your answers · ${points} pts</h4>
    <p>${esc(reason)}</p>
    <div class="subscores">
      <span>Interest <b>${Math.round(row.likes)}</b></span>
      <span>Experience <b>${Math.round(row.done)}</b></span>
      <span>Work setting <b>${row.fit}</b></span>
    </div>
  </div>`
}

function detailHTML(r) {
  const j = job(r.id)
  return `
  <article class="detail">
    <div class="head">
      ${jobIcon(j.id)}
      <div>
        <h3>${esc(j.name)} ${futureIds.has(j.id) ? '<span class="badge">Growth outlook</span>' : ''}</h3>
        <p class="task">${esc(j.task)}</p>
      </div>
    </div>
    ${why(r)}
    ${details(j)}
  </article>`
}

function showSelected() {
  app
    .querySelectorAll('.match')
    .forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === selected)))
  document.getElementById('focus-job').innerHTML = detailHTML(recommendations[selected])
}

function result() {
  recommendations = resultRows(report, chosen)
  selected = 0
  const weak = recommendations[0].points < 50
  const message = report.flat
    ? 'All scores were equal, so here are the three you chose yourself.'
    : weak
      ? 'Scores are low overall. Treat these three jobs only as a starting point for checking your interests.'
      : 'Tap a job to compare your answers with the actual work.'
  const tie = chosen.length && !report.flat ? ' For the tied jobs, your own choices were reflected.' : ''

  paint(
    'result',
    `
    <p class="q-group">My career exploration result</p>
    <h2>${report.flat ? 'The three jobs you chose' : 'Three jobs to explore first'}</h2>
    <p class="message">${esc(message + tie)}</p>
    <div class="matches">
      ${recommendations
        .map(
          (r, i) => `<button type="button" class="match ${theme(r.id)}" data-act="select"
            data-index="${i}" aria-controls="focus-job" aria-pressed="${i === 0}">
            ${jobIcon(r.id)}
            <span><span class="name">${esc(job(r.id).name)}</span>
            <span class="points">${r.points} pts</span></span>
          </button>`,
        )
        .join('')}
    </div>
    <p class="score-note">The score shows how much your answers overlap with this tool's criteria for each job. It does not indicate your chances of getting hired or your actual ability.</p>
    <div id="focus-job"></div>
    <div class="print-only-details">
      ${recommendations.map((r) => detailHTML(r)).join('')}
    </div>
    <section class="traits" aria-labelledby="traits-title">
      <h2 id="traits-title">My interests and experience</h2>
      ${traits
        .map((t, i) => {
          const line = (label, v, cls) => `
            <div class="bar-line">
              <span>${label}</span>
              <span class="bar" aria-hidden="true"><div class="${cls}" style="width:${v < 0 ? 0 : v * 25}%"></div></span>
              <strong>${v < 0 ? '—' : v * 25}</strong>
            </div>`
          return `<div class="trait-row">
            <div class="tname">${esc(t[0])}</div>
            ${line('Interest', report.interest[i], 'interest')}
            ${line('Experience', report.experience[i], 'experience')}
          </div>`
        })
        .join('')}
      <p class="score-note">Five-level answers are shown on a 0–100 scale. Areas you never had a chance to experience are marked “—” and counted at the middle value.</p>
    </section>
    ${library(true)}
    <div class="result-actions">
      ${button('print', '🖨️ Print result · Save as PDF', 'primary')}
      ${button('restart', '↺ Take the test again')}
    </div>`,
  )
  // On screen, show one focused job; the full set above is for print (see style.css).
  showSelected()
}

function resetPrompt(restart = false) {
  open(
    restart ? 'Take the test again?' : 'Go back to the start?',
    `
    <p>Your answers and result so far will disappear.</p>
    <div class="modal-actions">
      ${button('close', 'Cancel')}
      ${button(restart ? 'start' : 'reset', restart ? 'Start a new test' : 'Back to start', 'primary')}
    </div>`,
  )
}

function filterJobs(el) {
  let count = 0
  app.querySelectorAll('.tile').forEach((tile) => {
    tile.hidden = el.dataset.filter === 'future' && !futureIds.has(tile.dataset.id)
    if (!tile.hidden) count++
  })
  app
    .querySelectorAll('[data-act="filter"]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b === el)))
  app.querySelector('#library-title .count').textContent = count
}

const actions = {
  filter: filterJobs,
  home: () => (view === 'home' ? window.scrollTo(0, 0) : resetPrompt()),
  reset: () => home(),
  quit: () => resetPrompt(),
  restart: () => resetPrompt(true),
  method,
  about,
  job: (el) => showJob(el.dataset.id),
  library: () => {
    const e = document.getElementById('library-title')
    if (!e) return
    e.tabIndex = -1
    e.focus({ preventScroll: true })
    e.scrollIntoView({ block: 'start' })
  },
  close: () => modal.close(),
  start: () => {
    index = 0
    answers = []
    chosen = []
    recommendations = []
    report = null
    question()
  },
  back: () => {
    if (view === 'tiebreak') {
      index = questions.length - 1
      question()
    } else if (index === 0) resetPrompt()
    else {
      index--
      question()
    }
  },
  answer: (el) => {
    if (timer || view !== 'quiz') return
    answers[index] = Number(el.dataset.value)
    app
      .querySelectorAll('.choice')
      .forEach((b) => b.setAttribute('aria-pressed', String(b === el)))
    timer = setTimeout(advance, 180)
  },
  continue: advance,
  choose: (el) => {
    const id = el.dataset.id
    if (chosen.includes(id)) chosen = chosen.filter((j) => j !== id)
    else if (chosen.length < report.slots) chosen.push(id)
    updateChoices()
  },
  finish: result,
  select: (el) => {
    selected = Number(el.dataset.index)
    showSelected()
  },
  print: () => window.print(),
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('button[data-act]')
  if (!el || el.disabled || timer) return
  if (modal.open && !pop.contains(el)) return
  if (modal.open) modal.close()
  actions[el.dataset.act]?.(el)
})

home()

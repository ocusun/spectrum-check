import { jobs } from './jobs.js'
import { jobIcon } from './job-icons.js'
import { questions, traits, groups, score, resultRows, profiles } from './engine.js'

const app = document.getElementById('app')
const nav = document.querySelector('nav')
const modal = document.querySelector('dialog')
const pop = document.getElementById('pop')
const job = (id) => jobs.find((j) => j.id === id)
const art = {
  book: '<path d="M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14"/>',
  info: '<circle cx="12" cy="12" r="9.7"/><path d="M12 17v-6m0-4v.2"/>',
  time: '<circle cx="12" cy="12" r="9.7"/><path d="M12 6v6l4 2"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  star: '<path d="M12 2Q14 11 22 12 14 13 12 22 10 13 2 12 10 11 12 2Z"/><path d="M20 2v5m-2.5-2.5h5"/>',
  tick: '<path d="m4 12 5 5L20 6"/>',
  print: '<path d="M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6z"/>',
  redo: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  more: '<path d="M12 4v16M4 12h16"/>',
  list: '<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 9h6m-6 4h6m-6 4h3"/>',
}
const icon = (key) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${art[key]}</svg>`
const button = (action, label, kind = 'outline', props = '') =>
  `<button class="${kind}" data-act="${action}" ${props}>${label}</button>`
const libraryButton = () => button('library', icon('book') + '직업 도감')
const startButton = () => button('start', icon('star') + '적성 검사 시작하기', 'primary large')
const theme = (id) =>
  ['lilac', 'peach', 'sky', 'mint', 'gold', 'gold', 'mint', 'sky', 'peach', 'lilac'][
    jobs.findIndex((j) => j.id === id) % 10
  ]
const burst =
  '<svg class="burst" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0v24M0 12h24M3.5 3.5l17 17m-17 0 17-17" stroke="currentColor" stroke-width="4"/></svg>'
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
    ? button('quit', '나가기' + icon('close'))
    : button('about', '검사 안내', 'quiet') + libraryButton()
  app.className = 'wrap ' + name
  app.innerHTML = html
  app.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}
function open(title, body) {
  pop.innerHTML = `<div class="pophead"><h2 id="pop-title">${title}</h2>${button('close', icon('close'), 'close', 'aria-label="닫기" autofocus')}</div>${body}`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
function library(scored = false) {
  const list = scored ? report.rows.map((r) => job(r.id)) : jobs
  return `<section class="library" id="library" aria-labelledby="library-title">
   <div class="section-head"><h2 id="library-title">${scored ? '전체 직업 비교' : '직업 도감'} <span>${jobs.length}</span></h2>${button('method', icon('info') + '선정 기준', 'quiet')}</div>
   <div class="filters">${button('filter', '전체 직업', 'filter', 'data-filter="all" aria-pressed="true"')}${button('filter', '성장 전망 6개', 'filter', 'data-filter="future" aria-pressed="false"')}</div>
   <div class="gallery">${list
     .map((j) =>
       button(
         'job',
         `${jobIcon(j.id)}<strong>${j.name}</strong>${futureIds.has(j.id) ? '<span class="growth">성장 전망</span>' : ''}${scored ? `<small>${report.rows.find((r) => r.id === j.id).points}점</small>` : ''}${icon('more')}`,
         'tile ' + theme(j.id),
         `data-id="${j.id}"`,
       ),
     )
     .join('')}</div></section>`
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
  <div class="headline"><div class="kicker">${burst}직업 적성 테스트</div>
  <h1>AI 시대,<br>내게 맞는 <span>직업은<svg viewBox="0 0 180 18" preserveAspectRatio="none" aria-hidden="true"><path d="M5 14Q78 0 175 10" fill="none" stroke="#ad94ff" stroke-width="9" stroke-linecap="round"/></svg></span>?</h1></div>
  <img src="./assets/explorer.svg" alt="" width="570" height="452" class="explorer">
  <div class="intro">
  <p>흥미와 경험, 원하는 근무 환경을 살펴보고<br>20개 직업 중 나와 잘 맞는 3가지를 찾아보세요.</p>
  ${startButton()}
  <div class="meta">${icon('time')} 약 4분 <i></i> 36문항 <i></i> 회원가입 없이 무료</div></div>
 </section>
 ${library()}`,
  )
}
function about() {
  open(
    '검사 안내',
    `<div class="prose">
 <h3>무엇을 알아보나요?</h3>
 <p>흥미 8문항, 해 본 일 8문항, 근무 상황 20문항으로 살펴봐요. 각 답을 고르면 다음 문항으로 넘어가고 ‘이전 문항’으로 답을 바꿀 수 있어요.</p>
 <h3>어떻게 추천하나요?</h3>
 <p>5단계 답변을 0·25·50·75·100점으로 바꿔요. 경험할 기회가 없었다면 중간값인 50점으로 계산해요.</p>
 <p>각 직업에서 중요하게 보는 8개 영역의 비중에 따라 흥미와 경험의 가중평균을 구해요. 여기에 해당 직업의 근무 상황 응답을 반영해요.</p>
 <div class="formula">흥미 35% + 경험 25% + 근무 상황 40%</div>
 <p>합산한 점수는 소수 첫째 자리에서 반올림해요. 동점으로 3개를 정하기 어려우면 직접 체험해 보고 싶은 일로 좁혀요. 도감에서 각 직업의 반영 비중을 확인할 수 있어요.</p>
 <h3>어디까지 해석할 수 있나요?</h3>
 <p>자기 응답으로 관심 분야를 찾아보는 도구예요. 문항과 비중은 자체 설계했으며, 실제 능력이나 취업 확률을 측정하는 표준화 검사는 아니에요.</p>
 <h3>답변은 어떻게 되나요?</h3><p>답변과 점수는 이 페이지 안에서만 계산해요. 검사 응답은 서버에 보내거나 따로 저장하지 않으며, 새로고침하거나 처음으로 돌아가면 사라져요.</p>
 </div>${view === 'home' ? startButton() : button('close', '확인', 'primary')}`,
  )
}
function method() {
  open(
    '직업을 고른 기준',
    `<div class="prose">
 <p>사람의 역할이 큰 직업과 성장 가능성이 있는 분야를 합해 20개를 골랐어요. 돌봄과 신뢰, 몸으로 익힌 기술, 예측하기 어려운 현장 판단, 이해관계를 조율하는 책임 중 하나 이상이 핵심인 일들이에요.</p>
 <h3>달라지는 업무를 살펴봤어요</h3>
 <p>국제노동기구는 생성형 AI에 대한 직업별 노출도를 연구해, 많은 직업에서 업무 구성이 달라질 가능성이 크다고 봤어요. </p><h3>성장 전망 표시의 의미</h3><p>세계경제포럼의 2025~2030년 고용 증가율 전망 상위 15개 직군 중 6개와 관련된 직업에 표시했어요. AI 개발자, 데이터 과학자, UX 디자이너, 신재생에너지 엔지니어, 자율주행 엔지니어, 환경 엔지니어예요.</p><p>보고서의 범위에는 인공지능·머신러닝, 데이터 분석·과학, UI·UX, 재생에너지, 자율주행·전기차, 환경공학 분야가 포함돼요. 전 세계 고용주 조사에 따른 전망이며, 성장 표시는 추천 점수에 영향을 주지 않아요.</p>
 <p>두 자료를 참고해 여러 분야의 사례를 직접 골랐어요. 기관의 추천 순위가 아니며, 어떤 직업도 장기 고용이나 국내 채용 증가를 보장할 수 없어요. 로봇 기술과 일하는 환경도 계속 변해요.</p>
 <h3>참고한 자료</h3>
 <a href="https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure" target="_blank" rel="noopener noreferrer">ILO · 생성형 AI와 일자리 연구 (2025)</a>
 <a href="https://www.weforum.org/publications/the-future-of-jobs-report-2025/2-jobs-outlook" target="_blank" rel="noopener noreferrer">세계경제포럼 · 미래 일자리 보고서 (2025) 그림 2.2</a></div>${button('close', '확인', 'primary')}`,
  )
}
const block = (title, text, kind = '') =>
  `<div class="block ${kind}"><h4>${title}</h4><p>${text}</p></div>`
function details(j) {
  const weights = profiles[j.id][0]
  return `<div class="details">
 ${block('사람이 판단할 일', j.human, 'mint')}
 ${block('AI가 도울 일', j.ai, 'lilac')}
 ${block('미리 생각할 근무 조건', j.tradeoff)}
 ${block('국내에서 준비하려면', j.path)}
 ${block('오늘 해 볼 작은 체험', j.tryIt, 'gold full')}
 </div>
 <details class="explain"><summary>이 직업의 영역별 반영 비중</summary><p>흥미와 경험에 각각 아래 가중치를 적용해요. 값이 클수록 해당 영역의 답변이 더 많이 반영돼요.</p>
 <ul>${weights.map((v, i) => `<li>${traits[i][0]} <b>${v}</b></li>`).join('')}</ul><p>근무 상황에 관한 질문<br>‘${profiles[j.id][1]}’</p></details>`
}
function showJob(id) {
  const j = job(id),
    row = report?.rows.find((r) => r.id === id)
  open(
    j.name,
    `<div class="job-head ${theme(id)}">${jobIcon(id)}<strong>${j.task}</strong></div>
 ${row ? why(row) : ''}${details(j)}
 ${view === 'home' ? startButton() : button('close', '닫기', 'primary')}`,
  )
}
function question() {
  const q = questions[index],
    group = groups[q.group],
    n = index + 1,
    count = questions.length
  const pick = (v, label) =>
    button(
      'answer',
      `<span>${v >= 0 ? v + 1 : '–'}</span>${label}${icon('tick')}`,
      'choice' + (v === -1 ? ' no-exp' : ''),
      `aria-pressed="${answers[index] === v}" data-value="${v}"`,
    )
  paint(
    'quiz',
    `<div class="progress"><div class="kicker">${burst}${group.name}</div><span><b>${n}</b> / ${count}</span></div>
  <progress value="${n}" max="${count}" aria-label="검사 진행률"></progress>
  <h1>${q.text}</h1><p class="prompt">${group.prompt}</p>
  <div class="choices">${group.labels.map((label, i) => pick(i, label)).join('')}${q.group === 1 ? pick(-1, '경험할 기회가 없었어요') : ''}</div>
  <div class="quiz-actions">${button('back', index === 0 ? '처음으로' : '이전 문항', 'quiet')}${answers[index] !== undefined ? button('continue', n === count ? '결과 확인' : '다음 문항') : ''}</div>`,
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
 <div class="kicker">${burst}관심사로 좁히기</div>
 <h1>하루 동안 체험한다면<br>어떤 일을 해 보고 싶나요?</h1>
 <p>${flat ? '모든 직업의 점수가 같아요. 해 보고 싶은 일로 세 가지를 골라 보세요.' : `추천 범위에 같은 점수의 직업이 ${pool.length}개 있어요. 그중 ${slots}가지를 직접 골라 주세요.`}</p>
 <div class="options">${pool.map((r) => button('choose', jobIcon(r.id) + job(r.id).task + icon('tick'), 'option', `aria-pressed="false" data-id="${r.id}"`)).join('')}</div>
 <div class="pick-actions">${button('back', '이전 문항', 'quiet')}${button('finish', '결과 보기', 'primary', 'disabled')}</div>`,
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
  b.textContent = '결과 보기 (' + chosen.length + '/' + max + ')'
}
function why(row) {
  const { id, strengths, points } = row
  const best = strengths.find((s) => report.interest[s.i] >= 3 || report.experience[s.i] >= 3)
  let reason = ''
  if (best) {
    const i = best.i,
      like = report.interest[i] >= 3,
      done = report.experience[i] >= 3
    reason = `‘${traits[i][0]}’ 영역에${like && done ? ' 관심이 많고 관련된 일을 자주 해 봤다고 답했어요.' : like ? ' 관심이 많다고 답했어요.' : '서 관련된 일을 자주 해 봤다고 답했어요.'} `
  } else reason = `이 일에는 ‘${traits[strengths[0].i][0]}’ 같은 활동이 필요해요. `
  const setting = report.setting[id]
  reason +=
    setting > 2
      ? '이 직업의 근무 상황에도 긍정적으로 답했어요.'
      : setting === 2
        ? '근무 상황은 보통으로 평가했으니 실제 일과를 살펴보세요.'
        : '근무 상황은 부담스럽다고 답했어요. 아래 조건부터 확인해 보세요.'
  return `<div class="why"><h3>내 답변과의 연결 <span>${points}점</span></h3><p>${reason}</p>
 <div class="breakdown"><span>흥미 <b>${Math.round(row.likes)}</b></span><span>경험 <b>${Math.round(row.done)}</b></span><span>근무 상황 <b>${row.fit}</b></span></div></div>`
}
function detailHTML(r) {
  const j = job(r.id)
  return `<div class="profile-head">${jobIcon(j.id)}<div><h2>${j.name}</h2><p>${j.task}</p></div></div>${why(r)}${details(j)}`
}
function showSelected() {
  app
    .querySelectorAll('.match')
    .forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === selected)))
  document.querySelector('#focus-job').innerHTML = detailHTML(recommendations[selected])
}
function result() {
  recommendations = resultRows(report, chosen)
  selected = 0
  const weak = recommendations[0].points < 50
  const message = report.flat
    ? '모든 점수가 같아서 직접 고른 세 가지를 보여 드려요.'
    : weak
      ? '전반적으로 점수가 낮아요. 세 직업은 관심을 확인해 볼 출발점으로만 보세요.'
      : '직업을 눌러 내가 답한 내용과 실제 업무를 비교해 보세요.'
  const tie = chosen.length && !report.flat ? ' 동점인 직업은 직접 고른 일을 반영했어요.' : ''
  paint(
    'result',
    `
 <div class="kicker">${burst}나의 진로 탐색 결과</div>
 <h1>${report.flat ? '직접 고른 세 가지 직업' : '먼저 탐색해 볼 세 가지 직업'}</h1>
 <p class="lead">${message}${tie}</p>
 <div class="matches">${recommendations.map((r, i) => button('select', jobIcon(r.id) + `<strong>${job(r.id).name}</strong><span>${r.points}점</span>`, 'match ' + theme(r.id), `data-index="${i}" aria-controls="focus-job"`)).join('')}</div>
 <p class="note">점수는 내 답변이 이 도구의 직업별 기준과 겹치는 정도예요. 취업 확률이나 실제 능력을 나타내지 않아요.</p>
 <section id="focus-job" aria-live="polite"></section>
 <div class="print-only">${recommendations.map((r) => `<section>${detailHTML(r)}</section>`).join('')}</div>
 <section class="chart"><h2>나의 흥미와 경험</h2>
 <div class="legend"><span>흥미</span><span>경험</span></div>
 ${traits.map((t, i) => `<div class="chart-row"><strong>${t[0]}</strong><div>${[report.interest[i], report.experience[i]].map((v, k) => `<div class="scale" aria-label="${k ? '경험' : '흥미'} ${v === -1 ? '기회 없음' : v * 25 + '점'}"><div><div style="width:${Math.max(v, 0) * 25}%"></div></div><b>${v < 0 ? '—' : v * 25}</b></div>`).join('')}</div></div>`).join('')}
 <p class="note">5단계 응답을 0~100점으로 표시해요. 경험할 기회가 없었던 항목은 ‘—’로 표시하고 중간값을 적용해요.</p></section>
 ${library(true)}
 <div class="bottom-actions">${button('print', icon('print') + '결과 인쇄 · PDF 저장', 'primary')}${button('restart', icon('redo') + '다시 검사하기')}</div>`,
  )
  showSelected()
}
function resetPrompt(restart = false) {
  open(
    restart ? '다시 검사할까요?' : '처음으로 돌아갈까요?',
    `<p>지금까지의 답변과 결과가 사라져요.</p><div class="confirm">${button('close', '취소')}${button(restart ? 'start' : 'reset', restart ? '새 검사 시작' : '처음으로', 'primary')}</div>`,
  )
}
const futureIds = new Set(['ai', 'data', 'ux', 'mobility', 'energy', 'environment'])
function filterJobs(el) {
  let count = 0
  app.querySelectorAll('.tile').forEach((tile) => {
    tile.hidden = el.dataset.filter === 'future' && !futureIds.has(tile.dataset.id)
    if (!tile.hidden) count++
  })
  app
    .querySelectorAll('[data-act=filter]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b === el)))
  app.querySelector('#library-title span').textContent = count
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
    if (view === 'tiebreak') question()
    else if (index === 0) resetPrompt()
    else {
      index--
      question()
    }
  },
  answer: (el) => {
    if (timer || view !== 'quiz') return
    answers[index] = Number(el.dataset.value)
    app.querySelectorAll('.choice').forEach((b) => b.setAttribute('aria-pressed', String(b === el)))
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
  if (modal.open) modal.close()
  actions[el.dataset.act]?.(el)
})
home()

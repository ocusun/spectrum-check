import { getQuestions, score } from './engine.js'
import { describe } from '../data/insights.js'
import { getHistory, saveResult, saveDeep, clearHistory, baseline, decodeRef } from './storage.js?v=2'
import { deepQuestions, scoreDeep, moduleById, completedModules } from './deep.js'
import { reportNav, nextStep, exploreView, reportView, storageWarning } from './deepView.js'
import { comparisonCards, preferences, radar, poles } from './chart.js'
import { makeCard, shareLink } from './share.js?v=2'

const app = document.querySelector('#app')
const nav = document.querySelector('nav')
const modal = document.querySelector('#modal')
const landing = app.innerHTML
const navigation = nav.innerHTML
const status = document.querySelector('#status')
const scale = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree']
const symbols = {
  prev: 'M21 12H4m7-7-7 7 7 7',
  next: 'M3 12h17m-7-7 7 7-7 7',
  close: 'M5 5l14 14M19 5 5 19',
  save: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  link: 'M9 15l6-6M7 12l-2 2a4 4 0 0 0 6 6l3-3M17 12l2-2a4 4 0 0 0-6-6l-3 3',
  check: 'M4 12l5 5L20 6',
  home: 'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
  retry: 'M3 10a9 9 0 1 1 2.5 8.5M3 4v6h6',
  report: 'M4 3h16v18H4zM8 16v-4m4 4V8m4 8v-6',
}
const icon = (name) =>
  `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="${symbols[name]}"/></svg>`
const dateText = (at) =>
  new Date(at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
const timeText = (at) =>
  new Date(at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
const link = (act, text) => `<button class="text-link" data-act="${act}">${text}</button>`
const cta = (act, text) => `<button class="primary" data-act="${act}">${text}${icon('next')}</button>`
let stage = 'home'
let friend, answers, started, previous, transition, current, previousRecord, toastTimer, cardUrl
let historyItems = []
let activeModule = null
let reportSaved = true
let returnToReport = false

function toast(text) {
  clearTimeout(toastTimer)
  status.textContent = text
  toastTimer = setTimeout(() => {
    status.textContent = ''
  }, 3000)
}

function openPanel(title, body) {
  modal.innerHTML = `<div class="modal-head"><h2 id="modal-title">${title}</h2><button data-act="close" aria-label="Close">${icon('close')}</button></div>${body}`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  modal.querySelector('button').focus({ preventScroll: true })
}
modal.addEventListener('close', () => {
  if (cardUrl) URL.revokeObjectURL(cardUrl)
  cardUrl = null
})
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    const rect = modal.getBoundingClientRect()
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      modal.close()
  }
})

function renderPage(name, html) {
  stage = name
  modal.close()
  nav.innerHTML =
    stage === 'quiz'
      ? `<button class="outlined" data-act="home">Exit ${icon('close')}</button>`
      : navigation
  if (name !== 'home' && name !== 'quiz') {
    nav.querySelector('.test-entries').remove()
    nav.insertAdjacentHTML('afterbegin', '<button data-act="about" class="about">About the test</button>')
  }
  app.innerHTML = html
  app.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function readInvite() {
  const url = new URL(location.href)
  const token = new URLSearchParams(url.hash.slice(1)).get('ref') ?? url.searchParams.get('ref')
  friend = decodeRef(token)
  const invitation = document.getElementById('invitation')
  if (!invitation) return
  if (friend) {
    invitation.innerHTML = `<div class="invite mint">A friend has asked to compare results. Finish the test to see both of your graphs together. ${link('removeInvite', 'Take the test on my own')}</div>`
  } else if (token !== null) {
    invitation.innerHTML = `<div class="invite peach">This comparison link isn’t valid. Ask your friend to send it again, or start the test on your own. ${link('removeInvite', 'Close')}</div>`
  } else invitation.innerHTML = ''
}

function home() {
  clearTimeout(transition)
  answers = []
  previous = current = previousRecord = activeModule = null
  renderPage('home', landing)
  readInvite()
}
function start() {
  activeModule = null
  current = null
  startQuestions()
}

function startQuestions() {
  answers = []
  previous = null
  renderPage('quiz', '<div class="quiz"></div>')
  question()
}

function availableQuestions() {
  return activeModule ? deepQuestions(activeModule.id) : getQuestions(answers)
}

function question() {
  const items = availableQuestions()
  const index = answers.length
  const q = items[index]
  const pair = q.kind === 'pair'
  const extra = pair && index >= 16
  const step = activeModule
    ? activeModule.title
    : pair
      ? extra
        ? 'A few more preference questions'
        : 'Personality type'
      : 'Big Five'
  const choices = pair ? [q.left, q.right] : scale
  const progress = activeModule
    ? (index / items.length) * 100
    : index < 16
      ? (index / 16) * 40
      : 40 + ((index - 16) / (items.length - 16)) * 60
  const count = !activeModule && index < 16 ? '36–44' : items.length
  const quiz = app.querySelector('.quiz')
  quiz.classList.toggle('follow-up', !!activeModule)
  quiz.innerHTML = `<div class="progress-row">
      <span class="tag ${!pair ? 'mint' : extra ? 'peach' : 'lilac'}">${step}</span>
      <span>Question <b>${index + 1}</b> of ${count}</span>
    </div>
    <div class="progress"><span style="width:${progress}%"></span></div>
    <div class="question">
      <h1 tabindex="-1">${q.text}</h1>
      <p>${activeModule ? 'How much does this sound like you lately?' : extra ? 'Your preferences came out close, so here are a few more questions.' : pair ? 'Choose the one that feels more like your usual self.' : 'How much does this sound like your usual self?'}</p>
    </div>
    <div class="choices ${pair ? 'pair' : 'likert'}">
      ${choices
        .map((label, i) => {
          const v = pair ? i : i + 1
          const selected = previous?.id === q.id && previous.value === v
          return `<button class="option${selected ? ' selected' : ''}" aria-pressed="${selected}" data-answer="${v}">
          <span>${pair ? 'AB'[i] : i + 1}</span>${label}${icon('check')}</button>`
        })
        .join('')}
    </div>
    <div class="quiz-foot">
      ${index ? `<button data-act="back">${icon('prev')}Previous question</button>` : ''}
      <span>${index === items.length - 1 ? 'Choose to see your result' : 'Choose to move to the next question'}</span>
    </div>`
  quiz.querySelector('h1').focus({ preventScroll: true })
  window.scrollTo(0, 0)
  started = performance.now()
  transition = null
}

function answer(button) {
  if (transition || stage !== 'quiz') return
  const items = availableQuestions()
  const { id } = items[answers.length]
  const ms = Math.round(performance.now() - started)
  app.querySelector('.selected')?.classList.remove('selected')
  button.classList.add('selected')
  transition = setTimeout(() => {
    answers.push({ id, value: Number(button.dataset.answer), ms })
    previous = null
    if (answers.length < items.length) return question()
    transition = null
    if (activeModule) return finishDeep()
    const result = { ...score(answers), at: Date.now() }
    answers = []
    showResult(result, saveResult(result))
  }, 160)
}

function discover() {
  const latest = getHistory()[0]
  if (!latest)
    return openPanel(
      'Start a deep dive',
      `
    <p>There’s no basic test record in this browser yet. After you finish the basic test, tap ‘Deep dives’ on your results screen and we’ll recommend topics that match your scores.</p>
    <h3>Pick only what you want from 11 topics</h3>
    <p>From recharging on your own to dating, work, and communicating with family — each topic has 10 questions. Every one you finish adds explanations and practical tips to your full report.</p>
    <p class="footnote">Basic test about 3 min · Each deep dive about 1–2 min · Free</p>
    ${cta('start', 'Start the basic test')}`,
    )
  current = latest
  reportSaved = true
  showExplore()
}
function showExplore() {
  renderPage('explore', exploreView(current, reportSaved))
}
function showReport(selected) {
  renderPage('report', reportView(current, reportSaved, selected))
  if (selected) {
    const target = document.getElementById('detail-' + selected)
    if (target && target.getBoundingClientRect().top > innerHeight * 0.6) {
      target.querySelector('summary').focus({ preventScroll: true })
      target.scrollIntoView({ block: 'start' })
    }
  }
}
function beginDeep(btn) {
  if (!current) return
  returnToReport = stage === 'report'
  activeModule = moduleById(btn.dataset.id)
  startQuestions()
}
function finishDeep() {
  const id = activeModule.id
  const entry = { at: Date.now(), scores: scoreDeep(id, answers) }
  answers = []
  activeModule = null
  const stored = reportSaved ? saveDeep(current.at, id, entry) : null
  current = stored ?? { ...current, deep: { ...current.deep, [id]: entry } }
  reportSaved = !!stored
  showReport()
}
function quit() {
  if (!activeModule) return home()
  const id = activeModule.id
  answers = []
  previous = activeModule = null
  if (returnToReport) showReport(id)
  else showExplore()
}
let folds = []
window.addEventListener('beforeprint', () => {
  folds = [...app.querySelectorAll('.report-page details:not([open])')]
  folds.forEach((el) => (el.open = true))
})
window.addEventListener('afterprint', () => {
  folds.forEach((el) => (el.open = false))
  folds = []
})

function showHistory() {
  historyItems = getHistory()
  openPanel(
    'My history',
    historyItems.length
      ? `
    <p>These are your recent tests saved in this browser. Pick a date to continue with deep dives or open your full report.</p>
    <div class="records">${historyItems
      .map(
        (r, i) =>
          `<button data-act="record" data-index="${i}"><b>${r.type}</b><span>${describe(r).title}<small>${dateText(r.at)} · ${timeText(r.at)}</small>${r.deep ? `<small class="history-count">${completedModules(r).length} deep dive${completedModules(r).length === 1 ? '' : 's'} done</small>` : ''}</span>${icon('next')}</button>`,
      )
      .join('')}</div>
    <div class="center">${link('erase', 'Delete all history')}</div>`
      : `
    <div class="empty"><img src="./assets/mark.svg" width="68" height="68" alt="">
      <h3>No test history yet</h3><p>When you finish a test, your result is saved in this browser.<br>Next time, compare what’s changed.</p></div>
    ${cta('start', 'Start the test')}`,
  )
}

function qualityNote(quality) {
  if (!quality.fast && !quality.inconsistent)
    return 'No pattern of very fast answers or big differences between questions stood out.'
  return (
    (quality.fast ? 'You answered a lot of questions very quickly. ' : '') +
    (quality.inconsistent ? 'Your answers differed a lot on items that asked about similar traits in opposite ways. ' : '') +
    'If the result feels unfamiliar, try again when you have a bit more time.'
  )
}

function showResult(result, saved = true) {
  current = result
  reportSaved = saved
  previousRecord = baseline(current, getHistory())
  const { type, axes, quality, at } = result
  const info = describe(result)
  const ties = axes.flatMap((v, i) =>
    v === 50 ? [poles[i].map((p) => p.match(/[A-Z]/)[0]).join('/')] : [],
  )
  const days = previousRecord ? Math.round((at - previousRecord.at) / 86400000) : 0
  const compareLabel = days ? days + (days === 1 ? ' day ago' : ' days ago') : 'previous result'
  renderPage(
    'result',
    `<section class="result">
    ${reportNav('base', result)}
    <div class="profile lilac box">
      <div><span class="caption">${dateText(at)} · My personality type</span>
        <h1><b>${type}</b><span>${info.title}</span></h1>
        <p>${info.summary}</p>
        ${ties.length ? `<small>${ties.join(', ')}: evenly split. The type shown uses the first letter of each pair.</small>` : ''}
      </div>
      <img src="./assets/friends.svg" width="600" height="480" alt="">
    </div>
    ${storageWarning(saved)}
    <div class="actions"><button class="primary" data-act="share">${icon('link')}Compare with a friend</button>
      <button class="outlined" data-act="save">${icon('save')}Save result card</button></div>
    ${nextStep(result)}
    <div class="section-head"><h2>My personality graph</h2>
    ${
      friend || previousRecord
        ? `<div class="switch" role="group" aria-label="Compare with">
      <button data-compare="solo">Just me</button>
      ${friend ? '<button data-compare="friend">Compare with friend</button>' : ''}
      ${previousRecord ? `<button data-compare="previous">Compare: ${compareLabel}</button>` : ''}
    </div>`
        : ''
    }</div>
    <div id="graphs" aria-live="polite"></div>
    <div class="section-head"><h2>Two tests, read together</h2></div>
    <p class="explainer">We’ve placed your 16-type preference ratios alongside the related Big Five scores. They measure different traits, so differences are perfectly natural.</p>
    <div class="columns">${comparisonCards(info.comparisons)}</div>
    <p class="footnote">To line up the comparison, only Agreeableness has been subtracted from 100. A Thinking preference and Agreeableness are not opposites.</p>
    <div class="notes box mint">
      <h3>On emotional ups and downs</h3><p>${info.emotional}</p>
      <h3>One thing to try today</h3><p>${info.tip}</p>
    </div>
    <div class="notes box"><h3>Response speed and consistency</h3><p>${qualityNote(quality)}</p>
      <p class="footnote">This is guidance based on your response pattern and doesn’t affect your scores. ${link('about', 'See how the test works')}</p></div>
    <p class="footnote center">This result is a reference for self-understanding. It can’t be used for medical diagnosis.</p>
    <div class="revisit">
      ${cta('explore', 'Choose a deep dive')}
      <button class="outlined" data-act="report">${icon('report')}View full report</button>
    </div>
    <div class="result-exits">
      <button data-act="home">${icon('home')}Back to start</button>
      <button data-act="start">${icon('retry')}Retake the test</button>
    </div>
  </section>`,
  )
  showGraphs(friend ? 'friend' : previousRecord ? 'previous' : 'solo')
}

function showGraphs(mode) {
  const other = mode === 'friend' ? friend : mode === 'previous' ? previousRecord : null
  const who = mode === 'friend' ? 'Friend' : other ? dateText(other.at) + ' ' + timeText(other.at) : ''
  app
    .querySelectorAll('[data-compare]')
    .forEach((btn) => btn.setAttribute('aria-pressed', btn.dataset.compare === mode))
  document.getElementById('graphs').innerHTML = `
    ${other ? `<div class="legend"><span>Me · ${current.type}</span><span>${who} · ${other.type}</span></div>` : ''}
    <div class="columns">
      <article class="box"><h3>Big Five</h3>
        ${radar(current.big, other?.big)}
        <p class="footnote">Each trait’s responses converted to a 0–100 score. The higher the score, the more you said that trait sounds like you.</p>
      </article>
      <article class="box"><h3>16-type preferences</h3>
        <div class="axes">${preferences(current.axes, other?.axes)}</div>
        <p class="footnote">Shows which side of each pair you chose more often. The closer to the center, the more evenly split your preference.</p>
      </article>
    </div>`
}

function sharePanel() {
  if (location.protocol === 'file:') {
    openPanel(
      'Compare with a friend',
      '<p>A link to send a friend can only be created on the published web page. In this file, please use Save result card instead.</p>',
    )
    return
  }
  openPanel(
    'Compare with a friend',
    `
    <p>When your friend finishes the test through this link, both graphs will appear together on their screen. If you’ve already taken it, you can also open your result from ‘My history’.</p>
    <p class="notice">Anyone with the link can see my type and nine scores. Deep-dive results, individual answers, and response times are not included.</p>
    <input aria-label="Comparison link" class="url" readonly>
    <button class="primary" data-act="copy">${icon('link')}Copy comparison link</button>
    <p id="copy-status" role="status"></p>`,
  )
  modal.querySelector('.url').value = shareLink(current)
}
async function copyLink(button) {
  const input = modal.querySelector('.url')
  const notice = modal.querySelector('#copy-status')
  try {
    await navigator.clipboard.writeText(input.value)
    button.innerHTML = icon('check') + 'Copied'
    notice.textContent = 'Send the copied link to your friend.'
  } catch {
    input.focus()
    input.select()
    notice.textContent = 'Your browser didn’t allow copying. Please copy the selected address manually.'
  }
}
async function saveCard(button) {
  const result = current
  const label = button.innerHTML
  button.disabled = true
  button.textContent = 'Making your card…'
  try {
    const blob = await makeCard(result, describe(result).title)
    if (result !== current || stage !== 'result' || modal.open) return
    cardUrl = URL.createObjectURL(blob)
    openPanel(
      'Save result card',
      `
      <img class="card-preview" alt="${result.type} ${describe(result).title} result card" src="${cardUrl}">
      <a class="primary" href="${cardUrl}" download="k-personality-${result.type}.png">${icon('save')}Save image</a>
      <p class="footnote center">PNG for Stories · 1080 × 1920<br>If saving doesn’t work, press and hold the image to save it.</p>`,
    )
  } catch {
    toast('We couldn’t make the card. Please try again in a moment.')
  } finally {
    button.innerHTML = label
    button.disabled = false
  }
}

const actions = {
  home() {
    if (stage !== 'quiz') return home()
    if (!answers.length) return quit()
    openPanel(
      'Stop the test?',
      `<p>The answers you’ve chosen so far won’t be saved.</p>
      <div class="actions"><button class="outlined" data-act="quit">Stop</button><button class="primary" data-act="close">Keep going</button></div>`,
    )
  },
  quit,
  discover,
  base: () => showResult(current, reportSaved),
  explore: showExplore,
  report: () => showReport(),
  viewDeep: (btn) => showReport(btn.dataset.id),
  beginDeep,
  retakeDeep(btn) {
    const m = moduleById(btn.dataset.id)
    openPanel(
      'Retake this deep dive?',
      `<p>Once you finish all 10 ‘${m.title}’ questions, only this topic’s result will change to the new score. If you stop partway, your previous score stays as it is.</p>
    <div class="actions"><button class="outlined" data-act="close">Cancel</button>
    <button class="primary" data-act="beginDeep" data-id="${m.id}">Start again</button></div>`,
    )
  },
  printReport: () => window.print(),
  start,
  close: () => modal.close(),
  back() {
    if (!answers.length || transition) return
    previous = answers.pop()
    question()
  },
  removeInvite() {
    const url = new URL(location.href)
    url.hash = ''
    url.searchParams.delete('ref')
    history.replaceState(null, '', url)
    readInvite()
  },
  history: showHistory,
  record: (btn) => showResult(historyItems[btn.dataset.index]),
  erase() {
    openPanel(
      'Delete all history?',
      `<p>Deleting the test results saved in this browser can’t be undone. It won’t affect links or images you’ve already shared.</p>
      <div class="actions"><button class="outlined" data-act="history">Cancel</button><button class="primary" data-act="clear">Delete all</button></div>`,
    )
  },
  clear() {
    if (!clearHistory())
      return openPanel('Couldn’t delete your history', '<p>Please check your browser’s site data settings.</p>')
    historyItems = []
    home()
    toast('All test history in this browser has been deleted.')
  },
  share: sharePanel,
  copy: copyLink,
  save: saveCard,
  about() {
    openPanel(
      'About the test',
      `
      <p>Think of your usual self and answer 36–44 questions over about 3 minutes. Results can vary with your mood or surroundings that day.</p>
      <h3>16 types · 16–24 questions</h3>
      <p>These are original either-or questions. If any of the four preferences comes out evenly split, you’ll get two extra questions for each one. If it’s still tied at the end, we temporarily show the E, N, T, or J letter.</p>
      <h3>Big Five · 20 questions</h3>
      <p>Based on the Mini-IPIP. On the 5-point scale, reverse-worded items are scored in reverse. Each trait’s average is converted to a 0–100 score; it doesn’t indicate your rank or percentile within a group.</p>
      <h3>Optional deep dives · 10 questions per topic</h3>
      <p>From ‘Get to know myself better’ in your basic results, choose recommended topics and areas you’re curious about. Each topic asks 5 questions in each of two areas, and shows each average — accounting for reverse-worded items — as a 0–100 score. These are newly written questions for self-reflection and haven’t undergone separate validity testing.</p>
      <p>Results added to the same basic test can be viewed together in the ‘Full report’. ‘Deep dives’ on the home screen opens your most recent basic result. To add to an earlier test, pick that date in ‘My history’.</p>
      <h3>Retaking and comparing</h3>
      <p>On the same device and browser, tapping ‘Retake’ restarts the basic test. When you finish, your result is compared with the one closest to 30 days ago. If there’s no record from 23–37 days ago, your previous result is used.</p>
      <h3>How to read your results</h3>
      <p>We highlight related pairs of measures when they fall on opposite sides of 50 and differ by 30 points or more. Response speed and consistency are shown for reference only.</p>
      <p class="notice">This is a quick test to support self-understanding. It is separate from the official MBTI® assessment, and the validity of the translated items has not been separately verified. It can’t be used for medical diagnosis or hiring evaluations.</p>
      <p class="footnote">Mini-IPIP · Donnellan et al. (2006) · <a class="text-link" target="_blank" rel="noopener noreferrer" href="https://ipip.ori.org/MiniIPIPKey.htm">View the items and scoring key</a></p>
      ${stage === 'home' ? cta('start', 'Start the test') : ''}`,
    )
  },
  privacy() {
    openPanel(
      'Privacy',
      `
      <h3>Calculated on your device</h3>
      <p>We don’t ask for your name or contact details. Individual responses and response times aren’t sent to a server, and individual answers are cleared when the test ends.</p>
      <h3>History stays in this browser</h3>
      <p>We keep up to your 50 most recent records in this browser: basic test time, type, nine scores, and response-pattern flags. If you take a deep dive, its two latest topic scores and completion time are saved with that record. They can also be accessed from other paths on the same address, and on a shared device other people may be able to see them. You can delete everything from ‘My history’.</p>
      <h3>Comparison links contain scores</h3>
      <p>After the # in the link, we include only the nine basic test scores. Deep-dive content isn’t included in share links or story cards. That part isn’t sent in web requests, but it isn’t encrypted, so anyone who receives the link can view it. Deleting your history doesn’t disable links you’ve already shared.</p>
      <p class="footnote">This app uses no analytics or advertising scripts. GitHub Pages may log access information such as IP addresses for security purposes while serving the site.</p>`,
    )
  },
  retake() {
    if (getHistory().length) return start()
    openPanel(
      'You need a first record to retake',
      `<p>There are no test results saved in this browser. Finish the basic test now, and from your next test on you’ll be able to compare with your previous result.</p>
       <p class="footnote">If you’ve taken it before, check ‘My history’ on the device and browser you used then.</p>
       ${cta('start', 'Start the basic test')}`,
    )
  },
}

document.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-act],[data-answer],[data-compare]')
  if (!btn) return
  event.preventDefault()
  if (stage === 'quiz' && transition) return
  if (btn.hasAttribute('data-answer')) return answer(btn)
  if (btn.dataset.compare) return showGraphs(btn.dataset.compare)
  actions[btn.dataset.act]?.(btn)
})
window.addEventListener('hashchange', () => {
  readInvite()
  if (stage === 'result') showResult(current, reportSaved)
})
readInvite()

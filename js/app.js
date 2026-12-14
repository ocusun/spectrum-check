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
const scale = ['전혀 그렇지 않다', '그렇지 않다', '보통이다', '그렇다', '매우 그렇다']
const symbols = {
  prev: 'M21 12H4m7-7-7 7 7 7',
  next: 'M3 12h17m-7-7 7 7-7 7',
  close: 'M5 5l14 14M19 5 5 19',
  save: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  link: 'M9 15l6-6M7 12l-2 2a4 4 0 0 0 6 6l3-3M17 12l2-2a4 4 0 0 0-6-6l-3 3',
  check: 'M4 12l5 5L20 6',
}
const icon = (name) =>
  `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="${symbols[name]}"/></svg>`
const dateText = (at) =>
  new Date(at).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
const timeText = (at) =>
  new Date(at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })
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
  modal.innerHTML = `<div class="modal-head"><h2 id="modal-title">${title}</h2><button data-act="close" aria-label="닫기">${icon('close')}</button></div>${body}`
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
      ? `<button class="outlined" data-act="home">나가기 ${icon('close')}</button>`
      : navigation
  if (name !== 'home') nav.querySelector('[data-act="discover"]')?.remove()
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
    invitation.innerHTML = `<div class="invite mint">친구가 비교를 요청했어요. 검사를 마치면 두 사람의 그래프를 함께 볼 수 있어요. ${link('removeInvite', '혼자 검사하기')}</div>`
  } else if (token !== null) {
    invitation.innerHTML = `<div class="invite peach">비교 링크가 올바르지 않아요. 친구에게 링크를 다시 받거나 혼자 검사를 시작해 주세요. ${link('removeInvite', '닫기')}</div>`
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
        ? '선호 추가 질문'
        : '성격 유형'
      : '빅파이브'
  const choices = pair ? [q.left, q.right] : scale
  const progress = activeModule
    ? (index / items.length) * 100
    : index < 16
      ? (index / 16) * 40
      : 40 + ((index - 16) / (items.length - 16)) * 60
  const count = !activeModule && index < 16 ? '36~44' : items.length
  const quiz = app.querySelector('.quiz')
  quiz.classList.toggle('follow-up', !!activeModule)
  quiz.innerHTML = `<div class="progress-row">
      <span class="tag ${!pair ? 'mint' : extra ? 'peach' : 'lilac'}">${step}</span>
      <span><b>${index + 1}</b> / ${count} 문항</span>
    </div>
    <div class="progress"><span style="width:${progress}%"></span></div>
    <div class="question">
      <h1 tabindex="-1">${q.text}</h1>
      <p>${activeModule ? '최근의 내 모습과 얼마나 비슷한가요?' : extra ? '선호가 비슷하게 나와 조금 더 물어볼게요.' : pair ? '평소 내 모습과 더 가까운 쪽을 골라 주세요.' : '평소 내 모습과 얼마나 비슷한가요?'}</p>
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
      ${index ? `<button data-act="back">${icon('prev')}이전 문항</button>` : ''}
      <span>${index === items.length - 1 ? '선택하면 결과가 나와요' : '선택하면 다음으로 넘어가요'}</span>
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
      '나를 더 알아보기',
      `
    <p>기본 검사를 먼저 하면 내 점수에 맞춰 어떤 심층 검사부터 하면 좋을지 알려 드려요.</p>
    <h3>11가지 주제 중 원하는 것만</h3>
    <p>혼자 쉬는 법부터 연애, 일, 가족과의 소통까지 주제마다 10문항씩 준비했어요. 하나씩 마칠 때마다 종합 리포트에 해설과 실천 팁이 쌓여요.</p>
    <p class="footnote">기본 약 3분 · 심층 검사당 약 1~2분 · 무료</p>
    ${cta('start', '기본 검사 시작하기')}`,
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
    '내 기록',
    historyItems.length
      ? `
    <p>이 브라우저에 저장한 최근 검사예요. 날짜를 선택해 심층 검사를 이어 가거나 종합 리포트를 열어 보세요.</p>
    <div class="records">${historyItems
      .map(
        (r, i) =>
          `<button data-act="record" data-index="${i}"><b>${r.type}</b><span>${describe(r).title}<small>${dateText(r.at)} · ${timeText(r.at)}</small>${r.deep ? `<small class="history-count">심층 검사 ${completedModules(r).length}개 완료</small>` : ''}</span>${icon('next')}</button>`,
      )
      .join('')}</div>
    <div class="center">${link('erase', '기록 전체 삭제')}</div>`
      : `
    <div class="empty"><img src="./assets/mark.svg" width="68" height="68" alt="">
      <h3>아직 검사 기록이 없어요</h3><p>검사를 마치면 이 브라우저에 결과가 저장돼요.<br>다음 검사 때 달라진 점을 비교해 보세요.</p></div>
    ${cta('start', '검사 시작하기')}`,
  )
}

function qualityNote(quality) {
  if (!quality.fast && !quality.inconsistent)
    return '빠르게 고른 답이 많거나 문항 간 차이가 큰 패턴은 보이지 않았어요.'
  return (
    (quality.fast ? '아주 빠르게 선택한 문항이 많아요. ' : '') +
    (quality.inconsistent ? '비슷한 특성을 반대 방향으로 물어본 항목에서 답의 차이가 컸어요. ' : '') +
    '결과가 낯설다면 시간 여유가 있을 때 다시 해 보세요.'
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
  const compareLabel = days ? days + '일 전' : '이전 기록'
  renderPage(
    'result',
    `<section class="result">
    ${reportNav('base', result)}
    <div class="profile lilac box">
      <div><span class="caption">${dateText(at)} · 나의 성격 유형</span>
        <h1><b>${type}</b><span>${info.title}</span></h1>
        <p>${info.summary}</p>
        ${ties.length ? `<small>${ties.join(', ')} 선호는 반반이에요. 유형 표기에는 각 쌍의 첫 글자를 썼어요.</small>` : ''}
      </div>
      <img src="./assets/friends.svg" width="600" height="480" alt="">
    </div>
    ${storageWarning(saved)}
    <div class="actions"><button class="primary" data-act="share">${icon('link')}친구와 비교하기</button>
      <button class="outlined" data-act="save">${icon('save')}결과 카드 저장</button></div>
    ${nextStep(result)}
    <div class="section-head"><h2>나의 성격 그래프</h2>
    ${
      friend || previousRecord
        ? `<div class="switch" role="group" aria-label="비교 대상">
      <button data-compare="solo">나만 보기</button>
      ${friend ? '<button data-compare="friend">친구와 비교</button>' : ''}
      ${previousRecord ? `<button data-compare="previous">${compareLabel} 비교</button>` : ''}
    </div>`
        : ''
    }</div>
    <div id="graphs" aria-live="polite"></div>
    <div class="section-head"><h2>두 검사, 함께 읽기</h2></div>
    <p class="explainer">내 16유형 선호 비율과 관련된 빅파이브 점수를 나란히 놓았어요. 서로 다른 특성이어서 차이가 나는 건 자연스러워요.</p>
    <div class="columns">${comparisonCards(info.comparisons)}</div>
    <p class="footnote">비교 방향을 맞추기 위해 친화성만 100에서 뺐어요. 사고 선호와 친화성은 서로 반대되는 특성이 아니에요.</p>
    <div class="notes box mint">
      <h3>감정의 변화에 관해</h3><p>${info.emotional}</p>
      <h3>오늘 한번 해 볼 일</h3><p>${info.tip}</p>
    </div>
    <div class="notes box"><h3>응답 속도와 일관성</h3><p>${qualityNote(quality)}</p>
      <p class="footnote">응답 패턴에 따른 참고 안내이며 점수에는 영향을 주지 않아요. ${link('about', '검사 방법 보기')}</p></div>
    <p class="footnote center">이 결과는 자기 이해를 위한 참고 자료예요. 의학적 진단에는 사용할 수 없어요.</p>
    <div class="center revisit">${link('explore', '심층 검사 더 보기')} · ${link('report', '종합 리포트 보기')}</div>
    <div class="actions"><button class="outlined" data-act="home">처음으로</button>${cta('start', '다시 검사하기')}</div>
  </section>`,
  )
  showGraphs(friend ? 'friend' : previousRecord ? 'previous' : 'solo')
}

function showGraphs(mode) {
  const other = mode === 'friend' ? friend : mode === 'previous' ? previousRecord : null
  const who = mode === 'friend' ? '친구' : other ? dateText(other.at) + ' ' + timeText(other.at) : ''
  app
    .querySelectorAll('[data-compare]')
    .forEach((btn) => btn.setAttribute('aria-pressed', btn.dataset.compare === mode))
  document.getElementById('graphs').innerHTML = `
    ${other ? `<div class="legend"><span>나 · ${current.type}</span><span>${who} · ${other.type}</span></div>` : ''}
    <div class="columns">
      <article class="box"><h3>빅파이브</h3>
        ${radar(current.big, other?.big)}
        <p class="footnote">각 특성의 응답을 0~100점으로 바꾼 값이에요. 점수가 높을수록 해당 특성이 내 모습에 가깝다고 답한 거예요.</p>
      </article>
      <article class="box"><h3>16유형 선호도</h3>
        <div class="axes">${preferences(current.axes, other?.axes)}</div>
        <p class="footnote">각 쌍에서 어느 쪽을 더 자주 선택했는지 보여 줘요. 중앙에 가까울수록 선호가 비슷해요.</p>
      </article>
    </div>`
}

function sharePanel() {
  if (location.protocol === 'file:') {
    openPanel(
      '친구와 비교하기',
      '<p>친구에게 보낼 링크는 웹에 배포한 페이지에서 만들 수 있어요. 이 파일에서는 결과 카드 저장을 이용해 주세요.</p>',
    )
    return
  }
  openPanel(
    '친구와 비교하기',
    `
    <p>이 링크로 친구가 검사를 마치면 친구의 화면에 두 사람의 그래프가 함께 나타나요. 이미 검사했다면 ‘내 기록’에서 결과를 열어도 돼요.</p>
    <p class="notice">링크를 가진 사람은 내 유형과 아홉 가지 점수를 볼 수 있어요. 심층 검사 결과나 개별 답변, 응답 시간은 들어가지 않아요.</p>
    <input aria-label="비교 링크" class="url" readonly>
    <button class="primary" data-act="copy">${icon('link')}비교 링크 복사</button>
    <p id="copy-status" role="status"></p>`,
  )
  modal.querySelector('.url').value = shareLink(current)
}
async function copyLink(button) {
  const input = modal.querySelector('.url')
  const notice = modal.querySelector('#copy-status')
  try {
    await navigator.clipboard.writeText(input.value)
    button.innerHTML = icon('check') + '복사 완료'
    notice.textContent = '복사한 링크를 친구에게 보내 주세요.'
  } catch {
    input.focus()
    input.select()
    notice.textContent = '브라우저에서 복사를 허용하지 않았어요. 선택된 주소를 직접 복사해 주세요.'
  }
}
async function saveCard(button) {
  const result = current
  const label = button.innerHTML
  button.disabled = true
  button.textContent = '카드 만드는 중…'
  try {
    const blob = await makeCard(result, describe(result).title)
    if (result !== current || stage !== 'result' || modal.open) return
    cardUrl = URL.createObjectURL(blob)
    openPanel(
      '결과 카드 저장',
      `
      <img class="card-preview" alt="${result.type} ${describe(result).title} 결과 카드" src="${cardUrl}">
      <a class="primary" href="${cardUrl}" download="spectrum-${result.type}.png">${icon('save')}이미지 저장</a>
      <p class="footnote center">스토리용 PNG · 1080 × 1920<br>저장이 안 되면 이미지를 길게 눌러 저장해 주세요.</p>`,
    )
  } catch {
    toast('카드를 만들지 못했어요. 잠시 후 다시 시도해 주세요.')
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
      '검사를 그만할까요?',
      `<p>지금까지 고른 답은 저장되지 않아요.</p>
      <div class="actions"><button class="outlined" data-act="quit">그만하기</button><button class="primary" data-act="close">계속하기</button></div>`,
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
      '다시 검사할까요?',
      `<p>‘${m.title}’ 10문항을 모두 마치면 이 주제의 결과만 새 점수로 바뀌어요. 중간에 그만두면 이전 점수는 그대로 남아요.</p>
    <div class="actions"><button class="outlined" data-act="close">취소</button>
    <button class="primary" data-act="beginDeep" data-id="${m.id}">다시 시작</button></div>`,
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
      '모든 기록을 지울까요?',
      `<p>이 브라우저에 저장한 검사 결과를 지우면 복구할 수 없어요. 이미 공유한 링크와 이미지에는 영향을 주지 않아요.</p>
      <div class="actions"><button class="outlined" data-act="history">취소</button><button class="primary" data-act="clear">전체 삭제</button></div>`,
    )
  },
  clear() {
    if (!clearHistory())
      return openPanel('기록을 지우지 못했어요', '<p>브라우저의 사이트 데이터 설정을 확인해 주세요.</p>')
    historyItems = []
    home()
    toast('이 브라우저의 검사 기록을 모두 지웠어요.')
  },
  share: sharePanel,
  copy: copyLink,
  save: saveCard,
  about() {
    openPanel(
      '검사 소개',
      `
      <p>평소의 나를 떠올리며 약 3분 동안 36~44개 질문에 답해 보세요. 당일 기분이나 환경에 따라 결과가 달라질 수 있어요.</p>
      <h3>16유형 · 16~24문항</h3>
      <p>직접 만든 양자택일 문항이에요. 네 가지 선호가 각각 반반이면 두 질문을 더 드려요. 마지막까지 동점이면 E, N, T, J 쪽 글자를 임시로 표기해요.</p>
      <h3>빅파이브 · 20문항</h3>
      <p>Mini-IPIP를 한국어로 옮겼어요. 5단계 응답에서 반대 의미 문항은 거꾸로 계산해요. 특성별 평균을 0~100점으로 환산하며, 집단 내 순위나 백분위를 뜻하지 않아요.</p>
      <h3>선택 심층 검사 · 주제별 10문항</h3>
      <p>기본 결과의 ‘나를 더 알아보기’에서 추천 주제와 관심 분야를 선택하세요. 주제마다 두 영역을 5문항씩 묻고, 역문항을 반영한 평균을 각각 0~100점으로 표시해요. 새로 만든 자기 성찰용 문항이며 별도의 타당도 검증은 거치지 않았어요.</p>
      <p>같은 기본 검사에 추가한 결과는 ‘종합 리포트’에서 함께 볼 수 있어요. 첫 화면의 ‘심층 검사’는 가장 최근의 기본 결과를 열어요. 이전 검사에 추가하려면 ‘내 기록’에서 해당 날짜를 선택해 주세요.</p>
      <h3>결과를 읽는 법</h3>
      <p>관련된 두 지표가 50점을 기준으로 서로 다른 쪽에 있고 30점 이상 차이 날 때 강조해요. 응답 속도와 일관성은 참고용으로만 알려 드려요.</p>
      <p class="notice">자기 이해를 돕는 간이 검사예요. 공식 MBTI® 검사와 별개이며, 한국어 문항의 타당성은 별도로 검증하지 않았어요. 의학적 진단이나 채용 평가에 사용할 수 없어요.</p>
      <p class="footnote">Mini-IPIP · Donnellan 외 (2006) · <a class="text-link" target="_blank" rel="noopener noreferrer" href="https://ipip.ori.org/MiniIPIPKey.htm">문항과 채점 기준 보기</a></p>
      ${stage === 'home' ? cta('start', '검사 시작하기') : ''}`,
    )
  },
  privacy() {
    openPanel(
      '개인정보 안내',
      `
      <h3>내 기기에서 계산해요</h3>
      <p>이름이나 연락처를 받지 않아요. 개별 응답과 응답 시간을 서버로 전송하지 않으며 검사가 끝나면 개별 답변을 비워요.</p>
      <h3>기록은 이 브라우저에 남아요</h3>
      <p>기본 검사 시각, 유형, 아홉 점수와 응답 패턴 표시를 이 브라우저에 최근 50건까지 보관해요. 심층 검사를 하면 해당 기록에 주제별 최근 점수 두 개와 완료 시각을 함께 저장해요. 같은 주소의 다른 경로에서도 접근할 수 있고 공용 기기에서는 다른 사람이 볼 수 있어요. ‘내 기록’에서 전체 삭제할 수 있어요.</p>
      <h3>비교 링크에는 점수가 들어 있어요</h3>
      <p>링크의 # 뒤에는 기본 검사 점수 아홉 개만 담아요. 심층 검사 내용은 공유 링크와 스토리 카드에 들어가지 않아요. 이 부분은 웹 요청에 들어가지 않지만 암호화되지 않아 링크를 받은 사람은 확인할 수 있어요. 기록을 삭제해도 공유한 링크는 계속 열려요.</p>
      <p class="footnote">이 앱은 분석·광고 스크립트를 사용하지 않아요. GitHub Pages는 사이트 제공 과정에서 보안 목적으로 IP 주소 등 접속 정보를 기록할 수 있어요.</p>`,
    )
  },
  example() {
    openPanel(
      '성격 교차 분석',
      `
      <p>두 검사가 서로 다른 내 모습을 보여 줄 때가 있어요. 예를 들어 아래는 16유형에서는 외향을, 빅파이브에서는 낮은 외향성을 보인 경우예요.</p>
      ${comparisonCards(describe({ type: 'ENFP', axes: [75, 75, 25, 25], big: [81, 38, 31, 69, 50] }).comparisons.slice(0, 1))}
      ${cta('start', '내 결과 알아보기')}`,
    )
  },
  together() {
    openPanel(
      '친구와 비교',
      `
      <div class="legend"><span>나</span><span>친구</span></div>
      ${radar([88, 44, 69, 75, 31], [38, 88, 50, 56, 81])}
      <p class="footnote center">빅파이브 비교 예시</p>
      <p>검사를 마친 뒤 비교 링크를 복사해 친구에게 보내세요. 친구가 링크를 열고 검사하면 두 사람의 그래프를 겹쳐 볼 수 있어요.</p>
      ${getHistory().length ? cta('history', '내 기록 열기') : cta('start', '검사 시작하기')}`,
    )
  },
  retake() {
    const recent = getHistory()[0]
    const next = recent ? dateText(recent.at + 30 * 86400000) : ''
    openPanel(
      '30일 후 재검사',
      `
      ${recent ? `<p class="notice">마지막 검사일은 ${dateText(recent.at)}이에요. 30일 뒤는 ${next}이에요.</p>` : ''}
      <p>같은 기기와 브라우저로 다시 검사하면 약 30일 전의 내 그래프를 겹쳐 볼 수 있어요. 23~37일 전 기록이 없을 땐 직전 결과와 비교해요.</p>
      <p>기록은 이 브라우저에만 저장돼요. 사이트 데이터를 지우면 비교할 기록도 사라져요.</p>
      ${cta('start', recent ? '다시 검사하기' : '첫 검사 시작하기')}`,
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

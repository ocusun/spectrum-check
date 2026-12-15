import {
  stems,
  branches,
  hanS,
  hanB,
  elements,
  mainStem,
  element,
  god,
  name,
  han,
  counts,
  dayPillar,
  pad,
  termPair,
  season,
  addDays,
  decades,
} from './engine.js'
import { cities, fromWall, toWall, standardTime } from './korea.js'
import { solarToLunar } from './lunar.js'
import { terms } from './terms.js'
import { nearBoundary } from './theory.js?v=20261215d'
import { readNatal, readNatalDetail } from './natal.js?v=20261215d'
import { fortune, yearReport } from './fortune.js?v=20261215d'

const paths = {
  bookmark: 'M6 4a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 18 4v17l-6-4-6 4Z',
  tune: 'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h6m4 0h8M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-4 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  right: 'm9 5 7 7-7 7',
  left: 'm15 5-7 7 7 7',
  close: 'm5 5 14 14M19 5 5 19',
  lock: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2M8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  spark: 'M12 1q0 11 11 11-11 0-11 11 0-11-11-11Q12 12 12 1Z',
  stars:
    'M10 4q1 9 9 10-8 1-9 9-1-8-9-9 8-1 9-10ZM18 0q0 5 5 6-5 0-5 5 0-5-5-5 5-1 5-6ZM4 0q0 3 3 3-3 0-3 3 0-3-3-3 3 0 3-3',
  book: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  work: 'M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm4 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 12q10 5 20 0m-10 1v3',
  love: 'M12 21 3.5 12A5.6 5.6 0 0 1 12 5a5.6 5.6 0 0 1 8.5 7Z',
  money: 'M3 8v10c0 5 18 5 18 0V8M3 8c0-6 18-6 18 0S3 14 3 8Zm0 5c0 6 18 6 18 0',
  check: 'm4 12 5 5L20 6',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  print: 'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6Z',
  event: 'M4 5h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V6q0-1 1-1M7 3v4m10-4v4M3 10h18M7 14h3m4 0h3m-10 3h3',
  copy: 'M9 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM5 15H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1',
}
export function icon(k) {
  const fill = ['stars', 'spark'].includes(k)
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${fill ? 0 : 1.7}"><path d="${paths[k]}"/></svg>`
}
const seals = [
  '<path d="M11 12h42q4 0 4 4v35q0 4-4 4H11q-4 0-4-4V16q0-4 4-4ZM7 24h50M19 7v11M45 7v11M17 36h4m9 0h4m9 0h4M17 45h4m9 0h4m9 0h4"/>',
  '<path d="M35 5A25 25 0 1 0 56 37 23 23 0 0 1 35 5ZM43 5q0 10 9 10-9 0-9 10 0-10-9-10 9 0 9-10ZM6 47h23q4 0 4 4t4 4h21M2 53h23m18-3h8"/>',
  '<circle cx="32" cy="32" r="17"/><circle cx="32" cy="32" r="26" stroke-dasharray="1 4"/><path d="M32 19q0 13 12 13-12 0-12 13 0-13-12-13 12 0 12-13ZM32 2v9M32 53v9M2 32h9m42 0h9M11 11l6 6m30 30 6 6M11 53l6-6m30-30 6-6"/>',
  '<path d="M7 55Q27 46 47 17M17 48Q9 26 36 18 47 15 54 5q8 48-30 46M25 42l2-12M34 33l1-9m-8 19 13-2m-3-10h9M14 5q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9Z"/>',
]
export const today = () => toWall(Date.now()).date
export const pretty = (d) => {
  const [y, m, a] = d.split('-').map(Number)
  return y + '년 ' + m + '월 ' + a + '일'
}
export const weekday = (d) => '일월화수목금토'[new Date(d).getUTCDay()]
export const lunar = (d) => {
  const l = solarToLunar(d)
  return l.year + '년 ' + (l.leap ? '윤' : '') + l.month + '월 ' + l.day + '일'
}
export const stamp = (ms) => {
  const { date, time } = toWall(ms)
  return (
    date.replaceAll('-', '.') +
    ' ' +
    time +
    ':' +
    pad(new Date(ms + toWall(ms).offset * 60000).getUTCSeconds())
  )
}
export function almanac() {
  const d = today(),
    n = dayPillar(d),
    [a, b] = termPair(Date.now(), terms)
  const [, m, j] = toWall(b.ms).date.split('-').map(Number)
  return [
    ['오늘의 날짜', pretty(d).slice(5) + ' (' + weekday(d) + ')', d.slice(0, 4) + '년'],
    ['음력', lunar(d).slice(5), ''],
    ['오늘의 일진', name(n) + '일', han(n)],
    ['절기', a.name, b.name + ' ' + m + '.' + j],
  ]
    .map(
      ([title, v, note], i) =>
        `<article><svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${seals[i]}</svg><div><span>${title}</span><strong>${v}</strong>${note ? ' <b>' + note + '</b>' : ''}</div></article>`,
    )
    .join('')
}

export const place = (longitude) => cities.find((x) => x.longitude === longitude)?.name
export const correction = (p) =>
  (p.longitude == null ? '한국 표준시' : (place(p.longitude) || '동경 ' + p.longitude + '°') + ' 진태양시') +
  ' · ' +
  p.rollover +
  '시 기준'
export const summary = (p) =>
  [pretty(p.date), p.time || '시간 모름', { m: '남성', f: '여성' }[p.sex]].filter(Boolean).join(' · ')
const action = (k, label, ic) => `<button class="action" data-act="${k}">${icon(ic)}${label}</button>`
const block = (ic, h, p) => `<article class="textblock"><h3>${icon(ic)}${h}</h3><p>${p}</p></article>`
const note = (h, body, open = false) =>
  `<details ${open ? 'open' : ''}><summary>${h}${icon('right')}</summary><div>${body}</div></details>`
const banner = (sub, h, p) =>
  `<div class="banner"><div class="over">${icon('spark')}${sub}</div><h2>${h}</h2><p>${p}</p></div>`
const nextLink = (t, txt) => `<button data-jump="${t}" class="next">${txt}${icon('arrow')}</button>`
const titleMap = {
  natal: '나의 사주풀이',
  day: '나의 운세',
  calendar: '운세 달력',
  decade: '나의 대운풀이',
}
export function shell(tab, p, variants, i, saved, content) {
  const c = variants[i]
  const nb = variants.length === 1 ? nearBoundary(c, 15) : null
  const boundaryNote = nb
    ? `<div class="warning soft">
    <strong>시주 경계 근처 출생이에요 (${nb.currentBranch} ↔ ${nb.adjacentBranch})</strong>
    <p>적용 시각(${c.local.time})이 ${nb.boundaryTime} 경계에서 ${nb.abs === 0 ? '정확히 맞물려' : nb.abs + '분 ' + nb.direction + '이라'} <b>${nb.currentBranch}</b>로 계산했어요. 출생 시각 기록이나 출생지 보정 방식에 따라 <b>${nb.adjacentBranch}</b>로 달라질 수 있어요.</p></div>`
    : ''
  const ambiguity =
    variants.length > 1
      ? `<div class="warning">
    <strong>${!p.time ? '시간대에 따라 사주가 달라지는 날이에요.' : '입력한 시각에 가능한 결과가 여러 개예요.'}</strong>
    <p>${!p.time ? '절입이나 날짜가 바뀌는 시각을 기준으로 나눴어요.' : '절입이나 시각 경계, 시계가 뒤로 바뀐 경우를 구분했어요.'} 아래에서 경우별로 비교해 보세요. 시간은 출생 기록의 시계 기준이에요.</p>
    <div class="pick">${variants.map((v, j) => `<button class="choice ${j === i ? 'active' : ''}" data-variant="${j}" aria-pressed="${j === i}">${v.label}</button>`).join('')}</div></div>`
      : boundaryNote
  return `<div class="result-head"><div class="resultwrap">
    <div class="actions"><button class="back" data-act="edit">${icon('left')}정보 수정</button>
    ${action('copy-ai', 'AI용 복사', 'copy')}${action('print', '인쇄', 'print')}${action(saved ? 'library' : 'save', saved ? '저장됨' : '사주 저장', saved ? 'check' : 'bookmark')}</div>
    <h1 id="read-title" tabindex="-1">${titleMap[tab]}</h1>
    <p>양력 ${summary(p)} <span>·</span> ${correction(p)}</p>
    </div></div>
    <div class="resultwrap readingbody">${ambiguity}
    <div class="columns ${tab}">${content}</div>
    <div class="extra">
    ${note('내 사주는 이렇게 계산했어요', calcInfo(c, p))}
    <div class="readlinks">${Object.keys(titleMap)
      .filter((t) => t !== tab)
      .map((t) => nextLink(t, t === 'day' ? '오늘의 운세' : titleMap[t]))
      .join('')}</div>
    <button data-act="home" class="new">다른 사주 보기</button>
    </div></div>`
}
function calcInfo(c, p) {
  const t = standardTime(c.ms),
    wall = toWall(c.ms)
  const loc =
    p.longitude != null
      ? '동경 ' + p.longitude + '° 기준으로 경도와 균시차를 반영했어요.'
      : '당시 표준시를 적용했어요.'
  return `<dl>
    <div><dt>출생일</dt><dd>양력 ${pretty(p.date)}<br>음력 ${lunar(p.date)}</dd></div>
    <div><dt>적용 시각</dt><dd>${correction(p)}<br>${p.time ? pretty(c.local.date) + ' ' + c.local.time + ' · ' + loc + (t.offset !== wall.offset ? ' 서머타임 1시간을 제외했어요.' : '') : '출생 시각을 몰라 연·월·일 세 기둥만 표시해요. 가능한 시간대 안에서 대운 시작 나이는 달라질 수 있어요.'}</dd></div>
    <div><dt>연주와 월주</dt><dd>입춘을 해의 시작으로 정하고 태어난 순간을 포함하는 절기 구간으로 월주를 정해요.<br>${c.prev.name} ${stamp(c.prev.ms)}부터<br>${c.next.name} ${stamp(c.next.ms)} 직전까지</dd></div>
    <div><dt>일주와 시주</dt><dd>${pretty(c.date)}의 일진인 ${name(c.natal.day)}일을 적용했어요. ${p.time ? '선택한 날짜의 일간으로 두 시간 단위의 시주를 구했어요.' : '시주는 비워 두었어요.'}</dd></div></dl>
    <p class="muted">절입 시각은 당시 한국 시계로 표시해요. 경계에 가까울수록 출생 기록의 오차와 계산 방식에 영향을 받아요.</p>
    <button class="under" data-act="guide">전체 계산 원리와 출처 보기</button>`
}
const colors = ['wood', 'fire', 'earth', 'metal', 'water']
const ele = (e) => colors[e]
const sign = (i, top, day, special) => {
  const v = top ? i : mainStem[i],
    e = element(v)
  return `<div class="sign ${ele(e)}"><b>${(top ? hanS : hanB)[i]}</b><span>${(top ? stems : branches)[i]} · ${elements[e]}</span></div><small>${special ? '일간 (나)' : god(day, v)}</small>`
}
const pillarTitles = ['시주', '일주', '월주', '연주']
export function natalPanel(c) {
  const n = c.natal,
    r = readNatal(n),
    detail = readNatalDetail(n),
    d = n.day.s,
    values = counts(n),
    total = n.hour ? 8 : 6
  const pillars = [n.hour, n.day, n.month, n.year]
    .map(
      (p, i) => `<div class="pillar ${i === 1 ? 'me' : ''}"><strong>${pillarTitles[i]}</strong>
    ${p ? sign(p.s, true, d, i === 1) + sign(p.b, false, d) : '<div class="empty">시간<br>모름</div>'}</div>`,
    )
    .join('')
  return `<div class="panel">
    <div class="line"><h2>타고난 사주</h2><button class="under" data-act="glossary">용어 풀이</button></div>
    <p class="muted">오른쪽부터 태어난 해, 달, 날, 시간이에요.</p>
    <div class="pillars">${pillars}</div>
    <h3 class="minor">오행 분포 <small>${total}글자 기준</small></h3>
    <div class="elementbar" role="img" aria-label="오행 분포">${values.map((v, i) => (v ? `<span style="flex:${v}" class="${ele(i)}"></span>` : '')).join('')}</div>
    <div class="legend">${values.map((v, i) => `<span class="${ele(i)}"><b></b>${elements[i]} ${v}</span>`).join('')}</div>
    <div class="theory-chips">
      <span><strong>에너지</strong> ${detail.strength}</span>
      <span><strong>계절</strong> ${detail.climate}</span>
      <span><strong>채울 기운</strong> ${detail.favorable}</span>
      <span><strong>비움 자리</strong> ${detail.voidText}</span>
    </div>
    <p class="muted">${!n.hour ? '시각을 몰라 시주 두 글자를 제외했어요. ' : ''}천간과 지지의 대표 오행을 한 번씩 세었어요. 개수만으로 좋고 나쁨을 판단하지 않아요.</p>
    </div><div class="panel story">
    ${banner('나의 일간 · ' + stems[d] + elements[element(d)] + ' (' + hanS[d] + ')', r.title, r.intro)}
    ${block('spark', '태어난 계절의 기운', r.season)}
    ${block('work', '일과 재능', r.work)}
    ${block('love', '가까운 사람과의 관계', r.relations)}
    ${block('stars', '균형을 위한 제안', r.balance)}
    <article class="textblock"><h3>${icon('book')}나의 에너지 밸런스</h3><p>${detail.summary}</p><p class="basis-line">${detail.basis}</p></article>
    ${note('풀이에 담긴 원리', '<p>' + r.reason + '</p>')}
    </div>`
}

function rhythmChart(months) {
  const w = 640
  const h = 156
  const padX = 28
  const padTop = 24
  const padBot = 34
  const usableW = w - padX * 2
  const usableH = h - padTop - padBot
  const pts = months.map((mo, i) => {
    const x = padX + (usableW * i) / (months.length - 1)
    const y = padTop + usableH * (1 - (mo.score - 42) / 56)
    return { x, y, mo }
  })
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L${pts.at(-1).x.toFixed(1)},${h - padBot} L${pts[0].x.toFixed(1)},${h - padBot} Z`
  const dots = pts
    .map(({ x, y, mo }) => {
      const cls = mo.level === '상승' ? 'up' : mo.level === '주의' ? 'down' : 'mid'
      return `<g class="pt ${cls}">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/>
        <text class="pt-val" x="${x.toFixed(1)}" y="${(y - 9).toFixed(1)}" text-anchor="middle">${mo.score}</text>
        <text class="pt-lbl" x="${x.toFixed(1)}" y="${h - 12}" text-anchor="middle">${mo.shortLabel}</text>
      </g>`
    })
    .join('')
  return `<div class="rhythm-wrap">
    <div class="rhythm-head">
      <span>입춘 기준 12개월 에너지 리듬</span>
      <div class="rhythm-legend"><i class="up"></i>상승 <i class="mid"></i>안정 <i class="down"></i>주의</div>
    </div>
    <svg class="rhythm-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="12개월 운세 흐름 그래프">
      <line class="rhythm-mid" x1="${padX}" y1="${(padTop + usableH * 0.5).toFixed(1)}" x2="${w - padX}" y2="${(padTop + usableH * 0.5).toFixed(1)}"/>
      <path class="rhythm-area" d="${areaPath}"/>
      <path class="rhythm-line" d="${linePath}"/>
      ${dots}
    </svg>
  </div>`
}

function yearAdvice(n, yr, yearPillar) {
  // 전통 한 해는 입춘(2월)부터 다음 해 소한(1월)까지 12개월 순환
  const monthOrder = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1]
  const monthlyPillars = monthOrder.map((m) => {
    const sampleYear = m === 1 ? yr + 1 : yr
    const sampleDate = sampleYear + '-' + pad(m) + '-15'
    const s = season(fromWall(sampleDate, '12:00')[0])
    const [pTerm, nTerm] = [s.prev.name, s.next.name]
    return {
      month: m,
      label: m === 1 ? `${yr + 1}년 1월` : `${m}월`,
      shortLabel: m === 1 ? '익년1월' : `${m}월`,
      termRange: pTerm + ' ~ ' + nTerm + ' 전',
      pillar: s.month,
    }
  })
  const rep = yearReport(n, yr, yearPillar, monthlyPillars)
  const domainsHtml = rep.domains
    .map(
      (dom) => `<article class="domain-card">
        <h3>${icon(dom.icon)}${dom.title}</h3>
        ${
          dom.tags?.length
            ? `<div class="dom-tags">${dom.tags.map((t) => `<span class="tag ${t.kind}">${t.text}</span>`).join('')}</div>`
            : ''
        }
        <p>${dom.body}</p>
        <p class="basis-line">${dom.basis}</p>
      </article>`,
    )
    .join('')
  const monthsHtml = rep.months
    .map(
      (mo) => `<article class="month-card level-${mo.level === '상승' ? 'up' : mo.level === '주의' ? 'down' : 'mid'}">
        <div class="month-head">
          <strong>${mo.label}</strong>
          <span class="month-pillar">${mo.pillarName}월 (${mo.pillarHan})</span>
          <span class="month-badge ${mo.level === '상승' ? 'up' : mo.level === '주의' ? 'down' : 'mid'}">${mo.level} ${mo.score}</span>
          <span class="month-meta">${mo.stemGod} · ${mo.stage}</span>
        </div>
        <p class="month-term">절기 기준: ${mo.termRange}</p>
        <p>${mo.body}</p>
        <p class="basis-line">${mo.basis}</p>
      </article>`,
    )
    .join('')
  return `<div class="panel story year-report" id="advice">
    ${banner(yr + '년 한 해 흐름 · ' + rep.yearName, rep.diagnosis.summary, rep.diagnosis.body)}
    <p class="basis-line">${rep.diagnosis.basis}</p>
    <article class="textblock">
      <h3>${icon('spark')}한 해 총운</h3>
      <p>${rep.overview}</p>
    </article>
    <div class="half-grid">
      <article class="half-card">
        <h3>전반기 흐름 (2~7월)</h3>
        <p>${rep.firstHalf.body}</p>
        <p class="basis-line">${rep.firstHalf.basis}</p>
      </article>
      <article class="half-card">
        <h3>후반기 흐름 (8~이듬해 1월)</h3>
        <p>${rep.secondHalf.body}</p>
        <p class="basis-line">${rep.secondHalf.basis}</p>
      </article>
    </div>
    <div class="section-break">
      <h3>영역별 상세 운세</h3>
      <div class="domain-grid">${domainsHtml}</div>
    </div>
    <div class="section-break">
      <h3>${yr}년 월별 운세 (입춘 2월 ~ 이듬해 1월)</h3>
      ${rhythmChart(rep.months)}
      <div class="month-grid">${monthsHtml}</div>
    </div>
    ${note('올해 기운과 내 사주 대조표', connections(n, yearPillar))}
  </div>`
}

export function aiPromptText(c, p, when) {
  const n = c.natal
  const detail = readNatalDetail(n)
  const vals = counts(n)
  const s = season(fromWall(when, '12:00')[0])
  const nb = nearBoundary(c, 15)
  const pillarsText = [
    `연주: ${name(n.year)}(${han(n.year)})`,
    `월주: ${name(n.month)}(${han(n.month)})`,
    `일주: ${name(n.day)}(${han(n.day)})`,
    `시주: ${n.hour ? name(n.hour) + '(' + han(n.hour) + ')' : '시간 모름'}`,
  ].join(' / ')
  const elText = vals.map((v, i) => `${elements[i]} ${v}`).join(' · ')
  return [
    `[한결 사주 명식 요약]`,
    `- 출생: 양력 ${pretty(p.date)} (음력 ${lunar(p.date)}) · ${p.time || '시간 모름'} · ${{ m: '남성', f: '여성' }[p.sex] || '성별 미선택'}`,
    `- 보정: ${correction(p)}${nb ? ` (참고: ${nb.boundaryTime} 경계 ${nb.abs}분 ${nb.direction}, 인접 ${nb.adjacentBranch})` : ''}`,
    `- 사주팔자: ${pillarsText}`,
    `- 오행 분포: ${elText}`,
    `- 성향 요약: ${detail.strength} / ${detail.climate} / 채울 기운: ${detail.favorable} / 공망: ${detail.voidText}`,
    `- 기준 연도: ${s.yr}년 ${name(s.year)}(${han(s.year)})년`,
    ``,
    `위 사주 데이터를 바탕으로 ${s.yr}년 신년운세와 현실적인 조언을 친절하고 쉬운 현대 한국어로 심층 풀이해 줘.`,
  ].join('\n')
}

function connections(n, transit) {
  const rows = [n.year, n.month, n.day, n.hour]
    .map((p, i) => {
      if (!p) return ''
      const traits = []
      if (Math.abs(p.s - transit.s) === 5) traits.push('천간합')
      if (p.s === transit.s) traits.push('같은 천간')
      if ((p.b + transit.b) % 12 === 1) traits.push('지지 육합')
      if (Math.abs(p.b - transit.b) === 6) traits.push('지지 육충')
      if (p.b === transit.b) traits.push('같은 지지')
      return `<div><dt>${pillarTitles[3 - i]} ${name(p)}</dt><dd>${traits.join(' · ') || '해당 없음'}</dd></div>`
    })
    .join('')
  return `<h4>내 사주와 ${name(transit)} 기운 비교</h4>
    <dl>${rows}</dl><p>같은 글자나 합과 충을 이루는 짝을 따로 표시했어요. 합은 어울림, 충은 조율의 관점에서 읽어요. 이 표는 보충 자료로, 길흉을 점수로 매기지 않아요.</p>`
}
function advice(n, transit, period, label) {
  const r = fortune(n, transit, period)
  return `<div class="panel story" id="advice">${banner(label + ' · ' + name(transit) + ' (' + han(transit) + ')', r.title, r.overview)}
    ${block('work', '일과 배움', r.work)}
    ${block('love', '사랑과 관계', r.love)}
    ${block('money', '금전과 소비', r.money)}
    <div class="question"><b>${icon('spark')} 나에게 건네는 질문</b><p>${r.action}</p></div>
    ${note('풀이의 근거와 원국 비교', '<p>' + r.reason + '</p>' + connections(n, transit))}</div>`
}

const min = '1900-01-01',
  max = '2050-12-31'
const beginnings = terms.filter((t) => t.name === '입춘')
const instant = (d) => (d === today() ? Date.now() : fromWall(d, '12:00')[0])
export function move(d, unit, direction) {
  // 운의 달과 해는 절입 때 바뀐다. 경계 부근에서도 바로 이웃한 구간을 고른다.
  if (unit === 'solarMonth' || unit === 'solarYear') {
    const [prev, next] = termPair(instant(d), unit === 'solarYear' ? beginnings : undefined)
    const candidate = addDays(toWall(direction > 0 ? next.ms : prev.ms).date, direction)
    if (candidate > max || candidate < min) return d
    return candidate
  }
  let date
  if (unit === 'day') date = addDays(d, direction)
  else {
    const [y, m, day] = d.split('-').map(Number),
      mo = m - 1 + direction * (unit === 'year' ? 12 : 1)
    const last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate()
    date = new Date(Date.UTC(y, mo, Math.min(day, last))).toISOString().slice(0, 10)
  }
  return date > max ? max : date < min ? min : date
}
const navDate = (d, unit, label) => `<div class="switch">
  <button class="round" data-move="-1" data-unit="${unit}" ${d === move(d, unit, -1) ? 'disabled' : ''} aria-label="이전 ${{ day: '날', month: '달', solarMonth: '달', solarYear: '해' }[unit]}">${icon('left')}</button>
  <strong>${label}</strong>
  <button class="round" data-move="1" data-unit="${unit}" ${d === move(d, unit, 1) ? 'disabled' : ''} aria-label="다음 ${{ day: '날', month: '달', solarMonth: '달', solarYear: '해' }[unit]}">${icon('right')}</button>
  </div>`
function calendar(d) {
  const start = d.slice(0, 7) + '-01',
    month = d.slice(0, 7),
    days = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7), 0)).getUTCDate()
  const blanks = new Date(start).getUTCDay()
  const marks = Object.fromEntries(
    terms
      .filter((t) => Math.abs(t.ms - Date.parse(start)) < 35 * 86400000)
      .map((t) => [toWall(t.ms).date, t.name]),
  )
  const cells = Array.from({ length: days }, (_, i) => {
    const date = month + '-' + pad(i + 1),
      current = date === today(),
      n = name(dayPillar(date))
    return `<button data-date="${date}" aria-pressed="${date === d}" ${current ? 'aria-current="date"' : ''} aria-label="${pretty(date)} ${n}일 ${marks[date] || ''}"><b>${i + 1}</b><small>${n}</small><span>${marks[date] || ''}</span></button>`
  }).join('')
  return `${navDate(d, 'month', pretty(start).split(' 1일')[0])}
    <div class="gridcal">${[...'일월화수목금토'].map((x) => '<div>' + x + '</div>').join('')}${'<i></i>'.repeat(blanks)}${cells}</div>`
}
export function dayPanel(n, d, period, calendarView) {
  const now = d === today(),
    ms = instant(d)
  const s = season(ms),
    t = { day: dayPillar(d), year: s.year, month: s.month }[period]
  const label = {
    day: pretty(d) + ' (' + weekday(d) + ')',
    month: name(s.month) + '월',
    year: s.yr + '년',
  }[period]
  const [a, b] = termPair(ms, terms)
  const event = [a, b].find((z) => toWall(z.ms).date === d)
  const ip = termPair(ms, beginnings)
  const scope = period === 'year' ? ip : [s.prev, s.next]
  return `<div class="panel dater">
    <div class="line"><h2>${calendarView ? '날짜 선택' : '운세의 흐름'}</h2><button data-act="today" class="under">오늘로</button></div>
    ${
      calendarView
        ? calendar(d)
        : `<div class="modes">${['day', 'month', 'year'].map((x, i) => `<button data-period="${x}" aria-pressed="${period === x}">${['하루', '한 달', '한 해'][i]}</button>`).join('')}</div>
      ${navDate(d, { day: 'day', month: 'solarMonth', year: 'solarYear' }[period], label)}
      <div class="dayseal"><span>${han(t)}</span><b>${name(t)}${{ day: '일', month: '월', year: '년' }[period]}</b></div>`
    }
    <div class="dateline">
      <label><span>양력</span><input type="date" id="target-date" aria-label="운세 기준일" value="${d}" min="${min}" max="${max}"></label>
      <p>음력 ${lunar(d)} · ${weekday(d)}요일</p>
      <p>${name(s.year)}년 ${name(s.month)}월 ${name(dayPillar(d))}일</p>
      ${event ? '<p class="gold">' + event.name + ' ' + stamp(event.ms).slice(11) + ' 절기 시작</p>' : ''}
    </div>
    ${period !== 'day' ? `<p class="range">${scope[0].name} ${stamp(scope[0].ms)}부터<br>${scope[1].name} ${stamp(scope[1].ms)} 직전까지</p>` : ''}
    <p class="muted">일진은 한국 달력 날짜로, 연운과 월운은 ${now ? '한국 현재 시각' : '선택한 날의 한국 시각 정오'}에 해당하는 절기로 계산해요.</p>
    </div>${period === 'year' ? yearAdvice(n, s.yr, t) : advice(n, t, period, period === 'day' ? label : '월운')}`
}
function ageLabel(v) {
  const months = Math.round(v * 12)
  return Math.floor(months / 12) + '년 ' + (months % 12) + '개월'
}
export function decadePanel(c, p, step) {
  if (!p.sex)
    return `<div class="panel missing"><h2>대운 계산을 위한 성별 선택</h2><p>전통 방식에서는 태어난 해의 천간과 성별에 따라 대운을 읽는 순서가 달라져요. 다른 풀이에는 성별이 필요하지 않아요.</p><div class="choices"><button data-gender="m">남성</button><button data-gender="f">여성</button></div></div>`
  const { forward, term, rows, offset } = decades(c, p.sex)
  const current = rows.findIndex((r) => r.start <= Date.now() && r.end > Date.now())
  const ix = step ?? Math.max(current, 0),
    r = rows[ix]
  const start = (x) => toWall(x.start).date
  const limit = Math.max(10, current + 1)
  const scale = rows
    .slice(0, limit)
    .map(
      (x, i) =>
        `<button data-step="${i}" aria-pressed="${ix === i}"><strong>${name(x.pillar)}</strong><span>${start(x).slice(0, 4)}년</span>${current === i ? '<small>현재 추정</small>' : ''}</button>`,
    )
    .join('')
  return `<div class="panel"><div class="line"><h2>대운의 흐름</h2><b class="gold">${forward ? '순행' : '역행'}</b></div>
      <p class="muted">태어난 뒤 약 ${ageLabel(offset)}에 첫 대운이 시작돼요. ${current < 0 ? '현재는 첫 대운이 시작되기 전이에요. ' : ''}시기를 골라 풀이를 읽어 보세요.</p>
      <div class="decades">${scale}</div>
      <div class="range">${ix + 1}번째 대운 · ${name(r.pillar)}<br>약 ${start(r).slice(0, 7).replace('-', '년 ')}월부터 ${toWall(r.end).date.slice(0, 7).replace('-', '년 ')}월 전후까지</div>
      ${!c.natal.hour ? '<p class="muted">시간을 몰라 해당 시간대의 중간값으로 추정했어요. 경계는 실제 출생 시각에 따라 약 두 달까지 달라질 수 있어요.</p>' : ''}
      ${note('대운의 시작을 구한 방법', `<p>연간이 ${c.natal.year.s % 2 ? '음' : '양'}이고 ${p.sex === 'm' ? '남성' : '여성'}을 선택해 월주 ${name(c.natal.month)}에서 ${forward ? '앞으로' : '거꾸로'} 한 칸씩 읽어요.</p><p>출생 시점부터 ${forward ? '다음' : '직전'} 절입인 ${term.name}(${stamp(term.ms)})까지 약 ${(offset * 3).toFixed(2)}일을 3일당 1년으로 환산했어요. 1년을 약 365.2422일로 보며, 학파에 따라 시작 시점이 달라져요.</p>`)}</div>
    ${advice(c.natal, r.pillar, 'decade', ix + 1 + '번째 대운')}`
}

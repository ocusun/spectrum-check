import { icon, almanac, today, pretty, lunar } from './ui.js?v=20261215d'
import * as ui from './ui.js?v=20261215d'
import { lunarToSolar, solarToLunar } from './lunar.js'
import { cities } from './korea.js'
import { pad, charts, addDays, name } from './engine.js'

const $ = (s) => document.querySelector(s)
const form = $('#birth'),
  fields = form.elements,
  modal = $('#modal'),
  result = $('#reading')
let tab = 'natal',
  profile = null,
  variants = [],
  active = 0,
  sex = '',
  settings = { longitude: null, rollover: 0 }
let when = today(),
  period = 'day',
  step = null
const pages = {
  natal: [
    '전통 명리로 읽는 나',
    '나의 사주와',
    '오늘의 운세',
    '태어난 순간의 여덟 글자로',
    '나의 기질과 오늘의 흐름을 살펴보세요.',
    '내 사주 보기',
  ],
  day: [
    '일진 · 월운 · 세운',
    '오늘 나에게',
    '전하는 운세',
    '나의 사주와 오늘의 간지를 함께 읽고',
    '일과 관계, 금전의 흐름을 살펴보세요.',
    '오늘의 운세 보기',
  ],
  calendar: [
    '날짜별 일진과 절기',
    '하루씩 읽는',
    '운세 달력',
    '궁금한 날짜를 골라 그날의 운세와',
    '음력, 절기, 일진을 함께 살펴보세요.',
    '운세 달력 보기',
  ],
  decade: [
    '십 년마다 바뀌는 운',
    '십 년 단위로',
    '살펴보는 대운',
    '태어난 달과 절입 시각을 바탕으로',
    '삶의 흐름을 짚어 보세요.',
    '나의 대운 보기',
  ],
}
document.querySelectorAll('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
$('#almanac').innerHTML = almanac()
function heading() {
  document
    .querySelectorAll('[data-view]')
    .forEach((b) =>
      b.dataset.view === tab
        ? b.setAttribute('aria-current', 'page')
        : b.removeAttribute('aria-current'),
    )
  const [tag, a, b, c, d, cta] = pages[tab]
  $('#tagline').textContent = tag
  $('#message').innerHTML = `${a}<br><em>${b}</em>`
  $('#lead').innerHTML = `${c}<br>${d}`
  $('#cta').textContent = cta
  $('.sex small').textContent = tab === 'decade' ? '대운 계산용 · 필수' : '대운 계산용 · 선택'
}

const KEY = 'dalgyeol.saved.v1'
function records() {
  const data = JSON.parse(localStorage.getItem(KEY) || '[]')
  if (!Array.isArray(data)) throw Error()
  const result = []
  for (const p of data) {
    if (
      !p ||
      typeof p.date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(p.date) ||
      p.date > today() ||
      !(p.time === null || (typeof p.time === 'string' && /^\d{2}:\d{2}$/.test(p.time))) ||
      !['m', 'f', ''].includes(p.sex) ||
      ![0, 23].includes(p.rollover) ||
      !['solar', 'lunar', 'leap'].includes(p.cal) ||
      !(p.longitude === null || ui.place(p.longitude))
    )
      continue
    try {
      solarToLunar(p.date)
    } catch {
      continue
    }
    result.push({
      date: p.date,
      time: p.time,
      sex: p.sex,
      cal: p.cal,
      longitude: p.longitude,
      rollover: p.rollover,
    })
  }
  return result
}
const same = (a, b) => ['date', 'time', 'sex', 'longitude', 'rollover'].every((k) => a[k] === b[k])
function dialog(title, content) {
  modal.innerHTML = `<div class="line"><h2 id="dialog-title">${title}</h2><button class="round" data-act="close" aria-label="닫기">${icon('close')}</button></div>${content}`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
const storageError = () =>
  dialog(
    '사주함에 접근할 수 없어요',
    '<p>브라우저의 저장 공간과 사이트 데이터 설정을 확인해 주세요. 저장하지 않고도 모든 풀이를 볼 수 있어요.</p>',
  )
function library() {
  try {
    const list = records()
    dialog(
      '내 사주함',
      `<p>이 브라우저에 직접 저장한 사주만 보여요. 날짜를 누르면 선택한 메뉴의 풀이가 열려요.</p>
    ${list.length ? list.map((p, i) => `<div class="saved line"><button data-record="${i}"><strong>${ui.summary(p)}</strong><br>${ui.correction(p)}</button><button class="round" data-delete="${i}" aria-label="${ui.summary(p)} 삭제">${icon('trash')}</button></div>`).join('') : '<p class="question">저장한 사주가 없어요. 풀이 화면에서 ‘사주 저장’을 눌러 보세요.</p>'}
    <button class="under" data-act="privacy">저장 방식과 개인정보 안내</button>`,
    )
  } catch {
    storageError()
  }
}
function save() {
  try {
    const list = records().filter((r) => !same(profile, r))
    list.unshift(profile)
    localStorage.setItem(KEY, JSON.stringify(list))
    modal.close()
    render(false)
    library()
  } catch {
    storageError()
  }
}
function pickSex(value) {
  sex = value
  document
    .querySelectorAll('[data-sex]')
    .forEach((el) => el.setAttribute('aria-pressed', el.dataset.sex === sex))
}
function setForm(p) {
  form.reset()
  const { date, time, cal } = p
  const [year, month, day] = date.split('-')
  const v = cal === 'solar' ? { year, month, day } : solarToLunar(date)
  for (const k of ['year', 'month', 'day']) fields[k].value = pad(v[k])
  fields.cal.value = cal
  fields.unknown.checked = !time
  fields.hour.value = time ? time.slice(0, 2) : ''
  fields.minute.value = time ? time.slice(3) : ''
  disableTime()
  pickSex(p.sex)
  setOptions(p)
}
function setOptions(p) {
  settings = { longitude: p.longitude, rollover: p.rollover }
  $('#correction').textContent = ui.correction(settings)
}
function disableTime() {
  fields.hour.disabled = fields.minute.disabled = fields.unknown.checked
}
fields.unknown.addEventListener('change', disableTime)
const keys = ['year', 'month', 'day', 'hour', 'minute']
form.addEventListener('input', (e) => {
  $('#error').textContent = ''
  const el = e.target,
    idx = keys.indexOf(el.name)
  if (idx < 0) return
  el.value = el.value.replace(/[^0-9]/g, '')
  if (el.value.length === el.maxLength && idx !== 2 && idx < 4 && e.inputType === 'insertText')
    fields[keys[idx + 1]].focus()
})
form.addEventListener('paste', (e) => {
  const digits = e.clipboardData?.getData('text').replace(/[^0-9]/g, '')
  if (e.target === fields.year && digits?.length === 8) {
    e.preventDefault()
    fields.year.value = digits.slice(0, 4)
    fields.month.value = digits.slice(4, 6)
    fields.day.value = digits.slice(6)
    $('#error').textContent = ''
  }
})
function readForm() {
  const v = Object.fromEntries(new FormData(form))
  if (v.year.length !== 4 || !v.month || !v.day)
    throw RangeError('태어난 해 네 자리와 월, 일을 입력해 주세요.')
  const date =
    v.cal === 'solar'
      ? v.year + '-' + pad(v.month) + '-' + pad(v.day)
      : lunarToSolar({ year: +v.year, month: +v.month, day: +v.day, leap: v.cal === 'leap' })
  solarToLunar(date)
  if (date > today()) throw RangeError('생년월일은 오늘까지 선택할 수 있어요.')
  if (!v.unknown && (!v.hour || !v.minute))
    throw RangeError('시와 분을 모두 입력하거나 ‘시간 모름’을 선택해 주세요.')
  if (!v.unknown && (+v.hour > 23 || +v.minute > 59))
    throw RangeError('시각은 0~23시, 0~59분 사이로 입력해 주세요.')
  if (tab === 'decade' && !sex) throw RangeError('대운의 방향을 정하기 위해 성별을 선택해 주세요.')
  return {
    date,
    time: v.unknown ? null : pad(v.hour) + ':' + pad(v.minute),
    sex,
    cal: v.cal,
    ...settings,
  }
}
function openReading(p) {
  variants = charts(p)
  profile = p
  active = 0
  step = null
  when = today()
  period = 'day'
  if (!history.state?.reading) history.pushState({ reading: true }, '', '#reading')
  render()
}
form.addEventListener('submit', (e) => {
  e.preventDefault()
  try {
    openReading(readForm())
  } catch (err) {
    $('#error').textContent = err.message
  }
})
function render(scroll = true) {
  heading()
  const c = variants[active]
  const content =
    tab === 'natal'
      ? ui.natalPanel(c)
      : tab === 'decade'
        ? ui.decadePanel(c, profile, step)
        : ui.dayPanel(c.natal, when, period, tab === 'calendar')
  let saved = false
  try {
    saved = records().some((x) => same(x, profile))
  } catch {}
  result.innerHTML = ui.shell(tab, profile, variants, active, saved, content)
  result.hidden = false
  $('#home').hidden = true
  if (scroll) {
    window.scrollTo(0, 0)
    $('#read-title').focus({ preventScroll: true })
  }
}
function home(reset) {
  $('#home').hidden = false
  result.hidden = true
  result.innerHTML = ''
  $('#error').textContent = ''
  if (reset) {
    tab = 'natal'
    form.reset()
    pickSex('')
    disableTime()
    setOptions({ longitude: null, rollover: 0 })
    profile = null
    variants = []
  }
  heading()
  if (history.state?.reading) history.replaceState(null, '', location.pathname)
  window.scrollTo(0, 0)
}
if (location.hash === '#reading') history.replaceState(null, '', location.pathname)
window.addEventListener('popstate', () => {
  modal.close()
  if (history.state?.reading && profile) render()
  else home(false)
})
function switchPage(v) {
  tab = v
  period = 'day'
  when = today()
  step = null
  if (result.hidden) {
    heading()
    $('#error').textContent = ''
    window.scrollTo(0, 0)
  } else render()
}
function openSettings() {
  dialog(
    '계산 설정',
    `<label for="city">시간 보정</label>
  <select id="city"><option value="">한국 표준시 (기본)</option>${cities.map((c) => `<option value="${c.longitude}" ${settings.longitude === c.longitude ? 'selected' : ''}>${c.name} · 진태양시</option>`).join('')}</select>
  <p>국내 출생 기록의 시각을 그대로 입력하세요. 과거 표준시와 서머타임은 자동으로 반영해요. 진태양시는 출생지에 가까운 도시의 경도와 날짜별로 달라지는 태양의 움직임을 반영해요.</p>
  <label for="roll">날짜가 바뀌는 시각</label>
  <select id="roll"><option value="0">밤 12시 (0시 기준)</option><option value="23" ${settings.rollover === 23 ? 'selected' : ''}>밤 11시 (23시 기준)</option></select>
  <p>0시 기준은 23시에도 그날의 일간을 써요. 23시 기준은 23시부터 다음 날의 일주와 일간을 적용해요. 학파에 따라 시주가 달라질 수 있어요.</p>
  <button class="primary" data-act="apply">설정 적용</button>`,
  )
}
function guide() {
  dialog(
    '계산 원리와 출처',
    `<p>달결은 한국 출생 기록에 맞춘 만세력과 전통 명리 풀이를 제공해요. 양력 1900년 1월 1일부터 오늘까지, 해외 출생은 지원하지 않아요.</p>
    <h3>한국 음력과 절입</h3>
    <p>한국 음력 기준을 따르는 <a target="_blank" rel="noopener" href="https://www.npmjs.com/package/korean-lunar-calendar/v/0.4.0">korean-lunar-calendar</a>의 윤달과 월 길이를 사용해요. ‘음력’은 평달이며 윤달 생일은 ‘윤달’을 고르세요.</p>
    <p>한 해의 시작은 입춘, 각 달의 시작은 소한·입춘·경칩 등 12개 절의 실제 절입 순간이에요. <a target="_blank" rel="noopener" href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL DE440</a>으로 태양의 겉보기 황경을 구했어요. <a href="https://astro.kasi.re.kr/file/astro_img/2027/00008.jpg" target="_blank" rel="noopener">한국천문연구원 역서</a>의 2025~2027년 절기 72개와 대조해 모두 표시 시각과 30초 이내였어요. 과거 세계시와 미래 윤초는 추정값이에요.</p>
    <h3>일주와 시주</h3>
    <p>양력 2000년 1월 7일 갑자일부터 60일 주기를 적용해요. 자시는 23시부터 1시 전까지이며 두 시간마다 지지가 바뀌어요. 날짜 경계는 기본 0시, 선택하면 23시예요. 시주의 천간은 그 기준의 일간에서 구해요.</p>
    <p><a target="_blank" rel="noopener" href="https://www.iana.org/time-zones">IANA 서울 시간대</a>를 적용해 당시 시계에서 서머타임을 빼요. 진태양시는 세계시에 경도 1도당 4분과 균시차를 더해요. 도시 경도는 <a target="_blank" rel="noopener" href="https://www.geonames.org/">GeoNames</a>의 자료를 발췌·반올림했어요. <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
    <h3>풀이와 한계</h3>
    <p>일간과 계절, 십성, 지지의 관계를 일상 언어로 풀었어요. 대운은 양년 남성·음년 여성 순행, 음년 남성·양년 여성 역행으로 보고 절입까지 사흘을 1년으로 환산해요. 학파에 따라 풀이가 달라질 수 있어요.</p>
    <p>달력 검증은 날짜와 시각에만 해당해요. 사주와 운세로 미래를 예측할 수 있다는 과학적 근거는 없어요. 중요한 결정에는 실제 상황과 전문적인 조언을 함께 고려해 주세요.</p>
    <button class="under" data-act="glossary">사주 용어 풀이 보기</button>`,
  )
}
function glossary() {
  dialog(
    '사주 용어 풀이',
    `<h3>사주팔자와 원국</h3><p>태어난 해, 달, 날, 시간을 각각 한 기둥으로 적은 표가 원국이에요. 네 기둥에 두 글자씩 여덟 글자가 있어 사주팔자라고 불러요.</p>
    <h3>천간과 지지</h3><p>각 기둥의 위 글자가 천간, 아래 글자가 지지예요. 두 글자를 합쳐 간지라고 해요. 태어난 날의 위 글자인 ‘일간’을 나를 나타내는 기준으로 삼아요.</p>
    <h3>오행과 십성</h3><p>나무·불·흙·쇠·물 다섯 기운을 목화토금수라고 해요. 일간과 다른 글자의 오행과 음양을 비교한 열 가지 관계가 십성이에요. 지지는 안에 담긴 기운인 지장간 중 중심이 되는 정기로 비교해요.</p>
    <p>비견·겁재는 나란히 서는 힘, 식신·상관은 표현, 편재·정재는 자원, 편관·정관은 책임, 편인·정인은 배움과 돌봄에 빗대요.</p>
    <h3>합과 충</h3><p>지지가 짝을 이루는 육합은 어울림으로, 서로 마주 보는 육충은 변화와 조율로 읽어요. 삼합은 세 지지가 한 무리를 이루는 관계예요.</p><button class="under" data-act="guide">계산 원리와 출처 보기</button>`,
  )
}
function privacy() {
  dialog(
    '개인정보 안내',
    `<p>생년월일과 태어난 시간, 성별, 출생지 선택은 브라우저 안에서 계산해요. 주소에 넣거나 외부 채점 서버에 전송하지 않아요. 광고나 방문 분석 도구를 사용하지 않아요.</p>
  <h3>내 사주함</h3><p>직접 저장한 경우에만 이 브라우저의 사이트 저장소에 입력값과 계산 설정을 평문으로 보관해요. 같은 브라우저를 쓰는 사람이나 같은 도메인의 다른 페이지가 읽을 수 있어요. 공용 기기에서는 저장하지 마세요.</p>
  <p>내 사주함의 휴지통을 누르거나 사이트 데이터를 지우면 저장한 항목이 삭제돼요. 화면에 열려 있는 결과는 ‘다른 사주 보기’를 눌러 초기화하세요.</p>
  <p>사이트 파일을 제공하는 GitHub Pages는 보안을 위해 IP 주소 등 접속 정보를 기록할 수 있어요. <a target="_blank" rel="noopener" href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub 개인정보 안내</a></p>`,
  )
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b) return
  const k = b.dataset
  if (k.view || k.jump) return switchPage(k.view || k.jump)
  if (k.sex) {
    pickSex(sex === k.sex ? '' : k.sex)
    $('#error').textContent = ''
    return
  }
  if (k.gender) {
    profile = { ...profile, sex: k.gender }
    pickSex(k.gender)
    return render()
  }
  if (k.variant !== undefined) {
    active = +k.variant
    step = null
    return render(false)
  }
  if (k.period) {
    period = k.period
    return render(false)
  }
  if (k.date || k.move || k.act === 'today') {
    when = k.date || (k.move ? ui.move(when, k.unit, +k.move) : today())
    render(false)
    if (k.date && matchMedia('(max-width:815px)').matches)
      $('#advice').scrollIntoView({ block: 'start' })
    if (k.move) result.querySelector('[data-move="' + k.move + '"]')?.focus({ preventScroll: true })
    return
  }
  if (k.step !== undefined) {
    step = +k.step
    render(false)
    return
  }
  if (k.record || k.delete || k.confirm) {
    try {
      const list = records(),
        i = +(k.record ?? k.delete ?? k.confirm),
        p = list[i]
      if (!p) return library()
      if (k.record) {
        modal.close()
        setForm(p)
        openReading(p)
        return
      }
      if (k.delete)
        return dialog(
          '저장한 사주를 삭제할까요?',
          `<p>${ui.summary(p)}</p><div class="choices"><button data-act="library">취소</button><button data-confirm="${i}">삭제</button></div>`,
        )
      list.splice(i, 1)
      localStorage.setItem(KEY, JSON.stringify(list))
      if (!result.hidden) render(false)
      library()
    } catch {
      storageError()
    }
    return
  }
  switch (k.act) {
    case 'home':
      home(true)
      break
    case 'edit':
      home(false)
      $('#form-title').focus()
      break
    case 'library':
      library()
      break
    case 'save':
      dialog(
        '내 사주함에 저장할까요?',
        `<p>${ui.summary(profile)}</p><p>생년월일, 시간, 성별과 계산 설정을 이 브라우저에 보관해요. 공용 기기에서는 저장하지 마세요.</p><div class="choices"><button data-act="close">취소</button><button class="choice active" data-act="confirm-save">이 기기에 저장</button></div>`,
      )
      break
    case 'confirm-save':
      save()
      break
    case 'copy-ai': {
      const txt = ui.aiPromptText(variants[active], profile, when)
      const btn = result.querySelector('[data-act="copy-ai"]')
      const done = () => {
        if (!btn) return
        const prev = btn.innerHTML
        btn.innerHTML = icon('check') + '복사됨!'
        setTimeout(() => (btn.innerHTML = prev), 1800)
      }
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(txt).then(done).catch(() => dialog('AI 상담용 사주 요약', `<textarea class="copybox" readonly rows="10">${txt}</textarea><p class="muted">위 내용을 복사해 Gemini나 ChatGPT에 붙여넣어 보세요.</p>`))
      } else {
        dialog('AI 상담용 사주 요약', `<textarea class="copybox" readonly rows="10">${txt}</textarea><p class="muted">위 내용을 복사해 Gemini나 ChatGPT에 붙여넣어 보세요.</p>`)
      }
      break
    }
    case 'print':
      window.print()
      break
    case 'guide':
      guide()
      break
    case 'privacy':
      privacy()
      break
    case 'glossary':
      glossary()
      break
    case 'settings':
      openSettings()
      break
    case 'apply':
      setOptions({ longitude: +$('#city').value || null, rollover: +$('#roll').value })
      modal.close()
      break
    case 'close':
      modal.close()
      break
  }
})
document.addEventListener('change', (e) => {
  if (e.target.id === 'target-date') {
    if (!e.target.value || !e.target.validity.valid) {
      e.target.value = when
      return
    }
    when = e.target.value
    render(false)
  }
})
let lastDate = today(),
  previous = almanac()
function tick() {
  const newAlmanac = almanac()
  if (newAlmanac === previous) return
  $('#almanac').innerHTML = newAlmanac
  if (!result.hidden && when === lastDate && ['calendar', 'day'].includes(tab)) {
    when = today()
    render(false)
  }
  previous = newAlmanac
  lastDate = today()
}
window.addEventListener('pageshow', tick)
setInterval(tick, 60000)

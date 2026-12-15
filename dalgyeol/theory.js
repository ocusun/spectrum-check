import { stems, branches, hanS, hanB, elements, mainStem, element, god, name } from './engine.js'

// 지장간(藏干): 각 지지의 [여기, (중기), 정기] — 자평진전·연해자평 표준
export const HIDDEN_STEMS = [
  [8, 9], // 자(子): 임, 계
  [9, 7, 5], // 축(丑): 계, 신, 기
  [4, 2, 0], // 인(寅): 무, 병, 갑
  [0, 1], // 묘(卯): 갑, 을
  [1, 9, 4], // 진(辰): 을, 계, 무
  [4, 6, 2], // 사(巳): 무, 경, 병
  [2, 5, 3], // 오(午): 병, 기, 정
  [3, 1, 5], // 미(未): 정, 을, 기
  [4, 8, 6], // 신(申): 무, 임, 경
  [6, 7], // 유(酉): 경, 신
  [7, 3, 4], // 술(戌): 신, 정, 무
  [4, 0, 8], // 해(亥): 무, 갑, 임
]

// 12운성 (장생 ~ 양)
export const STAGE_NAMES = [
  '장생',
  '목욕',
  '관대',
  '건록',
  '제왕',
  '쇠',
  '병',
  '사',
  '묘',
  '절',
  '태',
  '양',
]

// 천간별 장생지 지지 인덱스 (화토동법: 무=병, 기=정)
// 갑(亥11), 을(午6), 병(寅2), 정(酉9), 무(寅2), 기(酉9), 경(巳5), 신(子0), 임(申8), 계(卯3)
const JANGSAENG = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3]

export function stage12(stem, branch) {
  const start = JANGSAENG[stem]
  const forward = stem % 2 === 0
  const idx = forward ? (branch - start + 12) % 12 : (start - branch + 12) % 12
  return STAGE_NAMES[idx]
}

// 60갑자 순중 공망(旬空) 2개 지지 반환
export function kongmang(dayPillar) {
  const offset = (dayPillar.b - dayPillar.s + 12) % 12
  // 갑자순(0)->술해(10,11), 갑술순(10)->신유(8,9), 갑신순(8)->오미(6,7), 갑오순(6)->진사(4,5), 갑진순(4)->인묘(2,3), 갑인순(2)->자축(0,1)
  const k1 = (offset + 10) % 12
  const k2 = (offset + 11) % 12
  return [k1, k2]
}

const STEM_CLASH = new Map([
  [0, 6],
  [6, 0],
  [1, 7],
  [7, 1],
  [2, 8],
  [8, 2],
  [3, 9],
  [9, 3],
])

const SAMHAP_GROUPS = [
  { branches: [2, 6, 10], el: 1, name: '인오술(寅午戌) 화국' },
  { branches: [5, 9, 1], el: 3, name: '사유축(巳酉丑) 금국' },
  { branches: [8, 0, 4], el: 4, name: '신자진(申子辰) 수국' },
  { branches: [11, 3, 7], el: 0, name: '해묘미(亥卯未) 목국' },
]

const BANGHAP_GROUPS = [
  { branches: [2, 3, 4], el: 0, name: '인묘진(寅卯辰) 목방' },
  { branches: [5, 6, 7], el: 1, name: '사오미(巳午未) 화방' },
  { branches: [8, 9, 10], el: 3, name: '신유술(申酉戌) 금방' },
  { branches: [11, 0, 1], el: 4, name: '해자축(亥子丑) 수방' },
]

const HYUNG_PAIRS = [
  [2, 5, '인사(寅巳) 형'],
  [5, 8, '사신(巳申) 형'],
  [2, 8, '인신(寅申) 형'],
  [1, 10, '축술(丑戌) 형'],
  [10, 7, '술미(戌未) 형'],
  [1, 7, '축미(丑未) 형'],
  [0, 3, '자묘(子卯) 형'],
  [4, 4, '진진(辰辰) 자형'],
  [6, 6, '오오(午午) 자형'],
  [9, 9, '유유(酉酉) 자형'],
  [11, 11, '해해(亥亥) 자형'],
]

export function stemCombine(a, b) {
  if ((a - b + 10) % 10 !== 5) return null
  const pairs = ['갑기(甲己) 합토', '을경(乙庚) 합금', '병신(丙辛) 합수', '정임(丁壬) 합목', '무계(戊癸) 합화']
  const els = [2, 3, 4, 0, 1]
  const idx = Math.min(a, b)
  return { name: pairs[idx], el: els[idx] }
}

export function branchSixCombine(a, b) {
  if ((a + b) % 12 !== 1) return null
  const pair = [a, b].sort((x, y) => x - y)
  const key = pair.join(',')
  const map = {
    '0,1': { name: '자축(子丑) 육합', el: 2 },
    '2,11': { name: '인해(寅亥) 육합', el: 0 },
    '3,10': { name: '묘술(卯戌) 육합', el: 1 },
    '4,9': { name: '진유(辰酉) 육합', el: 3 },
    '5,8': { name: '사신(巳申) 육합', el: 4 },
    '6,7': { name: '오미(午未) 육합', el: 1 },
  }
  return map[key] || { name: '육합', el: null }
}

export function branchClash(a, b) {
  if (Math.abs(a - b) !== 6) return null
  const pair = [a, b].sort((x, y) => x - y)
  const names = ['자오(子午) 충', '축미(丑未) 충', '인신(寅申) 충', '묘유(卯酉) 충', '진술(辰戌) 충', '사해(巳亥) 충']
  return names[pair[0]]
}

export function analyzeNatal(natal) {
  const meEl = element(natal.day.s)
  const counts = [0, 0, 0, 0, 0]
  const pillars = [
    { key: 'year', label: '연주', p: natal.year },
    { key: 'month', label: '월주', p: natal.month },
    { key: 'day', label: '일주', p: natal.day },
    { key: 'hour', label: '시주', p: natal.hour },
  ].filter((x) => x.p)

  for (const { p } of pillars) {
    counts[element(p.s)]++
    counts[element(mainStem[p.b])]++
  }

  // 비겁(같은 오행)과 인성(나를 생하는 오행) = 아군
  const supportEl = [meEl, (meEl + 4) % 5]
  const monthEl = element(mainStem[natal.month.b])
  const dayBranchEl = element(mainStem[natal.day.b])

  // 득령(월지), 득지(일지), 득세(기타 간지) 점수화
  let score = 0
  if (supportEl.includes(monthEl)) score += 35
  if (supportEl.includes(dayBranchEl)) score += 20
  if (supportEl.includes(element(natal.month.s))) score += 12
  if (supportEl.includes(element(natal.year.s))) score += 10
  if (supportEl.includes(element(mainStem[natal.year.b]))) score += 10
  if (natal.hour) {
    if (supportEl.includes(element(natal.hour.s))) score += 10
    if (supportEl.includes(element(mainStem[natal.hour.b]))) score += 10
  } else {
    // 시주 미상 시 가중치 보정
    score = Math.round((score / 87) * 100)
  }

  const strength = score >= 56 ? '신강' : score <= 38 ? '신약' : '중화'
  const deukryeong = supportEl.includes(monthEl)

  // 계절 조후 판단
  const mb = natal.month.b
  let climate = '온화'
  let climateNeed = null
  if ([11, 0, 1].includes(mb)) {
    climate = '한랭(겨울)'
    climateNeed = 1 // 화(火)
  } else if ([5, 6, 7].includes(mb)) {
    climate = '염열(여름)'
    climateNeed = 4 // 수(水)
  } else if ([2, 3, 4].includes(mb)) {
    climate = '온습(봄)'
  } else {
    climate = '조량(가을)'
  }

  // 억부 기준 필요 오행: 신강이면 식상(me+1)·재성(me+2)·관성(me+3), 신약이면 인성(me+4)·비겁(me)
  const eokbuNeeds =
    strength === '신강'
      ? [(meEl + 1) % 5, (meEl + 2) % 5, (meEl + 3) % 5]
      : strength === '신약'
        ? [(meEl + 4) % 5, meEl]
        : [(meEl + 1) % 5, (meEl + 2) % 5]

  // 결핍(0개) 오행 중 억부/조후와 맞는 오행 우선
  const missing = [0, 1, 2, 3, 4].filter((e) => counts[e] === 0)
  const excess = [0, 1, 2, 3, 4].filter((e) => counts[e] >= 3)

  const favorable = []
  if (climateNeed !== null) favorable.push(climateNeed)
  for (const e of eokbuNeeds) {
    if (!favorable.includes(e)) favorable.push(e)
  }
  // 결핍된 오행이 있고 억부와 크게 어긋나지 않으면 강조
  const primaryNeed = favorable[0]
  const secondaryNeed = favorable[1]

  const dayStageMonth = stage12(natal.day.s, natal.month.b)
  const dayStageSelf = stage12(natal.day.s, natal.day.b)
  const voidBranches = kongmang(natal.day)

  return {
    meEl,
    counts,
    strength,
    score,
    deukryeong,
    climate,
    climateNeed,
    missing,
    excess,
    favorable: [primaryNeed, secondaryNeed],
    dayStageMonth,
    dayStageSelf,
    voidBranches,
  }
}

export function analyzeInteraction(natal, transit) {
  const dayStem = natal.day.s
  const stemGod = god(dayStem, transit.s)
  const branchMain = mainStem[transit.b]
  const branchGod = god(dayStem, branchMain)
  const stage = stage12(dayStem, transit.b)
  const hidden = HIDDEN_STEMS[transit.b].map((s) => ({
    s,
    name: stems[s] + '(' + hanS[s] + ')',
    god: god(dayStem, s),
  }))

  const natalPillars = [
    { key: 'year', label: '연주', domain: '초년·대외 환경', p: natal.year },
    { key: 'month', label: '월주', domain: '직장·사회활동', p: natal.month },
    { key: 'day', label: '일주', domain: '나 자신·가정/배우자', p: natal.day },
    { key: 'hour', label: '시주', domain: '결실·자녀/후반', p: natal.hour },
  ].filter((x) => x.p)

  const stemCombines = []
  const stemClashes = []
  const sixCombines = []
  const clashes = []
  const hyungs = []
  const samePillars = []
  const trios = []

  for (const item of natalPillars) {
    const sc = stemCombine(item.p.s, transit.s)
    if (sc) stemCombines.push({ ...sc, target: item.label, domain: item.domain, pillar: name(item.p) })
    if (STEM_CLASH.get(item.p.s) === transit.s) {
      stemClashes.push({
        target: item.label,
        domain: item.domain,
        name: stems[item.p.s] + '·' + stems[transit.s] + ' 충',
      })
    }
    const bc = branchSixCombine(item.p.b, transit.b)
    if (bc) sixCombines.push({ ...bc, target: item.label, domain: item.domain, pillar: name(item.p) })

    const cl = branchClash(item.p.b, transit.b)
    if (cl) clashes.push({ name: cl, target: item.label, domain: item.domain, pillar: name(item.p) })

    for (const [a, b, hName] of HYUNG_PAIRS) {
      if ((item.p.b === a && transit.b === b) || (item.p.b === b && transit.b === a)) {
        hyungs.push({ name: hName, target: item.label, domain: item.domain })
      }
    }
    if (item.p.s === transit.s && item.p.b === transit.b) {
      samePillars.push({ target: item.label, label: '복음(伏吟)' })
    }
  }

  // 삼합 / 반합 체크 (원국 지지 모음 + 운 지지)
  const natalBranches = new Set(natalPillars.map((x) => x.p.b))
  for (const grp of SAMHAP_GROUPS) {
    if (!grp.branches.includes(transit.b)) continue
    const matched = grp.branches.filter((b) => b === transit.b || natalBranches.has(b))
    if (matched.length >= 2) {
      const kind = matched.length === 3 ? '삼합 성립' : '반합'
      trios.push({ name: grp.name, el: grp.el, kind })
    }
  }
  for (const grp of BANGHAP_GROUPS) {
    if (!grp.branches.includes(transit.b)) continue
    const matched = grp.branches.filter((b) => b === transit.b || natalBranches.has(b))
    if (matched.length === 3) {
      trios.push({ name: grp.name, el: grp.el, kind: '방합 성립' })
    }
  }

  // 투간·통근: 운 천간이 원국 지장간에 뿌리가 있는지
  const rootedInNatal = natalPillars.some((x) => HIDDEN_STEMS[x.p.b].includes(transit.s))
  // 운 지장간 중 원국 천간에 이미 떠 있는 글자가 있는지
  const natalStems = new Set(natalPillars.map((x) => x.p.s))
  const revealedFromBranch = hidden.filter((h) => natalStems.has(h.s))

  const isVoid = kongmang(natal.day).includes(transit.b)

  return {
    stemGod,
    branchGod,
    stage,
    hidden,
    stemCombines,
    stemClashes,
    sixCombines,
    clashes,
    hyungs,
    samePillars,
    trios,
    rootedInNatal,
    revealedFromBranch,
    isVoid,
    transitEl: [element(transit.s), element(branchMain)],
  }
}

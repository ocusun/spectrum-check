import test from 'node:test'
import assert from 'node:assert/strict'
import { charts, counts, dayPillar, decades, god, han, name, pillarsAt, season } from '../engine.js'

const names = ({ natal }) =>
  ['year', 'month', 'day', 'hour'].map((k) => (natal[k] ? name(natal[k]) : '—')).join(' ')
const at = (date, time, extra = {}) => charts({ date, time, ...extra })

test('서기 1900~2050년의 일진 표본과 60일 주기', () => {
  // korean-lunar-calendar 0.4.0 getKoreanGapja().day. The lunar month/year
  // labels there are NOT the solar-term month/year used for 사주.
  const days = {
    '1900-01-01': '갑술',
    '1919-03-01': '임자',
    '1945-08-15': '병진',
    '1950-06-25': '신묘',
    '1988-09-17': '을해',
    '1990-05-05': '경오',
    '2000-01-01': '무오',
    '2024-02-04': '무술',
    '2024-02-10': '갑진',
    '2026-02-17': '임술',
    '2050-12-31': '을유',
  }
  for (const [date, expected] of Object.entries(days)) {
    assert.equal(name(dayPillar(date)), expected, date)
  }
  // 1900 was not a leap year; 2000 was.
  assert.deepEqual(dayPillar('1900-01-01'), dayPillar('1900-03-02'))
  assert.deepEqual(dayPillar('2000-01-01'), dayPillar('2000-03-01'))
  assert.equal(han(dayPillar('2024-02-10')), '甲辰')
})

test('입춘을 기준으로 연주와 월주가 함께 바뀌며 중기·설날에는 바뀌지 않는다', () => {
  const ipchun = Date.parse('2024-02-04T17:27:08+09:00')
  assert.equal(names(pillarsAt(ipchun - 1)), '계묘 을축 무술 신유')
  assert.equal(names(pillarsAt(ipchun)), '갑진 병인 무술 신유')
  assert.deepEqual(at('2024-02-04', '17:27').map(names), ['계묘 을축 무술 신유', '갑진 병인 무술 신유'])
  for (const date of ['2024-02-05', '2024-02-10', '2024-02-20', '2024-03-01']) {
    const { year, month } = season(Date.parse(date))
    assert.equal(name(year), '갑진')
    assert.equal(name(month), '병인')
  }
})

test('갑진년의 12절과 이듬해 입춘까지 오호둔을 적용한다', () => {
  const months = '병인 정묘 무진 기사 경오 신미 임신 계유 갑술 을해 병자 정축 무인'.split(' ')
  months.forEach((month, i) => {
    const p = season(Date.UTC(2024, 1 + i, 15))
    assert.equal(name(p.month), month)
    assert.equal(name(p.year), i === 12 ? '을사' : '갑진')
  })
})

test('오서둔의 12시진, 23시와 0시의 일주 구분, 진태양시 전날 보정', () => {
  const hours = '갑자 을축 병인 정묘 무진 기사 경오 신미 임신 계유 갑술 을해'.split(' ')
  hours.forEach((hour, i) => {
    const t = String(i * 2).padStart(2, '0') + ':00'
    assert.equal(name(at('2024-02-10', t)[0].natal.hour), hour)
  })
  assert.equal(name(at('2024-02-10', '23:30', { rollover: 0 })[0].natal.day), '갑진')
  assert.equal(names(at('2024-02-10', '23:30', { rollover: 23 })[0]), '갑진 병인 을사 병자')
  assert.equal(names(at('2024-02-11', '00:10')[0]), '갑진 병인 을사 병자')
  assert.equal(name(at('2024-02-11', '00:10', { longitude: 126.978 })[0].natal.day), '갑진')
})

test('시각 미상은 시주 없이 표시하며 출생일 안의 가능한 원국을 나눈다', () => {
  const ordinary = at('2024-02-10', null)
  assert.equal(ordinary.length, 1)
  assert.deepEqual(counts(ordinary[0].natal), [3, 1, 2, 0, 0])
  assert.deepEqual(counts(at('2024-02-10', '12:00')[0].natal), [3, 2, 2, 1, 0])
  const variants = at('2024-02-04', null, { longitude: 126.978 })
  assert.deepEqual(variants.map(names), ['계묘 을축 정유 —', '계묘 을축 무술 —', '갑진 병인 무술 —'])
  variants.forEach((row, i) => {
    assert.equal(row.natal.hour, null)
    if (i) assert.equal(variants[i - 1].until, row.from)
    assert.ok(row.ms >= row.from && row.ms < row.until)
  })
  assert.deepEqual(at('2024-02-10', null, { rollover: 23 }).map(names), [
    '갑진 병인 갑진 —',
    '갑진 병인 을사 —',
  ])
})

test('한국의 서머타임 공백·중복 및 자정 직후 일주를 구분한다', () => {
  assert.throws(() => at('1988-05-08', '02:30'), RangeError)
  const fold = at('1988-10-09', '02:15')
  assert.equal(fold.length, 2)
  assert.equal(fold[1].ms - fold[0].ms, 3600000)
  assert.equal(name(at('1988-09-17', '00:15')[0].natal.day), '갑술')
  assert.equal(name(at('1988-09-17', '01:15')[0].natal.day), '을해')
  assert.deepEqual(
    at('1988-09-17', null).map((c) => name(c.natal.day)),
    ['갑술', '을해'],
  )
  assert.throws(() => at('1900-02-29', '12:00'), RangeError)
  assert.throws(() => at('2024-01-01', '24:00'), RangeError)
})

test('진태양시 시진과 청명이 같은 분에 연달아 바뀌면 세 가지 원국을 보존한다', () => {
  // 강릉에서 17:27:24경 유시가 되고 17:27:32에 청명 절입.
  const cases = at('2016-04-04', '17:27', { longitude: 128.872 })
  assert.deepEqual(cases.map(names), [
    '병신 신묘 병진 병신',
    '병신 신묘 병진 정유',
    '병신 임진 병진 정유',
  ])
  assert.equal(new Set(cases.map((v) => v.label)).size, 3)
  const old = at('1902-11-08', '16:45', { longitude: 126.522 })
  assert.ok(old.every((v) => !v.label.includes('.-')))
})

test('십성의 음양과 생극 관계를 양목·음수 일간 기준으로 검산한다', () => {
  const row = (me) => Array.from({ length: 10 }, (_, i) => god(me, i)).join(' ')
  assert.equal(row(0), '비견 겁재 식신 상관 편재 정재 편관 정관 편인 정인')
  assert.equal(row(9), '상관 식신 정재 편재 정관 편관 정인 편인 겁재 비견')
})

test('대운은 중기가 아닌 해당 방향의 절까지 3일을 1년으로 환산한다', () => {
  const chart = at('2024-02-10', '12:00')[0] // 갑진년 병인월
  const forward = decades(chart, 'm'),
    reverse = decades(chart, 'f')
  assert.equal(forward.forward, true)
  assert.equal(forward.term.name, '경칩')
  assert.equal(reverse.forward, false)
  assert.equal(reverse.term.name, '입춘')
  assert.ok(Math.abs(forward.offset - 7.9914) < 0.0001)
  assert.ok(Math.abs(reverse.offset - 1.9243) < 0.0001)
  assert.deepEqual(
    forward.rows.slice(0, 3).map((v) => name(v.pillar)),
    ['정묘', '무진', '기사'],
  )
  assert.deepEqual(
    reverse.rows.slice(0, 3).map((v) => name(v.pillar)),
    ['을축', '갑자', '계해'],
  )
  for (const table of [forward, reverse]) {
    table.rows.forEach((v, i) => {
      if (i) assert.equal(v.start, table.rows[i - 1].end)
      assert.ok(Math.abs(v.age - (table.offset + 10 * i)) < 1e-8)
    })
  }
  const before = at('2024-02-04', '16:00')[0] // 입춘 전은 음간 계묘년
  assert.equal(decades(before, 'm').forward, false)
  assert.equal(decades(before, 'f').forward, true)
  assert.throws(() => decades(chart, null), RangeError)
})

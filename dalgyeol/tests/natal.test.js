import test from 'node:test'
import assert from 'node:assert/strict'
import { readNatal } from '../natal.js'

const base = {
  year: { s: 0, b: 4 },
  month: { s: 2, b: 2 },
  day: { s: 0, b: 0 },
  hour: null,
}

test('일간과 월지에 따라 계절, 월간·월지 정기와 일지 정기의 십성을 구별한다', () => {
  const r = readNatal(base)
  assert.match(r.intro, /갑목/)
  assert.match(r.season, /인\(寅\)월은 입춘부터 경칩 전까지/)
  assert.match(r.reason, /월간\(식신\).*월지의 중심 기운\(비견\).*일지의 중심 기운\(정인\)/)
  assert.match(r.reason, /시주는 제외/)
  assert.deepEqual(r, readNatal({ ...base, hour: undefined }))
  const winter = readNatal({ ...base, month: { s: 2, b: 0 } })
  assert.match(winter.season, /한겨울/)
  assert.notEqual(r.work, winter.work)
})

test('시주가 있으면 균형 조언과 일지의 육합·육충에 반영한다', () => {
  const join = readNatal({ ...base, hour: { s: 1, b: 1 } })
  const clash = readNatal({ ...base, hour: { s: 6, b: 6 } })
  assert.match(join.relations, /육합/)
  assert.match(clash.relations, /육충/)
  assert.doesNotMatch(readNatal(base).relations, /육합|육충/)
  assert.notEqual(join.balance, clash.balance)
  assert.match(join.reason, /시주의 윗글자\(겁재\)/)
  assert.match(readNatal({ ...base, month: { s: 3, b: 1 }, hour: { s: 6, b: 6 } }).relations, /합과 충/)
})

test('60일주와 12개 월지의 풀이는 모두 읽을 수 있는 일반 문자열이다', () => {
  const titles = new Set()
  for (let n = 0; n < 60; n++) {
    for (let i = 0; i < 12; i++) {
      const r = readNatal({
        ...base,
        month: { s: i % 10, b: i },
        day: { s: n % 10, b: n % 12 },
      })
      assert.deepEqual(Object.keys(r).sort(), [
        'balance',
        'intro',
        'reason',
        'relations',
        'season',
        'title',
        'work',
      ])
      assert.ok(r.title.length >= 10 && r.title.length <= 18)
      titles.add(r.title)
      for (const text of Object.values(r)) {
        assert.equal(typeof text, 'string')
        assert.doesNotMatch(text, /undefined|null|NaN|[<>]/)
        assert.ok(text.length >= 10)
      }
    }
  }
  assert.equal(titles.size, 10)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { encodeRef, decodeRef, getHistory, saveResult, clearHistory, baseline } from '../js/storage.js'

const result = {
  axes: [49, 50, 80, 0],
  big: [100, 0, 10, 64, 88],
  type: 'INTP',
  quality: { fast: false, inconsistent: true },
  at: 1_780_000_000_000,
}

function withStorage(t, storage = new Map()) {
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const mock =
    storage instanceof Map
      ? {
          getItem: (key) => storage.get(key) ?? null,
          setItem: (key, value) => storage.set(key, value),
          removeItem: (key) => storage.delete(key),
        }
      : storage
  Object.defineProperty(globalThis, 'localStorage', { value: mock, configurable: true })
  t.after(() => {
    if (saved) Object.defineProperty(globalThis, 'localStorage', saved)
    else delete globalThis.localStorage
  })
  return storage
}

test('공유 코드는 아홉 점수만 담고 유형은 점수에서 다시 계산한다', () => {
  const { axes, big, type } = result
  const code = encodeRef(result)
  assert.match(code, /^[A-Za-z0-9_-]{15}$/)
  assert.equal(encodeRef({ axes, big }), code)
  assert.deepEqual(decodeRef(code), { axes, big, type })
  const tied = { axes: [50, 50, 50, 50], big: [50, 50, 50, 50, 50] }
  assert.equal(encodeRef(tied), 'ATIyMjIyMjIyMjw')
  assert.equal(decodeRef(encodeRef(tied)).type, 'ENTJ')
  for (let i = 0; i <= 100; i++) {
    const data = { axes: [i, 100 - i, 100 - i, i], big: [0, i, i, 100 - i, 100] }
    const decoded = decodeRef(encodeRef(data))
    assert.deepEqual(decoded.axes, data.axes)
    assert.deepEqual(decoded.big, data.big)
  }
})

test('잘못된 점수나 훼손된 링크는 거부한다', () => {
  for (const axes of [[1, 2, 3], [1, 2, 3, 4.1], [1, -2, 3, 4], Array(4)]) {
    assert.equal(encodeRef({ ...result, axes }), null)
  }
  assert.equal(encodeRef({ ...result, big: [0, 0, 101, 0, 0] }), null)
  const code = encodeRef(result)
  for (const bad of [
    null,
    123,
    '',
    code + '=',
    code.slice(1),
    '#ref=' + code,
    'ATIyMjIyMjIyMjx',
    'BTIyMjIyMjIyMjw',
    'AT!yMjIyMjIyMjw',
  ]) {
    assert.equal(decodeRef(bad), null)
  }
  for (let i = 0; i < code.length; i++) {
    const replacement = code[i] === 'A' ? 'B' : 'A'
    assert.equal(decodeRef(code.slice(0, i) + replacement + code.slice(i + 1)), null)
  }
})

test('최근 검사 50건만 보관하며 앱에서 관리하는 키만 지운다', (t) => {
  const storage = withStorage(t)
  storage.set('other-app', 'untouched')
  for (let at = 60; at >= 0; at--) assert.equal(saveResult({ ...result, at }), true)
  assert.equal(saveResult({ ...result, at: 60 }), true)
  assert.deepEqual(
    getHistory().map((item) => item.at),
    Array.from({ length: 50 }, (_, i) => 60 - i),
  )
  assert.equal(clearHistory(), true)
  assert.deepEqual(getHistory(), [])
  assert.equal(storage.get('other-app'), 'untouched')
})

test('저장소 데이터에 임의의 문자열이 섞여도 검증된 값만 복원한다', (t) => {
  const storage = withStorage(t)
  assert.equal(saveResult(result), true)
  const key = [...storage.keys()][0]
  const attack = '<img src=x onerror=alert(1)>'
  storage.set(
    key,
    JSON.stringify([
      null,
      { ...result, at: attack },
      { ...result, quality: { fast: attack } },
      { ...result, axes: [attack, 0, 0, 0] },
      { ...result, big: [attack] },
      { ...result, type: attack, rawAnswers: attack, quality: { ...result.quality, extra: attack } },
    ]),
  )
  assert.deepEqual(getHistory(), [result])
  storage.set(key, '{bad')
  assert.deepEqual(getHistory(), [])
  assert.equal(saveResult({ ...result, at: NaN }), false)
  assert.equal(saveResult(result), true)
  assert.deepEqual(getHistory(), [result])
})

test('브라우저가 저장소 접근을 차단해도 예외가 발생하지 않는다', (t) => {
  const deny = () => {
    throw new Error('Blocked')
  }
  withStorage(t, { getItem: deny, setItem: deny, removeItem: deny })
  assert.deepEqual(getHistory(), [])
  assert.equal(saveResult(result), false)
  assert.equal(clearHistory(), false)
})

test('30일 전에서 7일 이내의 가장 가까운 기록을 우선하고 없으면 직전 기록을 고른다', () => {
  const ago = (days) => ({ at: result.at - days * 86_400_000 })
  const choose = (...days) => baseline(result, days.map(ago))
  assert.equal(choose(), null)
  assert.equal(choose(-1, 0), null)
  assert.deepEqual(choose(80, 22, 38, 1, 0), ago(1))
  assert.deepEqual(choose(0, 1, 23, 37), ago(23))
  assert.deepEqual(choose(37, 1), ago(37))
  assert.deepEqual(choose(1, 23, 33, 30.5, 26), ago(30.5))
  assert.deepEqual(choose(31, 29, 4), ago(29))
})

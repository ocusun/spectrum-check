import { typeAxes } from '../data/questions.js'

const HISTORY_KEY = 'spectrum-check:history:v1'
const HISTORY_LIMIT = 50
const DAY = 86_400_000
const REF_VERSION = 1
const DEEP_IDS = new Set([
  'energy',
  'planning',
  'empathy',
  'recovery',
  'creativity',
  'romance',
  'work',
  'emotions',
  'communication',
  'motivation',
  'family',
])

function validScores(values, count) {
  return (
    Array.isArray(values) &&
    values.length === count &&
    [...values].every((value) => Number.isInteger(value) && value >= 0 && value <= 100)
  )
}

function profile(result) {
  if (!validScores(result?.axes, 4) || !validScores(result?.big, 5)) return null
  const { axes, big } = result
  const type = typeAxes.map((pair, i) => pair[axes[i] >= 50 ? 0 : 1]).join('')
  return { axes: [...axes], big: [...big], type }
}

// CRC-8 catches accidental link damage. The shared scores are public to link holders.
function checksum(bytes) {
  let crc = 0
  for (const byte of bytes) {
    crc ^= byte
    for (let i = 0; i < 8; i++) {
      crc = ((crc << 1) ^ (crc & 0x80 ? 0x07 : 0)) & 0xff
    }
  }
  return crc
}

// One version byte, nine score bytes and a checksum. Never include timing or history.
export function encodeRef(result) {
  const data = profile(result)
  if (!data) return null
  const bytes = [REF_VERSION, ...data.axes, ...data.big]
  return btoa(String.fromCharCode(...bytes, checksum(bytes)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}

export function decodeRef(str) {
  if (typeof str !== 'string' || !/^[A-Za-z0-9_-]{15}$/.test(str)) return null
  const binary = atob(str.replaceAll('-', '+').replaceAll('_', '/') + '=')
  const bytes = Array.from(binary, (char) => char.charCodeAt(0))
  if (bytes[0] !== REF_VERSION) return null
  const data = profile({ axes: bytes.slice(1, 5), big: bytes.slice(5, 10) })
  // Re-encoding verifies the checksum and rejects noncanonical padding bits.
  return data && encodeRef(data) === str ? data : null
}

function validTime(at) {
  return Number.isSafeInteger(at) && at >= 0 && at <= 8_640_000_000_000_000
}

function deepEntry(value) {
  if (!validScores(value?.scores, 2) || !validTime(value.at)) return null
  return { scores: [...value.scores], at: value.at }
}

// Rebuild a closed data shape even when storage was edited by another page.
function record(value) {
  const scores = profile(value)
  if (!scores) return null
  const { at, quality } = value
  if (!validTime(at)) return null
  if (typeof quality?.fast !== 'boolean' || typeof quality.inconsistent !== 'boolean') return null
  const result = {
    ...scores,
    quality: { fast: quality.fast, inconsistent: quality.inconsistent },
    at,
  }
  if (value.deep && typeof value.deep === 'object' && !Array.isArray(value.deep)) {
    for (const id of DEEP_IDS) {
      if (!Object.hasOwn(value.deep, id)) continue
      const entry = deepEntry(value.deep[id])
      if (!entry) continue
      result.deep ??= {}
      result.deep[id] = entry
    }
  }
  return result
}

function latest(entries) {
  return entries.sort((a, b) => b.at - a.at).slice(0, HISTORY_LIMIT)
}

function readHistory(raw) {
  if (!raw) return []
  try {
    const entries = JSON.parse(raw)
    return Array.isArray(entries) ? latest(entries.map(record).filter(Boolean)) : []
  } catch {
    return []
  }
}

export function getHistory() {
  try {
    return readHistory(localStorage.getItem(HISTORY_KEY))
  } catch {
    return []
  }
}

// Merge into freshly read history. Retry if another tab changed it while we prepared the write.
function updateHistory(edit) {
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const raw = localStorage.getItem(HISTORY_KEY)
      const entries = readHistory(raw)
      const updated = edit(entries)
      if (!updated) return null
      const next = JSON.stringify(latest(entries))
      if (localStorage.getItem(HISTORY_KEY) !== raw) continue
      localStorage.setItem(HISTORY_KEY, next)
      return updated
    }
  } catch {
    return null
  }
  return null
}

export function saveResult(result) {
  const entry = record(result)
  if (!entry) return false
  const saved = updateHistory((entries) => {
    const previous = entries.find((item) => item.at === entry.at)
    if (!previous) {
      entries.push(entry)
      return entry
    }
    // Re-saving an open base report must not erase follow-ups added elsewhere.
    const deep = { ...entry.deep, ...previous.deep }
    Object.assign(previous, entry)
    if (Object.keys(deep).length) previous.deep = deep
    return previous
  })
  return Boolean(saved)
}

export function saveDeep(at, id, value) {
  if (!validTime(at) || !DEEP_IDS.has(id)) return null
  const entry = deepEntry(value)
  if (!entry) return null
  return updateHistory((entries) => {
    const base = entries.find((item) => item.at === at)
    if (!base) return null
    if (base.deep?.[id]?.at > entry.at) return base
    base.deep = { ...base.deep, [id]: entry }
    return base
  })
}

export function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY)
    return true
  } catch {
    return false
  }
}

export function baseline(current, history) {
  const target = current.at - 30 * DAY
  let closest = null
  let previous = null
  for (const item of history) {
    if (item.at >= current.at) continue
    if (!previous || item.at > previous.at) previous = item
    const gap = Math.abs(item.at - target)
    if (gap > 7 * DAY) continue
    if (
      !closest ||
      gap < Math.abs(closest.at - target) ||
      (gap === Math.abs(closest.at - target) && item.at > closest.at)
    ) {
      closest = item
    }
  }
  return closest ?? previous
}

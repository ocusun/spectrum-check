export const traitsKO = ['Openness', 'Conscientiousness', 'Extraversion', 'Agreeableness', 'Neuroticism']
export const poles = [
  ['Extraversion E', 'I Introversion'],
  ['Intuition N', 'S Sensing'],
  ['Thinking T', 'F Feeling'],
  ['Planning J', 'P Flexible'],
]

function point(i, value) {
  const angle = (i * Math.PI * 2) / 5
  return [180 + Math.sin(angle) * value, 150 - Math.cos(angle) * value].map((n) => +n.toFixed(2))
}

function polygon(values, attrs) {
  return `<polygon points="${values.map((v, i) => point(i, v).join(',')).join(' ')}" ${attrs}/>`
}

function series(values, secondary = false) {
  const color = secondary ? '#d85328' : '#6343de'
  const shape = polygon(
    values,
    `fill="${color}" fill-opacity=".14" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" ${secondary ? 'stroke-dasharray="6 4"' : ''}`,
  )
  const dots = values
    .map((v, i) => {
      const [x, y] = point(i, v)
      return secondary
        ? `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="white" stroke="${color}" stroke-width="2"/>`
        : `<circle cx="${x}" cy="${y}" r="4" fill="${color}" stroke="white" stroke-width="1.5"/>`
    })
    .join('')
  return shape + dots
}

// A numeric label stays visible even for a collapsed polygon or identical scores.
export function radar(values, other) {
  const grid = [100, 75, 50, 25]
    .map((v) => polygon(Array(5).fill(v), 'fill="none" stroke="#d5d2de" stroke-width="1.3"'))
    .join('')
  const labels = traitsKO
    .map((name, i) => {
      const [x, y] = point(i, 100)
      const [tx, ty] = point(i, 143)
      return `<path stroke="#d5d2de" d="M180 150L${x} ${y}"/>
      <text x="${tx}" y="${ty + (i === 0 ? 12 : -5)}" fill="#1b1a1e">${name}
      <tspan x="${tx}" dy="20" fill="#6343de">${values[i]}</tspan>${other ? `<tspan fill="#706d79"> / </tspan><tspan fill="#b93e17">${other[i]}</tspan>` : ''}</text>`
    })
    .join('')
  const label = traitsKO
    .map((t, i) => t + ' ' + values[i] + (other ? ', comparison ' + other[i] : ''))
    .join('. ')
  return `<svg class="radar" role="img" aria-label="${label}" viewBox="-42 0 444 294" text-anchor="middle">
    ${grid}${labels}${series(values)}${other ? series(other, true) : ''}
  </svg>`
}

export function preferences(axes, other) {
  return poles
    .map(([left, right], i) => {
      const value = axes[i]
      const pair = (a, b) => `<b>${a}%</b>${other ? ` <em>/ ${b}%</em>` : ''}`
      return `<div class="axis">
      <div><span>${left} ${pair(value, other?.[i])}</span><span>${pair(100 - value, 100 - other?.[i])} ${right}</span></div>
      <div class="rail"><i style="left:${100 - value}%"></i>${other ? `<i class="second" style="left:${100 - other[i]}%"></i>` : ''}</div>
    </div>`
    })
    .join('')
}

export function comparisonCards(rows) {
  function bar(label, value, secondary = '') {
    return `<div class="bar ${secondary}"><span>${label}</span><div><i style="width:${value}%"></i></div><b>${value}</b></div>`
  }
  return rows
    .map(({ label, axis, trait, mismatch, text }) => {
      const [first, second] = label.split(' and ')
      return `<article class="box comparison">
      <div class="tag ${mismatch ? 'peach' : 'lilac'}">${mismatch ? 'Surprising difference' : 'Read together'}</div>
      <h3>${label}</h3>
      ${bar(first, axis)}${bar(second, trait, 'secondary')}
      <p>${text}</p>
    </article>`
    })
    .join('')
}

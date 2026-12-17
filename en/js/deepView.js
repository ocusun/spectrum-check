import { completedModules, recommendations, modules, topicModules, interpretDimension } from './deep.js'
import { describe } from '../data/insights.js'
import { baseLink, jointInsight, pattern } from '../data/connections.js'
import { traitsKO } from './chart.js'

const arrow =
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const date = (at) =>
  new Date(at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
const total = modules.length

// A small drawing for each subject, with the same outline as the home illustration.
const drawings = {
  energy: ['#ffe086', '<path d="M28 6 11 27h12l-2 15 17-23H26Z" fill="#fffdf7"/>'],
  planning: [
    '#b4a2ff',
    '<rect x="10" y="10" width="28" height="31" rx="5" fill="#fffdf7"/><rect x="17" y="6" width="14" height="8" rx="3" fill="#ffdc76"/><path d="m17 26 5 5 9-10"/>',
  ],
  empathy: [
    '#ffb49d',
    '<path fill="#fffdf7" d="M24 39C-4 19 13 4 24 16 35 4 52 19 24 39Z"/><path d="m18 24 4 4 8-8"/>',
  ],
  recovery: [
    '#89dcbd',
    '<path fill="#fffdf7" d="M33 36H14c-11 0-11-16-2-17 0-13 20-14 22 0 12-1 12 17-1 17Z"/><path d="M17 24q2 4 5 0m4 0q2 4 5 0"/>',
  ],
  creativity: [
    '#ffcd72',
    '<path fill="#fffdf7" d="M21 6Q24 22 38 23Q23 26 21 42Q18 26 5 23Q19 20 21 6Z"/><path d="M36 6v10m-5-5h10M35 33l5 5"/>',
  ],
  romance: [
    '#ffadac',
    '<path fill="#fffdf7" d="M24 39C-6 18 13 2 24 16 35 2 54 18 24 39Z"/><path d="M20 21v3m8-3v3m-7 4q3 3 6 0"/>',
  ],
  work: [
    '#b6a7ff',
    '<rect x="6" y="15" width="36" height="25" rx="5" fill="#fffdf7"/><path d="M17 15v-5q0-2 2-2h10q2 0 2 2v5M6 23q16 9 36 0"/><rect x="20" y="24" width="8" height="7" rx="2" fill="#ffce5b"/>',
  ],
  emotions: [
    '#87d7bf',
    '<path d="M24 5C15 17 10 19 10 27a14 14 0 0 0 28 0c0-8-5-10-14-22Z" fill="#fffdf7"/><path d="M19 24v2m10-2v2m-10 5q5 6 10 0"/>',
  ],
  communication: [
    '#9acbff',
    '<path fill="#fffdf7" d="M10 33C0 21 10 9 23 9c26 0 24 30 0 28l-13 5Z"/><path d="M16 23h.2m7.8 0h.2m7.8 0h.2" stroke-width="4"/>',
  ],
  motivation: [
    '#ffda73',
    '<path d="M24 41V26"/><path fill="#fffdf7" d="M24 29Q7 30 6 14q17 0 18 15Zm0-4Q24 6 41 6q1 17-17 19Z"/><path d="M16 41h16"/>',
  ],
  family: [
    '#ffab91',
    '<path fill="#fffdf7" d="M9 22v17h30V22L24 8Z"/><path d="M4 26 24 7l20 19m-25-2v2m10-2v2m-11 5q6 6 12 0"/>',
  ],
}

function badge(id) {
  const [color, shape] = drawings[id]
  return `<svg class="topic-badge" viewBox="-4 -4 56 56" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="24" cy="24" r="26" fill="${color}"/>${shape}</svg>`
}

export function reportNav(stage, r) {
  const count = completedModules(r).length
  return `<div class="report-nav" role="group" aria-label="Test results menu">${[
    ['base', 'Basic results'],
    ['explore', 'Deep dive'],
    ['report', 'Full report'],
  ]
    .map(
      ([id, label]) =>
        `<button data-act="${id}" aria-pressed="${stage === id}">${label}${id === 'report' && count ? ` <b>${count}</b>` : ''}</button>`,
    )
    .join('')}</div>`
}

export function storageWarning(saved) {
  return saved
    ? ''
    : '<p class="notice" role="alert">We could not save your current results in this browser. Before closing the page, print or save them as a PDF from the full report.</p>'
}

function openModule(m, label) {
  return `<button class="primary" data-act="beginDeep" data-id="${m.id}">${label} ${arrow}</button>`
}

export function nextStep(r) {
  const next =
    recommendations(r).find((m) => !r.deep?.[m.id]) || topicModules.find((m) => !r.deep?.[m.id])
  const count = completedModules(r).length
  return `<button class="next-step" data-act="${next ? 'explore' : 'report'}">
    ${badge(next?.id ?? 'creativity')}
    <span><strong>${next ? 'Get to know myself better' : 'My full report'}</strong>
    <small>${next ? `${count ? 'Next test' : 'Recommended test'} · ${next.title} · about 1–2 min` : 'You have finished all 11 deep-dive tests.'}</small></span>${arrow}</button>`
}

function choice(m, r) {
  const finished = !!r.deep?.[m.id]
  return `<button class="module-choice${finished ? ' finished' : ''}" data-id="${m.id}" data-act="${finished ? 'viewDeep' : 'beginDeep'}">
    ${badge(m.id)}
    <span>
      <small>${m.category || 'Personality deep dive'} · ${finished ? 'Done · View results' : '10 questions'}</small>
      <strong>${m.title}</strong>
      <span>${m.intro}</span>
    </span>${arrow}</button>`
}

function heading(r, title) {
  const count = completedModules(r).length
  return `<div class="deep-head">
    <div><small>${date(r.at)} · ${r.type} ${describe(r).title}</small>
    <h1>${title}</h1></div>
    <div class="deep-progress"><span>Deep dive <b>${count} / ${total}</b> done</span>
      <progress value="${count}" max="${total}" aria-label="Number of deep-dive tests completed"></progress>
    </div>
  </div>`
}

export function exploreView(r, saved) {
  const ranked = recommendations(r)
  const first = ranked.find((m) => !r.deep?.[m.id])
  const other = ranked.filter((m) => m !== first)
  return `<section class="result deep-view">${reportNav('explore', r)}
    ${heading(r, 'Get to know myself better')}${storageWarning(saved)}
    ${
      first
        ? `<article class="spotlight box lilac">
      <div>
        <span class="tag">Recommended from your results</span>
        <h2>${first.title}</h2>
        <p>${first.reason}</p>
        <div class="spot-actions">${openModule(first, 'Start recommended test')}<small>10 questions · about 1–2 min</small></div>
      </div>
      <img src="./assets/explore.svg" alt="" width="260" height="200">
    </article>`
        : `<div class="box mint all-done"><h2>You have finished all 5 recommended tests!</h2><button class="outlined" data-act="report">View full report ${arrow}</button></div>`
    }
    <div class="section-head"><h2>Tests by interest</h2><span class="caption">10 questions each · about 1–2 min</span></div>
    <div class="module-grid">${topicModules.map((m) => choice(m, r)).join('')}</div>
    <div class="section-head"><h2>${first ? 'Other personality deep dives' : 'Personality deep-dive results'}</h2></div>
    <div class="module-grid">${other.map((m) => choice(m, r)).join('')}</div>
    <p class="footnote">Pick only the tests you want. These deep dives are original questions for self-reflection and cannot be used for diagnosis or aptitude assessment. Results are added only to the corresponding basic test in this browser and are not included in friend-comparison links.</p>
    <div class="actions"><button class="outlined" data-act="base">Back to basic results</button>
    <button class="primary" data-act="report">View full report ${arrow}</button></div>
  </section>`
}

function reportItem(r, m, show) {
  const { at, scores } = r.deep[m.id]
  const { score, prompt } = baseLink(r, m.id)
  return `<details class="deep-item box" id="detail-${m.id}" ${show ? 'open' : ''}>
    <summary>${badge(m.id)}<span><small>${m.category || 'Personality deep dive'} · ${date(at)}</small>
      <strong>${m.title}</strong></span>${arrow}</summary>
    <div class="item-content">
      <p class="takeaway">${pattern(m.id, scores)}</p>
      <div class="dimension-grid">${m.dimensions
        .map(
          (d, i) => `
        <div class="dimension">
          <h4>${d.name} <span>${scores[i]} pts</span></h4>
          <div class="score-line"><i style="width:${scores[i]}%"></i></div>
          <p>${interpretDimension(d, scores[i])}</p>
          <p class="try"><b>Try this</b> ${d.tip}</p>
        </div>`,
        )
        .join('')}</div>
      <div class="reflection"><strong>Reading with your basic results · ${score}</strong><p>${prompt}</p></div>
      <button class="text-link" data-act="retakeDeep" data-id="${m.id}">Retake this test</button>
    </div>
  </details>`
}

function summary(r) {
  return `<details class="deep-item base-scores box" ${completedModules(r).length ? '' : 'open'}>
    <summary><img src="./assets/mark.svg" alt="" width="48" height="48">
      <span><small>Basic test · 16 types and Big Five</small><strong>${r.type} ${describe(r).title}</strong></span>${arrow}</summary>
    <div class="item-content"><p>${describe(r).summary}</p>
      <div class="summary-grid">
        <div><h4>16-type preferences</h4>${['Extraversion E / Introversion I', 'Intuition N / Sensing S', 'Thinking T / Feeling F', 'Planning J / Flexible P'].map((name, i) => `<div>${name} <b>${r.axes[i]}% / ${100 - r.axes[i]}%</b></div>`).join('')}</div>
        <div><h4>Big Five</h4>${traitsKO.map((name, i) => `<div>${name} <b>${r.big[i]} pts</b></div>`).join('')}</div>
      </div>
      ${r.axes.includes(50) ? '<p class="footnote">For tied preferences, the type label uses the first letter of each pair.</p>' : ''}
      <button class="text-link" data-act="base">See basic results in detail</button>
    </div>
  </details>`
}

export function reportView(r, saved, selected) {
  const done = completedModules(r)
  const active = selected || done[0]?.id
  const joint = jointInsight(r, done)
  const next = done.length < total
  return `<section class="result deep-view report-page">${reportNav('report', r)}
    ${heading(r, 'My full report')}${storageWarning(saved)}
    <div class="report-tools">
      <p>${done.length ? 'Tap a completed test title to expand its scores and practical tips.' : 'Your basic test results are ready. Add topics that interest you.'}</p>
      <button class="outlined" data-act="printReport">Print · Save as PDF</button>
    </div>
    ${!done.length ? nextStep(r) : ''}
    ${done.length ? reportItem(r, done[0], done[0].id === active) : ''}
    ${
      joint
        ? `<aside class="box mint together-note"><h3>Two habits, read together</h3>
       <p><b>${joint.first.name} ${joint.first.score} pts · ${joint.second.name} ${joint.second.score} pts</b></p><p>${joint.prompt}</p>
    </aside>`
        : ''
    }
    ${done
      .slice(1)
      .map((m) => reportItem(r, m, m.id === active))
      .join('')}
    ${summary(r)}
    <p class="footnote">Deep-dive scores convert 5 responses per area to a 0–100 scale. Higher means you said it is closer to how you are. Please use them only as material to help you understand yourself.</p>
    <div class="actions"><button class="outlined" data-act="base">Back to basic results</button>
      <button class="primary" data-act="explore">${next ? 'Add another test' : 'View test list'} ${arrow}</button></div>
  </section>`
}

import { completedModules, recommendations, modules, topicModules, interpretDimension } from './deep.js'
import { describe } from '../data/insights.js'
import { baseLink, jointInsight, pattern } from '../data/connections.js'
import { traitsKO } from './chart.js'

const arrow =
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const date = (at) =>
  new Date(at).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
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
  return `<div class="report-nav" role="group" aria-label="검사 결과 메뉴">${[
    ['base', '기본 결과'],
    ['explore', '심층 검사'],
    ['report', '종합 리포트'],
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
    : '<p class="notice" role="alert">현재 결과를 브라우저에 저장하지 못했어요. 페이지를 닫기 전에 종합 리포트에서 인쇄하거나 PDF로 저장해 주세요.</p>'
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
    <span><strong>${next ? '나를 더 알아보기' : '나의 종합 리포트'}</strong>
    <small>${next ? `${count ? '다음 검사' : '추천 검사'} · ${next.title} · 약 1~2분` : '심층 검사 11개를 모두 마쳤어요.'}</small></span>${arrow}</button>`
}

function choice(m, r) {
  const finished = !!r.deep?.[m.id]
  return `<button class="module-choice${finished ? ' finished' : ''}" data-id="${m.id}" data-act="${finished ? 'viewDeep' : 'beginDeep'}">
    ${badge(m.id)}
    <span>
      <small>${m.category || '성격 심층 검사'} · ${finished ? '완료 · 결과 보기' : '10문항'}</small>
      <strong>${m.title}</strong>
      <span>${m.intro}</span>
    </span>${arrow}</button>`
}

function heading(r, title) {
  const count = completedModules(r).length
  return `<div class="deep-head">
    <div><small>${date(r.at)} · ${r.type} ${describe(r).title}</small>
    <h1>${title}</h1></div>
    <div class="deep-progress"><span>심층 검사 <b>${count} / ${total}</b> 완료</span>
      <progress value="${count}" max="${total}" aria-label="완료한 심층 검사 수"></progress>
    </div>
  </div>`
}

export function exploreView(r, saved) {
  const ranked = recommendations(r)
  const first = ranked.find((m) => !r.deep?.[m.id])
  const other = ranked.filter((m) => m !== first)
  return `<section class="result deep-view">${reportNav('explore', r)}
    ${heading(r, '나를 더 알아보기')}${storageWarning(saved)}
    ${
      first
        ? `<article class="spotlight box lilac">
      <div>
        <span class="tag">내 결과로 추천</span>
        <h2>${first.title}</h2>
        <p>${first.reason}</p>
        <div class="spot-actions">${openModule(first, '추천 검사 시작')}<small>10문항 · 약 1~2분</small></div>
      </div>
      <img src="./assets/explore.svg" alt="" width="260" height="200">
    </article>`
        : `<div class="box mint all-done"><h2>추천 검사 5개를 모두 마쳤어요!</h2><button class="outlined" data-act="report">종합 리포트 보기 ${arrow}</button></div>`
    }
    <div class="section-head"><h2>관심 분야별 검사</h2><span class="caption">각 10문항 · 약 1~2분</span></div>
    <div class="module-grid">${topicModules.map((m) => choice(m, r)).join('')}</div>
    <div class="section-head"><h2>${first ? '다른 성격 심층 검사' : '성격 심층 검사 결과'}</h2></div>
    <div class="module-grid">${other.map((m) => choice(m, r)).join('')}</div>
    <p class="footnote">원하는 검사만 골라 보세요. 심층 검사는 직접 만든 자기 성찰용 문항으로, 진단이나 적성 판정에 사용할 수 없어요. 결과는 이 브라우저의 해당 기본 검사에만 추가되며 친구 비교 링크에는 포함되지 않아요.</p>
    <div class="actions"><button class="outlined" data-act="base">기본 결과로</button>
    <button class="primary" data-act="report">종합 리포트 보기 ${arrow}</button></div>
  </section>`
}

function reportItem(r, m, show) {
  const { at, scores } = r.deep[m.id]
  const { score, prompt } = baseLink(r, m.id)
  return `<details class="deep-item box" id="detail-${m.id}" ${show ? 'open' : ''}>
    <summary>${badge(m.id)}<span><small>${m.category || '성격 심층 검사'} · ${date(at)}</small>
      <strong>${m.title}</strong></span>${arrow}</summary>
    <div class="item-content">
      <p class="takeaway">${pattern(m.id, scores)}</p>
      <div class="dimension-grid">${m.dimensions
        .map(
          (d, i) => `
        <div class="dimension">
          <h4>${d.name} <span>${scores[i]}점</span></h4>
          <div class="score-line"><i style="width:${scores[i]}%"></i></div>
          <p>${interpretDimension(d, scores[i])}</p>
          <p class="try"><b>해 볼 일</b> ${d.tip}</p>
        </div>`,
        )
        .join('')}</div>
      <div class="reflection"><strong>기본 결과와 함께 읽기 · ${score}</strong><p>${prompt}</p></div>
      <button class="text-link" data-act="retakeDeep" data-id="${m.id}">이 검사 다시 하기</button>
    </div>
  </details>`
}

function summary(r) {
  return `<details class="deep-item base-scores box" ${completedModules(r).length ? '' : 'open'}>
    <summary><img src="./assets/mark.svg" alt="" width="48" height="48">
      <span><small>기본 검사 · 16유형과 빅파이브</small><strong>${r.type} ${describe(r).title}</strong></span>${arrow}</summary>
    <div class="item-content"><p>${describe(r).summary}</p>
      <div class="summary-grid">
        <div><h4>16유형 선호도</h4>${['외향 E / 내향 I', '직관 N / 감각 S', '사고 T / 감정 F', '계획 J / 유연 P'].map((name, i) => `<div>${name} <b>${r.axes[i]}% / ${100 - r.axes[i]}%</b></div>`).join('')}</div>
        <div><h4>빅파이브</h4>${traitsKO.map((name, i) => `<div>${name} <b>${r.big[i]}점</b></div>`).join('')}</div>
      </div>
      ${r.axes.includes(50) ? '<p class="footnote">동점인 선호는 유형 표기에 각 쌍의 첫 글자를 사용했어요.</p>' : ''}
      <button class="text-link" data-act="base">기본 결과 자세히 보기</button>
    </div>
  </details>`
}

export function reportView(r, saved, selected) {
  const done = completedModules(r)
  const active = selected || done[0]?.id
  const joint = jointInsight(r, done)
  const next = done.length < total
  return `<section class="result deep-view report-page">${reportNav('report', r)}
    ${heading(r, '나의 종합 리포트')}${storageWarning(saved)}
    <div class="report-tools">
      <p>${done.length ? '완료한 검사 제목을 눌러 점수와 실천 팁을 펼쳐보세요.' : '기본 검사 결과가 준비됐어요. 관심 있는 주제를 더해 보세요.'}</p>
      <button class="outlined" data-act="printReport">인쇄 · PDF 저장</button>
    </div>
    ${!done.length ? nextStep(r) : ''}
    ${done.length ? reportItem(r, done[0], done[0].id === active) : ''}
    ${
      joint
        ? `<aside class="box mint together-note"><h3>두 가지 습관, 함께 읽기</h3>
       <p><b>${joint.first.name} ${joint.first.score}점 · ${joint.second.name} ${joint.second.score}점</b></p><p>${joint.prompt}</p>
    </aside>`
        : ''
    }
    ${done
      .slice(1)
      .map((m) => reportItem(r, m, m.id === active))
      .join('')}
    ${summary(r)}
    <p class="footnote">심층 점수는 영역별 5개 응답을 0~100점으로 환산한 값이에요. 높을수록 내 모습에 가깝다고 답한 거예요. 자기 이해를 돕는 자료로만 활용해 주세요.</p>
    <div class="actions"><button class="outlined" data-act="base">기본 결과로</button>
      <button class="primary" data-act="explore">${next ? '다른 검사 추가' : '검사 목록 보기'} ${arrow}</button></div>
  </section>`
}

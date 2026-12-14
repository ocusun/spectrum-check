const drawings = {
  nurse: `
    <path d="M23 39v6c0 25 32 25 32 0v-6" stroke-width="9"/>
    <path d="M23 39v6c0 25 32 25 32 0v-6" stroke="#73daba" stroke-width="3.8"/>
    <path d="M15 10H9q-4 0-3 6l3 13q3 12 14 12t14-12l3-13q1-6-3-6h-6" stroke-width="6"/>
    <path d="M15 10H9q-4 0-3 6l3 13q3 12 14 12t14-12l3-13q1-6-3-6h-6" stroke="#fffdf7" stroke-width="1.8"/>
    <path d="M8 24q3 17 15 17t15-17" stroke-width="9"/>
    <path d="M8 24q3 17 15 17t15-17" stroke="#73daba" stroke-width="3.8"/>
    <g fill="#b19aff">
      <rect x="12" y="5" width="7" height="10" rx="3"/>
      <rect x="27" y="5" width="7" height="10" rx="3"/>
      <circle cx="55" cy="34" r="13"/>
    </g>
    <circle cx="55" cy="34" r="8.5" fill="#fffdf7" stroke-width="2"/>
    <path d="M55 39c-12-8-3-13 0-8 3-5 12 0 0 8Z" stroke="none" fill="#ff876f"/>
  `,
  counselor: `
    <path d="M43 24c14 0 24 8 24 19 0 6-3 11-9 15l2 9-13-5C30 64 18 55 18 43S29 24 43 24Z" fill="#b19aff"/>
    <path d="M30 6C15 6 4 15 4 27c0 7 4 13 11 17l-3 10 15-6c16 1 29-8 29-21C56 15 45 6 30 6Z" fill="#fffdf7"/>
    <path d="M30 38C7 24 24 11 30 21c7-10 23 3 0 17Z" fill="#ff876f"/>
    <path d="M42 52h.1m7-3h.1m6-5h.1" stroke-width="4.7"/>
    <path d="M58 16l5-6m0 12 5-1" />
  `,
  teacher: `
    <path d="M4 22q18-8 32 1 14-9 32-1v41q-16-6-29 1h-6Q20 57 4 63Z" fill="#b19aff"/>
    <path d="M9 16q15-5 27 3 11-8 27-3v40q-15-4-27 4-12-8-27-4Z" fill="#fffdf7"/>
    <path d="M36 19v41m-20-21q7-1 13 2m-13 5q7-1 13 2m14-7q7-3 13-2m-13 9q7-3 13-2"/>
    <path d="M45 15v17l6-5 6 3V14q-6-1-12 1Z" fill="#73daba"/>
    <path d="m22 3 5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1Z" fill="#ffcf43"/>
  `,
  athlete: `
    <path d="M8 5h19l18 28H26Z" fill="#ff876f"/>
    <path d="M45 5h19L46 33H27Z" fill="#86baff"/>
    <path d="M17 10l9 13M54 10l-9 13" stroke="#fffdf7" stroke-width="3"/>
    <circle cx="36" cy="46" r="21" fill="#ffcf43"/>
    <path d="M21 46a15 15 0 0 1 15-15m15 15a15 15 0 0 1-15 15" stroke="#fffdf7" stroke-width="3.2"/>
    <path d="m30 41 6-5h3v17h4v4H29v-4h5V42l-3 2Z" fill="#211e2b" stroke-width="1.2"/>
    <path d="M8 29v8m-4-4h8m52 17v8m-4-4h8"/>
  `,
  business: `
    <path d="M22 24V15q0-8 8-8h12q8 0 8 8v9h-7v-9q0-1-2-1H31q-2 0-2 1v9Z" fill="#ffcf43"/>
    <rect x="6" y="21" width="60" height="41" rx="7" fill="#73daba"/>
    <path d="M11 20h50q6 0 6 6v8q0 5-5 6-26 5-52 0-5-1-5-6v-8q0-6 6-6Z" fill="#86baff"/>
    <rect x="28" y="36" width="16" height="12" rx="3" fill="#ffcf43"/>
    <path d="M34 42h4" stroke-width="3"/>
    <path d="M13 31v-4h11" stroke="#fffdf7" stroke-width="3"/>
    <circle cx="55" cy="53" r="14" fill="#ffcf43"/>
    <path d="m47 56 5-5 4 3 6-7m-6 0h6v6"/>
  `,
  law: `
    <path d="M33 15h6l2 44H31Z" fill="#ffcf43"/>
    <path d="M8 16q23-7 28-3 5-4 28 3l-2 6q-17-6-26-3-9-3-26 3Z" fill="#ffcf43"/>
    <circle cx="36" cy="13" r="7" fill="#ff876f"/>
    <path d="M5 41 16 20l11 21m18 0 11-21 11 21"/>
    <path d="M4 40h24q-1 11-12 11T4 40Zm40 0h24q-1 11-12 11T44 40Z" fill="#86baff"/>
    <path d="M22 65v-4q0-5 5-5h18q5 0 5 5v4Z" fill="#b19aff"/>
    <path d="M17 65h38"/>
  `,
  doctor: `
    <path d="M25 7h22l13 8q5 3 5 10l3 35q0 4-4 4H8q-4 0-4-4l3-35q0-7 5-10Z" fill="#fffdf7"/>
    <path d="M23 8q13 7 26 0L36 48Z" fill="#73daba"/>
    <path d="M25 7l11 41-19-20 6-5-8-4Zm22 0L36 48l19-20-6-5 8-4Z" fill="#86baff"/>
    <path d="M15 64V36m42 28V42M36 48v16"/>
    <path d="M30 54h.1m-.1 6h.1" stroke-width="3.5"/>
    <path d="M51 54c-24-14-9-29 0-19 9-10 24 5 0 19Z" fill="#ff876f"/>
    <path d="M44 42h4l2-4 3 8 2-4h3" stroke="#fffdf7" stroke-width="2.2"/>
  `,
  physio: `
    <circle cx="47" cy="48" r="19" fill="#b19aff"/>
    <path d="M58 41q4 8-2 14" stroke="#fffdf7" stroke-width="3"/>
    <path d="M42 35q4 11-6 11H23l-1 15H12V42q0-7 7-7Z" fill="#86baff"/>
    <path d="M12 58h10l2 7H6q-3-7 6-7Z" fill="#ffcf43"/>
    <path d="M29 21q6-3 12 0l12-3 5-11q2-4 6-2 3 2 2 6l-6 13q-1 2-5 3l-12 3-1 8H27l1-11-9-4-9-8q-4-3-1-7 3-3 7 0l8 8Z" fill="#73daba"/>
    <circle cx="36" cy="12" r="8.5" fill="#ffcf43"/>
    <path d="M9 26v6m-3-3h6m50 2 5-2"/>
  `,
  ai: `
    <path d="M22 5v62M36 5v62M50 61v6M5 22h6M5 36h62M5 50h62" stroke-width="5"/>
    <rect x="11" y="11" width="50" height="50" rx="9" fill="#b19aff"/>
    <rect x="18" y="18" width="36" height="36" rx="5" fill="#fffdf7"/>
    <path d="m24 44 6-16h2l6 16m-11-6h8m10-10v16m-3-16h6m-6 16h6" stroke-width="3.6"/>
    <path d="M56 4q2 10 12 12-10 2-12 12-2-10-12-12Q54 14 56 4Z" fill="#ffcf43"/>
  `,
  data: `
    <rect x="5" y="37" width="14" height="25" rx="3" fill="#73daba"/>
    <rect x="26" y="23" width="14" height="39" rx="3" fill="#b19aff"/>
    <rect x="47" y="10" width="14" height="52" rx="3" fill="#ffcf43"/>
    <path d="M4 63h63"/>
    <g transform="rotate(-42 27 26)">
      <rect x="23" y="42" width="9" height="24" rx="4.5" fill="#ff876f"/>
      <circle cx="27" cy="26" r="21" fill="#86baff"/>
      <circle cx="27" cy="26" r="15" fill="#fffdf7" stroke-width="2"/>
    </g>
    <path d="m17 30 7-7 6 4 7-7"/>
    <path d="M17 30h.1M24 23h.1M30 27h.1M37 20h.1" stroke-width="5"/>
  `,
  ux: `
    <rect x="4" y="9" width="60" height="46" rx="6" fill="#fffdf7"/>
    <path d="M4 21v-6q0-6 6-6h48q6 0 6 6v6Z" fill="#b19aff"/>
    <path d="M11 15h.1m6 0h.1m6 0h.1" stroke-width="3.5"/>
    <rect x="11" y="28" width="18" height="19" rx="3" fill="#73daba"/>
    <path d="m12 44 6-7 4 4 3-3 4 4" stroke-width="2.2"/>
    <circle cx="23" cy="33" r="2" stroke="none" fill="#fffdf7"/>
    <path d="M36 29h19m-19 7h10"/>
    <path d="M39 38 68 49l-10 4 8 9-6 6-9-10-5 9Z" fill="#ffcf43"/>
  `,
  energy: `
    <circle cx="54" cy="18" r="9" fill="#ffcf43"/>
    <path d="M54 4v2m0 24v2m-14-14h2m24 0h2M44 8l1 1m18 0 1-1m0 20-1-1"/>
    <path d="m25 63 3-34h5l3 34Z" fill="#fffdf7"/>
    <g fill="#86baff">
      <path d="M26 30q-5-5 2-24 2-5 4 0 4 12 2 24Z"/>
      <path d="M26 30q-5-5 2-24 2-5 4 0 4 12 2 24Z" transform="rotate(120 30 30)"/>
      <path d="M26 30q-5-5 2-24 2-5 4 0 4 12 2 24Z" transform="rotate(240 30 30)"/>
    </g>
    <circle cx="30" cy="30" r="6" fill="#ffcf43"/>
    <path d="M6 64q14-17 35-7 17-7 26 7Z" fill="#73daba"/>
    <path d="M41 57q5 2 8 7"/>
  `,
  mobility: `
    <path d="M21 11q15-13 30 0M27 16q9-8 18 0"/>
    <circle cx="36" cy="20" r="2.5" fill="#211e2b" stroke="none"/>
    <path d="M19 39 9 35q-5-1-5 3t8 5m41-4 10-4q5-1 5 3t-8 5" fill="#b19aff"/>
    <rect x="9" y="49" width="12" height="17" rx="4" fill="#211e2b"/>
    <rect x="51" y="49" width="12" height="17" rx="4" fill="#211e2b"/>
    <path d="M8 53q0-8 5-11l5-11q2-5 8-5h20q6 0 8 5l5 11q5 3 5 11v3q0 5-5 5H13q-5 0-5-5Z" fill="#86baff"/>
    <path d="m19 42 4-10q1-1 4-1h18q3 0 4 1l4 10Z" fill="#fffdf7" stroke-width="2.2"/>
    <path d="m27 38 4-4m3 4 4-4" stroke="#86baff"/>
    <circle cx="19" cy="51" r="4.5" fill="#ffcf43"/>
    <circle cx="53" cy="51" r="4.5" fill="#ffcf43"/>
    <path d="M29 51q7 7 14 0"/>
  `,
  environment: `
    <circle cx="31" cy="32" r="26" fill="#86baff"/>
    <path d="M8 20q7-14 23-14l1 7-8 6v6l-7 1-3 7-9-2q0-6 3-11Z" fill="#73daba"/>
    <path d="M40 8q14 6 17 20l-9 2-7-5-6 1-3-6 7-4Z" fill="#73daba"/>
    <path d="M17 34q6-4 12 1l9 6-8 8-1 9q-7-1-10-6l2-8-6-3Z" fill="#73daba"/>
    <path d="M42 57Q30 36 65 30q4 36-23 27Z" fill="#73daba"/>
    <path d="M34 66q6-12 23-26m-9 9 1-7m-1 7 8 1"/>
  `,
  fire: `
    <path d="M17 46v17c13-4 25 1 42-1V46Z" fill="#ffcf43"/>
    <path d="M10 49v-9A26 26 0 0 1 62 40v9Z" fill="#ff876f"/>
    <path d="M24 42q0-19 5-30 2-5 7-5t7 5q5 11 5 30" fill="#ff876f"/>
    <path d="M17 35q0-5 4-9" stroke="#fffdf7" stroke-width="3.5"/>
    <path d="M8 44q28-5 56 0l4 6q2 5-4 5-28-4-56 0-6 0-4-5Z" fill="#ff876f"/>
    <path d="m23 24 13-6 13 6v10q0 10-13 15-13-5-13-15Z" fill="#ffcf43"/>
    <path d="M36 42c-7-2-8-7-5-11l2 3q4-4 3-9c9 8 8 14 0 17Z" fill="#fffdf7" stroke-width="2"/>
  `,
  electric: `
    <path d="M27 53v5q0 8 8 8h13q10 0 10-11V41"/>
    <g transform="rotate(-8 27 34)">
      <rect x="8" y="7" width="39" height="53" rx="7" fill="#ffcf43"/>
      <rect x="14" y="14" width="27" height="17" rx="3" fill="#fffdf7"/>
      <path d="M17 23h5l3-5 4 9 3-5h6" stroke-width="2.2"/>
      <circle cx="27.5" cy="45" r="9.5" fill="#b19aff"/>
      <path d="m28 45 4-6" stroke-width="3.5"/>
    </g>
    <g transform="rotate(9 60 30)">
      <path d="M60 7v15"/>
      <path d="M56 21h8v24q0 5-4 5t-4-5Z" fill="#ff876f"/>
      <rect x="53" y="20" width="14" height="6" rx="2.5" fill="#ff876f"/>
    </g>
  `,
  robot: `
    <g transform="rotate(-7 36 36)">
      <path d="M36 13v9" stroke-width="4"/>
      <circle cx="36" cy="10" r="5.5" fill="#ffcf43"/>
      <rect x="4" y="32" width="64" height="17" rx="5" fill="#ff876f"/>
      <rect x="10" y="20" width="52" height="40" rx="12" fill="#86baff"/>
      <rect x="17" y="28" width="38" height="20" rx="8" fill="#fffdf7"/>
      <path d="M27 36v5m18-5v5" stroke-width="5"/>
      <path d="M31 53q5 4 10 0"/>
    </g>
    <path d="M59 13v8m-4-4h8M8 9v6m-3-3h6"/>
  `,
  security: `
    <path d="M36 5Q24 14 9 14v19q0 21 27 34 27-13 27-34V14Q48 14 36 5Z" fill="#73daba"/>
    <path d="M16 34V21q10-1 20-7" stroke="#fffdf7" stroke-width="3.2"/>
    <path d="M26 34v-4a10 10 0 1 1 20 0v4" stroke-width="8"/>
    <path d="M26 34v-4a10 10 0 1 1 20 0v4" stroke="#fffdf7" stroke-width="3"/>
    <rect x="22" y="32" width="28" height="21" rx="5" fill="#ffcf43"/>
    <circle cx="36" cy="41" r="2.3" fill="#211e2b"/>
    <path d="M36 42v5" stroke-width="4"/>
  `,
  architect: `
    <path d="M7 7v56h56Z" fill="#ffcf43"/>
    <path d="M19 35v16h16Z" fill="#fffdf7"/>
    <path d="M7 23h5m-5 8h3m-3 8h5m-5 8h3m-3 8h5m7 8v-4m8 4v-4m8 4v-4m8 4v-4m8 4v-4" stroke-width="2"/>
    <g transform="rotate(37 48 29)">
      <path d="M41 9q0-5 5-5h4q5 0 5 5v35l-7 12-7-12Z" fill="#fffdf7"/>
      <path d="M41 9q0-5 5-5h4q5 0 5 5v4H41Z" fill="#ff876f"/>
      <path d="M41 17h14v27H41Z" fill="#b19aff"/>
      <path d="M48 17v27" stroke-width="2"/>
      <path d="M45 51h6l-3 5Z" fill="#211e2b"/>
    </g>
  `,
  chef: `
    <g transform="rotate(8 36 36)">
      <path d="M16 43C-4 39 2 11 21 16c4-15 26-15 30 0 19-5 25 23 5 27v17Q36 67 16 60Z" fill="#fffdf7"/>
      <path d="m24 36 3 13m18 0 3-13M36 32v16"/>
      <path d="M16 49q20 5 40 0v12q-20 6-40 0Z" fill="#ff876f"/>
      <path d="M13 29q0-5 5-6" stroke="#b19aff" stroke-width="3.5"/>
    </g>
    <path d="M61 50v9m-4-5h8M7 6v6m-3-3h6"/>
  `,
}

export function jobIcon(id) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" width="72" height="72" aria-hidden="true" class="job-icon" fill="none" stroke="#211e2b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${drawings[id] || ''}</svg>`
}

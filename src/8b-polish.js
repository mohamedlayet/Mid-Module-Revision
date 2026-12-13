/* ---------- v4.5 · duotone icons, app-style tiles, premium intro ---------- */
// duotone: every icon gets a soft filled layer (class "f") under its outline
Object.assign(I, {
  home: '<path class="f" d="M5 9.6 12 4l7 5.6V20h-5v-6h-4v6H5z"/><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
  book: '<path class="f" d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/><path d="M8.5 7.5h7M8.5 11h5"/>',
  qs: '<rect class="f" x="3" y="3" width="18" height="18" rx="5"/><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7"/><circle cx="12" cy="17" r=".7" fill="currentColor"/>',
  review: '<circle class="f" cx="12" cy="12" r="8"/><path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1"/><path d="M20.5 3.5v5h-5"/><path d="M12 8v4l2.5 1.5"/>',
  more: '<rect x="3.5" y="3.5" width="7" height="7" rx="2.2"/><rect class="f" x="13.5" y="3.5" width="7" height="7" rx="2.2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2.2"/><rect class="f" x="3.5" y="13.5" width="7" height="7" rx="2.2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2.2"/>',
  mist: '<path class="f" d="M12 3.5 2.8 19.5h18.4z"/><path d="M10.3 4.5a2 2 0 0 1 3.4 0l7.6 13a2 2 0 0 1-1.7 3H4.4a2 2 0 0 1-1.7-3z"/><path d="M12 9.5v4"/><circle cx="12" cy="17" r=".7" fill="currentColor"/>',
  dash: '<rect class="f" x="3" y="3" width="18" height="18" rx="5"/><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 16.5v-4M12 16.5v-9M16 16.5v-6"/>',
  gear: '<circle class="f" cx="12" cy="12" r="7.5"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.2"/><circle cx="12" cy="12" r="2.4"/>',
  cards: '<rect class="f" x="3" y="7" width="13.5" height="14" rx="3"/><rect x="3" y="7" width="13.5" height="14" rx="3"/><path d="M7.5 3.5h10a3 3 0 0 1 3 3v10"/>',
  bookmark: '<path class="f" d="M6 3.5h12v17l-6-4-6 4z"/><path d="M7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5A1.5 1.5 0 0 1 7.5 3z"/>',
  leaf: '<path class="f" d="M5 19c0-8.5 5.5-14 15-15-.5 9.5-6.5 15-15 15z"/><path d="M5 19c0-8.5 5.5-14 15-15-.5 9.5-6.5 15-15 15z"/><path d="M5 19 14 10"/>',
  timer: '<circle class="f" cx="12" cy="13.5" r="7.5"/><circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.3 1.6M9.5 2.5h5M19 6l1.5-1.5"/>',
  exam: '<path class="f" d="M5 6h14v15H5z"/><path d="M9 4h6M9 4a2 2 0 0 0-2 2H6a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-1a2 2 0 0 0-2-2"/><path d="m9 13.5 2 2 4-4"/>',
  search: '<circle class="f" cx="11" cy="11" r="7"/><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  moon: '<path class="f" d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sun: '<circle class="f" cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  star: '<path class="f" d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/><path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/>',
  fire: '<path class="f" d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z"/><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z"/>',
  clock: '<circle class="f" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  target: '<circle class="f" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  flag: '<path class="f" d="M5 4h11l-2 4 2 4H5z"/><path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  note: '<path class="f" d="M5 4h14v12l-4 4H5z"/><path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4M8 9h8M8 13h5"/>',
  shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  palette: '<path class="f" d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.4-2-.5-1.3.4-2.5 1.8-2.5H17a4 4 0 0 0 4-4C21 7 17 3 12 3z"/><path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.4-2-.5-1.3.4-2.5 1.8-2.5H17a4 4 0 0 0 4-4C21 7 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10" cy="7" r="1.2" fill="currentColor"/><circle cx="15" cy="7.5" r="1.2" fill="currentColor"/>',
  cal: '<rect class="f" x="3" y="5" width="18" height="16" rx="4"/><rect x="3" y="5" width="18" height="16" rx="4"/><path d="M8 3v4M16 3v4M3 10h18"/><circle cx="12" cy="15" r="1.3" fill="currentColor"/>',
  sync: '<circle class="f" cx="12" cy="12" r="8"/><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/>',
});
// colourful app-style icon tile
const TC = { red: '#D9364A', gold: '#E0A100', blue: '#2F6FDB', violet: '#6D4AE0', orange: '#E07A10', slate: '#5B6472', green: '#129463', teal: '#0E8A8F', rose: '#C2547A', indigo: '#4B4FC4' };
const tile = (i, c, cls = '') => `<span class="tile ${cls}" style="--t:${TC[c] || c}" aria-hidden="true">${ic(i)}</span>`;

// premium intro: logo draws itself, title types in, curtain lifts
(() => {
  if (CALM() || sessionStorage.getItem('mmr-intro')) return;
  sessionStorage.setItem('mmr-intro', '1');
  const sp = (t, o) => [...t].map((ch, k) => `<span style="--i:${o + k}">${ch}</span>`).join('');
  const o = document.createElement('div'); o.className = 'intro2';
  o.innerHTML = `<i class="i2-orb a"></i><i class="i2-orb b"></i><i class="i2-grid"></i>
    <div class="i2-c">
      <div class="i2-orb-wrap"><div class="i2-orbit">${D.subjects.map((s, k) => `<span class="i2-e e${k}"><span>${emb(s.id, 'xs')}</span></span>`).join('')}</div><i class="i2-pulse-ring"></i><i class="i2-pulse-ring b"></i>
      <span class="i2-logo"><svg viewBox="0 0 80 80" aria-hidden="true"><circle class="i2-ring" cx="40" cy="40" r="36" pathLength="100"/><path class="i2-pulse" pathLength="100" d="M15 52h8.4l7.2-26 9.4 25 9.4-25 7.2 26h8.4"/></svg></span></div>
      <div class="i2-t"><b>${sp('Mid-Module', 0)}</b><em>${sp('Revision', 10)}</em></div>
      <div class="i2-s"><span>Foundation 2</span><i></i><span>مراجعة الميد موديول</span></div>
      <div class="i2-bar"><i></i></div>
      ${(() => { const t0 = new Date(); t0.setHours(0, 0, 0, 0); const d = Math.round((new Date(examDay() + 'T00:00') - t0) / DAY); return d > 0 ? `<div class="i2-cd"><b>${d}</b> ${d === 1 ? 'يوم' : d === 2 ? 'يومين' : d <= 10 ? 'أيام' : 'يوم'} على الامتحان · يلا بينا 💪</div>` : ''; })()}
    </div>`;
  document.body.appendChild(o);
  const end = () => { if (o.classList.contains('out')) return; o.classList.add('out'); setTimeout(() => o.remove(), 900); };
  o.onclick = end; setTimeout(end, 2500);
})();

// settings rows get icon tiles
const SET_IC = [['الثيم', 'moon', 'indigo'], ['لون', 'palette', 'rose'], ['هدف', 'target', 'green'], ['ميعاد', 'cal', 'blue'], ['ترتيب', 'shuffle', 'orange'], ['بخمّن', 'star', 'gold'], ['الخط', 'text', 'violet'], ['انقل', 'sync', 'teal']];
function polish(r) {
  if (r.v === 'sum') sumDress();
  if (r.v === 'settings') $$('#app .set-row').forEach(row => {
    if ($('.tile', row)) return; const t = ($('h4', row) || {}).textContent || '', m = SET_IC.find(([k]) => t.includes(k));
    if (m) row.insertAdjacentHTML('afterbegin', tile(m[1], m[2], 'sm'));
  });
}

// soft living background behind the whole site
(() => {
  const L = 'fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"';
  const art = [
    `<svg viewBox="0 0 64 64" ${L}><circle cx="32" cy="32" r="26"/><circle cx="26" cy="28" r="8"/><circle cx="25" cy="27" r="2.5"/><path d="M40 42c3-1 5-3 6-6M14 36c2 4 5 7 9 8"/></svg>`,
    `<svg viewBox="0 0 64 64" ${L}><rect x="10" y="24" width="44" height="16" rx="8" transform="rotate(-35 32 32)"/><path d="m25 41 14-18" /></svg>`,
    `<svg viewBox="0 0 64 64" ${L}><circle cx="16" cy="20" r="6"/><circle cx="44" cy="16" r="6"/><circle cx="32" cy="44" r="7"/><circle cx="52" cy="46" r="4"/><path d="m21 23 6 15M39 20l-5 17M38 46l10 0"/></svg>`,
    `<svg viewBox="0 0 64 64" ${L}><path d="M20 6c16 10 8 22 24 30S36 58 44 58M44 6C28 16 36 28 20 36s8 22 0 22M24 14h16M22 26h20M24 46h16"/></svg>`,
    `<svg viewBox="0 0 64 64" ${L}><ellipse cx="32" cy="32" rx="24" ry="12" transform="rotate(-30 32 32)"/><path d="M14 18l-6-6M50 46l6 6M20 44l-5 6M44 20l5-6"/></svg>`,
  ];
  const pos = [[4, 18, 70, -12], [90, 30, 56, 18], [8, 62, 60, 24], [86, 74, 72, -20], [48, 92, 52, 8], [94, 6, 48, 30]];
  const d = document.createElement('div'); d.className = 'bgfx'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<i class="bb b1"></i><i class="bb b2"></i><i class="bb b3"></i><i class="bgrid"></i>' +
    pos.map(([x, y, s, r], k) => `<span class="bart" style="left:${x}%;top:${y}%;width:${s}px;--r:${r}deg;animation-delay:${-k * 3}s">${art[k % art.length]}</span>`).join('');
  document.body.appendChild(d);
})();

/* 2026-12-13 summary dressing: topic cards, key-term chips, progress bar, soft reveal */
function sumDress() {
  $$('#app .reader .sb').forEach(sb => {
    if (sb.dataset.dr) return; sb.dataset.dr = 1;
    let card = null;
    [...sb.childNodes].forEach(n => {
      if (n.nodeType === 1 && n.tagName === 'H3') { card = document.createElement('div'); card.className = 'tcard'; sb.insertBefore(card, n); }
      if (card) card.appendChild(n);
    });
    $$('li', sb).forEach(li => { const b = li.firstElementChild; if (b && b.tagName === 'B' && /:\s*$/.test(b.textContent) && b.textContent.length < 48) b.classList.add('kt'); });
  });
  if (!$('#rprog')) document.body.insertAdjacentHTML('beforeend', '<div id="rprog"><i></i></div>');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('#app .tcard').forEach(c => io.observe(c));
}
addEventListener('scroll', () => {
  const b = $('#rprog'); if (!b) return;
  const on = !!$('#app .reader'); b.style.opacity = on ? 1 : 0; if (!on) return;
  const h = document.documentElement.scrollHeight - innerHeight; b.firstChild.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
}, { passive: true });

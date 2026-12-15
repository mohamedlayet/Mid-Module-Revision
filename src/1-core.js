'use strict';
/* Mid-Module Revision · v3 · made by Mohamed Ellayet */
const D = window.MMR;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const now = () => Date.now(), DAY = 864e5;
const today = (t = now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const AR_NUM = n => n; // keep western digits like the original
const qn = n => n === 1 ? 'سؤال' : n === 2 ? 'سؤالين' : n <= 10 ? 'أسئلة' : 'سؤال';
const nq = n => n === 1 ? 'سؤال واحد' : n === 2 ? 'سؤالين' : `${n} ${qn(n)}`;

const SUBJ = Object.fromEntries(D.subjects.map(s => [s.id, s]));
const LEC = Object.fromEntries(D.lectures.map(l => [l.id, l]));
const SUM = Object.fromEntries(D.sums.map(s => [s.id, s]));
const Q = D.questions, QI = Object.fromEntries(Q.map(q => [q.id, q]));
const byLec = {}; Q.forEach(q => (byLec[q.lec] = byLec[q.lec] || []).push(q.id));
const lecsOf = s => D.lectures.filter(l => l.s === s);
const idsOfS = s => Q.filter(q => LEC[q.lec].s === s).map(q => q.id);
const SRC = { bank: 'Past exams', guide: 'أسئلة التأكيدات', formative: 'Formative exam' };

/* ---------- state ---------- */
const KEY = 'mmr-v3';
const blank = () => ({ a: {}, srs: {}, flag: {}, note: {}, days: {}, time: {}, read: {}, chk: {}, last: null, lastSum: null, duels: {}, istg: { total: 0, cur: 0, trees: 0, days: {}, phr: 0 },
  set: { theme: 'auto', goal: 40, shuffle: true, exam: '', fs: 1, conf: true } });
let S = blank();
try { const raw = localStorage.getItem(KEY) || localStorage.getItem('mmr-v1'); if (raw) { const o = JSON.parse(raw); S = Object.assign(blank(), o); S.set = Object.assign(blank().set, o.set || {}); S.istg = Object.assign(blank().istg, o.istg || {}); } } catch (e) {}
let saveT = null;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 150); syncSoon(); };

/* Short-run review built for the 10 days before the exam:
   wrong / "مش عارف" → back in review right away · guessed → after 12 hours
   right in review → box up: 1 → 2 → 3 → 5 days · nothing is pushed past the day before the exam */
const EXAM_DEF = '2026-12-21';
const examDay = () => S.set.exam || EXAM_DEF;
const BOX = [0, 0, 1, 2, 3, 5]; // days, by box
const lastCall = () => new Date(examDay() + 'T08:00').getTime() - DAY; // morning of the day before
const capD = d => { const c = lastCall(); return c > now() ? Math.min(d, c) : d; };
function schedule(id, g) { // 0 wrong · 1 guess/hard · 2 good · 3 easy
  if (!S.srs[id] && g >= 2) return; // right first time → no need to review it
  const r = S.srs[id] || { b: 0, d: 0 };
  if (g === 0) { r.b = 1; r.d = now(); }
  else if (g === 1) { r.b = Math.max(1, r.b); r.d = now() + DAY / 2; }
  else { r.b = Math.min(5, r.b + (g === 3 ? 2 : 1)); r.d = now() + BOX[r.b] * DAY; }
  r.d = capD(r.d); S.srs[id] = r; save();
}
Object.values(S.srs).forEach(r => { r.d = capD(r.d); }); // pull old long gaps (7, 16, 35 days) back inside the exam window
const due = () => Object.keys(S.srs).filter(id => QI[id] && S.srs[id].d <= now());
function record(id, res, pick) {
  S.a[id] = { r: res, t: now(), p: pick, n: ((S.a[id] && S.a[id].n) || 0) + 1 };
  const d = today(); S.days[d] = (S.days[d] || 0) + 1;
  schedule(id, res === 'ok' ? 2 : res === 'g' ? 1 : 0);
  S.last = { lec: QI[id].lec, t: now() }; save();
}
const st = id => S.a[id] ? S.a[id].r : '';
function agg(ids) {
  let ok = 0, bad = 0, g = 0; ids.forEach(id => { const r = st(id); if (r === 'ok') ok++; else if (r === 'bad') bad++; else if (r === 'g') g++; });
  const done = ok + bad + g; return { n: ids.length, ok, bad, g, done, acc: pct(ok, done), mast: pct(ok, ids.length) };
}
function streak() { let n = 0, t = now(); if (!S.days[today(t)]) t -= DAY; while (S.days[today(t)]) { n++; t -= DAY; } return n; }
const mistakes = () => Q.filter(q => ['bad', 'g'].includes(st(q.id))).map(q => q.id);

/* ---------- icons ---------- */
const I = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
  book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/><path d="M8 7h8M8 11h6"/>',
  qs: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  review: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  mist: '<path d="M12 3 2 20h20z"/><path d="M12 10v4"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  dash: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', play: '<path d="M7 4.5v15l12-7.5z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', star: '<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/>',
  fire: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="3"/><path d="M7 3h11a3 3 0 0 1 3 3v11"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>', arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>', chevL: '<path d="m15 6-6 6 6 6"/>', chevR: '<path d="m9 6 6 6-6 6"/>',
  speaker: '<path d="M4 9.5v5h4l5 4v-13l-5 4z"/><path d="M16.5 9a4 4 0 0 1 0 6"/>', note: '<path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4M8 9h8M8 13h5"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>', pause: '<path d="M8 5v14M16 5v14"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', exam: '<path d="M9 4h6M9 4a2 2 0 0 0-2 2v0H5v15h14V6h-2a2 2 0 0 0-2-2"/><path d="m9 13 2 2 4-4"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', text: '<path d="M4 7V5h16v2M12 5v14M9 19h6"/>',
  print: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>', bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>', leaf: '<path d="M5 19c0-8.5 5.5-14 15-15-.5 9.5-6.5 15-15 15z"/><path d="M5 19 14 10"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
};
const ic = (n, sw = 2) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;

function applyTheme() {
  const t = S.set.theme; const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.style.setProperty('--fs', S.set.fs || 1);
  document.documentElement.dataset.accent = S.set.accent || 'crimson';
}
const isDark = () => document.documentElement.dataset.theme === 'dark';
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.set.theme === 'auto') applyTheme(); });

/* ---------- shell ---------- */
const LOGO = '<svg class="lg" viewBox="0 0 40 40" aria-hidden="true"><path d="M7.5 26.5h4.2l3.6-13 4.7 12.5 4.7-12.5 3.6 13h4.2"/></svg>';
const NAV = [['', 'الرئيسية', 'home'], ['sums', 'الملخصات والتأكيدات', 'book'], ['bank', 'بنك الأسئلة', 'qs'], ['review', 'المراجعة', 'review'], ['mistakes', 'غلطاتي', 'mist'], ['dash', 'الداشبورد', 'dash']];
const TABS = [['', 'الرئيسية', 'home'], ['sums', 'الملخصات', 'book'], ['bank', 'الأسئلة', 'qs'], ['review', 'المراجعة', 'review'], ['more', 'المزيد', 'more']];
function shell() {
  document.body.insertAdjacentHTML('afterbegin', `
  <header class="top"><div class="top-in">
    <a class="brand" href="#/" aria-label="Mid-Module Revision"><span class="mark">${LOGO}</span><span><b>Mid-Module Revision</b><small>Foundation 2 · مراجعة الميد موديول</small></span></a>
    <nav class="nav" id="nav"></nav>
    <div class="tools"><button class="tbtn" id="b-sync" aria-label="زامن أجهزتك">${ic('cloud')}</button><button class="tbtn" id="b-brk" title="استراحة استغفار">${ic('leaf')}</button><button class="tbtn" id="b-search" title="بحث (Ctrl K)">${ic('search')}</button><button class="tbtn" id="b-theme" title="الثيم">${ic('moon')}</button></div>
  </div><div class="readbar"><i id="rbar"></i></div></header>
  <main id="app"></main>
  <footer class="foot"><span class="mark sm">${LOGO}</span><span class="disp">Mid-Module Revision</span><span>Foundation 2 · ${Q.length} سؤال · ${D.sums.length} ملخص</span><span class="by">Made with <i class="hrt">♥</i> by <b>Mohamed Ellayet</b></span></footer>
  <nav class="tabbar" id="tabbar"></nav>`);
  $('#b-search').onclick = palette; $('#b-sync').onclick = syncUI; $('#b-brk').onclick = () => go('#/break');
  $('#b-theme').onclick = () => themeFlip(() => { S.set.theme = isDark() ? 'light' : 'dark'; save(); applyTheme(); paintNav(); $('#b-theme').classList.remove('spin'); void $('#b-theme').offsetWidth; $('#b-theme').classList.add('spin'); });
}
function paintNav() {
  const r = route().v; const dn = due().length, mi = mistakes().length;
  const on = k => r === k || (k === 'sums' && r === 'sum') || (k === 'bank' && ['bank', 'session', 'results'].includes(r)) || (k === 'review' && r === 'cards') || (k === 'more' && ['more', 'settings', 'saved', 'mistakes', 'dash', 'break'].includes(r));
  const cnt = k => k === 'review' && dn ? `<span class="cnt">${dn}</span>` : k === 'mistakes' && mi ? `<span class="cnt">${mi}</span>` : '';
  $('#nav').innerHTML = NAV.map(([k, t, i]) => `<a href="#/${k}" class="${(r === k || (k === 'sums' && r === 'sum') || (k === 'bank' && ['session', 'results'].includes(r)) || (k === 'review' && r === 'cards')) ? 'on' : ''}">${ic(i)}<span>${t}</span>${cnt(k)}</a>`).join('');
  $('#tabbar').innerHTML = TABS.map(([k, t, i]) => `<a href="#/${k}" class="${on(k) ? 'on' : ''}">${ic(i)}<span>${t}</span>${cnt(k)}</a>`).join('');
  $('#b-theme').innerHTML = ic(isDark() ? 'sun' : 'moon');
}
function toast(m) { $$('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2700); }
function route() { const h = (location.hash || '#/').slice(2); const [path, qs] = h.split('?'); const p = path.split('/').filter(Boolean); return { v: p[0] || '', p: p.slice(1), q: new URLSearchParams(qs || '') }; }
const go = h => { if (location.hash === h) render(); else location.hash = h; };
let SES = null, cleanup = [];
const app = () => $('#app');
function render() {
  cleanup.forEach(f => f()); cleanup = [];
  const r = route();
  const V = { '': vHome, sums: vSums, sum: vSum, bank: vBank, session: vSession, results: vResults, review: vReview, cards: vCards, mistakes: vMistakes, saved: vSaved, dash: vDash, settings: vSettings, more: vMore, break: vBreak, duel: vDuel, lobby: vLobby };
  if (r.v !== 'session' && SES && !SES.finished && SES.mode !== 'exam') SES = SES; // keep practice resumable
  document.body.classList.toggle('in-session', r.v === 'session' || r.v === 'cards');
  $('#rbar').style.width = '0';
  (V[r.v] || vHome)(r);
  paintNav(); afterRender(r);
  if (!r.q.get('keep')) window.scrollTo({ top: 0 });
}
const view = (html, cls = '') => { app().innerHTML = `<div class="view ${cls}">${html}</div>`; return app().firstElementChild; };
const ring = (p, c = 'var(--crimson)', label, cls = '') => `<div class="ring ${cls}" style="--p:${p};--c:${c}"><b>${label == null ? p + '%' : label}</b></div>`;
const stack = a => `<div class="bar"><i style="width:${pct(a.ok, a.n)}%;background:var(--ok)"></i><i style="width:${pct(a.g, a.n)}%;background:var(--guess)"></i><i style="width:${pct(a.bad, a.n)}%;background:var(--bad)"></i></div>`;
const legend = () => `<div class="legend"><span><i style="background:var(--ok)"></i>صح</span><span><i style="background:var(--guess)"></i>تخمين</span><span><i style="background:var(--bad)"></i>غلط</span><span><i style="background:var(--paper-2)"></i>لسه</span></div>`;
const lecName = l => `${SUBJ[l.s].short} · ${l.label}`;
const sumRead = id => { const s = SUM[id]; const r = S.read[id] || {}; return pct(s.secs.filter((x, i) => r[i]).length, s.secs.length); };
const sumsOfS = s => D.sums.filter(x => x.s === s);
const words = s => s.secs.reduce((n, x) => n + x.blocks.map(b => JSON.stringify(b)).join(' ').replace(/<[^>]+>/g, ' ').split(/\s+/).length * .85, 0);

/* ---------- home ---------- */
function vHome() {
  const h = new Date().getHours();
  const hi = h < 5 ? 'سهران بتذاكر؟ عاش ✨' : h < 12 ? 'صباح الخير ☀️' : h < 17 ? 'أهلاً بيك 👋' : 'مساء الخير 🌙';
  const all = agg(Q.map(q => q.id)), td = S.days[today()] || 0, goal = S.set.goal || 40, dn = due().length, sk = streak();
  let cd = '';
  const ex0 = new Date(examDay() + 'T00:00'), t00 = new Date(); t00.setHours(0, 0, 0, 0); const dl = Math.round((ex0 - t00) / DAY), wdl = ex0.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
  { const ex = new Date(examDay() + 'T00:00'), t0 = new Date(); t0.setHours(0, 0, 0, 0); const d = Math.round((ex - t0) / DAY), wd = ex.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }); if (d >= 0) cd = d === 0 ? `<span class="count-pill">الامتحان النهارده! ربنا معاك</span>` : `<span class="count-pill"><b>${d}</b>${d === 1 ? 'يوم' : d === 2 ? 'يومين' : d <= 10 ? 'أيام' : 'يوم'} على الامتحان · ${wd}</span>`; }
  const last = S.last && LEC[S.last.lec], ls = S.lastSum && SUM[S.lastSum.id];
  const weak = D.lectures.map(l => ({ l, a: agg(byLec[l.id] || []) })).filter(x => x.a.done >= 4).sort((x, y) => x.a.acc - y.a.acc).slice(0, 4);
  const cont = [];
  if (ls) cont.push(`<a class="card stat" data-s="${ls.s}" href="#/sum/${ls.id}?keep=1"><div class="bigico" style="background:var(--s-soft);color:var(--s)">${ic('book')}</div><div style="min-width:0"><h3>كمّل قراية</h3><p class="ltr" style="text-align:right">${esc(SUBJ[ls.s].short)} · ${esc(ls.lab)} — ${sumRead(ls.id)}%</p></div></a>`);
  if (last) cont.push(`<a class="card stat" data-s="${last.s}" href="#/bank/${last.s}"><div class="bigico" style="background:var(--s-soft);color:var(--s)">${ic('qs')}</div><div><h3>كمّل حل</h3><p>${esc(lecName(last))} · ${agg(byLec[last.id]).done}/${byLec[last.id].length}</p></div></a>`);
  view(`
  <section class="hero h3">
    <div class="row" style="flex-wrap:wrap;gap:10px"><span class="hi">${hi}</span></div>
    <h1 class="ttl" aria-label="Mid-Module Revision"><span class="t1">Mid-Module</span><span class="t2">Revision<svg class="sw" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true"><path d="M4 13C60 5 140 3 296 8" /><path d="M40 16C110 10 190 9 270 12" /></svg></span><span class="t3">Foundation 2 · ${esc(new Date(examDay()).getFullYear())}</span></h1>
    <p>ملخصات وأسئلة لكل المحاضرات، وسيستم كامل مبني إنه يساعدك تقفل.</p>
    <div class="acts"><a class="btn w" href="#/bank">${ic('play')} ابدأ حل</a><a class="btn t" href="#/sums">${ic('book')} افتح الملخصات</a>${dn ? `<a class="btn t" href="#/cards?due=1">${ic('review')} راجع ${dn}</a>` : ''}</div>
    <div class="hcard" aria-label="ملخص تقدمك">
      ${dl >= 0 ? `<div class="hc-top"><div class="hc-cd" style="--cp:${Math.max(4, Math.min(100, 100 - dl / 30 * 100))}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="tr"/><circle cx="50" cy="50" r="44" class="pg" pathLength="100"/></svg><b>${dl}</b><small>${dl === 1 ? 'يوم' : dl === 2 ? 'يومين' : dl <= 10 ? 'أيام' : 'يوم'}</small></div><div class="hc-tx"><span class="hc-k">${dl ? 'باقي على الامتحان' : 'الامتحان النهارده'}</span><b>${esc(wdl)}</b><small>${pct(all.done, Q.length)}% من البنك خلصته · ${all.done} من ${Q.length}</small></div></div>` : ''}
      <div class="hc-subs">${D.subjects.map(x => { const ids = idsOfS(x.id), a = agg(ids), p = pct(a.done, ids.length); return `<a class="hc-s" data-s="${x.id}" href="#/bank/${x.id}">${emb(x.id, 'xs')}<span class="hc-n">${esc(x.name)}</span><span class="hc-b"><i style="width:${Math.max(p, 2)}%"></i></span><b>${p}%</b></a>`; }).join('')}</div>
      <div class="hc-ft"><span><b>${Q.length}</b> سؤال</span><span><b>${D.sums.length}</b> ملخص</span><span><b>${sk}</b> ستريك</span></div>
    </div>
    <svg class="ecg" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true"><path class="e1" d="M0 130H260l14-12 12 12h30l10-70 16 120 14-84 10 34h70l12-10 10 10H700l14-12 12 12h30l10-70 16 120 14-84 10 34h70l12-10 10 10H1200"/><path class="e2" pathLength="100" d="M0 130H260l14-12 12 12h30l10-70 16 120 14-84 10 34h70l12-10 10 10H700l14-12 12 12h30l10-70 16 120 14-84 10 34h70l12-10 10 10H1200"/></svg>
  </section>
  <div class="today">
    <div class="card stat">${ring(Math.min(100, pct(td, goal)), 'var(--crimson)', td)}<div><h3>حليت النهارده</h3><p>هدفك ${goal} سؤال${td >= goal ? ' · خلّصته! 🎉' : ` · فاضل ${goal - td}`}</p></div></div>
    <div class="card stat"><div class="bigico" style="background:var(--guess-soft);color:var(--guess)">${ic('fire')}</div><div><h3>ستريك${sk ? `: ${sk} ${sk === 1 ? 'يوم' : sk === 2 ? 'يومين' : sk <= 10 ? 'أيام' : 'يوم'} 🔥` : ''}</h3><p>${sk ? 'متقطعهاش، حل ولو سؤال واحد' : 'حل سؤال واحد بس وتبدأ'}</p></div></div>
    <a class="card stat" href="${dn ? '#/cards?due=1' : '#/review'}"><div class="bigico" style="background:var(--violet-soft);color:var(--violet)">${ic('review')}</div><div><h3>${dn ? `${nq(dn)} مستنيين المراجعة` : 'مفيش مراجعة دلوقتي'}</h3><p>${dn ? 'دوس وراجعهم بالكروت' : 'أغلاطك اللي محتاجة تتراجع'}</p></div></a>
  </div>
  ${cont.length ? `<div class="grid g2" style="margin-top:16px">${cont.join('')}</div>` : ''}
  ${(() => { const [d, src] = DUAS[Math.floor(now() / DAY) % DUAS.length]; return `<div class="dua"><span class="dua-ic">${ic('sparkle')}</span><p>${d}</p><small>${src}</small><a class="btn xs" href="#/break">${ic('leaf')} استراحة استغفار</a></div>`; })()}
  <div class="sec-t"><h2>المواد</h2><span class="eyebrow">4 subjects</span></div>
  <div class="grid g4">${D.subjects.map(s => { const ids = idsOfS(s.id), a = agg(ids), sm = sumsOfS(s.id); return `
    <div class="card subj sc" data-s="${s.id}">
      <a class="sc-cover" href="#/bank/${s.id}" aria-label="${esc(s.name)}"><span class="sc-code">${esc(s.code)}</span><span class="sc-chip">${pct(a.done, ids.length)}% خلصت</span><span class="sc-emb">${emb(s.id, 'lg')}</span></a>
      <div class="in">
        <div class="sc-t"><h3>${esc(s.name)}</h3><span>${{ micro: 'مايكرو', para: 'باراسايت', path: 'باثولوجي', phar: 'فارما' }[s.id] || ''}</span></div>
        <div class="sc-stats"><span><b>${ids.length}</b> سؤال</span><span><b>${sm.length || '—'}</b> ملخص</span></div>
        <div class="sc-prog">${stack(a)}<small><span>حليت ${a.done} من ${ids.length}</span><span>دقتك <b>${a.acc}%</b></span></small></div>
        <div class="acts"><a class="btn sm" href="#/sums?s=${s.id}">${ic('book')} الملخص</a><a class="btn sm pri" href="#/bank/${s.id}">${ic('play')} حل</a></div>
      </div></div>`; }).join('')}</div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><div class="row" style="margin-bottom:8px"><h3 style="font-size:16px">أضعف المحاضرات عندك</h3><span class="sp"></span><a class="btn xs ghost" href="#/dash">الداشبورد ${ic('chevL')}</a></div>
      ${weak.length ? `<div class="weak">${weak.map(({ l, a }) => `<a href="#/bank/${l.s}?l=${l.id}" data-s="${l.s}"><span class="badge">${esc(l.badge)}</span><div style="flex:1;min-width:0"><div class="li-t ltr" style="text-align:right">${esc(l.title)}</div><div class="li-s">${esc(lecName(l))} · حليت ${a.done}</div></div>${ring(a.acc, a.acc < 50 ? 'var(--bad)' : a.acc < 75 ? 'var(--guess)' : 'var(--ok)', a.acc + '%', 'sm')}</a>`).join('')}</div>` : `<p class="muted" style="margin:6px 0 0">حل 4 أسئلة على الأقل في أي محاضرة عشان تظهر هنا.</p>`}
    </div>
    <div class="card tryk"><div class="tk-h"><h3>جرّب كمان</h3><span class="eyebrow">6 tools</span></div><div class="tk-g">
      ${[['#/duel', 'duel', 'orange', 'تحدّى صاحبك', 'ابعتله كود وتحلّوا نفس الأسئلة'],
         ['#/bank?mode=exam', 'exam', 'red', 'امتحان تجريبي', 'بوقت، زي الامتحان بالظبط'],
         ['#/cards', 'cards', 'violet', 'كروت سريعة', 'اقلب الكارت وقيّم نفسك'],
         ['#/mistakes', 'mist', 'rose', 'إعادة الغلط', mistakes().length ? `${nq(mistakes().length)} مستنيينك` : 'لسه مفيش غلطات 👌'],
         ['#/break', 'leaf', 'green', 'استراحة استغفار', `${S.istg.trees} شجرة في حديقتك`],
         ['#', 'timer', 'teal', 'تايمر 25 دقيقة', 'ركّز 25 وريّح 5']].map(([h, i, c, t, s]) => `
        <a class="tk" href="${h}" style="--t:${TC[c]}"${i === 'timer' ? ' id="go-pomo"' : ''}>${tile(i, c)}<b>${t}</b><small>${s}</small><span class="tk-go">${ic('arrowL')}</span></a>`).join('')}
    </div></div>
  </div>`);
  $('#go-pomo').onclick = e => { e.preventDefault(); pomo(); };
  countUp(app());
}

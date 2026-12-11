/* ---------- v4 · calm: colour themes + reveal on scroll ---------- */
const ACCENTS = [['crimson', '#C41E3A', 'قرمزي'], ['rose', '#C2547A', 'وردي'], ['plum', '#7B3F9E', 'بنفسجي'], ['navy', '#2C4F9E', 'كحلي'], ['teal', '#1F7A6C', 'أخضر']];
let RIO = null;
function reveal() {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (RIO) RIO.disconnect();
  RIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); RIO.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  const vh = innerHeight;
  $$('#app .card, #app .rsec-h, #app .box, #app .tw, #app .quote, #app .cards > *').forEach(el => {
    if (el.closest('.rv') || el.getBoundingClientRect().top < vh) return;
    el.classList.add('rv'); RIO.observe(el);
  });
}

/* ---------- v4.1 · motion & touches ---------- */
let LASTKEY = '', LASTI = -1, LASTPR = null;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const CALM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function afterRender(r) {
  // same screen re-drawn (e.g. picking an answer) → no entrance animation
  const ses = r.v === 'session' && SES, key = location.hash + (ses ? ':' + SES.i : '');
  document.body.classList.toggle('same', key === LASTKEY);
  document.body.dataset.dir = ses && LASTI >= 0 && key !== LASTKEY ? (SES.i > LASTI ? 'fwd' : SES.i < LASTI ? 'back' : '') : '';
  LASTKEY = key; LASTI = ses ? SES.i : -1;
  // progress bar grows from where it was
  const pr = $('.ses-top .pr i');
  if (pr && LASTPR != null && !CALM()) { const w = pr.style.width; pr.style.transition = 'none'; pr.style.width = LASTPR; pr.offsetWidth; pr.style.transition = ''; pr.style.width = w; }
  LASTPR = pr ? pr.style.width : null;
  dress(r);
  reveal();
  if (FINE && !CALM()) { tilt(); spotlight(); }
}
// subject / summary cards lean toward the cursor
function tilt() {
  $$('#app .subj, #app .sumc').forEach(c => {
    c.onpointermove = e => { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; c.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`; c.style.setProperty('--mx', (x + .5) * 100 + '%'); c.style.setProperty('--my', (y + .5) * 100 + '%'); };
    c.onpointerleave = () => { c.style.transform = ''; };
  });
}
// soft light that follows the cursor on the hero
function spotlight() {
  const h = $('#app .hero'); if (!h) return;
  h.onpointermove = e => { const b = h.getBoundingClientRect(); h.style.setProperty('--hx', e.clientX - b.left + 'px'); h.style.setProperty('--hy', e.clientY - b.top + 'px'); h.classList.add('lit'); };
  h.onpointerleave = () => h.classList.remove('lit');
}
// ripple on buttons and answers
addEventListener('pointerdown', e => {
  if (CALM()) return;
  const b = e.target.closest('.btn, .opt:not([disabled]), .chip, .seg button, .tabbar a, .nav a'); if (!b) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, dot = document.createElement('span');
  dot.className = 'rip'; dot.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
  b.style.overflow = 'hidden'; b.appendChild(dot); setTimeout(() => dot.remove(), 650);
}, { passive: true });
// header gets a shadow and tightens once you scroll
addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 10), { passive: true });
// short logo intro on the first visit of a browser session
(() => {
  if (CALM() || sessionStorage.getItem('mmr-intro')) return;
  sessionStorage.setItem('mmr-intro', '1');
  const o = document.createElement('div'); o.className = 'intro'; o.innerHTML = '<span class="im mark">' + LOGO + '</span><span class="it">Mid-Module Revision</span>';
  document.body.appendChild(o); setTimeout(() => o.classList.add('out'), 950); setTimeout(() => o.remove(), 1500);
})();

/* ---------- v4.3 · page banners + decorated cards ---------- */
const PH_IC = { sums: 'book', sum: 'book', bank: 'qs', review: 'review', cards: 'cards', mistakes: 'mist', saved: 'bookmark', dash: 'dash', more: 'more', settings: 'gear', break: 'leaf', duel: 'duel' };
function dress(r) {
  const ph = $('#app .ph');
  if (ph && !ph.classList.contains('fancy')) {
    const eb = $('.eyebrow', ph), h1 = $('h1', ph), ghost = eb ? eb.textContent.split('·')[0].trim() : '';
    ph.classList.add('fancy');
    if (h1) h1.insertAdjacentHTML('beforeend', '<svg class="phsw" viewBox="0 0 300 16" preserveAspectRatio="none" aria-hidden="true"><path d="M4 11C70 4 160 3 296 7"/></svg>');
    const subj = ['sums', 'bank', 'cards', 'dash'].includes(r.v);
    ph.insertAdjacentHTML('afterbegin', `<span class="ph-ghost" aria-hidden="true">${esc(ghost)}</span><span class="ph-art" aria-hidden="true"><span class="ph-ic">${ic(PH_IC[r.v] || 'sparkle', 1.8)}</span>${subj ? D.subjects.map((s, i) => `<span class="ph-e e${i}">${emb(s.id, 'xs')}</span>`).join('') : ''}</span>`);
  }
  // soft emblem watermark on subject + summary cards
  $$('#app .subj, #app .sumc').forEach(c => { if (!c.dataset.s || $('.wm-c', c)) return; c.insertAdjacentHTML('beforeend', `<span class="wm-c wm-e" aria-hidden="true">${embSvg(c.dataset.s)}</span>`); });
}

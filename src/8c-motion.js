/* ---------- v6 · motion: pages glide, answers react, numbers count ---------- */
const VT = () => document.startViewTransition && !CALM() && !document.hidden;
let ANSKEY = '';
function motion(r) {
  // the marker behind the current page travels between menu items
  const on = $('#nav a.on'); if (on) on.insertAdjacentHTML('afterbegin', '<i class="np"></i>');
  // the moment an answer lands
  const id = r.v === 'session' && SES && !SES.finished && SES.ids[SES.i], a = id && SES.ans[id], k = id ? id + (a && a.res ? '!' + a.res : '') : '';
  const just = !!(a && a.res && ANSKEY === id); ANSKEY = k;
  document.body.classList.toggle('just', just);
  if (just && a.res !== 'bad' && !CALM()) burst($('#app .opt.ok .L'));
  if (!document.body.classList.contains('same')) countUp();
}
function burst(el) {
  if (!el) return; const b = el.getBoundingClientRect(), s = document.createElement('span'); s.className = 'burst'; s.setAttribute('aria-hidden', 'true');
  s.style.left = b.left + b.width / 2 + 'px'; s.style.top = b.top + b.height / 2 + 'px';
  s.innerHTML = Array.from({ length: 10 }, (_, i) => `<i style="--a:${i * 36 + (i % 2 ? 9 : 0)}deg;--d:${i % 2 ? 34 : 48}px"></i>`).join('');
  document.body.appendChild(s); setTimeout(() => s.remove(), 800);
}
function countUp() {
  if (CALM() || document.hidden) return;
  $$('#app .ring b, #app .kpi b, #app .hc-cd b').forEach(el => {
    const m = /^(\d+)(%?)$/.exec(el.textContent.trim()); if (!m || +m[1] < 2) return;
    const end = +m[1], t0 = performance.now(), dur = 850; let live = true;
    setTimeout(() => { live = false; el.textContent = end + m[2]; }, dur + 60); // always lands on the real number
    (function f(t) { if (!live) return; const p = Math.min(1, Math.max(0, (t - t0) / dur)); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4))) + m[2]; if (p < 1) requestAnimationFrame(f); })(t0);
  });
}
// light ⇄ dark opens out of the button itself
function themeFlip(apply) {
  const h = document.documentElement; if (!VT()) return apply();
  const b = $('#b-theme').getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  h.style.setProperty('--tx', x + 'px'); h.style.setProperty('--ty', y + 'px'); h.style.setProperty('--tr', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
  h.classList.add('vt-theme'); const t = document.startViewTransition(apply); t.finished.finally(() => h.classList.remove('vt-theme'));
}

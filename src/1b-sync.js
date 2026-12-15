/* ---------- sync between devices ----------
   One private code per person. Progress is always saved on the device first; the server only holds a merged copy.
   Every merge is three-way (last synced copy · this device · server), so answers from both devices are kept
   and counters (daily questions, trees…) add up instead of overwriting each other. */
const SYNC_URL = 'https://mmr-sync.support46.workers.dev/v1', SKEY = 'mmr-sync', ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const clone = o => JSON.parse(JSON.stringify(o));
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o, k) => { if (v[k] !== undefined) o[k] = canon(v[k]); return o; }, {}) : v;
const same = (x, y) => JSON.stringify(canon(x)) === JSON.stringify(canon(y));
const isObj = o => o && typeof o === 'object' && !Array.isArray(o);

function mergeState(base, L, R, wipe, treeN) {
  const b0 = base || {}, first = !base;
  // two devices that already share identical answers were copied from each other → don't add their counters twice
  const twin = first && Object.keys(L.a || {}).some(k => R.a && R.a[k] && R.a[k].t && R.a[k].t === L.a[k].t);
  const cnt = (b, l, r) => { b = +b || 0; l = +l || 0; r = +r || 0; if (first) return twin ? Math.max(l, r) : l + r; return Math.max(0, r + (wipe ? l - b : Math.max(0, l - b))); };
  const cmap = (b, l, r) => { const o = {}; b = b || {}; l = l || {}; r = r || {}; new Set([...Object.keys(l), ...Object.keys(r)]).forEach(k => { const v = cnt(b[k], l[k], r[k]); if (v) o[k] = v; }); return o; };
  const map = (b, l, r, both, del) => {
    const o = {}; b = b || {}; l = l || {}; r = r || {};
    new Set([...Object.keys(l), ...Object.keys(r)]).forEach(k => {
      const inL = k in l, inR = k in r, inB = k in b;
      if (inL && inR) o[k] = same(l[k], r[k]) ? r[k] : both(b[k], l[k], r[k], k);
      else if (inL) { if (!(inB && same(l[k], b[k]))) o[k] = l[k]; }          // gone on the server: only drop it if untouched here
      else if (!(inB && (del || wipe) && same(r[k], b[k]))) o[k] = r[k];      // missing here: never treat as a delete unless it was meant
    });
    return o;
  };
  const pick = (b, l, r) => same(l, b) ? r : same(r, b) ? l : l;
  const flags = (b, l, r) => map(b, l, r, (b1, l1, r1) => same(l1, b1) ? r1 : same(r1, b1) ? l1 : l1 || r1);
  const later = (l, r, f = 't') => !l ? r : !r ? l : (l[f] || 0) > (r[f] || 0) ? l : r;
  const at = (s, k) => (s.a && s.a[k] && s.a[k].t) || 0;
  const M = {};
  // anything not listed below: whichever side changed
  new Set([...Object.keys(L), ...Object.keys(R)]).forEach(k => { M[k] = !(k in R) ? L[k] : !(k in L) ? R[k] : pick(b0[k], L[k], R[k]); });
  M.a = map(b0.a, L.a, R.a, (b, l, r) => { const w = Object.assign({}, later(l, r)), n = cnt(b && b.n, l.n, r.n); if (n) w.n = n; return w; });
  M.srs = map(b0.srs, L.srs, R.srs, (b, l, r, k) => same(l, b) ? r : same(r, b) ? l : at(L, k) !== at(R, k) ? (at(L, k) > at(R, k) ? l : r) : l.d < r.d ? l : r);
  M.flag = map(b0.flag, L.flag, R.flag, (b, l, r) => l || r, true);
  M.note = map(b0.note, L.note, R.note, (b, l, r) => same(l, b) ? r : same(r, b) ? l : l.includes(r) ? l : r.includes(l) ? r : r + '\n' + l, true);
  M.days = cmap(b0.days, L.days, R.days); M.time = cmap(b0.time, L.time, R.time);
  M.read = map(b0.read, L.read, R.read, flags); M.chk = map(b0.chk, L.chk, R.chk, flags);
  M.duels = map(b0.duels, L.duels, R.duels, (b, l, r) => { const w = later(l, r, 'at'), x = w === l ? r : l; return Object.assign({}, x, w, { me: w.me && w.me.m ? w.me : x.me && x.me.m ? x.me : w.me || x.me, opp: w.opp || x.opp || null }); });
  M.last = wipe ? L.last : later(L.last, R.last); M.lastSum = wipe ? L.lastSum : later(L.lastSum, R.lastSum);
  const bi = b0.istg || {}, li = L.istg || {}, ri = R.istg || {}, N = treeN || 33, sum = x => (+x.trees || 0) * N + (+x.cur || 0), T = cnt(sum(bi), sum(li), sum(ri));
  M.istg = { total: cnt(bi.total, li.total, ri.total), trees: Math.floor(T / N), cur: T % N, days: cmap(bi.days, li.days, ri.days), phr: (first ? li.phr || ri.phr : pick(bi.phr, li.phr, ri.phr)) || 0 };
  const dset = blank().set, ls = L.set || {}, rs = R.set || {}, bs = b0.set || dset; M.set = {};
  new Set([...Object.keys(ls), ...Object.keys(rs)]).forEach(k => { M.set[k] = !(k in rs) ? ls[k] : !(k in ls) ? rs[k] : pick(bs[k], ls[k], rs[k]); });
  return M;
}

/* --- plumbing --- */
const SY = { on: false, st: 'idle', busy: false, again: false, t: null };
const sRec = () => { try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { return null; } };
const sPut = r => localStorage.setItem(SKEY, JSON.stringify(r));
const flush = () => { clearTimeout(saveT); localStorage.setItem(KEY, JSON.stringify(S)); };
const upState = () => { const o = clone(S); delete o.set.theme; delete o.set.fs; delete o.$p; return o; }; // theme + text size stay per device
// write into the live objects (open screens hold references to them)
function fill(t, s) { Object.keys(t).forEach(k => { if (!(k in s)) delete t[k]; }); Object.keys(s).forEach(k => { if (isObj(t[k]) && isObj(s[k])) fill(t[k], s[k]); else t[k] = s[k]; }); }
function adopt(m) { const st = { theme: S.set.theme, fs: S.set.fs }; m = clone(m); delete m.$p; m.set = Object.assign(m.set || {}, st); fill(S, m); }
const fmtCode = c => 'MMR-' + c.match(/.{4}/g).join('-');
const syRead = s => { let c = String(s).toUpperCase().replace(/[^0-9A-Z]/g, ''); if (c.length > 12 && c.startsWith('MMR')) c = c.slice(3); c = c.replace(/O/g, '0').replace(/[IL]/g, '1'); return c.length === 12 && [...c].every(x => ABC.includes(x)) ? c : ''; };
const newCode = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => ABC[b & 31]).join('');
async function api(method, code, rev, body) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
  try {
    const r = await fetch(SYNC_URL, { method, body, signal: ac.signal, cache: 'no-store', keepalive: !!body && body.length < 20000, headers: Object.assign({ Authorization: 'Bearer ' + code, 'X-Rev': String(rev || 0) }, body ? { 'Content-Type': 'application/json' } : {}) });
    return { s: r.status, j: await r.json().catch(() => ({})) };
  } catch (e) { return { s: 0, j: {} }; } finally { clearTimeout(t); }
}
function setSt(s) { SY.st = s; const b = $('#b-sync'); if (b) { b.dataset.st = SY.on ? s : 'off'; b.title = !SY.on ? 'زامن أجهزتك' : s === 'ok' ? 'متزامن' : s === 'err' ? 'مستني النت' : 'بيتزامن…'; } const m = $('#sy-st'); if (m) m.innerHTML = syLine(); }
function absorb(rec, j) { // server copy → merge into this device
  const hit = (rec.pend || []).slice().reverse().find(p => (j.data.$p || []).includes(p.id));
  const before = upState(), m = mergeState(hit ? hit.data : rec.base, before, j.data, rec.wipe, TREE_N);
  adopt(m); rec.base = j.data; rec.rev = j.rev; rec.pend = []; rec.old = []; flush(); sPut(rec);
  if (!same(before, upState())) redraw();
}
function redraw() {
  applyTheme(); paintNav(); const v = route().v;
  if (['', 'sums', 'bank', 'review', 'mistakes', 'saved', 'dash', 'more'].includes(v) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { const y = scrollY; render(); scrollTo(0, y); }
}
async function syncRun(pull) {
  for (let i = 0; i < 6; i++) {
    let rec = sRec(); if (!rec) { SY.on = false; return 'off'; }
    const strip = o => { if (!o) return o; const c = Object.assign({}, o); delete c.$p; return c; };
    if (pull || (rec.pend || []).length) {
      const r = await api('GET', rec.code, rec.rev); rec = sRec(); if (!rec) return 'off';
      if (r.s === 404 && rec.rev) { rec.rev = 0; rec.base = null; rec.pend = []; sPut(rec); pull = false; continue; } // server copy gone → put ours back
      if (r.s !== 200 && r.s !== 404) return 'err';
      pull = false;
      if (r.j.data) { absorb(rec, r.j); continue; }
      rec.old = (rec.pend || []).slice(-1); rec.pend = []; sPut(rec); // that upload never landed (as far as we can see)
    }
    const snap = upState();
    if (rec.rev && same(snap, strip(rec.base)) && !rec.wipe) { rec.t = now(); sPut(rec); return 'ok'; }
    const id = newCode(); snap.$p = [...((rec.base && rec.base.$p) || []), id].slice(-12);
    const wz = rec.wipe, old = rec.old || []; rec.pend = [...old, { id, data: snap }]; flush(); sPut(rec);
    const r = await api('PUT', rec.code, rec.rev, JSON.stringify(snap)); rec = sRec(); if (!rec) return 'off';
    if (r.s === 200) { rec.base = snap; rec.rev = r.j.rev; rec.pend = []; rec.old = []; if (rec.wipe === wz) rec.wipe = 0; rec.t = now(); sPut(rec); if (same(upState(), strip(snap))) return 'ok'; continue; }
    if (r.s === 409) { absorb(rec, r.j); continue; }
    if (r.s === 404) { rec.rev = 0; rec.base = null; rec.pend = []; sPut(rec); continue; }
    return 'err';
  }
  return 'err';
}
async function syncNow(pull = true) {
  if (!SY.on) return 'off';
  if (S.istg.cur >= TREE_N) return syncSoon(4000); // a tree is being planted right now
  if (SY.busy) { SY.again = true; return SY.p; }
  clearTimeout(SY.t); SY.busy = true; setSt('busy');
  const job = () => syncRun(pull).catch(() => 'err');
  SY.p = navigator.locks ? navigator.locks.request('mmr-sync', job) : job();
  const res = await SY.p; SY.busy = false; setSt(res === 'ok' ? 'ok' : res === 'off' ? 'off' : 'err');
  if (SY.again) { SY.again = false; syncSoon(1500); } else if (res === 'err') syncSoon(30000);
  return res;
}
function syncSoon(ms = 6000) { if (!SY.on) return; clearTimeout(SY.t); SY.t = setTimeout(() => syncNow(false), ms); }
async function syncStart(code, join) { // join: the code must already exist
  let j = null;
  if (join) { const r = await api('GET', code, 0); if (r.s === 404) return 'none'; if (r.s !== 200) return 'err'; j = r.j; }
  flush(); localStorage.setItem('mmr-backup', JSON.stringify({ t: now(), s: S })); // this device exactly as it was
  let old = null; try { old = JSON.parse(localStorage.getItem('mmr-sync-old') || 'null'); } catch (e) {}
  const rec = old && old.code === code ? old : { code, rev: 0, base: null, pend: [], t: 0 };
  if (j) absorb(rec, j); else sPut(rec);
  SY.on = true; const res = await syncNow(false);
  if (res !== 'ok' && !join) { localStorage.removeItem(SKEY); SY.on = false; setSt('off'); return 'err'; }
  return 'ok';
}
function syncStop() { const r = sRec(); if (r) localStorage.setItem('mmr-sync-old', JSON.stringify(r)); localStorage.removeItem(SKEY); SY.on = false; clearTimeout(SY.t); setSt('off'); }
function syncWipe() { const r = sRec(); if (r) { r.wipe = now(); sPut(r); } }
function syncBoot() {
  SY.on = !!sRec(); setSt(SY.on ? 'busy' : 'off'); if (SY.on) syncNow(true);
  document.addEventListener('visibilitychange', () => { if (!SY.on) return; if (document.hidden) { flush(); syncNow(false); } else syncNow(true); });
  addEventListener('online', () => syncNow(true));
  addEventListener('storage', e => { // another tab on this device saved
    if (e.key === SKEY) { SY.on = !!sRec(); setSt(SY.on ? SY.st : 'off'); }
    if (e.key === KEY && e.newValue && document.hidden) try { const o = JSON.parse(e.newValue); fill(S, o); } catch (x) {}
  });
  setInterval(() => { if (SY.on && !document.hidden) syncNow(true); }, 120000);
}

/* --- screens --- */
const ago = t => { const m = Math.round((now() - t) / 60000); return m < 1 ? 'دلوقتي' : m === 1 ? 'من دقيقة' : m < 60 ? `من ${m} دقيقة` : m < 1440 ? `من ${Math.round(m / 60)} ساعة` : `من ${Math.round(m / 1440)} يوم`; };
const syLine = () => { const r = sRec() || {}; return SY.st === 'busy' ? '<i class="dot w"></i>بيتزامن…' : SY.st === 'err' ? `<i class="dot e"></i>مش قادر يوصل للنت. تقدّمك محفوظ هنا وهيتزامن لوحده${r.t ? ' · آخر مرة ' + ago(r.t) : ''}` : `<i class="dot k"></i>متزامن · آخر مرة ${r.t ? ago(r.t) : '—'}`; };
const syMsg = r => r === 'none' ? 'الكود ده مش موجود. راجعه حرف حرف.' : 'مقدرناش نوصل للنت. جرّب تاني.';
function syncUI() {
  if ($('.sy')) return;
  modal('<div class="sy" id="sy"></div>', m => {
    const box = $('#sy', m); box.parentElement.setAttribute('role', 'dialog'); box.parentElement.setAttribute('aria-label', 'زامن أجهزتك');
    const art = `<div class="sy-art" aria-hidden="true"><span class="sy-d a"><svg viewBox="0 0 60 44"><rect x="2" y="2" width="56" height="40" rx="6"/><path d="M14 16h22M14 24h30"/></svg></span><svg class="sy-ln" viewBox="0 0 90 30"><path pathLength="100" d="M2 15C25 -4 65 34 88 15"/></svg><span class="sy-d b"><svg viewBox="0 0 30 50"><rect x="2" y="2" width="26" height="46" rx="6"/><path d="M9 14h12M9 22h9"/></svg></span></div>`;
    const off = () => {
      box.innerHTML = `${art}<h3>زامن أجهزتك</h3><p class="muted">كود واحد يجمع تقدّمك على الموبايل والتابلت واللاب. من غير إيميل ولا باسورد.</p>
        <button class="btn pri sy-w" id="sy-new">اعمل كود جديد</button>
        <div class="sy-or"><span>عندك كود من جهاز تاني؟</span></div>
        <form id="sy-f" class="sy-f"><input id="sy-in" dir="ltr" placeholder="MMR-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="كود المزامنة"><button class="btn" id="sy-go">اربط</button></form>
        <p class="sy-e" id="sy-e" role="alert"></p><p class="muted sy-n">لو على الجهاز ده تقدّم، هيتجمع مع تقدّم الكود. مفيش حاجة بتتمسح.</p>`;
      const busy = b => { $$('button', box).forEach(x => x.disabled = b); box.classList.toggle('wait', b); };
      const err = r => { busy(false); $('#sy-e').textContent = syMsg(r); };
      $('#sy-new').onclick = async () => { busy(true); const r = await syncStart(newCode(), false); if (!box.isConnected) return; r === 'ok' ? on(true) : err(r); };
      $('#sy-f').onsubmit = async e => { e.preventDefault(); const c = syRead($('#sy-in').value); if (!c) return $('#sy-e').textContent = 'الكود 12 حرف ورقم بعد MMR.'; busy(true); const r = await syncStart(c, true); if (!box.isConnected) return; if (r === 'ok') { on(false); toast('الأجهزة اتربطت وتقدّمك اتجمع'); } else err(r); };
    };
    const on = fresh => {
      const c = fmtCode(sRec().code);
      box.innerHTML = `${art}<h3>${fresh ? 'الكود بتاعك جاهز' : 'أجهزتك متزامنة'}</h3><p class="muted">${fresh ? 'افتح الموقع على الجهاز التاني، دوس على علامة السحابة، واكتب الكود ده مرة واحدة.' : 'عشان تضيف جهاز، اكتب الكود ده عليه مرة واحدة.'}</p>
        <button class="sy-code" id="sy-cp" dir="ltr" aria-label="انسخ الكود"><b>${c}</b></button>
        <div class="row sy-b"><button class="btn pri" id="sy-cp2">انسخ الكود</button>${navigator.share ? '<button class="btn" id="sy-sh">ابعته</button>' : ''}<button class="btn" id="sy-now">زامن دلوقتي</button></div>
        <p class="sy-s" id="sy-st">${syLine()}</p>
        <p class="muted sy-n">الكود زي الباسورد: أي حد معاه يقدر يفتح تقدّمك. احفظه في مكان أمين.</p>
        <button class="btn ghost sm" id="sy-off">وقّف المزامنة على الجهاز ده</button>`;
      const cp = () => { const ok = () => { toast('الكود اتنسخ'); $('#sy-cp') && $('#sy-cp').classList.add('ok'); }; navigator.clipboard ? navigator.clipboard.writeText(c).then(ok, () => toast('انسخه بإيدك: ' + c)) : toast('انسخه بإيدك: ' + c); };
      $('#sy-cp').onclick = $('#sy-cp2').onclick = cp;
      if ($('#sy-sh')) $('#sy-sh').onclick = () => navigator.share({ text: c }).catch(() => {});
      $('#sy-now').onclick = () => syncNow(true);
      $('#sy-off').onclick = () => { syncStop(); off(); toast('المزامنة وقفت. تقدّمك لسه على الجهاز ده.'); };
    };
    sRec() ? on(false) : off();
  });
}

/* --- pointer to the sync button: shown once, then once more a day later if sync is still off --- */
const TIPK = 'mmr-sync-tip';
const tipGet = () => { let v = null; try { v = JSON.parse(localStorage.getItem(TIPK)); } catch (e) {} if (v === 1) tipSet(v = { n: 1, t: now() }); return v || { n: 0, t: 0 }; }; // plain 1 = closed before the reminder existed
const tipSet = v => { try { localStorage.setItem(TIPK, JSON.stringify(v)); } catch (e) {} };
const tipDue = () => { const v = tipGet(); return v.n === 0 || (v.n === 1 && now() - v.t >= DAY); };
function syncTip() {
  if (SY.on || !tipDue() || $('.sytip')) return;
  if (['session', 'cards', 'duel', 'lobby', 'break'].includes(route().v) || $('.ov') || $('.intro2') || document.hidden) return void setTimeout(syncTip, 4000); // never interrupt solving
  const b = $('#b-sync'), t = document.createElement('div');
  t.className = 'sytip'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-label', 'زامن أجهزتك');
  t.innerHTML = `<b>بتذاكر من أكتر من جهاز؟</b><p>دوس على السحابة دي، وتقدّمك يمشي معاك على كل أجهزتك.</p><div class="row"><button class="btn sm pri" data-y>شغّل المزامنة</button><button class="btn sm ghost" data-n>تمام، فهمت</button></div>`;
  const place = () => { const r = b.getBoundingClientRect(), w = t.offsetWidth, c = r.left + r.width / 2, x = Math.max(12, Math.min(document.documentElement.clientWidth - w - 12, c - w / 2)); t.style.left = x + 'px'; t.style.top = r.bottom + 12 + 'px'; t.style.setProperty('--ax', c - x + 'px'); };
  const close = e => { tipSet({ n: e === true || (e && e.currentTarget === b) ? 2 : tipGet().n + 1, t: now() }); b.classList.remove('hint'); t.classList.add('out'); setTimeout(() => t.remove(), 220); removeEventListener('resize', place); removeEventListener('hashchange', nav); b.removeEventListener('click', close); };
  const nav = () => { if (['session', 'cards', 'duel', 'lobby', 'break'].includes(route().v)) close(); };
  document.body.appendChild(t); place(); b.classList.add('hint');
  $('[data-y]', t).onclick = () => { close(true); syncUI(); }; $('[data-n]', t).onclick = close;
  b.addEventListener('click', close); addEventListener('resize', place); addEventListener('hashchange', nav);
}

/* ---------- challenge a friend ----------
   1. Host makes an invite code BEFORE anyone answers: name + the 10 questions (5-char hash each) + a start time.
   2. Both phones wait in the lobby and open the same 10 questions at that minute (no server: each phone's own clock).
   3. When done, each sends a result code (name, questions, which were right, time); pasting the other's shows who won. */
I.duel = '<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="m16 16 4 4"/><path d="m19 21 2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="m5 14 4 4"/><path d="m7 17-3 3"/><path d="m3 19 2 2"/>';
I.copy = I.copy || '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>';
I.send = I.send || '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>';
const DUEL_N = 10;
const hid = id => { let h = 2166136261; for (const c of id) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 60466176).toString(36).padStart(5, '0'); };
let HID = null;
const byHid = h => { if (!HID) { HID = {}; Q.forEach(q => { HID[hid(q.id)] = q.id; }); } return HID[h]; };
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
const fmtT = t => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
const hhmm = ms => new Date(ms).toLocaleTimeString('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
const nOk = m => (m.match(/1/g) || []).length;
const played = d => !!(d && d.me && d.me.m);

/* codes */
const inviteCode = d => ['MMR', b64e(d.me.n || '?'), d.ids.map(hid).join(''), Math.round((d.st || 0) / 1000).toString(36), 'i'].join('.');
const resultCode = d => ['MMR', b64e(d.me.n || '?'), d.ids.map(hid).join(''), parseInt('1' + d.me.m, 2).toString(36), Math.round(d.me.t).toString(36), 'r'].join('.');
function readCode(txt) {
  txt = String(txt || '');
  const hs = s => { const a = s.toLowerCase().match(/.{5}/g) || []; return a.length && a.length * 5 === s.length ? a : null; };
  try {
    let m = txt.match(/MMR\.([\w-]+)\.([0-9a-z]+)\.([0-9a-z]+)\.([0-9a-z]+)\.([rc])\b/i);
    if (m) { const h = hs(m[2]), mm = parseInt(m[3], 36).toString(2).slice(1); if (!h || mm.length !== h.length) return null;
      return { kind: 'r', n: b64d(m[1]).slice(0, 24), ids: h.map(byHid), key: h.join(''), m: mm, t: parseInt(m[4], 36) }; }
    m = txt.match(/MMR\.([\w-]+)\.([0-9a-z]+)\.([0-9a-z]+)\.i\b/i);
    if (m) { const h = hs(m[2]); if (!h) return null;
      return { kind: 'i', n: b64d(m[1]).slice(0, 24), ids: h.map(byHid), key: h.join(''), st: parseInt(m[3], 36) * 1000 }; }
  } catch (e) {}
  return null;
}
const inviteMsg = d => `تعالى نتحدّى في Mid-Module Revision 🔥 ${DUEL_N} أسئلة${d.scope ? ` (${d.scope})` : ''}، يلا نحلهم سوا!\nافتح الموقع ← تحدّى صاحبك ← الصق الرسالة دي وابدأ على طول:\n${inviteCode(d)}`;
const resultMsg = d => `خلّصت التحدي في Mid-Module Revision: جبت ${nOk(d.me.m)}/${d.me.m.length} في ${fmtT(d.me.t)} 🔥\nالصق الرسالة دي في صفحة "تحدّى صاحبك" وشوف مين كسب:\n${resultCode(d)}`;

function copyTxt(t) {
  const fb = () => { const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); toast(ok ? 'اتنسخت ✓ ابعتها لصاحبك' : 'حدد الكود وانسخه بإيدك'); };
  try { navigator.clipboard.writeText(t).then(() => toast('اتنسخت ✓ ابعتها لصاحبك'), fb); } catch (e) { fb(); }
}
const codeBox = (code, lead) => `${lead ? `<p class="dc-lead">${lead}</p>` : ''}<div class="code-box"><code dir="ltr">${esc(code)}</code><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" data-dcopy>${ic('copy')} انسخ الرسالة</button>${navigator.share ? `<button class="btn" data-dshare>${ic('send')} ابعت</button>` : ''}</div></div>`;
function wireCode(root, msg) {
  $$('[data-dcopy]', root).forEach(b => b.onclick = () => copyTxt(msg));
  $$('[data-dshare]', root).forEach(b => b.onclick = () => navigator.share({ text: msg }).catch(() => {}));
}
const pasteBox = lead => `<div class="pastebox"><label>${lead}</label><div class="row" style="gap:8px;align-items:stretch"><textarea data-paste rows="2" dir="ltr" placeholder="MMR.…"></textarea><button class="btn pri" data-pgo>${ic('duel')} قارن</button></div></div>`;
function wirePaste(root) { $$('[data-pgo]', root).forEach(b => b.onclick = () => handleCode(($('[data-paste]', root) || {}).value)); }

function verdict(d) {
  const a = nOk(d.me.m), b = nOk(d.opp.m);
  if (a !== b) return a > b ? ['win', 'كسبت 🏆'] : ['lose', 'المرة الجاية'];
  if (Math.abs(d.me.t - d.opp.t) >= 2) return d.me.t < d.opp.t ? ['win', 'تعادل، بس انت أسرع ⚡'] : ['lose', 'تعادل، بس هو أسرع'];
  return ['tie', 'تعادل 🤝'];
}
function duelVs(d) {
  const [k, v] = verdict(d), row = (m, lbl) => `<div class="dl"><span>${lbl}</span>${m.split('').map((c, i) => `<i class="${c === '1' ? 'y' : 'n'}">${i + 1}</i>`).join('')}</div>`;
  return `<div class="vsbox ${k}"><div class="pl me"><small>انت</small><b>${nOk(d.me.m)}<em>/${d.me.m.length}</em></b><span>${ic('clock')} ${fmtT(d.me.t)}</span></div>
    <div class="vsm"><span class="vs-b">VS</span><strong>${v}</strong></div>
    <div class="pl"><small>${esc(d.opp.n)}</small><b>${nOk(d.opp.m)}<em>/${d.opp.m.length}</em></b><span>${ic('clock')} ${fmtT(d.opp.t)}</span></div></div>
    <div class="dlines">${row(d.me.m, 'انت')}${row(d.opp.m, esc(d.opp.n))}</div>`;
}

function needName(lead, cb) {
  if (S.set.nm) return cb();
  modal(`<h3>${lead}</h3><p class="muted">اكتب اسمك عشان يظهر لصاحبك في النتيجة:</p><div class="field" style="margin-top:12px"><input id="g-nm" maxlength="24" placeholder="اسمك"></div><div class="row"><button class="btn pri" id="g-go">${ic('duel')} تمام</button><span class="sp"></span><button class="btn ghost" data-close>مش دلوقتي</button></div>`,
    m => { const i = $('#g-nm', m); i.focus(); const ok = () => { const v = i.value.trim(); if (!v) return i.focus(); S.set.nm = v; save(); m.remove(); cb(); }; $('#g-go', m).onclick = ok; i.onkeydown = e => { if (e.key === 'Enter') ok(); }; });
}
/* one entry point for every pasted code: invite → lobby, friend's result → comparison */
function handleCode(txt) {
  const c = readCode(txt); if (!c) return toast('الكود مش كامل، انسخ الرسالة كلها تاني');
  if (c.ids.some(x => !x)) return toast('الكود ده من نسخة تانية من الموقع');
  const d = S.duels[c.key];
  if (c.kind === 'i') {
    if (played(d)) return duelModal(d);
    if (d) return d.role === 'host' ? go('#/lobby/' + c.key) : beginDuel(d);
    return needName(`${esc(c.n)} بيتحدّاك 🔥`, () => { S.duels[c.key] = { key: c.key, ids: c.ids, scope: '', role: 'guest', at: now(), st: c.st, host: c.n, me: { n: S.set.nm }, opp: null }; save(); beginDuel(S.duels[c.key]); });
  }
  if (played(d)) {
    if (c.n === d.me.n && c.m === d.me.m && c.t === Math.round(d.me.t)) return toast('ده الكود بتاعك انت، ابعته لصاحبك');
    d.opp = { n: c.n, m: c.m, t: c.t }; d.at = now(); save();
    if (location.hash.startsWith('#/results') || location.hash.startsWith('#/duel')) render();
    return duelModal(d);
  }
  // friend already finished and you haven't played yet
  needName(`${esc(c.n)} خلّص وجاب ${nOk(c.m)}/${c.m.length} 🔥`, () => {
    S.duels[c.key] = Object.assign(d || { key: c.key, ids: c.ids, scope: '', role: 'guest', at: now(), st: 0, host: c.n, me: { n: S.set.nm } }, { opp: { n: c.n, m: c.m, t: c.t } }); save();
    toast('صاحبك خلّص، دورك دلوقتي'); beginDuel(S.duels[c.key]);
  });
}

/* ready page: the code exists before anyone answers; each of you starts whenever you like */
function beginDuel(d) { start(d.ids, { mode: 'exam', shuffle: false, title: d.role === 'guest' && d.host ? 'تحدّي ' + d.host : 'تحدّي صاحبك', duel: { key: d.key } }); }
function vLobby(r) {
  const d = S.duels[r.p[0]]; if (!d) return go('#/duel');
  if (played(d)) { go('#/duel'); return setTimeout(() => duelModal(d), 50); }
  const host = d.role === 'host', other = host ? 'صاحبك' : esc(d.host || 'صاحبك');
  view(`
  <div class="card pad-l lobby">
    <span class="eyebrow">Challenge${d.scope ? ' · ' + esc(d.scope) : ''} · ${DUEL_N} questions</span>
    <div class="lb-pl"><div><span class="av">${esc((d.me.n || 'ا').slice(0, 1))}</span><b>انت</b></div><span class="vs-b">VS</span><div><span class="av o">${esc((host ? '؟' : d.host || '؟').slice(0, 1))}</span><b>${other}</b></div></div>
    ${d.opp ? `<p class="lb-s">${esc(d.opp.n)} خلّص وجاب <b>${nOk(d.opp.m)}/${d.opp.m.length}</b>. حل انت وشوف مين كسب.</p>` : ''}
  </div>
  ${host ? `<div class="card duel-card" id="lb-inv" style="margin-top:16px"><div class="dc-top"><span class="dc-ic">${ic('send')}</span><div><span class="eyebrow">Step 1</span><h3>ابعت الرسالة دي لصاحبك</h3></div></div>${codeBox(inviteCode(d), 'صاحبك يلصقها ويبدأ على طول. مش لازم حد يستنى التاني، ولو عايزين تحلّوا في نفس الوقت ابدأوا سوا.')}</div>` : ''}
  <div class="card duel-card" style="margin-top:16px"><div class="dc-top"><span class="dc-ic">${ic('play')}</span><div><span class="eyebrow">${host ? 'Step 2' : 'Ready'}</span><h3>ابدأ وقت ما تحب</h3></div></div>
    <p class="dc-lead">${DUEL_N} أسئلة اختيار بوقت ${Math.round(DUEL_N * 72 / 60)} دقيقة، والإجابات بتظهر في الآخر. لما تخلّص هتاخد كود نتيجتك تبعته لصاحبك وتلصق نتيجته.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" id="lb-go">${ic('play')} ابدأ الأسئلة</button><a class="btn ghost" href="#/duel">بعدين</a></div></div>`);
  if (host) wireCode($('#lb-inv'), inviteMsg(d));
  $('#lb-go').onclick = () => beginDuel(d);
}

/* results page */
function duelSave(s, rs) {
  const d = S.duels[s.duel.key]; if (!d) return null;
  if (!s.duel.saved) { d.me = { n: S.set.nm || d.me.n || 'انت', m: rs.map(r => r === 'ok' ? '1' : '0').join(''), t: (s.t1 - s.t0) / 1000 }; d.at = now(); s.duel.saved = 1; save(); }
  return d;
}
function duelCard(s, rs) {
  const d = duelSave(s, rs); if (!d) return '';
  if (!d.opp) return `<div class="card duel-card" id="dcard"><div class="dc-top"><span class="dc-ic">${ic('duel')}</span><div><span class="eyebrow">Challenge</span><h3>جبت ${nOk(d.me.m)}/${d.me.m.length} في ${fmtT(d.me.t)}</h3></div></div>
    ${codeBox(resultCode(d), 'ابعت نتيجتك لصاحبك، ولما يبعتلك نتيجته الصقها هنا تحت:')}${pasteBox('نتيجة صاحبك')}</div>`;
  return `<div class="card duel-card" id="dcard"><div class="dc-top"><span class="dc-ic">${ic('duel')}</span><div><span class="eyebrow">Challenge</span><h3>انت ضد ${esc(d.opp.n)}</h3></div></div>${duelVs(d)}${codeBox(resultCode(d), `ابعت نتيجتك لـ ${esc(d.opp.n)} عشان يشوف المقارنة عنده كمان:`)}</div>`;
}
function duelWire(s) { const d = S.duels[s.duel.key], el = $('#dcard'); if (!d || !el) return; wireCode(el, resultMsg(d)); wirePaste(el); if (d.opp && verdict(d)[0] === 'win') setTimeout(() => confetti(), 500); }
function duelModal(d) {
  if (!played(d)) return go('#/lobby/' + d.key);
  modal(`<h3 style="margin-bottom:12px">${d.opp ? 'نتيجة التحدي' : `جبت ${nOk(d.me.m)}/${d.me.m.length}، مستنيين ${d.role === 'guest' && d.host ? esc(d.host) : 'صاحبك'}`}</h3>
    ${d.opp ? duelVs(d) : codeBox(resultCode(d), 'ابعت نتيجتك لصاحبك:') + pasteBox('نتيجة صاحبك')}
    <div class="row" style="margin-top:14px;gap:8px"><button class="btn" id="d-redo">${ic('review')} شوف الأسئلة</button><span class="sp"></span><button class="btn ghost" data-close>تمام</button></div>`,
  m => { wireCode(m, resultMsg(d)); $$('[data-pgo]', m).forEach(b => b.onclick = () => { const v = $('[data-paste]', m).value; m.remove(); handleCode(v); }); $('#d-redo', m).onclick = () => { m.remove(); start(d.ids, { title: 'أسئلة التحدي', shuffle: false }); }; if (d.opp && verdict(d)[0] === 'win') confetti(); });
}

/* main page */
function vDuel() {
  const scopes = `<option value="all">كل المواد</option>${D.subjects.map(s => `<optgroup label="${esc(s.name)}"><option value="s:${s.id}">${esc(s.name)} · كل المحاضرات</option>${lecsOf(s.id).map(l => `<option value="l:${l.id}">${esc(lecName(l))} · ${esc(l.title)}</option>`).join('')}</optgroup>`).join('')}`;
  const past = Object.values(S.duels).sort((a, b) => b.at - a.at).slice(0, 8);
  const row = d => {
    const v = played(d) && d.opp ? verdict(d) : null, other = d.opp ? d.opp.n : d.role === 'guest' ? d.host : '';
    const [ico, t, sc] = v ? [v[0] === 'win' ? '🏆' : v[0] === 'tie' ? '🤝' : '💪', `انت ضد ${esc(other)}`, `${nOk(d.me.m)}<small> ضد </small>${nOk(d.opp.m)}`]
      : played(d) ? ['⏳', `مستني نتيجة ${other ? esc(other) : 'صاحبك'}`, `${nOk(d.me.m)}/${d.me.m.length}`]
      : ['🕒', 'لسه محلّتش', ''];
    return `<button class="card dp ${v ? v[0] : 'wait'}" data-k="${d.key}"><span class="dp-r">${ico}</span><div style="flex:1;min-width:0;text-align:right"><div class="li-t">${t}</div><div class="li-s">${d.scope ? esc(d.scope) + ' · ' : ''}${new Date(d.at).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short' })}</div></div><b class="dp-s">${sc}</b></button>`;
  };
  const el = view(`
  <div class="card pad-l duel-hero"><div style="flex:1;min-width:240px"><span class="eyebrow">Challenge a friend</span><h1>تحدّى صاحبك</h1>
    <p>اعمل كود وابعته لصاحبك قبل ما تبدأ، وكل واحد يحل نفس الـ ${DUEL_N} أسئلة على طول، من غير ما حد يستنى التاني. اللي يجيب أكتر يكسب، ولو تعادلتوا يكسب الأسرع.</p>
    <ol class="dsteps"><li><b>1</b>اعمل الكود</li><li><b>2</b>ابعته لصاحبك</li><li><b>3</b>تحلّوا سوا</li><li><b>4</b>بدّلوا النتايج</li></ol></div>
    <span class="dh-ic" aria-hidden="true">${ic('duel', 1.6)}</span></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card dform"><h3>${ic('play')} اعمل تحدي جديد</h3>
      <div class="field"><label for="d-nm">اسمك (هيظهر لصاحبك)</label><input id="d-nm" maxlength="24" value="${esc(S.set.nm || '')}" placeholder="مثلاً: محمد" autocomplete="nickname"></div>
      <div class="field"><label for="d-sc">الأسئلة من</label><select id="d-sc">${scopes}</select></div>
      
      <button class="btn pri" id="d-go">${ic('duel')} اعمل الكود</button><p class="muted" style="font-size:12.5px;margin:10px 0 0">${DUEL_N} أسئلة اختيار، ${Math.round(DUEL_N * 72 / 60)} دقيقة، والإجابات بتظهر في الآخر بس.</p></div>
    <div class="card dform"><h3>${ic('send')} صاحبك بعتلك كود؟</h3>
      <div class="field"><label for="d-code">الصق الرسالة هنا</label><textarea id="d-code" rows="4" dir="ltr" placeholder="MMR.…"></textarea></div>
      <button class="btn pri" id="d-in">${ic('duel')} يلا</button><p class="muted" style="font-size:12.5px;margin:10px 0 0">لو ده تحدي: هتبدأ الأسئلة على طول. لو دي نتيجته: هتظهرلك المقارنة.</p></div>
  </div>
  ${past.length ? `<div class="sec-t"><h2>تحدّياتك</h2><span class="eyebrow">${past.length} recent</span></div><div class="dpast">${past.map(row).join('')}</div>` : ''}`);
  $('#d-go').onclick = () => {
    const nm = $('#d-nm').value.trim(); if (!nm) { toast('اكتب اسمك الأول'); return $('#d-nm').focus(); }
    S.set.nm = nm;
    const v = $('#d-sc').value, pool = Q.filter(q => !q.w && q.o && q.o.length > 1 && (v === 'all' || (v[0] === 's' ? LEC[q.lec].s === v.slice(2) : q.lec === v.slice(2)))).map(q => q.id);
    if (pool.length < DUEL_N) return toast('الأسئلة هنا قليلة، اختار نطاق أكبر');
    const ids = shuffle(pool).slice(0, DUEL_N), key = ids.map(hid).join('');
    S.duels[key] = { key, ids, scope: $('#d-sc').selectedOptions[0].textContent.trim(), role: 'host', at: now(), st: 0, me: { n: nm }, opp: null }; save();
    go('#/lobby/' + key);
  };
  $('#d-in').onclick = () => handleCode($('#d-code').value);
  $$('.dp', el).forEach(b => b.onclick = () => duelModal(S.duels[b.dataset.k]));
}

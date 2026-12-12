/* ---------- question bank ---------- */
function start(ids, opt = {}) {
  ids = ids.filter(id => QI[id]); if (!ids.length) return toast('مفيش أسئلة بالاختيارات دي');
  if (opt.shuffle !== false && (opt.shuffle || S.set.shuffle)) ids = shuffle(ids);
  if (opt.n) ids = ids.slice(0, opt.n);
  SES = { ids, i: 0, ans: {}, conf: {}, elim: {}, mode: opt.mode || 'practice', title: opt.title || 'جلسة حل', t0: now(), limit: opt.mode === 'exam' ? Math.max(5, ids.length) * 72 : 0, finished: false, qt: now(), duel: opt.duel || null };
  go('#/session');
}
const B = { lecs: new Set(), type: 'all', status: 'all', src: 'all', n: 20, mode: 'practice', shuffle: true };
function vBank(r) {
  const sid = SUBJ[r.p[0]] ? r.p[0] : (S.last && LEC[S.last.lec] ? LEC[S.last.lec].s : 'micro');
  const pre = r.q.get('l'); if (r.q.get('mode') === 'exam') B.mode = 'exam';
  if (pre && LEC[pre]) { B.lecs = new Set([pre]); } else if (!B.lecs.size) B.lecs = new Set(lecsOf(sid).map(l => l.id));
  const s = SUBJ[sid];
  const rows = lecsOf(sid).map(l => { const ids = byLec[l.id] || [], a = agg(ids), w = ids.filter(id => QI[id].w).length, left = ids.filter(id => !st(id)).length, mi = ids.filter(id => ['bad', 'g'].includes(st(id))).length; return `
    <div class="card lecr lr2" data-s="${l.s}" id="r-${l.id}" ${pre === l.id ? 'style="outline:2px solid var(--s)"' : ''}>
      <span class="badge lr-b"><small>LEC</small>${esc(l.badge.replace(/^L/, ''))}</span>
      <div style="min-width:0"><div class="t"><span class="en">${esc(l.title)}</span></div><div class="s lr-s"><span>${ic('qs')}<b>${ids.length}</b> سؤال</span>${w ? `<span>${ic('note')}<b>${w}</b> Written</span>` : ''}<span>${ic('target')}دقتك <b>${a.acc}%</b></span></div></div>
      <div class="pg lr-pg">${ring(pct(a.done, ids.length), 'var(--s)', pct(a.done, ids.length) + '%', 'sm')}<div style="flex:1;min-width:0">${stack(a)}<div class="li-s" style="margin-top:6px">حليت ${a.done} من ${ids.length}</div></div></div>
      <div class="acts"><button class="btn sm pri" data-go="${l.id}">${ic('play')} ابدأ</button>${left && left < ids.length ? `<button class="btn sm" data-left="${l.id}">اللي لسه (${left})</button>` : ''}${mi ? `<button class="btn sm" data-mi="${l.id}" style="color:var(--bad)">الغلط (${mi})</button>` : ''}</div>
    </div>`; }).join('');
  const seg = (k, opts) => `<div class="seg" data-k="${k}">${opts.map(([v, t]) => `<button data-v="${v}" class="${B[k] === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const el = view(`
  <div class="ph"><div><span class="eyebrow">Question bank · ${Q.length} questions</span><h1>بنك الأسئلة</h1><p>كل الأسئلة هنا من محاضراتك بس، واتراجعت سؤال سؤال على السلايدز. اختار محاضرة وابدأ، أو اعمل امتحان على مزاجك من الجنب.</p></div></div>
  <div class="subtabs">${D.subjects.map(x => `<a href="#/bank/${x.id}" data-s="${x.id}" class="${x.id === sid ? 'on' : ''}">${emb(x.id, 'xs')}<span class="disp">${esc(x.code)}</span>${esc(x.name)}<span class="li-s" style="color:inherit;opacity:.75">${idsOfS(x.id).length}</span></a>`).join('')}</div>
  <div class="bq">
    <div><div class="bq-h" data-s="${sid}">${emb(sid)}<div style="flex:1;min-width:0"><h2>${esc(s.name)}</h2><small>${lecsOf(sid).length} محاضرات · ${nq(idsOfS(sid).length)}</small></div>${legend()}</div><div class="lecs">${rows}</div></div>
    <aside class="card builder bd2" id="bld">
      <div class="bd-h">${tile('sparkle', 'var(--crimson)')}<div><h3>اعمل جلسة على مزاجك</h3><div class="li-s">اختار المحاضرات والإعدادات وابدأ</div></div></div>
      <div class="field"><div class="row"><span class="lb bd-l">${ic('book')} المحاضرات</span><span class="sp"></span><button class="btn xs ghost" id="b-all">الكل</button><button class="btn xs ghost" id="b-none">ولا حاجة</button></div>
        ${D.subjects.map(x => `<div class="lecpick" data-s="${x.id}" style="margin-top:8px"><span class="lp-s">${esc(x.short)}</span>${lecsOf(x.id).map(l => `<button data-l="${l.id}" class="${B.lecs.has(l.id) ? 'on' : ''}">${esc(l.badge)}</button>`).join('')}</div>`).join('')}</div>
      <div class="field"><span class="lb bd-l">${ic('text')} النوع</span>${seg('type', [['all', 'الكل'], ['mcq', 'MCQ'], ['w', 'Written']])}</div>
      <div class="field"><span class="lb bd-l">${ic('flag')} الأسئلة</span>${seg('status', [['all', 'الكل'], ['new', 'اللي لسه'], ['wrong', 'الغلط والتخمين'], ['flag', 'المحفوظة']])}</div>
      <div class="field"><span class="lb bd-l">${ic('bookmark')} المصدر</span>${seg('src', [['all', 'الكل'], ['bank', 'امتحانات سابقة'], ['guide', 'أسئلة التأكيدات'], ['formative', 'Formative exam']])}</div>
      <div class="field"><span class="lb bd-l">${ic('target')} العدد <b id="b-n" class="ltr bd-n"></b></span><input type="range" class="range" id="b-range" min="5" max="100" step="5"></div>
      <div class="field"><span class="lb bd-l">${ic('clock')} الطريقة</span>${seg('mode', [['practice', 'تدريب (تشوف الإجابة على طول)'], ['exam', 'امتحان بوقت']])}</div>
      <label class="toggle"><input type="checkbox" id="b-sh" ${B.shuffle ? 'checked' : ''}>ترتيب عشوائي</label>
      <button class="btn pri" style="width:100%;margin-top:12px" id="b-go">${ic('play')} <span id="b-cnt"></span></button>
    </aside>
  </div>`);
  const pool = () => Q.filter(q => B.lecs.has(q.lec) && (B.type === 'all' || (B.type === 'w' ? q.w : !q.w)) && (B.src === 'all' || q.src === B.src) &&
    (B.status === 'all' || (B.status === 'new' ? !st(q.id) : B.status === 'wrong' ? ['bad', 'g'].includes(st(q.id)) : S.flag[q.id]))).map(q => q.id);
  const upd = () => { const n = pool().length; const rg = $('#b-range'); rg.max = Math.max(5, Math.ceil(n / 5) * 5); if (+rg.value > +rg.max) rg.value = rg.max; const k = Math.min(+rg.value, n);
    $('#b-n').textContent = n ? `${k} من ${n}` : '0'; $('#b-cnt').textContent = n ? `${B.mode === 'exam' ? 'ابدأ الامتحان' : 'ابدأ'} · ${nq(k)}` : 'مفيش أسئلة'; $('#b-go').disabled = !n; };
  $('#b-range').value = B.n; $('#b-range').oninput = e => { B.n = +e.target.value; upd(); };
  $$('.seg', el).forEach(sg => sg.onclick = e => { const b = e.target.closest('button'); if (!b) return; B[sg.dataset.k] = b.dataset.v; $$('button', sg).forEach(x => x.classList.toggle('on', x === b)); upd(); });
  $$('.lecpick button', el).forEach(b => b.onclick = () => { const id = b.dataset.l; B.lecs.has(id) ? B.lecs.delete(id) : B.lecs.add(id); b.classList.toggle('on'); upd(); });
  $('#b-all').onclick = () => { D.lectures.forEach(l => B.lecs.add(l.id)); $$('.lecpick button', el).forEach(b => b.classList.add('on')); upd(); };
  $('#b-none').onclick = () => { B.lecs.clear(); $$('.lecpick button', el).forEach(b => b.classList.remove('on')); upd(); };
  $('#b-sh').onchange = e => B.shuffle = e.target.checked;
  $('#b-go').onclick = () => { const p = pool(); start(p, { n: Math.min(B.n, p.length), mode: B.mode, shuffle: B.shuffle, title: B.mode === 'exam' ? 'امتحان تجريبي' : 'جلسة مخصوصة' }); };
  $$('[data-go]', el).forEach(b => b.onclick = () => { const l = LEC[b.dataset.go]; start(byLec[l.id], { title: lecName(l) }); });
  $$('[data-left]', el).forEach(b => b.onclick = () => { const l = LEC[b.dataset.left]; start(byLec[l.id].filter(id => !st(id)), { title: lecName(l) + ' · اللي لسه' }); });
  $$('[data-mi]', el).forEach(b => b.onclick = () => { const l = LEC[b.dataset.mi]; start(byLec[l.id].filter(id => ['bad', 'g'].includes(st(id))), { title: lecName(l) + ' · الغلط' }); });
  upd();
  if (pre) setTimeout(() => { const x = $('#r-' + pre); x && x.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60);
}

/* ---------- session ---------- */
function optOrder(q) {
  if (!SES.ord) SES.ord = {};
  if (!SES.ord[q.id]) { const fixed = !S.set.shuffle || q.o.some(o => /all of the above|none of the above|both|a and b|b and c|a & b|all the above|^[a-e] and [a-e]/i.test(o.t)); SES.ord[q.id] = fixed ? q.o.map(o => o.l) : shuffle(q.o.map(o => o.l)); }
  return SES.ord[q.id].map(L => q.o.find(o => o.l === L));
}
function vSession() {
  const s = SES; if (!s) return go('#/bank'); if (s.finished) return go('#/results');
  const id = s.ids[s.i], q = QI[id], l = LEC[q.lec], exam = s.mode === 'exam';
  const a = s.ans[id], answered = !!a && !exam && (!q.w || a.res);
  const opts = q.w ? [] : optOrder(q); const multi = q.a && q.a.length > 1;
  const disp = L => { const k = opts.findIndex(o => o.l === L); return k < 0 ? L : 'ABCDEFG'[k]; };
  let body = '';
  if (!q.w) {
    body = `<div class="opts">${opts.map((o, k) => { const L = 'ABCDEFG'[k]; let cls = ''; const picked = a && a.pick.includes(o.l);
      if (answered) cls = q.a.includes(o.l) ? 'ok' : picked ? 'bad' : 'dim'; else if (picked) cls = 'sel';
      if (s.elim[id] && s.elim[id][o.l] && !answered) cls += ' elim';
      const mk = answered ? (q.a.includes(o.l) ? `<span class="mk" style="color:var(--ok)">${ic('check', 2.6)}</span>` : picked ? `<span class="mk" style="color:var(--bad)">${ic('x', 2.6)}</span>` : '') : '';
      return `<button class="opt ${cls}" data-o="${o.l}" ${answered ? 'disabled' : ''}><span class="L">${L}</span><span class="tx">${esc(o.t)}</span>${mk}${!answered && !exam ? `<span class="x" data-el="${o.l}" title="استبعد">${ic('x')}</span>` : ''}</button>`; }).join('')}</div>`;
  } else {
    const shown = a && a.shown;
    body = `${!shown ? `<textarea class="wrin" id="wr" placeholder="جاوب في دماغك أو اكتب هنا الأول (اختياري)…">${esc((a && a.txt) || '')}</textarea>` : ''}
      ${shown ? `<div class="eyebrow" style="margin:4px 0 8px">Model answer · الإجابة النموذجية</div><div class="model"><ul style="margin:0;padding-left:18px">${(q.ma || []).map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>${a.txt ? `<div class="li-s" style="margin-top:10px">إجابتك:</div><div class="model" style="opacity:.8;white-space:pre-line">${esc(a.txt)}</div>` : ''}
        ${!a.res ? `<div class="li-s" style="margin-top:14px">قارن بالإجابة النموذجية وقيّم نفسك:</div><div class="selfg"><button class="btn" data-sg="ok" style="color:var(--ok)">${ic('check')} عرفتها كلها</button><button class="btn" data-sg="g" style="color:var(--guess)">عرفت جزء</button><button class="btn" data-sg="bad" style="color:var(--bad)">${ic('x')} معرفتهاش</button></div>` : ''}` : ''}`;
  }
  let fb = '';
  if (answered && !q.w) {
    const r = a.res; const right = q.a.split('').map(L => `${disp(L)}. ${q.o.find(o => o.l === L).t}`).join(' · ');
    fb = `<div class="fb ${r}"><h4>${r === 'ok' ? `${ic('check', 2.6)} صح!${a.combo >= 3 ? `<span class="combo">🔥 ${a.combo} صح ورا بعض</span>` : ''}` : r === 'g' ? `${ic('check', 2.6)} صح، بس كنت بتخمّن` : a.idk ? `${ic('qs', 2.4)} ولا يهمك، دي الإجابة` : `${ic('x', 2.6)} غلط`}</h4>${r !== 'ok' ? `<div class="li-s">${r === 'g' ? 'هيرجعلك في المراجعة عشان تثبّته.' : a.idk ? 'اتضاف للمراجعة وهيظهرلك تاني على طول. الإجابة الصح:' : 'الإجابة الصح:'}</div>` : ''}${r === 'bad' ? `<div class="x" style="font-weight:600;color:var(--ink)">${esc(right)}</div>` : ''}${q.x ? `<div class="x">${esc(q.x)}</div>` : ''}${q.ai ? `<div class="ai">${ic('sparkle')} الإجابة دي مقترحة من Claude، مش من الكي الرسمي. راجعها على المحاضرة.</div>` : ''}</div>`;
  }
  const done = s.ids.filter(x => s.ans[x] && (exam || !QI[x].w || s.ans[x].res)).length;
  const el = view(`<div class="ses" data-s="${l.s}">
    <div class="ses-top"><button class="btn sm ghost" id="s-quit">${ic('x')} ${exam ? 'إنهاء' : 'خروج'}</button><div class="pr"><i style="width:${pct(done, s.ids.length)}%"></i></div><span class="n">${s.i + 1} / ${s.ids.length}</span>${exam ? '<span class="tmr" id="tmr"></span>' : ''}</div>
    <div class="card qcard">
      <div class="qmeta"><span class="badge">${esc(SUBJ[l.s].short)} ${esc(l.badge)}</span><span class="pill src">${esc(SRC[q.src] || q.src)}</span>${q.tag && q.tag !== 'Weekly Qs' && q.tag !== SRC[q.src] ? `<span class="pill">${esc(q.tag)}</span>` : ''}${q.doc ? '<span class="pill doc">الدكتورة قالت عليه</span>' : ''}${q.w ? '<span class="pill">Written</span>' : multi ? '<span class="pill">اختار أكتر من إجابة</span>' : ''}<span class="sp"></span>
        <button class="btn xs ghost" id="s-flag" style="${S.flag[id] ? 'color:#E0A800' : ''}">${ic('bookmark')}${S.flag[id] ? 'محفوظ' : 'احفظ'}</button><button class="btn xs ghost" id="s-note">${ic('note')}ملاحظة</button></div>
      <p class="qtext">${esc(q.q)}</p>
      ${q.pics ? `<div class="qpics">${q.pics.map(p => `<img src="${p}" alt="figure" loading="lazy">`).join('')}</div>` : ''}
      ${body}
      ${!q.w && !answered ? `<div class="qbar">${S.set.conf && !exam ? `<button class="guess ${s.conf[id] ? 'on' : ''}" id="s-g">${ic('sparkle')} بخمّن</button>` : ''}${!exam ? `<button class="idk" id="s-idk">${ic('qs')} مش عارف</button>` : ''}${multi && !exam ? `<button class="btn sm pri" id="s-sub" ${a && a.pick ? '' : 'disabled'}>جاوب</button>` : ''}</div>` : ''}
      ${q.w && !(a && a.shown) ? `<div class="qbar"><button class="btn pri" id="s-show">${ic('eye')} شوف الإجابة النموذجية</button>${!exam ? `<button class="idk" id="s-idk">${ic('qs')} مش عارف</button>` : ''}</div>` : ''}
      ${fb}
      <div class="notebox" id="nb" ${S.note[id] ? '' : 'hidden'}><textarea id="nt" placeholder="اكتب ملاحظتك على السؤال ده…">${esc(S.note[id] || '')}</textarea></div>
    </div>
    <div class="nav-q"><button class="btn" id="s-prev" ${s.i ? '' : 'disabled'}>${ic('chevR')} السابق</button><span class="sp"></span>${s.i === s.ids.length - 1 ? `<button class="btn pri" id="s-end">${ic('check')} خلصت · شوف النتيجة</button>` : `<button class="btn ${answered || exam ? 'pri' : ''}" id="s-next">التالي ${ic('chevL')}</button>`}</div>
    ${exam ? `<div class="qgrid">${s.ids.map((x, k) => `<button data-j="${k}" class="${s.ans[x] ? 'a' : ''} ${k === s.i ? 'cur' : ''} ${S.flag[x] ? 'fl' : ''}">${k + 1}</button>`).join('')}</div>` : ''}
    <div class="keys"><span><span class="kbd">1</span>–<span class="kbd">5</span> اختار</span><span><span class="kbd">G</span> بخمّن</span><span><span class="kbd">0</span> مش عارف</span><span><span class="kbd">Enter</span> التالي</span><span><span class="kbd">←</span><span class="kbd">→</span> تنقّل</span><span><span class="kbd">F</span> احفظ</span></div>
  </div>`);
  const answer = pick => {
    if (exam) { s.ans[id] = { pick }; save(); return render(); }
    const res = q.a.split('').sort().join('') === pick.split('').sort().join('') ? (s.conf[id] ? 'g' : 'ok') : 'bad';
    s.combo = res === 'ok' ? (s.combo || 0) + 1 : 0; s.ans[id] = { pick, res, combo: s.combo }; S.time[today()] = (S.time[today()] || 0) + Math.min(180, (now() - s.qt) / 1000); record(id, res, pick);
    if (res === 'ok' && Object.values(s.ans).filter(x => x.res === 'ok').length % 10 === 0) confetti(40); else if (s.combo && s.combo % 5 === 0) confetti(24);
    render();
  };
  $$('.opt', el).forEach(b => b.onclick = e => {
    if (e.target.closest('[data-el]')) { const L = e.target.closest('[data-el]').dataset.el; s.elim[id] = s.elim[id] || {}; s.elim[id][L] = !s.elim[id][L]; return render(); }
    const L = b.dataset.o;
    if (multi) { const cur = (a && a.pick) || ''; const np = cur.includes(L) ? cur.replace(L, '') : cur + L; s.ans[id] = { pick: np }; if (exam) save(); render(); }
    else answer(L);
  });
  $$('.opt', el).forEach(b => b.oncontextmenu = e => { if (answered || exam) return; e.preventDefault(); const L = b.dataset.o; s.elim[id] = s.elim[id] || {}; s.elim[id][L] = !s.elim[id][L]; render(); });
  const sub = $('#s-sub'); if (sub) sub.onclick = () => answer(s.ans[id].pick);
  const g = $('#s-g'); if (g) g.onclick = () => { s.conf[id] = !s.conf[id]; g.classList.toggle('on'); };
  const idk = $('#s-idk'); if (idk) idk.onclick = () => { s.ans[id] = q.w ? { shown: 1, txt: ($('#wr') || {}).value || '', res: 'bad', idk: 1 } : { pick: '', res: 'bad', idk: 1 }; record(id, 'bad', ''); S.time[today()] = (S.time[today()] || 0) + Math.min(180, (now() - s.qt) / 1000); render(); };
  const sh = $('#s-show'); if (sh) sh.onclick = () => { s.ans[id] = { shown: 1, txt: ($('#wr') || {}).value || '' }; render(); };
  $$('[data-sg]', el).forEach(b => b.onclick = () => { const res = b.dataset.sg; s.ans[id].res = res; if (!exam) { record(id, res); S.time[today()] = (S.time[today()] || 0) + Math.min(300, (now() - s.qt) / 1000); } render(); });
  const wr = $('#wr'); if (wr) wr.oninput = () => { s.ans[id] = Object.assign(s.ans[id] || {}, { txt: wr.value }); };
  $('#s-flag').onclick = () => { S.flag[id] = !S.flag[id]; if (!S.flag[id]) delete S.flag[id]; save(); toast(S.flag[id] ? 'اتحفظ في المحفوظة' : 'اتشال من المحفوظة'); render(); };
  $('#s-note').onclick = () => { const nb = $('#nb'); nb.hidden = !nb.hidden; if (!nb.hidden) $('#nt').focus(); };
  $('#nt').oninput = e => { const v = e.target.value.trim(); if (v) S.note[id] = e.target.value; else delete S.note[id]; save(); };
  const mv = d => { const j = s.i + d; if (j < 0 || j >= s.ids.length) return; s.i = j; s.qt = now(); render(); };
  $('#s-prev').onclick = () => mv(-1);
  const nx = $('#s-next'); if (nx) nx.onclick = () => mv(1);
  const en = $('#s-end'); if (en) en.onclick = () => finish();
  $('#s-quit').onclick = () => { if (exam) finish(); else { if (Object.keys(s.ans).length) finish(true); else { SES = null; go('#/bank'); } } };
  $$('[data-j]', el).forEach(b => b.onclick = () => { s.i = +b.dataset.j; render(); });
  $$('.qpics img', el).forEach(im => im.onclick = () => lightbox(im.src));
  const key = e => {
    if (/TEXTAREA|INPUT/.test(document.activeElement.tagName)) return;
    const k = e.key.toLowerCase();
    if (/^[1-7]$/.test(k) && !q.w && !answered) { const o = opts[+k - 1]; if (o) $(`.opt[data-o="${o.l}"]`).click(); }
    else if (/^[a-g]$/.test(k) && k !== 'f' && k !== 'g' && !q.w && !answered) { const o = opts['abcdefg'.indexOf(k)]; if (o) $(`.opt[data-o="${o.l}"]`).click(); }
    else if ((k === '0' || k === '?') && $('#s-idk')) $('#s-idk').click();
    else if (k === 'g' && $('#s-g')) $('#s-g').click();
    else if (k === 'f') $('#s-flag').click();
    else if (k === 'enter') { if ($('#s-sub') && !$('#s-sub').disabled) $('#s-sub').click(); else if (q.w && $('#s-show')) $('#s-show').click(); else if (nx) nx.click(); else if (en) en.click(); }
    else if (e.key === 'ArrowLeft') mv(1); else if (e.key === 'ArrowRight') mv(-1);
    else if (k === 'escape') $('#s-quit').click();
  };
  addEventListener('keydown', key); cleanup.push(() => removeEventListener('keydown', key));
  if (exam) { const t = setInterval(tick, 1000); tick(); cleanup.push(() => clearInterval(t)); }
}
function tick() {
  const s = SES, el = $('#tmr'); if (!s || !el) return;
  const left = Math.max(0, s.limit - Math.floor((now() - s.t0) / 1000));
  el.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; el.classList.toggle('low', left < 60);
  if (!left) { toast('الوقت خلص!'); finish(true); }
}
function finish(force) {
  const s = SES; if (!s) return;
  const left = s.ids.filter(id => !s.ans[id]).length;
  if (!force && left) return modal(`<h3>لسه ${nq(left)} من غير إجابة</h3><p class="muted">تخلّص وتشوف النتيجة برضه؟</p><div class="row" style="margin-top:12px"><button class="btn pri" id="mfin">${ic('check')} أيوه خلّص</button><span class="sp"></span><button class="btn ghost" data-close>أكمّل حل</button></div>`, m => { $('#mfin', m).onclick = () => { m.remove(); finish(true); }; });
  if (s.mode === 'exam') s.ids.forEach(id => { const a = s.ans[id], q = QI[id]; if (!a || q.w) return; a.res = q.a.split('').sort().join('') === (a.pick || '').split('').sort().join('') ? 'ok' : 'bad'; record(id, a.res, a.pick); });
  s.finished = true; s.t1 = now(); if (s.mode === 'exam') S.time[today()] = (S.time[today()] || 0) + (s.t1 - s.t0) / 1000; save();
  go('#/results');
}
function vResults() {
  const s = SES; if (!s || !s.finished) return go('#/bank');
  const rs = s.ids.map(id => (s.ans[id] && s.ans[id].res) || 'skip');
  const ok = rs.filter(r => r === 'ok').length, g = rs.filter(r => r === 'g').length, bad = rs.filter(r => r === 'bad').length, sk = rs.filter(r => r === 'skip').length;
  const score = pct(ok + g, s.ids.length);
  if (score >= 80) setTimeout(() => confetti(), 300);
  const per = {}; s.ids.forEach((id, k) => { const L = QI[id].lec; per[L] = per[L] || { n: 0, ok: 0 }; per[L].n++; if (['ok', 'g'].includes(rs[k])) per[L].ok++; });
  const msg = score >= 85 ? 'عاش! مستوى ممتاز' : score >= 70 ? 'شغل حلو، كمّل' : score >= 50 ? 'قربت، راجع الغلط' : 'متقلقش، راجع الملخص وارجع تاني';
  const mins = Math.max(1, Math.round((s.t1 - s.t0) / 6e4));
  const el = view(`
  ${s.duel ? duelCard(s, rs) : ''}
  <div class="card pad-l res-hero">${ring(score, score >= 70 ? 'var(--ok)' : score >= 50 ? 'var(--guess)' : 'var(--bad)', score + '%')}
    <div style="flex:1;min-width:220px"><span class="eyebrow">${esc(s.mode === 'exam' ? 'Mock exam' : 'Practice')} · ${esc(s.title)}</span><h1>${score >= 70 ? 'Well done' : 'Keep going'}</h1><p style="margin:6px 0 0;font-weight:700">${msg}</p>
      <div class="legend" style="margin-top:10px"><span><i style="background:var(--ok)"></i>صح ${ok}</span><span><i style="background:var(--guess)"></i>تخمين ${g}</span><span><i style="background:var(--bad)"></i>غلط ${bad}</span>${sk ? `<span><i style="background:var(--paper-2)"></i>سبتهم ${sk}</span>` : ''}<span>${ic('clock')} ${mins} دقيقة</span></div></div>
    <div class="row" style="flex-wrap:wrap"><button class="btn pri" id="r-wrong" ${bad + g ? '' : 'disabled'}>${ic('review')} حل الغلط تاني</button><button class="btn" id="r-again">${ic('shuffle')} نفس الجلسة</button><a class="btn ghost" href="#/bank">بنك الأسئلة</a></div>
  </div>
  ${Object.keys(per).length > 1 ? `<div class="card" style="margin-top:16px"><h3 style="font-size:16px;margin-bottom:8px">حسب المحاضرة</h3>${Object.entries(per).map(([L, v]) => `<div class="acc-row" data-s="${LEC[L].s}"><span>${esc(lecName(LEC[L]))}</span><div class="bar"><i style="width:${pct(v.ok, v.n)}%;background:var(--s)"></i></div><span>${v.ok}/${v.n}</span></div>`).join('')}</div>` : ''}
  <div class="row" style="margin:24px 0 10px"><h3 style="font-size:17px">راجع إجاباتك</h3><span class="sp"></span><div class="seg" id="rf"><button data-v="all" class="on">الكل</button><button data-v="bad">الغلط</button><button data-v="g">التخمين</button></div></div>
  <div class="rlist" id="rl"></div>`);
  const paint = f => { $('#rl').innerHTML = s.ids.map((id, k) => [id, k]).filter(([id, k]) => f === 'all' || rs[k] === f).map(([id, k]) => { const q = QI[id], a = s.ans[id], r = rs[k];
    const right = q.w ? (q.ma || []).join(' · ') : q.a.split('').map(L => `${L}. ${(q.o.find(o => o.l === L) || {}).t}`).join(' · ');
    const yours = a && a.pick && !q.w && r === 'bad' ? `<div class="a" style="color:var(--bad)">Yours: ${esc(a.pick.split('').map(L => (q.o.find(o => o.l === L) || {}).t).join(' · '))}</div>` : '';
    return `<div class="card ritem"><span class="dot" style="background:${r === 'ok' ? 'var(--ok)' : r === 'g' ? 'var(--guess)' : r === 'bad' ? 'var(--bad)' : 'var(--new)'}">${k + 1}</span><div style="flex:1;min-width:0"><div class="q">${esc(q.q)}</div>${yours}<div class="a"><b style="color:var(--ok)">✓</b> ${esc(right)}</div>${q.x ? `<div class="a">${esc(q.x)}</div>` : ''}</div><button class="btn xs ghost" data-fl="${id}" style="${S.flag[id] ? 'color:#E0A800' : ''}">${ic('bookmark')}</button></div>`; }).join('') || '<p class="muted">مفيش حاجة هنا.</p>';
    $$('[data-fl]').forEach(b => b.onclick = () => { const id = b.dataset.fl; S.flag[id] = !S.flag[id]; if (!S.flag[id]) delete S.flag[id]; save(); b.style.color = S.flag[id] ? '#E0A800' : ''; toast(S.flag[id] ? 'اتحفظ' : 'اتشال'); }); };
  $('#rf').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#rf button').forEach(x => x.classList.toggle('on', x === b)); paint(b.dataset.v); };
  paint('all'); if (s.duel) duelWire(s);
  $('#r-wrong').onclick = () => start(s.ids.filter((id, k) => ['bad', 'g'].includes(rs[k])), { title: s.title + ' · الغلط', mode: 'practice' });
  $('#r-again').onclick = () => start(s.ids, { title: s.title, mode: s.mode });
}

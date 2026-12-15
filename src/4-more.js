/* ---------- smart review ---------- */
function vReview() {
  const d = due(), tracked = Object.keys(S.srs).filter(id => QI[id]).length;
  const boxes = [1, 2, 3, 4, 5].map(b => Object.keys(S.srs).filter(id => QI[id] && S.srs[id].b === b).length);
  const soon = Object.keys(S.srs).filter(id => QI[id] && S.srs[id].d > now() && S.srs[id].d < now() + DAY).length;
  view(`
  <div class="ph"><div><span class="eyebrow">Spaced review</span><h1>المراجعة الذكية</h1><p>أي سؤال تغلط فيه أو تقول عليه “مش عارف” بيظهر هنا على طول. لما تحله صح في المراجعة بيبعد شوية (يوم ← يومين ← 3 ← 5)، والسؤال اللي خمّنته بيرجع بعد 12 ساعة. ومفيش سؤال بيتأجل بعد يوم ${esc(new Date(lastCall()).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }))}، يعني آخر يوم قبل الامتحان تقدر تراجع كل حاجة.</p></div></div>
  <div class="grid g3">
    <div class="card stat"><div class="bigico" style="background:var(--crimson-soft);color:var(--crimson)">${ic('review')}</div><div><h3 style="font-size:28px;font-family:var(--f-disp);font-weight:400">${d.length}</h3><p>مستنيين دلوقتي</p></div></div>
    <div class="card stat"><div class="bigico" style="background:var(--guess-soft);color:var(--guess)">${ic('clock')}</div><div><h3 style="font-size:28px;font-family:var(--f-disp);font-weight:400">${soon}</h3><p>هييجوا خلال 24 ساعة</p></div></div>
    <div class="card stat"><div class="bigico" style="background:var(--ok-soft);color:var(--ok)">${ic('target')}</div><div><h3 style="font-size:28px;font-family:var(--f-disp);font-weight:400">${tracked}</h3><p>سؤال في المراجعة</p></div></div>
  </div>
  <div class="card" style="margin-top:16px"><div class="row" style="margin-bottom:12px"><h3 style="font-size:16px">الصناديق</h3><span class="sp"></span><span class="li-s">كل ما السؤال يعلى، بيرجعلك بعد مدة أطول</span></div>
    <div class="boxes">${boxes.map((n, i) => `<div><b>${n}</b><small>Box ${i + 1} · ${i ? BOX[i + 1] + 'd' : 'now'}</small></div>`).join('')}</div></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3 style="font-size:16px">راجع بالأسئلة</h3><p class="muted" style="margin:6px 0 14px">نفس شكل الحل العادي، بالاختيارات.</p><button class="btn pri" id="rv-q" ${d.length ? '' : 'disabled'}>${ic('play')} ابدأ ${d.length ? `(${d.length})` : ''}</button></div>
    <div class="card"><h3 style="font-size:16px">راجع بالكروت</h3><p class="muted" style="margin:6px 0 14px">شوف السؤال، افتكر الإجابة، اقلب الكارت وقيّم نفسك.</p><a class="btn" href="#/cards?due=1" ${d.length ? '' : 'style="pointer-events:none;opacity:.45"'}>${ic('cards')} الكروت</a> <a class="btn ghost" href="#/cards">كروت لمحاضرة معيّنة</a></div>
  </div>`);
  $('#rv-q').onclick = () => start(d, { title: 'المراجعة الذكية', shuffle: true });
}

/* ---------- flashcards ---------- */
let FC = null;
function vCards(r) {
  const lid = r.q.get('l'), dueOnly = r.q.get('due');
  if (!lid && !dueOnly) {
    view(`<div class="ph"><div><span class="eyebrow">Flashcards</span><h1>الكروت</h1><p>اختار محاضرة. هتشوف السؤال، تفتكر الإجابة، تقلب الكارت، وتقيّم نفسك. التقييم بيظبط المراجعة الذكية لوحده.</p></div></div>
      ${D.subjects.map(s => `<div class="lib-s" data-s="${s.id}"><div class="lib-h">${emb(s.id)}<span class="code" style="font-size:32px">${esc(s.code)}</span></div><div class="grid g3">${lecsOf(s.id).map(l => `<a class="card stat" data-s="${l.s}" href="#/cards?l=${l.id}"><span class="badge">${esc(l.badge)}</span><div style="min-width:0"><div class="li-t ltr" style="text-align:right">${esc(l.title)}</div><div class="li-s">${byLec[l.id].length} كارت</div></div></a>`).join('')}</div></div>`).join('')}`);
    return;
  }
  const fkey = (lid || '') + (dueOnly || '');
  if (!FC || FC.key !== fkey) { const ids = dueOnly ? due() : shuffle(byLec[lid] || []); if (!ids.length) { toast('مفيش كروت مستنية'); return go('#/review'); } FC = { key: fkey, ids: shuffle(ids), i: 0, flip: false, n: [0, 0, 0, 0] }; }
  const f = FC;
  if (f.i >= f.ids.length) {
    view(`<div class="card pad-l empty"><div class="bigico" style="background:var(--ok-soft);color:var(--ok)">${ic('check')}</div><h3>خلصت ${f.ids.length} كارت 👏</h3><p>معرفتهاش ${f.n[0]} · صعبة ${f.n[1]} · كويس ${f.n[2]} · سهلة ${f.n[3]}</p><div class="row" style="justify-content:center"><button class="btn pri" id="fc-again">${ic('shuffle')} تاني</button><a class="btn" href="#/review">المراجعة</a></div></div>`);
    $('#fc-again').onclick = () => { FC = null; render(); }; return confetti();
  }
  const q = QI[f.ids[f.i]], l = LEC[q.lec];
  const back = q.w ? `<ul style="margin:0;padding-left:18px">${(q.ma || []).map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : `<div style="font-size:19px;font-weight:600;color:var(--ok)">${esc(q.a.split('').map(L => (q.o.find(o => o.l === L) || {}).t).join(' · '))}</div>${q.x ? `<p class="muted" style="margin-top:12px">${esc(q.x)}</p>` : ''}`;
  const el = view(`<div class="flash" data-s="${l.s}">
    <div class="ses-top"><a class="btn sm ghost" href="#/review">${ic('x')} خروج</a><div class="pr"><i style="width:${pct(f.i, f.ids.length)}%"></i></div><span class="n">${f.i + 1} / ${f.ids.length}</span></div>
    <div class="fc ${f.flip ? 'flip' : ''}" id="fc">
      <div class="face"><div class="qmeta"><span class="badge">${esc(SUBJ[l.s].short)} ${esc(l.badge)}</span></div><p class="qtext">${esc(q.q)}</p>${q.pics ? `<div class="qpics">${q.pics.map(p => `<img src="${p}" alt="">`).join('')}</div>` : ''}${!q.w ? `<ul class="ltr" style="color:var(--muted);font-size:14px;margin:0;padding-left:18px">${q.o.map(o => `<li>${esc(o.t)}</li>`).join('')}</ul>` : ''}<div class="hint">دوس أو Space عشان تقلب</div></div>
      <div class="face back"><div class="eyebrow" style="margin-bottom:12px">Answer · الإجابة</div><div class="ltr" style="font-family:var(--f-en)">${back}</div><div class="hint">قيّم نفسك تحت</div></div>
    </div>
    <div class="rate" ${f.flip ? '' : 'style="visibility:hidden"'}><button class="btn" data-r="0" style="color:var(--bad)">معرفتهاش<small>10m</small></button><button class="btn" data-r="1" style="color:var(--guess)">صعبة<small>1d</small></button><button class="btn" data-r="2" style="color:var(--ok)">كويس<small>3d+</small></button><button class="btn" data-r="3" style="color:var(--violet)">سهلة<small>7d+</small></button></div>
  </div>`);
  const flip = () => { f.flip = !f.flip; $('#fc').classList.toggle('flip', f.flip); $('.rate').style.visibility = f.flip ? 'visible' : 'hidden'; };
  $('#fc').onclick = flip;
  const rate = g => { const id = f.ids[f.i]; f.n[g]++; schedule(id, g); S.a[id] = S.a[id] || { r: g >= 2 ? 'ok' : g === 1 ? 'g' : 'bad', t: now() }; S.days[today()] = (S.days[today()] || 0) + 1; save(); f.i++; f.flip = false; render(); };
  $$('[data-r]', el).forEach(b => b.onclick = () => rate(+b.dataset.r));
  const key = e => { if (e.key === ' ') { e.preventDefault(); flip(); } else if (f.flip && /^[1-4]$/.test(e.key)) rate(+e.key - 1); };
  addEventListener('keydown', key); cleanup.push(() => removeEventListener('keydown', key));
}

/* ---------- lists ---------- */
function listView(title, eb, sub, ids, empty, btn) {
  const groups = {}; ids.forEach(id => (groups[QI[id].lec] = groups[QI[id].lec] || []).push(id));
  const el = view(`<div class="ph"><div><span class="eyebrow">${eb}</span><h1>${title}</h1><p>${sub}</p></div><span class="sp"></span>${ids.length ? `<button class="btn pri" id="l-go">${ic('play')} ${btn} (${ids.length})</button>` : ''}</div>
    ${ids.length ? Object.entries(groups).map(([L, list]) => `<div class="card" style="margin-bottom:14px;padding:12px" data-s="${LEC[L].s}"><div class="row" style="padding:6px 8px 10px"><span class="badge" style="min-width:auto;height:30px;font-size:14px;border-radius:9px">${esc(SUBJ[LEC[L].s].short)} ${esc(LEC[L].badge)}</span><span class="li-t ltr">${esc(LEC[L].title)}</span><span class="sp"></span><button class="btn xs" data-g="${L}">${ic('play')} حلهم</button></div>
      ${list.map(id => `<div class="qli"><span class="st-dot ${st(id)}"></span><div class="q">${esc(QI[id].q)}${S.note[id] ? `<div class="li-s" style="margin-top:4px">📝 ${esc(S.note[id])}</div>` : ''}</div></div>`).join('')}</div>`).join('')
      : `<div class="card empty"><div class="bigico">${ic('check')}</div><h3>${empty[0]}</h3><p>${empty[1]}</p><a class="btn pri" href="#/bank">${ic('play')} ابدأ حل</a></div>`}`);
  const b = $('#l-go'); if (b) b.onclick = () => start(ids, { title });
  $$('[data-g]', el).forEach(x => x.onclick = () => start(groups[x.dataset.g], { title }));
}
const vMistakes = () => listView('غلطاتي', 'Mistakes', 'أي سؤال غلطت فيه أو خمّنته بيروح هنا. حله صح من غير تخمين ويطلع لوحده.', mistakes(), ['مفيش غلطات', 'لما تغلط أو تخمّن في سؤال هيظهر هنا عشان ترجعله.'], 'إعادة الغلط');
const vSaved = () => listView('المحفوظة', 'Saved', 'الأسئلة اللي حفظتها عشان ترجعلها.', Q.filter(q => S.flag[q.id]).map(q => q.id), ['مفيش أسئلة محفوظة', 'دوس “احفظ” على أي سؤال وهتلاقيه هنا.'], 'حلهم');

/* ---------- dashboard ---------- */
function heat() {
  const cells = [], end = new Date(), st0 = new Date(end - (17 * 7 - 1 + end.getDay()) * DAY);
  for (let t = +st0; t <= +end; t += DAY) { const n = S.days[today(t)] || 0; cells.push(`<i data-l="${n ? n < 10 ? 1 : n < 25 ? 2 : n < 50 ? 3 : 4 : 0}" title="${today(t)}: ${n}"></i>`); }
  return `<div class="heat">${cells.join('')}</div>`;
}
function vDash() {
  const all = agg(Q.map(q => q.id)), mins = Math.round(Object.values(S.time).reduce((a, b) => a + b, 0) / 60);
  const l7 = [...Array(7)].map((_, i) => { const t = now() - (6 - i) * DAY; return { d: new Date(t).toLocaleDateString('ar-EG', { weekday: 'short' }), n: S.days[today(t)] || 0 }; }); const mx = Math.max(10, ...l7.map(x => x.n));
  const sumsDone = D.sums.filter(s => sumRead(s.id) === 100).length;
  view(`<div class="ph"><div><span class="eyebrow">Dashboard</span><h1>الداشبورد</h1><p>دقتك في كل مادة ومحاضرة، وأيام مذاكرتك. ركّز على الأحمر.</p></div></div>
  <div class="grid g4">
    <div class="card kpi"><b>${all.done}</b><small>سؤال حليتهم من ${Q.length}</small></div>
    <div class="card kpi"><b>${all.acc}%</b><small>دقتك</small></div>
    <div class="card kpi"><b>${streak()}</b><small>ستريك</small></div>
    <div class="card kpi"><b>${sumsDone}/${D.sums.length}</b><small>ملخصات خلصتها · ${mins} دقيقة حل</small></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3 style="font-size:16px;margin-bottom:14px">آخر 7 أيام</h3><div class="bars7">${l7.map(x => `<div><b>${x.n || ''}</b><i style="height:${x.n / mx * 100}%"></i><small>${x.d}</small></div>`).join('')}</div></div>
    <div class="card"><h3 style="font-size:16px;margin-bottom:14px">آخر 4 شهور</h3>${heat()}<div class="legend" style="margin-top:10px"><span>أقل</span>${[0, 1, 2, 3, 4].map(l => `<span class="heat" style="display:inline-grid;grid-template-rows:13px"><i data-l="${l}"></i></span>`).join('')}<span>أكتر</span></div></div>
  </div>
  <div class="card" style="margin-top:16px"><div class="row" style="margin-bottom:8px"><h3 style="font-size:16px">حسب المحاضرة</h3><span class="sp"></span>${legend()}</div>
    ${D.subjects.map(s => `<div style="margin-top:14px" data-s="${s.id}"><div class="row"><span class="disp" style="color:var(--s);font-size:18px">${esc(s.code)}</span><span class="li-s">دقتك ${agg(idsOfS(s.id)).acc}%</span></div>${lecsOf(s.id).map(l => { const a = agg(byLec[l.id]); return `<a class="acc-row" href="#/bank/${s.id}?l=${l.id}" style="grid-template-columns:200px minmax(0,1fr) 60px"><span class="ltr" style="text-align:right">${esc(l.label)} · ${esc(l.title.length > 22 ? l.title.slice(0, 21) + '…' : l.title)}</span>${stack(a)}<span>${a.done ? a.acc + '%' : '—'}</span></a>`; }).join('')}</div>`).join('')}
  </div>`);
}

/* ---------- settings / more ---------- */
function vMore() {
  const it = (h, i, c, t, s, id = '') => `<a class="card stat mi" href="${h}" style="--t:${TC[c]}"${id ? ` id="${id}"` : ''}>${tile(i, c)}<div style="flex:1;min-width:0"><h3>${t}</h3><p>${s}</p></div><span class="mi-go">${ic('chevL')}</span></a>`;
  view(`<div class="ph"><div><span class="eyebrow">More</span><h1>المزيد</h1></div></div><div class="grid g2">
    ${it('#/mistakes', 'mist', 'red', 'غلطاتي', `${nq(mistakes().length)}`)}${it('#/saved', 'bookmark', 'gold', 'المحفوظة', `${Object.keys(S.flag).length} محفوظ`)}
    ${it('#/dash', 'dash', 'blue', 'الداشبورد', 'دقتك وأيام مذاكرتك')}${it('#/cards', 'cards', 'violet', 'الكروت', 'راجع بسرعة')}
    ${it('#/duel', 'duel', 'orange', 'تحدّى صاحبك', 'تحلّوا نفس الأسئلة مع بعض')}${it('#/settings', 'gear', 'slate', 'الإعدادات', 'الثيم، اللون، الهدف، ميعاد الامتحان')}
    ${it('#', 'cloud', 'indigo', 'زامن أجهزتك', SY.on ? 'شغّالة' : 'كمّل من أي جهاز', 'm-sync')}${it('#/break', 'leaf', 'green', 'استراحة استغفار', `${S.istg.trees} شجرة في حديقتك · ${S.istg.total} استغفار`)}${it('#', 'timer', 'teal', 'تايمر مذاكرة', '25 دقيقة تركيز', 'm-pomo')}
  </div>`);
  $('#m-sync').onclick = e => { e.preventDefault(); syncUI(); };
  $('#m-pomo').onclick = e => { e.preventDefault(); pomo(); };
}
function vSettings() {
  const t = S.set.theme;
  const el = view(`<div class="ph"><div><span class="eyebrow">Settings</span><h1>الإعدادات</h1></div></div>
  <div class="card" style="max-width:760px">
    <div class="set-row"><div style="flex:1"><h4>زامن أجهزتك</h4><p>${SY.on ? 'شغّالة. تقدّمك بيتجمع من كل أجهزتك.' : 'كود واحد يجمع تقدّمك على كل أجهزتك'}</p></div><button class="btn sm ${SY.on ? '' : 'pri'}" id="st-sy">${SY.on ? 'شوف الكود' : 'شغّلها'}</button></div>
    <div class="set-row"><div style="flex:1"><h4>الثيم</h4><p>فاتح، غامق، أو زي الجهاز</p></div><div class="seg" id="st-th"><button data-v="light" class="${t === 'light' ? 'on' : ''}">الفاتح</button><button data-v="dark" class="${t === 'dark' ? 'on' : ''}">الغامق</button><button data-v="auto" class="${t === 'auto' ? 'on' : ''}">تلقائي</button></div></div>
    <div class="set-row"><div style="flex:1"><h4>لون الموقع</h4><p>اختار اللون اللي يريّح عينك</p></div><div class="swatches" id="st-ac">${ACCENTS.map(([v, c, l]) => `<button data-v="${v}" title="${l}" aria-label="${l}" style="--sw:${c}" class="${(S.set.accent || 'crimson') === v ? 'on' : ''}"></button>`).join('')}</div></div>
    <div class="set-row"><div style="flex:1"><h4>هدفك اليومي</h4><p>عدد الأسئلة اللي عايز تحلها كل يوم</p></div><input type="number" id="st-goal" min="5" max="300" step="5" value="${S.set.goal}" style="width:90px"></div>
    <div class="set-row"><div style="flex:1"><h4>ميعاد الامتحان</h4><p>هيظهرلك عدّاد في الرئيسية، والمراجعة بتتظبط عليه (المتسجّل: الاتنين 21 ديسمبر)</p></div><input type="date" id="st-exam" value="${examDay()}"></div>
    <div class="set-row"><div style="flex:1"><h4>ترتيب الاختيارات عشوائي</h4><p>عشان متحفظش مكان الإجابة</p></div><label class="toggle"><input type="checkbox" id="st-sh" ${S.set.shuffle ? 'checked' : ''}></label></div>
    <div class="set-row"><div style="flex:1"><h4>زرار “بخمّن”</h4><p>لو خمّنت وطلعت صح، السؤال يرجعلك في المراجعة</p></div><label class="toggle"><input type="checkbox" id="st-cf" ${S.set.conf ? 'checked' : ''}></label></div>
    <div class="set-row"><div style="flex:1"><h4>حجم الخط</h4><p>للأسئلة والملخصات</p></div><div class="seg" id="st-fs">${[[.9, 'صغير'], [1, 'عادي'], [1.1, 'كبير'], [1.2, 'أكبر']].map(([v, l]) => `<button data-v="${v}" class="${+S.set.fs === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    <div class="set-row"><div style="flex:1"><h4>نسخة احتياطية يدوية</h4><p>انسخ تقدّمك كله كنص واحتفظ بيه عندك.</p></div><button class="btn sm" id="st-exp">${ic('download')} انسخ الكود</button><button class="btn sm" id="st-imp">حط كود</button></div>
    <div class="set-row"><div style="flex:1"><h4 style="color:var(--bad)">امسح كل تقدّمي</h4><p>مفيش رجوع بعدها</p></div><button class="btn sm" id="st-rst" style="color:var(--bad)">${ic('trash')} امسح</button></div>
  </div>
  <p class="muted" style="margin-top:18px;font-size:13px">Mid-Module Revision · Foundation 2 · Made by Mohamed Ellayet</p>`);
  $('#st-sy').onclick = syncUI;
  $('#st-th').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.set.theme = b.dataset.v; save(); applyTheme(); render(); };
  $('#st-ac').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.set.accent = b.dataset.v; save(); applyTheme(); render(); };
  $('#st-fs').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.set.fs = +b.dataset.v; save(); applyTheme(); render(); };
  $('#st-goal').onchange = e => { S.set.goal = Math.max(5, +e.target.value || 40); save(); toast('اتحفظ'); };
  $('#st-exam').onchange = e => { S.set.exam = e.target.value; save(); toast('اتحفظ'); };
  $('#st-sh').onchange = e => { S.set.shuffle = e.target.checked; save(); };
  $('#st-cf').onchange = e => { S.set.conf = e.target.checked; save(); };
  $('#st-rst').onclick = () => modal(`<h3>متأكد؟</h3><p class="muted">كل تقدّمك هيتمسح${SY.on ? ' من كل أجهزتك المتزامنة' : ''} ومفيش رجوع.</p><div class="row" style="margin-top:12px"><button class="btn pri" id="mrs">${ic('trash')} امسح</button><span class="sp"></span><button class="btn ghost" data-close>إلغاء</button></div>`, m => { $('#mrs', m).onclick = () => { const set = S.set; S = blank(); S.set = set; syncWipe(); save(); m.remove(); toast('اتمسح تقدّمك'); render(); }; });
  $('#st-exp').onclick = () => modal(`<h3>كود التقدّم</h3><p class="muted">انسخه وحطه في الجهاز التاني من نفس الصفحة.</p><textarea readonly id="mx">${esc(btoa(unescape(encodeURIComponent(JSON.stringify(S)))))}</textarea><div class="row" style="margin-top:12px"><button class="btn pri" id="mcp">انسخ</button><span class="sp"></span><button class="btn ghost" data-close>تمام</button></div>`, m => { $('#mcp', m).onclick = () => { $('#mx', m).select(); navigator.clipboard ? navigator.clipboard.writeText($('#mx', m).value).then(() => toast('اتنسخ')) : document.execCommand('copy'); }; });
  $('#st-imp').onclick = () => modal(`<h3>حط الكود هنا</h3><textarea id="mx" placeholder="…"></textarea><div class="row" style="margin-top:12px"><button class="btn pri" id="mok">استرجع</button><span class="sp"></span><button class="btn ghost" data-close>إلغاء</button></div>`, m => { $('#mok', m).onclick = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($('#mx', m).value.trim())))); S = Object.assign(blank(), o); S.set = Object.assign(blank().set, o.set || {}); save(); applyTheme(); m.remove(); toast('تقدّمك رجع'); render(); } catch (e) { toast('الكود ده مش شغال. اتأكد إنك نسخته كله.'); } }; });
}
function modal(html, init) { const ov = document.createElement('div'); ov.className = 'ov'; ov.style.alignItems = 'center'; ov.innerHTML = `<div class="modal">${html}</div>`; ov.onclick = e => { if (e.target === ov || e.target.closest('[data-close]')) ov.remove(); }; document.body.appendChild(ov); init && init(ov); }

/* ---------- search palette ---------- */
const btxt = b => typeof b === 'string' ? b : Array.isArray(b) ? b.map(btxt).join(' ') : b && typeof b === 'object' ? Object.entries(b).filter(([k]) => !['t', 'n', 'cols', 'lv', 'mk', 'name', 'meta', 'kind'].includes(k)).map(([, v]) => btxt(v)).join(' ') : '';
const SIDX = D.sums.flatMap(s => s.secs.flatMap((x, i) => x.blocks.map(b => ({ s, i, t: btxt(b).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim() }))));
function palette() {
  if ($('.pal')) return;
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = `<div class="pal"><div class="in">${ic('search')}<input id="pq" placeholder="دوّر في الأسئلة والملخصات… (بالإنجليزي أو العربي)" autocomplete="off"><span class="kbd">Esc</span></div><div class="res" id="pr"></div></div>`;
  document.body.appendChild(ov);
  const inp = $('#pq'); let sel = 0, items = [];
  const close = () => { ov.remove(); removeEventListener('hashchange', close); };
  addEventListener('hashchange', close);
  ov.onclick = e => { if (e.target === ov) close(); };
  const hl = (t, w) => { const s = esc(t); return w ? s.replace(new RegExp('(' + esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>') : s; };
  const snip = (t, w) => { const i = t.toLowerCase().indexOf(w.toLowerCase()); return i < 0 ? t.slice(0, 120) : (i > 50 ? '…' : '') + t.slice(Math.max(0, i - 50), i + 90) + '…'; };
  const draw = () => {
    const w = inp.value.trim(); items = [];
    const acts = [['ابدأ المراجعة الذكية', '#/review', 'review'], ['امتحان تجريبي', '#/bank?mode=exam', 'exam'], ['الملخصات والتأكيدات', '#/sums', 'book'], ['غلطاتي', '#/mistakes', 'mist'], ['الكروت', '#/cards', 'cards'], ['الإعدادات', '#/settings', 'gear']];
    let h = '';
    const ac = acts.filter(a => !w || a[0].includes(w)); if (ac.length && w.length < 3) { h += `<div class="grp">Go to</div>`; ac.forEach(a => { items.push({ h: a[1] }); h += `<div class="it" data-k="${items.length - 1}">${ic(a[2])}<div><div style="font-weight:800">${a[0]}</div></div></div>`; }); }
    if (w.length >= 2) {
      const lw = w.toLowerCase(); const seen = new Set();
      const sm = SIDX.filter(x => x.t.toLowerCase().includes(lw) && !seen.has(x.s.id + x.i) && seen.add(x.s.id + x.i)).slice(0, 6);
      if (sm.length) { h += `<div class="grp">Summaries · الملخصات</div>`; sm.forEach(x => { items.push({ h: `#/sum/${x.s.id}?q=${encodeURIComponent(w)}` }); h += `<div class="it" data-k="${items.length - 1}" data-s="${x.s.s}"><span class="badge" style="min-width:auto;height:28px;font-size:13px;border-radius:8px">${esc(SUBJ[x.s.s].short)}</span><div style="min-width:0"><div class="q">${hl(snip(x.t, w), w)}</div><div class="s">${esc(x.s.lab)} · ${esc(x.s.secs[x.i].name)}</div></div></div>`; }); }
      const qs = Q.filter(q => (q.q + ' ' + (q.o || []).map(o => o.t).join(' ') + ' ' + (q.ma || []).join(' ') + ' ' + (q.x || '')).toLowerCase().includes(lw)).slice(0, 25);
      h += `<div class="grp">Questions · ${qs.length >= 25 ? '25+' : qs.length}</div>`;
      qs.forEach(q => { items.push({ q: q.id }); h += `<div class="it" data-k="${items.length - 1}" data-s="${LEC[q.lec].s}"><span class="st-dot ${st(q.id)}"></span><div style="min-width:0"><div class="q">${hl(q.q.length > 150 ? q.q.slice(0, 150) + '…' : q.q, w)}</div><div class="s">${esc(lecName(LEC[q.lec]))}</div></div></div>`; });
      if (!qs.length && !sm.length) h += `<p class="muted" style="padding:10px 12px">مفيش نتايج. جرّب كلمة تانية.</p>`;
    }
    $('#pr').innerHTML = h; sel = 0; mark();
    $$('#pr .it').forEach(x => { x.onclick = () => pick(+x.dataset.k); x.onmouseenter = () => { sel = +x.dataset.k; mark(); }; });
  };
  const mark = () => $$('#pr .it').forEach(x => x.classList.toggle('on', +x.dataset.k === sel));
  const pick = k => { const it = items[k]; if (!it) return; close(); if (it.h) go(it.h); else start([it.q], { title: 'سؤال من البحث', shuffle: false }); };
  inp.oninput = draw;
  inp.onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); mark(); e.preventDefault(); $('#pr .it.on') && $('#pr .it.on').scrollIntoView({ block: 'nearest' }); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); mark(); e.preventDefault(); $('#pr .it.on') && $('#pr .it.on').scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter') pick(sel); else if (e.key === 'Escape') close(); };
  draw(); setTimeout(() => inp.focus(), 20);
}
function lightbox(src) { const ov = document.createElement('div'); ov.className = 'ov lightbox'; ov.innerHTML = `<img src="${src}" alt="">`; ov.onclick = () => ov.remove(); document.body.appendChild(ov); }

/* ---------- confetti & focus timer ---------- */
function confetti(n = 110) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const x = c.getContext('2d'), cols = ['#C41E3A', '#FFD54A', '#0F7A55', '#5B3CC4', '#0F6E78', '#fff'];
  const P = [...Array(n)].map(() => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 4, r: Math.random() * 7 + 4, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
  let f = 0; (function loop() { x.clearRect(0, 0, c.width, c.height); P.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .99; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); }); if (++f < 140) requestAnimationFrame(loop); else c.remove(); })();
}
let PM = null;
function pomo() {
  if (PM) return toast('التايمر شغال');
  PM = { end: now() + 25 * 6e4, brk: false, paused: 0 };
  const el = document.createElement('div'); el.className = 'pomo'; document.body.appendChild(el);
  const paint = () => { if (!PM) return; const left = Math.max(0, Math.round((PM.paused ? PM.paused : PM.end - now()) / 1000)); const l = left;
    el.innerHTML = `<span>${PM.brk ? 'راحة' : 'ركّز'}</span><b>${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}</b>${PM.brk ? `<a href="#/break" class="pm-l" title="استراحة استغفار">${ic('leaf')}</a>` : ''}<button id="pm-p" title="وقّف">${ic(PM.paused ? 'play' : 'pause')}</button><button id="pm-x" title="اقفل">${ic('x')}</button>`;
    $('#pm-p', el).onclick = () => { if (PM.paused) { PM.end = now() + PM.paused; PM.paused = 0; } else PM.paused = PM.end - now(); paint(); };
    $('#pm-x', el).onclick = () => { clearInterval(PM.t); PM = null; el.remove(); };
    if (!PM.paused && left === 0) { PM.brk = !PM.brk; PM.end = now() + (PM.brk ? 5 : 25) * 6e4; toast(PM.brk ? 'خد 5 دقايق راحة · جرّب استراحة الاستغفار 🌿' : 'يلا نرجع نركّز'); try { new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=').play(); } catch (e) {} } };
  PM.t = setInterval(paint, 1000); paint(); toast('بدأنا: 25 دقيقة تركيز');
}


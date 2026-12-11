/* ---------- summaries: library ---------- */
const mins = s => Math.max(3, Math.round(words(s) / 120));
function vSums(r) {
  const card = s => { const p = sumRead(s.id); return `
    <a class="card sumc sc2" data-s="${s.s}" href="#/sum/${s.id}">
      <div class="lb"><span class="sm-lab">${esc(s.lab)}</span>${s.extra ? '<span class="pill low">Extra · مش في المحاضرات</span>' : ''}<span class="sp"></span>${ring(p, 'var(--s)', p + '%', 'sm')}</div>
      <div class="t">${s.title}</div>
      <div class="ft"><span class="sm-m">${ic('note')} ${s.secs.length} أقسام</span><span class="sm-m">${ic('clock')} ${mins(s)} دقيقة</span><span class="sp"></span>${p === 100 ? '<span class="sm-done">خلصته ✓</span>' : `<span class="sm-go">${p ? 'كمّل' : 'اقرا'} ${ic('arrowL')}</span>`}</div>
      <span class="sm-pr" style="--p:${p}%"></span>
    </a>`; };
  view(`
  <div class="ph"><div><span class="eyebrow">Summaries · ${D.sums.length} guides</span><h1>الملخصات والتأكيدات</h1><p>ملخصات لكل المحاضرات وتنبيهات الدكاترة داخل المحاضرة.</p></div></div>
  <div class="lib-jump">${D.subjects.map(s => `<a href="#/sums?s=${s.id}" data-s="${s.id}">${emb(s.id, 'xs')}<span>${esc(s.name)}</span><b>${sumsOfS(s.id).length}</b></a>`).join('')}</div>
  ${D.subjects.map(s => { const list = sumsOfS(s.id); return `
  <section class="lib-s" id="s-${s.id}" data-s="${s.id}">
    <div class="lib-h lh2"><span class="lh-code">${esc(s.code)}</span><span class="lh-emb">${emb(s.id, 'lg')}</span><div class="lh-t"><h2>${esc(s.name)}</h2><p>${list.length ? `${list.length} ${list.length > 2 ? 'ملخصات' : 'ملخص'}${s.id === 'phar' ? ' · دليل الدكتورة لمحاضرات 1–4' : ''}` : 'جاي قريب'}</p></div><a class="btn sm lh-b" href="#/bank/${s.id}">${ic('play')} حل أسئلته</a></div>
    <div class="grid g3">${list.length ? list.map(card).join('') : `<div class="card sumc soon" data-s="${s.id}"><div class="lb"><span class="disp">Lec 1–3</span></div><div class="t">Microbiology study guide</div><div class="muted" style="font-size:14px">ملخص المايكرو لسه هيتضاف. لحد ما ييجي، تقدر تحل أسئلة المايكرو من بنك الأسئلة.</div><div class="ft"><a class="btn sm" href="#/bank/micro">${ic('play')} أسئلة المايكرو</a></div></div>`}</div>
  </section>`; }).join('')}`);
  const s = r.q.get('s'); if (s && $('#s-' + s)) setTimeout(() => $('#s-' + s).scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
}

/* ---------- summaries: reader ---------- */
const AR_RE = /[؀-ۿ]/;
const dirOf = h => { const t = String(h).replace(/<[^>]+>/g, '').replace(/[^A-Za-z؀-ۿ]/g, ''); return AR_RE.test(t[0] || '') ? 'rtl' : 'ltr'; };
const pills = m => (m || []).map(x => `<span class="pill ${/^Doctor|^Psycho|^Physi/.test(x) ? 'doc' : /^Low/.test(x) ? 'low' : /^Enumerate/.test(x) ? 'enum' : ''}">${esc(x)}</span>`).join('');
function rich(h) { // text with \n, "- " bullets and "1. " numbers
  const lines = String(h).split('\n'); let out = '', ul = null;
  const flush = () => { if (ul) { out += `<ul>${ul.join('')}</ul>`; ul = null; } };
  lines.forEach(l => {
    let m;
    if ((m = l.match(/^- (.*)/))) { (ul = ul || []).push(`<li>${m[1]}</li>`); }
    else if ((m = l.match(/^(\d+)\. (.*)/))) { (ul = ul || []).push(`<li class="num"><span class="nm">${m[1]}</span>${m[2]}</li>`); }
    else { flush(); if (l.trim()) out += `<p dir="${dirOf(l)}">${l.replace(/\*(.+?)\*/g, '<i>$1</i>')}</p>`; }
  });
  flush(); return out;
}
const frac = (a, b) => `<span class="frac"><span>${esc(a)}</span><span>${esc(b)}</span></span>`;
function formula(f) {
  if (!f) return '';
  if (f.length === 3) return `<div class="formula"><i>${esc(f[0])}</i><span>=</span>${frac(f[1], f[2])}</div>`;
  return `<div class="formula"><i>${esc(f[0])}</i><span>=</span>${frac(f[1], f[2])}<span>=</span>${frac(f[3], f[4])}</div>`;
}
let HN = 0;
function blk(b) {
  switch (b.t) {
    case 'h3': return `<h3 id="h${++HN}" data-toc="${esc(String(b.h).replace(/<[^>]+>/g, ''))}">${b.h}${b.star ? ' <span class="st">★</span>' : ''} ${pills(b.meta)}</h3>`;
    case 'h4': return `<h4>${b.h}</h4>`;
    case 'p': return rich(b.h);
    case 'list': return `<ul>${b.items.map(it => { const num = /^\d+[.)]$|^[a-z][.)]$/i.test(it.mk); return `<li class="l${Math.min(2, it.lv)} ${num ? 'num' : ''}" dir="${dirOf(it.h)}">${num ? `<span class="nm">${esc(it.mk.replace(/[.)]$/, ''))}</span>` : ''}${it.h}</li>`; }).join('')}</ul>`;
    case 'steps': return `<ol class="steps">${b.items.map((it, i) => `<li><span class="nm">${i + 1}</span><div class="tx">${it.h}</div></li>`).join('')}</ol>`;
    case 'table': { const rows = b.rows, head = !b.nohead; return `<div class="tw ${b.must ? 'must' : ''} ${b.low ? 'low' : ''} ${b.nohead ? 'nohead' : ''}">${b.cap ? `<div class="cap">${b.must ? '<span class="pill" style="background:var(--crimson);color:#fff;border:0">MUST MEMORIZE · <span class="ar" style="font-family:var(--f-ar)">احفظوه صم</span></span>' : ''}${b.cap} ${pills(b.meta)}</div>` : ''}<table>${head ? `<thead><tr>${rows[0].map(c => `<th>${c}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.slice(head ? 1 : 0).map(r => `<tr>${r.map(c => `<td dir="${dirOf(c)}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>${b.foot ? `<div class="foot">${b.foot}</div>` : ''}</div>`; }
    case 'alert': { const m = String(b.h).match(/^(?:<b>)?(DOCTOR[’']S EXAM ALERT[^:<]*)(?:<\/b>)?\s*:?\s*([\s\S]*)$/i); const label = b.tag ? esc(b.tag) : m ? esc(m[1]) : "Doctor's exam alert"; const body = m && !b.tag ? m[2] : b.h;
      return `<div class="quote" dir="${dirOf(body)}"><span class="sp-ic">${ic('speaker')}</span><div><small class="ltr" style="text-align:inherit;font-family:var(--f-en);letter-spacing:.8px;text-transform:uppercase;font-size:11.5px">${label}</small>${body}</div></div>`; }
    case 'quote': return `<div class="quote"><span class="sp-ic">${ic('speaker')}</span><div><small>د. منار / الدكتورة قالت بالنص</small>${b.h.replace(/(?<![&\w])([A-Za-z][A-Za-z0-9\-,.:/ ]*[A-Za-z0-9])(?!;)/g, '<span class="lt">$1</span>')}</div></div>`;
    case 'trick': return `<div class="box trick" dir="${dirOf(b.h)}"><span class="tg">MCQ trap · <span class="ar">تركة امتحان</span></span><div class="bd">${rich(b.h)}</div></div>`;
    case 'must': return `<div class="box must"><span class="tg">Must memorize · <span class="ar">احفظوه صم</span></span>${b.b != null ? `<h5>${b.h} ${pills(b.meta)}</h5>${formula(b.formula)}<div class="bd">${rich(b.b)}</div>` : `<div class="bd" dir="${dirOf(b.h)}">${rich(b.h)}</div>`}</div>`;
    case 'x': return `<div class="box x"><span class="tg">Skipped · <span class="ar">مش مطلوب</span></span><div class="bd">${rich(b.h)}</div></div>`;
    case 'note': return `<div class="box note ${(b.meta || []).some(m => /^Low/.test(m)) ? 'low' : ''}"><h5>${b.h} ${pills(b.meta)}</h5>${b.eq ? `<div class="eqline">${esc(b.eq)}</div>` : ''}<div class="bd">${rich(b.b || '')}</div>${b.pies ? `<div class="pies">${b.pies.map(([a, s, f]) => `<div>${pie(f)}<b>${esc(a)}</b><small>${esc(s)}</small></div>`).join('')}</div>` : ''}</div>`;
    case 'cards': return `<div class="cards" style="--cols:${b.cols || 2}">${b.items.map(c => `<div class="dc ${(c.meta || []).some(m => /^Low/.test(m)) ? 'low' : ''}">${c.n ? `<span class="nb">${esc(c.n)}</span>` : ''}<h5>${c.h}</h5>${c.meta && c.meta.length ? `<div class="pills">${pills(c.meta)}</div>` : ''}<div class="bd">${rich(c.b)}</div></div>`).join('')}</div>`;
    case 'vs': return `<div class="vs"><span>${b.a}</span><i>vs</i><span>${b.b}</span></div>`;
    case 'qhead': return `<div class="qhead"><span class="tg">${esc(b.tag)}</span>${pills(b.meta)}<p>${b.h}</p></div>`;
    case 'check': return `<div class="checks">${b.items.map(([t, s], i) => `<label><input type="checkbox" data-ck="${i}"><span>${t}</span><em>${['', 'Must Memorize', 'Essay Questions', 'MCQ Tricky Points'][s]}</em></label>`).join('')}</div>`;
    case 'flow': return `<div class="dia"><div class="dia-t">Flow</div><div class="flow">${b.parts.map((p, i) => (i ? `<span class="ar">${ic('arrowR', 2.2)}</span>` : '') + `<div class="nd">${p}</div>`).join('')}</div></div>`;
    case 'converge': return `<div class="dia"><div class="dia-t">Mechanism</div><div class="cv"><div class="in"><div class="nd">${b.a}</div><div class="nd">${b.b}</div></div><div class="lk">${ic('arrowR', 2.2)}</div><div class="nd mid">${b.mid}</div><div class="lk">${ic('arrowR', 2.2)}<span>${b.edge}</span></div><div class="nd out">${b.out}</div></div></div>`;
    case 'cycle': return `<div class="dia"><div class="dia-t">${b.title ? esc(String(b.title).replace(/<[^>]+>/g, '')) : 'Life cycle'}</div><div class="cyc">${b.nodes.map(n => `<div class="nd">${n}</div>`).join('')}<div class="back"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>back to 1 · the cycle repeats</div></div>${b.branches && b.branches.length ? `<div class="branch">${b.branches.map(x => `<div><b>Branch</b>${Array.isArray(x) ? x.join(' → ') : x}</div>`).join('')}</div>` : ''}</div>`;
    case 'dia': return `<div class="dia">${(DIA[b.name] || (() => ''))()}${b.cap ? `<p class="cap">${b.cap}</p>` : ''}</div>`;
    default: return b.h ? rich(b.h) : '';
  }
}
const tocText = h => { const c = h.cloneNode(true); c.querySelectorAll('.pill,.st').forEach(x => x.remove()); return c.textContent.trim(); };
function vSum(r) {
  const s = SUM[r.p[0]]; if (!s) return go('#/sums');
  S.lastSum = { id: s.id, t: now() }; save(); HN = 0;
  const rd = S.read[s.id] = S.read[s.id] || {};
  const secs = s.secs.map((x, i) => {
    const body = x.blocks.map(blk).join('');
    return `<section class="rsec kind-${x.kind}" id="sec${i}" data-i="${i}">
      <div class="rsec-h"><span class="n">${String(i + 1).padStart(2, '0')}</span><div style="min-width:0"><h2>${esc(x.name)}</h2>${x.ar ? `<div class="ar">${esc(x.ar)}</div>` : ''}${x.sub ? `<p>${x.sub}</p>` : ''}</div><button class="done ${rd[i] ? 'on' : ''}" data-done="${i}">${ic('check')}<span>${rd[i] ? 'خلصته' : 'علّم إني خلصته'}</span></button></div>
      <div class="sb">${body}</div></section>`;
  }).join('');
  const lecs = (s.lecs || []).filter(id => byLec[id]); const nQ = lecs.reduce((n, id) => n + byLec[id].length, 0);
  const el = view(`
  <div class="secnav" id="secnav">${s.secs.map((x, i) => `<a class="chip" href="#sec${i}" data-go="${i}">${String(i + 1).padStart(2, '0')} · ${esc(x.ar || x.name)}</a>`).join('')}</div>
  <div class="reader" data-s="${s.s}">
    <aside class="toc" id="toc"><span class="eyebrow">On this page</span></aside>
    <article>
      <header class="rhead"><span class="wm-e">${embSvg(s.s)}</span>
        <div class="crumb"><a href="#/sums">الملخصات والتأكيدات</a><span>›</span><span class="ltr">${esc(SUBJ[s.s].name)} · ${esc(s.lab)}</span></div>
        <h1>${s.title}</h1>
        ${s.intro ? `<p class="muted ltr" style="margin:0">${s.intro}</p>` : ''}
        <div class="meta"><span>${s.secs.length} أقسام</span><span>${mins(s)} دقيقة قراية</span><span id="rp">${sumRead(s.id)}% خلصته</span>${s.credit ? `<span class="ltr">${esc(s.credit)}</span>` : ''}${s.extra ? '<span style="color:var(--guess)">Extra: مش في محاضراتك، اقراه لو عندك وقت</span>' : ''}</div>
        <div class="rtools">
          ${nQ ? `<a class="btn sm pri" href="#" id="r-prac">${ic('play')} حل أسئلتها (${nQ})</a>` : ''}
          <button class="btn sm" id="fs-m" title="صغّر الخط">${ic('text')} A−</button><button class="btn sm" id="fs-p" title="كبّر الخط">A+</button>
          <button class="btn sm" id="r-print">${ic('print')} اطبع</button>
        </div>
      </header>
      ${secs}
      <div class="endcta"><div><h3>خلصت القراية؟</h3><p>${nQ ? `ثبّت المعلومة: حل ${nq(nQ)} من نفس المحاضرة.` : 'ارجع للملخصات واختار اللي بعده.'}</p></div>${nQ ? `<a class="btn pri" href="#" id="r-prac2">${ic('play')} ابدأ حل</a>` : `<a class="btn" href="#/sums">الملخصات</a>`}</div>
    </article>
  </div>`);
  // checklist state
  const ck = S.chk[s.id] = S.chk[s.id] || {};
  $$('[data-ck]', el).forEach(c => { c.checked = !!ck[c.dataset.ck]; c.onchange = () => { ck[c.dataset.ck] = c.checked; save(); }; });
  // toc
  const toc = $('#toc');
  toc.innerHTML += s.secs.map((x, i) => `<a class="s" href="#" data-go="${i}">${String(i + 1).padStart(2, '0')} · ${esc(x.ar || x.name)}</a>` + $$(`#sec${i} h3`, el).map(h => `<a class="h" href="#" data-h="${h.id}">${esc(tocText(h))}</a>`).join('')).join('');
  $$('[data-go]', el).forEach(a => a.onclick = e => { e.preventDefault(); $('#sec' + a.dataset.go).scrollIntoView({ behavior: 'smooth' }); });
  $$('[data-h]', el).forEach(a => a.onclick = e => { e.preventDefault(); $('#' + a.dataset.h).scrollIntoView({ behavior: 'smooth' }); });
  $$('[data-done]', el).forEach(b => b.onclick = () => { const i = b.dataset.done; rd[i] = !rd[i]; save(); b.classList.toggle('on', rd[i]); b.querySelector('span').textContent = rd[i] ? 'خلصته' : 'علّم إني خلصته'; $('#rp').textContent = sumRead(s.id) + '% خلصته'; if (rd[i] && sumRead(s.id) === 100) { confetti(); toast('خلصت الملخص كله! 👏'); } });
  const prac = e => { e.preventDefault(); start(lecs.flatMap(id => byLec[id]), { title: `${SUBJ[s.s].short} · ${s.lab}` }); };
  ['#r-prac', '#r-prac2'].forEach(k => { const b = $(k); if (b) b.onclick = prac; });
  $('#fs-m').onclick = () => { S.set.fs = Math.max(.85, +(S.set.fs - .05).toFixed(2)); save(); applyTheme(); };
  $('#fs-p').onclick = () => { S.set.fs = Math.min(1.3, +(S.set.fs + .05).toFixed(2)); save(); applyTheme(); };
  $('#r-print').onclick = () => print();
  // scroll progress + scrollspy
  const heads = $$('.sb h3, .rsec', el); const links = $$('#toc a', el);
  const onScroll = () => {
    const art = $('article', el); const tot = art.offsetHeight - innerHeight + 200; const y = scrollY - art.offsetTop + 100;
    $('#rbar').style.width = Math.max(0, Math.min(100, y / tot * 100)) + '%';
    let cur = null; heads.forEach(h => { if (h.getBoundingClientRect().top < 140) cur = h; });
    links.forEach(a => a.classList.toggle('on', !!cur && (a.dataset.h === cur.id || (cur.classList.contains('rsec') && a.dataset.go === cur.dataset.i))));
  };
  addEventListener('scroll', onScroll, { passive: true }); cleanup.push(() => removeEventListener('scroll', onScroll)); onScroll();
  // highlight search term
  const w = r.q.get('q');
  if (w && w.length > 1) {
    const re = new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); let first = null;
    const walk = n => { if (n.nodeType === 3) { if (re.test(n.data)) { const sp = document.createElement('span'); sp.innerHTML = esc(n.data).replace(re, m => `<mark>${m}</mark>`); n.replaceWith(sp); first = first || sp; } re.lastIndex = 0; } else if (n.nodeType === 1 && !/SCRIPT|STYLE|SVG/i.test(n.tagName)) [...n.childNodes].forEach(walk); };
    $$('.sb', el).forEach(walk);
    if (first) setTimeout(() => first.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
  }
}

/* ---------- redrawn diagrams (pharmacology) ---------- */
const sv = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" role="img" style="max-width:${Math.round(w * 1.2)}px;margin:0 auto" font-family="IBM Plex Sans, Segoe UI, sans-serif">${inner}</svg>`;
const C = { ink: 'var(--ink)', mut: 'var(--muted)', ln: 'var(--line-2)', s: 'var(--s)', a: 'var(--crimson)', ok: 'var(--ok)', v: 'var(--violet)', g: 'var(--guess)', card: 'var(--card)', soft: 'var(--s-soft)', p2: 'var(--paper-2)' };
const tx = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 11}" font-weight="${o.w || 500}" fill="${o.c || C.mut}" text-anchor="${o.a || 'start'}"${o.i ? ' font-style="italic" font-family="Instrument Serif, Georgia, serif"' : ''}>${esc(t)}</text>`;
function sigPath(x0, y0, w, h, x50, k, top, n = 60) { const pts = []; for (let i = 0; i <= n; i++) { const x = i / n; const y = top / (1 + Math.exp(-(x - x50) / k)); pts.push(`${(x0 + x * w).toFixed(1)},${(y0 - y * h).toFixed(1)}`); } return 'M' + pts.join('L'); }
function axes(x0, y0, w, h, xl, yl) { return `<path d="M${x0} ${y0 - h - 6}V${y0}H${x0 + w + 6}" fill="none" stroke="${C.ln}" stroke-width="1.5"/><path d="M${x0 + w + 6} ${y0}l-6-3.5v7z M${x0} ${y0 - h - 6}l-3.5 6h7z" fill="${C.ln}"/>${tx(x0 + w / 2, y0 + 30, xl, { a: 'middle' })}<text x="${x0 - 34}" y="${y0 - h / 2}" font-size="11" fill="${C.mut}" text-anchor="middle" transform="rotate(-90 ${x0 - 34} ${y0 - h / 2})">${esc(yl)}</text>`; }
const grid = (x0, y0, w, h, ys) => ys.map(v => `<path d="M${x0} ${y0 - v * h}H${x0 + w}" stroke="${C.ln}" stroke-dasharray="3 5" opacity=".7"/>`).join('');
function pie(f) { if (f >= 1) return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="var(--s)" opacity=".85"/></svg>`; const a = f * 2 * Math.PI; const x = 32 + 28 * Math.sin(a), y = 32 - 28 * Math.cos(a); return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="var(--paper-2)" stroke="var(--line-2)"/><path d="M32 32V4A28 28 0 ${f > .5 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}z" fill="var(--s)" opacity=".85"/></svg>`; }
function membrane(x, y, w) { let d = ''; for (let i = x + 5; i < x + w; i += 9) d += `<circle cx="${i}" cy="${y}" r="3"/><circle cx="${i}" cy="${y + 16}" r="3"/>`; return `<rect x="${x}" y="${y}" width="${w}" height="16" fill="${C.p2}"/><g fill="${C.ln}">${d}</g>`; }
const DIA = {
  receptors4() {
    const P = (i, name1, name2, ex, inner) => { const x = i * 178; return `<g transform="translate(${x},0)"><rect x="2" y="2" width="168" height="236" rx="16" fill="${C.card}" stroke="${C.ln}"/>${tx(16, 26, '0' + (i + 1), { s: 15, i: 1, c: C.ink })}${tx(156, 28, 'outside', { a: 'end', s: 9.5 })}${membrane(10, 88, 152)}${tx(16, 152, 'inside cell', { s: 9.5 })}${inner}${tx(16, 176, name1, { s: 12.5, w: 700, c: C.ink })}${tx(16, 192, name2, { s: 12.5, w: 700, c: C.ink })}<rect x="14" y="204" width="144" height="22" rx="11" fill="${C.soft}"/>${tx(86, 219, ex, { a: 'middle', s: 10.5, w: 600, c: C.s })}</g>`; };
    const lig = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="${C.a}" opacity=".9"/>`;
    return sv(710, 240,
      P(0, 'Ligand-gated', 'ion channels', 'Cholinergic nicotinic', `<rect x="62" y="70" width="18" height="52" rx="8" fill="${C.soft}" stroke="${C.s}" stroke-width="1.6"/><rect x="92" y="70" width="18" height="52" rx="8" fill="${C.soft}" stroke="${C.s}" stroke-width="1.6"/>${lig(86, 58)}<path d="M86 70v62" stroke="${C.ink}" stroke-dasharray="3 4" stroke-width="1.4"/><path d="M86 138l-4-7h8z" fill="${C.ink}"/>${tx(96, 140, 'ions', { s: 9.5 })}`) +
      P(1, 'G protein-coupled', 'receptors (GPCR)', 'α & β adrenoceptors', `<path d="M42 74c0 60 10 60 10 0s10-60 10 0 10 60 10 0 10-60 10 0 10 60 10 0 10-60 10 0 10 60 10 0" fill="none" stroke="${C.s}" stroke-width="3" stroke-linecap="round"/>${lig(52, 60)}<ellipse cx="120" cy="134" rx="15" ry="10" fill="${C.v}" opacity=".85"/>${tx(120, 138, 'G', { a: 'middle', s: 10, w: 700, c: '#fff' })}`) +
      P(2, 'Enzyme-linked', 'receptors', 'Insulin receptors', `<rect x="64" y="56" width="44" height="18" rx="5" fill="${C.soft}" stroke="${C.s}" stroke-width="1.6"/><rect x="80" y="72" width="12" height="52" fill="${C.soft}" stroke="${C.s}" stroke-width="1.6"/><rect x="62" y="120" width="48" height="18" rx="5" fill="${C.g}" opacity=".85"/>${tx(86, 133, 'enzyme', { a: 'middle', s: 9.5, w: 700, c: '#fff' })}${lig(86, 50)}`) +
      P(3, 'Intracellular', 'receptors', 'Steroid receptors', `${lig(54, 56)}<path d="M58 62Q80 96 102 126" fill="none" stroke="${C.ink}" stroke-dasharray="3 4" stroke-width="1.4"/><circle cx="112" cy="132" r="17" fill="none" stroke="${C.s}" stroke-width="1.6" stroke-dasharray="4 3"/><path d="M103 132q4-7 9 0t9 0" fill="none" stroke="${C.s}" stroke-width="1.6"/>${tx(112, 160, 'lipid-soluble ligand', { a: 'middle', s: 8.5 })}`));
  },
  graded() {
    const x0 = 56, y0 = 210, w = 420, h = 170;
    return sv(520, 250, `${grid(x0, y0, w, h, [.5, 1])}${axes(x0, y0, w, h, 'log [drug]', '% of maximal effect')}${tx(x0 - 8, y0 - h + 4, '100', { a: 'end' })}${tx(x0 - 8, y0 - h / 2 + 4, '50', { a: 'end' })}
      <path d="${sigPath(x0, y0, w, h, .32, .07, 1)}" fill="none" stroke="${C.s}" stroke-width="3"/>
      <path d="${sigPath(x0, y0, w, h, .56, .07, 1)}" fill="none" stroke="${C.ink}" stroke-width="2.2" opacity=".55"/>
      <path d="${sigPath(x0, y0, w, h, .56, .07, .52)}" fill="none" stroke="${C.a}" stroke-width="2.6"/>
      <path d="M${x0 + .32 * w} ${y0 - h / 2}V${y0}M${x0 + .56 * w} ${y0 - h / 2}V${y0}" stroke="${C.mut}" stroke-dasharray="3 4"/>
      <circle cx="${x0 + .32 * w}" cy="${y0 - h / 2}" r="4" fill="${C.s}"/><circle cx="${x0 + .56 * w}" cy="${y0 - h / 2}" r="4" fill="${C.ink}" opacity=".6"/>
      ${tx(x0 + .32 * w, y0 + 15, 'EC50 A', { a: 'middle', s: 10, w: 700, c: C.s })}${tx(x0 + .56 * w, y0 + 15, 'EC50 B', { a: 'middle', s: 10, w: 700 })}
      ${tx(x0 + .12 * w, y0 - h + 28, 'Drug A', { w: 700, c: C.s })}${tx(x0 + .62 * w, y0 - h + 34, 'Drug B', { w: 700 })}${tx(x0 + .76 * w, y0 - h * .44, 'Partial agonist', { w: 700, c: C.a })}
      ${tx(x0 + w, y0 - h - 10, 'Emax (efficacy)', { a: 'end', w: 700, c: C.ink })}<path d="M${x0} ${y0 - h}H${x0 + w}" stroke="${C.ink}" stroke-dasharray="6 4" opacity=".45"/>`);
  },
  quantal() {
    const x0 = 56, y0 = 210, w = 420, h = 170, e = .3, l = .66;
    return sv(520, 250, `${grid(x0, y0, w, h, [.5, 1])}${axes(x0, y0, w, h, 'log dose', '% of subjects responding')}${tx(x0 - 8, y0 - h + 4, '100', { a: 'end' })}${tx(x0 - 8, y0 - h / 2 + 4, '50', { a: 'end' })}
      <path d="${sigPath(x0, y0, w, h, e, .065, 1)}" fill="none" stroke="${C.ok}" stroke-width="3"/><path d="${sigPath(x0, y0, w, h, l, .065, 1)}" fill="none" stroke="${C.a}" stroke-width="3"/>
      <path d="M${x0 + e * w} ${y0 - h / 2}V${y0}M${x0 + l * w} ${y0 - h / 2}V${y0}" stroke="${C.mut}" stroke-dasharray="3 4"/>
      <circle cx="${x0 + e * w}" cy="${y0 - h / 2}" r="4.5" fill="${C.ok}"/><circle cx="${x0 + l * w}" cy="${y0 - h / 2}" r="4.5" fill="${C.a}"/>
      <path d="M${x0 + e * w} ${y0 - h / 2 - 22}V${y0 - h / 2 - 30}H${x0 + l * w}V${y0 - h / 2 - 22}" fill="none" stroke="${C.ink}" stroke-width="1.4"/>
      <rect x="${x0 + (e + l) / 2 * w - 62}" y="${y0 - h / 2 - 48}" width="124" height="22" rx="11" fill="${C.ink}"/>${tx(x0 + (e + l) / 2 * w, y0 - h / 2 - 33, 'TI = LD50 / ED50', { a: 'middle', s: 11, w: 700, c: 'var(--paper)' })}
      ${tx(x0 + e * w, y0 + 15, 'ED50', { a: 'middle', s: 10.5, w: 700, c: C.ok })}${tx(x0 + l * w, y0 + 15, 'LD50', { a: 'middle', s: 10.5, w: 700, c: C.a })}
      ${tx(x0 + .05 * w, y0 - h + 26, 'Therapeutic effect', { w: 700, c: C.ok })}${tx(x0 + .86 * w, y0 - h * .38, 'Death', { w: 700, c: C.a })}`);
  },
  antag() {
    const one = (ox, title, sub, shift) => { const x0 = ox + 40, y0 = 190, w = 250, h = 120; return `${tx(ox + 10, 22, title, { s: 13, w: 700, c: C.ink })}${tx(ox + 10, 40, sub, { s: 10.5 })}${axes(x0, y0, w, h, 'log [agonist]', 'effect')}
      <path d="${sigPath(x0, y0, w, h, .3, .07, 1)}" fill="none" stroke="${C.s}" stroke-width="2.6"/>${tx(x0 + 8, y0 - h + 4, 'agonist alone', { s: 10 })}
      ${shift === 'r' ? `<path d="${sigPath(x0, y0, w, h, .62, .07, 1)}" fill="none" stroke="${C.a}" stroke-width="2.6"/><path d="M${x0 + .36 * w} ${y0 - h * .55}H${x0 + .55 * w}" stroke="${C.ink}" stroke-width="1.8"/><path d="M${x0 + .57 * w} ${y0 - h * .55}l-8-4.5v9z" fill="${C.ink}"/>${tx(x0 + w, y0 - h * .22, '+ antagonist', { a: 'end', s: 10, w: 700, c: C.a })}`
        : `<path d="${sigPath(x0, y0, w, h, .3, .07, .55)}" fill="none" stroke="${C.a}" stroke-width="2.6"/><path d="M${x0 + .8 * w} ${y0 - h + 8}V${y0 - h * .58}" stroke="${C.ink}" stroke-width="1.8"/><path d="M${x0 + .8 * w} ${y0 - h * .55}l-4.5-8h9z" fill="${C.ink}"/>${tx(x0 + w, y0 - h * .36, '+ antagonist', { a: 'end', s: 10, w: 700, c: C.a })}`}`; };
    return sv(660, 230, one(0, 'Competitive antagonist', 'curve shifts RIGHT → ↓ potency (EC50 ↑), same Emax', 'r') + one(340, 'Non-competitive antagonist', 'curve shifts DOWN → ↓ efficacy (Emax ↓)', 'd'));
  },
  interact() {
    const sq = (x, y, c, dash) => `<rect x="${x}" y="${y}" width="22" height="22" rx="5" fill="${dash ? 'none' : c}" stroke="${dash ? C.ink : 'none'}" stroke-width="1.4" ${dash ? 'stroke-dasharray="3 3"' : ''}/>`;
    const P = (i, t, l, r, res, eq, note) => { const x = i * 222; let g = `<rect x="${x + 2}" y="2" width="210" height="136" rx="14" fill="${C.card}" stroke="${C.ln}"/>${tx(x + 16, 26, t, { s: 12, w: 700, c: C.ink })}`; let cx = x + 16; const y = 48;
      g += sq(cx, y, C.soft) + tx(cx + 30, y + 16, '+', { s: 13 }); cx += 42; g += r ? sq(cx, y, C.soft) : sq(cx, y, 0, 1); cx += 30; g += tx(cx, y + 16, '=', { s: 13 }); cx += 14;
      for (let k = 0; k < res; k++) { g += sq(cx, y, C.a); cx += 26; } g += tx(x + 198, 124, eq, { a: 'end', s: 20, i: 1, c: C.ink }) + tx(x + 16, 96, note, { s: 10 }); return g; };
    return sv(664, 140, P(0, 'Summation (addition)', 1, 1, 2, '1 + 1 = 2', 'half dose of each') + P(1, 'Synergism', 1, 1, 3, '1 + 1 = 3', 'more than the sum') + P(2, 'Potentiation', 1, 0, 2, '1 + 0 = 2', 'e.g. barbiturates + salicylates'));
  },
  bioavail() {
    const bar = (y, t, f, lab, big) => `${tx(0, y - 8, t, { s: 11.5, w: 700, c: C.ink })}<rect x="0" y="${y}" width="380" height="24" rx="12" fill="${C.p2}"/><rect x="0" y="${y}" width="${380 * f}" height="24" rx="12" fill="${C.s}" opacity="${f < 1 ? .75 : .95}"/>${tx(12, y + 16, lab, { s: 10.5, w: 600, c: '#fff' })}${tx(470, y + 19, big, { a: 'end', s: 22, i: 1, c: C.ink })}`;
    return sv(480, 120, bar(22, 'IV 100 mg', 1, '100 mg reach circulation unchanged', '100%') + bar(82, 'Oral 100 mg', .7, '70 mg absorbed unchanged', '70%') + tx(380, 120, '30 mg lost', { a: 'end', s: 9.5 }));
  },
  perfusion() {
    const c = (x, y, t, hi) => `<circle cx="${x}" cy="${y}" r="27" fill="${hi ? C.soft : 'none'}" stroke="${hi ? C.s : C.ln}" stroke-width="1.6" ${hi ? '' : 'stroke-dasharray="4 3"'}/>${tx(x, y + 4, t, { a: 'middle', s: 10.5, w: 700, c: C.ink })}`;
    return sv(470, 200, `${tx(0, 14, 'HIGH perfusion · drug arrives first', { s: 10.5, w: 700, c: C.s })}${c(30, 50, 'Heart', 1)}${c(94, 50, 'Kidney', 1)}${c(158, 50, 'Liver', 1)}${c(222, 50, 'Brain', 1)}
      ${tx(0, 112, 'LOW perfusion · redistributed later', { s: 10.5, w: 700 })}${c(30, 150, 'Viscera')}${c(94, 150, 'Skin')}${c(158, 150, 'Fat')}
      <path d="M330 18V176" stroke="${C.a}" stroke-width="2"/><path d="M330 182l-5-9h10z" fill="${C.a}"/>${tx(346, 30, 'brain · liver · kidney', { s: 10.5, w: 700, c: C.ink })}${tx(346, 100, '> skeletal muscle', { s: 10.5, w: 600, c: C.ink })}${tx(346, 170, '> adipose tissue', { s: 10.5, w: 600, c: C.ink })}`);
  },
  binding() {
    return sv(480, 150, `<path d="M40 70c0-34 40-46 80-40s60 10 64 40-24 52-70 50-74-16-74-50z" fill="${C.soft}" stroke="${C.s}" stroke-width="1.6"/>${tx(112, 64, 'Albumin', { a: 'middle', s: 12, w: 700, c: C.ink })}
      ${[[70, 52], [150, 50], [86, 96], [146, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${C.g}"/>`).join('')}${tx(112, 138, 'BOUND = inactive · reservoir', { a: 'middle', s: 10.5, w: 700, c: C.ink })}
      <path d="M220 62h60M280 62l-7-4v8z M280 80h-60M220 80l7-4v8z" stroke="${C.ink}" stroke-width="1.6" fill="${C.ink}"/>${tx(250, 100, 'equilibrium', { a: 'middle', s: 9.5 })}
      ${[[330, 40], [372, 64], [350, 92], [410, 44], [420, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${C.a}"/>`).join('')}${tx(376, 126, 'FREE = active', { a: 'middle', s: 11, w: 700, c: C.a })}${tx(376, 142, 'distributes, acts, eliminated', { a: 'middle', s: 9.5 })}`);
  },
  vd() {
    return sv(480, 170, `<rect x="30" y="20" width="84" height="130" rx="42" fill="${C.bad || 'var(--bad-soft)'}" style="fill:var(--bad-soft)" stroke="var(--bad)" stroke-width="1.6"/>${tx(72, 90, 'blood', { a: 'middle', s: 11, w: 700, c: C.ink })}
      <path d="M150 52l58-30M196 16l26 14-6 10-26-14z" fill="none" stroke="${C.mut}" stroke-width="1.6"/>
      ${tx(240, 54, 'plasma concentration', { s: 10 })}${tx(240, 72, 'Cp = 50 mg/L', { s: 13, w: 700, c: C.ink })}
      <rect x="240" y="88" width="210" height="52" rx="12" fill="${C.soft}" stroke="${C.s}"/>${tx(345, 108, 'Vd = Q / Cp = 1000 / 50', { a: 'middle', s: 11.5, w: 700, c: C.ink })}${tx(345, 131, '= 20 L', { a: 'middle', s: 19, i: 1, c: C.s })}
      ${tx(150, 164, 'total drug in body Q = 1000 mg', { s: 10 })}`);
  },
  phases() {
    const row = (y, items, ex) => { let x = 0, g = ''; items.forEach((it, i) => { const w = it[2] || 120; g += `<rect x="${x}" y="${y}" width="${w}" height="46" rx="23" fill="${it[3] || C.card}" stroke="${it[4] || C.ln}" stroke-width="1.5"/>${tx(x + w / 2, y + 20, it[0], { a: 'middle', s: 11, w: 700, c: C.ink })}${tx(x + w / 2, y + 35, it[1], { a: 'middle', s: 8.8 })}`; x += w; if (i < items.length - 1) { g += `<path d="M${x + 4} ${y + 23}h18" stroke="${ex ? C.a : C.s}" stroke-width="1.8"/><path d="M${x + 24} ${y + 23}l-7-4v8z" fill="${ex ? C.a : C.s}"/>`; x += 28; } }); return g; };
    return sv(700, 180, tx(0, 14, 'USUAL ORDER', { s: 10, w: 700, c: C.s }) + row(24, [['Drug', 'after absorption', 100], ['Phase I (non-synthetic)', 'oxidation (CYP450) · reduction · hydrolysis', 190, C.soft, C.s], ['Phase II (synthetic)', 'conjugation by transferases', 170, C.soft, C.s], ['Excreted', 'polar metabolite', 100]]) +
      tx(0, 104, 'THE EXCEPTION · ISONIAZID (phase II first)', { s: 10, w: 700, c: C.a }) + row(114, [['Isoniazid', '', 100, 'var(--crimson-soft)', C.a], ['Acetylation', 'Phase II · FIRST', 140, 'var(--gold)', 'var(--gold-line)'], ['Acetyl isoniazid', '', 140], ['Hydrolysis → isonicotinic acid', 'Phase I · SECOND', 196]], 1));
  },
  adme() {
    const b = (x, y, w, t, s, hl) => `<rect x="${x}" y="${y}" width="${w}" height="50" rx="14" fill="${hl ? C.soft : C.card}" stroke="${hl ? C.s : C.ln}" stroke-width="1.6"/>${tx(x + w / 2, y + 22, t, { a: 'middle', s: 12, w: 700, c: C.ink })}${s ? tx(x + w / 2, y + 38, s, { a: 'middle', s: 9.5 }) : ''}`;
    const ar = (x1, x2, y, l) => `<path d="M${x1} ${y}H${x2 - 6}" stroke="${C.s}" stroke-width="1.8"/><path d="M${x2} ${y}l-8-4.5v9z" fill="${C.s}"/>${tx((x1 + x2) / 2, y - 8, l, { a: 'middle', s: 9.5, w: 700 })}`;
    return sv(700, 190, `${b(0, 60, 120, 'Dose', 'site of administration')}${ar(124, 216, 85, 'ABSORPTION')}${b(220, 60, 170, 'Systemic circulation', 'free drug ⇄ bound drug', 1)}${ar(394, 486, 85, 'DISTRIBUTION')}${b(490, 60, 120, 'Tissues', 'site of action')}${ar(614, 636, 85, '')}<rect x="640" y="60" width="58" height="50" rx="14" fill="var(--crimson-soft)" stroke="${C.a}" stroke-width="1.6"/>${tx(669, 90, 'Effect', { a: 'middle', s: 11.5, w: 700, c: C.ink })}
      <path d="M60 56V20H305V52" fill="none" stroke="${C.a}" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M305 58l-4.5-8h9z" fill="${C.a}"/>${tx(318, 26, 'IV injection: no absorption step (bypasses it)', { s: 10, w: 600, c: C.a })}
      <path d="M305 114v22" stroke="${C.ink}" stroke-width="1.6"/><path d="M305 142l-4.5-8h9z" fill="${C.ink}"/><rect x="170" y="146" width="270" height="34" rx="12" fill="${C.p2}"/>${tx(305, 168, 'Elimination: metabolism (liver) + excretion (kidney)', { a: 'middle', s: 11, w: 700, c: C.ink })}`);
  },
  halflife() {
    const x0 = 50, y0 = 180, w = 400, h = 140; const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60 * 4.6; pts.push(`${(x0 + t / 4.6 * w).toFixed(1)},${(y0 - Math.pow(.5, t) * h).toFixed(1)}`); }
    const mk = [[0, '100%'], [1, '50%'], [2, '25%'], [3, '12.5%'], [4, '6.25%']].map(([t, l]) => { const x = x0 + t / 4.6 * w, y = y0 - Math.pow(.5, t) * h; return `<circle cx="${x}" cy="${y}" r="4.5" fill="${C.card}" stroke="${C.a}" stroke-width="2"/>${tx(x + 8, y - 8, l, { s: 10.5, w: 700, c: C.ink })}${tx(x, y0 + 15, String(t), { a: 'middle', s: 10 })}`; }).join('');
    return sv(480, 220, `${axes(x0, y0, w, h, 'time (number of half-lives)', 'plasma conc. %')}<path d="M${pts.join('L')}" fill="none" stroke="${C.a}" stroke-width="3"/>${mk}${tx(x0 + w, y0 - h, 'each t½ removes 50%', { a: 'end', s: 10.5, w: 700, c: C.a })}`);
  },
  css() {
    const x0 = 50, y0 = 180, w = 400, h = 140; const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60 * 5; pts.push(`${(x0 + t / 5 * w).toFixed(1)},${(y0 - (1 - Math.pow(.5, t)) * h).toFixed(1)}`); }
    const mk = [[1, '50%'], [2, '75%'], [3, '87.5%*'], [4, '~95%']].map(([t, l]) => { const x = x0 + t / 5 * w, y = y0 - (1 - Math.pow(.5, t)) * h; return `<circle cx="${x}" cy="${y}" r="4.5" fill="${C.card}" stroke="${C.s}" stroke-width="2"/>${tx(x - 6, y - 10, l, { a: 'end', s: 10.5, w: 700, c: C.ink })}`; }).join('');
    return sv(480, 220, `${axes(x0, y0, w, h, 'time (number of half-lives)', '% of Css')}<path d="M${x0} ${y0 - h}H${x0 + w}" stroke="${C.ink}" stroke-dasharray="6 4" opacity=".5"/>${tx(x0 + 6, y0 - h - 8, 'Css (absorption = elimination)', { s: 10.5, w: 700, c: C.ink })}<path d="M${pts.join('L')}" fill="none" stroke="${C.s}" stroke-width="3"/>${mk}${[0, 1, 2, 3, 4, 5].map(t => tx(x0 + t / 5 * w, y0 + 15, String(t), { a: 'middle', s: 10 })).join('')}`);
  },
};

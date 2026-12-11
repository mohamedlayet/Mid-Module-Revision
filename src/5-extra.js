/* ---------- subject emblems ---------- */
const EMB = {
  // rod bacterium with pili and a flagellum, plus cocci
  micro: `<g transform="rotate(-32 32 30)"><path d="M49 30c3.5 0 3.5-5 7-5s3.5 5 7 5" class="ln"/><path d="M17 22.5l-2-4.5M25 21.5V17M33 21.5V17M41 22.5l2-4.5M17 37.5l-2 4.5M25 38.5V43M33 38.5V43M41 37.5l2 4.5" class="ln th"/><rect x="13" y="22" width="36" height="16" rx="8" class="bd"/><path d="M20.5 30c2.5-3.5 5 3.5 7.5 0s5 3.5 7.5 0 5 3.5 7 0" class="ln th"/></g><circle cx="44" cy="51" r="5" class="bd"/><circle cx="54" cy="53" r="3.6" class="bd"/><circle cx="53" cy="43" r="2.2" class="sd"/>`,
  // trematode: oral + ventral sucker, forked gut, testes, eggs
  para: `<path d="M32 5C45 13 48 33 41 50c-3 7-15 7-18 0C16 33 19 13 32 5z" class="bd"/><path d="M32 16.6v3M32 19.6c-6 3-7 15-5 28M32 19.6c6 3 7 15 5 28" class="ln th"/><circle cx="32" cy="13" r="3.4" class="sf"/><circle cx="32" cy="26" r="4.2" class="sf"/><circle cx="29.5" cy="38" r="2.5" class="sd"/><circle cx="34.5" cy="43.5" r="2.5" class="sd"/><ellipse cx="54" cy="50" rx="4.2" ry="2.7" class="bd th" transform="rotate(-20 54 50)"/><ellipse cx="10.5" cy="45" rx="3.4" ry="2.2" class="bd th" transform="rotate(25 10.5 45)"/>`,
  // cell: membrane, nucleus + nucleolus, mitochondrion, vesicles
  path: `<path d="M32 7c12 0 24 8 25 22 1 15-10 27-25 27S7 46 7 32 19 7 32 7z" class="bd"/><circle cx="28" cy="29" r="10" class="sf"/><circle cx="31" cy="26.5" r="3" class="sd"/><g transform="rotate(-30 45 43)"><ellipse cx="45" cy="43" rx="7" ry="3.6" class="ln"/><path d="M40.5 44.2l1.8-2.6 1.8 2.6 1.8-2.6 1.8 2.6 1.8-2.6" class="ln th"/></g><circle cx="15.5" cy="44" r="2" class="sd"/><circle cx="21" cy="49.5" r="1.6" class="sd"/><circle cx="45" cy="19" r="2.2" class="sd"/><circle cx="50.5" cy="27" r="1.5" class="sd"/>`,
  // capsule + scored tablet
  phar: `<g transform="rotate(-40 34 28)"><path d="M34 19H20a9 9 0 0 0 0 18h14z" class="sd"/><path d="M34 19h14a9 9 0 0 1 0 18H34z" class="bd"/><path d="M17.5 24h9" class="hl"/></g><circle cx="49" cy="50" r="8.5" class="bd"/><path d="M43 44l12 12" class="ln th"/><circle cx="11" cy="14" r="2.2" class="sd"/><circle cx="19" cy="8.5" r="1.5" class="sd"/>`,
};
const embSvg = id => `<svg viewBox="0 0 64 64" aria-hidden="true">${EMB[id] || ''}</svg>`;
const emb = (id, cls = '') => `<span class="emb ${cls}" data-s="${id}">${embSvg(id)}</span>`;

/* ---------- istighfar break ---------- */
const PHR = ['أستغفر الله', 'أستغفر الله وأتوب إليه', 'رب اغفر لي وتب عليّ'];
const TREE_N = 100, BREAK_MS = 5 * 6e4;
let BR = null, PREVH = '#/';
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const TM = {};
function treeModel(seed) {
  if (TM[seed]) return TM[seed];
  const R = rng(seed * 7919 + 13), br = [];
  const grow = (x, y, a, len, w, d) => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len, k = (R() - .5) * len * .22;
    const cx = (x + x2) / 2 - Math.sin(a) * k, cy = (y + y2) / 2 + Math.cos(a) * k;
    const b = { d: `M${x.toFixed(1)} ${y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`, w, dep: d, x2, y2 }; br.push(b);
    if (d >= 4) return;
    const n = d === 0 ? 2 : 2 + (R() < .4 ? 1 : 0);
    for (let i = 0; i < n; i++) { const sp = n === 2 ? (i ? 1 : -1) * (.32 + R() * .26) : (i - 1) * (.48 + R() * .16); grow(x2, y2, a + sp + (R() - .5) * .18, len * (.7 + R() * .1), w * .66, d + 1); }
  };
  grow(100, 188, -Math.PI / 2 + (R() - .5) * .1, 44, 10, 0);
  br.sort((p, q) => p.dep - q.dep);
  br.forEach((b, i) => b.i = i);
  const tips = br.filter(b => b.dep >= 2);
  const G = ['#2E8B57', '#3FA86B', '#5DBB63', '#1E7A46', '#76C043'];
  const leaves = [];
  for (let j = 0; j < TREE_N - 10; j++) {
    const t = tips[Math.floor(R() * tips.length)], r = 2 + R() * 13, an = R() * Math.PI * 2;
    leaves.push({ b: t.i, x: t.x2 + Math.cos(an) * r, y: t.y2 + Math.sin(an) * r * .8, rot: Math.round(R() * 180), s: 6.5 + R() * 4, c: G[Math.floor(R() * G.length)], o: t.i + R() * 14 });
  }
  leaves.sort((p, q) => p.o - q.o);
  const blos = leaves.filter((_, j) => j % 7 === 3).slice(0, 12);
  return TM[seed] = { br, leaves, blos };
}
function treeSvg(cur, seed, fresh) {
  const dark = isDark(), bark = dark ? '#B07C52' : '#7A4E2D';
  let g = '';
  if (cur === 0) g = `<ellipse cx="100" cy="186" rx="7" ry="5" fill="${bark}" class="${fresh ? 'nw' : ''}"/><path d="M100 181c0-4 2-6 4-7" stroke="#3FA86B" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  else if (cur < 10) {
    const h = 10 + cur * 3.6, s = .5 + cur * .08;
    g = `<path d="M100 188C100 ${188 - h * .5} 99 ${188 - h * .8} 100 ${188 - h}" stroke="#3B8F4E" stroke-width="${2.5 + cur * .2}" fill="none" stroke-linecap="round"/>
      <path d="M100 ${188 - h}c-4-6-12-7-17-3 4 5 12 6 17 3z" fill="#5DBB63" style="transform-origin:100px ${188 - h}px;transform:scale(${s})" class="${fresh ? 'nw' : ''}"/>
      <path d="M100 ${188 - h}c4-6 12-7 17-3-4 5-12 6-17 3z" fill="#3FA86B" style="transform-origin:100px ${188 - h}px;transform:scale(${s})"/>`;
  } else {
    const M = treeModel(seed), f = Math.min(1, (cur - 7) / 25), nb = Math.max(1, Math.round(f * M.br.length));
    const prevNb = Math.max(1, Math.round(Math.min(1, (cur - 8) / 25) * M.br.length));
    g += M.br.slice(0, nb).map((b, i) => `<path d="${b.d}" stroke="${bark}" stroke-width="${(b.w * (.55 + .45 * f)).toFixed(1)}" fill="none" stroke-linecap="round" ${fresh && i >= prevNb ? 'pathLength="1" class="grow"' : ''}/>`).join('');
    const nl = cur - 10; let shown = 0;
    M.leaves.forEach((l, j) => { if (j >= nl || l.b >= nb) return; shown++;
      g += `<ellipse cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" rx="${l.s.toFixed(1)}" ry="${(l.s * .55).toFixed(1)}" fill="${l.c}" transform="rotate(${l.rot} ${l.x.toFixed(1)} ${l.y.toFixed(1)})" ${fresh && j === nl - 1 ? 'class="nw"' : ''}/>`; });
    const nbl = cur >= 70 ? Math.min(M.blos.length, Math.floor((cur - 68) / 2.6)) : 0;
    M.blos.slice(0, nbl).forEach((l, j) => { g += `<g class="${fresh && j === nbl - 1 ? 'nw' : ''}"><circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="3.6" fill="#FFF4F7"/><circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="1.5" fill="#F06292"/></g>`; });
  }
  const sky = dark ? ['#1B2A3A', '#141B24'] : ['#E6F4FF', '#F7FBF4'];
  return `<svg viewBox="0 0 200 206" class="tree-svg" role="img" aria-label="شجرة الاستغفار">
    <defs><radialGradient id="sky" cx="50%" cy="38%" r="62%"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="100" cy="104" r="98" fill="url(#sky)"/>
    ${dark ? '<circle cx="158" cy="40" r="11" fill="#F4E7B8"/><circle cx="163" cy="36" r="10" fill="#1B2A3A"/>' : '<circle cx="158" cy="40" r="12" fill="#FFD54A" opacity=".85"/>'}
    <ellipse cx="100" cy="190" rx="74" ry="10" fill="${dark ? '#2B3A22' : '#CFE7B6'}"/><ellipse cx="100" cy="189" rx="30" ry="5" fill="${dark ? '#4A3424' : '#B98E62'}" opacity=".55"/>
    <path d="M44 189c1-5 2-6 4-8M50 190c0-4 1-6 3-7M150 189c-1-5-2-6-4-8M156 190c0-4-1-6-3-7" stroke="#5DBB63" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${g}</svg>`;
}
const miniTree = (c = '#3FA86B') => `<svg viewBox="0 0 24 26" aria-hidden="true"><path d="M12 25v-8" stroke="#8B5E3C" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="10" r="7.5" fill="${c}"/><circle cx="7.5" cy="13" r="4.5" fill="#2E8B57"/><circle cx="16.5" cy="13.5" r="4.5" fill="#1E7A46"/></svg>`;

function vBreak() {
  const g = S.istg;
  if (!BR || BR.done) BR = { end: now() + BREAK_MS, n: 0, from: PREVH && !/^#\/break/.test(PREVH) ? PREVH : '#/', done: false };
  const phr = S.istg.phr || 0;
  const el = view(`
  <div class="ph"><div><span class="eyebrow">Istighfar break · 5 min</span><h1>استراحة استغفار</h1><p>ريّح عينك من المذاكرة 5 دقايق. كل ما تستغفر الشجرة بتكبر، ولما توصل ${TREE_N} بتتزرع في حديقتك وتبدأ شجرة جديدة.</p></div></div>
  <div class="brk">
    <div class="card brk-main">
      <div class="brk-top">
        <div class="brk-tm"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="tr"/><circle cx="22" cy="22" r="19" class="pg" id="bt-r" pathLength="100"/></svg><div><b id="bt">5:00</b><small>الوقت الباقي</small></div></div>
        <div class="brk-cnt"><b id="bc">${g.cur}</b><small>من ${TREE_N} للشجرة دي</small></div>
      </div>
      <div class="tree" id="tree">${treeSvg(g.cur, g.trees, false)}</div>
      <div class="tbar"><i id="tbar" style="width:${g.cur}%"></i></div>
      <button class="tap" id="tap"><span id="tphr">${PHR[phr]}</span><small>دوس هنا أو Space</small></button>
      <div class="seg phr" id="phr">${PHR.map((p, i) => `<button data-v="${i}" class="${i === phr ? 'on' : ''}">${p}</button>`).join('')}</div>
    </div>
    <div class="brk-side">
      <div class="card verse"><p>﴿فَقُلْتُ اسْتَغْفِرُوا رَبَّكُمْ إِنَّهُ كَانَ غَفَّارًا﴾</p><small>سورة نوح · آية 10</small></div>
      <div class="card"><div class="row" style="margin-bottom:10px"><h3 style="font-size:16px">حديقتك</h3><span class="sp"></span><span class="pill" id="g-n">${g.trees} ${g.trees === 1 ? 'tree' : 'trees'}</span></div>
        <div class="garden" id="garden"></div>
        <div class="gstats"><div><b id="gs-s">${BR.n}</b><small>الاستراحة دي</small></div><div><b id="gs-d">${g.days[today()] || 0}</b><small>النهارده</small></div><div><b id="gs-t">${g.total}</b><small>كله</small></div></div>
      </div>
      <details class="card sayyid"><summary><span>سيد الاستغفار</span>${ic('chevL')}</summary><p>اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليّ، وأبوء لك بذنبي فاغفر لي، فإنه لا يغفر الذنوب إلا أنت.</p><small>رواه البخاري</small></details>
      <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" id="b-re">${ic('review')} ابدأ الـ5 دقايق من الأول</button><a class="btn sm ghost" href="${BR.from}">${ic('arrowR')} ارجع للمذاكرة</a></div>
    </div>
  </div>`, 'brk-v');
  const garden = () => { const n = g.trees, show = Math.min(n, 36), C = ['#3FA86B', '#5DBB63', '#2E8B57', '#76C043'];
    $('#garden').innerHTML = (n ? Array.from({ length: show }, (_, i) => `<span class="gt">${miniTree(C[i % C.length])}</span>`).join('') + (n > show ? `<span class="more">+${n - show}</span>` : '') : '')
      + `<span class="gt cur" title="الشجرة اللي بتكبر دلوقتي" style="--g:${g.cur / TREE_N}">${miniTree('#9CCC65')}</span>`
      + (n ? '' : `<p class="muted" style="margin:6px 0 0;font-size:13px;width:100%">لسه مفيش شجر. أول ${TREE_N} استغفار هيزرعوا أول شجرة.</p>`); };
  garden();
  let lock = false;
  const paint = fresh => { $('#tree').innerHTML = treeSvg(g.cur, g.trees, fresh); $('#bc').textContent = g.cur; $('#tbar').style.width = (g.cur / TREE_N * 100) + '%';
    $('#gs-s').textContent = BR.n; $('#gs-d').textContent = g.days[today()] || 0; $('#gs-t').textContent = g.total; $('#g-n').textContent = `${g.trees} ${g.trees === 1 ? 'tree' : 'trees'}`; garden(); };
  const plus = () => { const b = $('#tap'); const s = document.createElement('span'); s.className = 'plus1'; s.textContent = '+1'; s.style.left = (30 + Math.random() * 40) + '%'; b.appendChild(s); setTimeout(() => s.remove(), 900); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); };
  const tap = () => {
    if (lock) return;
    g.cur++; g.total++; BR.n++; const d = today(); g.days[d] = (g.days[d] || 0) + 1;
    try { navigator.vibrate && navigator.vibrate(8); } catch (e) {}
    plus();
    if (g.cur >= TREE_N) {
      lock = true; paint(true); $('#tree').classList.add('done');
      confetti(80); toast('🌳 شجرة جديدة اتزرعت في حديقتك');
      setTimeout(() => { g.cur = 0; g.trees++; save(); $('#tree') && ($('#tree').classList.remove('done'), paint(true)); lock = false; }, 1800);
    } else paint(true);
    save();
  };
  $('#tap').onclick = tap;
  $('#tree').onclick = tap;
  $('#phr').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.istg.phr = +b.dataset.v; save(); $$('#phr button').forEach(x => x.classList.toggle('on', x === b)); $('#tphr').textContent = PHR[+b.dataset.v]; };
  $('#b-re').onclick = () => { BR.end = now() + BREAK_MS; BR.done = false; tick(); toast('بدأنا 5 دقايق جداد'); };
  const key = e => { if ((e.code === 'Space' || e.key === 'Enter') && !/INPUT|TEXTAREA|BUTTON|SUMMARY/.test(document.activeElement.tagName) && !$('.ov')) { e.preventDefault(); tap(); } };
  addEventListener('keydown', key);
  const tick = () => {
    if (!$('#bt')) return;
    const left = Math.max(0, BR.end - now()), s = Math.ceil(left / 1000);
    $('#bt').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    $('#bt-r').style.strokeDashoffset = 100 - left / BREAK_MS * 100;
    if (left <= 0 && !BR.done) { BR.done = true; finish(); }
  };
  const finish = () => modal(`<div style="text-align:center"><div style="width:110px;margin:0 auto 6px">${treeSvg(Math.max(g.cur, 1), g.trees, false)}</div><h3 style="font-size:22px">خلصت الـ5 دقايق 🌿</h3><p class="muted">استغفرت <b style="color:var(--ink)">${BR.n}</b> مرة في الاستراحة دي. ربنا يتقبل ويفتح عليك.</p>
    <div class="row" style="justify-content:center;gap:8px;margin-top:14px"><a class="btn pri" href="${BR.from}" data-close>${ic('play')} ارجع للمذاكرة</a><button class="btn" id="mk">كمّل 5 دقايق كمان</button></div></div>`,
    m => { $('#mk', m).onclick = () => { BR.end = now() + BREAK_MS; BR.done = false; m.remove(); }; });
  const iv = setInterval(tick, 500); tick();
  cleanup.push(() => { clearInterval(iv); removeEventListener('keydown', key); });
}

/* ---------- small touches ---------- */
const DUAS = [
  ['اللهم لا سهل إلا ما جعلته سهلاً، وأنت تجعل الحزن إذا شئت سهلاً', 'دعاء قبل المذاكرة'],
  ['﴿رَبِّ اشْرَحْ لِي صَدْرِي، وَيَسِّرْ لِي أَمْرِي﴾', 'سورة طه · 25–26'],
  ['﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾', 'سورة طه · 114'],
];
function countUp(root) {
  $$('[data-count]', root).forEach(b => { const to = +b.dataset.count; if (!to || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t0 = performance.now(), dur = 900;
    const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); b.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(step); }; b.textContent = '0'; requestAnimationFrame(step); });
}
function topBtn() {
  const b = document.createElement('button'); b.className = 'totop'; b.title = 'لفوق'; b.innerHTML = ic('up') + '<svg class="tp" viewBox="0 0 44 44" aria-hidden="true"><rect x="1.5" y="1.5" width="41" height="41" rx="13" pathLength="100"/></svg>'; b.onclick = () => scrollTo({ top: 0, behavior: 'smooth' }); document.body.appendChild(b);
  let raf = 0; addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; b.classList.toggle('on', scrollY > 900 && !document.body.classList.contains('in-session')); const mx = document.documentElement.scrollHeight - innerHeight; b.style.setProperty('--sp', mx > 0 ? Math.min(100, scrollY / mx * 100).toFixed(1) : 0); }); }, { passive: true });
}

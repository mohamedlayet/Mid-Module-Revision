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
const TREE_N = 33, BREAK_MS = 5 * 6e4;
let BR = null, PREVH = '#/';
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// v4.6 tree: a rounded crown that fills in blob by blob while the whole tree grows, fruit at the end, glow when complete
const TPAL = [['#2E7D4F', '#43A562', '#7CCB72', '#E5484D'], ['#2F7A5A', '#4CAF7D', '#8FD694', '#FF8FB1'], ['#3D7A2E', '#5FA83F', '#A6D66A', '#FFA53D'], ['#246B5E', '#3C9A7E', '#7FD0B0', '#F06292']];
const CROWN = [[100, 100, 26, 1], [76, 108, 20, 0], [124, 106, 21, 0], [100, 76, 24, 1], [80, 84, 20, 2], [121, 82, 21, 1], [62, 98, 16, 0], [139, 96, 16, 0], [100, 56, 18, 2], [84, 62, 16, 1], [117, 62, 16, 2], [68, 118, 14, 0], [133, 120, 14, 0], [100, 120, 18, 2]];
const FRUIT = [[84, 92], [117, 96], [100, 70], [70, 106], [131, 110], [92, 118], [112, 58], [87, 63]];
const SPARK = [[38, 70], [166, 82], [58, 34], [146, 30], [30, 128], [172, 140]];
function treeSvg(cur, seed, fresh) {
  const dark = isDark(), bark = dark ? '#B07C52' : '#7A4E2D', P = TPAL[seed % TPAL.length], id = 'tp' + (seed % TPAL.length);
  const p = Math.min(1, cur / TREE_N), full = cur >= TREE_N;
  let g = '';
  if (cur === 0) g = `<ellipse cx="100" cy="186" rx="7" ry="5" fill="${bark}" class="${fresh ? 'nw' : ''}"/><path d="M100 181c0-4 2-6 4-7" stroke="${P[1]}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  else if (p < .15) {
    const k = p / .15, h = 14 + k * 30, s = .55 + k * .5;
    g = `<path d="M100 188C100 ${188 - h * .5} 99 ${188 - h * .8} 100 ${188 - h}" stroke="${P[0]}" stroke-width="${2.6 + k}" fill="none" stroke-linecap="round"/>
      <path d="M100 ${188 - h}c-4-6-12-7-17-3 4 5 12 6 17 3z" fill="${P[2]}" style="transform-origin:100px ${188 - h}px;transform:scale(${s})" class="${fresh ? 'nw' : ''}"/>
      <path d="M100 ${188 - h}c4-6 12-7 17-3-4 5-12 6-17 3z" fill="${P[1]}" style="transform-origin:100px ${188 - h}px;transform:scale(${s})"/>`;
  } else {
    const q = (p - .15) / .7, sc = (.55 + .45 * Math.min(1, q)).toFixed(3);
    const nb = Math.max(1, Math.min(CROWN.length, Math.ceil(q * CROWN.length)));
    const prevNb = Math.max(1, Math.min(CROWN.length, Math.ceil(((cur - 1) / TREE_N - .15) / .7 * CROWN.length)));
    const nf = p >= .85 ? Math.min(FRUIT.length, Math.ceil((p - .85) / .15 * FRUIT.length)) : 0;
    const prevNf = (cur - 1) / TREE_N >= .85 ? Math.min(FRUIT.length, Math.ceil(((cur - 1) / TREE_N - .85) / .15 * FRUIT.length)) : 0;
    g = `<g style="transform-origin:100px 188px;transform:scale(${sc})">
      <path d="M90 189c4-3 5-8 5-16 0-16 1-30-1-44h12c-2 14-1 28-1 44 0 8 1 13 5 16z" fill="${bark}"/>
      <g stroke="${bark}" fill="none" stroke-linecap="round"><path d="M98 142Q86 126 72 118" stroke-width="5"/><path d="M102 138Q114 122 128 114" stroke-width="5"/><path d="M100 132Q99 112 100 92" stroke-width="5.5"/><path d="M97 152Q84 146 70 140" stroke-width="3.5"/></g>
      ${CROWN.slice(0, nb).map(([x, y, r, t], i) => `<g class="${fresh && i >= prevNb - 0 && i === nb - 1 && nb !== prevNb ? 'nw' : ''}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}-${t})"/><circle cx="${x - r * .32}" cy="${y - r * .34}" r="${(r * .42).toFixed(1)}" fill="#fff" opacity=".13"/></g>`).join('')}
      ${FRUIT.slice(0, nf).map(([x, y], i) => `<g class="${fresh && i === nf - 1 && nf !== prevNf ? 'nw' : ''}"><circle cx="${x}" cy="${y}" r="4.6" fill="${P[3]}"/><circle cx="${x - 1.5}" cy="${y - 1.6}" r="1.4" fill="#fff" opacity=".75"/></g>`).join('')}
    </g>`;
  }
  const sky = dark ? ['#1B2A3A', '#141B24'] : ['#E6F4FF', '#F7FBF4'];
  return `<svg viewBox="0 0 200 206" class="tree-svg${full ? ' full' : ''}" role="img" aria-label="شجرة الاستغفار">
    <defs><radialGradient id="sky" cx="50%" cy="38%" r="62%"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}" stop-opacity="0"/></radialGradient>
      ${[0, 1, 2].map(t => `<radialGradient id="${id}-${t}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${P[Math.min(2, t + 1)]}"/><stop offset="1" stop-color="${P[t]}"/></radialGradient>`).join('')}
      <radialGradient id="halo"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".85"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient></defs>
    <circle cx="100" cy="104" r="98" fill="url(#sky)"/>
    ${dark ? '<circle cx="158" cy="40" r="11" fill="#F4E7B8"/><circle cx="163" cy="36" r="10" fill="#1B2A3A"/>' : '<circle cx="158" cy="40" r="12" fill="#FFD54A" opacity=".85"/>'}
    ${full ? `<circle class="t-halo" cx="100" cy="92" r="92" fill="url(#halo)"/>${SPARK.map(([x, y], i) => `<path class="t-sp" style="animation-delay:${i * .25}s" d="M${x} ${y - 6}l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="#FFD54A"/>`).join('')}` : ''}
    <ellipse cx="100" cy="190" rx="74" ry="10" fill="${dark ? '#2B3A22' : '#CFE7B6'}"/><ellipse cx="100" cy="189" rx="30" ry="5" fill="${dark ? '#4A3424' : '#B98E62'}" opacity=".55"/>
    <path d="M44 189c1-5 2-6 4-8M50 190c0-4 1-6 3-7M150 189c-1-5-2-6-4-8M156 190c0-4-1-6-3-7" stroke="${P[1]}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${full ? `<g><circle cx="58" cy="186" r="2.6" fill="${P[3]}"/><circle cx="144" cy="187" r="2.6" fill="#FFD54A"/><circle cx="66" cy="190" r="2" fill="#fff"/><circle cx="136" cy="191" r="2" fill="${P[3]}"/></g>` : ''}
    ${g}</svg>`;
}
const miniTree = (i = 0) => { const P = TPAL[(typeof i === 'number' ? i : 0) % TPAL.length]; return `<svg viewBox="0 0 24 26" aria-hidden="true"><path d="M10.8 25.5c.8-.6 1-1.6 1-3V17h1.4v5.5c0 1.4.2 2.4 1 3z" fill="#8B5E3C"/><circle cx="12" cy="10" r="7.5" fill="${P[1]}"/><circle cx="7.5" cy="13" r="4.5" fill="${P[0]}"/><circle cx="16.5" cy="13.5" r="4.5" fill="${P[0]}"/><circle cx="10" cy="7.5" r="3" fill="${P[2]}" opacity=".7"/><circle cx="14.5" cy="9.5" r="1.3" fill="${P[3]}"/><circle cx="8.5" cy="12.5" r="1.2" fill="${P[3]}"/></svg>`; };

function vBreak() {
  const g = S.istg;
  while (g.cur >= TREE_N) { g.cur -= TREE_N; g.trees++; save(); }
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
      <div class="tbar"><i id="tbar" style="width:${g.cur / TREE_N * 100}%"></i></div>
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
    $('#garden').innerHTML = (n ? Array.from({ length: show }, (_, i) => `<span class="gt">${miniTree(i)}</span>`).join('') + (n > show ? `<span class="more">+${n - show}</span>` : '') : '')
      + `<span class="gt cur" title="الشجرة اللي بتكبر دلوقتي" style="--g:${g.cur / TREE_N}">${miniTree(g.trees)}</span>`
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
      $('#tree').insertAdjacentHTML('beforeend', `<div class="t-msg"><b>🌳 شجرة كملت!</b><small>اتزرعت في حديقتك · ${g.trees + 1} لحد دلوقتي</small></div>`);
      confetti(80);
      setTimeout(() => { g.cur = 0; g.trees++; save(); $('#tree') && ($('#tree').classList.remove('done'), paint(true)); lock = false; }, 2800);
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

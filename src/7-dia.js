/* ---------- microbiology diagrams (replace the guide's ASCII drawings) ---------- */
DIA.growth = () => {
  const x0 = 64, y0 = 236, w = 470, h = 160, X = f => (x0 + f * w).toFixed(1), Y = f => (y0 - f * h).toFixed(1);
  const ph = [[0, .2, 'Lag', 'no division'], [.2, .5, 'Log', 'rapid division'], [.5, .76, 'Stationary', 'live = dead'], [.76, 1, 'Decline', 'dead > live']];
  const pill = (x, y, t, fill, col, a = 'middle') => { const wd = t.length * 6.1 + 18, xs = a === 'middle' ? x - wd / 2 : x; return `<rect x="${xs}" y="${y - 13}" width="${wd}" height="20" rx="10" fill="${fill}"/>${tx(xs + wd / 2, y + 1, t, { a: 'middle', s: 10.5, w: 700, c: col })}`; };
  return sv(570, 290, `
    ${ph.map(([a, b, n, s], i) => `<rect x="${X(a)}" y="${y0 - h - 6}" width="${(b - a) * w}" height="${h + 6}" fill="${i % 2 ? 'transparent' : C.p2}" opacity=".7"/>${tx((+X(a) + +X(b)) / 2, 34, n, { a: 'middle', s: 13, w: 800, c: C.ink })}${tx((+X(a) + +X(b)) / 2, 50, s, { a: 'middle', s: 10.5 })}`).join('')}
    ${[.2, .5, .76].map(f => `<path d="M${X(f)} ${y0 - h - 6}V${y0}" stroke="${C.ln}" stroke-dasharray="3 5"/>`).join('')}
    ${axes(x0, y0, w, h, 'Time', 'Log cell number')}
    <path d="M${X(0)} ${Y(.1)}C${X(.12)} ${Y(.1)} ${X(.16)} ${Y(.11)} ${X(.21)} ${Y(.2)}C${X(.3)} ${Y(.38)} ${X(.4)} ${Y(.82)} ${X(.52)} ${Y(.86)}L${X(.74)} ${Y(.86)}C${X(.83)} ${Y(.86)} ${X(.9)} ${Y(.72)} ${X(1)} ${Y(.42)}" fill="none" stroke="${C.s}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="${X(.355)}" cy="${Y(.55)}" r="5" fill="${C.a}"/>${pill(+X(.355) + 12, +Y(.55) + 4, 'Antibiotics work best', C.a, '#fff', 'start')}
    <circle cx="${X(.63)}" cy="${Y(.86)}" r="5" fill="${C.g}"/>${pill(+X(.63), +Y(.86) + 26, 'Spores first appear', C.g, '#fff')}`);
};
DIA.phage = () => {
  const cx = 130, hx = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)},${(74 + r * Math.sin(a)).toFixed(1)}`;
  const hex = [0, 1, 2, 3, 4, 5].map(i => hx(48, Math.PI / 6 + i * Math.PI / 3)).join(' ');
  const lab = (y, ty, t, s) => `<path d="M${ty} ${y}H250" stroke="${C.ln}" stroke-width="1.3"/><circle cx="${ty}" cy="${y}" r="3" fill="${C.ink}"/>${tx(258, y + (s ? -2 : 4), t, { s: 12.5, w: 800, c: C.ink })}${s ? tx(258, y + 13, s, { s: 10.5 }) : ''}`;
  const stripes = Array.from({ length: 9 }, (_, i) => `<path d="M${cx - 11} ${136 + i * 9}H${cx + 11}" stroke="${C.ln}" stroke-width="1.2"/>`).join('');
  const leg = s => `<path d="M${cx + s * 12} 222L${cx + s * 46} 248L${cx + s * 40} 284" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M${cx + s * 6} 222L${cx + s * 26} 252L${cx + s * 18} 286" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>`;
  return sv(500, 300, `
    <polygon points="${hex}" fill="${C.soft}" stroke="${C.s}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M${cx - 24} 60c8-12 16 12 24 0s16 12 24 0M${cx - 26} 78c8-12 16 12 24 0s16 12 24 0s10 10 4 14M${cx - 18} 96c8-10 14 10 22 0" fill="none" stroke="${C.s}" stroke-width="2" stroke-linecap="round"/>
    <rect x="${cx - 16}" y="120" width="32" height="10" rx="3" fill="${C.ink}" opacity=".75"/>
    <rect x="${cx - 12}" y="130" width="24" height="84" rx="4" fill="${C.p2}" stroke="${C.ink}" stroke-width="1.6"/>${stripes}
    <rect x="${cx - 30}" y="214" width="60" height="9" rx="3" fill="${C.ink}" opacity=".75"/>
    ${leg(1)}${leg(-1)}
    ${lab(74, cx + 48, 'Head (Capsid)', 'contains viral DNA / RNA')}${lab(125, cx + 16, 'Collar / Neck')}${lab(172, cx + 12, 'Sheath', 'contractile tube for DNA injection')}${lab(218, cx + 30, 'Base plate')}${lab(262, cx + 40, 'Tail fibers', 'attach to bacterial cell wall receptors')}`);
};

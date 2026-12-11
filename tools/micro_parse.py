"""Micro study guide -> summaries (micro_sum.json) + guide MCQs (micro_q.json).
usage: micro_parse.py <tools dir> <out dir>"""
import sys, os, re, json
sys.path.insert(0, sys.argv[1]); sys.stdout.reconfigure(encoding='utf-8')
import guide_parse as G
OUT = sys.argv[2]
FIX = {'$\u200beta$': 'β', '$\u200blpha$': 'α', '$ ightarrow$': '→', '$F^+$': 'F⁺', '$F^-$': 'F⁻', '$R^+$': 'R⁺', '$R$': 'R', '$F$': 'F', '$S$': 'S'}
_clean = G.clean
def clean(t):
    for k, v in FIX.items(): t = t.replace(k, v)
    t = t.replace('\u200b', '')
    return _clean(t)
G.clean = clean
G.DOCS.clear()
G.DOCS['micro'] = dict(pdf='microbiology-comprehensive-study-guide.pdf', ov={}, LEC=24, SEC=19, H3=15, H4=14, TSZ=12, TX=28.7,
                       lv={23.2: 0, 25.7: 0, 33.2: 1, 41.7: 1, 45.1: 1, 51.6: 1}, wrap=10.0)
_tr = G.table_rows
def table_rows(lines, cfg):
    # merge wrapped lines (gap <= 11) into the line above so a wrapped label stays in its row
    out = []
    for L in lines:
        if out and out[-1]['p'] == L['p'] and 0 < out[-1]['y0'] - L['y'] <= 11 :
            out[-1]['frags'] = out[-1]['frags'] + L['frags']; out[-1]['y0'] = L['y']
        else: out.append(dict(L, frags=list(L['frags']), y0=L['y']))
    from collections import Counter  # an x shared by most lines is a column start
    cnt = Counter(x for L in lines for x in {round(f.x) for f in L['frags']})
    cols = {x for x, n in cnt.items() if n >= max(3, .6 * len(lines))}
    for L in out:
        for f in L['frags']:
            if round(f.x) in cols: f.cs = True
    rows = _tr(out, cfg)
    fixed = []
    for r in rows:  # a stray continuation (plain text in col 0, rest empty) belongs to the last cell above
        if fixed and not r[0].startswith('**') and not any(r[1:]):
            k = max(i for i, c in enumerate(fixed[-1]) if c); fixed[-1][k] += ' ' + r[0]
        else: fixed.append(r)
    rows = fixed
    return [[re.sub(r'\s*\$\s*ightarrow\$\s*', ' → ', c) for c in r] for r in rows]
G.table_rows = table_rows
_sa = G.split_alerts
G.split_alerts = lambda t: _sa(re.sub(r"\*\*(DOCTOR['’]S EXAM ALERT[^*]*)\*\*:", r'\1:', t))
_prep = G.prep
def prep(key):
    out, run = [], False; NAMES = iter(['growth', 'phage', 'hgt', 'vir', 'abx'])
    for L in _prep(key):
        dia = abs(L['sz'] - 12) < .1 and not L['b'] and L['x'] < 27
        if dia and not run: out.append(dict(L, t='@@' + next(NAMES) + '@@', sz=99, x=23.2))
        if not dia: out.append(L)
        run = dia
    return out
G.prep = prep
CARDS = {
 'hgt': ('Horizontal Gene Transfer (HGT)', 3, [('1', 'Transformation', 'Free / Naked DNA taken up'), ('2', 'Conjugation', 'Sex Pilus cell contact'), ('3', 'Transduction', 'Bacteriophage vector')]),
 'vir': ('Bacterial Virulence Factors', 4, [('1', 'Adherence Factors', 'Ordinary Pili'), ('2', 'Antiphagocytic Factors', 'Capsule, Protein A'), ('3', 'Antigenic Variation', 'Surface Shift'), ('4', 'Toxin Production', 'Exo vs Endotoxin')]),
 'abx': ('5 Major Mechanisms of Antibiotic Action', 5, [('1', 'Cell Wall Synthesis Inhibition', 'Penicillins / Ceph'), ('2', 'Cell Membrane Disruption', 'Polymyxin / Colistin'), ('3', 'Protein Synthesis', '30S / 50S'), ('4', 'Nucleic Acid Synthesis', 'DNA / RNA Gyrase'), ('5', 'Metabolic Pathways', 'Folic Acid (Sulfonamides)')]),
}
CAP = {'growth': 'Bacterial growth curve · log cell number against time', 'phage': 'Bacteriophage structure'}
def fixs(x):
    x = re.sub(r'\$?\s*ightarrow\s*\$?', '→', x)
    x = x.replace('\\ ', ' ').replace('$', '')
    x = re.sub(r'(Decline|Stationary|Lag|Log)(\*\*)?:(?=\S)', r'\1\2: ', x)
    return x
def post(o):
    if isinstance(o, str): return fixs(o)
    if isinstance(o, list):
        res = []
        for b in o:
            m = isinstance(b, dict) and b.get('t') == 'p' and re.fullmatch(r'@@(\w+)@@', b.get('h', ''))
            if m and m.group(1) in CARDS:
                ttl, cols, its = CARDS[m.group(1)]
                res.append({'t': 'h4', 'h': ttl}); res.append({'t': 'cards', 'cols': cols, 'items': [{'n': n, 'h': h, 'b': d} for n, h, d in its]})
            elif m: res.append({'t': 'dia', 'name': m.group(1), 'cap': CAP[m.group(1)]})
            elif isinstance(b, dict) and b.get('t') == 'list' and any('@@' in i['h'] for i in b['items']):
                for i in b['items']:  # the phage drawing was glued to the list item above it
                    mm = re.search(r'\s*@@(\w+)@@\s*', i['h'])
                    if mm: i['h'] = i['h'][:mm.start()]
                res.append(post(b))
                if mm: res.append({'t': 'dia', 'name': mm.group(1), 'cap': CAP[mm.group(1)]})
            else: res.append(post(b))
        return res
    if isinstance(o, dict): return {k: post(v) for k, v in o.items()}
    return o
S = post(G.summaries())
for lid, v in S.items(): print(lid, v['title'], [(s['name'], len(s['blocks'])) for s in v['secs']])
json.dump(G.htmlify(S), open(os.path.join(OUT, 'micro_sum.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(OUT, 'clean_micro.txt'), 'w', encoding='utf-8').write(fixs(G.plain_text('micro')))

"""Build the site: python build.py  ->  index.html
reads data/ (questions, summaries, fonts, images) and src/ (app.css + *.js, joined in name order; 9-boot.js last)
"""
import sys, os, re, json, base64, glob
sys.stdout.reconfigure(encoding='utf-8')
PROJ = os.path.dirname(os.path.abspath(__file__))
SCR = os.path.join(PROJ, 'data')
CACHE = os.path.join(SCR, 'assets')
SRC = os.path.join(PROJ, 'src')

h = open(os.path.join(SCR, 'old_v2.html'), encoding='utf-8').read()
D = json.loads(re.search(r'window\.MMR=(.*?);\n</script>', h, re.S).group(1).replace('<\\/', '</'))
AUD = json.load(open(os.path.join(SCR, 'audit_decisions.json'), encoding='utf-8'))
# micro study guide (2026-12-11): its MCQs join the bank; summaries merged below
D['questions'] += json.load(open(os.path.join(SCR, 'micro_q.json'), encoding='utf-8'))
# Apex quiz PDF (2026-12-12): replacements for questions that depended on a previous one
D['questions'] += json.load(open(os.path.join(SCR, 'extra_q.json'), encoding='utf-8'))
# Apex formative quiz (2026-12-11): first, so it wins over identical bank copies in the dedupe
FQ = json.load(open(os.path.join(SCR, 'fq_q.json'), encoding='utf-8'))
D['questions'] = FQ + D['questions']
# pharma 'doctor' questions come from the pharma summary, so they share the summaries source
for q in D['questions']:
    if q.get('src') == 'doctor': q['src'] = 'guide'

# ---------- subjects & lectures ----------
SUBJECTS = [
    {'id': 'micro', 'name': 'Microbiology', 'short': 'Micro', 'code': 'Micro'},
    {'id': 'para', 'name': 'Parasitology', 'short': 'Para', 'code': 'Para'},
    {'id': 'path', 'name': 'Pathology', 'short': 'Path', 'code': 'Path'},
    {'id': 'phar', 'name': 'Pharmacology', 'short': 'Pharma', 'code': 'Pharma'},
]
TITLES = {'micro-3': 'Normal flora, virulence factors & antimicrobials'}
lectures = []
for l in D['lectures']:
    if l['id'] == 'path-4': continue
    lectures.append({'id': l['id'], 's': l['s'], 'label': l['label'], 'badge': l['badge'], 'title': TITLES.get(l['id'], l['title'])})

# ---------- questions: audit ----------
drop = set(k for k in AUD['drop'] if not k.endswith('*'))
dropp = [k[:-1] for k in AUD['drop'] if k.endswith('*')]
qs = []
for q in D['questions']:
    if q['id'] in drop or any(q['id'].startswith(p) for p in dropp) or q['lec'] == 'path-4':
        continue
    q = dict(q)
    if q['id'] in AUD['move']: q['lec'] = AUD['move'][q['id']]
    if q['id'] in AUD.get('edit', {}): q.update(AUD['edit'][q['id']])
    if q['id'] == 'para-lec4-46':
        q['q'] = re.sub(r'\s*3\)\s.*$', '', q['q'])
        q['ma'] = [m for m in q.get('ma', []) if not m.strip().startswith('3)')]
    qs.append(q)
# dedupe identical question + answer within a lecture
def norm(s): return re.sub(r'[^a-z0-9]+', '', s.lower())
seen, out, dups = set(), [], 0
for q in qs:
    ans = q.get('a', '') and ' '.join(o['t'] for o in q['o'] if o['l'] in q['a']) or ' '.join(q.get('ma', []))
    k = (q['lec'], norm(q['q'])[:160], norm(ans)[:80])
    if k in seen: dups += 1; continue
    seen.add(k); out.append(q)
qs = out
# fewer written questions (user, 2026-12-11): picture-less "Identify" items + near-repeats
WDROP = {'para-lec3-29', 'para-lec3-32', 'phar-lect1-30',
         # 2nd trim (user): repeats of formative written Qs + minor ones; formative Qs are never dropped
         'phar-lect1-27', 'phar-rev-w1', 'para-lec3-17', 'para-lec3-24', 'para-lec3-26', 'para-paray-60',
         'para-lec3-23', 'para-lec3-30', 'para-lec3-31', 'para-lec3-33', 'para-lec3-16', 'micro-lect2-17', 'micro-lect2-14', 'phar-lect2-33'}
nw0 = sum(1 for q in qs if q.get('w'))
qs = [q for q in qs if q.get('src') == 'formative' or not (q.get('w') and (q['id'] in WDROP or (re.search(r'-g[78]$', q['id']) and not q.get('pics'))))]
print('written', nw0, '->', sum(1 for q in qs if q.get('w')))
print('dropped', len(D['questions']) - len(qs) - dups, 'audited ·', dups, 'duplicates · kept', len(qs))
from collections import Counter
c = Counter(q['lec'] for q in qs)
for l in lectures: print(f"  {l['id']:9} {c[l['id']]:4}  {l['title']}")

# ---------- summaries ----------
G = json.load(open(os.path.join(SCR, 'guide_sum.json'), encoding='utf-8'))
G.update(json.load(open(os.path.join(SCR, 'micro_sum.json'), encoding='utf-8')))
P = json.load(open(os.path.join(SCR, 'phar_sum.json'), encoding='utf-8'))
AR = {'guide': 'الشرح', 'req': 'المطلوب في الامتحان', 'alerts': 'تنبيهات الدكتور', 'sheet': 'مراجعة سريعة'}
# 2026-12-13 trim (all but pharma): drop the meta "exam requirements" section and cut long
# explanation bullets / paragraphs down to their core sentence(s)
_SPL = re.compile(r'(?<!e\.g)(?<!i\.e)(?<!vs)(?<!\bDr)(?<=[.!?])\s+(?=[A-Z<(])')
def _short(h, lim=110):
    if len(re.sub('<[^>]+>', '', h)) <= lim: return h
    out = ''
    for s in _SPL.split(h):
        out = (out + ' ' + s).strip()
        if len(re.sub('<[^>]+>', '', out)) >= lim * 0.6: break
    out += '</b>' * max(0, out.count('<b>') - out.count('</b>'))
    out += '</i>' * max(0, out.count('<i>') - out.count('</i>'))
    return out
# 2026-12-13 low-value guide blocks (block index, or "block.item"): field definitions, lead-ins, filler
DEL = {'para-1': '1 5 8 11 14 17', 'para-2': '1', 'para-4': '13',
       'path-1': '0 1 3 11 14 17 25 26', 'path-2': '1.0', 'path-3': '1.0 3 15', 'path-4': '1 5',
       'micro-1': '1 2 3 6 10 17', 'micro-2': '4 10 20 26', 'micro-3': '1 13 27 38'}
for k, v in G.items():
    for s in v['secs']:
        if s['kind'] != 'guide': continue
        d = set(DEL.get(k, '').split()); nb = []
        for i, bl in enumerate(s['blocks']):
            if str(i) in d: continue
            if bl['t'] == 'p' and not re.sub('<[^>]+>|\\s', '', bl['h']): continue
            if bl['t'] == 'list': bl['items'] = [it for j, it in enumerate(bl['items']) if f'{i}.{j}' not in d]
            nb.append(bl)
        s['blocks'] = nb
for v in G.values():
    v['secs'] = [s for s in v['secs'] if s['kind'] != 'req']
    for s in v['secs']:
        if s['kind'] != 'guide': continue
        for bl in s['blocks']:
            if bl['t'] == 'p': bl['h'] = _short(bl['h'])
            elif bl['t'] == 'table': bl['rows'] = [r if ri == 0 and not bl.get('nohead') else [_short(c, 120) for c in r] for ri, r in enumerate(bl['rows'])]
            elif bl['t'] == 'list':
                for it in bl['items']: it['h'] = _short(it['h'])
sums = []
for k, v in G.items():
    s, n = k.split('-')
    for sec in v['secs']: sec.setdefault('ar', AR.get(sec['kind'], ''))
    sums.append({'id': k, 's': s, 'lab': 'Extra' if k == 'path-4' else f'Lec {n}', 'title': v['title'], 'lecs': [] if k == 'path-4' else [k],
                 'extra': k == 'path-4', 'secs': v['secs']})
ph = P['phar']
sums.append({'id': 'phar', 's': 'phar', 'lab': 'Lec 1–4', 'title': ph['title'], 'intro': ph['intro'], 'credit': ph['credit'],
             'lecs': ['phar-1', 'phar-2', 'phar-34', 'phar-rev'], 'secs': ph['secs']})
order = {'micro': 0, 'para': 1, 'path': 2, 'phar': 3}
sums.sort(key=lambda s: (order[s['s']], s['extra'] if 'extra' in s else False, s['id']))

data = {'subjects': SUBJECTS, 'lectures': lectures, 'questions': qs, 'sums': sums}

# ---------- assemble ----------
def b64(f, m): return f'data:{m};base64,' + base64.b64encode(open(os.path.join(CACHE, f), 'rb').read()).decode()
FONTS = [('Anton', 400, 'normal', 'assets_fonts_anton-400.woff2', 'woff2'), ('Cairo', 400, 'normal', 'assets_fonts_cairo-400.woff2', 'woff2'),
         ('Cairo', 800, 'normal', 'assets_fonts_cairo-800.woff2', 'woff2'), ('IBM Plex Sans', 400, 'normal', 'assets_fonts_plex-400.woff2', 'woff2'),
         ('IBM Plex Sans', 600, 'normal', 'assets_fonts_plex-600.woff2', 'woff2'), ('Instrument Serif', 400, 'italic', 'instrument-0.font', 'ttf'),
         ('Instrument Serif', 400, 'normal', 'instrument-1.font', 'ttf')]
ff = ''.join(f"@font-face{{font-family:'{n}';font-weight:{w};font-style:{st};font-display:swap;src:url({b64(f, 'font/' + t)}) format('{'woff2' if t == 'woff2' else 'truetype'}')}}\n" for n, w, st, f, t in FONTS)
css = ff + open(os.path.join(SRC, 'app.css'), encoding='utf-8').read()
js = '\n'.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(SRC, '*.js'))))
data_js = 'window.MMR=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';'
icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23D8304C'/%3E%3Cstop offset='1' stop-color='%238E1430'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='40' height='40' rx='12' fill='url(%23g)'/%3E%3Cpath d='M7.5 26.5h4.2l3.6-13 4.7 12.5 4.7-12.5 3.6 13h4.2' fill='none' stroke='white' stroke-width='3.1' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"
html = f"""<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Mid-Module Revision</title>
<meta name="claude:search" content="A study app for medical students revising for a mid-module exam in microbiology, parasitology, pathology and pharmacology. Students read lecture summaries, answer a multiple-choice question bank, take timed mock exams, flip flashcards and review their mistakes. Mixed Arabic and English interface with a crimson header, subject emblems and an istighfar break page where a tree grows as you tap. Similar to a question bank or revision app.">
<meta name="description" content="Mid-Module Revision · Foundation 2: verbatim lecture summaries, {len(qs)} lecture-checked questions, mock exams, flashcards and spaced review. Made by Mohamed Ellayet.">
<meta name="theme-color" content="#C41E3A">
<link rel="icon" href="{icon}">
<script>try{{var s=JSON.parse(localStorage.getItem('mmr-v3')||'{{}}').set||{{}},t=s.theme||'auto';document.documentElement.dataset.accent=s.accent||'crimson';document.documentElement.dataset.theme=t==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t}}catch(e){{}}</script>
<style>
{css}
</style>
</head>
<body>
<noscript>Mid-Module Revision محتاج JavaScript يكون شغال.</noscript>
<script>
{data_js}
</script>
<script>
{js}
</script>
</body>
</html>
"""
dst = os.path.join(PROJ, 'index.html')
open(dst, 'w', encoding='utf-8').write(html)
print('wrote', dst, round(os.path.getsize(dst) / 1024), 'KB ·', len(sums), 'summaries')

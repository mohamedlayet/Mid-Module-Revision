"""Parse the pathology & parasitology study guides into verbatim structured summaries + clean text for questions.
usage: guide_parse.py <out.json>"""
import sys, os, re, json, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding='utf-8')
from pdflines import doc_lines, join, K
from widths import W
import overrides

DL = r'C:\Users\96650\Downloads'
DOCS = {
    'para': dict(pdf='f2-parasitology-exam-study-guide.pdf', ov=overrides.PARA, LEC=19, SEC=15, H3=13, H4=99, TSZ=11, TX=31.9,
                 lv={27.9: 0, 32.5: 0, 37.7: 1, 38.2: 1, 39.4: 1, 41.0: 1, 48.6: 2, 52.3: 2, 55.6: 2, 68.7: 2}, wrap=10.6),
    'path': dict(pdf='Principles_of_Pathology_Comprehensive_Study_Guide.pdf', ov=overrides.PATH, LEC=20, SEC=19, H3=15, H4=14, TSZ=12, TX=28.1,
                 lv={23.2: 0, 24.1: 0, 32.9: 1, 42.5: 2, 52.0: 3}, wrap=9.6),
}

REP = {r'\times': '×', r'\rightarrow': '→', r'\leftarrow': '←', r'\mu': 'µ', r'\ ': ' ', r'\beta': 'β', r'\alpha': 'α', r'\gamma': 'γ',
       r'\uparrow': '↑', r'\downarrow': '↓', r'\ge': '≥', r'\le': '≤', r'\pm': '±', r'\approx': '≈', r'\%': '%', r'\sim': '~', r'\cdot': '·', r'\,': ' '}
def latex(m):
    s = m.group(1)
    for k in sorted(REP, key=len, reverse=True): s = s.replace(k, REP[k])
    s = re.sub(r'\\(?:text|mathrm|textbf)\{([^}]*)\}', r'\1', s)
    s = re.sub(r'_\{?([\w+]+)\}?', r'\1', s)
    s = s.replace('^{2+}', '²⁺').replace('^{+}', '⁺').replace('^+', '⁺').replace('^{-}', '⁻').replace('^{3+}', '³⁺').replace('^2', '²').replace('^3', '³')
    return s.replace('{', '').replace('}', '').strip()

def clean(t):
    t = re.sub(r'\b([MB]) (?=(atures|olts|igration|iracidium|etacercaria|an\b|reaks|locked|M\b))', r'\1', t)
    t = re.sub(r'\$([^$]+)\$', latex, t)
    t = t.replace(' -> ', ' → ').replace('->', '→')
    t = re.sub(r'\*\*\*\*', '', t)
    t = re.sub(r'\*\*([^*]+?)\s+\*\*', r'**\1** ', t)          # move space out of bold
    t = re.sub(r'\*\*\s+([^*]+?)\*\*', r' **\1**', t)
    t = re.sub(r'[ \t]+', ' ', t)
    t = re.sub(r' +([:;,.!?)\]،؟])', r'\1', t)
    t = re.sub(r'([(\[]) +', r'\1', t)
    t = re.sub(r'\*\*([:;,.!?)]+)\*\*', r'\1', t)
    t = t.replace('**:**', ':').replace('** **', ' ')
    return t.strip()

def to_html(t):
    s = html.escape(t, quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    return s.replace('**', '')

def prep(key):
    cfg = DOCS[key]
    out = []
    for L in doc_lines(os.path.join(DL, cfg['pdf'])):
        k = (L['p'], int(L['y']))
        txt = cfg['ov'][k] if k in cfg['ov'] else join(L['frags'])
        if txt == '': continue
        L['t'] = clean(txt)
        if L['t'].strip('*- ') == '': continue
        out.append(L)
    return out

# ---------- tables ----------
def table_rows(lines, cfg):
    # header = leading bold lines packed closely together (a wrapped header), merged into one row
    nh = 1
    while nh < len(lines) and lines[nh]['b'] and lines[nh]['p'] == lines[0]['p'] and lines[nh - 1]['y'] - lines[nh]['y'] < 7: nh += 1
    xs = sorted({round(f.x, 0) for L in lines for f in L['frags'] if f.cs} | {round(cfg['TX'], 0)})
    if len(xs) < 2:
        h = sorted((f for L in lines[:nh] for f in L['frags']), key=lambda f: f.x)
        for a, b in zip(h, h[1:]):
            if b.x - (a.x + W(a.t, a.b) * a.sz * K[0]) > 8: xs.append(round(b.x, 0))
    cols = []
    for x in sorted(xs):
        if not cols or x - cols[-1] > 4: cols.append(x)
    head = [[] for _ in cols]
    for L in lines[:nh]:
        for f in L['frags']:
            ci = max(i for i, c in enumerate(cols) if f.x >= c - 1.5); head[ci].append(f)
    rows = [[clean(join(sorted(c, key=lambda f: (-f.y, f.x)))) if c else '' for c in head]] if nh else []
    for L in lines[nh:]:
        cells = [[] for _ in cols]
        for f in L['frags']:
            ci = max(i for i, c in enumerate(cols) if f.x >= c - 1.5)
            cells[ci].append(f)
        txt = [clean(join(c)) if c else '' for c in cells]
        if abs(L['frags'][0].x - cols[0]) < 1.5 and txt[0] or len(rows) <= (1 if nh else 0): rows.append(txt)
        else:
            for i, c in enumerate(txt):
                if c: rows[-1][i] = (rows[-1][i] + ' ' + c).strip()
    return [[clean(c.replace('** **', ' ')) for c in r] for r in rows]

# ---------- inline list splitting ----------
BUL = re.compile(r'(?<!\*)\*(?!\*)\s')
NUM = re.compile(r'(?:(?<=\s)|^)(\d{1,2})\.\s(?=\S)')
def split_inline(t):
    """-> lead text, [(marker, text)]"""
    marks = [(m.start(), m.end(), '•') for m in BUL.finditer(t)]
    last = 0
    for m in NUM.finditer(t):
        n = int(m.group(1))
        if n == 1 or n == last + 1:
            marks.append((m.start(), m.end(), f'{n}.')); last = n
    marks.sort()
    if not marks: return t, []
    lead = t[:marks[0][0]].strip()
    items = []
    for i, (s, e, mk) in enumerate(marks):
        end = marks[i + 1][0] if i + 1 < len(marks) else len(t)
        txt = t[e:end].strip()
        if txt: items.append((mk, txt))
    return lead, items

LABEL = re.compile(r'^\*\*[^*]{1,80}\*\*:?$|^[^*:]{1,60}:$')
def nest(items):
    """assign levels to flat inline items (marker, text)."""
    out, levels = [], []  # levels: list of (kind, bold)
    prev = None
    for mk, txt in items:
        kind = 'n' if mk[0].isdigit() else 'b'; bold = txt.startswith('**')
        if prev is None: lv = 0; levels = [(kind, bold)]
        elif LABEL.match(prev[1]) and not LABEL.match(txt) or (LABEL.match(prev[1]) and kind != prev[0]):
            lv = prev[2] + 1; levels = levels[:lv] + [(kind, bold)]
        else:
            same = [i for i, (k, b) in enumerate(levels) if k == kind]
            if LABEL.match(txt) and same: lv = same[0]
            else:
                sb = [i for i, (k, b) in enumerate(levels) if k == kind and b == bold]
                lv = sb[-1] if sb else (same[-1] if same else len(levels) - 1)
            levels = levels[:lv + 1]
        out.append({'mk': mk, 'h': txt, 'lv': lv}); prev = (kind, txt, lv)
    return out

# ---------- block builder ----------
ALERT = re.compile(r"^\*{0,2}(DOCTOR['’]S EXAM ALERT|Doctor Exam Alert)", re.I)
def kind_of(txt):
    plain = txt.replace('**', '')
    if ALERT.match(plain): return 'alert'
    if re.match(r'(Exam Tricks?|Exam Traps?)\b', plain): return 'trick'
    if re.match(r'(Must Memorize|Memorization)', plain): return 'must'
    if re.match(r'(Explicitly Skipped|Excluded|Deleted)', plain): return 'x'
    return None

STEPS = re.compile(r'life cycle|journey|steps|sequence|chronological|events|pathway|mechanism', re.I)
def blocks_of(lines, cfg):
    blocks, items, i = [], [], 0
    head = ''; h3 = ''
    def li(x): add_li(blocks, 'list', x, head)
    def flush():
        nonlocal items
        if not items: return
        for it in items:
            t = it['t']; k = kind_of(t); lv = max(0, it['lv'] - 1)
            if k == 'alert':
                for part in split_alerts(t): blocks.append(part)
                continue
            if k in ('trick', 'must', 'x'):
                blocks.append({'t': k, 'h': t}); continue
            if it['num']:
                m = re.match(r'(\d{1,2})\.\s+(.*)', t, re.S)
                lead, inl = split_inline(m.group(2))
                if lead or not inl: li({'mk': m.group(1) + '.', 'h': lead or m.group(2), 'lv': it['lv'] and lv})
                if inl and lead:
                    for x in nest(inl): li(dict(x, lv=x['lv'] + (it['lv'] and lv) + 1))
                elif inl:
                    for x in nest([(m.group(1) + '.', inl[0][1])] + inl[1:]): li(dict(x, lv=x['lv'] + lv))
                continue
            lead, inl = split_inline(t)
            if not inl:
                if it['lv'] == 0: blocks.append({'t': 'p', 'h': t})
                else: li({'mk': '•', 'h': t, 'lv': lv})
                continue
            base = 0
            if lead:
                if it['lv'] == 0: blocks.append({'t': 'p', 'h': lead})
                else: li({'mk': '•', 'h': lead, 'lv': lv}); base = lv + 1
            else: base = lv if it['lv'] else 0
            for x in nest(inl): li(dict(x, lv=x['lv'] + base))
        items = []
    DIA = re.compile(r'^[│▼▲]$|►|^\[.*\]$')
    CYC = re.compile(r'--+[→>]|<---|^\+--|^\|$|^\[.*\]$')
    while i < len(lines):
        L = lines[i]; t = L['t']
        if abs(L['sz'] - 11) < 0.1 and 29.5 < L['x'] < 33 and CYC.search(t.strip()) and cfg is DOCS['para']:
            flush(); j = i; grp = []
            while j < len(lines) and abs(lines[j]['sz'] - 11) < 0.1 and 29.5 < lines[j]['x'] < 33: grp.append(lines[j]['t'].strip()); j += 1
            blocks.append(cycle(grp)); i = j; continue
        if DIA.search(t.strip()):
            flush(); j = i; grp = []
            while j < len(lines) and DIA.search(lines[j]['t'].strip()): grp.append(lines[j]['t']); j += 1
            blocks.append(diagram(grp)); i = j; continue
        if L['b'] and abs(L['sz'] - cfg['H4']) < 0.1:
            flush(); head = h3 + ' / ' + t.replace('**', ''); blocks.append({'t': 'h4', 'h': t.replace('**', '')}); i += 1; continue
        if L['b'] and L['sz'] >= cfg['H3'] - 0.1 and L['sz'] < cfg['SEC']:
            flush(); h3 = head = t.replace('**', ''); blocks.append({'t': 'h3', 'h': head}); i += 1; continue
        if abs(L['sz'] - cfg['TSZ']) < 0.1 and L['x'] >= cfg['TX'] - 1.5 and L['b'] and not kind_of(t):
            flush(); j = i + 1
            while j < len(lines) and abs(lines[j]['sz'] - cfg['TSZ']) < 0.1 and lines[j]['x'] >= cfg['TX'] - 1.5 and not (lines[j]['b'] and 'EXAM ALERT' in lines[j]['t']) \
                    and not CYC.search(lines[j]['t'].strip()) and not DIA.search(lines[j]['t'].strip()): j += 1
            blocks.append({'t': 'table', 'rows': table_rows(lines[i:j], cfg)}); i = j; continue
        if L['b'] and re.match(r"\*\*DOCTOR'S EXAM ALERT\*\*$", t):  # boxed alert (para)
            flush(); j = i + 1; buf = []
            while j < len(lines) and lines[j]['sz'] < 11.5: buf.append(lines[j]['t']); j += 1
            for part in split_alerts(' '.join(buf)): blocks.append(part)
            i = j; continue
        lv = nearest(cfg['lv'], L['x'])
        prev = lines[i - 1] if i else None
        cont = items and prev is not None and prev['p'] == L['p'] and 0 < prev['y'] - L['y'] <= cfg['wrap'] and not re.match(r'\d{1,2}\.\s', t) \
            and not (L['sz'] != prev['sz'])
        if not cont and items and prev is not None and prev['p'] != L['p'] and not re.match(r'\d{1,2}\.\s|\*\*', t) and not kind_of(t) and lv >= items[-1]['lv']:
            cont = True  # page break inside a paragraph
        if cont: items[-1]['t'] += ' ' + t
        else: items.append({'t': t, 'lv': lv, 'num': bool(re.match(r'\d{1,2}\.\s', t))})
        i += 1
    flush()
    for b in blocks:
        if b['t'] == 'list' and STEPS.search(b.get('head', '')) and 3 <= len(b['items']) <= 9 and all(x['lv'] == 0 and x['mk'][0].isdigit() and not re.sub(r'<[^>]+>|\*', '', x['h']).rstrip().endswith(':') for x in b['items']):
            b['t'] = 'steps'
    return blocks

def _node(s):
    s = re.sub(r'\bB (?=[a-zM])', 'B', s.strip().strip('[]').strip())
    return re.sub(r'\s+', ' ', s)
def diagram(grp):
    """ASCII flowcharts from the guide -> clean diagram blocks."""
    rows = [g for g in grp if g.strip() not in ('│', '▼', '▲')]
    if len(rows) == 1:
        parts = re.split(r'\s*──\s*(?:\(([^)]*)\)\s*──)?\s*►\s*', rows[0])
        nodes = [_node(p) for p in parts[0::2]]
        return {'t': 'flow', 'parts': nodes}
    # converging diagram: top ↓, middle → out, bottom ↑
    top, mid, bot = rows[0], rows[1], rows[2]
    m = re.match(r'(\[[^\]]+\])\s*──\s*\(\s*([^)]*)\)\s*──\s*►\s*(\[[^\]]+\])', mid)
    return {'t': 'converge', 'a': _node(top), 'mid': _node(m.group(1)), 'edge': _node(m.group(2)), 'out': _node(m.group(3)), 'b': _node(bot)}

def cycle(grp):
    """parasitology ASCII life cycles -> ordered node path (+ branches)."""
    title, nodes, branches = '', [], []
    for g in grp:
        if g in ('|', 'v', '^'): continue
        if g.startswith('+--'): branches.append(re.sub(r'^\+-+[→>]\s*', '', g).strip()); continue
        if re.fullmatch(r'\[[^\]]*\]', g) and not nodes and '--' not in g: title = g.strip('[]'); continue
        if '<---' in g: parts = [p.strip().strip('[]') for p in g.split('<---')][::-1]
        else: parts = [p.strip().strip('[]') for p in re.split(r'-*-[→>]|→', g)]
        nodes += [p for p in parts if p]
    return {'t': 'cycle', 'title': title, 'nodes': nodes, 'branches': branches}

def add_li(blocks, kind, it, head):
    if blocks and blocks[-1]['t'] == kind and blocks[-1].get('head') == head: blocks[-1]['items'].append(it)
    else: blocks.append({'t': kind, 'items': [it], 'head': head})

def nearest(m, x):
    k = min(m, key=lambda v: abs(v - x)); return m[k]

def strip_label(t, k):
    return t

AL = re.compile(r"DOCTOR['’]S EXAM ALERT\s*(\d*)\s*(\([^)]*\))?\s*:?\s*", re.I)
def split_alerts(t):
    plain = t.replace('**', '') if t.startswith('**DOCTOR') and t.count('**') <= 2 else t
    parts = AL.split(plain)
    out = []
    if len(parts) == 1: return [{'t': 'alert', 'h': t}]
    # parts: [pre, num, tag, body, num, tag, body ...]
    pre = parts[0].strip()
    if pre: out.append({'t': 'p', 'h': pre})
    for k in range(1, len(parts), 3):
        tag = (parts[k + 1] or '').strip('() ')
        body = parts[k + 2].strip().strip('"“” ').strip()
        body = re.sub(r'^\*\*\s*', '', body)
        if body: out.append({'t': 'alert', 'tag': tag.title() if tag.isupper() else tag, 'h': body})
    return out

# ---------- lectures & sections ----------
def parse(key):
    cfg = DOCS[key]; lines = prep(key)
    lecs, cur = [], None
    for L in lines:
        if L['b'] and L['sz'] >= cfg['LEC'] - 0.1 and re.match(r'\*\*(LECTURE|Lecture) \d', L['t']):
            cur = {'title': L['t'].replace('**', ''), 'secs': [], 'lines': []}; lecs.append(cur); continue
        if cur is None: continue
        if L['b'] and L['sz'] >= cfg['LEC'] - 0.1 and not cur['secs']:
            cur['title'] += ' ' + L['t'].replace('**', ''); continue  # wrapped lecture title
        if L['b'] and abs(L['sz'] - cfg['SEC']) < 0.1 and re.match(r'\*\*\d\.', L['t']):
            cur['secs'].append({'h': L['t'].replace('**', ''), 'lines': []}); continue
        if cur['secs'] and L['t'] != '**---**': cur['secs'][-1]['lines'].append(L)
    return lecs

def plain_text(key):
    """clean text of the whole document (for question parsing)."""
    out = []
    for L in prep(key): out.append(L['t'].replace('**', ''))
    return '\n'.join(out)

def summaries():
    res = {}
    for key in DOCS:
        cfg = DOCS[key]
        for n, lec in enumerate(parse(key), 1):
            lid = f'{key}-{n}'
            title = re.sub(r'^(LECTURE|Lecture) \d:\s*', '', lec['title']).strip()
            secs = []
            for s in lec['secs']:
                num = int(s['h'][0])
                if num == 1: name, kind = 'Study guide', 'guide'
                elif num == 2: name, kind = 'Exam requirements', 'req'
                elif num == 3 and key == 'para':
                    ls = []
                    for L in s['lines']:
                        if L['t'].startswith('**Doctor Hint Question') or L['t'].startswith('Doctor Hint Question'): break
                        ls.append(L)
                    s['lines'] = ls; name, kind = "Doctor's exam alerts", 'alerts'
                elif num == 6: name, kind = 'Quick revision sheet', 'sheet'
                else: continue
                bl = blocks_of(s['lines'], cfg)
                if bl: secs.append({'name': name, 'kind': kind, 'blocks': bl})
            res[lid] = {'title': title, 'secs': secs}
    return res

def htmlify(o):
    if isinstance(o, dict): return {k: (to_html(v) if k in ('h', 'a', 'b', 'mid', 'edge', 'out', 'tag') else htmlify(v)) for k, v in o.items() if k != 'head'}
    if isinstance(o, list): return [to_html(x) if isinstance(x, str) else htmlify(x) for x in o]
    return o

if __name__ == '__main__':
    S = summaries()
    for lid, v in S.items():
        print(lid, v['title'], [ (s['name'], len(s['blocks'])) for s in v['secs']])
    json.dump(htmlify(S), open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for key in DOCS:
        open(os.path.join(os.path.dirname(sys.argv[1]), f'clean_{key}.txt'), 'w', encoding='utf-8').write(plain_text(key))

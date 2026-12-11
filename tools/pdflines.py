"""Positional PDF reader: lines of fragments with bold/size, Arabic fixed to logical order."""
import sys, os, re, unicodedata, pypdf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

AR = re.compile(r'[ﭐ-﷿ﹰ-﻿]')  # presentation forms = visual-order Arabic
AR_ANY = re.compile(r'[؀-ۿ]')

def fix_ar(s):
    # fragment text is in visual order using presentation forms
    return unicodedata.normalize('NFKC', s[::-1])

class Frag:
    __slots__ = ('y', 'x', 't', 'b', 'sz', 'ar', 'it', 'sp', 'cs')
    def __repr__(self): return f'{self.t!r}'

def page_frags(page):
    out = []; pend = [False]
    def v(text, cm, tm, fd, fs):
        if not text.strip():
            if text: pend[0] = True
            return
        f = Frag(); f.sp = pend[0] or text[:1].isspace(); f.cs = text[:1] == ' '; pend[0] = text[-1:].isspace()
        f.y = round(tm[5] * cm[3] + cm[5], 1); f.x = round(tm[4] * cm[0] + cm[4], 1)
        bf = (fd.get('/BaseFont') or '') if fd else ''
        f.b = 'Bold' in bf; f.it = 'Oblique' in bf or 'Italic' in bf
        f.sz = round(fs * tm[0], 1); f.t = text.strip(); f.ar = bool(AR.search(text) or AR_ANY.search(text))
        out.append(f)
    page.extract_text(visitor_text=v)
    return out

def lines_of(frags, tol=2.0):
    frags = sorted(frags, key=lambda f: (-f.y, f.x))
    lines = []
    for f in frags:
        if lines and abs(lines[-1][0].y - f.y) <= tol: lines[-1].append(f)
        else: lines.append([f])
    return [sorted(l, key=lambda f: f.x) for l in lines]

def logical(frs):
    """visual-ordered fragments -> logical order (reverse Arabic runs)."""
    out, run = [], []
    for f in frs:
        if f.ar: run.append(f)
        else:
            out.extend(reversed(run)); run = []; out.append(f)
    out.extend(reversed(run))
    return out

NOSP_BEFORE = set('.,:;!?)%]}')
K = [0.58]  # per-document width scale, set by doc_lines
def _spaced(frs):
    """decide, in visual order, whether a space precedes each fragment (by x gap)."""
    from widths import W
    sp = {}
    for a, b in zip(frs, frs[1:]):
        if a.ar or b.ar: sp[id(b)] = None; continue
        gap = b.x - a.x - W(a.t, a.b) * a.sz * K[0]
        sp[id(b)] = b.sp or gap > 0.5 * a.sz * K[0] + 1  # tab from extractor, or clearly a column gap
    return sp
def join(frs, bold=True):
    s = ''; prevb = False; prev = None
    sp = _spaced(frs)
    for f in logical(frs):
        t = fix_ar(f.t) if f.ar else f.t
        if bold and f.b != prevb:
            s += '**'; prevb = f.b
        want = sp.get(id(f))
        if want is None: want = not (t[0] in NOSP_BEFORE or (prev or '').endswith(('(', '/')))
        if prev is not None and want:
            # put space before the bold marker, not after it
            if s.endswith('**') and len(s) > 2 and not s[:-2].endswith(' '): s = s[:-2] + ' **'
            elif not s.endswith('**'): s += ' '
        s += t; prev = t
    if bold and prevb: s += '**'
    s = re.sub(r'\*\*\*\*', '', s)
    s = re.sub(r'\*\*(\s*)\*\*', r'\1', s)
    s = re.sub(r'\*\*([.,:;!?)]+)\*\*', r'\1', s)
    return s.strip()

def doc_lines(path):
    import statistics
    from widths import W
    r = pypdf.PdfReader(path)
    pages = [lines_of(page_frags(pg)) for pg in r.pages]
    ks = [(b.x - a.x) / (W(a.t, a.b) * a.sz) for ls in pages for l in ls for a, b in zip(l, l[1:])
          if not a.ar and not b.ar and b.t[0] in '.,:;)' and a.t[-1].isalpha()]
    K[0] = statistics.median(ks) if ks else 0.58
    res = []
    for pi, ls in enumerate(pages):
        for l in ls:
            res.append({'p': pi, 'y': l[0].y, 'x': l[0].x, 'sz': max(f.sz for f in l), 'b': all(f.b for f in l), 'frags': l})
    return res

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    for L in doc_lines(sys.argv[1]):
        print(f"p{L['p']:<2} y{L['y']:6.1f} x{L['x']:5.1f} s{L['sz']:4.1f} {'B' if L['b'] else ' '} | {join(L['frags'])}")

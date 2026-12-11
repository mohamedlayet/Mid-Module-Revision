"""Apex formative quiz -> fq_q.json (32 MCQs + 17 written, src 'formative')."""
import re, json, sys, os, base64, zlib, struct
sys.stdout.reconfigure(encoding='utf-8')
D = sys.argv[1]
txt = open(os.path.join(D, 'fq.txt'), encoding='utf-8').read()
mcq = txt.split('WRITTEN QUESTIONS')[0]
key = {}
for m in re.finditer(r'ANSWER KEY\n((?:\d\d [A-E]‡? ?)+)', mcq):
    for n, a in re.findall(r'(\d\d) ([A-E])', m.group(1)): key[int(n)] = a
mcq = re.sub(r'ANSWER KEY\n[^\n]*', '', mcq)
mcq = re.sub(r'‡[^\n]*', '', mcq)
mcq = re.sub(r'(APEX QUIZ TEAM|FORMATIVE QUIZ|FOUNDATION 2  ·  MNFM-4|Formative Quiz.*|NAME GROUP DATE|MULTIPLE CHOICE|--- page \d+ ---|^\d\d$)\s*', '', mcq, flags=re.M)
blocks = re.split(r'^(\d\d) ', mcq, flags=re.M)[1:]
LEC = {1: 'micro-1', 2: 'micro-2', 3: 'micro-1', 4: 'micro-1', 5: 'micro-2', 6: 'micro-2', 7: 'para-1', 8: 'para-2', 9: 'para-1', 10: 'para-1',
       11: 'para-3', 12: 'para-3', 13: 'para-3', 14: 'path-1', 15: 'path-1', 16: 'path-1', 17: 'path-2', 18: 'path-2', 19: 'path-2',
       20: 'phar-34', 21: 'phar-34', 22: 'phar-34', 23: 'phar-34', 24: 'phar-34', 25: 'phar-34', 26: 'phar-1', 27: 'phar-1', 28: 'phar-1',
       29: 'phar-2', 30: 'phar-2', 31: 'phar-2', 32: 'phar-2'}
def png64(path, gray, half=False):
    raw = open(path, 'rb').read()
    # re-encode: read our own PNG back (8-bit RGB), optionally to grayscale
    w, h = struct.unpack('>II', raw[16:24]); idat = b''
    i = 8
    while i < len(raw):
        ln = struct.unpack('>I', raw[i:i+4])[0]; t = raw[i+4:i+8]
        if t == b'IDAT': idat += raw[i+8:i+8+ln]
        i += 12 + ln
    px = zlib.decompress(idat); row = w * 3 + 1
    rows = []
    for y in range(h):
        r = px[y*row+1:(y+1)*row]
        rows.append(b'\x00' + (bytes((r[k]*30 + r[k+1]*59 + r[k+2]*11) // 100 for k in range(0, len(r), 3)) if gray else r))
    if half and gray:
        g = [r[1:] for r in rows]; w2, h2 = w // 2, h // 2
        rows = [b'\x00' + bytes((g[2*y][2*x] + g[2*y][2*x+1] + g[2*y+1][2*x] + g[2*y+1][2*x+1]) // 4 for x in range(w2)) for y in range(h2)]; w, h = w2, h2
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    out = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 0 if gray else 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(b''.join(rows), 9)) + chunk(b'IEND', b'')
    return 'data:image/png;base64,' + base64.b64encode(out).decode()
PIC = {8: png64(os.path.join(D, 'fig_p3_697x627.png'), True, True), 12: png64(os.path.join(D, 'fig_p4_450x509.png'), True, True), 13: png64(os.path.join(D, 'fig_p4_658x394.png'), True, True)}
X = {8: 'The figure shows the encysted metacercaria of Heterophyes heterophyes, which is carried in the fish (bolti).'}
out = []
for k in range(0, len(blocks), 2):
    n, body = int(blocks[k]), blocks[k + 1].strip()
    parts = re.split(r'(?:(?<=\n)|(?<=\.) )([A-E]) ', body)
    stem = re.sub(r'\s+', ' ', parts[0]).strip()
    stem = re.sub(r'\s*_{3,}\s*', ' _____ ', stem).strip()
    opts = [{'l': parts[j], 't': re.sub(r'\s+', ' ', parts[j + 1]).strip().rstrip('.')} for j in range(1, len(parts), 2)]
    q = {'id': f'fq-{n:02d}', 'lec': LEC[n], 'src': 'formative', 'tag': 'Formative exam', 'q': stem, 'o': opts, 'a': key[n]}
    if n in X: q['x'] = X[n]
    if n in PIC: q['pics'] = [PIC[n]]
    assert key[n] in [o['l'] for o in opts] and len(opts) >= 4, (n, opts)
    out.append(q)
W = [
 ('para-2', 'Regarding the shown figure: 1) Name the parasite. 2) Name the infective stage. 3) Name one mode of infection. 4) Name one intermediate host for completing its life cycle.',
  ['1) Heterophyes heterophyes', '2) Encysted metacercaria', '3) Eating undercooked or undersalted fish', '4) The first is Pirenella conica (snail); the second is the fish (bolti)'], 'fig_p8_148x260.png'),
 ('para-3', 'A 5-year-old child attended with his mother to the pediatric clinic complaining of frequent abdominal pain. The mother also reported that the child has lack of sleep and frequently talks during sleep. Stool examination revealed rounded, translucent eggs with mature content. 1) Name the causative organism. 2) Name 2 modes of infection. 3) Name 2 drugs for treatment. 4) Name 2 control measures for this infection.',
  ['1) Hymenolepis nana (H. nana)', '2) Accidental ingestion of fleas and beetles containing cysticercoid larva / Eating contaminated food', '3) Praziquantel / Niclosamide', '4) Insect control / Rat control'], None),
 ('path-2', 'Compare cloudy swelling and hydropic degeneration regarding: 1) Definition. 2) Pathogenesis. 3) Microscopic features. 4) One clinical example of each.',
  ['Definition: Cloudy swelling = mildest, reversible cell injury in which the cells swell because water enters the cell (acute cellular swelling). Hydropic degeneration = a pathological accumulation of water; reversible cell injury with swelling of the cells and vacuoles in the cytoplasm (due to excess water accumulation), more advanced than cloudy swelling.',
   'Pathogenesis: Cloudy swelling = reversible cellular injury: decreased ATP leads to cellular swelling. Hydropic = causes, pathogenesis and gross appearance are similar to cloudy swelling.',
   'Microscopic: Cloudy swelling = cells swollen, cytoplasm fine red granules. Hydropic = cells swollen, cytoplasm multiple vacuoles, nucleus normal, capillaries compressed.',
   'Clinical example: Cloudy swelling = renal tubular cells in acute ischemia. Hydropic = liver cells: ballooning degeneration in viral hepatitis and alcohol poisoning.'], None),
 ('path-1', 'Enumerate 4 types of non-suppurative acute inflammation.', ['Serous', 'Fibrinous', 'Hemorrhagic', 'Catarrhal', 'Allergic', '(Any four of the above)'], None),
 ('phar-2', 'Complete: Plasma half-life is _____', ['Time required by the body to reduce the plasma concentration of a drug by 50%. It depends on the kinetics of drug elimination (metabolism and excretion).'], None),
 ('phar-2', 'Complete: Steady state concentration is _____', ['Plasma concentration of a drug at which the rate of absorption = rate of elimination.'], None),
 ('phar-34', 'Define affinity.', ['The ability of the drug to associate and fit onto the receptor, forming a drug–receptor complex.'], None),
 ('phar-34', 'Define efficacy.', ['The magnitude of the response a drug causes when it interacts with a receptor.'], None),
 ('phar-34', 'Define ED 50%.', ['The concentration of a drug that produces 50% of the maximum effect.'], None),
 ('phar-34', 'Define therapeutic dose.', ['The average dose given to an adult patient to produce a therapeutic effect.'], None),
 ('phar-34', 'Define maximal tolerated dose.', ['The largest dose of a drug that can be taken safely.'], None),
 ('phar-34', 'Define toxic or lethal dose.', ['The dose that produces toxicity or death.'], None),
 ('phar-2', 'Explain: Newborn infants, especially premature infants, are more susceptible to the effects of drugs.', ['Due to defective glucuronide conjugation in premature/newborn infants, which increases the risk of drug toxicity (e.g., chloramphenicol → grey baby syndrome).'], None),
 ('phar-1', 'Enumerate ways of drug passage across cell membranes.', ['1) Simple diffusion (lipid diffusion)', '2) Filtration (aqueous diffusion / diffusion through aqueous channel)', '3) Facilitated diffusion', '4) Active transport'], None),
 ('micro-1', 'Enumerate essential bacterial structures.', ['Cell wall', 'Cytoplasmic membrane', 'DNA (single chromosome)', 'Ribosomes (70S) — protein synthesis'], None),
 ('micro-2', 'Enumerate 3 methods of bacterial gene transfer.', ['Transformation', 'Conjugation', 'Transduction'], None),
 ('micro-2', 'Enumerate phases of bacterial growth curve.', ['Lag phase', 'Log (exponential) phase', 'Stationary phase', 'Death (decline) phase'], None),
]
for i, (lec, q, ma, pic) in enumerate(W, 1):
    o = {'id': f'fq-w{i:02d}', 'lec': lec, 'src': 'formative', 'tag': 'Formative exam', 'q': q, 'ma': ma, 'w': 1}
    if pic: o['pics'] = [png64(os.path.join(D, pic), False)]
    out.append(o)
for q in out: print(q['id'], q['lec'], q.get('a', 'W'), q['q'][:60], '|', ' / '.join(o['t'][:16] for o in q.get('o', [])), '| pic' if q.get('pics') else '')
json.dump(out, open(os.path.join(D, 'fq_q.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(len(out), round(os.path.getsize(os.path.join(D, 'fq_q.json')) / 1024), 'KB')

"""clean_micro.txt -> micro_q.json (doctor-hinted + predicted MCQs; ID targets skipped: picture-less)."""
import re, json, sys, os
sys.stdout.reconfigure(encoding='utf-8')
D = sys.argv[1]
t = open(os.path.join(D, 'clean_micro.txt'), encoding='utf-8').read()
def tidy(s): return re.sub(r'\s+', ' ', s).replace('Gram- negative', 'Gram-negative').strip(' *')
out = []
lecs = re.split(r'LECTURE (\d): ', t)[1:]
for k in range(0, len(lecs), 2):
    n, body = int(lecs[k]), lecs[k + 1]
    for kind, a, b in (('hint', '3. Doctor-Hinted Questions', '4. Additional Predicted MCQs'), ('pred', '4. Additional Predicted MCQs', '5. Identification Questions')):
        sec = body[body.index(a) + len(a): body.index(b)]
        for i, m in enumerate(re.finditer(r'Question \d+(?: \(MCQ\))?\n(.*?)Correct Answer: ([A-E])\.[^\n]*\n(?:Doctor\'s Note|Explanation):\s*(.*?)(?=\nQuestion \d|\Z)', sec, re.S), 1):
            stem, ans, expl = m.groups()
            parts = re.split(r'(?:^|\s)([A-E])\.\s', ' ' + stem)
            q = {'id': f'micro-{n}-g{"h" if kind == "hint" else "p"}{i}', 'lec': f'micro-{n}', 'src': 'guide',
                 'tag': 'Doctor-hinted' if kind == 'hint' else 'Predicted MCQ', 'q': tidy(parts[0]),
                 'o': [{'l': parts[j], 't': tidy(parts[j + 1])} for j in range(1, len(parts), 2)], 'a': ans, 'x': tidy(expl)}
            if kind == 'hint': q['doc'] = 1
            assert len(q['o']) == 4 and ans in 'ABCD', q
            out.append(q)
for q in out: print(q['id'], q['a'], q['q'][:70], '|', ' / '.join(o['t'][:18] for o in q['o']))
json.dump(out, open(os.path.join(D, 'micro_q.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

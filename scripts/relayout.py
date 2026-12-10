#!/usr/bin/env python3
"""
Recalcula a linha do tempo de src/data/script.ts a partir das durações reais da
narração (src/data/narration-timing.json). Use depois de trocar os áudios.
  python3 scripts/relayout.py
"""
import json, re, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'src/data/script.ts')
D = json.load(open(os.path.join(ROOT, 'src/data/narration-timing.json')))['durations']

TITLE = 3.6      # título de abertura
INTRO_LEAD = 0.4 # da entrada da cena de intro até a fala
QLEAD = 2.3      # cartão da pergunta antes da resposta
GAP = 0.35        # respiro depois de cada fala
CH1 = 2.2        # capítulo 1
CH2 = 2.6        # capítulo 2 (com queima de filme)
END = 180.0

order = ['abertura-titulo','abertura','capitulo-1','p1-q1','p1-q2','p1-q3','p1-q4','capitulo-2','p2-q1','p2-q2','p2-q3','p2-q4','encerramento']
narr_of = {'abertura':'01-abertura','p1-q1':'02-p1-manchete','p1-q2':'03-p1-dificil','p1-q3':'04-p1-mudancas','p1-q4':'05-p1-planos',
           'p2-q1':'06-p2-plano','p2-q2':'07-p2-oportunidade','p2-q3':'08-p2-decisao','p2-q4':'09-p2-direcao','encerramento':'10-encerramento'}
sc = {}; nr = {}
t = 0.0
sc['abertura-titulo'] = [0, TITLE]; t = TITLE
nr['abertura'] = [t + INTRO_LEAD, t + INTRO_LEAD + D['01-abertura']]
sc['abertura'] = [t, nr['abertura'][1] + GAP]; t = sc['abertura'][1]
sc['capitulo-1'] = [t, t + CH1]; t += CH1
for q in ['p1-q1','p1-q2','p1-q3','p1-q4']:
    s = t + QLEAD; e = s + D[narr_of[q]]
    nr[q] = [s, e]; sc[q] = [t, e + GAP]; t = e + GAP
sc['capitulo-2'] = [t, t + CH2]; t += CH2
for q in ['p2-q1','p2-q2','p2-q3','p2-q4']:
    s = t + QLEAD; e = s + D[narr_of[q]]
    nr[q] = [s, e]; sc[q] = [t, e + GAP]; t = e + GAP
sc['encerramento'] = [t, END]
nr['encerramento'] = [t + 0.5, t + 0.5 + D['10-encerramento']]
final_title = nr['encerramento'][1] - 0.6
tail = END - final_title
print(f"título final em {final_title:.2f}s (fica {tail:.2f}s na tela)")
assert tail >= 3.5, 'Pouco tempo para o título final: reduza QLEAD/GAP'

src = open(P).read()
r = lambda x: f"{x:.2f}".rstrip('0').rstrip('.')
for sid in order:
    i = src.index(f"id: '{sid}'")
    j = src.find("\n  },", i) if src[i:i+400].find('narration') >= 0 or sid in narr_of else src.find('}', i)
    j = src.find("id: '", i + 5); j = len(src) if j < 0 else j
    block = src[i:j]
    block = re.sub(r'from: [\d.]+', f'from: {r(sc[sid][0])}', block, count=1)
    block = re.sub(r'to: [\d.]+', f'to: {r(sc[sid][1])}', block, count=1)
    if sid in narr_of:
        nid = narr_of[sid]
        block = re.sub(rf"'{nid}',\n(\s+)[\d.]+,\n(\s+)[\d.]+,", lambda m: f"'{nid}',\n{m.group(1)}{r(nr[sid][0])},\n{m.group(2)}{r(nr[sid][1])},", block, count=1)
    src = src[:i] + block + src[j:]
src = re.sub(r'export const FINAL_TITLE_AT = [\d.]+;', f'export const FINAL_TITLE_AT = {r(final_title)};', src)
open(P, 'w').write(src)
for sid in order:
    print(f"{sid:16} {sc[sid][0]:7.2f} – {sc[sid][1]:7.2f}" + (f"   fala {nr[sid][0]:7.2f} – {nr[sid][1]:7.2f}" if sid in nr else ''))

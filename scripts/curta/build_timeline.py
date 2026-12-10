#!/usr/bin/env python3
"""
Curta "Um dia de cada vez": corta silêncios da narração (ElevenLabs) e monta a
linha do tempo em src/curta/timeline.json (cenas, falas e tempo de cada letra).
  python3 scripts/curta/build_timeline.py <pasta-com-mp3-e-json-do-elevenlabs>
Se a pasta não for passada, usa os áudios já em public/curta/narracao (sem recortar).
"""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
blocks = json.load(open(f'{ROOT}/src/curta/narration.json'))
src_dir = sys.argv[1] if len(sys.argv) > 1 else None

TITLE = 5.5   # título de abertura (só música)
LEAD = 2.0    # cena começa antes da fala
TAIL = 1.8    # respiro depois da fala
END_TITLE = 8.0

def dur(p):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]))

chars = {}; durs = {}
for b in blocks:
    out = f"{ROOT}/public/curta/narracao/{b['id']}.mp3"
    tj = f"{ROOT}/src/curta/align/{b['id']}.json"
    if src_dir:
        src = f"{src_dir}/{b['id']}.mp3"
        log = subprocess.run(['ffmpeg','-hide_banner','-i',src,'-af','silencedetect=n=-40dB:d=0.08','-f','null','-'],capture_output=True,text=True).stderr
        st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
        en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
        total = dur(src)
        lead = max(0, en[0] - 0.03) if st and st[0] == 0 else 0.0
        tail = st[-1] + 0.2 if st and abs(en[-1] - total) < 0.35 else total
        d = tail - lead
        subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-af',f'atrim={lead}:{tail},asetpts=PTS-STARTPTS,afade=t=out:st={max(0,d-0.1)}:d=0.1','-c:a','libmp3lame','-b:a','160k',out],check=True)
        al = json.load(open(f"{src_dir}/{b['id']}.json"))
        assert ''.join(al['characters']) == b['text'], b['id']
        os.makedirs(os.path.dirname(tj), exist_ok=True)
        json.dump({'s':[round(max(0,x-lead),3) for x in al['character_start_times_seconds']],
                   'e':[round(max(0,x-lead),3) for x in al['character_end_times_seconds']]}, open(tj,'w'))
    chars[b['id']] = json.load(open(tj))
    durs[b['id']] = round(dur(out), 3)

scenes = []
t = 0.0
scenes.append({'id':'titulo','from':0,'to':TITLE})
t = TITLE
for i, b in enumerate(blocks):
    s = t + LEAD; e = s + durs[b['id']]
    to = e + (TAIL if i < len(blocks) - 1 else END_TITLE)
    scenes.append({'id':b['id'],'from':round(t,3),'to':round(to,3),'narration':{'start':round(s,3),'end':round(e,3)}})
    t = to
total = t
json.dump({'duration': round(total, 2), 'scenes': scenes, 'chars': chars}, open(f'{ROOT}/src/curta/timeline.json','w'))
for sc in scenes:
    n = sc.get('narration')
    print(f"{sc['id']:16} {sc['from']:7.2f} – {sc['to']:7.2f}" + (f"   fala {n['start']:7.2f} – {n['end']:7.2f}" if n else ''))
print('duração total', round(total, 2), 's')

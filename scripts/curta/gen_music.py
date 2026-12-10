#!/usr/bin/env python3
"""
Trilha ORIGINAL do curta "Um dia de cada vez" (piano + cordas), sintetizada do zero,
e os sons de ambiente (chuva, batimento, cidade, pássaros). Segue as cenas de
src/curta/timeline.json: começa tranquila, escurece na ansiedade, cresce na
coragem e termina com esperança.
  python3 scripts/curta/gen_music.py
"""
import json
import os
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "curta", "audio")
os.makedirs(OUT, exist_ok=True)
TL = json.load(open(os.path.join(ROOT, "src", "curta", "timeline.json")))
TOTAL = float(np.ceil(TL["duration"]))
SC = {s["id"]: (s["from"], s["to"]) for s in TL["scenes"]}
rng = np.random.default_rng(15)


def write_wav(path, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    data = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print("ok", os.path.relpath(path, ROOT), f"{len(x) / SR:.1f}s")


def filt(x, fc, kind="low", order=2):
    return sosfilt(butter(order, fc, kind, fs=SR, output="sos"), x, axis=0)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def pan(x, p):
    return np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], axis=1)


def add(buf, x, at):
    i = int(at * SR)
    if i >= len(buf) or i < 0:
        return
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i]


def make_ir(sec=3.6, decay=2.0):
    n = int(sec * SR)
    t = np.arange(n) / SR
    env = np.exp(-decay * t) * (1 - np.exp(-t * 60))
    ir = np.stack([filt(rng.standard_normal(n) * env, 5000), filt(rng.standard_normal(n) * env, 5000)], axis=1)
    return ir / np.sqrt((ir ** 2).sum(axis=0))


IR = make_ir()


def hall(x, wet=0.35):
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    out = np.zeros_like(x)
    for c in range(2):
        out[:, c] = fftconvolve(x[:, c], IR[:, c])[: len(x)]
    return x * (1 - wet) + out * wet * 0.7


# ---------------------------------------------------------------- instrumentos
def piano(f, dur=3.0, vel=0.4):
    n = int((dur + 2.5) * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for k in range(1, 8):
        fk = f * k * (1 + 0.0004 * k * k)  # leve inarmonicidade
        if fk > 9000:
            break
        a = (1 / k ** 1.3) * np.exp(-t * (0.9 + 0.55 * k))
        x += a * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28))
    hammer = filt(rng.standard_normal(n), 3000) * np.exp(-t * 90) * 0.04
    rel = np.clip((dur + 2.5 - t) / 2.5, 0, 1)
    return (x + hammer) * (1 - np.exp(-t * 500)) * rel * vel


def strings(f, dur, vel=0.2, att=1.6):
    n = int((dur + 1.5) * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for det in (-0.08, 0.0, 0.09):
        vib = 1 + 0.0035 * np.sin(2 * np.pi * (4.8 + det) * t + rng.uniform(0, 6))
        ph = 2 * np.pi * f * 2 ** (det / 12) * np.cumsum(vib) / SR
        for k in range(1, 10):
            x += (1 / k) * np.sin(k * ph)
    x = filt(x, min(4000, f * 6))
    env = np.clip(t / att, 0, 1) ** 1.5 * np.clip((dur + 1.5 - t) / 1.5, 0, 1)
    return x * env * vel / 6


def bell(f, vel=0.15):
    n = int(3.5 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 3) + 0.15 * np.sin(2 * np.pi * f * 4.2 * t) * np.exp(-t * 6)
    return x * np.exp(-t * 1.6) * (1 - np.exp(-t * 600)) * vel


def boom(vel=0.5):
    n = int(3.0 * SR)
    t = np.arange(n) / SR
    f = 55 + 30 * np.exp(-t * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.8) * (1 - np.exp(-t * 40)) * vel


# ---------------------------------------------------------------- composição
C_MAJ = {  # (baixo, acorde)
    "C": (36, [60, 64, 67]), "G": (43, [59, 62, 67]), "Am": (45, [60, 64, 69]), "F": (41, [60, 65, 69]),
    "Dm": (38, [62, 65, 69]), "Em": (40, [59, 64, 67]), "E": (40, [59, 64, 68]), "Fmaj7": (41, [60, 64, 69]),
}
BPM = 70
BEAT = 60 / BPM
BAR = 4 * BEAT

# por cena: progressão e "camadas" (piano, cordas, pulso, sino, boom, melodia)
PLAN = {
    "titulo": (["C", "G", "Am", "F"], dict(piano=0.6, strings=0.0)),
    "c1-inicio": (["C", "G", "Am", "F"], dict(piano=0.8, strings=0.25)),
    "c2-escola": (["F", "C", "G", "Am"], dict(piano=0.8, strings=0.2, pulse=0.6)),
    "c3-emprego": (["C", "G", "Am", "F"], dict(piano=0.9, strings=0.55, pulse=0.5, bell=0.5)),
    "c4-ansiedade": (["Am", "Dm", "Am", "E"], dict(piano=0.55, strings=0.35, dark=1)),
    "c5-imprevistos": (["Am", "F", "C", "G"], dict(piano=0.75, strings=0.35)),
    "c6-coragem": (["F", "G", "Am", "C"], dict(piano=0.85, strings=0.7, pulse=0.6, boom=0.6)),
    "c7-decisoes": (["F", "C", "G", "Am"], dict(piano=0.8, strings=0.6)),
    "c8-final": (["F", "G", "C", "Am", "F", "G", "C", "C"], dict(piano=0.9, strings=0.9, bell=0.8, melody=1)),
}


def scene_at(t):
    for sid, (a, b) in SC.items():
        if a <= t < b:
            return sid
    return "c8-final"


def make_music():
    N = int(TOTAL * SR)
    pno = np.zeros((N, 2))
    stg = np.zeros((N, 2))
    low = np.zeros((N, 2))
    fx = np.zeros((N, 2))
    t = 0.0
    bar_i = 0
    last_scene = None
    prog_i = 0
    final_start = SC["c8-final"][0]
    while t < TOTAL - 6:
        sid = scene_at(t + 0.01)
        if sid != last_scene:
            prog_i = 0
            last_scene = sid
        prog, lay = PLAN[sid]
        name = prog[prog_i % len(prog)]
        bass, chord = C_MAJ[name]
        # crescendo dentro da cena final e da coragem
        a, b = SC[sid]
        grow = (t - a) / max(1, b - a)
        gk = lay.get("piano", 0)
        gs = lay.get("strings", 0) * (0.7 + 0.5 * grow if sid in ("c6-coragem", "c8-final") else 1)
        # piano: arpejo suave em colcheias (mais esparso na ansiedade)
        if gk:
            notes = [bass + 12] + chord + [chord[1] + 12, chord[2], chord[0] + 12, chord[1]]
            step = BEAT / 2
            for k in range(8):
                if lay.get("dark") and k % 2:
                    continue
                m = notes[k % len(notes)]
                v = (0.16 if k == 0 else 0.1) * gk * rng.uniform(0.85, 1.0)
                add(pno, pan(piano(midi(m), 1.2, v), -0.3 + 0.1 * (k % 5)), t + k * step + rng.uniform(0, 0.012))
        # cordas: acorde sustentado
        if gs:
            for k, m in enumerate(chord):
                add(stg, pan(strings(midi(m), BAR, 0.18 * gs), -0.5 + k * 0.5), t)
            add(stg, strings(midi(bass), BAR, 0.22 * gs, att=1.0), t)
            if gs > 0.5:
                add(stg, pan(strings(midi(chord[2] + 12), BAR, 0.08 * gs, att=2.5), 0.4), t)
        # baixo grave (piano)
        if gk:
            add(low, piano(midi(bass), 2.5, 0.22 * gk), t)
        # pulso (staccato leve em semínimas)
        if lay.get("pulse"):
            for k in range(4):
                add(pno, pan(piano(midi(chord[k % 3] + 12), 0.15, 0.05 * lay["pulse"]), 0.5), t + k * BEAT + BEAT / 2)
        # sino
        if lay.get("bell") and bar_i % 2 == 0:
            add(fx, pan(bell(midi(chord[2] + 24), 0.06 * lay["bell"]), rng.uniform(-0.6, 0.6)), t + 2 * BEAT)
        # tambor grave na coragem (a cada 2 compassos, crescendo)
        if lay.get("boom") and bar_i % 2 == 0:
            add(low, boom(0.25 * lay["boom"] * (0.5 + grow)), t)
        # melodia no final
        if lay.get("melody"):
            mel = [(0, chord[2] + 12, 1.5), (1.5, chord[1] + 12, 0.5), (2, chord[0] + 12, 1.0), (3, chord[1] + 12, 1.0)]
            for pos, m, d in mel:
                add(pno, pan(piano(midi(m), d * BEAT, 0.12), 0.1), t + pos * BEAT)
        t += BAR
        bar_i += 1
        prog_i += 1
    # acorde final em Dó maior, sustentado até o fim
    tf = t
    for k, m in enumerate([36, 48, 55, 60, 64, 67, 72, 76]):
        add(pno, pan(piano(midi(m), 4.0, 0.12), -0.5 + k * 0.14), tf + k * 0.05)
    for m in (48, 60, 64, 67, 72):
        add(stg, strings(midi(m), TOTAL - tf - 1.5, 0.16, att=1.2), tf)
    add(fx, bell(midi(84), 0.08), tf + 0.4)

    mix = hall(pno, 0.32) + hall(stg, 0.45) + hall(low, 0.2) + hall(fx, 0.55)
    mix = filt(mix, 30, "high")
    mix = np.tanh(mix * 1.4) / 1.4
    tt = np.arange(N) / SR
    mix *= (np.clip(tt / 2.5, 0, 1) * np.clip((TOTAL - tt) / 3.0, 0, 1))[:, None]
    mix /= np.max(np.abs(mix)) + 1e-9
    write_wav(os.path.join(OUT, "trilha_piano.wav"), mix * 0.88)


# ---------------------------------------------------------------- ambiente
def make_ambience():
    # chuva (25 s, para repetir em loop)
    d = 25
    n = d * SR
    x = filt(rng.standard_normal(n), 400, "high") * 0.25
    x = filt(x, 7000)
    drops = np.zeros(n)
    pos = rng.integers(0, n, size=d * 220)
    drops[pos] = rng.uniform(0.2, 1.0, size=len(pos))
    drops = filt(drops, 2500, "high") * 0.35
    rain = x + drops
    rain = np.stack([rain, np.roll(rain, 911)], axis=1)
    fade = np.minimum(np.clip(np.arange(n) / SR / 1.0, 0, 1), np.clip((d - np.arange(n) / SR) / 1.0, 0, 1))
    write_wav(os.path.join(OUT, "chuva.wav"), rain * fade[:, None] / np.max(np.abs(rain)) * 0.6)

    # batimento cardíaco (1 batida dupla)
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    beat = np.zeros(n)
    for off, v in ((0, 1.0), (0.22, 0.7)):
        tt = np.clip(t - off, 0, None)
        beat += np.sin(2 * np.pi * (48 + 20 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14) * (t >= off) * v
    write_wav(os.path.join(OUT, "batimento.wav"), filt(beat, 200) / np.max(np.abs(beat)) * 0.9)

    # cidade (zumbido distante de trânsito, 20 s)
    d = 20
    n = d * SR
    hum = filt(rng.standard_normal(n), 300) * 0.6 + filt(rng.standard_normal(n), 900) * 0.15
    swell = 0.6 + 0.4 * np.sin(2 * np.pi * np.arange(n) / SR / 7.0)
    city = hum * swell
    fade = np.minimum(np.clip(np.arange(n) / SR / 1.5, 0, 1), np.clip((d - np.arange(n) / SR) / 1.5, 0, 1))
    city = np.stack([city, np.roll(city, 1500)], axis=1) * fade[:, None]
    write_wav(os.path.join(OUT, "cidade.wav"), city / np.max(np.abs(city)) * 0.5)

    # pássaros (10 s)
    d = 10
    birds = np.zeros((d * SR, 2))
    for _ in range(14):
        at = rng.uniform(0, d - 1)
        f0 = rng.uniform(2800, 4200)
        for k in range(rng.integers(2, 5)):
            n = int(0.09 * SR)
            t = np.arange(n) / SR
            f = f0 * (1 + 0.25 * np.sin(np.pi * t / 0.09)) * rng.uniform(0.95, 1.05)
            c = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.09) ** 2 * 0.3
            add(birds, pan(c, rng.uniform(-0.7, 0.7)), at + k * 0.13)
    birds = hall(birds, 0.3)
    write_wav(os.path.join(OUT, "passaros.wav"), birds / np.max(np.abs(birds)) * 0.4)


if __name__ == "__main__":
    make_ambience()
    make_music()

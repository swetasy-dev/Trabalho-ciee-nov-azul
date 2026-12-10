#!/usr/bin/env python3
"""
Gera a TRILHA ORIGINAL (lo-fi / cinematográfica), os EFEITOS SONOROS e as
texturas de granulação usados no vídeo. Tudo é sintetizado do zero com
numpy/scipy — nenhum material protegido por direitos autorais.

Uso:  python3 scripts/gen_audio.py
Saída:
  public/audio/trilha_lofi.wav
  public/audio/sfx/*.wav
  public/assets/textures/grain_*.png
"""
import os
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "public", "audio")
SFX = os.path.join(AUDIO, "sfx")
TEX = os.path.join(ROOT, "public", "assets", "textures")
os.makedirs(SFX, exist_ok=True)
os.makedirs(TEX, exist_ok=True)

rng = np.random.default_rng(2026)


def load_timeline():
    """lê os tempos das cenas de src/data/script.ts (via tsx)"""
    import json
    import subprocess

    code = "import {SCENES} from './src/data/script'; console.log(JSON.stringify(Object.fromEntries(SCENES.map(s=>[s.id,[s.from,s.to]]))))"
    out = subprocess.check_output(["npx", "tsx", "-e", code], cwd=ROOT, text=True)
    return json.loads(out.strip().splitlines()[-1])


TL = load_timeline()


# --------------------------------------------------------------------------
# utilidades
# --------------------------------------------------------------------------
def write_wav(path, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    x = np.clip(x, -1, 1)
    data = (x * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print("ok", os.path.relpath(path, ROOT), f"{len(x) / SR:.2f}s")


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc, "low", fs=SR, output="sos"), x, axis=0)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x, axis=0)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def reverb_ir(seconds=2.4, decay=3.2, stereo=True):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    env = np.exp(-decay * t)
    l = rng.standard_normal(n) * env
    r = rng.standard_normal(n) * env
    ir = np.stack([lp(l, 6000), lp(r, 6000)], axis=1)
    return ir / np.sqrt((ir ** 2).sum(axis=0))


IR = reverb_ir()


def reverb(x, wet=0.25):
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    out = np.zeros((len(x) + len(IR) - 1, 2))
    for c in range(2):
        out[:, c] = fftconvolve(x[:, c], IR[:, c])
    out = out[: len(x)]
    return x * (1 - wet) + out * wet * 0.6


def pan(x, p):
    """p em -1..1"""
    l = np.cos((p + 1) * np.pi / 4)
    r = np.sin((p + 1) * np.pi / 4)
    return np.stack([x * l, x * r], axis=1)


# --------------------------------------------------------------------------
# instrumentos
# --------------------------------------------------------------------------
def epiano(freq, dur, vel=0.5):
    """piano elétrico estilo Rhodes, com trêmolo e leve 'wow' de fita."""
    n = int((dur + 1.6) * SR)
    t = np.arange(n) / SR
    wob = 1 + 0.0018 * np.sin(2 * np.pi * 0.55 * t)
    ph = 2 * np.pi * freq * np.cumsum(wob) / SR
    env = np.exp(-t * 1.6) * (1 - np.exp(-t * 300))
    rel = np.clip((dur + 1.6 - t) / 1.6, 0, 1)
    tone = (
        np.sin(ph + 0.6 * np.sin(ph) * np.exp(-t * 6))
        + 0.25 * np.sin(2 * ph) * np.exp(-t * 3)
        + 0.06 * np.sin(3 * ph) * np.exp(-t * 8)
    )
    trem = 1 + 0.12 * np.sin(2 * np.pi * 4.2 * t)
    return tone * env * rel * trem * vel


def pad(freq, dur, vel=0.3):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for det in (-0.06, 0.0, 0.07):
        f = freq * 2 ** (det / 12)
        for h, a in ((1, 1.0), (2, 0.35), (3, 0.15), (4, 0.07)):
            x += a * np.sin(2 * np.pi * f * h * t + rng.uniform(0, 6.28))
    att = np.clip(t / 1.8, 0, 1)
    rel = np.clip((dur - t) / 2.0, 0, 1)
    return x * att * rel * vel / 4


def bass(freq, dur, vel=0.6):
    n = int((dur + 0.2) * SR)
    t = np.arange(n) / SR
    env = (1 - np.exp(-t * 120)) * np.exp(-t * 1.2) * np.clip((dur + 0.2 - t) / 0.2, 0, 1)
    return (np.sin(2 * np.pi * freq * t) + 0.15 * np.sin(4 * np.pi * freq * t)) * env * vel


def bell(freq, dur=2.5, vel=0.25):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = (
        np.sin(2 * np.pi * freq * t)
        + 0.4 * np.sin(2 * np.pi * freq * 2.76 * t) * np.exp(-t * 4)
        + 0.2 * np.sin(2 * np.pi * freq * 5.4 * t) * np.exp(-t * 7)
    )
    return x * np.exp(-t * 2.2) * (1 - np.exp(-t * 400)) * vel


def kick(vel=0.8):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 46 + 70 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7.5) * vel


def snare(vel=0.4):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    noise = bp(rng.standard_normal(n), 900, 5000) * np.exp(-t * 16)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 22)
    return (noise * 0.7 + tone * 0.5) * vel


def hat(vel=0.15, open_=False):
    n = int((0.25 if open_ else 0.08) * SR)
    t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-t * (14 if open_ else 55)) * vel


def add(buf, x, at):
    i = int(at * SR)
    if i >= len(buf):
        return
    if x.ndim == 1 and buf.ndim == 2:
        x = np.stack([x, x], axis=1)
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i]


# --------------------------------------------------------------------------
# TRILHA (180 s) — Fmaj7 · Em7 · Dm7 · Cmaj7, 76 BPM, swing leve
# --------------------------------------------------------------------------
def make_music():
    total = 180.0
    N = int(total * SR)
    keys = np.zeros((N, 2))
    pads = np.zeros((N, 2))
    low = np.zeros((N, 2))
    drums = np.zeros((N, 2))
    bells = np.zeros((N, 2))

    bpm = 76
    beat = 60 / bpm
    bar = 4 * beat
    swing = 0.17 * beat  # atraso das colcheias "e"

    chords = [
        (53, [57, 60, 64, 67]),  # Fmaj7  (F2 baixo) A C E G
        (52, [55, 59, 62, 67]),  # Em7    G B D G
        (50, [53, 57, 60, 64]),  # Dm7    F A C E
        (48, [52, 55, 59, 64]),  # Cmaj7  E G B E
    ]

    title_end = TL["abertura-titulo"][1]
    beat_in = TL["p1-q1"][0]
    break_in = TL["capitulo-2"][0] - 2.6
    break_out = TL["capitulo-2"][1] - 0.4
    outro = TL["encerramento"][0] - 0.8

    def section_gain(t):
        # retorna (keys, pad, bass, drums, bells)
        if t < title_end:
            return 0.0, 0.8, 0.0, 0.0, 0.0
        if t < beat_in:
            return 0.8, 0.7, 0.35, 0.0, 0.0
        if t < break_in:
            return 0.85, 0.55, 0.9, 1.0, 0.0
        if t < break_out:
            return 0.5, 0.9, 0.0, 0.0, 0.0  # respiro / transição de capítulo
        if t < outro:
            return 0.85, 0.55, 0.95, 1.0, 1.0
        if t < 172:
            return 0.75, 0.8, 0.4, 0.0, 0.6
        return 0.5, 0.9, 0.0, 0.0, 0.4

    n_bars = int(total / bar) + 1
    for b in range(n_bars):
        t0 = b * bar
        if t0 > total - 3.5:
            break
        root, notes = chords[b % 4]
        gk, gp, gb, gd, gbe = section_gain(t0 + 0.01)

        # pad (cada compasso, com sobreposição)
        if gp > 0:
            for k, m in enumerate(notes[:3]):
                add(pads, pan(pad(midi(m), bar + 1.6, 0.22 * gp), -0.5 + k * 0.5), t0)

        # piano elétrico: acorde no 1, notas soltas depois
        if gk > 0:
            for k, m in enumerate(notes):
                add(keys, pan(epiano(midi(m), beat * 1.5, 0.11 * gk), -0.3 + k * 0.2), t0 + k * 0.012)
            pattern = [(1.5, notes[3]), (2.5, notes[1]), (3.0, notes[2]), (3.5, notes[3] + 2 if b % 2 else notes[0] + 12)]
            for pos, m in pattern:
                if rng.random() < 0.85:
                    tt = t0 + pos * beat + (swing if (pos % 1) else 0)
                    add(keys, pan(epiano(midi(m), beat * 0.8, 0.07 * gk), rng.uniform(-0.4, 0.4)), tt)

        # baixo
        if gb > 0:
            add(low, bass(midi(root - 12), beat * 1.6, 0.42 * gb), t0)
            add(low, bass(midi(root - 12 + 7), beat * 0.7, 0.3 * gb), t0 + 2.5 * beat + swing)
            add(low, bass(midi(root - 12), beat * 0.8, 0.33 * gb), t0 + 3 * beat)

        # bateria
        if gd > 0:
            add(drums, kick(0.75 * gd), t0)
            add(drums, kick(0.5 * gd), t0 + 1.5 * beat + swing)
            add(drums, kick(0.6 * gd), t0 + 2.5 * beat + swing)
            add(drums, pan(snare(0.33 * gd), 0.05), t0 + beat)
            add(drums, pan(snare(0.33 * gd), 0.05), t0 + 3 * beat)
            for e in range(8):
                tt = t0 + e * beat / 2 + (swing if e % 2 else 0)
                v = (0.10 if e % 2 else 0.14) * gd * rng.uniform(0.75, 1.0)
                add(drums, pan(hat(v, open_=(e == 7 and b % 4 == 3)), 0.35), tt)

        # sininho / melodia na parte 2
        if gbe > 0:
            melody = [notes[3] + 12, notes[2] + 12, notes[1] + 12, notes[3] + 12 - 5]
            for k in range(2):
                if rng.random() < 0.7:
                    m = melody[(b + k) % 4]
                    add(bells, pan(bell(midi(m), 2.5, 0.07 * gbe), rng.uniform(-0.6, 0.6)), t0 + (k * 2 + 0.5) * beat + swing)

    # acorde final sustentado
    add(pads, pad(midi(53), 9.0, 0.3), 171.0)
    add(pads, pad(midi(57), 9.0, 0.22), 171.0)
    add(pads, pad(midi(64), 9.0, 0.2), 171.0)
    for k, m in enumerate([45, 57, 60, 64, 67, 72]):
        add(keys, pan(epiano(midi(m), 5.0, 0.12), -0.4 + k * 0.16), 176.0 + k * 0.06)

    # vinil: estalos + chiado
    crack = np.zeros(N)
    pos = rng.integers(0, N, size=int(total * 9))
    crack[pos] = rng.uniform(-1, 1, size=len(pos)) * rng.uniform(0.1, 0.6, size=len(pos))
    crack = bp(crack, 1500, 9000) * 0.5 + lp(rng.standard_normal(N), 4000) * 0.006
    crack = np.stack([crack, np.roll(crack, 37)], axis=1)

    drums = lp(drums, 6500)
    keys = lp(keys, 5200)
    mix = reverb(keys, 0.3) + reverb(pads, 0.45) + low + drums * 0.9 + reverb(bells, 0.5) + crack * 0.6
    mix = hp(mix, 30)

    # leve compressão (soft clip) + normalização
    mix = np.tanh(mix * 1.6) / 1.6
    t = np.arange(N) / SR
    fade = np.clip(t / 2.0, 0, 1) * np.clip((total - t) / 3.5, 0, 1)
    mix *= fade[:, None]
    mix /= np.max(np.abs(mix)) + 1e-9
    mix *= 0.85
    write_wav(os.path.join(AUDIO, "trilha_lofi.wav"), mix)


# --------------------------------------------------------------------------
# EFEITOS SONOROS
# --------------------------------------------------------------------------
def env_ar(n, a, r):
    t = np.arange(n) / SR
    return np.minimum(np.clip(t / a, 0, 1), np.clip((n / SR - t) / r, 0, 1))


def moving_filter_noise(dur, f0, f1, q=1.0):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    chunk = 512
    for i in range(0, n, chunk):
        frac = i / n
        fc = f0 * (f1 / f0) ** frac
        lo, hi = max(40, fc / (1 + q)), min(SR / 2 - 100, fc * (1 + q))
        seg = noise[max(0, i - 2048): i + chunk]
        y = bp(seg, lo, hi)
        out[i: i + chunk] = y[-len(noise[i: i + chunk]):]
    return out


def make_sfx():
    # whoosh
    d = 0.9
    w = moving_filter_noise(d, 300, 4000, 0.8)
    n = len(w)
    t = np.arange(n) / SR
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    st = np.stack([w * e * np.linspace(1, 0.4, n), w * e * np.linspace(0.4, 1, n)], axis=1)
    st = reverb(st, 0.3)
    write_wav(os.path.join(SFX, "whoosh.wav"), st / np.max(np.abs(st)) * 0.7)

    # whoosh suave (texto)
    d = 0.6
    w = moving_filter_noise(d, 800, 2500, 0.6)
    t = np.arange(len(w)) / SR
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 3
    x = reverb(w * e, 0.35)
    write_wav(os.path.join(SFX, "swoosh_soft.wav"), x / np.max(np.abs(x)) * 0.45)

    # riser (3 s)
    d = 3.0
    w = moving_filter_noise(d, 200, 6000, 0.5)
    t = np.arange(len(w)) / SR
    f = 110 * 2 ** (t / d * 2)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    e = (t / d) ** 2.2
    x = reverb((w * 0.8 + tone) * e, 0.4)
    write_wav(os.path.join(SFX, "riser.wav"), x / np.max(np.abs(x)) * 0.7)

    # impacto grave
    d = 2.5
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 42 + 50 * np.exp(-t * 10)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    trans = lp(rng.standard_normal(n), 2500) * np.exp(-t * 30) * 0.5
    x = reverb(boom + trans, 0.45)
    write_wav(os.path.join(SFX, "impact.wav"), x / np.max(np.abs(x)) * 0.8)

    # tique-taque do relógio
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    tick = bp(rng.standard_normal(n), 2000, 7000) * np.exp(-t * 120) + np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 90) * 0.4
    write_wav(os.path.join(SFX, "tick.wav"), tick / np.max(np.abs(tick)) * 0.5)

    # tecla de máquina de escrever
    n = int(0.15 * SR)
    t = np.arange(n) / SR
    k = bp(rng.standard_normal(n), 1200, 6000) * np.exp(-t * 80) + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 60) * 0.3
    write_wav(os.path.join(SFX, "type.wav"), k / np.max(np.abs(k)) * 0.45)

    # pop suave (cartões)
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    f = 520 + 380 * (1 - np.exp(-t * 40))
    p = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18) * (1 - np.exp(-t * 800))
    p = reverb(p, 0.25)
    write_wav(os.path.join(SFX, "pop.wav"), p / np.max(np.abs(p)) * 0.4)

    # papel / folha virando
    d = 0.55
    n = int(d * SR)
    t = np.arange(n) / SR
    rough = np.abs(rng.standard_normal(n // 200 + 1)).repeat(200)[:n]
    x = bp(rng.standard_normal(n), 1500, 9000) * lp(rough, 60) * np.sin(np.pi * t / d) ** 2
    write_wav(os.path.join(SFX, "page.wav"), x / np.max(np.abs(x)) * 0.5)

    # "check" de caneta (risco curto)
    d = 0.22
    n = int(d * SR)
    t = np.arange(n) / SR
    x = moving_filter_noise(d, 2500, 5500, 0.4) * np.sin(np.pi * t / d)
    write_wav(os.path.join(SFX, "pen.wav"), x / np.max(np.abs(x)) * 0.35)

    # brilho final (acorde de sinos)
    d = 5.0
    x = np.zeros((int(d * SR), 2))
    for k, m in enumerate([65, 69, 72, 76, 79, 84]):
        add(x, pan(bell(midi(m), 4.5, 0.2), -0.6 + k * 0.24), k * 0.09)
    x = reverb(x, 0.6)
    write_wav(os.path.join(SFX, "shimmer.wav"), x / np.max(np.abs(x)) * 0.5)


# --------------------------------------------------------------------------
# TEXTURAS DE GRANULAÇÃO (filme)
# --------------------------------------------------------------------------
def make_grain():
    from PIL import Image

    for i in range(6):
        g = rng.normal(128, 38, size=(540, 960))
        g = np.clip(g, 0, 255).astype(np.uint8)
        Image.fromarray(g, "L").save(os.path.join(TEX, f"grain_{i}.png"), optimize=True)
    print("ok grain textures")


if __name__ == "__main__":
    make_sfx()
    make_music()
    make_grain()

"""Gera public/marcos/audio/marcos_mix.wav: ambiência realista sintetizada
(vento, chuva, trovões, fogo, passos na lama, oficina, água) + trilha medieval
acústica original (alaúde, violoncelo grave e percussão suave), sincronizadas
com src/marcos/events.json. Tudo é sintetizado do zero (sem amostras de terceiros).

Uso: python3 scripts/marcos/gen_audio.py
"""
import json
import os
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "marcos", "audio")
os.makedirs(OUT, exist_ok=True)
E = json.load(open(os.path.join(ROOT, "src", "marcos", "events.json")))
TOTAL = float(E["duration"])
N = int(TOTAL * SR)
T = np.arange(N) / SR
rng = np.random.default_rng(7)


def filt(x, fc, kind="low", order=2):
    return sosfilt(butter(order, fc, kind, fs=SR, output="sos"), x, axis=0)


def pan(x, p):
    return np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], axis=1)


def add(buf, x, at):
    i = int(at * SR)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    if i < 0:
        x, i = x[-i:], 0
    if i >= len(buf):
        return
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i]


def env_pts(pts):
    """envelope por pontos [(t, v), ...] ao longo do vídeo"""
    ts, vs = zip(*pts)
    return np.interp(T, ts, vs)


def make_ir(sec, decay, lp=5000):
    n = int(sec * SR)
    t = np.arange(n) / SR
    e = np.exp(-decay * t) * (1 - np.exp(-t * 80))
    ir = np.stack([filt(rng.standard_normal(n) * e, lp), filt(rng.standard_normal(n) * e, lp)], axis=1)
    return ir / np.sqrt((ir ** 2).sum(axis=0))


def reverb(x, ir, wet):
    out = np.zeros_like(x)
    for c in range(2):
        out[:, c] = fftconvolve(x[:, c], ir[:, c])[: len(x)]
    return x * (1 - wet) + out * wet


def write_wav(path, x):
    data = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print("ok", os.path.relpath(path, ROOT), f"{len(x) / SR:.1f}s")


def noise(n=N):
    return rng.standard_normal(n)


def stereo_noise():
    return np.stack([noise(), noise()], axis=1)


SH = E["shots"]
interior, clear = E["interior"], E["clear"]

# ======================================================================= AMBIÊNCIA
amb = np.zeros((N, 2))

# --- vento: ruído filtrado com rajadas lentas
gust = 0.6 + 0.4 * np.sin(T * 0.7) * np.sin(T * 0.23 + 1)
wind_lo = np.stack([filt(noise(), 500), filt(noise(), 500)], axis=1)
wind_hi = np.stack([filt(filt(noise(), 1800), 400, "high"), filt(filt(noise(), 1800), 400, "high")], axis=1)
w_env = env_pts([
    (0, 0.0), (0.6, 1.0), (interior, 1.0), (interior + 1.2, 0.35), (clear, 0.3), (clear + 3, 0.05),
    (20, 0.12), (26.6, 0.15), (27, 0.22), (32.6, 0.18), (33, 0.0), (38.4, 0.0), (39, 0.14), (45, 0.1), (45.5, 0.0),
    (62, 0.0), (62.6, 0.45), (68.6, 0.4), (69, 0.18), (75, 0.15), (87, 0.15), (87.4, 0.0),
    (100, 0.0), (100.6, 0.15), (120, 0.12),
])
amb += (wind_lo * 0.55 + wind_hi * 0.25) * (gust * w_env)[:, None]

# --- chuva forte (fora) e abafada (dentro), some quando o céu clareia
rain = np.stack([filt(noise(), 900, "high"), filt(noise(), 900, "high")], axis=1)
drops = np.zeros(N)
idx = rng.integers(0, int(18 * SR), 9000)
drops[idx] = rng.uniform(0.2, 1, len(idx))
drops = filt(filt(drops, 3000, "high"), 9000)
r_out = env_pts([(0, 0), (0.5, 1), (interior, 1), (interior + 1.2, 0), (120, 0)])
r_in = env_pts([(0, 0), (interior, 0), (interior + 1.2, 1), (clear, 0.9), (clear + 3.2, 0), (120, 0)])
amb += rain * (0.12 * r_out)[:, None]
amb += np.stack([filt(rain[:, 0], 1800), filt(rain[:, 1], 1800)], axis=1) * (0.16 * r_in)[:, None]
amb += pan(drops * 0.25 * (r_out + r_in * 0.6), 0.1)


# --- trovões: estalo + ronco grave
def thunder(dist):
    n = int(4.5 * SR)
    t = np.arange(n) / SR
    crack = filt(rng.standard_normal(n), 2500) * np.exp(-t * 9) * (1 - dist)
    rumble = filt(rng.standard_normal(n), 160) * (1 - np.exp(-t * 6)) * np.exp(-t * 0.9)
    rumble *= 1 + 0.6 * np.sin(t * 7) * np.sin(t * 2.3)
    x = crack * 0.6 + rumble * 2.2
    return pan(x / np.abs(x).max(), rng.uniform(-0.4, 0.4))


for i, at in enumerate(E["lightning"]):
    inside = at > interior
    th = thunder(0.2 if i % 2 == 0 else 0.5) * (0.42 if inside else 0.6)
    if inside:
        th = np.stack([filt(th[:, 0], 700), filt(th[:, 1], 700)], axis=1)
    add(amb, th, at + 0.25 + 0.2 * (i % 2))


# --- fogo: base grave + estalos de madeira
def fire(dur, vol, crackles=9.0):
    n = int(dur * SR)
    base = filt(rng.standard_normal(n), 300) * 0.35 + filt(filt(rng.standard_normal(n), 2500), 600, "high") * 0.05
    base *= 1 + 0.4 * np.sin(np.arange(n) / SR * 2.1)
    imp = np.zeros(n)
    k = int(dur * crackles)
    imp[rng.integers(0, n, k)] = rng.uniform(0.3, 1.0, k) * rng.choice([1, -1], k)
    cr = filt(filt(imp, 1500, "high"), 7000) * 2.5
    x = base + cr
    fade = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (0.8 * SR))
    return pan(x * fade * vol / max(1e-9, np.abs(x).max()), -0.2)


add(amb, fire(21 - interior, 0.22, 5), interior)          # lamparina
add(amb, fire(SH["hearth"][1] - SH["hearth"][0] + 0.8, 0.45, 12), SH["hearth"][0])  # lareira
add(amb, fire(SH["map"][1] - SH["map"][0] + 0.8, 0.12, 3), SH["map"][0])            # vela
add(amb, fire(SH["workshop"][1] - SH["workshop"][0], 0.08, 2), SH["workshop"][0])  # lamparina da oficina


# --- passos (lama ou terra) sincronizados com o ciclo da caminhada
def step(mud=True, vol=0.5):
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * np.exp(-t * 28)
    grit = filt(rng.standard_normal(n), 2200 if mud else 4500) * np.exp(-t * (18 if mud else 40))
    sq = filt(rng.standard_normal(n), 900) * np.exp(-((t - 0.06) ** 2) / 0.0008) * (0.8 if mud else 0)
    x = thump * 0.8 + grit * 0.5 + sq
    return x / np.abs(x).max() * vol


for wi, w in enumerate(E["walks"]):
    mud = w["from"] < 90
    far = wi == 0
    k = 0
    tt = w["from"] + w["period"] * 0.25
    while tt < w["to"]:
        v = (0.16 if far else 0.42) * rng.uniform(0.85, 1.1)
        add(amb, pan(step(mud, v), -0.15 if k % 2 else 0.15), tt)
        tt += w["period"] / 2
        k += 1

# --- água corrente (rio da ponte)
water = np.stack([filt(filt(noise(), 3500), 250, "high"), filt(filt(noise(), 3500), 250, "high")], axis=1)
gurgle = 1 + 0.5 * np.sin(T * 11) * np.sin(T * 3.7) + 0.3 * np.sin(T * 17.3)
wa = env_pts([(0, 0), (SH["bridge"][0] - 0.4, 0), (SH["bridge"][0] + 0.6, 1), (SH["bridge"][1] - 0.5, 1), (SH["bridge"][1] + 0.8, 0), (120, 0)])
amb += water * (0.14 * wa * gurgle)[:, None]


# --- madeira e oficina
def knock(f=180, vol=0.5, dec=35, bright=2500):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * f * t) * np.exp(-t * dec) + 0.5 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t * dec * 1.6)
    click = filt(rng.standard_normal(n), bright) * np.exp(-t * 120)
    x = body + click * 0.6
    return x / np.abs(x).max() * vol


def clink(vol=0.25):
    n = int(0.8 * SR)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in [(1870, 9), (2730, 12), (4110, 16)])
    return x / np.abs(x).max() * vol


def scrape(dur, vol, fc=3000, rate=11):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = filt(filt(rng.standard_normal(n), fc + 2500), max(200, fc - 1500), "high")
    x *= (0.6 + 0.4 * np.abs(np.sin(np.pi * rate * t))) * np.minimum(1, np.minimum(t, dur - t) * 8)
    return x / np.abs(x).max() * vol


for i, at in enumerate(E["toolsHung"]):
    add(amb, pan(knock(220 + i * 30, 0.32, 40), -0.4 + i * 0.27), at)
    add(amb, pan(clink(0.08), -0.4 + i * 0.27), at + 0.02)
W = E["workshop"]
for at in W["tryFit"]:
    add(amb, pan(knock(150, 0.5, 30, 1800), 0.2), at)
add(amb, pan(scrape(0.8, 0.12, 1500, 4), 0.4), W["keep"][0])
add(amb, pan(scrape(W["redraw"][1] - W["redraw"][0], 0.05, 4000, 14), -0.2), W["redraw"][0])
add(amb, pan(scrape(0.9, 0.14, 1200, 3), 0.1), W["fit"] - 0.9)
add(amb, pan(knock(130, 0.6, 26, 1500), 0.1), W["fit"])
for at in W["taps"]:
    add(amb, pan(knock(170, 0.55, 32, 2000), 0.25), at)
# carvão no pergaminho
for a, b in [tuple(E["mapDraw"]), (E["routesBC"][0], E["routesBC"][0] + 2.2), (E["routesBC"][0] + 2.6, E["routesBC"][1]), (E["sketch"][0], E["sketch"][0] + 2.1), (E["sketch"][0] + 2.4, E["sketch"][1])]:
    add(amb, pan(scrape(b - a, 0.06, 3800, 9), 0.0), a)
# mão na pedra
add(amb, pan(knock(260, 0.18, 60, 3000) + 0, 0.3), E["touchStone"])
# respiração funda
n = int(2.4 * SR)
tt = np.arange(n) / SR
br = filt(filt(rng.standard_normal(n), 1600), 300, "high") * (np.sin(np.pi * np.clip(tt / 1.1, 0, 1)) * (tt < 1.1) * 0.6 + np.sin(np.pi * np.clip((tt - 1.2) / 1.2, 0, 1)) * (tt > 1.2))
add(amb, pan(br / np.abs(br).max() * 0.09, 0.2), E["breath"] - 1.2)


# --- pássaros ao amanhecer e na vila ao fundo
def chirp(vol):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f0 = rng.uniform(2600, 4200)
    f = f0 + rng.uniform(-900, 900) * t / 0.16
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.16) ** 2
    return x * vol


for a, b, dens, vol in [(SH["memorial"][0], SH["memorial"][1], 0.6, 0.03), (100.5, 119, 1.4, 0.045), (SH["camp"][0], SH["camp"][1], 0.3, 0.02)]:
    tt = a
    while tt < b:
        for k in range(rng.integers(1, 4)):
            add(amb, pan(chirp(vol), rng.uniform(-0.8, 0.8)), tt + k * 0.13)
        tt += rng.exponential(1 / dens)

# --- murmúrio da discussão na vila (sem palavras: vozes abafadas)
n = int((SH["village"][1] - SH["village"][0]) * SR)
tt = np.arange(n) / SR
mur = np.zeros(n)
for f in [180, 230, 140]:
    car = np.sin(2 * np.pi * (f + 25 * np.sin(tt * 3.1 + f)) * tt)
    syl = np.clip(np.sin(tt * (5 + f / 90) * np.pi) * np.sin(tt * 1.3 + f), 0, 1)
    mur += filt(car * syl, 900)
calm = np.interp(tt + SH["village"][0], [38.4, 42.2, 44, 45], [1, 1, 0.25, 0.2])
mur *= calm * np.minimum(1, np.minimum(tt, tt[-1] - tt) * 2)
add(amb, pan(mur / np.abs(mur).max() * 0.06, 0.35), SH["village"][0])

amb = reverb(amb, make_ir(1.4, 4.0, 6000), 0.12)

# ======================================================================= TRILHA
mus = np.zeros((N, 2))


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lute(m, vol=0.18, dur=2.6, bright=0.5):
    """corda dedilhada (Karplus-Strong em blocos)"""
    f = mtof(m)
    P = int(SR / f)
    n = int(dur * SR)
    out = np.zeros(n + P)
    out[:P] = filt(rng.uniform(-1, 1, P), 1500 + bright * 4000)
    dec = 0.996
    for k in range(1, (n + P) // P):
        prev = out[(k - 1) * P:k * P]
        nxt = 0.5 * (prev + np.concatenate([[prev[-1]], prev[:-1]])) * dec
        out[k * P:(k + 1) * P] = nxt[: len(out[k * P:(k + 1) * P])]
    x = out[:n]
    x = x + 0.25 * filt(x, 400)  # corpo de madeira
    x *= np.minimum(1, (n - np.arange(n)) / (0.3 * SR))
    return x / np.abs(x).max() * vol


def cello(m, dur, vol=0.16, att=0.7):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.4) / 0.6, 0, 1)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    x = sum(np.sin(h * ph) / h ** 1.15 * (1 if h < 6 else 0.6) for h in range(1, 10))
    x += filt(rng.standard_normal(n), 3000) * 0.02  # arco
    x = filt(x, 2600)
    e = np.minimum(1, t / att) * np.minimum(1, (dur - t) / 1.0)
    return x * np.clip(e, 0, 1) / np.abs(x).max() * vol


def drum(vol=0.25):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (60 + 50 * np.exp(-t * 25)) * t) * np.exp(-t * 6)
    x += filt(rng.standard_normal(n), 900) * np.exp(-t * 30) * 0.3
    return x / np.abs(x).max() * vol


BPM = 64
BEAT = 60 / BPM
BAR = BEAT * 4
# (início, acorde em MIDI) — ré dórico, que caminha para ré maior no fim
D = 62
CH = {
    "Dm": [50, 57, 62, 65, 69], "C": [48, 55, 60, 64, 67], "Bb": [46, 53, 58, 62, 65], "Am": [45, 52, 57, 60, 64],
    "F": [41, 53, 57, 60, 65], "Gm": [43, 55, 58, 62, 67], "A": [45, 52, 57, 61, 64], "G": [43, 55, 59, 62, 67],
    "D": [50, 57, 62, 66, 69], "Bm": [47, 54, 59, 62, 66],
}
sections = [
    (20.0, 45.0, ["Dm", "Bb", "C", "Dm"], 0.11, False),
    (45.0, 75.0, ["Dm", "C", "Bb", "A"], 0.13, True),
    (75.0, 100.0, ["Gm", "Bb", "F", "C"], 0.14, True),
    (100.0, 116.0, ["D", "G", "Bm", "A"], 0.16, True),
]
pattern = [0, 2, 3, 4, 3, 2, 1, 3]  # arpejo em colcheias
for a, b, prog, vol, drums in sections:
    bar = 0
    t0 = a
    while t0 < b - 0.5:
        ch = CH[prog[bar % len(prog)]]
        for i, idx in enumerate(pattern):
            at = t0 + i * BEAT / 2
            if at >= b:
                break
            v = vol * (1.0 if i % 2 == 0 else 0.7) * rng.uniform(0.85, 1.05)
            add(mus, pan(lute(ch[idx] + 12 if idx > 2 else ch[idx] + 12, v, 2.4), -0.25 + 0.1 * (i % 3)), at + rng.uniform(0, 0.012))
        # baixo do violoncelo
        add(mus, pan(cello(ch[0] - 12 if ch[0] > 45 else ch[0], BAR + 0.4, 0.10 + vol * 0.3, 0.9), 0.2), t0)
        if drums:
            add(mus, pan(drum(0.12 + (0.06 if a >= 100 else 0)), 0.0), t0)
            add(mus, pan(drum(0.07), 0.05), t0 + BEAT * 2)
            if a >= 75:
                add(mus, pan(drum(0.05), -0.05), t0 + BEAT * 3.5)
        bar += 1
        t0 += BAR

# tempestade: só um bordão grave e tenso do violoncelo, que se abre quando o céu clareia
add(mus, pan(cello(38, 12.0, 0.10, 3.0), 0.1), 3.0)
add(mus, pan(cello(45, 9.0, 0.07, 3.0), -0.1), 6.0)
add(mus, pan(cello(50, 6.5, 0.10, 2.0), 0.0), clear - 0.3)
for i, m in enumerate([62, 69, 74, 69, 66]):
    add(mus, pan(lute(m, 0.09, 3.0, 0.3), -0.3 + i * 0.15), clear + 0.6 + i * 0.9)

# melodias do violoncelo (frases longas, no registro médio)
mel = [
    (24.0, [(62, 2), (65, 2), (64, 1.5), (62, 3)]),
    (33.0, [(57, 2), (60, 1.5), (62, 3.5)]),
    (49.0, [(62, 1.5), (64, 1.5), (65, 2), (64, 1.5), (60, 3)]),
    (61.0, [(57, 2), (62, 2), (61, 4)]),
    (78.0, [(62, 2), (65, 2), (67, 2.5), (65, 1.5), (62, 3)]),
    (90.0, [(60, 2), (62, 2), (64, 1.5), (65, 4)]),
    (101.5, [(62, 2), (66, 2), (69, 3), (67, 1.5), (66, 2), (64, 2), (62, 6)]),
]
for at, notes in mel:
    tt = at
    for m, d in notes:
        add(mus, pan(cello(m - 12, d * BEAT + 0.5, 0.11, 0.35), 0.15), tt)
        tt += d * BEAT

# final: acorde de ré maior que fica soando
for i, m in enumerate([50, 57, 62, 66, 69, 74]):
    add(mus, pan(lute(m, 0.11, 5.0), -0.3 + i * 0.12), 116.0 + i * 0.07)
add(mus, pan(cello(38, 4.5, 0.12, 0.6), 0.0), 116.0)

mus = reverb(mus, make_ir(3.2, 1.6, 5000), 0.32)
m_env = env_pts([(0, 1), (117.6, 1), (120, 0)])
mus *= m_env[:, None]

mix = amb * 1.0 + mus * 1.0
fade = env_pts([(0, 0), (0.4, 1), (118.0, 1), (120, 0)])
mix *= fade[:, None]
mix = mix / np.abs(mix).max() * 0.89
write_wav(os.path.join(OUT, "marcos_mix.wav"), mix)

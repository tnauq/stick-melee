#!/usr/bin/env python3
# Writes the soundtrack of one trailer: python3 tools/trailer/music.py <trailer1|trailer2> <folder from film.js> <out.wav>
# Everything is synthesised here (150 bpm, A minor; 12 frames = 1 beat). Effects sit on the frames that film.js logged. Needs numpy and scipy.
import json, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR, FPS = 48000, 30; name, folder, out = sys.argv[1:4]
shots, log = json.load(open(folder + '/shots.json')), json.load(open(folder + '/log.json'))
N = int(shots['total'] / FPS * SR); rng = np.random.default_rng(7)
music, fx, send = np.zeros((N + SR * 4, 2)), np.zeros((N + SR * 4, 2)), np.zeros((N + SR * 4, 2)); duck = np.ones(N + SR * 4)
S = lambda f: int(round(f / FPS * SR)); T = lambda d: np.arange(int(d * SR)) / SR; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, f, kind='low', order=2): return sosfilt(butter(order, np.minimum(np.array(f, float), SR * 0.45), kind, fs=SR, output='sos'), x)
def put(bus, frame, x, g=1.0, pan=0.0, rev=0.0):
    a = S(frame)
    if a < 0: x, a = x[-a:], 0
    x = x[:max(0, len(bus) - a)]; st = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.414 * g if x.ndim == 1 else x * g
    bus[a:a + len(x)] += st
    if rev: send[a:a + len(x)] += st * rev
TAB = {}
def saw(f, t, ph=0.0):
    n = max(1, int(15000 / f)); k = min(n, 220)
    if k not in TAB: p = np.linspace(0, 2 * np.pi, 4097); TAB[k] = sum(np.sin(h * p) / h * np.sinc(h / (k + 1)) for h in range(1, k + 1)) * 0.6
    return np.interp((f * t + ph) % 1, np.linspace(0, 1, 4097), TAB[k])
def env(t, a, d, s=0.0, r=0.03, hold=None):
    e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-t / d)); L = t[-1] if len(t) else 0
    return e * np.clip((L - t) / r, 0, 1)
noise = lambda d: rng.standard_normal(int(d * SR))
# ---- drums
def kick(g=1): t = T(0.32); return g * (np.sin(2 * np.pi * (48 * t + 26 * (1 - np.exp(-t * 32)) / 8)) * np.exp(-t * 9) + 0.4 * filt(noise(0.32), 3000) * np.exp(-t * 180))
def snare(g=1):   # the gated 80s one
    t = T(0.30); body = np.sin(2 * np.pi * (185 * t + 3 * (1 - np.exp(-t * 40)))) * np.exp(-t * 22); room = filt(noise(0.30), [350, 7500], 'band') * (0.75 * np.exp(-t * 5)) * (t < 0.19) * np.clip((0.2 - t) / 0.012, 0, 1)
    return g * (0.8 * body + 0.8 * room)
def tom(m, g=1): t = T(0.34); return g * (np.sin(2 * np.pi * (hz(m) * t + 2.5 * (1 - np.exp(-t * 18)))) * np.exp(-t * 7) + 0.25 * filt(noise(0.34), [300, 3000], 'band') * np.exp(-t * 14))
def hat(d=0.04, g=1): t = T(d * 4); return g * filt(noise(d * 4), 7500, 'high') * np.exp(-t / d)
def crash(g=1): t = T(2.2); return g * filt(noise(2.2), 4200, 'high') * np.exp(-t * 2.2)
# ---- tuned
def bass(m, d): t = T(d); x = saw(hz(m), t) + 0.7 * saw(hz(m) * 1.006, t, 0.3) + 0.8 * np.sin(2 * np.pi * hz(m) * t); return np.tanh(filt(x, 900) * 1.5) * env(t, 0.003, 0.25, 0.45, 0.02)
def guitar(m, d, mute=False):
    t = T(d); x = sum(saw(hz(m + k) * (1 + q), t, rng.random()) for k in (0, 7, 12) for q in (-0.0025, 0.0025)); x = np.tanh(filt(x, 90, 'high') * (2.2 if not mute else 1.6)); x = filt(filt(x, 3600 if not mute else 1500, order=3), 160, 'high'); return x * env(t, 0.004, 0.09 if mute else 2.5, 0 if mute else 0.6, 0.03)
def pad(ms, d, cut=2600, a=0.01):
    t = T(d); L = np.zeros((len(t), 2))
    for m in ms:
        for q, p in ((-0.007, -0.8), (-0.003, 0.4), (0.0, 0.0), (0.0035, -0.4), (0.0075, 0.8)):
            v = saw(hz(m) * (1 + q), t, rng.random()); L[:, 0] += v * (1 - p) / 2; L[:, 1] += v * (1 + p) / 2
    L = np.stack([filt(L[:, c], cut) for c in (0, 1)], 1); return L * env(t, a, 0.8, 0.5, 0.05)[:, None] / len(ms)
def lead(m, d, prev=None):
    t = T(d + 0.05); f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - 0.14) * 6, 0, 1))
    if prev: f = f * (hz(prev) / hz(m)) ** np.exp(-t * 60)
    ph = np.cumsum(f) / SR; x = np.interp(ph % 1, np.linspace(0, 1, 4097), sawtab()) + 0.8 * np.interp((ph * 1.005 + 0.4) % 1, np.linspace(0, 1, 4097), sawtab()); return filt(np.tanh(x * 1.3), 5200) * env(t, 0.006, 0.6, 0.6, 0.05)
def sawtab(): saw(500, np.zeros(1)); return TAB[30]
def bell(m, d=1.6): t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) + 0.15 * np.sin(2 * np.pi * f * 6.2 * t) * np.exp(-t * 14)) * np.exp(-t * 2.6) * np.clip((d - t) / 0.1, 0, 1)
# ---- effects
def sweep(f0, f1, d, up=True, q=0.6):   # filtered noise that moves from f0 to f1
    n = int(d * SR); x = noise(d); y = np.zeros(n); B = 960
    for i in range(0, n, B // 2):
        k = i / n; f = f0 * (f1 / f0) ** k; seg = x[max(0, i - B):i + B]; w = np.zeros(len(seg)); w[-min(2 * B, len(seg)):] = 1; s = filt(seg, [f * (1 - q / 2), min(f * (1 + q / 2), 20000)], 'band'); s = s[len(s) - min(B, n - i) if i else 0:][:min(B, n - i)]; y[i:i + len(s)] += s * np.hanning(B)[:len(s)]
    t = np.linspace(0, 1, n); return y * (t ** 2 if up else np.sin(np.pi * np.minimum(1, t)) ** 1.0)
def boom(g=1): t = T(1.5); x = np.sin(2 * np.pi * (42 * t + 9 * (1 - np.exp(-t * 9)))) * np.exp(-t * 2.6); c = filt(noise(1.5), 2400) * np.exp(-t * 11); return g * np.tanh(1.8 * x + 0.9 * c)
def punch(p): t = T(0.24); return np.tanh(2.2 * (np.sin(2 * np.pi * (70 * t + (3 + 3 * p) * (1 - np.exp(-t * 34)))) * np.exp(-t * 15) + 0.9 * filt(noise(0.24), [500, 5200], 'band') * np.exp(-t * (46 - 18 * p)))) * (0.5 + 0.5 * p)
def riser(d): t = T(d); k = t / d; return 0.5 * sweep(300, 9000, d) + 0.22 * filt(saw(110, t * (1 + k)) * k ** 2, 3000)
def metal(fs, d, dec): t = T(d); return sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate(fs)) / len(fs) * np.exp(-t * dec)
def crowd(d): t = T(d); x = filt(noise(d), [420, 1700], 'band') + 0.5 * filt(noise(d), [900, 3200], 'band'); m = 1 + 0.35 * filt(noise(d), 6) * 40; return x * np.clip(m, 0.4, 1.8) * np.minimum(1, t / 0.25) * np.exp(-t * 0.9)
def tone(f0, f1, d, g=1): t = T(d); f = f0 * (f1 / f0) ** (t / d); return g * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t / d * 4)
def dip(frame, depth, hold, rel):   # the music makes room for a big hit
    a = S(frame); h, r = int(hold * SR), int(rel * SR); g = np.concatenate([np.full(h, depth), np.linspace(depth, 1, r)]); g = g[:max(0, len(duck) - a)]; duck[a:a + len(g)] = np.minimum(duck[a:a + len(g)], g)
def effect(f, cue, a, nxt):
    if cue == 'hit': p = min(1, (a[0] if a else 10) / 20); put(fx, f, punch(p), 0.62, 0, 0.12); dip(f, 0.72 - 0.25 * p, 0.05, 0.16)
    elif cue == 'boom': put(fx, f, boom(), 0.85, 0, 0.25); put(fx, f, crash(), 0.22, 0, 0.2); dip(f, 0.25, 0.2, 0.45)
    elif cue == 'knee': put(fx, f, boom(), 1.0, 0, 0.4); put(fx, f, metal([1870, 2790, 4210, 5630], 0.9, 7), 0.4, 0, 0.5); put(fx, f, sum(np.pad(filt(noise(0.05), 2500, 'high') * np.exp(-T(0.05) * 70), (int(k * 0.028 * SR), int((12 - k) * 0.028 * SR))) for k in range(12)), 0.35, 0.1, 0.3); dip(f, 0.1, 0.5, 0.5)
    elif cue == 'ko': put(fx, f, boom(), 0.7, 0, 0.35); put(fx, f, sweep(5000, 300, 0.9, False), 0.6, 0, 0.3)
    elif cue == 'riser': d = max(0.25, (nxt - f) / FPS) if nxt else 0.6; put(fx, f, riser(min(d, 2.2)), 0.5, 0, 0.15)
    elif cue == 'crowd': put(fx, f, crowd(3.4), 0.55, -0.35, 0.3); put(fx, f, crowd(3.4), 0.55, 0.35, 0.3)
    elif cue == 'wind': put(fx, f, sweep(300, 900, 2.4, False, 0.9), 0.55, -0.3, 0.3); put(fx, f, sweep(900, 400, 2.4, False, 0.9), 0.3, 0.4, 0.3)
    elif cue == 'step': put(fx, f, filt(noise(0.07), [700, 4200], 'band') * np.exp(-T(0.07) * 55), 0.3, rng.uniform(-0.4, 0.4))
    elif cue == 'land': put(fx, f, filt(noise(0.09), 700) * np.exp(-T(0.09) * 40), 0.3)
    elif cue in ('jump', 'whoosh', 'throw'): put(fx, f, sweep(700, 3200, 0.2, False), 0.4)
    elif cue == 'whip': put(fx, f, sweep(900, 7000, 0.16, False), 0.42, rng.uniform(-0.3, 0.3)); put(fx, f, filt(noise(0.03), 3000, 'high') * np.exp(-T(0.03) * 150), 0.3)
    elif cue == 'tech': put(fx, f, metal([1320, 1980, 2640], 0.5, 9), 0.45, 0, 0.4); put(fx, f, punch(0.5), 0.45)
    elif cue == 'parry': put(fx, f, metal([2093, 3136, 4186, 5274], 1.0, 6), 0.6, 0, 0.6); put(fx, f, punch(0.8), 0.5); dip(f, 0.3, 0.15, 0.3)
    elif cue == 'star': [put(fx, f + k * 1.5, tone(hz(m), hz(m), 0.12), 0.09, 0, 0.3) for k, m in enumerate((76, 81, 84, 88, 93, 96))]
    elif cue == 'horn': [put(fx, f + k * 7, filt(np.tanh(2 * (saw(233, T(0.2)) + saw(311, T(0.2)))), 2600) * env(T(0.2), 0.01, 1, 0.9), 0.2, 0, 0.25) for k in (0, 1)]
    elif cue == 'tick': put(fx, f, tone(1760, 1760, 0.05), 0.13)
    elif cue == 'block': put(fx, f, punch(0.3), 0.4)
    elif cue == 'lullaby': [put(fx, f + k * 6, bell(m), 0.26, (k % 3 - 1) * 0.3, 0.6) for k, m in enumerate((88, 84, 79, 84, 76, 79, 72))]
    elif cue == 'logo': put(fx, f, boom(), 1.0, 0, 0.5); put(fx, f, crash(), 0.35, 0, 0.4)
# ---- the band. Chords are (bass, stab notes); the tune is original.
CH = {'Am': (33, (57, 60, 64, 69)), 'F': (29, (57, 60, 65, 69)), 'G': (31, (55, 59, 62, 67)), 'Em': (28, (55, 59, 64, 67)), 'C': (36, (55, 60, 64, 67)), 'Dm': (26, (57, 62, 65, 69)), 'E': (28, (56, 59, 64, 68))}
A_ = ['Am', 'F', 'G', 'Em']; B_ = ['F', 'G', 'Am', 'C']
TUNE = {'Am': [(0, 76, 1), (1, 74, .5), (1.5, 72, .5), (2, 76, 1), (3, 81, 1)], 'F': [(0, 79, 1.5), (1.5, 77, .5), (2, 76, 1), (3, 72, 1)], 'G': [(0, 74, 1), (1, 79, .5), (1.5, 78, .5), (2, 79, 1), (3, 83, 1)], 'Em': [(0, 81, .5), (.5, 79, .5), (1, 76, 1.5), (3, 74, .5), (3.5, 71, .5)], 'C': [(0, 84, 1.5), (1.5, 83, .5), (2, 79, 1), (3, 76, 1)]}
def band(f0, f1, prog, parts, tr=0, bar0=0):
    beats = (f1 - f0) / 12; prev = None; put(music, f0, crash(), 0.2 if 'k' in parts else 0)
    for h in range(int(np.ceil(beats * 4 - 1e-6))):   # sixteenths
        f = f0 + h * 3; bt = h / 4; left = (f1 - f) / FPS
        if f >= f1: break
        bar, in16 = int(bt // 4) + bar0, h % 16; root, notes = CH[prog[bar % len(prog)]]; root += tr
        if 'k' in parts and (in16 % 4 == 0 or in16 in (6, 14) and 'x' in parts): put(music, f, kick(), 0.8); 
        if 's' in parts and in16 % 8 == 4: put(music, f, snare(), 0.62, 0, 0.18)
        if 'h' in parts and h % 2 == 0: put(music, f, hat(0.075 if h % 4 == 2 else 0.028), 0.2, 0.25)
        if 'x' in parts and h % 2: put(music, f, hat(0.02), 0.12, -0.3)
        if 'b' in parts and (h % 2 == 0 or 'x' in parts): put(music, f, bass(root + (12 if h % 4 == 2 else 0), min(left, 0.095 if 'x' in parts else 0.17)), 0.34)
        if 'g' in parts and in16 in (0, 6, 12): put(music, f, guitar(root + 12, min(left, (0.55, 0.55, 0.36)[(0, 6, 12).index(in16)])), 0.17, -0.45); put(music, f, guitar(root + 12, min(left, (0.55, 0.55, 0.36)[(0, 6, 12).index(in16)])), 0.17, 0.45)
        if 'm' in parts and h % 2 == 0: put(music, f, guitar(root + 12, min(left, 0.16), True), 0.2, -0.3 if h % 4 else 0.3)
        if 'p' in parts and in16 in (0, 3, 6, 10): put(music, f, pad([n + tr for n in notes], min(left, 0.24)), 0.32, 0, 0.2)
        if 'a' in parts: put(music, f, pad([notes[(h * 3) % 4] + 12 + tr], min(left, 0.09), 4200), 0.13, 0, 0.35)
        if 'w' in parts and in16 == 0: put(music, f, pad([n + tr for n in notes], min(left, 1.6), 1500, 0.06), 0.3, 0, 0.2)
        if 'l' in parts and in16 == 0:
            for b, m, d in TUNE.get(prog[bar % len(prog)], []):
                if f + b * 12 < f1 - 2: put(music, f + b * 12, lead(m + tr, min(d * 0.4, (f1 - f) / FPS - b * 0.4), prev), 0.2, 0, 0.35); prev = m + tr
def fill(f1, n=8, step=3):   # a tom run that ends on f1
    for k in range(n): put(music, f1 - (n - k) * step, tom(57 - k * 2) if k % 4 else snare(), 0.5 + 0.03 * k, -0.5 + k / n, 0.2)
def stab(f, c, tr=0, d=0.34, g=1): root, n = CH[c]; put(music, f, pad([x + tr for x in n] + [x + 12 + tr for x in n], d, 5200), 0.8 * g, 0, 0.35); put(music, f, guitar(root + 12 + tr, d), 0.3 * g, 0, 0.1); put(music, f, kick(), 0.8 * g); put(music, f, snare(), 0.5 * g, 0, 0.2)
at = lambda s: shots['starts'][s][0]; end = lambda s: sum(shots['starts'][s]); ev = lambda s, c, k=0: at(s) + [e[0] for e in log[s] if e[1] == c][k]
def closing(f, tail):   # the logo chord, then what is left when the screen goes black
    stab(f, 'Am', 0, 1.7, 1.0); t = TUNE['Am'] + [(4, 84, 2.5)]
    for b, m, d in t: put(music, f + 6 + b * 9, lead(m, d * 0.32), 0.15, 0, 0.7)
    d = (tail - f - 42) / FPS; put(music, f + 42, pad((45, 57, 64, 69), d + 0.6, 700, 0.5), 0.45, 0, 0.8); put(fx, f + 60, bell(81, 2.4), 0.3, 0, 0.9); put(fx, f + 66, bell(76, 2.4), 0.22, 0.2, 0.9)
if name == 'trailer1':
    e = at('02-eyes-a'); put(music, 0, pad((33, 45, 52), 2.9, 420, 1.2), 0.8, 0, 0.5)
    for k in range(4): put(music, 12 + k * 15, tom(33), 0.45 + k * 0.1, 0, 0.4)
    put(fx, e - 24, riser(0.8), 0.4)
    for k, c in enumerate(('Am', 'F', 'G')): stab(e + 12 * k, c)
    c0 = at('05-clash'); hitf = ev('05-clash', 'boom'); fill(hitf, 6)
    f = at('06-footwork'); band(f, end('06-footwork'), A_, 'khbm'); fill(end('06-footwork'), 4)
    f = at('07-spike'); band(f, end('08-tech'), A_, 'kshbgpl', bar0=0)
    nap = ev('09-nap', 'silence'); band(at('09-nap'), nap, ['F', 'G'], 'kshbg')
    r = at('10-read'); rb = ev('10-read', 'boom'); band(r, rb - 1, ['Dm', 'E'], 'hbm'); band(rb, end('10-read'), ['Am'], 'kbg')
    w0 = at('11-wombo'); w = w0 + 7; we = ev('11-wombo', 'riser'); fill(w, 3, 2); band(w, we, B_, 'kshxbgpla', 2)
    kn = ev('11-wombo', 'knee'); stab(kn, 'Am', 2, 1.2, 1.1); cr = ev('11-wombo', 'crowd'); band(cr, end('11-wombo'), ['F', 'G'], 'kshxbgp', 2)
    put(music, at('12-trade'), pad((45, 52, 57), 0.9, 600, 0.3), 0.5, 0, 0.5)
    closing(ev('13-end', 'logo'), shots['total'])
else:
    b0 = ev('01-hook', 'boom'); put(music, 0, pad((33, 45, 57), 0.8, 900, 0.3), 0.5); fill(at('02-stick'), 4)
    for s, c in (('02-stick', 'Am'), ('03-brick', 'F'), ('04-zip', 'G')): stab(at(s), c)
    band(at('02-stick'), at('05-stage1'), ['Am', 'F'], 'kshbm')
    band(at('05-stage1'), at('06-crane'), A_, 'kshbgpl'); fill(at('06-crane'), 6)
    band(at('06-crane'), at('09-item1'), ['Dm', 'Am', 'F', 'E'], 'kshbmpa')
    for k in range(1, 8): f = at(f'09-item{k}'); stab(f, ['Am', 'C', 'F', 'G', 'Am', 'C', 'E'][k - 1], 0, 0.28, 0.75); put(music, f + 4.5, hat(0.05), 0.25)
    band(at('10-boom'), at('13-wavedash'), B_, 'kshxbgpl')
    band(at('13-wavedash'), at('16-cpu'), ['Am', 'Em'], 'kshxbma')
    band(at('16-cpu'), at('18-look1'), ['F', 'G'], 'kshbgp'); fill(at('18-look1'), 4)
    band(at('18-look1'), at('20-free'), A_, 'kshbgpl', 2)
    f = at('20-free'); stab(f, 'F', 2, 0.42); stab(f + 14, 'G', 2, 0.6); fill(at('21-run1'), 6)
    for k in range(1, 9): stab(at(f'21-run{k}') + 2, ['Am', 'F', 'G', 'C', 'Dm', 'F', 'G', 'Am'][k - 1], 2, 0.26 if k < 8 else 0.7, 1); put(music, at(f'21-run{k}') + 6.5, snare(), 0.35)
    closing(ev('22-end', 'logo'), shots['total'])
flat = sorted((at(s) + e[0], e[1], e[2:]) for s in log if s in shots['starts'] for e in log[s]); big = ('boom', 'knee', 'hit', 'ko'); seen = {}
for f, c, a in flat:
    if c in ('hit', 'land') and f - seen.get(c, -9) < 3: continue   # two of the same at once only add noise
    seen[c] = f; effect(f, c, a, next((g for g, d, _ in flat if g > f + 3 and d in ('boom', 'knee')), None) if c == 'riser' else None)
# ---- room, balance, limiter, fade
t = T(1.5); ir = np.stack([filt(noise(1.5), [250, 6500], 'band') * np.exp(-t * 4.2) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:len(send)] for c in (0, 1)], 1)
for s in (0, 1): music[:, s] *= duck
if name == 'trailer1':   # the two silences are real ones
    for a, b in ((ev('09-nap', 'silence'), ev('09-nap', 'boom')), (ev('12-trade', 'silence') + 2, ev('13-end', 'logo'))): i, j = S(a) + int(0.05 * SR), S(b); g = np.ones(len(wet)); g[i:j] = 0; k = int(0.05 * SR); g[i - k:i] = np.linspace(1, 0, k); wet *= g[:, None]; music *= g[:, None]; fx *= g[:, None]
x = (music * 0.62 + fx * 0.8 + wet * 0.35)[:N]; x -= x.mean(0); x = np.stack([filt(x[:, c], 36, 'high') for c in (0, 1)], 1)
F = np.fft.rfftfreq(N, 1 / SR) + 1e-9; dB = -4.5 / (1 + (F / 95) ** 3) + 4.5 * np.exp(-(np.log2(F / 2300) / 1.7) ** 2) - 3 / (1 + (9500 / F) ** 4); x = np.fft.irfft(np.fft.rfft(x, axis=0) * (10 ** (dB / 20))[:, None], N, axis=0)   # less sub, more bite: it has to work on a phone
p = np.percentile(np.abs(x), 99.7); x = np.tanh(x / p * 0.78); f = int(0.7 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
x *= 0.89 / np.abs(x).max(); wavfile.write(out, SR, (x * 32767).astype(np.int16)); print(name, f'{N / SR:.2f} s, peak {np.abs(x).max():.2f}')

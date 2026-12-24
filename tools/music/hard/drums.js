// The other drums of the music kit: single, clean sounds; stacking them is the arrangement's job (src/audio/song.js).
import { RATE, grain } from './dsp.js';
import { forge } from './forge.js';
export const drums = (() => {
  const { arr, map, mix, eq, peak, fade, noise, env, dec, tone, crush, rms, TAU } = forge;
  const S = RATE, N = (sec, seed) => noise(sec, seed, S), E = (x, ...a) => eq(x, a[0], a[1], a[2], a[3], S), V = (x, f) => env(x, f, S), T = (sec, f, w) => tone(sec, f, w, S), M = (o, x, g, at) => mix(o, x, g, at, S), A = sec => arr(sec, S), lev = (x, r) => { const k = r / rms(x); return map(x, v => v * k); };
  const top = (x, p = 1) => { const k = p / peak(x); return map(x, v => v * k); };
  function fftBack(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let s = 2; s <= n; s <<= 1) { const h = s >> 1, c = Math.cos(TAU / s), d = Math.sin(TAU / s); for (let k = 0; k < n; k += s) { let wr = 1, wi = 0; for (let j = 0; j < h; j++) { const a = k + j, b = a + h, xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; const w = wr * c - wi * d; wi = wr * d + wi * c; wr = w; } } } }
  // struck metal: hundreds of overtones at the irregular places a round plate has them (about one per `gap` Hz), left and right with phases of their own. from..to = the part of the spectrum; `slope` dB per octave
  function plate(sec, { from, to, gap = 28, slope = 0, seed = 1, wide = 1 }) {
    const size = 1 << Math.ceil(Math.log2(sec * S)), re = new Float64Array(size), im = new Float64Array(size), R = grain(seed), bin = S / size; let f = from;
    while (f < to) { f += gap * (0.25 + 1.5 * Math.abs(R())); const b = Math.round(f / bin); if (b >= size / 2) break; const a = (0.25 + Math.abs(R() + R() * 0.5)) * Math.pow(f / from, slope / 6.02) * Math.min(1, (f - from) / (from * 0.12), (to - f) / (to * 0.06) + 0.01), p = R() * Math.PI, q = p + wide * R() * Math.PI, gl = 1 + 0.35 * wide * R(), lr = a * gl * Math.cos(p), li = a * gl * Math.sin(p), rr = a * (2 - gl) * Math.cos(q), ri = a * (2 - gl) * Math.sin(q); re[b] += lr - ri; im[b] += li + rr; re[size - b] += lr + ri; im[size - b] += rr - li; }
    fftBack(re, im); const n = Math.round(sec * S); return [re.slice(0, n), im.slice(0, n)].map(x => lev(x, 0.2));
  }
  const both = (x, f) => x.map(f);
  const crunch = (x, bits, hold = 1) => { const q = Math.pow(2, bits - 1); let h = 0; return map(x, (v, i) => { if (i % hold === 0) { const s = Math.sign(v), a = Math.min(1, Math.abs(v)), c = Math.log(1 + 60 * a) / Math.log(61), k = Math.round(c * q) / q; h = s * (Math.pow(61, k) - 1) / 60; } return h; }); };   // the coarse steps of an old sampler
  // a small room: early echoes and a dense short tail, both ears different
  function booth(x, { sec = 0.25, wet = 0.3, pre = 0.004, lo = 300, hi = 9000, seed = 3 } = {}) {
    const n = Math.round(sec * S), out = [0, 1].map(c => { const R = grain(seed * 7 + c), h = new Float64Array(n); for (let k = 0; k < 11; k++) { const at = Math.floor((0.0015 + 0.03 * Math.pow(Math.abs(R()), 1.3)) * S); if (at < n) h[at] += (R() > 0 ? 1 : -1) * (0.7 - 0.045 * k); } const D = 260; for (let k = 0; k < D; k++) { const at = Math.floor((0.004 + Math.abs(R()) * (sec - 0.004)) * S); if (at < n) h[at] += R() * 0.5 * Math.exp(-at / S * 6 / sec); } return h; });
    return out.map((h, c) => { const y = new Float64Array(x.length + n), m = Math.round(pre * S), hits = []; for (let i = 0; i < n; i++) if (h[i]) hits.push([i + m, h[i]]); for (const [at, g] of hits) for (let i = 0; i < x.length && i + at < y.length; i++) y[i + at] += x[i] * g; E(y, 'hp', lo, 0.7); E(y, 'lp', hi, 0.7); map(y, v => v * wet); for (let i = 0; i < x.length; i++) y[i] += x[i]; return y; });
  }
  const together = (C, d, n = 3) => { const m = Math.max(...C.map(peak)); C.forEach(c => { map(c, v => v / m); crush(c, d, n); }); return C; };
  const done = (C, p = 0.97, f = 0.01) => { C.forEach(c => fade(c, f, S)); const m = Math.max(...C.map(peak)); return C.map(c => Float32Array.from(c, v => v / m * p)); };

  // ---- clap: three quick hands, then everybody; bones, palm, air and a room
  function clap() {
    const L = 0.42, body = A(L), hand = (seed, f, q) => { const x = N(0.24, seed), y = Float64Array.from(x); E(x, 'bp', f, q); E(y, 'bp', f * 2.35, 1.1); M(x, y, 0.75); return x; };
    [[0, 0.62, 1180, 21], [0.0092, 0.74, 1040, 22], [0.0185, 0.8, 1260, 23]].forEach(([at, g, f, s]) => M(body, V(hand(s, f, 1.3), dec(0.0003, 0.0008, 0.016)), g, at));   // hands before the clap
    const main = hand(24, 1120, 1.05); V(main, t => (t < 0.0004 ? t / 0.0004 : 0.72 * Math.exp(-t / 0.0085) + 0.34 * Math.exp(-t / 0.045))); M(body, main, 1.25, 0.0285);
    const snap = V(E(N(0.02, 25), 'hp', 3200), dec(0.0001, 0.0006, 0.012)); [0, 0.0092, 0.0185, 0.0285].forEach((at, i) => M(body, snap, [0.25, 0.3, 0.3, 0.6][i], at));
    const palm = V(T(0.09, t => 172 + 120 * Math.exp(-t / 0.008)), dec(0.0008, 0.004, 0.08)); M(body, palm, 0.36, 0.0285);
    crush(body, 2.2, 3); E(body, 'hp', 150, 0.8); E(body, 'bell', 1150, 0.9, 2);
    const C = booth(body, { sec: 0.3, wet: 0.34, pre: 0.006, lo: 500, hi: 10000, seed: 5 });
    [31, 32].forEach((s, c) => { const air = V(E(E(N(0.34, s), 'hp', 5200), 'hi', 9000, 0.7, 4), t => (t < 0.028 ? 0.25 : Math.exp(-(t - 0.028) / 0.05))); M(C[c], air, 0.34); });
    together(C, 1.5); C.forEach(c => { E(c, 'bell', 2600, 0.8, 2.5); E(c, 'hi', 8500, 0.7, 3); }); return done(C, 0.97, 0.05);
  }
  // ---- snare: the skin (two tones, as in the 909), the crack of a rim, the wires, a hat on top, a room
  function snare({ hz = 190, len = 1 } = {}) {
    const L = 0.4, x = A(L), pop = t => 1 + 1.1 * Math.exp(-t / 0.0045) + 0.12 * Math.exp(-t / 0.03);
    M(x, V(T(0.26, t => hz * pop(t)), dec(0.0004, 0.008, 0.2 * len)), 1); M(x, V(T(0.2, t => hz * 1.76 * pop(t)), dec(0.0004, 0.004, 0.13 * len)), 0.62); M(x, V(T(0.1, t => hz * 2.9 * pop(t)), dec(0.0004, 0.002, 0.05)), 0.22);
    crush(x, 1.9, 2.5, 0.12); E(x, 'hp', 110, 0.8); map(x, v => v * 0.7);
    const hit = A(0.05); hit[2] = 1; const rim = A(0.05); [[820, 9, 0.6], [1730, 12, 1], [2480, 12, 0.9], [4100, 9, 0.6]].forEach(([f, q, g]) => M(rim, E(Float64Array.from(hit), 'bp', f, q), g * f / 60)); const bite = V(E(N(0.05, 41), 'bp', 3300, 0.6), dec(0.0001, 0.0012, 0.03)); top(rim, 0.8); M(rim, bite, 1.1); crush(rim, 2.6, 3); M(x, rim, 0.78);
    const wires = N(0.36, 42); E(wires, 'hp', 1500, 0.7); E(wires, 'bell', 5200, 0.7, 4); V(wires, t => (t < 0.002 ? t / 0.002 : 0.62 * Math.exp(-t / 0.018) + 0.42 * Math.exp(-t / (0.062 * len)))); crush(wires, 1.6, 3); M(x, wires, 0.74);
    const C = booth(x, { sec: 0.26, wet: 0.26, pre: 0.008, lo: 350, hi: 9000, seed: 6 }), hat = plate(0.12, { from: 6500, to: 16500, gap: 60, seed: 43 });
    C.forEach((c, i) => { M(c, V(hat[i], dec(0.0002, 0.004, 0.09)), 0.9); }); together(C, 1.55); C.forEach(c => { E(c, 'bell', 420, 1.2, -2.5); E(c, 'bell', 3000, 0.8, 3); E(c, 'hi', 9000, 0.7, 1); }); return done(C, 0.97, 0.04);
  }
  // ---- hats: a tick of the stick, a plate of metal, sizzle, the grain of an old sampler
  function hat({ len = 0.045, seed = 51, open = false } = {}) {
    const L = open ? len * 2.1 + 0.03 : 0.11, metal = plate(L, { from: 3300, to: 15500, gap: open ? 46 : 58, slope: 0.6, seed }), low = plate(L, { from: 900, to: 3300, gap: 95, slope: 3, seed: seed + 1 });
    const C = [0, 1].map(c => { const y = A(L), d = open ? t => (t < 0.004 ? 0.55 + 0.45 * t / 0.004 : Math.exp(-t / (len * 0.62))) : t => 0.55 * Math.exp(-t / (len * 0.22)) + 0.45 * Math.exp(-t / (len * 0.5));
      M(y, V(metal[c], d), 1); M(y, V(low[c], t => Math.exp(-t / (len * 0.3))), 0.26); const s = E(E(N(L, seed + 5 + c), 'hp', 7000, 0.8), 'lp', 14000, 0.7); M(y, V(s, d), 0.2); const tick = V(E(N(0.006, seed + 9), 'hp', 4500), dec(0.00005, 0.0004, 0.004)); M(y, tick, 0.55); return y; });
    together(C, 1.7); C.forEach(c => { crunch(c, 7, 1); E(c, 'hp', open ? 3400 : 4200, 0.8); E(c, 'bell', 8200, 0.8, 2.5); E(c, 'lp', 15000, 0.7); }); return done(C, 0.97, open ? 0.03 : 0.012);
  }
  function ride() {
    const L = 0.9, wash = plate(L, { from: 2600, to: 16000, gap: 34, slope: 2, seed: 61 }), C = [0, 1].map(c => { const y = A(L); M(y, V(wash[c], t => 0.7 * Math.exp(-t / 0.05) + 0.36 * Math.exp(-t / 0.3)), 0.8); [[3120, 0.5, 0.5], [4287, 0.42, 0.4], [5513, 0.35, 0.3], [2210, 0.4, 0.35], [6890, 0.25, 0.2], [812, 0.12, 0.2]].forEach(([f, d, g], k) => M(y, V(T(L, () => f * (1 + (c ? 0.0007 : 0))), dec(0.0002, 0.001, d)), g * 0.22)); M(y, V(E(N(0.01, 62), 'hp', 3000), dec(0.00005, 0.0005, 0.006)), 0.6); return y; });
    together(C, 1.4); C.forEach(c => E(c, 'hp', 1800, 0.7)); return done(C, 0.97, 0.2);
  }
  // ---- crash: the stick, the bloom of the plate (the high part dies first), and a cushion of noise under it
  function crash({ len = 2.4, seed = 71 } = {}) {
    const P = [[900, 3000, 48, 0.2, 0.5, 0], [2700, 6200, 30, 0.8, 0.85, 0.006], [6000, 11000, 26, 1, 0.66, 0.01], [10500, 16500, 34, 0.6, 0.36, 0.004]].map(([a, b, g, v, d, at], i) => [plate(len, { from: a, to: b, gap: g, seed: seed + i }), v, d, at]);
    const C = [0, 1].map(c => { const y = A(len); P.forEach(([p, v, d, at]) => M(y, V(p[c], t => Math.min(1, (t + 0.0005) / (at + 0.0005)) * (0.45 * Math.exp(-t / 0.07) + 0.55 * Math.exp(-t / (d * len * 0.3)))), v)); const n = E(N(len, seed + 9 + c), 'hp', 5000, 0.6); M(y, V(n, t => 0.5 * Math.exp(-t / 0.05) + 0.3 * Math.exp(-t / (len * 0.17))), 0.22); M(y, V(E(N(0.02, seed + 20), 'bp', 3800, 0.5), dec(0.0001, 0.001, 0.015)), 1.4); return y; });
    together(C, 1.8); C.forEach(c => { E(c, 'hp', 480, 0.7); E(c, 'bell', 3200, 1, -2); }); return done(C, 0.97, 0.5);
  }

  // ---- more single sounds
  function rim() { const x = A(0.09), hit = A(0.09); hit[3] = 1; hit[9] = -0.6; [[455, 7, 0.5], [815, 11, 0.7], [1720, 16, 1], [2510, 16, 0.8], [3980, 12, 0.4]].forEach(([f, q, g]) => M(x, E(Float64Array.from(hit), 'bp', f, q), g * f / 50)); M(x, V(E(N(0.02, 44), 'bp', 3600, 0.7), dec(0.0001, 0.0008, 0.012)), 0.5); top(x, 1); crush(x, 2.4, 3); return done(booth(x, { sec: 0.12, wet: 0.16, seed: 8 }), 0.97, 0.03); }
  function snap() { const x = A(0.2), y = N(0.2, 45); E(y, 'hp', 900, 0.7); E(y, 'bell', 2100, 1, 6); V(y, t => (t < 0.0006 ? t / 0.0006 : 0.8 * Math.exp(-t / 0.006) + 0.32 * Math.exp(-t / 0.03))); M(x, y, 1); crush(x, 2, 3); return done(booth(x, { sec: 0.16, wet: 0.2, seed: 9 }), 0.97, 0.03); }   // one tight clap
  function shaker() { const C = [0, 1].map(c => { const y = E(E(N(0.09, 46 + c), 'hp', 4600, 0.8), 'lp', 13000, 0.7); return V(y, t => (t < 0.018 ? Math.pow(t / 0.018, 1.5) : Math.exp(-(t - 0.018) / 0.016))); }); return done(C, 0.97, 0.01); }
  function tom({ hz = 92 } = {}) { const x = V(T(0.42, t => hz * (1 + 1.3 * Math.exp(-t / 0.012) + 0.3 * Math.exp(-t / 0.07))), dec(0.0005, 0.02, 0.38)); M(x, V(E(N(0.05, 47), 'lp', 2600, 0.7), dec(0.0002, 0.002, 0.03)), 0.5); crush(x, 1.8, 2.5, 0.06); return done(booth(x, { sec: 0.25, wet: 0.16, lo: 200, seed: 10 }), 0.97, 0.05); }
  // a plate of steel the size of a door is struck in a hall: the blow, forty crooked overtones that die from the top down, the floor under it
  function anvil({ hz = 178, seed = 81 } = {}) {
    const L = 2.6, ring = plate(L, { from: 340, to: 7200, gap: 74, slope: -2.4, seed }), low = plate(L, { from: 90, to: 420, gap: 38, slope: -1, seed: seed + 1 }), C = [0, 1].map(c => { const y = A(L); M(y, V(ring[c], t => 0.75 * Math.exp(-t / 0.09) + 0.34 * Math.exp(-t / 0.62)), 1); M(y, V(low[c], t => Math.min(1, t / 0.003) * (0.6 * Math.exp(-t / 0.2) + 0.4 * Math.exp(-t / 0.9))), 0.9);
      [[1, 0.5, 0.9], [2.76, 0.32, 0.6], [5.4, 0.2, 0.34], [8.93, 0.12, 0.2]].forEach(([k, g, d]) => M(y, V(T(L, () => hz * k * (c ? 1.003 : 0.998)), t => Math.exp(-t / d)), g)); M(y, V(E(N(0.04, seed + 3 + c), 'bp', 2400, 0.6), dec(0.0001, 0.001, 0.022)), 0.9); return y; });
    M(C[0], V(T(0.5, t => 46 + 60 * Math.exp(-t / 0.03)), dec(0.001, 0.03, 0.4)), 0.8); M(C[1], V(T(0.5, t => 46 + 60 * Math.exp(-t / 0.03)), dec(0.001, 0.03, 0.4)), 0.8); together(C, 1.7, 2.5); return done(C, 0.97, 0.5);
  }
  function piston() {   // a valve opens, something heavy falls into place
    const L = 0.5, x = A(L); M(x, V(T(0.3, t => 52 + 70 * Math.exp(-t / 0.016)), dec(0.001, 0.02, 0.24)), 1); M(x, V(E(N(0.2, 91), 'bp', 420, 0.8), dec(0.001, 0.008, 0.07)), 0.7); M(x, V(E(N(0.22, 92), 'bp', 3400, 0.7), t => (t < 0.05 ? t / 0.05 : Math.exp(-(t - 0.05) / 0.035))), 0.16, 0.16); crush(x, 1.8, 2.5, 0.05); return done(booth(x, { sec: 0.3, wet: 0.25, lo: 200, seed: 12 }), 0.97, 0.05);
  }
  function clank() {   // steel on steel, short and dry, pushed until it barks
    const L = 0.22, ring = plate(L, { from: 260, to: 6000, gap: 90, slope: -1.6, seed: 95 }), C = [0, 1].map(c => { const y = A(L); M(y, V(ring[c], t => Math.exp(-t / 0.035)), 1); M(y, V(T(L, t => 96 + 190 * Math.exp(-t / 0.006)), dec(0.0003, 0.004, 0.08)), 0.9); M(y, V(E(N(0.02, 96 + c), 'bp', 2600, 0.6), dec(0.0001, 0.0008, 0.012)), 0.8); return y; });
    together(C, 4, 2.5); return done(C, 0.97, 0.05);
  }
  return { clap, snare, hat, ride, crash, rim, snap, shaker, tom, plate, anvil, piston, clank };
})();

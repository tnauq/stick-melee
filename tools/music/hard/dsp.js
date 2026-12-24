// Building blocks of the game's sound (owner's sound notes, 2026-12-22). There are no recordings: every sample is computed here from numbers, once, and then only played back.
// Pure: numbers in, Float32Arrays out, the same on every device (the noise is seeded).
export const RATE = 44100;   // samples per second of everything that is computed
export function grain(seed) { let s = (seed * 2654435761 + 1) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 2147483648 - 1; }; }   // seeded white noise, -1..1
export function sweepFilter() {   // a filter whose cutoff may move (Zavalishin's state-variable form: stable at any speed); mode 'lp' | 'hp' | 'bp'
  let a = 0, b = 0, last = -1, lastQ = 0, a1 = 0, a2 = 0, a3 = 0, k = 1;
  return (x, hz, q, mode) => {
    if (hz !== last || q !== lastQ) { const g = Math.tan(Math.PI * Math.min(hz, RATE * 0.45) / RATE); k = 1 / q; a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; last = hz; lastQ = q; }
    const v3 = x - b, v1 = a1 * a + a2 * v3, v2 = b + a2 * a + a3 * v3; a = 2 * v1 - a; b = 2 * v2 - b;
    return mode === 'lp' ? v2 : mode === 'bp' ? v1 * k : x - k * v1 - v2;
  };
}
const METAL = [1, 1.483, 1.932, 2.546, 3.897, 5.13], TAU = Math.PI * 2;   // the clangy, out-of-tune overtones of struck metal
const WAVES = {
  sine: p => Math.sin(p * TAU), tri: p => 1 - 4 * Math.abs(p - 0.5), saw: p => 2 * p - 1, square: p => (p < 0.5 ? 1 : -1),
};
// One layer of a sound, added to `out`:
//   w: 'sine' | 'tri' | 'saw' | 'square' | 'metal' | 'noise'; f: [from, to] Hz, reached in about s seconds; at: when it starts; a / h / d: attack, hold, decay to silence (s); g: loudness
//   lp / hp / bp: a filter, Hz or [from, to]; q: its sharpness; drive: 1 = clean, 4 = crunchy; fm: [ratio, depth]; am: [Hz, depth, 1 = random steps instead of a sine]
export function addLayer(out, l, seed) {
  const n0 = Math.floor((l.at || 0) * RATE), a = l.a || 0.0008, h = l.h || 0, n = Math.min(out.length - n0, Math.floor((a + h + l.d) * RATE)), R = grain(seed), two = v => (Array.isArray(v) ? v : [v, v]);
  const [f0, f1] = two(l.f || 100), ks = 5 / (l.s || l.d), mode = l.lp ? 'lp' : l.hp ? 'hp' : l.bp ? 'bp' : null, [c0, c1] = two(l.lp || l.hp || l.bp || 1000), F = sweepFilter(), q = l.q || 0.75, wave = WAVES[l.w], drv = l.drive || 0, norm = drv ? 1 / Math.tanh(drv) : 1, ph = METAL.map(() => 0);
  let p = 0, pm = 0, step = 0, stepV = 1, hz = f0, cut = c0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE; if (i % 8 === 0) { const e = Math.exp(-t * ks); hz = f1 * Math.pow(f0 / f1, e); cut = c1 * Math.pow(c0 / c1, e); }
    let x;
    if (l.w === 'noise') x = R(); else if (l.w === 'metal') { x = 0; for (let j = 0; j < METAL.length; j++) { ph[j] += hz * METAL[j] / RATE; x += Math.sin(ph[j] * TAU) * Math.exp(-t * j * 5 / l.d) / (1 + j * 0.5); } x *= 0.45; }
    else { let w = hz; if (l.fm) { pm += hz * l.fm[0] / RATE; w += Math.sin(pm * TAU) * hz * l.fm[1] * Math.exp(-t * 4 / l.d); } p += w / RATE; p -= Math.floor(p); x = wave(p); }
    if (mode) x = F(x, cut, q, mode); if (l.am) { if (l.am[2]) { step += l.am[0] / RATE; if (step >= 1) { step -= 1; stepV = Math.abs(R()); } x *= 1 - l.am[1] * stepV; } else x *= 1 - l.am[1] * (0.5 + 0.5 * Math.sin(t * l.am[0] * TAU)); }
    if (drv) x = Math.tanh(x * drv) * norm;
    const env = t < a ? t / a : t < a + h ? 1 : Math.exp(-(t - a - h) * 6.9 / l.d), end = Math.min(1, (n - i) / 90); out[n0 + i] += x * env * end * (l.g === undefined ? 1 : l.g);
  }
  return out;
}
export function bakeLayers(layers, seed = 1, more = 0) {   // layers on top of each other -> one sample; more = extra silence at the end, for an echo
  const len = Math.max(...layers.map(l => (l.at || 0) + (l.a || 0.0008) + (l.h || 0) + l.d)) + more, out = new Float32Array(Math.ceil(len * RATE) + 4); layers.forEach((l, i) => addLayer(out, l, seed * 97 + i * 13)); return out;
}
export function toPeak(x, peak = 1) { const C = Array.isArray(x) ? x : [x]; let m = 1e-9; C.forEach(c => { for (let i = 0; i < c.length; i++) m = Math.max(m, Math.abs(c[i])); }); const k = peak / m; C.forEach(c => { for (let i = 0; i < c.length; i++) c[i] *= k; }); return x; }
// A room around a sound: eight echo lines feeding each other (a feedback delay network). time = seconds until it has died away, size = how far the walls are, damp = how fast the treble goes,
// wet = its share, gate = cut it off after so many seconds (the big, short drum sound of the 80s). One channel in, [left, right] out.
export function inRoom(x, { time = 1.2, size = 1, damp = 0.35, wet = 0.3, gate = 0, dry = 1 } = {}) {
  const L = [1031, 1327, 1523, 1801, 2111, 2423, 2801, 3221].map(v => Math.max(8, Math.floor(v * size))), G = L.map(v => Math.pow(10, -3 * v / (time * RATE))), B = L.map(v => new Float32Array(v)), I = L.map(() => 0), S = L.map(() => 0), y = new Float32Array(8), l = new Float32Array(x.length), r = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    for (let j = 0; j < 8; j++) { const v = B[j][I[j]]; S[j] += (v - S[j]) * (1 - damp); y[j] = S[j] * G[j]; }
    const wl = y[0] - y[2] + y[4] - y[6], wr = y[1] - y[3] + y[5] - y[7];
    for (let s = 1; s < 8; s <<= 1) for (let j = 0; j < 8; j++) if (!(j & s)) { const p = y[j], q = y[j | s]; y[j] = p + q; y[j | s] = p - q; }   // every line feeds every other (Hadamard mix)
    for (let j = 0; j < 8; j++) { B[j][I[j]] = x[i] * 0.5 + y[j] * 0.35355; if (++I[j] >= L[j]) I[j] = 0; }
    const t = i / RATE, k = wet * (gate ? (t < gate ? 1 : Math.max(0, 1 - (t - gate) / 0.035)) : 1); l[i] = x[i] * dry + wl * k; r[i] = x[i] * dry + wr * k;
  }
  return [l, r];
}
function fft(re, im) {   // in place, length a power of two; used only backwards (spectrum -> sound), where the sign does not matter
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let s = 2; s <= n; s <<= 1) {
    const h = s >> 1, c = Math.cos(TAU / s), d = Math.sin(TAU / s);
    for (let k = 0; k < n; k += s) { let wr = 1, wi = 0; for (let j = 0; j < h; j++) { const a = k + j, b = a + h, xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; const w = wr * c - wi * d; wi = wr * d + wi * c; wr = w; } }
  }
}
// An endless tone: `size` samples that loop without a seam, left and right in one go. hz = its pitch, amp(k, Hz) = loudness of overtone k.
//   smear = cents every overtone is spread over (a room full of players instead of one; Paul Nasca's PADsynth), or voices = [cents, ...] = so many separate, slightly detuned players (a supersaw)
// Returns { l, r, hz }: hz is the pitch it really got (whole cycles only), so that the player can correct it.
export function loopTone(hz, amp, { smear = 0, voices = null, size = 65536, seed = 1, wide = 1 } = {}) {
  const re = new Float64Array(size), im = new Float64Array(size), R = grain(seed), bin = RATE / size, top = RATE * 0.42, n0 = Math.max(1, Math.round(hz / bin)), f = n0 * bin;
  const put = (b, al, pl, ar, pr) => { if (b < 1 || b >= size / 2) return; const lr = al * Math.cos(pl), li = al * Math.sin(pl), rr = ar * Math.cos(pr), ri = ar * Math.sin(pr); re[b] += lr - ri; im[b] += li + rr; re[size - b] += lr + ri; im[size - b] += rr - li; };   // left = the real part, right = the imaginary part
  if (voices) voices.forEach((c, v) => { const n = Math.max(1, Math.round(n0 * Math.pow(2, c / 1200))), pl = R() * Math.PI, pr = pl + wide * R() * Math.PI, side = voices.length > 1 ? wide * 0.65 * (v / (voices.length - 1) * 2 - 1) * (v % 2 ? 1 : -1) : 0; for (let k = 1; k * n * bin < top; k++) { const a = amp(k, k * n * bin); if (a > 1e-5) put(k * n, a * (1 - side), pl * k, a * (1 + side), pr * k); } });
  else for (let k = 1; k * f < top; k++) { const a = amp(k, k * f); if (a < 1e-5) continue; const w = Math.max(0.6, (Math.pow(2, smear / 1200) - 1) * k * f / bin), c = k * n0, m = Math.ceil(w * 2.6); for (let b = c - m; b <= c + m; b++) { const x = (b - c) / w, g = a * Math.exp(-x * x) / Math.sqrt(w), pl = R() * Math.PI, pr = R() * Math.PI; put(b, g, pl, g, wide ? pr : pl); } }
  fft(re, im); const l = Float32Array.from(re), r = Float32Array.from(im); toPeak([l, r], 0.9); return { l, r, hz: f };
}

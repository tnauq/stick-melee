// The arranger (owner's notes on sound, 2026-12-22): turns a score (src/data/tracks.js) into a whole hardstyle track, sixteenth by sixteenth. Pure; src/audio/desk.js makes it sound.
// The kit holds single, clean sounds; here they are stacked: clap + snare + hat on two and four, open hat + closed hat + shaker between the beats, the lead with its octave, a pluck and the strings.
import { TRACKS } from './scores.js';
export const songs = (() => {
  const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, SHAPES = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], sus: [0, 5, 7], dim: [0, 3, 6] }, cache = {};
  const note = w => { const m = /^([a-g])([#b]?)(\d)$/.exec(w); return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };   // 'c#5' -> 73
  const bars = (L, zero = 0) => L.map(b => { let s = 0; const out = []; b.split(' ').forEach(w => { const [n, d] = w.split(':'); if (n !== '-') out.push({ s, n: /^-?\d+$/.test(n) ? zero + +n : note(n), d: +d }); s += +d; }); if (s !== 16) throw new Error('a bar of ' + s + ' sixteenths: ' + b); return out; });   // 'e5:3 -:1 ...' -> [{ s: start, n: note, d: length }]; a riff counts in semitones from `zero`
  const chord = w => { const m = /^([A-G])([#b]?)(.*)$/.exec(w), pc = (PC[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12; let r = 24 + pc; while (r < 28) r += 12; return { pc, root: r, tones: SHAPES[m[3]].map(t => (pc + t) % 12) }; };
  const voiced = (c, lo, n) => { const out = []; for (let k = lo; out.length < n; k++) if (c.tones.includes(k % 12)) out.push(k); return out; };   // n chord notes from lo upwards
  const under = (c, n) => { for (let k = 3; k < 9; k++) if (c.tones.includes((n - k + 120) % 12)) return k; return 12; };   // how far below n the next chord note but one lies: the second voice
  // The parts of a track: each writes one bar. X = what it can use (see songOf), b = the bar, n = how many there are, u = how far through the part (0..1).
  const PARTS = {
    start(X, b, n) {   // kick, bass and the hats one by one; the tune from behind a wall
      const last = b === n - 1; if (b === 0) { X.open(b); X.put(b, 0, 'downer', { g: 0.3 }); } X.groove(b, X.A[0], { root: 1, stop: last || (X.steel && b % 4 === 3) ? 12 : 16 }); if (X.steel && b % 4 === 3 && !last) X.clang(b); if (b >= 2) X.offs(b, 0.9); if (b >= n / 2) { X.hats(b, 0.18); X.tune.A[b - n / 2].forEach(q => X.lead(b, q.s, q.n - 12, q.d, 0.34, { cut: [500 + 120 * (b - n / 2), 700 + 160 * (b - n / 2)], wet: 0.7, echo: 0.55 })); }
      if (last) { X.roll(b, 8, 16, 1, 0.4, 0.9); X.put(b, 0, 'suck', { g: 0.35 }); }
    },
    groove(X, b, n) {   // call and answer on the screech; in the second half its octave and stabs of the chord
      const half = b >= n / 2, last = b === n - 1, c = b >= n - 2 ? X.A[b - n + 8] : X.A[0]; if (b === 0 || b === n / 2) X.open(b); X.groove(b, c, { root: b < n - 2, stop: last ? 8 : 16 }); X.back(b, 4); if (!last) X.back(b, 12); X.offs(b); X.hats(b);
      if (b % 4 < 2 || half) X.riff[b % X.riff.length].forEach((q, i, L) => { if (X.steel && b % 4 === 1 && i === L.length - 1) return; const voice = X.steel && Math.floor(b / 4) % 4 === 2 ? 'howl' : 'screech'; if (X.steel && b % 4 === 3 && i === L.length - 2) return; X.put(b, q.s, X.steel && b % 4 === 3 && i === L.length - 1 ? 'growl' : voice, { n: q.n - (X.steel && b % 4 === 3 && i === L.length - 1 ? 12 : 0), g: (X.steel ? 0.62 : 1) * 0.34, wet: 0.18, echo: q.s >= 12 ? 0.3 : 0.08 }); if (half) X.put(b, q.s, voice, { n: q.n + 12, g: 0.13, wet: 0.24, pan: 0.4 }); });
      if (half && !last) [2, 5, 8, 11, 14].forEach(s => voiced(X.A[0], 60, 3).forEach((m, k) => X.put(b, s, 'pad', { n: m, d: 1.2, g: 0.13, a: 0.004, r: 0.05, pan: (k - 1) * 0.6, wet: 0.35 }))); if (b === n / 2 - 1) X.roll(b, 12, 16, 1, 0.5, 0.9); if (last) { X.roll(b, 0, 8, 2, 0.3, 0.5); X.put(b, 0, 'suck', { g: 0.4 }); }
    },
    break(X, b, n) {   // one hit in an empty hall, strings; the tune on plucks, then the lead rises out of the dark
      const c = X.A[b % 8], half = b >= n / 2, u = b / n, v = (b - n / 2) / (n / 2); if (b % 8 === 0) { X.put(b, 0, 'boom', { g: b ? 0.8 : 0.95 }); X.put(b, 0, 'crash', { g: b ? 0.3 : 0.35, wet: 0.5 }); if (!b) X.put(b, 0, 'downer', { g: 0.45 }); }
      X.pads(b, c, (0.8 + 0.6 * u) * (X.steel ? 0.55 : 1), { cut: [900 + 2600 * u, 1300 + 3600 * u], wet: 0.7 }); X.put(b, 0, 'sub', { n: c.root, d: 15, g: 0.3, a: 0.02, r: 0.15 }); [c.root + 12, c.root + 19].forEach((m, k) => X.put(b, 0, 'strings', { n: m, d: 16, g: (k ? 0.2 : 0.3) * (0.7 + 0.6 * u) * (X.steel ? 0.6 : 1), a: 0.2, r: 0.4, pan: k ? 0.25 : -0.2, wet: 0.45 })); if (b >= n / 4) X.choir(b, c, 0.2 + 0.12 * u, 0.8);
      X.tune.A[b % 8].forEach(q => { X.put(b, q.s, 'pluck', { n: q.n, g: 0.46, wet: 0.6, echo: 0.55 }); X.put(b, q.s, 'pluck', { n: q.n - 12, g: 0.2, wet: 0.5, pan: -0.3 }); if (half) { X.lead(b, q.s, q.n, q.d, 0.3 + 0.35 * v, { cut: [500 * Math.pow(9, v), 560 * Math.pow(9, v + 2 / n)], wet: 0.65, echo: 0.45 }); X.put(b, q.s, 'strings', { n: q.n, d: q.d, g: 0.2, a: 0.06, r: 0.3, wet: 0.7 }); } });
      if (X.steel) { const v2 = b / n; X.put(b, 0, 'drone', { n: X.low + (b % 8 === 3 || b % 8 === 7 ? 1 : 0), d: 16, g: 0.5 + 0.2 * v2, a: 0.08, r: 0.12 }); X.put(b, 0, 'drone', { n: X.low + 24 + (b % 8 === 3 || b % 8 === 7 ? 1 : 0), d: 16, g: 0.13 + 0.1 * v2, a: 0.2, r: 0.12, wet: 0.2 }); if (b % 2 === 0) X.put(b, 0, 'anvil', { g: 2.3, wet: 0.4, rate: b % 4 ? 0.7 : 0.62 }); else X.put(b, 8, 'anvil', { g: 1.9, wet: 0.35, rate: b % 4 === 1 ? 1 : 0.84 }); if (b % 4 === 3) { X.put(b, 12, 'clank', { g: 0.8, wet: 0.2 }); X.put(b, 14, 'clank', { g: 1, wet: 0.2, rate: 0.9 }); } for (let s = 0; s < 16; s += half ? 4 : 8) X.put(b, s, 'piston', { g: 1.1 + 0.3 * v2, wet: 0.08 }); if (b >= n / 4) for (let s = 6; s < 16; s += 8) X.put(b, s, 'clank', { g: 0.3 + 0.3 * v2, rate: 0.72, wet: 0.12 }); for (let s = 2; s < 16; s += 4) X.put(b, s, 'piston', { g: 0.28 + 0.4 * v2, rate: 0.8, wet: 0.05 }); [4, 12].forEach(s => X.put(b, s, 'rbd', { n: X.low + (b % 4 === 3 && s === 12 ? 1 : 0), g: 0.55 + 0.35 * v2, wet: 0.08 })); }   // the machine keeps working under the strings, and it sounds like more to come
      if (half) { const A = voiced(c, 69, 4); for (let s = 0; s < 16; s++) X.put(b, s, 'pluck', { n: A[[0, 1, 2, 3, 2, 1, 2, 3][s % 8]], g: 0.1 + 0.05 * v, pan: s % 2 ? 0.6 : -0.6, wet: 0.4, echo: 0.2 }); }
    },
    build(X, b, n) {   // the head of the tune over and over, the snare doubles and doubles, then a hole
      const c = X.A[[0, 0, 2, 2, 4, 4, 6, 7][b]], u = b / n, last = b === n - 1; if (b === 0) X.open(b, 0.6); if (b === n / 2) X.put(b, 0, 'riser', { g: 0.5 });
      if (!last) { X.pads(b, c, 1.1, { cut: [3000, 6000], wet: 0.6 }); X.tune.A[[0, 1, 2, 3, 4, 4, 6, 6][b]].forEach(q => X.lead(b, q.s, q.n, q.d, 0.62 + 0.3 * u, { cut: [2500 + 5000 * u, 3000 + 7000 * u], wet: 0.5, echo: 0.35 })); X.put(b, 0, 'sub', { n: c.root, d: 15, g: 0.3 * (1 - u), a: 0.02, r: 0.1 }); }
      if (b < 2) [0, 4, 8, 12].forEach(s => { X.back(b, s, 0.5 + 0.1 * b); X.kick(b, s, 0.5); }); else if (b < 6) { X.roll(b, 0, 16, b < 4 ? 2 : 1, 0.45 + 0.1 * Math.max(0, b - 4), b < 4 ? 0.45 : 0.6 + 0.1 * (b - 4)); [0, 4, 8, 12].forEach(s => X.kick(b, s, 0.6)); } else if (!last) X.roll(b, 0, 16, 0.5, 0.55, 0.95);
      else { X.put(b, 0, 'boom', { g: 0.7 }); X.tune.A[7].forEach(q => X.lead(b, q.s, q.n, q.d, 0.55, { wet: 0.9, echo: 0.5 })); X.put(b, 0, 'suck', { g: 0.6 }); [12, 14].forEach(s => { X.put(b, s, 'kick', { n: X.low, g: 0.7 }); X.put(b, s, 'snare', { g: 0.4 }); }); }
    },
    rush(X, b, n) {   // two bars from anywhere into the climax (M3-AUD-05)
      if (b === 0) { X.open(b, 0.6); X.put(b, 0, 'rush', { g: 0.5 }); X.roll(b, 0, 16, 1, 0.4, 0.65); [0, 4, 8, 12].forEach(s => X.kick(b, s, 0.7)); X.pads(b, X.A[7], 1, { cut: [1500, 5000], wet: 0.6 }); } else { X.roll(b, 0, 12, 0.5, 0.6, 0.95); X.put(b, 0, 'suck', { g: 0.6 }); X.pads(b, X.A[7], 1.2, { d: 11, cut: [5000, 9000], wet: 0.7 }); }
    },
    climax(X, b, n) {   // everything: the tune on the lead over kick and reverse bass
      const c = X.A[b % 8], last = b % 8 === 7, half = b >= 8; if (b % 8 === 0) X.open(b, b ? 1 : 1.1); if (!b) X.put(b, 0, 'downer', { g: 0.25 }); X.groove(b, c, { nobass: last ? 12 : 16 }); if (last) { X.kick(b, 14, 0.9); X.roll(b, 12, 16, 1, 0.4, 0.7); } X.back(b, 4); X.back(b, 12); X.offs(b, 1.1); X.hats(b); X.pads(b, c, half ? 0.8 : 0.55);
      X.tune.A[b % 8].forEach(q => { X.lead(b, q.s, q.n, q.d, 1); if (X.steel) X.put(b, q.s, 'lead', { n: q.n - 12, d: q.d * 0.94, g: 0.27, a: 0.003, r: 0.07, wet: 0.2 }); X.put(b, q.s, 'pluck', { n: q.n + 12, g: 0.13, wet: 0.4, echo: 0.3 }); if (half) { X.lead(b, q.s, q.n + (q.n < 79 ? 12 : 0), q.d, 0.3, { pan: 0.3, echo: 0.15 }); X.put(b, q.s, 'strings', { n: q.n, d: q.d, g: 0.24, a: 0.03, r: 0.12, wet: 0.5 }); } });
    },
    second(X, b, n) {   // the other tune; first the kick itself sings the bass, then the reverse bass comes back
      const c = X.B[b % 8], last = b % 8 === 7, half = b >= 8; if (b % 8 === 0) X.open(b, b ? 1 : 1.1); if (half) X.groove(b, c, { nobass: last ? 12 : 16 }); else [0, 4, 8, 12].forEach(s => X.long(b, s, c.root)); if (last) { X.kick(b, 14, 0.9); X.roll(b, 12, 16, 1, 0.4, 0.75); } X.back(b, 4); X.back(b, 12); X.offs(b, 1.1); X.hats(b); for (let s = 0; s < 16; s += 2) X.put(b, s, 'ride', { g: s % 4 ? 0.12 : 0.18, pan: 0.15 }); X.pads(b, c, 0.9); X.choir(b, c, 0.16, 0.7);
      X.tune.B[b % 8].forEach(q => { X.lead(b, q.s, q.n, q.d, X.steel && !half ? 0.64 : 1); if (X.steel) X.put(b, q.s, 'lead', { n: q.n - 12, d: q.d * 0.94, g: 0.27, a: 0.003, r: 0.07, wet: 0.2 }); X.put(b, q.s, 'strings', { n: q.n, d: q.d, g: 0.26, a: 0.03, r: 0.15, wet: 0.55 }); if (half) X.lead(b, q.s, q.n - under(c, q.n), q.d, 0.42, { pan: -0.35, echo: 0.15 }); });
    },
    out(X, b, n) {   // the riff once more, the drums thin out
      const last = b === n - 1; if (b === 0) X.open(b); X.groove(b, X.A[0], { root: 1, stop: last || (X.steel && b % 4 === 3) ? 12 : 16 }); if (X.steel && b % 4 === 3 && !last) X.clang(b); if (b < n - 2) { X.back(b, 4); X.back(b, 12); } X.offs(b); if (b < n / 2) X.riff[b % X.riff.length].forEach(q => X.put(b, q.s, 'screech', { n: q.n, g: X.steel ? 0.21 : 0.34, wet: 0.18, echo: q.s >= 12 ? 0.3 : 0.08 })); if (last) { X.roll(b, 8, 16, 1, 0.4, 0.9); X.put(b, 0, 'suck', { g: 0.35 }); }
    },
    stroll(X, b, n) {   // for menus and practice: a soft kick and bass, the tune on plucks, strings
      const c = X.A[b % 8], half = b >= n / 2; if (b === 0) X.open(b, 0.6); X.groove(b, c, { g: 0.62 }); X.offs(b, 0.7); if (half) X.hats(b, 0.12); X.back(b, 4, 0.45); X.back(b, 12, 0.45); X.pads(b, c, 0.75, { cut: [1500, 2200], wet: 0.55 }); if (b % 8 === 7) X.roll(b, 12, 16, 2, 0.3, 0.4);
      X.tune[half ? 'B' : 'A'][b % 8].forEach(q => { X.put(b, q.s, 'pluck', { n: q.n - (half ? 12 : 0), g: 0.42, wet: 0.45, echo: 0.45 }); if (half) X.lead(b, q.s, q.n - 12, q.d, 0.2, { cut: [900, 1300], wet: 0.6, echo: 0.3 }); });
    },
  };
  // Which parts follow each other; `again` = where the track goes on after its end; rush stands outside and is only jumped to.
  const FORMS = {
    hard: { parts: [['start', 8], ['groove', 16], ['break', 16], ['build', 8], ['climax', 16], ['second', 16], ['out', 8], ['rush', 2]], again: 'groove' },
    title: { parts: [['break', 16], ['build', 8], ['climax', 16], ['second', 16], ['out', 8], ['rush', 2]], again: 'break' },
    light: { parts: [['stroll', 16], ['rush', 2]], again: 'stroll' },
    party: { parts: [['climax', 16], ['stroll', 16], ['rush', 2]], again: 'stroll' },
  };
  // -> { bpm, bars, steps: [[voice, ...] per sixteenth], marks: { part: its first sixteenth }, again }; a voice = { i: instrument, n: note, d: length in sixteenths, g: loudness, at: sixteenths later, wet / echo: its share in the hall and the echo,
  //   cut: [Hz, Hz] a filter that moves, from: the note it slides from, blip: semitones it falls from at the start, a / r: attack and release in s, pan, rate }
  function songOf(key) {
    if (cache[key]) return cache[key]; const T = TRACKS[key]; if (!T) return null; const F = FORMS[T.form || 'hard'], steps = [], marks = {}; let bar0 = 0, before = null;
    const X = { A: T.chords.A.split(' ').map(chord), B: T.chords.B.split(' ').map(chord), tune: { A: bars(T.tune.A), B: bars(T.tune.B) }, riff: bars(T.riff || ['-:16'], 52 + (chord(T.key).pc + 8) % 12), low: chord(T.key).root, steel: !!T.steel };   // the riff sits between E3 and D#4
    X.put = (b, s, i, o) => { const w = Math.floor(s), v = Object.assign({ i, at: s - w }, o); if (X.vol) v.g *= X.vol; steps[(bar0 + b) * 16 + w].push(v); };
    X.kick = (b, s, g = 1) => { X.put(b, s, X.under ? 'kickd' : 'kick', { n: X.low, g: 0.95 * g }); if (X.under && s % 8 === 0) X.put(b, s, 'clank', { g: 0.42 * g, wet: 0.05 }); }; X.long = (b, s, n, g = 1) => X.put(b, s, 'longkick', { n, g: 0.95 * g }); X.bass = (b, s, n, g = 1) => X.put(b, s + 1.28, X.under ? 'rbd' : 'rb', { n, g: 0.7 * g });
    X.back = (b, s, g = 1) => { X.put(b, s, 'clap', { g: 0.62 * g, wet: 0.14 }); X.put(b, s, 'snare', { g: 0.4 * g }); X.put(b, s, 'hat', { g: 0.24 * g }); };
    X.offs = (b, g = 1) => { for (let s = 2; s < 16; s += 4) { X.put(b, s, 'ohat', { g: 0.42 * g }); X.put(b, s, 'hat2', { g: 0.28 * g, pan: 0.2 }); X.put(b, s, 'shaker', { g: 0.18 * g, pan: -0.3 }); } }; X.hats = (b, g = 0.2) => { for (let s = 1; s < 16; s += 2) X.put(b, s, 'hat2', { g, pan: s % 4 === 1 ? 0.3 : -0.3 }); };
    X.clang = b => { X.put(b, 12, 'clank', { g: 1, wet: 0.06 }); X.put(b, 14, 'clank', { g: 0.7, wet: 0.06, rate: 0.9 }); };
    X.open = (b, g = 1) => { X.put(b, 0, 'crash', { g: 0.4 * g, wet: 0.15 }); X.put(b, 0, 'ride', { g: 0.12 * g }); };
    X.roll = (b, from, to, step, g0, g1) => { for (let s = from; s < to; s += step) { const u = (s - from) / (to - from), g = g0 + (g1 - g0) * u; X.put(b, s, 'snare', { g: g * 0.5, rate: 1 + 0.12 * u, wet: 0.1 }); if (step >= 1) X.put(b, s, 'snap', { g: g * 0.22, rate: 1 + 0.12 * u }); } };
    X.pads = (b, c, g, o) => voiced(c, 55, 4).forEach((n, k) => X.put(b, 0, 'strings', Object.assign({ n, d: 16, g: 0.24 * g, a: 0.25, r: 0.4, pan: (k - 1.5) * 0.4, wet: 0.5 }, o))); X.choir = (b, c, g, wet) => [60, 67].forEach((lo, k) => X.put(b, 0, 'choir', { n: voiced(c, lo, 1)[0], d: 16, g, a: 0.3, r: 0.4, pan: k ? 0.4 : -0.4, wet }));
    X.lead = (b, s, n, d, g, o) => { const w = (bar0 + b) * 16 + s, tie = before && before.end === w && before.g === g && before.n !== n && d < 6 ? before.n : undefined; X.put(b, s, 'lead', Object.assign({ n, d: d * 0.94, g: 0.98 * g, a: 0.003, r: 0.07, blip: 5, from: tie, wet: 0.42, echo: 0.3 }, o)); if (!o || o.pan === undefined) before = { end: w + d, g, n }; };
    X.groove = (b, c, { root = 0, stop = 16, nobass = 16, g = 1 } = {}) => { for (let s = 0; s < Math.min(16, stop); s += 4) { X.kick(b, s, g); if (s < nobass) X.bass(b, s, root ? X.low : c.root, g); } };
    F.parts.forEach(([name, n]) => { marks[name] = bar0 * 16; for (let i = 0; i < n * 16; i++) steps.push([]); X.under = X.steel && (name === 'climax' || name === 'second'); X.vol = X.steel && name === 'break' ? 0.72 : 0; for (let b = 0; b < n; b++) PARTS[name](X, b, n); bar0 += n; });
    return (cache[key] = { bpm: T.bpm, bars: bar0, steps, marks, again: marks[F.again], end: marks.rush, form: T.form || 'hard' });
  }
  // The step after step i (M3-AUD-05). At the end of a bar the match may pull the track elsewhere: heat 2 (the end is near) = two bars of rush, then the climax for as long as it lasts; heat 0 (nobody hits anybody) = from the groove into the break;
  // lull = the break is on because of that: hits again = the build-up.
  function next(S, i, heat, lull) {
    let k = i + 1; const M = S.marks, inside = (a, b) => i >= M[a] && i < M[b]; if (k === S.steps.length) return M.climax === undefined ? S.again : M.climax; if (k === S.end) k = S.again; if (k % 16 || M.climax === undefined || S.form !== 'hard') return k;
    if (heat === 2) { if (i >= M.rush) return k; if (inside('climax', 'out')) return k === M.out ? M.climax : k; return M.rush; }
    if (heat === 0 && (k - M.groove) % 128 === 0 && inside('groove', 'break')) return M.break; if (lull && heat === 1 && inside('break', 'build') && (k - M.break) % 64 === 0) return M.build; return k;
  }
  return { songOf, next, note };
})();

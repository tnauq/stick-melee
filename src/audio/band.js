// The band (owner's sound notes, 2026-12-22): takes the score of a track (src/data/tracks.js) and decides, sixteenth by sixteenth, who plays what. Pure; src/audio/desk.js makes it sound.
// 32 bars: the tune, the tune with a second voice, the lift, everybody, the break (drums out, the strings sing the tune and swell), the drop (hard kick, the bass between the kicks), the lift again, everybody.
import { compose } from '../data/tracks.js';
const FORM = [
  { part: 'A', drums: 1, str: 0.6 }, { part: 'A', drums: 2, str: 0.7, second: 1, run: 1 }, { part: 'B', drums: 2, str: 0.95, wide: 1, brass: 1, run: 1 }, { part: 'A', drums: 2, str: 0.8, second: 1, wide: 1, run: 1, fill: 1 },
  { part: 'A', drums: 0, str: 0.95, sing: 1, build: 1 }, { part: 'A', drums: 3, str: 0.75, wide: 1, run: 1, start: 1 }, { part: 'B', drums: 3, str: 0.95, wide: 1, brass: 1, run: 1 }, { part: 'A', drums: 3, str: 0.85, second: 1, wide: 1, run: 1, fill: 1 },
];
export const BAND_BARS = FORM.length * 4;   // the riser lasts 3.6 s and the swell 2.2 s: both are played at the speed that makes them end on the drop
// Who is in the band. lead / sing (the break) / run (quick notes): instruments of samples.js; most = the loudest the drums get (3 = the hard kick)
export const STYLES = {
  hard: { lead: 'saw', sing: 'strings', run: 'gate', kick: 'kick', snare: 'clap', most: 3, pad: 'strings' },
  drive: { lead: 'saw', sing: 'strings', run: 'strings', kick: 'kick', snare: 'snare', most: 3, pad: 'strings' },
  epic: { lead: 'brass', sing: 'choir', run: 'strings', kick: 'taiko', snare: 'snare', most: 2, pad: 'strings', low: 'timp' },
  calm: { lead: 'harp', sing: 'strings', run: 'harp', kick: 'kick', snare: 'hat', most: 1, pad: 'strings' },
  play: { lead: 'organ', sing: 'bells', run: 'harp', kick: 'kick', snare: 'clap', most: 2, pad: 'strings' },
};
const LEAD = { saw: 0.55, brass: 0.46, strings: 0.36, choir: 0.5, harp: 0.36, organ: 0.32, bells: 0.32 }, GATE = 'x.xx.xx.x.xx.xx.', RUN = [0, 1, 2, 3, 2, 1, 2, 1];   // loudness of the tune by instrument; the rhythm of a trance gate; the way up and down a chord
// What starts on step i (0 .. 16 x BAND_BARS - 1) of a track: a list of { i: instrument or drum, n: MIDI note (none for drums), d: length in steps, g: loudness, at: steps later, a / r: seconds of attack and release, ... }
// heat: 0 a calm fight (light drums, no quick notes), 1 a fight, 2 the end is near: the hard drums throughout, no break
export function bandAt(key, i, heat = 1) {
  const T = compose(key), out = []; if (!T) return out; i %= BAND_BARS * 16;
  const Y = Object.assign({}, STYLES[T.style] || STYLES.drive, T.band), bar = i >> 4, s = i & 15, sec = bar >> 2, b = bar & 3; let F = FORM[sec]; if (heat === 2 && F.build) F = FORM[5];
  const part = T.parts[F.part][b], drums = heat === 2 ? Y.most : Math.min(Y.most, F.drums, heat === 0 ? 1 : 3), hit = (n, g, r = 1, at = 0) => out.push({ i: n, g, r, at }), play = (n, note, d, g, o) => out.push(Object.assign({ i: n, n: note, d, g }, o)), x = part.steps[s];
  // ---- drums
  if (drums === 3) {
    if (s % 4 === 0) hit('hardkick', 0.36, part.kickRate); if (s === 4 || s === 12) hit('clap', 0.62); if (s % 4 === 2) hit('ohat', 0.36); else if (s % 2) hit('hat', 0.16);
    if (heat === 2 && T.snare !== 0 && s % 8 === 7) hit('hat', 0.3);
  } else if (drums > 0) {
    if (x.kick) hit(Y.kick, Y.kick === 'taiko' ? 0.6 : 0.52); if (x.snare) hit(Y.snare, Y.snare === 'hat' ? 0.4 : 0.8); if (x.hat && (drums > 1 || s % 4 === 0 || Y.most === 1)) hit(x.hat === 2 ? 'ohat' : 'hat', (x.hat === 2 ? 0.36 : 0.28) * (s % 4 ? 0.75 : 1)); if (T.metal && x.snare) hit('clank', 0.22, 1 + 0.12 * (bar % 3));
  }
  if (s === 0 && b === 0 && F.drums && (drums > 1 || Y.most === 1)) hit('crash', Y.most === 1 ? 0.12 : 0.36); if (s === 0 && b === 0 && F.start && drums > 1) hit('impact', 0.5);
  if (Y.low && s === 0 && drums) play('timp', part.root + 12, 8, 0.4);
  if (F.fill && b === 3 && s >= 8 && drums) { if (Y.most > 1) hit(s < 12 ? 'tom' : 'snare', 0.22 + 0.045 * (s - 8), s < 12 ? 1.5 - 0.12 * (s - 8) : 1); }
  if (b === 3 && s === 0 && !F.build && FORM[(sec + 1) % FORM.length].part === 'B' && Y.most > 1) hit('swell', 0.2, 2.2 / (60 / T.bpm * 4));   // a cymbal rolls into the lift
  // ---- the break: a long climb into the drop
  if (F.build) { if (b === 2 && s === 0) hit('riser', 0.26, 3.6 / (60 / T.bpm * 8)); if (b === 3 && Y.most > 1) { if (s === 0) hit('swell', 0.3, 2.2 / (60 / T.bpm * 4)); hit(Y.low || Y.kick === 'taiko' ? 'taiko' : 'snare', 0.05 + 0.02 * s, 1 + s * 0.012); } if (s === 0 && Y.most > 1) play('timp', part.root + 12, 12, 0.4); if (s % 4 === 2) hit('hat', 0.06); }
  // ---- bass
  if (F.build) { if (s === 0) play('bass', part.root, 15, 0.24, { a: 0.05, r: 0.2 }); }
  else if (drums === 3) { if (s % 4 === 1) play('offbass', part.root, 2.7, 0.5, { swell: 1, r: 0.012 }); }   // it swells up to the next kick and is gone: the "reverse bass"
  else if (x.bass) play('bass', x.bass, x.bassLen, 0.28, { a: 0.004, r: 0.05 });
  // ---- strings: the chord of the bar, swelling over four bars; in the break much more
  if (s === 0) { const up = F.str * (0.75 + 0.1 * b) * (F.build ? 0.6 + 0.17 * b : 1) * (heat === 0 ? 1.15 : 1); part.chord.forEach((n, k) => play(Y.pad, n, 16, 0.17 * up, { a: F.build ? 0.5 : 0.18, r: 0.35, pan: (k - 1.5) * 0.35, wet: 0.5, cut: F.build ? [900 + 500 * b, 1900 + 1100 * b] : null })); if (F.str > 0.9) play('strings', part.root + 24, 16, 0.15 * up, { a: 0.25, r: 0.35, wet: 0.4 }); }
  // ---- quick notes: a trance gate on the chord, or players running up and down it
  if (F.run && heat > 0 && !F.build) { if (Y.run === 'gate') { if (GATE[s] === 'x') part.chord.slice(0, 3).forEach((n, k) => play('saw', n, 0.7, 0.13 * (s % 4 ? 0.8 : 1), { a: 0.004, r: 0.04, pan: (k - 1) * 0.6, wet: 0.2, duck: 1 })); } else if (Y.run === 'strings' || s % 2 === 0) { const c = part.chord, n = c[RUN[(s >> (Y.run === 'strings' ? 0 : 1)) % 8] % c.length] + (Y.run === 'strings' ? 0 : 12); play(Y.run, n, 0.55, Y.run === 'strings' ? (s % 4 ? 0.13 : 0.2) : 0.16, { a: 0.006, r: 0.07, pan: s % 2 ? 0.45 : -0.45, wet: 0.3, duck: 1 }); } }
  // ---- the tune
  if (x.lead) {
    const [n, len, below] = x.lead, L = F.build ? Y.sing : Y.lead, g = LEAD[L] || 0.4, o = { a: L === 'strings' || L === 'choir' ? 0.09 : L === 'brass' ? 0.035 : 0.008, r: L === 'strings' || L === 'choir' ? 0.3 : 0.09, wet: F.build ? 0.6 : 0.28, echo: L === 'saw' || L === 'harp' || L === 'bells' ? 0.22 : 0, vib: len > 5 ? 1 : 0 };
    play(L, n, len, g * (F.build ? 0.62 + 0.12 * b : 1), o); if (F.wide && L !== 'harp') { play('strings', n, len, 0.24, { a: 0.05, r: 0.2, wet: 0.45 }); play(L, below, len, g * 0.45, Object.assign({}, o, { pan: -0.3, echo: 0 })); } if (F.build) play('strings', n - 12, len, 0.13 + 0.035 * b, { a: 0.12, r: 0.3, wet: 0.5 });
    if (drums === 3 && L === 'saw' && n < 80) play(L, n + 12, len, g * 0.3, Object.assign({}, o, { pan: 0.3 }));
  }
  // ---- a second voice in long notes, and horns under the lift
  if (F.second && x.second) play(Y.most === 1 ? 'strings' : 'brass', x.second, 8, Y.most === 1 ? 0.22 : 0.17, { a: 0.09, r: 0.2, pan: 0.35, wet: 0.45 });
  if (F.brass && s === 0) [part.root + 24, part.root + 31].forEach((n, k) => play('brass', n, 7, 0.13, { a: 0.12, r: 0.25, pan: k ? 0.4 : -0.4, wet: 0.4, cut: [500, 2600] }));
  return out;
}

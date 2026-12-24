// How a tune is written down (tools/music/songs): 'note/length/how' words, notes as MIDI numbers (or scale steps, if the song says so), lengths in sixteenths, './4' = a rest of four. One string is one bar (sixteen of them, or whatever the song says: twelve for a rocking 12/8).
'use strict';
const { rng, clamp } = require('./dsp.js');
const tune = text => { let s = 0; const N = []; text.trim().split(/\s+/).forEach(w => { const [n, l, how] = w.split('/'); if (n !== '.') N.push({ s, l: +l, n: +n, how: how || '' }); s += +l; }); return N; }, long = text => text.trim().split(/\s+/).reduce((a, w) => a + +w.split('/')[1], 0);
function check(tunes, steps = 16) { for (const [k, L] of Object.entries(tunes)) L.forEach((l, i) => { if (long(l) !== steps) throw new Error(`${k}[${i}] is ${long(l)} sixteenths long`); }); return tunes; }
// bars of a tune as a line for one player: what a person does to it is in here (a little early or late, stronger at the start of a bar, a breath before a rest). It starts 0.1 s in: play it at(bar, 0) - 0.1
const lineOf = (S16, steps = 16) => (L, tr = 0, v = 0.8, seed = 1, o = {}) => { const R = rng(seed * 7 + 3), A = tune(L.join(' ')); return A.map((q, i) => ({ t: q.s * S16 + 0.1 + (R() - 0.5) * (o.loose === undefined ? 0.012 : o.loose) + (o.late || 0), d: q.l * S16 * (A[i + 1] && A[i + 1].s > q.s + q.l ? 0.9 : o.legato || 0.97), n: q.n + tr, v: clamp(v * (q.s % steps === 0 ? 1.1 : q.l >= 6 ? 1 : 0.86) + (R() - 0.5) * 0.08, 0.1, 1), how: q.how })); };
const timeOf = (S16, steps = 16) => (bar, step = 0) => (bar * steps + step) * S16;
module.exports = { tune, long, check, lineOf, timeOf };

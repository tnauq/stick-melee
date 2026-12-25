// Rollback (M4-NET-01, M4-NET-02, M5-NET-02): two to four games far apart play the same match from button presses alone. Pure: no DOM, no clock, no game state.
// Each one goes on at once and guesses what the others press: what was held stays held. When the real presses arrive and a guess was wrong, the match goes back to that
// update and plays the few updates since then once more. An input = `size` bytes (src/sim/tape.js); updates are counted from 0; everybody tells everybody his own presses.
// The world it moves: { me: the seat played here, seats: how many there are (2 when it says nothing), size, blank (nothing pressed), leave (what a seat presses that has been given up: a CPU takes it), next(bytes) (the guess that follows),
//   fit(bytes) (whatever arrives, made valid), save(i), load(i, update) (a state in slot i), step([the bytes of every seat], update, again), confirm(update) (it is final now: nothing can change it any more), now() (milliseconds) }
export const DUEL = { back: 8, delay: 2, slots: 16, head: 32, lend: 60 };   // at most 8 updates on a guess; the own presses count 2 updates later, so that most of them arrive in time; lend = how many of somebody's last presses are passed round when he is gone
export function newDuel(W, { delay = DUEL.delay, back = DUEL.back, round = 0 } = {}) {
  const N = 256, at = k => k & (N - 1), list = () => Array.from({ length: N }, () => W.blank), own = list(), same = (a, b) => { for (let i = 0; i < W.size; i++) if (a[i] !== b[i]) return false; return true; };
  const S = { undone: 0, deepest: 0, again: 0, last: 0, waits: 0, ping: 0, lost: 0 };   // how often it went back, how far at most, updates played again, how far the last time; updates it had to wait; the slowest line: milliseconds there and back; the worst one: the part of its packets that never came
  // One of the others: his presses and what was used in their place, how far they go, how far ours have arrived there, the guess, the clocks; still = nothing is taken from him any more; end = from this update on his seat belongs to a CPU
  const far = Array.from({ length: W.seats || 2 }, (_, i) => (i === W.me ? null : { list: list(), used: list(), got: -1, acked: -1, guess: W.blank, lead: null, farLead: 0, stamp: 0, stampAt: 0, number: 0, top: -1, ping: 0, lost: 0, still: false, end: Infinity })), all = far.filter(Boolean), first = far.findIndex(Boolean);
  let f = 0, given = delay - 1, sure = -1, wrong = Infinity;
  const here = () => { let a = Infinity; for (const q of all) if (q.end === Infinity && q.got < a) a = q.got; return a; }, live = () => all.filter(q => !q.still);   // up to which update everybody's presses are here; who still takes part
  const run = (k, again) => { W.step(far.map(q => { if (!q) return own[at(k)]; const b = k >= q.end ? W.leave : k <= q.got ? q.list[at(k)] : q.guess; q.used[at(k)] = b; return b; }), k, again); };
  const settle = () => { while (sure < Math.min(here(), f - 1)) W.confirm(++sure); };
  function mend() {   // back to the first wrong guess and on again
    if (wrong < f) { const w = wrong; wrong = Infinity; W.load(w % DUEL.slots, w); S.undone++; S.last = f - w; S.deepest = Math.max(S.deepest, f - w); S.again += f - w; for (let k = w; k < f; k++) { if (k > w) W.save(k % DUEL.slots); run(k, true); } }
    wrong = Infinity; settle();
  }
  function put(q, b) { const k = ++q.got; q.list[at(k)] = b; q.guess = W.next(b); if (k < f && !same(q.used[at(k)], b)) wrong = Math.min(wrong, k); }   // his presses of the next update have come
  const lead = () => live().reduce((a, q) => (q.lead === null ? a : Math.max(a, (q.lead - q.farLead) / 2)), -Infinity);
  return {
    stats: S, mend, get update() { return f; }, get sure() { return sure; }, get got() { return here(); }, get given() { return given; }, seat: i => far[i],
    tick(press) {   // one update is due; press() = what this side presses now, asked only when the update takes place; false = it waits for somebody
      mend(); if (f - here() > back) { S.waits++; return false; }
      while (given < f + delay) own[at(++given)] = press();
      W.save(f % DUEL.slots); run(f, false); f++; settle(); return true;
    },
    pace() { const d = lead(); return d > -Infinity ? 1 + Math.max(0, Math.min(0.1, (d - 0.5) * 0.02)) : 1; },   // how much longer than usual an update should last: whoever is ahead of the slowest one slows down, by a tenth at most
    get ahead() { const d = lead(); return d > -Infinity ? d : 0; },
    packet(to = first) {   // everything that one has not acknowledged yet, so that a lost packet costs nothing; null = he is out
      const q = far[to]; if (q.still) return null; const from = q.acked + 1, n = Math.min(given - q.acked, 120), B = new Uint8Array(DUEL.head + n * W.size), V = new DataView(B.buffer), t = W.now();
      V.setUint8(0, 1); V.setUint8(1, round & 255); V.setUint32(2, from); V.setUint8(6, n); V.setInt32(7, q.got); V.setUint32(11, f); V.setInt16(15, Math.max(-2000, Math.min(2000, Math.round((q.lead || 0) * 16)))); V.setUint32(17, t >>> 0); V.setUint32(21, q.stamp); V.setUint16(25, q.stamp ? Math.min(65535, Math.max(0, t - q.stampAt)) : 65535); V.setUint32(27, ++q.number);
      for (let i = 0; i < n; i++) B.set(own[at(from + i)], DUEL.head + i * W.size); return B;
    },
    take(B, who = first) {   // a packet of one of the others; false = not one of this match
      const q = far[who], V = new DataView(B.buffer, B.byteOffset, B.byteLength); if (!q || q.still || B.length < DUEL.head || V.getUint8(0) !== 1 || V.getUint8(1) !== (round & 255) || B.length !== DUEL.head + V.getUint8(6) * W.size) return false;
      const from = V.getUint32(2), n = V.getUint8(6), ack = V.getInt32(7), t = W.now(), hold = V.getUint16(25); if (ack > q.acked && ack <= given) q.acked = ack;
      for (let i = 0; i < n; i++) if (from + i === q.got + 1 && from + i <= f + 100) put(q, W.fit(B.slice(DUEL.head + i * W.size, DUEL.head + (i + 1) * W.size)));
      const seq = V.getUint32(27); if (seq > q.top) { for (let s = q.top < 0 ? seq : Math.max(q.top + 1, seq - 60); s <= seq; s++) q.lost += ((s === seq ? 0 : 1) - q.lost) / 200; q.top = seq; } else q.lost = Math.max(0, q.lost - 1 / 200);
      const d = f - V.getUint32(11); q.lead = q.lead === null ? d : q.lead + (d - q.lead) / 40; q.farLead = V.getInt16(15) / 16;
      if (hold < 65535) { const p = Math.max(0, ((t - V.getUint32(21)) >>> 0) - hold); if (p < 5000) q.ping = q.ping ? q.ping + (p - q.ping) / 20 : p; } q.stamp = V.getUint32(17); q.stampAt = t; S.ping = S.lost = 0; for (const o of all) if (!o.still) { S.ping = Math.max(S.ping, o.ping); S.lost = Math.max(S.lost, o.lost); } return true;
    },
    // M5-NET-02: one of them is gone. Some may have got more of his last presses than others: all of them are put together, and everybody gives his seat to the CPU after the same update.
    had(who) {   // what is here of his presses: the last ones, up to update k; end = that is settled already. From now on nothing more is taken from him
      const q = far[who]; q.still = true; const k = q.end < Infinity ? q.end - 1 : q.got, n = Math.min(DUEL.lend, k + 1), B = new Uint8Array(n * W.size); for (let i = 0; i < n; i++) B.set(q.list[at(k - n + 1 + i)], i * W.size); return { k, B, end: q.end < Infinity };
    },
    leave(who, k, B = new Uint8Array(0)) {   // his presses count up to update k; B = the last ones up to there, for whoever has not got them all; false = that does not fit together
      const q = far[who], n = B.length / W.size, from = k - n + 1; q.still = true; if (q.end < Infinity) return q.end === k + 1; if (k < sure || (q.got < k && from > q.got + 1)) return false;
      while (q.got < k) { const i = q.got + 1 - from; put(q, W.fit(B.slice(i * W.size, (i + 1) * W.size))); } q.end = k + 1; if (q.end < f) wrong = Math.min(wrong, q.end); return true;
    },
  };
}

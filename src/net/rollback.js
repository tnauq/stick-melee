// Rollback (M4-NET-01, M4-NET-02): two games far apart play the same match from button presses alone. Pure: no DOM, no clock, no game state.
// Each side goes on at once and guesses what the other one presses: what was held stays held. When the real presses arrive and the guess was wrong, the match goes back to that
// update and plays the few updates since then once more. An input = `size` bytes (src/sim/tape.js); updates are counted from 0; `far` = the other side.
// The world it moves: { me: 0 or 1, size, blank (nothing pressed), next(bytes) (the guess that follows), fit(bytes) (whatever arrives, made valid), save(i), load(i, update) (a state in slot i),
//   step([bytes of player 0, bytes of player 1], update, again), confirm(update) (it is final now: nothing can change it any more), now() (milliseconds) }
export const DUEL = { back: 8, delay: 2, slots: 16, head: 32 };   // at most 8 updates on a guess; the own presses count 2 updates later, so that most of them arrive in time
export function newDuel(W, { delay = DUEL.delay, back = DUEL.back, round = 0 } = {}) {
  const N = 256, at = k => k & (N - 1), list = () => Array.from({ length: N }, () => W.blank), own = list(), far = list(), used = list(), same = (a, b) => { for (let i = 0; i < W.size; i++) if (a[i] !== b[i]) return false; return true; };
  const S = { undone: 0, deepest: 0, again: 0, last: 0, waits: 0, ping: 0, lost: 0 };   // how often it went back, how far at most, updates played again, how far the last time; updates it had to wait; milliseconds there and back; the part of the packets that never came
  let f = 0, given = delay - 1, got = -1, acked = -1, sure = -1, wrong = Infinity, lead = null, farLead = 0, guessed = W.blank, stamp = 0, stampAt = 0, number = 0, top = -1;
  const run = (k, again) => { const r = k <= got ? far[at(k)] : guessed, m = own[at(k)]; used[at(k)] = r; W.step(W.me ? [r, m] : [m, r], k, again); };
  const settle = () => { while (sure < Math.min(got, f - 1)) W.confirm(++sure); };
  function mend() {   // back to the first wrong guess and on again
    if (wrong < f) { const w = wrong; wrong = Infinity; W.load(w % DUEL.slots, w); S.undone++; S.last = f - w; S.deepest = Math.max(S.deepest, f - w); S.again += f - w; for (let k = w; k < f; k++) { if (k > w) W.save(k % DUEL.slots); run(k, true); } }
    wrong = Infinity; settle();
  }
  return {
    stats: S, mend, get update() { return f; }, get sure() { return sure; }, get got() { return got; }, get acked() { return acked; }, get given() { return given; },
    tick(press) {   // one update is due; press() = what this side presses now, asked only when the update takes place; false = it waits for the other side
      mend(); if (f - got > back) { S.waits++; return false; }
      while (given < f + delay) own[at(++given)] = press();
      W.save(f % DUEL.slots); run(f, false); f++; settle(); return true;
    },
    pace() { const d = lead === null ? 0 : (lead - farLead) / 2; return 1 + Math.max(0, Math.min(0.1, (d - 0.5) * 0.02)); },   // how much longer than usual an update should last: the one who is ahead slows down, by a tenth at most
    get ahead() { return lead === null ? 0 : (lead - farLead) / 2; },
    packet() {   // everything the other side has not acknowledged yet, so that a lost packet costs nothing
      const from = acked + 1, n = Math.min(given - acked, 120), B = new Uint8Array(DUEL.head + n * W.size), V = new DataView(B.buffer), t = W.now();
      V.setUint8(0, 1); V.setUint8(1, round & 255); V.setUint32(2, from); V.setUint8(6, n); V.setInt32(7, got); V.setUint32(11, f); V.setInt16(15, Math.max(-2000, Math.min(2000, Math.round((lead || 0) * 16)))); V.setUint32(17, t >>> 0); V.setUint32(21, stamp); V.setUint16(25, stamp ? Math.min(65535, Math.max(0, t - stampAt)) : 65535); V.setUint32(27, ++number);
      for (let i = 0; i < n; i++) B.set(own[at(from + i)], DUEL.head + i * W.size); return B;
    },
    take(B) {   // a packet of the other side; false = not one of this match
      const V = new DataView(B.buffer, B.byteOffset, B.byteLength); if (B.length < DUEL.head || V.getUint8(0) !== 1 || V.getUint8(1) !== (round & 255) || B.length !== DUEL.head + V.getUint8(6) * W.size) return false;
      const from = V.getUint32(2), n = V.getUint8(6), ack = V.getInt32(7), t = W.now(), hold = V.getUint16(25); if (ack > acked && ack <= given) acked = ack;
      for (let i = 0; i < n; i++) {
        const k = from + i; if (k !== got + 1 || k > f + 100) continue; const b = W.fit(B.slice(DUEL.head + i * W.size, DUEL.head + (i + 1) * W.size)); far[at(k)] = b; got = k; guessed = W.next(b);
        if (k < f && !same(used[at(k)], b)) wrong = Math.min(wrong, k);
      }
      const seq = V.getUint32(27); if (seq > top) { for (let q = top < 0 ? seq : Math.max(top + 1, seq - 60); q <= seq; q++) S.lost += ((q === seq ? 0 : 1) - S.lost) / 200; top = seq; } else S.lost = Math.max(0, S.lost - 1 / 200);
      const d = f - V.getUint32(11); lead = lead === null ? d : lead + (d - lead) / 40; farLead = V.getInt16(15) / 16;
      if (hold < 65535) { const p = Math.max(0, ((t - V.getUint32(21)) >>> 0) - hold); if (p < 5000) S.ping = S.ping ? S.ping + (p - S.ping) / 20 : p; } stamp = V.getUint32(17); stampAt = t; return true;
    },
  };
}

import { Math } from '../sim/exact.js';
import { tapes } from '../sim/tape.js';
// The training partner repeats what he was shown (ROADMAP M3-REP-04). Up to three takes of ten seconds: while he is shown something the controls move him and the player's own fighter stands still.
// Plain state, no DOM: index.html keeps it (`copycat`), takes the snapshots and gives the presses to the fighter.
export const TAKES = 3, TAKE_LEN = 600, TAKE_REST = 40;   // updates: the longest take; the pause between two rounds
export const newCopycat = dice => ({ takes: Array(TAKES).fill(null), next: 0, play: 0, fresh: true, rec: null, run: null, dice: dice >>> 0 });   // play: 0 = nothing, 1 to 3 = that take again and again, 4 = any of them; fresh: every round begins where the take began
const quiet = b => b.every((v, i) => (i === 2 ? (v & ~16) === 0 : v === tapes.still[i]));   // nothing is pressed (16 = the stick is one of a pad or the touch stick)
export function takeStart(C) { C.rec = { B: [], n: 0, snap: null }; C.run = null; }
export function takeAdd(C, input) {   // one update of a take; it begins with the first press. true = it is full
  const R = C.rec, b = tapes.pack(input); if (!R.n && quiet(b)) return false; R.B.push(...b); return ++R.n >= TAKE_LEN;
}
export function takeEnd(C, more) {   // keeps it (without the still end) and goes on with it in a loop; more = what index.html wants to remember of the beginning. false = nothing was shown
  const R = C.rec; C.rec = null; while (R.n && quiet(R.B.slice(R.n * tapes.size - tapes.size, R.n * tapes.size))) R.n--; if (!R.n) return false;
  const i = C.next; C.takes[i] = Object.assign({ B: R.B.slice(0, R.n * tapes.size), n: R.n, snap: R.snap }, more); C.next = (i + 1) % TAKES; C.play = i + 1; C.run = null; return true;
}
export const takesShown = C => C.takes.map((T, i) => (T ? i + 1 : 0)).filter(Boolean);
export function takeModes(C) { const L = takesShown(C); return [0, ...L, ...(L.length > 1 ? [TAKES + 1] : [])]; }   // what "He repeats" can be set to
export function roundStart(C, side) {   // the next round: which take, and whether he does it the other way round because the two have changed sides since
  const L = takesShown(C); C.dice = (Math.imul(C.dice, 1103515245) + 12345) >>> 0; const i = (C.play > TAKES ? L[(C.dice >>> 16) % L.length] : C.play) - 1, T = C.takes[i]; C.run = { i, t: 0, turned: !C.fresh && side !== 0 && side !== T.side, count: (C.run ? C.run.count : 0) + 1 }; return T;
}
export const roundOver = C => !C.run || C.run.t >= C.takes[C.run.i].n + TAKE_REST;
export function roundInput(C) {   // his presses in this update; null = he rests
  const R = C.run, T = C.takes[R.i], t = R.t++; if (t >= T.n) return null; const I = tapes.unpack(T.B, t * tapes.size); if (!R.turned) return I;
  const flip = v => (v ? { x: -v.x + 0, y: v.y } : v); return Object.assign(I, { stickX: -I.stickX + 0, move: -I.move + 0, sideEdge: -I.sideEdge + 0, sdi: flip(I.sdi), cstick: flip(I.cstick), cstickHeld: flip(I.cstickHeld) });
}

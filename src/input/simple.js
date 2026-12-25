// Simple controls (ROADMAP M5-A11Y-01), for whoever is new or young: the stick walks, one button hits, and the way back to the stage is found for you.
//   The button takes the blow that reaches the nearest opponent from where you stand: up at somebody above, a kick behind you, a grab against a shield. Beside the stage, once you are falling, a CPU of level 9 steers you
//   back as it would steer itself (cpuAdvice, src/sim/brain.js), with whatever your fighter has for that. Hurt and without a hand on the stick you hold out as well as one can; whoever only hangs at an edge climbs up after a while.
// All of it happens between the hands and the match: what comes out is a press like any other. So the simulation knows nothing of it, and a replay needs nothing for it. Never online, never with the Competitive rules.
import { STICK } from '../data/thresholds.js';
import { presetOf } from '../sim/rules.js';
import { tapes } from '../sim/tape.js';
import { cpuBlankInput, foesOf, gameMode, lineup, platforms, rules, settings } from '../sim/world.js';
import { cpuAdvice, overVoid } from '../sim/brain.js';
import { cinema, cupNow, net } from '../ui/now.js';

const SIMPLE_HANG = 50, SIMPLE_DEEP = 24, SIMPLE_NEAR = 62;   // updates at an edge before he climbs; how far above the stage's top he may be before pulling away from it no longer counts; how near a shield is close enough to grab
const helper = [0, 1, 2, 3].map(() => ({ way: {}, hit: {}, back: false, hang: 0 }));   // what the helper of every player remembers from one update to the next
export function simpleSeat(id) { return gameMode === 'versus' && !cupNow ? [1, 2, 3, 4].filter(n => settings['p' + n])[id] || id + 1 : id + 1; }   // which of the four places a player of this match has in the settings
export function simpleOn(id) { return settings['simple' + simpleSeat(id)] === true && !net.live && !cinema.on && !(gameMode === 'versus' && presetOf(rules) === 'competitive'); }   // (exact name)
export function simpleHands(p) {   // (exact name) after the hands have been read: p.input as it is meant
  const I = p.input, H = helper[p.id], still = Math.hypot(I.stickX, I.stickY) < STICK.tilt, L = foesOf(p), t = L.length ? L.reduce((a, b) => (Math.hypot(b.x - p.x, b.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? b : a)) : null, m = platforms[0]; let out = null;
  I.attackHeld = I.instantA = false;   // nothing has to be held to hit hard
  if (p.stocks <= 0 || p.action || p.onGround || p.ledge || p.hitstun > 0) H.back = false;
  if (p.ledge && !p.action && still && !I.jumpPressed && !I.attackPressed) { if (++H.hang > SIMPLE_HANG) { const d = p.x < m.x + m.w / 2 ? 1 : -1; Object.assign(I, { stickX: d, move: d }); } } else H.hang = 0;
  if (t && p.stocks > 0 && !p.hitstop && !(p.hitstun > 0) && !p.action && overVoid(p)) {   // beside the stage. Pulled away from it he may go out after somebody, as long as he is high enough to come back
    const home = p.x < m.x + m.w / 2 ? 1 : -1, away = I.stickX * home < -STICK.tilt && p.y + 40 < m.y - SIMPLE_DEEP; if (!H.back && !away && (p.vy > 0 || p.helpless) && p.y + 40 > m.y - 190) H.back = true; if (away) H.back = false;
    if (H.back) { const A = cpuAdvice(p, t, H.way, false); if (A) { out = A; if (I.shieldPressed && !p.helpless) out = null; } }
  } else if (t && p.diPending && still) { const A = cpuAdvice(p, t, H.way, false); if (A) Object.assign(I, { stickX: A.stickX, stickY: A.stickY, move: A.move, up: A.up, down: A.down }); }
  if (!out && t && I.attackPressed && !p.action && !(p.hitstun > 0) && !p.shielding) {
    const dx = t.x - p.x, dir = Math.sign(dx) || p.facing; if (p.onGround && t.shielding && Math.abs(dx) < SIMPLE_NEAR && Math.abs(t.y - p.y) < 40 && p.facing === dir) { out = Object.assign(I, { attackPressed: false, grabPressed: true }); }
    else { const A = cpuAdvice(p, t, H.hit, true); if (A) out = Object.assign(cpuBlankInput(), I, { stickX: A.stickX, stickY: A.stickY, move: A.move, dash: A.dash, up: A.up, down: A.down, cstick: A.cstick, attackPressed: A.attackPressed, specialPressed: A.specialPressed, smashFlick: false }); }
  }
  if (out && out !== I) p.input = Object.assign({}, I, out); p.input = tapes.unpack(Uint8Array.from(tapes.pack(p.input)));   // in the steps a replay knows
}

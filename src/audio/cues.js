// Which samples one event of the game sets off (owner's sound notes, 2026-12-22: layers, depth, texture). Pure: the same event and dice give the same list.
// A cue: { s: sample, g: loudness, r: playing speed (= pitch), at: seconds later }
import { voiceOf } from '../data/voices.js';
const BODY = {   // what a blow's body is made of (voices.js `hit`): two takes each, its loudness, its share of the low end
  punch: { s: ['punch1', 'punch2'], g: 0.72, low: 1 }, slab: { s: ['slab1', 'slab2'], g: 0.85, low: 1.25 }, snap: { s: ['snap1', 'snap2'], g: 0.62, low: 0.75 },
  zap: { s: ['zap1', 'zap2'], g: 0.6, low: 0.8 }, blade: { s: ['blade1', 'blade2'], g: 0.62, low: 0.8 }, soft: { s: ['soft1', 'soft2'], g: 0.8, low: 0.7 },
};
const TOUCH = { slab: ['thud1', 0.3, 0.75], zap: ['zap2', 0.07, 1.7], blade: ['ringair', 0.1, 1.05], snap: ['tick', 0.08, 1.5] };   // what a jump gets on top, by the way the fighter hits
const pow = (v, p) => Math.pow(v, p);
export const CUES = {
  // single sounds stacked like the drums of the music: contact and body always; from a middling hit on a kick drum with a bass under it and a crack of claps; a heavy one adds the snare and the cut-off tail of a room. The low end grows with the damage
  hit: (R, dmg, special, kind) => {
    const j = Math.min(1, Math.max(0, dmg) / 20), v = 1 + (R() - 0.5) * 0.09, B = BODY[kind] || BODY.punch, L = [{ s: R() < 0.5 ? 'click1' : 'click2', g: 0.36 + 0.26 * j, r: (1.25 - 0.4 * j) * v }, { s: B.s[R() < 0.5 ? 0 : 1], g: B.g * (0.55 + 0.65 * j), r: (1.16 - 0.34 * j) * v }];
    if (j >= 0.2) L.push({ s: j < 0.42 ? 'low1' : j < 0.72 ? 'low2' : 'low3', g: B.low * (0.22 + 0.34 * j), r: 1 + (R() - 0.5) * 0.06 });
    if (j >= 0.42) L.push({ s: 'kick33', g: B.low * (0.12 + 0.36 * j), r: 1.25 - 0.3 * j }, { s: 'snap', g: 0.2 + 0.34 * j, r: 1.1 - 0.2 * j });
    if (j >= 0.6) L.push({ s: 'snare', g: 0.14 + 0.34 * j, r: 1.02 - 0.16 * j }, { s: 'gate', g: 0.12 + 0.42 * j, r: 1.1 - 0.2 * j });
    if (special) L.push({ s: 'spark', g: 0.14 + 0.16 * j, r: 1.1 - 0.2 * j });
    return L;
  },
  swing: (R, f, heavy, kind) => { const v = voiceOf(f), r = pow(v.swing / 1500, 0.45) * (0.95 + R() * 0.1), L = [{ s: heavy ? 'whoosh2' : 'whoosh1', g: heavy ? 0.4 : 0.24, r }]; if (kind === 'blade') L.push({ s: 'ringair', g: heavy ? 0.15 : 0.08, r: heavy ? 0.85 : 1.1 }); else if (kind === 'zap') L.push({ s: 'zap2', g: heavy ? 0.09 : 0.05, r: 1.6 }); return L; },
  jump: (R, f, again) => { const v = voiceOf(f), k = again ? 1.25 : 1, T = TOUCH[v.hit], round = v.wave === 'sine', L = [{ s: round ? 'bubble' : 'rise', g: v.wave === 'square' || v.wave === 'sawtooth' ? 0.17 : 0.2, r: v.jump[0] * k / (round ? 420 : 400) }, { s: 'whoosh1', g: again ? 0.14 : 0.08, r: pow(v.swing / 1500, 0.3) * k }]; if (T) L.push({ s: T[0], g: T[1], r: T[2] * k }); return L; },
  land: (R, f) => { const h = voiceOf(f).land; return [{ s: h < 200 ? 'thud2' : 'thud1', g: h < 200 ? 0.5 : 0.3, r: pow(h / (h < 200 ? 170 : 340), 0.5) * (0.97 + R() * 0.06) }]; },
  block: R => [{ s: 'tok', g: 0.5, r: 0.96 + R() * 0.1 }, { s: 'click2', g: 0.16, r: 0.9 }],
  shieldBreak: () => [{ s: 'shatter', g: 0.8, r: 1 }, { s: 'low3', g: 0.7, r: 0.9 }],
  grab: R => [{ s: 'grip', g: 0.45, r: 0.95 + R() * 0.1 }],
  throw: () => [{ s: 'whoosh2', g: 0.34, r: 1.2 }, { s: 'thud1', g: 0.4, r: 0.9, at: 0.05 }],
  twinkle: () => [{ s: 'sparkle', g: 0.26, r: 1 }],
  lcancel: () => [{ s: 'tick', g: 0.15, r: 1 }],
  tech: () => [{ s: 'ping', g: 0.34, r: 1 }, { s: 'thud1', g: 0.25, r: 1.2 }],
  ko: (R, f) => { const L = [{ s: 'blast', g: 0.95, r: 1 }, { s: 'boomlow', g: 1, r: 1 }, { s: 'crack', g: 0.6, r: 0.7 }, { s: 'crash', g: 0.3, r: 0.9, at: 0.02 }]; if (f) L.push({ s: 'cry', g: 0.4, r: voiceOf(f).yell / 640, at: 0.05 }); return L; },
  boom: () => [{ s: 'blast', g: 0.75, r: 1.15 }, { s: 'boomlow', g: 0.8, r: 1.2 }, { s: 'crack', g: 0.5, r: 0.85 }, { s: 'gate', g: 0.4, r: 0.8 }],
  heal: () => [{ s: 'heal', g: 0.32, r: 1 }],
  star: () => [{ s: 'star', g: 0.36, r: 1 }],
  horn: () => [{ s: 'horn', g: 0.42, r: 1 }],
  menu: () => [{ s: 'uitick', g: 0.3, r: 1 }],
  yes: () => [{ s: 'uiyes', g: 0.3, r: 1 }, { s: 'low2', g: 0.35, r: 1.2 }],
  no: () => [{ s: 'uino', g: 0.25, r: 1 }],
  call: (R, n) => (n > 1 ? [{ s: 'orchmaj', g: 0.3 + 0.05 * Math.min(6, n), r: pow(2, (Math.min(6, n) * 2 - 7) / 12), at: 0.12 }, { s: 'crash', g: 0.2, r: 1.1, at: 0.12 }] : [{ s: 'gate', g: 0.35, r: 0.8, at: 0.12 }, { s: 'uiyes', g: 0.3, r: 0.84, at: 0.12 }]),   // the announcer's word on a KO: a run climbs by whole tones
  count: (R, go) => (go ? [{ s: 'orch', g: 0.6, r: 1.189 }, { s: 'crash', g: 0.34, r: 1 }, { s: 'low3', g: 0.8, r: 1 }, { s: 'gate', g: 0.4, r: 1 }] : [{ s: 'taiko', g: 0.75, r: 1 }, { s: 'timp', g: 0.45, r: 1.122 }]),
};
export function cuesFor(name, args, dice) { const C = CUES[name]; return C ? C(dice, ...args) : []; }

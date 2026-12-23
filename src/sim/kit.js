// Fighter kits (ROADMAP M2-ENG-02). A kit is one entry of FIGHTERS: the fighter's stats plus only what differs from the shared
// tables (attacks, HITBOXES, THROWS, ACTIONS), merged live by atkData / throwData / actionData. Format: DEV_RULES.md "Fighter kits".
// Pure functions: s = the kit (p.s), type = a key of attacks, frame = p.attackFrame (1 = the update of the press).
import { Math } from './exact.js';

export function kitMove(s, type) { return (s && s.moves && s.moves[type]) || null; }
export function haveMove(p, type) { for (const e of p.overs || []) { const q = overSet(e); if (q.whole && q.whole[type]) return q.whole[type]; } return kitMove(p.s, type); }   // the same with a swallowed move (`whole`) in its place (M2-FTR-MIMIC)
// The move's hitbox circles: the kit's own list, else the shared one (which hangs on attacks[type]).
export function kitBoxes(s, type, base) { const m = kitMove(s, type); return (m && m.hitboxes) || (base && base.hitboxes) || []; }
// The move p is doing, as its kit has it: the entry, then the variant picked at the press (an angled smash, a combo stage, a counter's
// strike: `variants: { up: {...}, hit: {...} }`, p.variant = its key), then what temporary overrides put on top. null = the shared move as it is.
// Named override sets: an entry of p.overs may be { id, use: '<name>', t } and read its moves / stats / mul from here, so snapshots stay small (held tools, the cups).
export const OVERRIDES = {};
const overSet = q => (q.use && OVERRIDES[q.use]) || q;
export function ownMove(p) {
  const t = p.attackType, m = kitMove(p.s, t), v = m && p.variant && m.variants ? m.variants[p.variant] : null; let o = null;
  if (p.overs) for (const e of p.overs) { const q = overSet(e), w = q.whole && q.whole[t], theirs = w && w.variants && w.variants[p.variant]; if (w && (theirs || !v)) return theirs ? Object.assign({}, w, w.variants[p.variant]) : w;   // whole = a move of somebody else, nothing of the own one left (M2-FTR-MIMIC); a variant that only the own one has is still the own one (he is swallowing when he gets it)
    if (q.moves && q.moves[t]) o = Object.assign(o || {}, q.moves[t]); }
  return v || o ? Object.assign({}, m, v, o) : m;
}
// Temporary overrides (M2-ENG-05): p.overs = [{ id, t, until, moves: { <type>: {...} }, stats: {...}, mul: {...} }]. stats replaces a stat, mul multiplies it;
// t = updates left (0 = no limit), until 'hit' = ends when p is hit; a lost stock ends all of them. Plain data, so snapshots carry it.
export function kitStats(s, overs) {
  if (!overs || !overs.some(e => { const q = overSet(e); return q.stats || q.mul; })) return s;
  const out = Object.assign({}, s); for (const e of overs) { const q = overSet(e); Object.assign(out, q.stats); for (const k in q.mul || {}) out[k] = out[k] * q.mul[k]; } return out;
}
// A circle with `frames: [a, b]` is live only on those move frames; without it, on every active frame of the move.
export function boxLive(h, frame) { return !h.frames || (frame >= h.frames[0] && frame <= h.frames[1]); }
// Pose keyframes [{ f, arms: [nS, nE, fS, fE], legs: [nH, nK, fH, fK], lean, drop, w (weapon angle off the forearm), g (where on a sliding weapon the hand is), o (how far a lid is open, 0-1) }], f rising: the pose of a frame, interpolated between its neighbours.
export function poseAt(poses, frame, snap) {
  if (!poses || !poses.length) return null;
  let i = 0; while (i < poses.length - 1 && poses[i + 1].f <= frame) i++;
  const a = poses[i], b = poses[Math.min(i + 1, poses.length - 1)], k = b.f > a.f && !snap ? Math.max(0, Math.min(1, (frame - a.f) / (b.f - a.f))) : 0;   // snap: from picture to picture, nothing in between (M2-FTR-GLITCH)
  const mix = (x, y) => x === undefined ? y : y === undefined ? x : x + (y - x) * k, list = key => !a[key] && !b[key] ? null : (a[key] || b[key]).map((v, j) => mix(v, (b[key] || a[key])[j]));
  return { arms: list('arms'), legs: list('legs'), lean: mix(a.lean, b.lean), drop: mix(a.drop || 0, b.drop || 0), w: mix(a.w, b.w), g: mix(a.g, b.g), o: mix(a.o, b.o) };
}
// Round fighters (kit `ball`: { r, y, arm, leg }): the body is one circle around (0, y), limbs start on its rim. Where the end of a limb goes that would reach (x, y) from its
// root in the usual skeleton, relative to the circle's centre; k = the limb's length factor. Used by the hitboxes, the hurtbox and the drawing alike.
export function ballEnd(b, x, y, k) { const q = b.r * 0.78 / (Math.hypot(x, y) || 1) + k; return { x: x * q, y: y * q }; }
// The whole kit with every inherited value filled in (validation, move lists, tools; the sim merges live instead).
export function resolveKit(s, attacks, throws, lag) {
  const moves = {}, thr = {};
  for (const t of Object.keys(attacks)) { if (attacks[t].kitOnly && !kitMove(s, t)) continue;   // a move only some kits have
    const m = Object.assign({}, attacks[t], kitMove(s, t) || {}); m.hitboxes = kitBoxes(s, t, attacks[t]); if (m.landingLag === undefined && lag[t] !== undefined) m.landingLag = lag[t]; m.own = !!kitMove(s, t); moves[t] = m; }
  for (const k of Object.keys(throws)) thr[k] = Object.assign({}, throws[k], s.throws && s.throws[k]);
  return Object.assign({}, s, { moves, throws: thr });
}
// Every mistake in a kit, as "volt.moves.fair.active: ..." lines (M2-ENG-06). ref = { attacks, throws, actions, lag, specials }.
export function kitErrors(key, s, ref) {
  const out = [], bad = (path, msg) => out.push(`${key}.${path}: ${msg}`), num = v => typeof v === 'number' && Number.isFinite(v), int = (v, lo) => num(v) && Math.floor(v) === v && v >= lo;
  const angle = v => num(v) && ((v >= 0 && v <= 360) || v === 361), pair = (v, lo) => Array.isArray(v) && v.length === 2 && int(v[0], lo) && int(v[1], v[0]);
  for (const f of ['name', 'desc', 'look']) if (typeof s[f] !== 'string' || !s[f]) bad(f, 'a text is required');
  for (const f of ['weight', 'power', 'walk', 'dash', 'initialDash', 'gravity', 'maxFall', 'fastFall', 'airMax', 'airAccel', 'line', 'head', 'slideFriction']) if (!num(s[f]) || s[f] <= 0) bad(f, `must be a number above 0, is ${s[f]}`);
  for (const f of ['full', 'short', 'dj']) if (!num(s[f]) || s[f] >= 0) bad(f, `a jump speed is negative (up), is ${s[f]}`);
  if (s.ball && !['r', 'y', 'arm', 'leg'].every(f => num(s.ball[f]))) bad('ball', 'needs r, y, arm and leg'); if (s.airJumpHeights && s.airJumpHeights.length !== s.airJumps) bad('airJumpHeights', `must list ${s.airJumps} heights`);
  for (const t of ['jab', 'ftilt', 'utilt', 'dtilt', 'dashatk', 'fsmash', 'usmash', 'dsmash', 'nair', 'fair', 'bair', 'uair', 'dair', 'nspecial', 'sspecial', 'uspecial', 'dspecial']) if (!s.info || !s.info.moves || typeof s.info.moves[t] !== 'string' || (/special$/.test(t) && !(s.info.specials && s.info.specials[t]))) bad(`info.moves.${t}`, 'every move needs a name (and a special a few words in info.specials)');
  if (!Array.isArray(s.alts) || s.alts.length !== 6 || s.alts.some((q, i) => i ? !q.name || !['body', 'ink', 'cloth'].every(f => /^#[0-9a-f]{6}$/.test(q[f])) : Object.keys(q).length)) bad('alts', 'needs {} and five outfits { name, body, ink, cloth } with colours like #1a2b3c');
  if (!Array.isArray(s.victory) || s.victory.length !== 3) bad('victory', 'needs 3 poses: nothing held, A, B'); else s.victory.forEach((V, i) => { if (!int(V.dur, 1) || !(V.poses || []).length || V.poses.some((q, j, L) => !num(q.f) || (j && q.f <= L[j - 1].f) || q.f > V.dur || ['arms', 'legs'].some(k => !q[k] || q[k].length !== 4 || !q[k].every(num)))) bad(`victory[${i}]`, 'needs dur and poses with rising f and 4 arm and 4 leg angles'); });
  if (!int(s.jumpsquat, 1)) bad('jumpsquat', `must be a whole number of frames, is ${s.jumpsquat}`);
  if (!int(s.airJumps, 0)) bad('airJumps', `must be a whole number, is ${s.airJumps}`);
  for (const t of Object.keys(s.moves || {})) if (!ref.attacks[t]) bad(`moves.${t}`, 'no such move');
  for (const t of Object.keys(s.throws || {})) if (!ref.throws[t]) bad(`throws.${t}`, 'no such throw');
  for (const t of Object.keys(s.actions || {})) if (!ref.actions[t] && t !== 'taunt') bad(`actions.${t}`, 'no such action'); else if (s.actions[t].dur !== undefined && !int(s.actions[t].dur, 1)) bad(`actions.${t}.dur`, `must be a whole number of frames, is ${s.actions[t].dur}`);
  if (s.jabEnd !== undefined && !ref.attacks[s.jabEnd]) bad('jabEnd', `no such move: ${s.jabEnd}`);
  const K = resolveKit(s, ref.attacks, ref.throws, ref.lag);
  const list = Object.keys(K.moves).flatMap(t => [[t, K.moves[t], `moves.${t}`], ...Object.entries(K.moves[t].variants || {}).map(([v, o]) => [t, Object.assign({}, K.moves[t], o), `moves.${t}.variants.${v}`])]);
  for (const [t, m, path] of list) {
    const at = f => `${path}.${f}`, total = m.startup + m.active + m.recovery;
    for (const f of ['startup', 'recovery']) if (!int(m[f], 0)) bad(at(f), `must be a whole number of frames >= 0, is ${m[f]}`);
    if (!int(m.active, 1)) bad(at('active'), `must be a whole number of frames >= 1, is ${m.active}`);
    for (const f of ['dmg', 'bkb', 'kbg']) if (!num(m[f]) || m[f] < 0) bad(at(f), `must be a number >= 0, is ${m[f]}`);
    if (!angle(m.angle)) bad(at('angle'), `must be 0-360 or 361, is ${m.angle}`);
    if (m.special && !ref.specials[m.special]) bad(at('special'), `no such behaviour: ${m.special}`);
    if (m.chargeFrame !== undefined && !(m.chargeFrame >= 1 && m.chargeFrame <= m.startup)) bad(at('chargeFrame'), `must be inside the startup (1-${m.startup}), is ${m.chargeFrame}`);
    if (m.inv !== undefined && !pair(m.inv, 1)) bad(at('inv'), 'must be [first frame, last frame]');
    if (m.counter && (!pair(m.counter.frames, 1) || !(m.counter.mult > 0) || !(m.counter.min >= 0) || !(m.variants && m.variants.hit))) bad(at('counter'), 'needs frames [a, b], mult, min and a variant `hit`');
    if (m.armor && (!pair(m.armor.frames, 1) || !(m.armor.threshold > 0))) bad(at('armor'), 'needs frames [a, b] and a threshold above 0');
    if (m.jumpCancel !== undefined && !pair(m.jumpCancel, 1)) bad(at('jumpCancel'), 'must be [first frame, last frame]');
    if (!m.hitboxes.length && !m.special) bad(at('hitboxes'), 'the move has no hitbox (only a move with a `special`, like a throw, may have none)');
    m.hitboxes.forEach((h, i) => {
      const w = f => at(`hitboxes[${i}]${f ? '.' + f : ''}`);
      if (!['hand', 'foot', 'foot2', 'head', 'body', 'weapon', 'tip'].includes(h.joint)) bad(w('joint'), `unknown joint ${h.joint}`); if (h.joint === 'weapon' && (!s.weapon || !(h.at >= 0 && h.at <= 1))) bad(w('at'), 'a weapon circle needs a kit `weapon` and at = 0-1 (hilt to tip)');
      if ((h.joint !== 'weapon' || h.dx !== undefined || h.dy !== undefined) && (!num(h.dx) || !num(h.dy))) bad(w(), 'dx and dy are required');
      if (!num(h.r) || h.r < 2 || h.r > 80) bad(w('r'), `radius must be 2-80, is ${h.r}`);
      if (h.angle !== undefined && !angle(h.angle)) bad(w('angle'), `must be 0-360 or 361, is ${h.angle}`);
      if (h.frames && (!pair(h.frames, 1) || h.frames[0] <= m.startup || h.frames[1] > m.startup + m.active)) bad(w('frames'), `must lie in the active frames ${m.startup + 1}-${m.startup + m.active}, is ${JSON.stringify(h.frames)}`);
    });
    for (const f of m.rehit || []) if (!(f > m.startup && f <= m.startup + m.active)) bad(at('rehit'), `frame ${f} is outside the active frames ${m.startup + 1}-${m.startup + m.active}`);
    (m.poses || []).forEach((q, i, L) => {
      if (!num(q.f) || (i && q.f <= L[i - 1].f)) bad(at(`poses[${i}].f`), 'keyframes must rise'); if (q.f > total) bad(at(`poses[${i}].f`), `is after the move's last frame ${total}`);
      for (const k of ['arms', 'legs']) if (q[k] && (q[k].length !== 4 || !q[k].every(num))) bad(at(`poses[${i}].${k}`), 'needs 4 angles');
      if (!q.arms || !!q.legs !== !!L[0].legs) bad(at(`poses[${i}]`), 'needs arms, and legs in every keyframe or in none (then the feet stay planted)');
    });
  }
  return out;
}

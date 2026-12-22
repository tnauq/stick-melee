// Fighter kits (ROADMAP M2-ENG-02). A kit is one entry of FIGHTERS: the fighter's stats plus only what differs from the shared
// tables (attacks, HITBOXES, THROWS, ACTIONS), merged live by atkData / throwData / actionData. Format: DEV_RULES.md "Fighter kits".
// Pure functions: s = the kit (p.s), type = a key of attacks, frame = p.attackFrame (1 = the update of the press).

export function kitMove(s, type) { return (s && s.moves && s.moves[type]) || null; }
// The move's hitbox circles: the kit's own list, else the shared one (which hangs on attacks[type]).
export function kitBoxes(s, type, base) { const m = kitMove(s, type); return (m && m.hitboxes) || (base && base.hitboxes) || []; }
// A circle with `frames: [a, b]` is live only on those move frames; without it, on every active frame of the move.
export function boxLive(h, frame) { return !h.frames || (frame >= h.frames[0] && frame <= h.frames[1]); }
// Pose keyframes [{ f, arms: [nS, nE, fS, fE], legs: [nH, nK, fH, fK], lean, drop }], f rising: the pose of a frame, interpolated between its neighbours.
export function poseAt(poses, frame) {
  if (!poses || !poses.length) return null;
  let i = 0; while (i < poses.length - 1 && poses[i + 1].f <= frame) i++;
  const a = poses[i], b = poses[Math.min(i + 1, poses.length - 1)], k = b.f > a.f ? Math.max(0, Math.min(1, (frame - a.f) / (b.f - a.f))) : 0;
  const mix = (x, y) => x === undefined ? y : y === undefined ? x : x + (y - x) * k, list = key => !a[key] && !b[key] ? null : (a[key] || b[key]).map((v, j) => mix(v, (b[key] || a[key])[j]));
  return { arms: list('arms'), legs: list('legs'), lean: mix(a.lean, b.lean), drop: mix(a.drop || 0, b.drop || 0) };
}
// The whole kit with every inherited value filled in (validation, move lists, tools; the sim merges live instead).
export function resolveKit(s, attacks, throws, lag) {
  const moves = {}, thr = {};
  for (const t of Object.keys(attacks)) { const m = Object.assign({}, attacks[t], kitMove(s, t) || {}); m.hitboxes = kitBoxes(s, t, attacks[t]); if (m.landingLag === undefined && lag[t] !== undefined) m.landingLag = lag[t]; m.own = !!kitMove(s, t); moves[t] = m; }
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
  if (!int(s.jumpsquat, 1)) bad('jumpsquat', `must be a whole number of frames, is ${s.jumpsquat}`);
  if (!int(s.airJumps, 0)) bad('airJumps', `must be a whole number, is ${s.airJumps}`);
  for (const t of Object.keys(s.moves || {})) if (!ref.attacks[t]) bad(`moves.${t}`, 'no such move');
  for (const t of Object.keys(s.throws || {})) if (!ref.throws[t]) bad(`throws.${t}`, 'no such throw');
  for (const t of Object.keys(s.actions || {})) if (!ref.actions[t]) bad(`actions.${t}`, 'no such action'); else if (s.actions[t].dur !== undefined && !int(s.actions[t].dur, 1)) bad(`actions.${t}.dur`, `must be a whole number of frames, is ${s.actions[t].dur}`);
  if (s.jabEnd !== undefined && !ref.attacks[s.jabEnd]) bad('jabEnd', `no such move: ${s.jabEnd}`);
  const K = resolveKit(s, ref.attacks, ref.throws, ref.lag);
  for (const t of Object.keys(K.moves)) {
    const m = K.moves[t], at = f => `moves.${t}.${f}`, total = m.startup + m.active + m.recovery;
    for (const f of ['startup', 'recovery']) if (!int(m[f], 0)) bad(at(f), `must be a whole number of frames >= 0, is ${m[f]}`);
    if (!int(m.active, 1)) bad(at('active'), `must be a whole number of frames >= 1, is ${m.active}`);
    for (const f of ['dmg', 'bkb', 'kbg']) if (!num(m[f]) || m[f] < 0) bad(at(f), `must be a number >= 0, is ${m[f]}`);
    if (!angle(m.angle)) bad(at('angle'), `must be 0-360 or 361, is ${m.angle}`);
    if (m.special && !ref.specials[m.special]) bad(at('special'), `no such behaviour: ${m.special}`);
    if (m.chargeFrame !== undefined && !(m.chargeFrame >= 1 && m.chargeFrame <= m.startup)) bad(at('chargeFrame'), `must be inside the startup (1-${m.startup}), is ${m.chargeFrame}`);
    if (m.jumpCancel !== undefined && !pair(m.jumpCancel, 1)) bad(at('jumpCancel'), 'must be [first frame, last frame]');
    if (!m.hitboxes.length && !m.special) bad(at('hitboxes'), 'the move has no hitbox (only a move with a `special`, like a throw, may have none)');
    m.hitboxes.forEach((h, i) => {
      const w = f => at(`hitboxes[${i}]${f ? '.' + f : ''}`);
      if (!['hand', 'foot', 'foot2', 'head', 'body'].includes(h.joint)) bad(w('joint'), `unknown joint ${h.joint}`);
      if (!num(h.dx) || !num(h.dy)) bad(w(), 'dx and dy are required');
      if (!num(h.r) || h.r < 2 || h.r > 80) bad(w('r'), `radius must be 2-80, is ${h.r}`);
      if (h.angle !== undefined && !angle(h.angle)) bad(w('angle'), `must be 0-360 or 361, is ${h.angle}`);
      if (h.frames && (!pair(h.frames, 1) || h.frames[0] <= m.startup || h.frames[1] > m.startup + m.active)) bad(w('frames'), `must lie in the active frames ${m.startup + 1}-${m.startup + m.active}, is ${JSON.stringify(h.frames)}`);
    });
    for (const f of m.rehit || []) if (!(f > m.startup && f <= m.startup + m.active)) bad(at('rehit'), `frame ${f} is outside the active frames ${m.startup + 1}-${m.startup + m.active}`);
    (m.poses || []).forEach((q, i, L) => {
      if (!num(q.f) || (i && q.f <= L[i - 1].f)) bad(at(`poses[${i}].f`), 'keyframes must rise'); if (q.f > total) bad(at(`poses[${i}].f`), `is after the move's last frame ${total}`);
      for (const k of ['arms', 'legs']) if (q[k] && (q[k].length !== 4 || !q[k].every(num))) bad(at(`poses[${i}].${k}`), 'needs 4 angles');
      if (!q.arms || !q.legs) bad(at(`poses[${i}]`), 'needs arms and legs');
    });
  }
  return out;
}

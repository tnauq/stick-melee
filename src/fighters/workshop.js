// The workshop (ROADMAP M2-FTR-MORE): a whole kit out of short notes, so that a fighter fits on two pages. It writes the very same data the kits by hand hold
// (DEV_RULES.md "Fighter kits"); nothing here runs during a match.
//   A pose     'nS nE fS fE | nH nK fH fK | lean drop w'          arms, legs, body (w = the weapon's angle off the forearm; what is missing is 0)
//   A picture  poses with > between them: wind-up > blow, wind-up > blow > follow-through, or as many as it takes with `@7` in front of one = at that update
//   Circles    after a #, commas between them: 'foot 6 0 13' = joint, dx, dy, r; 'wp .9 12' = on the weapon, how far out, r; 'tip 1 12' = on a line that is thrown;
//              then, if it differs: ' @5-7' = only on these updates, ' !7/8/90/361' = its own damage / base / growth / angle, ' ~electric' or ' ~fire' ... = its effect
//   A move     [picture # circles, startup, active, recovery, damage, base, growth, angle, { whatever else a move can have }]
const WS_ORDER = ['jab', 'ftilt', 'utilt', 'dtilt', 'dashatk', 'fsmash', 'usmash', 'dsmash', 'nair', 'fair', 'bair', 'uair', 'dair', 'nspecial', 'sspecial', 'uspecial', 'dspecial'];
const WS_AIR = ['nair', 'fair', 'bair', 'uair', 'dair', 'zair'];
const wsNums = t => t.trim().split(/\s+/).filter(Boolean).map(Number);
export function wsPose(t) {
  const [a, l, b = ''] = t.split('|'), B = wsNums(b), o = { arms: wsNums(a), legs: wsNums(l), lean: B[0] || 0, drop: B[1] || 0 }; if (B[2] !== undefined) o.w = B[2]; return o;
}
export function wsCircles(t) {
  return t.split(',').map(q => q.trim()).filter(Boolean).map(q => {
    const at = q.match(/@(\d+)-(\d+)/), own = q.match(/!([\d./]+)/), fx = q.match(/~(\w+)/), [j, ...n] = q.replace(/[@!~]\S+/g, '').trim().split(/\s+/), v = n.map(Number), h = j === 'wp' ? { joint: 'weapon', at: v[0], r: v[1] } : j === 'tip' ? { joint: 'tip', at: v[0], dx: 0, dy: 0, r: v[1] } : { joint: j, dx: v[0], dy: v[1], r: v[2] };
    if (at) h.frames = [Number(at[1]), Number(at[2])]; if (own) { const [d, b, k, a] = own[1].split('/').map(Number); h.dmg = d; if (b !== undefined) h.bkb = b; if (k !== undefined) h.kbg = k; if (a !== undefined) h.angle = a; }
    if (fx) { if (fx[1] === 'electric') h.electric = true; else h.effect = fx[1]; } return h;
  });
}
// Poses with their updates, for a move of s + a + r updates that ends in `rest`; f = the update a pose belongs to if the note does not say.
function wsPoses(t, s, a, r, rest) {
  const total = s + a + r, L = t.split('>').map(q => q.trim()), n = L.length, hit = Math.max(1, s - 1), out = [];
  L.forEach((q, i) => { const m = q.match(/^@(\d+)\s+/), P = wsPose(m ? q.slice(m[0].length) : q); let f = m ? Number(m[1]) : i === n - 1 && n > 2 ? s + a : i === 0 ? 0 : i === 1 && n <= 3 ? hit : Math.round(hit + (i - 1) * (a + 1) / Math.max(1, n - 2)); if (out.length && f <= out[out.length - 1].f) f = out[out.length - 1].f + 1; out.push({ f, ...P }); });
  if (s > 6 && out[0].f === 0 && !/^@/.test(L[0])) out.splice(1, 0, { ...out[0], f: Math.max(1, Math.round(hit * 0.62)) });   // a long wind-up is held, then the blow comes fast
  const last = out[out.length - 1]; if (last.f < s + a + 1 && s + a + 1 < total) out.push({ ...last, f: s + a + 1 }); if (out[out.length - 1].f < total) out.push({ f: total, ...rest }); return out.filter(q => q.f <= total);
}
export function wsMove(M, rest) {
  if (!Array.isArray(M)) return M; const [t, startup, active, recovery, dmg, bkb, kbg, angle, more = {}] = M, [pic, circles = ''] = t.split('#'), o = Object.assign({ startup, active, recovery, dmg, bkb, kbg, angle }, more);
  o.hitboxes = wsCircles(circles); if (pic.trim()) o.poses = wsPoses(pic.trim(), startup, active, recovery, rest);
  if (more.variants) { o.variants = {}; for (const v in more.variants) o.variants[v] = Array.isArray(more.variants[v]) ? wsMove(more.variants[v], rest) : more.variants[v]; } return o;
}
// A taunt or a victory: [how long, 'pose > pose > ...'], each pose with its @; it begins at rest.
export function wsPlay([dur, t], rest) {
  const L = t.split('>').map(q => q.trim()), out = [{ f: 0, ...rest }]; L.forEach((q, i) => { const m = q.match(/^@(\d+)\s+/), f = m ? Number(m[1]) : Math.round(dur * (i + 1) / (L.length + 1)), b = m ? q.slice(m[0].length) : q; out.push({ f: Math.max(f, out[out.length - 1].f + 1), ...(b === '-' ? rest : wsPose(b)) }); });
  if (out[out.length - 1].f < dur) out.push({ ...out[out.length - 1], f: dur }); return { dur, poses: out };
}
// A move is worked out when somebody asks for it for the first time: half of the page's start would go into moves that nobody does today.
function wsLazy(o, k, make) { const put = v => { Object.defineProperty(o, k, { value: v, enumerable: true, configurable: true, writable: true }); return v; }; Object.defineProperty(o, k, { enumerable: true, configurable: true, get: () => put(make()), set: put }); }
// K = { idle, air (poses at rest), stats..., moves, throws: { fthrow: [dmg, bkb, kbg, angle] }, taunt, victory: 3 plays, alts: 5 x [name, body, ink, cloth], names (the 17 moves, / between them), say (the 4 specials), looks, speed }
export function kitOf(K) {
  const { idle, air = '60 60 30 70 | 30 40 -10 30 | 0 0', moves, throws = {}, taunt, victory, alts, names, say, looks, speed, actions = {}, ...o } = K, rest = wsPose(idle), up = wsPose(air), words = names.split('/').map(q => q.trim());
  o.guard = o.guard || rest.arms; o.moves = {}; for (const t in moves) wsLazy(o.moves, t, () => wsMove(moves[t], WS_AIR.includes(t) ? up : rest));
  o.throws = {}; for (const t in throws) { const q = throws[t]; o.throws[t] = Array.isArray(q) ? { dmg: q[0], bkb: q[1], kbg: q[2], angle: q[3], ...(q[4] || {}) } : q; }
  o.actions = { ...actions }; wsLazy(o.actions, 'taunt', () => ({ ...wsPlay(taunt, rest), ...(taunt[2] || {}) })); wsLazy(o, 'victory', () => victory.map(v => wsPlay(v, rest))); o.alts = [{}, ...alts.map(([name, body, ink, cloth]) => ({ name, body, ink, cloth }))];
  o.info = { look: looks, speed, moves: {}, specials: {} }; WS_ORDER.forEach((t, i) => { o.info.moves[t] = words[i]; }); WS_ORDER.slice(13).forEach((t, i) => { o.info.specials[t] = say[i]; }); return o;
}

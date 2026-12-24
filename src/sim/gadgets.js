import { Math } from './exact.js';
import { ITEM_TYPES } from '../data/items.js';
import { ITEM_KINDS } from '../data/item-kinds.js';
import { PEARL } from '../data/gadgets.js';
// What the thirteen items of 2026-12-24 do (owner decision 47; their numbers: src/data/gadgets.js). G = what index.html lends (gadgetApi):
//   players() items() platforms(), foes(p), held(p), free(q): he can be reached at all, near(x, y, r, q): a circle touches his body, hit(owner, q, H, x, y): a blow from there, blast(x, y, owner, B), drop(it): it is gone, floor(s, x): a surface's height,
//   shot(p, o): a shot, line(q): one more platform, thin(): ink that is dry is gone, stop(p): his move ends, wear(p, id, use), emit(...)
// Everything an item remembers is on the item (it.live = { owner }: it is awake, on: who has it, t, n, cd, face), what somebody carries about is on him (cone, pearls): snapshots and rollback carry both.
const holds = (p, G) => { const it = G.held(p), K = it && ITEM_KINDS[it.type]; return K ? [it, K] : [null, null]; };

// ---- in hand: update f of the move that every A press becomes (m.use) ----
export function useGadget(p, f, m, G) {
  const [it, K] = holds(p, G), end = m.startup + m.active, at = f === m.startup + 1; if (!it || !K[m.use === 'pearl' ? 'tool' : m.use]) return;
  if (m.use === 'ink') { if (at && it.n > 0) { it.n--; ink(p, m.dir, K.ink, G); } }
  else if (m.use === 'pearl') { if (at && it.n > 0) { it.n--; const d = m.dir === 'back' ? -p.facing : p.facing, up = m.dir === 'up'; G.shot(p, { x: p.x + d * (up ? 6 : 28), y: p.y - (up ? 58 : m.dir === 'down' ? 6 : 22), vx: up ? d * 2 : PEARL.vx * d, vy: up ? -PEARL.vx * 0.9 : m.dir === 'down' ? 5 : PEARL.vy, g: PEARL.g, life: PEARL.life, r: PEARL.r, dmg: PEARL.dmg, bkb: 0, kbg: 0, flinch: false, kind: 'pearl' }); G.emit('sfx', 'throw'); } }
  else if (m.use === 'flash') { if (f <= m.startup && f % 15 === 1) G.emit('sfx', 'key', 1 + f / m.startup); if (at) { it.n--; flash(p, K.flash, G); } }
  else if (m.use === 'shout') { if (f === 2) G.emit('sfx', 'swing', false, p.fighter); if (at) { it.n--; G.emit('sfx', 'horn'); G.emit('shake', 5); shove(p, K.shout.reach, K.shout.push, G); } }
  else if (m.use === 'pull') {
    if (f > m.startup && f <= end - 16) { draw(p, K.pull, G); if (f % 24 === 0) G.emit('sfx', 'key', 0.6); } else if (f === end - 15) G.emit('sfx', 'key', 1.8);
    else if (f === end) { it.n--; G.emit('sfx', 'boom'); G.emit('shake', 5); shove(p, K.pull.reach, K.pull.push, G); }
  } else if (m.use === 'ride') ride(p, f, m, it, K.ride, G);
}
export function letGadgetGo(p, G) { if (!p.sp || !p.sp.rode) return; const it = G.held(p); if (it && it.type === 'rocket') G.drop(it); }   // the move is over, for whatever reason: a rocket that was lit is gone

function ink(p, dir, I, G) {   // a stroke with the marker: ground under everybody's feet until it has dried and flaked away
  const feet = p.y + 40, d = dir === 'back' ? -p.facing : p.facing, mid = dir === 'up' || (dir === 'down' && !p.onGround), x = mid ? p.x - I.w / 2 : p.onGround && dir !== 'down' ? p.x + (d > 0 ? 26 : -26 - I.w) : p.x + (d > 0 ? -24 : 24 - I.w);
  const y = dir === 'up' ? feet - 138 : p.onGround ? (dir === 'down' ? feet + 6 : feet - 62) : feet + 12; const mine = G.platforms().filter(q => q.ink && q.by === p.id); if (mine.length >= 3) mine[0].ink = 1;
  G.line({ x, y, w: I.w, h: 10, main: false, soft: true, slope: 0, motion: null, ink: I.t, full: I.t, by: p.id }); G.emit('sfx', 'swing', false, p.fighter); G.emit('particles', x + I.w / 2, y, 6, d, ['#14162a', '#3a4166']);
}
export function stepInk(G) { const L = G.platforms().filter(q => q.ink); if (!L.length) return; L.forEach(q => { q.ink--; }); if (L.some(q => q.ink <= 0)) G.thin(); }   // once per update

function flash(p, F, G) {   // whoever looks into it does not know where he is for a moment; whoever turned away in time does
  G.emit('photo', p.id); G.foes(p).forEach(q => { const d = (q.x - p.x) * p.facing; if (d < 0 || d > F.reach || Math.abs(q.y - p.y) > F.up || (p.x - q.x) * q.facing <= 0 || !G.free(q) || q.shielding || q.ledge) return; G.hit(p.id, q, { dmg: 1, bkb: 0, kbg: 0, angle: 90, effect: 'stun', stun: F.t }, p.x, p.y); });
}
function inFront(p, reach, q) { const d = (q.x - p.x) * p.facing; return d > 6 && d < reach && Math.abs(q.y - p.y) < 74 ? d : 0; }
export function shove(p, reach, push, G) {   // air that moves: nobody is hurt, everybody in front is somewhere else; things that lie about go with it
  G.foes(p).forEach(q => { const d = inFront(p, reach, q); if (!d || !G.free(q) || q.ledge) return; const k = push * (1 - 0.45 * d / reach) * (q.shielding ? 0.5 : 1); q.vx = p.facing * Math.max(Math.abs(q.vx), k); if (q.onGround) q.x += p.facing * k * 0.8; else q.vy = Math.min(q.vy, -3); q.gust = 14; });
  G.items().forEach(o => { if (o.holder < 0 && o.on === undefined && !(ITEM_KINDS[o.type] || {}).hang && inFront(p, reach, o)) { o.vx = p.facing * push * 0.5; o.vy = -3; } });
}
function draw(p, M, G) {   // the magnet: people and things in front come closer, the nearer the faster
  G.foes(p).forEach(q => { const d = inFront(p, M.reach, q); if (d < 34 || !G.free(q) || q.ledge) return; const k = M.force * (q.shielding ? 0.4 : 1); q.vx -= p.facing * k * (q.onGround ? 1 : 0.6); if (q.onGround) q.x -= p.facing * k * 2.1; });
  G.items().forEach(o => { const d = o.holder < 0 && o.on === undefined && !(ITEM_KINDS[o.type] || {}).hang && inFront(p, M.reach + 80, o); if (d > 24) { o.x -= p.facing * 3.4; if (o.state === 'air') o.vy = Math.min(o.vy, 0.6); } });
}
function ride(p, f, m, it, R, G) {   // a bottle rocket that takes its rider along; he steers, and lets go in time or does not
  const T = p.sp || (p.sp = { a: p.facing > 0 ? -0.55 : Math.PI + 0.55, v: 0, rode: false }), i = p.input || {}; if (f <= m.startup) { if (f === 1) G.emit('sfx', 'key', 0.8); return; } T.rode = true; if (f === m.startup + 1) G.emit('sfx', 'boom');
  const x = i.stickX || 0, y = i.stickY || 0; if (Math.hypot(x, y) > 0.35) { let d = Math.atan2(y, x) - T.a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; T.a += Math.max(-R.turn, Math.min(R.turn, d)); }
  T.v = Math.min(R.v, T.v + 0.8); p.noGrav = true; p.onGround = false; p.fastFalling = false; p.vx = Math.cos(T.a) * T.v; p.vy = Math.sin(T.a) * T.v; if (Math.abs(p.vx) > 1) p.facing = Math.sign(p.vx); G.emit('particles', p.x - p.vx * 2, p.y - p.vy * 2, 2, -Math.sign(p.vx), ['#ffd23f', '#ff8a2e', '#ffffff']);
  const E = ITEM_TYPES.rocket; if (f > m.startup + 8 && (i.attackPressed || i.jumpPressed || i.shieldPressed || i.specialPressed)) { G.drop(it); const q = G.shot(p, { x: p.x + p.vx * 2, y: p.y - 12 + p.vy * 2, vx: p.vx * 1.15, vy: p.vy * 1.15, g: 0.03, life: 240, r: E.r, dmg: E.dmg, bkb: E.bkb, kbg: E.kbg, ground: 'stop' }); if (q) q.item = 'rocket'; p.vy = -6.5; p.vx *= 0.35; G.stop(p); return; }
  const hit = G.foes(p).some(q => G.free(q) && G.near(p.x + p.vx * 2, p.y - 8 + p.vy * 2, 22, q)), wall = G.platforms().some(s => s.main && p.x + p.vx > s.x && p.x + p.vx < s.x + s.w && p.y + 34 + p.vy > s.y && p.y - 30 < s.y + (s.depth || 40));
  if (hit || wall || f >= m.startup + m.active) { G.drop(it); G.blast(p.x + p.vx, p.y - 8 + p.vy, p.id, E); G.stop(p); }
}

// ---- the umbrella: open over whoever holds it while he falls and keeps jump or up pressed ----
export function canopy(p, G) { const [it, K] = holds(p, G); if (!K || !K.canopy || p.onGround || p.ledge || p.attackFrame > 0 || p.hitstun > 0 || p.action || it.cd > 0 || p.fastFalling) return null; const i = p.input || {}; return i.jump || (i.stickY || 0) < -0.4 ? it : null; }
export function sail(p, G) { const it = canopy(p, G); if (it) p.vy = Math.min(p.vy, ITEM_KINDS.umbrella.canopy.fall); return !!it; }
export function covered(p, y, G) { const it = y < p.y - 12 ? canopy(p, G) : null; if (!it) return false; it.cd = ITEM_KINDS.umbrella.canopy.shut; G.emit('fx', 'clank', p.x, p.y - 66); G.emit('sfx', 'block'); p.vy = Math.max(p.vy, 5); return true; }   // a blow from above folds it up and nothing else

// ---- worn: the cone on a head, pearls on the clothes ----
export function stickPearl(p, G) { const n = Math.min(PEARL.most, (p.pearls ? p.pearls.n : 0) + 1); p.pearls = { n, t: PEARL.t }; G.wear(p, 'pearls', 'pearls:' + n); }
export function shakePearl(p, G) { if (!p.pearls) return; const n = p.pearls.n - 1; if (n > 0) { p.pearls = { n, t: PEARL.t }; G.wear(p, 'pearls', 'pearls:' + n); } else { p.pearls = null; G.wear(p, 'pearls', null); } }   // one is off: time, or a dodge
export function stepWorn(G) { G.players().forEach(p => { if (p.pearls && --p.pearls.t <= 0) shakePearl(p, G); if (p.cone > 0) p.cone--; if (p.gust > 0) p.gust--; const it = G.held(p); if (it && it.cd > 0) it.cd--; }); }
export function coneTakes(p, dmg, G) { if (!(p.cone > 0) || dmg < 2) return false; p.cone = 0; G.emit('fx', 'clank', p.x, p.y - 62); G.emit('particles', p.x, p.y - 70, 10, 0, ['#ff7a2e', '#ffffff']); G.emit('sfx', 'block'); G.emit('use', p.id, 'cone'); return true; }

// ---- let loose: one update of an item that is awake; false = it is gone ----
export function stepLoose(it, K, G) {
  if (K.stuck && it.on !== undefined) return clings(it, K.stuck, G); if (K.hang) { if (it.y0 === undefined) { it.y0 = it.y; it.x0 = it.x; it.sway = 0; } it.sway *= 0.94; it.y = it.y0 + Math.sin(it.timer * 0.045) * 4; it.x = it.x0 + Math.sin(it.timer * 0.3) * it.sway; return true; }
  if (!it.live || !K.wakes) return true; it.age = (it.age || 0) + 1; if (it.cd > 0) it.cd--; if (it.glove > 0) it.glove--; if (it.age > K.life || it.n <= 0) { G.emit('fx', 'ring', it.x, it.y, { dur: 14, color: '#fff', r: 30 }); return false; }
  if (K.wakes === 'spring') return bounces(it, K, G);
  const T = ITEM_TYPES[it.type], own = it.live.owner, by = G.players().find(p => p.hitSnap && !(p.hitLog && p.hitLog['g' + it.born]) && p.hitSnap.list.some(h => Math.hypot(h.x - it.x, h.y - it.y) < h.r + T.r + 4));
  if (by) { by.hitLog = Object.assign(by.hitLog || {}, { ['g' + it.born]: true }); it.face = K.wakes === 'jack' ? -it.face : Math.sign(it.x - by.x) || by.facing; it.live.owner = by.id; it.cd = Math.max(it.cd || 0, 16); it.vy = -3; G.emit('fx', 'clank', it.x, it.y); G.emit('sfx', 'block'); }   // a blow turns it round, and now it is his
  const foe = q => q.stocks > 0 && G.free(q) && (q.id !== own || it.age > 90) && !(own >= 0 && q.id !== own && !G.foes(G.players()[own]).includes(q));
  if (K.wakes === 'march') {
    const s = G.platforms().find(q => it.x >= q.x && it.x <= q.x + q.w && Math.abs(it.y + T.r - G.floor(q, it.x)) < 3); if (s) { if (it.x + it.face * 14 < s.x || it.x + it.face * 14 > s.x + s.w) it.face = -it.face; it.vx = it.face * K.v; if (it.age % 18 === 0) G.emit('sfx', 'key', 2.2); }
    const q = !it.cd && G.players().find(o => foe(o) && G.near(it.x + it.face * 6, it.y - 2, T.r + 3, o)); if (q) { it.n--; it.cd = K.again; G.hit(own, q, { dmg: T.dmg, bkb: T.bkb, kbg: T.kbg, angle: 78 }, it.x, it.y); G.emit('sfx', 'key', 1.4); }
  } else {
    if (it.age < K.arm) return true; if (it.age === K.arm) G.emit('sfx', 'key', 1.5); const ahead = o => { const d = (o.x - it.x) * it.face; return d > -14 && d < K.reach && Math.abs(o.y + 6 - it.y) < 44; };
    if (it.glove === 12) G.players().filter(o => foe(o) && ahead(o)).forEach(o => G.hit(own, o, { dmg: T.dmg, bkb: T.bkb, kbg: T.kbg, angle: 38 }, it.x - it.face * 30, it.y)); if (it.glove === 1) it.n--;
    if (!it.cd && !(it.glove > 0) && G.players().some(o => foe(o) && ahead(o))) { it.glove = 18; it.cd = K.again; G.emit('sfx', 'boom'); }
  }
  return true;
}
function bounces(it, K, G) {   // the trampoline: whoever comes down on it goes up again, whoever it is; helpless or not, his jumps are back
  const top = it.y + ITEM_TYPES[it.type].r - K.h; if (it.glove > 0) it.glove--; if (it.age < 8) return true;
  G.players().forEach(p => {
    const foot = p.y + 40; if (p.stocks <= 0 || p.onGround || p.ledge || p.noGrav || !(p.vy > 0) || Math.abs(p.x - it.x) > K.w + 8 || foot > top + 8 || foot + p.vy + 2 < top || (p.action && /^(respawn|grabbed)$/.test(p.action.type))) return;
    p.vy = -(K.up + ((p.input || {}).jump ? 4 : 0)); p.y = top - 41; p.fastFalling = false; p.helpless = false; p.jumps = Math.max(p.jumps, p.s.airJumps); it.glove = 14; G.emit('sfx', 'boing'); G.emit('fx', 'ring', p.x, top, { dur: 14, color: '#2de2ff', r: 46 });
  });
  G.items().forEach(o => { if (o !== it && o.holder < 0 && o.on === undefined && o.state === 'air' && o.vy > 0 && Math.abs(o.x - it.x) < K.w && o.y < top && o.y + 12 + o.vy >= top) { o.vy = -11; it.glove = 14; G.emit('sfx', 'boing'); } }); return true;
}
function clings(it, S, G) {   // the hot potato
  const h = G.players()[it.on]; if (!h || h.stocks <= 0 || (h.action && h.action.type === 'respawn')) { G.emit('fx', 'ring', it.x, it.y, { dur: 14, color: '#fff', r: 30 }); return false; } it.timer = 0; it.t--; if (it.cd > 0) it.cd--;
  if (it.t % (it.t > 300 ? 48 : it.t > 120 ? 28 : 12) === 0) G.emit('sfx', 'key', it.t > 120 ? 0.5 : 0.8); it.x = h.x; it.y = h.y - 90 * ((h.s && h.s.scale) || 1);
  if (it.t <= 0) { G.drop(it); G.blast(h.x, h.y - 10, -1, S.burst); return false; }
  const q = !it.cd && G.players().find(o => o !== h && o.stocks > 0 && G.free(o) && Math.abs(o.x - h.x) < 48 && Math.abs(o.y - h.y) < 56); if (q) { it.on = q.id; it.cd = S.again; G.emit('sfx', 'throw'); G.emit('fx', 'ring', q.x, q.y - 60, { dur: 12, color: '#ff8a2e', r: 30 }); } return true;
}
export function hop(q, K) { q.vx = Math.sign(q.vx) * Math.min(Math.abs(q.vx) * 0.7, 5.2); q.g = 0.42; q.r += K.grow.r; q.dmg += K.grow.dmg; q.bkb += K.grow.bkb; q.vy *= 1.04; q.hit = []; q.hops--; }   // the duck has touched the ground: bigger, harder, and everybody may be next

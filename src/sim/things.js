// Items: falling, picked up, thrown, used, walking about.
import { Math } from './exact.js';
import { ITEM_BOOM, ITEM_CONTAINERS, ITEM_KINDS, ITEM_LOOT_MAX, ITEM_SIZE, ITEM_WEIGHT, PEBBLE } from '../data/item-kinds.js';
import { ITEM_FALL, ITEM_FREQ, ITEM_GRAV, ITEM_LIFE, ITEM_MAX, ITEM_THROW, ITEM_TYPES } from '../data/items.js';
import { stepInk, stepLoose, stepWorn } from './gadgets.js';
import { ownMove } from './kit.js';
import { holed } from './living.js';
import { hasSpecial } from './rules.js';
import { surfaceY } from './stage.js';
import { addOverride, blastZone, dropOverride, emit, gameMode, itemLastF, itemLastFTo, itemRng, items, itemsTo, matchFrames, mayHit, platforms, players, projectiles, projectilesTo, rules, settings, solo, stageBox, teamOf } from './world.js';
import { circleHitsCapsule, hurtCapsule } from './body.js';
import { isIntangible, queueHit } from './blows.js';
import { projHitter, spawnProjectile } from './shots.js';
import { gadgetApi } from './moves.js';
import { stepPillars } from './ground.js';

export function throwItem(p, inp) {   // M2-ITM-00c (exact name): the held item leaves as a projectile; smash input = hard; back = turn, then throw forward
  const it = heldItem(p); if (!it) return; const T = ITEM_TYPES[it.type];
  if (!inp.up && !inp.down && inp.move && Math.sign(inp.move) === -p.facing) p.facing = -p.facing;
  const v = ITEM_THROW[inp.up ? 'up' : inp.down ? 'down' : 'fwd'][inp.smashFlick ? 1 : 0];
  itemsTo(items.filter(o => o !== it)); const K = ITEM_KINDS[it.type] || {};
  const k = T.speed || 1, o = { x: it.x, y: it.y, vx: v[0] * p.facing * k, vy: v[1] * k, g: ITEM_GRAV, life: 600, r: T.r, dmg: T.dmg, bkb: T.bkb, kbg: T.kbg, angle: 361, ground: 'stop' };
  if (T.slice) Object.assign(o, { vx: inp.up || inp.down ? 0 : (inp.smashFlick ? 17 : 12) * p.facing, vy: inp.up ? -13 : inp.down ? 13 : 0, g: 0, life: 62, pierce: true, ground: 'destroy' });
  if (K.hops) Object.assign(o, { ground: 'bounce', hops: K.hops, life: 900, pierce: true });
  if (K.slide) Object.assign(o, { ground: 'slide', life: 360, slide: (inp.smashFlick ? 1.25 : 1) * K.slide * p.facing });   // M2-ITM-10
  const q = spawnProjectile(p, o); if (q) { q.item = it.type; if (K.hops) q.hopper = true; if (K.wakes) q.face = Math.sign(o.vx) || p.facing; if (inp.smashFlick) q.hard = true; if (K.slide) { q.slide = o.slide; q.age = 0; q.any = true; q.pierce = true; } for (const f of ['n', 'hp']) if (it[f] !== undefined) q[f] = it[f]; }
}
// ---- Items, part 2 (ROADMAP M2-ITM-02 .. 17): what a type does besides being thrown is data in src/data/item-kinds.js (ITEM_KINDS) ----
export function holdsTool(p) { const h = heldItem(p), K = h && ITEM_KINDS[h.type]; return K && K.tool && (!K.shots || h.n > 0 || (p.attackFrame > 0 && (ownMove(p) || {}).tool === K.tool)) ? K.tool : null; }   // (exact name): the tool p's A moves use; an empty slingshot is just something to throw
function syncTools() { players.forEach(p => { const k = holdsTool(p), o = (p.overs || []).find(q => q.id === 'tool'); if (o && o.use !== 'tool:' + k) dropOverride(p, 'tool'); if (k && (!o || o.use !== 'tool:' + k)) addOverride(p, { id: 'tool', use: 'tool:' + k }); }); }   // (exact name): the held tool's moves are on exactly while it is held
export function drops(k) { return ITEM_WEIGHT[k] === undefined ? 1 : ITEM_WEIGHT[k]; }   // how often a kind falls, next to 1 (creatures: never)
function drawnItem(loot) {   // (exact name): the type of the next item, by weight, one draw of itemRng; loot = out of a container, so no container
  const K = Object.keys(ITEM_TYPES).filter(k => !loot || !ITEM_CONTAINERS.includes(k)), not = rules.without.split(','), W = K.map(k => not.includes(k) ? 0 : drops(k)), all = W.reduce((a, b) => a + b, 0); let d = itemRng() * all; if (!all) return null;   // M2-ITM-01: `without` = the kinds switched off
  for (let i = 0; i < K.length; i++) { d -= W[i]; if (d < 0) return K[i]; } return K[0];
}
export function openItem(type, x, y, owner) {   // (exact name): a container opens: loot, a creature, or a bang; returns which
  const K = ITEM_KINDS[type]; if (K.boom && itemRng() * K.boom < 1) { itemBlast(x, y, owner, ITEM_BOOM); return 'boom'; }
  emit('fx', 'ring', x, y, { dur: 16, color: '#ffd23f', r: 46 }); emit('sfx', 'twinkle');
  if (K.critters) { const c = spawnItem(K.critters[Math.floor(itemRng() * K.critters.length)], x, y - 6, true); if (c) { c.live = { owner }; c.age = 0; c.vy = -5; } return 'critter'; }
  const n = K.all ? K.open : 1 + Math.floor(itemRng() * K.open); for (let i = 0; i < n; i++) { const kind = drawnItem(true), it = kind && spawnItem(kind, x + (i - (n - 1) / 2) * 18, y - 12, true); if (it) { it.vy = -5; it.vx = (i - (n - 1) / 2) * 1.7; } } return 'loot';
}
export function fireSling(p, dir) {   // (exact name) M2-ITM-09: one pebble: an arc, not a line
  const it = heldItem(p); if (!it || !(it.n > 0)) return; it.n--; const P = PEBBLE, up = dir === 'up', d = (dir === 'back' ? -1 : 1) * p.facing;
  spawnProjectile(p, { x: p.x + d * (up ? 8 : 26), y: p.y - (up ? 56 : 22), vx: (up ? P.up[0] : P.vx) * d, vy: up ? P.up[1] : P.vy, g: P.g, life: P.life, r: P.r, dmg: P.dmg, bkb: P.bkb, kbg: P.kbg, kind: 'pebble' }); emit('sfx', 'throw');
}
function stepSlides() {   // (exact name) M2-ITM-10: a sliding skateboard hits the same body again after half a second; a fighter that lands on it stops it
  projectilesTo(projectiles.filter(q => { if (!q.any) return true; if (++q.age % 30 === 0) q.hit = [];
    const p = players.find(o => o.stocks > 0 && !o.onGround && o.vy + o.kbVy > 0 && Math.abs(o.x - q.x) < 20 && o.y + 40 > q.y - q.r - 12 && o.y + 40 < q.y + 4); if (!p || q.age < 8) return true;
    p.vy = -7; p.fastFalling = false; emit('fx', 'ring', q.x, q.y, { dur: 10, color: '#fff', r: 24 }); emit('sfx', 'land'); const it = spawnItem(q.item, q.x, q.y, true); if (it) it.state = 'ground'; return false; }));
}
function hitTargets() {   // (exact name) M3-MODE-02: attacks and shots break the targets of a course
  const M = solo.M, S = solo.S, hit = (x, y, r, dmg) => { const n = S.left, q = M.hit(S, x, y, r, dmg); if (!q) return; if (S.left < n) { emit('fx', 'ring', q.x, q.y, { dur: 18, color: '#ffffff', r: 52 }); emit('fx', 'clank', q.x, q.y); emit('particles', q.x, q.y, 14, 0); emit('sfx', 'twinkle'); } else if (q.dent === 12) emit('sfx', 'block'); };
  players.forEach(p => { if (p.hitSnap) p.hitSnap.list.forEach((h, i) => hit(h.x, h.y, h.r, p.hitSnap.ahs[i].dmg)); }); projectiles.forEach(q => hit(q.x, q.y, q.r || 8, q.dmg || 0));
}
function touchItems() {   // (exact name): items that work on whoever walks into them
  items.filter(it => it.holder < 0 && it.on === undefined && (ITEM_KINDS[it.type] || {}).touch && it.timer > 12).forEach(it => { const p = players.find(q => q.stocks > 0 && !(q.action && q.action.type === 'respawn') && circleHitsCapsule(it.x, it.y, it.r || ITEM_TYPES[it.type].r, hurtCapsule(q))); if (p && items.includes(it)) useItem(p, it); });
}
function hitItems() {   // (exact name) M2-ITM-02: attacks wear a crate down
  players.forEach(p => { const S = p.hitSnap; if (!S) return; items.filter(it => it.holder < 0 && it.hp !== undefined).forEach(it => { const i = S.list.findIndex(h => Math.hypot(h.x - it.x, h.y - Math.max(it.y - 28, Math.min(it.y, h.y))) < h.r + ITEM_TYPES[it.type].r), key = 'item' + it.born; if (i < 0 || (p.hitLog && p.hitLog[key])) return;
    p.hitLog = Object.assign(p.hitLog || {}, { [key]: true }); it.hp -= S.ahs[i].dmg; emit('fx', 'clank', it.x, it.y); emit('sfx', 'block'); if (it.hp <= 0) { itemsTo(items.filter(o => o !== it)); openItem(it.type, it.x, it.y, p.id); } else if ((ITEM_KINDS[it.type] || {}).hang) { it.sway = 14; } else { it.vy = -3; it.vx = p.facing * 1.5; } }); });
}
function walkItem(it, K) {   // (exact name) M2-ITM-07: a boombox left alone gets up and walks; true = it went off
  if (it.state !== 'ground' && !it.walk) return false; it.idle = (it.idle || 0) + 1; if (it.idle < K.walk) return false; const T = ITEM_TYPES[it.type], bang = () => { itemsTo(items.filter(o => o !== it)); itemBlast(it.x, it.y, -1, T); return true; };
  if (!it.walk) { const t = players.filter(q => q.stocks > 0).sort((a, b) => Math.abs(a.x - it.x) - Math.abs(b.x - it.x))[0]; it.walk = t && t.x < it.x ? -1 : 1; emit('sfx', 'horn'); }
  if (it.idle > K.walk + K.fuse || players.some(q => q.stocks > 0 && !isIntangible(q) && circleHitsCapsule(it.x, it.y, T.r + 2, hurtCapsule(q)))) return bang();
  const s = platforms.find(q => it.x >= q.x && it.x <= q.x + q.w && Math.abs(it.y + T.r - surfaceY(q, it.x)) < 3); if (s && (it.x + it.walk * 14 < s.x || it.x + it.walk * 14 > s.x + s.w)) it.walk = -it.walk; it.vx = it.walk * 1.4; return false;
}
function stepCritter(it) {   // (exact name) M2-ITM-17: one update of a creature; what it does depends only on its age and on where everybody is; its owner is never a target
  const K = ITEM_KINDS[it.type], T = ITEM_TYPES[it.type]; if (!it.live) it.live = { owner: -1 }; const own = it.live.owner; it.age = (it.age || 0) + 1; if (it.age > K.life) { emit('fx', 'ring', it.x, it.y, { dur: 14, color: '#fff', r: 30 }); return false; }
  const foes = players.filter(q => q.id !== own && q.stocks > 0 && (own < 0 || teamOf(q) !== teamOf(players[own])) && !isIntangible(q) && !(q.action && q.action.type === 'respawn')).sort((a, b) => Math.hypot(a.x - it.x, a.y - it.y) - Math.hypot(b.x - it.x, b.y - it.y)), t = foes[0], hit = (q, o = {}) => queueHit(projHitter({ owner: own, x: it.x, y: it.y, vx: q.x - it.x || 1 }), q, T.dmg, T.bkb, o.angle === undefined ? 361 : o.angle, T.kbg, o.effect ? { effect: o.effect } : {}), near = r => foes.filter(q => circleHitsCapsule(it.x, it.y, r, hurtCapsule(q)));
  if (K.critter === 'spit') { if (t && it.age % 48 === 24 && Math.abs(t.x - it.x) < 560) { const d = Math.sign(t.x - it.x) || 1; it.face = d; spawnProjectile({ id: own }, { x: it.x + d * 18, y: it.y - 4, vx: d * 6, vy: Math.max(-2.4, Math.min(2.4, (t.y - 10 - it.y) / Math.max(60, Math.abs(t.x - it.x)) * 6)), g: 0, life: 84, r: 9, dmg: T.dmg, bkb: T.bkb, kbg: T.kbg, kind: 'flame' }); emit('sfx', 'throw'); } }
  else if (K.critter === 'bounce') { if (!it.vx) it.vx = t && t.x < it.x ? -5 : 5; const m = stageBox(); if (it.x < m.x + 16) it.vx = 5; else if (it.x > m.x + m.w - 16) it.vx = -5; it.cd = Math.max(0, (it.cd || 0) - 1); const q = !it.cd && near(T.r)[0]; if (q) { hit(q); it.cd = 36; it.vx = -it.vx; } }
  else if (K.critter === 'freeze') { it.vy = 0; if (t) { const d = Math.hypot(t.x - it.x, t.y - 12 - it.y) || 1; it.x += (t.x - it.x) / d * 1.7; it.y += (t.y - 12 - it.y) / d * 1.7; } const q = near(T.r - 4)[0]; if (q) { hit(q, { effect: 'freeze' }); emit('fx', 'ring', it.x, it.y, { dur: 16, color: '#bff4ff', r: 44 }); return false; } }
  else if (K.critter === 'sleep' && it.age % 90 === 45) { emit('fx', 'ring', it.x, it.y, { dur: 22, color: '#d9b8ff', r: 96 }); emit('sfx', 'heal'); near(90).filter(q => q.onGround).forEach(q => hit(q, { effect: 'sleep', angle: 90 })); }
  return true;
}
export function heldItem(p) { return items.find(it => it.holder === p.id) || null; }   // M2-ITM-00b (exact name): the item p holds, else null
export function spawnItem(type, x, y, loot) {   // M2-ITM-00a (exact name): a new free item at (x, y); null when ITEM_MAX are out (loot from a container: ITEM_LOOT_MAX) or the type is unknown
  if (items.length >= (loot ? ITEM_LOOT_MAX : ITEM_MAX) || !ITEM_TYPES[type]) return null;
  const it = { type, x, y, vx: 0, vy: 0, holder: -1, state: 'air', timer: 0 }, K = ITEM_KINDS[type] || {}; if (K.shots || K.jumps) it.n = K.shots || K.jumps; if (K.hp) { it.hp = K.hp; it.born = matchFrames + items.length / 10; }
  items.push(it); return it;
}
// The arcade items' effects. An explosion hits everyone near it, the thrower too (a self-hit credits nobody); it is queued with the update's other hits.
export function itemBlast(x, y, owner, T) {
  emit('fx', 'boom', x, y, { dur: 30, color: '#ffd23f', r: T.blast }); emit('shake', 14); emit('sfx', 'boom');
  players.forEach(op => { if (op.stocks <= 0 || !mayHit(owner, op) || isIntangible(op) || (op.action && op.action.type === 'grabbed') || !circleHitsCapsule(x, y, T.blast, hurtCapsule(op))) return; queueHit(projHitter({ owner: op.id === owner ? -1 : owner, x, y, vx: op.x - x || 1 }), op, T.dmg, T.bkb, 55, T.kbg); });
}
export function useItem(p, it) {   // ramen and the mixtape work the moment they are picked up; true = used, nothing to hold
  { const K = (ITEM_KINDS[it.type] || {}).stuck; if (K) { Object.assign(it, { on: p.id, t: K.t, cd: K.again, live: { owner: -1 } }); emit('sfx', 'throw'); return true; } }   // the hot potato
  const T = ITEM_TYPES[it.type]; if (!T.heal && !T.star && !T.size) return false; itemsTo(items.filter(o => o !== it));
  if (T.size && !(gameMode === 'versus' && (hasSpecial(rules, 'giant') || hasSpecial(rules, 'tiny')))) { const o = (p.overs || []).find(q => q.id === 'size'); if (o && o.use !== 'size:' + T.size) dropOverride(p, 'size'); else addOverride(p, { id: 'size', use: 'size:' + T.size, t: ITEM_SIZE[T.size].t }); emit('sfx', T.size === 'big' ? 'horn' : 'twinkle'); emit('use', p.id, it.type); return true; }   // M2-ITM-14 / 15: the other cup sets it right again
  if (T.heal) { p.hp = Math.max(0, p.hp - T.heal); emit('sfx', 'heal'); } else { p.invincible = Math.max(p.invincible || 0, T.star); emit('sfx', 'star'); }
  emit('use', p.id, it.type); return true;
}
function stepMines() {   // a landed disco ball arms, then waits for company
  items.filter(it => it.live && ITEM_TYPES[it.type].mine).forEach(it => { const T = ITEM_TYPES[it.type]; it.timer = 0; if (++it.fuse < T.arm) return; if (it.fuse === T.arm) emit('sfx', 'twinkle');
    if (it.fuse > 1200 || players.some(p => p.stocks > 0 && !isIntangible(p) && circleHitsCapsule(it.x, it.y, T.sense, hurtCapsule(p)))) { itemsTo(items.filter(o => o !== it)); itemBlast(it.x, it.y, it.live.owner, T); } });
}
export function stepItems() {   // M2-ITM-00a (exact name): the spawn schedule (a pure function of matchFrames and itemRng), then gravity and landing for every free item
  stepSlides(); stepInk(gadgetApi); stepWorn(gadgetApi);
  projectilesTo(projectiles.filter(q => { if (!q.item || !q.rest) return true; const T = ITEM_TYPES[q.item], K = ITEM_KINDS[q.item] || {}; if (T.blast && !T.mine) { itemBlast(q.x, q.y, q.owner, T); return false; } if (K.critters || (K.open && (!K.hp || q.hard))) { openItem(q.item, q.x, q.y, q.owner); return false; } const it = spawnItem(q.item, q.x, q.y); if (it) { it.state = 'ground'; for (const f of ['n', 'hp']) if (q[f] !== undefined) it[f] = q[f]; if (T.mine) { it.live = { owner: q.owner }; it.fuse = 0; } if (K.wakes) Object.assign(it, { live: { owner: q.owner }, age: 0, cd: 0, n: K.n, face: q.face || 1, born: matchFrames + items.length / 10 }); } return false; }));   // M2-ITM-00c: a thrown item that came to rest is an item again (same update, before the hit pass)
  const every = solo ? 0 : ITEM_FREQ[settings.items] || 0;   // a solo mode brings its own
  const due = every > 0 && matchFrames - itemLastF >= every; if (due) itemLastFTo(matchFrames);   // M2-ITM-00h (exact name itemLastF): a spawn due on a skipped update comes on the next one
  if (due && items.length + projectiles.filter(q => q.item).length < ITEM_MAX) { const P = platforms.filter(q => !q.away && !q.ink), s = P[Math.floor(itemRng() * P.length)], type = drawnItem(); if (type && (ITEM_KINDS[type] || {}).hang) spawnItem(type, platforms[0].x + platforms[0].w * (0.25 + 0.5 * itemRng()), platforms[0].y - 205); else if (type) spawnItem(type, s.x + 20 + itemRng() * (s.w - 40), s.y - 150); }
  stepMines(); hitItems(); touchItems(); if (solo && solo.S.targets) hitTargets(); stepPillars();
  const bz = blastZone();
  itemsTo(items.filter(it => {
    if (it.holder >= 0) { const h = players[it.holder]; it.x = h.x + h.facing * 14; it.y = h.y - 4; return true; }   // M2-ITM-00b: a held item sits in front of its holder
    const K = ITEM_KINDS[it.type] || {}; if (it.on !== undefined || K.hang) { it.timer++; return stepLoose(it, K, gadgetApi) && it.timer < ITEM_LIFE; } if (it.live && K.wakes) { it.timer = 0; if (!stepLoose(it, K, gadgetApi)) return false; }
    if (K.critter) { it.timer = 0; if (!stepCritter(it)) return false; if (K.critter === 'freeze') return true; } if (K.walk && walkItem(it, K)) return false; if (K.hop && !it.vx) it.vx = K.roll * (it.x < platforms[0].x + platforms[0].w / 2 ? 1 : -1);
    it.timer++; const py = it.y, r = ITEM_TYPES[it.type].r; it.vy = Math.min(ITEM_FALL, it.vy + ITEM_GRAV); it.x += it.vx; it.y += it.vy; it.state = 'air';
    for (const s of platforms) if (it.x > s.x && it.x < s.x + s.w && !holed(s, it.x) && py + r <= surfaceY(s, it.x) + 0.01 && it.y + r >= surfaceY(s, it.x)) { it.y = surfaceY(s, it.x) - r; if (K.hop || K.critter === 'bounce') { it.vy = -(K.hop || 8.5); break; } it.vx = 0; it.vy = 0; it.state = 'ground'; break; }
    if (K.hop) { const m = stageBox(); if (it.x < m.x + 12) it.vx = K.roll; else if (it.x > m.x + m.w - 12) it.vx = -K.roll; }   // the mixtape stays over the stage
    return it.y < bz.bottom && it.timer < ITEM_LIFE; // M2-ITM-00e: despawn
  }));
  syncTools();
}
export function thrownHits() {   // M3-ENG-07 (exact name): for 10 updates a thrown body hits everybody it flies into, for half the throw's damage; never the thrower
  players.forEach(v => {
    const T = v.thrown; if (!T) return; if (v.hitstop > 0) return; if (T.t-- <= 0 || v.stocks <= 0) { v.thrown = null; return; }
    players.forEach(op => { if (op === v || op.id === T.by || T.hit.includes(op.id) || op.stocks <= 0 || !mayHit(T.by, op) || isIntangible(op) || (op.action && op.action.type === 'grabbed') || !circleHitsCapsule(v.x, v.y - 8, 24, hurtCapsule(op))) return;
      T.hit.push(op.id); queueHit(projHitter({ owner: T.by, x: v.x, y: v.y, vx: v.vx + v.kbVx || op.x - v.x }), op, T.dmg, 30, 361, 60); });
  });
}

// Behaviours of special moves, continued (src/sim/specials.js has the hooks and the rules): Boing, Rook, Mop, Snowball, Doodle, Hive (ROADMAP M2-FTR-MORE, owner decision 47).
import { Math } from './exact.js';
import { ownOf, clampTo, crewFoes, crewNew } from './crew-kit.js';
import { towerHome } from './crew-a.js';

export const stickOf = p => { const i = p.input || {}; return [i.stickX || 0, i.stickY || 0, i]; };
export const calmDown = (p, m, f, v = 2.4) => { if (f > m.startup) return; if (p.onGround) p.vx *= 0.82; else { p.vy = Math.min(p.vy, v); p.vx *= 0.96; } };
export const touchDown = (p, m, S) => { if (p.attackFrame <= m.startup) return true; S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag || 14 }); return true; };
// The nearest of 16 directions to the stick, or null when it is at rest.
export function way16(x, y) { if (Math.hypot(x, y) < 0.3) return null; const a = Math.round(Math.atan2(y, x) / (Math.PI / 8)) * (Math.PI / 8); return [Math.cos(a), Math.sin(a)]; }

export const SPECIALS_A = {
  // ---- Boing ----
  // Three hops, each higher and harder than the one before; whoever is under him is a floor like any other. Let go of the stick, or hold it back, and he stops after the hop he is on.
  hopalong: { onFrame(p, f, m, S) {
    if (f === 1) { p.sp = { n: 0, t: 0, k: 1 }; p.fastFalling = false; } if (!p.sp) return; calmDown(p, m, f, 1.4); if (f <= m.startup) return; const x = stickOf(p)[0], n = p.sp.n;
    if (f === m.startup + 1) { p.vy = -(7 + 2.4 * n); p.onGround = false; p.sp.t = 0; p.sp.dmg = m.dmg + 3 * n; S.emit('sfx', 'boing'); S.emit('fx', 'ring', p.x, p.y + 38, { dur: 10, color: S.pink, r: 28 + 8 * n }); }
    if (f > m.startup + m.active) { p.vx *= 0.96; return; } p.vx = p.facing * m.selfVel * (x * p.facing < -0.3 ? 0.55 : 1); p.sp.k = p.vy < -2 ? 0 : 1; if (f === m.startup + m.active && ++p.sp.t < 90) p.attackFrame--;
  }, onHit(p, v, m) { if (!p.sp) return; p.vy = -(9 + 1.6 * p.sp.n); p.sp.n = Math.min(3, p.sp.n + 1); p.fastFalling = false; p.hitLog = {}; p.sp.dmg = m.dmg + 3 * p.sp.n; },
  onLand(p, m, S) { if (p.attackFrame <= m.startup || !p.sp) return true; const x = stickOf(p)[0]; if (++p.sp.n < 3 && x * p.facing > -0.3) { p.attackFrame = m.startup; p.hitLog = {}; return true; } S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true; } },
  // Straight up as if the ground had thrown him; on the way down his boots are the first thing to arrive, and a head under them throws him up again, higher every time.
  skyspring: { onFrame(p, f, m, S) {
    if (f === 1) { p.sp = { n: 0, k: 3 }; p.fastFalling = false; } if (!p.sp) return; calmDown(p, m, f, 1.2); if (f <= m.startup) return; const x = stickOf(p)[0];
    if (f === m.startup + 1) { p.vy = -m.rise; p.vx = x * 3.6; p.onGround = false; p.sp.k = 0; S.emit('sfx', 'boing'); S.emit('fx', 'shock', p.x, p.y + 40, { dur: 14, color: S.pink, r: 54 }); }
    p.vx = clampTo(p.vx + x * 0.34, -4.4, 4.4); if (f === m.startup + m.active && p.vy > 0) p.helpless = false;
  }, onHit(p, v, m, S) { if (!p.sp || p.vy < 0) return; p.sp.n++; p.vy = -Math.min(19, 13 + 2 * p.sp.n); p.fastFalling = false; p.hitLog = {}; S.emit('sfx', 'boing'); } },
  // Down air: both soles; a head under them is as good as the ground (m.bounce).
  pogo: { onHit(p, v, m, S) { S.endAttack(p); p.onGround = false; p.vy = -m.bounce; p.fastFalling = false; p.airOnce = false; S.emit('sfx', 'boing'); S.emit('fx', 'ring', p.x, p.y + 38, { dur: 12, color: S.pink, r: 36 }); } },
  // Sits down on himself: held, the spring goes together in three steps (8, 26, 48 updates); let go he is a shot, in the direction of the stick.
  coil: { onFrame(p, f, m, S) {
    const [x, y, i] = stickOf(p), L = m.launch;
    if (p.variant === 'go') {
      if (f === 1) { let d = way16(x, y) || [0, -1]; if (p.onGround && d[1] > 0) d = [Math.sign(d[0]) || p.facing, 0]; const k = p.sp ? p.sp.k : 0; p.sp = { dx: d[0], dy: d[1], k: 0, n: k, dmg: L.dmg[k], tilt: Math.atan2(d[0], -d[1]) * 180 / Math.PI }; if (Math.abs(d[0]) > 0.1) p.facing = Math.sign(d[0]); p.onGround = false; S.emit('sfx', 'boing'); S.emit('fx', 'ring', p.x, p.y, { dur: 16, color: S.pink, r: 40 + 20 * k }); if (k > 1) S.emit('shake', 2 * k); }
      if (!p.sp) return; const v = L.speed[p.sp.n]; if (f <= L.frames[p.sp.n]) { p.vx = p.sp.dx * v; p.vy = p.sp.dy * v; p.noGrav = true; p.fastFalling = false; if (f % 2) S.emit('particles', p.x, p.y + 10, 1, 0, [S.pink, S.hot, '#fff']); } else if (f === L.frames[p.sp.n] + 1) { p.vx *= 0.45; p.vy *= 0.45; p.sp.tilt = undefined; } return;
    }
    if (f === 1) p.sp = { k: 0, n: 0 }; if (!p.sp) return; if (p.onGround) p.vx *= 0.8; else { p.vy = Math.min(p.vy, 2.6); p.vx *= 0.96; } if (f !== m.holdAt) return;
    if (i.specialHeld && p.sp.n < 78) { p.attackFrame--; p.sp.n++; const k = p.sp.n >= 48 ? 3 : p.sp.n >= 26 ? 2 : p.sp.n >= 8 ? 1 : 0; if (k !== p.sp.k) { p.sp.k = k; S.emit('sfx', 'key', 0.8 + 0.5 * k); S.emit('fx', 'ring', p.x, p.y + 24, { dur: 12, color: S.pink, r: 22 + 9 * k }); if (k === 3) { p.twinkle = 30; S.emit('sfx', 'twinkle'); } } } else { p.variant = 'go'; p.attackFrame = 0; p.hitLog = {}; }
  }, onLand(p, m, S) { if (p.variant !== 'go' || p.attackFrame < 4) return true; S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true; } },

  // ---- Rook ----
  // The shield leaves his arm (variant `bare` when it has left already: a step and a thrust).
  castle: { onStart(p) { if (ownOf(p).bare) p.variant = 'bare'; }, onFrame(p, f, m, S) {
    calmDown(p, m, f); if (p.variant === 'bare') { if (f > m.startup && f <= m.startup + m.active) p.vx = p.facing * m.selfVel; return; } if (f !== m.startup + 1) return;
    const y = stickOf(p)[1], G = S.G, old = G.crew(p, 'tower'); if (old) G.gone(old); crewNew(p, G, S, 'tower', { x: p.x + p.facing * 34, y: p.y + 8, r: 17, vx: p.facing * m.shot, vy: p.onGround ? -1.5 + y * 2 : -2.5 + y * 3 }); if (p.s.trait === 'rook') { ownOf(p).bare = 1; G.over(p, { id: 'stance', use: 'rook:bare' }); } S.emit('sfx', 'throw'); S.emit('shake', 3);
  } },
  // Down on the shield and off: it goes where he was looking, and what comes from the front hits iron. Jump or shield = off it. Bare: a dash with the sword in front.
  sled: { onStart(p) { if (ownOf(p).bare) p.variant = 'bare'; }, onFrame(p, f, m, S) {
    const i = p.input || {}; if (f === 1) { p.sp = { v: 0 }; p.fastFalling = false; } if (!p.sp) return; calmDown(p, m, f, 1); if (f <= m.startup) return; if (p.variant === 'bare') { if (f <= m.startup + m.active) { p.vx = p.facing * m.selfVel; if (!p.onGround) { p.vy = Math.min(p.vy, 0.4); p.noGrav = true; } S.emit('fx', 'streak', p.x - p.facing * 10, p.y - 18, { dur: 8, color: S.pink, dir: p.facing }); } else p.vx *= 0.86; return; }
    if (f === m.startup + 1) { p.sp.v = m.selfVel; if (p.onGround) p.vy = 0; S.emit('sfx', 'throw'); } if (f > m.startup + m.active) { p.vx *= 0.92; return; } p.sp.v = Math.max(4, p.sp.v * 0.988); p.vx = p.facing * p.sp.v; if (p.onGround && f % 3 === 0) S.emit('particles', p.x - p.facing * 20, p.y + 38, 1, -p.facing, ['#ffe9a0', '#ffffff', '#c9d2e8']);
    if (f > m.startup + 6 && (i.jumpPressed || i.shieldPressed || i.specialPressed)) { S.endAttack(p); if (i.jumpPressed && p.onGround) { p.vy = -13; p.onGround = false; } }
  }, onHit(p, v, m, S) { if (p.variant) return; S.endAttack(p); p.onGround = false; p.vy = -7.5; p.vx = -p.facing * 3; }, onLand() { return true; } },
  // Up behind the shield; bare he turns around his sword.
  lift: { onStart(p) { if (ownOf(p).bare) p.variant = 'bare'; }, onFrame(p, f, m, S) {
    const x = stickOf(p)[0]; calmDown(p, m, f, 1.2); if (f <= m.startup) return; if (f === m.startup + 1) { p.vy = -m.rise; p.vx = x * 4; p.onGround = false; p.fastFalling = false; S.emit('sfx', 'jump', p.fighter); S.emit('fx', 'shock', p.x, p.y + 40, { dur: 12, color: S.pink, r: 46 }); }
    if (f <= m.startup + m.active) { p.vx = clampTo(p.vx + x * 0.3, -4.6, 4.6); if (p.variant && f % 6 === 1) S.emit('sfx', 'swing', false, p.fighter); }
  } },
  // Plants the shield for as long as B is held: nothing gets through from the front (TRAITS.rook); letting go is a blow with it (variant `bash`). Bare: a whistle, and the shield comes home, through whoever is in its way.
  plant: { onStart(p) { p.variant = ownOf(p).bare ? 'bare' : null; }, onFrame(p, f, m, S) {
    if (p.onGround) p.vx *= 0.7; else p.vy = Math.min(p.vy, 5); const i = p.input || {}, G = S.G;
    if (p.variant === 'bare') { if (f === m.startup + 1) { const q = G.crew(p, 'tower'); S.emit('sfx', 'twinkle'); if (q) { q.home = 1; q.bit = {}; } else if (ownOf(p).back > 40) ownOf(p).back = 40; } return; }
    if (p.variant) { if (f === m.startup + 1) { p.vx = p.facing * 6; S.emit('fx', 'ring', p.x + p.facing * 34, p.y - 12, { dur: 12, color: S.pink, r: 44 }); } return; }
    if (f === 1) p.sp = { n: 0 }; if (f === 5) S.emit('sfx', 'land', p.fighter); if (f === m.holdAt && p.sp) { if (i.specialHeld && ++p.sp.n < 90) p.attackFrame--; else { p.variant = 'bash'; p.attackFrame = 0; p.hitLog = {}; } }
  }, onLand() { return true; } },

  // ---- Mop ----
  // Wipes: a shot that meets the mop ends in the bucket (the circle has `store`). With B held he works the pump: a line of water every m.pump updates.
  wipe: { onFrame(p, f, m, S) {
    const i = p.input || {}, n = p.stored ? p.stored.n : 0; if (f === 1) p.sp = { t: 0 }; if (!p.sp) return; if (p.onGround) p.vx *= 0.84; else p.vy = Math.min(p.vy, 3); if (f === m.startup + 1) S.emit('sfx', 'swing', false, p.fighter);
    if (f === m.holdAt && i.specialHeld && n < 3) { p.attackFrame--; if (++p.sp.t % m.pump === 0) { p.stored = { n: n + 1, d: p.stored ? p.stored.d : 0 }; S.emit('sfx', 'puff'); S.emit('sfx', 'key', 1 + 0.25 * n); S.emit('particles', p.x - p.facing * 16, p.y + 4, 4, 0, ['#bff0ff', '#6fd0ff', '#fff']); if (n + 1 === 3) { p.twinkle = 30; S.emit('sfx', 'twinkle'); } } }
  }, onLand() { return true; } },
  // The bucket, and what is in it: 0 lines = the last drops, 3 = a wall of water.
  slosh: { onFrame(p, f, m, S) {
    calmDown(p, m, f); if (f !== m.startup + 1) return; const n = p.stored ? p.stored.n : 0, extra = p.stored ? Math.min(8, p.stored.d * 0.25) : 0, B = m.pour; p.stored = null;
    S.spawnProjectile(p, { kind: 'slosh', x: p.x + p.facing * 34, y: p.y - 14, vx: p.facing * (B.speed + 1.7 * n), vy: -B.up, g: B.g, r: B.r[n], life: B.life + 5 * n, dmg: B.dmg[n] + extra, bkb: B.bkb[n], kbg: B.kbg, angle: B.angle, pierce: n > 0, clanks: n < 2, ground: 'destroy' }); p.vx -= p.facing * 2 * n; S.emit('sfx', n > 1 ? 'boom' : 'throw'); S.emit('particles', p.x + p.facing * 30, p.y - 10, 5 + 6 * n, p.facing, ['#bff0ff', '#6fd0ff', '#ffffff']); if (n > 2) S.emit('shake', 5);
  }, onLand() { return true; } },
  // Puts the sign down; the old one goes.
  wetfloor: { onFrame(p, f, m, S) {
    calmDown(p, m, f); if (f !== m.startup + 1) return; const G = S.G, old = G.crew(p, 'sign'); if (old) G.gone(old); crewNew(p, G, S, 'sign', { x: p.x + p.facing * 30, y: p.y + 10, r: 16, vx: p.onGround ? 0 : p.facing * 2, life: m.shot.life, more: { wide: m.shot.wide, hp: 3 } }); S.emit('sfx', 'land', p.fighter);
  }, onLand() { return true; } },

  // ---- Snowball ----
  // His head goes, and with B again (from m.again on, or any time while it rolls) the rest of him goes after it: variant `after`, which comes out where the head is.
  headsup: { onStart(p, m, S) { if (ownOf(p).head && S.G.crew(p, 'snowhead')) p.variant = 'after'; }, onFrame(p, f, m, S) {
    const G = S.G, o = ownOf(p);
    if (p.variant === 'after') {
      const q = G.crew(p, 'snowhead'); if (f === 1) p.sp = { gone: true }; if (!p.sp) return; p.vx *= 0.6; p.noGrav = true; p.vy = 0; if (f <= m.startup) { if (f === 1) S.emit('fx', 'puff', p.x, p.y, { dur: 24, color: '#ffffff', r: 40 }); return; }
      if (f === m.startup + 1) { p.sp = { gone: false }; if (q) { p.x = q.x; p.y = q.rest ? q.y + q.r - 40 : q.y - 6; p.facing = Math.sign(q.vx) || p.facing; p.onGround = false; p.vy = -5; G.gone(q); } o.head = 0; S.emit('fx', 'puff', p.x, p.y, { dur: 22, color: '#ffffff', r: 44 }); S.emit('sfx', 'land', p.fighter); } return;
    }
    calmDown(p, m, f); if (f !== m.startup + 1) return; const y = stickOf(p)[1], k = o.k === undefined ? 1 : o.k; o.head = 1; crewNew(p, G, S, 'snowhead', { calm: true, x: p.x + p.facing * 26, y: p.y - 46, r: 12 + 2 * k, vx: p.facing * m.shot.speed, vy: -m.shot.up + y * 4, more: { dmg: m.dmg + 2 * k } }); S.emit('sfx', 'throw');
  }, onEnd(p) { if (p.sp && p.sp.gone) p.sp.gone = false; } },
  // Rolls, and what lies on the ground comes along: he grows. A hit throws him back up.
  packsnow: { onFrame(p, f, m, S) {
    const o = ownOf(p), x = stickOf(p)[0], i = p.input || {}; if (f === 1) { p.sp = { v: 0, tilt: 0 }; p.fastFalling = false; } if (!p.sp) return; calmDown(p, m, f, 2); if (f <= m.startup) { p.sp.tilt = (p.sp.tilt + p.facing * 14) % 360; return; } if (f > m.startup + m.active) { p.vx *= 0.92; p.sp.tilt = undefined; return; }
    p.sp.v = Math.min(m.most, (p.sp.v || m.selfVel) + 0.13); if (x * p.facing < -0.5) p.sp.v = Math.max(2.5, p.sp.v - 0.5); p.vx = p.facing * p.sp.v; p.sp.tilt = (p.sp.tilt + p.facing * p.sp.v * 2.6) % 360; p.sp.dmg = Math.round((m.dmg + p.sp.v * 0.45) * (0.8 + 0.2 * (o.k === undefined ? 1 : o.k)));
    if (p.onGround) { o.m = Math.min(100, (o.m === undefined ? 50 : o.m) + 0.85); if (f % 4 === 0) S.emit('particles', p.x - p.facing * 18, p.y + 36, 1, 0, ['#ffffff', '#dcecff']); } if (f > m.startup + 8 && i.jumpPressed) { const v = p.vx; S.endAttack(p); if (p.onGround) { p.vy = -12; p.onGround = false; } p.vx = v * 0.7; return; }
    if (f === m.startup + m.active && i.specialHeld && !p.sp.long) { p.sp.long = 1; p.attackFrame -= Math.floor(m.active * 0.6); p.hitLog = {}; }
  }, onHit(p, v, m, S) { S.endAttack(p); p.onGround = false; p.vy = -7.5; p.vx = -p.facing * 3; }, onLand() { return true; } },
  // A column of snow under him: the less of him there is, the higher it throws him.
  geyser: { onFrame(p, f, m, S) {
    const x = stickOf(p)[0], k = ownOf(p).k === undefined ? 1 : ownOf(p).k; calmDown(p, m, f, 1.2); if (f <= m.startup) return; if (f === m.startup + 1) { p.vy = -(m.rise + 1.5 * (1 - k)); p.vx = x * 4; p.onGround = false; p.fastFalling = false; S.emit('sfx', 'puff'); S.emit('fx', 'puff', p.x, p.y + 40, { dur: 26, color: '#ffffff', r: 46 }); }
    if (f <= m.startup + m.active) { p.vx = clampTo(p.vx + x * 0.32, -4.8, 4.8); if (f % 2) S.emit('particles', p.x, p.y + 40, 2, 0, ['#ffffff', '#dcecff', '#a9cdf0']); }
  } },
  // Shakes off a whole size of himself. The smallest one has nothing to give but a puff (variant `s0`).
  shakeoff: { onStart(p) { const k = ownOf(p).k; p.variant = 's' + (k === undefined ? 1 : k); }, onFrame(p, f, m, S) {
    calmDown(p, m, f); if (f !== m.startup + 1) return; const o = ownOf(p), k = o.k === undefined ? 1 : o.k, r = m.hitboxes[0].r; if (k) o.m = k === 2 ? 50 : 16; S.emit('fx', 'ring', p.x, p.y - 8, { dur: 16, color: '#ffffff', r: r * 1.3 }); S.emit('particles', p.x, p.y - 8, 8 + 8 * k, 0, ['#ffffff', '#dcecff', '#a9cdf0']); S.emit('sfx', k > 1 ? 'boom' : 'puff'); if (k > 1) S.emit('shake', 6);
  }, onLand() { return true; } },

  // ---- Doodle ----
  // One stroke of the pen for as long as B is held (m.ink.most pieces of m.ink.step updates): the tip runs ahead, the stick bends it, and what it leaves is ground for m.ink.t updates, drying from where it began.
  stroke: { onFrame(p, f, m, S) {
    const [, y, i] = stickOf(p), G = S.G, K = m.ink; if (p.onGround) p.vx *= 0.7; else { p.vy = Math.min(p.vy, f <= m.startup ? 1.6 : 0.9); p.vx *= 0.9; } if (f <= m.startup) return;
    if (f === m.startup + 1) { let old = false; for (const q of G.platforms()) if (q.stroke === p.id) { q.ink = 0; old = true; } if (old) G.thin(); p.sp = { x: p.x + p.facing * 32, y: p.y + K.dy, s: 0, n: 0, t: 0, x0: p.x + p.facing * 32, y0: p.y + K.dy, draw: true }; S.emit('sfx', 'swing', false, p.fighter); return; }
    const T = p.sp; if (!T || !T.draw) return; if (f > m.startup + m.active) { p.sp = null; return; } T.s += (clampTo(y, -1, 1) * K.bend - T.s) * 0.2; T.x += p.facing * K.speed; T.y += T.s * K.speed; if (f % 3 === 0) S.emit('particles', T.x, T.y, 1, 0, ['#14162a', S.pink]);
    if (++T.t >= K.step) { const l = p.facing > 0, w = Math.abs(T.x - T.x0), dy = T.y - T.y0, slope = clampTo(l ? dy / w : -dy / w, -0.9, 0.9); G.line({ x: l ? T.x0 : T.x, y: l ? T.y0 : T.y0 + dy, w: w + 0.5, h: 10, main: false, soft: true, slope, motion: null, ink: K.t + T.n * 5, full: K.t + T.n * 5, by: p.id, stroke: p.id }); T.x0 = T.x; T.y0 = T.y; T.t = 0; T.n++; S.emit('sfx', 'key', 1.4 + 0.06 * T.n); if (T.n >= K.most || !i.specialHeld) { p.sp = null; p.attackFrame = m.startup + m.active; return; } }
    if (f === m.startup + m.active - 1) p.attackFrame--;
  }, onLand() { return true; } },
  // Under his feet a line that holds for a second, and off it he goes.
  spinnaker: { onFrame(p, f, m, S) {
    const x = stickOf(p)[0], K = m.ink, G = S.G; calmDown(p, m, f, 1); if (f <= m.startup) return; if (f === m.startup + 1) { if (!p.onGround) { G.line({ x: p.x - K.w / 2, y: p.y + 48, w: K.w, h: 10, main: false, soft: true, slope: 0, motion: null, ink: K.t, full: K.t, by: p.id }); } p.vy = -m.rise; p.vx = x * 4.4; p.onGround = false; p.fastFalling = false; S.emit('sfx', 'jump', p.fighter); S.emit('fx', 'ring', p.x, p.y + 42, { dur: 12, color: '#14162a', r: 40 }); }
    if (f <= m.startup + m.active) { p.vx = clampTo(p.vx + x * 0.32, -5, 5); if (f % 2) S.emit('particles', p.x, p.y + 34, 1, 0, ['#14162a', S.pink]); }
  } },
  // The ink of his stroke is wet again all at once and goes up under whoever stands on it (variant `wet`); without a stroke a blot in front of him.
  blot: { onStart(p, m, S) { p.variant = S.G.platforms().some(q => q.stroke === p.id && q.ink > 0) ? 'wet' : null; }, onFrame(p, f, m, S) {
    calmDown(p, m, f); if (f !== m.startup + 1) return; const G = S.G, L = G.platforms().filter(q => q.stroke === p.id && q.ink > 0); if (p.variant !== 'wet') { S.emit('fx', 'shock', p.x + p.facing * 30, p.y + 36, { dur: 14, color: '#14162a', r: 44 }); S.emit('sfx', 'puff'); return; }
    const hit = {}; for (const q of L) { const x = q.x + q.w / 2, y = q.y + (q.slope || 0) * q.w / 2; S.emit('fx', 'ring', x, y - 16, { dur: 16, color: '#14162a', r: 30 }); S.emit('particles', x, y - 6, 5, 0, ['#14162a', '#3a4166', S.pink]); for (const v of G.foes(p)) { if (hit[v.id] || !G.free(v) || !G.near(x, y - 22, 25, v)) continue; hit[v.id] = 1; G.strike(p.id, v, m.burst, x, y + 10); } q.ink = 0; } if (L.length) G.thin(); S.emit('sfx', 'boom'); S.emit('shake', 4);
  }, onLand() { return true; } },

  // ---- Hive ----
  // Sends the swarm where the stick points; if it is out there already it makes a fist and hits, in the direction of the stick. B held = it comes home.
  sendswarm: { onFrame(p, f, m, S) {
    calmDown(p, m, f); const [x, y, i] = stickOf(p), G = S.G; let q = G.crew(p, 'swarm'); if (f === m.startup + m.active + 8 && i.specialHeld && q && (q.st === 'go' || q.st === 'stay')) { q.st = 'home'; S.emit('sfx', 'key', 1.8); return; } if (f !== m.startup + 1) return;
    if (!q) q = crewNew(p, G, S, 'swarm', { x: p.x, y: p.y - 60, r: 20, ground: 'pass', life: p.s.trait === 'hive' ? 1e6 : 260, more: { st: 'home', t: 0 } }); if (!q || q.st === 'lost' || q.st === 'fist') { S.emit('sfx', 'puff'); return; } const d = way16(x, y) || [p.facing, 0];
    if (q.st === 'stay' || q.st === 'go') { q.st = 'fist'; q.t = 28; const v = crewFoes(q, G).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0], h = way16(x, y) || (v && Math.hypot(v.x - q.x, v.y - q.y) < 150 ? way16(v.x - q.x, v.y - 14 - q.y) : null) || [p.facing, 0]; q.dx = h[0]; q.dy = h[1]; S.emit('sfx', 'key', 0.8); }
    else { q.st = 'go'; q.t = 34; q.x = p.x + d[0] * 24; q.y = p.y - 24 + d[1] * 24; q.vx = d[0] * m.shot; q.vy = d[1] * m.shot; q.bit = {}; S.emit('sfx', 'throw'); }
  }, onLand() { return true; } },
  honeypot: { onFrame(p, f, m, S) { calmDown(p, m, f); if (f !== m.startup + 1) return; const G = S.G, y = stickOf(p)[1], old = G.crew(p, 'honey'); if (old) G.gone(old); crewNew(p, G, S, 'honey', { x: p.x + p.facing * 26, y: p.y - 26, r: 10, vx: p.facing * m.shot.speed, vy: -m.shot.up + y * 3, life: 600 }); S.emit('sfx', 'throw'); }, onLand() { return true; } },
  // The swarm takes him by the shoulders: m.fly updates in any direction. If it is lost or far away it is no more than a hop.
  airlift: { onStart(p, m, S) { const q = S.G.crew(p, 'swarm'); if (!q || q.st === 'lost' || Math.hypot(q.x - p.x, q.y - p.y) > 340) p.variant = 'alone'; }, onFrame(p, f, m, S) {
    const [x, y, i] = stickOf(p), q = S.G.crew(p, 'swarm'); if (f === 1) { p.sp = { n: 0 }; p.fastFalling = false; } if (!p.sp) return; calmDown(p, m, f, 1.2); if (p.variant === 'alone') { if (f === m.startup + 1) { p.vy = -m.rise; p.vx = x * 4; p.onGround = false; } return; }
    if (q && q.st !== 'lost') { q.st = 'home'; q.x += (p.x - q.x) * 0.4; q.y += (p.y - 62 - q.y) * 0.4; } if (f <= m.startup) return; if (f === m.startup + 1) { p.onGround = false; p.vy = -8; S.emit('sfx', 'jump', p.fighter); } if (f > m.startup + m.active) return;
    p.noGrav = true; p.vx = clampTo(p.vx + x * 0.6, -5.6, 5.6) * 0.98; p.vy = clampTo(p.vy + (Math.abs(y) > 0.2 ? y : -0.55) * 0.62, -7.4, 4); if (f % 12 === 0) S.emit('sfx', 'key', 2.2); if (p.sp.n > 14 && (i.attackPressed || i.shieldPressed || i.specialPressed)) { p.attackFrame = m.startup + m.active; return; } if (f === m.startup + m.active && ++p.sp.n < m.fly) p.attackFrame--; else p.sp.n++;
  }, onLand(p, m, S) { return touchDown(p, m, S); } },
  // Smoke in front of him; the swarm comes home and is quiet.
  smoker: { onFrame(p, f, m, S) { calmDown(p, m, f); if (f !== m.startup + 1) return; const q = S.G.crew(p, 'swarm'); if (q && q.st !== 'home') { q.st = 'home'; q.t = 0; } for (let k = 0; k < 3; k++) S.emit('fx', 'puff', p.x + p.facing * (28 + 20 * k), p.y - 22 - 6 * k, { dur: 22 + 5 * k, color: '#e9e4f4', r: 20 + 7 * k }); S.emit('sfx', 'hiss'); }, onLand() { return true; } },
};

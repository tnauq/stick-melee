// Special-move behaviours (ROADMAP M2-ENG-02): what a special does besides its hitboxes. A move names one with `special: '<key>'`;
// the four B moves of the shared table use SPECIAL_DEFAULT. Every hook is optional:
//   onStart(p, m, S)     the press (p.attackFrame is 1)              onHit(p, victim, m, S)  a hit of the move just landed
//   onFrame(p, f, m, S)  each update, before the hitboxes of frame f   onLand(p, m, S)         touched down; return true = the move goes on
//   onEnd(p, S)          the move is over, for whatever reason (also when its user is hit)
// m = atkData(p); S = the sim's functions (simApi in index.html). A behaviour changes only its own player and calls S; what it
// has to remember goes into p.sp (plain data, cleared when a move starts and ends), so snapshots and rollback carry it.
import { Math } from './exact.js';
import { SPECIALS_A } from './specials-a.js';
import { SPECIALS_B } from './specials-b.js';
import { SPECIALS_C } from './specials-c.js';
export const SPECIAL_DEFAULT = { nspecial: 'burst', sspecial: 'lunge', uspecial: 'rise', dspecial: 'stomp' };

// The nearest of 16 directions to the stick (up when it is at rest), as a unit vector.
export function aim16(x, y) {
  if (Math.hypot(x, y) < 0.3) return [0, -1];
  const a = Math.round(Math.atan2(y, x) / (Math.PI / 8)) * (Math.PI / 8);
  return [Math.cos(a), Math.sin(a)];
}

// Something that is collected while B is held and stays (`p.stored.n`, m.most at most, one more each time the updates m.step have run): shield puts it away, letting go starts the variant `go`.
function collect(p, f, m, S) {
  const i = p.input || {}, n = p.stored ? p.stored.n : 0; if (f > 4 && (i.shieldPressed || (i.shield && p.onGround))) { S.endAttack(p); return; }
  if (f > 4 && !i.specialHeld) { p.variant = 'go'; p.attackFrame = 0; p.hitLog = {}; return; }
  if (f >= m.step[1]) { p.attackFrame = m.step[0] - 1; if (n < m.most) { p.stored = { n: n + 1, d: 0 }; S.emit('sfx', 'key', 1.2 + n * 0.12); if (n + 1 === m.most) { p.twinkle = 30; S.emit('sfx', 'twinkle'); } } }
}
// Hanging on a line that has caught a ledge (p.sp.got): pulled there, then the ledge grab does the rest; after 30 updates it lets go.
function reelIn(p, m, S) {
  const T = p.sp, dx = T.got.x - p.x, dy = T.got.y - p.y, d = Math.hypot(dx, dy) || 1; T.x = T.got.x; T.y = T.got.y + 22; p.noGrav = true; p.fastFalling = false; if (++T.n > 30) { S.endAttack(p); return; }
  if (d < 26) { p.vx = 0; p.vy = 0.5; } else { p.vx = dx / d * 14; p.vy = dy / d * 14; } p.attackFrame = Math.min(p.attackFrame, m.startup + m.active - 1);
}

export const SPECIALS = {
  gadget: { onFrame(p, f, m, S) { S.gadget(p, f, m); }, onEnd(p, S) { S.gadgetEnd(p); } },   // a tool in hand (src/sim/gadgets.js)
  // ---- the shared kit (Stick, Brick, Zip) ----
  burst: { onFrame(p, f, m, S) { if (p.hand && f === m.startup + 1) S.emit('fx', 'ring', p.hand.x, p.hand.y, { dur: 14, color: S.pink, r: p.heavy ? 55 : 40 }); } },
  lunge: { onFrame(p, f, m, S) { if (f <= m.startup || f > m.startup + m.active) return; if (p.hand) S.emit('fx', 'streak', p.x, p.y - 25, { dur: 8, color: S.pink, dir: p.facing }); p.vx = p.facing * m.selfVel; } },
  rise: { onFrame(p, f, m, S) {
    if (f === m.startup + 1) { p.vy = -m.rise; p.vx = (p.input ? p.input.stickX : 0) * 4; p.onGround = false; p.fastFalling = false; }
    if (p.hand && f > m.startup && f <= m.startup + 12) S.emit('particles', p.x, p.y + 30, 2, 0, [S.pink, S.hot, '#fff']);
  } },
  stomp: { onFrame(p, f, m, S) {
    if (f === m.startup + 1 && !p.onGround) { p.vy = m.stomp; p.fastFalling = false; }
    if (!p.hand) return;
    if (f === m.startup + 1 && p.onGround) S.emit('fx', 'shock', p.x, p.y + 40, { dur: 16, color: S.pink, r: m.shockR || 70 });
    if (!p.onGround && f > m.startup) S.emit('fx', 'vstreak', p.x, p.y - 40, { dur: 6, color: S.pink });
  } },

  // ---- Brick (M2-FTR-BRICK) ----
  // A spinning ball: rolls along the ground with the stick, climbs in the air with a slow fall and air control.
  fortress: { onFrame(p, f, m, S) {
    const on = f > m.startup && f <= m.startup + m.active, x = p.input ? p.input.stickX || 0 : 0;
    if (f === 1) { p.sp = { air: p.onGround ? 0 : 1 }; p.fastFalling = false; }
    if (f === m.startup + 1 && p.sp && p.sp.air) { p.vy = -m.rise; p.onGround = false; }
    if (!on || !p.sp) return;
    if (p.sp.air) { p.vy -= p.s.gravity * 0.5; p.vx = Math.max(-6.5, Math.min(6.5, p.vx + x * 0.9)); if (f % 3 === 0) S.emit('particles', p.x, p.y + 20, 2, 0, [S.pink, S.hot, '#fff']); }
    else if (p.onGround) p.vx = x * 4.6;
    if (f % 6 === 0) S.emit('fx', 'ring', p.x, p.y - 8, { dur: 8, color: S.pink, r: 38 });
  }, onLand(p, m, S) { if (!p.sp || !p.sp.air || p.attackFrame <= m.startup) return true; S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true; } },

  // ---- Zip (M2-FTR-ZIP) ----
  // A dash through people with a slash at the front of it.
  slash: { onFrame(p, f, m, S) {
    if (f <= m.startup) { p.vx *= 0.7; if (!p.onGround) { p.vy = Math.min(p.vy, 1.2); p.noGrav = true; } return; }
    if (f <= m.startup + m.active) { p.vx = p.facing * m.selfVel; if (!p.onGround) { p.vy = 0; p.noGrav = true; } S.emit('fx', 'streak', p.x - p.facing * 10, p.y - 22, { dur: 8, color: S.pink, dir: p.facing }); }
    else if (f === m.startup + m.active + 1) p.vx = p.facing * 7;
  } },
  // Hops off the ground, dives in the air; whoever it hits is a springboard, with an air jump given back.
  flipkick: { onFrame(p, f, m, S) {
    if (f === 1) { p.sp = { air: p.onGround ? 0 : 1 }; p.fastFalling = false; if (!p.onGround) { p.vy = Math.min(p.vy, -2); p.vx *= 0.5; } }
    if (f === m.startup + 1 && p.sp) { if (p.sp.air) p.vy = 13; else { p.vy = -9.5; p.onGround = false; } p.vx = p.facing * 8.5; }
    if (f > m.startup && f <= m.startup + m.active && f % 2 === 0) S.emit('particles', p.x + p.facing * 14, p.y + 24, 1, 0, [S.pink, S.hot]);
  }, onHit(p, v, m, S) { S.endAttack(p); p.onGround = false; p.vy = -13; p.vx = -p.facing * 3; p.fastFalling = false; p.jumps = Math.max(p.jumps, 1); S.emit('fx', 'ring', p.x, p.y + 30, { dur: 12, color: S.pink, r: 34 }); },
  onLand(p, m, S) { if (p.attackFrame <= m.startup + 1) return true; S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true; } },

  // ---- Blade (M2-FTR-BLADE) ----
  // Hold B at m.holdAt to charge (up to m.holdMax updates, up to 2.4 x the damage), let go to thrust.
  breaker: { onFrame(p, f, m, S) {
    if (f === 1) p.sp = { c: 0 };
    if (!p.onGround && f <= m.startup) { p.vy = Math.min(p.vy, 2.6); p.vx *= 0.94; }
    if (f === m.holdAt && p.sp && p.input && p.input.specialHeld && p.sp.c < m.holdMax) { p.sp.c++; p.attackFrame--; p.chargeMult = 1 + 1.4 * p.sp.c / m.holdMax; if (p.sp.c === m.holdMax) { p.twinkle = 30; S.emit('sfx', 'twinkle'); } }
    if (f === m.startup + 1) S.emit('fx', 'streak', p.x + p.facing * 40, p.y - 24, { dur: 9, color: S.pink, dir: p.facing });
  } },
  // Up to 4 cuts: B inside m.next starts the next one as soon as this one's active frames are over; the stick picks its direction.
  dance: { onFrame(p, f, m, S) {
    if (f === 1) { p.sp = { stage: (p.sp && p.sp.stage) || 1, b: 0 }; if (p.sp.stage === 1 && !p.onGround) { p.vy = Math.min(p.vy, -3.2); p.fastFalling = false; } }
    if (!p.sp) return; const n = p.sp.stage + 1, V = m.variants;
    if (p.sp.stage > 1 && p.onGround && f <= m.startup) p.vx = p.facing * 3;   // steps in with every further cut
    if (n <= 4 && !p.sp.go && p.sp.b > 0 && f >= m.next[0] && f <= m.next[1]) { const y = p.input ? p.input.stickY || 0 : 0, d = y < -0.35 ? 'up' : y > 0.35 ? 'down' : ''; p.sp.go = V[n + d] ? n + d : '' + n; }
    if (p.sp.go && f > m.startup + m.active) { p.variant = p.sp.go; p.sp = { stage: n, b: 0 }; p.attackFrame = 0; p.hitLog = {}; p.hitThisMove = false; S.emit('fx', 'ring', p.x + p.facing * 30, p.y - 22, { dur: 7, color: S.pink, r: 22 }); }
  }, onLand(p) { return p.attackFrame > 0; } },
  // The window itself is move data (`counter`, applyHit); this is what it looks like, and a softer fall in the air.
  counter: { onFrame(p, f, m, S) {
    if (p.variant === 'hit') { if (f === 1) S.emit('sfx', 'twinkle'); return; }
    if (f === m.counter.frames[0]) S.emit('fx', 'ring', p.x, p.y - 20, { dur: 18, color: '#bff4ff', r: 44 });
    if (!p.onGround && f <= m.counter.frames[1]) p.vy = Math.min(p.vy, 3.4);
  } },

  // ---- Lancer (M2-FTR-LANCER) ----
  // Hold B at m.holdAt to charge (m.holdMax updates, up to 3.6 x the damage). Let go early and the blow has to come down first; at full charge it is there in the next update, and it falls by itself half a second later.
  slam: { onFrame(p, f, m, S) {
    if (f === 1) p.sp = { c: 0, w: 0 }; if (!p.sp) return; const B = !!(p.input && p.input.specialHeld), full = p.sp.c >= m.holdMax;
    if (f <= m.startup) { p.vx *= p.onGround ? 0.8 : 0.96; if (!p.onGround) p.vy = Math.min(p.vy, 2.6); }
    if (f === m.holdAt) {
      if (B && !full) { p.sp.c++; p.attackFrame--; p.chargeMult = 1 + 2.6 * p.sp.c / m.holdMax; if (p.sp.c % 12 === 0) S.emit('particles', p.x - p.facing * 22, p.y - 44, 2, 0, [S.pink, S.hot, '#fff']); if (p.sp.c === m.holdMax) { p.twinkle = 30; S.emit('sfx', 'twinkle'); } }
      else if (full && B && p.sp.w < 30) { p.sp.w++; p.attackFrame--; } else if (full) p.attackFrame = m.startup;
    }
    if (f === m.startup + 1) { S.emit('fx', 'streak', p.x + p.facing * 40, p.y - 14, { dur: 9, color: S.pink, dir: p.facing }); if (p.sp.c > m.holdMax * 0.5) { S.emit('fx', 'shock', p.x + p.facing * 62, p.y + 40, { dur: 18, color: S.pink, r: 60 + 50 * p.sp.c / m.holdMax }); S.emit('shake', full ? 9 : 4); S.emit('sfx', 'boom'); } }
  } },
  // Plants the pole and rides it: the stick leans the flight up to 45 degrees to either side, at rest it goes straight up. The pole's foot is a blow of its own.
  vault: { onFrame(p, f, m, S) {
    if (f === 1) { p.sp = { a: 0 }; p.fastFalling = false; } if (!p.sp) return;
    if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) p.vy = Math.min(p.vy, 1.4); return; }
    if (f === m.startup + 1) { S.emit('fx', 'shock', p.x + p.facing * 24, p.y + 40, { dur: 14, color: S.pink, r: 54 }); S.emit('sfx', 'throw'); }
    if (f < m.startup + 3) { p.vx = 0; p.vy = 0; p.noGrav = true; return; }
    if (f === m.startup + 3) { const x = p.input ? p.input.stickX || 0 : 0, y = p.input ? p.input.stickY || 0 : 0, a = Math.hypot(x, y) < 0.3 ? 0 : Math.max(-Math.PI / 4, Math.min(Math.PI / 4, Math.atan2(x, Math.max(0.001, -y)))); p.sp.a = a; p.vx = Math.sin(a) * m.rise * 0.86; p.vy = -Math.cos(a) * m.rise; p.onGround = false; if (Math.abs(a) > 0.12) p.facing = Math.sign(a); }
    if (f <= m.startup + 12 && f % 2 === 0) S.emit('particles', p.x, p.y + 34, 2, 0, [S.pink, S.hot, '#fff']);
  } },

  // ---- Shroom (M2-FTR-SHROOM) ----
  // Held at m.holdAt the ring grows in his hands (up to m.holdMax updates); let go it flies, waving up and down, and grows on its way. A full one goes straight to the head (`dose`).
  mindring: { onFrame(p, f, m, S) {
    if (f === 1) p.sp = { c: 0 }; if (!p.sp) return; const q = m.shot; if (f <= m.startup) { if (p.onGround) p.vx *= 0.8; else { p.vy = Math.min(p.vy, 2.2); p.vx *= 0.96; } }
    if (f === m.holdAt && p.input && p.input.specialHeld && p.sp.c < m.holdMax) { p.sp.c++; p.attackFrame--; if (p.sp.c % 10 === 0) S.emit('fx', 'ring', p.x, p.y - 74, { dur: 16, color: S.pink, r: 18 + p.sp.c * 0.7 }); if (p.sp.c === m.holdMax) { p.twinkle = 30; S.emit('sfx', 'twinkle'); } }
    if (f === m.startup + 1) { const k = p.sp.c / m.holdMax, r = q.r + q.big * k; S.spawnProjectile(p, { kind: 'mindring', x: p.x + p.facing * 34, y: p.y - 26, vx: p.facing * (q.speed + q.fast * k), sway: q.sway, grow: q.grow, most: r * 2.1, r, life: q.life, dmg: m.dmg + q.more * k, bkb: m.bkb + 10 * k, kbg: m.kbg, angle: m.angle, pierce: true, dose: k >= 1 ? 60 : 0 }); S.emit('sfx', 'throw'); }
  } },
  // The cap flies out, slower and slower, turns after q.turn updates and comes home (flyBack in index.html). While it is away he only has his forehead (variant `bare`).
  captoss: { onStart(p, m, S) { if (S.mine(p, 'cap')) p.variant = 'bare'; }, onFrame(p, f, m, S) {
    if (p.variant) return; if (!p.onGround && f <= m.startup) p.vy = Math.min(p.vy, 2.4);
    if (f === m.startup + 1) { const q = m.shot; S.spawnProjectile(p, { kind: 'cap', x: p.x + p.facing * 24, y: p.y - 38, vx: p.facing * q.speed, vy: (p.input ? p.input.stickY || 0 : 0) * q.rise, r: q.r, life: q.life, back: { at: q.life - q.turn, v: q.speed }, dmg: m.dmg, bkb: m.bkb, kbg: m.kbg, angle: m.angle, pierce: true, ground: 'pass' }); S.emit('sfx', 'throw'); }
  } },
  butt: {},   // his forehead, nothing more
  // Up on a puff, then down slowly under the open cap for up to m.glide updates; down, shield or A closes it.
  parasol: { onFrame(p, f, m, S) {
    const i = p.input || {}, x = i.stickX || 0; if (f === 1) { p.sp = { n: 0 }; p.fastFalling = false; } if (!p.sp) return; if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) p.vy = Math.min(p.vy, 1.4); return; }
    if (f === m.startup + 1) { p.vy = -m.rise; p.vx = x * 3.6; p.onGround = false; S.emit('fx', 'puff', p.x, p.y + 44, { dur: 26, r: 36 }); S.emit('sfx', 'throw'); }
    if (f < m.glideAt) { p.vx = Math.max(-m.drift, Math.min(m.drift, p.vx + x * 0.3)); if (f % 3 === 0) S.emit('particles', p.x, p.y + 40, 2, 0, [S.pink, S.hot, '#fff']); return; }
    if (f !== m.glideAt) return; p.fastFalling = false; p.vy = Math.min(p.vy, m.fall); p.vx = Math.max(-m.drift, Math.min(m.drift, p.vx + x * 0.36));
    if (p.sp.n > 8 && (i.stickY > 0.6 || i.shieldPressed || i.attackPressed)) { S.endAttack(p); p.helpless = true; return; } if (++p.sp.n < m.glide) p.attackFrame--;
  }, onLand(p, m, S) { if (p.attackFrame <= m.startup) return true; S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true; } },
  // One cloud at a time: a new one lets the old one fade.
  spores: { onFrame(p, f, m, S) {
    if (!p.onGround && f <= m.startup) p.vy = Math.min(p.vy, 1.8); if (f !== m.startup + 1) return; const q = m.shot, old = S.mine(p, 'spores'); if (old) old.life = Math.min(old.life, 24);
    S.spawnProjectile(p, { kind: 'spores', cloud: true, x: p.x + p.facing * 30, y: p.y - 38, vx: p.facing * q.vx, vy: q.vy, drag: q.drag, grow: q.grow, most: q.big, r: q.r, life: q.life, dmg: m.dmg, ground: 'pass', clanks: false, reflectable: false, absorbable: false, pierce: true }); S.emit('fx', 'puff', p.x + p.facing * 20, p.y - 50, { dur: 22, r: 30 }); S.emit('sfx', 'puff');
  } },
  // Down air: turns over, hangs for a moment, and comes down on his cap; whoever is under it is a springboard.
  capdrop: { onFrame(p, f, m, S) {
    if (f === 1) p.fastFalling = false; if (f <= m.startup) { p.vy = Math.min(p.vy, f < 8 ? -1.2 : 0.3); p.vx *= 0.94; } else if (f <= m.startup + m.active) { p.vy = 13.4; p.vx *= 0.97; if (f % 3 === 0) S.emit('particles', p.x, p.y - 30, 1, 0, [S.pink, S.hot]); }
  }, onHit(p, v, m, S) { S.endAttack(p); p.onGround = false; p.vy = -12.6; p.fastFalling = false; S.emit('fx', 'ring', p.x, p.y + 34, { dur: 14, color: S.pink, r: 44 }); },
  onLand(p, m, S) { if (p.attackFrame <= m.startup) return true; S.endAttack(p); S.emit('fx', 'shock', p.x, p.y + 40, { dur: 16, color: S.pink, r: 60 }); S.startAction(p, 'landing', { dur: m.landingLag }); return true; } },

  // ---- Golem (M2-FTR-GOLEM) ----
  // Somebody lies on his hands. He walks (m.speed), jumps once (m.hop), and A, B or grab throws: forward, back, up or down as the stick points (variants f b u d; in the air down is straight down, m.airAngle).
  cargo: { onStart(p) { p.sp = { back: 0 }; }, onFrame(p, f, m, S) {
    if (!p.sp) return; const i = p.input || {}, x = i.stickX || 0, y = i.stickY || 0;
    if (p.variant) {
      const k = Math.min(1, f / (m.startup + 1)), q = k * k, d = p.variant; if (f === 1 && d === 'b') p.facing = -p.facing; if (p.onGround) p.vx *= 0.7;
      if (f <= m.startup + 1 && p.grabInfo) S.carry(p, d === 'u' ? 6 * k : d === 'd' ? 40 * k : 36 * q, m.at[1] + (d === 'u' ? 22 * Math.sin(k * 3.14) - 14 * q : d === 'd' ? 94 * q : 60 * q));
      if (f === m.startup + 1 && p.grabInfo) { S.emit('fx', 'ring', p.x + p.facing * 30, p.y - 30, { dur: 12, color: S.pink, r: 46 }); S.letGo(p, d === 'd' && !p.onGround ? Object.assign({}, m, { angle: m.airAngle }) : m); }
      return;
    }
    if (!p.grabInfo || --p.grabInfo.timer <= 0) { S.letGo(p); S.endAttack(p); return; }
    if (f <= m.startup) { p.vx *= 0.6; S.carry(p, 30 * (1 - f / m.startup), m.at[1] * Math.min(1, f / m.startup * 1.1)); return; }
    p.sp.back = x * p.facing < -0.4 ? p.sp.back + 1 : 0; if (p.sp.back > 7) { p.facing = -p.facing; p.sp.back = 0; }
    p.vx = p.onGround ? x * m.speed : Math.max(-m.speed, Math.min(m.speed, p.vx + x * 0.4)); if (i.jumpPressed && p.onGround) { p.vy = -m.hop; p.onGround = false; S.emit('sfx', 'jump', p.fighter); }
    S.carry(p, m.at[0], m.at[1] + (p.onGround ? Math.abs(Math.sin(f * 0.16)) * Math.min(1, Math.abs(p.vx)) * 5 : 0));
    if (i.attackPressed || i.specialPressed || i.grabPressed || i.cstick) { const c = i.cstick, a = (c ? c.x : x) * p.facing, b = c ? c.y : y; p.variant = b < -0.5 ? 'u' : b > 0.5 ? 'd' : a < -0.4 ? 'b' : 'f'; p.attackFrame = 0; return; }
    if (f > m.startup + 8) p.attackFrame = m.startup;   // goes on
  }, onLand() { return true; }, onEnd(p, S) { if (p.grabInfo) S.letGo(p); } },
  // Winds up his fist, one turn after the other (m.turn = the updates of one, m.turns of them). B again lets it go with what is there (variant `go`, 1 + m.gain x turns / m.turns); the shield keeps it for later, a full one is kept by itself and is the next B.
  windup: { onStart(p, m) { if (p.stored && p.stored.n >= m.turns) p.variant = 'go'; }, onFrame(p, f, m, S) {
    const n = p.stored ? p.stored.n : 0, i = p.input || {}; if (!p.onGround) p.vy = Math.min(p.vy, f <= 20 ? 3.2 : 9); p.vx *= p.onGround ? 0.8 : 0.96;
    if (p.variant === 'go') {
      if (f === 1) { p.sp = { n }; p.chargeMult = 1 + m.gain * n / m.turns; p.stored = null; }
      if (f === m.startup + 1 && p.sp) { const k = p.sp.n / m.turns; p.vx = p.facing * (5 + 6 * k); S.emit('fx', 'streak', p.x + p.facing * 34, p.y - 22, { dur: 10, color: S.pink, dir: p.facing }); if (k > 0.5) { S.emit('fx', 'ring', p.x + p.facing * 48, p.y - 22, { dur: 16, color: S.pink, r: 40 + 50 * k }); S.emit('shake', 3 + 5 * k); S.emit('sfx', 'boom'); } }
      return;
    }
    if (f > 6 && i.specialPressed) { p.variant = 'go'; p.attackFrame = 0; p.hitLog = {}; return; }
    if (f > 4 && (i.shieldPressed || (i.shield && p.onGround))) { S.endAttack(p); return; }
    if (f >= m.turn[1]) {
      p.stored = { n: n + 1, d: 0 }; p.attackFrame = m.turn[0] - 1; S.emit('sfx', 'swing', false, p.fighter); if (p.hand) S.emit('particles', p.hand.x, p.hand.y, 2 + n, 0, [S.pink, S.hot, '#fff']);
      if (n + 1 >= m.turns) { p.twinkle = 30; S.emit('sfx', 'twinkle'); S.endAttack(p); }
    }
  }, onLand() { return true; } },
  // His head as a hammer: the sound and the dust of it.
  headstone: { onFrame(p, f, m, S) { if (!p.onGround && f <= m.startup) p.vy = Math.min(p.vy, 2.6); if (f <= m.startup) p.vx *= 0.86; if (f === m.startup + 1) { S.emit('fx', 'shock', p.x + p.facing * 40, p.y + (p.onGround ? 40 : 6), { dur: 16, color: S.pink, r: 62 }); S.emit('shake', 5); S.emit('sfx', 'land', p.fighter); } }, onLand() { return true; } },
  // Arms out, round and round: far to the side with the stick, hardly up. On the ground he stays on it.
  whirl: { onFrame(p, f, m, S) {
    const x = p.input ? p.input.stickX || 0 : 0; if (f === 1) { p.fastFalling = false; p.sp = { face: p.facing }; } if (!p.sp) return;
    if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) p.vy = Math.min(p.vy, 1.4); return; }
    if (f === m.startup + 1 && !p.onGround) p.vy = -m.rise; if (f > m.startup + m.active) { if (f === m.startup + m.active + 1) p.facing = p.sp.face; return; }
    p.vx = Math.max(-7.8, Math.min(7.8, p.vx * 0.985 + x * 0.95)); if (!p.onGround) p.vy -= p.s.gravity * 0.62; if (f % 4 === 0) p.facing = -p.facing;
    if (f % 5 === 0) S.emit('fx', 'ring', p.x, p.y - 20, { dur: 9, color: S.pink, r: 50 }); if (f % 9 === 1) S.emit('sfx', 'swing', false, p.fighter);
  }, onLand(p, m) { return p.attackFrame <= m.startup + m.active; } },
  // Both palms on the floor, again as soon as B is pressed again (from m.again on). In the air (variant `air`) one blow to either side.
  tremor: { onStart(p) { p.variant = p.onGround ? null : 'air'; }, onFrame(p, f, m, S) {
    if (p.variant === 'air') { if (f <= m.startup) { p.vy = Math.min(p.vy, 2); p.vx *= 0.92; } return; } if (f === 1) p.sp = { again: false }; if (!p.sp) return; p.vx *= 0.8;
    if (f === m.startup + 1) { for (const d of [-1, 1]) S.emit('fx', 'shock', p.x + d * 44, p.y + 40, { dur: 15, color: S.pink, r: 58 }); S.emit('shake', 5); S.emit('sfx', 'land', p.fighter); }
    if (f > m.startup && p.input && p.input.specialPressed) p.sp.again = true; if (p.sp.again && f >= m.again) { p.attackFrame = 3; p.hitLog = {}; p.hitThisMove = false; p.sp.again = false; }
  }, onLand() { return true; } },

  // ---- Puff (M2-FTR-PUFF) ----
  // Hold B at m.holdAt to wind up (up to m.holdMax updates), let go to roll: faster and up to 2.2 x harder. Holding back brakes, a hit bounces it off.
  rollout: { onFrame(p, f, m, S) {
    if (f === 1) p.sp = { c: 0, tilt: 0, v: 0 }; if (!p.sp) return;
    if (f <= m.startup) { p.vx *= 0.85; if (!p.onGround) p.vy = Math.min(p.vy, 3); }
    if (f === m.holdAt && p.input && p.input.specialHeld && p.sp.c < m.holdMax) { p.sp.c++; p.attackFrame--; if (p.sp.c === m.holdMax) { p.twinkle = 30; S.emit('sfx', 'twinkle'); } }
    const k = p.sp.c / m.holdMax, on = f > m.startup && f <= m.startup + m.active;
    if (f === m.startup + 1) { p.sp.v = 8 + 8.5 * k; p.sp.dmg = Math.round(m.dmg * (1 + 1.2 * k)); }
    if (on) { const x = p.input ? p.input.stickX || 0 : 0; if (x * p.facing < -0.5) p.sp.v = Math.max(2, p.sp.v - 0.7); p.vx = p.facing * p.sp.v; if (f % 3 === 0) S.emit('particles', p.x - p.facing * 18, p.y + 30, 1, 0, [S.pink, S.hot, '#fff']); }
    p.sp.tilt = (p.sp.tilt + p.facing * (on ? p.sp.v * 2.4 : f <= m.startup ? 10 + 16 * k : 0)) % 360;
  }, onHit(p, v, m, S) { S.endAttack(p); p.onGround = false; p.vy = -7.5; p.vx = -p.facing * 4; p.fastFalling = false; }, onLand() { return true; } },
  // A palm strike that carries the body along; in the air it holds the height, a little up or down with the stick.
  pound: { onFrame(p, f, m, S) {
    if (f === 1) { p.sp = { y: 0 }; p.fastFalling = false; }
    if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) p.vy = Math.min(p.vy, 1.2); return; }
    if (f > m.startup + m.active || !p.sp) return;
    if (f === m.startup + 1) p.sp.y = p.input ? p.input.stickY || 0 : 0;
    p.vx = p.facing * m.selfVel; if (!p.onGround) { p.vy = -1.1 + p.sp.y * 2; p.noGrav = true; } S.emit('fx', 'streak', p.x, p.y + 6, { dur: 8, color: S.pink, dir: p.facing });
  } },
  // Every verse is a ring as wide as its circle.
  sing: { onFrame(p, f, m, S) {
    p.vx *= p.onGround ? 0.8 : 0.95; if (!p.onGround) p.vy = Math.min(p.vy, 2.4);
    const h = m.hitboxes.find(q => q.frames && q.frames[0] === f); if (h) { S.emit('fx', 'ring', p.x, p.y + 6, { dur: 18, color: S.pink, r: h.r * 1.1 }); S.emit('sfx', 'heal'); }
  }, onLand() { return true; } },
  // Falls over and sleeps where it is.
  rest: { onFrame(p, f, m, S) {
    if (f === 1) { p.sp = { tilt: 0 }; S.emit('fx', 'ring', p.x, p.y + 8, { dur: 10, color: '#fff', r: 26 }); } if (!p.sp) return;
    p.vx *= 0.9; if (!p.onGround) p.vy = Math.min(p.vy, 6); p.sp.tilt = f < 226 ? p.facing * -(Math.min(74, Math.max(0, f - 2) * 7) + Math.sin(f * 0.05) * 3) : p.sp.tilt * 0.8;
  }, onLand() { return true; } },

  // ---- Ogre (M2-FTR-OGRE) ----
  // A punch that takes a whole second. The stick held back in its first frames turns him around, which makes it harder still.
  crush: { onFrame(p, f, m, S) {
    if (f === 1) p.sp = { turned: 0 }; if (!p.sp) return; const x = p.input ? p.input.stickX || 0 : 0, h = p.hand || p;
    if (f <= 9 && !p.sp.turned && x * p.facing < -0.5) { p.facing = -p.facing; p.sp.turned = 1; p.variant = 'back'; S.emit('sfx', 'twinkle'); }
    if (f <= m.startup) { p.vx *= p.onGround ? 0.8 : 0.97; if (!p.onGround) p.vy = Math.min(p.vy, 2.4); if (f % 12 === 0) S.emit('fx', 'ring', h.x, h.y, { dur: 12, color: S.dark, r: 14 + f * 0.7 }); }
    if (f === m.startup + 1) { p.vx = p.facing * (p.onGround ? 8 : 10); S.emit('fx', 'streak', p.x + p.facing * 30, p.y - 20, { dur: 12, color: S.dark, dir: p.facing }); S.emit('fx', 'ring', p.x + p.facing * 46, p.y - 18, { dur: 16, color: S.dark, r: 74 }); S.emit('shake', 6); S.emit('sfx', 'boom'); }
  }, onLand() { return true; } },
  // A rush with an open hand. Whoever it takes hold of is lifted and slammed; in the air the two of them go down together, and the ground does the rest.
  choke: { onStart(p) { p.variant = p.onGround ? null : 'air'; }, onFrame(p, f, m, S) {
    if (p.variant === 'got' || p.variant === 'fall') {
      if (f === 1) { p.variant = p.onGround ? 'got' : 'fall'; p.fastFalling = false; S.carry(p, 32, -4); } if (!p.sp) return;
      if (p.variant === 'fall') { p.vx = p.facing * 2.5; p.vy = f < 6 ? -2 : 15; p.noGrav = true; S.carry(p, 32, -2 + Math.min(8, f)); if (f === 12) p.attackFrame--; if (f > 5) S.emit('fx', 'vstreak', p.x + p.facing * 16, p.y - 40, { dur: 6, color: S.dark }); if (p.grabInfo && --p.grabInfo.timer <= 0) { S.letGo(p); S.endAttack(p); p.vy = -6; } return; }
      p.vx = 0; if (!p.onGround) { S.letGo(p); S.endAttack(p); return; }
      const k = Math.min(1, f / 7); S.carry(p, f < m.startup - 1 ? 32 : 40, f < m.startup - 1 ? -2 - 20 * k : 4);
      if (f === m.startup + 1) { S.emit('fx', 'shock', p.x + p.facing * 40, p.y + 40, { dur: 18, color: S.dark, r: 80 }); S.emit('shake', 7); S.letGo(p, m); }
      return;
    }
    if (f === 1) p.fastFalling = false;
    if (f <= m.startup) { p.vx *= 0.75; if (!p.onGround) { p.vy = Math.min(p.vy, 1.4); p.noGrav = true; } return; }
    if (f <= m.startup + m.active) { p.vx = p.facing * m.selfVel; if (!p.onGround) { p.vy = 0; p.noGrav = true; } S.emit('fx', 'streak', p.x - p.facing * 12, p.y - 16, { dur: 9, color: S.dark, dir: p.facing }); }
    else if (f === m.startup + m.active + 1) p.vx = p.facing * 5;
  }, onLand(p, m, S) {
    if (p.variant !== 'fall' || !p.grabInfo) return true;
    const b = Object.assign({}, m, m.fall, { dmg: Math.round(m.fall.dmg * p.s.power) }); S.carry(p, 38, 4); S.emit('fx', 'shock', p.x + p.facing * 30, p.y + 40, { dur: 20, color: S.dark, r: 110 }); S.emit('shake', 9); S.emit('sfx', 'boom');
    S.letGo(p, b); S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag + 10 }); return true;
  }, onEnd(p, S) { if (p.grabInfo) S.letGo(p); } },
  // A slow climb with both arms up. Whoever it touches is held and shocked three times, then thrown off: Ogre hops up from it and may act again.
  climb: { onFrame(p, f, m, S) {
    if (p.variant === 'got') {
      if (f > m.startup + 1 || !p.grabInfo) return; p.vx = 0; p.vy = 0; p.noGrav = true; p.onGround = false; S.carry(p, 26, -8 + Math.sin(f * 1.7) * 3);
      if (f === 6 || f === 11 || f === 16) { S.squeeze(p, 2, true); S.emit('fx', 'ring', p.x + p.facing * 22, p.y - 16, { dur: 9, color: S.dark, r: 34 }); }
      if (f === m.startup + 1) { S.letGo(p, m); p.vy = -13; p.vx = -p.facing * 3; p.fastFalling = false; }
      return;
    }
    if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) p.vy = Math.min(p.vy, 1.5); }
    if (f === m.startup + 1) { p.vy = -m.rise; p.vx = (p.input ? p.input.stickX || 0 : 0) * 4.2; p.onGround = false; p.fastFalling = false; }
    if (f > m.startup && f <= m.startup + m.active) S.emit('particles', p.x, p.y + 26, 2, 0, S.darkPal);
  }, onEnd(p, S) { if (p.grabInfo) S.letGo(p); } },
  // ---- Shade (M2-FTR-SHADE) ----
  // A kick that starts over when A was pressed again without up or down (from m.again on).
  flurry: { onFrame(p, f, m) {
    if (f === 1) p.sp = { again: false }; if (!p.sp) return; const i = p.input || {}; if (f > m.startup && i.attackPressed && Math.abs(i.stickY || 0) < 0.5) p.sp.again = true;
    if (p.sp.again && f >= m.again) { p.attackFrame = 1; p.hitLog = {}; p.hitThisMove = false; p.sp.again = false; }
  } },
  // ---- Twins (M2-FTR-TWINS) ----
  // A folded plane: along the floor, or from the air in a shallow dive. Each of the two folds her own.
  plane: { onFrame(p, f, m, S) {
    if (!p.onGround) p.vy = Math.min(p.vy, 3.4); if (f !== m.startup + 1) return; const B = m.shot, air = !p.onGround;
    S.spawnProjectile(p, { x: p.x + p.facing * 26, y: p.y + (air ? -8 : 22), vx: p.facing * B.speed, vy: air ? 2.4 : 0, r: B.r, life: B.life, dmg: Math.round(m.dmg * p.s.power / 0.9), bkb: m.bkb, kbg: m.kbg, angle: m.angle, ground: 'slide', kind: 'plane' }); S.emit('sfx', 'swing', false, p.fighter);
  }, onLand() { return true; } },
  // Round and round to the side. With the other one near (m.reach) it carries further and B again climbs more.
  waltz: { onStart(p) { p.sp = { up: 0 }; if (!p.onGround) p.airOnce = true; }, onFrame(p, f, m, S) {
    const q = S.partner(p, m.reach), x = p.input ? p.input.stickX || 0 : 0; if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) p.vy = Math.min(p.vy, 1.4); return; } if (f > m.startup + m.active) { p.vx *= 0.9; return; }
    p.vx += ((p.facing + x * 0.2) * m.speed * (q ? 1 : 0.7) - p.vx) * 0.25; if (!p.onGround) { p.vy = Math.min(p.vy, q ? 1 : 2.6); if (p.input && p.input.specialPressed && p.sp && p.sp.up < (q ? 4 : 2)) { p.sp.up++; p.vy = q ? -5.6 : -3.8; } } if (f % 8 === 1) S.emit('sfx', 'swing', false, p.fighter);
  }, onLand() { return true; } },
  // Down like a stone with both blades under them; whoever is under them is hit, and on the ground they stick for a moment.
  paperweight: { onFrame(p, f, m) { if (f <= m.startup) { p.vy = Math.min(p.vy, -0.6); p.vx *= 0.8; return; } if (f <= m.startup + m.active) { p.vy = m.drop; p.noGrav = true; p.vx *= 0.9; } } },
  // He throws her up (variant `up` is what she does), the chain unfolds, she pulls him after her. Without her near him it is a hop (variant `alone`).
  unfold: { onStart(p, m, S) {
    const q = p.lead === undefined ? S.partner(p, m.reach) : null; if (!q) { p.variant = 'alone'; return; } S.pull(q, 'uspecial', 'up'); q.sp = { by: p.id }; q.facing = p.facing; p.sp = { n: q.id };
  }, onFrame(p, f, m, S) {
    if (p.variant === 'alone') { if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) p.vy = Math.min(p.vy, 1.5); } if (f === m.startup + 1) { p.vy = -m.hop; p.onGround = false; p.fastFalling = false; } return; }
    const o = S.body(p.variant === 'up' ? p.sp && p.sp.by : p.sp && p.sp.n), on = !!o && o.attackFrame > 0 && o.attackType === 'uspecial' && (o.variant === 'up') !== (p.variant === 'up'), top = m.startup + m.climb;
    if (p.variant === 'up') {
      if (!on) { S.endAttack(p); p.helpless = !p.onGround; return; } p.onGround = false; p.noGrav = true; if (f <= m.startup) { const k = Math.min(1, f / m.startup); p.x = o.x + p.facing * 14; p.y = o.y - 8 - 26 * k; p.vx = p.vy = 0; return; }
      if (f === m.startup + 1) { p.vy = -m.rise; p.vx = (o.input ? o.input.stickX || 0 : 0) * 3.2; S.emit('sfx', 'jump', p.fighter); } else { p.vy = f <= top ? p.vy * 0.93 : p.vy * 0.5; p.vx *= f <= top ? 1 : 0.6; } return;
    }
    if (f <= top) { p.vx *= 0.75; if (!p.onGround) { p.vy *= 0.6; p.noGrav = f > 4; } return; }
    if (!on) { S.endAttack(p); p.vy = -m.hop; p.onGround = false; p.helpless = true; return; }
    const dx = o.x - p.x, dy = o.y - 52 - p.y; p.onGround = false; p.noGrav = true; p.fastFalling = false; p.vy = Math.max(-m.tow, dy * 0.32); p.vx = dx * 0.2; if (f === top + 1) S.emit('sfx', 'swing', true, p.fighter);
    if (dy > -24 || f >= top + m.pull) for (const q of [p, o]) { S.endAttack(q); q.vy = q === p ? -7.5 : -5; q.vx = (p.input ? p.input.stickX || 0 : 0) * 2; q.helpless = true; q.noGrav = false; }
  }, onEnd(p) { p.noGrav = false; } },
  // A splash of glue: the hit itself is the move's; this is the puddle.
  paste: { onFrame(p, f, m, S) { if (!p.onGround) p.vy = Math.min(p.vy, 3); if (f !== m.startup + 1) return; S.emit('fx', 'shock', p.x + p.facing * 14, p.y + 40, { dur: 16, color: '#fff6d8', r: 58 }); S.emit('particles', p.x + p.facing * 24, p.y + 20, 14, p.facing, ['#ffffff', '#fff6d8', '#e9dfba']); S.emit('sfx', 'land', p.fighter); }, onLand() { return true; } },
  // ---- Mimic (M2-FTR-MIMIC) ----
  // Breathes in: whoever is near in front of the open lid is drawn to it (S.suck), and whoever touches it is inside (variant `got`). Then down swallows (`gulp`: S.copy = the neutral B is his), A or B spits out (`spit`).
  inhale: { onFrame(p, f, m, S) {
    const i = p.input || {}, g = p.grabInfo;
    if (p.variant === 'got') {
      if (!g || --g.timer <= 0) { p.variant = 'spit'; p.attackFrame = 0; return; } S.carry(p, 2, 2); p.vx = p.onGround ? (i.stickX || 0) * 2.4 : Math.max(-2.6, Math.min(2.6, p.vx + (i.stickX || 0) * 0.3)); if (!p.onGround) p.vy = Math.min(p.vy, 4);
      if (f > 9 && ((i.stickY || 0) > 0.6 || i.attackPressed || i.specialPressed)) { p.variant = (i.stickY || 0) > 0.6 ? 'gulp' : 'spit'; p.attackFrame = 0; return; } if (f >= 24) p.attackFrame = 9; return;
    }
    if (p.variant) {
      p.vx *= p.onGround ? 0.7 : 0.95; if (!p.onGround) p.vy = Math.min(p.vy, 4); if (g && f <= m.startup) S.carry(p, 2, 2); if (f !== m.startup + 1) return;
      if (p.variant === 'gulp') { if (g && S.copy(p)) { S.emit('sfx', 'twinkle'); S.emit('fx', 'star', p.x, p.y - 30, { dur: 18, r: 30 }); } S.emit('sfx', 'heal'); } if (g) S.letGo(p, m); return;
    }
    if (f === 1) p.sp = { n: 0 }; p.vx *= p.onGround ? 0.8 : 0.97; if (!p.onGround) p.vy = Math.min(p.vy, 3); if (f <= m.startup || !p.sp) return;
    if (f <= m.startup + m.active) { S.suck(p, m.reach, m.force); if (f % 3 === 0) S.emit('particles', p.x + p.facing * (50 + (f * 29) % 70), p.y - 20 + (f * 17) % 50, 1, -p.facing, ['#ffffff', '#ffe9a8']); if (f % 14 === 1) S.emit('sfx', 'swing', false, p.fighter); if (f >= m.startup + m.active - 1 && i.specialHeld && ++p.sp.n < 3) p.attackFrame = m.startup + 3; }
  }, onLand() { return true; }, onEnd(p, S) { if (p.grabInfo) S.letGo(p); } },
  // The tongue, out and back: m.way = [degrees from straight ahead, how far].
  lick: { onFrame(p, f, m, S) {
    if (f <= m.startup) return; if (f > m.startup + m.active) { p.sp = null; return; } const u = (f - m.startup) / m.active, a = m.way[0] * Math.PI / 180, d = 24 + (m.way[1] - 24) * (u < 0.6 ? Math.min(1, u * 3.4) : Math.max(0, 1 - (u - 0.6) * 2.4));
    p.sp = { x: p.x + p.facing * Math.cos(a) * d, y: p.y + m.mouth - Math.sin(a) * d }; if (f === m.startup + 1) S.emit('sfx', 'swing', false, p.fighter);
  } },
  // Up on a spring, then down with the lid first; where he lands two waves of coins run off to the sides.
  plunge: { onFrame(p, f, m, S) {
    if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) p.vy = Math.min(p.vy, 1.2); return; } const x = p.input ? p.input.stickX || 0 : 0, u = f - m.startup;
    if (u === 1) { p.vy = -m.rise; p.vx = x * 4.4; p.onGround = false; p.fastFalling = false; } if (u < m.top) { p.vx = Math.max(-4.2, Math.min(4.2, p.vx + x * 0.3)); return; }
    if (u < m.top + 5) { p.vy = 0; p.vx *= 0.6; p.noGrav = true; return; } if (f <= m.startup + m.active) { p.vy = 15.5; p.noGrav = true; p.vx = x * 1.6; if (f % 3 === 0) S.emit('fx', 'vstreak', p.x, p.y - 30, { dur: 6, color: '#ffe27a' }); }
  }, onLand(p, m, S) {
    if (p.attackFrame <= m.startup + m.top) return true; const B = m.shot; for (const d of [-1, 1]) S.spawnProjectile(p, { x: p.x + d * 26, y: p.y + 26, vx: d * B.speed, vy: 0, r: B.r, life: B.life, dmg: B.dmg, bkb: B.bkb, kbg: B.kbg, angle: B.angle, ground: 'slide', kind: 'coins' });
    S.emit('fx', 'shock', p.x, p.y + 40, { dur: 14, color: '#ffe27a', r: 60 }); S.emit('shake', 4); S.emit('sfx', 'twinkle'); S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true;
  } },
  // The lid shut tight: he takes it (the move's `armor`), and from the air he drops like a safe. B again opens up.
  shut: { onStart(p) { p.variant = p.onGround ? null : 'air'; }, onFrame(p, f, m, S) {
    const on = f > m.startup && f <= m.startup + m.active; if (p.variant !== 'air') { p.vx *= 0.7; if (on && f > m.startup + 8 && p.input && p.input.specialPressed) p.attackFrame = m.startup + m.active; return; }
    if (f <= m.startup) { p.vx *= 0.8; p.vy = Math.min(p.vy, 0.6); return; } if (on) { p.vy = 17.5; p.vx *= 0.7; p.noGrav = true; if (f % 2) S.emit('fx', 'vstreak', p.x, p.y - 40, { dur: 6, color: S.pink }); }
  }, onLand(p, m, S) {
    if (p.variant !== 'air' || p.attackFrame <= m.startup) { p.variant = null; return true; } S.emit('fx', 'shock', p.x, p.y + 40, { dur: 16, color: S.pink, r: 74 }); S.emit('shake', 6); S.emit('sfx', 'boom'); p.variant = null; p.attackFrame = m.rest; p.hitLog = {}; return true;
  } },
  // ---- Hook (M2-FTR-HOOK) ----
  // Holding B winds the hook up (`p.stored`, it keeps), letting go throws it; the more turns, the bigger, faster and harder. Shield or jump puts it away.
  toss: { onFrame(p, f, m, S) {
    if (!p.onGround) p.vy = Math.min(p.vy, 4); p.vx *= p.onGround ? 0.8 : 0.97;
    if (p.variant === 'go') {
      if (f === 1) { p.sp = { n: p.stored ? p.stored.n : 0 }; p.stored = null; }
      if (f === m.startup + 1 && p.sp) { const k = p.sp.n / m.most, B = m.shot; S.spawnProjectile(p, { x: p.x + p.facing * 34, y: p.y - 24, vx: p.facing * (B.speed + B.fast * k), vy: 0, r: B.r + B.big * k, life: B.life, dmg: m.dmg + B.dmg * k, bkb: m.bkb + B.bkb * k, kbg: m.kbg + B.kbg * k, angle: m.angle, kind: 'hook' }); S.emit('sfx', 'swing', false, p.fighter); if (k >= 1) { S.emit('sfx', 'boom'); S.emit('shake', 4); p.vx = -p.facing * 3; } }
      return;
    }
    collect(p, f, m, S);
  }, onLand() { return true; } },
  // The chain straight ahead (his grab button in the air); near a free ledge it goes to the ledge instead and pulls him there. Afterwards `chain` takes over.
  line: { onFrame(p, f, m, S) {
    if (f === m.startup + 1) { const L = p.onGround ? null : S.ledgeNear(p, p.x, p.y - 20, m.ledge); p.sp = { x: p.x + p.facing * 40, y: p.y - 22, vx: 0, vy: 0, got: L, n: 0 }; S.emit('sfx', L ? 'block' : 'swing', ...(L ? [] : [false, p.fighter])); return; }
    const T = p.sp; if (!T || f <= m.startup) return; if (T.got) { reelIn(p, m, S); return; }
    const k = (f - m.startup) / m.active, d = 40 + (m.reach - 40) * (k < 0.5 ? Math.min(1, k * 3.2) : Math.max(0, 1 - (k - 0.5) * 1.6)); T.x = p.x + p.facing * d; T.y = p.y - 22; if (k > 1.05) p.sp = null;
  } },
  // A whip: a wave runs out along the chain, comes back and brings with it whoever is caught on the last beat.
  lash: { onFrame(p, f, m, S) {
    if (!p.onGround) p.vy = Math.min(p.vy, 2.4); p.vx *= p.onGround ? 0.8 : 0.96; if (f <= m.startup) return; const u = f - m.startup; if (u === 1) { p.sp = { x: p.x + p.facing * 40, y: p.y - 22 }; S.emit('sfx', 'swing', false, p.fighter); }
    if (!p.sp) return; if (u > m.active + 8) { p.sp = null; return; } const k = Math.min(1, u / 8), b = u > m.active - 6 ? Math.max(0.06, 1 - (u - m.active + 6) / 14) : 1; p.sp.x = p.x + p.facing * (30 + (m.reach - 30) * k * b); p.sp.y = p.y - 22 + Math.sin(u * 0.72) * 22 * k * b; if (u % 8 === 0 && u < m.active) S.emit('sfx', 'swing', false, p.fighter);
  }, onLand() { return true; } },
  // Round and round and up.
  spinclimb: { onFrame(p, f, m, S) {
    const x = p.input ? p.input.stickX || 0 : 0; if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) p.vy = Math.min(p.vy, 1.4); return; } if (f === m.startup + 1) { p.vy = -m.rise; p.onGround = false; p.fastFalling = false; }
    if (f <= m.startup + m.active) { p.vx = Math.max(-4.6, Math.min(4.6, p.vx * 0.9 + x * 0.9)); if (f % 4 === 0) S.emit('fx', 'ring', p.x, p.y - 20, { dur: 8, color: S.pink, r: 40 }); if (f % 7 === 0) S.emit('sfx', 'swing', false, p.fighter); }
  } },
  // A weight on a short line that swings around him while the move is live: m.arc = [from, to, length], degrees from straight ahead, up is positive.
  swing: { onStart(p, m) { if (!p.onGround && m.variants && m.variants.air) p.variant = 'air'; }, onFrame(p, f, m, S) {
    const hub = m.hub === undefined ? -22 : m.hub; if (f <= m.startup) { if (m.from && f >= m.from) { const g = m.arc[0] * Math.PI / 180, r = m.arc[2] * Math.min(1, (f - m.from + 1) / 7); p.sp = { x: p.x + p.facing * Math.cos(g) * r, y: p.y + hub - Math.sin(g) * r }; } return; } if (f > m.startup + m.active) { const T = p.sp, k = f - m.startup - m.active; if (T) { T.x += (p.x + p.facing * 24 - T.x) * 0.36; T.y += (p.y + hub - 8 - T.y) * 0.36; if (k > 6) p.sp = null; } return; } const [a, b, r] = m.arc, u = (f - m.startup) / m.active, g = (a + (b - a) * u) * Math.PI / 180; p.sp = { x: p.x + p.facing * Math.cos(g) * r, y: p.y + hub - Math.sin(g) * r }; if (f === m.startup + 1) S.emit('sfx', 'swing', false, p.fighter);
  } },
  // Lets go of an anchor under himself. In the air the first ones lift him a little, each less than the one before.
  anchor: { onFrame(p, f, m, S) {
    if (f !== m.startup + 1) { if (f <= m.startup && !p.onGround) p.vy = Math.min(p.vy, 2); return; } const B = m.shot;
    S.spawnProjectile(p, { x: p.x + p.facing * (p.onGround ? 20 : 0), y: p.y + (p.onGround ? 14 : 34), vx: 0, vy: p.onGround ? -1 : 2, g: B.g, r: B.r, life: B.life, dmg: m.dmg, bkb: m.bkb, kbg: m.kbg, angle: m.angle, ground: 'stop', kind: 'anchor', blast: B.blast }); S.emit('sfx', 'land', p.fighter);
    if (!p.onGround) { const n = p.airOnce === true ? 1 : p.airOnce || 0; p.vy = -Math.max(0, m.hop - 2.6 * n); p.fastFalling = false; p.airOnce = n + 1; }
  }, onLand() { return true; } },

  // Holding B collects needles (`p.stored`, they keep), letting go throws them as a fan (variant `go`); shield or jump puts them away.
  needles: { onStart(p, m) { if (p.stored) p.sp = { had: p.stored.n }; }, onFrame(p, f, m, S) {
    const n = p.stored ? p.stored.n : 0; if (!p.onGround) p.vy = Math.min(p.vy, 4.4); p.vx *= p.onGround ? 0.8 : 0.97;
    if (p.variant === 'go') {
      if (f === 1) { p.sp = { n: Math.max(1, n) }; p.stored = null; }
      if (f === m.startup + 1 && p.sp) {
        const B = m.shot, k = p.sp.n, down = p.onGround ? 0 : 38;   // from the air they go down
        for (let j = 0; j < k; j++) { const u = j - (k - 1) / 2, a = (down + u * B.fan) * Math.PI / 180; S.spawnProjectile(p, { x: p.x + p.facing * 24, y: p.y - 24 + u * 3, vx: p.facing * Math.cos(a) * B.speed, vy: Math.sin(a) * B.speed, r: B.r, life: B.life, dmg: m.dmg, bkb: m.bkb, kbg: m.kbg, angle: m.angle, kind: 'needle' }); }
        S.emit('sfx', 'swing', false, p.fighter);
      }
      return;
    }
    collect(p, f, m, S);
  }, onLand() { return true; } },
  // The end of the chain (p.sp.x, p.sp.y) is pulled to where the stick points, m.reach away from the hand at most. In the air it holds on to a free ledge it comes near (S.ledgeNear) and pulls him there.
  chain: { onFrame(p, f, m, S) {
    const i = p.input || {}, hx = p.x + p.facing * 30, hy = p.y - 22; if (!p.onGround) { p.vy = Math.min(p.vy, 3); p.vx *= 0.97; } else p.vx *= 0.8;
    if (f === m.startup + 1) { p.sp = { x: hx + p.facing * 24, y: hy, vx: p.facing * 15, vy: -4, got: null, n: 0 }; S.emit('sfx', 'swing', false, p.fighter); return; }
    const T = p.sp; if (!T || f <= m.startup) return;
    if (T.got) { reelIn(p, m, S); return; }
    if (f > m.startup + m.active) { T.x += (hx - T.x) * 0.3; T.y += (hy - T.y) * 0.3; return; }
    const sx = i.stickX || 0, sy = i.stickY || 0, q = Math.hypot(sx, sy), ux = q > 0.3 ? sx / q : p.facing * 0.97, uy = q > 0.3 ? sy / q : 0.24;
    T.vx = (T.vx + (hx + ux * m.reach - T.x) * 0.03) * 0.88; T.vy = (T.vy + (hy + uy * m.reach - T.y) * 0.03) * 0.88; T.x += T.vx; T.y += T.vy; const dx = T.x - hx, dy = T.y - hy, d = Math.hypot(dx, dy); if (d > m.reach) { T.x = hx + dx / d * m.reach; T.y = hy + dy / d * m.reach; }
    if (p.onGround) T.y = Math.min(T.y, p.y + 40); else { T.got = S.ledgeNear(p, T.x, T.y, m.pull); if (T.got) S.emit('sfx', 'block'); }
  }, onLand() { return true; } },
  // A blast, then nobody is there for m.gone updates, and he comes out m.far away in the direction of the stick.
  vanish: { onFrame(p, f, m, S) {
    const a = m.startup + m.active, b = a + m.gone; if (f === 1) { p.fastFalling = false; p.sp = { gone: false }; } if (!p.sp) return;
    if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) p.vy = Math.min(p.vy, 1.2); return; }
    if (f === m.startup + 1) { S.emit('fx', 'ring', p.x, p.y - 14, { dur: 14, color: S.pink, r: 64 }); S.emit('fx', 'puff', p.x, p.y - 14, { dur: 24, color: '#e9e4f4', r: 46 }); S.emit('shake', 4); S.emit('sfx', 'boom'); }
    if (f <= a) { p.vx *= 0.5; if (!p.onGround) { p.vy = 0; p.noGrav = true; } return; }
    if (f === a + 1) {
      const i = p.input || {}; let x = i.stickX || 0, y = i.stickY || 0, q = Math.hypot(x, y); if (q < 0.3) { x = 0; y = -1; q = 1; } if (p.onGround && y > 0) { y = 0; x = Math.sign(x) || p.facing; q = 1; }
      x /= q; y /= q; p.sp = { gone: true, vx: x * m.far / m.gone, vy: y * m.far / m.gone }; if (Math.abs(x) > 0.2) p.facing = Math.sign(x); if (y < 0) p.onGround = false;
    }
    if (f <= b) { p.vx = p.sp.vx; p.vy = p.onGround ? 0 : p.sp.vy; p.noGrav = true; return; }
    if (f === b + 1) { p.sp = { gone: false }; p.vx *= 0.25; p.vy = Math.min(0, p.vy * 0.25); S.emit('fx', 'puff', p.x, p.y - 14, { dur: 20, color: '#e9e4f4', r: 34 }); S.emit('sfx', 'swing', false, p.fighter); }
  }, onLand(p, m, S) { if (p.attackFrame <= m.startup + m.active + m.gone) return true; S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true; } },
  // A step back that nothing can hit; the puff goes off where he stood. `oncePerAir`, as for the arrow key.
  smoke: { onFrame(p, f, m, S) {
    if (f === 1) { p.sp = { x: p.x, y: p.y, face: p.facing }; p.fastFalling = false; if (!p.onGround) p.airOnce = true; S.emit('sfx', 'swing', false, p.fighter); S.emit('particles', p.x, p.y + 20, 5, 0, ['#e9e4f4', '#bdb4d6', '#ffffff']); } if (!p.sp) return;
    if (f <= m.startup + m.active) { p.vx = -p.sp.face * m.back * (1 - f / 26); if (!p.onGround) p.vy = Math.min(p.vy, 0.5); } else p.vx *= 0.7;
    if (f === m.shot.at) { S.spawnProjectile(p, { x: p.sp.x, y: p.sp.y - 8, vx: 0, vy: 0, r: m.shot.r, life: m.shot.life, dmg: m.dmg, bkb: m.bkb, kbg: m.kbg, angle: m.angle, clanks: false, reflectable: false, kind: 'puff' }); S.emit('fx', 'puff', p.sp.x, p.sp.y - 8, { dur: 26, color: '#e9e4f4', r: 38 }); S.emit('sfx', 'hiss'); }
  }, onLand() { return true; } },

  // Along the ground a sliding boot; from the air (variant `air`) a steep dive that ends in the floor.
  divekick: { onStart(p) { p.variant = p.onGround ? null : 'air'; p.fastFalling = false; }, onFrame(p, f, m, S) {
    const on = f > m.startup && f <= m.startup + m.active;
    if (p.variant !== 'air') { if (on) { p.vx = p.facing * m.selfVel * (p.onGround ? 1 : 0.6); S.emit('fx', 'streak', p.x - p.facing * 10, p.y + 16, { dur: 8, color: S.dark, dir: p.facing }); } else p.vx *= 0.84; return; }
    if (f <= m.startup) { p.vx *= 0.85; p.vy = f <= 4 ? -3.4 : Math.min(p.vy, 0.6); return; }
    if (on) { p.vx = p.facing * 7; p.vy = 15; p.noGrav = true; if (f % 2) S.emit('particles', p.x - p.facing * 10, p.y - 10, 1, 0, S.darkPal); }
  }, onLand(p, m, S) {
    if (p.variant !== 'air') return true; if (p.attackFrame <= m.startup) { p.variant = null; return true; }   // touched down before the dive: the sliding boot
    S.emit('fx', 'shock', p.x + p.facing * 20, p.y + 40, { dur: 16, color: S.dark, r: 80 }); S.emit('shake', 5); S.emit('sfx', 'land', p.fighter); S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true;
  } },

  // ---- Echo (M2-FTR-ECHO) ----
  // A ball of sound: hops along the ground, lower every time.
  ping: { onFrame(p, f, m, S) {
    if (!p.onGround && f <= m.startup) p.vy = Math.min(p.vy, 3); if (f !== m.startup + 1) return; const B = m.shot;
    S.spawnProjectile(p, { x: p.x + p.facing * 30, y: p.y - 24, vx: p.facing * B.speed, vy: -B.up, g: B.g, r: B.r, life: B.life, dmg: m.dmg, bkb: m.bkb, kbg: m.kbg, angle: m.angle, ground: 'bounce', kind: 'ping' }); S.emit('sfx', 'twinkle');
  }, onLand(p, m, S) { S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true; } },

  // ---- Slick (M2-FTR-SLICK) ----
  // A slow ball of sparks: dips, touches the ground once, is gone the second time.
  spark: { onFrame(p, f, m, S) {
    if (!p.onGround && f <= m.startup) p.vy = Math.min(p.vy, 2.6); if (f === m.startup - 2) S.emit('particles', p.x + p.facing * 6, p.y + 36, 4, p.facing, S.sparks); if (f !== m.startup + 1) return; const B = m.shot;
    S.spawnProjectile(p, { x: p.x + p.facing * 32, y: p.y + 8, vx: p.facing * B.speed, vy: -B.up, g: B.g, r: B.r, life: B.life, dmg: m.dmg, bkb: m.bkb, kbg: m.kbg, angle: m.angle, ground: 'bounce', hops: B.hops, kind: 'spark' }); S.emit('sfx', 'swing', false, p.fighter);
  }, onLand(p, m, S) { S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true; } },
  // Hold B at m.holdAt to wind up (up to m.holdMax updates, up to 2.4 x the damage and the speed that goes with it), let go to fly, head first. One launch in eight misfires (variant `misfire`): full speed and more, whatever the charge.
  missile: { onFrame(p, f, m, S) {
    if (f === 1) { p.sp = { c: 0, v: 0 }; p.fastFalling = false; } if (!p.sp) return;
    if (f <= m.startup) { p.vx *= 0.88; if (!p.onGround) p.vy = Math.min(p.vy, 1.6); if (f % 6 === 0) S.emit('particles', p.x - p.facing * 16, p.y + 34, 1, -p.facing, S.sparks); }
    if (f === m.holdAt && p.input && p.input.specialHeld && p.sp.c < m.holdMax) { p.sp.c++; p.attackFrame--; if (p.sp.c === m.holdMax) { p.twinkle = 30; S.emit('sfx', 'twinkle'); } }
    if (f === m.startup + 1) {
      const k = p.sp.c / m.holdMax, bad = S.roll(p, 8) === 0; if (bad) p.variant = 'misfire'; else p.chargeMult = 1 + 1.43 * k; p.sp.v = bad ? m.variants.misfire.selfVel : m.selfVel + 7.5 * k; p.onGround = false; p.vy = bad ? -3.2 : -2.6;
      S.emit('sfx', bad ? 'boom' : 'jump', p.fighter, true); S.emit('fx', 'ring', p.x - p.facing * 20, p.y, { dur: 14, color: bad ? '#ffb13d' : S.pink, r: bad ? 84 : 44 }); if (bad) { S.emit('shake', 7); S.emit('particles', p.x, p.y, 16, -p.facing, S.sparks); }
    }
    if (f <= m.startup || f > m.startup + m.active) { if (f === m.startup + m.active + 1) p.vx *= 0.45; return; }
    p.vx = p.facing * p.sp.v; p.vy = Math.min(p.vy, 3.4) - p.s.gravity * 0.62; S.emit('fx', 'streak', p.x - p.facing * 14, p.y - 6, { dur: 9, color: p.variant === 'misfire' ? '#ffb13d' : S.pink, dir: p.facing }); if (f % 2 === 0) S.emit('particles', p.x - p.facing * 34, p.y + 2, p.variant === 'misfire' ? 3 : 1, -p.facing, S.sparks);
  }, onHit(p, v, m, S) { S.endAttack(p); p.onGround = false; p.vy = -7; p.vx = -p.facing * 3.5; p.fastFalling = false; },
  onLand(p, m, S) { if (p.attackFrame <= m.startup + 1) return true; const v = p.vx; S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); p.vx = v; return true; } },   // slides on his belly
  // Rolls half a step in, then goes straight up behind the fist.
  jumppunch: { onFrame(p, f, m, S) {
    if (f <= m.startup) { if (p.onGround) p.vx = p.facing * 3; else { p.vx *= 0.8; p.vy = Math.min(p.vy, 1.4); } return; }
    if (f === m.startup + 1) { p.vy = -m.rise; p.vx = (p.input ? p.input.stickX || 0 : 0) * 3; p.onGround = false; p.fastFalling = false; S.emit('fx', 'ring', p.x + p.facing * 10, p.y - 10, { dur: 12, color: '#ffb13d', r: 40 }); }
    if (f <= m.startup + m.active) S.emit('particles', p.x, p.y + 32, 2, 0, S.sparks);
  }, onHit(p, v, m, S) { if (p.attackFrame <= m.startup + 2) { S.emit('shake', 6); S.emit('sfx', 'boom'); } } },
  // Whirls through people. The stick steers; every tap of B lifts him, a little less each time.
  spin: { onFrame(p, f, m, S) {
    const x = p.input ? p.input.stickX || 0 : 0, on = f > m.startup && f <= m.startup + m.active;
    if (f === 1) { p.sp = { up: 0, face: p.facing }; p.fastFalling = false; if (!p.onGround) p.vy = Math.min(p.vy, -3); } if (!p.sp) return;
    if (f > 1 && f <= m.startup + 36 && p.input && p.input.specialPressed && p.sp.up < 9) { p.sp.up++; p.vy = Math.min(p.vy, -(7.6 - p.sp.up * 0.55)); p.onGround = false; S.emit('particles', p.x, p.y + 34, 3, 0, S.sparks); }
    if (f === m.startup + m.active + 1) p.facing = p.sp.face; if (!on) return; if (f % 3 === 0) p.facing = -p.facing; p.vx = Math.max(-6.4, Math.min(6.4, p.vx + x * (p.onGround ? 0.95 : 0.7))); if (!p.onGround) p.vy = Math.min(p.vy, 4.2);
    if (f % 5 === 0) S.emit('fx', 'ring', p.x, p.y - 6 + (f % 3) * 12, { dur: 9, color: S.pink, r: 34 }); if (f % 8 === 1) S.emit('sfx', 'swing', false, p.fighter);
  }, onLand() { return true; } },

  // ---- Glitch (M2-FTR-GLITCH) ----
  // One square per press, each in an arc of its own; B again = the next one, sooner.
  pixels: { onFrame(p, f, m, S) {
    if (f === 1) p.sp = { again: false }; if (!p.sp) return; if (!p.onGround && f <= m.startup) p.vy = Math.min(p.vy, 3);
    if (f === m.startup + 1) { const k = S.roll(p, 5); S.spawnProjectile(p, { x: p.x + p.facing * 18, y: p.y - 58, vx: p.facing * (2.4 + k * 1.15) + p.vx * 0.3, vy: -9.6 - (4 - k) * 0.7, g: m.shot.g, r: m.shot.r, life: m.shot.life, dmg: m.dmg, bkb: m.bkb, kbg: m.kbg, angle: m.angle, kind: 'pixel' }); S.emit('sfx', 'swing', false, p.fighter); }
    if (f > m.startup && p.input && p.input.specialPressed) p.sp.again = true; if (p.sp.again && f === m.again) { p.attackFrame = m.startup - 6; p.sp.again = false; }
  }, onLand() { return true; } },
  // The sign: a number from 1 to 9 picks the variant. 1 hurts himself, 7 takes something back.
  error: { onStart(p, m, S) { p.variant = String(1 + S.roll(p, 9)); }, onFrame(p, f, m, S) {
    if (!p.onGround && f <= m.startup) { p.vy = Math.min(p.vy, 2.4); p.vx *= 0.94; } if (f !== m.startup + 1) return;
    if (p.variant === '1') p.hp = Math.min(999, p.hp + 12); if (p.variant === '9') { S.emit('shake', 6); S.emit('sfx', 'boom'); } else S.emit('sfx', 'twinkle');
  }, onHit(p, v, m, S) { if (p.variant === '7') { p.hp = Math.max(0, p.hp - 8); S.emit('sfx', 'heal'); } } },
  // The key with the arrow throws him up; he can act as soon as it has let go of him. `oncePerAir`: not again before he has been on the ground, on a ledge or hit.
  arrowkey: { onFrame(p, f, m, S) {
    if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) { p.vy = Math.min(p.vy, 1); p.noGrav = true; } return; }
    if (f === m.startup + 1) { p.sp = { x: p.x, y: p.y + 48 }; p.vy = -m.rise; p.vx = (p.input ? p.input.stickX || 0 : 0) * 5; p.onGround = false; p.fastFalling = false; p.airOnce = true; S.emit('fx', 'ring', p.x, p.y + 40, { dur: 12, color: '#ffffff', r: 40 }); S.emit('sfx', 'jump', p.fighter, true); }
    if (f === m.startup + 14) S.endAttack(p);
  }, onLand() { return true; } },
  // Holds the box out as long as B is held (its circle has `store`: projectileClashes puts a shot in). With three shots in it the same press lets them all out: 3 times what they would have done.
  buffer: { onStart(p, m, S) { if (p.stored && p.stored.n >= 3) { p.variant = 'out'; p.chargeMult = Math.max(18, Math.min(60, 3 * p.stored.d)); p.stored = null; S.emit('sfx', 'twinkle'); } }, onFrame(p, f, m, S) {
    if (!p.onGround) p.vy = Math.min(p.vy, 3.2); p.vx *= 0.9; if (p.variant === 'out') { if (f === m.startup + 1) { S.emit('shake', 6); S.emit('sfx', 'boom'); } return; }
    if (f === m.hold && p.input && p.input.specialHeld && !(p.stored && p.stored.n >= 3)) p.attackFrame = m.hold - 2;
  }, onLand() { return true; } },
  // Wind upwards: whoever is above him goes up and is not hurt.
  fan: { onFrame(p, f, m, S) { if (f <= m.startup || f > m.startup + m.active) return; const G = m.gust; S.gust(p, 0, G.dy, G.r, G.up, G.max); if (!p.onGround && f % 2) p.vy -= 0.34; if (f % 6 === 1) S.emit('sfx', 'swing', false, p.fighter); } },
  // Straight down on a key.
  capslock: { onFrame(p, f, m, S) { if (f <= m.startup) { p.vy = Math.min(p.vy, 0.8); p.vx *= 0.8; return; } if (f > m.startup + m.active) return; if (f === m.startup + 1) p.fastFalling = false; p.vy = 15.5; p.noGrav = true; p.vx *= 0.9; S.emit('fx', 'vstreak', p.x, p.y - 30, { dur: 5, color: '#ffffff' }); } },

  // ---- items (M2-ITM-09) ----
  slingshot: { onFrame(p, f, m, S) { if (f === m.startup + 1) S.fireSling(p, m.shot); } },

  // ---- Volt (M2-FTR-VOLT) ----
  // A thrown dart. On the ground it makes the target flinch; in the air it is thinner and faster and only does damage. B again = the next one, sooner.
  dart: { onFrame(p, f, m, S) {
    if (f === 1) p.sp = { again: false };
    if (f === m.startup + 1) {
      const D = p.onGround ? m.dart.ground : m.dart.air;
      S.spawnProjectile(p, { x: p.x + p.facing * 30, y: p.y - 22, vx: p.facing * D.speed, r: D.r, life: D.life, dmg: D.dmg, bkb: D.bkb, kbg: 0, angle: 0, clanks: false, flinch: D.flinch, kind: 'dart' });
      S.emit('sfx', 'throw');
    }
    if (p.sp && f > m.startup && p.input && p.input.specialPressed) p.sp.again = true;
    if (p.sp && p.sp.again && f === m.again) p.attackFrame = 0;   // the step's own + 1 makes it frame 1 again
  }, onLand(p, m, S) { S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true; } },   // landing cuts the throw short
  // A straight dash through the air or along the ground. B again during it = stop short.
  bolt: { onFrame(p, f, m, S) {
    if (f === 1) p.sp = { cut: 0 };
    if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) { p.vy = Math.min(p.vy, 1.5); p.noGrav = true; } return; }
    if (p.sp && !p.sp.cut && f > m.startup + 1 && f <= m.startup + m.active && p.input && p.input.specialPressed) p.sp.cut = f;
    if (p.sp && p.sp.cut && f <= m.startup + m.active) { p.attackFrame = m.startup + m.active; p.vx = p.facing * m.selfVel * 0.3; return; }
    if (f <= m.startup + m.active) { p.vx = p.facing * m.selfVel; if (!p.onGround) { p.vy = 0; p.noGrav = true; } S.emit('fx', 'streak', p.x - p.facing * 14, p.y - 18, { dur: 9, color: f % 2 ? '#fff6a8' : S.pink, dir: p.facing }); }
    else if (f === m.startup + m.active + 1 && Math.abs(p.vx) > 9) p.vx = p.facing * 9;
  } },
  // Charges in place, then flies in the held direction (16 of them).
  charge: { onFrame(p, f, m, S) {
    const L = m.launch;
    if (f === 1) { p.sp = { dx: 0, dy: -1 }; p.fastFalling = false; }
    if (f < L.at) { p.vx *= 0.82; if (!p.onGround) { p.vy = Math.min(p.vy * 0.8 + 0.12, 1.6); p.noGrav = true; } if (f % 4 === 0) S.emit('particles', p.x, p.y - 20, 2, 0, ['#fff6a8', '#8fe9ff', '#fff']); return; }
    if (f === L.at) {
      let [dx, dy] = aim16(p.input ? p.input.stickX : 0, p.input ? p.input.stickY : 0);
      if (p.onGround && dy > 0) { dy = 0; dx = dx || p.facing; }   // into the floor = along it
      p.sp = { dx, dy, tilt: Math.atan2(dx, -dy) * 180 / Math.PI }; if (Math.abs(dx) > 0.01) p.facing = Math.sign(dx); if (dy < 0) p.onGround = false;
      S.emit('fx', 'ring', p.x, p.y - 18, { dur: 16, color: '#fff6a8', r: 60 }); S.emit('shake', 3); S.emit('sfx', 'jump', p.fighter, true);
    }
    if (f >= L.at && f < L.at + L.frames && p.sp) { p.vx = p.sp.dx * L.speed; p.vy = p.sp.dy * L.speed; p.noGrav = !p.onGround; S.emit('particles', p.x, p.y - 10, 2, 0, ['#fff6a8', '#8fe9ff', '#fff']); }
    else if (f === L.at + L.frames && p.sp) { p.vx = p.sp.dx * L.speed * 0.35; p.vy = p.sp.dy * L.speed * 0.35; p.sp = null; }
  }, onLand(p, m, S) {
    if (p.attackFrame < m.launch.at + 2) return true;   // still charging: go on, on the ground
    S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true;
  } },
  // Frame 1 hits; the reflector stays up while B is held. Jump out of it from m.jumpCancel[0] on, on the ground or in the air.
  shine: { onFrame(p, f, m, S) {
    if (f === 1) { p.fastFalling = false; p.vx *= 0.35; if (!p.onGround && p.vy < 0) p.vy = 0; S.emit('fx', 'ring', p.x, p.y - 18, { dur: 9, color: '#8fe9ff', r: 46 }); S.emit('sfx', 'block'); }
    if (!p.onGround && f <= 8) p.vy = Math.min(p.vy, 2.4);
    if (f === m.startup + m.active && p.input && p.input.specialHeld) p.attackFrame = m.hold - 1;   // B held: loop the last frames of the reflector
  }, onLand(p) { return p.attackFrame > 0; } },
  // ---- the seventeen of owner decision 47 (M2-FTR-MORE) ----
  ...SPECIALS_A, ...SPECIALS_B, ...SPECIALS_C,
};

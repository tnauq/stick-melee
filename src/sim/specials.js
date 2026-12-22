// Special-move behaviours (ROADMAP M2-ENG-02): what a special does besides its hitboxes. A move names one with `special: '<key>'`;
// the four B moves of the shared table use SPECIAL_DEFAULT. Every hook is optional:
//   onStart(p, m, S)     the press (p.attackFrame is 1)              onHit(p, victim, m, S)  a hit of the move just landed
//   onFrame(p, f, m, S)  each update, before the hitboxes of frame f   onLand(p, m, S)         touched down; return true = the move goes on
//   onEnd(p, S)          the move is over, for whatever reason (also when its user is hit)
// m = atkData(p); S = the sim's functions (simApi in index.html). A behaviour changes only its own player and calls S; what it
// has to remember goes into p.sp (plain data, cleared when a move starts and ends), so snapshots and rollback carry it.
export const SPECIAL_DEFAULT = { nspecial: 'burst', sspecial: 'lunge', uspecial: 'rise', dspecial: 'stomp' };

// The nearest of 16 directions to the stick (up when it is at rest), as a unit vector.
export function aim16(x, y) {
  if (Math.hypot(x, y) < 0.3) return [0, -1];
  const a = Math.round(Math.atan2(y, x) / (Math.PI / 8)) * (Math.PI / 8);
  return [Math.cos(a), Math.sin(a)];
}

export const SPECIALS = {
  // ---- the shared kit (Stick, Brick, Zip) ----
  burst: { onFrame(p, f, m, S) { if (p.hand && f === m.startup + 1) S.emit('fx', 'ring', p.hand.x, p.hand.y, { dur: 14, color: S.pink, r: p.heavy ? 55 : 40 }); } },
  lunge: { onFrame(p, f, m, S) { if (f <= m.startup || f > m.startup + m.active) return; if (p.hand) S.emit('fx', 'streak', p.x, p.y - 25, { dur: 8, color: S.pink, dir: p.facing }); p.vx = p.facing * m.selfVel; } },
  rise: { onFrame(p, f, m, S) {
    if (f === m.startup + 1) { p.vy = -m.rise; p.vx = (p.input ? p.input.stickX : 0) * 4; p.onGround = false; p.fastFalling = false; }
    if (p.hand && f > m.startup && f <= m.startup + 12) S.emit('particles', p.x, p.y + 30, 2, 0, [S.pink, '#ffd6f5', '#fff']);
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
    if (p.sp.air) { p.vy -= p.s.gravity * 0.5; p.vx = Math.max(-6.5, Math.min(6.5, p.vx + x * 0.9)); if (f % 3 === 0) S.emit('particles', p.x, p.y + 20, 2, 0, [S.pink, '#ffd6f5', '#fff']); }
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
    if (f > m.startup && f <= m.startup + m.active && f % 2 === 0) S.emit('particles', p.x + p.facing * 14, p.y + 24, 1, 0, [S.pink, '#ffd6f5']);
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
      S.emit('fx', 'ring', p.x, p.y - 18, { dur: 16, color: '#fff6a8', r: 60 }); S.emit('shake', 3); S.emit('sfx', 'jump');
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
};

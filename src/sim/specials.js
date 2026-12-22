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

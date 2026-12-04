// Stick Melee headless test harness.
// Loads the real game script from index.html, stubs the browser, and MEASURES behaviour.
// Run: node tests/sim.js   (exit code 1 on any failure)
// Rule: every test must measure something in the running sim. No assert(true).

const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = html.match(/<script>([\s\S]*)<\/script>/);
let failures = 0, passes = 0;
function check(name, cond, detail) {
  if (cond) { passes++; console.log('PASS  ' + name + (detail !== undefined ? '  (' + detail + ')' : '')); }
  else { failures++; console.log('FAIL  ' + name + (detail !== undefined ? '  (' + detail + ')' : '')); }
}

// ---------- Boot a fresh game instance ----------
function boot(viewW = 1280, viewH = 720) {
  const noop = () => {};
  const ctx = new Proxy({}, { get: (t, k) => (k === 'createLinearGradient' ? () => ({ addColorStop: noop }) : noop), set: () => true });
  const el = () => ({ style: {}, addEventListener: noop, textContent: '' });
  const canvas = Object.assign(el(), { getContext: () => ctx, width: 0, height: 0 });
  const doc = { getElementById: id => (id === 'c' ? canvas : el()), addEventListener: noop };
  const win = { innerWidth: viewW, innerHeight: viewH, devicePixelRatio: 2, addEventListener: noop };
  const src = m[1] + `
;return { players, keys, touch, update, render, startAttack, attacks, getCamera, restartMatch,
  platforms: () => platforms, WORLD_W, WORLD_H, fastFall, shortHop, fullJump,
  setCpu: v => { cpuEnabled = v; }, state: () => matchState,
  ARM_POSES, ATTACK_ARMS, armJoints, UPPER_ARM, FOREARM, legJoints, feetWorld, THIGH, SHIN };`;
  const fn = new Function('document', 'window', 'requestAnimationFrame', 'setTimeout', src);
  const g = fn(doc, win, noop, noop);
  g.setCpu(false);
  g.canvas = canvas;
  return g;
}

function steps(g, n) { for (let i = 0; i < n; i++) g.update(); }
function ground(g) { steps(g, 30); }
const p = (g, i) => g.players[i];

// Pin the victim in front of attacker and return total damage dealt by one attack.
function pinnedDamage(type, dx = 40) {
  const g = boot(); ground(g);
  const a = p(g, 0), v = p(g, 1);
  a.facing = 1; v.hp = 0;
  g.startAttack(a, type);
  for (let i = 0; i < 40; i++) { v.x = a.x + dx; v.y = a.y; v.vx = 0; v.vy = 0; v.shielding = false; v.attackFrame = 0; g.update(); }
  return v.hp;
}

// ---------- 1. Script health ----------
let g0;
try { g0 = boot(); check('Script parses and boots', true, 'new Function compiled index.html <script>'); }
catch (e) { check('Script parses and boots', false, e.message); console.log('\nFailures: ' + failures); process.exit(1); }

try { g0.setCpu(true); for (let i = 0; i < 3600; i++) { g0.update(); g0.render(); if (g0.state() === 'gameOver') g0.restartMatch(); } check('Sim + render run 3600 frames with CPU on, no throw', true); }
catch (e) { check('Sim + render run 3600 frames with CPU on, no throw', false, e.message); }

// ---------- 2. Damage / single hit ----------
for (const t of ['jab', 'ftilt', 'fsmash']) {
  const d = pinnedDamage(t);
  check(`${t} deals exactly its listed damage once`, d === boot().attacks[t].dmg, `${d} vs ${boot().attacks[t].dmg}`);
}

// ---------- 3. Jumping ----------
{
  const g = boot(); ground(g); const a = p(g, 0); const y0 = a.y;
  g.keys.Space = true; g.update(); g.keys.Space = false;
  let minY = a.y; for (let i = 0; i < 50; i++) { g.update(); minY = Math.min(minY, a.y); if (i === 5) check('1-frame tap leaves 1 jump', a.jumps === 1, `jumps=${a.jumps}`); }
  const shortH = y0 - minY;
  const g2 = boot(); ground(g2); const b = p(g2, 0); const y1 = b.y;
  g2.keys.Space = true; let minY2 = b.y; let jumpsAt10;
  for (let i = 0; i < 50; i++) { g2.update(); minY2 = Math.min(minY2, b.y); if (i === 10) jumpsAt10 = b.jumps; }
  g2.keys.Space = false;
  const fullH = y1 - minY2;
  check('Held jump = full hop, higher than short hop', fullH > shortH + 40, `full=${fullH.toFixed(0)} short=${shortH.toFixed(0)}`);
  check('Holding jump does not burn the double jump', jumpsAt10 === 1, `jumps=${jumpsAt10}`);
  // second press double jumps
  const g3 = boot(); ground(g3); const c = p(g3, 0);
  g3.keys.Space = true; steps(g3, 8); g3.keys.Space = false; steps(g3, 3);
  g3.keys.Space = true; g3.update(); g3.keys.Space = false; g3.update();
  check('Second press uses double jump', c.jumps === 0, `jumps=${c.jumps}`);
}
{ // mobile jump button: press in air = exactly one double jump, release does nothing
  const g = boot(); ground(g); const a = p(g, 0);
  g.touch.jump = true; steps(g, 8); g.touch.jump = false; steps(g, 4);
  const before = a.jumps;
  g.touch.jump = true; g.update(); g.touch.jump = false; g.update(); g.update();
  check('Mobile jump: one press in air = one double jump, release adds none', before === 1 && a.jumps === 0, `before=${before} after=${a.jumps}`);
}

// ---------- 4. Fast-fall ----------
{
  const g = boot(); ground(g); const a = p(g, 0);
  a.y = 200; a.vy = 4; a.onGround = false; g.keys.ArrowDown = true; steps(g, 3); g.keys.ArrowDown = false;
  check('Fast-fall vy settles at fastFall', Math.abs(a.vy - g.fastFall) < 1e-9, `vy=${a.vy}`);
}

// ---------- 5. Aerials, facing, bair ----------
{
  const g = boot(); ground(g); const a = p(g, 0);
  a.y = 200; a.vy = 0; a.onGround = false; a.facing = 1;
  g.keys.ArrowLeft = true; steps(g, 10);
  check('No turnaround in the air (hold back 10 frames)', a.facing === 1, `facing=${a.facing}`);
  g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; g.keys.ArrowLeft = false;
  check('Back + attack in air = bair', a.attackType === 'bair', `got ${a.attackType}`);
}
{
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1);
  a.facing = 1; g.startAttack(a, 'bair'); let vx = null;
  for (let i = 0; i < 12 && vx === null; i++) { v.x = a.x - 40; v.y = a.y; v.vx = 0; v.vy = 0; v.shielding = false; const h = v.hp; g.update(); if (v.hp > h) vx = v.vx; }
  check('Bair launches the victim away (behind = left => vx < 0)', vx !== null && vx < 0, `vx=${vx && vx.toFixed(2)}`);
}
{
  const g = boot(); ground(g); const a = p(g, 0);
  a.y = 200; a.vy = 0; a.onGround = false; a.facing = 1;
  g.keys.ArrowUp = true; g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; g.keys.ArrowUp = false;
  check('Up + attack in air = uair (and no double jump)', a.attackType === 'uair' && a.jumps === 2, `${a.attackType}, jumps=${a.jumps}`);
}

// ---------- 6. Ground attack mapping ----------
function groundAttack(keysDown) {
  const g = boot(); ground(g); const a = p(g, 0); a.facing = 1;
  keysDown.forEach(k => g.keys[k] = true); g.update(); g.keys.KeyJ = true; g.update();
  return a.attackType;
}
check('Right + attack on ground = ftilt (keyboard)', groundAttack(['ArrowRight']) === 'ftilt', groundAttack(['ArrowRight']));
check('Up + attack on ground = utilt, no jump', groundAttack(['ArrowUp']) === 'utilt', groundAttack(['ArrowUp']));
check('Down + attack on ground = dtilt', groundAttack(['ArrowDown']) === 'dtilt', groundAttack(['ArrowDown']));
check('Neutral attack on ground = jab', groundAttack([]) === 'jab', groundAttack([]));

// ---------- 7. Commitment / shield ----------
{
  const g = boot(); ground(g); const a = p(g, 0);
  g.keys.ShiftLeft = true; g.update(); g.keys.KeyJ = true; g.update();
  check('Cannot attack while shielding', a.shielding === true && a.attackType === null, `shield=${a.shielding} atk=${a.attackType}`);
  g.keys.ShiftLeft = false; g.keys.KeyJ = false; steps(g, 20);
  g.keys.KeyJ = true; g.update(); g.keys.ShiftLeft = true; g.update();
  check('Cannot shield during an attack', a.attackType !== null && a.shielding === false, `shield=${a.shielding} atk=${a.attackType}`);
  g.keys.ShiftLeft = false; g.keys.KeyJ = false;
}
{
  const g = boot(); ground(g); const a = p(g, 0); a.facing = 1;
  g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; const x0 = a.x;
  g.keys.ArrowRight = true; steps(g, 5); g.keys.ArrowRight = false;
  check('Grounded attack commits: cannot walk during jab', Math.abs(a.x - x0) < 3, `moved ${(a.x - x0).toFixed(2)}`);
}
{
  const g = boot(); ground(g); const a = p(g, 0);
  g.touch.shield = true; steps(g, 3);
  check('Mobile shield button holds shield', a.shielding === true, `shield=${a.shielding}`);
  g.touch.shield = false; g.update();
  check('Mobile shield releases', a.shielding === false);
}

// ---------- 8. Hitboxes ----------
check('Jab does not hit an opponent behind you', pinnedDamage('jab', -40) === 0, pinnedDamage('jab', -40));
check('Nair hits behind (spin)', (() => { const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1; g.startAttack(a, 'nair'); for (let i = 0; i < 20; i++) { v.x = a.x - 40; v.y = a.y; v.vx = 0; v.vy = 0; v.shielding = false; g.update(); } return v.hp > 0; })());
check('Utilt hits a grounded opponent next to you', pinnedDamage('utilt', 30) > 0, pinnedDamage('utilt', 30));
check('Usmash hits a grounded opponent next to you', pinnedDamage('usmash', 30) > 0, pinnedDamage('usmash', 30));

// ---------- 9. Per-player input + DI ----------
{
  const g = boot(); ground(g); const v = p(g, 1), a = p(g, 0);
  const sp = g.platforms()[1];
  v.x = sp.x + sp.w / 2; v.y = sp.y - 40; v.vy = 0;
  g.keys.ArrowDown = true; steps(g, 6); g.keys.ArrowDown = false;
  check('P1 holding down does not drop the CPU through a platform', Math.abs(v.y - (sp.y - 40)) < 1, `cpu y=${v.y.toFixed(1)} surface=${sp.y - 40}`);
}
function launchAngle(victimIdx, stick) {
  const g = boot(); ground(g);
  const a = p(g, 1 - victimIdx), v = p(g, victimIdx);
  a.facing = Math.sign(v.x - a.x) || 1; v.hp = 60;
  v.x = a.x + 40 * a.facing; v.y = a.y;
  if (stick) { g.keys[stick] = true; }
  g.startAttack(a, 'ftilt');
  for (let i = 0; i < 12; i++) { v.x = a.x + 40 * a.facing; v.y = a.y; v.vx = 0; v.vy = 0; v.shielding = false; const h = v.hp; g.update(); if (v.hp > h) break; }
  if (stick) g.keys[stick] = false;
  return Math.atan2(-v.vy, v.vx * a.facing) * 180 / Math.PI;
}
{
  const base = launchAngle(1, null), p1Up = launchAngle(1, 'ArrowUp');
  check("P1's stick does not change the CPU's launch", Math.abs(base - p1Up) < 0.01, `${base.toFixed(1)} vs ${p1Up.toFixed(1)}`);
  const own = launchAngle(0, null), ownUp = launchAngle(0, 'ArrowUp');
  const d = ownUp - own;
  check('Victim DI rotates launch by >5 and <=18 deg', Math.abs(d) > 5 && Math.abs(d) <= 18.01, `delta=${d.toFixed(1)}`);
  check('DI does not add launch speed (no flat velocity bonus)', (() => {
    const g = boot(); ground(g); const a = p(g, 1), v = p(g, 0); a.facing = -1; v.hp = 60; g.keys.ArrowUp = true; g.startAttack(a, 'ftilt');
    let sp = null; for (let i = 0; i < 12 && sp === null; i++) { v.x = a.x - 40; v.y = a.y; v.vx = 0; v.vy = 0; v.shielding = false; const h = v.hp; g.update(); if (v.hp > h) sp = Math.hypot(v.vx, v.vy); }
    const g2 = boot(); ground(g2); const a2 = p(g2, 1), v2 = p(g2, 0); a2.facing = -1; v2.hp = 60; g2.startAttack(a2, 'ftilt');
    let sp2 = null; for (let i = 0; i < 12 && sp2 === null; i++) { v2.x = a2.x - 40; v2.y = a2.y; v2.vx = 0; v2.vy = 0; v2.shielding = false; const h = v2.hp; g2.update(); if (v2.hp > h) sp2 = Math.hypot(v2.vx, v2.vy); }
    return sp !== null && Math.abs(sp - sp2) < 0.01;
  })(), 'launch speed equal with and without DI');
}

// ---------- 10. Blast zones / match flow ----------
for (const [name, set] of [['top', a => { a.y = -1000; }], ['bottom', a => { a.y = 2000; }], ['left', a => { a.x = -1000; }], ['right', a => { a.x = 3000; }]]) {
  const g = boot(); ground(g); const a = p(g, 0); const s0 = a.stocks; set(a); a.onGround = false; g.update();
  check(`${name} blast zone takes a stock`, a.stocks === s0 - 1, `${s0} -> ${a.stocks}`);
}
{
  const g = boot(); ground(g); const v = p(g, 1); v.stocks = 1; v.y = 3000; g.update();
  check('Last stock lost => gameOver', g.state() === 'gameOver');
  const a = p(g, 0); const x = a.x; g.keys.ArrowRight = true; steps(g, 10); g.keys.ArrowRight = false;
  check('gameOver freezes the sim', a.x === x);
  g.restartMatch();
  check('Restart resets stocks and state', g.state() === 'playing' && p(g, 0).stocks === 3 && p(g, 1).stocks === 3);
}

// ---------- 11. Ledge ----------
{
  const g = boot(844, 390); ground(g); const a = p(g, 0); const main = g.platforms()[0];
  a.x = main.x - 10; a.y = main.y - 10; a.vy = 2; a.vx = 0; a.onGround = false; g.update();
  check('Ledge grab on left ledge', a.ledge === true);
  g.keys.ArrowRight = true; steps(g, 3); g.keys.ArrowRight = false;
  check('Holding toward stage does not drop you (phone-size screen)', a.ledge === true);
  g.keys.ArrowLeft = true; g.update(); g.keys.ArrowLeft = false;
  check('Holding away releases the ledge (phone-size screen)', a.ledge === false);
}

// ---------- 12. Camera fits the stage on every screen ----------
for (const [w, h] of [[844, 390], [390, 844], [1280, 720], [2560, 1080], [1024, 1366]]) {
  const g = boot(w, h); const cam = g.getCamera(); const main = g.platforms()[0];
  const left = main.x * cam.s + cam.ox, right = (main.x + main.w) * cam.s + cam.ox;
  const top = (main.y - 260) * cam.s + cam.oy, bottom = (main.y + main.h) * cam.s + cam.oy;
  check(`Stage fully on screen at ${w}x${h}`, left >= 0 && right <= w && top >= 0 && bottom <= h, `x ${left.toFixed(0)}..${right.toFixed(0)} y ${top.toFixed(0)}..${bottom.toFixed(0)}`);
}

// ---------- 13. Articulated arms ----------
{
  const g = boot(); ground(g);
  const reach = g.UPPER_ARM + g.FOREARM;
  check('Arm segments total 29 (upper 15 + forearm 14)', g.UPPER_ARM === 15 && g.FOREARM === 14);
  let worstE = [Infinity, -Infinity], worstReach = 0, frames = 0;
  const track = arm => {
    for (const [S, E] of [[arm.nS, arm.nE], [arm.fS, arm.fE]]) {
      worstE = [Math.min(worstE[0], E), Math.max(worstE[1], E)];
      const j = g.armJoints(S, E); worstReach = Math.max(worstReach, Math.hypot(j.hx, j.hy));
    }
    frames++;
  };
  // every frame of every attack, on the ground and in the air
  for (const type of Object.keys(g.attacks)) {
    const gg = boot(); ground(gg); const a = p(gg, 0);
    const air = ['nair', 'fair', 'bair', 'dair', 'uair'].includes(type);
    if (air) { a.y = 100; a.vy = -10; a.onGround = false; }
    gg.startAttack(a, type);
    const atk = gg.attacks[type];
    for (let i = 0; i < atk.startup + atk.active + atk.recovery + 6; i++) { gg.update(); track(a.arm); }
  }
  // idle, run, jump, fall, shield, tumble, ledge
  { const gg = boot(); ground(gg); const a = p(gg, 0);
    for (let i = 0; i < 30; i++) { gg.update(); track(a.arm); }
    gg.keys.ArrowRight = true; for (let i = 0; i < 40; i++) { gg.update(); track(a.arm); } gg.keys.ArrowRight = false;
    gg.keys.Space = true; for (let i = 0; i < 40; i++) { gg.update(); track(a.arm); } gg.keys.Space = false;
    for (let i = 0; i < 40; i++) { gg.update(); track(a.arm); }
    gg.keys.ShiftLeft = true; for (let i = 0; i < 20; i++) { gg.update(); track(a.arm); } gg.keys.ShiftLeft = false;
    a.tumble = true; a.onGround = false; a.y = 100; for (let i = 0; i < 40; i++) { a.tumble = true; gg.update(); track(a.arm); }
  }
  check('Elbow bend stays within 0..150 on every frame', worstE[0] >= 0 && worstE[1] <= 150, `range ${worstE[0].toFixed(1)}..${worstE[1].toFixed(1)} over ${frames} frames`);
  check('Shoulder-to-hand distance never exceeds 29', worstReach <= reach + 1e-9, `max ${worstReach.toFixed(2)}`);
  // strike pose is (near) fully extended on active frames
  { const gg = boot(); ground(gg); const a = p(gg, 0); gg.startAttack(a, 'jab');
    const atk = gg.attacks.jab; for (let i = 0; i < atk.startup + 2; i++) gg.update();
    check('Jab arm is extended on its active frames', a.arm.nE < 25 && a.arm.nS > 75, `S=${a.arm.nS.toFixed(0)} E=${a.arm.nE.toFixed(0)}`); }
  { const gg = boot(); ground(gg); const a = p(gg, 0); gg.startAttack(a, 'fsmash'); gg.update(); gg.update(); gg.update();
    check('Fsmash winds up behind the body during startup', a.arm.nS < 0, `S=${a.arm.nS.toFixed(0)}`); }
  // hitstop freezes the arm
  { const gg = boot(); ground(gg); const a = p(gg, 0); gg.startAttack(a, 'ftilt'); gg.update(); gg.update();
    a.hitstop = 5; const before = JSON.stringify(a.arm); gg.update(); gg.update();
    check('Hitstop freezes the arm mid-swing', JSON.stringify(a.arm) === before); }
  // facing mirrors arms (bair strikes behind the body)
  { const gg = boot(); ground(gg); const a = p(gg, 0);
    const j = gg.armJoints(gg.ATTACK_ARMS.bair.strike[0], gg.ATTACK_ARMS.bair.strike[1]);
    check('Bair strike pose puts the hand behind the body', j.hx < -20, `hand x=${j.hx.toFixed(1)}`); }
}

// ---------- 14. Articulated legs (knees) ----------
{
  const g = boot(); ground(g);
  check('Leg segments total 42 (thigh 21 + shin 21)', g.THIGH === 21 && g.SHIN === 21);
  let kRange = [Infinity, -Infinity], maxLen = 0, n = 0, worstPlant = 0, worstFwd = Infinity;
  const track = (gg, a, planted) => {
    for (const [H, K] of [[a.leg.nH, a.leg.nK], [a.leg.fH, a.leg.fK]]) {
      kRange = [Math.min(kRange[0], K), Math.max(kRange[1], K)];
      const j = gg.legJoints(H, K); maxLen = Math.max(maxLen, Math.hypot(j.fx, j.fy));
      // knee sits in front of the hip->foot line (knees bend forward, never backward)
      const cross = j.fx * j.ky - j.fy * j.kx; if (K > 2) worstFwd = Math.min(worstFwd, -cross);
    }
    if (planted) { const f = gg.feetWorld(a); const lowest = Math.max(f[0].y, f[1].y); worstPlant = Math.max(worstPlant, Math.abs(lowest - (a.y + 40))); }
    n++;
  };
  // standing, running both ways, crouching, shielding
  { const gg = boot(); ground(gg); const a = p(gg, 0);
    for (let i = 0; i < 20; i++) { gg.update(); track(gg, a, true); }
    gg.keys.ArrowRight = true; for (let i = 0; i < 60; i++) { gg.update(); if (i > 4) track(gg, a, true); } gg.keys.ArrowRight = false;
    for (let i = 0; i < 10; i++) gg.update();
    gg.keys.ArrowLeft = true; for (let i = 0; i < 60; i++) { gg.update(); if (i > 4) track(gg, a, true); } gg.keys.ArrowLeft = false;
    for (let i = 0; i < 10; i++) gg.update();
    gg.keys.ArrowDown = true; for (let i = 0; i < 20; i++) { gg.update(); if (i > 4) track(gg, a, true); } gg.keys.ArrowDown = false;
    gg.keys.ShiftLeft = true; for (let i = 0; i < 20; i++) { gg.update(); if (i > 4) track(gg, a, true); } gg.keys.ShiftLeft = false;
  }
  // every grounded attack keeps feet planted
  for (const type of ['jab', 'ftilt', 'utilt', 'dtilt', 'fsmash', 'usmash', 'special']) {
    const gg = boot(); ground(gg); const a = p(gg, 0); gg.startAttack(a, type);
    const atk = gg.attacks[type]; for (let i = 0; i < atk.startup + atk.active + atk.recovery; i++) { gg.update(); if (i > 3 && a.onGround) track(gg, a, true); }
  }
  // air: jump, aerials, fall, tumble
  { const gg = boot(); ground(gg); const a = p(gg, 0);
    gg.keys.Space = true; for (let i = 0; i < 12; i++) { gg.update(); track(gg, a, false); } gg.keys.Space = false;
    for (const t of ['nair', 'fair', 'bair', 'dair', 'uair']) { a.y = 100; a.vy = -12; a.onGround = false; a.attackFrame = 0; gg.startAttack(a, t); for (let i = 0; i < 25; i++) { gg.update(); track(gg, a, false); } }
    a.tumble = true; a.y = 100; for (let i = 0; i < 30; i++) { a.tumble = true; a.onGround = false; gg.update(); track(gg, a, false); }
  }
  check('Knee bend stays within 0..150 on every frame', kRange[0] >= 0 && kRange[1] <= 150, `range ${kRange[0].toFixed(1)}..${kRange[1].toFixed(1)} over ${n} frames`);
  check('Hip-to-foot distance never exceeds 42', maxLen <= 42 + 1e-9, `max ${maxLen.toFixed(2)}`);
  check('Knees always bend forward', worstFwd >= -1e-6, `min margin ${worstFwd.toFixed(3)}`);
  check('Grounded feet stay planted on the floor (idle, run, crouch, shield, attacks)', worstPlant < 1.0, `worst error ${worstPlant.toFixed(2)} units`);
}
{ // crouch and jumpsquat visibly bend the knees and drop the hips
  const g = boot(); ground(g); const a = p(g, 0); const k0 = a.leg.nK;
  g.keys.ArrowDown = true; for (let i = 0; i < 8; i++) g.update(); g.keys.ArrowDown = false;
  check('Crouch (hold down) bends the knees and drops the hips', a.leg.nK > k0 + 30 && a.leg.drop > 8, `K ${k0.toFixed(0)} -> ${a.leg.nK.toFixed(0)}, drop ${a.leg.drop.toFixed(1)}`);
  const g2 = boot(); ground(g2); const b = p(g2, 0); g2.keys.Space = true; g2.update(); g2.update(); g2.keys.Space = false;
  check('Jumpsquat crouches before takeoff', b.leg.drop > 3, `drop ${b.leg.drop.toFixed(1)}`);
}
{ // running alternates feet; one foot lifts while the other is planted
  const g = boot(); ground(g); const a = p(g, 0); let maxLift = 0;
  g.keys.ArrowRight = true; for (let i = 0; i < 60; i++) { g.update(); if (i > 5) { const f = g.feetWorld(a); maxLift = Math.max(maxLift, Math.abs(f[0].y - f[1].y)); } } g.keys.ArrowRight = false;
  check('Run cycle lifts the swinging foot (8-14 units)', maxLift > 8 && maxLift < 14, `max lift ${maxLift.toFixed(1)}`);
}
{ // hitstop freezes legs
  const g = boot(); ground(g); const a = p(g, 0); a.y = 100; a.vy = -10; a.onGround = false; g.startAttack(a, 'dair'); g.update(); g.update();
  a.hitstop = 4; const before = JSON.stringify(a.leg); g.update(); g.update();
  check('Hitstop freezes the legs', JSON.stringify(a.leg) === before);
}

console.log(`\n${passes} passed, ${failures} failed`);
if (failures) process.exitCode = 1;

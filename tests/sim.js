// Stick Melee headless test harness.
// Loads the real game script from index.html, stubs the browser, and MEASURES behaviour.
// Run: node tests/sim.js   (exit code 1 on any failure)
// Rule: every test must measure something in the running sim. No assert(true).

const fs = require('fs');
// Deterministic randomness so CPU tests are repeatable.
let seed = 12345; Math.random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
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
  setCpu: v => { cpuEnabled = v; }, setJoy: (x, y) => { joyActive = !!(x || y); joyDx = x; joyDy = y; }, state: () => matchState,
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

// Helpers for the Melee scheme: tap = press for 1 frame then release; hold = keep pressed n frames.
function tap(g, key, n = 1) { g.keys[key] = true; steps(g, n); g.keys[key] = false; }
function hold(g, key, n) { g.keys[key] = true; steps(g, n); }

// ---------- 3. Jumping (up = jump, tap-jump) ----------
{
  const g = boot(); ground(g); const a = p(g, 0); const y0 = a.y;
  tap(g, 'ArrowUp');
  let minY = a.y; for (let i = 0; i < 50; i++) { g.update(); minY = Math.min(minY, a.y); if (i === 5) check('Tap up: short hop with 1 jump left', a.jumps === 1, `jumps=${a.jumps}`); }
  const shortH = y0 - minY;
  const g2 = boot(); ground(g2); const b = p(g2, 0); const y1 = b.y;
  g2.keys.KeyW = true; let minY2 = b.y; let jumpsAt10;
  for (let i = 0; i < 50; i++) { g2.update(); minY2 = Math.min(minY2, b.y); if (i === 10) jumpsAt10 = b.jumps; }
  g2.keys.KeyW = false;
  const fullH = y1 - minY2;
  check('Hold up = full hop, higher than short hop', fullH > shortH + 40, `full=${fullH.toFixed(0)} short=${shortH.toFixed(0)}`);
  check('Holding up does not burn the double jump', jumpsAt10 === 1, `jumps=${jumpsAt10}`);
  const g3 = boot(); ground(g3); const c = p(g3, 0); const y3 = c.y;
  tap(g3, 'ArrowUp', 5); let minY3 = c.y; for (let i = 0; i < 50; i++) { g3.update(); minY3 = Math.min(minY3, c.y); }
  check('Releasing up within ~5 frames still gives a short hop', (y3 - minY3) < shortH + 30, `h=${(y3 - minY3).toFixed(0)} vs short ${shortH.toFixed(0)}`);
  const g4 = boot(); ground(g4); const d = p(g4, 0);
  hold(g4, 'ArrowUp', 8); g4.keys.ArrowUp = false; steps(g4, 3); tap(g4, 'ArrowUp'); g4.update();
  check('Second up press in the air = double jump', d.jumps === 0, `jumps=${d.jumps}`);
  check('Space no longer jumps', (() => { const g5 = boot(); ground(g5); tap(g5, 'Space'); steps(g5, 6); return p(g5, 0).onGround; })());
}
{ // phone: flick the stick up past 0.6 to jump; a gentle tilt does not jump
  const g = boot(); ground(g); const a = p(g, 0);
  const stick = (x, y) => g.setJoy(x, y);
  stick(0, -0.45); steps(g, 6);
  check('Phone: gentle stick tilt up (0.45) does not jump', a.onGround === true);
  stick(0, -0.9); steps(g, 6); stick(0, 0);
  check('Phone: flick up past 0.6 jumps', a.onGround === false);
}

// ---------- 4. Fast-fall ----------
{
  const g = boot(); ground(g); const a = p(g, 0);
  a.y = 200; a.vy = 4; a.onGround = false; g.keys.ArrowDown = true; steps(g, 3); g.keys.ArrowDown = false;
  check('Fast-fall vy settles at fastFall', Math.abs(a.vy - g.fastFall) < 1e-9, `vy=${a.vy}`);
}

// ---------- 5. Light vs heavy (A button) ----------
function groundA(keysDown, holdFrames) {
  const g = boot(); ground(g); const a = p(g, 0); a.facing = 1;
  keysDown.forEach(k => g.keys[k] = true);
  g.keys.KeyJ = true; steps(g, holdFrames); g.keys.KeyJ = false; g.update();
  keysDown.forEach(k => g.keys[k] = false);
  return { type: a.attackType, heavy: a.heavy, jumps: a.jumps, onGround: a.onGround, facing: a.facing };
}
const cases = [
  [[], 1, 'jab'], [['ArrowRight'], 1, 'ftilt'], [['ArrowDown'], 1, 'dtilt'], [['ArrowUp'], 1, 'utilt'],
  [[], 10, 'fsmash'], [['ArrowRight'], 10, 'fsmash'], [['ArrowDown'], 10, 'dsmash'], [['ArrowUp'], 10, 'usmash'],
];
for (const [k, n, want] of cases) {
  const r = groundA(k, n);
  check(`Ground A ${n === 1 ? 'tap' : 'hold'} ${k[0] || 'neutral'} = ${want}`, r.type === want, `got ${r.type}`);
}
{ const r = groundA(['ArrowUp'], 1); check('Up + A on the ground cancels the tap-jump (stays grounded, 2 jumps)', r.onGround && r.jumps === 2, `ground=${r.onGround} jumps=${r.jumps}`); }
{ const r = groundA(['ArrowLeft'], 10); check('Hold A + back on the ground turns around for fsmash', r.type === 'fsmash' && r.facing === -1, `facing=${r.facing}`); }
{ // light fires on release, heavy fires at HEAVY_HOLD frames
  const g = boot(); ground(g); const a = p(g, 0);
  g.keys.KeyJ = true; steps(g, 4);
  check('Holding A: nothing fires before the heavy threshold', a.attackType === null);
  steps(g, 6); g.keys.KeyJ = false;
  check('Holding A to the threshold fires the heavy (smash)', a.attackType === 'fsmash');
}
function airA(keysDown, holdFrames) {
  const g = boot(); ground(g); const a = p(g, 0);
  a.y = 150; a.vy = -2; a.onGround = false; a.facing = 1; a.jumps = 1;
  keysDown.forEach(k => g.keys[k] = true);
  g.keys.KeyJ = true; steps(g, holdFrames); g.keys.KeyJ = false; g.update();
  keysDown.forEach(k => g.keys[k] = false);
  return { type: a.attackType, heavy: a.heavy, jumps: a.jumps, facing: a.facing };
}
for (const [k, want] of [[[], 'nair'], [['ArrowRight'], 'fair'], [['ArrowLeft'], 'bair'], [['ArrowDown'], 'dair'], [['ArrowUp'], 'uair']]) {
  const light = airA(k, 1), heavy = airA(k, 10);
  check(`Air A ${k[0] || 'neutral'}: tap = light ${want}, hold = heavy ${want}`, light.type === want && !light.heavy && heavy.type === want && heavy.heavy, `${light.type}/${light.heavy} ${heavy.type}/${heavy.heavy}`);
}
{ const r = airA(['ArrowUp'], 1); check('Up + A in the air: up-air with the double jump refunded', r.type === 'uair' && r.jumps === 1, `jumps=${r.jumps}`); }
{ const r = airA(['ArrowLeft'], 1); check('Back-air does not turn you around', r.facing === 1); }
{ // heavy aerial is stronger
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1;
  g.startAttack(a, 'fair', true);
  for (let i = 0; i < 40; i++) { v.x = a.x + 40; v.y = a.y; v.vx = 0; v.vy = 0; v.shielding = false; g.update(); }
  check('Heavy fair deals 1.4x damage (12 -> 17)', v.hp === 17, `dmg=${v.hp}`);
}

// ---------- 6. B specials ----------
function groundB(keysDown, holdFrames, air = false) {
  const g = boot(); ground(g); const a = p(g, 0); a.facing = 1;
  if (air) { a.y = 150; a.vy = -2; a.onGround = false; }
  keysDown.forEach(k => g.keys[k] = true);
  g.keys.KeyK = true; steps(g, holdFrames); g.keys.KeyK = false; g.update();
  keysDown.forEach(k => g.keys[k] = false);
  return { g, a, type: a.attackType, heavy: a.heavy };
}
for (const [k, want] of [[[], 'nspecial'], [['ArrowRight'], 'sspecial'], [['ArrowUp'], 'uspecial'], [['ArrowDown'], 'dspecial']]) {
  const r = groundB(k, 1), h = groundB(k, 10);
  check(`B ${k[0] || 'neutral'}: tap = ${want}, hold = heavy ${want}`, r.type === want && !r.heavy && h.type === want && h.heavy, `${r.type}/${r.heavy} ${h.type}/${h.heavy}`);
}
{ // up-B is a recovery: rises, then helpless until landing
  const { g, a } = groundB(['ArrowUp'], 1, true);
  let minVy = 0; for (let i = 0; i < 8; i++) { g.update(); minVy = Math.min(minVy, a.vy); }
  check('Up-B launches upward (recovery)', minVy < -14, `min vy ${minVy.toFixed(1)}`);
  for (let i = 0; i < 25; i++) g.update();
  check('After up-B in the air you are helpless', a.helpless === true);
  const j0 = a.jumps; tap(g, 'KeyJ'); tap(g, 'ArrowUp'); g.update();
  check('Helpless: no attacks and no jumps', a.attackType === null && a.jumps === j0 && a.vy > 0, `atk=${a.attackType} jumps ${j0}->${a.jumps} vy=${a.vy.toFixed(1)}`);
  for (let i = 0; i < 200 && !a.onGround; i++) g.update();
  check('Landing clears helpless', a.onGround && !a.helpless);
  const rise = (heavy) => { const r = groundB(['ArrowUp'], heavy ? 10 : 1, true); let m = 0; for (let i = 0; i < 12; i++) { r.g.update(); m = Math.min(m, r.a.vy); } return m; };
  check('Heavy up-B rises higher than light', rise(true) < rise(false) - 2, `${rise(true).toFixed(1)} vs ${rise(false).toFixed(1)}`);
}
{ // side-B in the air can turn you around
  const r = groundB(['ArrowLeft'], 1, true);
  check('Side-B toward the back turns you around', r.type === 'sspecial' && r.a.facing === -1);
}
{ // down-B in the air stomps down
  const r = groundB(['ArrowDown'], 1, true); let maxVy = 0; for (let i = 0; i < 8; i++) { r.g.update(); maxVy = Math.max(maxVy, r.a.vy); }
  check('Down-B in the air stomps downward', maxVy >= 14, `max vy ${maxVy.toFixed(1)}`);
}

// ---------- 7. Movement, commitment, shield ----------
{
  const g = boot(); ground(g); const a = p(g, 0);
  tap(g, 'ArrowRight'); g.update(); g.keys.ArrowRight = true; steps(g, 4);
  check('Keyboard double-tap = dash (8.8 before friction)', Math.abs(a.vx) > 6.5, `vx=${a.vx.toFixed(1)}`);
  g.keys.ArrowRight = false; steps(g, 30);
  g.keys.ArrowRight = true; steps(g, 4); g.keys.ArrowRight = false;
  check('Single press = walk (5.2 before friction)', Math.abs(a.vx) <= 4.1, `vx=${a.vx.toFixed(1)}`);
}
{
  const g = boot(); ground(g); const a = p(g, 0);
  g.keys.ShiftLeft = true; g.update(); tap(g, 'KeyJ'); g.update();
  check('Cannot attack while shielding', a.shielding === true && a.attackType === null, `shield=${a.shielding} atk=${a.attackType}`);
  g.keys.ShiftLeft = false; steps(g, 20);
  tap(g, 'KeyJ'); g.keys.ShiftLeft = true; g.update();
  check('Cannot shield during an attack', a.attackType !== null && a.shielding === false, `shield=${a.shielding} atk=${a.attackType}`);
  g.keys.ShiftLeft = false;
}
{
  const g = boot(); ground(g); const a = p(g, 0); a.facing = 1;
  tap(g, 'KeyJ'); g.update(); const x0 = a.x;
  g.keys.ArrowRight = true; steps(g, 5); g.keys.ArrowRight = false;
  check('Grounded attack commits: cannot walk during jab', a.attackType === 'jab' && Math.abs(a.x - x0) < 3, `moved ${(a.x - x0).toFixed(2)}`);
}
{
  const g = boot(); ground(g); const a = p(g, 0);
  g.touch.shield = true; steps(g, 3);
  check('Mobile shield button holds shield', a.shielding === true, `shield=${a.shielding}`);
  g.touch.shield = false; g.update();
  check('Mobile shield releases', a.shielding === false);
}
{ // phone A button: tap = light, hold = heavy
  const g = boot(); ground(g); const a = p(g, 0);
  g.touch.attackQueued = true; g.touch.attack = true; g.update(); g.touch.attack = false; g.update();
  check('Phone A tap = jab', a.attackType === 'jab', a.attackType);
  const g2 = boot(); ground(g2); const b = p(g2, 0);
  g2.touch.attackQueued = true; g2.touch.attack = true; steps(g2, 10); g2.touch.attack = false;
  check('Phone A hold = smash', b.attackType === 'fsmash', b.attackType);
}

{ // can't walk while deciding light vs heavy on the ground
  const g = boot(); ground(g); const a = p(g, 0); const x0 = a.x;
  g.keys.KeyJ = true; g.keys.ArrowRight = true; steps(g, 5);
  check('Ground: holding A locks walking while light/heavy is decided', Math.abs(a.x - x0) < 1, `moved ${(a.x - x0).toFixed(2)}`);
  g.keys.KeyJ = false; g.keys.ArrowRight = false;
}

// ---------- CPU recovery ----------
{
  let saved = 0; const trials = 10;
  for (let t = 0; t < trials; t++) {
    const g = boot(); g.setCpu(true); ground(g); const c = p(g, 1), main = g.platforms()[0];
    p(g, 0).x = main.x + main.w / 2;
    c.x = (t % 2 ? main.x - 120 : main.x + main.w + 120); c.y = main.y + 40 + (t * 7) % 40; c.vx = 0; c.vy = 2; c.onGround = false; c.jumps = 1;
    const s0 = c.stocks;
    for (let i = 0; i < 180; i++) g.update();
    if (c.stocks === s0 && (c.onGround || c.ledge)) saved++;
  }
  check('CPU recovers to the stage or ledge from 120 units out (>= 8/10)', saved >= 8, `${saved}/${trials}`);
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
    gg.keys.ArrowUp = true; for (let i = 0; i < 40; i++) { gg.update(); track(a.arm); } gg.keys.ArrowUp = false;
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
  for (const type of ['jab', 'ftilt', 'utilt', 'dtilt', 'fsmash', 'usmash', 'dsmash', 'nspecial', 'sspecial']) {
    const gg = boot(); ground(gg); const a = p(gg, 0); gg.startAttack(a, type);
    const atk = gg.attacks[type]; for (let i = 0; i < atk.startup + atk.active + atk.recovery; i++) { gg.update(); if (i > 3 && a.onGround) track(gg, a, true); }
  }
  // air: jump, aerials, fall, tumble
  { const gg = boot(); ground(gg); const a = p(gg, 0);
    gg.keys.ArrowUp = true; for (let i = 0; i < 12; i++) { gg.update(); track(gg, a, false); } gg.keys.ArrowUp = false;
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
  const g2 = boot(); ground(g2); const b = p(g2, 0); g2.keys.ArrowUp = true; g2.update(); g2.update(); g2.keys.ArrowUp = false;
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

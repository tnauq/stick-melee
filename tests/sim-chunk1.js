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
// TODO tests: the "Done when" criteria of items assigned in REVIEW.md that are not verified yet.
// They are measured and printed every run, but don't fail the exit code (so the implementer can commit
// one item at a time). The reviewer promotes them to check() once the item is VERIFIED.
let todoPass = 0, todoFail = 0;
function todo(name, cond, detail) {
  if (cond) todoPass++; else todoFail++;
  console.log((cond ? 'TODO-PASS  ' : 'TODO-FAIL  ') + name + (detail !== undefined ? '  (' + detail + ')' : ''));
}
function tryVal(f) { try { return f(); } catch (e) { return undefined; } }

// ---------- Boot a fresh game instance ----------
// opts.navigator: fake navigator (e.g. { getGamepads: () => [pad] }); opts.touch: pretend to be a touch device.
function boot(viewW = 1280, viewH = 720, opts = {}) {
  const noop = () => {};
  const ctxSet = {};
  const ctx = new Proxy({}, { get: (t, k) => (k === 'createLinearGradient' ? () => ({ addColorStop: noop }) : (opts.rects && k === 'fillRect') ? (x, y, w, h) => opts.rects.push([x, y, w, h]) : (opts.texts && k === 'fillText') ? (t, x, y) => opts.texts.push([String(t), x, y]) : (opts.strokes && k === 'stroke') ? () => opts.strokes.push(String(ctxSet.strokeStyle)) : noop), set: (t, k, v) => { ctxSet[k] = v; return true; } });   // opts.rects: record fillRect calls; opts.texts: fillText calls; opts.strokes: the strokeStyle of every stroke()
  const elems = {};
  const mkClassList = () => { const c = new Set(); return { add: x => c.add(x), remove: x => c.delete(x), contains: x => c.has(x), toggle: (x, on) => ((on === undefined ? !c.has(x) : on) ? c.add(x) : c.delete(x)) }; };
  const el = id => elems[id] || (elems[id] = { id, style: {}, _L: {}, addEventListener(type, fn) { (this._L[type] = this._L[type] || []).push(fn); }, textContent: '', classList: mkClassList() });
  const canvas = Object.assign(el('c'), { getContext: () => ctx, width: 0, height: 0 });
  const docL = {}, winL = {};
  const listen = L => (type, fn) => { (L[type] = L[type] || []).push(fn); };
  const doc = { getElementById: el, addEventListener: listen(docL) };
  const win = { innerWidth: viewW, innerHeight: viewH, devicePixelRatio: 2, addEventListener: listen(winL) };
  if (opts.touch) win.ontouchstart = null;
  Object.assign(win, opts.window || {});   // e.g. { AudioContext: FakeAudioContext }
  const nav = opts.navigator || { maxTouchPoints: 0 };
  const src = m[1] + `\n;return { players, keys, touch, update, render, startAttack, attacks, getCamera, restartMatch,
  platforms: () => platforms, WORLD_W, WORLD_H, fastFall, shortHop, fullJump,
  setCpu: v => { cpuEnabled = v; }, setJoy: (x, y) => { joyActive = !!(x || y); joyDx = x; joyDy = y; }, state: () => matchState,
  ARM_POSES, ATTACK_ARMS, armJoints, UPPER_ARM, FOREARM, legJoints, feetWorld, THIGH, SHIN,
  isIntangible, startAction, effects: () => effects, SPECIAL_COLOR,
  startMatch, togglePause, settings, FIGHTERS, blood: () => blood, decals: () => decals, misc: () => ({ screenFlash, slowmo, countdown }), cpuLv,
  hitTest, handWorld,
  opt: name => { try { return eval(name); } catch (e) { return undefined; } } };`;
  const fn = new Function('document', 'window', 'requestAnimationFrame', 'setTimeout', 'navigator', src);
  const g = fn(doc, win, noop, noop, nav);
  g.el = el; g.hidden = id => el(id).classList.contains('hidden');
  g.tapBtn = id => (el(id)._L.click || []).forEach(f => f({ preventDefault: noop }));
  g.fire = (type, ev = {}) => (winL[type] || []).forEach(f => f(ev));
  g.key = (code, down = true) => (docL[down ? 'keydown' : 'keyup'] || []).forEach(f => f({ code, preventDefault: noop, repeat: false }));
  if (!opts.noStart) {   // opts.noStart: leave the game as the page load left it (title screen)
    g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, blood: true } });
    g.setCpu(false);
  }
  g.canvas = canvas;
  return g;
}

function steps(g, n) { for (let i = 0; i < n; i++) g.update(); }
// Owner decision 17 (2026-12-05): full Melee KO scale (ROADMAP M0-HIT-09). The KO tuning targets depend on which scale the build
// is on: the old low time-to-kill scale (KB_SPEED 0.105) or the Melee scale (KB_SPEED = 0.03 x 5.26 = 0.158) with the retuned kit.
const MELEE_KO = (() => { try { return (boot().opt('KB_SPEED') || 0) > 0.12; } catch (e) { return false; } })();
function ground(g) { steps(g, 30); }

// ---------- Scenario helper (ROADMAP M1-TEST-01) ----------
// scenario({ stage, fighters: [f1, f2], settings, cpu, ground (default true), p: [{...P1 fields}, {...P2 fields}], frames, input: (f, g) => ({ KeyJ: f === 0 }), trace: (g, f) => value })
// returns { g, trace, p: i => player }. Keys set by `input` stay set until changed; all keys are released at the end.
function scenario(o = {}) {
  const g = boot(1280, 720, o.boot || {});
  g.startMatch({ countdown: 0, settings: Object.assign({ p1: 'stick', p2: 'stick', level: 1, stage: o.stage || 'battlefield' }, o.fighters ? { p1: o.fighters[0], p2: o.fighters[1] } : {}, o.settings || {}) });
  g.setCpu(!!o.cpu); if (o.ground !== false) ground(g);
  (o.p || []).forEach((st, i) => st && Object.assign(g.players[i], st));
  const trace = [];
  for (let f = 0; f < (o.frames || 0); f++) { const k = o.input ? o.input(f, g) : null; if (k) Object.assign(g.keys, k); g.update(); if (o.trace) trace.push(o.trace(g, f)); }
  for (const k in g.keys) g.keys[k] = false;
  return { g, trace, p: i => g.players[i] };
}
const p = (g, i) => g.players[i];

// Pin the victim in front of attacker and return total damage dealt by one attack.
function pinnedDamage(type, dx = 40) {
  const g = boot(); ground(g);
  const a = p(g, 0), v = p(g, 1);
  a.facing = 1; v.hp = 0;
  g.startAttack(a, type);
  for (let i = 0; i < 40; i++) { v.x = a.x + dx; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; v.attackFrame = 0; g.update(); }
  return v.hp;
}

// ---------- 0. File integrity (index.html has been blanked 7 times; see DEV_RULES.md) ----------
{
  const lines = html.split('\n').length;
  const REQUIRED = ['function sampleP1Input', 'function update', 'function render', 'function startMatch', 'function hitTest', 'function meleeKB', 'function startAttack'];
  const missing = REQUIRED.filter(s => !html.includes(s));
  check('index.html is a full game file (>= 1500 lines)', lines >= 1500, `${lines} lines`);
  check('index.html starts with <!DOCTYPE html>', /^\s*<!doctype html>/i.test(html), JSON.stringify(html.slice(0, 40)));
  check('index.html has no unexpanded shell substitution ("$(cat ...")', !/\$\((cat|<)\s/.test(html));
  check('index.html contains the core functions', missing.length === 0, missing.length ? 'missing: ' + missing.join(', ') : REQUIRED.length + ' found');
  if (!m) { check('index.html has a <script> block', false, 'none found: the game file is broken, restore it with git checkout <good sha> -- index.html'); console.log('\nFailures: ' + failures); process.exit(1); }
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
  tap(g3, 'ArrowUp', 2); let minY3 = c.y; for (let i = 0; i < 50; i++) { g3.update(); minY3 = Math.min(minY3, c.y); }
  check('Releasing up before takeoff gives a short hop (2-frame tap; was 5 frames before M0-MOV-01 moved the hop decision to takeoff)', (y3 - minY3) < shortH + 30, `h=${(y3 - minY3).toFixed(0)} vs short ${shortH.toFixed(0)}`);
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
function groundA(keysDown, holdFrames, lead = 0) {   // lead: frames the direction is held before A (0 = same frame = a smash flick after M1-ATK-01)
  const g = boot(); ground(g); const a = p(g, 0); a.facing = 1;
  keysDown.forEach(k => g.keys[k] = true); steps(g, lead);
  g.keys.KeyJ = true; steps(g, holdFrames); g.keys.KeyJ = false; g.update();
  keysDown.forEach(k => g.keys[k] = false);
  return { type: a.attackType, heavy: a.heavy, jumps: a.jumps, onGround: a.onGround, facing: a.facing };
}
const cases = [
  [[], 1, 'jab'], [['ArrowRight'], 1, 'ftilt'], [['ArrowDown'], 1, 'dtilt'], [['ArrowUp'], 1, 'utilt'],
  [[], 10, 'fsmash'], [['ArrowRight'], 10, 'fsmash'], [['ArrowDown'], 10, 'dsmash'], [['ArrowUp'], 10, 'usmash'],
];
for (const [k, n, want] of cases) {
  const r = groundA(k, n, n === 1 && k.length ? 1 : 0);   // tilts: direction held 1 frame before the A tap
  check(`Ground A ${n === 1 ? 'tap' : 'hold'} ${k[0] || 'neutral'}${n === 1 && k.length ? ' (direction first)' : ''} = ${want}`, r.type === want, `got ${r.type}`);
}
{ const r = groundA(['ArrowUp'], 1); check('Up + A on the ground cancels the tap-jump (stays grounded, 2 jumps)', r.onGround && r.jumps === 2, `ground=${r.onGround} jumps=${r.jumps}`); }
{ const r = groundA(['ArrowLeft'], 10); check('Hold A + back on the ground turns around for fsmash', r.type === 'fsmash' && r.facing === -1, `facing=${r.facing}`); }
{ // light fires on release, heavy fires at HEAVY_HOLD frames
  const g = boot(); ground(g); const a = p(g, 0);
  g.keys.KeyJ = true; steps(g, 4);
  check('Holding A: nothing fires before the heavy threshold', a.attackType === null);
  steps(g, 6);
  check('Holding past the threshold starts charging (still nothing fired)', a.attackType === null && a.pending && a.pending.charging);
  g.keys.KeyJ = false; g.update();
  check('Releasing a charge fires the smash', a.attackType === 'fsmash');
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
{ // bair launches the victim away from the attacker
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1);
  a.facing = 1; g.startAttack(a, 'bair'); let vx = null;
  for (let i = 0; i < 12 && vx === null; i++) { v.x = a.x - 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; const h = null; /* chunk 1 ends here */ }
}
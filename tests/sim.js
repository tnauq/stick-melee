// Stick Melee headless test harness.
// Loads the real game script from index.html, stubs the browser, and MEASURES behaviour.
// Run: node tests/sim.js   (exit code 1 on any failure)
// Rule: every test must measure something in the running sim. No assert(true).

const fs = require('fs');
// Deterministic randomness so CPU tests are repeatable.
let seed = 12345; Math.random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
// ROADMAP M2-ENG-01 step 1 (spec run 2026-12-18 14:30): the game script comes from tools/game-source.js, which reads the inline
// <script> (classic, or type="module" importing src/ modules) and bundles it into one source, in strict mode for the module form.
// m[1] stays the name the harness and older tests use for that source. `html` is still index.html's text (markup checks).
const GS = require(path.join(__dirname, '..', 'tools', 'game-source.js')).gameSource(path.join(__dirname, '..'), html);
const m = [null, GS.code];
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
  const ctx = new Proxy({}, { get: (t, k) => (k === 'createLinearGradient' ? () => ({ addColorStop: noop }) : (opts.rects && k === 'fillRect') ? (x, y, w, h) => opts.rects.push([x, y, w, h]) : (opts.texts && k === 'fillText') ? (t, x, y) => opts.texts.push([String(t), x, y]) : (opts.strokes && k === 'stroke') ? () => opts.strokes.push(String(ctxSet.strokeStyle)) : (opts.translates && k === 'translate') ? (x, y) => opts.translates.push([x, y]) : (opts.fills && k === 'fillRect') ? (x, y, w, h) => opts.fills.push([w, h, String(ctxSet.fillStyle)]) : (opts.transforms && k === 'setTransform') ? (...a) => opts.transforms.push(a) : noop), set: (t, k, v) => { ctxSet[k] = v; return true; } });   // opts.rects: record fillRect calls; opts.texts: fillText calls; opts.strokes: the strokeStyle of every stroke(); opts.translates: [x, y] of every translate(); opts.fills: [w, h, fillStyle] of every fillRect(); opts.transforms: every setTransform() argument list (spec run 048518d)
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
  Object.assign(doc, opts.document || {});   // e.g. { createElement } (spec run 98b8490, M3-SAVE-02b)
  const nav = opts.navigator || { maxTouchPoints: 0 };
  const src = m[1] + `
;return { players, keys, touch, update, render, startAttack, attacks, getCamera, restartMatch,
  platforms: () => platforms, WORLD_W, WORLD_H, fastFall, shortHop, fullJump,
  setCpu: v => { cpuEnabled = v; }, setJoy: (x, y) => { joyActive = !!(x || y); joyDx = x; joyDy = y; }, state: () => matchState,
  ARM_POSES, ATTACK_ARMS, armJoints, UPPER_ARM, FOREARM, legJoints, feetWorld, THIGH, SHIN,
  isIntangible, startAction, effects: () => effects, SPECIAL_COLOR,
  startMatch, togglePause, settings, FIGHTERS, blood: () => blood, decals: () => decals, misc: () => ({ screenFlash, slowmo, countdown }), cpuLv,
  hitTest, handWorld, km: () => activeKeymap(isTwoP() ? '2p0' : '1p'),
  opt: name => { try { return eval(name); } catch (e) { return undefined; } } };`;
  const fn = new Function('document', 'window', 'requestAnimationFrame', 'setTimeout', 'navigator', src);
  const g = fn(doc, win, noop, noop, nav);
  if (win.AudioContext && win.AudioContext.rec) win.AudioContext.rec.game = g;   // fakeAudio(): lets musicOut find the music bus (M3-AUD-04a)
  // Spec run 14baf7e (M0-INPUT-03, owner decision 36): keyboard / pad A and B start on the press, touch keeps tap = light / hold = heavy.
  // Every test written before M0-INPUT-03 drives A / B with g.keys.KeyJ / KeyK and relies on the old hold-to-heavy timing, so the
  // harness routes P1's A / B key (whatever key the active keymap gives them) to the touch buttons, which keep the old behaviour.
  // g.rawKeys is the game's real key table (the M0-INPUT-03 tests press real keys through it); opts.realKeys turns the routing off.
  g.rawKeys = g.keys;
  if (!opts.realKeys) {
    const route = k => { if (k !== 'KeyJ' && k !== 'KeyK') return null; const M = tryVal(() => g.km()) || {}; return k === 'KeyJ' ? ((M.attack || []).includes(k) ? 'attack' : null) : ((M.special || []).includes(k) ? 'special' : null); };
    g.keys = new Proxy(g.rawKeys, {
      get: (t, k) => { const r = typeof k === 'string' && route(k); return r ? !!g.touch[r] : t[k]; },
      set: (t, k, v) => { const r = typeof k === 'string' && route(k); if (r) { g.touch[r] = !!v; t[k] = false; } else t[k] = v; return true; },
    });
  }
  g.el = el; g.hidden = id => el(id).classList.contains('hidden');
  g.tapBtn = id => (el(id)._L.click || []).forEach(f => f({ preventDefault: noop }));
  g.fire = (type, ev = {}) => (winL[type] || []).forEach(f => f(ev));
  g.key = (code, down = true) => (docL[down ? 'keydown' : 'keyup'] || []).forEach(f => f({ code, preventDefault: noop, repeat: false }));
  g.doc = doc; g.fireDoc = (type, ev = {}) => (docL[type] || []).forEach(f => f(ev));   // spec run 74448ec: document events (visibilitychange, M1-EDGE-06)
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
  const lines = html.split('\n').length + GS.files.reduce((n, f) => n + fs.readFileSync(path.join(__dirname, '..', f), 'utf8').split('\n').length, 0);   // M2-ENG-01: index.html plus the src/ modules it imports
  const REQUIRED = ['function sampleP1Input', 'function update', 'function render', 'function startMatch', 'function hitTest', 'function meleeKB', 'function startAttack'];
  const missing = REQUIRED.filter(s => !m[1].includes(s));
  check('index.html is a full game file (>= 1500 lines, its src/ modules included)', lines >= 1500, `${lines} lines`);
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
// M1-HIT-08: a respawned player waits on the respawn platform (action 'respawn') until it gives an input; tests that only need
// "respawned, then falls to the stage" end the platform at once (a no-op before M1-HIT-08 lands).
function offPlatform(q) { if (q.action && q.action.type === 'respawn') q.action = null; }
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
  for (let i = 0; i < 12 && vx === null; i++) { v.x = a.x - 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; const h = v.hp; g.update(); if (v.hp > h) vx = v.kbVx; }
  check('Bair launches the victim away (behind = left => vx < 0)', vx !== null && vx < 0, `vx=${vx && vx.toFixed(2)}`);
}
{ // heavy aerial is stronger
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1;
  g.startAttack(a, 'fair', true);
  for (let i = 0; i < 40; i++) { v.x = a.x + 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; g.update(); }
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
  check('Shield + A = grab, not an attack (Melee)', a.attackType === null && a.action && a.action.type === 'grab', `atk=${a.attackType} action=${a.action && a.action.type}`);
  g.keys.ShiftLeft = false; steps(g, 45);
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
  g2.touch.attackQueued = true; g2.touch.attack = true; steps(g2, 10); g2.touch.attack = false; g2.update();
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
    if (c.stocks === s0 && (c.ledge || (c.x > main.x && c.x < main.x + main.w))) saved++;
  }
  check('CPU recovers (back over the stage or on the ledge, no stock lost) from 120 units out (>= 8/10)', saved >= 8, `${saved}/${trials}`);
}

// ---------- 8. Hitboxes ----------
check('Jab does not hit an opponent behind you', pinnedDamage('jab', -40) === 0, pinnedDamage('jab', -40));
check('Nair hits behind (spin)', (() => { const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1; g.startAttack(a, 'nair'); for (let i = 0; i < 20; i++) { v.x = a.x - 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; g.update(); } return v.hp > 0; })());
check('Utilt hits a grounded opponent next to you', pinnedDamage('utilt', 30) > 0, pinnedDamage('utilt', 30));
check('Usmash hits a grounded opponent next to you', pinnedDamage('usmash', 30) > 0, pinnedDamage('usmash', 30));

{ // Attack reach (owner request 2026-12-04: ranges +20%). Max pinned distance that still hits.
  const reach = t => { let mx = 0; for (let d = 10; d <= 120; d += 2) if (pinnedDamage(t, d) > 0) mx = d; return mx; };
  const want = { jab: 64, ftilt: 80, fsmash: 80, dsmash: 70, nspecial: 72, utilt: 50, dtilt: 38 };
  const got = Object.fromEntries(Object.keys(want).map(t => [t, reach(t)]));
  const low = Object.keys(want).filter(t => got[t] < want[t]);
  check('Attack reach meets the GDD minimums (jab 64, ftilt/fsmash 80, dsmash 70, nspecial 72, utilt 50, dtilt 38)', low.length === 0, JSON.stringify(got));
  check('Attack reach stays sane: nothing hits from 110+ units', Object.values(got).every(v => v < 110), JSON.stringify(got));
}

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
  for (let i = 0; i < 12; i++) { v.x = a.x + 40 * a.facing; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; const h = v.hp; g.update(); if (v.hp > h) break; }
  // Review 65a6a14: DI is read on the last hitlag frame (M0-HIT-05), so step through the hitlag with the stick still held.
  for (let k = 0; k < 30 && v.hitstop > 0; k++) g.update();
  if (stick) g.keys[stick] = false;
  return Math.atan2(-v.kbVy, v.kbVx * a.facing) * 180 / Math.PI;
}
{
  const base = launchAngle(1, null), p1Up = launchAngle(1, 'ArrowUp');
  check("P1's stick does not change the CPU's launch", Math.abs(base - p1Up) < 0.01, `${base.toFixed(1)} vs ${p1Up.toFixed(1)}`);
  const own = launchAngle(0, null), ownUp = launchAngle(0, 'ArrowUp');
  const d = ownUp - own;
  check('Victim DI rotates launch by >5 and <=18 deg', Math.abs(d) > 5 && Math.abs(d) <= 18.01, `delta=${d.toFixed(1)}`);
  check('DI does not add launch speed (no flat velocity bonus)', (() => {
    const g = boot(); ground(g); const a = p(g, 1), v = p(g, 0); a.facing = -1; v.hp = 60; g.keys.ArrowUp = true; g.startAttack(a, 'ftilt');
    let sp = null; for (let i = 0; i < 12 && sp === null; i++) { v.x = a.x - 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; const h = v.hp; g.update(); if (v.hp > h) sp = Math.hypot(v.kbVx, v.kbVy); }
    const g2 = boot(); ground(g2); const a2 = p(g2, 1), v2 = p(g2, 0); a2.facing = -1; v2.hp = 60; g2.startAttack(a2, 'ftilt');
    let sp2 = null; for (let i = 0; i < 12 && sp2 === null; i++) { v2.x = a2.x - 40; v2.y = a2.y; v2.vx = 0; v2.vy = 0; v2.kbVx = 0; v2.kbVy = 0; v2.shielding = false; const h = v2.hp; g2.update(); if (v2.hp > h) sp2 = Math.hypot(v2.kbVx, v2.kbVy); }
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
  { const S0 = tryVal(() => g.opt('START_STOCKS')) || 3; check('Restart resets stocks and state', g.state() === 'playing' && p(g, 0).stocks === S0 && p(g, 1).stocks === S0, `start stocks ${S0}`); }
}

// ---------- 11. Ledge (Melee options) ----------
function onLedge(w = 844, h = 390) {
  const g = boot(w, h); ground(g); const a = p(g, 0); const main = g.platforms()[0];
  a.x = main.x - 10; a.y = main.y - 10; a.vy = 2; a.vx = 0; a.onGround = false; a.action = null; g.update();
  return { g, a, main };
}
{
  const { g, a } = onLedge();
  check('Ledge grab on left ledge', a.ledge === true);
  check('Ledge grab gives intangibility (first grab)', a.intangible > 20, `intangible=${a.intangible}`);
  steps(g, 8); g.keys.ArrowLeft = true; g.update(); g.keys.ArrowLeft = false;
  check('Holding away drops from the ledge (phone-size screen)', a.ledge === false);
}
{
  const { g, a, main } = onLedge(); steps(g, 8);
  g.keys.ArrowRight = true; steps(g, 2); g.keys.ArrowRight = false; steps(g, 40);
  check('Toward stage = ledge getup, ends standing on stage', a.onGround && a.x > main.x + 20 && a.x < main.x + 50, `x=${(a.x - main.x).toFixed(0)} from edge`);
}
{
  const { g, a, main } = onLedge(); steps(g, 8);
  tap(g, 'ShiftLeft'); steps(g, 55);   // 55: the Melee roll (M0-LEDGE-02a) lasts 49 frames
  check('Shield = ledge roll, ends ~90 units in', a.onGround && a.x > main.x + 70, `x=${(a.x - main.x).toFixed(0)}`);
}
{
  const { g, a, main } = onLedge(); const v = p(g, 1); steps(g, 8);
  v.x = main.x + 50; v.y = main.y - 40; v.hp = 0;
  tap(g, 'KeyJ'); for (let i = 0; i < 40; i++) { v.x = main.x + 50; v.y = main.y - 40; v.vx = 0; v.vy = 0; g.update(); }
  check('A = ledge attack hits an opponent near the edge', v.hp === 8, `dmg=${v.hp}`);
}
{
  const { g, a } = onLedge(); steps(g, 8);
  tap(g, 'ArrowUp'); g.update();
  check('Up = ledge jump (instant launch, or the M0-LEDGE-02b "ledgejump" climb)', !a.ledge && (a.vy < -10 || !!(a.action && a.action.type === 'ledgejump')), `vy=${a.vy.toFixed(1)} action=${a.action && a.action.type}`);
}
{
  const { g, a, main } = onLedge(); const b = p(g, 1);
  b.x = main.x - 10; b.y = main.y - 10; b.vy = 2; b.onGround = false; g.update();
  check('Occupied ledge cannot be grabbed by the other player', a.ledge && !b.ledge);
}
// (2026-12-05, owner session) The old check 'Regrab without landing: no new ledge intangibility' encoded the later-games
// first-grab-per-airtime rule; ROADMAP M0-LEDGE-01 replaces it with Melee's intangibility on every grab (section 87).

// ---------- 15. Melee defense: shield HP, roll, spot dodge, air dodge, wavedash ----------
{
  const g = boot(); ground(g); const a = p(g, 0);
  g.keys.ShiftLeft = true; steps(g, 60);
  const hp60 = a.shieldHP;
  check('Shield drains while held', hp60 < 50, `shieldHP ${hp60.toFixed(1)}`);
  steps(g, 200);
  check('Holding shield long enough breaks it (shield break stun)', a.action && a.action.type === 'shieldbreak', a.action && a.action.type);
  g.keys.ShiftLeft = false; steps(g, 60);
  check('Shield break stuns for ~3 seconds', a.action && a.action.type === 'shieldbreak');
  for (let i = 0; i < 520 && a.action && a.action.type === 'shieldbreak'; i++) g.update();   // M0-DEF-01b: stun (400 - %) + 90, so up to 490 frames at 0%
  check('Shield break wears off, shield partly restored', !a.action && a.shieldHP >= 30, `shieldHP ${a.shieldHP.toFixed(0)}`);
}
{
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1);
  g.keys.ShiftLeft = true; g.update(); v.x = a.x + 40; v.y = a.y;
  g.startAttack(v, 'fsmash', false, 1); v.facing = -1;
  for (let i = 0; i < 12; i++) { v.x = a.x + 40; v.y = a.y; g.update(); }
  g.keys.ShiftLeft = false;
  check('Blocked hit costs shield HP, not %', a.hp === 0 && a.shieldHP < 50, `hp=${a.hp} shield=${a.shieldHP.toFixed(0)}`);
}
{
  const g = boot(); ground(g); const a = p(g, 0); const x0 = a.x;
  g.keys.ShiftLeft = true; g.update(); g.keys.ArrowRight = true; g.update(); g.keys.ArrowRight = false; g.keys.ShiftLeft = false;
  check('Shield + flick right = roll', a.action && a.action.type === 'roll');
  steps(g, 8); const invMid = (() => { const v = p(g, 1); v.hp = 0; v.x = a.x + 30; v.y = a.y; v.facing = -1; v.attackFrame = 0; g.startAttack(v, 'jab'); for (let i = 0; i < 4; i++) { v.x = a.x + 30; v.y = a.y; g.update(); } return a.hp; })();
  check('Roll is intangible mid-roll (jab passes through)', invMid === 0, `hp=${invMid}`);
  steps(g, 20);
  check('Roll travels 60+ units and turns you around', a.x - x0 > 60 && a.facing === -1, `dx=${(a.x - x0).toFixed(0)} facing=${a.facing}`);
}
{
  const g = boot(); ground(g); const a = p(g, 0); const x0 = a.x;
  g.keys.ShiftLeft = true; g.update(); g.keys.ArrowDown = true; g.update(); g.keys.ArrowDown = false; g.keys.ShiftLeft = false;
  steps(g, 4);
  check('Shield + flick down = spot dodge (intangible, in place)', a.action && a.action.type === 'spotdodge' && g.isIntangible(a) && Math.abs(a.x - x0) < 2);
}
{
  const g = boot(); ground(g); const a = p(g, 0);
  a.y = 300; a.vy = 0; a.onGround = false; a.action = null;
  g.keys.ArrowRight = true; tap(g, 'ShiftLeft'); g.keys.ArrowRight = false;
  check('Shield in the air = air dodge', a.action && a.action.type === 'airdodge');
  steps(g, 3); const invAD = g.isIntangible(a);
  check('Air dodge is intangible and moves you in the stick direction', invAD && a.vx > 6, `vx=${a.vx.toFixed(1)}`);
  steps(g, 30);
  check('Air dodge ends helpless', a.helpless === true || a.onGround);
}
{ // wavedash: jump, air dodge diagonally down into the ground, slide
  const g = boot(); ground(g); const a = p(g, 0); const x0 = a.x;
  g.keys.ArrowUp = true; for (let i = 0; i < 10 && a.onGround; i++) g.update(); g.update(); g.keys.ArrowUp = false;   // first airborne frame + 1, whatever the jumpsquat
  g.keys.ArrowDown = true; g.keys.ArrowRight = true; tap(g, 'ShiftLeft'); g.keys.ArrowDown = false; g.keys.ArrowRight = false;
  for (let i = 0; i < 60 && !(a.onGround && !a.action); i++) g.update();
  check('Wavedash: air dodge into the ground slides along the floor', a.onGround && a.x - x0 > 45, `slid ${(a.x - x0).toFixed(0)} units`);
}

// ---------- 16. Grabs and throws ----------
function grabbed(grabKey = 'KeyZ') {
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1;
  v.x = a.x + 35; v.y = a.y; v.hp = 0;
  tap(g, grabKey); for (let i = 0; i < 10; i++) { if (!(v.action)) { v.x = a.x + 35; v.y = a.y; } g.update(); }
  return { g, a, v };
}
{
  const { a, v } = grabbed();
  check('Z grabs an opponent in front', a.action && a.action.type === 'hold' && v.action && v.action.type === 'grabbed');
}
{
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1;
  v.x = a.x + 35; v.y = a.y; v.shielding = true; v.shieldHP = 60;
  tap(g, 'KeyZ'); for (let i = 0; i < 10; i++) { if (!v.action) { v.x = a.x + 35; v.y = a.y; v.shielding = true; } g.update(); }
  check('Grab beats shield', v.action && v.action.type === 'grabbed');
}
{
  const { g, a, v } = grabbed(); steps(g, 6);
  tap(g, 'KeyJ'); steps(g, 10);
  check('A while holding = one pummel (+2% today, +3% after M1-GRAB-04)', v.hp === (tryVal(() => g.opt('PUMMEL_DMG')) || 2), `hp=${v.hp}`);
}
for (const [key, kind, testFn, desc] of [
  ['ArrowRight', 'fthrow', v => v.vx > 2, 'forward'], ['ArrowLeft', 'bthrow', v => v.vx < -2, 'backward'],
  ['ArrowUp', 'uthrow', v => v.vy < -3 && Math.abs(v.vy) > 3 * Math.abs(v.vx), 'straight up'], ['ArrowDown', 'dthrow', v => v.vy < 0 && Math.abs(v.vx) < Math.abs(v.vy), 'up-forward (combo)']]) {
  const { g, a, v } = grabbed(); v.hp = 60; steps(g, 7);
  g.keys[key] = true; g.update(); g.keys[key] = false;
  let launched = null; for (let i = 0; i < 12 && !launched; i++) { const h = v.hp; g.update(); if (v.hp > h) launched = { vx: v.kbVx, vy: v.kbVy }; }
  check(`${kind} launches ${desc} (at 60%)`, launched && testFn(launched), launched ? `vx=${launched.vx.toFixed(1)} vy=${launched.vy.toFixed(1)}` : 'no throw');
}
{
  const t1 = (() => { const { g, a, v } = grabbed(); let n = 0; while (a.grabInfo && n < 400) { g.update(); n++; } return n; })();
  const t2 = (() => { const { g, a, v } = grabbed(); let n = 0; while (a.grabInfo && n < 400) { a.grabInfo && (a.action.t = 1); n++; g.update(); } return n; })();
  const tm = (() => { const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0), c = p(g, 1);
    c.facing = -1; a.x = c.x - 35; a.y = c.y; g.startAction(c, 'grab'); let n = 0;
    while (!(a.action && a.action.type === 'grabbed') && n < 20) { a.x = c.x - 35; a.y = c.y; g.update(); n++; }
    n = 0; while (a.action && a.action.type === 'grabbed' && n < 400) { g.keys.KeyJ = n % 2 === 0; g.update(); n++; } g.keys.KeyJ = false; return n; })();
  check('Grab releases on its own after a while', t1 > 60 && t1 < 400, `${t1} frames`);
  check('Mashing escapes grabs faster', tm < 60, `${tm} frames mashing`);
}

// ---------- 17. Landing lag, L-cancel, tech, knockdown ----------
function landWithFair(lcancel) {
  const g = boot(); ground(g); const a = p(g, 0); const main = g.platforms()[0];
  a.y = main.y - 40 - 60; a.vy = 6; a.onGround = false; a.action = null; a.facing = 1;
  g.startAttack(a, 'fair');
  let n = 0; while (!a.onGround && n < 40) { if (lcancel && main.y - 40 - a.y < 30 && !a.lcancelT) { g.keys.ShiftLeft = true; } g.update(); g.keys.ShiftLeft = false; n++; }
  let lag = 0; while (a.action && a.action.type === 'landing' && lag < 60) { g.update(); lag++; }
  return lag;
}
{
  const lag = landWithFair(false), lc = landWithFair(true);
  check('Landing during fair = landing lag', lag >= 18, `${lag} frames`);
  check('L-cancel (shield within 7 frames before landing) halves it', lc > 0 && lc <= Math.ceil(lag / 2) + 1, `${lc} vs ${lag}`);
}
function tumbleLand(tech, dirKey) {
  const g = boot(); ground(g); const a = p(g, 0); const main = g.platforms()[0];
  a.y = main.y - 40 - 50; a.vy = 8; a.onGround = false; a.tumble = true; a.hitstun = 20; a.action = null;
  let n = 0; while (!a.onGround && n < 40) { if (tech && main.y - 40 - a.y < 40) { if (dirKey) g.keys[dirKey] = true; g.keys.ShiftLeft = true; } g.update(); n++; }
  g.keys.ShiftLeft = false; if (dirKey) g.keys[dirKey] = false;
  return { g, a };
}
{
  const { a } = tumbleLand(false);
  check('Missed tech = knockdown', a.action && a.action.type === 'knockdown', a.action && a.action.type);
  const t = tumbleLand(true);
  check('Shield within 20 frames before landing = tech (intangible)', t.a.action && t.a.action.type === 'tech' && t.g.isIntangible(t.a));
  const r = tumbleLand(true, 'ArrowRight'); const x0 = r.a.x; steps(r.g, 28);
  check('Tech + direction = tech roll', r.a.x - x0 > 30, `dx=${(r.a.x - x0).toFixed(0)}`);
  const k = tumbleLand(false); steps(k.g, 230);   // M1-DEF-06c: knockdown dur 180 + getup
  check('Knockdown gets up by itself (with intangible getup)', !k.a.action && k.a.onGround);
}

// ---------- 18. Charged heavies + twinkle ----------
function chargeAndHit(frames) {
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = 0;
  g.keys.KeyJ = true; let twinkled = false;
  for (let i = 0; i < frames; i++) { v.x = a.x + 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; v.action = null; g.update(); if (a.twinkle > 0) twinkled = true; }   // victim placed during the hold too: an auto-fired full charge (M1-ATK-07 chargeFrame) can hit before A is released
  g.keys.KeyJ = false;
  for (let i = 0; i < 30; i++) { v.x = a.x + 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; v.action = null; g.update(); }
  return { dmg: v.hp, twinkled, type: a.attackType };
}
{
  const CM = g0.opt('CHARGE_MAX') || 40, CH = g0.opt('CHARGE_HOLD') || 0;   // charge-length agnostic (40 + 30 before M0-ATK-02, 60 + 0 after)
  const unchg = chargeAndHit(9), half = chargeAndHit(8 + Math.round(CM / 2)), full = chargeAndHit(CM + 15);
  const FS = g0.attacks.fsmash.dmg;
  check(`Uncharged smash = base damage (${FS})`, unchg.dmg === FS, unchg.dmg);
  check('Half charge is between base and full', half.dmg > 16 && half.dmg < full.dmg, `${half.dmg}`);
  check(`Full charge = 1.367x damage (${Math.round(FS * 1.367)})`, full.dmg === Math.round(FS * 1.367), full.dmg);
  check('Full charge twinkles; partial charge does not', full.twinkled && !half.twinkled);
  const g = boot(); ground(g); const a = p(g, 0); g.keys.KeyJ = true; let fired = -1;
  for (let i = 0; i < 120 && fired < 0; i++) { g.update(); if (a.attackType) fired = i; } g.keys.KeyJ = false;
  check('Holding past full charge auto-fires', fired >= CM + CH + 5 && fired <= CM + CH + 10, `fired at frame ${fired} (CHARGE_MAX ${CM} + CHARGE_HOLD ${CH})`);
  const ga = boot(); ground(ga); const b = p(ga, 0); b.y = 150; b.vy = -2; b.onGround = false;
  ga.keys.KeyJ = true; steps(ga, 9); ga.keys.KeyJ = false;
  check('Air heavy fires at the threshold with a twinkle', b.attackType === 'nair' && b.heavy && b.twinkle > 0);
}

// ---------- 19. Knockback / KO percentages (Melee formula, low-TTK tuning) ----------
// A KO only counts if the victim can't get back: after the hit the victim is the Hard CPU (level 2) and recovers
// (double jump, up-B, ledge grab), the attacker is parked at the far edge. Until 526436b the victim stood idle,
// so a launch that landed on stage and slid off the edge counted as a "90% KO" (real value was 115%).
function koPercent(move, mult = 1, stage = 'battlefield', victimF = 'stick') {
  for (let pct = 0; pct <= 300; pct += 5) {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: victimF, level: 2, blood: false, stage } }); g.setCpu(false); steps(g, 30);
    const a = p(g, 0), v = p(g, 1), main = g.platforms()[0];
    a.x = main.x + main.w / 2; a.facing = 1; v.hp = pct; g.startAttack(a, move, false, mult); let hit = false;
    for (let i = 0; i < 20; i++) { if (!hit) { v.x = a.x + 40; v.y = a.y - (move === 'usmash' ? 20 : 0); v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.action = null; } const h = v.hp; g.update(); if (v.hp > h) hit = true; }
    g.setCpu(true);
    const s0 = v.stocks;
    for (let i = 0; i < 600 && v.stocks === s0; i++) { a.x = main.x + 60; a.y = main.y - 1; a.vx = 0; a.vy = 0; a.hp = 0; a.attackFrame = 0; a.action = null; g.update(); }
    if (v.stocks < s0) return pct;
  }
  return Infinity;
}
{
  const fs = koPercent('fsmash'), fsc = koPercent('fsmash', 1.367), us = koPercent('usmash'), jab = koPercent('jab'), fsFd = koPercent('fsmash', 1, 'fd');
  const T = MELEE_KO ? { fs: [95, 115], fsc: [55, 75], us: [125, 155] } : { fs: [90, 110], fsc: [60, 85], us: [120, 160] };   // Melee scale: M0-HIT-09c targets
  check(`Fsmash from center KOs a recovering Hard CPU at ${T.fs[0]}-${T.fs[1]}% (battlefield and fd; ${MELEE_KO ? 'Melee' : 'old'} KO scale)`, fs >= T.fs[0] && fs <= T.fs[1] && fsFd >= T.fs[0] && fsFd <= T.fs[1], `bf ${fs}% fd ${fsFd}%`);
  check(`Full-charge fsmash KOs a recovering CPU earlier than uncharged, at ${T.fsc[0]}-${T.fsc[1]}%`, fsc >= T.fsc[0] && fsc <= T.fsc[1] && fsc < fs, `${fsc}%`);
  check(`Usmash KOs a recovering CPU vertically around ${T.us[0]}-${T.us[1]}%`, us >= T.us[0] && us <= T.us[1], `${us}%`);
  check('Jab never KOs', jab === Infinity);
  if (!MELEE_KO) {
    const br = koPercent('fsmash', 1, 'battlefield', 'brick'), zp = koPercent('fsmash', 1, 'battlefield', 'zip');
    check('Fsmash KO order by victim weight: Zip < Stick < Brick', zp < fs && fs < br, `zip ${zp}% stick ${fs}% brick ${br}%`);
  } else {   // M0-HIT-09d: weight order by a pure launch (victim doesn't recover), so it measures weight, not recovery quality
    const pure = f => { for (let pct = 0; pct <= 300; pct += 5) { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: f, level: 2, blood: false, stage: 'fd' } }); g.setCpu(false); steps(g, 30);
      const a = p(g, 0), v = p(g, 1), main = g.platforms()[0]; a.x = main.x + main.w / 2; a.facing = 1; v.hp = pct; g.startAttack(a, 'fsmash'); const s0 = v.stocks;
      for (let i = 0; i < 300 && v.stocks === s0; i++) { if (i < 20 && !v.hitstun) { v.x = a.x + 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.action = null; } if (i > 20) { a.x = main.x + 60; a.attackFrame = 0; } g.update(); }
      if (v.stocks < s0) return pct; } return Infinity; };
    const zp = pure('zip'), sp = pure('stick'), br = pure('brick');
    check('Fsmash KO order by victim weight with a pure launch (victim doesn\'t recover): Zip < Stick < Brick', zp < sp && sp < br, `zip ${zp}% stick ${sp}% brick ${br}%`);
  }
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); v.hp = 50; a.facing = 1; g.startAttack(a, 'ftilt');
  for (let i = 0; i < 10; i++) { v.x = a.x + 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; const h = v.hp; g.update(); if (v.hp > h) break; }
  steps(g, 16); const sp0 = Math.hypot(v.kbVx, v.kbVy); steps(g, 5); const sp5 = Math.hypot(v.kbVx, v.kbVy);
  check('Launch speed decays each frame (Melee-style)', sp5 < sp0 && sp0 - sp5 > 1, `${sp0.toFixed(1)} -> ${sp5.toFixed(1)}`);
}

// ---------- 20. Visual distinction + robustness ----------
{
  const g = boot(); ground(g); const a = p(g, 0); a.facing = 1;
  g.startAttack(a, 'ftilt'); let kindA = null; for (let i = 0; i < 8; i++) { g.update(); if (a.trail.length > 1) kindA = a.trailKind; }
  const g2 = boot(); ground(g2); const b = p(g2, 0); b.facing = 1;
  g2.startAttack(b, 'nspecial'); let kindB = null; for (let i = 0; i < 14; i++) { g2.update(); if (b.trail.length > 1) kindB = b.trailKind; }
  check('A moves leave a white "A" trail, B moves a pink "B" trail', kindA === 'A' && kindB === 'B', `${kindA} / ${kindB}`);
  check('Neutral-B fires a pink burst ring', g2.effects().some(e => e.kind === 'ring' && e.color === g2.SPECIAL_COLOR));
  const g3 = boot(); ground(g3); const c = p(g3, 0); g3.startAttack(c, 'dspecial'); steps(g3, 8);
  check('Down-B on the ground makes a shockwave', g3.effects().some(e => e.kind === 'shock'));
}
{
  let err = null, nan = false;
  try {
    const g = boot(); g.setCpu(true); ground(g);
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyJ', 'KeyK', 'ShiftLeft', 'KeyZ'];
    for (let i = 0; i < 5000; i++) {
      if (i % 4 === 0) for (const k of keys) g.keys[k] = Math.random() < 0.18;
      g.update(); g.render();
      if (g.state() === 'gameOver') g.restartMatch();
      for (const q of g.players) if (![q.x, q.y, q.vx, q.vy, q.kbVx, q.kbVy, q.hp].every(Number.isFinite)) nan = true;
    }
  } catch (e) { err = e.stack.split('\n').slice(0, 2).join(' | '); }
  check('Fuzz: 5000 frames of random input vs CPU with rendering: no crash', !err, err || 'ok');
  check('Fuzz: positions/velocities never become NaN', !nan);
}

// ---------- 21. Shield drop, crouch cancel, SDI, jab reset ----------
{
  const g = boot(); ground(g); const a = p(g, 0); const sp = g.platforms()[1];
  a.x = sp.x + sp.w / 2; a.y = sp.y - 40; a.vy = 0; steps(g, 10);
  g.keys.ShiftLeft = true; steps(g, 2); g.keys.ArrowDown = true; g.update(); g.keys.ArrowDown = false; g.keys.ShiftLeft = false;
  steps(g, 6);
  check('Shield drop: shield + down on a soft platform drops through', a.y > sp.y - 40 + 10 && !(a.action && a.action.type === 'spotdodge'), `y below platform by ${(a.y - (sp.y - 40)).toFixed(0)}`);
  const g2 = boot(); ground(g2); const b = p(g2, 0);
  g2.keys.ShiftLeft = true; steps(g2, 2); g2.keys.ArrowDown = true; g2.update(); g2.keys.ArrowDown = false; g2.keys.ShiftLeft = false;
  check('On the main stage, shield + down is still a spot dodge', b.action && b.action.type === 'spotdodge');
}
function hitWhile(crouch, pct, move = 'ftilt') {
  const g = boot(); ground(g); const a = p(g, 1), v = p(g, 0);
  a.x = v.x + 40; a.facing = -1; v.hp = pct;
  if (crouch) g.keys.ArrowDown = true;
  g.update(); g.startAttack(a, move);
  for (let i = 0; i < 12; i++) { a.x = v.x + 40; const h = v.hp; g.update(); if (v.hp > h) break; }
  g.keys.ArrowDown = false;
  return { kb: v.lastKB, cc: v.lastCC, kbVy: v.kbVy };
}
{
  const n = hitWhile(false, 80), c = hitWhile(true, 80);
  check('Crouch cancel: crouching takes 2/3 knockback', c.cc && Math.abs(c.kb / n.kb - 2 / 3) < 0.01, `${c.kb.toFixed(1)} vs ${n.kb.toFixed(1)}`);
  // Review 4db19d1: measured after hitlag with down held through it (Melee: CC stays grounded through ASDI down on the last hitlag
  // frame), not kbVy right after the hit frame (that encoded the kb < 60 stand-in M0-HIT-06 removes).
  const low = (() => {
    const g = boot(); ground(g); const a = p(g, 1), v = p(g, 0); a.x = v.x + 40; a.facing = -1; v.hp = 0;
    g.keys.ArrowDown = true; g.update(); g.startAttack(a, 'jab'); let hit = false;
    for (let i = 0; i < 12 && !hit; i++) { a.x = v.x + 40; const h = v.hp; g.update(); if (v.hp > h) hit = true; }
    for (let i = 0; i < 25 && v.hitstop > 0; i++) g.update();
    let air = 0; for (let i = 0; i < 20; i++) { g.update(); if (!v.onGround) air++; }
    g.keys.ArrowDown = false; return { hit, cc: v.lastCC, kb: Math.round(v.lastKB * 10) / 10, air };
  })();
  check('Crouch cancel: a weak hit with down held through hitlag keeps you on the ground (0 airborne frames in 20)', low.hit && low.cc && low.air === 0, JSON.stringify(low));
}
{
  const g = boot(); ground(g); const a = p(g, 1), v = p(g, 0); a.x = v.x + 40; a.facing = -1; v.hp = 50;
  g.startAttack(a, 'fsmash'); let hitFrame = false;
  for (let i = 0; i < 12 && !hitFrame; i++) { a.x = v.x + 40; const h = v.hp; g.update(); if (v.hp > h) hitFrame = true; }
  const x0 = v.x, hs = v.hitstop;
  // flick left, neutral, left, neutral... during hitstop
  for (let i = 0; i < hs - 1; i++) { g.keys.ArrowLeft = i % 2 === 0; g.update(); }
  g.keys.ArrowLeft = false;
  const moved = x0 - v.x;
  check('SDI: flicking the stick during hitstop nudges you (6 units per flick)', moved >= 12 && v.sdiCount >= 2, `moved ${moved.toFixed(0)} in ${hs} hitstop frames, ${v.sdiCount} flicks`);
}
{
  const g = boot(); ground(g); const a = p(g, 1), v = p(g, 0); a.x = v.x + 40; a.facing = -1;
  g.startAction(v, 'knockdown'); g.update();
  g.startAttack(a, 'jab'); for (let i = 0; i < 6; i++) { a.x = v.x + 40; g.update(); }
  check('Jab reset: weak hit on a knocked-down player forces a getup', v.action && v.action.type === 'jabreset', v.action && v.action.type);
  check('Jab reset getup is NOT intangible', !g.isIntangible(v));
}

// ---------- 22. Fighters ----------
function kbOn(fighter, pct = 80) {
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: fighter } }); g.setCpu(false); ground(g);
  const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = pct; g.startAttack(a, 'fsmash');
  for (let i = 0; i < 14; i++) { v.x = a.x + 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; const h = v.hp; g.update(); if (v.hp > h) break; }
  return v.lastKB;
}
{
  const kS = kbOn('stick'), kB = kbOn('brick'), kZ = kbOn('zip');
  check('Heavier fighter takes less knockback (Brick < Stick < Zip)', kB < kS && kS < kZ, `brick ${kB.toFixed(0)}, stick ${kS.toFixed(0)}, zip ${kZ.toFixed(0)}`);
  const dash = f => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f } }); g.setCpu(false); ground(g); const a = p(g, 0);
    tap(g, 'ArrowRight'); g.update(); g.keys.ArrowRight = true; const x0 = a.x; steps(g, 20); g.keys.ArrowRight = false; return a.x - x0; };
  const dS = dash('stick'), dB = dash('brick'), dZ = dash('zip');
  check('Dash speed differs by fighter (Zip > Stick > Brick)', dZ > dS && dS > dB, `zip ${dZ.toFixed(0)}, stick ${dS.toFixed(0)}, brick ${dB.toFixed(0)}`);
  const dmg = f => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f } }); g.setCpu(false); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = 0; g.startAttack(a, 'ftilt');
    for (let i = 0; i < 14; i++) { v.x = a.x + 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; g.update(); } return v.hp; };
  { const F = g0.FIGHTERS, d = g0.attacks.ftilt.dmg, w = k => Math.round(d * F[k].power);
    check(`Brick hits harder, Zip softer (ftilt ${w('brick')} / ${w('stick')} / ${w('zip')} = table x power)`, dmg('brick') === w('brick') && dmg('stick') === w('stick') && dmg('zip') === w('zip') && w('brick') > w('stick') && w('stick') > w('zip'), `${dmg('brick')}/${dmg('stick')}/${dmg('zip')}`); }
}

// ---------- 23. Menus, countdown, pause ----------
{
  const g = boot();
  g.startMatch({ countdown: 180, settings: { p1: 'zip', p2: 'brick' } }); g.setCpu(false);
  check('Match starts with the chosen fighters', p(g, 0).fighter === 'zip' && p(g, 1).fighter === 'brick');
  const a = p(g, 0); const x0 = a.x; g.keys.ArrowRight = true; steps(g, 60); g.keys.ArrowRight = false;
  check('Countdown freezes play', a.x === x0 && g.misc().countdown === 120, `countdown ${g.misc().countdown}`);
  steps(g, 125);
  g.keys.ArrowRight = true; steps(g, 10); g.keys.ArrowRight = false;
  check('After the countdown, play starts', a.x > x0);
  g.togglePause(); const x1 = a.x; g.keys.ArrowRight = true; steps(g, 20); g.keys.ArrowRight = false;
  check('Pause freezes the game', g.state() === 'paused' && a.x === x1);
  g.togglePause();
  check('Unpause resumes', g.state() === 'playing');
}

// ---------- 24. Blood ----------
{
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = 40;
  g.startAttack(a, 'fsmash'); for (let i = 0; i < 14; i++) { v.x = a.x + 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; const h = v.hp; g.update(); if (v.hp > h) break; }
  check('A hit sprays blood', g.blood().length > 10, `${g.blood().length} drops`);
  steps(g, 150);
  const plats = g.platforms(); const d = g.decals();
  check('Blood lands and sticks to platform tops', d.length > 0 && d.every(k => plats.some(pl => k.y === pl.y && k.x >= pl.x && k.x <= pl.x + pl.w)), `${d.length} splats`);
  const n = d.length; steps(g, 300);
  check('Splats stay on the floor', g.decals().length >= n);
  g.restartMatch();
  check('Match reset clears the blood', g.decals().length === 0 && g.blood().length === 0);
  const g2 = boot(); g2.startMatch({ countdown: 0, settings: { blood: false } }); g2.setCpu(false); ground(g2);
  const a2 = p(g2, 0), v2 = p(g2, 1); a2.facing = 1; g2.startAttack(a2, 'fsmash'); for (let i = 0; i < 14; i++) { v2.x = a2.x + 40; v2.y = a2.y; g2.update(); }
  check('Blood setting off = no blood', g2.blood().length === 0 && g2.decals().length === 0);
  g2.settings.blood = true;
}

// ---------- 25. KO effects ----------
{
  const g = boot(); ground(g); const v = p(g, 1); v.x = 3000; v.onGround = false; g.update();
  const m = g.misc();
  check('KO: blast effect, white flash, slow motion', g.effects().some(e => e.kind === 'koblast') && m.screenFlash > 0 && m.slowmo > 0, JSON.stringify(m));
}

// ---------- 26. CPU levels ----------
function techRate(level) {
  let teched = 0;
  for (let t = 0; t < 40; t++) {
    const g = boot(); g.startMatch({ countdown: 0, settings: { level } }); g.setCpu(true); ground(g);
    const c = p(g, 1), main = g.platforms()[0]; p(g, 0).x = main.x + 30;
    c.x = main.x + main.w - 60; c.y = main.y - 140; c.vy = 6; c.onGround = false; c.tumble = true; c.hitstun = 10; c.action = null;
    for (let i = 0; i < 40 && !c.action; i++) g.update();
    if (c.action && /tech/.test(c.action.type)) teched++;
  }
  return teched / 40;
}
{
  const e = techRate(0), h = techRate(2);
  check('Hard CPU techs far more often than Easy', h > e + 0.4, `easy ${(e * 100).toFixed(0)}%, hard ${(h * 100).toFixed(0)}%`);
}

// ---------- 26b. CPU engages an idle player (VERIFIED at ad08ea1) ----------
// Measured at cd8ab28: at every level the CPU walks to 117-122 units from an idle P1, then hops in place for 30 s and never attacks
// (spacing band 55-130 in the CPU block only damps vx; attacks need ad < 80).
{
  const res = [];
  for (const lvl of [0, 1, 2]) {
    const g = boot(); g.startMatch({ countdown: 0, settings: { level: lvl, players: 1 } }); g.setCpu(true);
    let atk = 0, dmg = 0, lost = 0, hp = 0, st = p(g, 0).stocks;
    for (let i = 0; i < 1800; i++) {
      const prevAF = p(g, 1).attackFrame; g.update(); const a = p(g, 0), b = p(g, 1);
      if (b.attackFrame > 0 && (prevAF === 0 || b.attackFrame < prevAF)) atk++;   // a new attack this update (startAttack in the input phase is stepped to frame 2 in the same update)
      if (a.hp > hp) dmg += a.hp - hp; hp = a.hp;
      if (a.stocks < st) lost++; st = a.stocks;
      if (g.state() !== 'playing') break;
    }
    res.push({ lvl, atk, dmg, lost });
  }
  check('Item 1: vs an idle P1 for 1800 frames, the CPU starts 10+ attacks and deals damage at every level', res.every(r => r.atk >= 10 && (r.dmg > 0 || r.lost > 0)), JSON.stringify(res));
}

// ---------- 32. Slide knock-up, uppercut, directional reach ----------
{ // slide into a standing opponent: pops them up
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1), main = g.platforms()[0];
  a.x = main.x + 150; a.facing = 1; v.x = a.x + 150; v.y = a.y; v.hp = 40; v.action = null;
  tap(g, 'ArrowRight'); g.update(); g.keys.ArrowRight = true; steps(g, 8);
  g.keys.ArrowDown = true; g.update(); g.keys.ArrowDown = false; g.keys.ArrowRight = false;
  const sliding = a.action && a.action.type === 'slide';
  let launched = null;
  for (let i = 0; i < 40 && !launched; i++) { v.vx = 0; v.vy = 0; v.shielding = false; const h = v.hp; g.update(); if (v.hp > h) launched = { vx: v.kbVx, vy: v.kbVy, dmg: v.hp - h }; }
  check('Down while dashing = slide', sliding);
  check('Slide hits a standing opponent and knocks them UP', launched && launched.vy < -2 && Math.abs(launched.vy) > 3 * Math.abs(launched.vx), launched ? `vx=${launched.vx.toFixed(1)} vy=${launched.vy.toFixed(1)} dmg=${launched.dmg}` : 'no hit');
}
{ // slide hits only once
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1);
  a.facing = 1; g.startAction(a, 'slide', { slide: true }); a.vx = 9;
  let hits = 0; for (let i = 0; i < 26; i++) { v.x = a.x + 30; v.y = a.y; v.kbVx = 0; v.kbVy = 0; v.action = null; v.hitstun = 0; const h = v.hp; g.update(); if (v.hp > h) hits++; }
  check('Slide hits once per slide', hits === 1, `${hits} hits`);
}
{ // uppercut: fist ends above the head, in front
  const g = boot(); ground(g); const a = p(g, 0); a.facing = 1;
  g.startAttack(a, 'utilt'); const atk = g.attacks.utilt;
  let low = Infinity; for (let i = 0; i < atk.startup - 1; i++) { g.update(); low = Math.min(low, -(a.hand.y - a.y)); }
  for (let i = 0; i < 3; i++) g.update();
  const hy = a.hand.y - a.y, hx = (a.hand.x - a.x) * a.facing;
  check('Uppercut: fist starts low (at the hip) then rises to head height, in front of the chin', low < 30 && hy < -36 && hx > 6, `start ${low.toFixed(0)} above hip, strike y ${hy.toFixed(0)} x ${hx.toFixed(0)}`);
  check('Uppercut launches nearly straight up', Math.abs(g.attacks.utilt.angle - 90) <= 10);
  check('Uppercut does not hit behind you', pinnedDamage('utilt', -30) === 0);
}
{ // directional reach: side + A lunges forward and connects further away than a neutral jab
  const g = boot(); ground(g); const a = p(g, 0); a.facing = 1; const x0 = a.x;
  g.keys.ArrowRight = true; g.update(); g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; g.update(); g.keys.ArrowRight = false;
  for (let i = 0; i < 12; i++) g.update();
  check('Side + A steps in (lunge)', a.attackType === 'ftilt' || a.x - x0 > 20, `moved ${(a.x - x0).toFixed(0)}`);
  const reachOf = (move) => { let best = 0; for (let d = 30; d <= 160; d += 5) {
    const gg = boot(); ground(gg); const b = p(gg, 0), v = p(gg, 1); b.facing = 1; v.hp = 0; v.x = b.x + d; v.y = b.y;
    gg.startAttack(b, move, false); for (let i = 0; i < 16; i++) { v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; gg.update(); }
    if (v.hp > 0) best = d; } return best; };
  const rj = reachOf('jab'), rf = reachOf('ftilt');
  check('Directional attack reaches further than the neutral jab', rf >= rj + 15, `ftilt reaches ${rf}, jab ${rj}`);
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
    const j = gg.armJoints(a.arm.nS, a.arm.nE);
    check('Haymaker (fsmash) winds up with the fist cocked behind and above the shoulder', j.hx < 0 && j.hy < -5, `hand ${j.hx.toFixed(1)},${j.hy.toFixed(1)} from shoulder`); }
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


// ---------- 27. Gamepad (Melee GameCube layout; navigator.getGamepads stubbed) ----------
function mkPad() {
  return { id: 'fake', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
}
function bootPad(extra = {}) {
  const pad = mkPad();
  const g = boot(1280, 720, Object.assign({ navigator: { maxTouchPoints: 0, getGamepads: () => [pad, null, null, null] } }, extra));
  g.pad = pad;
  g.btn = (i, on) => { pad.buttons[i].pressed = on; pad.buttons[i].value = on ? 1 : 0; };
  return g;
}
{
  let g = bootPad(); ground(g); let a = p(g, 0); const x0 = a.x;
  g.pad.axes[0] = 1; steps(g, 30); g.pad.axes[0] = 0;
  check('Pad: left stick right moves P1 right', a.x - x0 > 60, `dx=${(a.x - x0).toFixed(0)}`);
  g = bootPad(); ground(g); a = p(g, 0); const x1 = a.x;
  g.pad.axes[0] = 0.1; steps(g, 30); g.pad.axes[0] = 0;
  check('Pad: left stick inside the 0.15 deadzone does not move', Math.abs(a.x - x1) < 0.5, `dx=${(a.x - x1).toFixed(2)}`);
  g = bootPad(); ground(g); a = p(g, 0);
  g.pad.axes[0] = 0.4; g.update();
  check('Pad: left stick is analog (input.analog, stickX = 0.4)', a.input.analog === true && Math.abs(a.input.stickX - 0.4) < 1e-9, `analog=${a.input.analog} sx=${a.input.stickX}`);
  g.pad.axes[0] = 0;
  g = bootPad(); ground(g); a = p(g, 0); a.facing = 1;
  g.btn(0, true); g.update(); g.btn(0, false); g.update();
  check('Pad: button 0 tap = jab', a.attackType === 'jab', `type=${a.attackType}`);
  g = bootPad(); ground(g); a = p(g, 0); a.facing = 1;
  g.pad.axes[0] = 1; g.btn(0, true); steps(g, 12); g.btn(0, false); g.pad.axes[0] = 0; steps(g, 3);   // spec run 14baf7e: stick flicked to full on the press poll (M0-INPUT-03a: a neutral pad A is a jab, held or not)
  check('Pad: stick flicked right + button 0 held = fsmash', a.attackType === 'fsmash', `type=${a.attackType}`);
  g = bootPad(); ground(g); a = p(g, 0); a.facing = 1;
  g.btn(2, true); g.update(); g.btn(2, false); g.update();
  check('Pad: button 2 tap = neutral B', a.attackType === 'nspecial', `type=${a.attackType}`);
  g = bootPad(); ground(g); a = p(g, 0); a.facing = -1;
  g.pad.axes[2] = 1; g.update(); g.pad.axes[2] = 0;
  check('Pad: right stick right on ground = fsmash facing right', a.attackType === 'fsmash' && a.facing === 1, `type=${a.attackType} facing=${a.facing}`);
  g = bootPad(); ground(g); a = p(g, 0);
  g.pad.axes[3] = -1; g.update(); g.pad.axes[3] = 0;
  check('Pad: right stick up on ground = usmash', a.attackType === 'usmash', `type=${a.attackType}`);
  g = bootPad(); ground(g); a = p(g, 0); a.facing = 1; a.y = 150; a.vy = 0; a.onGround = false;
  g.pad.axes[2] = -1; g.update(); g.pad.axes[2] = 0;
  check('Pad: right stick backward in the air = bair', a.attackType === 'bair', `type=${a.attackType}`);
  g = bootPad(); ground(g); a = p(g, 0);
  g.pad.buttons[7].value = 1; steps(g, 3);
  check('Pad: trigger (button 7 value 1) = shield', a.shielding === true, `shielding=${a.shielding}`);
  g.pad.buttons[7].value = 0.2; steps(g, 3);
  check('Pad: trigger below 0.3 releases shield', a.shielding === false, `shielding=${a.shielding}`);
  g = bootPad(); ground(g); a = p(g, 0);
  g.btn(3, true); steps(g, 8); g.btn(3, false);
  check('Pad: button 3 = jump', a.onGround === false, `onGround=${a.onGround}`);
  g = bootPad(); ground(g); a = p(g, 0);
  g.btn(1, true); steps(g, 8); g.btn(1, false);
  check('Pad: button 1 = jump', a.onGround === false, `onGround=${a.onGround}`);
  g = bootPad(); ground(g); a = p(g, 0); const x2 = a.x;
  g.keys.ArrowRight = true; steps(g, 30); g.keys.ArrowRight = false;
  check('Pad connected: keyboard still moves P1', a.x - x2 > 60, `dx=${(a.x - x2).toFixed(0)}`);
  g = bootPad(); ground(g); a = p(g, 0); const v = p(g, 1); v.x = a.x + 40; v.y = a.y; v.shielding = true; v.shieldHP = 60; a.facing = 1;
  g.btn(5, true); g.update(); g.btn(5, false); steps(g, 12);
  check('Pad: button 5 (Z) grabs', !!(a.action && /grab|hold/.test(a.action.type)) || !!(v.action && v.action.type === 'grabbed'), `a=${a.action && a.action.type} v=${v.action && v.action.type}`);
  // fuzz with random pad input
  g = bootPad(); g.setCpu(true); let bad = null;
  try {
    for (let i = 0; i < 3000 && !bad; i++) {
      if (i % 7 === 0) { for (let k = 0; k < 4; k++) g.pad.axes[k] = Math.random() * 2 - 1; for (const bi of [0, 1, 2, 3, 5]) g.btn(bi, Math.random() < 0.2); g.pad.buttons[6].value = Math.random() < 0.15 ? 1 : 0; }
      g.update(); g.render(); if (g.state() === 'gameOver') g.restartMatch();
      for (const q of g.players) if (![q.x, q.y, q.vx, q.vy, q.hp].every(Number.isFinite)) bad = `NaN at frame ${i}`;
    }
  } catch (e) { bad = e.message; }
  check('Pad fuzz: 3000 frames of random pad input vs CPU, no crash/NaN', !bad, bad || 'clean');
}

// ---------- 28. Pre-filed F1/F2 + pad menu control (VERIFIED at 18ffe70) ----------
{
  // F1: holding the C-stick fires exactly one smash; neutral then flick again fires a second.
  let g = bootPad(); ground(g); let a = p(g, 0); let starts = 0, prevAF = 0;
  const run = n => { for (let i = 0; i < n; i++) { g.update(); if (a.attackFrame > 0 && (prevAF === 0 || a.attackFrame < prevAF)) starts++; prevAF = a.attackFrame; } };
  g.pad.axes[2] = 1; run(120);
  const held = starts;
  g.pad.axes[2] = 0; run(10); g.pad.axes[2] = 1; run(60); g.pad.axes[2] = 0; run(30);
  check('F1: holding the C-stick 120 frames fires exactly 1 smash', held === 1, `${held} smashes`);
  check('F1: neutral, then a 2nd flick fires a 2nd smash', starts === 2, `${starts} smashes total`);
  // C-stick while hanging on the ledge must not start an attack
  g = bootPad(); ground(g); a = p(g, 0); a.ledge = true; a.onGround = false; a.attackFrame = 0;
  g.pad.axes[3] = 1; g.update(); g.pad.axes[3] = 0;
  check('C-stick does nothing while hanging on the ledge', !a.attackFrame, `attackFrame=${a.attackFrame} type=${a.attackType}`);
  // F2: touch UI stays hidden after startMatch() when a pad is connected
  g = bootPad({ touch: true }); g.fire('gamepadconnected', { gamepad: g.pad });
  g.startMatch({ countdown: 0 });
  check('F2: touch device + pad connected: #ui hidden after startMatch()', g.hidden('ui') === true, `hidden=${g.hidden('ui')}`);
  g.fire('gamepaddisconnected', { gamepad: g.pad }); g.startMatch({ countdown: 0 });
  check('F2: after gamepaddisconnected, #ui shown again on startMatch() (touch device)', g.hidden('ui') === false, `hidden=${g.hidden('ui')}`);
  // Start (button 9): polled once per frame in loop() (it must work on menus too, where update() is idle).
  // playing <-> paused; on the menu or game-over screen it starts a match. Edge-triggered: holding it = 1 action.
  const frames = (gg, n) => { const L = gg.opt('loop'); for (let i = 0; i < n; i++) { gg.t = (gg.t || 1000) + 17; L(gg.t); } };
  g = bootPad(); ground(g);
  g.btn(9, true); frames(g, 1); const s1 = g.state(); frames(g, 20); const s2 = g.state(); g.btn(9, false); frames(g, 2);
  g.btn(9, true); frames(g, 1); g.btn(9, false); frames(g, 1);
  check('Pad: Start (button 9) pauses; holding it 20 frames stays paused; pressing again resumes', s1 === 'paused' && s2 === 'paused' && g.state() === 'playing', `${s1} -> ${s2} -> ${g.state()}`);
  g = bootPad(); const openMenu = g.opt('openMenu'); openMenu(); frames(g, 2);
  g.btn(9, true); frames(g, 1); g.btn(9, false); frames(g, 1);
  check('Pad: Start on the title menu starts a match', g.state() === 'playing', `state=${g.state()}`);
}


// ---------- 28b. F4/F5 gamepad follow-ups (VERIFIED at ae867f3) ----------
{
  // F4: a pad unplugged mid-match on a touch device must give the touch controls back right away.
  let g = bootPad({ touch: true }); g.fire('gamepadconnected', { gamepad: g.pad }); g.startMatch({ countdown: 0 });
  const hid = g.hidden('ui'); g.fire('gamepaddisconnected', { gamepad: g.pad });
  check('F4: touch device, pad unplugged mid-match: #ui shown immediately (no startMatch needed)', hid === true && g.hidden('ui') === false, `before=${hid} after=${g.hidden('ui')}`);
  // F4b: on a non-touch device the disconnect must not show the touch UI.
  g = bootPad(); g.fire('gamepadconnected', { gamepad: g.pad }); g.startMatch({ countdown: 0 }); g.fire('gamepaddisconnected', { gamepad: g.pad });
  check('Non-touch device: pad disconnect keeps #ui hidden', g.hidden('ui') === true, `hidden=${g.hidden('ui')}`);
  // F5: rolling a held C-stick (never back inside 0.7) through 180 degrees = one attack. Re-arm only from neutral.
  g = bootPad(); ground(g); let a = p(g, 0), starts = 0, prevAF = 0;
  for (let k = 0; k < 160; k++) {
    const ang = k / 160 * Math.PI; g.pad.axes[2] = Math.cos(ang); g.pad.axes[3] = -Math.sin(ang); g.update();
    if (a.attackFrame > 0 && (prevAF === 0 || a.attackFrame < prevAF)) starts++; prevAF = a.attackFrame;
  }
  check('F5: rolling a held C-stick through 180 degrees fires exactly 1 attack', starts === 1, `${starts} attacks`);
}

// ---------- 29a. Hurtbox capsules + debug overlay (part A, VERIFIED at cd8ab28) ----------
// Additive only: footWorld(p), hurtCapsule(p) -> { x1, y1, x2, y2, r } (feet midpoint -> head centre), circleHitsCapsule(cx, cy, cr, cap),
// debugHitboxes toggled by KeyH, render() draws capsules. hitTest is NOT changed in part A.
{
  const g = boot(); ground(g); steps(g, 20);
  const FW = g.opt('footWorld'), HC = g.opt('hurtCapsule'), CHC = g.opt('circleHitsCapsule');
  const a = p(g, 0);
  const fw = tryVal(() => FW(a)), f0 = g.feetWorld(a)[0];
  check('Part A: footWorld(p) = the near foot (feetWorld(p)[0])', !!fw && Math.abs(fw.x - f0.x) < 0.01 && Math.abs(fw.y - f0.y) < 0.01, fw && `${fw.x.toFixed(1)},${fw.y.toFixed(1)} vs ${f0.x.toFixed(1)},${f0.y.toFixed(1)}`);
  const c = tryVal(() => HC(a)); const ft = g.feetWorld(a), feetY = (ft[0].y + ft[1].y) / 2;
  check('Part A: standing capsule runs feet -> head (y1 = feet midpoint +-3, length 70-100, r 10-18)', !!c && Math.abs(c.y1 - feetY) <= 3 && c.y2 < c.y1 && (c.y1 - c.y2) > 70 && (c.y1 - c.y2) < 100 && c.r >= 10 && c.r <= 18, c && `${JSON.stringify(c)} feetY=${feetY.toFixed(1)}`);
  g.keys.ArrowDown = true; steps(g, 10); const cc = tryVal(() => HC(a)); g.keys.ArrowDown = false;
  check('Part A: crouching lowers the capsule top by 20+', !!c && !!cc && cc.y2 - c.y2 >= 20, c && cc && `top ${c.y2.toFixed(0)} -> ${cc.y2.toFixed(0)}`);
  if (c) {
    const midY = (c.y1 + c.y2) / 2;
    const r1 = tryVal(() => CHC(c.x1 + c.r + 10 + 4, midY, 4, c)), r2 = tryVal(() => CHC(c.x2, c.y2 - c.r - 2, 4, c)), r3 = tryVal(() => CHC(c.x1 + c.r + 2, midY, 4, c));
    check('Part A: circleHitsCapsule misses 10 units outside, hits at the head-top and body-side edges', r1 === false && r2 === true && r3 === true, `outside=${r1} headTop=${r2} side=${r3}`);
  } else check('Part A: circleHitsCapsule misses 10 units outside, hits at the head-top and body-side edges', false, 'no hurtCapsule');
  const before = g.opt('debugHitboxes'); g.key('KeyH'); g.key('KeyH', false); const after = g.opt('debugHitboxes');
  g.key('KeyH'); g.key('KeyH', false); const again = g.opt('debugHitboxes'); g.key('KeyH'); g.key('KeyH', false);
  check('KeyH toggles debugHitboxes (false -> true -> false)', before === false && after === true && again === false, `${before} -> ${after} -> ${again}`);
  // render the overlay with an intangible player and one mid-attack
  let renderOk = true; try { g.startAction(p(g, 1), 'roll', { dir: 1 }); g.startAttack(a, 'jab'); for (let i = 0; i < 6; i++) { g.update(); g.render(); } } catch (e) { renderOk = false; }
  check('Render with debugHitboxes on (one player rolling, one attacking) does not throw', g.opt('debugHitboxes') === true && renderOk);
}

// ---------- 29. Joint hitboxes + capsule hurtboxes (part B VERIFIED at ac1f6c5) ----------
// Interface (see REVIEW.md item 2): attacks[t].hitboxes = [{ joint, r, dx, dy }], footWorld(p),
// activeHitboxes(p) -> [{ x, y, r }] world circles (empty outside active frames), hurtCapsule(p) -> { x1, y1, x2, y2, r },
// hitTest(a, b, type) = any active circle overlaps b's capsule. debugHitboxes toggled by KeyH.
{
  const g = boot(); ground(g);
  const AH = g.opt('activeHitboxes'), HC = g.opt('hurtCapsule'), FW = g.opt('footWorld');
  const have = typeof AH === 'function' && typeof HC === 'function' && typeof FW === 'function';
  check('Part B: footWorld, activeHitboxes, hurtCapsule exist', have, `footWorld=${typeof FW} activeHitboxes=${typeof AH} hurtCapsule=${typeof HC}`);
  const types = Object.keys(g.attacks);
  const noHb = types.filter(t => !(Array.isArray(g.attacks[t].hitboxes) && g.attacks[t].hitboxes.length));
  check('Part B: every attack has a hitboxes list', noHb.length === 0, noHb.length ? 'missing: ' + noHb.join(',') : `${types.length} attacks`);
  if (have) {
    // first active frame of each attack: the victim's capsule placed through the first hitbox centre is hit
    const missed = [], startupLeak = [];
    for (const t of types) {
      const gg = boot(); ground(gg); const a = p(gg, 0), v = p(gg, 1); a.facing = 1; v.x = a.x + 400;
      if (/air|dair|uair|bair|fair|nair/.test(t)) { a.y = 200; a.onGround = false; }
      gg.startAttack(a, t); const atk = gg.attacks[t];
      for (let i = 0; i < 60 && a.attackFrame && a.attackFrame <= atk.startup; i++) {
        if (tryVal(() => AH(a).length) > 0) startupLeak.push(t);
        a.vy = 0; v.x = a.x + 400; gg.update();
      }
      const hb = tryVal(() => AH(a)) || [];
      if (!hb.length) { missed.push(t + '(no active hb)'); continue; }
      const c = HC(v), midY = (c.y1 + c.y2) / 2;
      v.x += hb[0].x - c.x1; v.y += hb[0].y - midY; v.onGround = false;
      if (!gg.hitTest(a, v, t)) missed.push(t);
    }
    check('Hitboxes: every attack hits a victim whose capsule runs through its hitbox', missed.length === 0, missed.length ? 'missed: ' + missed.join(',') : 'all ' + types.length);
    check('Hitboxes: no hitbox is active during startup frames', startupLeak.length === 0, startupLeak.length ? [...new Set(startupLeak)].join(',') : 'none');
    // jab: hits a target at the fist, misses one 25 units past its reach
    const gg = boot(); ground(gg); const a = p(gg, 0), v = p(gg, 1); a.facing = 1; v.x = a.x + 400;
    gg.startAttack(a, 'jab'); for (let i = 0; i < gg.attacks.jab.startup; i++) { v.x = a.x + 400; gg.update(); }
    const hb = (tryVal(() => AH(a)) || [])[0];
    if (hb) {
      const c = HC(v);
      v.x += hb.x - c.x1; v.y = a.y; const atFist = gg.hitTest(a, v, 'jab');
      v.x += hb.r + c.r + 25; const past = gg.hitTest(a, v, 'jab');
      check('Jab hits a target at the fist', atFist === true);
      check('Jab misses a target 25 units past its reach', past === false);
      // head-only vs body-only overlap both count
      const g2 = boot(); ground(g2); const a2 = p(g2, 0), v2 = p(g2, 1);
      const c2 = HC(v2);
      const head = { x: c2.x2, y: c2.y2 - c2.r }, body = { x: c2.x1 + c2.r, y: (c2.y1 + c2.y2) / 2 };
      const miss = tryVal(() => g2.opt('circleHitsCapsule')(c2.x1 + c2.r + 10, (c2.y1 + c2.y2) / 2, 4, c2));
      check('circleHitsCapsule: a circle 10 units outside the capsule misses', miss === false, `got ${miss}`);
      const hitAt = pt => tryVal(() => g2.opt('circleHitsCapsule')(pt.x, pt.y, 4, HC(v2)));
      check('Top-of-head edge and side-of-body edge both hit (circleHitsCapsule)', hitAt(head) === true && hitAt(body) === true, `head=${hitAt(head)} body=${hitAt(body)}`);
    } else check('Jab has an active hitbox on its first active frame', false);
    const c0 = HC(p(g, 0));
    check('Hurtbox capsule runs feet -> head (y2 above y1, length 70-100, r 10-18)', c0 && c0.y2 < c0.y1 && (c0.y1 - c0.y2) > 70 && (c0.y1 - c0.y2) < 100 && c0.r >= 10 && c0.r <= 18, c0 && JSON.stringify(c0));
  }
}

// ---------- 30. Training mode (a251060; basics VERIFIED; crash/combo/reset fixes VERIFIED in 30b) ----------
// Interface: startMatch({ mode: 'training', countdown: 0, settings }) sets gameMode = 'training';
// training = { cpuMode: 'stand'|'shield'|'jump'|'attack'|'cpu', combo, lastMove: { type, startup, active, recovery, dmg, kb, hitstun }, lc: { ok, total } };
// KeyR in training resets both players' % and positions.
function bootTraining(cpuMode) {
  const g = boot(); g.setCpu(true);
  tryVal(() => g.startMatch({ mode: 'training', countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1 } }));
  const tr = g.opt('training'); if (tr && cpuMode) tr.cpuMode = cpuMode;
  ground(g); return g;
}
{
  let g = bootTraining('stand');
  check('Training: startMatch({mode:"training"}) sets gameMode', g.opt('gameMode') === 'training', `gameMode=${g.opt('gameMode')}`);
  const v = p(g, 1); const x0 = v.x; let acted = false;
  for (let i = 0; i < 300; i++) { g.update(); if (v.attackFrame || v.shielding || !v.onGround) acted = true; }
  check('Training: Stand CPU never moves, attacks, shields or jumps (300 frames)', g.opt('gameMode') === 'training' && Math.abs(v.x - x0) < 1 && !acted, `dx=${(v.x - x0).toFixed(1)} acted=${acted}`);
  g = bootTraining('shield'); steps(g, 20);
  check('Training: Shield CPU holds shield', g.opt('gameMode') === 'training' && p(g, 1).shielding === true);
  g = bootTraining('stand'); const s0 = [p(g, 0).stocks, p(g, 1).stocks];
  p(g, 1).y = 5000; p(g, 0).x = -5000; steps(g, 200);
  check('Training: falling past the blast zones never costs a stock', g.opt('gameMode') === 'training' && p(g, 0).stocks === s0[0] && p(g, 1).stocks === s0[1] && g.state() === 'playing', `stocks ${s0} -> ${p(g, 0).stocks},${p(g, 1).stocks} state=${g.state()}`);
  // combo counter: hits during hitstun chain; a hit after hitstun ends restarts at 1
  g = bootTraining('stand'); const a = p(g, 0), b = p(g, 1); b.hp = 0;
  const hitOnce = () => { a.facing = 1; g.startAttack(a, 'utilt'); for (let i = 0; i < 40 && a.attackFrame; i++) { if (!a.hitThisMove) { b.x = a.x + 25; b.y = a.y; b.kbVx = b.kbVy = 0; b.vx = b.vy = 0; } g.update(); } };
  hitOnce(); const st1 = b.hitstun; hitOnce();
  const tr = g.opt('training'); const c2 = tr && tr.combo;
  for (let i = 0; i < 400 && (b.hitstun > 0 || !b.onGround || b.action); i++) g.update(); steps(g, 20);
  hitOnce(); const c3 = tr && tr.combo;
  check('Training: 2nd hit landing during hitstun makes combo 2', st1 > 0 && c2 === 2, `hitstun after hit1=${st1} combo=${c2}`);
  check('Training: a hit after hitstun ended resets combo to 1', c3 === 1, `combo=${c3}`);
  check('Training: lastMove records the utilt frame data', !!(tr && tr.lastMove && tr.lastMove.type === 'utilt' && tr.lastMove.startup === g.attacks.utilt.startup && tr.lastMove.dmg > 0 && tr.lastMove.hitstun > 0), tr && JSON.stringify(tr.lastMove));
  // R resets % and positions
  g = bootTraining('stand'); const sx = [p(g, 0).x, p(g, 1).x];
  p(g, 0).hp = 50; p(g, 1).hp = 80; p(g, 0).x += 200; p(g, 1).x -= 150;
  g.key('KeyR'); g.key('KeyR', false); steps(g, 30);
  check('Training: R resets both players to 0% and their spawn x', p(g, 0).hp === 0 && p(g, 1).hp === 0 && Math.abs(p(g, 0).x - sx[0]) < 2 && Math.abs(p(g, 1).x - sx[1]) < 2, `hp ${p(g, 0).hp},${p(g, 1).hp} x ${p(g, 0).x.toFixed(0)},${p(g, 1).x.toFixed(0)} vs ${sx.map(Math.round)}`);
  // normal matches are unaffected
  const gn = boot(); gn.startMatch({ countdown: 0 });
  check('Training: a normal startMatch() sets gameMode back to "versus"', gn.opt('gameMode') === 'versus', `gameMode=${gn.opt('gameMode')}`);
}


// ---------- 30b. Training fixes (VERIFIED at 8a70aba / 9df61d1) ----------
// Item 1: in training, any P1 hit that is not a normal attack (throw, slide, ledge attack) threw a TypeError in applyHit
// (atkData(attacker) with attackType null), which stops the rAF loop: the game freezes.
{
  const run = (name, f) => { try { return f(); } catch (e) { return { err: e.message }; } };
  const throwT = run('throw', () => { const g = bootTraining('stand'); const a = p(g, 0), b = p(g, 1); b.x = a.x + 30; a.facing = 1;
    g.keys.KeyZ = true; steps(g, 10); g.keys.KeyZ = false; g.keys.ArrowRight = true; steps(g, 40); g.keys.ArrowRight = false;
    return { hp: b.hp, type: g.opt('training').lastMove && g.opt('training').lastMove.type }; });
  check('Item 1: training forward throw does not crash; lastMove.type = "fthrow"', !throwT.err && throwT.hp > 0 && throwT.type === 'fthrow', JSON.stringify(throwT));
  const slideT = run('slide', () => { const g = bootTraining('stand'); const a = p(g, 0), b = p(g, 1); a.facing = 1; b.x = a.x + 140;
    tap(g, 'ArrowRight'); steps(g, 2); g.keys.ArrowRight = true; steps(g, 10); g.keys.ArrowDown = true; steps(g, 20); g.keys.ArrowRight = g.keys.ArrowDown = false;
    return { hp: b.hp, type: g.opt('training').lastMove && g.opt('training').lastMove.type }; });
  check('Item 1: training slide hit does not crash; lastMove.type = "slide"', !slideT.err && slideT.hp > 0 && slideT.type === 'slide', JSON.stringify(slideT));
  const ledgeT = run('ledge', () => { const g = bootTraining('stand'); const a = p(g, 0), b = p(g, 1); const st = g.platforms()[0];
    a.x = st.x - 5; a.y = st.y + 20; a.vy = 0; a.onGround = false; a.facing = 1; steps(g, 40); const led = !!a.ledge;
    b.x = st.x + 40; b.y = st.y - 40; tap(g, 'KeyJ'); steps(g, 40);
    return { led, hp: b.hp, type: g.opt('training').lastMove && g.opt('training').lastMove.type }; });
  check('Item 1: training ledge attack does not crash; lastMove.type = "ledgeattack"', !ledgeT.err && ledgeT.led && ledgeT.hp > 0 && ledgeT.type === 'ledgeattack', JSON.stringify(ledgeT));
  // training fuzz: every CPU mode, 5000 random frames with rendering and occasional R
  const fz = [];
  for (const mode of ['stand', 'shield', 'jump', 'attack', 'cpu']) {
    const r = run(mode, () => { const g = bootTraining(mode); const K = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ'];
      for (let i = 0; i < 5000; i++) { for (const k of K) g.keys[k] = Math.random() < 0.15; if (Math.random() < 0.002) { g.key('KeyR'); g.key('KeyR', false); }
        g.update(); if (i % 10 === 0) g.render();
        for (const q of g.players) if (![q.x, q.y, q.vx, q.vy, q.hp].every(Number.isFinite)) return { err: 'NaN at ' + i }; }
      return { stocks: p(g, 0).stocks + p(g, 1).stocks, state: g.state() }; });
    if (r.err || r.stocks !== 2 * (tryVal(() => g0.opt('START_STOCKS')) || 3) || r.state !== 'playing') fz.push(mode + ': ' + JSON.stringify(r));
  }
  check('Item 1: training fuzz, 5 CPU modes x 5000 random frames + render + R: no throw, no NaN, no stock lost (START_STOCKS each), still playing', fz.length === 0, fz.length ? fz.join(' | ') : 'all 5 clean');
}
// Item 2: combo = true combos only; R and the pause-menu reset clear grabs/actions; reset + CPU buttons only in training; Restart keeps the mode.
{
  let g = bootTraining('stand'); let a = p(g, 0), b = p(g, 1);
  const hit = () => { a.facing = 1; g.startAttack(a, 'jab'); for (let i = 0; i < 40 && a.attackFrame; i++) { if (!a.hitThisMove) { b.x = a.x + 30; b.y = a.y; b.kbVx = b.kbVy = 0; b.vx = b.vy = 0; } g.update(); } };
  hit(); const hs = b.hitstun; let w = 0; while (b.hitstun > 0 && w < 100) { g.update(); w++; } steps(g, 5); hit();
  const tr = g.opt('training');
  check('Item 2: jab, wait until hitstun ends + 5 frames, jab again = combo 1 (not a combo)', tr.combo === 1, `jab hitstun ${hs}, gap ${w + 5} frames after it, combo=${tr.combo}`);
  g = bootTraining('stand'); a = p(g, 0); b = p(g, 1); b.x = a.x + 30; a.facing = 1;
  g.keys.KeyZ = true; steps(g, 10); g.keys.KeyZ = false; const grabbed = !!a.grabInfo;
  g.key('KeyR'); g.key('KeyR', false); steps(g, 30);
  const st = { grabbed, grabInfo: !!a.grabInfo, a: a.action && a.action.type, b: b.action && b.action.type, ax: Math.round(a.x), bx: Math.round(b.x) };
  check('Item 2: R during a grab ends the grab (no hold/grabbed action, players 200+ apart)', grabbed && !st.grabInfo && !st.a && !st.b && st.bx - st.ax > 200, JSON.stringify(st));
  g = bootTraining('stand'); a = p(g, 0); const sx = a.x; g.startAction(a, 'roll', { dir: 1 }); g.update(); g.key('KeyR'); g.key('KeyR', false); steps(g, 30);
  check('Item 2: R mid-roll stops the roll (x within 2 of spawn 30 frames later)', !a.action && Math.abs(a.x - sx) < 2, `dx=${(a.x - sx).toFixed(1)} action=${a.action && a.action.type}`);
  const gv = boot();
  g = bootTraining('stand');
  const vis = { versusCpu: gv.hidden('p-cpumode'), versusReset: gv.hidden('p-reset'), trainCpu: g.hidden('p-cpumode'), trainReset: g.hidden('p-reset') };
  check('Item 2: pause-menu "p-cpumode" and "p-reset" are hidden in versus, shown in training', vis.versusCpu && vis.versusReset && !vis.trainCpu && !vis.trainReset, JSON.stringify(vis));
  a = p(g, 0); a.hp = 70; p(g, 1).hp = 40; a.x += 150; g.togglePause(); tryVal(() => g.tapBtn('p-reset'));
  check('Item 2: pause-menu Reset (touch/pad path) zeroes both %, puts P1 back at spawn and resumes', a.hp === 0 && p(g, 1).hp === 0 && Math.abs(a.x - sx) < 2 && g.state() === 'playing', `hp ${a.hp},${p(g, 1).hp} dx=${(a.x - sx).toFixed(1)} state=${g.state()}`);
  g.togglePause(); tryVal(() => g.tapBtn('p-restart'));
  check('Item 2: pause-menu Restart in training stays in training', g.opt('gameMode') === 'training', `gameMode=${g.opt('gameMode')}`);
  g = bootTraining('shield'); b = p(g, 1); let both = 0; for (let i = 0; i < 900; i++) { g.update(); if (b.action && b.shielding) both++; }
  check('Item 2: Shield CPU never has shielding = true during an action (dizzy, shield stun roll...)', both === 0, `${both} frames shielding during an action`);
}


// ---------- 31. C-stick out of shield (VERIFIED e42015e) ----------
// Melee: with the shield held on the ground, C-stick sideways = roll that way, C-stick down = spot dodge,
// C-stick up = nothing. Never a smash out of shield.
{
  const oos = (cx, cy, setup) => {
    const g = bootPad(); ground(g); const a = p(g, 0); if (setup) setup(g, a);
    g.btn(6, true); g.update(); g.update(); g.update();
    const shieldUp = a.shielding === true;
    g.pad.axes[2] = cx; g.pad.axes[3] = cy; g.update(); g.update();
    const r = { shieldUp, act: a.action && a.action.type, dir: a.action && a.action.dir, atk: a.attackFrame > 0 ? a.attackType : null };
    g.pad.axes[2] = 0; g.pad.axes[3] = 0; g.btn(6, false); return r;
  };
  let r = oos(1, 0);
  check('C-stick right while shielding = roll right (no smash)', r.shieldUp && r.act === 'roll' && r.dir === 1 && !r.atk, JSON.stringify(r));
  r = oos(-1, 0);
  check('C-stick left while shielding = roll left (no smash)', r.shieldUp && r.act === 'roll' && r.dir === -1 && !r.atk, JSON.stringify(r));
  r = oos(0, 1);
  check('C-stick down while shielding = spot dodge (no dsmash)', r.shieldUp && r.act === 'spotdodge' && !r.atk, JSON.stringify(r));
  r = oos(0, -1);
  check('C-stick up while shielding = no attack, no action', r.shieldUp && !r.act && !r.atk, JSON.stringify(r));
  // Holding the C-stick after the roll must not roll again (one action per flick, same re-arm rule as smashes).
  const g = bootPad(); ground(g); const a = p(g, 0); g.btn(6, true); steps(g, 3);
  let rolls = 0, prev = null;
  for (let i = 0; i < 90; i++) { g.pad.axes[2] = 1; g.update(); const t = a.action && a.action.type; if (t === 'roll' && prev !== 'roll') rolls++; prev = t; }
  g.pad.axes[2] = 0; g.btn(6, false);
  check('Held C-stick + held shield for 90 frames = exactly 1 roll', rolls === 1, `${rolls} rolls`);
  // Without the shield the C-stick still smashes.
  const g2 = bootPad(); ground(g2); const b = p(g2, 0); g2.pad.axes[2] = 1; g2.update(); g2.update();
  check('C-stick right without shield still starts fsmash', b.attackType === 'fsmash' && b.attackFrame > 0, `type=${b.attackType}`);
}


// ---------- 31. Real fighting moves (owner request 2026-12-04): guard, jab, haymaker, crouch, leg sweep, slide ----------
{
  const handLocal = (g, a, near = true) => g.armJoints(near ? a.arm.nS : a.arm.fS, near ? a.arm.nE : a.arm.fE);
  const headWorldY = (g, a) => { const bp = g.opt('bodyPose')(a); return a.y + a.leg.drop + bp.headY; };
  // guard
  let g = boot(); ground(g); steps(g, 30); let a = p(g, 0);
  const hn = handLocal(g, a, true), hf = handLocal(g, a, false);
  check('Idle: both fists up in guard (in front of and at/above the shoulder)', hn.hx > 4 && hf.hx > 4 && hn.hy < 3 && hf.hy < 3, `near ${hn.hx.toFixed(1)},${hn.hy.toFixed(1)} far ${hf.hx.toFixed(1)},${hf.hy.toFixed(1)}`);
  g.keys.ArrowRight = true; steps(g, 4); g.keys.ArrowRight = false; g.keys.ArrowRight = true; steps(g, 3);
  const hw = handLocal(g, a, true); g.keys.ArrowRight = false;
  check('Walking keeps the guard up', hw.hy < 6 && hw.hx > 2, `near ${hw.hx.toFixed(1)},${hw.hy.toFixed(1)} vx=${a.vx.toFixed(1)}`);
  // jab: straight lead punch, rear hand stays in guard
  g = boot(); ground(g); steps(g, 20); a = p(g, 0); a.facing = 1;
  tap(g, 'KeyJ'); g.update(); steps(g, 2);
  const jf = handLocal(g, a, false);
  check('Light A = jab; the rear hand stays in guard during it', a.attackType === 'jab' && jf.hx > 2 && jf.hy < 4, `type=${a.attackType} rear ${jf.hx.toFixed(1)},${jf.hy.toFixed(1)}`);
  // haymaker at head height
  g = boot(); ground(g); a = p(g, 0); a.facing = 1; g.startAttack(a, 'fsmash');
  const fs = g.attacks.fsmash; let hy = null;
  for (let i = 0; i < fs.startup + fs.active; i++) { g.update(); if (a.attackFrame > fs.startup && a.attackFrame <= fs.startup + fs.active) hy = g.handWorld(a).y - a.y; }
  check('Haymaker (heavy A) lands at head height (hand 30-60 above the hip)', hy !== null && hy < -30 && hy > -60, `hand y ${hy && hy.toFixed(1)} rel. hip (head centre -50)`);
  // crouch
  g = boot(); ground(g); a = p(g, 0); const standHead = headWorldY(g, a);
  g.keys.ArrowDown = true; steps(g, 10);
  const crouchHead = headWorldY(g, a);
  check('Holding down = crouch: head drops at least 22 units', crouchHead - standHead >= 22, `head ${standHead.toFixed(0)} -> ${crouchHead.toFixed(0)}`);
  check('Crouched head top is below the haymaker fist', hy !== null && (crouchHead - a.y) - (a.s.head) > hy, `head top ${((crouchHead - a.y) - a.s.head).toFixed(1)} vs fist ${hy && hy.toFixed(1)}`);
  g.keys.ArrowDown = false;
  // haymaker vs crouch / standing; jab + sweep still hit a crouch
  // review 34e4c68: the victim is the human P1 crouching by key (ArrowDown), the attacker the idle CPU slot. Writing the CPU
  // slot's input from the test stops working once cpuThink builds that slot's input before the physics (M1-CPU-01b1a2).
  const dmgVs = (type, crouch, dx = 45) => {
    const gg = boot(); ground(gg); const at = p(gg, 1), v = p(gg, 0); at.facing = -1; v.hp = 0;
    gg.keys.ArrowDown = !!crouch; if (crouch) steps(gg, 6);
    gg.startAttack(at, type);
    for (let i = 0; i < 40; i++) { v.x = at.x - dx; v.y = at.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; v.attackFrame = 0;
      gg.update(); if (v.hp > 0) break; }
    gg.keys.ArrowDown = false; return v.hp;
  };
  check('Haymaker hits a standing opponent', dmgVs('fsmash', false) > 0, dmgVs('fsmash', false));
  check('Haymaker whiffs over a crouching opponent', dmgVs('fsmash', true) === 0, dmgVs('fsmash', true));
  check('Jab and leg sweep still hit a crouching opponent', dmgVs('jab', true) > 0 && dmgVs('dtilt', true, 35) > 0, `jab ${dmgVs('jab', true)} sweep ${dmgVs('dtilt', true, 35)}`);
  // leg sweep
  g = boot(); ground(g); a = p(g, 0); a.facing = 1;
  g.keys.ArrowDown = true; steps(g, 3); tap(g, 'KeyJ'); g.update();
  const dt = g.attacks.dtilt; const xs = []; let onFloor = true;
  for (let i = 0; i < dt.startup + dt.active + 1; i++) {
    g.update();
    if (a.attackFrame > dt.startup && a.attackFrame <= dt.startup + dt.active + 1) { const ft = g.feetWorld(a)[0]; xs.push(ft.x - a.x); if (Math.abs(ft.y - (a.y + 40)) > 3) onFloor = false; }
  }
  g.keys.ArrowDown = false;
  check('Down + A on the ground = leg sweep (dtilt)', a.attackType === 'dtilt', `type=${a.attackType}`);
  check('Leg sweep: the near foot sweeps forward along the floor to 30+ units', xs.length > 1 && xs[xs.length - 1] > xs[0] + 10 && Math.max(...xs) >= 30 && onFloor, `foot x ${xs.map(v => v.toFixed(0)).join(' -> ')} onFloor=${onFloor}`);
  // slide
  g = boot(); ground(g); a = p(g, 0); a.facing = 1;
  tap(g, 'ArrowRight'); steps(g, 2); g.keys.ArrowRight = true; steps(g, 12);
  const x0 = a.x; g.keys.ArrowDown = true; g.update();
  const slid = a.action && a.action.type;
  let low = true; for (let i = 0; i < 18; i++) { g.update(); if (!g.opt('isLowProfile')(a)) low = false; }
  g.keys.ArrowRight = false; g.keys.ArrowDown = false; steps(g, 15);
  check('Down while running at full speed = slide', slid === 'slide', `action=${slid}`);
  check('Slide travels 60+ units, stays low, and ends (player can act again)', a.x - x0 > 60 && low && !a.action, `dx=${(a.x - x0).toFixed(0)} low=${low} action=${a.action && a.action.type}`);
  g = boot(); ground(g); a = p(g, 0); g.keys.ArrowRight = true; steps(g, 6); g.keys.ArrowDown = true; g.update();
  check('Down while walking does not slide', !(a.action && a.action.type === 'slide'), `action=${a.action && a.action.type}`);
  g.keys.ArrowRight = false; g.keys.ArrowDown = false;
  { // haymaker whiffs over a sliding opponent
    const gg = boot(); ground(gg); const at = p(gg, 0), v = p(gg, 1); at.facing = 1; v.hp = 0;
    gg.startAction(v, 'slide', { slide: true }); gg.startAttack(at, 'fsmash');
    for (let i = 0; i < 14; i++) { v.x = at.x + 45; v.y = at.y; v.vx = 0; v.kbVx = 0; v.kbVy = 0; gg.update(); }
    check('Haymaker whiffs over a sliding opponent', v.hp === 0, `hp=${v.hp}`);
  }
  // body lean follows facing
  g = boot(); ground(g); a = p(g, 0); a.facing = -1; g.startAttack(a, 'jab'); g.update();
  const tl = g.opt('bodyPose')(a).tilt;
  check('Attack lean follows facing (jab facing left leans left)', tl < 0, `tilt=${tl}`);
}

// ---------- 29c. Part B extras (VERIFIED at ac1f6c5) ----------
{
  const AHx = boot().opt('activeHitboxes');
  if (typeof AHx === 'function') {
    // hitTest is driven by the hitbox data: with the jab's hitboxes removed, a point-blank jab misses
    const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = 0;
    const saved = g.attacks.jab.hitboxes; g.attacks.jab.hitboxes = [];
    g.startAttack(a, 'jab'); for (let i = 0; i < 10; i++) { v.x = a.x + 30; v.y = a.y; v.vx = 0; v.kbVx = 0; v.kbVy = 0; g.update(); }
    const hpEmpty = v.hp; g.attacks.jab.hitboxes = saved;
    check('Part B: hitTest uses attacks[t].hitboxes (jab with no hitboxes misses point-blank)', hpEmpty === 0, `hp=${hpEmpty}`);
    // the fist hitbox follows the hand: ftilt's first circle is within 30 of handWorld on every active frame
    const g2 = boot(); ground(g2); const a2 = p(g2, 0); a2.facing = 1; p(g2, 1).x = a2.x + 400;
    g2.startAttack(a2, 'ftilt'); let worst = 0, n = 0;
    for (let i = 0; i < 20 && a2.attackFrame; i++) { g2.update(); const hb = AHx(a2); if (hb.length) { const h = g2.handWorld(a2); worst = Math.max(worst, Math.hypot(hb[0].x - h.x, hb[0].y - h.y)); n++; } }
    // AHx is bound to the first boot; call g2's own copy
    const AH2 = g2.opt('activeHitboxes'); worst = 0; n = 0;
    const g3 = boot(); ground(g3); const a3 = p(g3, 0); a3.facing = 1; p(g3, 1).x = a3.x + 400; const AH3 = g3.opt('activeHitboxes');
    g3.startAttack(a3, 'ftilt');
    for (let i = 0; i < 20 && a3.attackFrame; i++) { g3.update(); const hb = AH3(a3); if (hb.length) { const h = g3.handWorld(a3); worst = Math.max(worst, Math.hypot(hb[0].x - h.x, hb[0].y - h.y)); n++; } }
    check('Part B: ftilt hitbox follows the fist (within 30 of handWorld on every active frame)', n >= 2 && worst <= 30, `${n} active frames, max dist ${worst.toFixed(1)}`);
    // facing: ftilt facing left puts its hitbox left of the body
    const g4 = boot(); ground(g4); const a4 = p(g4, 0); a4.facing = -1; p(g4, 1).x = a4.x + 400; const AH4 = g4.opt('activeHitboxes');
    g4.startAttack(a4, 'ftilt'); let left = null; for (let i = 0; i < 20 && a4.attackFrame && left === null; i++) { g4.update(); const hb = AH4(a4); if (hb.length) left = hb[0].x < a4.x - 20; }
    check('Part B: hitboxes mirror with facing (ftilt facing left is 20+ left of the body)', left === true, `left=${left}`);
    // render with the overlay on during an active frame does not throw
    const g5 = boot(); ground(g5); g5.key('KeyH'); g5.key('KeyH', false); g5.startAttack(p(g5, 0), 'dsmash'); let ok = true;
    for (let i = 0; i < 12; i++) { g5.update(); try { g5.render(); } catch (e) { ok = e.message; } }
    check('Part B: render with debugHitboxes on during dsmash active frames does not throw', ok === true, `${ok}`);
  } else check('Part B: activeHitboxes exists (hitTest uses attacks[t].hitboxes; hitboxes follow the fist; mirror with facing; overlay draws them)', false, 'activeHitboxes undefined');
}

// ---------- 30c. Training reset from the air (VERIFIED at 600ed7b) ----------
{
  const g = bootTraining('stand'); const a = p(g, 0);
  a.y -= 200; a.onGround = false; steps(g, 3);
  g.key('KeyR'); g.key('KeyR', false);
  const og = a.onGround;
  g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; steps(g, 2);
  check('Training: R while airborne leaves P1 grounded, and an A press on the next frame starts a jab', og === true && a.attackType === 'jab', `onGround after R=${og} attackType=${a.attackType}`);
}

// ---------- 33. Local 2-player versus (VERIFIED at 1909408) ----------
// Interface: settings.players (1 | 2, default 1, title button "m-players"), isTwoP() = versus && players === 2.
// 2P keys: P1 = WASD + J/K(X)/L(ShiftLeft)/Z; P2 = arrows + Numpad1/Comma (A), Numpad2/Period (B), Numpad3/Slash/ShiftRight (shield), Numpad0/Semicolon (grab).
// 2P pads: first connected pad = P1, second = P2. The CPU never drives P2 in 2P.
function boot2P(navigator) {
  const g = boot(1280, 720, navigator ? { navigator } : {});
  g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, blood: true, players: 2 } });
  g.setCpu(true);   // even with the CPU switched on, P2 must stay human
  steps(g, 30); return g;
}
{
  const g0 = boot();
  check('2P: settings.players defaults to 1', g0.settings.players === 1, `players=${g0.settings.players}`);
  const t0 = g0.el('m-players').textContent; g0.tapBtn('m-players'); const v1 = g0.settings.players, t1 = g0.el('m-players').textContent; g0.tapBtn('m-players');
  check('2P: title button m-players toggles 1 -> 2 -> 1 and its label changes', v1 === 2 && g0.settings.players === 1 && t0 !== t1 && t1.length > 0, `${v1}/${g0.settings.players} "${t0}" -> "${t1}"`);
  g0.settings.players = 1;
  let g = boot2P(); let a = p(g, 0), b = p(g, 1); let ax = a.x, bx = b.x;
  g.keys.ArrowLeft = true; steps(g, 30); g.keys.ArrowLeft = false;
  check('2P: arrows move P2, not P1', bx - b.x > 40 && Math.abs(a.x - ax) < 1, `P2 dx=${(b.x - bx).toFixed(0)} P1 dx=${(a.x - ax).toFixed(1)}`);
  g = boot2P(); a = p(g, 0); b = p(g, 1); ax = a.x; bx = b.x; g.keys.KeyD = true; steps(g, 20); g.keys.KeyD = false;
  check('2P: KeyD moves P1, not P2', a.x - ax > 40 && Math.abs(b.x - bx) < 1, `P1 dx=${(a.x - ax).toFixed(0)} P2 dx=${(b.x - bx).toFixed(1)}`);
  // A is a tap (light) on release, so press 1 frame, release, then look 2 frames later
  g = boot2P(); a = p(g, 0); b = p(g, 1); g.keys.Comma = true; g.update(); g.keys.Comma = false; steps(g, 2); const bt = b.attackType, at = a.attackType;
  check('2P: Comma = P2 A button (P2 jabs, P1 does not)', bt === 'jab' && !at, `P2=${bt} P1=${at}`);
  g = boot2P(); a = p(g, 0); b = p(g, 1); g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; steps(g, 2);
  check('2P: KeyJ = P1 A button only', a.attackType === 'jab' && !b.attackType, `P1=${a.attackType} P2=${b.attackType}`);
  g = boot2P(); a = p(g, 0); b = p(g, 1); bx = b.x; let atk = 0, sh = 0;
  for (let i = 0; i < 600; i++) { g.update(); if (b.attackFrame) atk++; if (b.shielding) sh++; }
  check('2P: with no P2 input for 600 frames (CPU switched on), P2 never moves, attacks or shields', Math.abs(b.x - bx) < 2 && atk === 0 && sh === 0, `dx=${(b.x - bx).toFixed(1)} attackFrames=${atk} shieldFrames=${sh}`);
  // 1P regressions
  g = boot(); ground(g); a = p(g, 0); ax = a.x; g.keys.ArrowRight = true; steps(g, 30); g.keys.ArrowRight = false;
  check('1P: arrows still move P1', a.x - ax > 40, `dx=${(a.x - ax).toFixed(0)}`);
  g = boot(); ground(g); b = p(g, 1); g.keys.Comma = true; g.update(); g.keys.Comma = false; steps(g, 2);
  check('1P: P2 keys (Comma) do nothing', !b.attackType && !p(g, 0).attackType, `P1=${p(g, 0).attackType} P2=${b.attackType}`);
  // training ignores players = 2: the CPU still drives P2
  g = boot(); g.startMatch({ mode: 'training', countdown: 0, settings: { players: 2 } }); g.setCpu(true); g.opt("training.cpuMode = 'attack'");
  let jabs = 0; for (let i = 0; i < 200; i++) { g.update(); if (p(g, 1).attackType === 'jab') jabs++; }
  check('2P setting is ignored in training (Attack CPU mode still jabs)', jabs > 0 && g.opt('isTwoP') && g.opt('isTwoP')() === false, `jab frames=${jabs}`);
  // two pads
  const pads = [mkPad(), mkPad()]; pads[1].index = 1;
  g = boot2P({ maxTouchPoints: 0, getGamepads: () => [pads[0], pads[1], null, null] }); a = p(g, 0); b = p(g, 1); ax = a.x; bx = b.x;
  pads[1].axes[0] = -1; steps(g, 30); pads[1].axes[0] = 0;
  check('2P pads: second pad left stick moves P2 only', bx - b.x > 40 && Math.abs(a.x - ax) < 1, `P2 dx=${(b.x - bx).toFixed(0)} P1 dx=${(a.x - ax).toFixed(1)}`);
  g = boot2P({ maxTouchPoints: 0, getGamepads: () => [pads[0], pads[1], null, null] }); a = p(g, 0); b = p(g, 1);
  pads[1].buttons[0] = { pressed: true, value: 1 }; g.update(); pads[1].buttons[0] = { pressed: false, value: 0 }; steps(g, 2);
  check('2P pads: second pad button 0 = P2 A', b.attackType === 'jab' && !a.attackType, `P2=${b.attackType} P1=${a.attackType}`);
  g = boot2P({ maxTouchPoints: 0, getGamepads: () => [pads[0], pads[1], null, null] }); a = p(g, 0); b = p(g, 1);
  ax = a.x; bx = b.x; pads[0].axes[0] = 1; steps(g, 20); pads[0].axes[0] = 0;
  check('2P pads: first pad moves P1 only', a.x - ax > 40 && Math.abs(b.x - bx) < 1, `P1 dx=${(a.x - ax).toFixed(0)} P2 dx=${(b.x - bx).toFixed(1)}`);
  // game over text
  g = boot2P(); p(g, 0).stocks = 1; p(g, 0).y = 5000; steps(g, 200);
  check('2P: P1 losing all stocks shows "P2 WINS!"', g.state() === 'gameOver' && /P2 WINS/.test(g.el('over-title').textContent), `state=${g.state()} title="${g.el('over-title').textContent}"`);
  // fuzz: both players on random keys, with rendering
  g = boot2P(); const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Comma', 'Period', 'Slash', 'Semicolon'];
  let err = null, nan = 0;
  for (let i = 0; i < 3000 && !err; i++) {
    if (i % 5 === 0) K.forEach(k => { g.keys[k] = Math.random() < 0.2; });
    try { g.update(); if (i % 10 === 0) g.render(); } catch (e) { err = e.message; }
    if (g.players.some(q => !Number.isFinite(q.x) || !Number.isFinite(q.y) || !Number.isFinite(q.hp))) nan++;
    if (g.state() === 'gameOver') g.startMatch({ countdown: 0 });
  }
  check('2P fuzz: 3000 random frames on both keyboards + render: no throw, no NaN', !err && nan === 0, `err=${err} nanFrames=${nan}`);
}

// ---------- 34. Close-range hits (VERIFIED at eb57b71) ----------
// Players walk through each other, so a target standing inside the attacker (0-24 units) is common.
// Before ac1f6c5 every forward move hit from 4 units; after it ftilt missed 4-24, fair/nspecial/sspecial/dashatk 4-12, bair 4-16.
function pointBlankHp(type, dx, air) {
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = 0;
  if (air) { a.y -= 150; }
  const y0 = a.y; g.startAttack(a, type);
  for (let i = 0; i < 40 && v.hp === 0; i++) { a.y = y0; a.vy = 0; if (air) a.onGround = false; v.x = a.x + dx; v.y = y0; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; v.attackFrame = 0; g.update(); }
  return v.hp;
}
{
  const fwd = ['ftilt', 'fsmash', 'nspecial', 'sspecial', 'dashatk', 'fair'], misses = [];
  for (const t of fwd) for (const dx of [0, 8, 16, 24]) if (!(pointBlankHp(t, dx, t === 'fair') > 0)) misses.push(t + '@' + dx);
  for (const dx of [0, 8, 16, 24]) if (!(pointBlankHp('bair', -dx, true) > 0)) misses.push('bair@-' + dx);
  check('Close range: ftilt/fsmash/nspecial/sspecial/dashatk/fair hit a target 0/8/16/24 units in front, bair 0-24 behind', misses.length === 0, misses.length ? 'missed: ' + misses.join(',') : 'all hit');
  const g = boot(); const extra = ['ftilt', 'fsmash', 'nspecial', 'sspecial', 'dashatk', 'fair', 'bair'].filter(t => (g.attacks[t].hitboxes || []).length < 2);
  check('Close range: the 7 forward moves keep their fist circle first and add an inner body circle', extra.length === 0, extra.length ? 'single circle: ' + extra.join(',') : 'all have 2+');
}

// ---------- 35. 2-player follow-ups: P2 tech roll, Start on the second pad (VERIFIED at a1aa565) ----------
{
  const tech = (pid, shieldKey, dirKey) => {
    const g = boot2P(); const v = p(g, pid);
    v.y -= 60; v.onGround = false; v.tumble = true; v.hitstun = 40; v.vy = 4; const x0 = v.x; steps(g, 2);
    g.keys[shieldKey] = true; g.keys[dirKey] = true; g.update(); g.keys[shieldKey] = false;
    let act = null; for (let i = 0; i < 40 && !act; i++) { g.update(); if (v.action) act = v.action.type; }
    g.keys[dirKey] = false; steps(g, 40); return { act, dx: v.x - x0 };
  };
  const r2 = tech(1, 'Slash', 'ArrowLeft'), r1 = tech(0, 'KeyL', 'KeyD');
  check('2P: P2 shield + left before landing in tumble = tech roll left (40+ units)', r2.act === 'techroll' && r2.dx < -40, `${r2.act} dx=${r2.dx.toFixed(0)}`);
  check('2P: P1 shield + right before landing in tumble = tech roll right', r1.act === 'techroll' && r1.dx > 40, `${r1.act} dx=${r1.dx.toFixed(0)}`);
  const pads = [mkPad(), mkPad()]; pads[1].index = 1;
  const g = boot2P({ maxTouchPoints: 0, getGamepads: () => [pads[0], pads[1], null, null] });
  const poll = g.opt('pollPadButtons');
  pads[1].buttons[9] = { pressed: true, value: 1 }; poll(); const s1 = g.state();
  pads[1].buttons[9] = { pressed: false, value: 0 }; poll(); pads[1].buttons[9] = { pressed: true, value: 1 }; poll(); const s2 = g.state();
  pads[1].buttons[9] = { pressed: false, value: 0 }; poll();
  check('2P: Start on the second pad pauses and resumes', s1 === 'paused' && s2 === 'playing', `${s1} -> ${s2}`);
  pads[0].buttons[9] = { pressed: true, value: 1 }; poll(); const s3 = g.state(); pads[0].buttons[9] = { pressed: false, value: 0 }; poll();
  check('Start on the first pad still pauses', s3 === 'paused', s3);
}

// ---------- 36. Point-blank gaps + nair front reach (VERIFIED at 9afb0cf) ----------
// Measured at 600ed7b: jab misses dx 0-4, utilt misses dx 0, dsmash misses dx -4..4 (a dsmash on a target standing inside you whiffs),
// nair front reach 44 (60 before ac1f6c5).
{
  const gaps = [];
  for (const dx of [0, 4]) if (!(pointBlankHp('jab', dx, false) > 0)) gaps.push('jab@' + dx);
  for (const dx of [0, 4]) if (!(pointBlankHp('utilt', dx, false) > 0)) gaps.push('utilt@' + dx);
  for (const dx of [-8, -4, 0, 4, 8]) if (!(pointBlankHp('dsmash', dx, false) > 0)) gaps.push('dsmash@' + dx);
  check('jab and utilt hit a target at dx 0 and 4, dsmash at dx -8..8', gaps.length === 0, gaps.length ? 'missed: ' + gaps.join(',') : 'all hit');
  let front = -1; for (let dx = 0; dx <= 100; dx += 4) if (pointBlankHp('nair', dx, true) > 0) front = dx;
  let back = 1; for (let dx = 0; dx >= -100; dx -= 4) if (pointBlankHp('nair', dx, true) > 0) back = dx;
  check('nair front reach >= 56, back reach stays 40-60', front >= 56 && back <= -40 && back >= -60, `front=${front} back=${back}`);
  let jabMax = 0; for (let dx = 40; dx <= 120; dx += 4) if (pointBlankHp('jab', dx, false) > 0) jabMax = dx;
  check('Jab max reach stays 64-80 (GDD reach target)', jabMax >= 64 && jabMax <= 80, `jab max=${jabMax}`);
}

// ---------- 37. Final Destination stage (VERIFIED at 0bb904e) ----------
// Interface: STAGES = { battlefield, fd } (each { name }), settings.stage (default 'battlefield'), title button "m-stage",
// startMatch applies settings.stage; getPlatforms() returns the current stage's platforms (fd = one main platform 860+ wide).
function bootStage(stage, extra = {}) {
  const g = boot(); g.startMatch({ countdown: 0, settings: Object.assign({ p1: 'stick', p2: 'stick', level: 1, blood: true, stage }, extra) }); g.setCpu(false); steps(g, 30); return g;
}
{
  const g0 = boot();
  check('FD: settings.stage defaults to battlefield; STAGES has battlefield and fd', g0.settings.stage === 'battlefield' && !!tryVal(() => g0.opt('STAGES').fd), `stage=${g0.settings.stage}`);
  const t0 = g0.el('m-stage').textContent; g0.tapBtn('m-stage'); const v1 = g0.settings.stage, t1 = g0.el('m-stage').textContent; for (let i = 1; i < g0.opt('STAGE_KEYS').length; i++) g0.tapBtn('m-stage');   // spec run c188536: cycles every STAGE_KEYS entry (M2-STG-03a / 04a add stages)
  check('FD: m-stage cycles battlefield -> fd -> (every other STAGE_KEYS entry) -> battlefield and its label changes', v1 === 'fd' && g0.settings.stage === 'battlefield' && t1.length > 0 && t0 !== t1, `${v1}/${g0.settings.stage} "${t0}" -> "${t1}"`);
  let g = bootStage('fd'); const pl = g.platforms();
  check('FD: fd = one main platform, 860+ wide, centred', pl.length === 1 && pl[0].main && pl[0].w >= 860 && Math.abs(pl[0].x + pl[0].w / 2 - g.WORLD_W / 2) < 2, pl.map(q => `${q.x.toFixed(0)}+${q.w.toFixed(0)}`).join(' '));
  const ok = p(g, 0).onGround && p(g, 1).onGround && p(g, 0).x < p(g, 1).x;
  g.fire('resize'); const afterResize = g.platforms().length;
  check('FD: fd: both players spawn grounded, and a window resize keeps the fd layout', ok && afterResize === 1, `grounded=${ok} platforms after resize=${afterResize}`);
  const bf = bootStage('battlefield').platforms();
  check('Battlefield keeps 4 platforms (main 720 wide)', bf.length === 4 && bf[0].w === 720, `${bf.length} platforms, main w=${bf[0] && bf[0].w}`);
  // ledge on the fd edges
  g = bootStage('fd'); const main = g.platforms()[0]; const a = p(g, 0);
  a.x = main.x + main.w + 10; a.y = main.y - 10; a.vy = 2; a.vx = 0; a.onGround = false; a.action = null; g.update();
  check('FD: fd right ledge can be grabbed', a.ledge === true, `ledge=${a.ledge}`);
  // CPU recovers on fd: P2 placed 150 out and 80 below the edge, 10 trials
  let back = 0;
  for (let t = 0; t < 10; t++) {
    g = bootStage('fd', { level: 2 }); g.setCpu(true); const m2 = g.platforms()[0], b = p(g, 1);
    b.x = m2.x + m2.w + 150; b.y = m2.y + 80; b.vx = 0; b.vy = 0; b.onGround = false; b.jumps = 1; const st = b.stocks;
    steps(g, 300); if (b.stocks === st) back++;
  }
  check('FD: Hard CPU recovers on fd from 150 out / 80 below at least 7/10 times', back >= 7, `${back}/10`);
  // fuzz on fd
  g = bootStage('fd'); g.setCpu(true); const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ']; let err = null, nan = 0;
  for (let i = 0; i < 3000 && !err; i++) {
    if (i % 5 === 0) K.forEach(k => { g.keys[k] = Math.random() < 0.2; });
    try { g.update(); if (i % 10 === 0) g.render(); } catch (e) { err = e.message; }
    if (g.players.some(q => !Number.isFinite(q.x) || !Number.isFinite(q.y) || !Number.isFinite(q.hp))) nan++;
    if (g.state() === 'gameOver') g.startMatch({ countdown: 0 });
  }
  check('FD: fd fuzz 3000 random frames vs CPU + render: no throw, no NaN, still fd after restarts', !err && nan === 0 && g.platforms().length === 1, `err=${err} nan=${nan} platforms=${g.platforms().length}`);
}

// ---------- 38. Melee ledge rules: hang limit, slow getups at 100%+ (VERIFIED at 526436b) ----------
{
  let { g, a } = onLedge(); steps(g, 290);
  const still = a.ledge; steps(g, 15);
  const dropped = !a.ledge && !a.onGround, nl = a.noLedgeT;
  check('Ledge rules: idle on the ledge: still hanging at ~290 frames, auto-drop by 305, no regrab for 25+ frames', still === true && dropped && nl >= 25, `at290=${still} dropped=${dropped} noLedgeT=${nl}`);
  const getupDur = hp => { const r = onLedge(); r.a.hp = hp; steps(r.g, 8); r.g.keys.ArrowRight = true; r.g.update(); r.g.keys.ArrowRight = false;
    const d = r.a.action && r.a.action.type === 'ledgegetup' ? r.a.action.dur : null; steps(r.g, 70); return { d, done: r.a.onGround && !r.a.action && r.a.x > r.main.x + 20 }; };
  const lo = getupDur(50), hi = getupDur(120);
  check('Ledge rules: ledge getup lasts 30 frames below 100%, 50 at 120% (or the M0-LEDGE-02a Melee 34 / 59), and both end standing on stage', ((lo.d === 30 && hi.d === 50) || (lo.d === 34 && hi.d === 59)) && lo.done && hi.done, `dur ${lo.d}/${hi.d} done ${lo.done}/${hi.done}`);
  // slow ledge attack still hits at 120%
  ({ g, a } = onLedge()); const main = g.platforms()[0]; const v = p(g, 1); a.hp = 120; steps(g, 8); v.hp = 0;
  tap(g, 'KeyJ'); for (let i = 0; i < 70; i++) { v.x = main.x + 50; v.y = main.y - 40; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; g.update(); }
  check('Ledge rules: ledge attack at 120% still hits a target 50 in (8 damage)', v.hp === 8, `dmg=${v.hp}`);
}

// ---------- 39. Slow ledge attack: the kick is drawn on the hit frames (VERIFIED at 3edb8fd) ----------
// Measured at 526436b: at 120% the hit lands on action frame 43 but the kick pose / trail ("swinging") run on frames 22-29.
function ledgeAttackTiming(hp) {
  const { g, a } = onLedge(); const main = g.platforms()[0]; const v = p(g, 1); a.hp = hp; steps(g, 8); v.hp = 0;
  tap(g, 'KeyJ'); let hitT = null; const swing = [];
  for (let i = 0; i < 70; i++) {
    v.x = main.x + 50; v.y = main.y - 40; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0;
    const t = a.action && a.action.type === 'ledgeattack' ? a.action.t : null, h = v.hp, tl = a.trail.length; g.update();
    if (v.hp > h) hitT = t;
    if (t !== null && a.trail.length > tl) swing.push(t);
  }
  return { hitT, s0: swing.length ? swing[0] : null, s1: swing.length ? swing[swing.length - 1] : null };
}
{
  const lo = ledgeAttackTiming(50), hi = ledgeAttackTiming(120);
  const inside = r => r.hitT !== null && r.s0 !== null && r.hitT >= r.s0 && r.hitT <= r.s1;
  check('Ledge attack: ledge attack at 50% and 120%: the hit frame is inside the swing (trail) frames', inside(lo) && inside(hi), `50%: hit ${lo.hitT} swing ${lo.s0}-${lo.s1}; 120%: hit ${hi.hitT} swing ${hi.s0}-${hi.s1}`);
  check('Ledge attack: at 120% the swing starts on frame 40+ (no kick during the slow climb), at 50% unchanged (frame 21-22)', hi.s0 >= 40 && lo.s0 >= 20 && lo.s0 <= 22, `120%: ${hi.s0}, 50%: ${lo.s0}`);
}

// ---------- 40. Unique moves per fighter (VERIFIED at cfbf5e4) ----------
// Interface: FIGHTERS[key].moves = { <attack type>: { field overrides } }, merged into attacks[type] by atkData(p) before heavy/charge/power.
function fighterHit(fighter, type, dx = 40) {
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, blood: false } }); g.setCpu(false); steps(g, 30);
  const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = 0; const y0 = a.y; g.startAttack(a, type); let frame = null;
  for (let i = 1; i <= 50 && frame === null; i++) { v.x = a.x + dx; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; v.attackFrame = 0; v.action = null; g.update(); if (v.hp > 0) frame = i; }
  return { dmg: v.hp, frame };
}
function upBHeight(fighter) {
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, blood: false } }); g.setCpu(false); steps(g, 30);
  const a = p(g, 0); p(g, 1).x = a.x + 600; const y0 = a.y; g.startAttack(a, 'uspecial'); let minY = a.y;
  for (let i = 0; i < 80; i++) { g.update(); minY = Math.min(minY, a.y); }
  return y0 - minY;
}
{
  const S = t => fighterHit('stick', t), B = t => fighterHit('brick', t), Z = t => fighterHit('zip', t);
  const st = { ss: S('sspecial'), fs: S('fsmash'), us: S('usmash'), ns: S('nspecial'), ds: S('dspecial', 30) };
  { const A = g0.attacks; check('Unique moves: Stick uses the base table: sspecial / fsmash / usmash / nspecial damage = attacks table', st.ss.dmg === A.sspecial.dmg && st.fs.dmg === A.fsmash.dmg && st.us.dmg === A.usmash.dmg && st.ns.dmg === A.nspecial.dmg, `${st.ss.dmg}/${st.fs.dmg}/${st.us.dmg}/${st.ns.dmg}`); }
  const bss = B('sspecial'), bfs = B('fsmash'), bds = fighterHit('brick', 'dspecial', 30);
  check('Unique moves: Brick side-B: 17 damage (15 x 1.12), first hit 3+ frames later than Stick\'s', bss.dmg === 17 && bss.frame >= st.ss.frame + 3, `dmg ${bss.dmg} frame ${bss.frame} vs stick ${st.ss.frame}`);
  { const want = Math.round(g0.FIGHTERS.brick.moves.fsmash.dmg * g0.FIGHTERS.brick.power); check(`Unique moves: Brick fsmash: ${want} damage (override x 1.12), first hit 3+ frames later than Stick's`, bfs.dmg === want && bfs.frame >= st.fs.frame + 3, `dmg ${bfs.dmg} frame ${bfs.frame} vs stick ${st.fs.frame}`); }
  check('Unique moves: Brick down-B on the ground: 15 damage (13 x 1.12)', bds.dmg === 15, `dmg ${bds.dmg} (stick ${st.ds.dmg})`);
  const zns = Z('nspecial'), zus = Z('usmash');
  check('Unique moves: Zip neutral-B: 5 damage (6 x 0.9), first hit 3+ frames earlier than Stick\'s', zns.dmg === 5 && zns.frame <= st.ns.frame - 3, `dmg ${zns.dmg} frame ${zns.frame} vs stick ${st.ns.frame}`);
  { const want = Math.round(g0.FIGHTERS.zip.moves.usmash.dmg * g0.FIGHTERS.zip.power); check(`Unique moves: Zip usmash: ${want} damage (override x 0.9), first hit 2+ frames earlier than Stick's`, zus.dmg === want && zus.frame <= st.us.frame - 2, `dmg ${zus.dmg} frame ${zus.frame} vs stick ${st.us.frame}`); }
  const hz = upBHeight('zip'), hs = upBHeight('stick');
  check('Unique moves: Zip up-B rises 1.4x+ as high as Stick\'s', hz >= hs * 1.4, `zip ${hz.toFixed(0)} stick ${hs.toFixed(0)}`);
  // Attacker-side KO targets (GDD, measured at cfbf5e4: Brick fsmash 75%, Zip usmash 185% vs a recovering Hard CPU Stick).
  const koBy = (atkF, move) => { for (let pct = 0; pct <= 300; pct += 5) {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: atkF, p2: 'stick', level: 2, blood: false } }); g.setCpu(false); steps(g, 30);
    const a = p(g, 0), v = p(g, 1), main = g.platforms()[0]; a.x = main.x + main.w / 2; a.facing = 1; v.hp = pct; g.startAttack(a, move); let hit = false;
    for (let i = 0; i < 25; i++) { if (!hit) { v.x = a.x + 40; v.y = a.y - (move === 'usmash' ? 20 : 0); v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.action = null; } const h = v.hp; g.update(); if (v.hp > h) hit = true; }
    g.setCpu(true); const s0 = v.stocks;
    for (let i = 0; i < 600 && v.stocks === s0; i++) { a.x = main.x + 60; a.y = main.y - 1; a.vx = 0; a.vy = 0; a.hp = 0; a.attackFrame = 0; a.action = null; g.update(); }
    if (v.stocks < s0) return pct; } return Infinity; };
  const bfk = koBy('brick', 'fsmash'), zuk = koBy('zip', 'usmash');
  { const T = MELEE_KO ? { b: [50, 70], z: [85, 110] } : { b: [65, 90], z: [165, 205] };   // Melee scale: Bowser fsmash / Fox usmash analogs (M0-HIT-09c)
    check(`Brick fsmash KOs a recovering Stick at ${T.b[0]}-${T.b[1]}%; Zip usmash at ${T.z[0]}-${T.z[1]}% (${MELEE_KO ? 'Melee' : 'old'} KO scale)`, bfk >= T.b[0] && bfk <= T.b[1] && zuk >= T.z[0] && zuk <= T.z[1], `brick fsmash ${bfk}%, zip usmash ${zuk}%`); }
  let err = null, nan = 0; const F = ['stick', 'brick', 'zip'];
  for (const f1 of F) for (const f2 of F) {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f1, p2: f2, level: 2, blood: true } }); g.setCpu(true);
    for (let i = 0; i < 600 && !err; i++) { if (i % 4 === 0) ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL'].forEach(k => { g.keys[k] = Math.random() < 0.2; });
      try { g.update(); if (i % 5 === 0) g.render(); } catch (e) { err = f1 + 'v' + f2 + ': ' + e.message; }
      if (g.players.some(q => ![q.x, q.y, q.hp].every(Number.isFinite))) nan++; if (g.state() === 'gameOver') g.restartMatch(); }
  }
  check('All 9 fighter matchups: 600 random frames vs Hard CPU + render, no throw, no NaN', !err && nan === 0, `err=${err} nan=${nan}`);
}

// ---------- 41. Unique-move visuals (VERIFIED at ca00040, e8bccb3) ----------
// Pillar 3: Brick's shoulder charge, Brick's ground pound and Zip's up-B must not look like Stick's moves.
// Interface: FIGHTERS[key].moves[type] may carry lean (body tilt, degrees), arms ({ wind, strike, far } like ATTACK_ARMS), spin (turns), shockR.
function movePoseTrace(fighter, type, frames = 30) {
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, blood: false } }); g.setCpu(false); steps(g, 30);
  const a = p(g, 0); p(g, 1).x = a.x + 500; a.facing = 1; const bodyPose = g.opt('bodyPose'); g.startAttack(a, type);
  const out = []; let shockR = null, e0 = g.effects().length;
  for (let i = 0; i < frames && a.attackFrame > 0; i++) {
    g.update(); g.render();
    const h = g.handWorld(a);
    out.push({ f: a.attackFrame - 1, tilt: a.attackFrame > 0 ? bodyPose(a).tilt : null, reach: h ? (h.x - a.x) * a.facing : null });
    g.effects().slice(e0).forEach(e => { if (e.kind === 'shock') shockR = Math.max(shockR || 0, e.r); }); e0 = g.effects().length;
  }
  return { out, shockR, g };
}
{
  const act = (tr, st, ac) => tr.out.filter(o => o.f > st && o.f <= st + ac && o.tilt !== null);
  const bss = movePoseTrace('brick', 'sspecial'), sss = movePoseTrace('stick', 'sspecial');
  const bA = act(bss, 10, 5), sA = act(sss, 6, 4);
  const bMinTilt = Math.min(...bA.map(o => o.tilt)), sMaxTilt = Math.max(...sA.map(o => Math.abs(o.tilt)));
  check('Unique-move look (item 1): Brick side-B leans 25+ degrees forward on every active frame; Stick side-B stays at 10 or less', bA.length >= 4 && bMinTilt >= 25 && sMaxTilt <= 10, `brick min ${bMinTilt.toFixed(0)} over ${bA.length} frames, stick max ${sMaxTilt.toFixed(0)}`);
  const bReach = Math.max(...bA.map(o => o.reach)), sReach = Math.max(...sA.map(o => o.reach));
  check('Unique-move look (item 1): Brick side-B keeps the fists tucked: max hand reach on active frames 12+ less than Stick\'s', bReach <= sReach - 12, `brick ${bReach.toFixed(0)} stick ${sReach.toFixed(0)}`);
  const zup = movePoseTrace('zip', 'uspecial'), sup = movePoseTrace('stick', 'uspecial');
  let spin = 0; for (let i = 1; i < zup.out.length; i++) if (zup.out[i].tilt !== null && zup.out[i - 1].tilt !== null) spin += Math.abs(zup.out[i].tilt - zup.out[i - 1].tilt);
  const sTilts = sup.out.filter(o => o.tilt !== null).map(o => o.tilt);
  check('Unique-move look (item 1): Zip up-B spins the body 600+ degrees in total; Stick up-B keeps its fixed -10 lean', spin >= 600 && sTilts.every(t => t === -10), `zip ${spin.toFixed(0)} deg, stick tilts ${[...new Set(sTilts)].join(',')}`);
  const bds = movePoseTrace('brick', 'dspecial'), sds = movePoseTrace('stick', 'dspecial');
  // Air down-B: shock on landing.
  const airShock = f => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, blood: false } }); g.setCpu(false); steps(g, 30);
    const a = p(g, 0); p(g, 1).x = a.x + 500; a.y -= 150; a.onGround = false; a.vy = 0; g.startAttack(a, 'dspecial'); let r = null, e0 = g.effects().length;
    for (let i = 0; i < 60; i++) { g.update(); g.effects().slice(e0).forEach(e => { if (e.kind === 'shock') r = Math.max(r || 0, e.r); }); e0 = g.effects().length; } return r; };
  const bAir = airShock('brick'), sAir = airShock('stick');
  check('Unique-move look (item 1): Brick down-B shockwave radius 110+ on the ground and on landing; Stick\'s stays 70', bds.shockR >= 110 && bAir >= 110 && sds.shockR === 70 && sAir === 70, `brick ground ${bds.shockR} air ${bAir}, stick ${sds.shockR}/${sAir}`);
  let err = null;
  for (const f of ['brick', 'zip']) for (const t of ['sspecial', 'uspecial', 'dspecial', 'fsmash', 'usmash', 'nspecial']) for (const hv of [false, true]) {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, blood: false } }); g.setCpu(false); steps(g, 30);
    try { g.startAttack(p(g, 0), t, hv); for (let i = 0; i < 60; i++) { g.update(); g.render(); } } catch (e) { err = f + ' ' + t + ': ' + e.message; }
    if (![p(g, 0).x, p(g, 0).y].every(Number.isFinite)) err = err || f + ' ' + t + ' NaN';
  }
  check('Unique-move look (item 1): every Brick/Zip special and smash, light and heavy, runs 60 frames + render with no throw or NaN', !err, `err=${err}`);
}

// ---------- 42. Gamepad menu navigation (VERIFIED at ca00040, c93fdb8) ----------
// Stick / D-pad up-down moves a highlight (class 'sel') over the visible buttons of the title, pause and game-over screens;
// A (button 0) presses it, B (button 1) resumes from pause. pollPadButtons() runs once per animation frame in the game.
const MENU_IDS = ['m-p1', 'm-players', 'm-p2', 'm-lvl', 'm-stage', 'm-blood', 'm-sound', 'm-music', 'm-flash', 'm-shake', 'm-pad', 'm-controls', 'm-start', 'm-training', 'p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-oos', 'p-rec', 'p-menu', 'o-rematch', 'o-menu', 'c-set', 'c-attack', 'c-special', 'c-jump', 'c-grab', 'c-reset', 'c-back'];   // spec run 048518d: + the pad-bindable Controls rows (M1-INP-02e)
{
  const g = bootPad(); const poll = () => tryVal(() => g.opt('pollPadButtons')()) , sel = () => MENU_IDS.filter(id => g.el(id).classList.contains('sel'));
  const press = (i, n = 1) => { for (let k = 0; k < n; k++) { g.btn(i, true); poll(); g.btn(i, false); poll(); } };
  const stick = (y, n = 1) => { for (let k = 0; k < n; k++) { g.pad.axes[1] = y; poll(); g.pad.axes[1] = 0; poll(); } };
  tryVal(() => g.opt('openMenu')()); poll();
  const s0 = sel().join(',');
  stick(1, 2); const s1 = sel().join(',');
  press(13); const s2 = sel().join(',');
  press(12); const s3 = sel().join(',');
  g.pad.axes[1] = 1; for (let i = 0; i < 30; i++) poll(); g.pad.axes[1] = 0; poll(); const s4 = sel().join(',');
  check('Pad menus: title menu: highlight starts on m-p1, stick down x2 -> m-p2, D-pad down -> m-lvl, D-pad up -> m-p2, holding down 30 polls moves one step', s0 === 'm-p1' && s1 === 'm-p2' && s2 === 'm-lvl' && s3 === 'm-p2' && s4 === 'm-lvl', `${s0} / ${s1} / ${s2} / ${s3} / ${s4}`);
  stick(-1, 4); const w = sel().join(',');
  check('Pad menus: up from the first item wraps to the last (m-training)', w === 'm-training', w);
  stick(1, 1); stick(1, 4); const st0 = g.settings.stage; press(0); const st1 = g.settings.stage;
  check('Pad menus: A on the highlighted Stage button cycles the stage and stays on the title screen', sel().join(',') === 'm-stage' && st0 !== st1 && g.state() === 'menu', `${sel()} ${st0} -> ${st1} state ${g.state()}`);
  const MI = g.opt('MENU_ITEMS').menu; stick(1, MI.indexOf('m-start') - MI.indexOf('m-stage')); const onStart = sel().join(','); press(0);   // works with or without the m-pad row
  check('Pad menus: A on FIGHT! starts the match; no button keeps the highlight while playing', onStart === 'm-start' && g.state() === 'playing' && sel().length === 0, `on ${onStart}, state ${g.state()}, sel [${sel()}]`);
  tryVal(() => g.opt('countdown = 0')); steps(g, 30); press(9); const ps = sel().join(','); stick(1); const ps1 = sel().join(','); stick(1); const ps2 = sel().join(',');
  check('Pad menus: Start pauses with p-resume highlighted; down skips the hidden training buttons (p-restart, then p-menu)', ps === 'p-resume' && ps1 === 'p-restart' && ps2 === 'p-menu', `${ps} / ${ps1} / ${ps2}`);
  stick(-1, 2); const a = p(g, 0), beforeA = g.state(); g.btn(0, true); poll(); const afterA = g.state(); let atk = null;
  for (let i = 0; i < 30; i++) { if (i === 12) g.btn(0, false); g.update(); poll(); if (a.attackFrame > 0) atk = a.attackType; }
  check('Pad menus: A on Resume resumes, and that A press (held 12 frames) does not start an attack in game', beforeA === 'paused' && afterA === 'playing' && atk === null, `state ${beforeA} -> ${afterA}, attack ${atk}`);
  {
    const b = bootPad(); ground(b); const bp = () => tryVal(() => b.opt('pollPadButtons')()), q = p(b, 0);
    b.btn(9, true); bp(); b.btn(9, false); bp(); const beforeB = b.state(), y0 = q.y; b.btn(1, true); bp(); const afterB = b.state(); let minY = q.y;
    for (let i = 0; i < 20; i++) { if (i === 10) b.btn(1, false); b.update(); bp(); minY = Math.min(minY, q.y); }
    check('Pad menus: B in the pause menu resumes, and that B press (held 10 frames) does not jump', beforeB === 'paused' && afterB === 'playing' && y0 - minY < 2, `state ${beforeB} -> ${afterB}, rise ${(y0 - minY).toFixed(1)}`);
  }
  tryVal(() => g.opt("matchState = 'gameOver'")); poll(); const go = sel().join(','); press(0);
  check('Pad menus: game over: o-rematch highlighted, A starts a new match', go === 'o-rematch' && g.state() === 'playing', `${go} -> ${g.state()}`);
  tryVal(() => g.opt("matchState = 'gameOver'")); g.btn(0, true); poll(); poll(); const held = g.state(); g.btn(0, false); poll(); press(0);
  check('Pad menus: an A already held when a menu opens does not press anything until released and pressed again', held === 'gameOver' && g.state() === 'playing', `held: ${held}, after a new press: ${g.state()}`);
  const t = bootPad(); tryVal(() => t.opt('startMatch')({ mode: 'training', countdown: 0 })); const tp = () => tryVal(() => t.opt('pollPadButtons')());
  t.btn(9, true); tp(); t.btn(9, false); tp(); for (let k = 0; k < 2; k++) { t.pad.axes[1] = 1; tp(); t.pad.axes[1] = 0; tp(); }
  const tsel = MENU_IDS.filter(id => t.el(id).classList.contains('sel')).join(',');
  check('Pad menus: in training the pause menu reaches the training buttons (down x2 -> p-cpumode)', tsel === 'p-cpumode', tsel);
  let err = null, bad = 0; const f = bootPad();
  for (let i = 0; i < 4000 && !err; i++) {
    if (i % 3 === 0) { [0, 1, 9, 12, 13].forEach(b => f.btn(b, Math.random() < 0.15)); f.pad.axes[1] = Math.random() < 0.2 ? (Math.random() < 0.5 ? -1 : 1) : 0; }
    try { f.opt('pollPadButtons')(); } catch (e) { err = e.message + ' @' + i; }
    const n = MENU_IDS.filter(id => f.el(id).classList.contains('sel')).length;   // checked right after the poll (a KO in update() shows it next poll)
    if ((f.state() === 'playing' && n !== 0) || (f.state() !== 'playing' && n !== 1)) bad++;
    try { if (f.state() === 'playing') f.update(); if (i % 4 === 0) f.render(); } catch (e) { err = e.message + ' @' + i; }
  }
  check('Pad menus: pad menu fuzz, 4000 polls of random A/B/Start/D-pad/stick: no throw, exactly one highlight on menus and none in play', !err && bad === 0, `err=${err} bad=${bad}`);
}

// ---------- 43. A hit cancels the victim's move state (VERIFIED at ca00040) ----------
{
  const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1;
  v.x = a.x + 40; v.facing = -1; g.startAttack(v, 'fsmash', true, 1.3); g.update();
  const before = `${v.attackType}/${v.heavy}/${v.chargeMult}`;
  g.startAttack(a, 'jab'); let hit = false;
  for (let i = 0; i < 10 && !hit; i++) { v.x = a.x + 40; v.y = a.y; const h = v.hp; g.update(); if (v.hp > h) hit = true; }
  check('Hit clears move state: a victim hit during its own heavy charged fsmash startup has attackType null, heavy false, chargeMult 1', hit && v.attackType === null && v.heavy === false && v.chargeMult === 1, `before ${before}, after ${v.attackType}/${v.heavy}/${v.chargeMult}, hit ${hit}`);
  let stale = 0, err = null;
  for (const lv of [0, 2]) {
    const r = boot(); r.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'brick', level: lv, blood: false } }); r.setCpu(true);
    for (let i = 0; i < 5000 && !err; i++) { if (i % 4 === 0) ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL'].forEach(k => { r.keys[k] = Math.random() < 0.2; });
      try { r.update(); } catch (e) { err = e.message; }
      r.players.forEach(q => { if (q.hitstun > 0 && q.attackFrame === 0 && q.attackType) stale++; }); if (r.state() === 'gameOver') r.restartMatch(); }
  }
  check('Hit clears move state: random play 2 x 5000 frames: 0 frames in hitstun with a leftover attackType', stale === 0 && !err, `stale ${stale} err=${err}`);
}

// ---------- 44. Reach side effects of the unique-move look (measured at ca00040, accepted into GDD) ----------
// Hand hitboxes follow the drawn arm (handWorld), so a pose change moves the hitbox. Lock the reach so later look changes can't drift it silently.
function pinnedReach(fighter, type) {
  let r = 0;
  for (let dx = 0; dx <= 160; dx += 2) {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, blood: false } }); g.setCpu(false); steps(g, 30);
    const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = 0; g.startAttack(a, type);
    for (let i = 0; i < 50 && a.attackFrame > 0; i++) { v.x = a.x + dx; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.action = null; v.attackFrame = 0; v.shielding = false; g.update(); if (v.hp > 0) { r = dx; break; } }
  }
  return r;
}
{
  const bss = pinnedReach('brick', 'sspecial'), zus = pinnedReach('zip', 'uspecial'), sss = pinnedReach('stick', 'sspecial');
  check('Reach lock: Brick side-B 50-62 (tucked fists, was 68 before e8bccb3), Zip up-B 66-80 (spinning hand, was 46), Stick side-B 68', bss >= 50 && bss <= 62 && zus >= 66 && zus <= 80 && sss === 68, `brick sspecial ${bss}, zip uspecial ${zus}, stick sspecial ${sss}`);
}

// ---------- 45. Hidden menu buttons are really hidden in a browser (VERIFIED at 77256fd, fab7e3a) ----------
// The harness models classList only, so it can't see CSS. Measured in Chromium at ca00040: a versus pause menu shows 'CPU: cpu' and
// 'Reset positions' because the only display:none rule is '.overlay.hidden, #pausebtn.hidden, #ui.hidden'. The pad highlight skips them.
{
  const css = ((html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(r => ({ sels: r[1].replace(/@media[^{]*$/, '').split(',').map(x => x.trim()).filter(Boolean), body: r[2] }));
  const hideSels = rules.filter(r => /display\s*:\s*none/.test(r.body)).flatMap(r => r.sels);
  // Every element the game hides with show(id, false) must be matched by a display:none selector.
  const ids = [...new Set([...m[1].matchAll(/show\('([\w-]+)'/g)].map(x => x[1]))];
  const miss = ids.filter(id => {
    const tag = (html.match(new RegExp('<(\\w+)[^>]*id="' + id + '"[^>]*>')) || [])[0] || '';
    const tn = (tag.match(/^<(\w+)/) || [])[1] || '', cls = (tag.match(/class="([^"]*)"/) || [, ''])[1].split(/\s+/).filter(c => c && c !== 'hidden');
    const before = html.slice(0, html.indexOf(tag)), inOverlay = /class="overlay[^"]*"[^>]*>(?:(?!<\/div>)[\s\S])*$/.test(before);
    const ok = new Set(['.hidden', '#' + id + '.hidden', tn + '.hidden', tn + '#' + id + '.hidden', ...cls.map(c => '.' + c + '.hidden')]);
    if (inOverlay) ['.overlay .hidden', '.overlay ' + tn + '.hidden', '#pause ' + tn + '.hidden', '#pause .hidden'].forEach(s => ok.add(s));
    return !hideSels.some(s => ok.has(s.replace(/\s+/g, ' ')));
  });
  check('Item 1: every element hidden via show(id, false) has a display:none CSS rule (p-cpumode / p-reset in a versus pause)', ids.length >= 7 && miss.length === 0, `checked ${ids.join(',')}; not hidden by CSS: [${miss.join(',')}]`);
}

// ---------- 46. Distinct looks for Brick fsmash, Zip neutral-B, Zip usmash (VERIFIED at 77256fd, 541174e) ----------
// Pillar 3. Measured at ca00040: these three use Stick's ATTACK_ARMS pose and T-table tilt (fsmash far arm 30, nspecial far arm -60, usmash tilt -18).
function armTrace(fighter, type) {
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, blood: false } }); g.setCpu(false); steps(g, 30);
  const a = p(g, 0); p(g, 1).x = a.x + 500; a.facing = 1; const armTarget = g.opt('armTarget'), bodyPose = g.opt('bodyPose');
  g.startAttack(a, type); const st = tryVal(() => g.opt('atkData')(a)) || {}; const wind = [], act = [];
  for (let i = 0; i < 40 && a.attackFrame > 0; i++) {
    g.update(); if (!a.attackFrame) break; g.render();
    const o = { arm: armTarget(a), tilt: bodyPose(a).tilt };
    if (a.attackFrame <= st.startup) wind.push(o); else if (a.attackFrame <= st.startup + st.active) act.push(o);
  }
  return { wind, act };
}
{
  const min = (L, f) => L.length ? Math.min(...L.map(f)) : NaN, max = (L, f) => L.length ? Math.max(...L.map(f)) : NaN;
  const bf = armTrace('brick', 'fsmash'), sf = armTrace('stick', 'fsmash');
  const bWindFar = min(bf.wind, o => o.arm.fS), sWindFar = max(sf.wind, o => o.arm.fS), bGap = max(bf.act, o => Math.abs(o.arm.fS - o.arm.nS)), sGap = min(sf.act, o => Math.abs(o.arm.fS - o.arm.nS));
  check('Item 2: Brick fsmash is a two-handed hammer: far arm raised 150+ on every wind-up frame (Stick 30), both arms within 20 deg on active frames (Stick 100+ apart)',
    bf.wind.length >= 5 && bf.act.length >= 2 && bWindFar >= 150 && bGap <= 20 && sWindFar <= 60 && sGap >= 80, `brick far ${bWindFar}, gap ${bGap}; stick far ${sWindFar}, gap ${sGap}`);
  const zn = armTrace('zip', 'nspecial'), sn = armTrace('stick', 'nspecial');
  const zFar = min(zn.act, o => o.arm.fS), sFar = max(sn.act, o => o.arm.fS), zT = min(zn.act, o => o.tilt), sT = max(sn.act, o => o.tilt);
  check('Item 2: Zip neutral-B is a two-palm push: far arm 60+ forward on active frames (Stick -60), lean 12+ (Stick 8)', zn.act.length >= 2 && zFar >= 60 && sFar <= 0 && zT >= 12 && sT <= 10, `zip far ${zFar} tilt ${zT}; stick far ${sFar} tilt ${sT}`);
  const zu = armTrace('zip', 'usmash'), su = armTrace('stick', 'usmash');
  const zuA = min(zu.act, o => Math.min(o.arm.nS, o.arm.fS)), suA = max(su.act, o => Math.min(o.arm.nS, o.arm.fS)), zuT = max(zu.act, o => o.tilt), suT = min(su.act, o => o.tilt);
  check('Item 2: Zip usmash: both arms 150+ (straight up) and body arched back 30+ on active frames (Stick arms 125, tilt -18)', zu.act.length >= 2 && zuA >= 150 && zuT <= -30 && suA <= 140 && suT >= -20, `zip arms ${zuA} tilt ${zuT}; stick arms ${suA} tilt ${suT}`);
  const r = { bf: pinnedReach('brick', 'fsmash'), zn: pinnedReach('zip', 'nspecial'), zu: pinnedReach('zip', 'usmash') };
  check('Item 2: the new looks keep the hitbox reach within 4 of ca00040 (Brick fsmash 82, Zip nspecial 76, Zip usmash 44)', Math.abs(r.bf - 82) <= 4 && Math.abs(r.zn - 76) <= 4 && Math.abs(r.zu - 44) <= 4, `${r.bf}/${r.zn}/${r.zu}`);
}

// ---------- 47. Gamepad layout presets (VERIFIED at 77256fd) ----------
// Title button 'm-pad' cycles settings.padLayout: 'gc' (A 0 attack, B 2 special, 1/3 jump, 5 grab) and 'modern' (A 0, special 1, jump 2/3, grab 5).
{
  const tryPad = (layout, btnIdx) => {
    const g = bootPad(); g.settings.padLayout = layout; ground(g); const a = p(g, 0), y0 = a.y; g.btn(btnIdx, true); let atk = null, minY = a.y;
    for (let i = 0; i < 4; i++) { g.update(); if (a.attackFrame > 0 && !atk) atk = a.attackType; }
    g.btn(btnIdx, false); for (let i = 0; i < 20; i++) { g.update(); minY = Math.min(minY, a.y); if (a.attackFrame > 0 && !atk) atk = a.attackType; }
    return { atk, rise: Math.round(y0 - minY) };
  };
  const gc1 = tryPad('gc', 1), gc2 = tryPad('gc', 2), md1 = tryPad('modern', 1), md2 = tryPad('modern', 2), md0 = tryPad('modern', 0);
  check('Item 3: GameCube layout: button 1 jumps, button 2 is neutral-B (unchanged)', gc1.rise > 20 && !gc1.atk && gc2.atk === 'nspecial', `b1 rise ${gc1.rise} atk ${gc1.atk}; b2 ${gc2.atk}`);
  check('Item 3: A/B-swap layout: button 1 is neutral-B, button 2 jumps, button 0 still jabs', md1.atk === 'nspecial' && md1.rise < 5 && md2.rise > 20 && !md2.atk && md0.atk === 'jab', `b1 ${md1.atk} rise ${md1.rise}; b2 rise ${md2.rise} atk ${md2.atk}; b0 ${md0.atk}`);
  const g = bootPad(); tryVal(() => g.opt('openMenu')()); const lay0 = g.settings.padLayout; g.tapBtn('m-pad'); const lay1 = g.settings.padLayout, txt1 = g.el('m-pad').textContent; g.tapBtn('m-pad');
  const items = tryVal(() => g.opt('MENU_ITEMS').menu) || [];
  check('Item 3: title button m-pad cycles gc -> modern -> gc, shows the layout name, and is a pad menu item after m-sound, right before m-start (or before m-controls, then m-start)',
    lay0 === 'gc' && lay1 === 'modern' && g.settings.padLayout === 'gc' && /swap/i.test(txt1) && items.indexOf('m-pad') > items.indexOf('m-sound') && (items.indexOf('m-start') === items.indexOf('m-pad') + 1 || (items.indexOf('m-controls') === items.indexOf('m-pad') + 1 && items.indexOf('m-start') === items.indexOf('m-pad') + 2)), `${lay0} -> ${lay1} ("${txt1}") -> ${g.settings.padLayout}; menu [${items.join(',')}]`);
  // The menu A/B stay on buttons 0/1 in either layout, and the resume lock still swallows the layout's special/jump buttons.
  const b = bootPad(); b.settings.padLayout = 'modern'; ground(b); const bp = () => tryVal(() => b.opt('pollPadButtons')()), q = p(b, 0);
  b.btn(9, true); bp(); b.btn(9, false); bp(); b.btn(1, true); bp(); const st = b.state(); let atk = null;
  for (let i = 0; i < 20; i++) { if (i === 10) b.btn(1, false); b.update(); bp(); if (q.attackFrame > 0) atk = q.attackType; }
  check('Item 3: A/B-swap layout: B in the pause menu resumes and that held B (now special) starts no attack', st === 'playing' && atk === null, `state ${st}, attack ${atk}`);
  let err = null, nan = 0; const f = bootPad(); f.settings.padLayout = 'modern'; f.setCpu(true);
  for (let i = 0; i < 3000 && !err; i++) { if (i % 3 === 0) { [0, 1, 2, 3, 5, 6].forEach(k => f.btn(k, Math.random() < 0.2)); f.pad.axes[0] = Math.random() * 2 - 1; f.pad.axes[1] = Math.random() * 2 - 1; }
    try { f.update(); if (i % 4 === 0) f.render(); } catch (e) { err = e.message; } if (f.players.some(q => ![q.x, q.y].every(Number.isFinite))) nan++; if (f.state() === 'gameOver') f.restartMatch(); }
  check('Item 3: A/B-swap layout pad fuzz, 3000 frames vs CPU + render: no throw, no NaN', !err && nan === 0, `err=${err} nan=${nan}`);
}

// ---------- 48. Menu highlight only while a pad is connected (VERIFIED at f89d095) ----------
// Chromium always has navigator.getGamepads (returns [null, null, null, null] with no pad), so at 77256fd every mouse/touch
// player sees the yellow 'sel' ring on m-p1. Measured here with getGamepads -> 4 nulls.
{
  let pads = [null, null, null, null]; const pad = mkPad();
  const g = boot(1280, 720, { navigator: { maxTouchPoints: 0, getGamepads: () => pads } });
  const poll = () => tryVal(() => g.opt('pollPadButtons')()), sel = () => MENU_IDS.filter(id => g.el(id).classList.contains('sel'));
  tryVal(() => g.opt('openMenu')()); for (let i = 0; i < 30; i++) poll(); const t0 = sel().join(',');
  g.startMatch({ countdown: 0 }); g.togglePause(); for (let i = 0; i < 30; i++) poll(); const p0 = sel().join(',');
  tryVal(() => g.opt("matchState = 'gameOver'")); for (let i = 0; i < 30; i++) poll(); const o0 = sel().join(',');
  check('Item 1: no pad connected (getGamepads returns 4 nulls): no menu button has the highlight on the title, pause or game-over screen', t0 === '' && p0 === '' && o0 === '', `title [${t0}] pause [${p0}] over [${o0}]`);
  tryVal(() => g.opt('openMenu')()); poll(); pads = [pad, null, null, null]; poll(); const t1 = sel().join(',');
  pad.axes[1] = 1; poll(); pad.axes[1] = 0; poll(); const t2 = sel().join(',');
  pads = [null, null, null, null]; poll(); const t3 = sel().join(','); pads = [pad, null, null, null]; poll(); const t4 = sel().join(',');
  check('Item 1: plugging a pad in shows the highlight on m-p1 and the stick moves it; unplugging clears it; replugging starts again at m-p1', t1 === 'm-p1' && t2 === 'm-players' && t3 === '' && t4 === 'm-p1', `${t1} / ${t2} / ${t3} / ${t4}`);
  const d = { connected: false, axes: [0, 0], buttons: mkPad().buttons }; pads = [d, null, null, null]; poll();
  check('Item 1: a pad object with connected === false counts as no pad', sel().length === 0, `[${sel()}]`);
}

// ---------- 49. Background music per stage, separate volume (VERIFIED at 891b0f8) ----------
// Fake WebAudio: records every oscillator (frequency, start time) and gain node (value, what it connects to).
function fakeAudio() {
  const rec = { now: 0, ctxs: 0, oscs: [], gains: [] }; const dest = { kind: 'dest' };
  const param = () => { const p = { value: 1, sets: [] }; p.setValueAtTime = (v, t) => { p.sets.push([v, t]); p.value = v; }; p.exponentialRampToValueAtTime = p.linearRampToValueAtTime = () => {}; return p; };
  const node = kind => { const n = { kind, outs: [], connect(x) { n.outs.push(x); return x; }, disconnect() {} }; return n; };
  class AC {
    constructor() { rec.ctxs++; this.destination = dest; this.state = 'running'; this.sampleRate = 8000; }
    get currentTime() { return rec.now; }
    resume() { return Promise.resolve(); }
    createOscillator() { const o = Object.assign(node('osc'), { frequency: param(), start(t) { o.t = t; }, stop() {} }); rec.oscs.push(o); return o; }
    createGain() { const gn = Object.assign(node('gain'), { gain: param() }); rec.gains.push(gn); return gn; }
    createBuffer(c, len) { return { getChannelData: () => new Float32Array(len) }; }
    createBufferSource() { return Object.assign(node('src'), { start() {}, stop() {} }); }
    createBiquadFilter() { return Object.assign(node('filter'), { frequency: param(), Q: param() }); }
  }
  rec.AC = AC; rec.dest = dest; AC.rec = rec;   // boot() sets rec.game, so musicOut can ask the game for its music bus (M3-AUD-04a)
  // Music notes: oscillator -> gain -> (gain that goes to the destination). SFX oscillators go osc -> gain -> destination.
  // Once one AudioContext with buses exists (M3-AUD-04a, AUDIO.buses.music exact), the music gain is the one connected to that bus.
  rec.musicOut = () => { const bus = rec.game && tryVal(() => rec.game.opt('AUDIO').buses.music);
    return bus ? rec.gains.find(gn => gn.outs.includes(bus)) : rec.gains.find(gn => gn.outs.includes(dest) && rec.gains.some(x => x.outs.includes(gn))); };
  rec.musicNotes = () => { const out = rec.musicOut(); return out ? rec.oscs.filter(o => o.outs.some(x => x.outs && x.outs.includes(out))) : []; };
  return rec;
}
function musicRun(stage, music, frames, setup) {
  const A = fakeAudio(); const g = boot(1280, 720, { window: { AudioContext: A.AC } });
  g.settings.music = music; if (setup) setup(g);
  g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, blood: false, stage } }); g.setCpu(false);
  for (let i = 0; i < frames; i++) { A.now += 1 / 60; g.update(); }
  return { g, A, notes: A.musicNotes(), out: A.musicOut() };
}
{
  const bf = musicRun('battlefield', 1, 600), fd = musicRun('fd', 1, 600);
  const fr = r => r.notes.map(o => Math.round((o.frequency.sets[0] || [0])[0]));
  const bfF = fr(bf), fdF = fr(fd), times = bf.notes.map(o => o.t);
  const mono = times.every((t, i) => !i || t >= times[i - 1] - 1e-9), ahead = Math.max(...times) - 10;
  check('Item 2: a 10 s battlefield match at Music Low schedules a looping tune: 60+ notes, 5+ distinct pitches, start times in order and at most 0.25 s ahead',
    bf.notes.length >= 60 && new Set(bfF).size >= 5 && mono && ahead <= 0.25 && bfF.every(Number.isFinite), `${bf.notes.length} notes, ${new Set(bfF).size} pitches, in order ${mono}, ahead ${ahead.toFixed(2)} s`);
  check('Item 2: Final Destination plays a different tune (first 12 pitches differ from battlefield)', fdF.length >= 12 && fdF.slice(0, 12).join() !== bfF.slice(0, 12).join(), `bf ${bfF.slice(0, 6).join(',')}... fd ${fdF.slice(0, 6).join(',')}...`);
  const hi = musicRun('battlefield', 2, 120), off = musicRun('battlefield', 0, 600), noSfx = musicRun('battlefield', 1, 600, g => { g.settings.sound = false; });
  const lo = bf.out ? bf.out.gain.value : 0, hv = hi.out ? hi.out.gain.value : 0;
  check('Item 2: music volume is its own gain: High > Low > 0, Off schedules no notes, and Sound off (SFX) still plays music',
    lo > 0 && hv > lo && off.notes.length === 0 && noSfx.notes.length >= 60, `low ${lo.toFixed(3)} high ${hv.toFixed(3)}; off ${off.notes.length} notes; sfx off ${noSfx.notes.length} notes`);
  const r = musicRun('battlefield', 1, 120), n0 = r.A.musicNotes().length; r.g.togglePause();
  for (let i = 0; i < 300; i++) { r.A.now += 1 / 60; r.g.update(); } const n1 = r.A.musicNotes().length, tResume = r.A.now; r.g.togglePause();
  for (let i = 0; i < 120; i++) { r.A.now += 1 / 60; r.g.update(); } const n2 = r.A.musicNotes().length;
  const late = r.A.musicNotes().slice(n1).filter(o => o.t < tResume).length;
  tryVal(() => r.g.opt('openMenu')()); for (let i = 0; i < 300; i++) { r.A.now += 1 / 60; r.g.update(); } const n3 = r.A.musicNotes().length;
  // (title-screen silence was dropped from this check when title music became REVIEW item 3 at 9f6074b; see section 54)
  check('Item 2: music stops while paused (0 notes in 5 s), resumes on unpause with no burst of past-due notes',
    n0 > 10 && n1 === n0 && n2 > n1 + 10 && late === 0, `start ${n0}, paused ${n1 - n0} new, resumed +${n2 - n1} (${late} past-due), title +${n3 - n2}`);
  const t = bootPad(); tryVal(() => t.opt('openMenu')()); const m0 = t.settings.music, l0 = t.el('m-music').textContent; t.tapBtn('m-music'); const m1 = t.settings.music, l1 = t.el('m-music').textContent;
  t.tapBtn('m-music'); const m2 = t.settings.music; t.tapBtn('m-music'); const m3 = t.settings.music; const MI = tryVal(() => t.opt('MENU_ITEMS').menu) || [];
  const sameRow = /<div class="row">[^\n]*id="m-sound"[^\n]*id="m-music"[^\n]*<\/div>/.test(html);
  check('Item 2: title button m-music (same row as m-sound) cycles Low -> High -> Off -> Low, label shows the level, pad menu item right after m-sound',
    m0 === 1 && m1 === 2 && m2 === 0 && m3 === 1 && /low/i.test(l0) && /high/i.test(l1) && MI.indexOf('m-music') === MI.indexOf('m-sound') + 1 && sameRow, `${m0} "${l0}" -> ${m1} "${l1}" -> ${m2} -> ${m3}; same row ${sameRow}; menu [${MI.join(',')}]`);
  const A = fakeAudio(); const f = boot(844, 390, { window: { AudioContext: A.AC } }); f.settings.music = 2; f.startMatch({ countdown: 0, settings: { p1: 'zip', p2: 'brick', level: 2, blood: true, stage: 'fd' } }); f.setCpu(true);
  let err = null;
  for (let i = 0; i < 3000 && !err; i++) { A.now += 1 / 60; if (i % 4 === 0) ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ'].forEach(k => { f.keys[k] = Math.random() < 0.2; });
    try { f.update(); if (i % 5 === 0) f.render(); } catch (e) { err = e.message; } if (f.state() === 'gameOver') f.restartMatch(); }
  const mn = A.musicNotes(), bad = mn.filter(o => !Number.isFinite(o.t) || !Number.isFinite((o.frequency.sets[0] || [NaN])[0])).length;
  check('Item 2: 3000 frames of CPU play with music High + SFX: no throw, every note time/pitch finite, one music AudioContext out at most 2 contexts total, 300+ music notes (fd 104 bpm)',
    !err && bad === 0 && A.ctxs <= 2 && mn.length >= 300, `err=${err} bad=${bad} contexts ${A.ctxs} notes ${mn.length}`);
}

// ---------- 50. Music AudioContext starts inside a user gesture (VERIFIED at 06dc296) ----------
// At 891b0f8 SFX.unlock() runs in every tap / key / touch handler, but the MUSIC context is first created by MUSIC.tick() in
// update() (rAF, outside any gesture). Chromium allows that after any earlier click (sticky activation; measured running), but
// WebKit (iOS Safari) only starts an AudioContext created or resumed inside the gesture handler. Fake AC records whether each
// context was constructed or resumed while a gesture handler was running.
function gestureAudio() {
  const A = fakeAudio(), Base = A.AC; A.gesture = false; A.list = [];
  A.AC = class extends Base { constructor() { super(); this.inGesture = A.gesture; this.resumedInGesture = false; A.list.push(this); }
    resume() { if (A.gesture) this.resumedInGesture = true; return super.resume(); } };
  A.unlocked = () => A.list.filter(c => c.inGesture || c.resumedInGesture).length;
  return A;
}
{
  const inG = (A, f) => { A.gesture = true; try { f(); } finally { A.gesture = false; } };
  const A = gestureAudio(); const g = boot(1280, 720, { window: { AudioContext: A.AC } }); tryVal(() => g.opt('openMenu')()); g.settings.music = 1;
  const before = A.list.length; inG(A, () => g.tapBtn('m-start')); const tapCtx = A.list.length - before, tapUn = A.unlocked();
  for (let i = 0; i < 600; i++) { A.now += 1 / 60; g.update(); }
  const nCtx = tryVal(() => g.opt('AUDIO')) ? 1 : 2;   // M3-AUD-04a: one shared AudioContext for SFX and music
  check('Item 1: tapping FIGHT! with Music Low creates (or resumes) the music AudioContext inside the tap: every context (2 before M3-AUD-04a, 1 after: SFX + music share it) started in the gesture, no extra context after 10 s of play',
    tapUn === nCtx && A.list.length === nCtx && A.musicNotes().length >= 60, `contexts in tap ${tapCtx}, started in gesture ${tapUn}, total ${A.list.length}, notes ${A.musicNotes().length}`);
  const B = gestureAudio(); const k = boot(1280, 720, { window: { AudioContext: B.AC } }); tryVal(() => k.opt('openMenu')()); k.settings.music = 2;
  inG(B, () => k.key('Enter')); inG(B, () => k.key('Enter', false));
  const nB = tryVal(() => k.opt('AUDIO')) ? 1 : 2;
  check('Item 1: pressing Enter on the title with Music High starts every context (2 before M3-AUD-04a, 1 after) inside the keydown', B.unlocked() === nB && B.list.length === nB && k.state() === 'playing', `started in gesture ${B.unlocked()} of ${B.list.length}, state ${k.state()}`);
  const C = gestureAudio(); const o = boot(1280, 720, { window: { AudioContext: C.AC } }); tryVal(() => o.opt('openMenu')()); o.settings.music = 0;
  inG(C, () => o.tapBtn('m-sound')); inG(C, () => o.tapBtn('m-sound')); const off = C.list.length - C.unlocked(); const n0 = C.list.length;
  inG(C, () => o.tapBtn('m-music'));
  const nC = tryVal(() => o.opt('AUDIO')) ? n0 : n0 + 1;   // M3-AUD-04a: the shared context already exists (m-sound taps)
  check('Item 1: turning Music Off -> Low on the title leaves the music context (new before M3-AUD-04a, shared after) started inside a tap', o.settings.music === 1 && C.list.length === nC && C.list.length > 0 && C.unlocked() === C.list.length, `music ${o.settings.music}, contexts ${n0} -> ${C.list.length}, started in gesture ${C.unlocked()}`);
  const T = gestureAudio(); const t = boot(844, 390, { touch: true, window: { AudioContext: T.AC } }); t.settings.music = 1;
  inG(T, () => (t.canvas._L.touchstart || []).forEach(f => f({ preventDefault: () => {} })));
  const nT = tryVal(() => t.opt('AUDIO')) ? 1 : 2;
  check('Item 1: a touch on the game canvas starts the music context too (like SFX.unlock)', T.unlocked() === nT && T.list.length === nT, `started in gesture ${T.unlocked()} of ${T.list.length}`);
}

// ---------- 51. Stage body: walls and underside (VERIFIED at 2b3e990) ----------
// At 891b0f8 the main stage is an 18-unit slab (getPlatforms h: 18): a player below the lip passes under it, and the
// "hit from below" check teleports a player rising past the lip just inside the edge to plat.y + 58 (under the slab).
{
  const setup = (stage, f = 'stick') => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, stage } }); g.setCpu(false); ground(g);
    const pl = g.platforms()[0]; p(g, 1).x = pl.x + pl.w / 2; return { g, pl, a: p(g, 0) }; };
  const place = (a, x, y, vx, vy, kbVx = 0, kbVy = 0) => Object.assign(a, { x, y, vx, vy, kbVx, kbVy, onGround: false, ledge: false, action: null, attackFrame: 0, hitstun: 30, tumble: true, helpless: false, jumps: 0, noLedgeT: 60 });
  const res = {};
  for (const stage of ['battlefield', 'fd']) {
    // launched sideways into the left and right walls, 70 below the top surface
    const L = setup(stage); place(L.a, L.pl.x - 60, L.pl.y + 70, 0, 0, 14, 0); let maxL = -1e9;
    for (let i = 0; i < 25; i++) { L.g.update(); maxL = Math.max(maxL, L.a.x); }
    const R = setup(stage); place(R.a, R.pl.x + R.pl.w + 60, R.pl.y + 70, 0, 0, -14, 0); let minR = 1e9;
    for (let i = 0; i < 25; i++) { R.g.update(); minR = Math.min(minR, R.a.x); }
    // rising from far below the middle of the stage
    const U = setup(stage); place(U.a, U.pl.x + U.pl.w / 2, U.pl.y + 300, 0, -12, 0, -22); let minTop = 1e9;
    for (let i = 0; i < 15; i++) { U.g.update(); minTop = Math.min(minTop, U.a.y - 30); }   // 15 frames: before the fall reaches the blast zone
    res[stage] = { wl: maxL - L.pl.x, wr: R.pl.x + R.pl.w - minR, top: minTop - U.pl.y, depth: U.pl.depth };
  }
  const ok = r => r.wl <= -9 && r.wl >= -12 && r.wr <= -9 && r.wr >= -12 && r.top >= 125;
  check('Item 2: the main stage has a solid body 130 deep on both stages: a player launched into either side 70 below the top stops at the wall (x within 9-12 outside the edge), one rising from below stops under the body (top of body >= 125 below the surface)',
    ok(res.battlefield) && ok(res.fd) && res.battlefield.depth === 130 && res.fd.depth === 130, JSON.stringify(res));
  // rising past the lip right next to the wall, holding toward the stage (rewritten 2026-12-05 by the owner session, M0-HIT-09b:
  // the old version (vy -11) only landed because of a wall bug; its jump never reaches the top surface).
  const lip = {}, lipShort = {};
  const bodyInside = (a, pl) => a.x > pl.x - 10 + 0.5 && a.x < pl.x + pl.w + 10 - 0.5 && a.y + 40 > pl.y + pl.h + 14 && a.y - 30 < pl.y + pl.depth;
  for (const stage of ['battlefield', 'fd']) {
    const S = setup(stage); place(S.a, S.pl.x - 12, S.pl.y + 70, 3, -15); S.a.hitstun = 0; S.a.tumble = false; S.g.keys.KeyD = true; let landed = false;
    const st0 = S.a.stocks; for (let i = 0; i < 40 && !landed; i++) { S.g.update(); landed = S.a.stocks === st0 && S.a.onGround && Math.abs(S.a.y + 40 - S.pl.y) < 1; }
    S.g.keys.KeyD = false; lip[stage] = landed ? 'landed' : 'at y ' + Math.round(S.a.y - S.pl.y);
    const T = setup(stage); place(T.a, T.pl.x - 12, T.pl.y + 70, 3, -11); T.a.hitstun = 0; T.a.tumble = false; T.g.keys.KeyD = true; let inside = -1;
    for (let i = 0; i < 40; i++) { T.g.update(); if (inside < 0 && bodyInside(T.a, T.pl)) inside = i; }
    T.g.keys.KeyD = false; lipShort[stage] = inside < 0 ? 'never inside the body' : 'inside the body on frame ' + inside;
  }
  check('Item 2 (M0-HIT-09b rewrite): a jump that clears the lip (x edge - 12, 70 below, vy -15) while holding toward the stage lands on the top surface within 40 frames',
    lip.battlefield === 'landed' && lip.fd === 'landed', JSON.stringify(lip));
  // A drift into the stage wall must never pass into the body, at any drift speed (09b: the wall test rebuilt the previous x from a
  // friction-decayed vx, so a slow drift slipped 0.6 units into the wall and was snapped on top).
  const sweep = {};
  for (const stage of ['battlefield', 'fd']) for (const vx of [1, 2, 3, 4, 5, 6]) {
    const W = setup(stage); place(W.a, W.pl.x - 40, W.pl.y + 70, vx, -8); W.a.hitstun = 0; W.a.tumble = false; W.g.keys.KeyD = true; let deepest = -1e9, wasInside = false;
    for (let i = 0; i < 30; i++) { W.g.update(); deepest = Math.max(deepest, W.a.x - (W.pl.x - 10)); if (bodyInside(W.a, W.pl)) wasInside = true; }
    W.g.keys.KeyD = false; sweep[stage + ':' + vx] = wasInside ? 'in by ' + deepest.toFixed(2) : 'ok';
  }
  check('M0-HIT-09b: a player drifting into either stage wall below the lip (vx 1-6, holding toward the stage) never enters the stage body, and a jump that doesn\'t reach the lip (vy -11) never ends inside it',
    Object.values(sweep).every(x => x === 'ok') && Object.values(lipShort).every(x => x === 'never inside the body'), JSON.stringify({ sweep, lipShort }));
  // Hard CPU recovery from a grid of spots below the lip (2 stages x 3 fighters x 3 distances x 3 depths x 0/1 jumps)
  let rec = 0, tot = 0;
  for (const stage of ['battlefield', 'fd']) for (const f of ['stick', 'brick', 'zip']) for (const d of [20, 50, 90]) for (const dy of [40, 80, 120]) for (const j of [0, 1]) {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: f, level: 2, stage } }); g.setCpu(true); ground(g);
    const pl = g.platforms()[0], a = p(g, 0), v = p(g, 1); a.x = pl.x + pl.w - 60;
    Object.assign(v, { x: pl.x - d, y: pl.y + dy, vx: 0, vy: 2, kbVx: 0, kbVy: 0, jumps: j, onGround: false, hitstun: 0, action: null, attackFrame: 0, helpless: false });
    const st = v.stocks; let r = false; for (let i = 0; i < 300; i++) { g.update(); if (v.stocks < st) break; if (v.onGround || v.ledge) { r = true; break; } }
    tot++; if (r) rec++;
  }
  check('Item 2: Hard CPU recovers (lands or grabs the ledge within 300 frames) from 100+ of 108 spots below the lip (891b0f8: 80; with the patch: 104)', rec >= 100, `${rec}/${tot}`);
  const rects = [], g = boot(1280, 720, { rects }); g.render(); const pl = g.platforms()[0];
  const body = rects.find(r => Math.abs(r[0] - pl.x) < 1 && Math.abs(r[2] - pl.w) < 1 && r[3] >= 100);
  check('Item 2: render() draws the stage body (a fillRect the stage width and 100+ tall at the stage x)', !!body, body ? body.map(Math.round).join(',') : 'none');
}

// ---------- 52. Wall tech (VERIFIED at 6e6a1f3) ----------
// Needs item 2's stage walls. Pressing shield within TECH_WINDOW (20) frames before a tumbling player hits a wall starts the
// 'walltech' action (18 frames, intangible 0-14): hitstun and tumble end, the player stops at the wall.
{
  const setup = stage => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage } }); g.setCpu(false); ground(g);
    const pl = g.platforms()[0]; p(g, 1).x = pl.x + pl.w / 2; return { g, pl, a: p(g, 0) }; };
  const launch = (a, x, y, kbVx) => Object.assign(a, { x, y, vx: 0, vy: 0, kbVx, kbVy: 0, onGround: false, ledge: false, action: null, attackFrame: 0, hitstun: 40, tumble: true, helpless: false, jumps: 1, noLedgeT: 60 });
  // pressAt: frame (from launch) on which shield goes down (-1 = never); contact with the wall happens on about frame 3
  const run = (stage, side, pressAt) => {
    const S = setup(stage), { g, pl, a } = S;
    launch(a, side < 0 ? pl.x - 50 : pl.x + pl.w + 50, pl.y + 70, side < 0 ? 14 : -14);
    let seen = false, invOnFirst = null, hitstunAfter = null, endT = -1, xAt = null;
    for (let i = 0; i < 60; i++) {
      g.keys.KeyL = pressAt >= 0 && i >= pressAt && i < pressAt + 2;
      g.update();
      const t = a.action && a.action.type;
      if (t === 'walltech' && !seen) { seen = true; invOnFirst = g.isIntangible(a); hitstunAfter = a.hitstun; xAt = a.x; }
      if (seen && endT < 0 && t !== 'walltech') endT = i;
    }
    g.keys.KeyL = false;
    const wall = side < 0 ? pl.x - 10 : pl.x + pl.w + 10;
    return { seen, invOnFirst, hitstunAfter, endT, dx: xAt === null ? null : Math.round(Math.abs(xAt - wall)), acts: tryVal(() => g.opt('ACTIONS').walltech) };
  };
  const res = {};
  for (const stage of ['battlefield', 'fd']) for (const side of [-1, 1]) res[stage + side] = run(stage, side, 1);
  const ok = r => r.seen && r.invOnFirst === true && r.hitstunAfter === 0 && r.dx !== null && r.dx <= 2 && r.endT > 0;
  check('Item 1: shield pressed 2 frames before a tumbling player hits either wall on both stages -> action walltech at the wall (within 2), intangible on its first frame, hitstun 0, action ends',
    Object.values(res).every(ok), JSON.stringify(res));
  const W = tryVal(() => setup('battlefield').g.opt('ACTIONS').walltech);
  check('Item 1: ACTIONS.walltech is { dur: 18, inv: [0, 14] }', !!W && W.dur === 18 && W.inv && W.inv[0] === 0 && W.inv[1] === 14, JSON.stringify(W));
  const no = run('battlefield', -1, -1), late = run('battlefield', -1, 3 - 30);   // never pressed; pressed 30 frames before contact (outside the 20-frame window)
  const earlyS = setup('battlefield'); earlyS.g.keys.KeyL = true; earlyS.g.update(); earlyS.g.keys.KeyL = false;
  for (let i = 0; i < 29; i++) earlyS.g.update();   // window opened 30 frames ago
  launch(earlyS.a, earlyS.pl.x - 50, earlyS.pl.y + 70, 14); let earlySeen = false;
  for (let i = 0; i < 30; i++) { earlyS.g.update(); if (earlyS.a.action && earlyS.a.action.type === 'walltech') earlySeen = true; }
  check('Item 1: no wall tech without a shield press, or with a press 30 frames before contact (TECH_WINDOW 20): the player stays in hitstun at the wall',
    !no.seen && !earlySeen, `no press: ${no.seen}, press 30 f early: ${earlySeen}`);
}

// ---------- 53. Wall jump (VERIFIED at e0854d9) ----------
// Airborne, within 4 of a stage wall (in the wall band), pressing jump kicks off the wall: vy = s.dj, vx = 7 away from the stage,
// does NOT use up the double jump, once per airtime (reset on landing and ledge grab). Not in hitstun, helpless or an action.
{
  const setup = (stage, f = 'stick') => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, stage } }); g.setCpu(false); ground(g);
    const pl = g.platforms()[0]; p(g, 1).x = pl.x + pl.w / 2; return { g, pl, a: p(g, 0) }; };
  const hang = (a, x, y, jumps = 0) => Object.assign(a, { x, y, vx: 0, vy: 1, kbVx: 0, kbVy: 0, onGround: false, ledge: false, action: null, attackFrame: 0, hitstun: 0, tumble: false, helpless: false, jumps, noLedgeT: 60, fastFalling: false });
  // press jump (KeyW) on frame 2 for 1 frame, measure 20 frames
  const kick = (g, a) => { const x0 = a.x, y0 = a.y; let minY = y0, xs = [];
    for (let i = 0; i < 20; i++) { g.keys.KeyW = i === 2; g.update(); minY = Math.min(minY, a.y); xs.push(a.x); } g.keys.KeyW = false;
    return { rise: Math.round(y0 - minY), dx: Math.round(xs[xs.length - 1] - x0), jumps: a.jumps }; };
  const res = {};
  const canWJ = f => tryVal(() => g0.FIGHTERS[f].wallJump) !== false;   // owner decision 22: wall jump per fighter (Brick can't)
  for (const stage of ['battlefield', 'fd']) for (const f of ['stick', 'brick', 'zip'].filter(canWJ)) {
    const L = setup(stage, f); hang(L.a, L.pl.x - 10, L.pl.y + 70); const l = kick(L.g, L.a);
    const R = setup(stage, f); hang(R.a, R.pl.x + R.pl.w + 10, R.pl.y + 70); const r = kick(R.g, R.a);
    res[stage + ':' + f] = { l, r };
  }
  const ok = v => v.l.rise >= 40 && v.l.dx <= -25 && v.l.jumps === 0 && v.r.rise >= 40 && v.r.dx >= 25 && v.r.jumps === 0;
  check('Item 2: airborne against either wall with no double jump left, pressing jump kicks off: rises 40+ and moves 25+ away from the stage within 20 frames, jumps stays 0 (every wall-jumping fighter, both stages)',
    Object.values(res).every(ok), JSON.stringify(res));
  { const B = setup('battlefield', 'brick'); hang(B.a, B.pl.x - 10, B.pl.y + 70); const bk = kick(B.g, B.a); const FF = g0.FIGHTERS;
    check('Wall jump per fighter (owner decision 22): FIGHTERS.stick/zip.wallJump true, brick false, and Brick against the wall pressing jump does not kick (rise < 5)',
      FF.stick.wallJump === true && FF.zip.wallJump === true && FF.brick.wallJump === false && bk.rise < 5, `flags ${FF.stick.wallJump}/${FF.zip.wallJump}/${FF.brick.wallJump}, brick ${JSON.stringify(bk)}`); }
  const F = setup('battlefield'); hang(F.a, F.pl.x - 40, F.pl.y + 70); const far = kick(F.g, F.a);
  check('Item 2: 40 units from the wall with no double jump, pressing jump does nothing (rise < 5)', far.rise < 5, JSON.stringify(far));
  const T = setup('battlefield'); hang(T.a, T.pl.x - 10, T.pl.y + 70); kick(T.g, T.a); hang(T.a, T.pl.x - 10, T.pl.y + 70); const twice = kick(T.g, T.a);
  const G = setup('battlefield'); hang(G.a, G.pl.x - 10, G.pl.y + 70); kick(G.g, G.a);
  Object.assign(G.a, { x: G.pl.x + 100, y: G.pl.y - 60, vy: 2 }); ground(G.g); hang(G.a, G.pl.x - 10, G.pl.y + 70); const afterLand = kick(G.g, G.a);
  check('Item 2: one wall jump per airtime: a second press against the wall before landing does nothing (rise < 5); after landing on the stage it works again (rise 40+)',
    twice.rise < 5 && afterLand.rise >= 40, `second ${JSON.stringify(twice)}, after landing ${JSON.stringify(afterLand)}`);
  const H = setup('battlefield'); hang(H.a, H.pl.x - 10, H.pl.y + 70); H.a.helpless = true; const hl = kick(H.g, H.a);
  const D = setup('battlefield'); hang(D.a, D.pl.x - 10, D.pl.y + 70, 1); const dj = kick(D.g, D.a);
  check('Item 2: no wall jump while helpless (rise < 5); with a double jump left the wall jump is used first and the double jump is kept (jumps 1)',
    hl.rise < 5 && dj.rise >= 40 && dj.jumps === 1 && dj.dx <= -25, `helpless ${JSON.stringify(hl)}, with dj ${JSON.stringify(dj)}`);
}

// ---------- 54. Title music, KO sting and ducking (VERIFIED at dfe769b) ----------
{
  const A = fakeAudio(); const g = boot(1280, 720, { window: { AudioContext: A.AC } }); g.settings.music = 1; tryVal(() => g.opt('openMenu')());
  for (let i = 0; i < 600; i++) { A.now += 1 / 60; g.update(); }
  const tn = A.musicNotes(), tf = tn.map(o => Math.round((o.frequency.sets[0] || [0])[0]));
  const bfLead0 = 440;   // SONGS.battlefield lead[0] = 69
  const S = tryVal(() => g.opt('SONGS').title);
  check('Item 3: the title screen (matchState menu) plays SONGS.title: 40+ notes in 10 s at Music Low, 4+ pitches, and SONGS.title.bpm is 96',
    !!S && S.bpm === 96 && tn.length >= 40 && new Set(tf).size >= 4, `notes ${tn.length}, pitches ${new Set(tf).size}, bpm ${S && S.bpm}`);
  const n0 = A.musicNotes().length; g.tapBtn('m-start'); for (let i = 0; i < 120; i++) { A.now += 1 / 60; g.update(); }
  const after = A.musicNotes().slice(n0).map(o => Math.round((o.frequency.sets[0] || [0])[0]));
  check('Item 3: FIGHT! switches from the title tune to the stage tune (battlefield lead 440 Hz is scheduled within 2 s)', g.state() === 'playing' && after.includes(bfLead0), `state ${g.state()}, first ${after.slice(0, 8).join(',')}`);
  const O = fakeAudio(); const og = boot(1280, 720, { window: { AudioContext: O.AC } }); og.settings.music = 0; tryVal(() => og.opt('openMenu')());
  for (let i = 0; i < 300; i++) { O.now += 1 / 60; og.update(); }
  check('Item 3: Music Off: the title schedules no notes', O.musicNotes().length === 0, `${O.musicNotes().length} notes`);
  // KO sting + duck
  const r = musicRun('battlefield', 1, 120), base = r.out ? r.out.gain.value : 0, k0 = r.A.musicNotes().length, tKO = r.A.now;
  Object.assign(p(r.g, 1), { x: -400, y: 300, vx: 0, vy: 0 }); r.A.now += 1 / 60; r.g.update();
  const sting = r.A.musicNotes().slice(k0).filter(o => o.t >= tKO && o.t <= tKO + 0.45).map(o => Math.round((o.frequency.sets[0] || [0])[0]));
  const want = [1047, 784, 523, 392], hasSting = want.every(f => sting.includes(f));
  const gains = []; for (let i = 0; i < 150; i++) { r.A.now += 1 / 60; r.g.update(); gains.push(r.out.gain.value); }
  const duck = gains.slice(2, 50), back = gains.slice(100);
  check('Item 3: a KO plays a 4-note sting on the music output (MIDI 84, 79, 72, 67 = 1047/784/523/392 Hz) within 0.45 s',
    hasSting, `stage lost ${p(r.g, 1).stocks < (tryVal(() => r.g.opt('START_STOCKS')) || 3)}, notes in KO window ${sting.join(',')}`);
  check('Item 3: music ducks to 40% (gain 0.35-0.45 x normal) for frames 2-50 after the KO and is back to normal by frame 100',
    base > 0 && duck.every(v => v / base >= 0.35 && v / base <= 0.45) && back.every(v => Math.abs(v - base) < 1e-9),
    `normal ${base.toFixed(4)}, during ${(Math.min(...duck) / base).toFixed(2)}-${(Math.max(...duck) / base).toFixed(2)}, after ${(back[0] / base).toFixed(2)}`);
  const q = musicRun('battlefield', 0, 60), q0 = q.A.musicNotes().length; Object.assign(p(q.g, 1), { x: -400, y: 300 }); q.g.update();
  check('Item 3: with Music Off a KO schedules no sting', q.A.musicNotes().length === 0 && q0 === 0, `${q.A.musicNotes().length} notes`);
}

// ---------- 55. CPU wall tech (REVIEW item 4 at 9f6074b: wall tech VERIFIED at e80a01b; the wall-jump half FAILED, see section 56) ----------
// Needs items 1-2. The CPU techs walls with probability cpuLv().tech (Easy 0.15, Hard 0.9), like ground techs, and wall-jumps
// when it is against a wall below the lip with no double jump left (before falling back on up-B).
{
  const setup = (level, stage, f = 'stick') => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: f, level, stage } }); g.setCpu(true); ground(g);
    const pl = g.platforms()[0]; p(g, 0).x = pl.x + pl.w - 40; return { g, pl, v: p(g, 1) }; };
  const rate = level => { let n = 0;
    for (let k = 0; k < 40; k++) {
      const { g, pl, v } = setup(level, k % 2 ? 'fd' : 'battlefield'); const side = k % 4 < 2 ? -1 : 1;
      Object.assign(v, { x: side < 0 ? pl.x - 50 : pl.x + pl.w + 50, y: pl.y + 70, vx: 0, vy: 0, kbVx: side < 0 ? 14 : -14, kbVy: 0, onGround: false, ledge: false, action: null, attackFrame: 0, hitstun: 40, tumble: true, helpless: false, jumps: 1, noLedgeT: 60 });
      let seen = false; for (let i = 0; i < 20; i++) { g.update(); if (v.action && v.action.type === 'walltech') seen = true; } if (seen) n++;
    }
    return n; };
  const hard = rate(2), easy = rate(0);
  check('Item 4: the CPU wall-techs with its level tech rate: Hard 28+/40 tumbling wall hits, Easy 14 or fewer/40', hard >= 28 && easy <= 14, `Hard ${hard}/40, Easy ${easy}/40`);
}

// ---------- 56. CPU wall jump that actually kicks (VERIFIED 0bf06a3: 12/12 kicks) ----------
// e80a01b only set p2.input.jumpPressed + p2.wallJumped: in 1-player mode controlPlayer() never runs for the CPU, so the kick
// never happened (0/12: vx stays toward the stage, then up-B). Measure the kick itself: velocity away from the stage >= 5 while
// rising, with no double jump used and not in up-B. wallJump(p) is the shared helper both the player and the CPU call.
// c1e2162 passed the old (sign-flipped) line only by overwriting the kick with `p2.vx = -p2.wallDir * 6` "for the measurement".
{
  const setup = (stage, f) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: f, level: 2, stage } }); g.setCpu(true); ground(g); return { g, pl: g.platforms()[0], v: p(g, 1) }; };
  let kicks = 0, rec = 0, upAfter = 0, tot = 0; const log = [];
  for (const stage of ['battlefield', 'fd']) for (const f of ['stick', 'brick', 'zip'].filter(f => tryVal(() => boot().FIGHTERS[f].wallJump) !== false)) for (const side of [-1, 1]) {   // owner decision 22 (this block shadows g0, so boot() here)
    const { g, pl, v } = setup(stage, f); p(g, 0).x = side < 0 ? pl.x + pl.w - 40 : pl.x + 40;
    Object.assign(v, { x: side < 0 ? pl.x - 10 : pl.x + pl.w + 10, y: pl.y + 100, vx: 0, vy: 2, kbVx: 0, kbVy: 0, wallT: 8, wallDir: side, jumps: 0, onGround: false, ledge: false, hitstun: 0, tumble: false, action: null, attackFrame: 0, helpless: false, noLedgeT: 0 });
    const st = v.stocks; let kick = -1, ok = false, up = false;
    for (let i = 0; i < 300; i++) {
      g.update(); const away = (v.vx + v.kbVx) * side;   // side -1 = left of the stage: away = moving left (fixed at e2483c7: was * -1, which counted velocity TOWARD the stage)
      if (kick < 0 && i < 60 && away >= 5 && v.vy < 0 && v.jumps === 0 && v.attackType !== 'uspecial') kick = i;
      if (kick >= 0 && v.attackType === 'uspecial') up = true;
      if (v.stocks < st) break; if (v.onGround || v.ledge) { ok = true; break; }
    }
    tot++; if (kick >= 0) kicks++; if (ok) rec++; if (up) upAfter++; log.push(`${stage[0]}${f[0]}${side < 0 ? 'L' : 'R'}:${kick >= 0 ? 'k' + kick : '-'}${ok ? '+' : 'x'}`);
  }
  const g0 = boot();
  check('Item 1: Hard CPU against a wall 100 below the lip with no double jump really kicks off it within 60 frames (velocity 5+ away from the stage while rising, jumps 0, not up-B) in all but 2 spots (10+/12 with 3 wall-jumpers, 6+/8 with 2), and still recovers in all but 2',
    kicks >= tot - 2 && rec >= tot - 2, `kicks ${kicks}/${tot}, recovered ${rec}/${tot}, up-B after the kick ${upAfter}: ${log.join(' ')}`);
  check('Item 1: wallJump is a function shared by controlPlayer and the CPU (controlPlayer calls wallJump(p); the CPU recovery calls wallJump(c), or after M1-CPU-01b3 presses jump and controlPlayer kicks)',
    typeof g0.opt('wallJump') === 'function' && /wallJump\(p\)/.test(html) && (/wallJump\((p2|c)\)/.test(html) || /inp\.jump(Pressed)? = /.test(html.slice(html.indexOf('function cpuThink'), html.indexOf('function simStep')))), `typeof ${typeof g0.opt('wallJump')}, wallJump(p) ${/wallJump\(p\)/.test(html)}, CPU call ${/wallJump\((p2|c)\)/.test(html)}`);
  // b164e49 inlined a third copy of the kick in actionInput (walltech jump); the kick must exist once, inside wallJump.
  const kickCopies = (html.match(/\.wallDir \* 7/g) || []).length;
  check('Item 1: the wall-jump kick (wallDir * 7) is written once, inside wallJump; controlPlayer, the walltech jump in actionInput and the CPU all call it',
    kickCopies === 1 && /function wallJump\([^)]*\)\s*\{[^}]*wallDir \* 7/.test(html), `${kickCopies} copies of "wallDir * 7"`);
}

// ---------- 57. Title music on page load (VERIFIED at c59eb9e) ----------
// The page load ends with `matchState = 'menu'; refreshMenu();` and never calls MUSIC.start('title'), so the first title screen
// a player sees is silent (only openMenu() from pause / game over starts the title tune).
{
  const A = fakeAudio(); const g = boot(1280, 720, { window: { AudioContext: A.AC }, noStart: true });
  const st = g.state(); for (let i = 0; i < 600; i++) { A.now += 1 / 60; g.update(); }
  const T = g.opt('SONGS') && g.opt('SONGS').title, hz = n => Math.round(440 * Math.pow(2, (n - 69) / 12));
  const allowed = new Set(T ? [...T.bass, ...T.lead].filter(n => n).map(hz) : []);
  const fr = A.musicNotes().map(o => Math.round((o.frequency.sets[0] || [0])[0]));
  check('Item 2: on page load (title screen, no openMenu call, Music Low default) the title tune plays: 40+ notes in 10 s, every pitch from SONGS.title',
    st === 'menu' && fr.length >= 40 && fr.every(f => allowed.has(f)), `state ${st}, music ${g.settings.music}, notes ${fr.length}, off-tune ${fr.filter(f => !allowed.has(f)).length}`);
  const n0 = A.musicNotes().length; g.tapBtn('m-start'); for (let i = 0; i < 120; i++) { A.now += 1 / 60; g.update(); }
  const after = A.musicNotes().slice(n0).map(o => Math.round((o.frequency.sets[0] || [0])[0]));
  check('Item 2 (guard): after FIGHT! from the page-load title the stage tune plays (battlefield lead 440 Hz within 2 s)', g.state() === 'playing' && after.includes(440), `state ${g.state()}, ${after.slice(0, 6).join(',')}`);
}

// ---------- 58. Wall bounce (VERIFIED at 5a361d8) ----------
// Melee: a tumbling player who hits a wall without teching rebounds off it at half speed (WALL_BOUNCE 0.5) instead of stopping dead.
{
  const setup = stage => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage } }); g.setCpu(false); ground(g);
    const pl = g.platforms()[0]; p(g, 1).x = pl.x + pl.w / 2; return { g, pl, a: p(g, 0) }; };
  const run = (stage, side, tumble = true, shieldAt = -1) => {
    const { g, pl, a } = setup(stage); const wall = side < 0 ? pl.x - 10 : pl.x + pl.w + 10;
    Object.assign(a, { x: side < 0 ? pl.x - 50 : pl.x + pl.w + 50, y: pl.y + 70, vx: 0, vy: 0, kbVx: side < 0 ? 14 : -14, kbVy: 0, onGround: false, ledge: false, action: null, attackFrame: 0, hitstun: 40, tumble, helpless: false, jumps: 1, noLedgeT: 60 });
    let prevKb = a.kbVx, contact = -1, kbBefore = null, kbAfter = null, hsAfter = null, dist12 = null;
    for (let i = 0; i < 40; i++) {
      g.keys.KeyL = shieldAt >= 0 && i >= shieldAt && i < shieldAt + 2;
      g.update();
      if (contact < 0 && Math.abs(a.x - wall) < 0.5) { contact = i; kbBefore = prevKb; kbAfter = a.kbVx; hsAfter = a.hitstun; }
      if (contact >= 0 && i === contact + 12) dist12 = Math.round(Math.abs(a.x - wall));
      prevKb = a.kbVx;
    }
    g.keys.KeyL = false;
    const away = side < 0 ? -1 : 1;   // direction away from the stage
    return { contact, ratio: kbBefore ? +(kbAfter / kbBefore).toFixed(2) : null, awaySign: Math.sign(kbAfter || 0) === away, hsAfter, dist12, act: a.action && a.action.type };
  };
  const res = {}; for (const stage of ['battlefield', 'fd']) for (const side of [-1, 1]) res[stage + side] = run(stage, side);
  const ok = r => r.contact >= 0 && r.awaySign && r.ratio <= -0.4 && r.ratio >= -0.6 && r.hsAfter > 0 && r.dist12 >= 25;
  check('Item 3: a tumbling player hitting either wall (both stages) without a tech rebounds: kbVx right after contact is -0.4..-0.6 x its value before, away from the stage, still in hitstun, 25+ from the wall 12 frames later',
    Object.values(res).every(ok), JSON.stringify(res));
  const nt = run('battlefield', -1, false), tech = run('battlefield', -1, true, 1);
  check('Item 3 (guard): no bounce in non-tumble hitstun (stays at the wall, <= 2 after 12 frames) or after a wall tech (<= 2)', nt.dist12 !== null && nt.dist12 <= 2 && tech.dist12 !== null && tech.dist12 <= 2,
    `non-tumble ${JSON.stringify(nt)}, tech ${JSON.stringify(tech)}`);
  const WB = tryVal(() => setup('fd').g.opt('WALL_BOUNCE'));
  check('Item 3: constant WALL_BOUNCE is 0.5', WB === 0.5, `${WB}`);
}

// ---------- 59. Wall-tech jump (VERIFIED at b164e49) ----------
// Melee wall-tech jump: pressing jump during the walltech action ends it and kicks off the wall with wallJump(p).
{
  const setup = stage => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage } }); g.setCpu(false); ground(g);
    const pl = g.platforms()[0]; p(g, 1).x = pl.x + pl.w / 2; return { g, pl, a: p(g, 0) }; };
  const run = (stage, side, jumpAt) => {
    const { g, pl, a } = setup(stage);
    Object.assign(a, { x: side < 0 ? pl.x - 50 : pl.x + pl.w + 50, y: pl.y + 70, vx: 0, vy: 0, kbVx: side < 0 ? 14 : -14, kbVy: 0, onGround: false, ledge: false, action: null, attackFrame: 0, hitstun: 40, tumble: true, helpless: false, jumps: 1, noLedgeT: 60 });
    let t0 = -1, x0 = 0, y0 = 0, minY = 1e9, xEnd = 0, actAt = null;
    for (let i = 0; i < 40; i++) {
      g.keys.KeyL = i >= 1 && i < 3; g.keys.KeyW = t0 >= 0 && i === t0 + jumpAt;
      g.update();
      if (t0 < 0 && a.action && a.action.type === 'walltech') { t0 = i; x0 = a.x; y0 = a.y; }
      if (t0 >= 0 && i <= t0 + jumpAt + 20) { minY = Math.min(minY, a.y); xEnd = a.x; }
      if (t0 >= 0 && i === t0 + jumpAt + 1) actAt = a.action && a.action.type;
    }
    g.keys.KeyW = false; g.keys.KeyL = false;
    return { teched: t0 >= 0, rise: t0 >= 0 ? Math.round(y0 - minY) : null, dx: t0 >= 0 ? Math.round(xEnd - x0) : null, actAfter: actAt, jumps: a.jumps };
  };
  const res = {}; for (const stage of ['battlefield', 'fd']) for (const side of [-1, 1]) res[stage + side] = run(stage, side, 4);
  const ok = (r, side) => r.teched && r.rise >= 40 && r.dx * side >= 25 && r.actAfter !== 'walltech' && r.jumps === 1;
  check('Wall-tech jump: jump pressed 4 frames into a walltech ends it and kicks off (rise 40+, 25+ away within 20 frames, double jump kept), both walls and stages',
    ok(res['battlefield-1'], -1) && ok(res.battlefield1, 1) && ok(res['fd-1'], -1) && ok(res.fd1, 1), JSON.stringify(res));
  const nj = run('battlefield', -1, 99);
  check('[READY] Wall-tech jump (guard): without a jump press the walltech holds the player at the wall (rise < 5)', nj.teched && nj.rise < 5, JSON.stringify(nj));
}

// ---------- 60. ROADMAP M0-HIT-01: knockback uses the percent AFTER the hit's damage (VERIFIED at 0d66a98, owner session) ----------
// Melee: KB = ((((p/10 + p*d/20) * 200/(w+100) * 1.4) + 18) * kbg/100) + bkb with p = percent after the hit is added.
{
  const g = boot(); ground(g); const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0];
  Object.assign(v, { hp: 0, y: pl.y - 300, onGround: false, vx: 0, vy: 0 });
  Object.assign(a, { x: v.x + 40, y: pl.y - 300, onGround: false, facing: -1 });
  g.opt('applyHit')(a, v, 16, 20, 45, 100);
  const speed = Math.hypot(v.kbVx, v.kbVy) / g.opt('KB_SPEED');
  const post = g.opt('meleeKB')(16, 16, 20, 100, 100), pre = g.opt('meleeKB')(0, 16, 20, 100, 100);
  check('M0-HIT-01: a 16% hit at 0% launches with KB computed from 16% (post-damage), not 0%', Math.abs(speed - post) < 0.01 && Math.abs(speed - pre) > 1,
    `launch KB ${speed.toFixed(3)}, post-damage ${post.toFixed(3)}, pre-damage ${pre.toFixed(3)}, hp ${v.hp}`);
}

// ---------- 61. ROADMAP M0-HIT-03: launch speed decays linearly along the launch vector (VERIFIED at 0d66a98, owner session) ----------
// Melee: launch speed decays by a constant 0.051 Melee units/frame along the vector; gravity acts on vy separately.
{
  const g = boot(); ground(g); const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0];
  Object.assign(v, { hp: 0, x: pl.x + pl.w / 2, y: pl.y - 420, onGround: false, vx: 0, vy: 0 });
  Object.assign(a, { x: v.x + 40, y: pl.y - 420, onGround: false, facing: -1 });
  g.opt('applyHit')(a, v, 1, 100, 45, 0);   // kbg 0: KB = bkb = 100
  const mags = [], angs = [];
  for (let i = 0; i < 60; i++) { g.update(); if (v.hitstop > 0) continue; mags.push(Math.hypot(v.kbVx, v.kbVy)); if (mags[mags.length - 1] > 0) angs.push(Math.atan2(v.kbVy, v.kbVx)); }
  const d = []; for (let i = 1; i < mags.length && mags[i] > 0; i++) d.push(mags[i - 1] - mags[i]);
  const step = d.length ? d.reduce((s, x) => s + x, 0) / d.length : 0;
  const linear = d.length >= 20 && d.every(x => Math.abs(x - step) <= step * 0.01);
  const straight = angs.every(x => Math.abs(x - angs[0]) < 1e-6);
  check('M0-HIT-03: after a 100-KB 45-degree hit the |launch vector| drops by a constant step every frame (within 1%) and keeps its direction',
    linear && straight && Math.abs(mags[0] - 100 * g.opt('KB_SPEED')) < 0.4, `start ${mags[0] && mags[0].toFixed(3)}, step ${step.toFixed(4)} over ${d.length} frames, direction constant ${straight}`);
}

// ---------- 62. ROADMAP M0-HIT-02: Melee hitlag formula for both players (base VERIFIED at c3c204f, electric / crouch-cancel floors VERIFIED at 1da3099) ----------
// Melee: hitlag = floor(floor(floor(d/3 + 3) * e) * c), cap 20, the same for attacker and victim; e = 1.5 (electric) and
// c = 0.666667 (crouch cancel) apply to the victim only. Shielded hits use the same formula for both.
// Measured as behaviour: frames the victim / attacker stay frozen (victim: position or shield HP unchanged; attacker: falling stops).
{
  const frozen = (dmg, o = {}) => {
    const g = boot(); ground(g); const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0];
    if (o.crouch) { g.keys.KeyS = true; steps(g, 5); }
    if (o.shield) { g.keys.KeyL = true; steps(g, 5); }
    if (!o.crouch && !o.shield) Object.assign(v, { y: pl.y - 300, onGround: false, vy: 0, vx: 0 });
    Object.assign(a, { x: v.x + 40, y: pl.y - 300, onGround: false, vy: 0, vx: 0, facing: -1 });
    g.opt('applyHit')(a, v, dmg, o.bkb === undefined ? 60 : o.bkb, 45, 100, o.extra);
    let vf = 0, af = 0, vd = false, ad = false, vx = v.x, vy = v.y, ay = a.y, vs = v.shieldHP;
    for (let i = 0; i < 40; i++) {
      g.update();
      const vMoved = o.shield ? v.shieldHP !== vs : (v.x !== vx || v.y !== vy);
      if (!vd) { if (!vMoved) vf++; else vd = true; }
      if (!ad) { if (a.y === ay) af++; else ad = true; }
      vx = v.x; vy = v.y; ay = a.y; vs = v.shieldHP;
    }
    g.keys.KeyS = false; g.keys.KeyL = false;
    return { victim: vf, attacker: af };
  };
  const r = { d30: frozen(30), d9: frozen(9), d60: frozen(60, { bkb: 10 }) };
  check('M0-HIT-02: hitlag = floor(d/3 + 3) for BOTH players, cap 20: 30% -> 13/13, 9% -> 6/6, 60% -> 20/20 (victim/attacker frozen frames)',
    r.d30.victim === 13 && r.d30.attacker === 13 && r.d9.victim === 6 && r.d9.attacker === 6 && r.d60.victim === 20 && r.d60.attacker === 20, JSON.stringify(r));
  const e = frozen(9, { extra: { electric: true } }), cc = frozen(9, { crouch: true, bkb: 0 });
  check('M0-HIT-02: victim-only multipliers: electric 9% -> victim 9, attacker 6; crouch-cancelled 9% -> victim 4, attacker 6',
    e.victim === 9 && e.attacker === 6 && cc.victim === 4 && cc.attacker === 6, `electric ${JSON.stringify(e)}, crouch cancel ${JSON.stringify(cc)}`);
  const s = frozen(9, { shield: true });
  check('M0-HIT-02: a shielded 9% hit freezes both players 6 frames (victim shield HP unchanged for 6 frames)', s.victim === 6 && s.attacker === 6, JSON.stringify(s));
  const hf = tryVal(() => boot().opt('hitlagFrames'));
  check('M0-HIT-02: function hitlagFrames exists and is used by applyHit (hitlagFrames(30) 13, hitlagFrames(9, true) 9, hitlagFrames(9, false, true) 4, hitlagFrames(90) 20)',
    typeof hf === 'function' && hf(30) === 13 && hf(9, true) === 9 && hf(9, false, true) === 4 && hf(90) === 20 && (html.match(/hitlagFrames\(/g) || []).length >= 4,
    typeof hf === 'function' ? `${hf(30)}/${hf(9, true)}/${hf(9, false, true)}/${hf(90)}, ${(html.match(/hitlagFrames\(/g) || []).length} call sites incl. definition` : 'missing');
  // Review at b64d95c: c3c204f floors only once, floor((d/3 + 3) * e * c); Melee floors after every step. 40 of 160 (d 1-40 x e x c)
  // values differ, e.g. crouch-cancelled 14% gives 5 (Melee 4), electric 11% gives 10 (Melee 9).
  const mel = (d, e, c) => Math.min(20, Math.floor(Math.floor(Math.floor(d / 3 + 3) * (e ? 1.5 : 1)) * (c ? 0.666667 : 1)));
  const bad = []; if (typeof hf === 'function') for (let d = 1; d <= 40; d++) for (const e of [false, true]) for (const c of [false, true]) if (hf(d, e, c) !== mel(d, e, c)) bad.push(`${d}${e ? 'e' : ''}${c ? 'c' : ''}:${hf(d, e, c)}/${mel(d, e, c)}`);
  check('M0-HIT-02 fix: hitlagFrames(d, e, c) === floor(floor(floor(d/3 + 3) * e) * c), cap 20, for every d 1-40 with and without electric / crouch cancel',
    typeof hf === 'function' && bad.length === 0, `${bad.length} mismatches (got/want): ${bad.slice(0, 12).join(' ')}`);
  const cc14 = frozen(14, { crouch: true, bkb: 0 }), e11 = frozen(11, { extra: { electric: true } });
  check('M0-HIT-02 fix: crouch-cancelled 14% hit freezes victim 4 / attacker 7 frames; electric 11% hit freezes victim 9 / attacker 6',
    cc14.victim === 4 && cc14.attacker === 7 && e11.victim === 9 && e11.attacker === 6, `cc14 ${JSON.stringify(cc14)}, electric11 ${JSON.stringify(e11)}`);
}

// ---------- 63. ROADMAP M0-DEF-02a: Melee shieldstun (VERIFIED at b64d95c) ----------
// Melee: shieldstun = floor((d + 4.45) / 2.235) frames after the shield hitlag. Measured as behaviour: the first frame after the
// hit on which a jump press (shield released) starts a jump = shield hitlag + shieldstun.
{
  const firstAct = dmg => {
    for (let k = 0; k < 60; k++) {
      const g = boot(); ground(g); const v = p(g, 0), a = p(g, 1);
      g.keys.KeyL = true; steps(g, 5); Object.assign(a, { x: v.x + 40, facing: -1 });
      g.opt('applyHit')(a, v, dmg, 60, 45, 100);
      g.keys.KeyL = false; steps(g, k); g.keys.KeyW = true; steps(g, 6); g.keys.KeyW = false;
      if (!v.onGround) return k;
    }
    return null;
  };
  const want = d => Math.floor(d / 3 + 3) + Math.floor((d + 4.45) / 2.235);
  const r = {}; for (const d of [5, 12, 20]) r[d] = { got: firstAct(d), want: want(d) };
  check('M0-DEF-02a: a shielded hit locks the defender for hitlag + floor((d + 4.45) / 2.235): 5% -> 8, 12% -> 14, 20% -> 19 frames',
    Object.values(r).every(x => x.got === x.want), JSON.stringify(r));
}

// ---------- 64. ROADMAP M0-HIT-08: meteor vs spike audit (VERIFIED at bace7a1, owner session) ----------
// Melee: launch angles 260-280 are meteor smashes (meteor-cancellable 8 frames after hitlag, M1-HIT-03); other downward angles are spikes.
// At HEAD there is no meteor cancel: a victim of the 270-degree dair can't jump while in hitstun. GDD lists the downward moves.
{
  const g = boot(); ground(g); const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0];
  Object.assign(v, { y: pl.y - 400, onGround: false, vx: 0, vy: 0, jumps: 1 });
  Object.assign(a, { x: v.x, y: v.y - 50, onGround: false, facing: 1 });
  const d = g.attacks.dair; g.opt('applyHit')(a, v, d.dmg, d.bkb, d.angle, d.kbg);
  const kbVy0 = v.kbVy; let jumpedInStun = false, down = kbVy0 > 0, stunFrames = 0;
  for (let i = 0; i < 40 && v.hitstun > 0; i++) { g.keys.KeyW = i % 2 === 0; g.update(); if (v.hitstun > 0) { stunFrames++; if (v.jumps !== 1 || v.vy < -1) jumpedInStun = true; } }
  g.keys.KeyW = false;
  const downward = Object.entries(g.attacks).filter(([k, t]) => (t.angle > 180 && t.angle < 360)).map(([k, t]) => k + ':' + t.angle);
  check('M0-HIT-08: dair (270) launches downward and its victim cannot jump during hitstun (no meteor cancel yet); downward-angle moves are exactly dair and air dspecial',
    down && !jumpedInStun && stunFrames > 5 && downward.join(',') === 'dair:270,dspecial:270', `kbVy at the hit ${kbVy0.toFixed(2)}, stun frames ${stunFrames}, jumped ${jumpedInStun}, downward ${downward.join(',')}`);
}

// ---------- 65. ROADMAP M0-GRAB-01: Melee grab escape timer (VERIFIED at 44116d5) ----------
// Melee: a grabbed player escapes after 76 + 1.6 x percent frames; every mash input (new button or direction) removes 6.
// Measured as behaviour: frames the victim spends in the 'grabbed' action.
{
  const heldFrames = (hp, mash = 0) => {
    const g = boot(); ground(g); const v = p(g, 0), a = p(g, 1);
    a.x = v.x + 40; a.facing = -1; v.hp = hp; g.startAction(a, 'grab');
    let n = 0, started = false, presses = 0;
    for (let i = 0; i < 700; i++) {
      g.keys.KeyJ = started && presses < mash && n % 2 === 0;
      if (g.keys.KeyJ) presses++;
      g.update();
      if (v.action && v.action.type === 'grabbed') { started = true; n++; } else if (started) break;
    }
    g.keys.KeyJ = false;
    return n;
  };
  const r = { h0: heldFrames(0), h50: heldFrames(50), h100: heldFrames(100) };
  check('M0-GRAB-01: with no mashing a grab holds 76 + 1.6 x percent frames: 0% -> 76, 50% -> 156, 100% -> 236 (within 1)',
    Math.abs(r.h0 - 76) <= 1 && Math.abs(r.h50 - 156) <= 1 && Math.abs(r.h100 - 236) <= 1, JSON.stringify(r));
  const m = heldFrames(100, 10);
  check('M0-GRAB-01 (guard): 10 mash presses by the victim shorten the hold by 60 frames (within 2) at 100%', Math.abs((r.h100 - m) - 60) <= 2,
    `no mash ${r.h100}, 10 presses ${m}`);
}

// ---------- 66. ROADMAP M0-DEF-01a: Melee shield regen and shield damage (VERIFIED at 0f01717) ----------
// Melee (full press): shield HP 60, drains 0.28/frame while held, regenerates 0.07/frame while not held, and a blocked hit removes 0.7 x its damage.
{
  const g = boot(); ground(g); const v = p(g, 0), a = p(g, 1);
  g.keys.KeyL = true; steps(g, 60); g.keys.KeyL = false; steps(g, 2);
  const h0 = v.shieldHP; steps(g, 30); const regen = (v.shieldHP - h0) / 30;
  check('M0-DEF-01a: shield regenerates 0.07 HP per frame while not held (0.069-0.071)', regen >= 0.069 && regen <= 0.071, regen.toFixed(4));
  const g2 = boot(); ground(g2); const v2 = p(g2, 0), a2 = p(g2, 1);
  g2.keys.KeyL = true; steps(g2, 10); a2.x = v2.x + 40; a2.facing = -1;   // shield up for 10 frames: past the powershield window (M1-DEF-03)
  const before = v2.shieldHP; g2.opt('applyHit')(a2, v2, 10, 20, 45, 100); const lost = before - v2.shieldHP;
  g2.keys.KeyL = false;
  check('M0-DEF-01a: a blocked 10% hit removes 7 shield HP (0.7 x damage)', Math.abs(lost - 7) < 0.01, lost.toFixed(3));
  const drain = (() => { const g3 = boot(); ground(g3); const v3 = p(g3, 0); g3.keys.KeyL = true; steps(g3, 2); const s0 = v3.shieldHP; steps(g3, 50); return (s0 - v3.shieldHP) / 50; })();
  check('M0-DEF-01a (guard): shield drains 0.28 HP per frame while held', Math.abs(drain - 0.28) < 0.001, drain.toFixed(4));
}

// ---------- 67. ROADMAP M0-HIT-04: hitstun and tumble thresholds, crouch cancel without the extra halving (VERIFIED at e2483c7) ----------
// Melee: hitstun = floor(kb * 0.4), tumble iff kb > 80; crouch cancel multiplies KB by 2/3 and hitstun follows from that KB.
// At b64d95c applyHit also halves hitstun when a crouch-cancelled KB is < 60 (`if (cc && kb < 60) {... hitstun / 2 ...}`).
// kbg 0 makes KB = bkb exactly. Behaviour: frames from the hit until a repeated jump press gets the victim off the ground.
{
  const hit = (bkb, crouch) => {
    const g = boot(); ground(g); const v = p(g, 0), a = p(g, 1);
    if (crouch) { g.keys.KeyS = true; steps(g, 5); }
    Object.assign(a, { x: v.x + 40, facing: -1 });
    g.opt('applyHit')(a, v, 1, bkb, 45, 0);
    const r = { kb: +(v.lastKB || 0).toFixed(2), cc: !!v.lastCC, hitstun: v.hitstun, tumble: v.tumble, hitlag: v.hitstop };
    g.keys.KeyS = false;
    let off = -1;
    for (let i = 0; i < 80; i++) { g.keys.KeyW = i % 2 === 0; g.update(); if (crouch && v.vy < 0 && !v.onGround) { off = i; break; } }
    g.keys.KeyW = false; r.jumpAt = off; return r;
  };
  const k79 = hit(79, false), k81 = hit(81, false);
  check('M0-HIT-04 (guard): kb 79 -> hitstun 31, no tumble; kb 81 -> hitstun 32, tumble', k79.hitstun === 31 && !k79.tumble && k81.hitstun === 32 && k81.tumble,
    `79 ${JSON.stringify(k79)}, 81 ${JSON.stringify(k81)}`);
  const c90 = hit(90, true), c75 = hit(75, true);
  check('M0-HIT-04: crouch-cancelled 90-KB hit -> kb 60, hitstun 24 (not halved), no tumble; 75-KB -> kb 50, hitstun 20',
    c90.cc && c90.kb === 60 && c90.hitstun === 24 && !c90.tumble && c75.cc && c75.kb === 50 && c75.hitstun === 20 && !c75.tumble, `90: ${JSON.stringify(c90)}, 75: ${JSON.stringify(c75)}`);
  check('M0-HIT-04: the crouch-cancelled 75-KB victim cannot jump before hitlag + 20 frames (and can within hitlag + 30)',
    c75.jumpAt >= c75.hitlag + 20 && c75.jumpAt <= c75.hitlag + 30, `jump leaves the ground at frame ${c75.jumpAt}, hitlag ${c75.hitlag}`);
}

// ---------- 69. ROADMAP M0-SAVE-01: saved settings are sanitised (VERIFIED 51e6d2a) ----------
// A corrupted or old save must not put invalid values into `settings`: bad keys get their default, unknown keys are dropped,
// valid values are kept, settingsVersion is 1, and the game starts and runs.
{
  const DEF = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1 };
  if ('tapJump' in (tryVal(() => boot(1280, 720, { noStart: true }).opt('SETTINGS_DEFAULTS')) || {})) DEF.tapJump = true;   // M1-INP-03 adds tap jump (default on)
  if ('inputDisplay' in (tryVal(() => boot(1280, 720, { noStart: true }).opt('SETTINGS_DEFAULTS')) || {})) DEF.inputDisplay = true;   // M1-HUD-04d adds the input display (default on)
  if ('flashes' in (tryVal(() => boot(1280, 720, { noStart: true }).opt('SETTINGS_DEFAULTS')) || {})) { DEF.flashes = 'normal'; DEF.shake = 100; }   // M3-A11Y-02a adds flashes / shake (spec run 048518d)
  if ('quality' in (tryVal(() => boot(1280, 720, { noStart: true }).opt('SETTINGS_DEFAULTS')) || {})) DEF.quality = 'high';   // M3-ART-04a adds quality (rejected edit 20261217-201559: this list lacked it, spec run 54f7f28)
  const withSave = raw => {
    const had = Object.prototype.hasOwnProperty.call(globalThis, 'localStorage'), old = globalThis.localStorage;
    globalThis.localStorage = { getItem: () => raw, setItem: () => {} };
    try {
      const g = boot(1280, 720, { noStart: true }); const s = Object.assign({}, g.settings);
      let ran = true; try { g.startMatch({ countdown: 0 }); g.setCpu(true); for (let i = 0; i < 300; i++) { g.update(); g.render(); } } catch (e) { ran = e.message; }
      return { s, ran };
    } catch (e) { return { s: null, ran: 'boot: ' + e.message }; }
    finally { if (had) globalThis.localStorage = old; else delete globalThis.localStorage; }
  };
  const junk = withSave('{"level":7,"stage":"old","p1":"mario","p2":null,"music":"loud","blood":"yes","sound":0,"players":3,"padLayout":5,"evil":{"x":1}}');
  const junkOk = junk.s && Object.keys(DEF).every(k => junk.s[k] === DEF[k]) && !('evil' in junk.s) && junk.s.settingsVersion === 1 && junk.ran === true;
  const bad = ['not json', '[1,2]', 'null', '"str"'].map(withSave);
  const badOk = bad.every(r => r.s && Object.keys(DEF).every(k => r.s[k] === DEF[k]) && Object.keys(r.s).filter(k => k !== 'vol').length === Object.keys(DEF).length + 1 && r.s.settingsVersion === 1 && r.ran === true);
  const good = withSave('{"level":2,"stage":"fd","p1":"zip","p2":"brick","music":0,"blood":false,"sound":false,"players":2,"padLayout":"modern"}');
  const goodOk = good.s && good.s.level === 2 && good.s.stage === 'fd' && good.s.p1 === 'zip' && good.s.p2 === 'brick' && good.s.music === 0 && good.s.blood === false && good.s.sound === false && good.s.players === 2 && good.s.padLayout === 'modern' && good.s.settingsVersion === 1 && good.ran === true;
  check('M0-SAVE-01: a corrupted save (wrong types, out-of-range values, unknown fighter/stage/layout, extra keys) loads as defaults key by key, drops unknown keys, sets settingsVersion 1, and 300 frames run',
    junkOk, JSON.stringify(junk));
  check('M0-SAVE-01: unparseable or non-object saves ("not json", an array, null, a string) give exactly the defaults + settingsVersion 1; a fully valid save is kept as is',
    badOk && goodOk, `bad ${JSON.stringify(bad.map(r => [r.ran, r.s && Object.keys(r.s).length, r.s && r.s.settingsVersion]))}, good ${JSON.stringify(good)}`);
  const sf = tryVal(() => boot().opt('sanitizeSettings'));
  check('M0-SAVE-01: function sanitizeSettings exists and returns defaults for an empty object', typeof sf === 'function' && tryVal(() => Object.keys(DEF).every(k => sf({})[k] === DEF[k])) === true,
    typeof sf);
}

// ---------- 68. ROADMAP M0-SIM-02: KO slow motion is part of the sim, not the frame pacing (VERIFIED 5684ad4) ----------
// Today koEffects sets slowmo = 40 and loop() then runs update() only every 2nd 16.7 ms step, so real-time input sampling halves
// (online peers would disagree). Target: loop() always runs one update() per 16.7 ms step; the slow motion is a sim freeze on
// alternate frames while slowmo > 0 (deterministic, counted in sim frames).
{
  const g = boot(); ground(g); g.setCpu(false);
  const v = p(g, 1), o = p(g, 0), loop = g.opt('loop'), frameOf = () => g.opt('frame');
  if (typeof loop === 'function') loop(1000);
  v.x = -500; g.update();   // KO: slowmo starts
  const s0 = g.misc().slowmo;
  const f0 = frameOf(); let t = 1000; for (let i = 0; i < 30; i++) { t += 1000 / 60; loop(t); }
  const updates = frameOf() - f0;
  check('M0-SIM-02: during KO slow motion loop() runs one update() per 16.7 ms (28-31 updates in 30 steps of 16.7 ms)', s0 > 0 && updates >= 28 && updates <= 31, `slowmo ${s0}, updates ${updates}`);
  const g2 = boot(); ground(g2); g2.setCpu(false); const v2 = p(g2, 1), o2 = p(g2, 0);
  v2.x = -500; g2.update();
  o2.y -= 560; o2.onGround = false; o2.vy = 0;   // the survivor falls: count sim frames in which it moves
  let moved = 0; for (let i = 0; i < 30; i++) { const y = o2.y; g2.update(); if (o2.y !== y) moved++; }
  check('M0-SIM-02: while slowmo > 0 the sim advances on every other update (a falling survivor moves on 14-16 of 30 updates)', moved >= 14 && moved <= 16, `moved on ${moved}/30`);
}

// ---------- 70. ROADMAP M0-HIT-05: DI is read on the LAST hitlag frame (VERIFIED 862be91: last-frame read, rotation of the current vector, CC kept grounded, no DI on grounded hits that keep you down) ----------
// Melee (SmashWiki "Directional influence"): the control stick is read on the last frame of hitlag; up to 18 deg at a fully
// perpendicular stick; "for characters on the ground, DI does not work against knockback that keeps them on it".
// Today applyHit rotates the launch with the stick of the HIT frame. Victim = P1 (keyboard; A+S = down-left, fully perpendicular
// to an up-left 45 deg launch -> rotated 18 deg toward the stick = 27 deg above horizontal). dmg 12 -> hitlag 7: the 7th update after applyHit is the last hitlag frame.
{
  const H = 7;
  const run = (holdOn, o = {}) => {   // holdOn(k): hold A+S during update k (k = 0: the update before the hit, 1..H: hitlag frames)
    const g = boot(); ground(g); g.setCpu(false); const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0];
    Object.assign(v, { x: pl.x + pl.w / 2, vx: 0, vy: 0, kbVx: 0, kbVy: 0 });
    if (!o.grounded) Object.assign(v, { y: pl.y - 300, onGround: false });
    Object.assign(a, { x: v.x + 40, y: pl.y - 300, onGround: false, vy: 0, vx: 0, facing: -1 });
    const keys = on => { g.keys.KeyA = on; g.keys.KeyS = on && !o.noDown; };
    keys(holdOn(0)); g.update();
    g.opt('applyHit')(a, v, 12, o.bkb || 60, o.angle === undefined ? 45 : o.angle, 100);
    const hs = v.hitstop;
    for (let k = 1; k <= H; k++) { keys(holdOn(k)); g.update(); }
    keys(false);
    const ang = Math.atan2(-v.kbVy, -v.kbVx) * 180 / Math.PI;   // degrees above "away" (away = left here)
    return { hs, ang: Math.round(ang * 10) / 10, kbVy: v.kbVy, onGround: v.onGround };
  };
  const all = run(() => true), none = run(() => false);
  check('M0-HIT-05 guard: stick held down-left through the whole hitlag DIs an up-left 45 deg launch down to 27 (+-1); no stick stays 45 (+-0.5)',
    all.hs === H && Math.abs(all.ang - 27) <= 1 && Math.abs(none.ang - 45) <= 0.5, JSON.stringify({ all, none }));
  const last = run(k => k === H), first = run(k => k < H);
  check('M0-HIT-05: the stick is read on the last hitlag frame: held ONLY on the last of 7 hitlag frames -> 27 (+-1); held before the hit and on hitlag frames 1-6 but neutral on the last -> 45 (+-0.5)',
    Math.abs(last.ang - 27) <= 1 && Math.abs(first.ang - 45) <= 0.5, JSON.stringify({ last, first }));
  const gr = run(() => true, { grounded: true, angle: 0, bkb: 30 });
  check('M0-HIT-05: no DI against knockback that keeps a grounded victim on the ground: a grounded 0 deg hit with the stick held down-left through hitlag keeps kbVy 0 and the victim on the ground',
    gr.kbVy === 0 && gr.onGround, JSON.stringify(gr));
  // Review 06b0f48 (FAILED part of 97daeb3): applyDI recomputes kbVx/kbVy from baseLaunch * lastKB on the last hitlag frame, so it
  // overwrites the crouch-cancel `kbVy = 0` (CC 45 deg kb 40: kbVy -2.26 after hitlag; 0 at e2483c7), and a grounded 0-deg hit
  // with the stick UP is DI'd 18 deg into the air (kbVy -1.64). It also still applies DI on the hit frame "in case ... (old tests)".
  const gHit = (o) => {   // grounded P1 victim, attacker P2 on the right; o.keys(k): keys held during update k (0 = before the hit, 1..hs = hitlag)
    const g = boot(); ground(g); g.setCpu(false); const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0];
    Object.assign(v, { x: pl.x + pl.w / 2, vx: 0, vy: 0, kbVx: 0, kbVy: 0, hp: 0 });
    Object.assign(a, { x: v.x + 40, y: v.y, vx: 0, vy: 0, facing: -1 });
    const set = k => { const on = k < 0 ? [] : (o.keys(k) || []); for (const key of ['KeyA', 'KeyD', 'KeyS', 'KeyW']) g.keys[key] = on.includes(key); };
    set(0); g.update(); g.update();
    const crouch = v.crouching;
    g.opt('applyHit')(a, v, o.dmg || 5, o.bkb, o.angle, 100);
    const hs = v.hitstop, kb = v.lastKB;
    for (let k = 1; k <= hs; k++) { set(k); g.update(); }
    const kbVy = v.kbVy, y0 = v.y; let lift = 0, air = 0;
    set(-1);   // stick released after hitlag: what matters is the last hitlag frame
    for (let k = 0; k < 20; k++) { g.update(); lift = Math.max(lift, y0 - v.y); if (!v.onGround) air++; }
    return { crouch, kb: Math.round(kb * 10) / 10, hs, kbVy: Math.round(kbVy * 100) / 100, lift: Math.round(lift * 10) / 10, airFrames: air };
  };
  const ccH = gHit({ keys: () => ['KeyS'], bkb: 40, angle: 45 });
  check('M0-HIT-05b: a crouch-cancelled 45-deg hit with kb < 60 (down held through hitlag) keeps kbVy 0 after hitlag and the victim never leaves the ground in the next 20 frames',
    ccH.crouch && ccH.kb < 60 && ccH.kbVy === 0 && ccH.airFrames === 0 && ccH.lift < 0.5, JSON.stringify(ccH));
  const up0 = gHit({ keys: k => (k >= 1 ? ['KeyW'] : []), bkb: 30, angle: 0 });
  // Review 65a6a14: the stick goes up on hitlag frame 1, which is also a new-direction SDI input (6 units up today), so the
  // victim may be a few units in the air when hitlag ends and fall back (implementer: airFrames 3, lift 0). DI is what this
  // line measures: kbVy 0 after hitlag and no rise at all after it.
  check('M0-HIT-05b: no DI on a grounded 0-deg hit: stick UP held on every hitlag frame leaves kbVy 0 after hitlag and the victim never rises after hitlag (lift < 0.5 in 20 frames; a grounded SDI step during hitlag is allowed)',
    up0.kbVy === 0 && up0.lift < 0.5, JSON.stringify(up0));
  const airHf = (() => { const g = boot(); ground(g); g.setCpu(false); const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0];
    Object.assign(v, { x: pl.x + pl.w / 2, y: pl.y - 300, onGround: false, vx: 0, vy: 0 }); Object.assign(a, { x: v.x + 40, y: v.y, facing: -1 });
    g.keys.KeyA = true; g.keys.KeyS = true; g.update(); g.opt('applyHit')(a, v, 12, 60, 45, 100);
    const ang = Math.atan2(-v.kbVy, -v.kbVx) * 180 / Math.PI; g.keys.KeyA = false; g.keys.KeyS = false; return Math.round(ang * 10) / 10; })();
  check('M0-HIT-05b: DI is applied only on the last hitlag frame: right after applyHit (stick down-left held, airborne, no hitlag frame run yet) the launch is still the undeflected 45 deg (+-0.5)',
    Math.abs(airHf - 45) <= 0.5, `angle right after applyHit ${airHf}`);
}

// ---------- 71. ROADMAP M0-HIT-07: Sakurai angle 361 (VERIFIED fd0148e) ----------
// Melee (SmashWiki "Sakurai angle", table + text): grounded victim: kb <= 32 -> 0 deg, kb >= 32.1 -> 44 deg (linear in between);
// airborne victim: 45 deg at any kb. Measured after hitlag with no stick input (no DI), from kbVx/kbVy.
{
  const hit = (grounded, bkb, dmg = 3) => {
    const g = boot(); ground(g); g.setCpu(false); const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0];
    Object.assign(v, { x: pl.x + pl.w / 2, vx: 0, vy: 0, kbVx: 0, kbVy: 0, hp: 0 });
    if (!grounded) Object.assign(v, { y: pl.y - 300, onGround: false });
    Object.assign(a, { x: v.x + 40, y: v.y, vx: 0, vy: 0, facing: -1 });
    g.opt('applyHit')(a, v, dmg, bkb, 361, 100);
    const kb = v.lastKB; steps(g, v.hitstop);
    return { kb: Math.round(kb * 10) / 10, ang: Math.round(Math.atan2(-v.kbVy, -v.kbVx) * 1800 / Math.PI) / 10, away: v.kbVx < 0 };
  };
  const gLow = hit(true, 10), gHigh = hit(true, 60), aLow = hit(false, 10), aHigh = hit(false, 60);
  check('M0-HIT-07: angle 361 on a grounded victim: kb <= 32 launches at exactly 0 deg (kbVy 0), kb >= 32.1 at 44 deg (+-0.5); both away from the attacker',
    gLow.kb <= 32 && gLow.ang === 0 && gHigh.kb >= 32.1 && Math.abs(gHigh.ang - 44) <= 0.5 && gLow.away && gHigh.away, JSON.stringify({ gLow, gHigh }));
  check('M0-HIT-07: angle 361 on an airborne victim launches at 45 deg (+-0.5) at low and high kb',
    Math.abs(aLow.ang - 45) <= 0.5 && Math.abs(aHigh.ang - 45) <= 0.5 && aLow.away && aHigh.away, JSON.stringify({ aLow, aHigh }));
  const sk = boot(); const kbf = sk.opt('meleeKB');
  check('M0-HIT-07 guard: an ordinary angle (45) is unchanged by the 361 code (airborne launch 45 +-0.5)', (() => {
    const g = boot(); ground(g); g.setCpu(false); const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0];
    Object.assign(v, { y: pl.y - 300, onGround: false, vx: 0, vy: 0 }); Object.assign(a, { x: v.x + 40, y: v.y, facing: -1 });
    g.opt('applyHit')(a, v, 3, 10, 45, 100); steps(g, v.hitstop); return Math.abs(Math.atan2(-v.kbVy, -v.kbVx) * 180 / Math.PI - 45) <= 0.5; })() && typeof kbf === 'function', 'see section 71');
}

// ---------- 72. ROADMAP M0-AUDIO-01: audio nodes don't pile up over a 10-minute match (VERIFIED at 0b4902a, owner session) ----------
// 36,000 frames of random play vs a Hard CPU with music Low and sound on: every oscillator / buffer source gets a stop time
// (so the browser can free it), and the number playing at once stays flat (first vs second half within 5% or 0.5 nodes).
{
  const rec = { now: 0, ctxs: 0, nodes: [] };
  const param = () => ({ value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} });
  const node = (kind, ctx) => ({ kind, ctx, connect(x) { return x; }, disconnect() {} });
  class AC {
    constructor() { this.id = rec.ctxs++; this.destination = {}; this.state = 'running'; this.sampleRate = 8000; }
    get currentTime() { return rec.now; }
    resume() { return Promise.resolve(); }
    createOscillator() { const o = Object.assign(node('osc', this.id), { frequency: param(), start(t) { o.t0 = t; }, stop(t) { o.t1 = t; } }); rec.nodes.push(o); return o; }
    createGain() { return Object.assign(node('gain'), { gain: param() }); }
    createBuffer(c, len) { return { getChannelData: () => new Float32Array(len) }; }
    createBufferSource() { const o = Object.assign(node('src', this.id), { start(t) { o.t0 = t; }, stop(t) { o.t1 = t; } }); rec.nodes.push(o); return o; }
    createBiquadFilter() { return Object.assign(node('filter'), { frequency: param(), Q: param() }); }
  }
  const g = boot(1280, 720, { window: { AudioContext: AC } });
  g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 2, stage: 'battlefield', music: 1, sound: true } }); g.setCpu(true);
  tryVal(() => g.opt('MUSIC').unlock()); tryVal(() => g.opt('SFX').unlock());
  const keys = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ']; let r = 99; const rnd = () => ((r = (r * 1103515245 + 12345) >>> 0) / 4294967296);
  const samples = []; let peak = 0;
  for (let f = 0; f < 36000; f++) {
    if (f % 6 === 0) for (const k of keys) g.keys[k] = rnd() < 0.25;
    g.update(); rec.now = f / 60;
    if (g.state() === 'gameOver') g.restartMatch();
    if (f % 60 === 0) { const alive = rec.nodes.filter(n => n.t0 !== undefined && n.t0 <= rec.now + 0.3 && (n.t1 === undefined || n.t1 > rec.now)).length; samples.push(alive); peak = Math.max(peak, alive); }
  }
  keys.forEach(k => { g.keys[k] = false; });
  const avg = a => a.reduce((s, x) => s + x, 0) / a.length, h1 = avg(samples.slice(0, 300)), h2 = avg(samples.slice(300));
  const unstopped = rec.nodes.filter(n => n.t1 === undefined).length;
  check('M0-AUDIO-01: over 36,000 frames every audio source is stopped and the number playing at once stays flat (halves within 5% or 0.5)',
    rec.nodes.length > 1000 && unstopped === 0 && Math.abs(h1 - h2) <= Math.max(0.5, h1 * 0.05),
    `${rec.ctxs} contexts, ${rec.nodes.length} sources (music ${rec.nodes.filter(n => n.ctx === 0).length}, sfx ${rec.nodes.filter(n => n.ctx === 1).length}), never stopped ${unstopped}, playing at once avg ${h1.toFixed(1)} / ${h2.toFixed(1)}, peak ${peak}`);
}

// ---------- 73. ROADMAP M0-SIM-03: at most 4 sim steps per animation frame, then slow down (VERIFIED a54d7b7) ----------
// loop() caps a frame's delta at 100 ms, so a slow frame runs up to 6 update() calls in one rAF and keeps the backlog.
// Target: at most MAX_STEPS_PER_FRAME (4) updates per rAF; when the cap is hit the rest of the backlog is dropped (the game slows
// down instead of catching up), and normal 16.7 ms frames still run exactly one update.
{
  const g = boot(); ground(g); const loop = g.opt('loop'), fr = () => g.opt('frame');
  let t = 1000; loop(t);
  const run = ms => { const f0 = fr(); t += ms; loop(t); return fr() - f0; };
  const normal = []; for (let i = 0; i < 10; i++) normal.push(run(1000 / 60));
  const slow = run(100), after = run(1000 / 60), slow2 = run(250);
  check('M0-SIM-03: a 100 ms frame runs at most 4 updates and the next 16.7 ms frame runs 1 (backlog dropped); a 250 ms frame also at most 4; MAX_STEPS_PER_FRAME is 4',
    slow <= 4 && slow >= 3 && after === 1 && slow2 <= 4 && g.opt('MAX_STEPS_PER_FRAME') === 4, `100 ms -> ${slow}, next -> ${after}, 250 ms -> ${slow2}, const ${g.opt('MAX_STEPS_PER_FRAME')}`);
  check('M0-SIM-03 (guard): ten 16.7 ms frames run one update each (9-11 total)', normal.reduce((s, x) => s + x, 0) >= 9 && normal.reduce((s, x) => s + x, 0) <= 11, JSON.stringify(normal));
}

// ---------- 74. ROADMAP M0-MOV-02a: Melee fast-fall rule (VERIFIED 06b0f48) ----------
// Melee: fast fall starts on a fresh tap of down while falling (vy >= 0), never while rising, never while tumbling; holding down
// from before the apex does nothing. Ours: holding down fast-falls as soon as vy > 1.5 (also when the down was pressed while rising).
{
  const jump = g => { const a = p(g, 0); g.keys.KeyW = true; steps(g, 12); g.keys.KeyW = false; return a; };
  const maxVy = (g, a, n) => { let m = -99; for (let i = 0; i < n; i++) { g.update(); m = Math.max(m, a.vy); if (a.onGround) break; } return m; };
  // A: down pressed while rising and held through the apex
  const gA = boot(); ground(gA); const a = jump(gA); gA.keys.KeyS = true; const vA = maxVy(gA, a, 60); gA.keys.KeyS = false;
  // B: fresh tap of down on the first frame with vy >= 0
  const gB = boot(); ground(gB); const b = jump(gB); let k = 0; while (b.vy < 0 && k++ < 60) gB.update();
  gB.keys.KeyS = true; gB.update(); gB.keys.KeyS = false; const vyB = b.vy; gB.update(); const vyB2 = b.vy;
  // C: tap down after the apex (guard: works today)
  const gC = boot(); ground(gC); const c = jump(gC); k = 0; while (c.vy < 4 && k++ < 60) gC.update();
  gC.keys.KeyS = true; gC.update(); gC.keys.KeyS = false; gC.update(); const vyC = c.vy;
  const ff = p(gA, 0).s.fastFall, mf = p(gA, 0).s.maxFall;
  check('M0-MOV-02a: down pressed while rising and held through the apex never fast-falls (max vy <= maxFall)', vA <= mf + 0.01, `max vy ${vA.toFixed(2)}, maxFall ${mf}, fastFall ${ff}`);
  check('M0-MOV-02a: a fresh tap of down on the first falling frame (vy >= 0) fast-falls (vy = fastFall within 2 frames)', vyB === ff || vyB2 === ff, `vy ${vyB.toFixed(2)} then ${vyB2.toFixed(2)}`);
  check('M0-MOV-02a (guard): a tap of down after the apex fast-falls', vyC === ff, `vy ${vyC.toFixed(2)}`);
}

// ---------- 75. ROADMAP M0-TEST-01: frame-data dump and golden table (owner session 2026-12-05) ----------
// frameDataOf() drives a real player through each reachable move (ground normals + smashes, smashes at full charge, aerials and
// specials light/heavy, specials on the ground and in the air) x 3 fighters and records what the sim actually executes: active
// frames, total frames, hitbox circles per active frame (offset from the body, facing-normalised, radius), dmg/bkb/kbg/angle as
// executed (atkData), and for aerials the landing lag without and with an L-cancel. tests/framedata.json is the reviewer's golden
// copy: the check fails on any difference. To accept an intended change, the reviewer regenerates it in the same review:
//   UPDATE_FRAMEDATA=1 node tests/sim.js
// When the reviewer ASSIGNS an item that is meant to change frame data, it lists the affected entry keys (regex) in
// FRAMEDATA_EXPECTED below, so the implementer's commits aren't blocked; those differences are printed, not failed. The next
// review verifies them, regenerates the golden file and empties the list.
const FRAMEDATA_EXPECTED = [];   // golden regenerated at spec run 523e338 (M0-HIT-09 / M1-ATK-04 values accepted)
function frameDataOf(fighter, move, o = {}) {
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, blood: false, stage: 'fd' } }); g.setCpu(false); ground(g);
  const a = p(g, 0), b = p(g, 1), pl = g.platforms()[0];
  b.x = pl.x + 20; a.x = pl.x + pl.w - 120; a.facing = 1;   // opponent far behind: no hits, no hitlag
  if (o.air) { Object.assign(a, { y: pl.y - 420, onGround: false, vx: 0, vy: 0, jumps: 1 }); for (let i = 0; i < 3; i++) { a.y = pl.y - 420; a.vy = 0; g.update(); } }
  const hb = g.opt('activeHitboxes'), atkData = g.opt('atkData');
  g.startAttack(a, move, !!o.heavy, o.charge ? 1 + g.opt('CHARGE_BONUS') : 1);
  const r1 = v => Math.round(v * 10) / 10;
  const frames = []; let first = 0, last = 0, total = 0, data = null;
  for (let f = 1; f <= 120; f++) {
    if (o.air) { a.y = Math.min(a.y, pl.y - 300); }   // keep it airborne (uspecial / dspecial move it)
    const circles = hb(a).map(h => [r1((h.x - a.x) * a.facing), r1(h.y - a.y), h.r]);
    if (circles.length) { if (!first) first = f; last = f; frames.push(circles); if (!data) { const d = atkData(a); data = { dmg: d.dmg, bkb: r1(d.bkb), kbg: r1(d.kbg), angle: d.angle, groundAngle: d.groundAngle } } }
    if (!a.attackFrame) { total = f - 1; break; }
    g.update();
  }
  const out = { first, last, total, hitboxes: frames, ...(data || {}) };
  if (o.air && ['nair', 'fair', 'bair', 'dair', 'uair', 'nspecial', 'sspecial', 'dspecial'].includes(move)) {
    const land = lc => {
      const g2 = boot(); g2.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, blood: false, stage: 'fd' } }); g2.setCpu(false); ground(g2);
      const c = p(g2, 0), pl2 = g2.platforms()[0]; p(g2, 1).x = pl2.x + 20;
      Object.assign(c, { y: pl2.y - 40 - 30, onGround: false, vy: 0, vx: 0, jumps: 1 }); g2.update();
      g2.startAttack(c, move, !!o.heavy); c.vy = 3;
      let landed = -1, lag = 0;
      for (let f = 0; f < 80; f++) {
        g2.keys.KeyL = lc && f === 1; g2.update();
        if (landed < 0 && c.onGround) landed = f;
        if (landed >= 0) { if (c.action && c.action.type === 'landing') lag++; else if (f > landed) break; }
      }
      g2.keys.KeyL = false;
      return lag;
    };
    out.landingLag = land(false); out.landingLagLC = land(true);
  }
  return out;
}
// Throws (M0-GRAB-03): measured release frame, damage, launch angle and knockback (launch speed / KB_SPEED) against a Stick at 0%.
function throwDataOf(fighter, kind) {
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, blood: false, stage: 'fd' } }); g.setCpu(false); ground(g);
  const a = p(g, 0), b = p(g, 1), pl = g.platforms()[0]; a.x = pl.x + pl.w / 2; a.facing = 1; b.x = a.x + 40; b.facing = -1;
  g.startAction(a, 'grab'); steps(g, 12);
  if (!(b.action && b.action.type === 'grabbed')) return { grabbed: false };
  const hp0 = b.hp; g.startAction(a, 'throw', { kind }); let rel = -1, kb = null, ang = null;
  for (let t = 1; t <= 24; t++) { g.update(); if (rel < 0 && !(b.action && b.action.type === 'grabbed')) rel = t; if (rel > 0 && kb === null && (b.kbVx || b.kbVy)) { kb = Math.round(Math.hypot(b.kbVx, b.kbVy) / g.opt('KB_SPEED') * 10) / 10; ang = Math.round(Math.atan2(-b.kbVy, b.kbVx * a.facing) * 1800 / Math.PI) / 10; } }
  return { release: rel, dmg: b.hp - hp0, angle: ang, kb };
}
{
  const GROUND = ['jab', 'ftilt', 'utilt', 'dtilt', 'dashatk', 'fsmash', 'usmash', 'dsmash'], AIR = ['nair', 'fair', 'bair', 'dair', 'uair'], SPECIAL = ['nspecial', 'sspecial', 'uspecial', 'dspecial'];
  const dump = {};
  for (const fighter of ['stick', 'brick', 'zip']) {
    for (const m of GROUND) dump[`${fighter}/${m}/ground`] = frameDataOf(fighter, m);
    for (const m of ['fsmash', 'usmash', 'dsmash']) dump[`${fighter}/${m}/ground/charged`] = frameDataOf(fighter, m, { charge: true });
    for (const m of AIR) for (const heavy of [false, true]) dump[`${fighter}/${m}/air${heavy ? '/heavy' : ''}`] = frameDataOf(fighter, m, { air: true, heavy });
    for (const m of SPECIAL) for (const air of [false, true]) for (const heavy of [false, true]) dump[`${fighter}/${m}/${air ? 'air' : 'ground'}${heavy ? '/heavy' : ''}`] = frameDataOf(fighter, m, { air, heavy });
    for (const k of ['fthrow', 'bthrow', 'uthrow', 'dthrow']) dump[`${fighter}/${k}/throw`] = throwDataOf(fighter, k);
  }
  const gp = path.join(__dirname, 'framedata.json');
  if (process.env.UPDATE_FRAMEDATA) fs.writeFileSync(gp, JSON.stringify(dump, null, 0).replace(/\},"/g, '},\n"') + '\n');
  const golden = tryVal(() => JSON.parse(fs.readFileSync(gp, 'utf8')));
  const diffs = [], expected = [];
  if (golden) {
    for (const k of new Set([...Object.keys(golden), ...Object.keys(dump)])) {
      const A = golden[k], B = dump[k];
      if (!A || !B) { diffs.push(`${k}: ${A ? 'missing now' : 'new entry'}`); continue; }
      for (const f of new Set([...Object.keys(A), ...Object.keys(B)])) if (JSON.stringify(A[f]) !== JSON.stringify(B[f])) {
        const line = `${k}.${f}: golden ${JSON.stringify(A[f]).slice(0, 60)} -> now ${JSON.stringify(B[f]).slice(0, 60)}`;
        (FRAMEDATA_EXPECTED.some(re => new RegExp(re).test(`${k}.${f}`)) ? expected : diffs).push(line);
      }
    }
  }
  const allActive = Object.entries(dump).filter(([k, v]) => (/\/throw$/.test(k) ? !(v.release > 0) : !v.first)).map(([k]) => k);
  check('M0-TEST-01: every reachable move x 3 fighters has active frames and a hitbox (frame-data dump)', allActive.length === 0, `${Object.keys(dump).length} entries` + (allActive.length ? `, no active frame: ${allActive.join(', ')}` : ''));
  check('M0-TEST-01: executed frame data matches the golden table tests/framedata.json (regenerate with UPDATE_FRAMEDATA=1 only for an intended change, in the same review)',
    !!golden && diffs.length === 0, golden ? (diffs.length ? `${diffs.length} differences: ${diffs.slice(0, 6).join(' | ')}` : `${Object.keys(golden).length} entries, no unexpected difference`) + (expected.length ? `; ${expected.length} expected (FRAMEDATA_EXPECTED): ${expected.slice(0, 4).join(' | ')}` : '') : 'tests/framedata.json missing');
}

// ---------- 76. ROADMAP M0-TEST-02: pose distinctness (pillar 3) (owner session 2026-12-05) ----------
// Samples the 11 drawn joints (head, shoulder, hip, near/far elbow + hand, near/far knee + foot) in the body's own frame
// (hip at 0,0, facing right, body tilt applied as drawStick does) for every state, and lists every pair of states whose joints
// are all within 3 units. Pairs not in POSE_SAME_OK (intentional sharing) are TODO-FAIL until they get a distinct pose.
const POSE_SAME_OK = [['tech', 'walltech']];   // frozen after M0 except by review
function poseOf(g, q) {
  const bp = g.opt('bodyPose')(q), arm = q.arm, leg = q.leg, aj = g.armJoints, lj = g.legJoints;
  const th = bp.tilt * Math.PI / 180, pv = bp.pivot || 0, sy = bp.headY + 28;
  const rot = ([x, y]) => { const yy = y - pv; return [x * Math.cos(th) - yy * Math.sin(th), x * Math.sin(th) + yy * Math.cos(th) + pv]; };
  const n = aj(arm.nS, arm.nE), f = aj(arm.fS, arm.fE), nl = lj(leg.nH, leg.nK), fl = lj(leg.fH, leg.fK);
  return [[0, bp.headY], [0, sy], [0, 0], [n.ex, sy + n.ey], [n.hx, sy + n.hy], [f.ex, sy + f.ey], [f.hx, sy + f.hy],
    [nl.kx, nl.ky], [nl.fx, nl.fy], [fl.kx, fl.ky], [fl.fx, fl.fy]].map(rot);
}
{
  const fresh = () => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, blood: false, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), b = p(g, 1), pl = g.platforms()[0]; a.x = pl.x + pl.w / 2; a.facing = 1; b.x = pl.x + 20; b.facing = 1; return { g, a, b, pl }; };
  const air = (g, a, pl, extra = {}) => { Object.assign(a, { y: pl.y - 400, onGround: false, vx: 0, vy: 0, jumps: 1 }, extra); };
  const S = {};
  const take = (name, fn) => { try { const r = fn(); if (r) S[name] = r; } catch (e) { S[name + ' (error: ' + e.message + ')'] = null; } };
  const hold = (g, k, n) => { g.keys[k] = true; steps(g, n); };
  take('idle', () => { const { g, a } = fresh(); steps(g, 10); return poseOf(g, a); });
  take('walk', () => { const { g, a } = fresh(); hold(g, 'KeyD', 12); return poseOf(g, a); });
  take('dash', () => { const { g, a } = fresh(); g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); hold(g, 'KeyD', 12); return poseOf(g, a); });
  take('crouch', () => { const { g, a } = fresh(); hold(g, 'KeyS', 12); return poseOf(g, a); });
  take('shield', () => { const { g, a } = fresh(); hold(g, 'KeyL', 12); return poseOf(g, a); });
  take('jumpsquat', () => { const { g, a } = fresh(); g.keys.KeyW = true; g.update(); g.keys.KeyW = false; return a.jumpsquat > 0 ? poseOf(g, a) : null; });
  take('rising', () => { const { g, a } = fresh(); hold(g, 'KeyW', 8); return a.vy < -2 ? poseOf(g, a) : null; });
  take('falling', () => { const { g, a, pl } = fresh(); air(g, a, pl); steps(g, 10); return poseOf(g, a); });
  take('fastfall', () => { const { g, a, pl } = fresh(); air(g, a, pl, { vy: 4 }); steps(g, 4); a.fastFalling = true; steps(g, 6); return poseOf(g, a); });
  take('helpless', () => { const { g, a, pl } = fresh(); air(g, a, pl, { vy: 3, helpless: true }); steps(g, 8); return poseOf(g, a); });
  take('hitstun', () => { const { g, a, pl } = fresh(); air(g, a, pl, { hitstun: 30, tumble: false }); steps(g, 8); return poseOf(g, a); });
  take('tumble', () => { const { g, a, pl } = fresh(); air(g, a, pl, { hitstun: 40, tumble: true }); steps(g, 8); return poseOf(g, a); });
  take('ledge', () => { const { g, a, pl } = fresh(); Object.assign(a, { x: pl.x - 8, y: pl.y - 10, onGround: false, vx: 0, vy: 2, ledgeInvUsed: false }); for (let i = 0; i < 12 && !a.ledge; i++) g.update(); steps(g, 4); return a.ledge ? poseOf(g, a) : null; });
  const grabPair = () => { const { g, a, b, pl } = fresh(); b.x = a.x + 40; b.facing = -1; g.startAction(a, 'grab'); steps(g, 12); return { g, a, b }; };
  take('hold', () => { const { g, a } = grabPair(); steps(g, 6); return a.action && a.action.type === 'hold' ? poseOf(g, a) : null; });
  take('grabbed', () => { const { g, b } = grabPair(); steps(g, 6); return b.action && b.action.type === 'grabbed' ? poseOf(g, b) : null; });
  take('pummel', () => { const { g, a } = grabPair(); g.startAction(a, 'pummel'); steps(g, 7); return a.action && a.action.type === 'pummel' ? poseOf(g, a) : null; });
  for (const kind of ['fthrow', 'bthrow', 'uthrow', 'dthrow']) take('throw:' + kind, () => { const { g, a } = grabPair(); g.startAction(a, 'throw', { kind }); steps(g, 6); return a.action && a.action.type === 'throw' ? poseOf(g, a) : null; });
  const ACT = g0.opt('ACTIONS');
  const skip = new Set(['hold', 'grabbed', 'pummel', 'throw', 'grab']);
  for (const type of Object.keys(ACT)) {
    if (skip.has(type)) continue;
    take(type, () => {
      const { g, a, pl } = fresh();
      if (type === 'airdodge') air(g, a, pl);
      if (/^ledge/.test(type)) { Object.assign(a, { x: pl.x - 8, y: pl.y - 10, onGround: false, vx: 0, vy: 2 }); for (let i = 0; i < 12 && !a.ledge; i++) g.update(); steps(g, 8); a.ledge = false; }
      g.startAction(a, type, type === 'roll' || type === 'techroll' ? { dir: 1 } : {});
      const k = type === 'ledgeattack' ? 24 : Math.min(8, Math.max(1, Math.floor(ACT[type].dur / 3)));   // ledge attack: sample the kick (frames 22-30)
      for (let i = 0; i < k && a.action && a.action.type === type; i++) g.update();
      return a.action && a.action.type === type ? poseOf(g, a) : null;
    });
  }
  take('grab', () => { const { g, a } = fresh(); g.startAction(a, 'grab'); steps(g, 7); return a.action && a.action.type === 'grab' ? poseOf(g, a) : null; });
  // attacks at their first active frame
  const AIRS = ['nair', 'fair', 'bair', 'dair', 'uair'], SPECIALS = ['nspecial', 'sspecial', 'uspecial', 'dspecial'];
  for (const m of Object.keys(g0.attacks)) {
    for (const inAir of SPECIALS.includes(m) ? [false, true] : [AIRS.includes(m)]) {
      take(m + (SPECIALS.includes(m) ? (inAir ? '/air' : '/ground') : ''), () => {
        const { g, a, pl } = fresh(); if (inAir) air(g, a, pl);
        g.startAttack(a, m);
        const hb = g.opt('activeHitboxes');
        for (let i = 0; i < 40 && a.attackFrame; i++) { if (inAir) a.y = Math.min(a.y, pl.y - 300); if (hb(a).length) return poseOf(g, a); g.update(); }
        return null;
      });
    }
  }
  // Spec run 0ee7808 (M1-ART-01 audit): movement states that are timers, not ACTIONS, reached with a stubbed analog pad.
  const pad76 = { connected: true, mapping: 'standard', id: 'pose', index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  const freshPad = () => { const g = boot(1280, 720, { navigator: { maxTouchPoints: 0, getGamepads: () => [pad76, null, null, null] } });
    g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, blood: false, stage: 'fd' } }); g.setCpu(false); pad76.axes = [0, 0, 0, 0]; ground(g);
    const a = p(g, 0), b = p(g, 1), pl = g.platforms()[0]; a.x = pl.x + pl.w / 2; a.facing = 1; b.x = pl.x + 20; b.facing = 1; return { g, a }; };
  take('initialdash', () => { const { g, a } = freshPad(); pad76.axes[0] = 1; steps(g, 4); return a.dashT > 0 && !a.running ? poseOf(g, a) : null; });
  take('run', () => { const { g, a } = freshPad(); pad76.axes[0] = 1; steps(g, 25); return a.running ? poseOf(g, a) : null; });
  take('pivot', () => { const { g, a } = freshPad(); pad76.axes[0] = 1; steps(g, 4); pad76.axes[0] = -1; g.update(); pad76.axes[0] = 0; steps(g, 3); return a.pivotT > 0 && !a.action ? poseOf(g, a) : null; });
  take('squat', () => { const { g, a } = freshPad(); pad76.axes[1] = 1; steps(g, 2); return a.state === 'squat' ? poseOf(g, a) : null; });
  take('standup', () => { const { g, a } = freshPad(); pad76.axes[1] = 1; steps(g, 12); pad76.axes[1] = 0; steps(g, 3); return a.state === 'standup' ? poseOf(g, a) : null; });
  // M1-ART-01b (verified, 603d480): the standing tilt turn (p.turnT > 0, TURN_FRAMES 11) is drawn as idle and the moonwalk (p.moonT > 0) as the
  // squat before it landed (measured at spec run 0ee7808: max joint difference 0.9 and < 3). Compared against S separately.
  const NEW76 = {};
  try { const { g, a } = freshPad(); a.facing = -1; pad76.axes[0] = 0.5; steps(g, 3); NEW76.turn = a.turnT > 0 && a.onGround ? poseOf(g, a) : null; } catch (e) { NEW76.turn = null; }
  try { const { g, a } = freshPad(); pad76.axes[0] = 1; g.update(); pad76.axes = [-0.7, 0.7, 0, 0]; steps(g, 4); NEW76.moonwalk = a.moonT > 0 && a.onGround ? poseOf(g, a) : null; } catch (e) { NEW76.moonwalk = null; }
  {
    const maxD = (A, B) => Math.max(...A.map((pt, k) => Math.hypot(pt[0] - B[k][0], pt[1] - B[k][1])));
    const res = {};
    for (const n in NEW76) { const P = NEW76[n]; res[n] = P ? { sameAs: Object.keys(S).filter(m => S[m] && maxD(S[m], P) <= 3), nearest: +Math.min(...Object.keys(S).filter(m => S[m]).map(m => maxD(S[m], P))).toFixed(1) } : 'not reached'; }
    const ok = NEW76.turn && NEW76.moonwalk && maxD(NEW76.turn, NEW76.moonwalk) > 3 && Object.values(res).every(r => r !== 'not reached' && r.sameAs.length === 0 && r.nearest >= 8);
    check('M1-ART-01b: the standing tilt turn (stick 0.5 against facing from a standstill, p.turnT > 0, 3 updates in) and the moonwalk (analog down-back after a dash, p.moonT > 0, 4 updates in) each have their own pose: every other sampled state differs by >= 8 units on some joint (and they differ from each other)',
      ok, JSON.stringify(res));
  }
  const names = Object.keys(S), bad = names.filter(n => !S[n]);
  const same = [];
  const okPair = (x, y) => POSE_SAME_OK.some(([u, v]) => (u === x && v === y) || (u === y && v === x));
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
    const A = S[names[i]], B = S[names[j]]; if (!A || !B) continue;
    if (A.every((pt, k) => Math.hypot(pt[0] - B[k][0], pt[1] - B[k][1]) <= 3)) same.push([names[i], names[j]]);
  }
  const unexpected = same.filter(([x, y]) => !okPair(x, y));
  check('M0-TEST-02: every state can be sampled for the pose test', bad.length === 0, `${names.length - bad.length} states` + (bad.length ? `, not reached: ${bad.join(', ')}` : ''));
  check('M0-ART-01: no two states share a pose (all 11 joints within 3 units) unless listed in POSE_SAME_OK',
    unexpected.length === 0, `${unexpected.length} pairs: ${unexpected.map(x => x.join('=')).join(', ')}; allowed: ${same.filter(([x, y]) => okPair(x, y)).map(x => x.join('=')).join(', ') || 'none'}`);
}

// ---------- 77. ROADMAP M0-HIT-06: SDI and ASDI in Melee units (assigned at 9a5dc91, re-assigned at 4db19d1 with the CC release line fixed; TODO until verified) ----------
// Melee (SmashWiki "Smash directional influence", checked 2026-12-05): each SDI input moves the victim 6 Melee units, ASDI moves it
// 3 units after hitlag in the held direction, a held C-stick overrides the control stick for ASDI, and ASDI down lets a grounded
// victim stay on the ground ("floorhugging"); a crouch-cancelled non-tumble hit (kb < 80) stays grounded only if down is still held
// at the end of hitlag (SmashWiki "Crouch cancel"). GDD scale: 5.26 units per Melee unit -> SDI 31.56, ASDI 15.78.
{
  const MU = 5.26, SDI = 6 * MU, ASDI = 3 * MU;
  // P1 victim, P2 attacker on the right. o.keys(k) / o.pad(k): input held during update k (0 = before the hit, 1..hs = hitlag frames).
  const run = (o) => {
    const g = o.pad ? bootPad() : boot(); ground(g); g.setCpu(false); const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0];
    Object.assign(v, { x: pl.x + pl.w / 2, vx: 0, vy: 0, kbVx: 0, kbVy: 0, hp: 0 });
    if (!o.grounded) Object.assign(v, { y: pl.y - 300, onGround: false });
    Object.assign(a, { x: v.x + 40, y: v.y, vx: 0, vy: 0, facing: -1 });
    let HS = 0;   // hitlag length, known after applyHit; o.keys(k, HS)
    const set = k => {
      const on = k < 0 || !o.keys ? [] : (o.keys(k, HS) || []); for (const key of ['KeyA', 'KeyD', 'KeyS', 'KeyW']) g.keys[key] = on.includes(key);
      if (o.pad) { const ax = k < 0 ? [0, 0, 0, 0] : (o.pad(k) || [0, 0, 0, 0]); for (let i = 0; i < 4; i++) g.pad.axes[i] = ax[i]; }
    };
    set(0); g.update(); if (o.grounded) g.update();
    if (!o.grounded) Object.assign(v, { y: pl.y - 300, onGround: false, vx: 0, vy: 0 });
    const crouch = v.crouching;
    g.opt('applyHit')(a, v, o.dmg || 12, o.bkb === undefined ? 30 : o.bkb, o.angle === undefined ? 90 : o.angle, 100);
    const x0 = v.x, y0 = v.y, hs = v.hitstop, kb = v.lastKB; HS = hs;
    for (let k = 1; k <= hs; k++) { set(k); g.update(); }
    const dx = v.x - x0, dy = v.y - y0, kbVy = v.kbVy;
    set(-1); const yg = v.y; let air = 0;
    for (let k = 0; k < 20; k++) { g.update(); if (!v.onGround) air++; }
    const r2 = n => Math.round(n * 100) / 100;
    return { crouch, hs, kb: r2(kb), dx: r2(dx), dy: r2(dy), kbVy: r2(kbVy), airFrames: air };
  };
  const none = run({ keys: () => [] });
  check('M0-HIT-06 guard: no stick input during hitlag leaves the victim where it was hit (dx 0, dy 0)', Math.abs(none.dx) < 0.01 && Math.abs(none.dy) < 0.01, JSON.stringify(none));
  const sdi1 = run({ keys: k => (k === 2 ? ['KeyA'] : []) });
  check('M0-HIT-06: one SDI flick (left, on hitlag frame 2 only) moves the victim 6 Melee units = 31.56 (+-0.5) left, nothing else',
    Math.abs(sdi1.dx + SDI) <= 0.5 && Math.abs(sdi1.dy) < 0.01, JSON.stringify(sdi1));
  const asL = run({ keys: () => ['KeyA'] });
  check('M0-HIT-06: ASDI with the control stick: left held from before the hit (no new direction, so no SDI) moves the victim 3 Melee units = 15.78 (+-0.3) left by the end of the last hitlag frame',
    Math.abs(asL.dx + ASDI) <= 0.3 && Math.abs(asL.dy) < 0.01, JSON.stringify(asL));
  const padL = run({ pad: () => [-1, 0, 0, 0] }), padC = run({ pad: () => [-1, 0, 1, 0] });
  check('M0-HIT-06: ASDI on a pad: left stick left alone -> 15.78 left; a held C-stick (right stick right) overrides it -> 15.78 right (+-0.3)',
    Math.abs(padL.dx + ASDI) <= 0.3 && Math.abs(padC.dx - ASDI) <= 0.3, JSON.stringify({ padL, padC }));
  const fhNo = run({ grounded: true, dmg: 5, bkb: 40, angle: 80, keys: () => [] });
  const fh = run({ grounded: true, dmg: 5, bkb: 40, angle: 80, keys: (k) => (k >= 1 ? ['KeyS'] : []) });
  const fhHi = run({ grounded: true, dmg: 5, bkb: 60, angle: 80, keys: (k) => (k >= 1 ? ['KeyS'] : []) });
  check('M0-HIT-06: ASDI down (floorhug): a grounded, non-crouching victim hit at 80 deg with kb ~60 stays on the ground (kbVy 0, 0 airborne frames in 20) when down is held on the last hitlag frame; without down it is lifted; at kb ~80.5 (tumble) down does not keep it grounded',
    fh.kb < 80 && fh.kbVy === 0 && fh.airFrames === 0 && fhNo.airFrames > 0 && fhHi.kb >= 80 && fhHi.airFrames > 0, JSON.stringify({ fh, fhNo, fhHi }));
  const ccHeld = run({ grounded: true, dmg: 5, bkb: 70, angle: 45, keys: () => ['KeyS'] });
  // Review 4db19d1 (implementer at f732af2 was right): a crouch-cancelled 5% hit has hitlag 2, so the old `k < 4` never released down.
  // Down is now held before the hit (k 0) and on every hitlag frame except the last one (k === hs).
  const ccRel = run({ grounded: true, dmg: 5, bkb: 70, angle: 45, keys: (k, hs) => (k === 0 || k < hs ? ['KeyS'] : []) });
  check('M0-HIT-06: crouch cancel + ASDI down replaces the old kb < 60 stand-in: a CC 45-deg hit (raw kb ~90 -> 60.3, above the old 60 cut-off) stays grounded when down is held through hitlag, and is lifted when down is released on the last hitlag frame',
    ccHeld.crouch && ccHeld.kb >= 60 && ccHeld.kb < 80 && ccHeld.airFrames === 0 && ccRel.crouch && ccRel.airFrames > 0, JSON.stringify({ ccHeld, ccRel }));
}

// ---------- 78. ROADMAP M0-ATK-03: hit groups for multi-hit moves (VERIFIED 19b1af8) ----------
// Melee moves can hit the same victim more than once (drills, multi-hit jabs). `attacks[t].rehit` lists the attack frames at which
// a new hit group starts; a victim can be hit once per group. Every current move has no rehit and still hits exactly once.
{
  const pinnedHits = (type, setup) => {
    const g = boot(); ground(g); if (setup) setup(g);
    const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = 0; g.startAttack(a, type); let hits = 0, last = 0;
    for (let i = 0; i < 60; i++) { Object.assign(v, { x: a.x + 30, y: a.y, vx: 0, vy: 0, kbVx: 0, kbVy: 0, shielding: false, attackFrame: 0, hitstun: 0, action: null }); g.update(); if (v.hp !== last) { hits++; last = v.hp; } }
    return { hp: v.hp, hits };
  };
  const drill = g => { g.attacks.drill = { startup: 2, active: 9, recovery: 4, dmg: 2, bkb: 0, kbg: 0, angle: 0, rehit: [6, 9], hitboxes: [{ joint: 'body', dx: 20, dy: 0, r: 30 }] }; };
  const d = pinnedHits('drill', drill);
  check('M0-ATK-03: a dummy move with rehit [6, 9] (3 hit groups over active frames 3-11) hits a pinned victim 3 times for 2% each (6%)', d.hits === 3 && d.hp === 6, JSON.stringify(d));
  const once = {}; for (const t of ['jab', 'ftilt', 'utilt', 'dtilt', 'fsmash', 'usmash', 'dsmash', 'dashatk', 'nspecial', 'sspecial', 'dspecial']) once[t] = pinnedHits(t);
  check('M0-ATK-03 (guard): every current ground move hits a pinned victim exactly once for its listed damage',
    Object.entries(once).every(([t, r]) => r.hits === 1 && r.hp === g0.attacks[t].dmg), JSON.stringify(once));
}

// ---------- 79. ROADMAP M0-GRAB-03: throws as data with fighter overrides and a per-throw release frame (VERIFIED 8682b23) ----------
// `throwData(p, kind)` merges THROWS[kind] (each with `release`, default 8) with FIGHTERS[key].throws[kind]; stepAction's throw
// releases on that frame with those values. Measured: the frame the victim leaves 'grabbed' and the damage it takes.
{
  const throwRun = (kind, override) => {
    const g = boot(); ground(g); const a = p(g, 0), b = p(g, 1);
    if (override) a.s = Object.assign({}, a.s, { throws: override });
    b.x = a.x + 40; b.facing = -1; g.startAction(a, 'grab'); steps(g, 12);
    if (!(b.action && b.action.type === 'grabbed')) return { grabbed: false };
    const hp0 = b.hp; g.startAction(a, 'throw', { kind }); let rel = -1;
    for (let t = 1; t <= 24; t++) { g.update(); if (rel < 0 && !(b.action && b.action.type === 'grabbed')) rel = t; }
    return { grabbed: true, release: rel, dmg: b.hp - hp0 };
  };
  const base = {}; for (const k of ['fthrow', 'bthrow', 'uthrow', 'dthrow']) base[k] = throwRun(k);
  check('M0-GRAB-03 (guard): every throw releases on frame 8 with its THROWS damage (8/10/6/6)',
    base.fthrow.release === 8 && base.fthrow.dmg === 8 && base.bthrow.dmg === 10 && base.uthrow.dmg === 6 && base.dthrow.dmg === 6 && Object.values(base).every(r => r.release === 8), JSON.stringify(base));
  const ov = throwRun('fthrow', { fthrow: { dmg: 20, release: 12 } });
  check('M0-GRAB-03: a fighter override FIGHTERS[key].throws.fthrow = { dmg: 20, release: 12 } releases on frame 12 for 20%; the other throws keep their base values',
    ov.release === 12 && ov.dmg === 20 && throwRun('bthrow', { fthrow: { dmg: 20, release: 12 } }).dmg === 10, JSON.stringify(ov));
  const T = g0.opt('THROWS'), tdf = tryVal(() => boot().opt('throwData'));
  check('M0-GRAB-03: every THROWS entry has release 8 and throwData is a function',
    !!T && Object.values(T).every(x => x.release === 8) && typeof tdf === 'function', `${JSON.stringify(T)}, throwData ${typeof tdf}`);
}

// ---------- 80. ROADMAP M0-GRAB-02: dash grab (VERIFIED 55da166) ----------
// Melee: standing grab active frames 7-8 of 30; dash grab active 11-12 of 40 with longer reach (M2K's frame data). Ours has
// only the standing grab: Z while dashing starts the same 30-frame grab. Measured with the Z key on a grounded P1.
{
  const grabRun = (dash, dist) => {
    const g = boot(); ground(g); const a = p(g, 0), b = p(g, 1), pl = g.platforms()[0];
    a.x = pl.x + 120; a.facing = 1; b.x = pl.x + pl.w - 30;
    if (dash) { g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); g.keys.KeyD = true; steps(g, 14); g.keys.KeyD = false; }
    const vx0 = a.vx;
    if (dist) { b.x = a.x + dist; b.facing = -1; }
    g.keys.KeyZ = true; g.update(); g.keys.KeyZ = false;
    const type = a.action && a.action.type; let n = type ? 1 : 0, grabbedAt = -1;
    for (let t = 2; t <= 60; t++) { if (dist && !(b.action && b.action.type === 'grabbed')) { b.x = a.x + dist; b.y = a.y; } g.update(); if (grabbedAt < 0 && b.action && b.action.type === 'grabbed') grabbedAt = t; if (a.action && a.action.type === type) n = t; }
    return { vx0: +vx0.toFixed(1), type, frames: n, grabbedAt };
  };
  const st = grabRun(false), dg = grabRun(true), dgHit = grabRun(true, 62), stFar = grabRun(false, 62), stHit = grabRun(false, 40);
  check('M0-GRAB-02 (guard): Z standing still starts the 30-frame standing grab, catches at 40 units on frame 7-8 and misses at 62 units', st.type === 'grab' && st.frames === 29 && stFar.grabbedAt < 0 && (stHit.grabbedAt === 7 || stHit.grabbedAt === 8), `standing whiff ${JSON.stringify(st)} (29 updates = the 30-frame action counting the press frame), at 40 ${JSON.stringify(stHit)}, at 62 ${JSON.stringify(stFar)}`);
  check('M0-GRAB-02: Z while dashing starts ACTIONS.dashgrab, 40 frames on a whiff (28 frames of end lag after its active frames 11-12)', dg.type === 'dashgrab' && dg.frames === 39, JSON.stringify(dg) + ' (39 updates = a 40-frame action, same counting as the 29 of the standing grab)');
  check('M0-GRAB-02: the dash grab reaches a victim held 62 units ahead (standing grab reach 54) and catches on frame 11 or 12', dgHit.type === 'dashgrab' && (dgHit.grabbedAt === 11 || dgHit.grabbedAt === 12), JSON.stringify(dgHit));
}

// ---------- 81. ROADMAP M0-ATK-01: per-fighter landing lag (VERIFIED ad91fee, review 590135f) ----------
// Melee landing lag is per aerial AND per fighter. Ours is one table for everyone (AIR_LANDING_LAG). A move override
// FIGHTERS[key].moves[type].landingLag must win (L-cancel halves it, heavy still adds 6).
{
  const landLag = (move, lc, moves, heavy = false) => {
    const g = boot(); ground(g); const c = p(g, 0), pl = g.platforms()[0];
    if (moves) c.s = Object.assign({}, c.s, { moves });
    Object.assign(c, { y: pl.y - 70, onGround: false, vy: 0, vx: 0, jumps: 1 }); g.update();
    g.startAttack(c, move, heavy); c.vy = 3;
    let landed = -1, lag = 0;
    for (let f = 0; f < 80; f++) { g.keys.KeyL = lc && f === 1; g.update(); if (landed < 0 && c.onGround) landed = f; if (landed >= 0) { if (c.action && c.action.type === 'landing') lag++; else if (f > landed) break; } }
    g.keys.KeyL = false; return lag;
  };
  const base = [landLag('nair', false), landLag('nair', true)], ov = { nair: { landingLag: 30 } };
  const o = [landLag('nair', false, ov), landLag('nair', true, ov), landLag('nair', false, ov, true), landLag('fair', false, ov)];
  check('M0-ATK-01 (guard): Stick nair landing lag 14, L-cancelled 7', base[0] === 14 && base[1] === 7, JSON.stringify(base));
  check('M0-ATK-01: a move override moves.nair.landingLag = 30 gives nair 30 / L-cancelled 15 / heavy 36, and leaves fair at its table value (22)',
    o[0] === 30 && o[1] === 15 && o[2] === 36 && o[3] === 22, JSON.stringify(o));
}

// ---------- 82. ROADMAP M0-MOV-01: per-fighter jumpsquat, hop height decided at takeoff (VERIFIED 3101808 except the hop read: M0-MOV-01b assigned at 4db19d1) ----------
// Melee: jumpsquat length is per character, and the hop is a short hop iff jump is no longer held on the last jumpsquat frame
// (no late-release window after takeoff). Targets (ROADMAP): Stick 4, Zip 3, Brick 6 frames on the ground, counting the press frame.
// Today every fighter leaves the ground on the 3rd update and a release up to 4 frames after takeoff still gives a short hop.
{
  const hop = (fighter, holdFrames) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), y0 = a.y; let off = -1, minY = a.y;
    for (let i = 1; i <= 70; i++) { g.keys.KeyW = i <= holdFrames; g.update(); if (off < 0 && !a.onGround) off = i; minY = Math.min(minY, a.y); }
    g.keys.KeyW = false; return { off, rise: Math.round(y0 - minY) };
  };
  const JS = { stick: 4, zip: 3, brick: 6 }, r = {};
  for (const f of Object.keys(JS)) {
    const n = JS[f];
    r[f] = { full: hop(f, 30), lastSquat: hop(f, n - 1), afterTakeoff: hop(f, n + 2), squatOnly: hop(f, n) };
  }
  check('M0-MOV-01: jumpsquat per fighter: holding jump leaves the ground on update jumpsquat + 1 (Stick 5, Zip 4, Brick 7)',
    Object.keys(JS).every(f => r[f].full.off === JS[f] + 1), JSON.stringify(Object.fromEntries(Object.entries(r).map(([f, x]) => [f, x.full.off]))));
  check('M0-MOV-01: hop height decided at takeoff: held through the last jumpsquat frame and released 1 frame after takeoff = full hop (rise within 5 of holding); released on the last jumpsquat frame (held for jumpsquat - 1 updates) = short hop (rise at most 70% of full)',
    Object.keys(JS).every(f => Math.abs(r[f].afterTakeoff.rise - r[f].full.rise) <= 5 && r[f].lastSquat.rise <= r[f].full.rise * 0.7),
    JSON.stringify(Object.fromEntries(Object.entries(r).map(([f, x]) => [f, [x.full.rise, x.lastSquat.rise, x.afterTakeoff.rise]]))) + ' (full, released on last squat frame, released 1 after takeoff)');
  // Review 4db19d1: 3101808 stores `p.squatHeld = !!inp.jump` on every jumpsquat update INCLUDING the takeoff update (jumpsquat + 1),
  // so holding exactly the jumpsquat frames (1..n) and releasing on the takeoff update gives a short hop (Stick 91, want 197).
  check('M0-MOV-01b: the hop is read on the last jumpsquat frame, not the takeoff update: jump held on updates 1..jumpsquat only (released on the takeoff update) = full hop (rise within 5 of holding)',
    Object.keys(JS).every(f => Math.abs(r[f].squatOnly.rise - r[f].full.rise) <= 5),
    JSON.stringify(Object.fromEntries(Object.entries(r).map(([f, x]) => [f, [x.full.rise, x.squatOnly.rise]]))) + ' (full, held for exactly jumpsquat updates)');
  const js = tryVal(() => boot().FIGHTERS);
  check('M0-MOV-01: FIGHTERS[key].jumpsquat is 4 / 3 / 6 for stick / zip / brick', !!js && js.stick.jumpsquat === 4 && js.zip.jumpsquat === 3 && js.brick.jumpsquat === 6,
    js ? `${js.stick.jumpsquat}/${js.zip.jumpsquat}/${js.brick.jumpsquat}` : 'n/a');
}

// ---------- 83. ROADMAP M0-INPUT-02: one STICK threshold table for every stick / trigger read (VERIFIED 4db19d1; M0-INPUT-02b fix-up assigned at 4db19d1) ----------
// Every analog threshold in sampleP1Input and pollPadButtons comes from `STICK` (exact keys below), with today's values, so
// M1 can retune them (Melee walk/dash/tilt ranges) in one place. Behaviour: changing STICK.smash changes when the touch stick dashes.
{
  const body = name => { const i = html.indexOf('function ' + name + '('); const j = html.indexOf('\nfunction ', i + 10); return i < 0 ? '' : html.slice(i, j).replace(/\/\/[^\n]*/g, ''); };
  const lit = /(^|[^\w.])0\.(12|15|3|35|5|6|7)(?![\d])/g;
  const found = ['sampleP1Input', 'pollPadButtons'].map(n => [n, (body(n).match(lit) || []).map(x => x.trim())]);
  const S = g0.opt('STICK'), WANT = { activeTouch: 0.12, deadzone: 0.15, move: 0.12, tilt: 0.35, smash: 0.6, cstick: 0.7, trigger: 0.3, button: 0.5 };
  check('M0-INPUT-02: STICK holds { activeTouch 0.12, deadzone 0.15, move 0.12, tilt 0.35, smash 0.6, cstick 0.7, trigger 0.3, button 0.5 } and sampleP1Input / pollPadButtons contain no literal threshold',
    !!S && Object.entries(WANT).every(([k, v]) => S[k] === v) && found.every(([, l]) => l.length === 0), `STICK ${JSON.stringify(S)}; literals ${JSON.stringify(found)}`);
  const dashWith = smash => {
    const g = boot(); ground(g); const a = p(g, 0); const ST = g.opt('STICK'); if (ST && smash !== undefined) ST.smash = smash;
    g.setJoy(0.7, 0); steps(g, 10); const vx = Math.abs(a.vx); g.setJoy(0, 0); return vx > a.s.walk + 0.5 ? 'dash' : 'walk';
  };
  const d0 = dashWith(), d1 = dashWith(0.9);
  check('M0-INPUT-02 (guard): a 0.7 touch-stick push dashes (default threshold 0.6)', d0 === 'dash', d0);
  check('M0-INPUT-02: the threshold is read from the table: with STICK.smash = 0.9 the same 0.7 push walks', d1 === 'walk', d1);
  // Review 4db19d1: 4db19d1 also replaced same-VALUE literals outside the two input functions with unrelated keys: the particle colour
  // dice in spawnParticles (> STICK.button), the air dodge direction deadzone in controlPlayer (> STICK.trigger, 3x), the ledge getup /
  // drop stick test in ledgeOptions (> STICK.trigger, 2x) and the throw direction in actionInput (> STICK.button, 2x). Retuning the pad
  // trigger or button threshold in M1 would then silently change air dodges, ledge options, throws and particle colours.
  const outside = ['spawnParticles', 'controlPlayer', 'ledgeOptions', 'actionInput'].map(n => [n, (body(n).match(/STICK\.\w+/g) || [])]).filter(([, l]) => l.length);
  const adMag = (() => {
    const g = boot(); ground(g); const a = p(g, 0), pl = g.platforms()[0]; const ST = g.opt('STICK'); if (ST) { ST.trigger = 0.95; ST.button = 0.95; }
    Object.assign(a, { y: pl.y - 300, onGround: false, vx: 0, vy: 0 }); g.update();
    g.setJoy(0.5, 0.5); g.update(); g.keys.ShiftLeft = true; g.update(); g.keys.ShiftLeft = false; g.setJoy(0, 0);
    return a.action && a.action.type === 'airdodge' ? a.action.mag : 'no airdodge';
  })();
  check('M0-INPUT-02b: STICK is read only by sampleP1Input / pollPadButtons (spawnParticles, controlPlayer, ledgeOptions, actionInput use their own literals), and with STICK.trigger = STICK.button = 0.95 a 0.71 stick air dodge still goes diagonally (mag 1)',
    outside.length === 0 && adMag === 1, `STICK outside the input functions: ${JSON.stringify(outside)}; air dodge mag ${adMag}`);
}

// ---------- 84. ROADMAP M0-MOV-02b: per-fighter air jumps (VERIFIED f30bffa); [BACKLOG] M0-MOV-02c: Melee air friction (TODO until assigned and verified) ----------
// Melee: the number of midair jumps is per character (Puff 5 later), and air friction only applies when the stick is not held
// sideways (or input is ignored, e.g. hitstun) (SmashWiki "Air friction"). Ours: `jumps` is hard-coded 2/1 in 8 places, and
// `p.vx *= airFriction` runs every airborne frame, so holding forward tops out at 4.9 instead of airMax 5.0.
{
  const airJumpsUsed = n => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); const a = p(g, 0);   // fd: no soft platform to land on mid-test
    if (n !== undefined) a.s = Object.assign({}, a.s, { airJumps: n });
    g.keys.KeyW = true; steps(g, 12); g.keys.KeyW = false; steps(g, 2);
    let used = 0;
    for (let k = 0; k < 8; k++) { const vy0 = a.vy; g.keys.KeyW = true; g.update(); g.keys.KeyW = false; if (!a.onGround && a.vy < vy0 - 3) used++; steps(g, 6); if (a.onGround) break; }   // owner 2026-12-05: a landing on the press frame also drops vy to 0; don't count it
    steps(g, 200); const landedJumps = a.jumps;
    return { used, landedJumps };
  };
  const def = airJumpsUsed(), three = airJumpsUsed(3);
  check('M0-MOV-02b (guard): Stick gets exactly 1 midair jump per airtime', def.used === 1, JSON.stringify(def));
  check('M0-MOV-02b: FIGHTERS[key].airJumps sets the midair jumps: airJumps 3 -> 3 double jumps in one airtime, and landing restores 1 + airJumps (4)',
    three.used === 3 && three.landedJumps === 4, JSON.stringify(three));
  const fj = tryVal(() => boot().FIGHTERS);
  check('M0-MOV-02b: FIGHTERS stick / brick / zip have airJumps 1', !!fj && ['stick', 'brick', 'zip'].every(k => fj[k].airJumps === 1), fj ? ['stick', 'brick', 'zip'].map(k => fj[k].airJumps).join('/') : 'n/a');
  const drift = (key, hitstun) => {
    const g = boot(); ground(g); const a = p(g, 0), pl = g.platforms()[0];
    Object.assign(a, { y: pl.y - 500, onGround: false, vy: -2, vx: 3, jumps: 1, hitstun: hitstun ? 30 : 0 });
    if (key) g.keys[key] = true; let vx = 0; for (let i = 0; i < 20; i++) { a.y = Math.min(a.y, pl.y - 300); g.update(); vx = a.vx; } if (key) g.keys[key] = false;
    return +vx.toFixed(3);
  };
  const held = drift('KeyD'), neutral = drift(), stunHeld = drift('KeyD', true);
  check('M0-HIT-09b (was M0-MOV-02c): holding forward in the air reaches airMax exactly (5.000, no air friction while the stick is held)', held === 5, `held ${held}`);
  check('M0-MOV-02c (guard): with the stick neutral, or in hitstun with the stick held, air friction still slows the drift (below 3 after 20 frames)', neutral < 3 && stunHeld < 3, `neutral ${neutral}, hitstun + held ${stunHeld}`);
}

// ---------- 85. ROADMAP M0-DEF-03: Melee roll / spot dodge / air dodge frame data, per fighter (assigned at 4db19d1, TODO until verified) ----------
// Melee (SmashWiki Roll / Spot dodge / Air dodge tables): roll intangible 4-19 of 31 for most of the cast (Yoshi 34), spot dodge
// 2-15 of 22 for light fighters, 2-18 of 27 (Marth), 3-20 of 32 (Zelda), air dodge 4-29 of 49. Ours: roll 4-16 of 22, spot dodge
// 2-16 of 22, air dodge 4-20 of 30, the same for every fighter. Targets: Stick roll 4-19/31, spot 2-18/27; Zip roll 4-19/31,
// spot 2-15/22; Brick roll 4-19/34, spot 3-20/32; air dodge 4-29/49 for all. Roll distance stays about 74 units.
// Measured: the action's frame counter (a.t) on every update while it runs, and isIntangible() on each of those frames.
{
  const dodge = (fighter, type) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), pl = g.platforms()[0]; a.x = pl.x + pl.w / 2;
    if (type === 'airdodge') Object.assign(a, { y: pl.y - 500, onGround: false, vx: 0, vy: 0 });
    const x0 = a.x; g.startAction(a, type, type === 'roll' ? { dir: 1 } : {});
    let last = 0, inv = [];
    for (let i = 0; i < 80; i++) { if (type === 'airdodge') a.y = Math.min(a.y, pl.y - 300); g.update(); if (!(a.action && a.action.type === type)) break; last = a.action.t; if (g.isIntangible(a)) inv.push(a.action.t); }
    return { dur: last + 1, inv: inv.length ? [inv[0], inv[inv.length - 1]] : null, dist: Math.round(Math.abs(a.x - x0)) };
  };
  const WANT = { stick: { roll: [31, 4, 19], spotdodge: [27, 2, 18] }, zip: { roll: [31, 4, 19], spotdodge: [22, 2, 15] }, brick: { roll: [34, 4, 19], spotdodge: [32, 3, 20] } };
  const r = {}; for (const f of Object.keys(WANT)) r[f] = { roll: dodge(f, 'roll'), spotdodge: dodge(f, 'spotdodge'), airdodge: dodge(f, 'airdodge') };
  const ok = (m, w) => m.dur === w[0] && m.inv && m.inv[0] === w[1] && m.inv[1] === w[2];
  check('M0-DEF-03 (guard): the frame-counter convention: Stick spot dodge today measures 22 frames, intangible 2-16 (= ACTIONS)', (() => { const A = g0.opt('ACTIONS'); return A.spotdodge.dur !== 22 || ok(r.stick.spotdodge, [22, 2, 16]) || ok(r.stick.spotdodge, WANT.stick.spotdodge); })(), JSON.stringify(r.stick.spotdodge));
  check('M0-DEF-03: roll and spot dodge per fighter: Stick 31 (4-19) / 27 (2-18), Zip 31 (4-19) / 22 (2-15), Brick 34 (4-19) / 32 (3-20)',
    Object.keys(WANT).every(f => ok(r[f].roll, WANT[f].roll) && ok(r[f].spotdodge, WANT[f].spotdodge)), JSON.stringify(Object.fromEntries(Object.entries(r).map(([f, x]) => [f, { roll: x.roll, spot: x.spotdodge }]))));
  check('M0-DEF-03: air dodge 49 frames, intangible 4-29, every fighter', Object.keys(WANT).every(f => ok(r[f].airdodge, [49, 4, 29])), JSON.stringify(Object.fromEntries(Object.entries(r).map(([f, x]) => [f, x.airdodge]))));
  check('M0-DEF-03 (guard): a roll still travels 70-78 units for every fighter', Object.keys(WANT).every(f => r[f].roll.dist >= 70 && r[f].roll.dist <= 78), Object.keys(WANT).map(f => f + ' ' + r[f].roll.dist).join(', '));
}

// ---------- 86. ROADMAP M0-DEF-04: wavedash length by fighter traction (assigned at 4db19d1, TODO until verified) ----------
// Melee: a wavedash slides farther on low-traction characters. Ours: every fighter slides the same distance (the slide uses one
// friction, 0.92). Target: per-fighter `slideFriction` (exact) Zip 0.94 > Stick 0.92 > Brick 0.89, so the wavedash is longest for Zip,
// shortest for Brick, at least 8 units apart; the air dodge impulse and the 10-frame wavedash landing stay as they are.
{
  const wavedash = fighter => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), pl = g.platforms()[0]; a.x = pl.x + 200; const x0 = a.x;
    g.keys.ArrowUp = true; for (let i = 0; i < 10 && a.onGround; i++) g.update(); g.update(); g.keys.ArrowUp = false;
    g.keys.ArrowDown = true; g.keys.ArrowRight = true; g.keys.ShiftLeft = true; g.update(); g.keys.ShiftLeft = false; g.keys.ArrowDown = false; g.keys.ArrowRight = false;
    let lag = 0; for (let i = 0; i < 80 && !(a.onGround && !a.action && Math.abs(a.vx) < 0.05); i++) { g.update(); if (a.action && a.action.type === 'landing') lag++; }
    return { dist: Math.round(a.x - x0), lag };
  };
  const r = { zip: wavedash('zip'), stick: wavedash('stick'), brick: wavedash('brick') };
  check('M0-DEF-04 (guard): every fighter can wavedash (slides 40+ units) with a 10-frame landing', Object.values(r).every(x => x.dist >= 40 && x.lag === 10), JSON.stringify(r));
  check('M0-DEF-04: wavedash length by traction: Zip > Stick > Brick, each at least 8 units apart', r.zip.dist >= r.stick.dist + 8 && r.stick.dist >= r.brick.dist + 8, JSON.stringify(r));
}

// ---------- 87. ROADMAP M0-LEDGE-01: Melee ledge intangibility on every grab, 29-frame regrab lock (VERIFIED 859151f at review 859151f) ----------
// Melee (SmashWiki Edge / Ledgestall / Haxdash): grabbing the ledge gives intangibility for the 7-frame catch plus 30 frames (37), on
// EVERY grab (refreshing it is what ledgestalling is), and after letting go the ledge can't be regrabbed for 29 frames. Ours: 30
// frames on the first grab per airtime only, 20-frame regrab lock after a drop. (The ledge-grab limit belongs to the rule sets, M3-RULE-05.)
{
  const run = () => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), pl = g.platforms()[0];
    const toLedge = () => Object.assign(a, { x: pl.x - 8, y: pl.y - 10, onGround: false, vx: 0, vy: 2, action: null, attackFrame: 0 });
    toLedge(); for (let i = 0; i < 12 && !a.ledge; i++) g.update();
    const grabbed1 = a.ledge; let inv1 = 0; for (let i = 0; i < 60 && a.ledge; i++) { if (g.isIntangible(a)) inv1++; g.update(); if (i === 45) break; }
    // drop, then keep offering the ledge every frame: the first frame it is taken again = the regrab lock
    g.keys.KeyS = true; g.update(); g.keys.KeyS = false; const dropped = !a.ledge;
    let relock = -1; for (let t = 1; t <= 60; t++) { if (!a.ledge) { a.x = pl.x - 8; a.y = pl.y - 10; a.vy = 2; a.vx = 0; } g.update(); if (a.ledge) { relock = t; break; } }
    let inv2 = 0; for (let i = 0; i < 60 && a.ledge; i++) { if (g.isIntangible(a)) inv2++; g.update(); if (i === 45) break; }
    return { grabbed1, inv1, dropped, relock, inv2 };
  };
  const r = run();
  check('M0-LEDGE-01 (guard): the setup grabs the ledge, drops with down and regrabs', r.grabbed1 && r.dropped && r.relock > 0, JSON.stringify(r));
  check('M0-LEDGE-01: every ledge grab is intangible for 37 frames (7-frame catch + 30), the regrab too', r.inv1 === 37 && r.inv2 === 37, JSON.stringify(r));
  check('M0-LEDGE-01: after a drop the ledge is taken again on frame 29 or 30 at the earliest (29-frame regrab lock; today 20)', r.relock === 29 || r.relock === 30, JSON.stringify(r));
}

// ---------- 88. ROADMAP M0-ATK-04: per-circle hit data, lowest circle wins (assigned at 859151f, TODO until verified) ----------
// Melee: when several hitboxes of one move overlap the victim, the lowest hitbox ID wins (sweet spot vs sour spot, Marth's tipper).
// Ours: any active circle hits with the move's single dmg/bkb/kbg/angle. Target: a circle may carry its own dmg / bkb / kbg / angle
// (merged before heavy / charge / fighter power); on overlap the lowest-index circle's values are used.
{
  const tip = g => { g.attacks.tipper = { startup: 2, active: 6, recovery: 6, dmg: 5, bkb: 10, kbg: 50, angle: 45,
    hitboxes: [{ joint: 'body', dx: 40, dy: 0, r: 12, dmg: 20, kbg: 120 }, { joint: 'body', dx: 20, dy: 0, r: 30 }] }; };
  const hitAt = dx => {
    const g = boot(); ground(g); tip(g); const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = 0; g.startAttack(a, 'tipper');
    for (let i = 0; i < 20; i++) { Object.assign(v, { x: a.x + dx, y: a.y, vx: 0, vy: 0, kbVx: 0, kbVy: 0, shielding: false, attackFrame: 0, hitstun: 0, action: null }); g.update(); if (v.hp) break; }
    return v.hp;
  };
  const both = hitAt(40), sourOnly = hitAt(5);
  check('M0-ATK-04: a victim overlapped by the sweet circle (index 0, dmg 20) and the sour one takes the sweet 20%; a victim only in the sour circle takes the move\'s 5%',
    both === 20 && sourOnly === 5, `both circles ${both}%, sour only ${sourOnly}%`);
  const hc = tryVal(() => boot().opt('hitCircle'));
  check('M0-ATK-04: function hitCircle exists (returns the lowest overlapping active circle index, -1 for none) and hitTest uses it', typeof hc === 'function' && /function hitTest[\s\S]{0,300}hitCircle\(/.test(html), typeof hc);
}

// ---------- 89. ROADMAP M0-DEF-02b: shield pushback grows with damage, grounded attacker pushed too (assigned at 859151f, TODO until verified) ----------
// Melee (full press; ssbm_utils on_hit.rs): defender pushback velocity = (floor(d) * 0.09 + 0.4) * 0.6 Melee units/frame, capped at 2.0;
// attacker = floor(d) * 0.07 + 0.02. With the GDD scale (5.26 ours per Melee unit): defender 0.284 d + 1.26 (cap 10.5), attacker 0.368 d + 0.105.
// Ours: a flat `victim.vx += dir * 2.5` for every hit and nothing for the attacker. Measured: distance each player slides in 40 frames.
{
  const push = dmg => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0]; v.x = pl.x + pl.w / 2; a.x = v.x + 40; a.facing = -1;
    g.keys.KeyL = true; steps(g, 5); const vx0 = v.x, ax0 = a.x;
    g.opt('applyHit')(a, v, dmg, 20, 45, 100); steps(g, 40); g.keys.KeyL = false;
    return { def: Math.round(Math.abs(v.x - vx0) * 10) / 10, att: Math.round((a.x - ax0) * 10) / 10 };
  };
  const r = { d5: push(5), d12: push(12), d20: push(20) };
  check('M0-DEF-02b: defender pushback grows with damage: 20% slides at least 1.5x as far as 5%, and 12% lies in between', r.d20.def >= r.d5.def * 1.5 && r.d12.def > r.d5.def && r.d12.def < r.d20.def, JSON.stringify(r));
  check('M0-DEF-02b: a grounded attacker hitting a shield is pushed away from it (12%: 5+ units)', r.d12.att >= 5, JSON.stringify(r));
}

// ---------- 90. [READY] ROADMAP M1-ENG-03: event bus between sim and presentation (critical path) (TODO until assigned and verified) ----------
// The sim step (simStep and its callees) must not call SFX, MUSIC, spawnParticles or spawnBlood directly: it calls
// emit(type, ...args), and presentEvents() plays the frame's events after the step (`function update() { simStep(); presentEvents(); }`).
// With presentation switched off (PRESENT.on = false) the sim must produce the same state, frame by frame.
{
  const fnBody = name => { const i = html.indexOf('\nfunction ' + name + '('); if (i < 0) return null; const j = html.indexOf('\nfunction ', i + 5); return html.slice(i, j).replace(/\/\/[^\n]*/g, ''); };
  const SIM = ['simStep', 'controlPlayer', 'applyHit', 'stepAction', 'onLand', 'shieldBreak', 'koEffects', 'wallJump', 'ledgeOptions', 'actionInput', 'startAttack', 'startAction', 'releaseGrab'];
  const direct = /SFX\.|MUSIC\.|spawnParticles\(|spawnBlood\(/g;
  const hits = SIM.map(n => [n, fnBody(n)]).map(([n, b]) => [n, b === null ? (n === 'simStep' ? 'missing' : 0) : (b.match(direct) || []).length]).filter(([, c]) => c);
  const upd = fnBody('update') || '';
  check('M1-ENG-03: simStep and its callees make no direct SFX / MUSIC / spawnParticles / spawnBlood call, and update() is simStep() + presentEvents()',
    hits.length === 0 && /simStep\(\)[\s\S]{0,40}presentEvents\(\)/.test(upd), `direct calls: ${JSON.stringify(hits)}; today update() itself has ${(upd.match(direct) || []).length}`);
  // identical state with presentation on and off: scripted inputs, CPU off (the CPU still shares Math.random with cosmetics, M4-DET-01)
  const trace = presentOn => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'brick', level: 1, blood: true, stage: 'battlefield' } }); g.setCpu(false);
    const P = tryVal(() => g.opt('PRESENT')); if (!P && !presentOn) return null; if (P) P.on = presentOn;
    const keys = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ']; let r = 4242; const rnd = () => ((r = (r * 1103515245 + 12345) >>> 0) / 4294967296);
    const out = []; let peak = 0;   // review a1c97ab: "hits happen" = some percent at any frame (end-of-run percent was fragile: a KO resets it)
    for (let f = 0; f < 1500; f++) {
      if (f % 5 === 0) for (const k of keys) g.keys[k] = rnd() < 0.3;
      if (f % 300 === 150) { const b = p(g, 1); b.x = p(g, 0).x + 30; }   // bring the opponent in so hits, grabs and KOs happen
      if (f === 1200) { const b = p(g, 1); b.x = -5000; }   // force one KO (koEffects: blood, ko sfx, music sting) through the bus
      g.update();
      out.push(g.players.map(q => [q.x, q.y, q.vx, q.vy, q.hp, q.stocks, q.hitstun, q.action && q.action.type, q.attackType].join(',')).join('|'));
      for (const q of g.players) peak = Math.max(peak, q.hp);
    }
    keys.forEach(k => { g.keys[k] = false; });
    return { out, peak, dmg: g.players.map(q => q.hp + ((tryVal(() => g.opt('START_STOCKS')) || 3) - q.stocks) * 1000) };
  };
  const on = trace(true), off = trace(false);
  const firstDiff = off ? on.out.findIndex((x, i) => x !== off.out[i]) : -2;
  check('M1-ENG-03: with PRESENT.on = false the sim state is identical on all 1,500 frames of a scripted fight (hits, blood, KOs happen)',
    off !== null && firstDiff === -1 && on.peak > 0 && on.dmg.some(d => d >= 1000), off === null ? 'PRESENT missing' : `first differing frame ${firstDiff}, peak percent ${on.peak}, damage/stocks ${JSON.stringify(on.dmg)}`);
}

// ---------- 91. [READY] ROADMAP M1-HIT-03: meteor cancel (TODO until assigned and verified) ----------
// Melee: a hit whose angle is in the meteor band (260-280) can be cancelled with a jump or up-B from 8 frames after hitlag ends
// (SmashWiki Spike / SSBM game mechanics). Other downward angles are spikes and can't be cancelled. Ours: no meteor cancel.
{
  const meteor = (angle, pressAt, upB) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0];
    Object.assign(v, { x: pl.x + pl.w / 2, y: pl.y - 420, onGround: false, vx: 0, vy: 0, jumps: 1 });
    Object.assign(a, { x: v.x + 10, y: v.y - 60, onGround: false, facing: -1 });
    g.opt('applyHit')(a, v, 12, 40, angle, 100);
    let hl = 0; while (v.hitstop > 0 && hl < 30) { g.update(); hl++; }
    let cancelled = false, stunAt = null;
    for (let t = 1; t <= 30; t++) {
      g.keys.KeyW = t === pressAt || (upB && t > pressAt && t <= pressAt + 2);   // up-B: up held while B resolves
      g.keys.KeyK = upB && t === pressAt;
      g.update(); g.keys.KeyW = false; g.keys.KeyK = false;
      if (t === pressAt + 1) stunAt = v.hitstun;
      if (t > pressAt && t <= pressAt + 4 && v.hitstun === 0 && (v.vy < -5 || v.attackType === 'uspecial') && Math.abs(v.kbVy) < 0.01 && stunAt === 0) cancelled = true;
    }
    return { hitlag: hl, cancelled, stunAt };
  };
  const jump8 = meteor(270, 8), jump3 = meteor(270, 3), upB8 = meteor(270, 8, true), spike = meteor(290, 8);
  check('M1-HIT-03: a 270-degree hit can be cancelled by a jump 8 frames after hitlag ends (and by up-B), not 3 frames after',
    jump8.cancelled && upB8.cancelled && !jump3.cancelled, JSON.stringify({ jump8, upB8, jump3 }));
  check('M1-HIT-03 (guard): a 290-degree hit (spike) is never cancelled by a jump 8 frames after hitlag', !spike.cancelled, JSON.stringify(spike));
}

// ---------- 92. [READY] ROADMAP M1-DEF-05: shield release lag (TODO until assigned and verified) ----------
// Melee: letting go of the shield (without shielding a hit) costs 15 frames of shield drop lag, which can be jump-cancelled
// (SmashWiki "Shield drop lag", "Out of shield"). Ours: releasing the shield is instant.
// Measured: the earliest update after the release (release update = 1) on which a fresh A press starts an attack / Z starts a grab /
// up starts a jump.
{
  const firstAfter = (key, done, k0 = 1) => {
    for (let k = k0; k <= 30; k++) {
      const g = boot(); ground(g); const a = p(g, 0);
      g.keys.KeyL = true; steps(g, 10); g.keys.KeyL = false;
      for (let t = 1; t <= k; t++) { g.keys[key] = t === k; g.update(); }
      g.keys[key] = false; steps(g, 3);
      if (done(a)) return k;
    }
    return null;
  };
  const atk = firstAfter('KeyJ', a => a.attackFrame > 0 || (a.attackType && a.attackType !== null)), grab = firstAfter('KeyZ', a => !!(a.action && /grab|hold/.test(a.action.type)), 2), jump = firstAfter('KeyW', a => a.jumpsquat > 0 || !a.onGround);
  check('M1-DEF-05: after letting go of the shield an A press first works on update 16 (15 frames of shield drop lag), a Z grab too (Z on the release update itself is a shield grab and stays allowed)', atk === 16 && grab === 16, `A ${atk}, Z ${grab}, jump ${jump}`);
  check('M1-DEF-05 (guard): jumping right after letting go of the shield works on the first frames (shield drop lag is jump-cancellable)', jump !== null && jump <= 2, `jump ${jump}`);
}

// ---------- 93. [READY] ROADMAP M1-MOV-06: teeter at platform edges (TODO until assigned and verified) ----------
// Melee: walking slowly into an edge stops you there (teeter); a fast walk, dash or run goes off. Until the walk-speed bands of
// M1-MOV-03 exist, "slow" = an analog stick held below 0.8 (touch / pad) without dashing; the keyboard walk (full tilt) goes off.
{
  const edgeRun = (mode, plat = 0) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'battlefield' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), b = p(g, 1), pl = g.platforms()[plat]; b.x = pl.x + 10; a.x = pl.x + pl.w - 60; a.y = pl.y - 40; a.onGround = true; a.vx = 0; a.facing = 1; g.update();
    if (mode === 'touch') g.setJoy(0.4, 0); else if (mode === 'key') g.keys.KeyD = true; else { g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); g.keys.KeyD = true; }
    let fell = -1; for (let i = 0; i < 120; i++) { g.update(); if (fell < 0 && !a.onGround) fell = i; }
    const pose = typeof poseOf === 'function' && a.onGround ? poseOf(g, a) : null;
    g.setJoy(0, 0); g.keys.KeyD = false;
    const gi = boot(); ground(gi); steps(gi, 10); const idle = poseOf(gi, p(gi, 0));
    const moved = pose ? pose.filter((pt, k) => Math.hypot(pt[0] - idle[k][0], pt[1] - idle[k][1]) > 3).length : 0;
    return { fell, edgeGap: Math.round((pl.x + pl.w) - a.x), jointsOffIdle: moved };
  };
  const t = edgeRun('touch'), tSoft = edgeRun('touch', 2), k = edgeRun('key'), d = edgeRun('dash');
  check('M1-MOV-06: a slow analog walk (stick 0.4) into the main stage edge and a soft platform edge stays on for 120 frames, in a teeter pose (2+ joints 3+ units off idle)',
    t.fell < 0 && tSoft.fell < 0 && t.jointsOffIdle >= 2, JSON.stringify({ main: t, soft: tSoft }));
  check('M1-MOV-06 (guard): a keyboard (full) walk and a dash still go off the edge', k.fell >= 0 && d.fell >= 0, JSON.stringify({ key: k, dash: d }));
}

// ---------- 94. [READY] ROADMAP M1-ATK-11: stale-move negation, Melee rules (TODO until assigned and verified) ----------
// Melee (SmashWiki "Stale-move negation" / "Fresh"; ssbm_utils staled_damage): a 9-entry queue per player of the moves that
// connected (most recent first); the damage dealt is reduced by 0.09, 0.08, ..., 0.01 for each queue slot holding the same move.
// Melee has NO freshness bonus (that is Brawl+), knockback uses the move's unstaled damage (the victim's percent still rises
// by the staled amount), shield hits don't enter the queue, and losing a stock clears the KO'd player's queue.
{
  const run = (seq, opts = {}) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), v = p(g, 1), pl = g.platforms()[0]; a.x = pl.x + pl.w / 2; a.facing = 1;
    const out = [];
    for (const type of seq) {
      if (type === 'KO') { const x = a.x; a.x = -500; g.update(); a.x = x; a.y = pl.y - 40; a.vy = 0; a.onGround = true; a.action = null; a.intangible = 0; a.invincible = 0; steps(g, 5); continue; }
      v.hp = 0; g.startAttack(a, type); let got = null, kb = null;
      for (let i = 0; i < 40; i++) {
        Object.assign(v, { x: a.x + 30, y: a.y, vx: 0, vy: 0, kbVx: 0, kbVy: 0, shielding: !!opts.shield, attackFrame: 0, hitstun: 0, action: null, intangible: 0, invincible: 0 });
        const before = v.hp; g.update();
        if (got === null && v.hp !== before) { got = +(v.hp - before).toFixed(2); kb = +v.lastKB.toFixed(2); }
      }
      steps(g, 10); out.push({ type, got, kb });
    }
    return { out, queue: tryVal(() => a.staleQueue.slice()) };
  };
  const nine = run(Array(10).fill('fsmash'));
  const D = g0.attacks.fsmash.dmg, want = [0, 0.09, 0.17, 0.24, 0.30, 0.35, 0.39, 0.42, 0.44, 0.45].map(r => +(D * (1 - r)).toFixed(2));   // 16 -> 16, 14.56, ... 8.8 (reads the table: M0-HIT-09c makes fsmash 18)
  const dmg = nine.out.map(x => x.got);
  check(`M1-ATK-11: 10 fsmashes in a row deal ${want.join(', ')} (0.09 .. 0.01 per queue slot, no freshness bonus)`,
    dmg.every((d, i) => d !== null && Math.abs(d - want[i]) < 0.02), JSON.stringify(dmg));
  const kbFresh = nine.out[0].kb, kbStale = nine.out[9].kb;
  check('M1-ATK-11: knockback uses the unstaled damage: the 10th fsmash (victim reset to 0%) launches within 2 KB units of the KB of the same move fresh at the same post-hit percent',
    (() => { const k = tryVal(() => g0.opt('meleeKB')(want[9], D, g0.attacks.fsmash.bkb, g0.attacks.fsmash.kbg, 100)); return kbStale !== null && k !== undefined && Math.abs(kbStale - k) < 2; })(), `fresh ${kbFresh}, 10th ${kbStale}`);
  const mixed = run(['fsmash', 'fsmash', 'jab', 'KO', 'fsmash']);
  check('M1-ATK-11: a different move is unaffected (jab at its table damage after two fsmashes) and losing a stock clears the queue (fsmash fresh again)',
    mixed.out[1].got === want[1] && mixed.out[2].got === g0.attacks.jab.dmg && mixed.out[3] && mixed.out[3].got === D, JSON.stringify(mixed.out.map(x => x.type + ':' + x.got)));
  const sh = run(['fsmash', 'fsmash'], { shield: true });
  check('M1-ATK-11: hits on a shield don\'t enter the queue (staleQueue stays empty after two shielded fsmashes)', Array.isArray(sh.queue) && sh.queue.length === 0, JSON.stringify(sh.queue));
  // M1-ATK-11b (review eb6e746): the queue entry must be made when the move connects, not when the move runs to its natural end.
  // eb6e746 deferred the push to the natural end (pendingStale): an aerial that lands (or a move interrupted by a hit or a KO)
  // never entered the queue at its hit, and the leftover entry was pushed later at the end of an unrelated (even whiffed) move.
  const atk11b = (() => {
    const mk = () => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
      const a = p(g, 0), v = p(g, 1), pl = g.platforms()[0]; a.x = pl.x + pl.w / 2; a.facing = 1; return { g, a, v, pl }; };
    const hold = (a, v, dx) => Object.assign(v, { x: a.x + dx, y: a.y, vx: 0, vy: 0, kbVx: 0, kbVy: 0, hitstun: 0, action: null, intangible: 0, invincible: 0, attackFrame: 0, shielding: false });
    // (a) a nair that hits 25 above the floor and lands before the move ends, then a whiffed jab
    let s = mk(); s.a.y = s.pl.y - 65; s.a.onGround = false; s.a.vy = 4; s.g.startAttack(s.a, 'nair');
    let atHit = null, landed = false;
    for (let i = 0; i < 60; i++) { if (atHit === null) hold(s.a, s.v, 20); const b = s.v.hp; s.g.update(); if (atHit === null && s.v.hp !== b) atHit = tryVal(() => s.a.staleQueue.slice()); if (s.a.onGround) landed = true; }
    s.v.x = s.a.x + 400; s.g.startAttack(s.a, 'jab'); steps(s.g, 40);
    const air = { atHit, landedMidMove: landed, afterJab: tryVal(() => s.a.staleQueue.slice()) };
    // (b) an fsmash connects, the attacker is KO'd before the move ends, then a whiffed jab
    s = mk(); s.g.startAttack(s.a, 'fsmash'); let hit = false;
    for (let i = 0; i < 40 && !hit; i++) { hold(s.a, s.v, 30); const b = s.v.hp; s.g.update(); if (s.v.hp !== b) hit = true; }
    s.a.x = -5000; s.g.update(); steps(s.g, 200); s.a.action = null; s.a.intangible = 0; s.a.invincible = 0; s.v.x = s.a.x + 400; s.g.startAttack(s.a, 'jab'); steps(s.g, 40);
    const ko = { hit, stocks: s.a.stocks, afterJab: tryVal(() => s.a.staleQueue.slice()) };
    // (c) a two-group move (rehit) hitting twice in one use: one queue entry, both hits at the fresh damage
    s = mk(); const fs0 = s.g.attacks.fsmash; s.g.attacks.fsmash = Object.assign({}, fs0, { rehit: [fs0.startup + 3] }); s.g.startAttack(s.a, 'fsmash');
    const hits = []; for (let i = 0; i < 70; i++) { hold(s.a, s.v, 30); const b = s.v.hp; s.g.update(); if (s.v.hp !== b) hits.push(+(s.v.hp - b).toFixed(2)); }
    s.g.attacks.fsmash = fs0;
    const multi = { hits, queue: tryVal(() => s.a.staleQueue.slice()) };
    return { air, ko, multi };
  })();
  check('M1-ATK-11b: a move enters the stale queue on the update it connects: a nair that hits and then lands mid-move has "nair" first in staleQueue right after the hit, and a later whiffed jab adds nothing (queue stays ["nair"])',
    Array.isArray(atk11b.air.atHit) && atk11b.air.atHit[0] === 'nair' && JSON.stringify(atk11b.air.afterJab) === '["nair"]', JSON.stringify(atk11b.air));
  check('M1-ATK-11b: a move that connected just before its user is KO\'d does not reappear in the queue after the KO (queue empty after a whiffed jab)',
    atk11b.ko.hit && Array.isArray(atk11b.ko.afterJab) && atk11b.ko.afterJab.length === 0, JSON.stringify(atk11b.ko));
  check('M1-ATK-11b (guard): one use of a two-group move (rehit) that hits twice makes one queue entry, and both hits deal the fresh damage (Melee: one entry per move instance)',
    atk11b.multi.hits.length === 2 && atk11b.multi.hits.every(d => d === g0.attacks.fsmash.dmg) && JSON.stringify(atk11b.multi.queue) === '["fsmash"]', JSON.stringify(atk11b.multi));
}

// ---------- 95. [READY] ROADMAP M1-HIT-02 (ceiling part): a tumbling player launched up into the stage underside bounces off (TODO until assigned and verified) ----------
// The wall half is done (WALL_BOUNCE, section 58). Melee rebounds off ceilings the same way. Ours: launched up into the stage body
// from below in tumble, the player stops dead under it (kbVy 0).
{
  const ceil = (tumble, stage = 'fd') => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage } }); g.setCpu(false); ground(g);
    const a = p(g, 0), pl = g.platforms()[0], bot = pl.y + pl.depth; p(g, 1).x = pl.x + 20;
    Object.assign(a, { x: pl.x + pl.w / 2, y: bot + 30 + 40, vx: 0, vy: 0, kbVx: 0, kbVy: -14, onGround: false, ledge: false, action: null, attackFrame: 0, hitstun: 40, tumble, helpless: false, noLedgeT: 60 });
    let prev = a.kbVy, before = null, after = null, gap12 = null, contact = -1;
    for (let i = 0; i < 30; i++) { g.update(); if (contact < 0 && Math.abs(a.y - (bot + 30)) < 0.5) { contact = i; before = prev; after = a.kbVy; } if (contact >= 0 && i === contact + 12) gap12 = Math.round(a.y - (bot + 30)); prev = a.kbVy; }
    return { contact, ratio: before ? +(after / before).toFixed(2) : null, gap12 };
  };
  const t = { fd: ceil(true), bf: ceil(true, 'battlefield') }, nt = ceil(false);
  check('M1-HIT-02: a tumbling player launched up (kbVy -14) into the stage underside rebounds: kbVy right after contact is -0.4..-0.6 x its value before (now downward), 25+ below the body 12 frames later, both stages',
    Object.values(t).every(r => r.contact >= 0 && r.ratio <= -0.4 && r.ratio >= -0.6 && r.gap12 >= 25), JSON.stringify(t));
  check('M1-HIT-02 (guard): without tumble the player still stops under the body (no rebound: kbVy 0 after contact)', nt.contact >= 0 && nt.ratio === 0, JSON.stringify(nt));
}

// ---------- 96. [READY] ROADMAP M1-ATK-05: IASA frames (TODO until assigned and verified) ----------
// Melee moves are interruptible as soon as (IASA) a given frame: after it, a jump, attack, special or shield input ends the move.
// Ours: a move always runs to startup + active + recovery. Target: optional `iasa` (exact) on attacks / fighter move overrides;
// no current move gets one yet (the frame-data golden file must not change). Tested on a copy of fair with iasa 14.
{
  const run = pressAt => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    g.attacks.fairx = Object.assign({}, g.attacks.fair, { iasa: 14 });
    const a = p(g, 0), pl = g.platforms()[0]; p(g, 1).x = pl.x + 20;
    Object.assign(a, { x: pl.x + pl.w / 2, y: pl.y - 400, onGround: false, vx: 0, vy: 0, jumps: 1 });
    g.startAttack(a, 'fairx'); let jumped = false, endedAt = null;
    for (let f = 1; f <= 30; f++) {
      g.keys.KeyW = a.attackFrame === pressAt && a.attackType === 'fairx';
      const j0 = a.jumps; a.y = Math.min(a.y, pl.y - 300); g.update(); g.keys.KeyW = false;
      if (a.jumps < j0) jumped = true;
      if (endedAt === null && a.attackType !== 'fairx') endedAt = f;
    }
    return { jumped, endedAt };
  };
  const at14 = run(14), at12 = run(12);
  check('M1-ATK-05: a move with iasa 14 is interrupted by a double jump pressed on attack frame 14 (jump used, move ends that frame); pressed on frame 12 it does nothing',
    at14.jumped && at14.endedAt <= 15 && !at12.jumped, JSON.stringify({ at14, at12 }));
}

// ---------- 97. [READY] ROADMAP M1-TECH-03: edge cancel (TODO until assigned and verified) ----------
// Melee: an aerial landed on the stage edge whose momentum slides the character off cancels the landing lag (edge cancel).
// Ours: the 'landing' action keeps running in the air after sliding off.
{
  const edge = () => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), pl = g.platforms()[0]; p(g, 1).x = pl.x + 20;
    const R = pl.x + pl.w;
    Object.assign(a, { x: R - 14, y: pl.y - 40 - 6, onGround: false, vx: 4.5, vy: 3, jumps: 1, facing: 1 });
    g.startAttack(a, 'fair'); let landedLag = false, offAt = -1, actAfterOff = null;
    for (let i = 0; i < 40; i++) {
      g.update();
      if (a.onGround && a.action && a.action.type === 'landing') landedLag = true;
      if (landedLag && offAt < 0 && !a.onGround) offAt = i;
      if (offAt >= 0 && i === offAt + 1) actAfterOff = a.action ? a.action.type : null;
    }
    return { landedLag, offAt, actAfterOff };
  };
  const r = edge();
  check('M1-TECH-03 (guard): the setup lands a fair in landing lag on the edge and slides off', r.landedLag && r.offAt >= 0, JSON.stringify(r));
  check('M1-TECH-03: sliding off the edge during aerial landing lag ends the lag (no action one frame after leaving the platform)', r.landedLag && r.offAt >= 0 && r.actAfterOff === null, JSON.stringify(r));
}

// ---------- 98. ROADMAP M0-ATK-02: smash charge up to 60 frames (owner decision 18) (assigned at 859151f, TODO until verified) ----------
// Melee: a smash charges for up to 60 frames (x1.367 at full) and then releases. Ours: CHARGE_MAX 40 + CHARGE_HOLD 30 (fires on
// update 78 when held). Target: CHARGE_MAX 60, released at full charge (held: the fsmash starts on update 68), x1.367 at full,
// linear in between (released after 30 updates: about 1.135).
{
  const hold = rel => { const g = boot(); ground(g); const a = p(g, 0); let start = -1;
    for (let f = 1; f <= 120; f++) { g.keys.KeyJ = rel ? f <= rel : true; g.update(); if (start < 0 && a.attackType) { start = f; break; } }
    g.keys.KeyJ = false; return { start, type: a.attackType, mult: +(a.chargeMult || 1).toFixed(3) }; };
  const full = hold(), part = hold(30);
  check('M0-ATK-02: holding a smash charges 60 frames then fires (fsmash starts on update 67-69) at x1.367; released after 30 updates the multiplier is 1.12-1.15',
    full.type === 'fsmash' && full.start >= 67 && full.start <= 69 && Math.abs(full.mult - 1.367) < 0.002 && part.mult >= 1.12 && part.mult <= 1.15, JSON.stringify({ full, part }));
}

// ---------- 99. [READY] ROADMAP M0-HIT-07b: jab, ftilt and nair use Melee angle 361 (owner decision 19) (TODO until assigned and verified) ----------
// With angle 361 (M0-HIT-07, done) a weak hit on a grounded opponent sends them along the floor (0 degrees) and an airborne one at 45.
{
  const A = g0.attacks;
  const jab0 = (() => { const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = 0; g.startAttack(a, 'jab'); let ang = null;
    for (let i = 0; i < 20 && ang === null; i++) { Object.assign(v, { x: a.x + 30, y: a.y, vx: 0, vy: 0, kbVx: 0, kbVy: 0, shielding: false, hitstun: 0 }); g.update(); if (v.kbVx || v.kbVy) ang = Math.round(Math.atan2(-v.kbVy, Math.abs(v.kbVx)) * 180 / Math.PI); }
    return ang; })();
  check('M0-HIT-07b: attacks.jab / ftilt / nair have angle 361, and a jab on a grounded opponent at 0% launches along the floor (0 deg)',
    A.jab.angle === 361 && A.ftilt.angle === 361 && A.nair.angle === 361 && jab0 === 0, `angles ${A.jab.angle}/${A.ftilt.angle}/${A.nair.angle}, jab launch ${jab0} deg`);
}

// ---------- 100. [READY] Owner decision 20: 4 stocks (TODO until assigned and verified) ----------
{
  const g = boot(); const S = tryVal(() => g.opt('START_STOCKS'));
  check('Stocks: START_STOCKS is 4 and a new match gives both players 4 stocks', S === 4 && p(g, 0).stocks === 4 && p(g, 1).stocks === 4, `START_STOCKS ${S}, stocks ${p(g, 0).stocks}/${p(g, 1).stocks}`);
}

// ---------- 101. [READY] ROADMAP M0-HIT-09 (09a-09d, ONE commit): full Melee KO scale (owner decisions 16-17, 22) (TODO until assigned and verified) ----------
// 09a: MELEE_SCALE 5.26, KB_SPEED = 0.03 x scale, KB_DECAY = 0.051 x scale, per-stage Melee blast zones (libmelee BLASTZONES) used for KOs.
// 09c: the owner-approved Melee reference values (ROADMAP M0-HIT-09c table). 09d: the CPU may wall-jump while tumbling.
// The KO targets elsewhere switch to the Melee-scale ranges automatically (MELEE_KO).
{
  const g = boot(); const S = n => tryVal(() => g.opt(n));
  const sc = S('MELEE_SCALE'), kbs = S('KB_SPEED'), kbd = S('KB_DECAY'), ST = S('STAGES');
  const bzOK = !!ST && ST.battlefield && JSON.stringify(ST.battlefield.blast) === JSON.stringify([-224, 224, 200, -108.8]) && ST.fd && JSON.stringify(ST.fd.blast) === JSON.stringify([-246, 246, 188, -140]);
  check('M0-HIT-09a: MELEE_SCALE 5.26, KB_SPEED 0.03 x 5.26, KB_DECAY 0.051 x 5.26, STAGES.battlefield.blast [-224, 224, 200, -108.8], STAGES.fd.blast [-246, 246, 188, -140]',
    sc === 5.26 && Math.abs(kbs - 0.1578) < 1e-6 && Math.abs(kbd - 0.26826) < 1e-6 && bzOK, `scale ${sc}, KB_SPEED ${kbs}, KB_DECAY ${kbd}, blast ${ST && JSON.stringify([ST.battlefield.blast, ST.fd.blast])}`);
  // blast zones in use: a player placed just inside / outside each scaled line on FD
  const edges = stage => { const out = {}; for (const [side, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['top', 0, -1], ['bottom', 0, 1]]) {
      const r = {}; for (const inside of [true, false]) { const h = boot(); h.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage } }); h.setCpu(false); ground(h);
        const a = p(h, 0), m = h.platforms()[0], b = (tryVal(() => h.opt('STAGES')[stage].blast) || [-224, 224, 200, -108.8]), cx = m.x + m.w / 2;
        const line = side === 'left' ? cx + b[0] * 5.26 : side === 'right' ? cx + b[1] * 5.26 : side === 'top' ? m.y - b[2] * 5.26 : m.y - b[3] * 5.26;
        const off = inside ? -6 : 6;
        Object.assign(a, { x: dx ? line + dx * off : cx, y: dy ? line + dy * off : m.y - 300, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: false, ledge: false, action: null, noLedgeT: 60 });
        const s0 = a.stocks; h.update(); r[inside ? 'in' : 'out'] = a.stocks < s0 ? 'KO' : 'alive'; }
      out[side] = r; } return out; };
  const fdE = edges('fd'), bfE = edges('battlefield');
  check('M0-HIT-09a: KOs happen exactly at the scaled Melee blast lines (6 units inside: alive, 6 outside: KO) on all four sides, both stages',
    [fdE, bfE].every(e => Object.values(e).every(r => r.in === 'alive' && r.out === 'KO')), JSON.stringify({ fd: fdE, bf: bfE }));
  // physics fidelity (SmashWiki "Knockback": ~186 KB with no DI KOs from the centre of FD): 205 KB at 45 degrees KOs, 170 doesn't
  const launch = kb => { const h = boot(); h.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); h.setCpu(false); ground(h);
    const v = p(h, 0), a = p(h, 1), m = h.platforms()[0]; v.x = m.x + m.w / 2; a.x = v.x - 30; a.facing = 1; const s0 = v.stocks;
    h.opt('applyHit')(a, v, 1, kb, 45, 0); for (let i = 0; i < 400 && v.stocks === s0; i++) h.update(); return v.stocks < s0 ? 'KO' : 'alive'; };
  let lo = 60, hi = 320; while (hi - lo > 2) { const mid = (lo + hi) >> 1; if (launch(mid) === 'KO') hi = mid; else lo = mid; }
  check('M0-HIT-09a: physics fidelity: the KB needed to KO a weight-100 fighter launched at 45 degrees from the centre of FD is 140-205 (Melee: ~172-205 depending on DI, SmashWiki "Knockback"; old scale: ~223)',
    hi >= 140 && hi <= 205, `threshold KB ${hi}`);
  const A = g.attacks, F = g.FIGHTERS, want = { fsmash: [18, 25, 95], usmash: [15, 32, 97], ftilt: [9, 6, 100], utilt: [8, 26, 122], nair: [12, 20, 100], fair: [12, 10, 100], bair: [11, 10, 100], uair: [11, 0, 100] };
  const bad = Object.entries(want).filter(([k, [d, b, kg]]) => !(A[k].dmg === d && A[k].bkb === b && A[k].kbg === kg)).map(([k]) => k + ':' + [A[k].dmg, A[k].bkb, A[k].kbg].join('/'));
  const bf = F.brick.moves.fsmash, zu = F.zip.moves.usmash;
  check('M0-HIT-09c: the Melee reference table (Mario: fsmash 18/25/95, usmash 15/32/97, ftilt 9/6/100, utilt 8/26/122, nair 12/20/100, fair and bair 12|11/10/100, uair 11/0/100; Brick fsmash override dmg 21 bkb 30 kbg 100; Zip usmash override dmg 20 bkb 30 kbg 112 angle 80)',
    bad.length === 0 && bf.dmg === 21 && bf.bkb === 30 && bf.kbg === 100 && zu.dmg === 20 && zu.bkb === 30 && zu.kbg === 112 && zu.angle === 80, `off: ${bad.join(', ') || 'none'}; brick ${[bf.dmg, bf.bkb, bf.kbg]}, zip ${[zu.dmg, zu.bkb, zu.kbg, zu.angle]}`);
  // 09d: a tumbling Hard CPU (hitstun over, still tumbling) against the wall with no double jump wall-jumps
  const tumbleKick = (() => { let kicks = 0; for (const side of [-1, 1]) { const h = boot(); h.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 2, stage: 'fd' } }); h.setCpu(true); ground(h);
      const v = p(h, 1), m = h.platforms()[0]; p(h, 0).x = side < 0 ? m.x + m.w - 40 : m.x + 40;
      Object.assign(v, { x: side < 0 ? m.x - 10 : m.x + m.w + 10, y: m.y + 100, vx: 0, vy: 2, kbVx: 0, kbVy: 0, wallT: 8, wallDir: side, jumps: 0, onGround: false, ledge: false, hitstun: 0, tumble: true, action: null, attackFrame: 0, helpless: false, noLedgeT: 0 });
      for (let i = 0; i < 60; i++) { h.update(); if ((v.vx + v.kbVx) * side >= 5 && v.vy < 0 && v.attackType !== 'uspecial') { kicks++; break; } } } return kicks; })();
  check('M0-HIT-09d: a tumbling Hard CPU (hitstun over) against either wall with no double jump wall-jumps (2/2)', tumbleKick === 2, `${tumbleKick}/2`);
}

// ---------- 102. ROADMAP M1-EDGE-13: zero-damage and zero-knockback hits never produce NaN or tumble (owner session; passes today, regression guard) ----------
{
  const bad = [];
  for (const air of [false, true]) for (const ang of [0, 45, 90, 180, 270, 361]) {
    const { g } = scenario(); const a = p(g, 0), v = p(g, 1); v.x = a.x + 30; a.facing = 1;
    if (air) { v.y -= 120; v.onGround = false; }
    g.opt('applyHit')(a, v, 0, 0, ang, 0); steps(g, 40);
    const nums = [v.x, v.y, v.vx, v.vy, v.kbVx, v.kbVy, v.hp, v.hitstun, v.launch || 0];
    if (nums.some(n => !Number.isFinite(n)) || v.tumble) bad.push(`${air ? 'air' : 'ground'} ${ang}: ${nums.map(n => +(+n).toFixed(1)).join(',')} tumble ${v.tumble}`);
  }
  check('M1-EDGE-13: 0-damage / 0-KB hits at 6 angles, grounded and airborne: no NaN, no tumble (40 frames each)', bad.length === 0, bad.join('; ') || '12/12 clean');
}

// ---------- 103. [READY] ROADMAP M1-EDGE-14: percent caps at 999 (TODO until assigned and verified) ----------
{
  const { g } = scenario(); const a = p(g, 0), v = p(g, 1); v.x = a.x + 30; a.facing = 1; v.hp = 997;
  g.opt('applyHit')(a, v, 18, 25, 45, 95); const afterHit = v.hp;
  const h = boot(); ground(h); const b = p(h, 1); b.hp = 998.5;
  let pummelMax = b.hp; const st = tryVal(() => { h.startAction(p(h, 0), 'grab'); return true; });
  // pummel directly: 2% per pummel in today's code; the cap must hold for every source of damage
  for (let i = 0; i < 3; i++) { h.opt('applyHit')(p(h, 0), b, 2, 0, 45, 0); pummelMax = Math.max(pummelMax, b.hp); }
  check('M1-EDGE-14: percent never exceeds 999 (Melee cap): an 18% hit at 997% and three 2% hits at 998.5%', afterHit === 999 && pummelMax <= 999, `after fsmash-size hit ${afterHit}, after 2% hits ${pummelMax}`);
  // 999% horizontal hit into the side of the stage: the body never ends inside the stage (wall stop / bounce / KO)
  const k = boot(); k.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); k.setCpu(false); ground(k);
  const va = p(k, 1), at = p(k, 0), m = k.platforms()[0];
  Object.assign(va, { x: m.x - 60, y: m.y + 80, onGround: false, hp: 999, noLedgeT: 60 }); Object.assign(at, { x: m.x - 90, y: m.y + 80, facing: 1, onGround: false });
  k.opt('applyHit')(at, va, 3, 0, 0, 100);
  let inside = 0; for (let i = 0; i < 30; i++) { k.update(); if (va.x > m.x + 2 && va.x < m.x + m.w - 2 && va.y + 40 > m.y + 20 && va.y - 30 < m.y + (m.depth || m.h)) inside++; }
  check('M1-EDGE-14: a 999% hit straight into the side of the stage never puts the body inside the stage (30 frames)', inside === 0, `${inside} frames inside, kbVx ${va.kbVx.toFixed(1)}`);
}

// ---------- 104. ROADMAP M1-EDGE-15: swept landing, no tunnelling through the stage or platforms (verified at review 717728e) ----------
{
  const res = [];
  for (const stage of ['battlefield', 'fd']) {
    const g0 = boot(); g0.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage } });
    g0.platforms().forEach((pl, idx) => {
      for (const bkb of [150, 600, 2500]) {   // falling speeds from ~25 to 400 units per frame
        const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage } }); g.setCpu(false); ground(g);
        const v = p(g, 1), a = p(g, 0), q = g.platforms()[idx];
        Object.assign(v, { x: q.x + q.w / 2, y: q.y - 150, vx: 0, vy: 0, onGround: false, hp: 0, ledge: false, action: null, noLedgeT: 60 });
        Object.assign(a, { x: q.x + q.w / 2 - 20, y: q.y - 180 });
        g.opt('applyHit')(a, v, 1, bkb, 270, 0);
        let below = 0; for (let i = 0; i < 40; i++) { g.update(); if (v.x > q.x && v.x < q.x + q.w && v.y + 40 > q.y + 1 && v.y < q.y + 600) below++; }
        res.push({ stage, idx, bkb, ok: below === 0 && v.stocks === (tryVal(() => g.opt('START_STOCKS')) || 3), y: Math.round(v.y + 40 - q.y) });
      }
    });
  }
  const bad = res.filter(r => !r.ok);
  check('M1-EDGE-15: a meteor at any speed onto the main stage or a soft platform lands on it (feet never below the surface, no KO), both stages',
    bad.length === 0, `${res.length - bad.length}/${res.length} ok` + (bad.length ? '; through: ' + bad.map(r => `${r.stage}#${r.idx} bkb${r.bkb} feet ${r.y}`).join(', ') : ''));
}

// ---------- 105. ROADMAP M1-EDGE-01: simultaneous last-stock KOs go to sudden death (verified at review 717728e) ----------
{
  const dbl = (() => { const { g } = scenario(); const a = p(g, 0), b = p(g, 1); a.stocks = 1; b.stocks = 1;
    a.x = -3000; b.x = 6000; g.update(); return { st: g.state(), s: [a.stocks, b.stocks], hp: [a.hp, b.hp], onStage: [a, b].every(q => q.x > g.platforms()[0].x && q.x < g.platforms()[0].x + g.platforms()[0].w) }; })();
  check('M1-EDGE-01: both players lose their last stock on the same frame: no winner, sudden death (Melee): match continues, 1 stock each at 300%, both respawned on the stage',
    dbl.st === 'playing' && dbl.s[0] === 1 && dbl.s[1] === 1 && dbl.hp[0] === 300 && dbl.hp[1] === 300 && dbl.onStage, JSON.stringify(dbl));
  const sd2 = (() => { const { g } = scenario(); const a = p(g, 0), b = p(g, 1); a.stocks = 1; b.stocks = 1; a.x = -3000; b.x = 6000; g.update();
    steps(g, 5); offPlatform(a); offPlatform(b); a.x = -3000; b.x = 6000; g.update(); return g.state() + ':' + g.el('over-title').textContent; })();   // offPlatform: M1-HIT-08 (no blast-zone KO on the respawn platform)
  check('M1-EDGE-01: a second double KO during sudden death ends the match for the lower port (P1), as in Melee (SmashWiki "Port")', sd2 === 'gameOver:YOU WIN!', sd2);
  const single = [0, 1].map(i => { const { g } = scenario(); const a = p(g, i), b = p(g, 1 - i); a.stocks = 1; b.stocks = 1; a.x = -3000; g.update(); return g.state() + ':' + g.el('over-title').textContent; });
  check('M1-EDGE-01: a single last-stock KO still ends the match with the other player as the winner, either slot', single[0] === 'gameOver:CPU WINS' && single[1] === 'gameOver:YOU WIN!', single.join(' | '));
}

// ---------- 106. ROADMAP M1-HIT-11: Melee set knockback (verified at review 717728e) ----------
{
  const kbAt = (fighter, pct, sk) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: fighter, level: 1 } }); g.setCpu(false); ground(g);
    const a = p(g, 0), v = p(g, 1); v.x = a.x + 30; a.facing = 1; v.hp = pct; g.opt('applyHit')(a, v, 5, 0, 45, 100, { setKB: sk }); return { kb: v.lastKB, tumble: v.tumble }; };
  const s0 = kbAt('stick', 0, 80), s150 = kbAt('stick', 150, 80), z = kbAt('zip', 0, 80), b = kbAt('brick', 0, 80);
  const want = ((1 + 10 * 80 / 20) * 1.4) + 18;   // 75.4 for weight 100 (SmashWiki "Knockback", fixed-knockback formula)
  check('M1-HIT-11: set knockback (opts.setKB / hitbox setKB): the same KB at 0% and 150% (75.4 for setKB 80, bkb 0, kbg 100, weight 100), still weight-dependent: Zip (80) tumbles (> 80 KB) like Melee lightweights under a shine, Brick (125) does not',
    Math.abs(s0.kb - want) < 0.05 && Math.abs(s150.kb - s0.kb) < 1e-9 && z.kb > s0.kb && b.kb < s0.kb && z.tumble && !b.tumble,
    `stick 0% ${s0.kb && s0.kb.toFixed(2)}, 150% ${s150.kb && s150.kb.toFixed(2)}, zip ${z.kb && z.kb.toFixed(2)} (tumble ${z.tumble}), brick ${b.kb && b.kb.toFixed(2)} (tumble ${b.tumble})`);
}

// ---------- 107. ROADMAP M1-DEF-03: powershield (verified at review 717728e) ----------
{
  // P1 (keyboard) presses shield `lead` frames before a ftilt from the other slot lands (lead 1 = the hit lands on the first shield frame).
  const START = 20;
  const hitFrame = (() => { const { g } = scenario(); const v = p(g, 0), a = p(g, 1); a.x = v.x + 45; a.facing = -1; v.facing = 1;
    for (let i = 1; i < 60; i++) { if (i === START) g.startAttack(a, 'ftilt'); const h0 = v.hp; g.update(); if (v.hp > h0) return i; } return -1; })();
  const res = [];
  for (let lead = 1; lead <= 10; lead++) {
    const { g } = scenario(); const v = p(g, 0), a = p(g, 1); a.x = v.x + 45; a.facing = -1; v.facing = 1;
    let blocked = false, dmg = 0;
    for (let i = 1; i < 60; i++) {
      if (i === START) g.startAttack(a, 'ftilt');
      if (i === hitFrame - lead + 1) g.keys.KeyL = true;
      const sh0 = v.shieldHP, ss0 = v.shieldStun; g.update();
      if (!blocked && v.shieldStun > 0 && ss0 === 0) { blocked = true; dmg = sh0 - v.shieldHP - (tryVal(() => g.opt('SHIELD_DRAIN')) || 0); }
    }
    g.keys.KeyL = false;
    res.push({ lead, blocked, dmg: +dmg.toFixed(2) });
  }
  const ps = res.filter(r => r.blocked && r.dmg < 0.5).map(r => r.lead), normal = res.filter(r => r.blocked && r.dmg >= 0.5).map(r => r.lead);
  check('M1-DEF-03: powershield (Melee: a physical hit in the first 4 frames of the shield takes no shield damage): shield pressed 1-4 frames before the hit = powershield, 5-10 frames before = a normal block',
    ps.join() === '1,2,3,4' && normal.join() === '5,6,7,8,9,10', `hit frame ${hitFrame}; powershield at leads ${ps.join(',') || 'none'}; normal blocks at ${normal.join(',') || 'none'}; shield damage ${res.map(r => r.blocked ? r.dmg : '-').join(',')}`);
}

// ---------- 108. ROADMAP M1-DEF-07: grounded meteors bounce off the floor (verified at review 717728e) ----------
{
  const run = (grounded, pct, dmg) => { const { g } = scenario(); const v = p(g, 1), a = p(g, 0), m = g.platforms()[0];
    v.x = m.x + m.w / 2; a.x = v.x - 20; a.facing = 1; v.hp = pct;
    if (!grounded) { v.y = m.y - 140; v.onGround = false; v.vy = 0; }
    const kbExp = g.opt('meleeKB')(pct + dmg, dmg, 20, 100, 100);
    g.opt('applyHit')(a, v, dmg, 20, 270, 100);
    let rise = 0, landed = grounded; const top = m.y - 40;
    for (let i = 0; i < 70; i++) { g.update(); if (v.onGround) landed = true; if (landed) rise = Math.max(rise, top - v.y); }
    return { rise: Math.round(rise), kb: +kbExp.toFixed(1) };
  };
  const gb = run(true, 80, 13), weak = run(true, 0, 3), air = run(false, 80, 13);
  check('M1-DEF-07: a grounded player meteored with tumble knockback (> 80) bounces off the floor (vertical speed reversed, 0.8x, SmashWiki "Meteor smash"): rises >= 30 units',
    gb.rise >= 30, `rise ${gb.rise} (KB ${gb.kb})`);
  check('M1-DEF-07: a weak grounded meteor (KB <= 80) does not lift the victim (rise < 5)', weak.rise < 5, `rise ${weak.rise} (KB ${weak.kb})`);
  check('M1-DEF-07: a meteor on an airborne player does not bounce off the stage in Melee (rise after landing < 10)', air.rise < 10, `rise ${air.rise} (KB ${air.kb})`);
}

// ---------- 109. ROADMAP M1-EDGE-10: a rematch starts from exactly the state of a fresh match (verified at review 85452f3) ----------
{
  const snap = g => g.players.map(q => { const o = {}; for (const [k, v] of Object.entries(q)) { if (typeof v === 'function' || k === 's') continue; o[k] = v; } return JSON.parse(JSON.stringify(o)); });
  const S = { countdown: 0, settings: { p1: 'stick', p2: 'brick', level: 3, stage: 'battlefield' } };
  const g = boot(); g.startMatch(S); g.setCpu(true);
  for (let i = 0; i < 4000 && g.state() === 'playing'; i++) { const t = i % 37; g.keys.KeyJ = t < 2; g.keys.KeyD = (i % 200) < 90; g.keys.KeyA = (i % 200) > 120; g.keys.KeyW = t === 5; g.keys.KeyL = t > 30; g.keys.KeyZ = t === 20; g.update(); }
  for (const k in g.keys) g.keys[k] = false;
  g.startMatch(S); g.setCpu(true);
  const f = boot(); f.startMatch(S); f.setCpu(true);
  const a = snap(g), b = snap(f), diff = [];
  for (let i = 0; i < 2; i++) for (const k of new Set([...Object.keys(a[i]), ...Object.keys(b[i])])) if (JSON.stringify(a[i][k]) !== JSON.stringify(b[i][k])) diff.push(`P${i + 1}.${k}`);
  for (const n of ['shake', 'slowmo', 'screenFlash', 'suddenDeathOn']) if (JSON.stringify(tryVal(() => g.opt(n))) !== JSON.stringify(tryVal(() => f.opt(n)))) diff.push(n);
  check('M1-EDGE-10: after a 4000-frame match, a rematch with the same settings starts with every player field (and shake / slowmo / flash / sudden death) equal to a fresh match',
    diff.length === 0, diff.length ? `differs: ${diff.slice(0, 14).join(', ')}${diff.length > 14 ? ' ...' : ''} (ledgeInvUsed = no ledge invincibility on the first grab of the rematch)` : 'identical');
}

// ---------- 110. ROADMAP M1-GRAB-01: Melee ground release (verified at review 85452f3) ----------
{
  const rel = () => { const { g } = scenario(); const a = p(g, 0), v = p(g, 1), m = g.platforms()[0];
    a.x = m.x + m.w / 2; a.facing = 1; v.x = a.x + 30; v.facing = -1; v.hp = 0;
    a.grabInfo = { victim: 1, timer: 3 }; g.startAction(a, 'hold'); g.startAction(v, 'grabbed', { by: 0 });
    let r = -1, actA = -1, actV = -1, lift = 0;
    for (let i = 1; i < 80; i++) { g.update(); if (r < 0 && !a.grabInfo) r = i;
      if (r > 0) { if (actA < 0 && !a.action) actA = i - r; if (actV < 0 && !v.action) actV = i - r; if (!v.onGround) lift++; } }
    return { actA, actV, lift, gap: Math.round(Math.abs(v.x - a.x)) }; };
  const R = rel();
  check('M1-GRAB-01: grab escape at the centre = Melee ground release: grabber and victim both in ~29 frames of lag (27-31, within 1 frame of each other, no frame advantage; SmashWiki "Grab release"), victim stays on the ground, pushed apart >= 40',
    R.actA >= 27 && R.actA <= 31 && R.actV >= 27 && R.actV <= 31 && Math.abs(R.actA - R.actV) <= 1 && R.lift === 0 && R.gap >= 40, `grabber actionable after ${R.actA}, victim after ${R.actV}, victim airborne ${R.lift} frames, gap ${R.gap}`);
}

// ---------- 111. Port priority, throws at the edge, shield break off a platform, pause, countdown (owner session; pass today, regression guards) ----------
{
  // M1-EDGE-02 + M1-GRAB-03: Melee port priority (SmashWiki "Port"): the lower port wins a same-frame ledge grab and a same-frame mutual grab.
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
  const m = g.platforms()[0];
  for (const i of [0, 1]) Object.assign(p(g, i), { x: m.x - 20, y: m.y + 10, vx: 0, vy: 2, onGround: false, ledge: false, action: null, helpless: false, noLedgeT: 0, attackFrame: 0, hitstun: 0 });
  let first = null; for (let k = 0; k < 20 && !first; k++) { g.update(); const L = [0, 1].filter(i => p(g, i).ledge); if (L.length) first = L; }
  check('M1-EDGE-02: two players reaching the same ledge on the same frame: only the lower port (P1) gets it (Melee port priority)', JSON.stringify(first) === '[0]', JSON.stringify(first));
  const h = boot(); ground(h); const a = p(h, 0), b = p(h, 1); a.facing = 1; b.facing = -1; b.x = a.x + 35; b.y = a.y;
  h.startAction(a, 'grab'); h.startAction(b, 'grab'); let who = null;
  for (let i = 0; i < 20 && !who; i++) { h.update(); if (a.grabInfo) who = 'P1'; else if (b.grabInfo) who = 'P2'; }
  check('M1-GRAB-03: a same-frame mutual grab goes to the lower port (P1 holds P2), as in Melee (no grab clank; today both whiff)', who === 'P1' && b.action && b.action.type === 'grabbed', `${who}, P2 action ${b.action && b.action.type}`);
  // M1-EDGE-03: every throw at either edge of both stages, grabber facing out or in: the victim is never inside the stage body
  const bad = [];
  for (const stage of ['battlefield', 'fd']) for (const side of [-1, 1]) for (const kind of ['fthrow', 'bthrow', 'uthrow', 'dthrow']) for (const out of [true, false]) {
    const k = boot(); k.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage } }); k.setCpu(false); ground(k);
    const mm = k.platforms()[0], t = p(k, 0), v = p(k, 1), ex = side < 0 ? mm.x : mm.x + mm.w;
    t.x = ex - side * 6; t.facing = out ? side : -side; v.x = t.x + t.facing * 30; v.hp = 0;
    t.grabInfo = { victim: 1, timer: 999 }; k.startAction(v, 'grabbed', { by: 0 }); k.startAction(t, 'throw', { kind });
    let inside = 0; for (let i = 0; i < 90; i++) { k.update(); if (v.x > mm.x + 2 && v.x < mm.x + mm.w - 2 && v.y + 40 > mm.y + 20 && v.y - 30 < mm.y + (mm.depth || mm.h)) inside++; }
    if (inside) bad.push(`${stage} ${side < 0 ? 'L' : 'R'} ${kind} ${out ? 'out' : 'in'}`);
  }
  check('M1-EDGE-03: 32 throws at the stage edges (4 throws, both edges, both stages, facing out and in): the victim never ends inside the stage body', bad.length === 0, bad.join(', ') || '32/32');
  // M1-EDGE-04: shield break on a soft platform with the player displaced off it: falls, dizzy continues after landing
  const s = boot(); ground(s); const q = s.platforms()[1], sv = p(s, 0);
  Object.assign(sv, { x: q.x + 2, y: q.y - 40, onGround: true, vx: 0, vy: 0 }); s.update();
  s.opt('shieldBreak')(sv); sv.x = q.x - 20; const y0 = sv.y; let landedDizzy = false;
  for (let i = 0; i < 120; i++) { s.update(); if (sv.onGround && sv.action && sv.action.type === 'shieldbreak' && sv.y > y0 + 60) landedDizzy = true; }
  check('M1-EDGE-04: a shield break next to a soft platform edge: the player falls past it and is still in the shield-break state after landing below', landedDizzy, `y ${Math.round(y0)} -> ${Math.round(sv.y)}, action ${sv.action && sv.action.type}`);
  // M1-EDGE-05 (part): pausing during hitlag changes nothing; resume continues from the same state
  const snapS = g => JSON.stringify(g.players.map(q => { const o = {}; for (const [k, v] of Object.entries(q)) if (typeof v !== 'function' && k !== 's') o[k] = v; return o; }));
  const z = boot(); ground(z); const za = p(z, 0), zv = p(z, 1); zv.x = za.x + 30; z.opt('applyHit')(za, zv, 15, 20, 45, 100); z.update();
  const before = snapS(z); z.togglePause(); steps(z, 30); const during = snapS(z); z.togglePause();
  check('M1-EDGE-05: 30 frames paused during hitlag change no player field; the match resumes', before === during && z.state() === 'playing' && zv.hitstop > 0, `hitstop ${zv.hitstop}`);
  // M1-EDGE-17: inputs during the countdown do nothing; after GAME no damage or KO counts
  const c = boot(); c.startMatch({ countdown: 180, settings: { p1: 'stick', p2: 'stick', level: 1 } }); c.setCpu(false);
  const cp = p(c, 0), cx0 = cp.x; c.keys.KeyD = true; c.keys.KeyJ = true; steps(c, 100); c.keys.KeyD = false; c.keys.KeyJ = false;
  const cdOK = cp.x === cx0 && !cp.attackType;
  const o = boot(); ground(o); p(o, 1).stocks = 1; p(o, 1).x = -3000; o.update(); const ov = p(o, 0), hp0 = ov.hp, st0 = ov.stocks;
  o.opt('applyHit')(p(o, 1), ov, 0, 0, 0, 0); ov.x = -3000; steps(o, 5);
  check('M1-EDGE-17: during the countdown held inputs neither move nor attack; after GAME a player leaving the blast zone loses no stock', cdOK && o.state() === 'gameOver' && ov.stocks === st0, `countdown moved ${cp.x - cx0}, attack ${cp.attackType}; after GAME stocks ${st0} -> ${ov.stocks}`);
}

// ---------- 112. ROADMAP M1-MOV-08 / M1-TECH-04: wavelands land; aerials land on platforms with down held (verified at review 85452f3) ----------
// Melee: holding down in the air passes through soft platforms (SmashWiki "Platform"), but not during an aerial attack or most specials;
// a waveland (diagonal down air dodge onto a platform) lands. Ours: any held down passes, so keyboard wavelands and aerials go through.
{
  const wl = [];
  for (let idx = 1; idx <= 3; idx++) { const { g } = scenario(); const v = p(g, 0), q = g.platforms()[idx];
    Object.assign(v, { x: q.x + 20, y: q.y - 40 - 30, vx: 0, vy: 0, onGround: false, jumps: 1 }); g.update();
    g.keys.KeyS = true; g.keys.KeyD = true; g.keys.KeyL = true; g.update(); g.keys.KeyL = false;
    let landX = null, landY = null, after = 0;
    for (let i = 0; i < 40; i++) { g.update(); if (v.onGround && landX === null) { landX = v.x; landY = v.y + 40; } if (landX !== null && ++after === 4) { g.keys.KeyS = false; g.keys.KeyD = false; } if (after === 12) break; }
    g.keys.KeyS = false; g.keys.KeyD = false;
    wl.push({ idx, landY: landY === null ? null : Math.round(landY), plat: q.y, slide: landX === null ? 0 : Math.round(v.x - landX), still: Math.abs(v.y + 40 - q.y) < 1 });
  }
  check('M1-MOV-08: a waveland (diagonal down-forward air dodge from 30 above, both keys held) lands on each Battlefield platform and slides >= 20 on it',
    wl.every(r => r.landY === r.plat && r.slide >= 20 && r.still), wl.map(r => `#${r.idx} land ${r.landY}/${r.plat} slide ${r.slide}${r.still ? '' : ' (fell)'}`).join(', '));
  const fallOnto = (setup) => { const { g } = scenario(); const v = p(g, 0), q = g.platforms()[1]; Object.assign(v, { x: q.x + 60, y: q.y - 100, vx: 0, vy: 2, onGround: false, jumps: 1 });
    g.keys.KeyS = true; setup(g, v); let land = null; for (let i = 0; i < 40 && land === null; i++) { g.update(); if (v.onGround) land = Math.round(v.y + 40); } g.keys.KeyS = false; return { land, plat: q.y }; };
  const air = fallOnto((g, v) => g.startAttack(v, 'nair'));
  check('M1-TECH-04: an aerial (nair) falling onto a soft platform with down held lands on it (Melee: no falling through during an aerial attack)', air.land === air.plat, `landed at ${air.land}, platform ${air.plat}`);
  const plain = fallOnto(() => {}), straight = fallOnto((g) => { g.keys.KeyL = true; g.update(); g.keys.KeyL = false; });
  check('M1-TECH-04 (guard): falling with down held and no attack passes through a soft platform (Melee), also with a straight-down air dodge', plain.land !== plain.plat && straight.land !== straight.plat, `plain landed at ${plain.land}, air dodge at ${straight.land}, platform ${plain.plat}`);
  const drop = (() => { const { g } = scenario(); const v = p(g, 0), q = g.platforms()[1]; Object.assign(v, { x: q.x + 60, y: q.y - 40, vx: 0, vy: 0, onGround: true, onSoft: true }); steps(g, 20);
    const y0 = v.y; g.keys.KeyS = true; steps(g, 8); g.keys.KeyS = false; return Math.round(v.y - y0); })();
  const dropOK = drop > 10 || (tryVal(() => 'dropFlick' in boot().players[0].input) === true || (() => { const g = boot(); ground(g); g.update(); return 'dropFlick' in p(g, 0).input; })());
  check('M1-MOV-08 (guard): standing on a soft platform and holding down still drops through it (until [READY] M1-MOV-07 makes the keyboard drop a double tap, section 132)', dropOK, `fell ${drop} in 8 frames`);
}

// ---------- 113. ROADMAP M1-HIT-06: respawn invincibility (hits connect, do nothing) vs intangibility (verified at review 85452f3) ----------
{
  const jabAt = (prep) => { const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); prep(g, v);
    a.x = v.x - 35; a.y = v.y; a.facing = 1; a.onGround = true; v.facing = -1;
    const hp0 = v.hp; g.startAttack(a, 'jab'); let lag = 0;
    for (let i = 0; i < 20; i++) { g.update(); if (a.hitstop > 0) lag++; }
    return { lag, dmg: v.hp - hp0, kb: Math.round(Math.hypot(v.kbVx, v.kbVy) * 10) / 10 }; };
  const respawned = (g, v) => { v.x = -3000; g.update(); offPlatform(v); steps(g, 40); v.vx = 0; v.vy = 0; };   // offPlatform: M1-HIT-08 (the 120 frames count from leaving the platform)
  const early = jabAt((g, v) => { respawned(g, v); }), late = jabAt((g, v) => { respawned(g, v); steps(g, 100); });
  const roll = jabAt((g, v) => { g.startAction(v, 'roll'); steps(g, 3); });
  check('M1-HIT-06: a jab on a player 40 frames after respawning connects (attacker hitlag) but deals no damage or knockback (Melee respawn invincibility, 120 frames; SmashWiki "Invincibility"); 140 frames after, it hits normally',
    early.lag > 0 && early.dmg === 0 && early.kb === 0 && late.dmg > 0, `at 40f: attacker hitlag ${early.lag}, dmg ${early.dmg}, kb ${early.kb}; at 140f: dmg ${late.dmg}`);
  check('M1-HIT-06 (guard): a jab on a rolling (intangible) player passes through: no attacker hitlag, no damage', roll.lag === 0 && roll.dmg === 0, `hitlag ${roll.lag}, dmg ${roll.dmg}`);
}

// ---------- 114. ROADMAP M1-GRAB-04: Melee pummel, 3% every 24 frames; jumps out of states (verified at review d69fa39) ----------
{
  const { g, a, v } = grabbed(); v.hp = 100; if (a.grabInfo) a.grabInfo.timer = 999; steps(g, 6);
  const hits = []; let h0 = v.hp, live = 0; const lens = [];
  for (let i = 0; i < 160; i++) { g.keys.KeyJ = i % 2 === 0; const wasP = a.action && a.action.type === 'pummel', frozen = a.hitstop > 0; g.update();
    const isP = a.action && a.action.type === 'pummel'; if (wasP && !frozen) live++; if (wasP && (!isP || a.action.t < 2) && live > 2) { lens.push(live); live = 0; }
    if (v.hp > h0) { hits.push(+(v.hp - h0).toFixed(2)); h0 = v.hp; } }
  g.keys.KeyJ = false;
  check('M1-GRAB-04: each pummel deals 3% and its animation runs 24 frames (not counting hitlag) (Melee: every pummel 3%, most last 24 frames; SmashWiki "Pummel")',
    hits.length >= 4 && hits.every(h => h === 3) && lens.length >= 3 && lens.every(n => Math.abs(n - 24) <= 1), `damage ${hits.join(',')}; animation frames ${lens.join(',')}`);
  // M1-MOV-11: jump-cancellable states that exist today (Melee: walk, initial dash, run, crouch, shield yes; landing lag and spot dodge no)
  const jumpFrom = setup => { const k = boot(); ground(k); const q = p(k, 0); setup(k, q);
    k.keys.KeyW = true; let js = -1; for (let i = 0; i < 6; i++) { k.update(); if (q.jumpsquat > 0 || !q.onGround) { js = i; break; } } k.keys.KeyW = false; return js; };
  const rows = {
    walk: jumpFrom((k) => { k.keys.KeyD = true; steps(k, 6); }),
    dash: jumpFrom((k) => { k.keys.KeyD = true; k.update(); k.keys.KeyD = false; k.update(); k.keys.KeyD = true; steps(k, 2); }),
    run: jumpFrom((k) => { k.keys.KeyD = true; k.update(); k.keys.KeyD = false; k.update(); k.keys.KeyD = true; steps(k, 25); }),
    crouch: jumpFrom((k) => { k.keys.KeyS = true; steps(k, 6); k.keys.KeyS = false; }),
    shield: jumpFrom((k) => { k.keys.KeyL = true; steps(k, 6); }),
    landingLag: jumpFrom((k, q) => { q.y -= 60; q.onGround = false; k.startAttack(q, 'fair'); for (let i = 0; i < 40 && !(q.action && q.action.type === 'landing'); i++) k.update(); }),
    spotdodge: jumpFrom((k, q) => { k.startAction(q, 'spotdodge'); k.update(); }),
  };
  const want = { walk: true, dash: true, run: true, crouch: true, shield: true, landingLag: false, spotdodge: false };
  const off = Object.keys(want).filter(r => (rows[r] >= 0) !== want[r]);
  check('M1-MOV-11: jump out of walk, initial dash, run, crouch and shield works on the first frame; landing lag and spot dodge do not take a jump (run brake / turnaround rows wait for M1-MOV-02 / 04)', off.length === 0, JSON.stringify(rows));
  // M1-EDGE-16 (part): CPU stuck detector, CPU (P2) against a scripted P1, 36 matches
  const stuck = [];
  for (const stage of ['battlefield', 'fd']) for (const f2 of ['stick', 'brick', 'zip']) for (const lv of [1, 2, 3]) for (const rep of [0, 1]) {
    const m = boot(); m.startMatch({ countdown: 0, settings: { p1: 'stick', p2: f2, level: lv, stage } }); m.setCpu(true);
    const c = p(m, 1); let idle = 0, maxIdle = 0, last = '';
    for (let i = 0; i < 5000 && m.state() === 'playing'; i++) {
      const t = (i + rep * 17) % 53; m.keys.KeyJ = t < 2; m.keys.KeyD = (i % 300) < 120; m.keys.KeyA = (i % 300) > 180; m.keys.KeyW = t === 9; m.update();
      const sig = [Math.round(c.x), Math.round(c.y), c.attackType, c.action && c.action.type, c.shielding, c.jumpsquat].join();
      if (c.hitstun === 0 && c.hitstop === 0 && sig === last) idle++; else idle = 0; maxIdle = Math.max(maxIdle, idle); last = sig;
    }
    if (maxIdle >= 600) stuck.push(`${stage} ${f2} L${lv} r${rep}: ${maxIdle}`);
  }
  check('M1-EDGE-16 (part): in 36 CPU matches (2 stages x 3 fighters x 3 levels x 2 scripts, up to 5000 frames) the CPU never stays frozen for 600 frames', stuck.length === 0, stuck.join(', ') || '0/36 stuck');
}

// ---------- 115. ROADMAP M1-ATK-03: A during a dash or run = dash attack (verified at review d69fa39) ----------
{
  const route = (n, walk) => { const g = boot(); ground(g); const a = p(g, 0);
    if (walk) { g.keys.KeyD = true; steps(g, n); } else { g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); g.keys.KeyD = true; steps(g, n); }
    g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; let seen = null; for (let i = 0; i < 10 && !seen; i++) { g.update(); seen = a.attackType; } g.keys.KeyD = false; return seen; };
  const r = { dash3: route(3), dash8: route(8), run25: route(25), walk: route(10, true) };
  check('M1-ATK-03: tapping A during an initial dash (3 or 8 frames in) or a run (25 frames in) = dash attack on the keyboard (today the run slows below the 6.5 cut-off before the tap resolves, so it is an ftilt)',
    r.dash3 === 'dashatk' && r.dash8 === 'dashatk' && r.run25 === 'dashatk', JSON.stringify(r));
  check('M1-ATK-03 (guard): tapping A while walking is still an ftilt', r.walk === 'ftilt', r.walk);
}

// ---------- 116. ROADMAP M1-TECH-05: ledge grabs are counted per player per match (verified at review d69fa39) ----------
{
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
  const a = p(g, 0), m = g.platforms()[0]; let grabs = 0;
  for (let n = 0; n < 5; n++) { Object.assign(a, { x: m.x - 20, y: m.y + 10, vx: 0, vy: 2, onGround: false, ledge: false, action: null, helpless: false, noLedgeT: 0, attackFrame: 0, hitstun: 0 });
    for (let i = 0; i < 20 && !a.ledge; i++) g.update(); if (a.ledge) grabs++; a.ledge = false; a.x = m.x - 120; a.y = m.y + 200; steps(g, 40); }
  const after = a.ledgeGrabs; g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } });
  check('M1-TECH-05: p.ledgeGrabs counts every ledge grab in a match (5 scripted grabs = 5) and a new match starts at 0', grabs === 5 && after === 5 && a.ledgeGrabs === 0 && p(g, 1).ledgeGrabs === 0, `grabs ${grabs}, counter ${after}, after a new match ${a.ledgeGrabs}`);
}

// ---------- 117. ROADMAP M1-MOV-01: initial dash, dash-dance, run and run turnaround (verified at review d69fa39) ----------
// Melee (SmashWiki "Dash"): initial dash Mario 10, Fox 11, Bowser 13 frames (Stick, Zip, Brick); reversing during the initial dash starts a new dash the
// other way (dash-dance); after it the character runs, and reversing a run is a slow turnaround that only a jump interrupts.
{
  const mk = (fighter) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); return g; };
  const tapDash = (g, d) => { const k = d > 0 ? 'KeyD' : 'KeyA', o = d > 0 ? 'KeyA' : 'KeyD'; g.keys[o] = false; g.keys[k] = true; g.update(); g.keys[k] = false; g.update(); g.keys[k] = true; };
  // reversal k frames after the dash started: immediate turn (facing and velocity flip within 2 frames) or not
  const turnsAt = (fighter, k) => { const g = mk(fighter), a = p(g, 0); tapDash(g, 1); steps(g, k - 2); tapDash(g, -1); g.update();
    const r = a.facing === -1 && a.vx < 0; for (const key in g.keys) g.keys[key] = false; return r; };
  const lastTurn = f => { let last = 0; for (let k = 3; k <= 22; k++) if (turnsAt(f, k)) last = k; else break; return last; };
  // the keyboard reversal is a double tap: its dash input registers 2 updates after the reversal starts, so frames into the dash = k + 2 - 2 ... measured: lastTurn - 2
  const ID = { stick: lastTurn('stick') - 2, zip: lastTurn('zip') - 2, brick: lastTurn('brick') - 2 };
  check('M1-MOV-01: a reversal is an instant dash the other way only inside the initial dash: up to frame 10 (Stick) / 11 (Zip) / 13 (Brick) after the dash started (+-1)',
    Math.abs(ID.stick - 10) <= 1 && Math.abs(ID.zip - 11) <= 1 && Math.abs(ID.brick - 13) <= 1, JSON.stringify(ID));
  // dash-dance: reversal every 8 frames for 120 frames stays in a small band
  const g = mk('stick'), a = p(g, 0), x0 = a.x; let lo = 0, hi = 0, dir = 1, n = 2; tapDash(g, dir);
  while (n < 120) { for (let i = 0; i < 6 && n < 120; i++, n++) { g.update(); lo = Math.min(lo, a.x - x0); hi = Math.max(hi, a.x - x0); } dir = -dir; tapDash(g, dir); n += 2; }
  for (const key in g.keys) g.keys[key] = false;
  check('M1-MOV-01 (guard): dash-dancing (reversal every 8 frames for 120 frames) stays inside an 80-unit band', hi - lo <= 80, `band ${Math.round(lo)}..${Math.round(hi)}`);
  // run turnaround: reversing 25 frames into a run keeps skidding the old way for >= 4 frames before facing the new way
  const t = mk('stick'), b = p(t, 0); tapDash(t, 1); steps(t, 23); const xr = b.x; tapDash(t, -1);
  let fwd = 0, flipAt = -1; for (let i = 0; i < 40; i++) { const x = b.x; t.update(); if (b.x > x) fwd++; if (flipAt < 0 && b.facing === -1) flipAt = i; }
  for (const key in t.keys) t.keys[key] = false;
  check('M1-MOV-01: reversing a run is a run turnaround: the player keeps sliding forward >= 4 frames and turns only after >= 10 frames (no instant reversal)', fwd >= 4 && flipAt >= 10, `forward frames ${fwd}, facing flipped after ${flipAt} frames, slid ${Math.round(b.x - xr)}`);
  // a jump interrupts the run turnaround
  const j = mk('stick'), c = p(j, 0); tapDash(j, 1); steps(j, 23); tapDash(j, -1); steps(j, 3); const midTurn = c.vx > 0 && c.facing === 1;
  j.keys.KeyW = true; let air = false; for (let i = 0; i < 8; i++) { j.update(); if (!c.onGround) air = true; } for (const key in j.keys) j.keys[key] = false;
  check('M1-MOV-01: a jump during the run turnaround (still sliding forward, 5 frames in) interrupts it: airborne within 8 frames', midTurn && air, `mid-turnaround ${midTurn}, airborne ${air}`);
}

// ---------- 118. ROADMAP M1-MOV-12: ceiling tech (TODO until assigned and verified) ----------
// Melee: a player launched into a ceiling can tech it with the same timing as a wall tech. Ours: the underside only stops (or, after item 15, bounces).
{
  const ceil = (pressBefore) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), pl = g.platforms()[0], bot = pl.y + pl.depth; p(g, 1).x = pl.x + 20;
    Object.assign(a, { x: pl.x + pl.w / 2, y: bot + 30 + 40, vx: 0, vy: 0, kbVx: 0, kbVy: -14, onGround: false, ledge: false, action: null, attackFrame: 0, hitstun: 60, tumble: true, helpless: false, noLedgeT: 60 });
    // contact happens on update 3 (section 95); press shield `pressBefore` frames before it (null = never)
    const pressAt = pressBefore === null ? -99 : 3 - pressBefore;
    let act = null, prev = a.kbVy, before = null, after = null;
    for (let i = -40; i < 20; i++) {
      if (i === pressAt) g.keys.KeyL = true; if (i === pressAt + 1) g.keys.KeyL = false;
      if (i >= 0) { g.update(); if (!act && a.action) act = a.action.type; if (before === null && Math.abs(a.y - (bot + 30)) < 0.5) { before = prev; after = a.kbVy; } prev = a.kbVy; }
      else if (i >= pressAt) { const t = a.techT; g.update(); Object.assign(a, { x: pl.x + pl.w / 2, y: bot + 30 + 40, vy: 0, kbVy: -14, hitstun: 60, tumble: true, action: null }); }
    }
    g.keys.KeyL = false;
    return { act, ratio: before ? +(after / before).toFixed(2) : null };
  };
  const t5 = ceil(5), t18 = ceil(18), t30 = ceil(30), none = ceil(null);
  check('M1-MOV-12: shield pressed 5 or 18 frames before hitting the stage underside in tumble = ceiling tech (`ceiltech`); 30 frames early or no press = no tech',
    t5.act === 'ceiltech' && t18.act === 'ceiltech' && t30.act !== 'ceiltech' && none.act !== 'ceiltech', JSON.stringify({ t5, t18, t30, none }));
}

// ---------- 119. ROADMAP M1-MOV-04: tilt turn from a standstill (TODO until assigned and verified) ----------
// Melee (SmashWiki "Turn"): the standing turn lasts 11 frames for every character; walking can't start before it ends, most moves can.
{
  const g = boot(); ground(g); const a = p(g, 0); a.facing = 1; steps(g, 5); const x0 = a.x;
  g.keys.KeyA = true; let flip = -1, xs = [];
  for (let i = 1; i <= 20; i++) { g.update(); if (flip < 0 && a.facing === -1) flip = i; xs.push(Math.round(a.x - x0)); }
  g.keys.KeyA = false;
  const still = xs.slice(0, 10).every(d => Math.abs(d) < 2), walked = xs[19] <= -5;
  check('M1-MOV-04: holding the opposite direction from a standstill turns at once but walks only after the 11-frame turn (no movement in frames 1-10, walking by frame 20)',
    flip === 1 && still && walked, `faced back on frame ${flip}; x offsets ${xs.join(',')}`);
  const h = boot(); ground(h); const b = p(h, 0); b.facing = 1; steps(h, 5);
  h.keys.KeyA = true; steps(h, 3); h.keys.KeyJ = true; h.update(); h.keys.KeyJ = false; let atk = null, face = null; for (let i = 0; i < 8 && !atk; i++) { h.update(); atk = b.attackType; face = b.facing; } h.keys.KeyA = false;
  check('M1-MOV-04 (guard): an A tap 3 frames into a turn comes out as a forward tilt facing the new direction', atk === 'ftilt' && face === -1, `${atk} facing ${face}`);
}

// ---------- 120. [READY] ROADMAP M1-INP-01: no input buffer on keyboard (Melee), a 3-frame buffer for touch taps (TODO until assigned and verified) ----------
{
  const lagTest = (lead, touchTap) => { const g = boot(); ground(g); const a = p(g, 0); a.y -= 60; a.onGround = false; g.startAttack(a, 'fair');
    for (let i = 0; i < 60 && !(a.action && a.action.type === 'landing'); i++) g.update();
    const dur = a.action.dur; while (a.action && a.action.t < dur - lead) g.update();
    const ev = { preventDefault() {} };
    if (touchTap) { (g.el('attack')._L.touchstart || []).forEach(f => f(ev)); g.update(); (g.el('attack')._L.touchend || []).forEach(f => f(ev)); }
    else { g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; }
    let atk = null; for (let i = 0; i < 12 && !atk; i++) { g.update(); atk = a.attackType; } return atk; };
  const kb = [1, 2, 3].map(l => lagTest(l, false)), tc = [1, 2, 3].map(l => lagTest(l, true)), tcEarly = lagTest(6, true);
  check('M1-INP-01: keyboard A pressed 1-3 frames before landing lag ends does nothing (Melee has no general buffer)', kb.every(x => x === null), JSON.stringify(kb));
  check('M1-INP-01: a touch A tap 1-3 frames before landing lag ends comes out when the player can act; a tap 6 frames early is still lost',
    tc.every(x => x) && tcEarly === null, `taps 1-3 early: ${JSON.stringify(tc)}, 6 early: ${tcEarly}`);
}

// ---------- 121. [READY] M1 engine features: hitbox targets, command grabs, swept hitboxes, armor, jump-cancel windows, turn-on frames, DJC, attack routing (TODO until assigned and verified) ----------
{
  const base = { startup: 2, active: 4, recovery: 6, dmg: 5, bkb: 20, kbg: 50, angle: 45, hitboxes: [{ joint: 'body', dx: 25, dy: 0, r: 20 }] };
  const hitsWith = (name, extra, setup) => { const g = boot(); ground(g); g.attacks[name] = Object.assign({}, base, extra); const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = 0;
    if (setup) setup(g, a, v); g.startAttack(a, name); let hit = false;
    for (let i = 0; i < 14; i++) { const h0 = v.hp; if (!v.air) Object.assign(v, { x: a.x + 30, y: a.y }); else Object.assign(v, { x: a.x + 30, y: a.y - 14, onGround: false, vy: -2 }); g.update(); if (v.hp > h0) hit = true; }
    return { hit, g, a, v }; };
  // M1-HIT-10
  const gGround = hitsWith('slam', { targets: 'ground' }).hit, gAir = hitsWith('slam', { targets: 'ground' }, (g, a, v) => { v.air = true; }).hit;
  const aGround = hitsWith('aa', { targets: 'air' }).hit, aAir = hitsWith('aa', { targets: 'air' }, (g, a, v) => { v.air = true; }).hit;
  check('M1-HIT-10: a hitbox with targets "ground" hits a grounded target and not an airborne one; "air" the reverse', gGround && !gAir && !aGround && aAir, JSON.stringify({ gGround, gAir, aGround, aAir }));
  // M1-HIT-12
  const cg = (() => { const g = boot(); ground(g); g.attacks.cgrab = Object.assign({}, base, { grab: true, dmg: 0 }); const a = p(g, 0), v = p(g, 1); a.facing = 1; v.x = a.x + 30; g.keys.KeyL = false;
    g.startAttack(a, 'cgrab'); for (let i = 0; i < 10; i++) { v.shielding = true; v.x = a.x + 30; if (v.action && v.action.type === 'grabbed') break; g.update(); }
    return { grabbed: !!(v.action && v.action.type === 'grabbed'), holder: !!a.grabInfo, shieldHP: v.shieldHP }; })();
  check('M1-HIT-12: a hitbox with grab: true grabs a shielding target on contact (command grab beats shield)', cg.grabbed && cg.holder, JSON.stringify(cg));
  // M1-HIT-09: a hitbox that jumps 60 units per frame past a target still hits it
  const sweep = (() => { const g = boot(); ground(g); g.attacks.zoom = Object.assign({}, base, { startup: 1, active: 3, hitboxes: [{ joint: 'body', dx: 0, dy: 0, r: 8 }] }); const a = p(g, 0), v = p(g, 1);
    const x0 = a.x; a.facing = 1; v.x = x0 + 90; v.y = a.y; g.startAttack(a, 'zoom'); let hit = false;
    for (let k = 0; k < 6; k++) { a.x = x0 + 60 * k; a.vx = 0; v.x = x0 + 90; v.vx = 0; const h0 = v.hp; g.update(); if (v.hp > h0) hit = true; } return hit; })();
  check('M1-HIT-09: a body hitbox (r 8) that moves 60 units per frame across a target between two frames hits it (hitboxes swept from the last frame)', sweep, `hit ${sweep}`);
  // M1-HIT-13: armor
  const armor = (dmg) => { const g = boot(); ground(g); g.attacks.armd = Object.assign({}, base, { startup: 20, armor: { frames: [1, 20], threshold: 12 } }); const a = p(g, 0), b = p(g, 1); a.facing = 1; b.x = a.x + 30;
    g.startAttack(a, 'armd'); steps(g, 3); g.opt('applyHit')(b, a, dmg, 40, 45, 100); steps(g, 1); return { still: a.attackType === 'armd', kb: Math.round(Math.hypot(a.kbVx, a.kbVy) * 10) / 10, hp: a.hp }; };
  const a11 = armor(11), a13 = armor(13);
  check('M1-HIT-13: armor { frames: [1, 20], threshold: 12 }: an 11% hit deals damage but no knockback and the move continues; a 13% hit launches normally and cancels it', a11.still && a11.kb === 0 && a11.hp === 11 && !a13.still && a13.kb > 0, JSON.stringify({ a11, a13 }));
  // M1-TECH-02: jump-cancel window
  const jc = (pressAt) => { const g = boot(); ground(g); g.attacks.shine = Object.assign({}, base, { startup: 1, active: 3, recovery: 30, jumpCancel: [4, 999] }); const a = p(g, 0); g.startAttack(a, 'shine');
    let air = -1; for (let i = 1; i <= 20; i++) { g.keys.KeyW = a.attackFrame === pressAt; g.update(); if (air < 0 && !a.onGround) air = i; } g.keys.KeyW = false; return air; };
  const jc4 = jc(4), jc2 = jc(2);
  check('M1-TECH-02: a move with jumpCancel [4, 999] cancels into a jump when jump is pressed on its frame 4 (airborne well before the move would end); pressed on frame 2 it does not', jc4 > 0 && jc4 <= 10 && (jc2 < 0 || jc2 > 30), `airborne after ${jc4} (frame 4 press), ${jc2} (frame 2 press)`);
  // M1-ATK-15: turnOn
  const tn = (() => { const g = boot(); ground(g); g.attacks.spin = Object.assign({}, base, { turnOn: 3 }); const a = p(g, 0); a.facing = 1; g.startAttack(a, 'spin'); steps(g, 20); return a.facing; })();
  check('M1-ATK-15: a move with turnOn: 3 leaves the attacker facing the other way', tn === -1, `facing ${tn}`);
  // M1-ATK-13: double-jump cancel
  const djc = (flag) => { const g = boot(); ground(g); const a = p(g, 0); g.FIGHTERS.stick.djc = flag;
    g.keys.KeyW = true; steps(g, 8); g.keys.KeyW = false; steps(g, 20); g.keys.KeyW = true; g.update(); g.keys.KeyW = false; steps(g, 4); const y0 = a.y;
    g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; let minY = a.y; for (let i = 0; i < 25; i++) { g.update(); minY = Math.min(minY, a.y); } g.FIGHTERS.stick.djc = undefined; return Math.round(y0 - minY); };
  const withD = djc(true), without = djc(false);
  check('M1-ATK-13: with djc, an aerial 5 frames after the double jump (past the tap-jump up-air refund window) stops its rise (rises < 25 more); without djc it keeps rising (>= 40)', withD < 25 && without >= 40, `rise with djc ${withD}, without ${without}`);
  // M1-ATK-08
  const r8 = (() => { const g = boot(); ground(g); const f = tryVal(() => g.opt('atkRoute')); return typeof f === 'function' ? JSON.stringify(f(p(g, 0), { move: 0, up: false, down: false }, 'A', false)) : 'missing'; })();
  check('M1-ATK-08: atkRoute(p, inp, kind, heavy) exists and routes a neutral A to the jab (every A / B press goes through it)', r8 === '["jab",false]', r8);
}

// ---------- 122. [READY] ROADMAP M1-GRAB-02 jump-cancelled grab; wavedash from every start state; soak test (TODO until assigned and verified) ----------
{
  const mk = f => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); return g; };
  const jcg = (() => { const g = mk('stick'), a = p(g, 0); g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); g.keys.KeyD = true; steps(g, 20);
    g.keys.KeyW = true; g.update(); g.keys.KeyW = false; g.keys.KeyZ = true; g.update(); g.keys.KeyZ = false; let act = null;
    for (let i = 0; i < 6 && !act; i++) { g.update(); if (a.action) act = a.action.type; } for (const k in g.keys) g.keys[k] = false; return { act, ground: a.onGround }; })();
  check('M1-GRAB-02: Z pressed during jumpsquat (out of a run) grabs on the ground instead of jumping (Melee jump-cancelled grab)', jcg.act === 'grab' && jcg.ground, JSON.stringify(jcg));
  const sg = (() => { const g = mk('stick'), a = p(g, 0); g.keys.KeyL = true; steps(g, 5); g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; const r1 = a.action && a.action.type;
    g.keys.KeyL = false; const h = mk('stick'), b = p(h, 0); h.keys.KeyL = true; steps(h, 5); h.keys.KeyZ = true; h.update(); h.keys.KeyZ = false; h.keys.KeyL = false; return [r1, b.action && b.action.type]; })();
  check('M1-GRAB-02 (shield grab): A or Z while shielding = grab (Melee)', sg[0] === 'grab' && sg[1] === 'grab', JSON.stringify(sg));
  const wd = [];
  for (const f of ['stick', 'zip', 'brick']) for (const from of ['shield', 'stand', 'run']) {
    const g = mk(f), a = p(g, 0);
    if (from === 'shield') { g.keys.KeyL = true; steps(g, 5); g.keys.KeyL = false; }
    if (from === 'run') { g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); g.keys.KeyD = true; steps(g, 20); g.keys.KeyD = false; }
    const xs = a.x, ys = a.y; g.keys.KeyW = true; g.update(); g.keys.KeyW = false; g.keys.KeyD = true; g.keys.KeyS = true;
    // spec run c913f62: the slide is measured on the last update of the wavedash's landing action (the slide itself), not 20 updates later:
    // the old >= 60 at the end counted ~24 units of the M1-MOV-05 down + side creep after the landing, which M2-MECH-01a removes (Melee: no crawl)
    let dodged = false, land = null; for (let i = 0; i < 28; i++) { if (i < 8 && !a.onGround && !dodged) { g.keys.KeyL = true; g.update(); g.keys.KeyL = false; dodged = true; } else g.update(); if (a.action && a.action.type === 'landing') land = Math.round(a.x - xs); }
    for (const k in g.keys) g.keys[k] = false;
    wd.push({ f, from, d: land, level: Math.abs(a.y - ys) < 1 });
  }
  const wdS = f => (wd.find(r => r.f === f && r.from === 'stand') || {}).d;
  check('M1-TECH-01: a wavedash (jump, then air dodge down-forward on the first airborne frame) works for every fighter from a stand, out of shield and out of a run: >= 40 units slid by the end of its landing (>= 60 out of a run), back on the ground; slide length Zip > Stick > Brick (GDD slideFriction)', wd.every(r => r.d !== null && r.d >= (r.from === 'run' ? 60 : 40) && r.level) && wdS('zip') > wdS('stick') && wdS('stick') > wdS('brick'), wd.map(r => `${r.f}/${r.from} ${r.d}`).join(', '));
  // M1-TEST-02: soak test, 36,000 frames (10 minutes) of CPU vs scripted P1 on both stages: no throw, every number finite, percent within 0-999
  let err = null, bad = null;
  for (const stage of ['battlefield', 'fd']) { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'brick', level: 3, stage } }); g.setCpu(true);
    try { for (let i = 0; i < 18000 && !bad; i++) { const t = i % 41; g.keys.KeyJ = t < 2; g.keys.KeyK = t === 20; g.keys.KeyD = (i % 300) < 110; g.keys.KeyA = (i % 300) > 170; g.keys.KeyW = t === 9; g.keys.KeyL = t > 35; g.keys.KeyZ = t === 30; g.update();
        if (g.state() !== 'playing') g.restartMatch();
        for (const q of g.players) { if (![q.x, q.y, q.vx, q.vy, q.kbVx, q.kbVy, q.hp].every(Number.isFinite) || q.hp < 0 || q.hp > 999) bad = `${stage} frame ${i}: P${q.id + 1} ${[q.x, q.y, q.vx, q.vy, q.hp].map(n => +(+n).toFixed(1))}`; } } }
    catch (e) { err = `${stage}: ${e.message}`; } for (const k in g.keys) g.keys[k] = false; }
  check('M1-TEST-02: soak test, 2 x 18,000 frames of CPU vs scripted input: no exception, all positions / velocities / percents finite, percent 0-999', !err && !bad, err || bad || 'clean');
}

// ---------- 123. ROADMAP M1-CPU-01 (part 1): the CPU brain works for any slot (verified at review 634a977) ----------
{
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 3, stage: 'fd' } });
  const slotOK = tryVal(() => { g.opt('cpuSlot = 0'); return g.opt('cpuSlot') === 0; });
  g.setCpu(true); const c = p(g, 0), h = p(g, 1); let attacks = 0, wasAtk = false;
  for (let i = 0; i < 1800; i++) { g.update(); const at = c.attackFrame > 0 || (c.action && /grab|throw/.test(c.action.type)); if (at && !wasAtk) attacks++; wasAtk = at; if (g.state() !== 'playing') break; }
  const k = boot(); k.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); tryVal(() => k.opt('cpuSlot = 0')); k.setCpu(true); ground(k);
  const hx = p(k, 1).x; k.keys.KeyA = true; steps(k, 10); k.keys.KeyA = false; const moved = Math.round(p(k, 1).x - hx);
  const src = html.slice(html.indexOf('function cpuThink'), html.indexOf('function cpuThink') > 0 ? html.indexOf('\n}\n', html.indexOf('function cpuThink')) : 0);
  check('M1-CPU-01: with cpuSlot = 0 the CPU plays P1 (10+ attacks or grabs in 1800 frames against an idle P2), the keyboard drives P2, and cpuThink(c, t) has no p2 / players[1]',
    slotOK && attacks >= 10 && moved < -20 && src.length > 100 && !/\bp2\b|players\[1\]/.test(src), `cpuSlot settable ${slotOK}, CPU attacks ${attacks}, keyboard moved P2 ${moved} (left, the way it faces), cpuThink ${src.length > 100 ? 'found' : 'missing'}`);
}

// ---------- 124. ROADMAP M1-CPU-03: CPU levels 1-10 (verified at review 634a977) ----------
{
  const g = boot(); const rows = tryVal(() => g.opt('CPU_LEVELS10'));
  const fields = ['aggro', 'tech', 'grab', 'shield'];
  const mono = Array.isArray(rows) && rows.length === 10 && rows.every((r, i) => i === 0 || (fields.every(k => r[k] >= rows[i - 1][k]) && r.recoverFail <= rows[i - 1].recoverFail && +r.di >= +rows[i - 1].di));   // di: boolean before M1-CPU-05, a chance 0-1 after
  const old = Array.isArray(rows) && [[2, 0], [5, 1], [8, 2]].every(([L, o]) => { const a = rows[L - 1], b = g.opt('CPU_LEVELS')[o]; return ['aggro', 'tech', 'grab', 'shield', 'recoverFail'].every(k => a[k] === b[k]); });   // di left out: M1-CPU-05 replaces the old on/off DI
  const mapped = [0, 1, 2].map(l => { const h = boot(); h.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: l } }); return tryVal(() => h.opt('cpuLevelNum()')); });
  const t = boot(1280, 720, { noStart: true }); const lv0 = tryVal(() => t.opt('cpuLevelNum()')); for (let i = 0; i < 3; i++) t.tapBtn('m-lvl'); const lv3 = tryVal(() => t.opt('cpuLevelNum()'));
  const san = tryVal(() => [t.opt('sanitizeSettings')({ cpuLevel: 7 }).cpuLevel, t.opt('sanitizeSettings')({ cpuLevel: 11 }).cpuLevel]);
  check('M1-CPU-03: 10 CPU levels: every skill field rises with the level (recovery failures fall), levels 2 / 5 / 8 equal the old Easy / Normal / Hard, the old setting 0 / 1 / 2 maps to 2 / 5 / 8, the menu button steps the level, a saved cpuLevel 1-10 survives sanitizing',
    mono && old && JSON.stringify(mapped) === '[2,5,8]' && lv0 === 5 && lv3 === 8 && JSON.stringify(san) === '[7,null]', `monotonic ${mono}, old rows kept ${old}, mapping ${JSON.stringify(mapped)}, menu ${lv0} -> ${lv3}, sanitize ${JSON.stringify(san)}`);
}

// ---------- 125. ROADMAP M1-ATK-01: smash by flick (verified at review 634a977) ----------
// Owner decision: tap = light / hold = heavy stays, and Melee's flick + A = smash is added. Keyboard: a direction pressed on the same frame as A is a flick.
{
  const kb = ['ArrowRight', 'ArrowUp', 'ArrowDown'].map(k => groundA([k], 1, 0).type);
  // pad: left stick from neutral to full in one frame + A within 2 frames = smash; a slow push (0.3 -> 0.5 -> 0.7 over frames) + A = tilt
  const pad = (path, aAt) => { const pd = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), connected: true, id: 'stub' };
    const g = boot(1280, 720, { navigator: { getGamepads: () => [pd], maxTouchPoints: 0 } }); ground(g); const a = p(g, 0); a.facing = 1; let got = null;
    for (let i = 0; i < 16 && !got; i++) { const v = path[Math.min(i, path.length - 1)]; pd.axes[0] = v[0]; pd.axes[1] = v[1]; pd.buttons[0].pressed = i === aAt; pd.buttons[0].value = i === aAt ? 1 : 0; g.update(); got = a.attackType; }
    return got; };
  const flickF = pad([[0, 0], [1, 0]], 2), flickU = pad([[0, 0], [0, -0.75]], 2), flickD = pad([[0, 0], [0, 1]], 1), slowF = pad([[0, 0], [0.3, 0], [0.45, 0], [0.55, 0]], 5);
  check('M1-ATK-01: keyboard arrow + A on the same frame = smash (fsmash / usmash / dsmash); pad stick flicked to full + A within 2 frames = smash; a slow push to 0.55 (tilt zone) + A = tilt',
    JSON.stringify(kb) === '["fsmash","usmash","dsmash"]' && flickF === 'fsmash' && flickU === 'usmash' && flickD === 'dsmash' && slowF === 'ftilt', JSON.stringify({ kb, flickF, flickU, flickD, slowF }));
}

// ---------- 126. ROADMAP M1-MOV-10: ledge-dash keeps ledge intangibility (owner session; passes today, regression guard) ----------
{
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
  const a = p(g, 0), m = g.platforms()[0]; Object.assign(a, { x: m.x - 20, y: m.y + 10, vx: 0, vy: 2, onGround: false, ledge: false, action: null, helpless: false, noLedgeT: 0, ledgeInvUsed: false });
  for (let i = 0; i < 20 && !a.ledge; i++) g.update(); const grabbed = a.ledge; steps(g, 6);
  g.keys.KeyS = true; g.update(); g.keys.KeyS = false; g.keys.KeyW = true; g.update(); g.keys.KeyW = false; g.update();
  g.keys.KeyD = true; g.keys.KeyS = true; g.keys.KeyL = true; g.update(); g.keys.KeyL = false;
  let landed = null; for (let i = 0; i < 30 && !landed; i++) { g.update(); if (a.onGround) landed = { onStage: a.x >= m.x, left: a.intangible, intangible: g.isIntangible(a) }; }
  g.keys.KeyD = false; g.keys.KeyS = false;
  check('M1-MOV-10: ledge-dash (grab, drop, jump, air dodge toward the stage) lands on the stage with >= 5 frames of ledge intangibility left', grabbed && landed && landed.onStage && landed.left >= 5 && landed.intangible, JSON.stringify(landed));
}

// ---------- 127. ROADMAP M1-TOUCH-02 / M1-TOUCH-04 / M1-INP-03: touch Z and J buttons, tap jump toggle (verified at review 634a977) ----------
{
  const ev = { preventDefault() {} };
  const press = (g, id, on) => (g.el(id)._L[on ? 'touchstart' : 'touchend'] || []).forEach(f => f(ev));
  // Z: a tap next to the opponent grabs
  const z = (() => { const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); a.facing = 1; v.x = a.x + 35; press(g, 'zbtn', true); g.update(); press(g, 'zbtn', false);
    let got = null; for (let i = 0; i < 12 && !got; i++) { g.update(); if (a.action && /grab|hold/.test(a.action.type)) got = a.action.type; } return got; })();
  check('M1-TOUCH-02: the touch Z button (#zbtn) grabs', z === 'grab' || z === 'hold', `${z}`);
  // J: a 2-frame tap = short hop, held = full hop
  const hop = n => { const g = boot(); ground(g); const a = p(g, 0), y0 = a.y; press(g, 'jbtn', true); steps(g, n); press(g, 'jbtn', false); let top = a.y; for (let i = 0; i < 50; i++) { g.update(); top = Math.min(top, a.y); } return Math.round(y0 - top); };
  const sh = hop(2), fh = hop(12);
  check('M1-TOUCH-04: the touch J button (#jbtn): a 2-frame tap = short hop, held = full hop (higher by 40+)', sh > 20 && fh > sh + 40, `short ${sh}, full ${fh}`);
  // tap jump off: W (up) no longer jumps, so W + A = up-tilt on the ground; the jump key KeyI still jumps
  const tj = (() => { const g = boot(); g.settings.tapJump = false; ground(g); const a = p(g, 0);
    g.keys.KeyW = true; steps(g, 6); const stayed = a.onGround; g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; let atk = null; for (let i = 0; i < 8 && !atk; i++) { g.update(); atk = a.attackType; } g.keys.KeyW = false; steps(g, 20);
    g.keys.KeyI = true; let air = false; for (let i = 0; i < 10; i++) { g.update(); if (!a.onGround) air = true; } g.keys.KeyI = false; return { stayed, atk, air }; })();
  check('M1-INP-03: with settings.tapJump = false, holding up does not jump, up + A = utilt, and the jump key (I) jumps', tj.stayed && tj.atk === 'utilt' && tj.air, JSON.stringify(tj));
  const on = (() => { const g = boot(); ground(g); const a = p(g, 0); g.keys.KeyW = true; let air = false; for (let i = 0; i < 10; i++) { g.update(); if (!a.onGround) air = true; } g.keys.KeyW = false; return air; })();
  check('M1-INP-03 (guard): tap jump is on by default (up jumps)', on, `${on}`);
}

// ---------- 128. ROADMAP M1-INP-04: keyboard C-stick (verified at 6158211) ----------
{
  const cs = (key, air) => { const g = boot(); ground(g); const a = p(g, 0); a.facing = 1; if (air) { a.y -= 300; a.onGround = false; a.vy = 0; }   // well above Battlefield's platforms
    g.keys[key] = true; g.update(); g.keys[key] = false; let got = null; for (let i = 0; i < 6 && !got; i++) { g.update(); got = a.attackType; } return got; };
  const r = { n6: cs('Numpad6'), n4: cs('Numpad4'), n8: cs('Numpad8'), n2: cs('Numpad2'), air8: cs('Numpad8', true), air6: cs('Numpad6', true) };
  check('M1-INP-04: in 1-player matches numpad 8 / 4 / 6 / 2 are P1\'s C-stick: fsmash (6, and 4 turned around), usmash (8), dsmash (2) on the ground; uair / fair in the air',
    r.n6 === 'fsmash' && r.n4 === 'fsmash' && r.n8 === 'usmash' && r.n2 === 'dsmash' && r.air8 === 'uair' && r.air6 === 'fair', JSON.stringify(r));
}

// ---------- 129. ROADMAP M1-HUD-01 / M1-HUD-03: percent roll-up and match clock (verified at 98e87af / 4ea3c04) ----------
{
  const hudTexts = (g, texts) => { texts.length = 0; g.render(); return texts.map(t => t[0]); };
  const texts = []; const g = boot(1280, 720, { texts }); ground(g);
  const a = p(g, 0), v = p(g, 1); v.x = a.x + 30; g.opt('applyHit')(a, v, 30, 0, 45, 0);
  const shown = []; for (let i = 0; i < 8; i++) { g.update(); const pc = hudTexts(g, texts).filter(t => /^\d+%$/.test(t)).map(t => +t.slice(0, -1)); shown.push(Math.max(...pc)); }
  const rising = shown.filter((x, i) => i === 0 || x > shown[i - 1]).length;
  check('M1-HUD-01: a 30% hit rolls the HUD percent up over ~6 frames (3+ distinct rising values, 30 by frame 7), not at once', shown[0] < 30 && rising >= 3 && shown[6] === 30, shown.join(','));
  const t2 = []; const k = boot(1280, 720, { texts: t2 }); k.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1 } }); k.setCpu(false);
  const c0 = hudTexts(k, t2).find(t => /^\d\d:\d\d\.\d\d$/.test(t)); steps(k, 60); const c60 = hudTexts(k, t2).find(t => /^\d\d:\d\d\.\d\d$/.test(t)); steps(k, 61); const c121 = hudTexts(k, t2).find(t => /^\d\d:\d\d\.\d\d$/.test(t));
  check('M1-HUD-03: a match clock mm:ss.cc counts down from 08:00.00 (60 frames = 1 s): 08:00.00, 07:59.00, then 07:57.98 after 121 frames', c0 === '08:00.00' && c60 === '07:59.00' && c121 === '07:57.98', `${c0} / ${c60} / ${c121}`);
}

// ---------- 130. ROADMAP M1-EDGE-11: settings and rendering never change the sim (verified at c08f068, review 8b8265c) ----------
// Found by the owner session: blood particles, decals, particles and the render's shake use Math.random, the same generator as the CPU,
// so turning blood off (or rendering more often) changes what the CPU does.
{
  const snap = g => JSON.stringify(g.players.map(q => { const o = {}; for (const [k, v] of Object.entries(q)) if (typeof v !== 'function' && k !== 's' && !/^(arm|leg|hand|trail|animT|hpShown|hpRoll|hpTarget)$/.test(k)) o[k] = v; return o; }));
  const run = (key, renders) => { seed = 4242; const g = boot(); g.setCpu(true); for (let i = 0; i < 300; i++) { g.update(); for (let r = 0; r < renders; r++) g.render(); }
    g.togglePause(); if (key) g.settings[key] = key === 'music' ? 2 : !g.settings[key]; g.togglePause();
    for (let i = 0; i < 600; i++) { g.update(); for (let r = 0; r < renders; r++) g.render(); } return snap(g); };
  const base = run(null, 0), r = { blood: run('blood', 0) === base, sound: run('sound', 0) === base, music: run('music', 0) === base, render3: run(null, 3) === base };
  check('M1-EDGE-11: toggling blood / sound / music mid-pause, or rendering 3 times per update, leaves the sim identical after 900 frames of CPU play (presentation randomness on its own generator)',
    Object.values(r).every(Boolean), JSON.stringify(r));
  // M1-GRAB-06 (part): a touch tap mashes out of a grab like a key press
  const g = boot(); ground(g); const a = p(g, 1), v = p(g, 0); a.facing = -1; a.x = v.x + 30; a.grabInfo = { victim: 0, timer: 200 }; g.startAction(a, 'hold'); g.startAction(v, 'grabbed', { by: 1 });
  g.update(); const t0 = a.grabInfo.timer, ev = { preventDefault() {} }; (g.el('attack')._L.touchstart || []).forEach(f => f(ev)); g.update(); (g.el('attack')._L.touchend || []).forEach(f => f(ev)); g.update();
  check('M1-GRAB-06 (part): a touch A tap while grabbed takes 6 frames off the grab timer, like a key mash', a.grabInfo && t0 - a.grabInfo.timer >= 7, `timer ${t0} -> ${a.grabInfo && a.grabInfo.timer}`);
}

// ---------- 131. ROADMAP M1-TOUCH-03 / M1-TOUCH-07: touch C-stick swipe zone, touch stick radius / deadzone / fixed mode (verified at a6c9761 / 3596e10; C-stick ASDI = section 150) ----------
{
  const tev = (id, x, y) => ({ preventDefault() {}, changedTouches: [{ identifier: id, clientX: x, clientY: y }], touches: [{ identifier: id, clientX: x, clientY: y }] });
  const fire = (g, el, type, ev) => (g.el(el)._L[type] || []).forEach(f => f(ev));
  // C-stick swipe: right in the zone on the ground = fsmash; up in the air = uair
  const sw = (dx, dy, air) => { const g = boot(); ground(g); const a = p(g, 0); a.facing = 1; if (air) { a.y -= 300; a.onGround = false; a.vy = 0; }
    fire(g, 'czone', 'touchstart', tev(5, 500, 300)); fire(g, 'czone', 'touchmove', tev(5, 500 + dx, 300 + dy)); g.update(); fire(g, 'czone', 'touchend', tev(5, 500 + dx, 300 + dy));
    let got = null; for (let i = 0; i < 6 && !got; i++) { g.update(); got = a.attackType; } return got; };
  const c = { right: sw(40, 0), up: sw(0, -40), airUp: sw(0, -40, true), short: sw(10, 0) };
  check('M1-TOUCH-03: a 24+ px swipe in the C-stick zone (#czone) is a C-stick flick: right = fsmash, up = usmash, up in the air = uair; a 10 px wiggle does nothing',
    c.right === 'fsmash' && c.up === 'usmash' && c.airUp === 'uair' && c.short === null, JSON.stringify(c));
  // stick radius / deadzone
  const stickMove = (settingsPatch, px) => { const g = boot(); Object.assign(g.settings, settingsPatch); ground(g); const a = p(g, 0); const x0 = a.x;
    fire(g, 'joystick', 'touchstart', tev(7, 200, 600)); fire(g, 'joystick', 'touchmove', tev(7, 200 + px, 600)); steps(g, 12); fire(g, 'joystick', 'touchend', tev(7, 200 + px, 600)); return Math.round(a.x - x0); };
  const r = { r48_20: stickMove({}, 20), r30_20: stickMove({ touchRadius: 30 }, 20), dz3_10: stickMove({ touchDeadzone: 0.3 }, 10), dz0_10: stickMove({}, 10) };
  check('M1-TOUCH-07: settings.touchRadius 30 makes a 20 px push go faster than the default 48 (0.67 vs 0.42 deflection); settings.touchDeadzone 0.3 ignores a 10 px push that the default deadzone walks with',
    r.r30_20 > r.r48_20 + 5 && r.dz3_10 === 0 && r.dz0_10 > 0, JSON.stringify(r));
}

// ---------- 132. ROADMAP M1-MOV-07: platform drop needs a flick (analog) or a double tap (keyboard); a slow / single hold crouches (verified at 74090b3, review 8b8265c) ----------
{
  const onPlat = (g) => { ground(g); const v = p(g, 0), q = g.platforms()[1]; Object.assign(v, { x: q.x + 60, y: q.y - 40, vx: 0, vy: 0, onGround: true, onSoft: true }); steps(g, 20); return { v, q }; };
  const kb = (seq) => { const g = boot(); const { v, q } = onPlat(g); for (const on of seq) { g.keys.KeyS = on; g.update(); } g.keys.KeyS = false; steps(g, 6); return Math.round(v.y + 40 - q.y); };
  const hold = kb(Array(12).fill(true)), dbl = kb([true, true, false, false, true, true, true, true]);
  const pad = (ys) => { const pd = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), connected: true, id: 'stub' };
    const g = boot(1280, 720, { navigator: { getGamepads: () => [pd], maxTouchPoints: 0 } }); const { v, q } = onPlat(g);
    for (const y of ys) { pd.axes[1] = y; g.update(); } pd.axes[1] = 0; steps(g, 6); return Math.round(v.y + 40 - q.y); };
  const flick = pad([0, 1, 1, 1]), slow = pad([0, 0.2, 0.4, 0.55, 0.7, 0.8, 0.8, 0.8]);
  check('M1-MOV-07: on a soft platform, keyboard: holding S crouches (stays), S tapped twice drops; pad: a flick down (0 -> 1 in one frame) drops, a slow push down crouches',
    hold === 0 && dbl > 10 && flick > 10 && slow === 0, JSON.stringify({ hold, dbl, flick, slow }));
}

// ---------- 133. ROADMAP M1-HUD-04: training percent setter and speed (verified at 902b2e4) ----------
{
  const tr = () => { const g = boot(); tryVal(() => g.opt('startMatch')({ mode: 'training', countdown: 0 })); g.setCpu(false); ground(g); return g; };
  const g = tr(); const pcts = []; for (let i = 0; i < 3; i++) { g.tapBtn('p-pct'); pcts.push(p(g, 1).hp); }
  const fall = (speedTaps, calls) => { const k = tr(); for (let i = 0; i < speedTaps; i++) k.tapBtn('p-speed'); const a = p(k, 0); a.y -= 300; a.onGround = false; a.vy = 0; const y0 = a.y; steps(k, calls); return Math.round(a.y - y0); };
  const f1 = fall(0, 20), fHalf = fall(1, 40), fQuarter = fall(2, 80);
  check('M1-HUD-04: in training the pause-menu percent setter steps the CPU to 50 / 100 / 150 %, and the speed setting x0.5 / x0.25 advances the sim 1 frame per 2 / 4 updates (same fall after 40 / 80 updates as after 20 at x1)',
    JSON.stringify(pcts) === '[50,100,150]' && f1 > 20 && Math.abs(fHalf - f1) <= 1 && Math.abs(fQuarter - f1) <= 1, JSON.stringify({ pcts, f1, fHalf, fQuarter }));
}

// ---------- 134. ROADMAP M1-ART-04: impact frame on strong hits, off with reduced flashing (verified at 1b52185) ----------
{
  const fulls = (kbBkb, reduce) => { const rects = []; const g = boot(1280, 720, { rects }); if (reduce) g.settings.reduceFlash = true; ground(g);
    const a = p(g, 0), v = p(g, 1); v.x = a.x + 30; g.opt('applyHit')(a, v, 10, kbBkb, 45, 0); tryVal(() => g.opt('presentEvents')()); rects.length = 0; g.render();   // M4-DET-02e: the impact frame comes from presentEvents
    return rects.filter(r => r[2] >= 1280 && r[3] >= 720).length; };
  const weak = fulls(60), strong = fulls(160), strongRF = fulls(160, true);
  check('M1-ART-04: a hit with KB > 120 draws an impact frame (one extra full-screen dark layer) right after it; KB 60 does not; settings.reduceFlash turns it off',
    strong === weak + 1 && strongRF === weak, JSON.stringify({ weak, strong, strongRF }));
}

// ---------- 135. ROADMAP M1-ART-05: training DI indicator (verified at fd6e818) ----------
{
  const lines = (mode, frames) => { const strokes = []; const g = boot(1280, 720, { strokes }); if (mode === 'training') tryVal(() => g.opt('startMatch')({ mode: 'training', countdown: 0 })); g.setCpu(false); ground(g);
    const a = p(g, 0), v = p(g, 1); v.x = a.x + 30; v.input = Object.assign({}, v.input, { stickX: 0, stickY: -1 }); g.opt('applyHit')(a, v, 12, 60, 45, 100);
    steps(g, frames); strokes.length = 0; g.render(); return strokes.filter(c => /^#9a9aa8$|^#ffd23f$/i.test(c)).length; };
  const tr = lines('training', 10), vs = lines('versus', 10), late = lines('training', 80);
  check('M1-ART-05: in training, a hit draws two launch lines (grey dashed = no DI #9a9aa8, yellow = with DI #ffd23f) for 60 frames; none in versus or after 60 frames', tr === 2 && vs === 0 && late === 0, JSON.stringify({ tr, vs, late }));
}

// ---------- 136. ROADMAP M1-INP-02 (binding layer): key remapping, conflicts, saved bindings (verified at 0d1d63c) ----------
{
  const jabWith = (bind, key) => { const g = boot(); g.settings.bindings = bind; ground(g); const a = p(g, 0); g.keys[key] = true; g.update(); g.keys[key] = false; let got = null; for (let i = 0; i < 6 && !got; i++) { g.update(); got = a.attackType; } return got; };
  const b = { '1p': { attack: ['KeyU'] } };
  const r = { u: jabWith(b, 'KeyU'), j: jabWith(b, 'KeyJ'), dflt: jabWith(undefined, 'KeyJ') };
  const g = boot(); g.settings.bindings = { '1p': { grab: ['KeyJ'] } }; const conf = tryVal(() => g.opt("bindingConflicts('1p')"));
  const san = tryVal(() => g.opt('sanitizeSettings')({ bindings: { '1p': { attack: ['KeyU'], jump: [5], evil: ['KeyQ'] }, x: {} } }).bindings);
  check('M1-INP-02: settings.bindings["1p"].attack = ["KeyU"] makes U attack and J do nothing (default J still attacks); binding grab to J (attack\'s key) is reported by bindingConflicts; saved bindings keep valid key lists only',
    r.u === 'jab' && r.j === null && r.dflt === 'jab' && Array.isArray(conf) && conf.length === 1 && san && JSON.stringify(san) === '{"1p":{"attack":["KeyU"]}}', JSON.stringify({ r, conf, san }));
}

// ---------- 137. ROADMAP M1-CPU-01 item 50 / M1-EDGE-16: CPU vs CPU stuck detector (verified at review 634a977) ----------
{
  const think = tryVal(() => boot().opt('cpuThink'));
  const stuck = []; let ran = 0;
  if (typeof think === 'function') {
    for (const stage of ['battlefield', 'fd']) for (const [f1, f2] of [['stick', 'brick'], ['zip', 'stick'], ['brick', 'zip']]) for (const lv of [0, 1, 2]) {
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f1, p2: f2, level: lv, stage } }); g.setCpu(true); ran++;
      // P1 is a second CPU: its input comes from cpuThink(P1, P2) in place of the keyboard sample, then the game's own controlPlayer runs it
      // (since review 8b8265c, M1-CPU-01b: cpuThink writes only the input, so calling it after update() would no longer move P1)
      g.opt('(() => { const o = sampleP1Input; sampleP1Input = (q, slot = 0) => { if (slot === 0 && !isTwoP()) { cpuThink(q, players[1]); return; } return o(q, slot); }; })()');
      const idle = [0, 0], last = ['', ''], mx = [0, 0];
      for (let i = 0; i < 4000 && g.state() === 'playing'; i++) { g.update();
        g.players.forEach((c, k) => { const sig = [Math.round(c.x), Math.round(c.y), c.attackType, c.action && c.action.type, c.shielding].join();
          if (c.hitstun === 0 && c.hitstop === 0 && sig === last[k]) idle[k]++; else idle[k] = 0; mx[k] = Math.max(mx[k], idle[k]); last[k] = sig; }); }
      if (Math.max(...mx) >= 600) stuck.push(`${stage} ${f1}-${f2} L${lv}: ${mx}`);
    }
  }
  check('M1-CPU-01 (with M1-EDGE-16): 18 CPU-vs-CPU matches (cpuThink drives P1 too; 2 stages x 3 pairings x 3 levels, up to 4000 frames): no CPU frozen for 600 frames', ran === 18 && stuck.length === 0, ran ? (stuck.join(', ') || `0/${ran} stuck`) : 'cpuThink missing');
}

// ---------- 138. ROADMAP M1-HUD-02: 3-2-1-GO! driven by the sim (verified at dad0a6d) ----------
{
  const texts = []; const g = boot(1280, 720, { texts }); g.startMatch({ countdown: 180, settings: { p1: 'stick', p2: 'stick', level: 1 } }); g.setCpu(false);
  const seen = []; let goFrames = 0, firstGo = -1;
  for (let i = 1; i <= 260; i++) { g.update(); texts.length = 0; g.render(); g.render(); const t = texts.map(x => x[0]); const n = t.find(x => /^[123]$/.test(x)); if (n && seen[seen.length - 1] !== n) seen.push(n);
    if (t.includes('GO!')) { goFrames++; if (firstGo < 0) firstGo = i; } }
  check('M1-HUD-02: the countdown shows 3, 2, 1, then GO! from the update that ends it, for 38-40 updates however often the game renders (rendered twice per update here)',
    seen.join('') === '321' && firstGo === 180 && goFrames >= 38 && goFrames <= 40, `numbers ${seen.join(',')}, GO! from update ${firstGo} for ${goFrames}`);
}

// ---------- 139. ROADMAP M1-ART-03 (powershield part): powershield flash and ring (verified at 89b40b1) ----------
{
  const ring = (lead) => { const strokes = []; const g = boot(1280, 720, { strokes }); ground(g); const v = p(g, 0), a = p(g, 1); a.x = v.x + 45; a.facing = -1; v.facing = 1;
    let hitAt = -1; const START = 20; let rings = 0;
    for (let i = 1; i < 45; i++) { if (i === START) g.startAttack(a, 'ftilt'); if (i === START + 4 - lead + 1) g.keys.KeyL = true; const ss = v.shieldStun; g.update(); if (ss === 0 && v.shieldStun > 0) hitAt = i;
      if (hitAt > 0 && i === hitAt + 2) { strokes.length = 0; g.render(); rings = strokes.filter(c => c === '#e8fbff').length; } }
    g.keys.KeyL = false; return { hitAt, rings }; };
  const ps = ring(2), normal = ring(8);
  check('M1-ART-03: a powershield draws a white ring (#e8fbff) around the shield right after the hit; a normal block does not', ps.hitAt > 0 && ps.rings >= 1 && normal.hitAt > 0 && normal.rings === 0, JSON.stringify({ ps, normal }));
}

// ---------- 140. ROADMAP M0-DEF-04b / M0-HIT-06b: regressions found at review 859151f (TODO until assigned and verified) ----------
// M0-DEF-04b: 42d4a65 replaced `p.vx *= 0.4;   // the slide stops short on contact` in stepAction's 'slide' case with a copy of the
// update() friction line, so a slide attack no longer stops on contact (Stick: speed 7.62 -> 6.45 on the hit frame, slides 72 units
// past the hit point; before: 7.62 -> 2.8, 31 units). Measured: the attacker's vx on the update before and the update of the hit.
{
  const slideHit = fighter => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), v = p(g, 1); a.facing = 1; g.startAction(a, 'slide', { slide: true }); a.vx = 9; v.x = a.x + 45; v.y = a.y;
    let pre = null, post = null, hitX = null;
    for (let i = 0; i < 40; i++) { const h = v.hp, vx = a.vx; g.update(); if (v.hp > h && hitX === null) { pre = vx; post = a.vx; hitX = a.x; } }
    return { pre: pre === null ? null : +pre.toFixed(2), post: post === null ? null : +post.toFixed(2), after: hitX === null ? null : Math.round(a.x - hitX) };
  };
  const r = { stick: slideHit('stick'), zip: slideHit('zip'), brick: slideHit('brick') };
  check('M0-DEF-04b (guard): the slide attack connects for every fighter', Object.values(r).every(x => x.pre !== null), JSON.stringify(r));
  check('M0-DEF-04b: a slide attack stops short on contact again: speed on the hit update <= 0.45 x the update before, every fighter; Stick slides <= 35 units after the hit',
    Object.values(r).every(x => x.pre !== null && x.post <= 0.45 * x.pre) && r.stick.after <= 35, JSON.stringify(r));
}
// M0-HIT-06b: SDI (31.56 per flick since f9d65d6) and ASDI (15.78) move the victim with no collision, so a victim can be pushed
// through the main stage's top, into its side wall or up through its underside (Melee: SDI / ASDI are collision-checked; you
// cannot SDI through the ground or a wall). Measured at HEAD: feet 8 above the top + one down flick -> 24 below the top;
// beside the body + 3 flicks toward it -> 75 units inside the body, still inside 6 frames later; under the body + 3 flicks up ->
// through the body to 27 above the top. P1 is the victim (keyboard flicks: a new direction on every other hitlag frame).
{
  const sdiRun = (place, key, flicks, holdBefore) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const v = p(g, 0), a = p(g, 1), main = g.platforms()[0];
    const L = main.x - g.opt('BODY_HALF_W'), R = main.x + main.w + g.opt('BODY_HALF_W'), bot = main.y + main.depth;
    if (holdBefore) { Object.assign(v, { x: main.x + 300, y: main.y - 400, onGround: false, vx: 0, vy: 0 }); g.keys[key] = true; g.update(); }
    place(v, main, L, R, bot); Object.assign(v, { vx: 0, vy: 0, onGround: false, hp: 50 });
    g.opt('applyHit')(a, v, 10, 30, 90, 100, {}); v.kbVx = 0; v.kbVy = 0;
    const hs = v.hitstop, tr = [];
    for (let i = 0; i < hs + 10; i++) {
      if (!holdBefore) g.keys[key] = i < hs && i < flicks * 2 && i % 2 === 0;
      g.update(); tr.push({ x: v.x, feet: v.y + 40, head: v.y - 30 });
    }
    g.keys[key] = false;
    return { main, L, R, bot, hs, tr };
  };
  const down = sdiRun((v, m) => { v.x = m.x + 300; v.y = m.y - 48; }, 'ArrowDown', 1);
  const downMax = Math.max(...down.tr.slice(0, down.hs).map(t => t.feet - down.main.y));
  const side = sdiRun((v, m, L) => { v.x = L - 10; v.y = m.y + 20; }, 'ArrowRight', 3);
  const sideIn = Math.max(...side.tr.map(t => (t.feet > side.main.y + side.main.h + 14 && t.head < side.bot) ? t.x - side.L : -1));
  const up = sdiRun((v, m, L, R, bot) => { v.x = m.x + 300; v.y = bot + 40; }, 'ArrowUp', 3);
  const upMin = Math.min(...up.tr.map(t => t.head - up.bot));
  const asdi = sdiRun((v, m) => { v.x = m.x + 300; v.y = m.y - 48; }, 'ArrowDown', 0, true);
  const asdiEnd = asdi.tr[asdi.hs - 1].feet - asdi.main.y;
  const r = { sdiDownFeetBelowTop: +downMax.toFixed(1), sdiSideIntoBody: Math.round(sideIn), sdiUpHeadAboveBottom: Math.round(-upMin), asdiDownFeetBelowTop: +asdiEnd.toFixed(1) };
  check('M0-HIT-06b: SDI down from 8 above the stage top stops at the top (feet never more than 0.5 below it during hitlag)', downMax <= 0.5, JSON.stringify(r));
  check('M0-HIT-06b: SDI toward the side of the stage body never puts the victim inside it (x stays <= the wall line while below the landing band)', sideIn <= 0.5, JSON.stringify(r));
  check('M0-HIT-06b: SDI up from under the stage body never pushes the head into it (head stays >= the body bottom - 0.5)', upMin >= -0.5, JSON.stringify(r));
  check('M0-HIT-06b: ASDI down (held from before the hit) from 8 above the top ends hitlag with the feet at most 0.5 below the top', asdiEnd <= 0.5, JSON.stringify(r));
}

// ---------- 141. ROADMAP M0-HIT-09e: a launched (hitstun) body entering the stage side next to the lip must not end inside the stage body (found at review 4000953) (TODO until assigned and verified) ----------
// At 4000953 the corner push-out added by M0-HIT-09b skips players in hitstun (`p.hitstun <= 0`), and the wall stop only fires when the
// feet are already below the landing band when the body crosses the wall line. A victim launched sideways with its feet a little below the
// top surface (inside the band) crosses the wall line, then sinks below the band while inside the body: it flies through the solid stage.
{
  const bad = [], ok = []; let worst = 0;
  for (const stage of ['battlefield', 'fd']) for (const side of [-1, 1]) for (const kvx of [5, 10, 20, 30, 45]) for (const kvy of [5, 10, 20, 30]) for (const dx of [2, 10, 25]) for (const dy of [5, 20, 40]) {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage } }); g.setCpu(false); ground(g);
    const m = g.platforms()[0], BH = g.opt('BODY_HALF_W'), L = m.x - BH, R = m.x + m.w + BH, bot = m.y + (m.depth || m.h);
    const v = p(g, 1), a = p(g, 0);
    a.x = m.x + m.w / 2;
    // feet = v.y + 40 start 0-35 below the top surface (dy = 40 - feet depth), body 2-25 outside the wall line, launched toward the stage and down
    Object.assign(v, { x: side < 0 ? L - dx : R + dx, y: m.y - dy, vx: 0, vy: 0, kbVx: -side * kvx, kbVy: kvy, hitstun: 40, tumble: true, onGround: false, action: null, attackType: null, attackFrame: 0, ledge: false, noLedgeT: 100, hp: 50 });
    let deep = 0;
    for (let f = 0; f < 40; f++) {
      g.update();
      if (v.y + 40 > m.y + m.h + 14 && v.y - 30 < bot && v.x > L && v.x < R) deep = Math.max(deep, Math.min(v.x - L, R - v.x));
    }
    worst = Math.max(worst, deep);
    (deep > 1 ? bad : ok).push(`${stage}:${side}:${kvx}/${kvy}:${dx}/${dy}:${Math.round(deep)}`);
  }
  check('M0-HIT-09e: a tumbling victim launched into either side of the stage body from just below the lip (feet 0-35 below the top, 2-25 outside, kbVx 5-45 in, kbVy 5-30 down) never ends more than 1 unit inside the body (720 launches, both stages)',
    bad.length === 0, `${bad.length}/${bad.length + ok.length} inside, worst ${Math.round(worst)} units deep; e.g. ${bad.slice(0, 4).join(', ')}`);
  // guard: the existing wall stop + bounce for a launch from clearly below the lip keeps working
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'battlefield' } }); g.setCpu(false); ground(g);
  const m = g.platforms()[0], L = m.x - g.opt('BODY_HALF_W'), v = p(g, 1);
  Object.assign(v, { x: L - 30, y: m.y + 40, vx: 0, vy: 0, kbVx: 20, kbVy: 0, hitstun: 40, tumble: true, onGround: false, action: null, attackType: null, attackFrame: 0, ledge: false, noLedgeT: 100, techT: 0 });
  let minGap = 1e9, kbAfter = null; for (let f = 0; f < 6; f++) { g.update(); minGap = Math.min(minGap, L - v.x); if (kbAfter === null && v.kbVx < 0) kbAfter = v.kbVx; }
  check('M0-HIT-09e (guard): a tumbling victim launched into the wall 80 below the top stops at the wall line and bounces off (kbVx < 0)', minGap >= -0.5 && kbAfter !== null && kbAfter < 0, `min gap ${minGap.toFixed(1)}, kbVx after ${kbAfter && kbAfter.toFixed(1)}`);
}

// ---------- 142. Review 717728e findings: SUDDEN DEATH banner timed by the sim; powershield fields in both player literals (verified at review 85452f3) ----------
{
  // Banner: 90 sim frames (1.5 s) however often the game renders. At 717728e render() decrements suddenDeathMsgT, so two renders per update halve it.
  const { g } = scenario(); const a = p(g, 0), b = p(g, 1); a.stocks = 1; b.stocks = 1; a.x = -3000; b.x = 6000; g.update();
  let shown = 0; for (let i = 0; i < 150; i++) { g.update(); g.render(); g.render(); if (g.el('msg').textContent === 'SUDDEN DEATH') shown++; }
  const none = (() => { const { g: h } = scenario(); let n = 0; for (let i = 0; i < 30; i++) { h.update(); h.render(); h.render(); if (h.el('msg').textContent === 'SUDDEN DEATH') n++; } return n; })();
  check('R717-1: the SUDDEN DEATH banner stays up 88-90 updates after a double last-stock KO, rendered twice per update (timer counted in simStep, render() only reads it), and never shows in a normal match',
    shown >= 88 && shown <= 90 && none === 0, `shown for ${shown} updates (2 renders each), normal match ${none}`);
  // Spec of M1-DEF-03 asked for shieldAge: 0 and powershieldT: 0 in BOTH player literals; 721d12b added them to P1's only.
  const f = boot(); const lit = [0, 1].map(i => [p(f, i).shieldAge, p(f, i).powershieldT]);
  check('R717-2: a freshly booted game has shieldAge 0 and powershieldT 0 on both players (player literals)', JSON.stringify(lit) === '[[0,0],[0,0]]', JSON.stringify(lit));
}

// ---------- 143. Review 85452f3 findings: M1-HIT-06 follow-ups (invincible players can't be grabbed; training reset clears invincibility) (verified at review d69fa39) ----------
{
  // 85452f3's CHANGELOG says "Grab victim test excludes invincible players" and "cleared in trainingReset"; the diff has neither.
  const grabAt = wait => { const g = boot(); ground(g); const a = p(g, 0), v = p(g, 1); v.x = -3000; g.update(); offPlatform(v); steps(g, wait);
    for (let i = 0; i < 60 && !v.onGround; i++) g.update();   // respawned player settles on the stage
    steps(g, 20);   // past the respawn landing lag (the KO slow-motion also halves the countdown at first)
    v.vx = 0; a.x = v.x - 35; a.y = v.y; a.vx = 0; a.onGround = true; a.facing = 1; a.action = null; a.attackType = null;
    tap(g, 'KeyZ', 2); const inv = v.invincible; let got = false; for (let i = 0; i < 12; i++) { g.update(); if (v.action && v.action.type === 'grabbed') got = true; }
    return { inv, got }; };
  const e = grabAt(20), l = grabAt(240);
  check('R854-1: a grab on a player still invincible after respawning whiffs (Melee: invincible hurtboxes cannot be grabbed); once invincibility ends the same grab works',
    e.inv > 0 && !e.got && l.inv === 0 && l.got, `invincible ${e.inv}: grabbed ${e.got}; invincible ${l.inv}: grabbed ${l.got}`);
  const t = boot(); const tr = t.opt('trainingReset'); [0, 1].forEach(i => { p(t, i).invincible = 77; });
  if (typeof tr === 'function') tr();
  check('R854-2: the training reset (trainingReset) clears invincible on both players, as it clears intangible', typeof tr === 'function' && p(t, 0).invincible === 0 && p(t, 1).invincible === 0,
    typeof tr === 'function' ? `[${p(t, 0).invincible},${p(t, 1).invincible}]` : 'trainingReset missing');
}

// ---------- 144. Review d69fa39 findings: M1-MOV-01 follow-ups (a run ends when the player leaves the ground, starts an action or is hit; the run turnaround ends in the air; turnaround -> run) (TODO until assigned and verified) ----------
// Measured at d69fa39: `p.running` is cleared only in controlPlayer's grounded branch, so it survives airtime, actions (dash grab) and hits;
// the 20-frame `runturn` continues in the air with no drift; and a held turnaround ends with a standing frame plus a fresh initial dash instead of a run (Melee: TurnRun -> Run).
{
  const mk = () => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); return g; };
  const tapDash = (g, d) => { const k = d > 0 ? 'KeyD' : 'KeyA', o = d > 0 ? 'KeyA' : 'KeyD'; g.keys[o] = false; g.keys[k] = true; g.update(); g.keys[k] = false; g.update(); g.keys[k] = true; };
  const rel = g => { for (const k in g.keys) g.keys[k] = false; };
  // after `end` (which leaves the player standing on the stage, run state possibly stale), walk left (hold A, no double tap) for 30 frames: a runturn = stale run
  const staleRun = end => { const g = mk(), a = p(g, 0), m = g.platforms()[0]; p(g, 1).x = m.x + 40; a.x = m.x + 250; a.facing = 1; tapDash(g, 1); steps(g, 25);
    const wasRunning = a.running === true; end(g, a, m); rel(g); for (let i = 0; i < 80 && !(a.onGround && !a.action && !a.attackType && a.hitstun === 0); i++) g.update();
    g.keys.KeyA = true; let turn = false; for (let i = 0; i < 30; i++) { g.update(); if (a.action && a.action.type === 'runturn') turn = true; } rel(g); return { wasRunning, turn }; };
  const air = staleRun((g, a, m) => { rel(g); a.y -= 120; a.onGround = false; a.vx = 0; a.vy = 0; });
  const dgrab = staleRun((g, a) => { g.keys.KeyZ = true; g.update(); g.keys.KeyZ = false; });
  const hit = staleRun((g, a) => { rel(g); g.opt('applyHit')(p(g, 1), a, 3, 0, 0, 0); });
  check('RD69-1: a run ends when the player leaves the ground, starts an action (dash grab) or is hit: walking the other way afterwards is a walk, never a run turnaround',
    air.wasRunning && dgrab.wasRunning && hit.wasRunning && !air.turn && !dgrab.turn && !hit.turn, `runturn after airtime ${air.turn}, after a dash grab ${dgrab.turn}, after a hit ${hit.turn}`);
  // run turnaround right at the edge: the player slides off; the turnaround must end in the air (at most 1 airborne frame still in runturn)
  const e = mk(), b = p(e, 0), m = e.platforms()[0]; p(e, 1).x = m.x + 40; b.x = m.x + m.w - 165 - 30; tapDash(e, 1); steps(e, 20);
  tapDash(e, -1); let airTurn = 0, left = false; for (let i = 0; i < 30; i++) { e.update(); if (!b.onGround) { left = true; if (b.action && b.action.type === 'runturn') airTurn++; } } rel(e);
  check('RD69-2: a run turnaround that slides off the edge ends when the player leaves the ground (<= 1 airborne frame in runturn)', left && airTurn <= 1, `left the stage ${left}, airborne frames in runturn ${airTurn}`);
  // turnaround with the new direction still held (keyboard double tap held) goes straight into a run (Melee TurnRun -> Run): no standing frame, no new initial dash
  const t = mk(), c = p(t, 0); tapDash(t, 1); steps(t, 23); tapDash(t, -1); let k = 0; while (c.action && c.action.type === 'runturn' && k++ < 40) t.update();
  const after = []; for (let i = 0; i < 3; i++) { t.update(); after.push(c.vx.toFixed(2)); }
  tapDash(t, 1); t.update(); const instant = c.facing === 1 && c.vx > 0, act = c.action && c.action.type; rel(t);
  const ref = mk(), d = p(ref, 0); tapDash(ref, -1); steps(ref, 25); const runVx = d.vx.toFixed(2); rel(ref);   // a plain leftward run
  check('RD69-3: a run turnaround with the new direction held ends in a run (Melee TurnRun -> Run): 3 frames later it moves at the plain run speed, and reversing again is another run turnaround, not an instant dash',
    after.every(v => v === runVx) && !instant && act === 'runturn', `vx after the turn ${after.join(', ')} (run ${runVx}); reversal 3 frames later: ${instant ? 'instant dash' : 'no instant turn'}, action ${act}`);
}

// ---------- 145. Review 993c207 findings (R993): JC grab keeps the run momentum; djRise clears on every attack start; both player literals carry the same fields (verified at review 634a977) ----------
// Measured at 993c207: the JC-grab line in controlPlayer sets `p.vx = 0` (Melee, SmashWiki "Jump-canceled grab": a standing grab that keeps some momentum from the dash);
// startAttack clears `p.djRise` only when it stops a rise, so a later non-double-jump rise of a djc fighter is stopped by an aerial; P2's literal lacks `turnT`.
{
  const mk = () => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); return g; };
  const rel = g => { for (const k in g.keys) g.keys[k] = false; };
  // R993-1: run, jump, Z on the next frame (inside jumpsquat): a standing grab that slides forward
  const jc = (() => { const g = mk(), a = p(g, 0), m = g.platforms()[0]; p(g, 1).x = m.x + 40; a.x = m.x + 200; a.facing = 1;
    g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); g.keys.KeyD = true; steps(g, 20);
    g.keys.KeyW = true; g.update(); g.keys.KeyW = false; g.keys.KeyD = false; const vx0 = +a.vx.toFixed(2); const x0 = a.x; g.keys.KeyZ = true; g.update(); g.keys.KeyZ = false;
    let act = null; for (let i = 0; i < 12; i++) { if (!act && a.action) act = a.action.type; g.update(); } rel(g); return { act, ground: a.onGround, vx0, slid: Math.round(a.x - x0) }; })();
  check('R993-1: a jump-cancelled grab out of a run is a standing grab (`grab`) that keeps the run momentum: slides 4+ units forward from the Z frame (Melee)', jc.act === 'grab' && jc.ground && jc.slid >= 4, JSON.stringify(jc));
  // R993-2: djc fighter: double jump, fall, aerial (no rise to stop), then a rise that is not a double jump (vy -10) + aerial: the rise continues
  const dj = (() => { const g = mk(), a = p(g, 0), top = g.platforms()[0].y; g.FIGHTERS.stick.djc = true;
    g.keys.KeyW = true; steps(g, 8); g.keys.KeyW = false; steps(g, 20); g.keys.KeyW = true; g.update(); g.keys.KeyW = false; steps(g, 30);
    const falling = a.vy > 0; Object.assign(a, { y: top - 600, vy: 0 }); g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; let st = 0; while (!a.attackType && st++ < 6) g.update(); const started = !!a.attackType; let k = 0; while (a.attackType && k++ < 60) g.update(); const aerialEnded = !a.attackType;
    Object.assign(a, { y: top - 600, vy: -10, onGround: false }); const y0 = a.y; g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; let minY = a.y; for (let i = 0; i < 8; i++) { g.update(); minY = Math.min(minY, a.y); }
    g.FIGHTERS.stick.djc = undefined; rel(g); return { falling, started, aerialEnded, rise: Math.round(y0 - minY) }; })();
  check('R993-2: with djc, an aerial after the double jump has stopped rising clears the cancel: a later rise that is not a double jump (vy -10) keeps rising through an aerial (20+ units in 8 frames)', dj.falling && dj.started && dj.aerialEnded && dj.rise >= 20, JSON.stringify(dj));
  // R993-3: both player literals have the same fields (restartMatch rebuilds each player from its own literal)
  const keys = (() => { const g = boot(); const init = tryVal(() => g.opt('PLAYER_INIT')); if (!init) return null; const k = init.map(j => Object.keys(JSON.parse(j)));
    return { only0: k[0].filter(x => !k[1].includes(x)), only1: k[1].filter(x => !k[0].includes(x)) }; })();
  check('R993-3: both player literals in `let players = [` have the same fields (P2 lacks turnT at 993c207)', keys && keys.only0.length === 0 && keys.only1.length === 0, JSON.stringify(keys));
}

// ---------- 146. Review 634a977 findings (R634): cpuThink is the game's only CPU brain; a hit or leaving the ground ends jumpsquat; the CPU never shields in the air or while attacking (verified at 6468b7e) ----------
// Measured at 634a977: cpuThink(c, t) exists but is never called (0 calls in 600 frames; with it stubbed the CPU still attacks 14 times: the old
// inline copy in simStep still drives it). A Brick hit by a utilt during jumpsquat keeps jumpsquat 6 through 51 frames of hitstun, then takes off
// from mid-air (vy -10.4) 2 frames after hitstun ends. Fuzz (4 x 8000 frames): CPU shielding in the air 96 frames, shielding on an attack frame 13,
// jumpsquat > 0 while airborne 273 (11 of them outside hitstun).
{
  // R634-1: the game calls cpuThink(c, t) once per update for the CPU, with c = players[cpuSlot], t = the other player; nothing else drives the CPU
  const think = (slot, two) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 2, stage: 'fd', players: two ? 2 : 1 } });
    tryVal(() => g.opt('cpuSlot = ' + slot)); g.setCpu(true); const log = { calls: 0, args: true };
    const set = tryVal(() => g.opt('(f => { cpuThink = f; return true; })')); if (!set) return null;
    set((c, t) => { log.calls++; if (c !== g.players[slot] || t !== g.players[1 - slot]) log.args = false; });
    const c = p(g, slot); let atk = 0, was = false; for (let i = 0; i < 600; i++) { g.update(); const at = c.attackFrame > 0 || (!!c.action && c.action.type !== 'landing'); if (at && !was) atk++; was = at; }
    return Object.assign(log, { cpuActs: atk }); };
  const s1 = think(1), s0 = think(0), two = think(1, true);
  check('R634-1: the game calls cpuThink(c, t) every update for the CPU (600 calls in 600 updates, c = players[cpuSlot], t = the other player, slot 1 and slot 0); with cpuThink stubbed the CPU does nothing (0 attacks / actions); never in 2-player',
    s1 && s0 && two && s1.calls === 600 && s0.calls === 600 && s1.args && s0.args && s1.cpuActs === 0 && s0.cpuActs === 0 && two.calls === 0, JSON.stringify({ s1, s0, two }));
  // R634-2: a hit during jumpsquat ends it: no take-off after hitstun
  const js = (() => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'brick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), b = p(g, 1); b.x = a.x + 30; b.facing = -1; a.facing = 1; a.hp = 100;
    g.startAttack(b, 'utilt'); g.keys.KeyW = true; g.update(); g.keys.KeyW = false;
    let jsAtHit = null, hsEnd = null, rise = 0, hitSeen = false;
    for (let i = 0; i < 90; i++) { g.update(); if (!hitSeen && a.hitstun > 0) { hitSeen = true; jsAtHit = a.jumpsquat; }
      if (hitSeen && hsEnd === null && a.hitstun === 0 && a.hitstop === 0) hsEnd = i; if (hsEnd !== null && i <= hsEnd + 20 && a.vy < -5) rise++; }
    return { hitSeen, jsAtHit, takeoffFramesAfterHitstun: rise }; })();
  check('R634-2: a hit during jumpsquat ends it (Melee): jumpsquat 0 from the first hitstun frame, no take-off (vy < -5) in the 20 frames after hitstun ends', js.hitSeen && js.jsAtHit === 0 && js.takeoffFramesAfterHitstun === 0, JSON.stringify(js));
  // R634-3: flag invariants over a CPU fuzz (4 runs x 6000 frames, random P1 keys, CPU levels 0-2, both stages)
  const RULES = {
    shieldAir: q => q.shielding && !q.onGround, shieldAttack: q => q.shielding && q.attackFrame > 0, jumpsquatAir: q => q.jumpsquat > 0 && !q.onGround,
    ledgeGround: q => q.ledge && q.onGround, actionAttack: q => !!q.action && q.attackFrame > 0, helplessGround: q => q.helpless && q.onGround,
    hitstunAttack: q => q.hitstun > 0 && q.attackFrame > 0, pendingAttack: q => !!q.pending && q.attackFrame > 0, typeWithoutFrame: q => !!q.attackType !== (q.attackFrame > 0) };
  const inv = {}, where = {}; Object.keys(RULES).forEach(k => { inv[k] = 0; });
  for (let run = 0; run < 4; run++) {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: ['stick', 'zip', 'brick', 'stick'][run], p2: ['brick', 'stick', 'zip', 'zip'][run], level: run % 3, stage: run < 2 ? 'battlefield' : 'fd' } }); g.setCpu(true); ground(g);
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyJ', 'KeyK', 'ShiftLeft', 'KeyZ'];
    for (let i = 0; i < 6000; i++) { if (i % 4 === 0) for (const k of keys) g.keys[k] = Math.random() < 0.18; g.update(); if (g.state() === 'gameOver') g.restartMatch();
      for (const q of g.players) for (const k in RULES) if (RULES[k](q)) { inv[k]++; if (!where[k]) where[k] = 'run ' + run + ' frame ' + i + ' P' + (q.id + 1) + ' in ' + (q.action ? q.action.type : q.attackType || (q.ledge ? 'ledge' : q.hitstun > 0 ? 'hitstun' : 'none')) + (q.helpless ? '+helpless' : ''); } }
    for (const k of keys) g.keys[k] = false;
  }
  check('R634-3: no impossible flag combination in 4 x 6000 fuzz frames vs the CPU: shielding in the air or on an attack frame, jumpsquat while airborne, ledge + ground, action + attack, helpless on the ground, hitstun + attack, pending + attack, attackType without attackFrame (all 0)',
    Object.values(inv).every(v => v === 0), JSON.stringify(inv) + (Object.keys(where).length ? ' first: ' + JSON.stringify(where) : ''));
}

// ---------- 147. ROADMAP M1-CPU-01 part 2a: everything that names a slot follows cpuSlot / isCpu (verified at 4f7f4a2) ----------
// Measured at 634a977: the HUD labels players[1] "CPU" even in 2-player versus; with cpuSlot = 0 the CPU (P1) is labelled "P1" and the human "CPU",
// the human's tech roll ignores its stick (onLand: human = p.id === 0 || isTwoP()), the game-over title reads "CPU WINS" when the human wins,
// and the training L-cancel counter counts P1 (the CPU) instead of the human.
{
  const labels = (slot, two) => { const texts = []; const g = boot(1280, 720, { texts }); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'zip', level: 1, players: two ? 2 : 1 } });
    tryVal(() => g.opt('cpuSlot = ' + slot)); g.setCpu(true); texts.length = 0; g.render(); return texts.map(t => t[0]).filter(t => /^(P\d|CPU) /.test(t)); };
  const L = { vs1: labels(1), vs0: labels(0), two: labels(1, true) };
  const tech = (() => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); tryVal(() => g.opt('cpuSlot = 0')); g.setCpu(true); ground(g);
    const v = p(g, 1), c = p(g, 0); c.x = v.x - 300; v.y -= 60; v.onGround = false; v.tumble = true; v.hitstun = 40; v.vy = 4; const x0 = v.x; steps(g, 2);
    g.keys.KeyL = true; g.keys.ArrowLeft = true; g.update(); g.keys.KeyL = false;
    let act = null; for (let i = 0; i < 40 && !act; i++) { g.update(); if (v.action) act = v.action.type; } g.keys.ArrowLeft = false; steps(g, 40); return { act, dx: Math.round(v.x - x0) }; })();
  const over = slot => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1 } }); tryVal(() => g.opt('cpuSlot = ' + slot)); g.setCpu(true);
    p(g, slot).stocks = 0; tryVal(() => g.opt('showOver()')); return g.el('over-title').textContent; };
  const O = { cpu1out: over(1), cpu0out: over(0) };
  const lc = (() => { const g = boot(); g.startMatch({ countdown: 0, mode: 'training', settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); tryVal(() => g.opt('cpuSlot = 0')); ground(g);
    const tr = g.opt('training'); const h = p(g, 1), c = p(g, 0); c.x = h.x - 300; const t0 = tr.lc.total; h.y -= 10; h.onGround = false; h.vy = 0; g.startAttack(h, 'nair');   // drop 10: lands on nair frame ~6, outside the M1-ATK-04 autocancel windows (<= 2, >= 8); 60 landed on frame 13 = autocancelled, not an L-cancel attempt
    for (let i = 0; i < 60 && !h.onGround; i++) g.update(); steps(g, 30); return tr.lc.total - t0; })();
  check('M1-CPU-01 part 2a: HUD labels follow cpuSlot ("P1"/"CPU", "CPU"/"P2" with cpuSlot 0, "P1"/"P2" in 2-player); with cpuSlot 0 the human (P2) tech-rolls with its stick (40+ left), wins as "YOU WIN!", and its L-cancel landings count in training',
    JSON.stringify(L.vs1) === '["P1 STICK","CPU ZIP"]' && JSON.stringify(L.vs0) === '["CPU STICK","P2 ZIP"]' && JSON.stringify(L.two) === '["P1 STICK","P2 ZIP"]' &&
    tech.act === 'techroll' && tech.dx < -40 && O.cpu1out === 'YOU WIN!' && O.cpu0out === 'YOU WIN!' && lc === 1, JSON.stringify({ L, tech, O, lc }));
}

// ---------- 148. ROADMAP M1-ENG-02 part 1: one derived p.state per player per frame (verified at 08172bd) ----------
{
  const LIST = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'crouch', 'run', 'dash', 'walk', 'idle'];
  const derive = q => q.stocks <= 0 ? 'out' : q.hitstop > 0 ? 'hitlag' : q.action ? 'action' : q.ledge ? 'ledge' : q.hitstun > 0 ? (q.tumble ? 'tumble' : 'hitstun') : q.attackFrame > 0 ? 'attack'
    : q.pending ? (q.pending.charging ? 'charge' : 'attackStart') : q.jumpsquat > 0 ? 'jumpsquat' : !q.onGround ? (q.helpless ? 'helpless' : 'air') : q.shielding ? 'shield'
    : q.crouching ? (SQ && q.crouchT <= 3 ? 'squat' : (CR && q.s.crawl > 0 && Math.abs(q.vx) > 0.1 ? 'crawl' : 'crouch')) : q.running ? 'run' : q.dashT > 0 ? 'dash' : Math.abs(q.vx) > 0.5 ? 'walk' : (SQ && q.standT > 0 ? 'standup' : 'idle');
  const list = tryVal(() => boot().opt('STATES'));
  const SQ = Array.isArray(list) && list.includes('squat');   // M1-MOV-05a (spec run ec8cd9a) adds 'squat' (before 'crouch') and 'standup' (before 'idle')
  if (SQ) LIST.splice(LIST.indexOf('crouch'), 0, 'squat'), LIST.splice(LIST.indexOf('idle'), 0, 'standup');
  const CR = Array.isArray(list) && list.includes('crawl');   // M2-MECH-01b (spec run 2026-12-20 02:30) adds 'crawl' right after 'crouch'
  if (CR) LIST.splice(LIST.indexOf('crouch') + 1, 0, 'crawl');
  const sameList = Array.isArray(list) && list.length === LIST.length && LIST.every(x => list.includes(x));
  let frames = 0, wrong = 0, ex = null; const seen = new Set();
  for (let run = 0; run < 2; run++) {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: run ? 'zip' : 'brick', level: 2, stage: run ? 'fd' : 'battlefield' } }); g.setCpu(true); ground(g);
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyJ', 'KeyK', 'ShiftLeft', 'KeyZ'];
    for (let i = 0; i < 4000; i++) { if (i % 3 === 0) for (const k of keys) g.keys[k] = Math.random() < 0.2; g.update(); if (g.state() === 'gameOver') { g.restartMatch(); continue; } if (g.misc().countdown > 0) continue;
      for (const q of g.players) { frames++; seen.add(q.state); if (q.state !== derive(q) || !LIST.includes(q.state)) { wrong++; if (!ex) ex = `${q.state} vs ${derive(q)}`; } } }
    for (const k of keys) g.keys[k] = false;
  }
  const lit = tryVal(() => boot().opt('PLAYER_INIT').map(j => JSON.parse(j).state));
  check('M1-ENG-02 part 1: STATES lists the 18 states; every player\'s p.state equals the documented derivation after every update (2 x 4000 fuzz frames vs the CPU), 12+ different states occur, both player literals start at state "idle"',
    sameList && wrong === 0 && seen.size >= 12 && JSON.stringify(lit) === '["idle","idle"]', JSON.stringify({ sameList, frames, wrong, ex, seen: [...seen].join(' '), lit }));
}

// ---------- 149. Review dad0a6d findings (RDAD): leaving the ground in the physics step ends shield, shieldstun, jumpsquat and shield release on that frame (verified at 231b70f, review 8b8265c) ----------
// Found at review dad0a6d: the R634-3 invariant fuzz failed for both skipped items (M1-EDGE-11, M1-MOV-07) only because their changes shifted the
// random sequence. Over 40 seeds x 4 x 6000 frames at dad0a6d: 544 frames shielding in the air (P1 shielding or in shieldstun slides off a platform edge
// and keeps the shield until shieldstun ends) and 15 airborne jumpsquat frames (jumpsquat sliding off an edge; and a shield release that slid off an edge
// is jump-cancelled in the air: jumpsquat 1, then a ledge grab holds it there).
{
  const edge = (o) => {   // P1 on the right end of the lowest soft platform, sliding right at vx 4 with o.set applied
    const g = boot(); ground(g); g.setCpu(false); const v = p(g, 0), a = p(g, 1);
    const soft = g.platforms().filter(q => q.soft).sort((x, y) => y.y - x.y)[0];
    a.x = soft.x - 400;
    Object.assign(v, { x: soft.x + soft.w - 1, y: soft.y - 40, vy: 0, vx: 4, kbVx: 0, kbVy: 0, onGround: true, onSoft: true, facing: 1 });
    if (o.shield) g.keys.ShiftLeft = true;
    if (o.set) o.set(g, v);
    let bad = 0, airF = 0, first = null, js = 0;
    for (let i = 0; i < 30; i++) { if (o.jumpAt === i) g.keys.ArrowUp = true; if (o.jumpAt !== undefined && i === o.jumpAt + 1) g.keys.ArrowUp = false; g.update();
      if (!v.onGround && !v.ledge) { airF++; if (first === null) first = { sh: v.shielding, ss: v.shieldStun, js: v.jumpsquat, act: v.action && v.action.type };
        if (v.shielding || v.shieldStun > 0 || v.jumpsquat > 0 || (v.action && v.action.type === 'shieldrelease')) bad++; } }
    g.keys.ShiftLeft = false; g.keys.ArrowUp = false;
    return { airF, bad, first };
  };
  const R = {
    shield: edge({ shield: true }),
    shieldStun: edge({ shield: true, set: (g, v) => { g.update(); v.shieldStun = 12; v.vx = 4; } }),
    jumpsquat: edge({ set: (g, v) => { v.jumpsquat = 2; } }),
    release: edge({ set: (g, v) => { g.startAction(v, 'shieldrelease'); v.vx = 4; }, jumpAt: 3 }),
  };
  check('RDAD-1: a player who slides off a platform edge while shielding, in shieldstun, in jumpsquat or in shield release (jump pressed in the air) is airborne with no shield, no shieldstun, no jumpsquat and no shieldrelease action from its first airborne frame',
    Object.values(R).every(r => r.airF >= 5 && r.bad === 0), JSON.stringify(R));
  // the R634-3 invariants on 3 more seeds (seed saved and restored so later sections see the same random sequence)
  const saved = seed;
  const RULES = { shieldAir: q => q.shielding && !q.onGround, jumpsquatAir: q => q.jumpsquat > 0 && !q.onGround, shieldAttack: q => q.shielding && q.attackFrame > 0,
    ledgeGround: q => q.ledge && q.onGround, actionAttack: q => !!q.action && q.attackFrame > 0, helplessGround: q => q.helpless && q.onGround,
    hitstunAttack: q => q.hitstun > 0 && q.attackFrame > 0, pendingAttack: q => !!q.pending && q.attackFrame > 0, typeWithoutFrame: q => !!q.attackType !== (q.attackFrame > 0) };
  const inv = {}, where = {}; Object.keys(RULES).forEach(k => { inv[k] = 0; });
  for (const s of [7919, 15838, 23757]) {
    seed = s;
    for (let run = 0; run < 4; run++) {
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: ['stick', 'zip', 'brick', 'stick'][run], p2: ['brick', 'stick', 'zip', 'zip'][run], level: run % 3, stage: run < 2 ? 'battlefield' : 'fd' } }); g.setCpu(true); ground(g);
      const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyJ', 'KeyK', 'ShiftLeft', 'KeyZ'];
      for (let i = 0; i < 6000; i++) { if (i % 4 === 0) for (const k of keys) g.keys[k] = Math.random() < 0.18; g.update(); if (g.state() === 'gameOver') g.restartMatch();
        for (const q of g.players) for (const k in RULES) if (RULES[k](q)) { inv[k]++; if (!where[k]) where[k] = 'seed ' + s + ' run ' + run + ' frame ' + i + ' P' + (q.id + 1) + ' in ' + (q.action ? q.action.type : q.attackType || (q.ledge ? 'ledge' : q.hitstun > 0 ? 'hitstun' : 'none')) + (q.helpless ? '+helpless' : ''); } }
      for (const k of keys) g.keys[k] = false;
    }
  }
  seed = saved;
  check('RDAD-2: the R634-3 flag invariants hold on 3 more fixed seeds (3 x 4 x 6000 fuzz frames vs the CPU; at dad0a6d shieldAir and jumpsquatAir occur on these seeds)',
    Object.values(inv).every(x => x === 0), JSON.stringify(inv) + (Object.keys(where).length ? ' first: ' + JSON.stringify(where) : ''));
}

// ---------- 150. ROADMAP M1-TOUCH-03b (M1-TOUCH-03 ASDI part, also the numpad): a held touch swipe or numpad key is a held C-stick for ASDI (verified at 877ced9, review 8b8265c) ----------
// Measured at dad0a6d: the swipe zone and the numpad set only the one-frame `cstick` flick; `applyASDI` reads `inp.cstickHeld`, which only the pad sets,
// so neither gives C-stick ASDI (M1-TOUCH-03 done-when: "on the last hitlag frame = ASDI"). Melee: a held C-stick overrides the control stick for ASDI.
{
  const MU = 5.26, ASDI = 3 * MU;
  const tev = (id, x, y) => ({ preventDefault() {}, changedTouches: [{ identifier: id, clientX: x, clientY: y }], touches: [{ identifier: id, clientX: x, clientY: y }] });
  const fire = (g, type, ev) => (g.el('czone')._L[type] || []).forEach(f => f(ev));
  // airborne P1 hit by P2 (90 deg, 12%); o.during(g, k, hs) runs before hitlag update k (1..hs); returns the x moved during hitlag
  const run = (o) => {
    const g = boot(); ground(g); g.setCpu(false); const v = p(g, 0), a = p(g, 1), pl = g.platforms()[0];
    Object.assign(v, { x: pl.x + pl.w / 2, y: pl.y - 300, onGround: false, vx: 0, vy: 0, kbVx: 0, kbVy: 0, hp: 0 });
    Object.assign(a, { x: v.x + 40, y: v.y, vx: 0, vy: 0, facing: -1 });
    if (o.keys) o.keys.forEach(k => { g.keys[k] = true; });
    g.update(); Object.assign(v, { y: pl.y - 300, onGround: false, vx: 0, vy: 0 });
    g.opt('applyHit')(a, v, 12, 30, 90, 100);
    const x0 = v.x, hs = v.hitstop;
    for (let k = 1; k <= hs; k++) { if (o.during) o.during(g, k, hs); g.update(); }
    for (const k in g.keys) g.keys[k] = false;
    return Math.round((v.x - x0) * 100) / 100;
  };
  const R = {
    key6: run({ keys: ['Numpad6'] }),                       // numpad 6 held from before the hit
    key6overA: run({ keys: ['Numpad6', 'KeyA'] }),          // C-stick right overrides the control stick left
    swipe: run({ during: (g, k) => { if (k === 1) { fire(g, 'touchstart', tev(7, 500, 300)); fire(g, 'touchmove', tev(7, 540, 300)); } } }),
    swipeLifted: run({ during: (g, k, hs) => { if (k === 1) { fire(g, 'touchstart', tev(7, 500, 300)); fire(g, 'touchmove', tev(7, 540, 300)); } if (k === hs - 1) fire(g, 'touchend', tev(7, 540, 300)); } }),
    wiggle: run({ during: (g, k) => { if (k === 1) { fire(g, 'touchstart', tev(7, 500, 300)); fire(g, 'touchmove', tev(7, 510, 300)); } } }),
    none: run({}),
  };
  check('M1-TOUCH-03b: a held C-stick on the numpad (6, also over A = control stick left) or a held 24+ px swipe in #czone moves the victim 3 Melee units = 15.78 (+-0.3) right by the end of hitlag (ASDI); a swipe lifted before the last hitlag frame, a 10 px wiggle and no input move it 0',
    [R.key6, R.key6overA, R.swipe].every(x => Math.abs(x - ASDI) <= 0.3) && [R.swipeLifted, R.wiggle, R.none].every(x => Math.abs(x) < 0.01), JSON.stringify(R));
}

// ---------- 151. ROADMAP M1-HUD-04b (M1-HUD-04 part 2): training combo damage, counted for the human in either slot (verified at 8b8265c) ----------
// Measured at dad0a6d: the panel shows "Combo: N" with no damage, and the combo block in applyHit counts only attacker.id === 0, so with cpuSlot = 0 the
// human's (P2's) combos are never counted.
{
  const run = (slot) => {
    const texts = []; const g = boot(1280, 720, { texts }); g.setCpu(true);
    if (slot === 0) tryVal(() => g.opt('cpuSlot = 0'));
    g.startMatch({ mode: 'training', countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1 } }); const tr = g.opt('training'); tr.cpuMode = 'stand'; ground(g);
    const h = p(g, 1 - slot), c = p(g, slot); const hit = d => g.opt('applyHit')(h, c, d, 60, 45, 100);
    const panel = () => { texts.length = 0; g.render(); const t = texts.map(x => x[0]).find(x => /^Combo:/.test(x)); return t || null; };
    hit(5); g.update(); hit(5); g.update(); const two = panel();
    for (let i = 0; i < 200 && (c.hitstun > 0 || c.hitstop > 0 || !c.onGround); i++) g.update();
    hit(7); g.update(); const fresh = panel();
    return { two, fresh };
  };
  const R = { slot1: run(1), slot0: run(0) };
  const ok = r => r.two && /^Combo: 2 \(10%\)/.test(r.two) && r.fresh && /^Combo: 1 \(7%\)/.test(r.fresh);
  check('M1-HUD-04b: the training panel shows the combo\'s total damage, "Combo: 2 (10%)" after two 5% hits inside hitstun and "Combo: 1 (7%)" for a new 7% hit after hitstun ended, for the human in either slot (cpuSlot 1 and 0)',
    ok(R.slot1) && ok(R.slot0), JSON.stringify(R));
}

// ---------- 152. ROADMAP M1-CPU-01b (M1-CPU-01 part 2b): the CPU only writes its input; controlPlayer runs it like a human (TODO until assigned and verified) ----------
// Measured at 8b8265c: cpuThink(c, t) sets c.vx / c.vy / c.facing / c.shielding / c.jumps and calls startAttack / startAction / wallJump directly, writes the
// grabber's grabInfo.timer, and ledgeOptions picks the CPU's ledge option from Math.random inside the sim (p.cpuLedgeWait set in simStep).
// So the CPU jumps with no jumpsquat, drops its shield with no shield-release lag, and none of the future CPU items (reaction time, tech skill by level)
// can be built on input. Melee: CPUs press buttons like players do.
// Review 2cebb50: the one-shot conversion was SKIPPED (CHANGELOG 04:17), so the item is split in 3 stages, each with its own TODO lines:
//   b1 = call site in the input phase + c.cpu + training dummy modes + ledge options + grabbed / hold actions + DI + shield, all by input;
//   b2 = the neutral (ground / air approach) block by input; b3 = the offstage recovery by input (then cpuThink is pure everywhere).
// Every cpuThink call is classified BEFORE it runs, with cpuThink's own conditions: 'rec' (offstage branch), 'neu' (neutral branch), 's1' (everything else:
// action, ledge, hitstun DI, training dummy modes). Changes are counted per class.
{
  const SKIP = new Set(['input', 'cpu']);
  const snap = g => g.players.map(q => { const o = {}; for (const k in q) if (!SKIP.has(k) && typeof q[k] !== 'function') { try { o[k] = JSON.stringify(q[k]); } catch (e) { o[k] = '?'; } } return o; });
  const keysH = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyJ', 'KeyK', 'ShiftLeft', 'KeyZ'];
  const runs = [
    { lv: 7, stage: 'battlefield', slot: 1, f: 'stick', frames: 3000 },
    { lv: 2, stage: 'fd', slot: 0, f: 'zip', frames: 3000 },
    { lv: 9, stage: 'battlefield', slot: 1, f: 'brick', frames: 3000 },
    { mode: 'training', cpuMode: 'shield', lv: 5, stage: 'fd', slot: 1, f: 'stick', frames: 600 },
    { mode: 'training', cpuMode: 'jump', lv: 5, stage: 'fd', slot: 1, f: 'stick', frames: 600 },
    { mode: 'training', cpuMode: 'attack', lv: 5, stage: 'fd', slot: 1, f: 'stick', frames: 600 },
  ];
  const changed = { s1: {}, neu: {}, rec: {} }; const ctxCalls = { s1: 0, neu: 0, rec: 0 };
  let calls = 0, frames = 0, takeoffs = 0, noSquat = 0, drops = 0, dropNoLag = 0, cpuObj = 0, cpuMemLeft = 0, trainShield = 0, vsCpuObj = 0, vsRuns = 0; const noSquatAt = [], dropNoLagAt = [];
  const saved = seed;
  runs.forEach((o, ri) => {
    seed = 1000 + ri * 7;
    const g = boot(); g.startMatch({ countdown: 0, mode: o.mode, settings: { p1: 'stick', p2: o.f, level: o.lv, stage: o.stage } });
    if (o.slot === 0) tryVal(() => g.opt('cpuSlot = 0'));
    g.setCpu(true); if (o.cpuMode) g.opt('training').cpuMode = o.cpuMode; ground(g);
    const orig = g.opt('cpuThink'); const set = tryVal(() => g.opt('(f => { cpuThink = f; return true; })'));
    const c = p(g, o.slot);
    const ctxOf = (cc, t) => {
      if (o.mode) return 's1';
      const st = g.platforms()[0];
      const off = !cc.onGround && !cc.ledge && (cc.x < st.x + 10 || cc.x > st.x + st.w - 10);
      if (off && cc.stocks > 0 && cc.hitstop === 0 && cc.hitstun === 0) return 'rec';
      if (cc.action || cc.ledge) return 's1';
      if (cc.stocks > 0 && t.stocks > 0 && cc.hitstop === 0 && cc.hitstun === 0 && cc.attackFrame === 0 && cc.shieldStun === 0 && !cc.helpless) return 'neu';
      return 's1';
    };
    if (set) set((cc, t) => { calls++; const ctx = ctxOf(cc, t); ctxCalls[ctx]++; const a = snap(g); orig(cc, t); const b = snap(g);
      b.forEach((pl, i) => { for (const k of new Set([...Object.keys(pl), ...Object.keys(a[i])])) if (pl[k] !== a[i][k]) { const n = (g.players[i] === cc ? 'c.' : 't.') + k; changed[ctx][n] = (changed[ctx][n] || 0) + 1; } }); });
    let prev = null;
    for (let i = 0; i < o.frames; i++) {
      if (!o.mode && i % 4 === 0) for (const k of keysH) g.keys[k] = Math.random() < 0.18;
      if (o.mode && i % 30 === 0) g.keys.KeyJ = !g.keys.KeyJ;
      g.update(); frames++; if (g.state() === 'gameOver') { g.restartMatch(); prev = null; continue; }
      if (o.cpuMode === 'shield' && c.shielding) trainShield++;
      const now = { g: c.onGround, vy: c.vy, js: c.jumpsquat, hs: c.hitstun, hp: c.hitstop, at: c.attackType, act: c.action && c.action.type, sh: c.shielding, ledge: c.ledge };
      if (prev) {
        if (prev.g && !now.g && now.vy < 0 && now.hs === 0 && !now.at && !prev.ledge && !now.ledge && !prev.act && now.act !== 'shieldbreak') { takeoffs++; if (prev.js === 0) { noSquat++; if (noSquatAt.length < 3) noSquatAt.push({ run: ri, i, prev, now }); } }
        if (prev.sh && !now.sh && now.g && prev.g && now.hs === 0 && now.hp === 0 && prev.hp === 0) { drops++; if (!now.act && now.js === 0 && !now.at && !c.pending) { dropNoLag++; if (dropNoLagAt.length < 3) dropNoLagAt.push({ run: ri, i }); } }
      }
      prev = now;
    }
    for (const k in g.keys) g.keys[k] = false;
    if (c.cpu && typeof c.cpu === 'object') cpuObj++;
    if (!o.mode) { vsRuns++; if (c.cpu && typeof c.cpu === 'object' && Array.isArray(c.cpu.delay) && c.cpu.frames > 0) vsCpuObj++; }
    if (c.cpuMem !== undefined) cpuMemLeft++;
  });
  seed = saved;
  const html2 = html; const body = name => { const i = html2.indexOf('function ' + name + '('); return i < 0 ? '' : html2.slice(i, html2.indexOf('\n}\n', i)); };
  const think = body('cpuThink'), ledge = body('ledgeOptions'), sim = body('simStep');
  const simP2 = /\bp2\.(shielding|input\.\w+\s*=|input\s*=)|startAttack\(p2|cpuThink\(p2/.test(sim);
  // ---- b1 (review 5f44953: split into b1a = brain call site / c.cpu / dummies / shield by input, b1b = actions / ledge / giveUp / drift) ----
  const iThink = sim.indexOf('cpuThink('), iPhys = sim.indexOf('if (p.hitstop > 0) { if (p.hitstop === 1)');
  // review e1474ae: b1a had no edit file for 2 passes -> split into b1a1 (helpers + memory rename, 3 blocks) and b1a2 (call site, dummies, shield by input)
  const onLandSrc = body('onLand');
  check('M1-CPU-01b1a1: every versus run leaves a c.cpu memory object (delay array, frames > 0) and no c.cpuMem; onLand and cpuThink contain no "cpuMem"; cpuThink defines cpuBlankInput / cpuStick',
    vsRuns >= 3 && vsCpuObj === vsRuns && cpuMemLeft === 0 && onLandSrc.length > 100 && !/cpuMem/.test(onLandSrc) && !/cpuMem/.test(think) && /function cpuBlankInput\(/.test(html2) && /function cpuStick\(/.test(html2), JSON.stringify({ vsRuns, vsCpuObj, cpuMemLeft, onLandCpuMem: /cpuMem/.test(onLandSrc), thinkCpuMem: /cpuMem/.test(think) }));
  check('M1-CPU-01b1a2: cpuThink runs on >= 95% of updates (training dummy modes included) and before the physics loop of simStep, leaves a per-slot c.cpu object and no c.cpuMem in all 6 runs; the shield dummy shields 120+ of 600 frames',
    calls >= 0.95 * frames && cpuObj === runs.length && cpuMemLeft === 0 && trainShield >= 120 && iThink > 0 && iThink < iPhys, JSON.stringify({ calls, frames, cpuObj, cpuMemLeft, trainShield, iThink, iPhys }));
  check('M1-CPU-01b1a2: the CPU drops its shield through shieldrelease (or a roll / spot dodge / grab / jump), never straight to idle, in the same 6 runs (10+ drops)',
    drops >= 10 && dropNoLag === 0, JSON.stringify({ drops, dropNoLag, dropNoLagAt }));
  check('M1-CPU-01b1a2: simStep drives no CPU field directly (no p2.shielding / p2.input writes, no startAttack(p2, no cpuThink(p2, : the training modes live in cpuThink)',
    sim.length > 500 && !simP2, JSON.stringify({ simP2 }));
  check('M1-CPU-01b1b: cpuThink changes nothing but c.input / c.cpu in every call outside the neutral and recovery branches (training shield / jump / attack dummies, actions incl. hold / grabbed, ledge, hitstun DI)',
    ctxCalls.s1 > 500 && Object.keys(changed.s1).length === 0, JSON.stringify({ ctxCalls, changedS1: changed.s1 }));
  check('M1-CPU-01b1b: ledgeOptions has no isCpu branch; simStep sets no cpuLedgeWait',
    ledge.length > 50 && !ledge.includes('isCpu(') && !sim.includes('cpuLedgeWait'), JSON.stringify({ ledgeIsCpu: ledge.includes('isCpu('), simLedgeWait: sim.includes('cpuLedgeWait') }));
  // ---- b2 (VERIFIED 4af7302, spec run 7a2da15) ----
  check('M1-CPU-01b2: cpuThink changes nothing but c.input / c.cpu in the neutral branch (ground / air approach, jumps, grabs, smashes, normals, shield dice), and every CPU take-off from the ground goes through jumpsquat (10+ take-offs, none on a frame after jumpsquat 0)',
    ctxCalls.neu > 1000 && Object.keys(changed.neu).length === 0 && takeoffs >= 10 && noSquat === 0, JSON.stringify({ neuCalls: ctxCalls.neu, changedNeu: changed.neu, takeoffs, noSquat, noSquatAt }));
  // ---- b3 ----
  check('M1-CPU-01b3: cpuThink(c, t) changes nothing but c.input and c.cpu in any call (6 runs: 3 x 3000 versus frames at levels 7 / 2 / 9, the CPU in slot 1 and slot 0, + training shield / jump / attack; offstage recovery included)',
    calls >= 0.95 * frames && ctxCalls.rec > 20 && Object.keys(changed.rec).length + Object.keys(changed.neu).length + Object.keys(changed.s1).length === 0, JSON.stringify({ calls, frames, ctxCalls, changedRec: changed.rec }));
  const banned = ['startAttack(', 'startAction(', 'wallJump(', '.vx =', '.vy =', '.vx +=', '.facing =', '.shielding =', 'grabInfo', '.jumps--', 'players[1]', 'p2'].filter(s => s === 'p2' ? /\bp2\b/.test(think)
    : s.endsWith(' =') ? new RegExp(s.replace('.', '\\.') + '(?!=)').test(think) : think.includes(s));   // a write, not a comparison (M1-CPU-07a reads c.facing === side)
  check('M1-CPU-01b3: cpuThink has no startAttack / startAction / wallJump / vx / vy / facing / shielding / jumps / grabInfo writes and no p2 / players[1]',
    think.length > 200 && banned.length === 0, JSON.stringify({ len: think.length, banned }));
}
// ---- M1-CPU-01b3 guard (spec run 7a2da15, passes at 7a2da15): a CPU dropped deep offstage (no jumps, 100 below the lip) recovers with a HEAVY up-B,
// one dropped near the lip (25 below) with a LIGHT up-B, both facing the stage, Stick / Brick / Zip, both sides. Must keep passing once up-B is a B press.
{
  const res = {}; const bad = []; const saved = seed;
  for (const f of ['stick', 'brick', 'zip']) for (const side of [-1, 1]) for (const deep of [true, false]) {
    seed = 900 + (f.length * 7) + side + (deep ? 3 : 0);
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: f, level: 8, stage: 'fd' } }); g.setCpu(true); ground(g);
    const pl = g.platforms()[0], c = p(g, 1), h = p(g, 0); h.x = pl.x + pl.w / 2;
    const toStage = side < 0 ? 1 : -1;
    Object.assign(c, { x: side < 0 ? pl.x - 45 : pl.x + pl.w + 45, y: pl.y + (deep ? 100 : 25), vx: 0, vy: 2, jumps: 0, onGround: false, facing: -toStage, fastFalling: false });
    let up = null;
    for (let i = 1; i <= 50 && !up; i++) { g.update(); if (c.attackType === 'uspecial') { up = { heavy: !!c.heavy, facing: c.facing, t: i }; } }
    const k = f + (side < 0 ? 'L' : 'R') + (deep ? '/deep' : '/lip'); res[k] = up ? up.heavy + '/' + up.facing + '/' + up.t : '-';
    if (!up || up.heavy !== deep || up.facing !== toStage) bad.push(k);
  }
  seed = saved;
  check('M1-CPU-01b3 (guard): a CPU with no jumps 100 below the lip uses a heavy up-B, 25 below the lip a light up-B, facing the stage, within 50 frames (Stick / Brick / Zip, both sides)',
    bad.length === 0, JSON.stringify({ bad, res }));
}
// ---- M1-CPU-01b4 (spec run 7a2da15): the CPU leaves the respawn platform by input (stick down at a.t >= 20 in cpuThink), not by an isCpu rule in stepAction.
{
  const html2 = html; const body = name => { const i = html2.indexOf('function ' + name + '('); return i < 0 ? '' : html2.slice(i, html2.indexOf('\n}\n', i)); };
  const step = body('stepAction'), think = body('cpuThink');
  const dummy = (() => { const g = boot(); g.startMatch({ countdown: 0, mode: 'training', settings: { p1: 'stick', p2: 'stick', level: 5, stage: 'fd' } }); g.setCpu(true); g.opt('training').cpuMode = 'stand'; ground(g);
    const c = p(g, 1); g.opt('respawn')(c); let maxT = 0, left = -1; for (let i = 1; i <= 60 && left < 0; i++) { if (c.action && c.action.type === 'respawn') maxT = Math.max(maxT, c.action.t); g.update(); if (!(c.action && c.action.type === 'respawn')) left = i; }
    return { maxT, left, inv: c.invincible }; })();
  check('M1-CPU-01b4: stepAction\'s respawn case has no isCpu rule; cpuThink tilts the stick to leave the respawn platform (it names \'respawn\'); a training "stand" dummy still leaves the platform after 19-22 frames with 118-120 invincible frames left',
    step.length > 200 && !/isCpu\(p\)\s*&&\s*a\.t\s*>=/.test(step) && think.includes("'respawn'") && dummy.maxT >= 19 && dummy.maxT <= 22 && dummy.left > 0 && dummy.inv >= 118 && dummy.inv <= 120,
    JSON.stringify({ stepIsCpu: /isCpu\(p\)\s*&&\s*a\.t\s*>=/.test(step), thinkRespawn: think.includes("'respawn'"), dummy }));
}
// Guard (passes at 2cebb50, must keep passing through M1-CPU-01b1): a CPU that grabs the ledge leaves it with a ledge option (getup / roll / attack / jump)
// within 60 frames on every seed, and at least 3 different options show up over 16 seeds.
{
  const opts = {}; let left = 0, tot = 0; const saved = seed;
  for (let s = 0; s < 16; s++) {
    seed = 500 + s * 13;
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 5, stage: s % 2 ? 'fd' : 'battlefield' } }); g.setCpu(true); ground(g);
    const pl = g.platforms()[0], c = p(g, 1), h = p(g, 0); h.x = pl.x + pl.w - 80;
    Object.assign(c, { x: pl.x - 8, y: pl.y - 10, onGround: false, vx: 0, vy: 2, jumps: 0 });
    let grabbed = false; for (let i = 0; i < 20 && !grabbed; i++) { g.update(); grabbed = !!c.ledge; }
    if (!grabbed) continue; tot++;
    for (let i = 0; i < 60; i++) { g.update(); if (!c.ledge) { const k = c.action && /^ledge/.test(c.action.type) ? c.action.type : c.vy < -5 ? 'jump' : 'other'; opts[k] = (opts[k] || 0) + 1; if (k !== 'other') left++; break; } }
  }
  seed = saved;
  check('M1-CPU-01b1 guard: a CPU on the ledge leaves it with getup / roll / attack / jump within 60 frames on all 16 seeds, 3+ different options',
    tot === 16 && left === 16 && Object.keys(opts).filter(k => k !== 'other').length >= 3, JSON.stringify({ tot, left, opts }));
}

// ---------- 153. ROADMAP M1-HUD-04c (M1-HUD-04 part 3): training frame advantage (TODO until assigned and verified) ----------
// Measured at 8b8265c: the panel has no frame advantage. Definition (spec): after the human's hit or shield hit, advantage = (first update on which the
// victim is actionable) - (first update on which the attacker is actionable); actionable = no hitstop, hitstun, shieldstun, action, attack, pending,
// jumpsquat, ledge or helpless. The test measures both itself, frame by frame, and compares with the panel's "Adv: +N" / "Adv: -N".
{
  const act = q => q.hitstop === 0 && q.hitstun === 0 && q.shieldStun === 0 && !q.action && q.attackFrame === 0 && !q.pending && q.jumpsquat === 0 && !q.ledge && !q.helpless;
  const run = (cpuMode, setup, pct) => {
    const texts = []; const g = boot(1280, 720, { texts }); g.setCpu(true);
    g.startMatch({ mode: 'training', countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.opt('training').cpuMode = cpuMode; ground(g);
    const a = p(g, 0), v = p(g, 1); v.hp = pct || 0; Object.assign(a, { x: v.x - 40, facing: 1, vx: 0 }); v.facing = -1; steps(g, 20);
    const panel = () => { texts.length = 0; g.render(); return texts.map(x => x[0]).find(x => /^Adv:/.test(x)) || null; };
    const before = panel();
    setup(g, a); let hitAt = -1, fa = -1, fv = -1;
    for (let i = 0; i < 200; i++) { g.update(); g.keys.KeyJ = false; g.keys.KeyD = false;
      if (hitAt < 0 && (v.hitstop > 0 || v.shieldStun > 0)) hitAt = i;
      if (hitAt >= 0) { if (fa < 0 && act(a)) fa = i; if (fv < 0 && act(v)) fv = i; if (fa >= 0 && fv >= 0) break; } }
    steps(g, 2);
    return { before, hitAt, want: fa >= 0 && fv >= 0 ? fv - fa : null, shown: panel() };
  };
  const fmt = n => n === null ? null : 'Adv: ' + (n > 0 ? '+' : '') + n;
  const R = {
    jabShield: run('shield', (g) => { g.keys.KeyJ = true; }),
    ftiltShield: run('shield', (g) => { g.keys.KeyD = true; g.keys.KeyJ = true; }),
    jabHit: run('stand', (g) => { g.keys.KeyJ = true; }),
    fsmash100: run('stand', (g, a) => { g.startAttack(a, 'fsmash'); }, 100),
  };
  const ok = Object.values(R).every(r => r.before === 'Adv: --' && r.hitAt >= 0 && r.want !== null && r.shown === fmt(r.want)) && R.fsmash100.want > 10;
  check('M1-HUD-04c: the training panel shows "Adv: --" before any hit and then the frame advantage of the human\'s last hit, "Adv: +N" / "Adv: -N", equal to the measured (victim actionable - attacker actionable) for jab and ftilt on shield, a jab hit and a fsmash at 100% (> +10)',
    ok, JSON.stringify(R));
}

// ---------- 154. ROADMAP M1-INP-02b (M1-INP-02 part 2): the Controls screen (TODO until assigned and verified) ----------
// Measured at 8b8265c: settings.bindings works (section 136) but there is no screen to set it: no m-controls button, no #controls overlay, no key capture.
{
  const store = {}; const prevLS = globalThis.localStorage;
  globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const R = {};
  try {
    const g = boot(1280, 720, { noStart: true });
    g.tapBtn('m-controls'); R.open = !g.hidden('controls') && g.hidden('menu');
    g.tapBtn('c-jump'); g.key('KeyO'); R.leak = !!g.keys.KeyO; g.key('KeyO', false);
    R.jump = JSON.stringify(g.settings.bindings && g.settings.bindings['1p'] && g.settings.bindings['1p'].jump);
    R.label = g.el('c-jump').textContent;
    R.warn0 = g.el('c-warn').textContent;
    g.tapBtn('c-attack'); g.key('KeyO'); g.key('KeyO', false); R.warn1 = g.el('c-warn').textContent;
    g.tapBtn('c-attack'); g.key('Escape'); R.escState = g.state(); R.afterEsc = JSON.stringify(g.settings.bindings['1p'].attack);
    g.tapBtn('c-attack'); g.key('KeyJ'); g.key('KeyJ', false); R.warn2 = g.el('c-warn').textContent;
    g.tapBtn('c-set'); R.setLabel = g.el('c-set').textContent; g.tapBtn('c-attack'); g.key('KeyU'); g.key('KeyU', false);
    R.p2set = JSON.stringify(g.settings.bindings['2p0'] && g.settings.bindings['2p0'].attack);
    g.tapBtn('c-reset'); R.afterReset = JSON.stringify(g.settings.bindings['2p0'] || null);
    g.tapBtn('c-back'); R.back = g.hidden('controls') && !g.hidden('menu');
    // reload: a new page reads the saved bindings; O jumps, I (the default jump key) doesn't
    const h = boot();
    R.saved = JSON.stringify(h.settings.bindings && h.settings.bindings['1p'] && h.settings.bindings['1p'].jump);
    ground(h); const a = p(h, 0);
    const tryKey = k => { ground(h); h.keys[k] = true; let js = false; for (let i = 0; i < 8; i++) { h.update(); if (a.jumpsquat > 0 || !a.onGround) js = true; } h.keys[k] = false; steps(h, 90); return js; };
    R.oJumps = tryKey('KeyO'); R.iJumps = tryKey('KeyI');
  } catch (e) { R.err = e.message; }
  if (prevLS === undefined) delete globalThis.localStorage; else globalThis.localStorage = prevLS;
  const ok = !R.err && R.open && R.jump === '["KeyO"]' && /KeyO/.test(R.label || '') && !R.leak && !R.warn0 && /KeyO/.test(R.warn1 || '') && R.escState === 'menu' && R.afterEsc === '["KeyO"]'
    && !R.warn2 && /2p0|P1 \(2P\)/i.test(R.setLabel || '') && R.p2set === '["KeyU"]' && R.afterReset === 'null' && R.back && R.saved === '["KeyO"]' && R.oJumps && !R.iJumps;
  check('M1-INP-02b: title "Keys" (m-controls) opens #controls; tapping c-jump then pressing O binds 1P jump to ["KeyO"] (label shows it, the key does not reach the game); binding attack to O shows the conflict in c-warn, Escape cancels a capture, J clears it; c-set switches to 2p0; c-reset clears that set; c-back returns to the title; after a reload O jumps and I does not',
    ok, JSON.stringify(R));
}

// ---------- 155. Review a45eca0 blocker (R0812): the live page must run only the real game ----------
// At cec4734..a45eca0 index.html also loaded <script type="module" src="src/main.js">, a stub "pure" game that drew a flat bar and
// two 0% figures over the real game on the same canvas (Chromium screenshot after FIGHT: no stage, no HUD). Measured on the source.
{
  // Spec run 2026-12-18 14:30 (M2-ENG-01 step 1): the rule is now "one inline <script>": it may be type="module" (M2-ENG-01a) and
  // import src/ modules, but no second script and no script loaded by src= (tools/game-source.js, tools/check.sh).
  const tags = [...html.matchAll(/<script\b([^>]*)>/gi)].map(x => x[1]), srcRef = tags.some(a => /\bsrc\s*=/i.test(a));
  check('R0812-1: index.html has exactly one <script> element and it is inline (no src=, so no second game such as src/main.js can draw over the real one)', tags.length === 1 && !srcRef, `script tags ${tags.length}, src= ${srcRef}`);
}

// ---------- 156. ROADMAP M1-GRAB-06: the grabbed player visibly struggles per mash input; holding the stick is not mashing ----------
// The victim (human P1) is grabbed by P2. After every update the frame is rendered and the x of the victim's figure translate
// (ctx.translate(p.x + shake, ...)) is compared with p.x.
function grabStruggle(script) {
  const T = []; const g = boot(1280, 720, { translates: T }); ground(g); g.setCpu(false);
  const a = p(g, 0), c = p(g, 1);
  c.facing = -1; a.x = c.x - 35; a.y = c.y; g.startAction(c, 'grab'); let n = 0;
  while (!(a.action && a.action.type === 'grabbed') && n < 20) { a.x = c.x - 35; a.y = c.y; g.update(); n++; }
  const off = []; let held = 0;
  for (let i = 0; i < 400 && a.action && a.action.type === 'grabbed'; i++) {
    Object.assign(g.keys, script(i)); g.update(); held++;
    T.length = 0; g.render();
    const mine = T.filter(([x, y]) => Math.abs(x - a.x) < 6 && Math.abs(y - a.y) < 40);
    off.push(mine.length ? +Math.max(...mine.map(([x]) => Math.abs(x - a.x))).toFixed(2) : -1);
  }
  for (const k in g.keys) g.keys[k] = false;
  return { off, held };
}
{
  const quiet = grabStruggle(() => ({}));
  const mash = grabStruggle(i => ({ KeyJ: i === 0 || i === 20 }));
  const hold = grabStruggle(() => ({ ArrowLeft: true }));
  const mx = (arr, a, b) => Math.max(...arr.slice(a, b));
  const r = { quietMax: mx(quiet.off, 0, 40), afterPress1: mx(mash.off, 0, 6), between: mx(mash.off, 10, 20), afterPress2: mx(mash.off, 20, 26), heldQuiet: quiet.held, heldMash2: mash.held, heldHoldingStick: hold.held, figureFound: !mash.off.slice(0, 26).includes(-1) };
  check('M1-GRAB-06: a grabbed player shakes (figure x offset > 0.5) within 6 frames of each mash press, is still (< 0.01) 10-19 frames after one and with no mashing', r.figureFound && r.afterPress1 > 0.5 && r.afterPress2 > 0.5 && r.between < 0.01 && r.quietMax < 0.01, JSON.stringify(r));
  check('M1-GRAB-06 (guard): holding the stick for the whole grab is at most one mash (hold within 8 frames of no input); 2 presses shorten it by 12 (within 2)', Math.abs(r.heldQuiet - r.heldHoldingStick) <= 8 && Math.abs((r.heldQuiet - r.heldMash2) - 12) <= 2, JSON.stringify({ heldQuiet: r.heldQuiet, heldMash2: r.heldMash2, heldHoldingStick: r.heldHoldingStick }));
}

// ---------- 157. ROADMAP M1-ATK-12: B-reverse (owner 2026-12-08: backward stick right after a special starts = turnaround only) ----------
// Ours at f99fd1b: the special's direction is read when B is RELEASED (chooseAttack), so B on a neutral stick + a back flick 1 frame
// later gives a side-B toward the back, never a turned-around neutral-B. Target: the direction class is locked on the press frame
// (p.pending.lock); a back flick on frames 1-2 after the press turns the player around (P.rev) without changing the move or vx.
// script(f) -> keys for frame f (f = 0 is the B press frame); returns what the special became and the facing / vx when it started.
function bRev(script, air = false) {
  const g = boot(); ground(g); const a = p(g, 0); a.facing = 1;
  if (air) { a.y -= 160; a.onGround = false; a.vy = -2; a.vx = 3; }
  let started = null;
  for (let f = 0; f < 30 && !started; f++) {
    const k = script(f); for (const c of ['KeyK', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) g.keys[c] = !!k[c];
    g.update();
    if (a.attackType) started = { type: a.attackType, facing: a.facing, vx: +a.vx.toFixed(2), frame: f };
  }
  for (const k in g.keys) g.keys[k] = false;
  return started || { type: null, facing: a.facing };
}
{
  const flick1 = bRev(f => ({ KeyK: f <= 1, ArrowLeft: f === 1 || f === 2 }));           // B neutral, back on frame 1, released on frame 2 with back still held
  const flick2 = bRev(f => ({ KeyK: f <= 2, ArrowLeft: f === 2 }));                       // back on frame 2 only
  const air = bRev(f => ({ KeyK: f <= 1, ArrowLeft: f === 1 }), true);                     // in the air, drifting forward (vx 3)
  const late = bRev(f => ({ KeyK: f <= 5, ArrowLeft: f >= 4 && f <= 6 }));                // back from frame 4: too late
  const plain = bRev(f => ({ KeyK: f === 0 }));
  const sideBack = bRev(f => ({ KeyK: f === 0, ArrowLeft: f === 0 }));                    // back held on the press frame = side-B toward the back
  const upB = bRev(f => ({ KeyK: f <= 1, ArrowUp: f === 0, ArrowLeft: f === 1 }), true);   // up-B, back flick on frame 1 (stays up-B, turns)
  const r = { flick1, flick2, air, late, plain, sideBack, upB };
  check('M1-ATK-12: B on a neutral stick + a back flick on frame 1 or 2 = neutral-B turned around (facing -1), also with back still held on release; in the air vx keeps its sign (turn only); up-B + back flick stays up-B and turns', flick1.type === 'nspecial' && flick1.facing === -1 && flick2.type === 'nspecial' && flick2.facing === -1 && air.type === 'nspecial' && air.facing === -1 && air.vx > 0 && upB.type === 'uspecial' && upB.facing === -1, JSON.stringify(r));
  check('M1-ATK-12: the direction is locked on the press frame: a back flick from frame 4 is too late (still neutral-B, facing 1); back held only on the press frame = side-B toward the back', late.type === 'nspecial' && late.facing === 1 && sideBack.type === 'sspecial' && sideBack.facing === -1, JSON.stringify({ late, sideBack }));
  check('M1-ATK-12 (guard): a plain neutral-B tap keeps facing and starts on the release frame', plain.type === 'nspecial' && plain.facing === 1 && plain.frame === 1, JSON.stringify(plain));
}

// ---------- 158. ROADMAP M0-DEF-01b: shield break stun = (400 - percent) + 90 frames, mashing shortens it 3 frames per input ----------
// SmashWiki "Stun (effect)": shield break stun in Smash 64 / Melee = (400 - p) + 90 frames (p = percent at the break, minimum 90);
// mashing shortens it by 3 frames per input (games after 64). Ours at 24fde3b: a fixed 180-frame shieldbreak action.
// The human P1 holds shield on the ground until it breaks (CPU off), then mashes per script(i) (i = frames since the break started).
function breakStun(pct, script) {
  const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0); a.hp = pct;
  g.keys.ShiftLeft = true; let n = 0;
  while (!(a.action && a.action.type === 'shieldbreak') && n < 400) { g.update(); n++; }
  g.keys.ShiftLeft = false;
  if (!(a.action && a.action.type === 'shieldbreak')) return { broke: false };
  let len = 1;   // the break frame itself
  for (let i = 0; i < 700 && a.action && a.action.type === 'shieldbreak'; i++) { Object.assign(g.keys, script(i)); g.update(); if (a.action && a.action.type === 'shieldbreak') len++; }
  for (const k in g.keys) g.keys[k] = false;
  return { broke: true, len, hpAfter: +a.shieldHP.toFixed(1), free: !a.action };
}
{
  const none = () => ({});
  const s0 = breakStun(0, none), s50 = breakStun(50, none), s100 = breakStun(100, none), s450 = breakStun(450, none);
  const mash = breakStun(0, i => ({ KeyJ: i < 80 && i % 4 === 0 }));          // 20 presses (one-frame taps)
  const held = breakStun(0, () => ({ KeyJ: true, ArrowLeft: true }));          // held buttons / stick are not mashing
  const near = (x, y, d) => Math.abs(x - y) <= d;
  const r = { s0, s50, s100, s450, mash, held };
  check('M0-DEF-01b: shield break stun lasts (400 - percent) + 90 frames without mashing: 490 / 440 / 390 at 0 / 50 / 100% (within 2), 90 at 450% (minimum); shield HP 30 afterwards',
    s0.broke && near(s0.len, 490, 2) && near(s50.len, 440, 2) && near(s100.len, 390, 2) && near(s450.len, 90, 2) && s0.free && s0.hpAfter === 30, JSON.stringify(r));
  check('M0-DEF-01b: 20 mash presses (attack taps) shorten the stun by 60 frames (within 3); holding attack + a stick direction the whole time shortens it by at most 3',
    mash.broke && held.broke && near(s0.len - mash.len, 60, 3) && Math.abs(s0.len - held.len) <= 3, JSON.stringify({ s0: s0.len, mash: mash.len, held: held.len }));
}

// ---------- 159. ROADMAP M0-LEDGE-02: ledge options frame data (Melee Fox, SmashWiki "Edge getups (fast / slow)", "Edge attack (fast / slow)") ----------
// Melee (< 100% / 100%+): getup 34 frames, intangible 1-30 / 59, 1-55; roll 49, 1-34 / 79, 1-62; attack 54, 1-21, hits 25-34 / 69, 1-53, hits 57-59
// (8%, BKB 0, KBG 100, set KB 90, angle 361); ledge jump intangible 1-14, airborne frame 15 / intangible 1-19, airborne frame 20 (estimate).
// Ours at 3520e42: getup 30 (1-26), roll 40 (1-32), attack 40 (1-22, hits 24-27), +20 frames at 100%+ with the same intangibility; ledge jump = instant vy -15.
// The player hangs 40 frames first (the 37-frame grab intangibility is over), then picks the option; frames are action.t values after each update.
function ledgeOpt(opt, hp) {
  const { g, a, main } = onLedge(); const v = p(g, 1); g.setCpu(false); a.hp = hp; steps(g, 40);
  const isInt = g.opt('isIntangible'); const r = { hanging: a.ledge, type: null, dur: null, inv: [], hits: [], firstMoveUp: null, airborneAt: null, vyAfter: null, kb0: null, end: null };
  const key = { getup: 'ArrowRight', roll: 'ShiftLeft', attack: 'KeyJ', jump: 'ArrowUp' }[opt];
  if (opt === 'attack') { v.x = main.x + 50; v.y = main.y - 40; v.hp = 0; }
  const y0 = a.y; g.keys[key] = true;
  for (let i = 0; i < 110; i++) {
    if (opt === 'attack' && v.hp === 0) { v.x = main.x + 50; v.y = main.y - 40; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; }
    const hpBefore = v.hp; g.update(); if (i === 0) g.keys[key] = false;
    const act = a.action && /^ledge/.test(a.action.type) ? a.action : null;
    if (act) { if (!r.type) { r.type = act.type; r.dur = act.dur; } if (isInt(a)) r.inv.push(act.t); }
    if (opt === 'attack' && v.hp > hpBefore) { r.hits.push(act ? act.t : -1); if (r.kb0 === null) r.kb0 = +Math.hypot(v.kbVx, v.kbVy).toFixed(2); r.dmg = v.hp; }
    if (opt === 'jump') {
      if (r.firstMoveUp === null && a.vy < -5) { r.firstMoveUp = i + 1; r.vyAfter = +a.vy.toFixed(1); r.intUntil = r.inv.length ? Math.max(...r.inv) : 0; }
      if (r.airborneAt === null && !a.ledge && !(a.action && a.action.type === 'ledgejump') && a.vy < -5) r.airborneAt = i + 1;
      if (i === 29) r.above = a.y < main.y - 40;
    }
    if (r.end === null && r.type && !a.action && opt !== 'jump') r.end = { frame: i + 1, onGround: a.onGround, inX: +(a.x - main.x).toFixed(0) };
  }
  const span = xs => xs.length ? [Math.min(...xs), Math.max(...xs), xs.length] : null;
  r.inv = span(r.inv); r.hits = span(r.hits);
  return r;
}
{
  const R = {};
  for (const hp of [50, 120]) for (const o of ['getup', 'roll', 'attack']) R[o + hp] = ledgeOpt(o, hp);
  const eq = (s, lo, hi) => !!s && s[0] === lo && s[1] === hi && s[2] === hi - lo + 1;
  const dur = (r, t, d) => r.type === t && r.dur === d && r.end && r.end.onGround;
  check('M0-LEDGE-02a: ledge getup / roll / attack last 34 / 49 / 54 frames at 50% and 59 / 79 / 69 at 120%, each ends standing on the stage',
    dur(R.getup50, 'ledgegetup', 34) && dur(R.roll50, 'ledgeroll', 49) && dur(R.attack50, 'ledgeattack', 54) && dur(R.getup120, 'ledgegetup', 59) && dur(R.roll120, 'ledgeroll', 79) && dur(R.attack120, 'ledgeattack', 69),
    Object.entries(R).map(([k, r]) => `${k}: ${r.type} dur ${r.dur} end ${JSON.stringify(r.end)}`).join('; '));
  check('M0-LEDGE-02a: intangible exactly on action frames 1-30 / 1-34 / 1-21 at 50% and 1-55 / 1-62 / 1-53 at 120% (getup / roll / attack)',
    eq(R.getup50.inv, 1, 30) && eq(R.roll50.inv, 1, 34) && eq(R.attack50.inv, 1, 21) && eq(R.getup120.inv, 1, 55) && eq(R.roll120.inv, 1, 62) && eq(R.attack120.inv, 1, 53),
    Object.entries(R).map(([k, r]) => `${k}: ${JSON.stringify(r.inv)}`).join('; '));
  // set knockback 90: the launch speed is the same against a 0% and a 150% Stick (a weight-only formula); 8% at 50% and 120%
  const atkKb = vhp => { const { g, a, main } = onLedge(); const v = p(g, 1); g.setCpu(false); steps(g, 40); v.hp = vhp; tap(g, 'KeyJ'); let kb = null;
    for (let i = 0; i < 80 && kb === null; i++) { v.x = main.x + 50; v.y = main.y - 40; if (v.hp === vhp) { v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; } const h = v.hp; g.update(); if (v.hp > h) kb = +Math.hypot(v.kbVx, v.kbVy).toFixed(2); }
    return kb; };
  const k0 = atkKb(0), k150 = atkKb(150);
  check('M0-LEDGE-02a: the ledge attack hits on action frame 25 at 50% (window 25-34) and 57 at 120% (window 57-59), 8% each time, set knockback 90 (launch speed vs a 0% and a 150% Stick within 1%)',
    R.attack50.hits && R.attack50.hits[0] === 25 && R.attack120.hits && R.attack120.hits[0] === 57 && R.attack50.dmg === 8 && R.attack120.dmg === 8 && k0 > 0 && Math.abs(k0 - k150) <= 0.01 * k0,
    JSON.stringify({ hit50: R.attack50.hits, hit120: R.attack120.hits, dmg: [R.attack50.dmg, R.attack120.dmg], kbAt0: k0, kbAt150: k150 }));
  const J = { j50: ledgeOpt('jump', 50), j120: ledgeOpt('jump', 120) };
  // "ledgejump" lasts 15 frames (20 at 100%+): action frames 1-14 (1-19) are the intangible climb with vy 0; on frame 15 (20) the action ends with vy -15
  // (the Melee airborne frame). firstMoveUp / airborneAt count updates from the press update (= update 1, action.t 0), so action frame 15 (20) is update 16 (21);
// fixed at review e1474ae (the TODO compared against 15 / 20 and failed by this off-by-one while the action matched the spec). Verified at 350de54.
  check('M0-LEDGE-02b: ledge jump = action "ledgejump" of 15 frames at 50% / 20 at 120%: intangible on frames 1-14 / 1-19, no upward velocity before frame 15 / 20, then airborne (no action) with vy <= -10, above the stage top within 30 frames',
    J.j50.type === 'ledgejump' && J.j120.type === 'ledgejump' && J.j50.dur === 15 && J.j120.dur === 20 && J.j50.firstMoveUp === 16 && J.j120.firstMoveUp === 21 && J.j50.airborneAt === 16 && J.j120.airborneAt === 21 && eq(J.j50.inv, 1, 14) && eq(J.j120.inv, 1, 19) && J.j50.vyAfter <= -10 && J.j120.vyAfter <= -10 && J.j50.above && J.j120.above,
    JSON.stringify(J));
}

// ---------- 160. Review e1474ae finding RL02-1 (verified review 1b4856e, c3b0287): a player grabbed while helpless (special fall) stays helpless on the ground ----------
// Found at review e1474ae: M0-LEDGE-02a was rejected twice by RDAD-2 (helplessGround 30 / 24). Instrumented at e1474ae + the rejected edit: all 24 frames
// are one grab (seed 7919, run 3, frame 925): the human P1 in special fall is grabbed in the air by the CPU (|dy| < 40), the hold puts it on the ground,
// and it stays `helpless` through the whole hold (grabbed t 1-24). Melee: being grabbed ends special fall. The grab code never clears `helpless`.
function grabHelpless() {
  const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0), v = p(g, 1);
  a.facing = 1; v.x = a.x + 30; v.facing = -1;
  const hold = () => { if (!(v.action && v.action.type === 'grabbed')) { v.y = a.y - 25; v.vx = 0; v.vy = 0; v.onGround = false; v.helpless = true; } };
  hold(); g.keys.KeyZ = true; let grabbedAt = null, bad = 0, n = 0, after = null;
  for (let i = 0; i < 40; i++) { hold(); g.update(); if (i === 0) g.keys.KeyZ = false;
    if (v.action && v.action.type === 'grabbed') { n++; if (grabbedAt === null) { grabbedAt = i; after = { helpless: v.helpless, onGround: v.onGround }; } if (v.helpless) bad++; } }
  g.keys.KeyZ = false;
  return { grabbedAt, grabbedFrames: n, helplessWhileGrabbed: bad, first: after };
}
{
  const r = grabHelpless();
  check('RL02-1: a player grabbed while helpless (special fall, in the air within grab range) is not helpless on any grabbed frame (5+ grabbed frames)',
    r.grabbedAt !== null && r.grabbedFrames >= 5 && r.helplessWhileGrabbed === 0, JSON.stringify(r));
}

// ---------- 161. ROADMAP M1-MOV-03 (part a): 3 walk speeds by stick tilt (verified review 1b4856e, 9d8ca90) ----------
// Melee (SmashWiki "Walk"): every fighter has three walking speeds depending on how far the control stick is tilted; no source gives the cut-offs,
// so the bands are an estimate (GDD deviation row): |stickX| < 0.4 = slow walk (1/3 of s.walk), < 0.75 = middle walk (2/3), else full walk.
// Ours at e1474ae: speed = walk * (0.3 + 0.7 * tilt) (continuous): 0.51 walk at stick 0.3, 0.65 at 0.5, 1.0 on the keyboard.
// Measured as the x distance per update after 15 updates of a steady analog stick (touch joystick, ramped up 0.1 per 2 frames so it never dashes).
function walkRatio(fighter, x) {
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); const a = p(g, 0); a.facing = 1;
  if (x === 'key') g.keys.ArrowRight = true; else { for (let r = 0.1; r < x - 1e-9; r += 0.1) { g.setJoy(r, 0); steps(g, 2); } g.setJoy(x, 0); }
  steps(g, 15); const x0 = a.x; g.update(); const dx = a.x - x0;
  const out = { ratio: +(dx / a.s.walk).toFixed(3), running: !!a.running, dashT: a.dashT, act: a.action && a.action.type };
  g.setJoy(0, 0); g.keys.ArrowRight = false; return out;
}
{
  const W = {}; for (const f of ['stick', 'brick', 'zip']) W[f] = { s30: walkRatio(f, 0.3), s50: walkRatio(f, 0.5), key: walkRatio(f, 'key') };
  const near = (r, v) => !r.running && !r.act && Math.abs(r.ratio - v) <= 0.02;
  check('M1-MOV-03a: walk speed by stick tilt in 3 bands for Stick / Brick / Zip: stick 0.3 = 1/3 walk, stick 0.5 = 2/3 walk (within 0.02), keyboard = full walk (1.0)',
    Object.values(W).every(w => near(w.s30, 0.333) && near(w.s50, 0.667) && near(w.key, 1)), JSON.stringify(W));
}

// ---------- 162. ROADMAP M1-MOV-11 (part a): a jump out of run brake / run turnaround / slide / shield release takes the fighter's full jumpsquat ----------
// Melee: jumpsquat has the same length whatever state the jump cancels (SmashWiki "Jump": jumpsquat is per character). Measured at 1b4856e (first update
// index, counted from the update that sees the jump press, on which the fighter is airborne): standing Stick 4 / Brick 6 / Zip 3; out of run brake and
// slide one update EARLY (3 / 5 / 2: stepAction sets p.jumpsquat = 3 on the held jump), out of run turnaround and shield release one update LATE
// (5 / 7 / 4: actionInput sets p.jumpsquat = 1 and returns before controlPlayer's jumpsquat counter runs that frame).
function jumpOut(fighter, setup) {
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); const q = p(g, 0);
  setup(g, q); const act = q.action && q.action.type; g.keys.KeyW = true; let air = -1;
  for (let i = 0; i < 20; i++) { g.update(); if (!q.onGround) { air = i; break; } }
  g.keys.KeyW = false; return { act, air };
}
{
  const runTo = g => { g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); g.keys.KeyD = true; steps(g, 25); };
  const R = {}, bad = [];
  for (const f of ['stick', 'brick', 'zip']) {
    const r = R[f] = {
      stand: jumpOut(f, () => {}),
      runbrake1: jumpOut(f, g => { runTo(g); g.keys.KeyD = false; g.update(); }),
      runbrake6: jumpOut(f, g => { runTo(g); g.keys.KeyD = false; steps(g, 6); }),
      runturn1: jumpOut(f, g => { runTo(g); g.keys.KeyD = false; g.keys.KeyA = true; g.update(); }),
      runturn6: jumpOut(f, g => { runTo(g); g.keys.KeyD = false; g.keys.KeyA = true; steps(g, 6); }),
      slide2: jumpOut(f, g => { runTo(g); g.keys.KeyS = true; steps(g, 2); g.keys.KeyS = false; }),
      shieldrelease1: jumpOut(f, g => { g.keys.KeyL = true; steps(g, 8); g.keys.KeyL = false; g.update(); }),
    };
    const want = { runbrake1: 'runbrake', runbrake6: 'runbrake', runturn1: 'runturn', runturn6: 'runturn', slide2: 'slide', shieldrelease1: 'shieldrelease' };
    if (r.stand.air < 0 || r.stand.act) bad.push(f + '.stand');
    for (const k in want) if (r[k].act !== want[k] || r[k].air !== r.stand.air) bad.push(f + '.' + k);
  }
  check('M1-MOV-11a: a jump pressed during run brake (frame 1 and 6), run turnaround (frame 1 and 6), slide or shield release leaves the ground on the same update as a standing jump (Stick 4 / Brick 6 / Zip 3 updates), for Stick / Brick / Zip',
    bad.length === 0, JSON.stringify({ bad, R }));
}

// ---------- 163. ROADMAP M1-GRAB-01 (part b): air release (review 4d5235b; verified review bdd281c, f13479b) ----------
// Melee (SmashWiki "Grab release"): when the grab timer runs out, a victim that holds jump or up on the control stick forces an AIR release
// (unless the grabber is pummelling): it travels in a backward arc, gravity applies, and both players have 29 frames of lag. Without that input
// it is a ground release (29 frames each, pushed apart). No source gives the air-release velocities: estimate (GDD deviation row)
// AIR_RELEASE_VX 3 (away from the grabber) and AIR_RELEASE_VY -8 (up), ours units. Measured at 4d5235b: every release is a ground release.
// 2P versus: P1 (WASD side) grabs with Z, P2 holds ArrowUp (= up + tap-jump in the 2P map) or nothing.
function grabRelease(mode) {   // mode: 'up' | 'none' | 'pummelUp'
  const g = boot2P(); const a = p(g, 0), v = p(g, 1), pl = g.platforms()[0];
  a.x = pl.x + pl.w / 2; a.vx = 0; a.facing = 1; v.x = a.x + 35; v.y = a.y; v.vx = 0; v.facing = -1; v.hp = 0;
  tap(g, 'KeyZ'); for (let i = 0; i < 10; i++) { if (!v.action) { v.x = a.x + 35; v.y = a.y; } g.update(); }
  if (!a.grabInfo) return { err: 'no grab', aAct: a.action && a.action.type };
  if (mode === 'pummelUp') { a.grabInfo.timer = 999; steps(g, 8); tap(g, 'KeyJ'); if (!(a.action && a.action.type === 'pummel')) return { err: 'no pummel', aAct: a.action && a.action.type }; }
  if (mode !== 'none') g.keys.ArrowUp = true;
  if (a.grabInfo) a.grabInfo.timer = 3;
  const y0 = v.y, dx0 = Math.abs(v.x - a.x); let rel = -1, vAct = null, aAct = null, airAt = -1, minY = v.y, airrel = 0, groundAll = true, dxEnd = 0, helpless = false;
  for (let i = 0; i < 45; i++) {
    g.update();
    if (rel < 0 && !a.grabInfo) { rel = i; vAct = v.action && v.action.type; aAct = a.action && a.action.type; }
    if (rel >= 0) {
      if (!v.onGround && airAt < 0) airAt = i - rel;
      if (v.onGround === false) groundAll = false;
      if (v.action && v.action.type === 'airrelease') airrel++;
      minY = Math.min(minY, v.y); dxEnd = Math.abs(v.x - a.x); if (v.helpless) helpless = true;
    }
  }
  g.keys.ArrowUp = false;
  return { rel, vAct, aAct, airAt, rise: +(y0 - minY).toFixed(1), airrel, groundAll, dxGain: +(dxEnd - dx0).toFixed(1), helpless };
}
{
  const up = grabRelease('up'), none = grabRelease('none'), pum = grabRelease('pummelUp');
  check('M1-GRAB-01b: a victim holding up / tap-jump when the grab timer runs out is air-released: action "airrelease" on the release update, airborne within 2 updates, rises 20+ units, ends 30+ units further from the grabber, airrelease lasts 27-30 updates, never helpless; the grabber is in "release"',
    up.rel >= 0 && up.vAct === 'airrelease' && up.aAct === 'release' && up.airAt >= 0 && up.airAt <= 2 && up.rise >= 20 && up.dxGain >= 30 && up.airrel >= 27 && up.airrel <= 30 && !up.helpless, JSON.stringify(up));
  check('M1-GRAB-01b (guard): with no input, or with up held while the grabber is pummelling, the release stays a ground release (both "release", the victim on the ground every update)',
    none.rel >= 0 && none.vAct === 'release' && none.aAct === 'release' && none.groundAll && pum.rel >= 0 && pum.vAct === 'release' && pum.groundAll, JSON.stringify({ none, pum }));
  // G5: the airrelease pose differs from release, grabbed and a plain fall (some joint more than 3 units away)
  let poseR = null;
  try {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, blood: false, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), pl = g.platforms()[0]; a.x = pl.x + pl.w / 2; a.facing = 1;
    const at = (type, t, air) => { Object.assign(a, { onGround: !air, y: air ? pl.y - 300 : a.y, vx: 0, vy: 0 }); a.action = type ? { type, t, dur: 29 } : null; g.opt('bodyPose')(a); return poseOf(g, a); };
    const far = (P, Q) => P.some((j, i) => Math.hypot(j[0] - Q[i][0], j[1] - Q[i][1]) > 3);
    const ar = at('airrelease', 10, true), others = { release: at('release', 10, false), grabbed: at('grabbed', 10, false), fall: at(null, 0, true) };
    poseR = {}; for (const k in others) poseR[k] = far(ar, others[k]);
  } catch (e) { poseR = { error: e.message }; }
  check('M1-GRAB-01b: the airrelease pose is distinct (some joint 3+ units away) from release, grabbed and a plain fall (G5)',
    poseR && poseR.release === true && poseR.grabbed === true && poseR.fall === true, JSON.stringify(poseR));
}

// ---------- 164. ROADMAP M1-MOV-03 (part b): keyboard half-tilt modifier (review 4d5235b) ----------
// ROADMAP M1-MOV-03: "Keyboard: A/D = full walk; holding a modifier key (default Left Alt, remappable) = half tilt for walk and tilts."
// Spec: a new binding "mod" (KEYMAP_1P and KEYMAPS_2P[0] ['AltLeft'], KEYMAPS_2P[1] ['AltRight'], in BIND_ACTIONS and the Controls screen as
// button #c-mod); while it is held and the stick is keyboard-driven, stickX / stickY are halved (0.5 = the middle walk band, 2/3 walk), the
// keyboard double-tap dash is off and keyboard tap-jump is off (up = up-tilt / up-B direction only). Measured at 4d5235b: no "mod" binding,
// AltLeft + D walks at full speed.
function modWalk(fighter, keysDown, frames, dbl) {
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); const a = p(g, 0); a.facing = 1;
  g.keys.AltLeft = true; if (dbl) { g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); }
  for (const k of keysDown) g.keys[k] = true;
  let air = false, run = false, dash = false; const yy = a.y;
  for (let i = 0; i < frames; i++) { g.update(); if (!a.onGround) air = true; if (a.running) run = true; if (a.dashT > 0) dash = true; }
  const x0 = a.x; g.update(); const out = { ratio: +((a.x - x0) / a.s.walk).toFixed(3), air, run, dash, inpX: a.input && a.input.stickX, up: a.input && a.input.up, act: a.action && a.action.type };
  for (const k of keysDown) g.keys[k] = false; g.keys.AltLeft = false; return out;
}
{
  const W = {}; for (const f of ['stick', 'brick', 'zip']) W[f] = modWalk(f, ['KeyD'], 15, false);
  const dd = modWalk('stick', ['KeyD'], 15, true), upw = modWalk('stick', ['KeyW'], 20, false);
  const g = boot(); const B = tryVal(() => g.opt('BIND_ACTIONS')) || [], km1 = tryVal(() => g.opt('activeKeymap')('1p')) || {}, km2a = tryVal(() => g.opt('activeKeymap')('2p0')) || {}, km2b = tryVal(() => g.opt('activeKeymap')('2p1')) || {};
  let btn = null; try { g.opt('refreshControls')(); btn = g.el('c-mod') && g.el('c-mod').textContent; } catch (e) { btn = 'error: ' + e.message; }
  check('M1-MOV-03b: holding Left Alt with D walks at 2/3 walk speed (within 0.02) for Stick / Brick / Zip, never dashing or running; with a D double tap it still does not dash; with W it never leaves the ground and input.up is true',
    Object.values(W).every(w => Math.abs(w.ratio - 0.667) <= 0.02 && !w.run && !w.dash && !w.act) && !dd.dash && !dd.run && !upw.air && upw.up === true,
    JSON.stringify({ W, dd, upw }));
  const kbHalf = tryVal(() => g.opt('STICK').kbHalf);
  check('M1-MOV-03b: "mod" is a binding: in BIND_ACTIONS, default AltLeft (1P and 2P P1) / AltRight (2P P2), shown on the Controls screen button #c-mod; the half-tilt factor is STICK.kbHalf = 0.5',
    kbHalf === 0.5 && B.includes('mod') && JSON.stringify(km1.mod) === '["AltLeft"]' && JSON.stringify(km2a.mod) === '["AltLeft"]' && JSON.stringify(km2b.mod) === '["AltRight"]' && typeof btn === 'string' && /^mod: AltLeft/.test(btn) && /<button id="c-mod"><\/button>/.test(html) && /'AltLeft'\s*,\s*'AltRight'/.test(html.slice(html.indexOf('const GAME_KEYS'))),
    JSON.stringify({ kbHalf, B, m1: km1.mod, m2a: km2a.mod, m2b: km2b.mod, btn, htmlBtn: /<button id="c-mod">/.test(html) }));
}

// ---------- 165. ROADMAP M1-HIT-07: hitlag shake (presentation only) (VERIFIED ec2be19) ----------
// Melee: a victim frozen in hitlag visibly shakes, harder hits shake more; that is how players time SDI. The attacker (hitlag, no hitstun)
// does not shake. Spec: drawStick adds hitlagShake(p) to its x shake: 0 unless p.hitstop > 0 && p.hitstun > 0, else
// (p.hitstop % 2 ? 1 : -1) * Math.min(6, 1.5 + p.lastKB / 40). Measured: the victim's figure translate x minus p.x, rendered once right
// after applyHit and after every update for 40 updates. At bdd281c the offset is 0 on every hitlag frame.
function hitShake(dmg, bkb, kbg) {
  const T = []; const g = boot(1280, 720, { translates: T }); ground(g); g.setCpu(false);
  const a = p(g, 0), v = p(g, 1); a.x = v.x - 300; a.facing = 1;
  g.opt('applyHit')(a, v, dmg, bkb, 45, kbg);
  const fig = q => { const m = T.filter(([x, y]) => Math.abs(x - q.x) < 10 && Math.abs(y - q.y) < 40); return m.length ? Math.max(...m.map(([x]) => Math.abs(x - q.x))) : -1; };
  const lag = [], after = [], atk = []; const hs0 = v.hitstop, x0 = v.x;
  for (let i = 0; i < 40; i++) {
    T.length = 0; g.render();
    const o = fig(v), oa = fig(a);
    if (v.hitstop > 0 && v.hitstun > 0) lag.push(o); else after.push(o);
    if (a.hitstop > 0) atk.push(oa);
    g.update();
  }
  const mean = arr => arr.length ? +(arr.reduce((s, x) => s + x, 0) / arr.length).toFixed(2) : -1;
  return { hs0, nLag: lag.length, lagMin: lag.length ? +Math.min(...lag).toFixed(2) : -1, lagMean: mean(lag), lagMax: lag.length ? +Math.max(...lag).toFixed(2) : -1, afterMax: after.length ? +Math.max(...after).toFixed(2) : -1, atkMax: atk.length ? +Math.max(...atk).toFixed(2) : -1, kb: +v.lastKB.toFixed(1), simX: x0 === v.x || v.hitstop === 0 };
}
{
  const weak = hitShake(3, 10, 30), strong = hitShake(20, 60, 100);
  const r = { weak, strong };
  check('M1-HIT-07: a victim in hitlag shakes (figure x offset 0.5-8 on every hitlag frame, no frame without its figure), is still (< 0.01) once hitlag ends, and a hard hit (20%, kb 100+) shakes at least 1.0 more on average than a weak one (3%); the attacker in hitlag never shakes',
    [weak, strong].every(s => s.nLag >= 3 && s.lagMin >= 0.5 && s.lagMax <= 8 && s.afterMax >= 0 && s.afterMax < 0.01 && s.atkMax < 0.01) && strong.lagMean >= weak.lagMean + 1.0,
    JSON.stringify(r));
}

// ---------- 166. ROADMAP M1-HIT-08: respawn platform (review 92d34ed) ----------
// Melee: a KO'd player reappears on a revival platform above the stage, invincible, and stays until it gives an input (or a
// time limit). Leaving gives 120 frames of invincibility (not intangibility). Ours at 92d34ed: respawn() drops the player at
// main.y - 80 with vy -4 and 120 invincible frames counting at once. Spec (estimates, owner decision 27): action 'respawn'
// (ACTIONS.respawn.dur 300), position main.y - 160 (feet at main.y - 120), frozen (vx = vy = 0) with invincible held at 120;
// a human leaves on any stick tilt > 0.3 or any button press and that same input acts (jump = midair jump, A = aerial);
// a CPU leaves after 20 frames; the platform is drawn as a fillRect 60 wide at the feet. Frames are counted by action.t
// (the KO slow-motion skips sim frames at first).
function respawnRun(opts = {}) {
  const R = []; const g = boot(1280, 720, { rects: R }); ground(g); g.setCpu(!!opts.cpu);
  const v = p(g, 1), main = g.platforms()[0]; v.stocks = 3; v.x = -3000; g.update();
  const out = { act: v.action && v.action.type, y0: +(v.y - main.y).toFixed(1), x0in: v.x > main.x && v.x < main.x + main.w, maxT: 0, yDrift: 0, invMin: 999, intang: 0, onT: 0 };
  const y0 = v.y; let i = 0;
  for (; i < 500 && v.action && v.action.type === 'respawn'; i++) {
    if (opts.press && v.action.t >= 30) { for (const k of opts.press) g.keys[k] = true; }
    if (opts.render && v.action.t === 10) { R.length = 0; g.render(); out.rects = R.filter(([x, y, w, h]) => w >= 50 && w <= 80 && h >= 3 && h <= 12 && Math.abs(x + w / 2 - v.x) < 5 && Math.abs(y - (v.y + 40)) <= 4).length; }
    out.maxT = Math.max(out.maxT, v.action.t); out.yDrift = Math.max(out.yDrift, Math.abs(v.y - y0)); out.invMin = Math.min(out.invMin, v.invincible);
    if (g.opt('isIntangible')(v)) out.intang++;
    const vy = v.vy; g.update(); out.onT++;
  }
  out.after = { act: v.action && v.action.type, inv: v.invincible, vy: +v.vy.toFixed(2), atk: v.attackType || null, vx: +v.vx.toFixed(2) };
  if (opts.press) for (const k of opts.press) g.keys[k] = false;
  return out;
}
{
  const wait = respawnRun({ render: true }), cpu = respawnRun({ cpu: true });
  const stick = (() => { const g = boot(); ground(g); g.setCpu(false); const v = p(g, 0), main = g.platforms()[0]; v.stocks = 3; v.x = -3000; g.update();
    const a0 = v.action && v.action.type; steps(g, 90); const t0 = v.action && v.action.t; g.keys.KeyD = true; let left = -1;
    for (let i = 0; i < 4; i++) { g.update(); if (left < 0 && !(v.action && v.action.type === 'respawn')) left = i + 1; }
    const r = { a0, t0, left, vx: +v.vx.toFixed(2), inv: v.invincible }; g.keys.KeyD = false; return r; })();
  const jumpOff = (() => { const g = boot(); ground(g); g.setCpu(false); const v = p(g, 0); v.stocks = 3; v.x = -3000; g.update(); steps(g, 90);
    const j0 = v.jumps; g.keys.KeyW = true; g.update(); const r = { act: v.action && v.action.type, vy: +v.vy.toFixed(2), jumps: [j0, v.jumps] }; g.keys.KeyW = false; return r; })();
  const atkOff = (() => { const g = boot(); ground(g); g.setCpu(false); const v = p(g, 0); v.stocks = 3; v.x = -3000; g.update(); steps(g, 90);
    g.keys.KeyJ = true; g.update(); const r = { act: v.action && v.action.type, atk: v.attackType || (v.pending && v.pending.kind === 'A' ? 'pending:A' : null), air: !v.onGround };   /* an A press first opens p.pending (direction window), as for any airborne player */ g.keys.KeyJ = false; return r; })();
  const hit = (() => { const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0), v = p(g, 1); v.stocks = 3; v.x = -3000; g.update(); steps(g, 90);
    const hp0 = v.hp, onP = !!(v.action && v.action.type === 'respawn'); g.opt('applyHit')(a, v, 10, 30, 45, 100); return { onP, dmg: v.hp - hp0, still: !!(v.action && v.action.type === 'respawn'), atkLag: a.hitstop }; })();
  check('M1-HIT-08: a KO\'d player (stocks left) reappears in action "respawn" over the stage, feet 115-125 above the main stage top, and with no input stays frozen there (y drift < 0.01), invincible (>= 118) and not intangible, for 298-301 frames; the platform (a fillRect 50-80 wide at the feet) is drawn; after the timeout it falls with 118-120 invincible frames left',
    wait.act === 'respawn' && wait.x0in && wait.y0 >= -165 && wait.y0 <= -155 && wait.yDrift < 0.01 && wait.invMin >= 118 && wait.intang === 0 && wait.maxT >= 298 && wait.maxT <= 301 && wait.rects >= 1 && wait.after.act !== 'respawn' && wait.after.inv >= 118 && wait.after.inv <= 120,
    JSON.stringify(wait));
  check('M1-HIT-08: a human leaves the platform on input, and that input acts: D -> off the platform within 2 updates and moving right; W -> a jump on the same update (vy < 0, one midair jump used); A -> an aerial on the same update; a hit on the platform connects (attacker hitlag) but deals no damage',
    stick.a0 === 'respawn' && stick.t0 >= 40 && stick.left >= 1 && stick.left <= 2 && stick.vx > 0 && stick.inv >= 115 &&
    jumpOff.act !== 'respawn' && jumpOff.vy < 0 && jumpOff.jumps[1] === jumpOff.jumps[0] - 1 && atkOff.act !== 'respawn' && atkOff.atk !== null && atkOff.air &&
    hit.onP && hit.dmg === 0 && hit.atkLag > 0,
    JSON.stringify({ stick, jumpOff, atkOff, hit }));
  check('M1-HIT-08: a CPU leaves the respawn platform after 20 frames (estimate) with 118-120 invincible frames left',
    cpu.act === 'respawn' && cpu.maxT >= 19 && cpu.maxT <= 22 && cpu.after.act !== 'respawn' && cpu.after.inv >= 118 && cpu.after.inv <= 120, JSON.stringify(cpu));
}

// ---------- 167. ROADMAP M1-ATK-04: autocancel windows on aerials (review 5ebfdc2) ----------
// Melee: landing in an aerial's early window (its first frames) or late window (from its autocancel frame on) gives the normal
// 4-frame landing, not the aerial's landing lag (SmashWiki Mario (SSBM): fair autocancel 1-2 and 43+, uair 1 and 16+).
// Ours at 5ebfdc2: `attacks.<aerial>.autocancel` (the late window) is dead code: updateLegs checks it AFTER onLand has already
// started the aerial landing lag, so nair landing on attackFrame 2..16 always gets 14 frames. Spec: AC_EARLY table
// { nair: 2, fair: 2, bair: 2, uair: 2, dair: 3 } (estimate, owner decision 27), checked in onLand on p.attackFrame (onLand runs
// after the frame counter's increment, so 2 = landing on the update right after the aerial started); heavy aerials (startup +3,
// recovery +4) get autocancel + 7 through heavyOf. landAt(L) lands the aerial with p.attackFrame === L inside onLand.
function acLandAt(fighter, move, L, heavy = false) {
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: fighter, p2: 'stick', level: 1, blood: false, stage: 'fd' } }); g.setCpu(false); ground(g);
  const a = p(g, 0), m = g.platforms()[0]; p(g, 1).x = m.x + 20;
  Object.assign(a, { x: m.x + m.w / 2, y: m.y - 200, vx: 0, vy: 0, onGround: false, jumps: 1 });
  g.startAttack(a, move, heavy);
  for (let i = 0; i < 80 && a.attackType === move && a.attackFrame < L - 1; i++) { a.y = m.y - 200; a.vy = 0; g.update(); }
  if (a.attackType !== move || a.attackFrame !== L - 1) return 'setup:' + a.attackFrame;
  a.y = m.y - 41; a.vy = 3; a.lcancelT = 0; g.update();
  if (!a.onGround) return 'air';
  return a.action && a.action.type === 'landing' ? a.action.dur : 'act:' + (a.action && a.action.type);
}
{
  const E = { nair: 2, fair: 2, bair: 2, uair: 2, dair: 3 };
  const atk = tryVal(() => boot().opt('attacks')) || {}, acT = tryVal(() => boot().opt('AC_EARLY'));
  const bad = [], rows = {};
  for (const f of ['stick', 'brick', 'zip']) for (const mv of Object.keys(E)) {
    const A = atk[mv].autocancel, e = E[mv];
    const r = { early: acLandAt(f, mv, e), afterEarly: acLandAt(f, mv, e + 1), beforeLate: acLandAt(f, mv, A - 1), late: acLandAt(f, mv, A) };
    const lag = r.afterEarly;
    const ok = r.early === 4 && typeof lag === 'number' && lag > 4 && r.beforeLate === lag && r.late === 4;
    if (f === 'stick') rows[mv] = r;
    if (!ok) bad.push(`${f}/${mv} ${JSON.stringify(r)}`);
  }
  check('M1-ATK-04: every aerial (nair / fair / bair / uair / dair, Stick / Brick / Zip) landing with attackFrame <= AC_EARLY (2 / 2 / 2 / 3 for dair) or >= attacks[m].autocancel gets the 4-frame landing; landing in between gets the aerial landing lag; AC_EARLY = { nair: 2, fair: 2, bair: 2, uair: 2, dair: 3 }',
    bad.length === 0 && !!acT && Object.keys(E).every(k => acT[k] === E[k]), JSON.stringify({ AC_EARLY: acT || null, stick: rows, bad: bad.slice(0, 4) }));
  const hv = {}, hbad = [];
  for (const mv of Object.keys(E)) {
    const A = atk[mv].autocancel;
    const r = { early: acLandAt('stick', mv, E[mv], true), before: acLandAt('stick', mv, A + 6, true), late: acLandAt('stick', mv, A + 7, true) };
    hv[mv] = r; if (!(r.early === 4 && typeof r.before === 'number' && r.before > 4 && r.late === 4)) hbad.push(mv);
  }
  check('M1-ATK-04: heavy aerials (startup +3, recovery +4): the late window starts at autocancel + 7 (landing at autocancel + 6 = heavy landing lag, at + 7 = 4 frames); the early window is unchanged',
    hbad.length === 0, JSON.stringify(hv));
  const dsp = acLandAt('brick', 'dspecial', 15);
  check('M1-ATK-04 guard: specials keep their landing lag (Brick dspecial landing on frame 15, past its own autocancel 14, still lands with 16 frames)', dsp === 16, JSON.stringify(dsp));
}

// ---------- 168. ROADMAP M1-ATK-03: JC up-smash and JC grab (spec run eaef2d9) ----------
// Melee: during jumpsquat, up + A or C-stick up = up smash and Z = grab, on the ground (the jump never happens).
// Measured at eaef2d9: JC grab works; jump (I) then W + J out of a run = dashatk (Stick / Zip) or jab (Brick, W released), C-stick up = a plain jump.
{
  const jc = (f, routeKeys, run, hold = 1) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', stage: 'fd' } }); ground(g); const a = p(g, 0);
    if (run) { g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); g.keys.KeyD = true; steps(g, 25); }
    g.keys.KeyI = true; g.update(); g.keys.KeyI = false; const js = a.jumpsquat;
    for (const k of routeKeys) g.keys[k] = true;
    let atk = null, act = null, air = false;
    for (let i = 0; i < 14 && !atk && !act; i++) { if (i === hold) { for (const k of routeKeys) g.keys[k] = false; g.keys.KeyD = false; } g.update();
      if (!a.onGround) air = true; atk = a.attackType; act = a.action && a.action.type; }
    g.keys.KeyD = false; return { js, atk, act, air };
  };
  const U = {}, C = {}, G = {}, D = {}, ub = [], cb = [], gb = [];
  for (const f of ['stick', 'brick', 'zip']) for (const run of [true, false]) { const k = f + (run ? '/run' : '/stand');
    U[k] = jc(f, ['KeyW', 'KeyJ'], run, 4); if (!(U[k].js > 0 && U[k].atk === 'usmash' && !U[k].air)) ub.push(k);
    C[k] = jc(f, ['Numpad8'], run); if (!(C[k].js > 0 && C[k].atk === 'usmash' && !C[k].air)) cb.push(k);
    G[k] = jc(f, ['KeyZ'], run); if (!(G[k].js > 0 && G[k].act === 'grab' && !G[k].air)) gb.push(k);
    D[k] = jc(f, ['Numpad2'], run); }
  check('M1-ATK-03: jump (I) then up + A (W + J) on the next update, during jumpsquat = up smash on the ground (never airborne), out of a run and standing, Stick / Brick / Zip',
    ub.length === 0, JSON.stringify({ bad: ub, stick: U['stick/run'], brick: U['brick/run'] }));
  check('M1-ATK-03: jump (I) then C-stick up (Numpad8) on the next update = up smash on the ground (never airborne), out of a run and standing, Stick / Brick / Zip',
    cb.length === 0, JSON.stringify({ bad: cb, stick: C['stick/run'] }));
  check('M1-ATK-03: jump (I) then Z on the next update = JC grab: action "grab" (not "dashgrab"), never airborne, out of a run and standing, Stick / Brick / Zip',
    gb.length === 0, JSON.stringify({ bad: gb, stick: G['stick/run'] }));
  const db = Object.keys(D).filter(k => D[k].atk === 'dsmash' || !D[k].air);
  check('M1-ATK-03 (guard): C-stick down during jumpsquat is not a ground smash (the jump still happens)', db.length === 0, JSON.stringify({ bad: db, stick: D['stick/run'] }));
}

// ---------- 169. ROADMAP M1-EDGE-18: respawn points (spec run eaef2d9) ----------
// Melee stages have 4 respawn points; two players respawning at once never share one. Ours at eaef2d9: respawn(p) puts
// p.id 0 at the main-stage centre - 70 and every other id at + 70, even when that spot is taken by a player still on
// its respawn platform. Spec: RESPAWN_POINTS = [-70, 70, -25, 25] (offsets from the main-stage centre, estimate), slot
// p.id % 4 first, else the next point (in order) with no other player in action 'respawn' within 40 units of it.
{
  const rs = (setup) => { const g = boot(); ground(g); const a = p(g, 0), b = p(g, 1), main = g.platforms()[0], cx = main.x + main.w / 2, R = g.opt('respawn');
    return setup(g, a, b, cx, R); };
  const occ = rs((g, a, b, cx, R) => { R(a); a.x = cx + 70; R(b); return { a: +(a.x - cx).toFixed(1), b: +(b.x - cx).toFixed(1), bAct: b.action && b.action.type }; });
  const pts = tryVal(() => rs(g => g.opt('RESPAWN_POINTS')));
  check('M1-EDGE-18: a player respawning while another player is on its respawn platform at that player\'s point lands at a different point (|dx| >= 40), in action "respawn"; RESPAWN_POINTS = [-70, 70, -25, 25]',
    Math.abs(occ.a - occ.b) >= 40 && occ.bAct === 'respawn' && JSON.stringify(pts) === '[-70,70,-25,25]', JSON.stringify({ occ, pts: pts || null }));
  const plain = rs((g, a, b, cx, R) => { R(a); R(b); return { a: +(a.x - cx).toFixed(1), b: +(b.x - cx).toFixed(1) }; });
  const living = rs((g, a, b, cx, R) => { a.x = cx + 70; g.update(); R(b); return { b: +(b.x - cx).toFixed(1), aAct: a.action && a.action.type }; });
  const sd = rs((g, a, b, cx) => { g.opt('suddenDeath')(); return { a: +(a.x - cx).toFixed(1), b: +(b.x - cx).toFixed(1) }; });
  check('M1-EDGE-18 (guard): normal respawns keep their spots (P1 centre - 70, P2 centre + 70, also in sudden death), and a living player standing on P2\'s spot does not move it (respawn platforms may overlap players)',
    plain.a === -70 && plain.b === 70 && living.b === 70 && sd.a === -70 && sd.b === 70, JSON.stringify({ plain, living, sd }));
}

// ---------- 170. ROADMAP M1-DEF-04a: only up + A / up + B / Z / C-stick up interrupt jumpsquat (spec run 7a2da15) ----------
// Melee (SmashWiki "Jump canceling"): jumpsquat can be interrupted by an up smash, an up special and a grab (JC options); any other A or B press
// during jumpsquat does nothing and the jump comes out. Measured at 7a2da15: jump (I) then a neutral A (J) on the next update gives a grounded
// jab (dash attack out of a run) and the jump never happens; jump then neutral B (K) gives a grounded neutral special. This turns every
// "jump, then A a frame early" into a ground attack. Kept: keyboard tap-jump (up key) then A = up-tilt (GDD keyboard design, section 5), JC up-B.
{
  const jq = (f, routeKeys, run) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', stage: 'fd' } }); ground(g); const a = p(g, 0);
    if (run) { g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); g.keys.KeyD = true; steps(g, 25); g.keys.KeyD = false; }
    g.keys.KeyI = true; g.update(); g.keys.KeyI = false; const js = a.jumpsquat;
    for (const k of routeKeys) g.keys[k] = true; g.update(); for (const k of routeKeys) g.keys[k] = false;
    let groundAtk = null, air = false, upB = null;
    for (let i = 0; i < 14; i++) { if (a.onGround && a.attackType && !groundAtk) groundAtk = a.attackType; if (!a.onGround) air = true; if (a.attackType === 'uspecial' && !upB) upB = a.attackType; g.update(); }
    for (const k in g.keys) g.keys[k] = false; return { js, groundAtk, air, upB };
  };
  const A = {}, B = {}, UB = {}, ab = [], bb = [], ubb = [];
  for (const f of ['stick', 'brick', 'zip']) for (const run of [true, false]) { const k = f + (run ? '/run' : '/stand');
    A[k] = jq(f, ['KeyJ'], run); if (!(A[k].js > 0 && A[k].air && !A[k].groundAtk)) ab.push(k);
    B[k] = jq(f, ['KeyK'], run); if (!(B[k].js > 0 && B[k].air && !B[k].groundAtk)) bb.push(k);
    UB[k] = jq(f, ['KeyW', 'KeyK'], run); if (!(UB[k].js > 0 && UB[k].upB)) ubb.push(k); }
  check('M1-DEF-04a: jump (I) then a neutral A (J) on the next update, during jumpsquat: the jump comes out (airborne) and no grounded attack starts, out of a run and standing, Stick / Brick / Zip',
    ab.length === 0, JSON.stringify({ bad: ab, stick: A['stick/run'], brick: A['brick/stand'] }));
  check('M1-DEF-04a: jump (I) then a neutral B (K) on the next update, during jumpsquat: the jump comes out and no grounded special starts, out of a run and standing, Stick / Brick / Zip',
    bb.length === 0, JSON.stringify({ bad: bb, stick: B['stick/stand'] }));
  check('M1-DEF-04a (guard): jump (I) then up + B (W + K) during jumpsquat = up special (JC up-B), out of a run and standing, Stick / Brick / Zip',
    ubb.length === 0, JSON.stringify({ bad: ubb, stick: UB['stick/run'] }));
}

// ---------- 171. Review 3f4c89c finding R3F4-1: a jump pressed on the one airborne frame of a run turnaround that slid off the edge starts no jumpsquat in the air ----------
// Found at spec run 3f4c89c: with the rejected M1-CPU-01b3 edit applied, RDAD-2 failed (jumpsquatAir, seed 23757 run 3 frame 2571): the CPU (Zip) slid off
// the FD edge in a `runturn`, pressed jump on its first airborne frame (offstage recovery), and actionInput's runturn line set `p.jumpsquat = 2` in the air
// (`if (a.type === 'runturn' && inp.jumpPressed) { ... p.jumpsquat = 2; return; }` has no `p.onGround`, unlike the shieldrelease / runbrake / slide lines).
// A human does the same with the keyboard (measured below at 3f4c89c). Melee: a jump in the air is a double jump; jumpsquat exists only on the ground.
{
  const R = {}, bad = [];
  for (const f of ['stick', 'brick', 'zip']) for (const key of ['KeyI', 'ArrowUp']) {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', stage: 'fd' } }); g.setCpu(false); ground(g);
    const m = g.platforms()[0], v = p(g, 0); p(g, 1).x = m.x + 40;
    Object.assign(v, { x: m.x + m.w - 2, y: m.y - 40, vx: 4, vy: 0, kbVx: 0, kbVy: 0, onGround: true, facing: 1 });
    g.startAction(v, 'runturn', { dir: -1 });
    let pressed = -1, jsAir = 0, j0 = v.jumps, dj = false;
    for (let i = 0; i < 20; i++) {
      if (pressed < 0 && !v.onGround) { pressed = i; g.keys[key] = true; }
      g.update(); if (pressed >= 0 && i === pressed + 1) g.keys[key] = false;
      if (!v.onGround && v.jumpsquat > 0) jsAir++;
      if (v.jumps < j0 && v.vy < 0) dj = true;
    }
    for (const k in g.keys) g.keys[k] = false;
    R[f + '/' + key] = { pressed, jsAir, dj }; if (pressed < 0 || jsAir > 0) bad.push(f + '/' + key);
  }
  check('R3F4-1: a jump (I or up key) pressed on the first airborne frame of a run turnaround that slid off the FD edge starts no jumpsquat in the air (0 airborne frames with jumpsquat > 0), Stick / Brick / Zip',
    bad.length === 0, JSON.stringify({ bad, stick: R['stick/KeyI'], zip: R['zip/ArrowUp'] }));
}

// ---------- 172. ROADMAP M1-CPU-01b2b (M1-CPU-01 part 2b): the CPU drops through a soft platform to reach a target below it (spec run 3f4c89c) ----------
// Found at spec run 3f4c89c: with the rejected M1-CPU-01b3 edit applied, "Item 1" (section 26b) failed at level 0 (36 attacks, 0 damage): the CPU stood on
// the Battlefield top platform (118 above P1) for the whole 1800 frames, jabbing and f-tilting the air above an idle P1 standing below it. cpuThink's
// neutral branch has no way down: it never flicks the stick down on a soft platform (dropFlick), and its jump dice need ad > 70. Today the test passes
// only because the random sequence keeps the CPU off that platform. Melee: a CPU drops through a platform to reach a target below.
// Verify run ece80cb: the drop is a 10%-per-update dice roll, so the 120-frame bound depended on how much randomness earlier sections consumed: the rejected
// M1-CPU-01b3 edit (correct, its TODOs pass) shifted the sequence and brick1 took 123 frames. Over 30 seeds with that edit 267/270 runs pass (worst 135).
// The section now runs on its own fixed seed (saved and restored, like RDAD-2) so unrelated items do not move it.
// Spec run 54f7f28: still seed-bound. The correct M4-DET-01a edit (rejected file 20261217-201750) moved the sequence again and brick1 took 123.
// Measured over 30 seeds x 9 cases: HEAD 3/270 runs over 120 (worst 177), with M4-DET-01a 5/270 (worst 189), never a CPU that stays up.
// Now 10 fixed seeds x 9 cases: at most 5 of the 90 runs may need more than 120 frames, none more than 300, and every run hits P1.
{
  const savedSeed = seed;
  const R = {}, bad = [], slow = [];
  for (let sd = 0; sd < 10; sd++) for (const f of ['stick', 'brick', 'zip']) for (const lvl of [0, 1, 2]) { seed = 12345 + sd * 977;
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: f, level: lvl, stage: 'battlefield' } }); g.setCpu(true); ground(g);
    const main = g.platforms()[0], soft = g.platforms().filter(q => q.soft).sort((x, y) => x.y - y.y)[0];
    const a = p(g, 0), c = p(g, 1);
    Object.assign(a, { x: soft.x + soft.w / 2 + 20, y: main.y - 40, vx: 0, vy: 0, onGround: true, action: null, attackFrame: 0, attackType: null, hp: 0 });
    Object.assign(c, { x: soft.x + soft.w / 2, y: soft.y - 40, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: true, onSoft: true, action: null, attackFrame: 0, attackType: null, pending: null, jumpsquat: 0 });
    let down = -1, hit = -1;
    for (let i = 0; i < 600; i++) { g.update(); a.x = soft.x + soft.w / 2 + 20; a.vx = 0;   // P1 idle (pinned under the platform)
      if (down < 0 && c.onGround && Math.abs(c.y + 40 - main.y) < 2) down = i; if (hit < 0 && a.hp > 0) hit = i; }
    if (sd === 0) R[f + lvl] = { down, hit }; if (down < 0 || down > 300 || hit < 0) bad.push(sd + f + lvl); else if (down > 120) slow.push(sd + f + lvl + ':' + down);
  }
  check('M1-CPU-01b2b: a CPU standing on the top Battlefield platform above an idle P1 (20 units to the side, 3 fighters x levels 0 / 1 / 2, 10 fixed seeds = 90 runs) is on the main stage within 120 frames in at least 85 runs and within 300 in all, and hits P1 within 600 in all',
    bad.length === 0 && slow.length <= 5, JSON.stringify({ bad, slow, R }));
  seed = savedSeed;
}

// ---------- 173. ROADMAP M1-ATK-02a: jab 1 -> jab 2 (spec run 6a14c3b) ----------
// Measured at 6a14c3b: a second neutral A (J) pressed 1-14 updates after the first never gives jab2 (Stick / Brick / Zip): the press block needs
// !attacking, controlPlayer's 12-06 batch `if (... 'jab' ... attackFrame >= 3 && <= 7) {}` is empty, and startAttack's batch rule (jab during jab
// frames 5-9 -> jab2) is reached by no caller. Melee: A, A = jab 1, jab 2. Window (estimate, GDD deviations): a neutral A press after jab 1's startup
// counts; jab 2 comes out on jab 1's first recovery frame (or at once if pressed later), until jab 1 ends.
{
  const jabRun = (f, gap, extra) => scenario({ fighters: [f, 'stick'], p: [{ x: 600, facing: 1 }, { x: 900 }], frames: 30,
    input: i => Object.assign({ KeyJ: i === 0 || i === gap }, extra ? extra(i) : {}), trace: g => g.players[0].attackType });
  const R = {}, bad = [];
  for (const f of ['stick', 'brick', 'zip']) {
    const start = {};
    for (const gap of [1, 2, 3, 4, 5, 6, 12]) { const tr = jabRun(f, gap).trace; start[gap] = tr.indexOf('jab2'); }
    R[f] = start;
    if (start[1] >= 0 || start[12] >= 0) bad.push(f + ':early/late');
    for (const gap of [2, 3, 4, 5, 6]) if (start[gap] < 0) bad.push(f + ':' + gap);
    if (!(start[2] >= 0 && start[2] === start[3] && start[3] === start[4] && start[4] >= 3)) bad.push(f + ':firstRecovery');
    if (!(start[5] === 5 && start[6] === 6)) bad.push(f + ':atOnce');
  }
  check('M1-ATK-02a: a second neutral A after jab 1\'s startup gives jab2 (300 units from P2, Stick / Brick / Zip): presses 2-4 updates after the first all start jab2 on the same update (jab 1\'s first recovery frame), presses 5 / 6 updates after start it at once; a press 1 update after (startup) or 12 after (jab over) gives no jab2',
    bad.length === 0, JSON.stringify({ bad, R }));
  // Connects: mash J (1-update taps every 3 updates) against P2 40 in front: jab 1 then jab 2 hit
  const R2 = {}, bad2 = [];
  for (const f of ['stick', 'brick', 'zip']) {
    let lastHp = 0; const hits = [];
    scenario({ fighters: [f, 'stick'], p: [{ x: 600, facing: 1 }, { x: 640, facing: -1 }], frames: 40, input: i => ({ KeyJ: i % 3 === 0 }),
      trace: g => { const v = g.players[1]; if (v.hp > lastHp + 0.01) { hits.push(g.players[0].attackType); lastHp = v.hp; } } });
    R2[f] = hits; if (hits[0] !== 'jab' || !hits.includes('jab2')) bad2.push(f);
  }
  check('M1-ATK-02a: mashing A (a 1-update tap every 3 updates) next to P2 lands jab then jab2 (Stick / Brick / Zip)', bad2.length === 0, JSON.stringify({ bad2, R2 }));
  // startAttack keeps its commit rule for jab too (the batch's jab -> jab2 rewrite inside startAttack is gone)
  const g = scenario({ p: [{ x: 600 }, { x: 900 }] }).g, a = p(g, 0);
  Object.assign(a, { attackType: 'jab', attackFrame: 6, heavy: false }); g.startAttack(a, 'jab');
  check('M1-ATK-02a: startAttack(p, \'jab\') on a player 6 frames into a jab changes nothing (commit rule; the chain lives in controlPlayer)', a.attackType === 'jab' && a.attackFrame === 6, a.attackType + '/' + a.attackFrame);
  // G5: jab2 has its own arm pose (the rear arm on its active frames differs from jab's)
  const armOn = (type, gap) => { const out = []; scenario({ p: [{ x: 600, facing: 1 }, { x: 900 }], frames: 20, input: i => ({ KeyJ: i === 0 || i === gap }),
    trace: g => { const q = g.players[0], A = g.attacks[q.attackType]; if (q.attackType === type && A && q.attackFrame > A.startup && q.attackFrame <= A.startup + A.active && q.arm) out.push(q.arm.fS); } }); return out; };
  const j1 = armOn('jab', 30), j2 = armOn('jab2', 4);
  check('M1-ATK-02a (G5): jab2 has an arm pose of its own: the rear arm on jab2\'s active frames is 20+ degrees from jab\'s', j1.length > 0 && j2.length > 0 && Math.abs(j2[j2.length - 1] - j1[j1.length - 1]) >= 20, JSON.stringify({ j1, j2 }));
  // Guard: forward + A during the jab is not a jab 2
  const fw = jabRun('stick', 4, i => ({ KeyD: i >= 3 })).trace;
  check('M1-ATK-02a (guard): forward held + A pressed during the jab gives no jab2', !fw.includes('jab2'), [...new Set(fw)].join(','));
}

// ---------- 174. ROADMAP M1-DEF-06a: getup roll out of a missed-tech knockdown (spec run 6a14c3b) ----------
// Measured at 6a14c3b: actionInput's knockdown branch starts the same in-place 'getup' for every input (A, B, jump, shield, up, a side flick) and a held
// side direction does nothing. Melee: from the lying state, left / right = getup roll that way (intangible), up / jump / shield / A-less = stand up.
// Estimate (GDD deviations): the roll reuses the tech roll action ('techroll', 30 frames, intangible 0-22, ~77 units).
{
  const kd = (f, keys, joy) => {   // keys: held keys, or i => keys for update i
    const g = scenario({ fighters: [f, 'stick'], p: [{ x: 640 }, { x: 1000 }] }).g, a = p(g, 0), x0 = a.x;
    g.startAction(a, 'knockdown'); if (joy) g.setJoy(joy, 0);
    let first = null, inv = null, dx = 0;
    for (let i = 0; i < 200; i++) { Object.assign(g.keys, typeof keys === 'function' ? keys(i) : keys); g.update(); const t = a.action && a.action.type;   // 200: M1-DEF-06c makes a no-input knockdown last 180
      if (t && t !== 'knockdown' && !first) { first = t + (a.action.dir ? ':' + a.action.dir : ''); inv = g.isIntangible(a); }
      if (t === 'techroll' || (t === 'getup' && first === 'getup')) dx = Math.round(a.x - x0); }   // movement during the roll / getup only (not the walk after it)
    if (joy) g.setJoy(0, 0); for (const k in g.keys) g.keys[k] = false;
    return { first, inv, dx };
  };
  const R = {}, bad = [];
  for (const f of ['stick', 'brick', 'zip']) {
    const r = kd(f, { KeyD: true }), l = kd(f, { KeyA: true });
    R[f] = { r, l };
    if (r.first !== 'techroll:1' || !r.inv || r.dx < 40) bad.push(f + 'R');
    if (l.first !== 'techroll:-1' || !l.inv || l.dx > -40) bad.push(f + 'L');
  }
  check('M1-DEF-06a: holding right / left (keyboard) through a knockdown gives a getup roll that way (action techroll, dir +-1, intangible on its first frame, 40+ units), Stick / Brick / Zip', bad.length === 0, JSON.stringify({ bad, R }));
  const tj = kd('stick', {}, 1);
  check('M1-DEF-06a: the touch / analog stick held right (joystick x 1) also rolls right out of knockdown', tj.first === 'techroll:1' && tj.dx >= 40, JSON.stringify(tj));
  const none = kd('stick', {}), up = kd('stick', { KeyW: true }), jab = kd('stick', i => ({ KeyL: i === 14 }));   // shield (A became the getup attack in M1-DEF-06b)
  check('M1-DEF-06a (guard): no input = getup after the knockdown, up held = getup, shield pressed 14 frames in = getup (all within 10 units of the spot)',
    none.first === 'getup' && up.first === 'getup' && jab.first === 'getup' && Math.abs(none.dx) < 10 && Math.abs(up.dx) < 10 && Math.abs(jab.dx) < 10, JSON.stringify({ none, up, jab }));
}

// ---------- 175. ROADMAP M1-ATK-02b: Brick's jab 3 finisher (spec run 523e338) ----------
// Measured at 523e338: after jab 2 nothing chains (A, A, A = jab, jab2, then a new jab); attacks.jab3 does not exist.
// ROADMAP Appendix F2 (Brick): jab1 / jab2 / jab3, jab3 startup 6, active 3, total 34, 9 dmg, 20 / 80, angle 40; Brick has no rapid jab.
// Window (estimate, same rule as M1-ATK-02a): a neutral A from jab 2's last startup frame on; jab 3 comes out on jab 2's first recovery frame.
{
  const jr = (f, presses, extra) => scenario({ fighters: [f, 'stick'], p: [{ x: 600, facing: 1 }, { x: 900 }], frames: 40,
    input: i => Object.assign({ KeyJ: presses.includes(i) }, extra ? extra(i) : {}), trace: g => g.players[0].attackType }).trace;
  const s2 = jr('brick', [0, 4]).indexOf('jab2');
  const at = k => jr('brick', [0, 4, s2 + k]).indexOf('jab3');
  const W = { s2, k1: at(1), k2: at(2), k4: at(4), k7: at(7), k13: at(13) };
  const okWin = s2 > 0 && W.k1 < 0 && W.k13 < 0 && W.k2 > 0 && W.k2 === W.k4 && W.k2 === s2 + 5 && W.k7 === s2 + 7;
  check('M1-ATK-02b: Brick: a third neutral A pressed 2-4 updates after jab2 starts gives jab3 on jab2\'s first recovery frame (jab2 start + 5), 7 after gives it at once; 1 after (jab2 startup) or 13 after (jab2 over) gives none',
    okWin, JSON.stringify(W));
  const mash = f => [...new Set(jr(f, [0, 3, 6, 9, 12, 15, 18, 21]).filter(Boolean))];
  const M = { stick: mash('stick'), brick: mash('brick'), zip: mash('zip') };
  check('M1-ATK-02b: mashing A (a tap every 3 updates) gives jab, jab2, jab3 in that order for Brick; Stick and Zip never reach jab3',
    M.brick.join() === 'jab,jab2,jab3' && !M.stick.includes('jab3') && !M.zip.includes('jab3'), JSON.stringify(M));
  // executed data: startup 6, active 3, total 34; Brick's 9 damage (8 x power 1.12), launched up and away (angle 40)
  const g = scenario({ fighters: ['brick', 'stick'], p: [{ x: 600, facing: 1 }, { x: 900 }] }).g, a = p(g, 0), v = p(g, 1), hb = g.opt('activeHitboxes');
  const A = g.attacks.jab3 || {}; let first = 0, last = 0, total = 0, dmg = 0, vx = 0, vy = 0;
  if (g.attacks.jab3) {
    Object.assign(v, { x: a.x + 45, y: a.y, hp: 0, facing: -1 }); g.startAttack(a, 'jab3');
    for (let f = 1; f <= 80; f++) { const af = a.attackFrame; if (hb(a).length) { if (!first) first = af; last = af; } if (!af) break; total = Math.max(total, af); g.update(); if (v.hp > 0 && !dmg) { dmg = v.hp; } if (v.kbVx || v.kbVy) { vx = vx || v.kbVx; vy = vy || v.kbVy; } }
  }
  check('M1-ATK-02b: attacks.jab3 = startup 6, active 3, total 34 (frames 7-9 active), angle 40; Brick\'s jab3 deals 9 to a Stick 45 in front and sends it right and up',
    A.startup === 6 && A.active === 3 && A.startup + A.active + A.recovery === 34 && A.angle === 40 && first === 7 && last === 9 && total === 34 && Math.round(dmg) === 9 && vx > 0 && vy < 0,
    JSON.stringify({ A: { st: A.startup, act: A.active, rec: A.recovery, ang: A.angle }, first, last, total, dmg, vx, vy }));
  check('M1-ATK-02b (guard): Brick with two presses (0, 4) gives jab then jab2 and no jab3', (() => { const t = jr('brick', [0, 4]); return t.includes('jab2') && !t.includes('jab3'); })(), [...new Set(jr('brick', [0, 4]))].join(','));
}

// ---------- 176. ROADMAP M1-ATK-02c: rapid jab for Stick and Zip (spec run 523e338) ----------
// Measured at 523e338: holding A after jab 2 does nothing (jab2 ends, the held A starts no move); attacks.rapidjab does not exist.
// ROADMAP Appendix F1 / F3: Stick rapid jab startup 3, a hit every 3 frames, 1 dmg each, 5 / 30, angle 361; Zip a hit every 2 frames, 5 / 25.
// Spec: A held (or pressed) from jab 2's last startup frame -> 'rapidjab' on jab 2's first recovery frame; while A is held it loops (one active frame
// every `cycle` attack frames, each loop may hit again); after release it ends through its 6 recovery frames. Brick has no rapid jab (jab 3 instead).
{
  const hbOf = g => g.opt('activeHitboxes');
  // A at 0, then A from 4 held until update `rel` (exclusive); P2 300 away (no hits, no hitlag). Returns per-update [type, active?].
  const hold = (f, rel, frames = 60) => { const out = []; scenario({ fighters: [f, 'stick'], p: [{ x: 600, facing: 1 }, { x: 900 }], frames,
    input: i => ({ KeyJ: i === 0 || (i >= 4 && i < rel) }), trace: g => { const a = g.players[0]; out.push([a.attackType, hbOf(g)(a).length > 0 ? 1 : 0]); } }); return out; };
  const R = {}, bad = [];
  for (const [f, cyc] of [['stick', 3], ['zip', 2]]) {
    const tr = hold(f, 40), rs = tr.findIndex(x => x[0] === 'rapidjab');
    const act = tr.map((x, i) => (x[0] === 'rapidjab' && x[1] ? i : -1)).filter(i => i >= 0 && i < 40);
    const gaps = act.slice(1).map((x, i) => x - act[i]);
    const end = tr.findIndex((x, i) => i >= 40 && x[0] !== 'rapidjab');
    R[f] = { rs, act: act.length, gaps: [...new Set(gaps)], end };
    if (rs < 0 || act.length < 5 || gaps.some(d => d !== cyc)) bad.push(f + ':loop');
    if (!(end >= 41 && end <= 40 + cyc + 7)) bad.push(f + ':end');
  }
  check('M1-ATK-02c: Stick / Zip: A, then A held -> rapidjab after jab2; while held it is active once every 3 (Stick) / 2 (Zip) frames (5+ active frames), and it ends within cycle + 7 updates of the release',
    bad.length === 0, JSON.stringify({ bad, R }));
  // connects: P2 pinned 35 in front takes repeated 1% hits while A is held
  const conn = {};
  for (const f of ['stick', 'zip']) {
    let last = 0; const hits = [];
    scenario({ fighters: [f, 'stick'], p: [{ x: 600, facing: 1 }, { x: 635, facing: -1, hp: 0 }], frames: 60, input: i => ({ KeyJ: i === 0 || i >= 8 }),   // jab 1 hits on update 3 and its hitstop lasts to 7: a press inside hitlag is dropped (controlPlayer), so the jab 2 press comes at 8 (spec run ec8cd9a fix)
      trace: g => { const a = g.players[0], v = g.players[1]; if (v.hp > last + 0.01) { hits.push([a.attackType, Math.round((v.hp - last) * 10) / 10]); last = v.hp; }
        Object.assign(v, { x: a.x + 35, y: a.y, vx: 0, vy: 0, kbVx: 0, kbVy: 0, shielding: false, attackFrame: 0 }); } });
    conn[f] = hits;
  }
  const rapidHits = f => conn[f].filter(h => h[0] === 'rapidjab');
  check('M1-ATK-02c: holding A next to a pinned Stick lands 4+ rapid jab hits of about 1% each (0.5-1.5 after staling; Stick / Zip)',
    ['stick', 'zip'].every(f => rapidHits(f).length >= 4 && rapidHits(f).every(h => h[1] >= 0.5 && h[1] <= 1.5)), JSON.stringify(conn));
  const bt = hold('brick', 40).map(x => x[0]);
  check('M1-ATK-02c (guard): Brick holding A after jab 2 never starts rapidjab', !bt.includes('rapidjab'), [...new Set(bt)].join(','));
  const tap = hold('stick', 5).map(x => x[0]);   // A at 0 and a 1-update tap at 4: jab, jab2, no rapid
  check('M1-ATK-02c (guard): Stick tapping A twice (0 and 4, released) gives jab and jab2 but no rapidjab', tap.includes('jab2') && !tap.includes('rapidjab'), [...new Set(tap)].join(','));
}

// ---------- 177. ROADMAP M1-DEF-06b: getup attack out of a missed-tech knockdown (spec run 523e338) ----------
// Measured at 523e338: A or B from knockdown starts the same in-place 'getup' as jump / shield / up; nothing hits. Melee: A / B while lying = getup
// attack, intangible through its start, hits both sides. Estimate (GDD deviations, no per-character getup-attack table found): 'getupattack'
// dur 49, intangible 1-23, hit window frames 18-25, 6 dmg, BKB 80, KBG 50, angle 361, one hit per opponent, reaching 60 units to either side.
{
  const gu = (f, key, side) => {   // side: P2 at +45 / -45 of P1 (0 = far away)
    const g = scenario({ fighters: [f, 'stick'], p: [{ x: 640, facing: 1 }, { x: side ? 640 + 45 * side : 1100, facing: -1 }] }).g, a = p(g, 0), v = p(g, 1);
    v.hp = 0; g.startAction(a, 'knockdown');
    let first = null, inv = null, hitT = -1, n = 0, last = 0, dir = 0, dur = 0;
    for (let i = 0; i < 80; i++) { g.keys[key] = i === 12; g.update(); const t = a.action && a.action.type;
      if (t && t !== 'knockdown' && !first) { first = t; inv = g.isIntangible(a); }
      if (t === 'getupattack') dur = a.action.t;
      if (v.hp > last + 0.01) { n++; last = v.hp; if (hitT < 0) { hitT = a.action ? a.action.t : -2; dir = Math.sign(v.kbVx || v.vx); } }
      if (side) { v.x = a.x + 45 * side; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; } }
    for (const k in g.keys) g.keys[k] = false;
    return { first, inv, hitT, n, dmg: Math.round(last * 10) / 10, dir, dur };
  };
  const R = {}, bad = [];
  for (const f of ['stick', 'brick', 'zip']) {
    const r = gu(f, 'KeyJ', 1), l = gu(f, 'KeyJ', -1), b = gu(f, 'KeyK', 1);
    R[f] = { r, l, b };
    for (const [k, x, s] of [['R', r, 1], ['L', l, -1], ['B', b, 1]]) if (x.first !== 'getupattack' || !x.inv || x.n !== 1 || x.dmg < 5 || x.hitT < 18 || x.hitT > 25 || x.dir !== s) bad.push(f + k);
  }
  check('M1-DEF-06b: A or B pressed in a knockdown starts getupattack (intangible on its first frame) that hits a Stick 45 units to the right OR left exactly once, 5+ dmg, on action frames 18-25, sending it away (Stick / Brick / Zip)',
    bad.length === 0, JSON.stringify({ bad, R }));
  const far = gu('stick', 'KeyJ', 0), sh = gu('stick', 'KeyL', 1);
  check('M1-DEF-06b: the getup attack lasts 49 frames (last action.t seen = dur - 1 = 48, as for every action); shield pressed in a knockdown is still a plain getup that hits nothing',
    far.first === 'getupattack' && far.dur === 48 && sh.first === 'getup' && sh.n === 0, JSON.stringify({ far, sh }));
}

// ---------- 178. ROADMAP M1-MOV-02: run brake and run turnaround length per fighter (spec run 523e338) ----------
// Measured at 523e338: 'runbrake' lasts 18 frames and 'runturn' RUNTURN_FRAMES 20 for every fighter; out of run brake only jump acts (shield and grab
// do nothing until it ends). Melee per-character RunBrake / TurnRun lengths: not found (owner decision 27): estimate by traction / weight, logged in
// GDD deviations: run brake Stick 18 / Brick 22 / Zip 15, run turnaround Stick 20 / Brick 24 / Zip 18. Shield and grab out of run brake (ROADMAP spec).
{
  const runTo = g => { g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); g.keys.KeyD = true; steps(g, 25); };
  const len = (f, type) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); const q = p(g, 0), pl = g.platforms()[0];
    q.x = pl.x + 150; runTo(g); g.keys.KeyD = false; if (type === 'runturn') g.keys.KeyA = true;
    let n = 0, seen = false; for (let i = 0; i < 60; i++) { g.update(); const t = q.action && q.action.type; if (t === type) { n++; seen = true; } else if (seen) break; }
    for (const k in g.keys) g.keys[k] = false; return n;
  };
  const L = {};
  for (const f of ['stick', 'brick', 'zip']) L[f] = { brake: len(f, 'runbrake'), turn: len(f, 'runturn') };
  const near = (x, y) => Math.abs(x - y) <= 1;
  // counted = updates that END in the action after the release update = dur - 1 (measured 17 / 19 for every fighter at 523e338 with dur 18 / 20)
  check('M1-MOV-02: run brake dur Stick 18 / Brick 22 / Zip 15 and run turnaround dur Stick 20 / Brick 24 / Zip 18 (counted as dur - 1 updates in the action, +-1; estimate, GDD deviations)',
    near(L.stick.brake, 17) && near(L.brick.brake, 21) && near(L.zip.brake, 14) && near(L.stick.turn, 19) && near(L.brick.turn, 23) && near(L.zip.turn, 17) && L.brick.brake > L.stick.brake && L.stick.brake > L.zip.brake && L.brick.turn > L.stick.turn && L.stick.turn > L.zip.turn, JSON.stringify(L));
  const outOf = (f, key, k) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); const q = p(g, 0), pl = g.platforms()[0];
    q.x = pl.x + 150; runTo(g); g.keys.KeyD = false; steps(g, k); const before = q.action && q.action.type;
    g.keys[key] = true; g.update(); const r1 = { act: q.action ? q.action.type : null, sh: q.shielding }; g.update(); const r2 = { act: q.action ? q.action.type : null, sh: q.shielding };
    for (const x in g.keys) g.keys[x] = false; return { before, r1, r2 };
  };
  const S = {}, bad = [];
  for (const f of ['stick', 'brick', 'zip']) {
    const sh = outOf(f, 'KeyL', 3), gr = outOf(f, 'KeyZ', 3);
    S[f] = { sh, gr };
    if (sh.before !== 'runbrake' || sh.r1.act === 'runbrake' || !(sh.r1.sh || sh.r2.sh)) bad.push(f + ':shield');
    if (gr.before !== 'runbrake' || gr.r1.act !== 'grab') bad.push(f + ':grab');
  }
  check('M1-MOV-02: shield (L) pressed on run-brake frame 4 ends the brake and the player shields within 2 updates; Z there starts a standing grab on the same update (Stick / Brick / Zip)',
    bad.length === 0, JSON.stringify({ bad, S }));
}

// ---------- 179. ROADMAP M1-DEF-06c: lying time and the CPU's knockdown choice (spec run ec8cd9a) ----------
// Measured at ec8cd9a: ACTIONS.knockdown dur 30, so a player who gives no input stands up after 29 updates in the knockdown; the CPU gives no input
// in a knockdown (cpuThink's action branch handles only 'hold' and 'grabbed'), so it always takes the in-place getup at 30. Melee: a player may lie
// until it acts. Lying limit not found (owner decision 27): estimate 180 frames (ROADMAP M1-DEF-06 "up to 180 [verify]"), GDD deviations.
{
  const lie = (f, key, at) => {   // human P1 in a knockdown; `key` pressed on update `at` (none: no input). Returns updates spent in it and what follows.
    const g = scenario({ fighters: [f, 'stick'], p: [{ x: 640 }, { x: 1100 }] }).g, a = p(g, 0); g.startAction(a, 'knockdown');
    let n = 0, next = null;
    for (let i = 0; i < 260 && !next; i++) { if (key) g.keys[key] = i === at; g.update(); const t = a.action && a.action.type; if (t === 'knockdown') n++; else next = t || 'none'; }
    for (const k in g.keys) g.keys[k] = false; return { n, next };
  };
  const L = {}, bad = [];
  for (const f of ['stick', 'brick', 'zip']) { L[f] = lie(f); if (Math.abs(L[f].n - 179) > 1 || L[f].next !== 'getup') bad.push(f); }
  const late = lie('stick', 'KeyJ', 150);
  check('M1-DEF-06c: with no input a knockdown lasts ACTIONS.knockdown dur 180 (179 +-1 updates in it, as every action counts dur - 1), then the in-place getup (Stick / Brick / Zip); A pressed on update 150 of the lying still gives getupattack',
    bad.length === 0 && late.next === 'getupattack' && late.n >= 149 && late.n <= 151, JSON.stringify({ bad, L, late }));
  // CPU: 200 knockdowns of the CPU (P2), P1 far away; record the first action after the knockdown, its dir and the update it left.
  const g = scenario({ fighters: ['stick', 'stick'], cpu: true, stage: 'fd' }).g, c = p(g, 1), h = p(g, 0), pl = g.platforms()[0];
  const R = { getup: 0, rollL: 0, rollR: 0, getupattack: 0, other: 0, auto: 0, waits: [] };
  for (let trial = 0; trial < 200; trial++) {
    for (let i = 0; i < 150 && (c.action || !c.onGround || c.attackFrame || c.hitstun); i++) { h.x = pl.x + 40; g.update(); }   // let the previous choice finish
    h.x = pl.x + 40; c.x = pl.x + pl.w / 2; c.vx = c.kbVx = 0; c.pending = null; c.shielding = false; c.action = null;
    g.startAction(c, 'knockdown'); let n = 0, t = 'knockdown';
    for (let i = 0; i < 220; i++) { h.x = pl.x + 40; g.update(); t = c.action ? c.action.type : 'none'; if (t !== 'knockdown') break; n++; }
    if (t === 'getup') { if (n >= 175) R.auto++; else R.getup++; }
    else if (t === 'techroll') { if (c.action.dir < 0) R.rollL++; else R.rollR++; }
    else if (t === 'getupattack') R.getupattack++; else R.other++;
    R.waits.push(n);
  }
  const mean = R.waits.reduce((x, y) => x + y, 0) / R.waits.length, minW = Math.min(...R.waits); delete R.waits; R.mean = Math.round(mean); R.min = minW;
  check('M1-DEF-06c: in 200 CPU knockdowns the CPU acts by itself (at most 2 reach the 180-frame auto getup), never before lying update 10, mean wait 12-60 updates; it picks getup in place 15-40%, getup attack 15-40%, a roll each way 10%+ (rolls 35-65% together)',
    R.auto <= 2 && R.other === 0 && minW >= 9 && mean >= 12 && mean <= 60 && R.getup >= 30 && R.getup <= 80 && R.getupattack >= 30 && R.getupattack <= 80 && R.rollL >= 20 && R.rollR >= 20 && R.rollL + R.rollR >= 70 && R.rollL + R.rollR <= 130, JSON.stringify(R));
}

// ---------- 180. ROADMAP M1-MOV-05a: crouch entry (squat) and stand-up states (spec run ec8cd9a) ----------
// Measured at ec8cd9a: holding down sets p.crouching on the first update and p.state is 'crouch' at once; releasing it gives 'idle' at once.
// Melee: Squat (entry), SquatWait (held), SquatRv (stand up); crouch cancel works from the first squat frame. Frame counts not found
// (owner decision 27): estimate SQUAT_FRAMES 3, STANDUP_FRAMES 6 (GDD deviations). Crawl (ROADMAP M1-MOV-05 / M1-MOV-14) waits for the M2 crawl fighters.
{
  const seq = f => {   // hold down (S) 20 updates, then release 12; p.state after every update
    const g = scenario({ fighters: [f, 'stick'], p: [{ x: 640 }, { x: 1100 }] }).g, a = p(g, 0), out = [];
    for (let i = 0; i < 32; i++) { g.keys.KeyS = i < 20; g.update(); out.push(a.state); }
    g.keys.KeyS = false; return out;
  };
  const S = {}, bad = [];
  for (const f of ['stick', 'brick', 'zip']) {
    const s = seq(f); S[f] = s.join(',');
    const head = s.slice(0, 20), tail = s.slice(20);
    const nsq = head.filter(x => x === 'squat').length, nst = tail.filter(x => x === 'standup').length;
    if (head.slice(0, 3).join() !== 'squat,squat,squat' || head.slice(3).some(x => x !== 'crouch') || nsq !== 3) bad.push(f + ':squat');
    if (Math.abs(nst - 6) > 1 || tail[0] !== 'standup' || tail.slice(nst).some(x => x !== 'idle')) bad.push(f + ':standup');
  }
  check('M1-MOV-05a: holding down gives p.state squat on updates 1-3 then crouch; releasing gives standup for 6 (+-1) updates, then idle (Stick / Brick / Zip)', bad.length === 0, JSON.stringify({ bad, S }));
  // walking out of the crouch: down released and right held on the same update -> no standup state while moving
  const g = scenario({ fighters: ['stick', 'stick'], p: [{ x: 500 }, { x: 1100 }] }).g, a = p(g, 0), w = [];
  for (let i = 0; i < 30; i++) { g.keys.KeyS = i < 15; g.keys.KeyD = i >= 15; g.update(); if (i >= 15) w.push(a.state + (Math.abs(a.vx) > 0.5 ? '+' : '')); }
  for (const k in g.keys) g.keys[k] = false;
  const sq = (() => { const q = scenario({ fighters: ['stick', 'stick'], p: [{ x: 640 }, { x: 1100 }] }).g; q.keys.KeyS = true; q.update(); const r = { st: p(q, 0).state, t: p(q, 0).crouchT }; q.keys.KeyS = false; return r; })();
  check('M1-MOV-05a: p.crouchT = 1 on the first crouching update (squat); a player that walks out of a crouch is never in standup while moving (|vx| > 0.5)',
    sq.st === 'squat' && sq.t === 1 && !w.some(x => x === 'standup+') && w.some(x => x.endsWith('+')), JSON.stringify({ sq, w: w.join(',') }));
  // guard (passes at ec8cd9a, must stay): crouch cancel applies on a squat frame. Find the update the ftilt hits a standing P1, then press down 2 updates before it.
  const hitAt = downAt => { const q = boot(); ground(q); const at = p(q, 1), v = p(q, 0); at.x = v.x + 40; at.facing = -1; v.hp = 80; q.startAttack(at, 'ftilt');
    for (let i = 0; i < 14; i++) { at.x = v.x + 40; q.keys.ArrowDown = downAt >= 0 && i >= downAt; const h0 = v.hp; q.update(); if (v.hp > h0) { q.keys.ArrowDown = false; return { i, cc: !!v.lastCC, held: downAt >= 0 ? i - downAt + 1 : 0 }; } }
    q.keys.ArrowDown = false; return { i: -1 }; };
  const st = hitAt(-1), cc = st.i >= 2 ? hitAt(st.i - 2) : { i: -1 };
  check('M1-MOV-05a (guard): crouch cancel already applies when down has been held only 3 updates (a squat frame): ftilt on an 80% P1 sets lastCC', st.i >= 2 && cc.i === st.i && cc.cc && cc.held <= 3, JSON.stringify({ st, cc }));
}

// ---------- 181. ROADMAP M1-MOV-02b: up-smash out of run brake (spec run ec8cd9a) ----------
// Measured at ec8cd9a: in 'runbrake' only jump (M1-MOV-11a), shield and grab (M1-MOV-02) act; up + A or C-stick up does nothing until the brake ends.
// Melee: RunBrake is interruptible by up-smash (ROADMAP M1-MOV-02 spec: "can act with jump, shield, upsmash, grab").
{
  const runTo = g => { g.keys.KeyD = true; g.update(); g.keys.KeyD = false; g.update(); g.keys.KeyD = true; steps(g, 25); };
  const brake = (f, press) => {   // run right, release, 3 updates into the brake, then `press` (keys held for 1 update); tapJump off so W is not a jump
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, stage: 'fd', tapJump: false } }); g.setCpu(false); ground(g); const q = p(g, 0), pl = g.platforms()[0];
    q.x = pl.x + 150; runTo(g); g.keys.KeyD = false; steps(g, 3); const before = q.action && q.action.type;
    Object.assign(g.keys, press); g.update(); const r = { before, act: q.action ? q.action.type : null, atk: q.attackType };
    for (const k in g.keys) g.keys[k] = false; g.startMatch({ countdown: 0, settings: { tapJump: true } }); return r;
  };
  const R = {}, bad = [];
  for (const f of ['stick', 'brick', 'zip']) {
    const ua = brake(f, { KeyW: true, KeyJ: true }), cs = brake(f, { Numpad8: true });
    R[f] = { ua, cs };
    if (ua.before !== 'runbrake' || ua.act !== null || ua.atk !== 'usmash') bad.push(f + ':upA');
    if (cs.before !== 'runbrake' || cs.act !== null || cs.atk !== 'usmash') bad.push(f + ':cstick');
  }
  check('M1-MOV-02b: up + A (keyboard W + J, tap jump off) or C-stick up (Numpad8) pressed on run-brake frame 4 ends the brake and starts usmash on the same update (Stick / Brick / Zip)', bad.length === 0, JSON.stringify({ bad, R }));
  const plain = brake('stick', { KeyJ: true });
  check('M1-MOV-02b (guard): A alone (no up) on run-brake frame 4 starts no up-smash', plain.before === 'runbrake' && plain.atk !== 'usmash', JSON.stringify(plain));
}

// ---------- 182. ROADMAP M1-HIT-01: crouch cancel complete (spec run df5712c) ----------
// Measured at df5712c: the ROADMAP done-when already holds (M0-HIT-04 + M1-MOV-05a): `cc = victim.crouching && victim.onGround`, and
// p.crouching is exactly the squat / crouch states; held down = ASDI down keeps a CC'd kb < 80 hit grounded (applyASDI). Closed DONE.
{
  const R = {};
  for (const raw of [100, 130]) for (const down of [true, false]) {
    const g = boot(); ground(g); const v = p(g, 0), a = p(g, 1);
    a.x = v.x + 30; a.facing = -1; v.facing = 1;
    g.keys.KeyS = down; steps(g, 8);
    const st = v.state; g.opt('applyHit')(a, v, 1, raw, 45, 0);   // kbg 0: raw knockback = bkb
    const r = { st, kb: +v.lastKB.toFixed(2), cc: v.lastCC, tumble: v.tumble };
    steps(g, v.hitstop + 3); r.ground = v.onGround; g.keys.KeyS = false;
    R[raw + (down ? 'd' : 'n')] = r;
  }
  check('M1-HIT-01: crouching (down held) hit with raw kb 100 -> kb 66.67, no tumble, stays grounded; raw 130 -> 86.67, tumble', R['100d'].st === 'crouch' && Math.abs(R['100d'].kb - 66.67) < 0.01 && !R['100d'].tumble && R['100d'].ground && Math.abs(R['130d'].kb - 86.67) < 0.01 && R['130d'].tumble, JSON.stringify(R));
  check('M1-HIT-01: standing (no down) takes the full kb (100 / 130, tumble, no CC)', R['100n'].kb === 100 && !R['100n'].cc && R['100n'].tumble && R['130n'].kb === 130, JSON.stringify({ n100: R['100n'], n130: R['130n'] }));
}

// ---------- 183. ROADMAP M1-MOV-04: pivot (spec run df5712c) ----------
// Measured at df5712c: the "Basic pivot" branch in controlPlayer needs `inp.sideEdge === -dir`, which never happens (sideEdge has the
// sign of the stick, dir too), so p.pivotT stays 0: dash right, stick left 1 update, neutral, C-stick left = an fsmash that moves LEFT
// (Stick -5.4, Brick -4.4, Zip -6.3 units), i.e. a plain dash-back. Melee pivot: reverse the dash and return to neutral after 1 frame =
// stand facing the new way while the old dash momentum slides on.
{
  const piv = (f, flick = 1) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), b = p(g, 1), pl = g.platforms()[0]; a.x = pl.x + pl.w / 2 - 100; b.x = pl.x + 20;
    g.setJoy(1, 0); steps(g, 6); g.setJoy(-1, 0); steps(g, flick); g.setJoy(0, 0); g.update();
    const x0 = a.x, pv = a.pivotT; g.keys.Numpad4 = true; g.update(); g.keys.Numpad4 = false;
    let maxX = a.x, faceBad = 0, sawFs = false;
    for (let i = 0; i < 30; i++) { g.update(); maxX = Math.max(maxX, a.x); if (a.attackType === 'fsmash') { sawFs = true; if (a.facing !== -1) faceBad++; } }
    return { pv, fs: sawFs, faceBad, dx: +(maxX - x0).toFixed(1) };
  };
  const R = {}, bad = [];
  for (const f of ['stick', 'brick', 'zip']) { const r = piv(f); R[f] = r; if (!r.fs || r.faceBad || r.dx < 15) bad.push(f); }
  check('M1-MOV-04: pivot (dash right 6 updates, stick left 1 update, neutral 1 update, then C-stick left) = an fsmash facing left the whole move that slides >= 15 units RIGHT (Stick / Brick / Zip)', bad.length === 0, JSON.stringify({ bad, R }));
  const dashBack = (f) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0); g.setJoy(1, 0); steps(g, 6); g.setJoy(-1, 0); steps(g, 3); const r = { vx: +a.vx.toFixed(2), facing: a.facing, dash: a.s.dash }; g.setJoy(0, 0); return r; };
  const D = ['stick', 'brick', 'zip'].map(dashBack);
  check('M1-MOV-04 (guard): holding the reversed stick 3 updates is a normal dash-back (facing left, vx <= -0.7 x dash)', D.every(d => d.facing === -1 && d.vx <= -0.7 * d.dash), JSON.stringify(D));
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); const a = p(g, 0);
  steps(g, 5); g.setJoy(-1, 0); g.update(); g.setJoy(0, 0); g.update();
  check('M1-MOV-04 (guard): a 1-update smash turn from a standstill (no dash before it) is no pivot (pivotT stays 0)', !(a.pivotT > 0), JSON.stringify({ pivotT: a.pivotT, facing: a.facing }));
}

// ---------- 184. ROADMAP M1-MOV-07b: shield drop window (spec run df5712c) ----------
// Measured at df5712c: on a soft platform ANY analog down edge out of shield drops through (straight-down flick to (0, 1): dropped 29 units,
// no spot dodge), so a platform spot dodge is impossible. Melee: a fast, far down input from shield = spot dodge; the drop needs the stick in a
// narrow band ("three Y values", SmashWiki "Shield drop"; reached slowly or along the gate to the down-diagonal notch = axe method).
// Estimate (GDD deviations): band SHIELD_DROP_Y = [0.65, 0.75) on the analog stick; keyboard shield + down stays a drop (section 21).
{
  const sd = (seq, soft = true) => {
    const g = boot(); ground(g); const a = p(g, 0); const sp = g.platforms()[1];
    if (soft) { a.x = sp.x + sp.w / 2; a.y = sp.y - 40; a.vy = 0; steps(g, 10); }
    const y0 = a.y; g.keys.ShiftLeft = true; steps(g, 3); const sh = a.shielding; let act = null;
    for (const [x, y] of seq) { g.setJoy(x, y); g.update(); act = act || (a.action && a.action.type); }
    g.setJoy(0, 0); g.keys.ShiftLeft = false; steps(g, 6);
    return { sh, act, drop: a.y > y0 + 10 };
  };
  const flick = sd([[0, 1]]), slow = sd([[0, 0.5], [0, 0.7]]), notch = sd([[0.4, 0.55], [0.5, 0.7]]), hard = sd([[0, 1]], false);
  check('M1-MOV-07b: shield on a soft platform + stick flicked straight down to (0, 1) in one update = spot dodge, no drop', flick.sh && flick.act === 'spotdodge' && !flick.drop, JSON.stringify(flick));
  check('M1-MOV-07b (guard): shield on a soft platform + stick moved slowly into the band ((0, 0.5) then (0, 0.7)) or along the gate toward the down-diagonal notch ((0.4, 0.55) then (0.5, 0.7)) = shield drop, no spot dodge', slow.drop && slow.act !== 'spotdodge' && notch.drop && notch.act !== 'spotdodge', JSON.stringify({ slow, notch }));
  check('M1-MOV-07b (guard): on the main stage the straight-down flick is still a spot dodge', hard.act === 'spotdodge' && !hard.drop, JSON.stringify(hard));
}

// ---------- 185. ROADMAP M1-CPU-02: reaction time (spec run df5712c) ----------
// Measured at df5712c: cpuThink uses `view = delayed || t`, i.e. the LIVE target until reactFrames of history exist, and the shield-grab
// line also reads live `t.shielding`. CPU parked 120 from the human for only 5 updates, human fsmash: first CPU shield / dodge / attack at
// L1 on update 2-4 (reactFrames 40). Human raises shield 60 apart: first CPU grab on update 1-2 at L5 / L9 (reactFrames 22 / 12).
{
  const seedSave = seed; seed = 12345;   // fixed RNG stream: the dice outcomes do not depend on the tests before this one; restored at the end
  const run = (L, trials, gap, park, human) => {
    const out = [];
    for (let k = 0; k < trials; k++) {
      const g = boot(); g.settings.cpuLevel = L; g.setCpu(true); ground(g);
      const h = p(g, 0), c = p(g, 1), cx = h.x + gap;
      const pin = () => { c.x = cx; c.vx = 0; h.x = cx - gap; h.vx = 0; h.facing = 1; };
      for (let i = 0; i < park; i++) { pin(); c.shielding = false; c.attackFrame = 0; c.attackType = null; c.action = null; c.pending = null; if (c.cpu) c.cpu.shield = false; g.update(); }
      let first = 99;
      if (human === 'fsmash') {
        pin(); g.startAttack(h, 'fsmash');
        for (let f = 1; f <= 80 && first === 99; f++) { pin(); g.update();
          if (c.shielding || (c.action && /roll|spotdodge|grab/.test(c.action.type)) || c.attackFrame > 0 || c.pending) first = f; }
      } else {
        g.keys.ShiftLeft = true;
        for (let f = 1; f <= 80 && first === 99; f++) { pin(); c.attackFrame = 0; c.attackType = null; c.pending = null; c.shielding = false; if (c.cpu) c.cpu.shield = false;
          if (c.action && c.action.type !== 'grab') c.action = null; h.shieldHP = 60; g.update(); if (c.action && c.action.type === 'grab') first = f; }
        g.keys.ShiftLeft = false;
      }
      out.push(first);
    }
    return Math.min(...out);
  };
  const RF = { 1: 40, 5: 22, 9: 12 }, A = {}, B = {}, C = {};
  for (const L of [1, 5, 9]) { A[L] = run(L, 30, 120, 5, 'fsmash'); B[L] = run(L, 15, 60, 60, 'shield'); C[L] = run(L, 8, 120, 60, 'fsmash'); }
  check('M1-CPU-02: CPU only 5 updates old, human fsmash from 120 away: the earliest CPU shield / dodge / attack is >= reactFrames after the smash starts (L1 40, L5 22, L9 12; 30 trials)', [1, 5, 9].every(L => A[L] >= RF[L]), JSON.stringify({ earliest: A, RF }));
  check('M1-CPU-02: human raises shield 60 away (parked 60 updates): the earliest CPU grab is >= reactFrames after the shield went up (L1 / L5 / L9; 15 trials)', [1, 5, 9].every(L => B[L] >= RF[L]), JSON.stringify({ earliest: B, RF }));
  check('M1-CPU-02 (guard): parked 60 updates at 120 apart, human fsmash: earliest CPU response >= reactFrames (L1 / L5 / L9)', [1, 5, 9].every(L => C[L] >= RF[L]), JSON.stringify({ earliest: C, RF }));
  seed = seedSave;
}

// ---------- 186. ROADMAP M1-ATK-09: clank and rebound (spec run df5712c) ----------
// Measured at df5712c: no hitbox-vs-hitbox test; the lower player index steps first and wins every same-frame exchange (P1 jab vs P2 jab
// point-blank: P2 takes 5%, P1 0%; P1 jab vs P2 fsmash: P2 takes 5% and its fsmash is cancelled). Melee (SmashWiki "Rebound"): grounded hitboxes
// that overlap clank; damage difference <= 9 = both rebound, > 9 = only the weaker one; rebound = the stronger attack's hitlag, then
// ceil(0.559 x (own damage + 10)) frames. Aerials never clank; grab hitboxes win over hitboxes (no clank).
{
  const duel = (t0, t1, off, opts = {}) => {   // P1 (index 0) does t0, P2 (index 1) t1, 50 apart, facing each other; off > 0: P2 starts off updates before P1, off < 0: P1 starts first
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), b = p(g, 1); b.x = a.x + 50; a.facing = 1; b.facing = -1;
    const y0 = a.y, pinB = () => { if (opts.air) { b.y = y0 - 30; b.onGround = false; b.vy = 0; } };
    pinB(); const first = off >= 0 ? [b, t1, a, t0] : [a, t0, b, t1];   // the move with the longer startup starts first
    g.startAttack(first[0], first[1]); for (let i = 0; i < Math.abs(off); i++) { pinB(); g.update(); }
    pinB(); g.startAttack(first[2], first[3]);
    const seen = { a: null, b: null, aDur: null, bDur: null, aLag: null, bLag: null };
    for (let i = 0; i < 30; i++) { if (i < 14) pinB(); g.update();
      if (!seen.a && a.action && a.action.type === 'rebound') { seen.a = i; seen.aDur = a.action.dur; seen.aLag = a.hitstop; }
      if (!seen.b && b.action && b.action.type === 'rebound') { seen.b = i; seen.bDur = b.action.dur; seen.bLag = b.hitstop; } }
    return Object.assign(seen, { hpA: a.hp, hpB: b.hp });
  };
  const atk = boot().attacks, R = n => Math.ceil(0.559 * (n + 10)), lag = boot().opt('hitlagFrames');
  const jj = duel('jab', 'jab', 0);
  check('M1-ATK-09b: P1 jab vs P2 jab started the same update 50 apart: both rebound (dur ceil(0.559 x (5 + 10)) = 9, hitstop set to hitlagFrames(5), read after that update counted it down once), neither takes damage',
    jj.a !== null && jj.b !== null && jj.hpA === 0 && jj.hpB === 0 && jj.aDur === R(atk.jab.dmg) && jj.bDur === R(atk.jab.dmg) && jj.aLag === lag(atk.jab.dmg) - 1 && jj.bLag === lag(atk.jab.dmg) - 1, JSON.stringify(jj));
  const jf = duel('jab', 'fsmash', atk.fsmash.startup - atk.jab.startup);
  // verify run 618e0c4: P1's rebound starts in clankCheck and P2's fsmash hits P1 in the same update (pitfall b), which replaces the rebound
  // action before the test can read it; the clank is measured by its outcome (without it P1's jab hits first: P2 5%, fsmash cancelled, P1 0%).
  check('M1-ATK-09b: P1 jab (5%) vs P2 fsmash (18%) with first active frames on the same update: P2 never rebounds and takes 0%, P2\'s fsmash goes on and hits P1 for 18%',
    jf.b === null && jf.hpA === atk.fsmash.dmg && jf.hpB === 0, JSON.stringify(jf));
  const fa = duel('fsmash', 'nair', atk.nair.startup - atk.fsmash.startup, { air: true });
  check('M1-ATK-09b (guard): grounded P1 fsmash vs an airborne P2 nair (30 above, active frames overlapping): nobody rebounds', fa.a === null && fa.b === null, JSON.stringify(fa));
  const g = boot(); ground(g); const q = p(g, 0); const base = poseOf(g, q);
  g.startAction(q, 'rebound'); steps(g, 4); const rb = (q.action && q.action.type === 'rebound') ? poseOf(g, q) : null;
  const g2 = boot(); ground(g2); const q2 = p(g2, 0); g2.keys.KeyL = true; steps(g2, 12); const sh = poseOf(g2, q2);
  const differs = (P, Q) => P && Q && P.some((j, i) => Math.hypot(j[0] - Q[i][0], j[1] - Q[i][1]) > 3);
  check('M1-ATK-09a: the rebound action has its own pose (some joint > 3 units from the idle and the shield pose; G5)', differs(rb, base) && differs(rb, sh), JSON.stringify({ rebound: !!rb }));
}

// ---------- 187. ROADMAP M1-ATK-07: smash charge frame (spec run 14ea395) ----------
// Measured at 14ea395: a charged smash (A held past HEAVY_HOLD, released after c charge updates) starts at attackFrame 1, so its first hit
// comes exactly as long after the release as an uncharged flick smash after its release: the HEAVY_HOLD wait + the charge come on top of
// the full startup. Melee freezes the smash on its charge frame and plays only the rest of the startup after the release. Here the
// HEAVY_HOLD wait stands in for the startup before the charge frame, so a released charge continues from attackFrame = chargeFrame.
{
  const firstHit = (keys, holdA, type) => {   // returns updates from the release update (attack started) to the first damage
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), v = p(g, 1); a.facing = 1; v.hp = 0;
    const pin = () => { v.x = a.x + 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.shielding = false; v.action = null; v.attackFrame = 0; };
    keys.forEach(k => g.keys[k] = true); g.keys.KeyJ = true;
    for (let i = 0; i < holdA; i++) { pin(); g.update(); }
    g.keys.KeyJ = false; let start = -1, hit = -1;
    for (let i = 0; i < 40 && hit < 0; i++) { if (v.hp === 0) pin(); g.update(); if (i === 0) keys.forEach(k => g.keys[k] = false); if (start < 0 && a.attackType) start = i; if (v.hp > 0) hit = i; }
    return { type: a.attackType, start, hit, d: hit - start };
  };
  const atk = boot().attacks;
  const U = firstHit(['ArrowRight'], 3, 'fsmash'), C = firstHit([], 8 + 20, 'fsmash');
  const cf = atk.fsmash.chargeFrame;
  const cfOk = ['fsmash', 'usmash', 'dsmash'].every(k => Number.isInteger(atk[k].chargeFrame) && atk[k].chargeFrame >= 2 && atk[k].chargeFrame <= atk[k].startup);
  check('M1-ATK-07: fsmash / usmash / dsmash have an integer chargeFrame in [2, startup] (`attacks`)', cfOk, JSON.stringify(['fsmash', 'usmash', 'dsmash'].map(k => [k, atk[k].startup, atk[k].chargeFrame])));
  check('M1-ATK-07: fsmash charged 20 updates hits (chargeFrame - 1) updates sooner after the release than a flick fsmash tapped 3 updates after its release',
    U.type === 'fsmash' && C.type === 'fsmash' && cfOk && U.d > 0 && C.d === U.d - (cf - 1), JSON.stringify({ flick: U, charged: C, chargeFrame: cf }));
  const U2 = firstHit(['ArrowRight'], 3, 'fsmash');
  check('M1-ATK-07 (guard): an uncharged flick fsmash keeps its timing (first hit startup +- 1 updates after the release update)', U2.type === 'fsmash' && U2.d === U.d && U.d >= atk.fsmash.startup - 1 && U.d <= atk.fsmash.startup + 1, JSON.stringify({ U, startup: atk.fsmash.startup }));
}

// ---------- 188. ROADMAP M1-ATK-06: bthrow turns the thrower (spec run 14ea395) ----------
// Measured at 14ea395: after a bthrow the thrower still faces its original direction (the throw sends the victim behind it).
// ROADMAP M1-ATK-06: "bthrow turns the thrower after the throw" (estimate, GDD deviations: SmashWiki "Back throw" gives no general rule).
{
  const throwFace = kind => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), b = p(g, 1), pl = g.platforms()[0]; a.x = pl.x + pl.w / 2; a.facing = 1; b.x = a.x + 40; b.facing = -1;
    g.startAction(a, 'grab'); steps(g, 12);
    if (!(b.action && b.action.type === 'grabbed')) return { grabbed: false };
    g.startAction(a, 'throw', { kind }); const face = []; let kbVx = null;
    for (let t = 1; t <= 30; t++) { g.update(); face.push(a.facing); if (kbVx === null && (b.kbVx || b.kbVy)) kbVx = Math.round(b.kbVx * 10) / 10; }
    return { end: a.facing, during: face.slice(0, 20).every(f => f === 1), kbVx, action: a.action && a.action.type };
  };
  const B = throwFace('bthrow'), F = throwFace('fthrow');
  check('M1-ATK-06: a bthrow (thrower facing right) sends the victim left and the thrower faces left once the throw action ends (and right during frames 1-20)', B.end === -1 && B.during && B.kbVx < 0, JSON.stringify(B));
  check('M1-ATK-06 (guard): an fthrow leaves the thrower facing right', F.end === 1 && F.kbVx > 0, JSON.stringify(F));
}

// ---------- 189. ROADMAP M1-CPU-05: CPU DI by level (spec run 14ea395) ----------
// Measured at 14ea395: cpuThink's DI is `cpuLv().di` (true at level >= 7 only) with the stick toward (away from the target, -0.7), which is
// almost parallel to a 40-degree launch: fsmash at 100% on a level-9 / 10 CPU leaves at ~38 degrees (applyDI rotates by 18 x cross(launch, stick)).
// Spec: survival DI (stick perpendicular to the launch, toward the stage centre) with probability max(0, (level - 3) / 7); at level >= 8 a
// hit with lastKB < 100 gets combo DI instead (stick straight away along the launch's horizontal direction).
{
  const seedSave = seed; seed = 4242;
  const angleAfter = (L, pct) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(true); ground(g);
    const h = p(g, 0), c = p(g, 1), pl = g.platforms()[0]; h.x = pl.x + pl.w / 2; h.facing = 1; c.hp = pct; const y0 = h.y;
    const pin = () => { c.x = h.x + 40; c.y = y0; c.vx = 0; c.vy = 0; c.onGround = true; c.shielding = false; c.action = null; c.attackFrame = 0; c.attackType = null; c.pending = null; c.jumpsquat = 0; if (c.cpu) c.cpu.shield = false; };
    pin(); g.startAttack(h, 'fsmash'); let hit = false;
    for (let i = 0; i < 60; i++) { if (!hit) pin(); g.update(); if (!hit && c.hp > pct) hit = true; if (hit && c.hitstop === 0) break; }
    if (!hit) return null;
    return Math.round(Math.atan2(-c.kbVy, c.kbVx) * 1800 / Math.PI) / 10;
  };
  const base = boot().attacks.fsmash.angle, runs = (L, n, pct) => Array.from({ length: n }, () => angleAfter(L, pct));
  const A10 = runs(10, 10, 100), A1 = runs(1, 10, 100), A6 = runs(6, 40, 100), A10c = runs(10, 10, 20);
  const near = (x, y) => x !== null && Math.abs(x - y) <= 1;
  check(`M1-CPU-05: level 10 CPU hit by fsmash at 100% from the stage centre (launched right, KB >= 100): survival DI every time (launch ${base} + 18 = ${base + 18} deg +- 1; 10 trials)`, A10.every(x => near(x, base + 18)), JSON.stringify(A10));
  check(`M1-CPU-05 (guard): level 1 CPU: no DI (launch stays ${base} deg +- 1; 10 trials)`, A1.every(x => near(x, base)), JSON.stringify(A1));
  const f6 = A6.filter(x => near(x, base + 18)).length / A6.filter(x => x !== null).length;
  check('M1-CPU-05: level 6 CPU at 100%: survival DI in 25-65% of 40 hits (chance (6 - 3) / 7 = 0.43; fixed RNG stream), every other hit undeflected', f6 >= 0.25 && f6 <= 0.65 && A6.filter(x => x !== null).length >= 36 && A6.every(x => x === null || near(x, base + 18) || near(x, base)), JSON.stringify({ f6, A6 }));
  const comboA = Math.round((base - 18 * Math.sin(base * Math.PI / 180)) * 10) / 10;
  check(`M1-CPU-05: level 10 CPU hit by fsmash at 20% (KB 93 < 100): combo DI every time (stick straight away: ${base} - 18 x sin(${base}) = ${comboA} deg +- 1; 10 trials)`, A10c.every(x => near(x, comboA)), JSON.stringify(A10c));
  const koDI = L => {   // section 19's koPercent, but the victim is a level-L CPU from before the hit (so it DIs); recovers afterwards
    for (let pct = 60; pct <= 300; pct += 5) {
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 2, blood: false, stage: 'battlefield', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(false); steps(g, 30);
      const a = p(g, 0), v = p(g, 1), main = g.platforms()[0]; a.x = main.x + main.w / 2; a.facing = 1; v.hp = pct; g.setCpu(true); g.startAttack(a, 'fsmash'); let hit = false;
      for (let i = 0; i < 20; i++) { if (!hit) { v.x = a.x + 40; v.y = a.y; v.vx = 0; v.vy = 0; v.kbVx = 0; v.kbVy = 0; v.action = null; v.shielding = false; v.attackFrame = 0; v.attackType = null; v.pending = null; v.jumpsquat = 0; if (v.cpu) v.cpu.shield = false; } const h = v.hp; g.update(); if (v.hp > h) hit = true; }
      const s0 = v.stocks;
      for (let i = 0; i < 600 && v.stocks === s0; i++) { a.x = main.x + 60; a.y = main.y - 1; a.vx = 0; a.vy = 0; a.hp = 0; a.attackFrame = 0; a.action = null; g.update(); }
      if (v.stocks < s0) return pct;
    }
    return Infinity;
  };
  const ko0 = koPercent('fsmash'), ko10 = koDI(10);
  check('M1-CPU-05: fsmash from the centre KOs a level-10 CPU that DIs at >= 10 points more than the no-DI KO % of section 19 (ROADMAP done-when; measured with an emulated +18 deg survival DI: 145 vs 100)', ko10 >= ko0 + 10, JSON.stringify({ noDI: ko0, L10: ko10 }));
  seed = seedSave;
}

// ---------- 190. ROADMAP M1-GRAB-03: no regrab immunity (spec run 14ea395) ----------
// SmashWiki "Chain grab": regrab protection (70 frames) was introduced in Smash 4; Melee has none, so chain grabs work (owner decision 1:
// mechanics from later games are out). The draft proposals/rejected/*M1-GRAB-03-2.md (20-frame immunity) is rejected for that reason.
{
  const regrab = mode => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), b = p(g, 1), pl = g.platforms()[0]; a.x = pl.x + pl.w / 2; a.facing = 1; b.x = a.x + 40; b.facing = -1;
    g.startAction(a, 'grab'); steps(g, 12);
    if (!(b.action && b.action.type === 'grabbed')) return { first: false };
    if (mode === 'throw') { b.hp = 0; g.startAction(a, 'throw', { kind: 'dthrow' }); }
    else { a.grabInfo.timer = 1; }
    let free = -1;
    for (let t = 1; t <= 60 && free < 0; t++) { g.update(); if (!(b.action && b.action.type === 'grabbed') && !a.grabInfo && !(a.action && /throw|release/.test(a.action.type))) free = t; }
    a.action = null; a.attackFrame = 0; a.facing = Math.sign(b.x - a.x) || 1; const bx = b.x, by = b.y;
    g.startAction(a, 'grab'); let again = false;
    for (let t = 0; t < 12 && !again; t++) { b.x = a.x + 40 * a.facing; b.y = a.y; b.vx = 0; b.vy = 0; b.kbVx = 0; b.kbVy = 0; g.update(); again = !!(b.action && b.action.type === 'grabbed'); }
    return { free, again };
  };
  const T = regrab('throw'), R = regrab('release');
  check('M1-GRAB-03: no regrab immunity (Melee; SmashWiki "Chain grab": regrab protection began in Smash 4): a grab started the update the thrower is free after a dthrow grabs the victim again', T.again === true, JSON.stringify(T));
  check('M1-GRAB-03: no regrab immunity after a grab release: a grab started the update the grabber is free grabs the released victim again', R.again === true, JSON.stringify(R));
}

// ---------- 191. ROADMAP M1-MOV-11 (part b): per-row jump-cancel table (spec run 9c7ab8b) ----------
// The rows added by M1-MOV-02 / 04 / 05 (non-action states: squat, crouch, stand-up, tilt turn, initial dash, dash-back, pivot) measured at 9c7ab8b:
// a jump button press (KeyI) in each leaves the ground on the same update as a standing jump (Stick 4 / Brick 6 / Zip 3). Rows run / run brake /
// run turnaround / slide / shield / shield release: sections 114 and 162; landing lag and spot dodge: section 114. Rebound (M1-ATK-09) takes no
// jump (Melee: rebound is not interruptible). The draft proposals/rejected/*M1-MOV-11.md (jump lines for 'turn' / 'dash' actions) is rejected:
// those states are not actions and already jump. Precondition fields are read before the press so each row really is in its state.
{
  const jumpRow = (f, setup) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); const q = p(g, 0);
    const pre = setup(g, q); g.keys.KeyI = true; let air = -1;
    for (let i = 0; i < 20; i++) { g.update(); if (!q.onGround) { air = i; break; } }
    g.keys.KeyI = false; g.setJoy(0, 0); return { pre, air };
  };
  const rows = {
    stand: (g, q) => true,
    squat: (g, q) => { g.setJoy(0, 1); g.update(); return q.crouchT === 1; },
    crouch: (g, q) => { g.setJoy(0, 1); steps(g, 8); return q.crouchT === 8; },
    standup: (g, q) => { g.setJoy(0, 1); steps(g, 8); g.setJoy(0, 0); g.update(); return q.standT > 0; },
    tiltturn: (g, q) => { g.setJoy(-0.5, 0); g.update(); return q.turnT > 0 && q.facing === -1; },
    initialdash: (g, q) => { g.setJoy(1, 0); steps(g, 2); return q.dashT > 0 && !q.running; },
    dashback: (g, q) => { g.setJoy(1, 0); steps(g, 6); g.setJoy(-1, 0); g.update(); return q.facing === -1 && q.dashT > 0; },
    pivot: (g, q) => { g.setJoy(1, 0); steps(g, 6); g.setJoy(-1, 0); g.update(); g.setJoy(0, 0); g.update(); return q.pivotT > 0; },
  };
  const R = {}, bad = [];
  for (const f of ['stick', 'brick', 'zip']) {
    const r = R[f] = {};
    for (const k in rows) r[k] = jumpRow(f, rows[k]);
    for (const k in rows) if (!r[k].pre || r[k].air < 0 || r[k].air !== r.stand.air) bad.push(f + '.' + k);
  }
  check('M1-MOV-11b: a jump-button press in squat, crouch, stand-up, tilt turn, initial dash, dash-back and pivot leaves the ground on the same update as a standing jump (Stick 4 / Brick 6 / Zip 3), for Stick / Brick / Zip', bad.length === 0, JSON.stringify({ bad, R }));
  const rb = jumpRow('stick', (g, q) => { g.startAction(q, 'rebound', { dur: 9 }); g.update(); return q.action && q.action.type === 'rebound'; });
  const rbJump = (() => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g); const q = p(g, 0);
    g.startAction(q, 'rebound', { dur: 9 }); g.keys.KeyI = true; let js = -1; for (let i = 0; i < 8; i++) { g.update(); if (q.jumpsquat > 0 || !q.onGround) { js = i; break; } } g.keys.KeyI = false;
    return { js, act: q.action && q.action.type }; })();
  check('M1-MOV-11b: rebound takes no jump while it lasts (dur 9: no jumpsquat in the first 8 updates)', rb.pre && rbJump.js < 0, JSON.stringify({ rb, rbJump }));
}

// ---------- 192. ROADMAP M1-DEF-01a: light shield key, drain and size (spec run 9c7ab8b; VERIFIED c30ebe9 at spec run a1d5b66, TODO -> check) ----------
// Melee (SmashWiki "Shield", Melee section; ssbm_utils on_hit.rs): analog press s from 0.3 (lightest) to 1.0 (hard). Light fraction
// L = (1 - s) / 0.7 (0 = hard, 1 = lightest). Full press drains 0.28 / frame, the lightest 0.0167 / frame (factor 0.06). Size
// (HP x (1 - 0.5 x (s - 0.3) / 0.7) / 60) x 0.85 + 0.15: at full HP the lightest bubble is 1.74x the hard one; ours 16 + 26 x hpF x (1 + L)
// (42 -> 68 at full HP, 1.62x; estimate, GDD deviations). Keyboard: the shield keys = hard (s 1.0), Semicolon = lightest (s 0.3), 1P keymap only.
// Measured at 9c7ab8b: Semicolon does not shield (it is not a 1P key), there is no shieldLight / shieldRadius and the drain is 0.28 for every shield.
{
  const lightRun = (keys, n = 50) => { const g = boot(); ground(g); const v = p(g, 0); for (const k of keys) g.keys[k] = true; steps(g, 2);
    const s0 = v.shieldHP, sh = v.shielding; steps(g, n); const r = { sh, drain: +((s0 - v.shieldHP) / n).toFixed(4), press: v.input && v.input.shieldPress };
    const R = g.opt('shieldRadius'); r.radius = typeof R === 'function' ? (v.shieldHP = 60, +R(v).toFixed(2)) : null; return r; };
  const L = lightRun(['Semicolon']), H = lightRun(['KeyL']), B = lightRun(['KeyL', 'Semicolon']);
  check('M1-DEF-01a: holding Semicolon (1P) raises a light shield: shielding, input.shieldPress 0.3, drain 0.28 x 0.06 = 0.0168 / frame (+- 0.001)', L.sh === true && L.press === 0.3 && Math.abs(L.drain - 0.0168) < 0.001, JSON.stringify(L));
  check('M1-DEF-01a: shieldRadius(p) at 60 shield HP = 68 for the light shield (Semicolon) and 42 for the hard shield (KeyL), +- 0.01', L.radius !== null && Math.abs(L.radius - 68) < 0.01 && Math.abs(H.radius - 42) < 0.01, JSON.stringify({ L: L.radius, H: H.radius }));
  check('M1-DEF-01a (guard): hard shield (KeyL, or KeyL with Semicolon) drains 0.28 / frame', Math.abs(H.drain - 0.28) < 0.001 && Math.abs(B.drain - 0.28) < 0.001, JSON.stringify({ H, B }));
}

// ---------- 193. ROADMAP M1-DEF-01b: light shield on hit: shield damage, shieldstun, pushback (spec run 9c7ab8b) ----------
// Melee (SmashWiki "Shield"; ssbm_utils on_hit.rs), L = light fraction as in section 192: shield damage x (0.7 + 0.2 L) (lightest 0.9);
// shieldstun (dmg x (0.45 + 0.975 L) + 2) x 200 / 201 -> ours floor((dmg x (1 + 2.18 L) + 4.45) / 2.235), identical to today's hard formula at L = 0;
// defender pushback dmg x (0.09 + 0.195 L) + 0.4 -> ours min(10.5, (0.284 + 0.607 L) x dmg + 1.26); attacker pushback dmg x (0.07 (1 - L)) + 0.02
// -> ours 0.368 x (1 - L) x dmg + 0.105. A blocked 10% hit, hard / light: shield HP -7 / -9, shieldStun 6 / 16, victim vx 4.10 / 10.17, attacker vx -3.785 / -0.105.
// Measured at 9c7ab8b: every block uses the hard numbers (7, 6, 4.10, 3.785).
{
  const blockHit = key => { const g = boot(); ground(g); const v = p(g, 0), a = p(g, 1);
    g.keys[key] = true; steps(g, 10); a.x = v.x + 40; a.y = v.y; a.facing = -1; v.vx = 0; a.vx = 0;
    const h0 = v.shieldHP; g.opt('applyHit')(a, v, 10, 20, 45, 100);
    const r = { lost: +(h0 - v.shieldHP).toFixed(3), stun: v.shieldStun, vvx: +v.vx.toFixed(3), avx: +a.vx.toFixed(3), press: v.input && v.input.shieldPress }; g.keys[key] = false; return r; };
  const H = blockHit('KeyL'), L = blockHit('Semicolon');
  check('M1-DEF-01b: a blocked 10% hit on the light shield (Semicolon) costs 9 shield HP (0.9 x) and 16 frames of shieldstun', Math.abs(L.lost - 9) < 0.01 && L.stun === 16, JSON.stringify(L));
  check('M1-DEF-01b: the light shield pushes the defender back 10.17 (+- 0.01, away from the attacker) and the grounded attacker only 0.105', Math.abs(L.vvx + 10.17) < 0.01 && Math.abs(L.avx - 0.105) < 0.01, JSON.stringify(L));
  const psHit = key => { const g = boot(); ground(g); const v = p(g, 0), a = p(g, 1); g.keys[key] = true; steps(g, 2);
    a.x = v.x + 40; a.y = v.y; a.facing = -1; const h0 = v.shieldHP, age = v.shieldAge; g.opt('applyHit')(a, v, 10, 20, 45, 100); g.keys[key] = false;
    return { age, lost: +(h0 - v.shieldHP).toFixed(3), ps: v.powershieldT > 0 }; };
  const PSH = psHit('KeyL'), PSL = psHit('Semicolon');
  check('M1-DEF-01b: a light shield (Semicolon) hit on shield frame 2 is no powershield (Melee: only a digital press powershields): 9 shield HP lost, powershieldT 0', PSL.age === 2 && !PSL.ps && Math.abs(PSL.lost - 9) < 0.01, JSON.stringify(PSL));
  check('M1-DEF-01b (guard): a hard shield (KeyL) hit on shield frame 2 still powershields (0 shield HP lost)', PSH.age === 2 && PSH.ps && PSH.lost === 0, JSON.stringify(PSH));
  check('M1-DEF-01b (guard): the hard shield (KeyL) keeps 7 HP, 6 frames, defender 4.10, attacker 3.785', Math.abs(H.lost - 7) < 0.01 && H.stun === 6 && Math.abs(H.vvx + 4.1) < 0.01 && Math.abs(H.avx - 3.785) < 0.01, JSON.stringify(H));
}

// ---------- 194. ROADMAP M1-DEF-01c: the light shield key is remappable (verified at review 85aac0c) ----------
// ROADMAP M1-DEF-01: "a second shield key (`;` by default, remappable)". After M1-DEF-01a the key exists in KEYMAP_1P only; the Controls
// screen binds the actions in BIND_ACTIONS through one <button id="c-<action>"> each. Measured at 9c7ab8b: no 'lightShield' action, no button.
{
  const g = boot(); ground(g); const v = p(g, 0);
  g.settings.bindings = { '1p': { lightShield: ['KeyO'] } };
  g.keys.KeyO = true; steps(g, 3); const remap = { sh: v.shielding, press: v.input && v.input.shieldPress }; g.keys.KeyO = false; steps(g, 20);
  g.keys.Semicolon = true; steps(g, 3); remap.oldKey = v.shielding; g.keys.Semicolon = false;
  const RC = g.opt('refreshControls'); if (typeof RC === 'function') { try { RC(); } catch (e) {} }
  remap.label = g.el('c-lightShield').textContent; remap.button = html.includes('<button id="c-lightShield"></button>');
  check('M1-DEF-01c: with the 1P binding lightShield = KeyO, KeyO raises a light shield (shieldPress 0.3), Semicolon no longer shields, the Controls screen has <button id="c-lightShield"> labelled "lightShield: KeyO"', remap.sh === true && remap.press === 0.3 && remap.oldKey === false && remap.button && remap.label === 'lightShield: KeyO', JSON.stringify(remap));
}

// ---------- 195. ROADMAP M1-TECH-06: amsah tech (spec run a1d5b66) ----------
// Melee "amsah tech": a grounded victim of a low-angle tumble hit who ASDIs down (C-stick or stick down on the last hitlag frame) and has a
// tech input in its window techs on the spot instead of flying (SmashWiki "Tech" / "ASDI"; dignitas.gg "The Amsah Tech": works on low angles at
// any velocity, not on upward hits). Threshold AMSAH_MAX_ANGLE = 45 deg of the (DI'd) launch (estimate, GDD deviations).
// Measured at a1d5b66 (KB 100, 30 deg, 12% -> hitlag 7): with C-stick down + shield the victim flies ~220 units and techs on landing
// 20 updates later (only because the press was still in the 20-frame window); applyASDI only grounds hits with lastKB < 80.
{
  const amsah = (raw, ang, o) => { const g = boot(); ground(g); g.setCpu(false); const v = p(g, 0), a = p(g, 1);
    a.x = v.x + 30; a.facing = -1; v.facing = 1; steps(g, 5); const x0 = v.x;
    g.opt('applyHit')(a, v, 12, raw, ang, 0); const hs = v.hitstop, r = { hs, tumble: v.tumble };
    if (o.asdi) g.keys[o.asdi] = true;
    for (let i = 0; i < hs + 1; i++) { if (o.tech && i === 2) g.keys.KeyL = true; if (i === 3) g.keys.KeyL = false; steps(g, 1); }
    r.act = v.action && v.action.type; r.ground = v.onGround; r.kb = [+v.kbVx.toFixed(2), +v.kbVy.toFixed(2)];
    if (o.asdi) g.keys[o.asdi] = false; steps(g, 20); r.dx = Math.round(Math.abs(v.x - x0)); return r; };
  const CS = amsah(100, 30, { asdi: 'Numpad2', tech: true }), ST = amsah(100, 30, { asdi: 'KeyS', tech: true }), BIG = amsah(140, 30, { asdi: 'Numpad2', tech: true });
  const NOASDI = amsah(100, 30, { tech: true }), NOTECH = amsah(100, 30, { asdi: 'Numpad2' }), HIGH = amsah(100, 60, { asdi: 'Numpad2', tech: true });
  check('M1-TECH-06: amsah tech: KB 100 at 30 deg on a standing victim, C-stick down + shield pressed in hitlag: the update after hitlag the victim is in action tech, grounded, kbVx = kbVy = 0, and stays within 10 units', CS.tumble && CS.act === 'tech' && CS.ground && CS.kb[0] === 0 && CS.kb[1] === 0 && CS.dx <= 10, JSON.stringify(CS));
  check('M1-TECH-06: amsah tech with the stick (down pressed only after the hit, so no crouch cancel) + shield: tech, grounded, within 10 units', ST.tumble && ST.act === 'tech' && ST.ground && ST.dx <= 10, JSON.stringify(ST));
  check('M1-TECH-06: amsah tech has no KB cap: KB 140 at 30 deg, C-stick down + shield: tech, grounded, within 10 units', BIG.act === 'tech' && BIG.ground && BIG.dx <= 10, JSON.stringify(BIG));
  check('M1-TECH-06 (guard): no ASDI (shield only): the victim is launched (not in tech the update after hitlag, > 100 units away)', NOASDI.act !== 'tech' && NOASDI.dx > 100, JSON.stringify(NOASDI));
  check('M1-TECH-06 (guard): ASDI down without a tech input: the victim is launched (not tech, > 100 units away)', NOTECH.act !== 'tech' && NOTECH.dx > 100, JSON.stringify(NOTECH));
  check('M1-TECH-06 (guard): a 60-deg launch is not amsah-teched (not tech the update after hitlag, > 50 units away)', HIGH.act !== 'tech' && HIGH.dx > 50, JSON.stringify(HIGH));
}

// ---------- 196. ROADMAP M1-EDGE-05: smash charge held through pause (spec run a1d5b66) ----------
// ROADMAP done-when: "a charge held through the pause and released after resume fires on the release frame". Measured at a1d5b66: it already
// holds (charge counter frozen while paused, the release update starts the fsmash), and a release during the pause fires on the first update
// after resume. Pause during hitlag: section 111. Closed DONE (emerged, check() only).
{
  const run = (pause, releaseInPause) => { const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0);
    g.keys.KeyJ = true; steps(g, 20); const c0 = a.pending && a.pending.c;
    if (pause) { g.togglePause(); steps(g, 30); if (releaseInPause) g.keys.KeyJ = false; g.togglePause(); }
    const c1 = a.pending && a.pending.c; if (!releaseInPause) { steps(g, 3); g.keys.KeyJ = false; }
    let fired = -1; for (let i = 0; i < 10; i++) { steps(g, 1); if (a.attackType && fired < 0) fired = i; }
    return { c0, c1, fired, type: a.attackType, mult: +(a.chargeMult || 0).toFixed(3) }; };
  const N = run(false), P = run(true), R = run(true, true);
  check('M1-EDGE-05: an fsmash charge held through a 30-update pause keeps its charge counter and fires on the release update with the same charge as without the pause', P.c0 === P.c1 && P.fired === 0 && P.type === 'fsmash' && P.mult === N.mult && N.fired === 0, JSON.stringify({ N, P }));
  check('M1-EDGE-05: A released during the pause still fires the fsmash on the first update after resume', R.fired === 0 && R.type === 'fsmash', JSON.stringify(R));
}

// ---------- 197. ROADMAP M1-ATK-10: trades (spec run d7a0cbf) ----------
// Measured at d7a0cbf: two airborne Sticks 50 apart facing each other start a fair on the same update (aerials never clank): P1 takes
// 12% on update 6, P0 takes nothing, whichever side P0 stands on (P0's hit is applied inside the per-player loop, so P1 is in hitlag
// before its own hitbox is tested). Melee: both hitboxes connect, both players are hit ("trade").
{
  const trade = swap => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const pl = g.platforms()[0], a = p(g, 0), b = p(g, 1), cx = pl.x + pl.w / 2, y = pl.y - 300;
    const L = swap ? b : a, R = swap ? a : b;
    for (const [q, x, f] of [[L, cx - 25, 1], [R, cx + 25, -1]]) Object.assign(q, { x, y, vx: 0, vy: 0, onGround: false, facing: f, hp: 0, jumps: 1 });
    g.startAttack(a, 'fair'); g.startAttack(b, 'fair');
    const hit = [-1, -1];
    for (let f = 1; f <= 25; f++) {
      for (const [q, x] of [[L, cx - 25], [R, cx + 25]]) if (!q.hitstop && !q.hitstun) { q.x = x; q.y = y; q.vy = 0; }
      g.update();
      [a, b].forEach((q, i) => { if (hit[i] < 0 && q.hp > 0) hit[i] = f; });
    }
    return { hit, hp: [a.hp, b.hp].map(v => Math.round(v * 10) / 10) };
  };
  const N = trade(false), S = trade(true);
  check('M1-ATK-10: symmetric fairs on the same update trade: both players take the fair (hp > 0) on the same update, P0 on the left', N.hit[0] > 0 && N.hit[0] === N.hit[1] && N.hp[0] === N.hp[1], JSON.stringify(N));
  check('M1-ATK-10: the same trade with the sides swapped (P0 on the right) gives the identical result', S.hit[0] > 0 && JSON.stringify(S) === JSON.stringify(N), JSON.stringify(S));
  check('M1-ATK-10 (guard): the fair still connects on update 6 (P1 victim)', N.hit[1] === 6, JSON.stringify(N));
}

// ---------- 198. ROADMAP M1-DEF-02: shield pokes (a, VERIFIED 6ec5efa at spec run 2441fca) and shield tilting (b) (spec run d7a0cbf) ----------
// Measured at d7a0cbf: a shielding Stick at 12 shield HP (bubble radius ~21 around (x, y - 18 + leg.drop) = y - 14) blocks every hit,
// also a fair from an attacker pinned 30 behind / 25 above whose connecting circle reaches only the head (applyHit blocked every hit on a
// shielding victim). Corrected at spec run 2441fca: the circle positions are taken after updateArms inside simStep; with the attacker
// 7 above (first version of this test) the circle still overlapped the bubble; 25 above it pokes, 20 above it is blocked. Melee: a hitbox that misses the shrunken bubble hits
// the body (shield poke); tilting the shield toward it covers it.
{
  const poke = (hp, inp) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const pl = g.platforms()[0], a = p(g, 0), v = p(g, 1);
    v.x = pl.x + pl.w / 2; v.facing = -1; v.hp = 0; v.shielding = true; v.shieldHP = hp; v.input = Object.assign({ stickX: 0, stickY: 0, analog: false, shieldPress: 1 }, inp || {});
    steps(g, 2); v.shielding = true; v.shieldHP = hp;
    const vx = v.x, vy = v.y; a.facing = 1;
    Object.assign(a, { x: vx - 30, y: vy - 25, vx: 0, vy: 0, onGround: false, jumps: 1 });
    g.startAttack(a, 'fair');
    let sh0 = v.shieldHP, blocked = false;
    for (let f = 0; f < 14; f++) { if (!a.hitstop) { a.x = vx - 30; a.y = vy - 25; a.vy = 0; } v.x = vx; g.update(); if (v.shieldHP < sh0 - 1 && v.hp === 0) blocked = true; sh0 = v.shieldHP; }
    return { hp: v.hp, blocked, shielding: v.shielding, shieldHP: +v.shieldHP.toFixed(2) };
  };
  const P10 = poke(12), FULL = poke(60), UP = poke(12, { analog: true, stickY: -0.6 }), KBUP = poke(12, { analog: false, stickY: -1 });
  check('M1-DEF-02a: shield poke: a fair from 30 behind / 25 above a 12-HP shielding victim (its connecting circle misses the bubble) hits it: hp > 0, not blocked', P10.hp > 0 && !P10.blocked, JSON.stringify(P10));
  check('M1-DEF-02 (guard): the same fair against a full (60 HP) hard shield is blocked: hp 0, shield damaged', FULL.hp === 0 && FULL.blocked, JSON.stringify(FULL));
  // Corrected at spec run 707a773: readInput rewrites p.input every update, so the tilt is driven by a stubbed pad on P1 (slot 0):
  // R trigger held (shield), left stick y = -0.6 (up, not past the tap-jump threshold) or 0; the attacker is P2 (no input).
  const padPoke = (sy) => {
    const pd = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), connected: true, id: 'stub' };
    const g = boot(1280, 720, { navigator: { getGamepads: () => [pd, null, null, null], maxTouchPoints: 0 } });
    g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const pl = g.platforms()[0], v = p(g, 0), a = p(g, 1);
    v.x = pl.x + pl.w / 2; v.facing = -1; v.hp = 0; pd.buttons[7] = { pressed: true, value: 1 };
    steps(g, 3); pd.axes[1] = sy; steps(g, 2); v.shieldHP = 12;
    const vx = v.x, vy = v.y; a.facing = 1; a.hp = 0;
    Object.assign(a, { x: vx - 30, y: vy - 25, vx: 0, vy: 0, onGround: false, jumps: 1 });
    g.startAttack(a, 'fair');
    let sh0 = v.shieldHP, blocked = false;
    for (let f = 0; f < 14; f++) { if (!a.hitstop) { a.x = vx - 30; a.y = vy - 25; a.vy = 0; } v.x = vx; g.update(); if (v.shieldHP < sh0 - 1 && v.hp === 0) blocked = true; sh0 = v.shieldHP; }
    return { hp: v.hp, blocked, shielding: v.shielding, shieldHP: +v.shieldHP.toFixed(2), vy: Math.round(v.y - vy) };
  };
  const PUP = padPoke(-0.6), P0 = padPoke(0);
  check('M1-DEF-02b: shield tilt (pad, R held): the stick held up at 0.6 (full tilt) moves the 12-HP bubble up ~0.4 x (42 - 21) = 8.4 and the same fair (25 above) is blocked (hp 0, shield damaged, still shielding on the ground), while the untilted pad shield is poked', PUP.hp === 0 && PUP.blocked && PUP.vy === 0 && P0.hp > 0 && !P0.blocked, JSON.stringify({ UP: PUP, untilted: P0 }));
  const g = boot(); const sc = g.opt('shieldCentre'), v = p(g, 1);
  const c0 = tryVal(() => { v.shieldHP = 10; v.input = { analog: true, stickX: 0.3, stickY: 0, shieldPress: 1 }; const c = sc(v); return [+(c.x - v.x).toFixed(2), +(c.y - v.y).toFixed(2)]; });
  const ck = tryVal(() => { v.input = { analog: false, stickX: 1, stickY: 0, shieldPress: 1 }; const c = sc(v); return [+(c.x - v.x).toFixed(2), +(c.y - v.y).toFixed(2)]; });
  const drop = (v.leg ? v.leg.drop : 0);
  check('M1-DEF-02b: shieldCentre(p): analog stickX 0.3 at 10 shield HP = half tilt: x offset 0.5 x 0.4 x (42 - 20.33) = 4.33, y = -18 + leg.drop; keyboard (analog false) never tilts', !!c0 && Math.abs(c0[0] - 4.33) < 0.02 && Math.abs(c0[1] - (-18 + drop)) < 0.01 && !!ck && ck[0] === 0, JSON.stringify({ c0, ck, drop }));
  check('M1-DEF-02b (guard): a keyboard up (analog false, stickY -1) does not tilt: the 12-HP shield is still poked', KBUP.hp > 0 && !KBUP.blocked, JSON.stringify(KBUP));
}

// ---------- 199. ROADMAP M1-EDGE-21: a grounded-only action ends when the player leaves the ground (owner decision 32d, spec run d7a0cbf) ----------
// Measured at 2441fca: a Stick lying in knockdown 6 from the right edge with kbVx 6 slides off and falls the whole way in 'knockdown'
// (CPU on: the knockdown choice starts a techroll in mid-air) and loses a stock. Melee: sliding off the edge cancels the grounded state
// into a normal fall (edge cancel). This is what rejected M1-ATK-10 three times (Brick fsmash KO 20%).
{
  const slide = (type, cpu) => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 2, stage: 'battlefield' } }); g.setCpu(false); ground(g);
    const v = p(g, 1), a = p(g, 0), m = g.platforms()[0]; a.x = m.x + 60; v.x = m.x + m.w - 6; v.facing = -1;
    g.startAction(v, type, type === 'techroll' || type === 'roll' ? { dir: 1 } : undefined); v.vx = 0; v.kbVx = 6; g.setCpu(!!cpu);
    let off = -1, act = null;
    for (let i = 0; i < 40; i++) { g.update(); if (off < 0 && !v.onGround && !v.ledge) off = i; if (off >= 0 && i === off + 3) act = v.action ? v.action.type : null; }
    return { off, act, helpless: !!v.helpless, jumps: v.jumps };
  };
  const rows = ['knockdown', 'getup', 'tech', 'spotdodge'].map(t => [t, slide(t)]);
  const bad = rows.filter(([t, r]) => !(r.off >= 0 && r.act === null && !r.helpless && r.jumps >= 1));
  check('M1-EDGE-21: knockdown / getup / tech / spot dodge pushed off the right edge by kbVx 6: 3 updates after leaving the ground the player has no action (normal fall), is not helpless and keeps its air jump', bad.length === 0, JSON.stringify(Object.fromEntries(rows)));
  const C = slide('knockdown', true);
  check('M1-EDGE-21: a level-2 CPU lying at the edge and pushed off is in no action 3 updates after leaving the ground (no mid-air techroll)', C.off >= 0 && C.act === null, JSON.stringify(C));
}

// ---------- 200. ROADMAP M1-CPU-03: damage per minute rises with the CPU level (owner decision 32c, spec run d7a0cbf) ----------
// Seed-robust form: 16 fixed seeds x 3600 updates per level, CPU (slot 1) vs an idle Stick; no level may deal more than 10% less than
// the level below, and level 10 deals >= 1.3x level 1. Measured at 2441fca: 2923 3569 3585 3674 3794 4186 3773 4484 4520 4389.
// Spec run 54f7f28: every level now plays the SAME 16 seeds (common random numbers; was base + L * 7, a different set per level, which added
// noise between levels). The correct M4-DET-01a edit drew L10/L1 = 1.24 on the old seeds (1.24-1.52 over 4 seed sets, HEAD 1.34-1.52); on the
// same-seed form 1.32-1.54 with it and 1.36-1.65 at HEAD over 4 bases, no dip. Owner decision 32c's numbers are unchanged.
{
  const saved = seed, dmg = [];
  for (let L = 1; L <= 10; L++) { let d = 0;
    for (let r = 0; r < 16; r++) { seed = 1000 + r * 131;
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, cpuLevel: L, stage: 'battlefield' } }); g.setCpu(true); ground(g);
      const v = p(g, 0); let last = v.hp;
      for (let f = 0; f < 3600; f++) { g.update(); if (v.hp > last) d += v.hp - last; last = v.hp; if (v.stocks < 4 || v.hp > 150) { v.hp = 0; last = 0; v.stocks = 4; } } }
    dmg.push(Math.round(d)); }
  seed = saved;
  const dips = dmg.filter((d, i) => i > 0 && d < dmg[i - 1] * 0.9).length;
  check('M1-CPU-03: damage dealt to an idle Stick (16 seeds x 3600 updates) never drops more than 10% from one level to the next, and level 10 deals >= 1.3x level 1', dips === 0 && dmg[9] >= 1.3 * dmg[0], dmg.join(' '));
}

// ---------- 201. ROADMAP M1-EDGE-12: one hit pass after every player has stepped (owner decision 32a, spec run 707a773) ----------
// Measured at 707a773: a Stick starts a roll (or spot dodge) on update 0; the other Stick, pinned 24 behind it, starts a jab on update k
// (k = 0..30); 1 = the jab hit. Victim P1 (slot 0): roll 1000000000000000111111111111111, spot dodge 0000000000000001111111111111111;
// victim P2 (slot 1): roll 1100000000000000011111111111111, spot dodge 0000000000000000111111111111111. Hits are tested inside the
// per-player loop, so P2's action timer has not advanced yet when P1's hitbox is tested. After the hit pass every victim has stepped
// when it is tested, so both slots must give the slot-0 pattern.
{
  const run = (vs, act) => { const out = [];
    for (let k = 0; k <= 30; k++) { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
      const pl = g.platforms()[0], v = p(g, vs), a = p(g, 1 - vs); v.x = pl.x + pl.w / 2 - 60; v.facing = 1; v.hp = 0; a.hp = 0; a.facing = 1; a.x = v.x - 24; a.y = v.y; a.vx = 0;
      g.startAction(v, act, { dir: 1 }); let hit = -1;
      for (let f = 0; f < k + 12; f++) { if (f === k) g.startAttack(a, 'jab'); if (!a.hitstop) { a.x = v.x - 24; a.vx = 0; } g.update(); if (hit < 0 && v.hp > 0) hit = f; }
      out.push(hit >= 0 ? 1 : 0); }
    return out.join(''); };
  const R = [run(0, 'roll'), run(1, 'roll')], S = [run(0, 'spotdodge'), run(1, 'spotdodge')];
  check('M1-EDGE-12: a jab started on update k (0..30) against a roll started on update 0 hits on the same k for a P1 and a P2 victim (1000000000000000111111111111111: the victim has stepped when it is tested)', R[0] === R[1] && R[1] === '1000000000000000111111111111111', JSON.stringify(R));
  check('M1-EDGE-12: the same for a spot dodge (0000000000000001111111111111111 for both slots)', S[0] === S[1] && S[1] === '0000000000000001111111111111111', JSON.stringify(S));
}

// ---------- 202. ROADMAP M1-HIT-04a: sleep hits (spec run 707a773; estimate, GDD deviations "Sleep") ----------
// Measured at 707a773: applyHit ignores opts.effect; a 1% / 0-KB hit on a grounded Stick gives no lasting state (no 'asleep' action).
// Spec: a grounded, non-tumble hit with opts.effect 'sleep' starts ACTIONS.asleep for sleepFrames(% after the hit) = round(90 + 1.0 x %)
// frames; each mash input removes 3 more (SLEEP_MASH); a normal hit wakes; a second sleep hit neither resets nor extends; airborne or
// tumble (kb > 80) sleep hits are normal hits.
{
  const setup = (pct, air) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const v = p(g, 0), a = p(g, 1); v.hp = pct; a.x = v.x + 30; a.facing = -1; if (air) { v.y -= 200; v.onGround = false; v.vy = 0; } return { g, v, a, hit: (o, d = 1, b = 0, k = 0) => tryVal(() => g.opt('applyHit')(a, v, d, b, 361, k, o)) }; };
  const asleepFor = (pct, mash, second) => { const { g, v, hit } = setup(pct); hit({ effect: 'sleep' });
    const type0 = v.action ? v.action.type : null; let n = 0;
    for (let f = 0; f < 400 && v.action && v.action.type === 'asleep'; f++) {
      if (second && f === 30) hit({ effect: 'sleep' });
      if (mash) g.keys.KeyJ = f % 2 === 0;
      const hs = v.hitstop; g.update(); if (!hs) n++; }
    g.keys.KeyJ = false; return { type0, n, hp: v.hp, act: v.action ? v.action.type : null }; };
  const z = asleepFor(0), h = asleepFor(99), m = asleepFor(99, true), s2 = asleepFor(0, false, true);
  const sf = g0 => tryVal(() => [g0.opt('sleepFrames')(1), g0.opt('sleepFrames')(100)]); const SF = sf(boot());
  check('M1-HIT-04a: a sleep hit (applyHit opts.effect "sleep", 1 dmg, 0 KB) puts a grounded Stick in the "asleep" action for sleepFrames(%) = round(90 + %) non-hitlag updates: 91 at 1%, 190 at 100% (+-1); then it is actionable (no action)',
    !!SF && SF[0] === 91 && SF[1] === 190 && z.type0 === 'asleep' && Math.abs(z.n - 91) <= 1 && Math.abs(h.n - 190) <= 1 && z.act === null && h.act === null, JSON.stringify({ SF, z, h }));
  check('M1-HIT-04a: mashing A (pressed every other update) wakes the 100% sleeper in under 0.6x the time (each press removes SLEEP_MASH 3 frames); a second sleep hit 30 updates in neither resets nor extends it (91 +-1)',
    h.n > 0 && m.n < 0.6 * h.n && Math.abs(s2.n - 91) <= 1, JSON.stringify({ still: h.n, mashed: m.n, second: s2.n }));
  const W = (() => { const { g, v, hit } = setup(0); hit({ effect: 'sleep' }); for (let i = 0; i < 20; i++) g.update(); const before = v.action ? v.action.type : null; hit(undefined, 10, 40, 100); return { before, act: v.action ? v.action.type : null, hitstun: v.hitstun }; })();
  const AIR = (() => { const { v, hit } = setup(0, true); hit({ effect: 'sleep' }, 1, 30, 0); return { act: v.action ? v.action.type : null, hitstun: v.hitstun }; })();
  const TUM = (() => { const { v, hit } = setup(0); hit({ effect: 'sleep' }, 10, 100, 0); return { act: v.action ? v.action.type : null, tumble: !!v.tumble }; })();
  check('M1-HIT-04a: a normal hit (10 dmg, bkb 40, kbg 100) 20 updates into a sleep wakes the sleeper (asleep before, no action after, hitstun > 0)', W.before === 'asleep' && W.act === null && W.hitstun > 0, JSON.stringify(W));
  check('M1-HIT-04a (guard): a sleep hit on an airborne Stick (bkb 30) or with tumble KB (bkb 100) is a normal hit (no "asleep" action, hitstun / tumble)', AIR.act !== 'asleep' && AIR.hitstun > 0 && TUM.act !== 'asleep' && TUM.tumble, JSON.stringify({ AIR, TUM }));
  const pose = tryVal(() => { const { g, v, hit } = setup(0); hit({ effect: 'sleep' }); for (let i = 0; i < 10; i++) g.update(); const ap = g.opt('actionPose'); const asl = JSON.stringify(ap(v)); v.action = { type: 'knockdown', t: 5, dur: 180 }; const kd = JSON.stringify(ap(v)); v.action = { type: 'shieldbreak', t: 5, dur: 180 }; return { asl, same: asl === kd || asl === JSON.stringify(ap(v)) }; });
  check('M1-HIT-04a: actionPose gives "asleep" its own pose (not null, not the knockdown or shield-break dizzy pose)', !!pose && pose.asl !== 'null' && pose.asl !== undefined && !pose.same, JSON.stringify(pose));
}

// ---------- 203. ROADMAP M1-ART-03 (light shield part): a light shield is drawn more transparent (spec run 707a773) ----------
// Measured at 707a773: the bubble outline is rgba(r, g, 255, 0.75) for a hard and a light shield alike (the light one is only larger).
// Spec: fill and outline alpha x (1 - 0.5 x shieldLight(p)): hard 0.75, lightest (Semicolon, press 0.3) 0.375.
{
  const alpha = key => { const strokes = []; const g = boot(1280, 720, { strokes }); ground(g); g.keys[key] = true; steps(g, 6); strokes.length = 0; g.render(); g.keys[key] = false;
    const al = strokes.map(c => /^rgba\(\d+, \d+, 255, ([\d.]+)\)$/.exec(c)).filter(Boolean).map(x => +x[1]); return { shielding: p(g, 0).shielding, al }; };
  const H = alpha('KeyL'), L = alpha('Semicolon');
  check('M1-ART-03: the lightest shield (Semicolon) draws its bubble outline at alpha 0.375 (0.75 x (1 - 0.5)); the hard shield (L) stays 0.75', H.shielding && L.shielding && H.al.length > 0 && H.al.every(a => Math.abs(a - 0.75) < 0.005) && L.al.length > 0 && L.al.every(a => Math.abs(a - 0.375) < 0.005), JSON.stringify({ H, L }));
}

// ---------- 204. ROADMAP M1-HIT-04b: stun hits (Backlog [READY] 89, spec run 707a773; estimate, GDD deviations "Stun") ----------
// Measured at 707a773: applyHit ignores opts.effect 'stun' (no 'stunned' action). Spec: like sleep (M1-HIT-04a) with
// stunFrames(%) = round(40 + 0.6 x %), mashable (SLEEP_MASH), but airborne victims are stunned too (they fall, frozen pose).
{
  const st = (pct, air) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const v = p(g, 0), a = p(g, 1); v.hp = pct; a.x = v.x + 30; a.facing = -1; if (air) { v.y -= 40; v.onGround = false; v.vy = 0; }
    tryVal(() => g.opt('applyHit')(a, v, 1, 0, 361, 0, { effect: 'stun' })); const type0 = v.action ? v.action.type : null; let n = 0;
    for (let f = 0; f < 300 && v.action && v.action.type === 'stunned'; f++) { const hs = v.hitstop; g.update(); if (!hs) n++; }
    return { type0, n, act: v.action ? v.action.type : null, onGround: v.onGround }; };
  const SF = tryVal(() => { const g = boot(); return [g.opt('stunFrames')(0), g.opt('stunFrames')(100)]; });
  const z = st(0), h = st(99), air = st(0, true);
  check('M1-HIT-04b: a stun hit (opts.effect "stun", 1 dmg, 0 KB) puts a Stick in the "stunned" action for stunFrames(%) = round(40 + 0.6 x %) non-hitlag updates (41 at 1%, 100 at 100%, +-1); an airborne Stick is stunned too and has landed when it ends',
    !!SF && SF[0] === 40 && SF[1] === 100 && z.type0 === 'stunned' && Math.abs(z.n - 41) <= 1 && Math.abs(h.n - 100) <= 1 && z.act === null && air.type0 === 'stunned' && air.onGround, JSON.stringify({ SF, z, h, air }));
  const pose = tryVal(() => { const g = boot(); ground(g); const v = p(g, 0), ap = g.opt('actionPose'); const out = {}; for (const t of ['stunned', 'asleep', 'shieldbreak', 'knockdown']) { v.action = { type: t, t: 5, dur: 100 }; out[t] = JSON.stringify(ap(v)); } return out; });
  const stm = (mash, brk) => tryVal(() => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const v = p(g, 0), a = p(g, 1); v.hp = 99; a.x = v.x + 30; a.facing = -1; g.opt('applyHit')(a, v, 1, 0, 361, 0, { effect: 'stun' }); let n = 0, B = null;
    for (let f = 0; f < 300 && v.action && v.action.type === 'stunned'; f++) { if (brk && f === 20) { g.opt('applyHit')(a, v, 10, 40, 361, 100, {}); B = { act: v.action ? v.action.type : null, hitstun: v.hitstun }; break; }
      if (mash) g.keys.KeyJ = f % 2 === 0; const hs = v.hitstop; g.update(); if (!hs) n++; }
    g.keys.KeyJ = false; return { n, B }; });
  const SM = { still: stm(false), mashed: stm(true), brk: stm(false, true) };
  check('M1-HIT-04b (guard, review 8c9e894): mashing A every other update ends a 100% stun in under 0.6x the time; a normal hit (10 dmg, bkb 40) 20 updates in ends the stun (no action, hitstun > 0)',
    !!SM.still && !!SM.mashed && !!SM.brk && SM.mashed.n > 0 && SM.mashed.n < 0.6 * SM.still.n && !!SM.brk.B && SM.brk.B.act === null && SM.brk.B.hitstun > 0, JSON.stringify(SM));
  check('M1-HIT-04b: actionPose gives "stunned" its own pose (not null, differs from asleep / shieldbreak / knockdown)', !!pose && pose.stunned !== 'null' && pose.stunned !== undefined && ['asleep', 'shieldbreak', 'knockdown'].every(t => pose[t] !== pose.stunned), JSON.stringify(pose));
}

// ---------- 205. ROADMAP M1-HIT-04c: freeze hits (Harper draft, spec run e60b00a; estimate, GDD deviations "Freeze") ----------
// Measured at e60b00a: applyHit ignores opts.effect 'freeze' (no 'frozen' action). Spec: a non-tumble (kb <= 80) freeze hit, grounded or
// airborne, launches as usual but puts the victim in ACTIONS.frozen for freezeFrames(% after the hit) = round(60 + 0.5 x %) with no
// hitstun: the ice block slides / falls with the knockback, mashing removes SLEEP_MASH per input, any hit on a frozen victim (freeze or
// not) breaks it out as a normal hit, tumble freeze hits are normal hits.
{
  const fz = (pct, o = {}) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const v = p(g, 0), a = p(g, 1); v.hp = pct; v.x = g.platforms()[0].x + g.platforms()[0].w / 2; a.x = v.x + 30; a.y = v.y; a.facing = -1; if (o.air) { v.y -= 40; v.onGround = false; v.vy = 0; }
    const hit = (eff, d = 1, b = 0, k = 0, ang = 361) => tryVal(() => g.opt('applyHit')(a, v, d, b, ang, k, eff ? { effect: eff } : {}));
    hit('freeze', 1, o.bkb || 0, 0, o.ang == null ? 361 : o.ang); const type0 = v.action ? v.action.type : null, hs0 = v.hitstun, x0 = v.x; let n = 0, dx20 = null, at20 = null, brk = null;
    for (let f = 0; f < 300 && v.action && v.action.type === 'frozen'; f++) {
      if (o.mash) g.keys.KeyJ = f % 2 === 0;
      if (o.breakAt === f) { hit(o.breakEff, 10, 40, 100); brk = { act: v.action ? v.action.type : null, hitstun: v.hitstun }; break; }
      const hs = v.hitstop; g.update(); if (!hs) n++; if (n === 20 && dx20 === null) { dx20 = +(v.x - x0).toFixed(1); at20 = v.action ? v.action.type : null; } }
    g.keys.KeyJ = false; return { type0, hs0, n, dx20, at20, brk, act: v.action ? v.action.type : null, onGround: v.onGround, tumble: !!v.tumble }; };
  const FF = tryVal(() => { const g = boot(); return [g.opt('freezeFrames')(0), g.opt('freezeFrames')(100)]; });
  const z = fz(0), h = fz(99), air = fz(0, { air: true });
  check('M1-HIT-04c: a freeze hit (opts.effect "freeze", 1 dmg, 0 KB) puts a Stick in the "frozen" action (hitstun 0) for freezeFrames(%) = round(60 + 0.5 x %) non-hitlag updates: freezeFrames(0) 60, (100) 110; 61 updates at 1%, 110 at 100% (+-1), then no action; an airborne Stick is frozen too and has landed when it ends',
    !!FF && FF[0] === 60 && FF[1] === 110 && z.type0 === 'frozen' && z.hs0 === 0 && Math.abs(z.n - 61) <= 1 && Math.abs(h.n - 110) <= 1 && z.act === null && air.type0 === 'frozen' && air.onGround, JSON.stringify({ FF, z, h, air }));
  const sl = fz(0, { bkb: 40, ang: 0 }), m = fz(99, { mash: true });
  check('M1-HIT-04c: the ice block slides with the knockback (bkb 40, angle 0, attacker on the right: still frozen 20 updates later and moved > 10 to the left); mashing A every other update ends the 100% freeze in under 0.6x the time',
    sl.type0 === 'frozen' && sl.at20 === 'frozen' && sl.dx20 !== null && sl.dx20 < -10 && m.n > 0 && m.n < 0.6 * h.n, JSON.stringify({ slide: sl, mashed: m.n, still: h.n }));
  const B1 = fz(0, { breakAt: 20 }), B2 = fz(0, { breakAt: 20, breakEff: 'freeze' }), T = fz(0, { bkb: 100 });
  check('M1-HIT-04c: a normal hit (10 dmg, bkb 40, kbg 100) or a second freeze hit 20 updates into a freeze breaks the ice: no action, hitstun > 0; a tumble freeze hit (bkb 100) is a normal hit (no "frozen", tumble)',
    !!B1.brk && B1.brk.act === null && B1.brk.hitstun > 0 && !!B2.brk && B2.brk.act === null && B2.brk.hitstun > 0 && T.type0 !== 'frozen' && T.tumble, JSON.stringify({ B1: B1.brk, B2: B2.brk, T: { type0: T.type0, tumble: T.tumble } }));
  const pose = tryVal(() => { const g = boot(); ground(g); const v = p(g, 0), ap = g.opt('actionPose'); const out = {}; for (const t of ['frozen', 'asleep', 'shieldbreak', 'knockdown']) { v.action = { type: t, t: 5, dur: 100 }; out[t] = JSON.stringify(ap(v)); } return out; });
  check('M1-HIT-04c: actionPose gives "frozen" its own pose (not null, differs from asleep / shieldbreak / knockdown)', !!pose && pose.frozen !== 'null' && pose.frozen !== undefined && ['asleep', 'shieldbreak', 'knockdown'].every(t => pose[t] !== pose.frozen), JSON.stringify(pose));
}

// ---------- 206. ROADMAP M1-MOV-13: air jumps with falling heights (spec run e60b00a; owner decision 34a: a stand-in fighter) ----------
// Measured at e60b00a: every air jump sets vy = s.dj; FIGHTERS have no airJumpHeights. Spec: s.airJumpHeights[i] (units of rise) for the
// i-th air jump (i = s.airJumps - p.jumps, clamped), via airJumpVel(p) = -(g / 2 + sqrt(g^2 / 4 + 2 g h)), which gives an exact rise
// of h (+-1) under the sim's "vy += g, then y += vy" order. Fighters without the field keep s.dj.
{
  const djRises = (extra, presses) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const v = p(g, 0), pl = g.platforms()[0]; if (extra) v.s = Object.assign({}, g.FIGHTERS.stick, extra); const Y0 = pl.y - 320; v.jumps = v.s.airJumps; const out = [];
    for (let k = 0; k < presses; k++) {
      v.x = pl.x + pl.w / 2; v.y = Y0; v.vy = 0; v.vx = 0; v.kbVx = 0; v.kbVy = 0; v.onGround = false; v.fastFalling = false; g.keys.KeyI = false; g.update();
      v.y = Y0; v.vy = 0; let minY = Y0; g.keys.KeyI = true; g.update(); g.keys.KeyI = false; minY = Math.min(minY, v.y);
      for (let f = 0; f < 80 && v.vy < 0; f++) { g.update(); minY = Math.min(minY, v.y); }
      out.push(+(Y0 - minY).toFixed(1)); }
    return { rises: out, jumps: v.jumps }; };
  const H = [100, 85, 70, 55, 40], S = djRises({ airJumps: 5, airJumpHeights: H }, 6), base = djRises(null, 1);
  const VEL = tryVal(() => { const g = boot(); const v = p(g, 0); v.s = Object.assign({}, g.FIGHTERS.stick, { airJumps: 5, airJumpHeights: H }); v.jumps = 5; return +g.opt('airJumpVel')(v).toFixed(3); });
  check('M1-MOV-13: a stand-in Stick with airJumps 5 and airJumpHeights [100, 85, 70, 55, 40] rises 100, 85, 70, 55, 40 (+-2) on its 5 air jumps (airJumpVel(p) = -(g/2 + sqrt(g^2/4 + 2 g h)): -12.365 for the first at gravity 0.72) and the 6th press does nothing (rise < 2)',
    S.rises.length === 6 && H.every((h, i) => Math.abs(S.rises[i] - h) <= 2) && S.rises[5] < 2 && VEL !== undefined && Math.abs(VEL + 12.365) < 0.01, JSON.stringify({ S, VEL }));
  check('M1-MOV-13 (guard): a fighter without airJumpHeights keeps its s.dj air jump (Stick dj -15.0: rise 148.8 +-1, measured at e60b00a)', Math.abs(base.rises[0] - 148.8) <= 1, JSON.stringify(base));
}

// ---------- 207. ROADMAP M1-HUD-04d (last part of M1-HUD-04): training input display toggle and stick box (spec run e60b00a; owner decision 34a) ----------
// Measured at e60b00a: the training panel always draws the text line "In: S:x,y <buttons> ..." (y 146); there is no toggle, no setting and
// no drawn stick. Spec: settings.inputDisplay (default true, sanitized, persisted), pause button 'p-input' ("Inputs: on" / "Inputs: off",
// training only, in MENU_ITEMS.paused after 'p-speed'), and under the text a 32x32 stick box at (12, 154) whose 4x4 dot is
// fillRect(28 + stickX x 14 - 2, 170 + stickY x 14 - 2, 4, 4). Off = neither the text line nor the dot is drawn.
{
  const texts = [], rects = []; const g = boot(1280, 720, { texts, rects }); g.setCpu(true);
  tryVal(() => g.startMatch({ mode: 'training', countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1 } })); ground(g);
  const hum = p(g, 0); g.keys.KeyD = true; g.update(); const sx = (hum.input && hum.input.stickX) || 0, sy = (hum.input && hum.input.stickY) || 0;
  const look = () => { texts.length = 0; rects.length = 0; g.render(); return { inText: texts.some(t => t[0].startsWith('In: ')), dot: rects.some(r => Math.abs(r[0] - (28 + sx * 14 - 2)) < 0.01 && Math.abs(r[1] - (170 + sy * 14 - 2)) < 0.01 && r[2] === 4 && r[3] === 4) }; };
  const on = look(); const def = g.settings.inputDisplay;
  tryVal(() => g.tapBtn('p-input')); const off = look(); const after = g.settings.inputDisplay, label = g.el('p-input').textContent;
  tryVal(() => g.tapBtn('p-input')); const back = look(); g.keys.KeyD = false;
  const san = tryVal(() => { const f = g.opt('sanitizeSettings'); return [f({}).inputDisplay, f({ inputDisplay: false }).inputDisplay, f({ inputDisplay: 'x' }).inputDisplay]; });
  const MI = tryVal(() => g.opt('MENU_ITEMS').paused) || [];
  check('M1-HUD-04d: training input display: settings.inputDisplay defaults to true and draws the "In:" text and the stick dot (stick right: fillRect(40, 168, 4, 4)); tapping p-input turns it off ("Inputs: off", neither drawn) and on again; sanitizeSettings keeps a boolean (default true); MENU_ITEMS.paused lists p-input right after p-speed',
    sx === 1 && def === true && on.inText && on.dot && after === false && label === 'Inputs: off' && !off.inText && !off.dot && back.inText && back.dot && !!san && san[0] === true && san[1] === false && san[2] === true && MI.indexOf('p-input') === MI.indexOf('p-speed') + 1 && MI.indexOf('p-speed') >= 0,
    JSON.stringify({ sx, sy, def, on, off, back, after, label, san, MI }));
}

// ---------- 208. ROADMAP M1-HIT-04d: bury hits (spec run e60b00a; estimate, GDD deviations "Bury") ----------
// Measured at e60b00a: applyHit ignores opts.effect 'bury'. Melee has no bury (Brawl: Golem-style down-B); estimate: a grounded,
// non-tumble bury hit puts the victim in ACTIONS.buried for buryFrames(% after the hit) = round(40 + 0.8 x %), stuck in place (no
// movement at all), mashable (SLEEP_MASH); any hit on a buried victim (a second bury hit too) frees it as a normal hit; airborne or
// tumble bury hits are normal hits.
{
  const bu = (pct, o = {}) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const v = p(g, 0), a = p(g, 1); v.hp = pct; v.x = g.platforms()[0].x + g.platforms()[0].w / 2; a.x = v.x + 30; a.y = v.y; a.facing = -1; if (o.air) { v.y -= 200; v.onGround = false; v.vy = 0; }
    const hit = (eff, d = 1, b = 0, k = 0) => tryVal(() => g.opt('applyHit')(a, v, d, b, 361, k, eff ? { effect: eff } : {}));
    hit('bury', 1, o.bkb || 0, 0); const type0 = v.action ? v.action.type : null, x0 = v.x, y0 = v.y; let n = 0, moved = 0, brk = null;
    if (o.push) { v.vx = 5; v.kbVx = 5; }
    for (let f = 0; f < 300 && v.action && v.action.type === 'buried'; f++) {
      if (o.mash) g.keys.KeyJ = f % 2 === 0;
      if (o.breakAt === f) { hit(o.breakEff, 10, 40, 100); brk = { act: v.action ? v.action.type : null, hitstun: v.hitstun }; break; }
      const hs = v.hitstop; g.update(); if (!hs) n++; moved = Math.max(moved, Math.abs(v.x - x0) + Math.abs(v.y - y0)); }
    g.keys.KeyJ = false; return { type0, n, moved: +moved.toFixed(2), brk, act: v.action ? v.action.type : null, onGround: v.onGround, hitstun: v.hitstun, tumble: !!v.tumble }; };
  const BF = tryVal(() => { const g = boot(); return [g.opt('buryFrames')(0), g.opt('buryFrames')(100)]; });
  const z = bu(0, { push: true }), h = bu(99), m = bu(99, { mash: true });
  check('M1-HIT-04d: a bury hit (opts.effect "bury", 1 dmg, 0 KB) on a grounded Stick starts "buried" for buryFrames(%) = round(40 + 0.8 x %) non-hitlag updates: buryFrames(0) 40, (100) 120; 41 updates at 1%, 120 at 100% (+-1); it does not move at all (even with vx / kbVx 5 set), then no action on the ground; mashing A every other update ends the 100% bury in under 0.6x the time',
    !!BF && BF[0] === 40 && BF[1] === 120 && z.type0 === 'buried' && Math.abs(z.n - 41) <= 1 && Math.abs(h.n - 120) <= 1 && z.moved < 0.01 && z.act === null && z.onGround && m.n > 0 && m.n < 0.6 * h.n, JSON.stringify({ BF, z, h, mashed: m.n }));
  const B1 = bu(0, { breakAt: 20 }), B2 = bu(0, { breakAt: 20, breakEff: 'bury' }), AIR = bu(0, { air: true, bkb: 30 }), TUM = bu(0, { bkb: 100 });
  check('M1-HIT-04d: a normal hit or a second bury hit 20 updates into a bury frees the victim as a normal hit (no action, hitstun > 0)', !!B1.brk && B1.brk.act === null && B1.brk.hitstun > 0 && !!B2.brk && B2.brk.act === null && B2.brk.hitstun > 0, JSON.stringify({ B1: B1.brk, B2: B2.brk }));
  check('M1-HIT-04d (guard): a bury hit on an airborne Stick (bkb 30) or with tumble KB (bkb 100) is a normal hit (no "buried" action; hitstun / tumble)', AIR.type0 !== 'buried' && AIR.hitstun > 0 && TUM.type0 !== 'buried' && TUM.tumble, JSON.stringify({ AIR, TUM }));
  const pose = tryVal(() => { const g = boot(); ground(g); const v = p(g, 0), ap = g.opt('actionPose'); const out = {}; for (const t of ['buried', 'asleep', 'shieldbreak', 'knockdown']) { v.action = { type: t, t: 5, dur: 100 }; out[t] = JSON.stringify(ap(v)); } return out; });
  check('M1-HIT-04d: actionPose gives "buried" its own pose (not null, differs from asleep / shieldbreak / knockdown)', !!pose && pose.buried !== 'null' && pose.buried !== undefined && ['asleep', 'shieldbreak', 'knockdown'].every(t => pose[t] !== pose.buried), JSON.stringify(pose));
}

// ---------- 209. ROADMAP M1-HIT-04e: fire and darkness hit visuals (spec run e60b00a) ----------
// Measured at e60b00a: applyHit's hit-spark 'particles' event carries pal = null for every non-special hit, whatever opts.effect says.
// Spec: FIRE_PAL = ['#ff7a1a', '#ffd23f', '#fff4c2'] for opts.effect 'fire', DARK_PAL = ['#6a2bb0', '#20103a', '#c9a0ff'] for 'darkness';
// presentation only (the effect changes no damage / KB / hitlag).
{
  const spark = eff => tryVal(() => { const g = boot(); ground(g); const a = p(g, 1), v = p(g, 0); a.x = v.x + 30; g.opt('simEvents').length = 0;
    g.opt('applyHit')(a, v, 8, 30, 361, 50, eff ? { effect: eff } : {}); const ev = g.opt('simEvents').filter(e => e[0] === 'particles' && e[1].length >= 5).pop();
    return { pal: ev ? ev[1][4] : 'none', hp: v.hp, kb: +v.lastKB.toFixed(3), hs: v.hitstop }; });
  const N = spark(), F = spark('fire'), D = spark('darkness');
  check('M1-HIT-04e: a fire hit\'s hit-spark particles use FIRE_PAL [#ff7a1a, #ffd23f, #fff4c2], a darkness hit\'s DARK_PAL [#6a2bb0, #20103a, #c9a0ff]; damage, KB and hitlag equal a plain hit\'s',
    !!F && !!D && !!N && JSON.stringify(F.pal) === JSON.stringify(['#ff7a1a', '#ffd23f', '#fff4c2']) && JSON.stringify(D.pal) === JSON.stringify(['#6a2bb0', '#20103a', '#c9a0ff']) && [F, D].every(x => x.hp === N.hp && x.kb === N.kb && x.hs === N.hs), JSON.stringify({ N, F, D }));
  check('M1-HIT-04e (guard): a plain non-special hit keeps pal null', !!N && N.pal === null, JSON.stringify(N));
}

// ---------- 210. ROADMAP M1-ART-02a: status effect visuals for sleep / freeze / stun / bury (spec run e60b00a) ----------
// Measured at e60b00a: drawStick draws nothing extra for the actions 'asleep', 'frozen', 'stunned', 'buried' (only shield-break stars).
// Spec (shapes, not colour only; owner 2026-12-08): asleep = three fillText('Z'); frozen = an ice block, a path stroked '#bfefff' (rect
// p.x - 24, p.y - 80 + leg.drop, 48 x 120); stunned = four 3 x 3 fillRect sparks orbiting the head; buried = a dirt mound
// fillRect(p.x - 28, p.y + 34, 56, 8). The test forces the action, so it does not need M1-HIT-04b / c / d to have landed.
{
  const look = type => tryVal(() => { const texts = [], strokes = [], rects = []; const g = boot(1280, 720, { texts, strokes, rects }); ground(g);
    const v = p(g, 0); if (type) v.action = { type, t: 5, dur: 100 }; texts.length = 0; strokes.length = 0; rects.length = 0; g.render();
    return { z: texts.filter(t => t[0] === 'Z').length, ice: strokes.filter(c => c === '#bfefff').length, sparks: rects.filter(r => r[2] === 3 && r[3] === 3).length,
      mound: rects.filter(r => Math.abs(r[0] - (v.x - 28)) < 0.01 && Math.abs(r[1] - (v.y + 34)) < 0.01 && r[2] === 56 && r[3] === 8).length }; });
  const N = look(null), A = look('asleep'), F = look('frozen'), S = look('stunned'), B = look('buried');
  check('M1-ART-02a: status visuals: asleep draws 3 "Z" texts, frozen strokes an ice block in #bfefff, stunned draws 4 orbiting 3x3 sparks, buried draws the 56x8 dirt mound at (x - 28, y + 34); a player in no action draws none of them',
    !!N && !!A && !!F && !!S && !!B && N.z === 0 && N.ice === 0 && N.sparks === 0 && N.mound === 0 && A.z === 3 && F.ice >= 1 && S.sparks === 4 && B.mound === 1 && A.ice + A.sparks + A.mound === 0, JSON.stringify({ N, A, F, S, B }));
}

// ---------- 211. ROADMAP M1-CPU-10a: training "Tech" option (spec run e60b00a) ----------
// Measured at e60b00a: a training CPU's tech on a tumble landing is the level's random roll (onLand `cpuTech`); there is no option.
// Spec: training.tech in TRAINING_TECH = ['cpu', 'none', 'place', 'left', 'right'] (default 'cpu' = unchanged), pause button 'p-tech'
// ("Tech: <mode>", training only, reset to 'cpu' by startMatch, in MENU_ITEMS.paused after 'p-input'); for the training CPU:
// none = knockdown, place = tech, left / right = techroll dir -1 / +1, every time.
{
  const land = mode => { const g = bootTraining('stand'); const tr = g.opt('training'); if (tr && mode) tr.tech = mode; const v = p(g, 1), pl = g.platforms()[0]; const out = [];
    for (let k = 0; k < 20; k++) {
      v.action = null; v.x = pl.x + pl.w / 2 + 80; v.y = pl.y - 40 - 20; v.vx = 0; v.vy = 4; v.kbVx = 0; v.kbVy = 0; v.onGround = false; v.tumble = true; v.hitstun = 10; v.techT = 0; v.hitstop = 0;
      let r = 'air'; for (let f = 0; f < 30; f++) { g.update(); if (v.onGround) { r = v.action ? v.action.type + (v.action.dir ? ':' + v.action.dir : '') : 'none'; break; } }
      out.push(r); }
    const c = {}; out.forEach(r => { c[r] = (c[r] || 0) + 1; }); return c; };
  const L = land('left'), R = land('right'), P = land('place'), K = land('none');
  const ui = tryVal(() => { const g = bootTraining('stand'); const tr = g.opt('training'); const def = tr.tech; g.tapBtn('p-tech'); const one = tr.tech, label = g.el('p-tech').textContent;
    g.startMatch({ mode: 'training', countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1 } }); return { def, one, label, reset: tr.tech, list: g.opt('TRAINING_TECH'), MI: g.opt('MENU_ITEMS').paused }; });
  check('M1-CPU-10a: training Tech option: 20 tumble landings of the training CPU give techroll:-1 x20 for "left", techroll:1 x20 for "right", tech x20 for "place", knockdown x20 for "none"; training.tech defaults to "cpu", p-tech steps it to "none" ("Tech: none"), startMatch resets it, TRAINING_TECH lists the 5 modes, MENU_ITEMS.paused has p-tech',
    L['techroll:-1'] === 20 && R['techroll:1'] === 20 && P.tech === 20 && K.knockdown === 20 && !!ui && ui.def === 'cpu' && ui.one === 'none' && ui.label === 'Tech: none' && ui.reset === 'cpu' && JSON.stringify(ui.list) === JSON.stringify(['cpu', 'none', 'place', 'left', 'right']) && ui.MI.includes('p-tech'),
    JSON.stringify({ L, R, P, K, ui }));
}

// ---------- 212. ROADMAP M1-ART-02b: electric hits flash a skeleton during hitlag (spec run e60b00a) ----------
// Measured at e60b00a: an electric hit (opts.electric) only lengthens hitlag x1.5; nothing is drawn differently. Melee: the victim's
// skeleton flickers during the hitlag of an electric hit. Spec: applyHit sets victim.zap = !!opts.electric on the normal hit path;
// drawStick strokes skeleton lines in '#fffde0' while p.zap && p.hitstop > 0 && p.hitstun > 0, on frames where floor(hitstop / 2) is even.
{
  const zap = electric => tryVal(() => { const strokes = []; const g = boot(1280, 720, { strokes }); ground(g); const a = p(g, 1), v = p(g, 0); a.x = v.x + 30;
    g.opt('applyHit')(a, v, 10, 30, 361, 60, electric ? { electric: true } : {}); const H = v.hitstop; let on = 0, after = 0;
    for (let f = 0; f < 40 && v.hitstop > 0; f++) { strokes.length = 0; g.render(); if (strokes.includes('#fffde0')) on++; g.update(); }
    for (let f = 0; f < 3; f++) { strokes.length = 0; g.render(); if (strokes.includes('#fffde0')) after++; g.update(); }
    return { H, on, after }; });
  const E = zap(true), N = zap(false);
  check('M1-ART-02b: an electric hit (10 dmg) draws the #fffde0 skeleton on some but not all of its hitlag frames (flicker) and on none after; a plain hit never draws it',
    !!E && !!N && E.on > 0 && E.on < E.H && E.after === 0 && N.on === 0 && N.after === 0, JSON.stringify({ E, N }));
}

// ---------- 213. ROADMAP M1-MOV-09: moonwalk (spec run 8c9e894; reviewer decision on the slide conflict, owner decision 33) ----------
// Measured at 8c9e894: a touch-stick rotation forward -> down-forward -> down -> down-back during Stick's initial dash starts 'slide' on the
// down-forward frame (downEdge with |vx| >= 0.7 x dash); without the slide the stick at (0, 1) ends the dash (mx 0) and the down-back
// frame starts a dash-back that turns the player around. The moonwalk code in the dash branch can never run (facing is flipped first).
// Spec: an ANALOG stick below STICK.tilt during an initial dash (dashT > 0, not running) is the moonwalk zone: no slide, no dash end,
// facing kept; stick on the back side (|x| > 0.25) accelerates backward MOONWALK_ACCEL 1.5 / update up to dash x 0.5; at most MOONWALK_MAX 20 updates.
{
  const rot = (backFrames, pre = 2) => tryVal(() => { const g = boot(); ground(g); const a = p(g, 0), main = g.platforms()[0]; a.x = main.x + main.w / 2; a.facing = 1; a.vx = 0;
    g.setJoy(0, 0); steps(g, 3); const seq = [];
    for (let i = 0; i < pre; i++) seq.push([1, 0]); seq.push([0.7, 0.7], [0, 1]); for (let i = 0; i < backFrames; i++) seq.push([-0.7, 0.7]);
    let maxX = -1e9, faced = true, acts = new Set(); const x0 = a.x;
    for (const [x, y] of seq) { g.setJoy(x, y); g.update(); maxX = Math.max(maxX, a.x); if (a.facing !== 1) faced = false; if (a.action) acts.add(a.action.type); }
    g.setJoy(0, 0); return { fwd: Math.round(maxX - x0), back: Math.round(maxX - a.x), faced, acts: [...acts], vx: +a.vx.toFixed(2) }; });
  const M = rot(16);
  check('M1-MOV-09: a touch-stick rotation during Stick\'s initial dash (2 updates at (1, 0), then (0.7, 0.7), (0, 1), 16 updates at (-0.7, 0.7)) moonwalks: facing stays 1 every update, no action starts (no slide), and the player ends >= 20 units behind the furthest point it reached',
    !!M && M.faced && M.acts.length === 0 && M.back >= 20, JSON.stringify(M));
  const run = tryVal(() => { const g = boot(); ground(g); const a = p(g, 0), main = g.platforms()[0]; a.x = main.x + 100; a.facing = 1; g.setJoy(0, 0); steps(g, 3);
    g.setJoy(1, 0); steps(g, 16); const running = !!a.running; g.setJoy(0.7, 0.7); g.update(); const act = a.action ? a.action.type : null; g.setJoy(0, 0); return { running, act }; });
  check('M1-MOV-09 (guard): an analog down-forward while RUNNING (16 updates at (1, 0)) still starts the slide', !!run && run.running && run.act === 'slide', JSON.stringify(run));
}

// ---------- 214. ROADMAP M1-CPU-10b: training "DI" option (spec run 8c9e894) ----------
// Measured at 8c9e894: a training dummy (cpuMode 'stand') never DIs (cpuThink's DI dice skip `dummy`); there is no DI option.
// Spec: training.di in TRAINING_DI = ['cpu', 'none', 'in', 'out'] (default 'cpu' = unchanged), pause button 'p-di' ("DI: <mode>",
// training only, reset to 'cpu' by startMatch, in MENU_ITEMS.paused after 'p-tech'); while the training CPU has diPending:
// in = full stick toward the opponent (horizontal), out = away, none = neutral; any cpuMode.
{
  const launch = (mode, cpuMode) => tryVal(() => { const g = bootTraining(cpuMode); const tr = g.opt('training'); if (mode) tr.di = mode; const a = p(g, 0), v = p(g, 1);
    a.x = v.x - 30; a.facing = 1; v.hp = 60; g.opt('applyHit')(a, v, 10, 60, 45, 100); for (let f = 0; f < 30 && v.hitstop > 0; f++) g.update();
    return Math.round(Math.atan2(-v.kbVy, v.kbVx) * 180 / Math.PI * 10) / 10; });
  const A = {}; for (const cm of ['stand', 'cpu']) A[cm] = { none: launch('none', cm), in: launch('in', cm), out: launch('out', cm) };
  const base = launch(null, 'stand');
  const ui = tryVal(() => { const g = bootTraining('stand'); const tr = g.opt('training'); const def = tr.di; g.tapBtn('p-di'); const one = tr.di, label = g.el('p-di').textContent;
    g.startMatch({ mode: 'training', countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1 } }); return { def, one, label, reset: tr.di, list: g.opt('TRAINING_DI'), MI: g.opt('MENU_ITEMS').paused }; });
  const ok = cm => { const r = A[cm]; return !!r && r.none !== undefined && Math.abs(r.none - base) < 0.05 && r.in > r.none + 5 && r.out < r.none - 5; };
  check('M1-CPU-10b: training DI option: a 45-degree hit (10 dmg, bkb 60) launches the training CPU (cpuMode stand and cpu) > 5 degrees higher with "in" (stick toward the attacker) and > 5 degrees lower with "out" than with "none" (= the dummy\'s launch today); training.di defaults to "cpu", p-di steps it to "none" ("DI: none"), startMatch resets it, TRAINING_DI lists the 4 modes, MENU_ITEMS.paused has p-di right after p-tech',
    ok('stand') && ok('cpu') && !!ui && ui.def === 'cpu' && ui.one === 'none' && ui.label === 'DI: none' && ui.reset === 'cpu' && JSON.stringify(ui.list) === JSON.stringify(['cpu', 'none', 'in', 'out']) && ui.MI.indexOf('p-di') === ui.MI.indexOf('p-tech') + 1 && ui.MI.indexOf('p-tech') > 0,
    JSON.stringify({ base, A, ui }));
}

// ---------- 215. ROADMAP M1-CPU-09a: the CPU avoids a covered ledge getup at level >= 7 (spec run 8c9e894) ----------
// Measured at 8c9e894: cpuThink's ledge branch picks getup / roll / attack / jump uniformly at every level, whether or not the
// opponent stands ready at the ledge (level 10, covered: getup + attack about half of 40 trials).
// Spec: "covered" = the opponent is on the ground, actionable (actionable(t)) and within LEDGE_COVER_X 90 units of the ledge corner
// on the stage side; a covered level >= 7 CPU picks only roll or jump. Level <= 6 and uncovered ledges keep the 4-way pick.
{
  const pick = (L, covered) => { const out = {}; for (let k = 0; k < 40; k++) { const r = tryVal(() => {
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(false); ground(g);
      const h = p(g, 0), c = p(g, 1), main = g.platforms()[0];
      c.x = main.x - 10; c.y = main.y - 10; c.vy = 2; c.vx = 0; c.onGround = false; c.action = null; c.hp = 50; g.update();
      h.x = covered ? main.x + 45 : main.x + main.w - 60; h.facing = -1; h.vx = 0; g.setCpu(true);
      for (let f = 0; f < 120; f++) { g.update(); h.x = covered ? main.x + 45 : main.x + main.w - 60; h.vx = 0; if (!c.ledge) return c.action ? c.action.type : 'drop'; }
      return 'stay'; }); out[r] = (out[r] || 0) + 1; } return out; };
  const C9 = pick(9, true), C3 = pick(3, true), U10 = pick(10, false);   // spec run e17af88: level 9 for the covered case (level 10 ledge-dashes when covered, M1-CPU-09b section 219)
  const n = (o, k) => o[k] || 0;
  check('M1-CPU-09a: with the opponent standing ready 45 units in from the ledge, a level 9 CPU leaves the ledge by ledgeroll or ledgejump in 40 / 40 trials (no ledgegetup, no ledgeattack); a level 3 CPU still uses ledgegetup or ledgeattack; with the opponent across the stage a level 10 CPU uses all four options',
    !!C9 && n(C9, 'ledgeroll') + n(C9, 'ledgejump') === 40 && n(C3, 'ledgegetup') + n(C3, 'ledgeattack') > 0 && ['ledgegetup', 'ledgeroll', 'ledgeattack', 'ledgejump'].every(k => n(U10, k) > 0),
    JSON.stringify({ C9, C3, U10 }));
}

// ---------- 216. ROADMAP M1-CPU-10c: training "OoS" option (spec run e17af88) ----------
// Measured at e17af88: a training dummy in cpuMode 'shield' holds shield forever: after a blocked jab it is still shielding
// 20 updates after its shieldstun ends; there is no out-of-shield option. Spec: training.oos in TRAINING_OOS =
// ['none', 'grab', 'roll', 'spotdodge', 'jump'] (default 'none' = unchanged), pause button 'p-oos' ("OoS: <mode>", training only,
// reset to 'none' by startMatch, in MENU_ITEMS.paused right after 'p-di'); with cpuMode 'shield', on the first update after a
// shieldstun ends the dummy does the option once: grab (Z), roll AWAY from the opponent, spot dodge, jump (jumpsquat).
{
  const oos = (mode, cpuMode = 'shield') => tryVal(() => { const g = bootTraining(cpuMode); const tr = g.opt('training'); if (mode) tr.oos = mode; const a = p(g, 0), c = p(g, 1);
    a.x = c.x - 40; a.facing = 1; c.facing = -1; steps(g, 5); const sh = c.shielding; g.startAttack(a, 'jab'); const x0 = c.x;
    let stun = false, end = -1, first = null; const acts = [];
    for (let f = 0; f < 45; f++) { g.update(); if (c.shieldStun > 0) stun = true; if (stun && end < 0 && c.shieldStun === 0) end = f;
      const s = c.action ? c.action.type : c.jumpsquat > 0 || !c.onGround ? 'jump' : c.shielding ? 'shield' : 'idle';
      if (end >= 0 && f > end && f <= end + 3 && s !== 'shield' && !first) first = s; if (end >= 0 && f === end + 20) acts.push(s); }
    return { sh, stun, first, late: acts[0] || null, dx: Math.round(c.x - x0) }; });
  const R = {}; for (const m of ['none', 'grab', 'roll', 'spotdodge', 'jump']) R[m] = oos(m);
  const st = oos('grab', 'stand');
  const ui = tryVal(() => { const g = bootTraining('stand'); const tr = g.opt('training'); const def = tr.oos; g.tapBtn('p-oos'); const one = tr.oos, label = g.el('p-oos').textContent;
    g.startMatch({ mode: 'training', countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1 } }); return { def, one, label, reset: tr.oos, list: g.opt('TRAINING_OOS'), MI: g.opt('MENU_ITEMS').paused }; });
  const ok = (r, k) => !!r && r.sh && r.stun && r.first === k;
  check('M1-CPU-10c: training OoS option: a shield dummy (cpuMode shield) that blocks a jab answers within 3 updates of its shieldstun ending with grab / roll (moving > 30 away from the attacker) / spotdodge / jump for "grab" / "roll" / "spotdodge" / "jump", and still shields 20 updates later for "none"; training.oos defaults to "none", p-oos steps it to "grab" ("OoS: grab"), startMatch resets it, TRAINING_OOS lists the 5 modes, MENU_ITEMS.paused has p-oos right after p-di',
    ok(R.grab, 'grab') && ok(R.roll, 'roll') && R.roll.dx > 30 && ok(R.spotdodge, 'spotdodge') && ok(R.jump, 'jump') && !!R.none && R.none.stun && R.none.first === null && R.none.late === 'shield'
    && !!ui && ui.def === 'none' && ui.one === 'grab' && ui.label === 'OoS: grab' && ui.reset === 'none' && JSON.stringify(ui.list) === JSON.stringify(['none', 'grab', 'roll', 'spotdodge', 'jump']) && ui.MI.indexOf('p-oos') === ui.MI.indexOf('p-di') + 1 && ui.MI.indexOf('p-di') > 0,
    JSON.stringify({ R, ui }));
  check('M1-CPU-10c (guard): a standing training dummy (cpuMode stand) never shields or acts after a jab hit, whatever the OoS option', !!st && !st.sh && st.first === null, JSON.stringify(st));
}

// ---------- 217. ROADMAP M1-CPU-08b: a level >= 8 CPU shield-drops through a soft platform (spec run e17af88) ----------
// Measured at e17af88: a CPU shielding (c.shielding set, c.cpu.shield forced every update) on the Battlefield left platform with the opponent
// 40-79 units away on the stage below leaves the platform straight out of its shield within 2 updates in only 3-4 / 40 trials at levels 5, 8 and 10
// (the random 10% drop flick). Melee: a good player shield-drops (a soft down press in shield) onto an
// opponent below. Spec: a level >= 8 CPU that is shielding on a soft platform, out of shieldstun, with the target > 30 below and
// < 160 away horizontally holds shield and the analog stick at (0, 0.7), inside SHIELD_DROP_Y, and presses nothing else.
{
  const sd = (L) => { const out = {}; for (let k = 0; k < 40; k++) { const r = tryVal(() => {
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'battlefield', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(false); ground(g);
      const h = p(g, 0), c = p(g, 1), side = g.platforms()[1];
      c.x = side.x + side.w / 2; c.y = side.y - 40; c.vx = 0; c.vy = 0; c.onGround = false; steps(g, 10);
      if (!c.onGround || !c.onSoft) return 'setup';
      h.x = c.x + 40 + k; h.facing = -1; c.facing = 1; c.shielding = true; g.setCpu(true);
      for (let f = 0; f < 40; f++) { if (c.cpu) c.cpu.shield = true; const was = c.shielding, gy = c.y; g.update(); h.x = c.x + 40 + k; h.vx = 0;
        if (!c.onGround) return (was && c.jumpsquat === 0 && !c.action && c.y >= gy) ? (f <= 2 ? 'fast' : 'later') : 'other'; }
      return 'none'; }); out[r] = (out[r] || 0) + 1; } return out; };
  const L8 = sd(8), L10 = sd(10), L5 = sd(5);
  check('M1-CPU-08b: a level 8 and a level 10 CPU shielding on a Battlefield side platform with the opponent on the stage below (40-79 units across) drop straight out of the shield (no jumpsquat, no action, moving down) within 2 updates in 40 / 40 trials',
    (L8.fast || 0) === 40 && (L10.fast || 0) === 40, JSON.stringify({ L8, L10 }));
  check('M1-CPU-08b (guard): a level 5 CPU in the same setup drops straight out of the shield within 2 updates in at most 10 / 40 trials (no shield drop below level 8)', (L5.fast || 0) <= 10 && !L5.setup, JSON.stringify(L5));
}

// ---------- 218. ROADMAP M1-CPU-04a: the CPU L-cancels by level (spec run e17af88) ----------
// Measured at e17af88: a CPU never presses shield during an aerial (cpuThink's neutral branch needs attackFrame 0), so it never
// L-cancels: 0 / 100 dairs landed at frame 8 at every level. ROADMAP M1-CPU-04: L-cancel rate 50 / 75 / 95 / 99% at levels 7 / 8 / 9 / 10.
// Spec: CPU_LCANCEL (exact name) = [0, 0, 0, 0, 0, 0, 0.5, 0.75, 0.95, 0.99] by level; one dice roll per aerial; the press (inp.shield
// for one update) comes when the feet are falling onto a platform top at most 4 x the fall speed below.
{
  const lc = (L) => tryVal(() => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(false); ground(g);
    const h = p(g, 0), c = p(g, 1), main = g.platforms()[0]; g.setCpu(true); let ok = 0, n = 0, cut = 0, dodge = 0;
    for (let k = 0; k < 100; k++) {
      h.x = main.x + 40; h.vx = 0; c.action = null; c.attackFrame = 0; c.attackType = null; c.hitstun = 0; c.hitstop = 0; c.shielding = false; c.lcancelT = 0;
      c.x = main.x + main.w / 2 + (k % 7) * 3; c.y = main.y - 40 - 24 - (k % 5); c.vx = 0; c.vy = 3; c.kbVx = 0; c.kbVy = 0; c.onGround = false; c.fastFalling = false; c.jumps = 1;
      g.startAttack(c, 'dair'); const l0 = c.lcancels || 0;
      for (let f = 0; f < 25 && !c.onGround; f++) { g.update(); h.x = main.x + 40; if (c.action && c.action.type === 'airdodge') dodge++; if (!c.onGround && !c.attackType) cut++; }
      if (c.onGround && c.action && c.action.type === 'landing') { n++; if ((c.lcancels || 0) > l0) ok++; }
      for (let f = 0; f < 30 && c.action; f++) { g.update(); h.x = main.x + 40; }   // let the landing lag run out (the CPU sees attackFrame 0 again)
    }
    return { ok, n, cut, dodge, rates: g.opt('CPU_LCANCEL') }; });
  const R = {}; for (const L of [5, 7, 8, 9, 10]) R[L] = lc(L);
  const okR = (r, lo, hi) => !!r && r.n === 100 && r.ok >= lo && r.ok <= hi && r.cut === 0 && r.dodge === 0;
  check('M1-CPU-04a: over 100 dairs landing with lag, a CPU L-cancels 35-65 at level 7, 60-90 at level 8, >= 85 at level 9, >= 95 at level 10 and 0 at level 5, never air-dodging or ending the aerial early; CPU_LCANCEL is [0, 0, 0, 0, 0, 0, 0.5, 0.75, 0.95, 0.99]',
    okR(R[5], 0, 0) && okR(R[7], 35, 65) && okR(R[8], 60, 90) && okR(R[9], 85, 100) && okR(R[10], 95, 100) && JSON.stringify(R[10].rates) === JSON.stringify([0, 0, 0, 0, 0, 0, 0.5, 0.75, 0.95, 0.99]),
    JSON.stringify(R));
}

// ---------- 219. ROADMAP M1-CPU-09b: a level 10 CPU ledge-dashes when the getup is covered (spec run e17af88) ----------
// Measured at e17af88: with the opponent standing ready 45 units in from the ledge (section 215's setup) a level 10 CPU never
// ledge-dashes: every trial ends in a ledge action (getup / roll / attack / jump). ROADMAP M1-CPU-09: level 10 uses ledge-dash.
// Spec (after M1-CPU-09a's `covered`): a covered level 10 CPU drops (stick down) at ledgeT 6, double-jumps toward the stage once
// its wall-jump window is closed (wallT 0), then air-dodges toward the stage at stick (0.9 x toward, 0.45) as soon as its feet are
// above the stage top: it wavelands onto the stage. Outcome 'ledgedash' = left the ledge with no ledge action and landed on the main
// stage in a 'landing' action within 60 updates.
{
  const ld = (L, covered) => { const out = {}; for (let k = 0; k < 40; k++) { const r = tryVal(() => {
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(false); ground(g);
      const h = p(g, 0), c = p(g, 1), main = g.platforms()[0];
      c.x = main.x - 10; c.y = main.y - 10; c.vy = 2; c.vx = 0; c.onGround = false; c.action = null; c.hp = 50; g.update();
      const hx = covered ? main.x + 45 : main.x + main.w - 60; h.x = hx; h.facing = -1; h.vx = 0; g.setCpu(true);
      let left = -1;
      for (let f = 0; f < 150; f++) { g.update(); h.x = hx; h.vx = 0;
        if (left < 0 && !c.ledge) { if (c.action) return c.action.type; left = f; }
        if (left >= 0 && c.onGround) return (c.x > main.x - 5 && c.x < main.x + main.w && c.action && c.action.type === 'landing' && f - left <= 60) ? 'ledgedash' : 'ground:' + (c.action ? c.action.type : 'none');
        if (left >= 0 && c.ledge) return 'regrab';
        if (left >= 0 && f - left > 60) return 'air'; }
      return 'stay'; }); out[r] = (out[r] || 0) + 1; } return out; };
  const C10 = ld(10, true), C9 = ld(9, true);
  check('M1-CPU-09b: with the opponent standing ready 45 units in from the ledge, a level 10 CPU ledge-dashes (drops with no ledge action, then lands on the stage in a waveland "landing" within 60 updates) in 40 / 40 trials; a level 9 CPU never does',
    (C10.ledgedash || 0) === 40 && !C9.ledgedash, JSON.stringify({ C10, C9 }));
}

// ---------- 220. ROADMAP M1-CPU-10d: training CPU mode "dashdance" (fox-trot practice) (spec run e17af88) ----------
// Measured at e17af88: the training CPU modes are stand / shield / jump / attack / cpu; none dash-dances, so a player cannot practise
// whiff-punishing a dash dance. Spec: cpuMode 'dashdance' (exact) between 'attack' and 'cpu' in the p-cpumode cycle; on the ground the
// dummy holds the stick fully right for 10 updates, then fully left for 10, and so on (M.frames, the CPU's update counter), never running.
{
  const dd = tryVal(() => { const g = bootTraining('dashdance'); const c = p(g, 1), main = g.platforms()[0]; c.x = main.x + main.w / 2; c.vx = 0; steps(g, 2);
    const x0 = c.x; let flips = 0, dash = 0, run = 0, maxD = 0, f0 = c.facing;
    for (let f = 0; f < 120; f++) { g.update(); if (c.facing !== f0) { flips++; f0 = c.facing; } if (c.dashT > 0 && !c.running) dash++; if (c.running) run++; maxD = Math.max(maxD, Math.abs(c.x - x0)); }
    return { flips, dash, run, maxD: Math.round(maxD), ground: c.onGround }; });
  const ui = tryVal(() => { const g = bootTraining('attack'); const tr = g.opt('training'); g.tapBtn('p-cpumode'); const one = tr.cpuMode, label = g.el('p-cpumode').textContent; g.tapBtn('p-cpumode'); return { one, label, two: tr.cpuMode }; });
  check('M1-CPU-10d: a training CPU in cpuMode "dashdance" turns >= 8 times in 120 updates, is in an initial dash (dashT > 0, not running) on >= 70% of them, never runs and stays within 80 units of its start; p-cpumode steps "attack" -> "dashdance" ("CPU: dashdance") -> "cpu"',
    !!dd && dd.flips >= 8 && dd.dash >= 84 && dd.run === 0 && dd.maxD <= 80 && dd.ground && !!ui && ui.one === 'dashdance' && ui.label === 'CPU: dashdance' && ui.two === 'cpu', JSON.stringify({ dd, ui }));
}

// ---------- 221. ROADMAP M1-TECH-07: SDI out of a multi-hit move (reviewer test, spec run e17af88) ----------
// Melee: every hit of a multi-hit move (rapid jab, drill dair) gives its own hitlag and so its own SDI inputs; SDI away on every hitlag
// frame lets the victim escape before the last hit. The multi-hit move here is Stick's held-A jab -> jab2 -> rapidjab loop (M1-ATK-02c).
// The victim is the training CPU (cpuMode stand); a test-only wrapper around cpuThink gives it an SDI input away from the attacker on
// every hitlag update (as a human flicking the stick would), the rest of its input unchanged.
{
  const rj = (sdi) => tryVal(() => { const g = bootTraining('stand'); const a = p(g, 0), v = p(g, 1), main = g.platforms()[0];
    a.x = main.x + main.w / 2; a.facing = 1; v.x = a.x + 34; v.facing = -1; v.hp = 0; v.vx = 0;
    if (sdi) g.opt("(function(){ const orig = cpuThink; cpuThink = function(c, t) { orig(c, t); if (c.hitstop > 0 && c.hitstun > 0) c.input.sdi = { x: Math.sign(c.x - t.x) || 1, y: 0 }; }; })()");
    let hits = 0, prevHp = 0; const types = new Set();
    for (let f = 0; f < 90; f++) { g.keys.KeyJ = (f % 2 === 0) || f > 12; g.update(); if (a.attackType) types.add(a.attackType); if (v.hp > prevHp) hits++; prevHp = v.hp; }
    g.keys.KeyJ = false; return { hits, hp: v.hp, sdi: v.sdiCount || 0, types: [...types] }; });
  const N = rj(false), Y = rj(true);
  check('M1-TECH-07: SDI on every hitlag frame escapes a multi-hit move: Stick\'s held-A jab / jab2 / rapidjab lands >= 5 hits on a standing training CPU without SDI and fewer than half as many with SDI away on each hitlag update (>= 1 SDI step taken)',
    !!N && !!Y && N.types.includes('rapidjab') && N.hits >= 5 && Y.sdi >= 1 && Y.hits * 2 < N.hits, JSON.stringify({ N, Y }));
}

// ---------- 222. ROADMAP M1-CPU-03 (rest): the CPU's tech rate rises with its level (reviewer test, spec run e17af88) ----------
// ROADMAP M1-CPU-03 done when: tech rate level n+1 >= level n (5% tolerance). Measured at e17af88 over 120 tumble landings per level
// (FD, versus, CPU enabled): 5 17 28 30 49 59 83 91 93 100 %.
{
  const techRate = L => tryVal(() => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(false); ground(g);
    const h = p(g, 0), c = p(g, 1), pl = g.platforms()[0]; g.setCpu(true); let tech = 0, n = 0;
    for (let k = 0; k < 120; k++) {
      h.x = pl.x + 40; c.action = null; c.x = pl.x + pl.w / 2 + (k % 9) * 4; c.y = pl.y - 40 - 20; c.vx = 0; c.vy = 4; c.kbVx = 0; c.kbVy = 0; c.onGround = false; c.tumble = true; c.hitstun = 10; c.techT = 0; c.hitstop = 0; c.attackFrame = 0; c.attackType = null;
      for (let f = 0; f < 30; f++) { g.update(); h.x = pl.x + 40; if (c.onGround) { n++; if (c.action && /tech/.test(c.action.type)) tech++; break; } } }
    return n ? Math.round(tech / n * 100) : -1; });
  const R = []; for (let L = 1; L <= 10; L++) R.push(techRate(L));
  check('M1-CPU-03: over 120 tumble landings per level the CPU techs at a rate that never drops more than 5 points from one level to the next, level 1 <= 20%, level 10 >= 90%',
    R.every(r => r >= 0) && R.every((r, i) => i === 0 || r >= R[i - 1] - 5) && R[0] <= 20 && R[9] >= 90, R.join(' '));
}

// ---------- 223. ROADMAP M1-CPU-10e: training "Recover" option (high / low) (spec run e17af88; VERIFIED dd8c6db at spec run 7bcc32a) ----------
// Measured at e17af88: a standing training dummy put 100 units off the left ledge, 30 above the stage top, never recovers (falls
// 600+ below the stage); a training CPU in cpuMode 'cpu' always recovers the same way (double jump at once, peak about 138 above the
// stage top, lands on the stage). Spec: training.recover in TRAINING_RECOVER = ['none', 'high', 'low'] (default 'none' = unchanged),
// pause button 'p-rec' ("Recover: <mode>", training only, reset by startMatch, in MENU_ITEMS.paused right after 'p-oos'). With 'high' or
// 'low' any training CPU offstage (also a dummy) runs the CPU recovery: 'high' double-jumps as soon as it falls (no height limit),
// 'low' waits until it is 60 below the stage top before the double jump and the up-B; neither gives up (no recoverFail dice).
{
  const rec = (mode, cpuMode = 'stand', dx = 100) => tryVal(() => { const g = bootTraining(cpuMode); const tr = g.opt('training'); if (mode) tr.recover = mode; const h = p(g, 0), c = p(g, 1), main = g.platforms()[0];
    h.x = main.x + main.w - 60; c.x = main.x - dx; c.y = main.y - 30; c.vx = 0; c.vy = 0; c.kbVx = 0; c.kbVy = 0; c.onGround = false; c.jumps = c.s.airJumps; c.helpless = false; c.action = null; c.hitstun = 0; c.ledge = false;
    let ledge = false, low = -1e9, high = 1e9;
    for (let f = 0; f < 240; f++) { g.update(); h.x = main.x + main.w - 60; const feet = c.y + 40; low = Math.max(low, feet); high = Math.min(high, feet); if (c.ledge) ledge = true;
      if (low - main.y > 300) return { out: 'fell', low: Math.round(low - main.y) };
      if ((c.onGround && c.x > main.x && c.x < main.x + main.w && f > 5) || ledge) return { out: ledge ? 'ledge' : 'stage', low: Math.round(low - main.y), high: Math.round(high - main.y) }; }
    return { out: 'air', low: Math.round(low - main.y), high: Math.round(high - main.y) }; });
  const N = rec('none'), R = {}; for (const cm of ['stand', 'cpu']) for (const dx of [100, 160]) R[cm + dx] = { high: rec('high', cm, dx), low: rec('low', cm, dx) };
  const ui = tryVal(() => { const g = bootTraining('stand'); const tr = g.opt('training'); const def = tr.recover; g.tapBtn('p-rec'); const one = tr.recover, label = g.el('p-rec').textContent;
    g.startMatch({ mode: 'training', countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1 } }); return { def, one, label, reset: tr.recover, list: g.opt('TRAINING_RECOVER'), MI: g.opt('MENU_ITEMS').paused }; });
  const ok = r => !!r && !!r.high && !!r.low && r.high.out === 'stage' && r.high.low <= 20 && r.high.high <= -100 && (r.low.out === 'stage' || r.low.out === 'ledge') && r.low.low >= 60;
  check('M1-CPU-10e: training Recover option: a training CPU (cpuMode stand and cpu) 100 or 160 units off the ledge gets back with "high" (lands on the stage, feet never > 20 below the stage top, peak >= 100 above it) and with "low" (feet >= 60 below the stage top first, then the stage or the ledge); training.recover defaults to "none", p-rec steps it to "high" ("Recover: high"), startMatch resets it, TRAINING_RECOVER lists the 3 modes, MENU_ITEMS.paused has p-rec right after p-oos',
    Object.values(R).every(ok) && !!ui && ui.def === 'none' && ui.one === 'high' && ui.label === 'Recover: high' && ui.reset === 'none' && JSON.stringify(ui.list) === JSON.stringify(['none', 'high', 'low']) && ui.MI.indexOf('p-rec') === ui.MI.indexOf('p-oos') + 1 && ui.MI.indexOf('p-oos') > 0,
    JSON.stringify({ R, ui }));
  check('M1-CPU-10e (guard): a standing training dummy with the default Recover option does not recover (falls > 300 below the stage top)', !!N && N.out === 'fell', JSON.stringify(N));
}

// ---------- 224. ROADMAP M1-CPU-06a: a level >= 6 CPU hogs the ledge against a low recovery (spec run 99eca0c; draft by Harper) ----------
// Measured at 99eca0c: on FD with the opponent held helpless 70 units off the left ledge and 100 below the stage top (an up-B that
// has not reached the ledge yet), a CPU standing 60-294 units in from that ledge never grabs it: it runs to the edge (cpuThink's
// neutral branch steers toward an offstage target) and stops there or runs off and jumps back (the recovery branch double-jumps as
// soon as it falls). Spec: a dice per recovery (CPU_HOG by level); a hogging CPU dashes off the near edge, the recovery branch drifts
// it back for HOG_DRIFT updates with no jump / up-B so it catches the ledge, and the ledge branch holds the ledge while the target is
// still below. Outcome 'hog' = on the ledge within 60 updates and still on it at update 90; 'sd' = lost a stock in 240 updates.
{
  const hogRun = (L, k) => tryVal(() => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(false); ground(g);
    const h = p(g, 0), c = p(g, 1), main = g.platforms()[0];
    c.x = main.x + 60 + 6 * k; c.y = main.y - 40; c.vx = 0; c.vy = 0; c.kbVx = 0; c.kbVy = 0; c.onGround = true; c.action = null; c.facing = 1; c.shielding = false;
    const pin = () => { h.x = main.x - 70; h.y = main.y + 100; h.vx = 0; h.vy = -2; h.kbVx = 0; h.kbVy = 0; h.onGround = false; h.ledge = false; h.helpless = true; h.attackFrame = 0; h.action = null; h.hitstun = 0; };
    pin(); g.setCpu(true); const st = c.stocks; let first = -1;
    for (let f = 0; f < 90; f++) { pin(); g.update(); if (c.ledge && first < 0) first = f; }
    const held = c.ledge;
    for (let f = 0; f < 150; f++) g.update();
    return (first >= 0 && first <= 60 && held ? 'hog' : first >= 0 ? 'grab' : 'none') + (c.stocks < st ? '+sd' : '');
  });
  const hogN = L => { const o = {}; for (let k = 0; k < 40; k++) { const r = hogRun(L, k) || 'err'; o[r] = (o[r] || 0) + 1; } return o; };
  const H5 = hogN(5), H9 = hogN(9), H10 = hogN(10);
  const sdN = o => Object.keys(o).filter(k => k.includes('sd') || k === 'err').reduce((s, k) => s + o[k], 0);
  check('M1-CPU-06a: on FD with the opponent recovering helpless 70 off the ledge and 100 below the stage top, a level 9 CPU standing 60-294 in from that ledge grabs it within 60 updates and still holds it at update 90 in >= 20 / 40 trials, a level 10 CPU in >= 28 / 40, and neither self-destructs (no stock lost in 240 updates)',
    (H9.hog || 0) >= 20 && (H10.hog || 0) >= 28 && sdN(H9) === 0 && sdN(H10) === 0, JSON.stringify({ H9, H10 }));
  // Spec run 54f7f28: with M4-DET-01a-c applied on a scratch copy a level 5 CPU held the ledge by chance (a normal grab, no hog dice) in 1 of 40;
  // over 6 x 40 trials 1 such hold with those items, 0 at HEAD. The guard now allows 2 of 40 (level 9 needs >= 20).
  check('M1-CPU-06a (guard): a level 5 CPU in the same setup holds the ledge in at most 2 / 40 trials (no hog dice below level 6) and never self-destructs', (H5.hog || 0) <= 2 && sdN(H5) === 0, JSON.stringify(H5));
}

// ---------- 225. ROADMAP M1-CPU-04c: a level >= 8 CPU wavedashes out of shield after a blocked hit (spec run 99eca0c) ----------
// Setup: a training shield dummy blocks a jab and becomes a normal CPU of level L (cpuMode 'cpu', its shield held) as its shieldstun
// starts. Measured at 99eca0c: that CPU never air-dodges in the 20 updates after its shieldstun ends at any level
// (it keeps shielding, attacks, grabs or rolls). ROADMAP M1-CPU-04: "wavedash OoS when shield is pressured at level >= 8".
// Probe (scripted input at 99eca0c): jump, then on the first airborne update stick (-0.9 x toward, 0.45) + shield gives an
// 'airdodge' and a 'landing' slide 64-81 units away. Spec: one dice per blocked hit (CPU_WDOOS by level) on the first update after
// the shieldstun; a hit makes the CPU jump at once, then air-dodge down and away on its first airborne update.
// Outcome 'wd' = an 'airdodge' then a 'landing' action within 20 updates of the shieldstun ending, feet never > 25 above the stage
// top, ending >= 30 units further from the attacker.
{
  const wdRun = L => tryVal(() => {
    const g = bootTraining('shield'); g.settings.cpuLevel = L; const tr = g.opt('training'); const a = p(g, 0), c = p(g, 1);
    a.x = c.x - 40; a.vx = 0; a.facing = 1; c.facing = -1; steps(g, 5);
    if (!c.shielding) return 'noshield';
    g.startAttack(a, 'jab'); const d0 = Math.abs(c.x - a.x), main = g.platforms()[0];
    let stun = false, end = -1, dodge = false, land = false, high = 0;
    for (let f = 0; f < 60; f++) { g.update();
      if (c.shieldStun > 0 && !stun) { stun = true; tr.cpuMode = 'cpu'; if (c.cpu) c.cpu.shield = true; }   // from here on a normal CPU of level L, still holding its shield
      if (stun && end < 0 && c.shieldStun === 0) end = f;
      if (end >= 0 && f <= end + 20) { const t = c.action ? c.action.type : ''; if (t === 'airdodge') dodge = true; if (dodge && t === 'landing') land = true; high = Math.max(high, main.y - (c.y + 40)); }
      if (end >= 0 && f === end + 20) break; }
    if (!stun) return 'nostun';
    return dodge && land && high <= 25 && Math.abs(c.x - a.x) - d0 >= 30 ? 'wd' : dodge ? 'dodge' : 'other';
  });
  const wdN = L => { const o = {}; for (let k = 0; k < 40; k++) { const r = wdRun(L) || 'err'; o[r] = (o[r] || 0) + 1; } return o; };
  const W5 = wdN(5), W8 = wdN(8), W10 = wdN(10);
  check('M1-CPU-04c: after blocking a jab, a level 10 CPU wavedashes out of shield (air dodge, then a landing slide >= 30 units away from the attacker, feet never > 25 above the stage, within 20 updates of the shieldstun ending) in >= 24 / 40 trials and a level 8 CPU in 6-26 / 40; CPU_WDOOS is [0, 0, 0, 0, 0, 0, 0, 0.4, 0.6, 0.8]',
    (W10.wd || 0) >= 24 && (W8.wd || 0) >= 6 && (W8.wd || 0) <= 26 && JSON.stringify(tryVal(() => boot().opt('CPU_WDOOS'))) === JSON.stringify([0, 0, 0, 0, 0, 0, 0, 0.4, 0.6, 0.8]), JSON.stringify({ W8, W10 }));
  check('M1-CPU-04c (guard): a level 5 CPU in the same setup never wavedashes out of shield (and the setup blocks the jab in >= 35 / 40 trials)', !W5.wd && (W5.noshield || 0) + (W5.nostun || 0) + (W5.err || 0) <= 5, JSON.stringify(W5));
}

// ---------- 226. ROADMAP M1-CPU-10f: training CPU mode "runaway" (spec run 99eca0c) ----------
// Measured at 99eca0c: no training cpuMode runs away (ROADMAP M1-CPU-10 "run away"). Probe (scripted input at 99eca0c): full stick away
// from the player while more than 60 units from the stage edge on that side, else stick 0: on Battlefield it runs, stops 41 units
// from the edge and never leaves the ground. Spec: cpuMode 'runaway' (exact) after 'cpu' at the end of the p-cpumode cycle.
{
  const ra = side => tryVal(() => { const g = bootTraining('runaway'); const h = p(g, 0), c = p(g, 1), main = g.platforms()[0];
    c.x = main.x + main.w / 2; c.vx = 0; h.x = c.x - side * 100; h.vx = 0; const x0 = c.x;
    let minEdge = 1e9, air = 0, run = 0, maxD = 0;
    for (let f = 0; f < 150; f++) { g.update(); minEdge = Math.min(minEdge, c.x - main.x, main.x + main.w - c.x); if (!c.onGround) air++; if (c.running) run++; maxD = Math.max(maxD, (c.x - x0) * side); }
    return { minEdge: Math.round(minEdge), air, run, maxD: Math.round(maxD) }; });
  const R = { right: ra(1), left: ra(-1) };
  const ui = tryVal(() => { const g = bootTraining('cpu'); const tr = g.opt('training'); g.tapBtn('p-cpumode'); const one = tr.cpuMode, label = g.el('p-cpumode').textContent; g.tapBtn('p-cpumode'); return { one, label, two: tr.cpuMode }; });
  const ok = r => !!r && r.run > 0 && r.maxD >= 200 && r.minEdge >= 30 && r.air === 0;
  check('M1-CPU-10f: a training CPU in cpuMode "runaway" with the player 100 units to one side runs (running seen) >= 200 units away from it within 150 updates, stops >= 30 units short of the stage edge and never leaves the ground, for both sides; p-cpumode steps "cpu" -> "runaway" ("CPU: runaway") -> "stand"',
    ok(R.right) && ok(R.left) && !!ui && ui.one === 'runaway' && ui.label === 'CPU: runaway' && ui.two === 'stand', JSON.stringify({ R, ui }));
}

// ---------- 227. ROADMAP M1-CPU-04b: a level >= 7 CPU dash-dances at the edge of range (spec run 99eca0c) ----------
// Measured at e17af88 and 99eca0c: a CPU facing a passive opponent walks straight in: placed 185 units away on FD it is in an initial
// dash (dashT > 0, not running) 80-220 units from the opponent on 0% of its first 120 updates at every level. ROADMAP M1-CPU-04:
// "dash-dance at the edge of the opponent's range > 20% of frames at level 10". Spec: at level >= 7, when both are grounded 90-200
// apart and no cooldown runs, a dice (CPU_DD by level) starts a dash-dance window of DD_MIN + 0..49 updates (dash toward the opponent
// 8 updates, away 8, no jumps); the window ends early if the opponent comes within 80 or the CPU leaves the ground; every dice and
// every window end starts a DD_COOL (90; 60 broke section 200) cooldown in which the CPU approaches as before, so it still reaches a passive opponent.
{
  const ddRun = (L, k) => tryVal(() => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(true); ground(g);
    const h = p(g, 0), c = p(g, 1), main = g.platforms()[0]; const hx = main.x + 150 + 6 * k;
    c.x = hx + 185; c.y = main.y - 40; c.vx = 0; c.vy = 0; c.onGround = true; c.action = null; c.attackFrame = 0; c.shielding = false; c.facing = -1;
    let dd = 0, near = -1;
    for (let f = 0; f < 200; f++) { h.x = hx; h.vx = 0; g.update(); const ad = Math.abs(h.x - c.x);
      if (f < 120 && c.onGround && c.dashT > 0 && !c.running && ad >= 80 && ad <= 220) dd++; if (near < 0 && ad < 90) near = f; }
    return { dd, near };
  });
  const ddL = L => { let dd = 0, n = 0, far = 0; for (let k = 0; k < 20; k++) { const r = ddRun(L, k); if (r) { dd += r.dd; n += 120; if (r.near < 0) far++; } else far++; } return { pct: n ? Math.round(1000 * dd / n) / 10 : -1, far }; };
  // Verify run at 8f134a6: one pass over the shared random sequence was fragile: over 30 seeds D7 ran 4.6-24.1% (mean 14), so a correct
  // edit elsewhere that only drew more numbers earlier (M1-CPU-06b) read 9.4%. Each level now pools 8 fixed seeds (8 x 20 trials), and
  // the seed is restored so later sections do not depend on this one.
  const ddP = L => { const saved = seed; let pct = 0, far = 0; for (let z = 0; z < 8; z++) { seed = 1000 + z * 7919; const r = ddL(L); pct += r.pct; far += r.far; } seed = saved; return { pct: Math.round(10 * pct / 8) / 10, far }; };
  const D5 = ddP(5), D7 = ddP(7), D10 = ddP(10);
  check('M1-CPU-04b: a CPU placed 185 units from a passive opponent on FD (8 seeds x 20 trials, pooled) spends >= 25% of its first 120 updates grounded in an initial dash 80-220 units away at level 10 and >= 10% at level 7, and still gets within 90 units within 200 updates in every trial; CPU_DD is [0, 0, 0, 0, 0, 0, 0.4, 0.55, 0.7, 0.85]',
    D10.pct >= 25 && D7.pct >= 10 && D10.far === 0 && D7.far === 0 && JSON.stringify(tryVal(() => boot().opt('CPU_DD'))) === JSON.stringify([0, 0, 0, 0, 0, 0, 0.4, 0.55, 0.7, 0.85]), JSON.stringify({ D7, D10 }));
  check('M1-CPU-04b (guard): a level 5 CPU in the same setup dash-dances at the edge of range on < 5% of updates and gets within 90 units in every trial', D5.pct >= 0 && D5.pct < 5 && D5.far === 0, JSON.stringify(D5));
}

// ---------- 228. ROADMAP M1-CPU-06b: a level >= 8 CPU jumps out and hits a high recovery with fair / bair (spec run 74448ec; draft by Harper) ----------
// Measured at 74448ec: on FD with the opponent held 100 units off the left ledge, feet 40 above the stage top (drifting back high, not
// helpless), a CPU standing 80-194 in from that ledge never hits it in 90 updates at levels 5, 8, 9 and 10 (it runs to the edge and the
// recovery branch brings it straight back). Probe (scripted input at 74448ec): run at the edge, short hop 45-60 units before it with the
// stick toward the target, press A with the stick toward it once |dx| < 45 and |dy| < 50: a fair hits targets 40-160 units out at that
// height. Spec: one dice per time the target is out there high (CPU_EDGEAIR by level); a ground branch runs to the near edge and short-hops
// out; an air branch (EDGEAIR_T updates) drifts at the target and presses A with the stick toward it, then the recovery branch returns.
// Outcome 'hit' = the target takes damage within 90 updates; '+sd' = the CPU lost a stock within 300 updates.
{
  const egRun = (L, k) => tryVal(() => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(false); ground(g);
    const h = p(g, 0), c = p(g, 1), main = g.platforms()[0];
    c.x = main.x + 80 + 6 * k; c.y = main.y - 40; c.vx = 0; c.vy = 0; c.onGround = true; c.action = null; c.facing = -1; c.shielding = false;
    const pin = () => { h.x = main.x - 100; h.y = main.y - 80; h.vx = 0; h.vy = 0; h.kbVx = 0; h.kbVy = 0; h.onGround = false; h.ledge = false; h.helpless = false; h.jumps = 0; h.attackFrame = 0; h.action = null; h.hitstun = 0; };
    pin(); g.setCpu(true); const st = c.stocks, hp0 = h.hp; let hit = -1;
    for (let f = 0; f < 300; f++) { if (hit < 0 && f < 90) pin(); g.update(); if (hit < 0 && h.hp > hp0) hit = f; }
    return (hit >= 0 && hit < 90 ? 'hit' : 'none') + (c.stocks < st ? '+sd' : '');
  });
  const egN = L => { const o = {}; for (let k = 0; k < 20; k++) { const r = egRun(L, k) || 'err'; o[r] = (o[r] || 0) + 1; } return o; };
  const E5 = egN(5), E8 = egN(8), E10 = egN(10);
  const bad = o => Object.keys(o).filter(k => k.includes('sd') || k === 'err').reduce((s, k) => s + o[k], 0);
  check('M1-CPU-06b: on FD with the opponent 100 units off the ledge and its feet 40 above the stage top, a level 10 CPU standing 80-194 in jumps out and hits it within 90 updates in >= 14 / 20 trials, a level 8 CPU in 4-16 / 20, and neither loses a stock in 300 updates; CPU_EDGEAIR is [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9]',
    (E10.hit || 0) >= 14 && (E8.hit || 0) >= 4 && (E8.hit || 0) <= 16 && bad(E10) === 0 && bad(E8) === 0 && JSON.stringify(tryVal(() => boot().opt('CPU_EDGEAIR'))) === JSON.stringify([0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9]), JSON.stringify({ E8, E10 }));
  check('M1-CPU-06b (guard): a level 5 CPU in the same setup never hits the high target and never loses a stock', !E5.hit && bad(E5) === 0, JSON.stringify(E5));
}

// ---------- 229. ROADMAP M1-CPU-06c: a level >= 7 CPU waits in from the ledge and punishes the getup / roll (spec run 74448ec; draft by Harper) ----------
// Measured at 74448ec: with the opponent hanging on the left ledge of FD for 30 updates (its ledge intangibility lasts LEDGE_INV 37) and then getting up (even trials) or rolling in
// (odd trials), a CPU that started 150-245 in stands anywhere from 45 units past the corner (offstage) to 32 in, and its first hit lands
// 30-130 updates after the option starts: within 8 updates of the end of the option's intangibility in about 1 / 20 trials at levels 5, 7
// and 10. Probe (scripted at 74448ec): a down-smash started when 8 or fewer intangible frames are left, from 50-74 units in, hits both the
// getup (ends 34 in) and the roll (ends 90 in) on their first vulnerable frame. Spec: one dice per hang (CPU_LPUNISH by level); the CPU
// walks to LEDGE_PUNISH_X (62) in from the corner and, once it has seen the option (the reactFrames-delayed view), C-stick down-smashes.
// Outcome 'punish' = the opponent takes damage no later than 8 updates after its intangibility ends; '+sd' = the CPU lost a stock.
{
  const lpRun = (L, k) => tryVal(() => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(false); ground(g);
    const h = p(g, 0), c = p(g, 1), main = g.platforms()[0];
    h.x = main.x - 10; h.y = main.y - 10; h.vy = 2; h.vx = 0; h.onGround = false; h.action = null; h.hp = 50; g.update();
    if (!h.ledge) return 'noledge';
    c.x = main.x + 150 + 5 * k; c.vx = 0; c.facing = -1; c.action = null; c.shielding = false; g.setCpu(true);
    const st = c.stocks; let hp0 = h.hp, hit = -1, inv = 99;
    for (let f = 0; f < 200; f++) {
      if (f === 30) { h.input = { move: k % 2 ? 0 : 1, stickX: k % 2 ? 0 : 1, stickY: 0, jumpPressed: false, attackPressed: false, shieldPressed: k % 2 === 1, specialPressed: false, down: false };
        if (!h.ledge || !g.opt('ledgeOptions')(h)) return 'nooption'; inv = h.action && h.action.inv ? h.action.inv[1] : 99; hp0 = h.hp; }
      g.update();
      if (f >= 30 && hit < 0 && h.hp > hp0) hit = f - 30;
    }
    return (hit >= 0 && hit <= inv + 8 ? 'punish' : 'none') + (c.stocks < st ? '+sd' : '');
  });
  const lpN = L => { const o = {}; for (let k = 0; k < 20; k++) { const r = lpRun(L, k) || 'err'; o[r] = (o[r] || 0) + 1; } return o; };
  const P5 = lpN(5), P7 = lpN(7), P10 = lpN(10);
  const bad = o => Object.keys(o).filter(k => k.includes('sd') || k === 'err' || k.startsWith('no')).reduce((s, k) => s + (k === 'none' ? 0 : o[k]), 0);
  check('M1-CPU-06c: with the opponent hanging on the ledge for 30 updates and then getting up or rolling in, a level 10 CPU hits it no later than 8 updates after the option\'s intangibility ends in >= 15 / 20 trials and a level 7 CPU in 6-17 / 20, never losing a stock; CPU_LPUNISH is [0, 0, 0, 0, 0, 0, 0.5, 0.65, 0.8, 0.95] and LEDGE_PUNISH_X is 62',
    (P10.punish || 0) >= 15 && (P7.punish || 0) >= 6 && (P7.punish || 0) <= 17 && bad(P10) === 0 && bad(P7) === 0 && JSON.stringify(tryVal(() => boot().opt('CPU_LPUNISH'))) === JSON.stringify([0, 0, 0, 0, 0, 0, 0.5, 0.65, 0.8, 0.95]) && tryVal(() => boot().opt('LEDGE_PUNISH_X')) === 62, JSON.stringify({ P7, P10 }));
  check('M1-CPU-06c (guard): a level 5 CPU in the same setup punishes the getup / roll in <= 4 / 20 trials and never loses a stock (setup: the opponent hangs and its option starts in every trial)', (P5.punish || 0) <= 4 && bad(P5) === 0, JSON.stringify(P5));
  // Spec run 048518d: the first edit (applied to a copy) waited for the whole hang, and an idle hanging target hangs LEDGE_HANG_MAX (300) updates,
  // so section 200 fell to 1.26x. The wait now ends once the target has hung LEDGE_INV + 8 updates; after that the CPU goes back to its old
  // behaviour and hits the hanging target (its ledge intangibility is over). Guard: an idle opponent that grabs the ledge and never acts is
  // hit before it auto-drops in >= 16 / 20 trials at level 10 (measured at 048518d without the item: see the detail).
  const hangRun = k => tryVal(() => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd', cpuLevel: 10 } }); g.settings.cpuLevel = 10; g.setCpu(false); ground(g);
    const h = p(g, 0), c = p(g, 1), main = g.platforms()[0];
    h.x = main.x - 10; h.y = main.y - 10; h.vy = 2; h.vx = 0; h.onGround = false; h.action = null; h.hp = 50; g.update();
    if (!h.ledge) return 'noledge';
    c.x = main.x + 150 + 5 * k; c.vx = 0; c.facing = -1; c.action = null; c.shielding = false; g.setCpu(true);
    const hp0 = h.hp;
    for (let f = 0; f < 290; f++) { g.update(); if (h.hp > hp0) return 'hit'; if (!h.ledge) return 'left'; }
    return 'none';
  });
  const H10 = {}; for (let k = 0; k < 20; k++) { const r = hangRun(k) || 'err'; H10[r] = (H10[r] || 0) + 1; }
  check('M1-CPU-06c (guard): a level 10 CPU hits an idle opponent hanging on the FD ledge (it never acts) before LEDGE_HANG_MAX ends the hang in >= 16 / 20 trials (the getup wait ends after LEDGE_INV + 8 updates of hang)', (H10.hit || 0) >= 16, JSON.stringify(H10));
}

// ---------- 230. ROADMAP M1-EDGE-07: window resize mid-match does not change the sim (reviewer test, spec run 74448ec) ----------
// The sim's world is WORLD_W x WORLD_H (constants); the resize handler only rebuilds `platforms` from them. A CPU-vs-CPU-like match
// (P2 CPU level 9, P1 idle) on each stage: the state after 600 updates is identical with and without 10 resize events in between.
{
  const hashRun = (stage, resizes) => tryVal(() => { seed = 777; const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage, cpuLevel: 9 } }); g.settings.cpuLevel = 9; g.setCpu(true);
    for (let f = 0; f < 600; f++) { if (resizes && f % 60 === 30) g.fire('resize', {}); g.update(); }
    return JSON.stringify(g.players.map(q => [q.x, q.y, q.vx, q.vy, q.hp, q.stocks, q.action ? q.action.type : null, q.attackType || null])) + JSON.stringify(g.platforms()); });
  const same = ['battlefield', 'fd'].map(st => { const a = hashRun(st, false), b = hashRun(st, true); return !!a && a === b; });
  check('M1-EDGE-07: on Battlefield and FD the state after 600 updates of a CPU match is identical with and without 10 window resize events in between', same.every(Boolean), JSON.stringify(same));
}

// ---------- 231. ROADMAP M1-EDGE-08: a pad unplugged mid-hold releases every input on the next update (reviewer test, spec run 74448ec) ----------
{
  const r = tryVal(() => { const pad = mkPad(), pads = [pad, null, null, null];
    const g = boot(1280, 720, { navigator: { maxTouchPoints: 0, getGamepads: () => pads } }); ground(g); const a = p(g, 0);
    pad.axes[0] = 0.5; [4, 5, 6, 7].forEach(i => { pad.buttons[i].pressed = true; pad.buttons[i].value = 1; }); steps(g, 10);
    const before = { shield: !!a.input.shield, move: a.input.move };
    pads[0] = null; pad.connected = false; g.fire('gamepaddisconnected', { gamepad: pad }); g.update();
    const i = a.input; return { before, after: { shield: !!i.shield, move: i.move, stickX: i.stickX, attackHeld: !!i.attackHeld, specialHeld: !!i.specialHeld, jump: !!i.jump, grab: !!i.grabPressed } }; });
  check('M1-EDGE-08: with the pad stick held right and the shoulder buttons held (shielding), unplugging the pad releases every input on the next update (no shield, stick 0, no held button)',
    !!r && r.before.shield && !r.after.shield && r.after.move === 0 && !r.after.stickX && !r.after.attackHeld && !r.after.specialHeld && !r.after.jump && !r.after.grab, JSON.stringify(r));
}

// ---------- 232. ROADMAP M1-EDGE-06: a hidden tab pauses a local match; no catch-up burst on return (spec run 74448ec) ----------
// Measured at 74448ec: nothing listens to `visibilitychange`; hiding the page for 5 s leaves the match 'playing' and the first frame back
// runs MAX_STEPS_PER_FRAME (4) updates (delta capped at 100 ms). Spec: document 'visibilitychange' with document.hidden pauses a
// 'playing' match (togglePause()) and resets lastTime, so the first frame back runs no update.
{
  const vis = tryVal(() => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1 } }); const loop = g.opt('loop');
    let t = 1000; for (let i = 0; i < 10; i++) { loop(t); t += 1000 / 60; }
    const m0 = g.opt('matchFrames'); g.doc.hidden = true; g.fireDoc('visibilitychange'); const hiddenState = g.state();
    t += 5000; g.doc.hidden = false; g.fireDoc('visibilitychange'); loop(t); const ran = g.opt('matchFrames') - m0;
    const menu = boot(1280, 720, { noStart: true }); const s0 = menu.state(); menu.doc.hidden = true; menu.fireDoc('visibilitychange'); menu.doc.hidden = false; menu.fireDoc('visibilitychange');
    return { hiddenState, after: g.state(), ran, menu: [s0, menu.state()] }; });
  check('M1-EDGE-06: hiding the page (visibilitychange, document.hidden) during a match pauses it (matchState "paused", still paused when shown again) and the first frame 5 s later runs no match update; on the title screen it changes nothing',
    !!vis && vis.hiddenState === 'paused' && vis.after === 'paused' && vis.ran === 0 && vis.menu[0] === vis.menu[1], JSON.stringify(vis));
}

// ---------- 233. ROADMAP M1-CPU-07a: a level >= 8 CPU tech-chases with a grab (spec run 74448ec) ----------
// Measured at 74448ec: when the opponent (80-175 units away on FD) techs in place or tech-rolls toward / away from the CPU, a CPU grabs
// or hits it within 8 updates of the end of its intangibility in 3-4 / 20 trials at levels 5, 8 and 10 (random neutral attacks). Probe (scripted at 74448ec):
// standing 25-45 units from where the tech ends (in place: its x; a tech roll: x + dir x 3.2 per moving frame left), facing it, a grab
// pressed when 3 frames of intangibility are left catches it in every case (7 or more frames early: whiffs). Spec: one dice per tech
// (CPU_TECHCHASE by level); while the opponent is in 'tech' / 'techroll' the CPU closes to TC_GAP (30) from its x, and once it has
// watched the tech for reactFrames updates, from the predicted end spot; it grabs when 3 intangible frames are left.
// Outcome 'chase' = the opponent is 'grabbed' or takes damage no later than 8 updates after its intangibility ends.
{
  const tcRun = (L, k) => tryVal(() => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(false); ground(g);
    const h = p(g, 0), c = p(g, 1), main = g.platforms()[0];
    h.x = main.x + 450; h.vx = 0; h.facing = 1; c.x = h.x + 80 + 5 * k; c.vx = 0; c.facing = -1; c.action = null; c.shielding = false; g.setCpu(true);
    const kind = k % 3; g.startAction(h, kind === 0 ? 'tech' : 'techroll', kind === 0 ? {} : { dir: kind === 1 ? 1 : -1 });
    const inv = (g.opt('ACTIONS')[h.action.type].inv || [0, 0])[1], hp0 = h.hp; let got = -1;
    for (let f = 0; f < 60; f++) { g.update(); if (got < 0 && ((h.action && h.action.type === 'grabbed') || h.hp > hp0)) got = f; }
    return got >= 0 && got <= inv + 8 ? 'chase' : 'none';
  });
  const tcN = L => { const o = {}; for (let k = 0; k < 20; k++) { const r = tcRun(L, k) || 'err'; o[r] = (o[r] || 0) + 1; } return o; };
  const T5 = tcN(5), T8 = tcN(8), T10 = tcN(10);
  check('M1-CPU-07a: when the opponent 80-175 units away techs in place or tech-rolls toward / away, a level 10 CPU grabs or hits it within 8 updates of the end of its intangibility in >= 13 / 20 trials and a level 8 CPU in 6-17 / 20; CPU_TECHCHASE is [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9] and TC_GAP is 30',
    (T10.chase || 0) >= 13 && (T8.chase || 0) >= 6 && (T8.chase || 0) <= 17 && !T10.err && !T8.err && JSON.stringify(tryVal(() => boot().opt('CPU_TECHCHASE'))) === JSON.stringify([0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9]) && tryVal(() => boot().opt('TC_GAP')) === 30, JSON.stringify({ T8, T10 }));
  check('M1-CPU-07a (guard): a level 5 CPU in the same setup catches the tech in <= 5 / 20 trials', (T5.chase || 0) <= 5 && !T5.err, JSON.stringify(T5));
}

// ---------- 234. ROADMAP M1-EDGE-09: multi-touch conflicts leave no stuck input (reviewer test, spec run 74448ec) ----------
// Synthetic touch sequences on the real touch elements (#joystick, #czone, #attack, #special, #shield, #zbtn, #jbtn): stick held while
// A and B are tapped together, a finger sliding from A onto B (its events stay on A), a third and fourth finger, a touchcancel on the
// stick and on B, a C-stick flick cancelled mid-move. After every finger is lifted, every touch input is released and P1's input
// two updates later holds nothing.
{
  const r = tryVal(() => {
    const g = boot(1280, 720, { touch: true }); ground(g); const a = p(g, 0);
    g.el('joystick').getBoundingClientRect = () => ({ left: 0, top: 500, width: 120, height: 120 });
    const T = (id, x = 0, y = 0) => ({ identifier: id, clientX: x, clientY: y });
    const ev = (el, type, ch, all) => (g.el(el)._L[type] || []).forEach(f => f({ preventDefault() {}, changedTouches: ch, touches: all || ch }));
    ev('joystick', 'touchstart', [T(1, 60, 560)]); ev('joystick', 'touchmove', [T(1, 100, 560)]);
    ev('attack', 'touchstart', [T(2)]); ev('special', 'touchstart', [T(3)]);   // A and B at once while the stick is held
    ev('shield', 'touchstart', [T(4)]); ev('zbtn', 'touchstart', [T(5)]); ev('jbtn', 'touchstart', [T(6)]);
    ev('czone', 'touchstart', [T(7, 900, 400)]); ev('czone', 'touchmove', [T(7, 940, 400)]);
    steps(g, 2); const held = { move: a.input.move, attack: !!g.touch.attack, shield: !!g.touch.shield, cs: !!g.touch.cstickHold };
    ev('attack', 'touchend', [T(2)]);   // slide from A to B: the finger's events stay on A, ends there
    ev('special', 'touchcancel', [T(3)]); ev('joystick', 'touchcancel', [T(1, 100, 560)]); ev('czone', 'touchcancel', [T(7, 940, 400)]);
    ev('shield', 'touchend', [T(4)]); ev('zbtn', 'touchend', [T(5)]); ev('jbtn', 'touchend', [T(6)]);
    steps(g, 2); const t = g.touch, i = a.input;
    return { held, touch: { attack: !!t.attack, special: !!t.special, shield: !!t.shield, grab: !!t.grab, jump: !!t.jump, cs: !!t.cstickHold, joy: !!g.opt('joyActive'), dx: g.opt('joyDx'), dy: g.opt('joyDy') },
      input: { move: i.move, shield: !!i.shield, attackHeld: !!i.attackHeld, specialHeld: !!i.specialHeld, jump: !!i.jump, cstickHeld: !!i.cstickHeld } };
  });
  const allOff = o => !!o && Object.values(o).every(v => !v);
  check('M1-EDGE-09: after a multi-touch sequence (stick + A + B together, A-to-B slide, six fingers, touchcancel on the stick, B and the C-stick) every touch input and P1\'s input are released once all fingers are up',
    !!r && r.held.move > 0 && r.held.attack && r.held.shield && allOff(r.touch) && allOff(r.input), JSON.stringify(r));
}

// ---------- 235. ROADMAP M1-CPU-07b: a level >= 9 CPU follows its down-throw with a short-hop aerial (spec run 9a7e996) ----------
// Harper's draft proposals/done/M1-CPU-07b.md (dash + ftilt) rewritten. Probe (scripted P1 input at 9a7e996, Stick on Stick, FD, no DI):
// after a dthrow at 20-50% the thrower is actionable on update 28 with the victim 74-76 units away, still airborne with 14 updates of
// hitstun; a short hop toward it with any aerial (nair / fair / uair) pressed 2-9 updates after the jump press hits it while it is still
// in hitstun in every case; a grounded dash + ftilt / dash attack / up-smash never does (the victim lands 85-93 away). From 55% the victim
// lands with its hitstun cleared (knockdown: the tech chase, M1-CPU-07a, covers it). Spec: one dice per grab (CPU_DTCOMBO by level,
// target percent DTC_LO..DTC_HI = 25..50) -> down-throw, then short hop toward the target and nair on the first airborne update.
// Outcome per trial: the CPU's throw was a dthrow AND the victim's 2nd hit landed while its hitstun was > 0 ('combo').
{
  const dtRun = (L, k) => tryVal(() => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(false); ground(g);
    const h = p(g, 0), c = p(g, 1), main = g.platforms()[0];
    c.x = main.x + main.w * (k % 2 ? 0.35 : 0.65); c.facing = k % 2 ? 1 : -1; h.x = c.x + 30 * c.facing; h.facing = -c.facing; h.hp = 25 + 5 * (k % 6);
    c.grabInfo = { victim: 0, timer: 200 }; g.startAction(c, 'hold'); g.startAction(h, 'grabbed', { by: 1 }); g.setCpu(true);
    const hits = []; let kind = null;
    let stunLand = false;   // spec run 14baf7e (M1-ENG-02e): a hit in the landing lag of a hitstun landing is still a true combo (Melee: the hitstun ends on landing, the victim cannot act during the landing lag)
    for (let f = 0; f < 120; f++) { const hs = h.hitstun > 0 || (stunLand && !!(h.action && h.action.type === 'landing')) ? 1 : 0, hp = h.hp, air = !h.onGround, hs0 = h.hitstun; g.update(); if (air && h.onGround && hs0 > 0) stunLand = true; else if (!(h.action && h.action.type === 'landing')) stunLand = false; if (!kind && c.action && c.action.type === 'throw') kind = c.action.kind; if (h.hp > hp) hits.push(hs); }
    return kind !== 'dthrow' ? 'other' : hits.length >= 2 && hits[1] > 0 ? 'combo' : 'none';
  });
  const dtN = L => { const o = {}; for (let k = 0; k < 24; k++) { const r = dtRun(L, k) || 'err'; o[r] = (o[r] || 0) + 1; } return o; };
  const D8 = dtN(8), D9 = dtN(9), D10 = dtN(10);
  check('M1-CPU-07b: holding a grabbed Stick at 25-50%, a level 10 CPU down-throws and lands a 2nd hit while the victim is still in hitstun in >= 15 / 24 trials and a level 9 CPU in 8-22 / 24; CPU_DTCOMBO is [0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.9], DTC_LO 25, DTC_HI 50',
    (D10.combo || 0) >= 15 && (D9.combo || 0) >= 8 && (D9.combo || 0) <= 22 && !D10.err && !D9.err && JSON.stringify(tryVal(() => boot().opt('CPU_DTCOMBO'))) === JSON.stringify([0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.9]) && tryVal(() => boot().opt('DTC_LO')) === 25 && tryVal(() => boot().opt('DTC_HI')) === 50, JSON.stringify({ D9, D10 }));
  check('M1-CPU-07b (guard): a level 8 CPU in the same setup lands a dthrow follow-up in hitstun in <= 8 / 24 trials (random throws and neutral attacks only)', (D8.combo || 0) <= 8 && !D8.err, JSON.stringify(D8));
}

// ---------- 236. ROADMAP M1-INP-02c: pad button bindings (settings.bindings.pad) (spec run 9a7e996) ----------
// Measured at 9a7e996: the pad buttons come only from PAD_LAYOUTS (padLayout(): GameCube or A/B swap); settings.bindings has keyboard sets
// only ('1p', '2p0', '2p1') and sanitizeSettings drops any other set. Spec: settings.bindings.pad = { attack | special | jump | grab: [button
// indices] } overrides the layout's list for that action (activePadMap()); sanitizeSettings keeps lists of 1-4 integers 0-15 other than
// 6, 7 (the analog shield triggers) and 9 (Start).
{
  const r = tryVal(() => {
    const out = {};
    let g = bootPad(); g.settings.bindings = { pad: { jump: [0], attack: [3] } }; ground(g); let a = p(g, 0); a.facing = 1;
    g.btn(0, true); g.update(); out.b0 = { jumpsquat: a.jumpsquat, air: !a.onGround, atk: a.attackType }; g.btn(0, false); steps(g, 40);
    g.btn(3, true); g.update(); g.btn(3, false); g.update(); out.b3 = a.attackType || null;
    g = bootPad(); g.settings.bindings = { pad: { jump: [0], attack: [3] } }; ground(g); a = p(g, 0);
    g.btn(2, true); g.update(); g.btn(2, false); g.update(); out.b2 = a.attackType || null;   // special keeps the layout's button 2
    const san = g.opt('sanitizeSettings'), srt = o => o ? JSON.stringify(Object.keys(o).sort().reduce((m, k) => (m[k] = o[k], m), {})) : 'null';   // key order does not matter
    out.keep = srt(san({ bindings: { pad: { jump: [0], attack: [3, 4] } } }).bindings.pad);
    out.drop = srt(san({ bindings: { pad: { jump: [9], attack: ['KeyJ'], grab: [1, 2, 3, 4, 5], special: [7], fly: [1] } } }).bindings.pad);
    out.round = srt(san(JSON.parse(JSON.stringify({ bindings: { pad: { grab: [4] } } }))).bindings.pad);
    out.map = JSON.stringify(tryVal(() => { g.settings.bindings = { pad: { grab: [4] } }; const m = g.opt('activePadMap')(); return [m.grab, m.attack, m.jump]; }) || null);
    return out;
  });
  check('M1-INP-02c: settings.bindings.pad = { jump: [0], attack: [3] } makes pad button 0 jump (no attack) and button 3 jab, button 2 still neutral B; sanitizeSettings keeps pad lists of 1-4 integer buttons 0-15 except 6, 7, 9 and drops the rest; activePadMap() = the layout with the pad bindings applied',
    !!r && r.b0.jumpsquat > 0 && !r.b0.atk && r.b3 === 'jab' && r.b2 === 'nspecial' && r.keep === '{"attack":[3,4],"jump":[0]}' && r.drop === '{}' && r.round === '{"grab":[4]}' && r.map === '[[4],[0],[1,3]]', JSON.stringify(r));
}

// ---------- 237. ROADMAP M1-INP-02d: analog pad triggers give a light shield (spec run 9a7e996) ----------
// ROADMAP M1-DEF-01 spec: "p.shieldPress 0.3-1.0 from analog triggers"; only the keyboard light key was built. Measured at 9a7e996: pad
// trigger 6 at value 0.45 (not pressed) raises a shield with input.shieldPress 1 (hard), radius 42 at 60 HP, same as a full press. Melee:
// the shield size, drain, damage and shieldstun follow the analog trigger depth (SmashWiki "Shield"). Spec: shieldPress = the deeper
// trigger value clamped to SHIELD_LIGHT_PRESS .. 1 when only a pad trigger holds the shield; a hard shield key or touch S stays 1.
{
  const run = (v, key) => tryVal(() => {
    const g = bootPad(); ground(g); const a = p(g, 0); a.shieldHP = 60;
    if (v) { g.pad.buttons[6].value = v; g.pad.buttons[6].pressed = false; }
    if (key) g.keys[key] = true;
    steps(g, 3); const press = a.input.shieldPress, radius = tryVal(() => g.opt('shieldRadius')(Object.assign({}, a, { shieldHP: 60 })));
    const hp0 = a.shieldHP; g.update(); const drain = +(hp0 - a.shieldHP).toFixed(4);
    return { sh: a.shielding, press: press === undefined ? null : +(+press).toFixed(3), radius: radius === undefined ? null : +radius.toFixed(2), drain };
  });
  const A45 = run(0.45), A100 = run(1), K = run(0.45, 'KeyL'), A20 = run(0.2);
  check('M1-INP-02d: pad trigger 6 at value 0.45 gives a light shield: shielding, input.shieldPress 0.45, radius > 50 at 60 HP and less drain than a full press; at value 1.0 shieldPress 1 (radius 42); the hard key KeyL with the trigger at 0.45 stays 1',
    !!A45 && !!A100 && !!K && A45.sh && A45.press === 0.45 && A45.radius > 50 && A45.drain < A100.drain && A100.press === 1 && A100.radius === 42 && K.press === 1, JSON.stringify({ A45, A100, K }));
  check('M1-INP-02d (guard): pad trigger 6 at value 0.2 (below STICK.trigger 0.3) raises no shield', !!A20 && A20.sh === false, JSON.stringify(A20));
}

// ---------- 238. ROADMAP M1-INP-02e: the Controls screen's Pad set captures pad buttons (spec run 048518d; Harper's draft) ----------
// Measured at 048518d: BIND_SETS is ['1p', '2p0', '2p1'] (keyboard only), MENU_ITEMS.controls is ['c-set', 'c-reset', 'c-back'] (a pad
// cannot even reach a row), pollPadButtons ignores bindCapture, and Start on the Controls screen (matchState 'menu') starts a match.
// Spec: a 'Pad' set (needs M1-INP-02c's PAD_BIND_ACTIONS / activePadMap) shows only the 4 pad rows; while a pad row captures, the first
// button pressed after every button was released (never 6 / 7 triggers, never 9 Start) is stored in settings.bindings.pad; Start cancels.
{
  const store = {}; const prevLS = globalThis.localStorage;
  globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const R = {};
  try {
    const g = bootPad({ noStart: true }), poll = () => g.opt('pollPadButtons')(), pb = () => JSON.stringify((g.settings.bindings && g.settings.bindings.pad) || null);
    g.tapBtn('m-controls');
    for (let k = 0; k < 4 && !/pad/i.test(g.el('c-set').textContent); k++) g.tapBtn('c-set');
    R.set = g.el('c-set').textContent; R.hideLeft = g.hidden('c-left'); R.showAtk = !g.hidden('c-attack') && !g.hidden('c-grab');
    R.nav = JSON.stringify((g.opt('MENU_ITEMS') || {}).controls || null);
    g.btn(0, true); poll(); g.tapBtn('c-attack'); poll(); poll(); R.heldA = pb();               // the A that opened the capture is still held: no bind
    g.btn(0, false); poll(); g.btn(3, true); poll(); R.atk = pb(); R.label = g.el('c-attack').textContent; R.cap1 = g.opt('bindCapture');
    g.btn(3, false); poll();
    g.tapBtn('c-jump'); poll(); g.btn(9, true); poll(); g.btn(9, false); poll(); R.startCancel = { cap: g.opt('bindCapture'), state: g.state(), open: !g.hidden('controls'), pad: pb() };
    g.tapBtn('c-grab'); poll(); g.btn(6, true); poll(); R.trig = pb(); g.btn(6, false); poll(); g.btn(4, true); poll(); g.btn(4, false); poll(); R.grab = pb();
    g.tapBtn('c-jump'); g.key('KeyO'); g.key('KeyO', false); R.keyIgnored = pb(); g.key('Escape'); R.escCap = g.opt('bindCapture');
    g.tapBtn('c-special'); poll(); g.btn(3, true); poll(); g.btn(3, false); poll(); R.warn = g.el('c-warn').textContent;
    const h = bootPad({ noStart: true }); R.saved = JSON.stringify(h.settings.bindings && h.settings.bindings.pad && h.settings.bindings.pad.attack);
    for (let k = 0; k < 4 && !/1P/i.test(g.el('c-set').textContent); k++) g.tapBtn('c-set');
    R.kbLeft = !g.hidden('c-left'); R.kbLabel = g.el('c-left').textContent;
  } catch (e) { R.err = e.message; }
  if (prevLS === undefined) delete globalThis.localStorage; else globalThis.localStorage = prevLS;
  const nav = tryVal(() => JSON.parse(R.nav)) || [];
  check('M1-INP-02e: the Controls screen has a "Pad" set showing only attack / special / jump / grab (c-left hidden) and MENU_ITEMS.controls reaches those 4 rows; a pad row stores the first button pressed after all were released (the held A that opened it does not bind; button 3 -> attack [3], label "attack: 3"); Start cancels a capture without starting a match; triggers 6 / 7 are ignored (grab -> [4]); keys other than Escape do not bind a pad row; attack and special on 3 show a conflict; the binding survives a reload; the 1P keyboard set shows every row again',
    !R.err && /pad/i.test(R.set || '') && R.hideLeft && R.showAtk && ['c-attack', 'c-special', 'c-jump', 'c-grab'].every(id => nav.includes(id)) && nav.includes('c-set') && nav.includes('c-back')
      && R.heldA === 'null' && R.atk === '{"attack":[3]}' && /attack: 3/.test(R.label || '') && R.cap1 === null
      && R.startCancel.cap === null && R.startCancel.state === 'menu' && R.startCancel.open && R.startCancel.pad === '{"attack":[3]}'
      && R.trig === '{"attack":[3]}' && R.grab === '{"attack":[3],"grab":[4]}' && R.keyIgnored === '{"attack":[3],"grab":[4]}' && R.escCap === null
      && /attack/.test(R.warn || '') && /special/.test(R.warn || '') && R.saved === '[3]' && R.kbLeft && /left: /.test(R.kbLabel || ''),
    JSON.stringify(R));
}

// ---------- 239. ROADMAP M1-CPU-07c: down-throw follow-up tables for Stick, Brick and Zip (spec run 048518d; Harper's draft, data measured) ----------
// Measured at 048518d on a copy with M1-CPU-07b's spec applied and its range opened to 0-200 % (level 10 CPU, FD, no DI, 4 trials per 5 %
// step; '2nd hit in hitstun' per thrower x victim): stick x stick, brick x stick, zip x stick 0-50 %; stick x brick, brick x brick,
// zip x brick 0-55; stick x zip and zip x zip 0-80 (3-4 / 4 up to 75); brick x zip 0-40 (2 / 4 at 45-50). The light, floaty Zip stays
// in hitstun longer; a Brick down-throw sends it farther. Spec (after M1-CPU-07b): a per-thrower table DTC_RANGE[thrower][victim] = the
// highest percent, replacing DTC_HI in the dice (DTC_LO 25 stays). Outcome per trial as section 235: 'combo' = dthrow and 2nd hit in hitstun.
{
  const dcRun = (L, F, V, hp, k) => tryVal(() => {
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: V, p2: F, level: 1, stage: 'fd', cpuLevel: L } }); g.settings.cpuLevel = L; g.setCpu(false); ground(g);
    const h = p(g, 0), c = p(g, 1), main = g.platforms()[0];
    c.x = main.x + main.w * (k % 2 ? 0.35 : 0.65); c.facing = k % 2 ? 1 : -1; h.x = c.x + 30 * c.facing; h.facing = -c.facing; h.hp = hp;
    c.grabInfo = { victim: 0, timer: 200 }; g.startAction(c, 'hold'); g.startAction(h, 'grabbed', { by: 1 }); g.setCpu(true);
    const hits = []; let kind = null;
    let stunLand = false;   // spec run 14baf7e (M1-ENG-02e): a hit in the landing lag of a hitstun landing is still a true combo (Melee: the hitstun ends on landing, the victim cannot act during the landing lag)
    for (let f = 0; f < 120; f++) { const hs = h.hitstun > 0 || (stunLand && !!(h.action && h.action.type === 'landing')) ? 1 : 0, hp0 = h.hp, air = !h.onGround, hs0 = h.hitstun; g.update(); if (air && h.onGround && hs0 > 0) stunLand = true; else if (!(h.action && h.action.type === 'landing')) stunLand = false; if (!kind && c.action && c.action.type === 'throw') kind = c.action.kind; if (h.hp > hp0) hits.push(hs); }
    return kind !== 'dthrow' ? 'other' : hits.length >= 2 && hits[1] > 0 ? 'combo' : 'none';
  });
  const dcN = (F, V, hps) => { const o = {}; for (let k = 0; k < 12; k++) { const r = dcRun(10, F, V, hps[k % hps.length], k) || 'err'; o[r] = (o[r] || 0) + 1; } return o; };
  // Spec run 30ee13b: re-baselined for M1-ENG-02e (Melee: a fast landing ends a non-tumble hitstun). Measured on a copy with item 51's spec
  // applied, DTC_RANGE opened to 200, 4 trials per 5 %: brick > stick combos only at 45-50, stick > brick only at 55, brick > brick never;
  // stick > stick 25-50, stick > zip 25-90, zip > stick 25-50, zip > brick 25-55, zip > zip 25-90, brick > zip 25-40 unchanged. So item 51
  // also sets DTC_RANGE.stick.brick, .brick.stick and .brick.brick to -1 (no follow-up dice: the CPU throws at random). The check follows
  // whichever table is in the code: a pair with a range >= DTC_LO must combo at percents inside it, a pair outside its range gets no dice.
  const OLD = { stick: { stick: 50, brick: 55, zip: 75 }, brick: { stick: 50, brick: 55, zip: 40 }, zip: { stick: 50, brick: 55, zip: 75 } };
  const NEW = { stick: { stick: 50, brick: -1, zip: 75 }, brick: { stick: -1, brick: -1, zip: 40 }, zip: { stick: 50, brick: 55, zip: 75 } };
  const T = tryVal(() => boot().opt('DTC_RANGE')), cut = tryVal(() => typeof boot().opt('endHitstun') === 'function');
  const tab = JSON.stringify(T), tabOk = tab === JSON.stringify(NEW) || (tab === JSON.stringify(OLD) && !cut);
  const pairs = [['brick', 'stick', [25, 30, 35, 40, 45, 50]], ['stick', 'brick', [51, 53, 55]], ['stick', 'zip', [55, 60, 65, 70, 75]], ['brick', 'zip', [44, 47, 50]], ['zip', 'brick', [30, 40, 50, 55]]];
  const R = {}; let ok = tabOk;
  for (const [F, V, hps] of pairs) {
    const o = dcN(F, V, hps), top = T && T[F] ? T[F][V] : 50, dice = top >= 25 && hps.every(h => h <= top);
    R[F[0] + V[0]] = Object.assign({ dice }, o);
    ok = ok && !o.err && (dice ? (o.combo || 0) >= 8 : ((o.combo || 0) + (o.none || 0)) <= 6);
  }
  check('M1-CPU-07c: a level 10 CPU\'s down-throw follow-up uses DTC_RANGE[thrower][victim] (before M1-ENG-02e: stick / zip: stick 50, brick 55, zip 75; brick: stick 50, brick 55, zip 40; from M1-ENG-02e on: the same with stick.brick, brick.stick, brick.brick -1): a pair whose range covers the percent combos in >= 8 / 12 trials (2nd hit in hitstun or in the landing lag of a hitstun landing), a pair outside its range down-throws in <= 6 / 12 (no dice: random throws); tested brick > stick 25-50, stick > brick 51-55, stick > zip 55-75, brick > zip 44-50, zip > brick 30-55',
    ok, JSON.stringify({ tab: tabOk ? (tab === JSON.stringify(NEW) ? 'new' : 'old') : tab, R }));
}

// ---------- 240. ROADMAP M3-A11Y-02a: reduced flashing and screen-shake settings (spec run 048518d) ----------
// Measured at 048518d: the only switch is settings.reduceFlash (boolean, no menu button): it removes the KO flash and the impact frame;
// nothing limits how often full-screen flashes come, their brightness (KO flash alpha 0.55 at its peak) or the camera shake (KO shake 24).
// Spec: settings.flashes 'normal' | 'reduced' | 'off' (default 'normal'; an old reduceFlash: true = 'off', via flashMode()) and
// settings.shake 0-100 (%, default 100). Reduced: a full-screen flash (KO flash or impact frame) starts at most once per 20 updates and the
// KO flash is drawn at 30 % brightness; off: none. The camera shake offset is scaled by settings.shake / 100.
{
  const R = tryVal(() => {
    const out = {};
    const san = boot().opt('sanitizeSettings');
    out.def = [san({}).flashes, san({}).shake];
    out.san = [san({ flashes: 'reduced' }).flashes, san({ flashes: 'blink' }).flashes, san({ reduceFlash: true }).flashes, san({ shake: 150 }).shake, san({ shake: -5 }).shake, san({ shake: 40 }).shake];
    const starts = mode => { const g = boot(); g.settings.flashes = mode; ground(g); const ko = g.opt('koEffects'); let n = 0;
      for (let f = 0; f < 60; f++) { if (f % 10 === 0) { ko(p(g, 1)); tryVal(() => g.opt('presentEvents')()); if (g.misc().screenFlash === 12) n++; } g.update(); } return n; };   // spec run 4022b72: presentEvents applies the flash once M4-DET-02e lands
    out.starts = { normal: starts('normal'), reduced: starts('reduced'), off: starts('off') };
    const peak = mode => { const fills = []; const g = boot(1280, 720, { fills }); g.settings.flashes = mode; ground(g); g.opt('koEffects')(p(g, 1)); tryVal(() => g.opt('presentEvents')()); fills.length = 0; g.render();
      const a = fills.filter(r => r[0] >= 1280 && r[1] >= 720).map(r => (/rgba\(255,\s*255,\s*255,\s*([\d.]+)\)/.exec(r[2]) || [])[1]).filter(Boolean).map(Number); return a.length ? Math.max(...a) : 0; };
    out.alpha = { normal: +peak('normal').toFixed(3), reduced: +peak('reduced').toFixed(3) };
    const imp = mode => { const rects = []; const g = boot(1280, 720, { rects }); g.settings.flashes = mode; ground(g); const a = p(g, 0), v = p(g, 1); v.x = a.x + 30;
      g.opt('applyHit')(a, v, 10, 160, 45, 0); tryVal(() => g.opt('presentEvents')()); return g.opt('impactT'); };
    out.impact = { normal: imp('normal'), off: imp('off') };
    const camOff = pct => { const tf = []; const g = boot(1280, 720, { transforms: tf }); g.settings.shake = pct; ground(g); g.render(); const t0 = tf.slice(); tf.length = 0;
      g.opt('koEffects')(p(g, 1)); tryVal(() => g.opt('presentEvents')()); g.render();   // same camera, same state except the KO shake: the largest change of any setTransform offset
      return tf.length === t0.length ? +Math.max(...tf.map((a, i) => Math.hypot(a[4] - t0[i][4], a[5] - t0[i][5]))).toFixed(3) : null; };
    out.cam = { s100: camOff(100), s0: camOff(0) };
    return out;
  });
  check('M3-A11Y-02a: settings.flashes (normal / reduced / off, default normal, an old reduceFlash: true = off) and settings.shake (0-100, default 100) are sanitized; 6 KO flashes in 60 updates start 6 / <= 3 / 0 full-screen flashes in normal / reduced / off; the reduced KO flash peaks at <= 0.17 alpha (normal 0.55); off drops the impact frame; shake 0 draws the world with zero camera offset while 100 shakes it',
    !!R && JSON.stringify(R.def) === '["normal",100]' && JSON.stringify(R.san) === '["reduced","normal","off",100,0,40]' && R.starts.normal === 6 && R.starts.reduced >= 1 && R.starts.reduced <= 3 && R.starts.off === 0
      && R.alpha.normal >= 0.5 && R.alpha.reduced > 0 && R.alpha.reduced <= 0.17 && R.impact.normal === 2 && R.impact.off === 0 && R.cam.s0 === 0 && R.cam.s100 > 0, JSON.stringify(R));
}

// ---------- 241. ROADMAP M3-A11Y-02b: title-screen buttons for flashes and shake; the L-cancel flash without a white body (spec run 048518d) ----------
// Spec: a "Screen" row on the title (after Sound) with m-flash (cycles normal -> reduced -> off, label "Flashes: Normal" etc.) and m-shake
// (cycles 100 -> 50 -> 0, label "Shake: 100%"), both in MENU_ITEMS.menu after m-music; choosing a flash mode clears the old reduceFlash
// flag; with flashes 'off' a flashing player (p.flash > 0, L-cancel / powershield) keeps its colour (strokes) and gets a white ring.
{
  const R = tryVal(() => {
    const out = {};
    const g = boot(1280, 720, { noStart: true }); g.settings.reduceFlash = true; tryVal(() => g.opt('openMenu')());
    tryVal(() => g.opt('refreshMenu')()); out.f0 = g.el('m-flash').textContent;   // the old flag reads as Off
    g.tapBtn('m-flash'); tryVal(() => g.opt('refreshMenu')()); out.f1 = [g.settings.flashes, g.settings.reduceFlash, g.el('m-flash').textContent];
    g.tapBtn('m-flash'); tryVal(() => g.opt('refreshMenu')()); out.f2 = [g.settings.flashes, g.el('m-flash').textContent];
    g.tapBtn('m-flash'); out.f3 = g.settings.flashes;
    g.tapBtn('m-shake'); tryVal(() => g.opt('refreshMenu')()); out.s1 = [g.settings.shake, g.el('m-shake').textContent];
    g.tapBtn('m-shake'); g.tapBtn('m-shake'); out.s3 = g.settings.shake;
    const MI = tryVal(() => g.opt('MENU_ITEMS').menu) || []; out.order = [MI.indexOf('m-music'), MI.indexOf('m-flash'), MI.indexOf('m-shake'), MI.indexOf('m-pad')];
    const ring = mode => { const strokes = []; const h = boot(1280, 720, { strokes }); h.settings.flashes = mode; ground(h); const a = p(h, 0); a.flash = 6; strokes.length = 0; h.render();
      return { white: strokes.filter(s => /^#fff(fff)?$/i.test(s)).length, own: strokes.filter(s => s === a.color).length }; };
    out.ring = { normal: ring('normal'), off: ring('off') };
    return out;
  });
  check('M3-A11Y-02b: the title m-flash button cycles normal -> reduced -> off -> normal (label "Flashes: Reduced"; an old reduceFlash flag reads "Flashes: Off" and the first tap gives normal and clears it), m-shake cycles 100 -> 50 -> 0 -> 100 (label "Shake: 50%"), both sit in MENU_ITEMS.menu between m-music and m-pad; with flashes off a flashing player keeps its own colour and gets a white ring',
    !!R && /off/i.test(R.f0 || '') && R.f1[0] === 'normal' && R.f1[1] === false && /normal/i.test(R.f1[2]) && R.f2[0] === 'reduced' && /reduced/i.test(R.f2[1]) && R.f3 === 'off'
      && R.s1[0] === 50 && /50%/.test(R.s1[1]) && R.s3 === 100 && R.order[0] >= 0 && R.order[1] === R.order[0] + 1 && R.order[2] === R.order[0] + 2 && R.order[3] === R.order[0] + 3
      && R.ring.off.own > 0 && R.ring.off.white >= 1 && R.ring.normal.white > R.ring.off.white, JSON.stringify(R));
}

// ---------- 242. ROADMAP M1-ENG-02b: the grounded movement flags end on the update the player leaves the ground; impossible-flag invariants in a fuzz (spec run 0ee7808) ----------
// ROADMAP M1-ENG-02 done-when: p.state is in STATES every update, and a "no impossible flag combinations" invariant runs in the fuzz.
// Measured at 0ee7808: 4 stages x 3 seeds x 5000 updates of random keys vs a level 9 CPU: every invariant below holds except
// `running && !onGround` (4 updates: running off an edge keeps p.running / p.dashT for the update it leaves the ground; controlPlayer
// clears them one update later).
{
  const INV = {
    'state in STATES': (q, S) => S.includes(q.state), 'ledge+onGround': q => !(q.ledge && q.onGround), 'shielding+attackType': q => !(q.shielding && q.attackType),
    'shielding in air': q => !(q.shielding && !q.onGround), 'shielding+action': q => !(q.shielding && q.action), 'jumpsquat in air': q => !(q.jumpsquat > 0 && !q.onGround),
    'helpless+onGround': q => !(q.helpless && q.onGround), 'ledge+attackType': q => !(q.ledge && q.attackType), 'pending+attackType': q => !(q.pending && q.attackType),
    'jumpsquat+shielding': q => !(q.jumpsquat > 0 && q.shielding),
  };
  const MOVE = { 'running in air': q => !(q.running && !q.onGround), 'dashT in air': q => !(q.dashT > 0 && !q.onGround), 'turnT in air': q => !(q.turnT > 0 && !q.onGround) };
  const bad = {}, badMove = {}; let err = null;
  try {
    for (const stage of ['battlefield', 'fd', 'yoshis', 'dreamland']) for (let s = 0; s < 2; s++) {
      seed = 7100 + s * 13;
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: ['stick', 'zip'][s], p2: ['brick', 'zip'][s], level: 9, stage } }); g.setCpu(true);
      const S = g.opt('STATES'), K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ', 'Semicolon'];
      for (let i = 0; i < 3000; i++) { if (i % 3 === 0) for (const k of K) g.keys[k] = Math.random() < 0.18; g.update(); if (g.state() === 'gameOver') g.restartMatch();
        for (const q of g.players) { for (const n in INV) if (!INV[n](q, S)) bad[n] = (bad[n] || 0) + 1; for (const n in MOVE) if (!MOVE[n](q)) badMove[n] = (badMove[n] || 0) + 1; } }
    }
  } catch (e) { err = e.message; }
  check('M1-ENG-02 (guard): 4 stages x 2 seeds x 3000 random updates vs a level 9 CPU: p.state is always in STATES and no impossible flag combination (ledge on the ground, shield with an attack / action / in the air, jumpsquat in the air or shielding, helpless on the ground, ledge with an attack, pending with an attack)',
    !err && Object.keys(bad).length === 0, err || JSON.stringify(bad));
  // Deterministic case: Stick runs off the right edge of FD with a full analog stick; read the flags on the first airborne update.
  const R = tryVal(() => {
    const pad = { connected: true, mapping: 'standard', id: 'eng', index: 0, axes: [1, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    const g = boot(1280, 720, { navigator: { maxTouchPoints: 0, getGamepads: () => [pad, null, null, null] } });
    g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); pad.axes[0] = 0; ground(g);
    const a = p(g, 0), b = p(g, 1); b.x = g.platforms()[0].x + 40; pad.axes[0] = 1;
    let ranAt = -1;
    for (let i = 0; i < 400; i++) { g.update(); if (a.running && ranAt < 0) ranAt = i; if (!a.onGround) return { ranAt, i, running: a.running, dashT: a.dashT, turnT: a.turnT, state: a.state }; }
    return { ranAt, i: 'never left' };
  });
  check('M1-ENG-02b: running off an edge ends the grounded movement flags on the update the player leaves the ground (p.running false, p.dashT 0, p.turnT 0, p.state "air"), and the fuzz above shows 0 updates with running / dashT / turnT set in the air',
    !!R && R.ranAt >= 0 && typeof R.i === 'number' && R.running === false && R.dashT === 0 && R.turnT === 0 && R.state === 'air' && Object.keys(badMove).length === 0, JSON.stringify({ edge: R, fuzz: badMove }));
}

// ---------- 243. ROADMAP M1-CPU-01 done-when part 3: the CPU plays the same from either slot (spec run 0ee7808, reviewer check, owner decision 33) ----------
// Reviewer decision: "all existing CPU tests pass with the CPU in either slot" is checked as a mirror: a level 9 CPU vs an idle Stick,
// 4 seeds x 2 stages x 1800 updates from slot 1 and from slot 0. Measured at 0ee7808: damage 1158 (slot 1) vs 1170 (slot 0), KOs 14 vs 12.
{
  const R = tryVal(() => { const out = {};
    for (const slot of [1, 0]) { let dmg = 0, ko = 0;
      for (const stage of ['fd', 'battlefield']) for (let s = 0; s < 4; s++) { seed = 900 + s;
        const g = boot(); g.opt('cpuSlot = ' + slot); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, cpuLevel: 9, stage } }); g.setCpu(true);
        const h = p(g, 1 - slot), st = h.stocks; let last = 0;
        for (let i = 0; i < 1800 && g.state() !== 'gameOver'; i++) { g.update(); if (h.hp > last) dmg += h.hp - last; last = h.hp; }
        ko += st - h.stocks; }
      out['slot' + slot] = { dmg: Math.round(dmg), ko }; }
    return out; });
  check('M1-CPU-01: a level 9 CPU in slot 0 deals >= 0.8x the damage and >= 0.7x the KOs of the same CPU in slot 1 (idle Stick, 4 seeds x FD + Battlefield x 1800 updates), and >= 8 KOs each',
    !!R && R.slot0.dmg >= 0.8 * R.slot1.dmg && R.slot0.ko >= 0.7 * R.slot1.ko && R.slot0.ko >= 8 && R.slot1.ko >= 8, JSON.stringify(R));
}

// ---------- 244. ROADMAP M1-CPU-03 done-when: recovery rate is monotonic in the level (spec run 0ee7808, reviewer check) ----------
// 40 recoveries per level on FD: the CPU starts 140-200 units out from a ledge, 40-100 below the stage top, no jumps left, falling;
// success = back on the stage or on the ledge without losing a stock in 400 updates. Measured at 0ee7808: 57 60 78 88 100 100 100 100 100 100 %.
{
  const rate = tryVal(() => { const out = [];
    for (let lv = 1; lv <= 10; lv++) { let ok = 0;
      for (let t = 0; t < 40; t++) { seed = 3000 + t * 7 + lv;
        const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, cpuLevel: lv, stage: 'fd' } }); g.setCpu(true); ground(g);
        const c = p(g, 1), pl = g.platforms()[0], side = t % 2 ? 1 : -1; p(g, 0).x = pl.x + pl.w / 2;
        Object.assign(c, { x: side > 0 ? pl.x + pl.w + 140 + (t % 5) * 15 : pl.x - 140 - (t % 5) * 15, y: pl.y + 40 + (t % 4) * 20, vx: side * 3, vy: 0, onGround: false, jumps: 0, hitstun: 0, tumble: false, helpless: false, ledge: null, action: null, hp: 60 });
        const st = c.stocks;
        for (let i = 0; i < 400; i++) { g.update(); if (c.stocks < st) break; if (c.onGround || c.ledge) { ok++; break; } } }
      out.push(Math.round(ok / 40 * 100)); }
    return out; });
  check('M1-CPU-03: CPU recovery rate (40 recoveries per level, FD, no jumps left) never drops more than 5 points from one level to the next, level 1 <= 70 % and level 10 >= 95 %',
    !!rate && rate.every((r, i) => i === 0 || r >= rate[i - 1] - 5) && rate[0] <= 70 && rate[9] >= 95, rate ? rate.join(' ') : 'error');
}

// ---------- 245. ROADMAP M1-EDGE-16 done-when: 0 stuck CPUs in 100 CPU-vs-CPU matches on every stage (spec run 0ee7808, reviewer check) ----------
// Like section 137 (P1 driven by cpuThink too) but 100 matches: every stage in STAGE_KEYS in turn, the 9 fighter pairings, levels 1-10
// (cpuLevel 1 + 7m mod 10), up to 4000 updates each. Stuck = 600 updates with the same position / attack / action / shield while not in
// hitstun or hitlag and with stocks left. Measured at 0ee7808: 0 / 100 (STAGE_KEYS = battlefield, fd).
{
  const stuck = []; let ran = 0, err = null;
  try {
    const stages = boot().opt('STAGE_KEYS'), F = ['stick', 'brick', 'zip'];
    for (let m = 0; m < 100; m++) { const stage = stages[m % stages.length], f1 = F[m % 3], f2 = F[Math.floor(m / 3) % 3], lv = 1 + (m * 7) % 10; seed = 500 + m;
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f1, p2: f2, level: 1, cpuLevel: lv, stage } }); g.setCpu(true); ran++;
      g.opt('(() => { const o = sampleP1Input; sampleP1Input = (q, slot = 0) => { if (slot === 0 && !isTwoP()) { cpuThink(q, players[1]); return; } return o(q, slot); }; })()');
      const idle = [0, 0], last = ['', ''], mx = [0, 0];
      for (let i = 0; i < 4000 && g.state() === 'playing'; i++) { g.update();
        g.players.forEach((c, k) => { const sig = [Math.round(c.x), Math.round(c.y), c.attackType, c.action && c.action.type, c.shielding].join();
          if (c.hitstun === 0 && c.hitstop === 0 && c.stocks > 0 && sig === last[k]) idle[k]++; else idle[k] = 0; mx[k] = Math.max(mx[k], idle[k]); last[k] = sig; }); }
      if (Math.max(...mx) >= 600) stuck.push(`${stage} ${f1}-${f2} L${lv}: ${mx}`); }
  } catch (e) { err = e.message; }
  check('M1-EDGE-16: 100 CPU-vs-CPU matches (every stage in turn, 9 pairings, levels 1-10, up to 4000 updates): no CPU frozen for 600 updates', !err && ran === 100 && stuck.length === 0, err || stuck.join(', ') || `0/${ran} stuck`);
}

// ---------- 246. ROADMAP M4-REL-05a: VERSION shown on the title (spec run 0ee7808) ----------
// Spec: `const VERSION = '0.1.0'` (semantic version, exact name); the title h1 holds `<small id="m-ver">`, which refreshMenu fills with 'v' + VERSION.
{
  const R = tryVal(() => { const g = boot(1280, 720, { noStart: true }); tryVal(() => g.opt('refreshMenu')()); return { ver: g.opt('VERSION'), text: g.el('m-ver').textContent, inH1: /<h1>STICK MELEE <small id="m-ver"[^>]*><\/small><\/h1>/.test(html) }; });
  check('M4-REL-05a: VERSION is a semantic version string (x.y.z), the title h1 holds <small id="m-ver"> and refreshMenu writes "v" + VERSION into it',
    !!R && typeof R.ver === 'string' && /^\d+\.\d+\.\d+$/.test(R.ver) && R.text === 'v' + R.ver && R.inH1, JSON.stringify(R));
}

// ---------- 247. ROADMAP M3-A11Y-04a: shield toggle (spec run 0ee7808) ----------
// ROADMAP done-when: "with toggle shield, one tap holds the shield for 120 frames". Spec: settings.shieldToggle (boolean, default absent = off);
// a shield press toggles a per-slot latch in sampleP1Input; the latch ends when the shield ends for any other reason (OoS jump, hit, break).
{
  const run = (toggle, extra) => { const g = boot(); ground(g); g.settings.shieldToggle = toggle; const a = p(g, 0); const y0 = a.y;
    g.keys.KeyL = true; g.update(); g.keys.KeyL = false; let held = 0; for (let i = 0; i < 120; i++) { g.update(); if (a.shielding) held++; }
    const out = { held, hpAfter: +a.shieldHP.toFixed(1) };
    if (extra === 'tapOff') { g.keys.KeyL = true; g.update(); g.keys.KeyL = false; steps(g, 20); out.after = a.shielding; }
    if (extra === 'jump') { g.keys.KeyW = true; g.update(); g.keys.KeyW = false; let minY = a.y; for (let i = 0; i < 90; i++) { g.update(); minY = Math.min(minY, a.y); } out.jumped = y0 - minY > 20; out.after = a.shielding; }
    return out; };
  const R = tryVal(() => ({ on: run(true, 'tapOff'), jump: run(true, 'jump'), off: run(false),
    san: [tryVal(() => boot(1280, 720, { noStart: true }).opt('sanitizeSettings')({ shieldToggle: true }).shieldToggle), tryVal(() => boot(1280, 720, { noStart: true }).opt('sanitizeSettings')({ shieldToggle: 'yes' }).shieldToggle)] }));
  check('M3-A11Y-04a: with settings.shieldToggle one 1-update tap of the shield key keeps the shield up for all of the next 120 updates, a second tap drops it (not shielding 20 updates later), a jump out of the toggled shield jumps and ends it (not shielding after landing); without the toggle the same tap shields < 5 updates; sanitizeSettings keeps a boolean shieldToggle and drops a non-boolean',
    !!R && R.on.held === 120 && R.on.after === false && R.jump.jumped && R.jump.after === false && R.off.held < 5 && R.san[0] === true && R.san[1] === undefined, JSON.stringify(R));
}

// ---------- 248. ROADMAP M3-A11Y-04b: auto L-cancel (assisted, humans only) (spec run 0ee7808) ----------
// Spec: settings.autoLCancel (boolean, default off): a human player's aerial landing gets the L-cancelled lag (ceil(lag / 2)) without a press,
// with no white flash and no L-cancel count; CPUs are unaffected. Competitive turns it off with M3-RULE-01.
{
  const land = (auto, who, h) => { if (who === 1) seed = 7001;   // spec run 46aa4a8: the CPU's dice no longer depend on how many draws earlier sections made (a new STAGE_KEYS entry made the level 1 CPU act in the air: dur 4)
    const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, cpuLevel: 1, stage: 'fd' } }); g.setCpu(who === 1); ground(g);
    g.settings.autoLCancel = auto; const a = p(g, who), pl = g.platforms()[0]; p(g, 1 - who).x = pl.x + 40; a.x = pl.x + pl.w / 2;
    Object.assign(a, { y: pl.y - 40 - h, vy: 0, vx: 0, onGround: false }); g.startAttack(a, 'fair');
    for (let i = 0; i < 80 && !a.onGround; i++) g.update();
    return a.action && a.action.type === 'landing' ? { dur: a.action.dur, flash: a.flash, lc: a.lcancels || 0 } : { none: a.action && a.action.type }; };
  const R = tryVal(() => { let h = 5; while (h < 200 && !(land(false, 0, h).dur > 4)) h += 5;   // the first drop height that lands outside fair's autocancel windows
    return { h, off: land(false, 0, h), on: land(true, 0, h), cpu: land(true, 1, h) }; });
  check('M3-A11Y-04b: with settings.autoLCancel a human Stick\'s fair landing (no shield press) lasts ceil(lag / 2) of the normal landing (normal > 4), with no flash and no L-cancel counted; a CPU\'s landing keeps the full lag',
    !!R && R.off.dur > 4 && R.on.dur === Math.ceil(R.off.dur / 2) && !R.on.flash && R.on.lc === 0 && R.cpu.dur === R.off.dur, JSON.stringify(R));
}

// ---------- 249. ROADMAP M3-A11Y-04c: charge toggle (spec run 0ee7808) ----------
// Spec: settings.chargeToggle (boolean, default off): once a ground smash is charging, letting go of A keeps it charging; the next A press fires it
// (the CHARGE_MAX + CHARGE_HOLD auto-release stays). Humans only.
{
  const run = (toggle, second) => { const g = boot(); ground(g); g.settings.chargeToggle = toggle; const a = p(g, 0), HH = g.opt('HEAVY_HOLD') || 8;
    g.keys.KeyJ = true; steps(g, HH + 3); const charging = !!(a.pending && a.pending.charging); g.keys.KeyJ = false; steps(g, 10);
    const out = { charging, after10: a.state, fired: a.attackFrame > 0 || !!a.attackType };
    if (second) { g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; g.update(); out.fired2 = a.attackFrame > 0 && !!a.attackType; out.mult = +(a.chargeMult || 1).toFixed(3); }
    else { let t = 0; while (a.pending && t < 120) { g.update(); t++; } out.autoAt = t; }
    return out; };
  const R = tryVal(() => ({ on: run(true, true), auto: run(true, false), off: run(false, false) }));
  check('M3-A11Y-04c: with settings.chargeToggle a charging smash keeps charging 10 updates after A is let go (state "charge") and the next A press fires it with chargeMult > 1; untouched it still fires by itself within 70 updates; without the toggle letting go fires it at once',
    !!R && R.on.charging && R.on.after10 === 'charge' && !R.on.fired && R.on.fired2 && R.on.mult > 1 && R.auto.after10 === 'charge' && R.auto.autoAt <= 70 && R.off.charging && R.off.fired, JSON.stringify(R));
}

// ---------- 250. ROADMAP M3-SAVE-01a: versioned save keys sm.settings / sm.save / sm.profiles with a migration from stickMeleeSettings (spec run 0ee7808) ----------
{
  const withStore = (init, fn) => { const store = Object.assign({}, init), had = Object.prototype.hasOwnProperty.call(globalThis, 'localStorage'), old = globalThis.localStorage;
    globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
    try { return fn(store); } catch (e) { return 'error: ' + e.message; } finally { if (had) globalThis.localStorage = old; else delete globalThis.localStorage; } };
  const R = tryVal(() => ({
    keys: JSON.stringify(boot(1280, 720, { noStart: true }).opt('SAVE_KEYS')),
    migrate: withStore({ stickMeleeSettings: '{"blood":false,"cpuLevel":7}' }, st => { const g = boot(1280, 720, { noStart: true }); const r = { blood: g.settings.blood, lv: g.settings.cpuLevel };
      g.settings.sound = false; g.opt('saveSettings')(); r.newKey = tryVal(() => JSON.parse(st['sm.settings']).cpuLevel); r.oldGone = !('stickMeleeSettings' in st); return r; }),
    newWins: withStore({ 'sm.settings': '{"cpuLevel":3}', stickMeleeSettings: '{"cpuLevel":9}' }, () => boot(1280, 720, { noStart: true }).settings.cpuLevel),
    corrupt: withStore({ 'sm.settings': '{oops', 'sm.save': 'SAVE', 'sm.profiles': 'PROF' }, st => { const g = boot(1280, 720, { noStart: true }); g.opt('saveSettings')();
      return { lv: g.settings.cpuLevel === undefined || g.settings.cpuLevel === g.opt('SETTINGS_DEFAULTS').cpuLevel, ok: !!tryVal(() => JSON.parse(st['sm.settings'])), save: st['sm.save'], prof: st['sm.profiles'] }; }),
  }));
  check('M3-SAVE-01a: SAVE_KEYS = { settings: "sm.settings", save: "sm.save", profiles: "sm.profiles" }; an old stickMeleeSettings save loads (blood off, CPU level 7) and the next save writes sm.settings and removes the old key; sm.settings wins over the old key; a corrupted sm.settings boots with defaults, the next save rewrites it as valid JSON and sm.save / sm.profiles are untouched',
    !!R && R.keys === '{"settings":"sm.settings","save":"sm.save","profiles":"sm.profiles"}' && R.migrate.blood === false && R.migrate.lv === 7 && R.migrate.newKey === 7 && R.migrate.oldGone
      && R.newWins === 3 && R.corrupt.ok && R.corrupt.save === 'SAVE' && R.corrupt.prof === 'PROF', JSON.stringify(R));
}

// ---------- 251. ROADMAP M1-ENG-02c: the attack family's exit function endAttack(p) (spec run 0ee7808) ----------
// Measured at 0ee7808 (2 stages x 4 seeds x 3000 random updates vs a level 9 CPU): with no attack and no pending press, p.attackAir is
// left true on 9672 player-updates and p.chargeMult != 1 on 20, because each of the 10 places that end an attack clears a different subset.
{
  const bad = {}; let err = null;
  try {
    for (const stage of ['battlefield', 'fd']) for (let s = 0; s < 4; s++) { seed = 7100 + s * 13;
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: ['stick', 'zip', 'brick', 'stick'][s], p2: 'brick', level: 1, cpuLevel: 9, stage } }); g.setCpu(true);
      const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ'];
      for (let i = 0; i < 3000; i++) { if (i % 3 === 0) for (const k of K) g.keys[k] = Math.random() < 0.2; g.update(); if (g.state() === 'gameOver') g.restartMatch();
        for (const q of g.players) if (!q.attackType && !q.pending) {
          if (q.attackFrame) bad.frame = (bad.frame || 0) + 1; if (q.heavy) bad.heavy = (bad.heavy || 0) + 1;
          if (q.chargeMult !== undefined && q.chargeMult !== 1) bad.mult = (bad.mult || 0) + 1; if (q.attackAir) bad.air = (bad.air || 0) + 1; } } }
  } catch (e) { err = e.message; }
  const fn = tryVal(() => boot().opt('endAttack'));
  check('M1-ENG-02c: endAttack(p) exists and, over 2 stages x 4 seeds x 3000 random updates vs a level 9 CPU, a player with no attack and no pending press always has attackFrame 0, heavy false, chargeMult 1 and attackAir false',
    typeof fn === 'function' && !err && Object.keys(bad).length === 0, JSON.stringify({ endAttack: typeof fn, err, bad }));
}

// ---------- 252. ROADMAP M1-ENG-02d: the defense family's exit function endShield(p) (spec run 6cf8881) ----------
// Measured at 6cf8881: the shield ends in 8 places that each clear a different subset of shielding / shieldStun. The defense invariants
// below hold in the fuzz (2 stages x 4 seeds x 3000 updates), but a shield that drains to 0 during shieldstun (simStep's drain ->
// shieldBreak -> startAction) enters the "shieldbreak" action with shieldStun still 4 (so render still draws the red shield bubble).
{
  const DEF = { 'shieldStun without shielding': q => !(q.shieldStun > 0 && !q.shielding), 'shieldStun in the air': q => !(q.shieldStun > 0 && !q.onGround),
    'shieldStun with an action': q => !(q.shieldStun > 0 && q.action) };
  const bad = {}; let err = null;
  try {
    for (const stage of ['battlefield', 'fd']) for (let s = 0; s < 4; s++) { seed = 7300 + s * 13;
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: ['stick', 'zip', 'brick', 'stick'][s], p2: 'brick', level: 1, cpuLevel: 9, stage } }); g.setCpu(true);
      const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ', 'Semicolon'];
      for (let i = 0; i < 3000; i++) { if (i % 3 === 0) for (const k of K) g.keys[k] = Math.random() < 0.2; g.update(); if (g.state() === 'gameOver') g.restartMatch();
        for (const q of g.players) for (const n in DEF) if (!DEF[n](q)) bad[n] = (bad[n] || 0) + 1; } }
  } catch (e) { err = e.message; }
  // Deterministic case: P1 holds shield, P2 jabs it; on the first shieldstun update after hitlag the test leaves P1 0.1 shield HP, so the next drain breaks it.
  const R = tryVal(() => {
    const g = boot(); ground(g); const a = p(g, 0), b = p(g, 1);
    b.x = a.x + 30; b.facing = -1; a.facing = 1; g.keys.KeyL = true; steps(g, 4);
    if (!a.shielding) return { err: 'no shield' };
    g.startAttack(b, 'jab'); let hitAt = -1;
    for (let i = 0; i < 40 && hitAt < 0; i++) { g.update(); if (a.shieldStun > 1 && a.hitstop === 0) hitAt = i; }
    if (hitAt < 0) return { err: 'jab never hit the shield' };
    const stunBefore = a.shieldStun; a.shieldHP = 0.1; g.update();
    return { stunBefore, act: a.action && a.action.type, shieldStun: a.shieldStun, shielding: a.shielding };
  });
  const fn = tryVal(() => boot().opt('endShield'));
  check('M1-ENG-02d: endShield(p) exists; a shield that drains to 0 during shieldstun enters "shieldbreak" with shieldStun 0 and shielding false; and over 2 stages x 4 seeds x 3000 random updates vs a level 9 CPU there is no shieldStun without shielding, in the air or with an action',
    typeof fn === 'function' && !err && !!R && !R.err && R.stunBefore > 1 && R.act === 'shieldbreak' && R.shieldStun === 0 && R.shielding === false && Object.keys(bad).length === 0,
    JSON.stringify({ endShield: typeof fn, err, edge: R, fuzz: bad }));
}

// ---------- 253. ROADMAP M1-CPU-08c: a level >= 5 CPU punishes an unsafe blocked move with an out-of-shield grab (spec run 6cf8881) ----------
// Reviewer decision (ROADMAP M1-CPU-08 status, owner decision 33): no Stick move is unsafe on shield today, so the stand-in is Stick's
// ftilt with its recovery raised to 30 for the test (the attacker has 25 frames left, 12 units away, when the shieldstun ends).
// Setup as section 225: a training shield dummy blocks it and becomes a normal CPU of level L as its shieldstun starts.
// Measured at 6cf8881: 0 / 40 grabs within 15 updates of the shieldstun ending at levels 4, 5, 8 and 10.
{
  const oosRun = L => { try {
    const g = bootTraining('shield'); g.settings.cpuLevel = L; const tr = g.opt('training'); const a = p(g, 0), c = p(g, 1);
    const A = g.attacks.ftilt, old = A.recovery; A.recovery = 30;
    try {
      a.x = c.x - 40; a.vx = 0; a.facing = 1; c.facing = -1; steps(g, 5);
      if (!c.shielding) return 'noshield';
      g.startAttack(a, 'ftilt'); let stun = false, end = -1;
      for (let f = 0; f < 80; f++) { g.update();
        if (c.shieldStun > 0 && !stun) { stun = true; tr.cpuMode = 'cpu'; if (c.cpu) c.cpu.shield = true; }
        if (stun && end < 0 && c.shieldStun === 0) end = f;
        if (end >= 0) { if (a.action && a.action.type === 'grabbed') return f - end <= 15 ? 'grab' : 'late'; if (f > end + 15) return 'none'; } }
      return stun ? 'none' : 'nostun';
    } finally { A.recovery = old; } } catch (e) { return 'err'; } };
  const oosN = L => { const o = {}; for (let k = 0; k < 40; k++) { const r = oosRun(L); o[r] = (o[r] || 0) + 1; } return o; };
  seed = 25300; const O4 = oosN(4), O5 = oosN(5), O8 = oosN(8), O10 = oosN(10);
  check('M1-CPU-08c: after blocking an unsafe move (stand-in: ftilt with recovery 30), a level 10 CPU grabs the attacker out of shield within 15 updates of the shieldstun ending in >= 36 / 40 trials, level 8 in >= 26 / 40, level 5 in 10-30 / 40, level 4 in 0 / 40; CPU_OOS is [0, 0, 0, 0, 0.5, 0.6, 0.7, 0.8, 0.9, 1]',
    (O10.grab || 0) >= 36 && (O8.grab || 0) >= 26 && (O5.grab || 0) >= 10 && (O5.grab || 0) <= 30 && !O4.grab && (O4.noshield || 0) + (O4.nostun || 0) + (O4.err || 0) <= 4 &&
    JSON.stringify(tryVal(() => boot().opt('CPU_OOS'))) === JSON.stringify([0, 0, 0, 0, 0.5, 0.6, 0.7, 0.8, 0.9, 1]), JSON.stringify({ O4, O5, O8, O10 }));
}

// ---------- 254. ROADMAP M3-A11Y-04d: the Controls screen sets the shield toggle, the charge toggle and auto L-cancel (spec run 6cf8881) ----------
// Measured at 6cf8881: index.html has no button for settings.shieldToggle / chargeToggle / autoLCancel (parts a-c added the settings).
{
  const R = tryVal(() => {
    const store = {}, had = Object.prototype.hasOwnProperty.call(globalThis, 'localStorage'), old = globalThis.localStorage;
    globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
    try {
      const ctl = (html.match(/<div id="controls"[\s\S]*?<\/div>\s*<div id="ui"/) || [''])[0];
      const inHtml = ['c-shieldT', 'c-chargeT', 'c-autoLC'].every(id => ctl.includes('id="' + id + '"'));
      const g = boot(1280, 720, { noStart: true }); g.tapBtn('m-controls');
      const txt = () => ['c-shieldT', 'c-chargeT', 'c-autoLC'].map(id => g.el(id).textContent);
      const t0 = txt(); g.tapBtn('c-shieldT'); g.tapBtn('c-chargeT'); g.tapBtn('c-autoLC'); const t1 = txt();
      const on = [g.settings.shieldToggle, g.settings.chargeToggle, g.settings.autoLCancel];
      const g2 = boot(1280, 720, { noStart: true }); const kept = [g2.settings.shieldToggle, g2.settings.chargeToggle, g2.settings.autoLCancel];
      g.tapBtn('c-shieldT'); const off = g.settings.shieldToggle, t2 = g.el('c-shieldT').textContent;
      const items = g.opt('MENU_ITEMS').controls; const ri = items.indexOf('c-reset');
      const order = ['c-shieldT', 'c-chargeT', 'c-autoLC'].every(id => items.indexOf(id) >= 0 && items.indexOf(id) < ri);
      return { inHtml, t0, t1, on, kept, off, t2, order };
    } finally { if (had) globalThis.localStorage = old; else delete globalThis.localStorage; }
  });
  check('M3-A11Y-04d: the KEYS screen has buttons c-shieldT / c-chargeT / c-autoLC (in MENU_ITEMS.controls before c-reset) reading "Shield: Hold" / "Charge: Hold" / "Auto L-cancel: Off"; a tap turns the setting on ("Shield: Toggle", "Charge: Toggle", "Auto L-cancel: On"), a reload keeps it, a second tap turns it off',
    !!R && R.inHtml && JSON.stringify(R.t0) === JSON.stringify(['Shield: Hold', 'Charge: Hold', 'Auto L-cancel: Off']) && JSON.stringify(R.t1) === JSON.stringify(['Shield: Toggle', 'Charge: Toggle', 'Auto L-cancel: On']) &&
    R.on.every(v => v === true) && R.kept.every(v => v === true) && R.off === false && R.t2 === 'Shield: Hold' && R.order, JSON.stringify(R));
}

// ---------- 255. ROADMAP M3-SAVE-02a: exportSave() / importSave(text) (spec run 6cf8881) ----------
// Measured at 6cf8881: neither function exists. The file download / file picker buttons are part b.
{
  const withStore = (init, fn) => { const store = Object.assign({}, init), had = Object.prototype.hasOwnProperty.call(globalThis, 'localStorage'), old = globalThis.localStorage;
    globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
    try { return fn(store); } catch (e) { return { err: e.message }; } finally { if (had) globalThis.localStorage = old; else delete globalThis.localStorage; } };
  const R = withStore({ 'sm.save': '{"coins":3}' }, st => {
    const g = boot(1280, 720, { noStart: true }); g.settings.shake = 50; g.settings.blood = false; g.settings.shieldToggle = true;
    const text = g.opt('exportSave')(); const obj = JSON.parse(text);
    return { text, app: obj.app, ver: obj.version === g.opt('VERSION'), shake: obj.settings && obj.settings.shake, save: obj.save, profiles: obj.profiles };
  });
  const I = R && R.text ? withStore({}, st => {
    const g = boot(1280, 720, { noStart: true }); const imp = g.opt('importSave');
    const bad = [imp('not json'), imp('{"app":"other","settings":{}}'), imp('[1]'), imp('{"app":"stick-melee"}')];
    const badClean = g.settings.shake === 100 && !('sm.save' in st);
    const ok = imp(R.text);
    const s = Object.assign({}, g.settings), saved = tryVal(() => JSON.parse(st['sm.settings'])), save = st['sm.save'], profiles = 'sm.profiles' in st;   // read before the junk import below
    const junk = imp('{"app":"stick-melee","settings":{"shake":"x","p1":"nobody","stage":"fd"}}');
    return { bad, badClean, ok, shake: s.shake, blood: s.blood, tog: s.shieldToggle, savedShake: saved && saved.shake, save, profiles,
      junk, junkS: [g.settings.shake, g.settings.p1, g.settings.stage, g.settings.shieldToggle] };
  }) : null;
  check('M3-SAVE-02a: exportSave() returns JSON { app: "stick-melee", version: VERSION, settings, save, profiles } (save / profiles parsed from sm.save / sm.profiles, null if missing); importSave(text) rejects bad text (returns false, changes nothing), else replaces settings through sanitizeSettings, saves them and writes sm.save, and returns true',
    !!R && R.app === 'stick-melee' && R.ver && R.shake === 50 && JSON.stringify(R.save) === '{"coins":3}' && R.profiles === null &&
    !!I && I.bad.every(v => v === false) && I.badClean && I.ok === true && I.shake === 50 && I.blood === false && I.tog === true && I.savedShake === 50 && I.save === '{"coins":3}' && I.profiles === false &&
    I.junk === true && JSON.stringify(I.junkS) === JSON.stringify([100, 'stick', 'fd', undefined]), JSON.stringify({ R, I }));
}

// ---------- 256. ROADMAP M3-AUD-04a: one AudioContext with master / music / sfx / voice gain buses and settings.vol (spec run 6cf8881) ----------
// Measured at 6cf8881: MUSIC and SFX each construct their own AudioContext (2 per session) and connect straight to the destination;
// settings.vol does not exist. The volume buttons / sliders are part b.
{
  const R = tryVal(() => {
    const A = fakeAudio(); const g = boot(1280, 720, { window: { AudioContext: A.AC }, noStart: true }); g.settings.music = 1; g.settings.sound = true;
    g.tapBtn('m-blood'); g.tapBtn('m-blood');   // two taps = SFX.menu() inside a gesture
    for (let i = 0; i < 120; i++) { A.now += 1 / 60; g.update(); }
    g.tapBtn('m-start'); g.setCpu(true);
    for (let i = 0; i < 900; i++) { A.now += 1 / 60; if (i % 4 === 0) ['KeyA', 'KeyD', 'KeyJ', 'KeyL'].forEach(k => { g.keys[k] = Math.random() < 0.3; }); g.update(); }
    const AU = g.opt('AUDIO'), B = AU && AU.buses;
    if (!B) return { ctxs: A.ctxs, AUDIO: typeof AU };
    const vol0 = JSON.stringify(g.settings.vol);
    const toMaster = ['music', 'sfx', 'voice'].every(k => B[k].outs.includes(B.master)), masterOut = B.master.outs.includes(A.dest);
    const musicIn = A.gains.filter(gn => gn !== B.music && gn.outs.includes(B.music)).length;
    const sfxIn = A.gains.filter(gn => gn.outs.includes(B.sfx)).length;
    const direct = A.gains.filter(gn => gn !== B.master && gn.outs.includes(A.dest)).length;
    g.settings.vol.music = 0; g.settings.vol.sfx = 40; A.now += 1 / 60; g.update(); g.tapBtn('m-blood');
    const gv = ['master', 'music', 'sfx', 'voice'].map(k => B[k].gain.value);
    const notes = A.musicNotes().length;
    const S = g.opt('sanitizeSettings'); const sv = S && S({ vol: { master: 250, music: -5, sfx: 37.6, voice: 'x' } }).vol, sd = S && S({}).vol;
    return { ctxs: A.ctxs, vol0, toMaster, masterOut, musicIn, sfxIn, direct, gv, notes, sv, sd };
  });
  check('M3-AUD-04a: a session (title tune, menu taps, 15 s of play with music and SFX) creates exactly 1 AudioContext; AUDIO.buses music / sfx / voice feed master, master feeds the destination, nothing else does; the music gain feeds buses.music, SFX gains feed buses.sfx; settings.vol defaults to 100 each, sanitizeSettings clamps to integers 0-100; each bus gain = vol / 100 after the next update / sound',
    !!R && R.ctxs === 1 && R.vol0 === JSON.stringify({ master: 100, music: 100, sfx: 100, voice: 100 }) && R.toMaster && R.masterOut && R.musicIn === 1 && R.sfxIn >= 5 && R.direct === 0 &&
    JSON.stringify(R.gv) === JSON.stringify([1, 0, 0.4, 1]) && R.notes >= 60 && JSON.stringify(R.sv) === JSON.stringify({ master: 100, music: 0, sfx: 38, voice: 100 }) &&
    JSON.stringify(R.sd) === JSON.stringify({ master: 100, music: 100, sfx: 100, voice: 100 }), JSON.stringify(R));
}

// ---------- 257. ROADMAP M1-DEF-04 part b: the out-of-shield table (reviewer tests, spec run 6cf8881) ----------
// P1 (Stick) holds shield, P2 jabs it; on the first update with shieldStun 0 and hitstop 0 the option's keys go down (A / B / C-stick
// are tapped for one update). Numbers = updates from that first free update (update 1) to the event; the table is in GDD.md
// "Out-of-shield table". Melee: shield grab hits on frame 7, jump OoS = jumpsquat (Stick 4), up-smash / up-B OoS cancel the jumpsquat,
// shield release 15 frames, roll / spot dodge intangible from frame 4 / 2.
{
  const OPTS = {
    grabA: { KeyL: true, KeyJ: true }, grabZ: { KeyL: true, KeyZ: true }, roll: { KeyL: true, KeyD: true }, spotdodge: { KeyL: true, KeyS: true },
    jump: { KeyL: true, KeyI: true }, nair: [{ KeyL: true, KeyI: true }, 'air', { KeyJ: true }], usmashUpA: [{ KeyL: true, KeyI: true }, 1, { KeyW: true, KeyJ: true }],
    usmashC: [{ KeyL: true, KeyI: true }, 1, { Numpad8: true }], upB: [{ KeyL: true, KeyI: true }, 1, { KeyW: true, KeyK: true }], release: {},
  };
  const T = {};
  for (const name in OPTS) T[name] = tryVal(() => {
    const g = boot(); ground(g); const a = p(g, 0), b = p(g, 1); const AH = g.opt('activeHitboxes'), INT = g.opt('isIntangible'), ACT = g.opt('actionable');
    b.x = a.x + 30; b.facing = -1; a.facing = 1; g.keys.KeyL = true; steps(g, 4);
    g.startAttack(b, 'jab'); let stun = false;
    for (let i = 0; i < 40; i++) { g.update(); if (a.shieldStun > 0) stun = true; if (stun && a.shieldStun === 0 && a.hitstop === 0) break; }
    if (!stun) return 'no shieldstun';
    const o = OPTS[name], arr = Array.isArray(o); g.keys.KeyL = false; Object.assign(g.keys, arr ? o[0] : o);
    const ev = {}; let phase = 0;
    for (let f = 1; f <= 40; f++) {
      if (arr && phase === 0 && ((o[1] === 'air' && !a.onGround) || (o[1] === 1 && f === 2))) { for (const k in g.keys) g.keys[k] = false; Object.assign(g.keys, o[2]); phase = 1; }
      g.update();
      if (phase === 1) { phase = 2; g.keys.KeyJ = g.keys.KeyK = g.keys.Numpad8 = false; }
      if (f === 1 && !arr) g.keys.KeyJ = g.keys.KeyZ = false;
      const act = a.action ? a.action.type : null;
      if (act && !(act in ev)) ev[act] = f;
      if (!a.onGround && ev.air == null) ev.air = f;
      if (a.attackType && ev[a.attackType] == null) ev[a.attackType] = f;
      if (a.attackType && (AH(a) || []).length && ev.active == null) ev.active = f;
      if (INT(a) && ev.inv == null) ev.inv = f;
      if (f > 1 && ACT(a) && ev.free == null) ev.free = f;
    }
    for (const k in g.keys) g.keys[k] = false;
    return ev;
  });
  const want = { grabA: { grab: 1, hold: 7 }, grabZ: { grab: 1, hold: 7 }, roll: { roll: 1, inv: 4, free: 31 }, spotdodge: { spotdodge: 1, inv: 2, free: 27 }, jump: { air: 5, free: 5 },
    nair: { air: 5, free: 5, nair: 7, active: 9 }, usmashUpA: { usmash: 3, active: 8, free: 26 }, usmashC: { usmash: 2, active: 7, free: 25 }, upB: { uspecial: 3, active: 6, air: 7 }, release: { shieldrelease: 1, free: 15 } };
  const off = Object.keys(want).filter(k => JSON.stringify(T[k]) !== JSON.stringify(want[k]));
  check('M1-DEF-04b: out-of-shield table (Stick, after a blocked jab; updates from the first free update): grab (A or Z) connects on 7; roll intangible 4, free 31; spot dodge intangible 2, free 27; jump airborne 5; jump + A nair active 9; up + A in jumpsquat up-smash active 8; C-stick up up-smash active 7; up + B in jumpsquat up-B active 6; shield release free on 15',
    off.length === 0, off.length ? JSON.stringify(off.map(k => [k, T[k]])) : 'all 10 options match');
}

// ---------- 258. ROADMAP M3-SAVE-01b: saveData in sm.save (matches played / won per fighter), written at match end (spec run 6cf8881) ----------
// Measured at 6cf8881: nothing reads or writes sm.save; saveData / sanitizeSave / writeSave do not exist.
{
  const withStore = (init, fn, failSet) => { const store = Object.assign({}, init), had = Object.prototype.hasOwnProperty.call(globalThis, 'localStorage'), old = globalThis.localStorage;
    globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { if (failSet && k === 'sm.save') throw new Error('QuotaExceededError'); store[k] = String(v); }, removeItem: k => { delete store[k]; } };
    try { return fn(store); } catch (e) { return { err: e.message }; } finally { if (had) globalThis.localStorage = old; else delete globalThis.localStorage; } };
  const koCpu = g => { const c = p(g, 1); c.stocks = 1; Object.assign(c, { x: -2000, y: 2000, vx: 0, vy: 0 }); for (let i = 0; i < 5 && g.state() !== 'gameOver'; i++) g.update(); return g.state(); };
  const R = tryVal(() => ({
    fresh: withStore({ 'sm.save': '{oops' }, st => { const g = boot(1280, 720, { noStart: true }); const sd = (o => JSON.stringify({ v: o.v, played: o.played, wins: o.wins }))(g.opt('saveData'));   // spec run 98b8490: only these keys (M3-STAT-01b adds more)
      const before = st['sm.save'];
      g.startMatch({ countdown: 0, settings: { p1: 'zip', p2: 'brick', level: 1, stage: 'fd' } }); g.setCpu(true); const s1 = koCpu(g);
      const a = tryVal(() => JSON.parse(st['sm.save']));
      g.startMatch({ countdown: 0, settings: { p1: 'zip', p2: 'brick', level: 1, stage: 'fd' } }); g.setCpu(true); p(g, 0).stocks = 1; Object.assign(p(g, 0), { x: -2000, y: 2000 }); for (let i = 0; i < 5 && g.state() !== 'gameOver'; i++) g.update();
      const b = tryVal(() => JSON.parse(st['sm.save']));
      return { sd, before, s1, a, b }; }),
    reload: withStore({ 'sm.save': '{"v":1,"played":{"stick":4,"zip":-3,"nobody":9},"wins":{"stick":2.7}}' }, () => (o => JSON.stringify({ v: o.v, played: o.played, wins: o.wins }))(boot(1280, 720, { noStart: true }).opt('saveData'))),
    full: withStore({}, st => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0 }); g.setCpu(true); koCpu(g);
      return { full: g.opt('storageFull'), sub: g.el('over-sub').textContent, kept: 'sm.save' in st }; }, true),
  }));
  const z = (o => JSON.stringify(o))({ v: 1, played: { stick: 0, brick: 0, zip: 0 }, wins: { stick: 0, brick: 0, zip: 0 } });
  check('M3-SAVE-01b: saveData (sanitizeSave of sm.save; a corrupt key loads as zeros and is not rewritten at boot) counts matches played / won per human fighter at each game over and writeSave() stores it in sm.save (CPU fighters and training not counted); a failed write sets storageFull and the game-over subtitle says "storage full"',
    !!R && R.fresh.sd === z && R.fresh.before === '{oops' && R.fresh.s1 === 'gameOver' && !!R.fresh.a && R.fresh.a.played.zip === 1 && R.fresh.a.wins.zip === 1 && R.fresh.a.played.brick === 0 &&
    !!R.fresh.b && R.fresh.b.played.zip === 2 && R.fresh.b.wins.zip === 1 &&
    R.reload === JSON.stringify({ v: 1, played: { stick: 4, brick: 0, zip: 0 }, wins: { stick: 2, brick: 0, zip: 0 } }) &&
    R.full.full === true && /storage full/i.test(R.full.sub) && R.full.kept === false, JSON.stringify(R));
}

// ---------- 259. ROADMAP M1-ENG-02e: the hit family's exit endHitstun(p); landing ends a non-tumble hitstun (spec run 98b8490) ----------
// Melee (SmashWiki "Hitstun"): a character that touches the ground in non-tumble hitstun with launch speed above 0.5 (2.63 ours, x5.26)
// enters its normal landing (about 4 frames) and the hitstun is overridden; at 0.5 or less the hitstun carries over to the ground.
// Measured at 98b8490: P2 falling onto the stage with hitstun 20 and no launch speed gets a 4-frame 'landing' action while its hitstun
// keeps counting (16 at the landing update); fuzz: hitstun > 0 under a 'landing' action on 471 player-updates (spec run 6cf8881).
{
  const land = (kbVy) => tryVal(() => {
    const g = boot(); ground(g); const b = p(g, 1), ACT = g.opt('actionable');
    Object.assign(b, { y: b.y - 12, onGround: false, vy: 2, vx: 0, kbVx: 0, kbVy, hitstun: 20, tumble: false });
    let landAt = -1, free = -1, h = null, act = null, dur = null;
    for (let i = 0; i < 30; i++) { g.update();
      if (landAt < 0 && b.onGround) { landAt = i; h = b.hitstun; act = b.action && b.action.type; dur = b.action && b.action.dur; }
      if (landAt >= 0 && free < 0 && ACT(b)) free = i - landAt; }
    return { landAt, h, act, dur, free };
  });
  const fast = land(4), slow = land(0);
  const bad = {}; let err = null;
  try {
    for (const stage of ['battlefield', 'fd']) for (let s = 0; s < 4; s++) { seed = 25900 + s * 17;
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: ['stick', 'zip', 'brick', 'stick'][s], p2: 'brick', level: 1, cpuLevel: 9, stage } }); g.setCpu(true);
      const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ', 'Semicolon'];
      for (let i = 0; i < 3000; i++) { if (i % 3 === 0) for (const k of K) g.keys[k] = Math.random() < 0.2; g.update(); if (g.state() === 'gameOver') g.restartMatch();
        for (const q of g.players) if (q.hitstun > 0 && q.action && q.action.type === 'landing') bad.landing = (bad.landing || 0) + 1; } }
  } catch (e) { err = e.message; }
  const fn = tryVal(() => boot().opt('endHitstun')), spd = tryVal(() => boot().opt('LAND_CANCEL_SPEED'));
  check('M1-ENG-02e: endHitstun(p) exists and LAND_CANCEL_SPEED is 2.63; P2 landing in non-tumble hitstun 20 with launch speed 4 has hitstun 0 and a 4-frame "landing" on the landing update and is actionable within 6 updates; with launch speed 0 its hitstun carries over (> 0 on the landing update, no "landing" action); over 2 stages x 4 seeds x 3000 random updates vs a level 9 CPU no player has hitstun under a "landing" action',
    typeof fn === 'function' && spd === 2.63 && !err && !!fast && fast.landAt >= 0 && fast.h === 0 && fast.act === 'landing' && fast.dur === 4 && fast.free >= 1 && fast.free <= 6 &&
    !!slow && slow.landAt >= 0 && slow.h > 0 && slow.act !== 'landing' && !bad.landing, JSON.stringify({ endHitstun: typeof fn, spd, err, fast, slow, fuzz: bad }));
  // Spec run 30ee13b: with the landing rule the CPU's down-throw follow-up no longer combos brick > stick 25-50, stick > brick 51-55 or
  // brick > brick 25-55 (section 239), so item 51 sets those 3 DTC_RANGE entries to -1 (no dice).
  const dtc = tryVal(() => JSON.stringify(boot().opt('DTC_RANGE')));
  check('M1-ENG-02e: DTC_RANGE is { stick: { stick: 50, brick: -1, zip: 75 }, brick: { stick: -1, brick: -1, zip: 40 }, zip: { stick: 50, brick: 55, zip: 75 } } (no down-throw follow-up dice where the landing rule breaks the combo)',
    dtc === JSON.stringify({ stick: { stick: 50, brick: -1, zip: 75 }, brick: { stick: -1, brick: -1, zip: 40 }, zip: { stick: 50, brick: 55, zip: 75 } }), dtc);
}

// ---------- 260. ROADMAP M3-SAVE-02b: "Save file" / "Load file" on the KEYS screen (Harper's draft proposals/done/M3-SAVE-02b.md, spec run 98b8490) ----------
// Measured at 98b8490: exportSave / importSave (M3-SAVE-02a) have no caller; there is no c-save / c-load button and no file input.
// The test stubs document.createElement (an <a> that records href / download / click), URL.createObjectURL (records the Blob), and the
// globals confirm / location; the file input's change event gets a fake File whose text() is a synchronous thenable.
{
  const R = tryVal(() => {
    const made = []; const blobs = []; const oldURL = URL.createObjectURL, oldRev = URL.revokeObjectURL, hadC = 'confirm' in globalThis, hadL = 'location' in globalThis, oC = globalThis.confirm, oL = globalThis.location;
    let reloads = 0, answer = true, asked = 0;
    URL.createObjectURL = b => { blobs.push(b); return 'blob:test/' + blobs.length; }; URL.revokeObjectURL = () => {};
    globalThis.confirm = () => { asked++; return answer; }; globalThis.location = { reload: () => { reloads++; } };
    try {
      const g = boot(1280, 720, { noStart: true, document: { createElement: tag => { const e = { tag, href: '', download: '', clicks: 0, style: {}, click() { this.clicks++; }, setAttribute(k, v) { this[k] = v; } }; made.push(e); return e; }, body: { appendChild: () => {}, removeChild: () => {} } } });
      const ids = (g.opt('MENU_ITEMS') || {}).controls || [];
      const exp = g.opt('exportSave')();
      g.tapBtn('c-save');
      const a = made.find(e => e.tag === 'a'), blob = blobs[0];
      let fileClicks = 0; g.el('c-file').click = () => { fileClicks++; };
      g.tapBtn('c-load');
      const fire = (text) => { const tgt = { files: [{ text: () => ({ then: f => f(text) }) }], value: 'C:\\fakepath\\x.json' }; (g.el('c-file')._L.change || []).forEach(f => f({ target: tgt, preventDefault: () => {} })); return tgt.value; };
      const good = JSON.stringify({ app: 'stick-melee', version: 'x', settings: { blood: false, cpuLevel: 7 }, save: null, profiles: null });
      g.settings.blood = true; g.settings.cpuLevel = 3;
      answer = false; const v0 = fire(good); const no = { blood: g.settings.blood, lvl: g.settings.cpuLevel, reloads, asked };
      answer = true; const v1 = fire(good); const yes = { blood: g.settings.blood, lvl: g.settings.cpuLevel, reloads, asked };
      g.settings.cpuLevel = 3; const v2 = fire('{not json'); const junk = { lvl: g.settings.cpuLevel, reloads, warn: g.el('c-warn').textContent };
      return { ids: ids.filter(i => i === 'c-save' || i === 'c-load'), dl: a && a.download, aClicks: a && a.clicks, href: a && a.href, blobSize: blob && blob.size, expSize: Buffer.byteLength(exp), blobType: blob && blob.type,
        fileClicks, v0, v1, v2, no, yes, junk, loadFn: typeof g.opt('loadSaveText') };
    } finally { URL.createObjectURL = oldURL; URL.revokeObjectURL = oldRev; if (hadC) globalThis.confirm = oC; else delete globalThis.confirm; if (hadL) globalThis.location = oL; else delete globalThis.location; }
  });
  const htmlOk = /<button id="c-save" style="min-width:0">Save file<\/button><button id="c-load" style="min-width:0">Load file<\/button>(?:<button id="c-quality" style="min-width:0"><\/button>)?<button id="c-reset">Reset<\/button><button id="c-back">Back<\/button>/.test(html) && /<input type="file" id="c-file" accept="\.json,application\/json" style="display:none">/.test(html);
  check('M3-SAVE-02b: the KEYS screen\'s last row is Save file / Load file / Reset / Back plus a hidden file input c-file (both new ids in MENU_ITEMS.controls); Save file downloads exportSave() as an application/json Blob named stick-melee-save.json; Load file clicks c-file; a chosen file asks confirm() (declined: nothing changes) then importSave + location.reload(); a bad file shows "Not a Stick Melee save file" in c-warn and does not reload; the input value is cleared each time',
    htmlOk && !!R && R.loadFn === 'function' && R.ids.length === 2 && R.dl === 'stick-melee-save.json' && R.aClicks === 1 && /^blob:test\//.test(R.href) && R.blobSize === R.expSize && R.blobType === 'application/json' &&
    R.fileClicks === 1 && R.no.blood === true && R.no.lvl === 3 && R.no.reloads === 0 && R.no.asked === 1 && R.yes.blood === false && R.yes.lvl === 7 && R.yes.reloads === 1 &&
    R.junk.lvl === 3 && R.junk.reloads === 1 && R.junk.warn === 'Not a Stick Melee save file' && R.v0 === '' && R.v1 === '' && R.v2 === '', JSON.stringify({ htmlOk, R }));
}

// ---------- 261. ROADMAP M3-AUD-04b: the title's sound button sets the SFX bus volume (Harper's draft proposals/done/M3-AUD-04b.md, spec run 98b8490) ----------
// Measured at 98b8490: m-sound toggles settings.sound (label "On" / "Off"); settings.vol.sfx (M3-AUD-04a) has no control and stays 100.
// Reviewer decision (owner decision 33): the title has no room for a row (FIGHT! ends at 354 of 375 px), so m-sound cycles the SFX bus
// through VOL_STEPS = [100, 75, 50, 25, 0]; m-music keeps its Off / Low / High (already a music volume); master / voice sliders wait for M3-UI-02.
{
  const R = tryVal(() => {
    const A = fakeAudio(); const g = boot(1280, 720, { noStart: true, window: { AudioContext: A.AC } });
    const out = [];
    for (let i = 0; i < 5; i++) { g.tapBtn('m-sound'); const au = g.opt('AUDIO'); au.ctx();
      out.push([g.el('m-sound').textContent, g.settings.vol.sfx, g.settings.sound, +au.buses.sfx.gain.value.toFixed(2)]); }
    return { out, steps: g.opt('VOL_STEPS'), music: g.el('m-music').textContent };
  });
  const want = [['SFX: 75%', 75, true, 0.75], ['SFX: 50%', 50, true, 0.5], ['SFX: 25%', 25, true, 0.25], ['SFX: 0%', 0, false, 0], ['SFX: 100%', 100, true, 1]];
  check('M3-AUD-04b: VOL_STEPS is [100, 75, 50, 25, 0]; each tap of the title\'s m-sound button sets settings.vol.sfx to the next step (from 100: 75, 50, 25, 0, 100), settings.sound = (vol.sfx > 0), the label "SFX: <n>%", and the sfx bus gain n / 100; m-music still reads "Music: ..."',
    !!R && JSON.stringify(R.steps) === '[100,75,50,25,0]' && JSON.stringify(R.out) === JSON.stringify(want) && /^Music: /.test(R.music), JSON.stringify(R));
}

// ---------- 262. ROADMAP M3-STAT-01a: per-player match stats and KO credit in the sim (Harper's draft proposals/done/M3-STAT-01a.md, rewritten at spec run 98b8490) ----------
// Measured at 98b8490: no player field records who hit it last, KOs, falls, self-destructs or damage dealt / taken.
// KO credit as ROADMAP M3-RULE-08: the last player whose hit landed, valid for 480 updates (8 s) and cleared after 60 updates on the ground and actionable.
// Reviewer decision (estimate, GDD deviations): a KO with credit = a KO for the hitter and a fall for the victim; without credit = an SD (not a fall).
{
  const zero = JSON.stringify({ kos: 0, falls: 0, sds: 0, dealt: 0, taken: 0 }), pick = o => o && JSON.stringify({ kos: o.kos, falls: o.falls, sds: o.sds, dealt: o.dealt, taken: o.taken });   // M3-STAT-01c adds keys
  const hitP2 = g => { const a = p(g, 0), b = p(g, 1); a.facing = 1; b.x = a.x + 30; b.facing = -1; const hp = b.hp; g.startAttack(a, 'jab'); for (let i = 0; i < 20 && b.hp === hp; i++) g.update(); return b.hp - hp; };
  const kill = (g, q) => { Object.assign(q, { hitstop: 0, x: -3000, y: 0, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: false }); g.update(); };
  const R = tryVal(() => {
    const g = boot(); ground(g); const a = p(g, 0), b = p(g, 1);
    const init = [pick(a.stats), pick(b.stats), b.lastHitBy, b.creditT];
    const d = hitP2(g); const afterHit = { dealt: +(a.stats.dealt).toFixed(3), taken: +(b.stats.taken).toFixed(3), d: +d.toFixed(3), by: b.lastHitBy, credit: b.creditT };
    kill(g, b); const ko = { a: JSON.stringify(a.stats), b: JSON.stringify(b.stats), stocks: b.stocks, by: b.lastHitBy };
    const g2 = boot(); ground(g2); kill(g2, p(g2, 1)); const sd = { a: JSON.stringify(p(g2, 0).stats), b: JSON.stringify(p(g2, 1).stats) };
    const g3 = boot(); ground(g3); hitP2(g3); const b3 = p(g3, 1); let clearedAt = -1; for (let i = 0; i < 200 && clearedAt < 0; i++) { g3.update(); if (b3.lastHitBy === -1) clearedAt = i; }
    kill(g3, b3); const late = { clearedAt, b: JSON.stringify(b3.stats), a: p(g3, 0).stats.kos };
    const g4 = boot(); ground(g4); const a4 = p(g4, 0), b4 = p(g4, 1); a4.facing = 1; b4.x = a4.x + 40; b4.facing = -1; g4.startAction(a4, 'grab'); steps(g4, 12);
    const hp4 = b4.hp; g4.startAction(a4, 'pummel'); steps(g4, 8); const pum = { d: b4.hp - hp4, taken: b4.stats && b4.stats.taken, dealt: a4.stats && a4.stats.dealt, by: b4.lastHitBy, held: !!(b4.action && b4.action.type === 'grabbed') };
    g.restartMatch(); const reset = [pick(a.stats), pick(b.stats), b.lastHitBy];
    return { init, afterHit, ko, sd, late, pum, reset, K: [g.opt('KO_CREDIT_FRAMES'), g.opt('KO_CREDIT_GROUND')] };
  });
  check('M3-STAT-01a: every player starts a match with stats {kos 0, falls 0, sds 0, dealt 0, taken 0}, lastHitBy -1, creditT 0; a P1 jab adds its damage to P1 dealt and P2 taken and sets P2 lastHitBy 0, creditT 480 (KO_CREDIT_FRAMES; KO_CREDIT_GROUND 60); P2 then KO\'d = P1 kos 1, P2 falls 1; an unhit P2 KO\'d = P2 sds 1, nobody kos; credit clears after 60-80 updates grounded and actionable, and a later KO is an SD; a pummel (it bypasses applyHit) counts the same way; restartMatch zeroes it all',
    !!R && R.init[0] === zero && R.init[1] === zero && R.init[2] === -1 && R.init[3] === 0 && R.afterHit.d > 0 && R.afterHit.dealt === R.afterHit.d && R.afterHit.taken === R.afterHit.d && R.afterHit.by === 0 && R.afterHit.credit >= 470 && R.afterHit.credit <= 480 &&
    JSON.parse(R.ko.a).kos === 1 && JSON.parse(R.ko.b).falls === 1 && JSON.parse(R.ko.b).sds === 0 && R.ko.by === -1 &&
    JSON.parse(R.sd.b).sds === 1 && JSON.parse(R.sd.b).falls === 0 && JSON.parse(R.sd.a).kos === 0 &&
    R.pum.d > 0 && R.pum.taken === R.pum.d && R.pum.dealt === R.pum.d && R.pum.by === 0 && R.late.clearedAt >= 55 && R.late.clearedAt <= 100 && JSON.parse(R.late.b).sds === 1 && R.late.a === 0 && R.reset[0] === zero && R.reset[1] === zero && R.reset[2] === -1 &&
    R.K[0] === 480 && R.K[1] === 60, JSON.stringify(R));
}

// ---------- 263. ROADMAP M3-STAT-01b: lifetime KOs / falls / SDs / damage per fighter in saveData (spec run 98b8490; after M3-STAT-01a) ----------
// Measured at 98b8490: sanitizeSave keeps only v / played / wins; showOver adds nothing else.
{
  const withStore = (init, fn) => { const store = Object.assign({}, init), had = Object.prototype.hasOwnProperty.call(globalThis, 'localStorage'), old = globalThis.localStorage;
    globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
    try { return fn(store); } catch (e) { return { err: e.message }; } finally { if (had) globalThis.localStorage = old; else delete globalThis.localStorage; } };
  const Z = { stick: 0, brick: 0, zip: 0 };
  const R = tryVal(() => ({
    old: withStore({ 'sm.save': '{"v":1,"played":{"zip":3},"wins":{"zip":1},"kos":{"zip":-2,"stick":4.9},"dealt":{"brick":"x"}}' }, () => (o => JSON.stringify({ v: o.v, played: o.played, wins: o.wins, kos: o.kos, falls: o.falls, sds: o.sds, dealt: o.dealt, taken: o.taken }))(boot(1280, 720, { noStart: true }).opt('saveData'))),   // these keys only (M3-STAT-01c adds more)
    game: withStore({}, st => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { p1: 'zip', p2: 'brick', level: 1, stage: 'fd' } }); g.setCpu(true);
      p(g, 0).stats = { kos: 2, falls: 1, sds: 1, dealt: 37.6, taken: 12.2 }; const c = p(g, 1); c.stocks = 1; c.stats = { kos: 5, falls: 5, sds: 5, dealt: 5, taken: 5 };
      Object.assign(c, { hitstop: 0, x: -3000, y: 0, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: false }); for (let i = 0; i < 5 && g.state() !== 'gameOver'; i++) g.update();
      return { state: g.state(), save: tryVal(() => JSON.parse(st['sm.save'])) }; }),
  }));
  const want = { v: 1, played: Object.assign({}, Z, { zip: 3 }), wins: Object.assign({}, Z, { zip: 1 }), kos: Object.assign({}, Z, { stick: 4 }), falls: Z, sds: Z, dealt: Z, taken: Z };
  const s = R && R.game && R.game.save;
  check('M3-STAT-01b: sanitizeSave adds kos / falls / sds / dealt / taken per fighter (non-negative integers, else 0; an old sm.save loads with zeros); at game over each human fighter\'s p.stats are added (dealt / taken rounded) and stored: zip with stats {kos 2, falls 1, sds 1, dealt 37.6, taken 12.2} beating a CPU brick saves zip kos 2, falls 1, sds 1, dealt 38, taken 12 and nothing for brick',
    !!R && R.old === JSON.stringify(want) && R.game.state === 'gameOver' && !!s && s.played.zip === 1 && s.kos && s.kos.zip === 2 && s.falls.zip === 1 && s.sds.zip === 1 && s.dealt.zip === 38 && s.taken.zip === 12 &&
    s.kos.brick === 0 && s.dealt.brick === 0, JSON.stringify(R));
}

// ---------- 264. ROADMAP M3-ART-02a: clank spark, shield ripple and strong-hit rays (Harper's draft proposals/done/M3-ART-02a.md, rewritten at spec run 98b8490) ----------
// Measured at 98b8490: effects kinds are ring / shock / streak / koblast / vstreak only; a clank, a blocked hit and a tumble hit add none of
// 'clank' / 'ripple' / 'rays'. The new kinds come from a presentation event emit('fx', ...) (GDD Architecture: the sim emits, presentation draws).
{
  const kinds = (g, n, each) => { const seen = new Set(); for (let i = 0; i < n; i++) { if (each) each(); g.update(); for (const e of g.effects()) seen.add(e.kind); } return seen; };
  const R = tryVal(() => {
    // clank: P1 jab vs P2 jab started the same update 50 apart (section 186)
    const g1 = boot(); g1.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g1.setCpu(false); ground(g1);
    const a1 = p(g1, 0), b1 = p(g1, 1); b1.x = a1.x + 50; a1.facing = 1; b1.facing = -1; g1.startAttack(a1, 'jab'); g1.startAttack(b1, 'jab');
    const k1 = kinds(g1, 15); const reb = a1.hp === 0 && b1.hp === 0;
    // shield: P1 holds shield, P2 jabs it
    const g2 = boot(); ground(g2); const a2 = p(g2, 0), b2 = p(g2, 1); b2.x = a2.x + 30; b2.facing = -1; a2.facing = 1; g2.keys.KeyL = true; steps(g2, 4);
    g2.startAttack(b2, 'jab'); const k2 = kinds(g2, 15); g2.keys.KeyL = false;
    // strong hit: P2 at 150%, P1 fsmash; weak hit: P2 at 0%, P1 jab
    const strong = (atkName, pct) => { const g = boot(); ground(g); const a = p(g, 0), b = p(g, 1); b.x = a.x + 35; b.hp = pct; a.facing = 1; g.startAttack(a, atkName);
      let tumble = false; const k = kinds(g, 30, () => {}); tumble = b.lastKB > 80; return { k: [...k], tumble }; };
    const S1 = strong('fsmash', 150), W1 = strong('jab', 0);
    // drawEffects draws each new kind without throwing and with strokes
    const strokes = []; const g5 = boot(1280, 720, { strokes }); ground(g5);
    let drawn = true; const per = {};
    for (const kind of ['clank', 'ripple', 'rays']) { g5.effects().length = 0; g5.effects().push({ kind, x: 600, y: 300, t: 2, dur: 14, color: '#fff', r: 30, ang: 0 }); strokes.length = 0;
      try { g5.render(); } catch (e) { drawn = false; } per[kind] = strokes.length; }
    g5.effects().length = 0; strokes.length = 0; g5.render(); const base = strokes.length;
    return { clank: k1.has('clank'), reb, ripple: k2.has('ripple'), strong: S1, weak: W1, drawn, per, base };
  });
  check('M3-ART-02a: a jab-vs-jab clank adds a "clank" effect, a jab on a held shield a "ripple" effect, a tumble hit (fsmash on P2 at 150%) a "rays" effect and a 0% jab none; drawEffects draws each of the 3 kinds with more strokes than an empty frame',
    !!R && R.clank && R.reb && R.ripple && R.strong.tumble && R.strong.k.includes('rays') && !R.weak.tumble && !R.weak.k.includes('rays') && R.drawn &&
    R.per.clank > R.base && R.per.ripple > R.base && R.per.rays > R.base, JSON.stringify(R));
}

// ---------- 265. ROADMAP M3-STAT-01c: play time and L-cancel rate per fighter (spec run 98b8490; after M3-STAT-01b) ----------
// Measured at 98b8490: p.lcancels counts L-cancels, but no counter of aerial landings with lag outside training, and no play time is saved.
{
  const land = (h, lc) => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), pl = g.platforms()[0]; p(g, 1).x = pl.x + 40; a.x = pl.x + pl.w / 2;
    Object.assign(a, { y: pl.y - 40 - h, vy: 0, vx: 0, onGround: false }); g.startAttack(a, 'fair');
    for (let i = 0; i < 80 && !a.onGround; i++) { if (lc) a.lcancelT = 5; g.update(); }
    return { dur: a.action && a.action.dur, s: a.stats && [a.stats.lcTry, a.stats.lcOk] }; };
  const withStore = (fn) => { const store = {}, had = Object.prototype.hasOwnProperty.call(globalThis, 'localStorage'), old = globalThis.localStorage;
    globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
    try { return fn(store); } catch (e) { return { err: e.message }; } finally { if (had) globalThis.localStorage = old; else delete globalThis.localStorage; } };
  const R = tryVal(() => { let h = 5; while (h < 200 && !(land(h, false).dur > 4)) h += 5;
    const off = land(h, false), on = land(h, true);
    const save = withStore(st => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { p1: 'zip', p2: 'brick', level: 1, stage: 'fd' } }); g.setCpu(true);
      for (let i = 0; i < 600; i++) { g.update(); }
      const a = p(g, 0); if (a.stats) { a.stats.lcTry = 7; a.stats.lcOk = 3; }
      const c = p(g, 1); c.stocks = 1; Object.assign(c, { hitstop: 0, x: -3000, y: 0, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: false }); for (let i = 0; i < 5 && g.state() !== 'gameOver'; i++) g.update();
      const mf = g.opt('matchFrames'); return { mf, s: tryVal(() => JSON.parse(st['sm.save'])) }; });
    return { h, off, on, save };
  });
  const s = R && R.save && R.save.s;
  check('M3-STAT-01c: p.stats also counts lcTry (aerial landings that take landing lag, any mode) and lcOk (of those, L-cancelled); saveData adds secs / lcTry / lcOk per fighter: a 10 s match as zip with lcTry 7, lcOk 3 saves secs 10 (Math.round(matchFrames / 60)), lcTry 7, lcOk 3',
    !!R && R.off.dur > 4 && JSON.stringify(R.off.s) === '[1,0]' && JSON.stringify(R.on.s) === '[1,1]' && !!s && !!s.secs && s.secs.zip === Math.round(R.save.mf / 60) && s.secs.zip >= 9 && s.secs.zip <= 11 &&
    s.lcTry.zip === 7 && s.lcOk.zip === 3 && s.secs.brick === 0, JSON.stringify(R));
}

// ---------- 266. ROADMAP M3-ART-02b: the normal hit spark (white star) (spec run 98b8490; after M3-ART-02a) ----------
// Measured at 98b8490: a hit only emits 'particles' (dots); no 'star' effect exists. ROADMAP M3-ART-02: normal hit = a white star.
{
  const run = (shield) => tryVal(() => { const g = boot(); ground(g); const a = p(g, 0), b = p(g, 1); b.x = a.x + 30; b.facing = -1; a.facing = 1;
    if (shield) { g.keys.KeyL = true; steps(g, 4); } g.startAttack(b, 'jab'); const seen = []; let at = null;
    for (let i = 0; i < 15; i++) { g.update(); for (const e of g.effects()) if (e.kind === 'star' && !seen.includes(e)) { seen.push(e); at = { x: Math.round(e.x - a.x), dur: e.dur, r: e.r }; } }
    g.keys.KeyL = false; return { n: seen.length, at, hp: a.hp }; });
  const R = tryVal(() => { const hit = run(false), blk = run(true);
    const strokes = []; const g5 = boot(1280, 720, { strokes }); ground(g5); g5.effects().length = 0; g5.render(); const base = strokes.length;
    g5.effects().push({ kind: 'star', x: 600, y: 300, t: 2, dur: 10, color: '#fff', r: 16 }); strokes.length = 0; let ok = true; try { g5.render(); } catch (e) { ok = false; }
    return { hit, blk, drawn: ok, strokes: strokes.length, base }; });
  check('M3-ART-02b: a jab that hits P1 adds exactly one "star" effect (dur 10, r between 12 and 30) within 15 units of P1; a jab on P1\'s shield adds none; drawEffects draws a star with more strokes than an empty frame',
    !!R && R.hit.n === 1 && R.hit.hp > 0 && R.hit.at.dur === 10 && R.hit.at.r >= 12 && R.hit.at.r <= 30 && Math.abs(R.hit.at.x) <= 15 && R.blk.n === 0 && R.drawn && R.strokes > R.base, JSON.stringify(R));
}

// ---------- 267. ROADMAP M1-ENG-02f: the ledge family's exit endLedge(p) (Harper's draft proposals/done/M1-ENG-02f.md, rewritten at spec run 14baf7e) ----------
// Measured at 14baf7e: p.ledge is cleared in 6 places (resetPositions, applyHit, startAttack, ledgeOptions, respawn, restartMatch) and
// p.ledgeT is never reset when the hang ends (only on the next grab), so a player off the ledge keeps its old hang time.
{
  const ledgeGrab = g => { const a = p(g, 0), main = g.platforms()[0]; Object.assign(a, { x: main.x + main.w + 15, y: main.y + 10, vx: 0, vy: 2, onGround: false, helpless: false, action: null });
    let n = 0; while (!a.ledge && n++ < 10) g.update(); return a; };
  const R = tryVal(() => {
    const out = { fn: typeof tryVal(() => boot().opt('endLedge')) };
    const g = boot(1280, 720, { realKeys: true }); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = ledgeGrab(g); out.grab = a.ledge; steps(g, 20); out.hang = a.ledgeT;
    g.keys.ArrowDown = true; g.update(); g.keys.ArrowDown = false; out.drop = { ledge: a.ledge, ledgeT: a.ledgeT, noLedgeT: a.noLedgeT };
    const g2 = boot(); g2.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g2.setCpu(false); ground(g2);
    const b = ledgeGrab(g2); let n = 0; while (b.ledge && n++ < 400) g2.update(); out.auto = { ledgeT: b.ledgeT, noLedgeT: b.noLedgeT, n };
    return out;
  });
  const INV = { 'ledgeT off the ledge': q => q.ledge || !q.ledgeT, 'ledge+action': q => !(q.ledge && q.action), 'ledge+hitstun': q => !(q.ledge && q.hitstun > 0),
    'ledge+pending': q => !(q.ledge && q.pending), 'ledge+shielding': q => !(q.ledge && q.shielding), 'ledge+helpless': q => !(q.ledge && q.helpless) };
  const bad = {}; let err = null;
  try {
    for (const stage of ['battlefield', 'fd']) for (let s = 0; s < 3; s++) {
      seed = 26700 + s * 31;
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: ['stick', 'zip', 'brick'][s], p2: ['brick', 'stick', 'zip'][s], level: 9, stage } }); g.setCpu(true);
      const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ'];
      for (let i = 0; i < 3000; i++) { if (i % 3 === 0) for (const k of K) g.keys[k] = Math.random() < 0.18; g.update(); if (g.state() === 'gameOver') g.restartMatch();
        for (const q of g.players) for (const n in INV) if (!INV[n](q)) bad[n] = (bad[n] || 0) + 1; }
    }
  } catch (e) { err = e.message; }
  check('M1-ENG-02f: endLedge(p) exists and ends the hang (ledge false, ledgeT 0); a drop after 20 updates on the ledge leaves ledgeT 0 and noLedgeT LEDGE_REGRAB_LOCK 29; the 300-update auto-drop leaves ledgeT 0 and noLedgeT 30; over 2 stages x 3 seeds x 3000 random updates vs a level 9 CPU no player has ledgeT > 0 off the ledge, or the ledge together with an action / hitstun / pending / shield / helpless',
    !!R && R.fn === 'function' && R.grab && R.hang >= 20 && R.drop.ledge === false && R.drop.ledgeT === 0 && R.drop.noLedgeT === 29 && R.auto.ledgeT === 0 && R.auto.noLedgeT === 30 && !err && Object.keys(bad).length === 0,
    JSON.stringify({ R, err, bad }));
}

// ---------- 268. ROADMAP M0-INPUT-03a: keyboard / pad ground A starts on the press update (owner decision 36; Harper's draft proposals/done/M0-INPUT-03a-2.md, rewritten at spec run 14baf7e) ----------
// Measured at 14baf7e: a keyboard J tap starts the jab on update 2 (on the release), a held J starts nothing until HEAVY_HOLD 8 and then
// charges an fsmash; neutral pad A held = fsmash. Melee (owner decision 36): the move starts on the press update; tilt vs smash is picked at
// that moment by the stick (flick) or the C-stick; holding A only charges a smash that has already started, frozen at its charge frame
// (M1-ATK-07 chargeFrame 4) and continuing from there on release. These tests press the game's real keys (boot option realKeys).
{
  const kb = (keysDown, holdN, lead = 0, setup) => tryVal(() => {
    const g = boot(1280, 720, { realKeys: true }); ground(g); const a = p(g, 0); a.facing = 1; if (setup) setup(g, a);
    keysDown.forEach(k => g.keys[k] = true); steps(g, lead);
    g.keys.KeyJ = true; g.update(); const r = { t1: a.attackType, f1: a.attackFrame, pend1: !!a.pending };
    let chargeAt = -1; for (let i = 2; i <= holdN; i++) { g.update(); if (chargeAt < 0 && a.pending && a.pending.charging) chargeAt = i; }
    r.chargeAt = chargeAt; r.chType = a.pending && a.pending.type; r.tHeld = a.attackType;
    g.keys.KeyJ = false; g.update(); keysDown.forEach(k => g.keys[k] = false);
    Object.assign(r, { tRel: a.attackType, fRel: a.attackFrame, mult: +(a.chargeMult || 1).toFixed(3), heavy: a.heavy, pendRel: !!a.pending });
    return r;
  });
  const R = {
    jab: kb([], 1), jabHeld: kb([], 12), ftilt: kb(['ArrowRight'], 1, 2), dtilt: kb(['ArrowDown'], 1, 2),
    fsTap: kb(['ArrowRight'], 1), fsHold: kb(['ArrowRight'], 30), usHold: kb(['ArrowUp'], 30),
  };
  const P = tryVal(() => {
    const pad = { connected: true, mapping: 'standard', id: 'p', index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    const mk = () => { const g = boot(1280, 720, { realKeys: true, navigator: { maxTouchPoints: 0, getGamepads: () => [pad, null, null, null] } }); pad.axes[0] = 0; pad.buttons[0] = { pressed: false, value: 0 }; ground(g); const a = p(g, 0); a.facing = 1; return { g, a }; };
    let { g, a } = mk(); pad.buttons[0] = { pressed: true, value: 1 }; g.update(); const jab = a.attackType; steps(g, 10); const jabHeld = a.attackType || (a.pending && 'pending'); pad.buttons[0] = { pressed: false, value: 0 }; steps(g, 30);
    ({ g, a } = mk()); pad.axes[0] = 1; pad.buttons[0] = { pressed: true, value: 1 }; g.update(); const fs = a.attackType; pad.axes[0] = 0; pad.buttons[0] = { pressed: false, value: 0 }; steps(g, 30);
    return { jab, jabHeld, fs };
  });
  const T = tryVal(() => {   // guard: the touch A button keeps tap = light / hold = heavy (part c draws its wait)
    const g = boot(); ground(g); const a = p(g, 0); g.touch.attack = true; steps(g, 4); const at4 = a.attackType; steps(g, 6); const ch = !!(a.pending && a.pending.charging); g.touch.attack = false; g.update();
    return { at4, ch, rel: a.attackType };
  });
  const ok = !!R.jab && R.jab.t1 === 'jab' && R.jab.f1 >= 1 && R.jabHeld.chargeAt < 0 && /^(jab|jab2|rapidjab|null)$/.test(String(R.jabHeld.tHeld)) && R.jabHeld.t1 === 'jab'
    && R.ftilt.t1 === 'ftilt' && R.dtilt.t1 === 'dtilt'
    && R.fsTap.t1 === 'fsmash' && R.fsTap.mult === 1 && !R.fsTap.pendRel
    && R.fsHold.t1 === 'fsmash' && R.fsHold.chargeAt >= 3 && R.fsHold.chargeAt <= 5 && R.fsHold.chType === 'fsmash' && R.fsHold.tRel === 'fsmash' && R.fsHold.mult > 1.1 && R.fsHold.mult <= 1.367 && R.fsHold.fRel <= 5 && !R.fsHold.heavy
    && R.usHold.t1 === 'usmash' && R.usHold.chType === 'usmash' && R.usHold.tRel === 'usmash'
    && !!P && P.jab === 'jab' && P.jabHeld !== 'pending' && P.fs === 'fsmash';
  check('M0-INPUT-03a: keyboard / pad ground A starts on the press update: J alone = jab on update 1 (held 12: never a charge); right / down held 2 updates first, then J = ftilt / dtilt on update 1; right + J on the same update (keyboard flick) = fsmash on update 1, tapped: no charge (chargeMult 1); held 30: the fsmash runs to its chargeFrame (pending.charging with type fsmash from update 3-5), released: fsmash continues with 1.1 < chargeMult <= 1.367 and attackFrame <= 5, not heavy; up + J held = usmash charged the same way; pad button 0 = jab on the press poll (held: no wait), stick to full + button 0 = fsmash on the press poll',
    ok, JSON.stringify({ R, P }));
  check('M0-INPUT-03 (guard): the touch A button keeps tap = light / hold = heavy: held 4 updates nothing has started, held 10 a smash charges, released it fires', !!T && T.at4 === null && T.ch && T.rel === 'fsmash', JSON.stringify(T));
}
// ---------- 269. ROADMAP M0-INPUT-03b: keyboard / pad aerials and specials start on the press update (owner decision 36; Harper's draft proposals/done/M0-INPUT-03b.md, rewritten at spec run 14baf7e) ----------
// Measured at 14baf7e: a keyboard J tap in the air starts the aerial on the release (update 2), held 8 updates it becomes the heavy aerial;
// K the same for specials. Melee: aerials and specials start on the press; heavy aerials / specials stay touch-only (GDD deviation).
// B-reverse (M1-ATK-12): back on the stick in the 2 updates after the B press turns the special around (today through the pending wait).
{
  const go = (key, dirs, holdN, air, rev) => tryVal(() => {
    const g = boot(1280, 720, { realKeys: true }); ground(g); const a = p(g, 0); a.facing = 1;
    if (air) Object.assign(a, { y: a.y - 200, vy: -2, onGround: false, jumps: 1 });
    dirs.forEach(k => g.keys[k] = true); g.keys[key] = true; g.update(); const t1 = a.attackType;
    if (rev) { dirs.forEach(k => g.keys[k] = false); g.keys.ArrowLeft = true; }
    steps(g, holdN - 1); const held = a.attackType; g.keys[key] = false; g.keys.ArrowLeft = false; dirs.forEach(k => g.keys[k] = false); g.update();
    return { t1, held, type: a.attackType, heavy: a.heavy, facing: a.facing, twinkle: a.twinkle || 0 };
  });
  const R = { nair: go('KeyJ', [], 1, true), nairHeld: go('KeyJ', [], 12, true), fair: go('KeyJ', ['ArrowRight'], 1, true), dair: go('KeyJ', ['ArrowDown'], 12, true),
    nB: go('KeyK', [], 1), nBHeld: go('KeyK', [], 12), sB: go('KeyK', ['ArrowRight'], 1), uBair: go('KeyK', ['ArrowUp'], 12, true), rev: go('KeyK', [], 3, false, true) };
  const T = tryVal(() => { const g = boot(); ground(g); const a = p(g, 0); Object.assign(a, { y: a.y - 200, vy: -2, onGround: false, jumps: 1 }); g.touch.attack = true; steps(g, 10); g.touch.attack = false; g.update(); return { type: a.attackType, heavy: a.heavy }; });
  const ok = !!R.nair && R.nair.t1 === 'nair' && !R.nair.heavy && R.nairHeld.t1 === 'nair' && !R.nairHeld.heavy && R.fair.t1 === 'fair' && R.dair.t1 === 'dair' && !R.dair.heavy
    && R.nB.t1 === 'nspecial' && !R.nB.heavy && R.nBHeld.t1 === 'nspecial' && !R.nBHeld.heavy && R.sB.t1 === 'sspecial' && R.uBair.t1 === 'uspecial' && !R.uBair.heavy
    && R.rev.t1 === 'nspecial' && R.rev.facing === -1;
  check('M0-INPUT-03b: keyboard aerials and specials start on the press update and are never heavy: J in the air = nair / fair / dair on update 1 (held 12: not heavy); K = nspecial / sspecial on update 1 (held 12: not heavy), up + K in the air = uspecial (held 12: not heavy); B-reverse: K then back (left) on the next 2 updates turns the nspecial around (facing -1)',
    ok, JSON.stringify(R));
  check('M0-INPUT-03 (guard): the touch A button held 10 updates in the air still gives the heavy nair', !!T && T.type === 'nair' && T.heavy === true, JSON.stringify(T));
}
// ---------- 270. ROADMAP M0-INPUT-03c: touch A / B wait drawn as a wind-up from its first update (owner decision 36, reviewer's choice for touch) ----------
// Measured at 14baf7e: while the touch A button is held and the game waits for light vs heavy (p.pending, not charging, up to HEAVY_HOLD 8
// updates), P1's joints are those of idle (max joint distance < 1 unit on updates 1-3). Spec: actionPose draws a wind-up toward the
// smash wind-up pose, scaled by the wait (P.t / HEAVY_HOLD), from the first update; frame data unchanged.
{
  const R = tryVal(() => {
    const mk = () => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, blood: false, stage: 'fd' } }); g.setCpu(false); ground(g); const a = p(g, 0), b = p(g, 1), pl = g.platforms()[0]; a.x = pl.x + pl.w / 2; a.facing = 1; b.x = pl.x + 20; steps(g, 10); return { g, a }; };
    const dist = (P, Q) => Math.max(...P.map((j, i) => Math.hypot(j[0] - Q[i][0], j[1] - Q[i][1])));
    let { g, a } = mk(); steps(g, 3); const idle = poseOf(g, a);
    ({ g, a } = mk()); g.touch.attack = true; const d = []; for (let i = 0; i < 3; i++) { g.update(); d.push(+dist(poseOf(g, a), idle).toFixed(1)); } const pend = !!a.pending; g.touch.attack = false; g.update(); const rel = a.attackType;
    return { d, pend, rel };
  });
  check('M0-INPUT-03c: holding the touch A button, P1\'s joints move away from idle from the first update of the light / heavy wait (max joint distance >= 2 units on update 1 and >= 5 by update 3, still pending); released on update 4 it still jabs',
    !!R && R.d[0] >= 2 && R.d[2] >= 5 && R.pend && R.rel === 'jab', JSON.stringify(R));
}

// ---------- 271. ROADMAP M1-ENG-02g: the grab family's invariants (guard; Harper's draft proposals/done/M1-ENG-02g.md reviewed at spec run 14baf7e) ----------
// releaseGrab(holder, launch) is the grab family's exit (it clears holder.grabInfo and the victim's "grabbed" action). Measured at 14baf7e over
// the fuzz below (2 stages x 3 seeds x 3000 updates vs a level 9 CPU; 492 "grabbed", 278 "hold", 95 "pummel", 480 "throw" player-updates): every
// invariant holds, so the family needs no code change; this guard keeps it so.
{
  const bad = {}, seen = {}; let err = null;
  try {
    for (const stage of ['battlefield', 'fd']) for (let s = 0; s < 3; s++) {
      seed = 27100 + s * 31;
      const g = boot(); g.startMatch({ countdown: 0, settings: { p1: ['stick', 'zip', 'brick'][s], p2: ['brick', 'stick', 'zip'][s], level: 9, stage } }); g.setCpu(true);
      const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ'];
      for (let i = 0; i < 3000; i++) { if (i % 3 === 0) for (const k of K) g.keys[k] = Math.random() < 0.18; g.update(); if (g.state() === 'gameOver') g.restartMatch();
        for (const q of g.players) { const A = q.action && q.action.type; seen[A] = (seen[A] || 0) + 1;
          const inv = { 'grabInfo without hold / pummel / throw': !q.grabInfo || /^(hold|pummel|throw)$/.test(A), 'grabInfo victim not grabbed': !q.grabInfo || (g.players[q.grabInfo.victim].action || {}).type === 'grabbed',
            'grabbed without its holder': A !== 'grabbed' || (g.players[q.action.by].grabInfo || {}).victim === q.id, 'hold / pummel without grabInfo': !/^(hold|pummel)$/.test(A) || !!q.grabInfo };
          for (const n in inv) if (!inv[n]) bad[n] = (bad[n] || 0) + 1; } }
    }
  } catch (e) { err = e.message; }
  check('M1-ENG-02g (guard): 2 stages x 3 seeds x 3000 random updates vs a level 9 CPU: a player with grabInfo is in hold / pummel / throw and its victim is "grabbed"; a "grabbed" player\'s holder has grabInfo naming it; hold / pummel always have grabInfo (grabs exercised: >= 100 "grabbed" updates)',
    !err && Object.keys(bad).length === 0 && (seen.grabbed || 0) >= 100, err || JSON.stringify({ bad, grabbed: seen.grabbed, hold: seen.hold, throw: seen.throw }));
}

// ---------- 272. ROADMAP M3-ART-04a: settings.quality 'high' / 'low' / 'auto'; low = particles x 0.25, no trails, no blood, dpr 1 (spec run 14baf7e) ----------
// Refined done-when (reviewer, owner decision 33): instead of a raw draw-call ratio (stick figures dominate the calls), measure each effect the
// low setting removes. 'auto' is stored and sanitized here; its frame-time switching is part b.
{
  const run = q => tryVal(() => {
    const strokes = []; const g = boot(1280, 720, { strokes }); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, blood: true, stage: 'fd' } }); g.setCpu(false);
    g.settings.quality = q; g.settings.blood = true; tryVal(() => g.opt('resize')()); ground(g);
    const a = p(g, 0), v = p(g, 1); a.facing = 1; v.x = a.x + 40; v.hp = 120; g.startAttack(a, 'fsmash');
    let maxPart = 0, maxBlood = 0, swing = 0;
    for (let i = 0; i < 30; i++) { strokes.length = 0; g.update(); g.render(); if (i >= 2 && i <= 8) swing += strokes.length; maxPart = Math.max(maxPart, (g.opt('particles') || []).length); maxBlood = Math.max(maxBlood, g.blood().length); }
    return { maxPart, maxBlood, swing, hit: v.hp > 120, w: g.canvas.width };
  });
  const H = run('high'), L = run('low');
  const S = tryVal(() => { const g = boot(); const san = g.opt('sanitizeSettings'); return { dflt: g.opt('SETTINGS_DEFAULTS').quality, low: san({ quality: 'low' }).quality, auto: san({ quality: 'auto' }).quality, bad: san({ quality: 'ultra' }).quality }; });
  check('M3-ART-04a: settings.quality defaults to "high" and sanitizes to high / low / auto (else high); in the same fsmash hit at 120 % with blood on, "low" spawns <= 40 % of the particles of "high" (Math.ceil(n * 0.25) per burst) (and > 0), no blood (high > 0), draws fewer strokes during the swing (no trail), and resize() gives a canvas at dpr 1 (1280 wide at devicePixelRatio 2; high 2560)',
    !!H && !!L && !!S && S.dflt === 'high' && S.low === 'low' && S.auto === 'auto' && S.bad === 'high' && H.hit && L.hit && L.maxPart > 0 && L.maxPart <= 0.4 * H.maxPart && H.maxBlood > 0 && L.maxBlood === 0 && L.swing < H.swing && H.w === 2560 && L.w === 1280,
    JSON.stringify({ H, L, S }));
}

// ---------- 273. ROADMAP M2-STG-01: player-facing stage names without Nintendo marks (owner decision 4; spec run 8237eeb) ----------
// Measured at 8237eeb: STAGES.battlefield.name = 'Battlefield', STAGES.fd.name = 'Final Dest.' and the title's Stage button shows them.
// Spec: 'Proving Grounds' / 'Last Stand' (ROADMAP placeholders, checked: not a game-stage trademark); ids stay 'battlefield' / 'fd'
// so a saved settings.stage still loads.
{
  const R = tryVal(() => {
    const g = boot(1280, 720, { noStart: true }); const S = g.opt('STAGES');
    g.settings.stage = 'battlefield'; g.opt('refreshMenu')(); const bfBtn = g.el('m-stage').textContent;
    g.tapBtn('m-stage'); const fdBtn = g.el('m-stage').textContent, fdId = g.settings.stage;
    const g2 = boot(1280, 720, { noStart: true }); g2.startMatch({ countdown: 0, settings: { stage: 'fd' } }); const loaded = g2.opt('currentStage');
    const names = Object.keys(S).map(k => S[k].name).join('|');
    return { bf: S.battlefield.name, fd: S.fd.name, bfBtn, fdBtn, fdId, loaded, marks: /battlefield|final dest/i.test(names) };
  });
  check('M2-STG-01: STAGES.battlefield.name is "Proving Grounds" and STAGES.fd.name "Last Stand"; the title Stage button shows them (cycling battlefield -> fd); no stage name contains "Battlefield" or "Final Dest"; the ids stay: settings.stage "fd" still starts on currentStage "fd"',
    !!R && R.bf === 'Proving Grounds' && R.fd === 'Last Stand' && R.bfBtn === 'Proving Grounds' && R.fdBtn === 'Last Stand' && R.fdId === 'fd' && R.loaded === 'fd' && !R.marks, JSON.stringify(R));
}

// ---------- 274. ROADMAP M2-STG-00a: stage geometry read from STAGES data (no stage-name branches in getPlatforms) ----------
// Measured at 8237eeb: getPlatforms() branches on currentStage === 'fd'; any other id (a new STAGES entry) gets the battlefield layout
// (main 720 wide + 3 platforms). Spec: STAGES[id].main.w and STAGES[id].plats [{ dx, dy, w }] (dx from the main stage's left edge,
// dy above its top surface) build the list; battlefield and fd come out identical to today (golden values below, tolerance 1e-6).
{
  const R = tryVal(() => {
    const geo = stage => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage } }); return g.platforms().map(q => [q.x, q.y, q.w, q.h, !!q.main, !!q.soft, q.depth || 0]); };
    const bf = geo('battlefield'), fd = geo('fd');
    const g = boot(1280, 720, { noStart: true }); const S = g.opt('STAGES');
    S.test = { name: 'Test', blast: [-200, 200, 180, -120], main: { w: 600 }, plats: [{ dx: 100, dy: 150, w: 120 }] };
    g.startMatch({ countdown: 0, settings: { stage: 'test' } }); const T = g.platforms().map(q => [q.x, q.y, q.w, q.h, !!q.main, !!q.soft]);
    for (let i = 0; i < 300; i++) g.update();
    const sane = g.players.every(q => Number.isFinite(q.x) && Number.isFinite(q.y));
    return { bf, fd, T, sane };
  });
  const near = (A, B) => !!A && A.length === B.length && A.every((r, i) => r.every((v, j) => typeof v === 'number' ? Math.abs(v - B[i][j]) < 1e-6 : v === B[i][j]));
  const BF = [[440, 612, 720, 18, true, false, 130], [512, 494, 187.2, 12, false, true, 0], [900.8, 494, 187.2, 12, false, true, 0], [706.4, 376, 187.2, 12, false, true, 0]];
  const FD = [[350, 612, 900, 18, true, false, 130]];
  check('M2-STG-00a: getPlatforms() builds the stage from STAGES[currentStage].main.w and .plats ({ dx, dy, w }: dx from the main stage\'s left edge, dy above its top): battlefield and fd give exactly today\'s platforms; a new STAGES entry "test" (main w 600, one platform dx 100 dy 150 w 120) gives main x 500 y 612 w 600 and a soft platform x 600 y 462 w 120 h 12, and 300 updates on it stay finite',
    !!R && near(R.bf, BF) && near(R.fd, FD) && near(R.T, [[500, 612, 600, 18, true, false], [600, 462, 120, 12, false, true]]) && R.sane, JSON.stringify(R));
}

// ---------- 276. ROADMAP M2-STG-00b: per-stage spawn and respawn points in STAGES (spec run 30ee13b; Harper's draft proposals/done/M2-STG-00b.md) ----------
// Measured at 30ee13b: resetPositions puts P1 / P2 at main.x + main.w * 0.3 / 0.7 on every stage (battlefield 656 / 944, fd 620 / 980) and
// respawn uses the global RESPAWN_POINTS [-70, 70, -25, 25] from the main stage's centre. Spec: STAGES[id].spawns (4 x offsets from the
// main stage's centre, players by slot) and an optional STAGES[id].respawns (default RESPAWN_POINTS); battlefield / fd positions unchanged.
{
  const R = tryVal(() => {
    const at = stage => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage } }); return [g.players[0].x, g.players[1].x, g.players[0].y, g.players[1].y]; };
    const bf = at('battlefield'), fd = at('fd');
    const g = boot(1280, 720, { noStart: true }); const S = g.opt('STAGES');
    const bfSp = JSON.stringify(S.battlefield && S.battlefield.spawns), fdSp = JSON.stringify(S.fd && S.fd.spawns);
    S.test = { name: 'Test', blast: [-200, 200, 180, -120], main: { w: 600 }, plats: [], spawns: [-200, 250, -60, 60], respawns: [-150, 150, -50, 50] };
    g.startMatch({ countdown: 0, settings: { stage: 'test' } });
    const m = g.platforms()[0], cx = m.x + m.w / 2, a = p(g, 0), b = p(g, 1);
    const T = [a.x - cx, b.x - cx, m.y - a.y];
    g.opt('respawn')(a); const r1 = a.x - cx; g.opt('respawn')(b); const r2 = b.x - cx;   // b's own point (150) is free: a sits at -150
    const h = boot(1280, 720, { noStart: true }); h.startMatch({ countdown: 0, settings: { stage: 'fd' } }); const hm = h.platforms()[0], hx = hm.x + hm.w / 2;
    h.opt('respawn')(p(h, 0)); const d1 = p(h, 0).x - hx;   // no respawns on fd: RESPAWN_POINTS stays the default
    for (let i = 0; i < 200; i++) g.update();
    return { bf, fd, bfSp, fdSp, T, r1, r2, d1, sane: g.players.every(q => Number.isFinite(q.x) && Number.isFinite(q.y)) };
  });
  const eq = (A, B) => !!A && A.length === B.length && A.every((v, i) => Math.abs(v - B[i]) < 1e-6);
  check('M2-STG-00b: STAGES.battlefield.spawns is [-144, 144, -72, 72] and STAGES.fd.spawns [-180, 180, -90, 90] (x offsets from the main stage\'s centre), and match start still puts P1 / P2 at x 656 / 944 (battlefield) and 620 / 980 (fd), feet 40 above the stage; a STAGES entry "test" with spawns [-200, 250, -60, 60] starts P1 at centre - 200 and P2 at centre + 250, and its respawns [-150, 150, -50, 50] respawn P1 at centre - 150 and P2 at centre + 150; on fd (no respawns) P1 respawns at centre - 70 (RESPAWN_POINTS); 200 updates on the test stage stay finite',
    !!R && R.bfSp === '[-144,144,-72,72]' && R.fdSp === '[-180,180,-90,90]' && eq(R.bf, [656, 944, R.bf[2], R.bf[2]]) && eq(R.fd, [620, 980, R.fd[2], R.fd[2]]) && Math.abs(612 - 40 - R.bf[2]) < 1e-6
      && eq(R.T, [-200, 250, 40]) && Math.abs(R.r1 + 150) < 1e-6 && Math.abs(R.r2 - 150) < 1e-6 && Math.abs(R.d1 + 70) < 1e-6 && R.sane, JSON.stringify(R));
}

// ---------- 277. ROADMAP M2-STG-00c: a moving soft platform (STAGES plats[i].motion), a pure function of matchFrames (spec run 30ee13b) ----------
// Measured at 30ee13b: platforms never move (getPlatforms() is rebuilt only by resetPositions / resize) and a player standing on a platform
// is not tied to it (no field names the platform it stands on). ROADMAP M2-STG-00 done-when: "a dummy stage with a moving platform runs in
// the fuzz"; spec: motion is a deterministic function of the frame number only (M4). Spec: plats[i].motion = { ax, ay, period }; the
// platform sits at (x0 + ax * sin(2 PI matchFrames / period), y0 + ay * sin(...)); stepPlatforms() moves it once per update before the
// players step and carries every player standing on it (p.onPlat) by the same dx / dy.
{
  const mk = (g, motion) => { const S = g.opt('STAGES'); S.test = { name: 'Test', blast: [-246, 246, 188, -140], main: { w: 900 }, spawns: [-180, 180, -90, 90], plats: [{ dx: 360, dy: 110, w: 180, motion }] }; };
  const ride = motion => tryVal(() => {
    const g = boot(1280, 720, { noStart: true }); mk(g, motion); g.startMatch({ countdown: 0, settings: { stage: 'test' } }); g.setCpu(false);
    const q = g.platforms()[1], a = p(g, 0); if (!q) return null;
    Object.assign(a, { x: q.x + q.w / 2, y: q.y - 60, vx: 0, vy: 0, onGround: false }); steps(g, 12);
    const off0 = a.x - q.x; let maxDx = 0, maxDy = 0, air = 0, posErr = 0; const x0 = q.x0, y0 = q.y0, P = motion.period;
    for (let i = 0; i < 240; i++) {
      g.update(); const mf = g.opt('matchFrames'), sn = Math.sin(2 * Math.PI * mf / P);
      posErr = Math.max(posErr, Math.abs(q.x - (x0 + motion.ax * sn)), Math.abs(q.y - (y0 + motion.ay * sn)));
      maxDx = Math.max(maxDx, Math.abs(a.x - q.x - off0)); maxDy = Math.max(maxDy, Math.abs(a.y + 40 - q.y)); if (!a.onGround) air++;
    }
    return { x0, y0, moved: +(Math.abs(q.x - x0) + Math.abs(q.y - y0)).toFixed(3), posErr: +posErr.toFixed(6), maxDx: +maxDx.toFixed(6), maxDy: +maxDy.toFixed(6), air, same: g.platforms()[1] === q };
  });
  const H = ride({ ax: 100, ay: 0, period: 240 }), V = ride({ ax: 0, ay: 60, period: 180 });
  const restart = tryVal(() => { const g = boot(1280, 720, { noStart: true }); mk(g, { ax: 100, ay: 0, period: 240 }); g.startMatch({ countdown: 0, settings: { stage: 'test' } }); steps(g, 50); g.opt('restartMatch')(); const q = g.platforms()[1]; return q ? +(q.x - q.x0).toFixed(6) : null; });
  const fz = tryVal(() => {
    let bad = 0, n = 0;
    for (let s = 0; s < 3; s++) {
      const g = boot(1280, 720, { noStart: true }); mk(g, { ax: 120, ay: 40, period: 200 }); g.startMatch({ countdown: 0, settings: { stage: 'test', cpuLevel: 9 } }); g.setCpu(true);
      let r = 777 + s * 101; const rnd = () => ((r = (r * 1103515245 + 12345) >>> 0) / 4294967296); const K = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyJ', 'KeyK', 'KeyI', 'KeyL'];
      for (let f = 0; f < 2000; f++) { if (f % 6 === 0) K.forEach(k => g.keys[k] = rnd() < 0.2); g.update(); n++; if (!g.players.every(q => Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.vx) && Number.isFinite(q.vy))) bad++; }
    }
    return { bad, n };
  });
  check('M2-STG-00c: a STAGES "test" platform with motion { ax: 100, ay: 0, period: 240 } sits at x0 + ax * sin(2 PI matchFrames / period) (|err| < 1e-6, the same platform object every update) and a player standing on it keeps its x offset to it (|drift| < 1e-6) and its feet on it, on the ground all 240 updates; the same with { ax: 0, ay: 60, period: 180 } (vertical); restartMatch puts it back at x0; 3 x 2000 random updates vs a level 9 CPU on that stage stay finite',
    !!H && !!V && H.moved > 1 && H.posErr < 1e-6 && H.maxDx < 1e-6 && H.maxDy < 1e-6 && H.air === 0 && H.same && V.moved > 1 && V.posErr < 1e-6 && V.maxDx < 1e-6 && V.maxDy < 1e-6 && V.air === 0
      && restart === 0 && !!fz && fz.bad === 0 && fz.n === 6000, JSON.stringify({ H, V, restart, fz }));
}

// ---------- 278. ROADMAP M0-INPUT-03e: the B-reverse window of a press-started special ends with the attack (seam finding, spec run 30ee13b) ----------
// Measured at 30ee13b: M0-INPUT-03b sets p.bRevT = 2 when a keyboard / pad special starts and counts it down only while the player is
// free; endAttack (a hit on the victim, IASA, landing ...) leaves it. A special cut off on its first update keeps bRevT 2, and the next
// move started with the stick held back is turned around one update later: K in the air, the special ended, then left + J = bair on
// update 1, facing flips to -1 on update 2 (a bair turned into a forward hit). Melee: the B-reverse window belongs to the special only.
{
  const R = tryVal(() => {
    const g = boot(1280, 720, { realKeys: true }); ground(g); const a = p(g, 0); a.facing = 1;
    Object.assign(a, { y: a.y - 200, vy: -2, onGround: false, jumps: 1 });
    g.keys.KeyK = true; g.update(); const t1 = a.attackType; g.keys.KeyK = false; g.opt('endAttack')(a);   // the special is cut off (as applyHit / landing do)
    g.keys.ArrowLeft = true; g.keys.KeyJ = true; g.update(); const t2 = a.attackType, f2 = a.facing; g.keys.KeyJ = false; g.update(); g.update();
    return { t1, t2, f2, f4: a.facing, t4: a.attackType };
  });
  check('M0-INPUT-03e: a keyboard special cut off by endAttack on its first update leaves no B-reverse window: left + J in the air next = bair on that update and P1 still faces right (+1) 2 updates later (today it turns to -1)',
    !!R && R.t1 === 'nspecial' && R.t2 === 'bair' && R.f2 === 1 && R.f4 === 1 && R.t4 === 'bair', JSON.stringify(R));
}

// ---------- 279. ROADMAP M4-LEGAL-01a: no Nintendo marks in player-facing text (spec run 30ee13b) ----------
// Measured at 30ee13b: the page text (index.html without script / style, plus the fighter, stage and pad-layout names the menus show) names
// "GameCube" (PAD_LAYOUTS.gc.name, the title's m-pad button) and the page <title> still says "Low TTK" (owner decision 16 replaced the
// low time-to-kill pillar). "Melee" appears only in the game's name "Stick Melee", which is the owner's call (REVIEW "Needs owner" 3).
{
  const R = tryVal(() => {
    const g = boot(1280, 720, { noStart: true });
    const page = html.replace(/<script\b[^>]*>[\s\S]*<\/script>/, ' ').replace(/<style>[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
    const names = [].concat(Object.values(g.opt('FIGHTERS') || {}).map(f => f.name + ' ' + (f.desc || '')), Object.values(g.opt('STAGES') || {}).map(q => q.name), Object.values(g.opt('PAD_LAYOUTS') || {}).map(q => q.name));
    g.opt('refreshMenu')();
    const text = page + ' ' + names.join(' ') + ' ' + g.el('m-pad').textContent;
    const bad = ['Smash', 'Nintendo', 'GameCube', 'Game Cube', 'Battlefield', 'Final Dest', 'Fox', 'Falco', 'Marth', 'Jigglypuff', 'Pokemon', 'Pokémon', 'Sheik', 'Kirby', 'Mario', 'Super Smash'].filter(w => text.toLowerCase().includes(w.toLowerCase()));
    const melee = (text.match(/melee/gi) || []).length, stickMelee = (text.match(/stick melee/gi) || []).length;
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
    return { bad, melee, stickMelee, title, pad: g.el('m-pad').textContent, gc: (g.opt('PAD_LAYOUTS') || {}).gc && g.opt('PAD_LAYOUTS').gc.name };
  });
  check('M4-LEGAL-01a: no player-facing text names a Nintendo mark: PAD_LAYOUTS.gc.name is "Classic" (the title\'s pad button shows it), the page <title> is "Stick Melee - Platform Fighter" (no "TTK"), and the page text plus fighter / stage / pad-layout names contain none of Smash, Nintendo, GameCube, Battlefield, Final Dest, Fox, Falco, Marth, Jigglypuff, Pokemon, Sheik, Kirby, Mario; "Melee" only inside "Stick Melee"',
    !!R && R.bad.length === 0 && R.melee === R.stickMelee && R.title === 'Stick Melee - Platform Fighter' && R.gc === 'Classic' && R.pad === 'Classic', JSON.stringify(R));
}

// ---------- 280. ROADMAP M3-STAT-01d: tech rate per fighter (spec run 30ee13b; after M3-STAT-01c) ----------
// Measured at 30ee13b: a tumble landing (tech, tech roll or knockdown) is counted nowhere; p.stats has no tech fields and saveData no
// tech totals. ROADMAP M3-STAT-01: lifetime "tech rate" per fighter. Spec: p.stats.techTry = tumble landings on the ground outside the
// training Tech option, p.stats.techOk = those that teched (tech or tech roll); saved per fighter at match end like lcTry / lcOk.
{
  const land = tech => { const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), pl = g.platforms()[0]; p(g, 1).x = pl.x + 40; a.x = pl.x + pl.w / 2;
    Object.assign(a, { y: pl.y - 140, vy: 6, vx: 0, onGround: false, hitstun: 30, tumble: true });
    let act = null; for (let i = 0; i < 60 && !a.onGround; i++) { if (tech) a.techT = 5; g.update(); act = a.action && a.action.type; }
    return { act, s: a.stats && [a.stats.techTry, a.stats.techOk] }; };
  const withStore = (fn) => { const store = {}, had = Object.prototype.hasOwnProperty.call(globalThis, 'localStorage'), old = globalThis.localStorage;
    globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
    try { return fn(store); } catch (e) { return { err: e.message }; } finally { if (had) globalThis.localStorage = old; else delete globalThis.localStorage; } };
  const R = tryVal(() => {
    const on = land(true), off = land(false);
    const save = withStore(st => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { p1: 'zip', p2: 'brick', level: 1, stage: 'fd' } }); g.setCpu(true);
      for (let i = 0; i < 120; i++) g.update();
      const a = p(g, 0); if (a.stats) { a.stats.techTry = 6; a.stats.techOk = 4; }
      const c = p(g, 1); c.stocks = 1; Object.assign(c, { hitstop: 0, x: -3000, y: 0, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: false }); for (let i = 0; i < 5 && g.state() !== 'gameOver'; i++) g.update();
      return tryVal(() => JSON.parse(st['sm.save'])); });
    const san = tryVal(() => boot().opt('sanitizeSave')({ techTry: { stick: 3.7, zip: -1 }, techOk: { stick: 'x' } }));
    return { on, off, save: save && { techTry: save.techTry, techOk: save.techOk }, san: san && { techTry: san.techTry, techOk: san.techOk } };
  });
  const sv = R && R.save, sn = R && R.san;
  check('M3-STAT-01d: p.stats counts techTry (tumble landings on the ground) and techOk (of those, a tech or tech roll): a tumble landing with techT set = tech, stats [1, 1]; without = knockdown, [1, 0]; saveData keeps techTry / techOk per fighter (SAVE_STATS; sanitizeSave floors, drops negatives / non-numbers): a match as zip with techTry 6, techOk 4 saves 6 / 4 (brick 0)',
    !!R && R.on.act === 'tech' && JSON.stringify(R.on.s) === '[1,1]' && R.off.act === 'knockdown' && JSON.stringify(R.off.s) === '[1,0]'
      && !!sv && !!sv.techTry && sv.techTry.zip === 6 && sv.techOk.zip === 4 && sv.techTry.brick === 0
      && !!sn && !!sn.techTry && sn.techTry.stick === 3 && sn.techTry.zip === 0 && sn.techOk.stick === 0, JSON.stringify(R));
}

// ---------- 281. ROADMAP M2-ENG-03a: projectile core (spawn, move, age, cap, remove, draw; hits are part b) (spec run 30ee13b) ----------
// Measured at 30ee13b: no projectile exists (no `projectiles`, no spawn function). ROADMAP M2-ENG-03: projectiles[] in the sim state
// (owner, position, velocity, gravity, lifetime, hit circle, damage / knockback), cap 32, destroyed at the end of their lifetime. Part a
// is the container only: a dummy projectile spawned by the test; part b adds hits, shields and the owner's no-hitlag rule.
{
  const R = tryVal(() => {
    const rects = [], g = boot(1280, 720, { rects }); ground(g); const a = p(g, 0), sp = g.opt('spawnProjectile');
    if (typeof sp !== 'function') return { sp: typeof sp };
    const q = sp(a, { x: 400, y: 300, vx: 5, vy: -2, g: 0.25, life: 30, r: 6, dmg: 4, bkb: 10, kbg: 50, angle: 45 });
    steps(g, 10); const at10 = q ? [+(q.x).toFixed(4), +(q.y).toFixed(4), q.life, q.owner] : null;
    g.render(); const drawn = rects.some(r => Math.abs(r[0] - (q.x - 6)) < 1e-6 && Math.abs(r[1] - (q.y - 6)) < 1e-6 && r[2] === 12 && r[3] === 12);
    steps(g, 19); const alive29 = g.opt('projectiles').includes(q); g.update(); const gone30 = !g.opt('projectiles').includes(q);
    const fast = sp(a, { x: 800, y: 300, vx: 3000, life: 600 });   // past the right blast line (centre + 224 x 5.26) after 1 update
    g.update(); const out = !g.opt('projectiles').includes(fast);
    let made = 0; for (let i = 0; i < 40; i++) if (sp(a, { x: 800, y: 300, life: 600 })) made++;
    const live = g.opt('projectiles').length, max = g.opt('PROJ_MAX');
    g.opt('restartMatch')(); const afterRestart = g.opt('projectiles').length;
    for (let i = 0; i < 20; i++) sp(p(g, i % 2), { x: 600 + i * 10, y: 500, vx: (i % 3) - 1, vy: -3, g: 0.3, life: 200 });
    let bad = 0; for (let f = 0; f < 600; f++) { g.update(); if (!g.players.every(o => Number.isFinite(o.x) && Number.isFinite(o.y))) bad++; }
    return { at10, drawn, alive29, gone30, out, made, live, max, afterRestart, bad, left: g.opt('projectiles').length };
  });
  // 10 updates: x = 400 + 10 * 5 = 450; vy -2 + 0.25 per update (added before the move): y = 300 + sum_{k=1..10} (-2 + 0.25 k) = 300 - 20 + 13.75 = 293.75
  check('M2-ENG-03a: spawnProjectile(owner, { x, y, vx, vy, g, life, r, dmg, bkb, kbg, angle }) adds a projectile to `projectiles` (owner = the player id); stepProjectiles() (once per update, after the players) adds g to vy, moves it and ages it: after 10 updates at x 450, y 293.75, life 20; render draws it as a 2r square centred on it; alive on update 29, gone on update 30 (life 30); one leaving the blast zone is removed at once; PROJ_MAX 32 (40 spawns -> 32 live, the rest null); restartMatch empties the list; 20 falling projectiles for 600 updates keep every player finite and none is left',
    !!R && JSON.stringify(R.at10) === '[450,293.75,20,0]' && R.drawn && R.alive29 && R.gone30 && R.out && R.max === 32 && R.made === 32 && R.live === 32 && R.afterRestart === 0 && R.bad === 0 && R.left === 0, JSON.stringify(R));
}

// ---------- 282. ROADMAP M2-STG-00d: which main-stage ledges can be grabbed, per stage (STAGES[id].main.ledges) (spec run 30ee13b) ----------
// Measured at 30ee13b: simStep's ledge grab tries both top corners of the main stage on every stage. ROADMAP M2-STG-00: "ledge
// definitions (which edges are grabbable)" (Melee: e.g. walls without a ledge on some stages). Spec: main.ledges = [left, right] booleans
// in the stage data, copied onto the main platform object by getPlatforms (default [true, true]); a false side is never grabbed.
{
  const grab = (stage, side, ledges) => tryVal(() => {
    const g = boot(1280, 720, { noStart: true }); const S = g.opt('STAGES');
    if (stage === 'test') S.test = { name: 'Test', blast: [-246, 246, 188, -140], main: { w: 600, ledges }, spawns: [-180, 180, -90, 90], plats: [] };
    g.startMatch({ countdown: 0, settings: { stage } }); g.setCpu(false); const m = g.platforms()[0], a = p(g, 0);
    p(g, 1).x = m.x + m.w / 2;
    Object.assign(a, { x: side < 0 ? m.x - 15 : m.x + m.w + 15, y: m.y - 30, vx: 0, vy: 1, kbVx: 0, kbVy: 0, onGround: false, action: null, noLedgeT: 0 });
    let got = false; for (let i = 0; i < 10; i++) { g.update(); if (a.ledge) got = true; }
    return got;
  });
  const R = { L: grab('test', -1, [false, true]), Rt: grab('test', 1, [false, true]), L2: grab('test', -1, [true, false]), R2: grab('test', 1, [true, false]),
    bfL: grab('battlefield', -1), bfR: grab('battlefield', 1), fdL: grab('fd', -1),
    data: tryVal(() => { const S = boot().opt('STAGES'); return JSON.stringify([S.battlefield.main && S.battlefield.main.ledges, S.fd.main && S.fd.main.ledges]); }),
    def: tryVal(() => { const g = boot(1280, 720, { noStart: true }); g.opt('STAGES').test = { name: 'T', blast: [-246, 246, 188, -140], main: { w: 600 }, plats: [] }; g.startMatch({ countdown: 0, settings: { stage: 'test' } }); return JSON.stringify(g.platforms()[0].ledges); }) };
  check('M2-STG-00d: STAGES.battlefield.main.ledges and STAGES.fd.main.ledges are [true, true] and getPlatforms copies main.ledges onto the main platform (default [true, true] when a stage gives none); a test stage with ledges [false, true] lets a player falling past its left corner fall by (no ledge) and grabs on the right; [true, false] the other way round; battlefield and fd still grab on both sides',
    R.L === false && R.Rt === true && R.L2 === true && R.R2 === false && R.bfL === true && R.bfR === true && R.fdL === true && R.data === '[[true,true],[true,true]]' && R.def === '[true,true]', JSON.stringify(R));
}

// ---------- 283. ROADMAP M2-ENG-03b: projectile hits: queued in the hit pass, blocked by shields, no hitlag for the owner (spec run 30ee13b; after M2-ENG-03a) ----------
// Spec: projectileHits() runs after the players' hit pass and before the queued hits are applied; a projectile hits the first other
// player (not intangible, not grabbed) whose hurt capsule its circle touches, through queueHit with a stand-in attacker (projHitter: the
// owner's id and stats for KO credit, the projectile's place and travel direction), and is destroyed. Melee: the thrower gets no hitlag
// and no shield pushback from its projectile; a shielded projectile is destroyed. Damage is not staled (no `move`) until the kits.
{
  const shot = (o) => tryVal(() => {
    const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0), b = p(g, 1), sp = g.opt('spawnProjectile');
    if (typeof sp !== 'function') return { sp: typeof sp };
    const own = o.owner === 1 ? b : a, vic = o.owner === 1 ? a : b, dir = o.owner === 1 ? -1 : 1;
    if (o.shield) { g.keys.KeyL = true; steps(g, 4); }
    if (o.intangible) vic.intangible = 40;
    const ownVx = own.vx, q = sp(own, { x: vic.x - dir * 70, y: vic.y, vx: dir * 10, life: 40, r: 6, dmg: 7, bkb: 30, kbg: 100, angle: 45 });
    let hitAt = -1, maxStop = 0, sh0 = vic.shieldHP; const L = () => g.opt('projectiles');
    for (let i = 0; i < 20; i++) { const hp = vic.hp, sh = vic.shieldHP; g.update(); maxStop = Math.max(maxStop, own.hitstop || 0); if (hitAt < 0 && (vic.hp !== hp || vic.shieldHP < sh - 1)) { hitAt = i; break; } /* a drop > 1 is a block: holding the shield alone drains about 0.28 per update */ }
    return { hitAt, hp: vic.hp, alive: L().includes(q), kbDir: Math.sign((vic.kbVx || 0) + (vic.vx || 0)), stun: vic.hitstun, maxStop, ownVx: +(own.vx - ownVx).toFixed(6), lastHitBy: vic.lastHitBy, dealt: own.stats && own.stats.dealt, shieldLost: +(sh0 - vic.shieldHP).toFixed(3) };
  });
  const self = tryVal(() => { const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0); const q = g.opt('spawnProjectile')(a, { x: a.x - 30, y: a.y, vx: 3, life: 25, r: 8, dmg: 7 }); steps(g, 15); return { hp: a.hp, alive: g.opt('projectiles').includes(q) }; });
  const H = shot({ owner: 0 }), S = shot({ owner: 1, shield: true }), I = shot({ owner: 0, intangible: true });
  check('M2-ENG-03b: a projectile (dmg 7, bkb 30, angle 45, vx 10) from P1 hits idle P2: P2 +7 % exactly (no stale), sent the way it travelled (+x), in hitstun, lastHitBy 0, P1 stats.dealt 7, P1 never in hitlag, the projectile destroyed on that update; from P2 into a shielding P1: P1 0 %, its shield loses HP, the projectile is destroyed, P2 gets no hitlag and no pushback; an intangible target lets it pass (alive, 0 %); a projectile never hits its owner',
    !!H && H.hitAt >= 0 && H.hp === 7 && H.kbDir === 1 && H.stun > 0 && H.lastHitBy === 0 && H.dealt === 7 && H.maxStop === 0 && !H.alive
      && !!S && S.hitAt >= 0 && S.hp === 0 && S.shieldLost > 4 && !S.alive && S.maxStop === 0 && S.ownVx === 0
      && !!I && I.hitAt < 0 && I.hp === 0 && I.alive && !!self && self.hp === 0 && self.alive, JSON.stringify({ H, S, I, self }));
}

// ---------- 284. ROADMAP M2-STG-00e: per-stage camera bounds (STAGES[id].camera, default VIEW) (spec run 30ee13b) ----------
// Measured at 30ee13b: getCamera() and koEffects() read the global VIEW { x: 200, y: 120, w: 1200, h: 675 } on every stage. ROADMAP
// M2-STG-00: per-stage camera bounds (bigger / smaller stages need another frame until the dynamic camera, M3-ENG-02). Spec:
// stageView() = STAGES[currentStage].camera || VIEW, read by getCamera and koEffects.
{
  const R = tryVal(() => {
    const cam = stage => { const g = boot(1280, 720, { noStart: true }); g.opt('STAGES').test = { name: 'T', blast: [-246, 246, 188, -140], main: { w: 600 }, plats: [], camera: { x: 300, y: 200, w: 1000, h: 562.5 } };
      g.startMatch({ countdown: 0, settings: { stage } }); g.setCpu(false); const c = g.getCamera(); const out = [+c.s.toFixed(6), +c.ox.toFixed(3), +c.oy.toFixed(3)];
      const a = p(g, 0); Object.assign(a, { x: -2000, y: 400, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: false }); g.update();
      const ko = (g.opt('effects') || []).filter(e => e.kind === 'koblast').pop(); return { cam: out, ko: ko ? [+ko.x.toFixed(3), +ko.y.toFixed(3)] : null, sv: JSON.stringify(tryVal(() => g.opt('stageView')())) }; };
    return { bf: cam('battlefield'), T: cam('test') };
  });
  check('M2-STG-00e: stageView() returns STAGES[currentStage].camera, else VIEW; getCamera() uses it: battlefield at 1280x720 unchanged (s 1.066667, ox -213.333, oy -128), a test stage with camera { x 300, y 200, w 1000, h 562.5 } gives s 1.28, ox -384, oy -256; a KO off its left side puts the KO blast at x 330 (camera x + 30), battlefield at 230',
    !!R && JSON.stringify(R.bf.cam) === '[1.066667,-213.333,-128]' && JSON.stringify(R.T.cam) === '[1.28,-384,-256]' && !!R.T.ko && R.T.ko[0] === 330 && !!R.bf.ko && R.bf.ko[0] === 230
      && R.T.sv === JSON.stringify({ x: 300, y: 200, w: 1000, h: 562.5 }) && R.bf.sv === JSON.stringify({ x: 200, y: 120, w: 1200, h: 675 }), JSON.stringify(R));
}

// ---------- 285. ROADMAP M3-STAT-01e: move use counts per fighter (the data for "most-used move") (spec run 30ee13b; after M3-STAT-01d) ----------
// Measured at 30ee13b: no count of which moves a player uses. ROADMAP M3-STAT-01: lifetime "most-used move" per fighter. Spec:
// p.stats.moves[type] counts every attack that startAttack starts (any mode); at match end the human players' counts are added to
// saveData.moves[fighter][type]; sanitizeSave keeps only names in `attacks` with whole counts >= 1.
{
  const withStore = (fn) => { const store = {}, had = Object.prototype.hasOwnProperty.call(globalThis, 'localStorage'), old = globalThis.localStorage;
    globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
    try { return fn(store); } catch (e) { return { err: e.message }; } finally { if (had) globalThis.localStorage = old; else delete globalThis.localStorage; } };
  const R = tryVal(() => withStore(st => {
    const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { p1: 'zip', p2: 'brick', level: 1, stage: 'fd' } }); g.setCpu(false); ground(g);
    const a = p(g, 0); p(g, 1).x = a.x + 400;
    for (const t of ['jab', 'jab', 'ftilt', 'jab']) { g.startAttack(a, t); steps(g, 60); }
    const live = JSON.stringify(a.stats && a.stats.moves);
    const c = p(g, 1); c.stocks = 1; Object.assign(c, { hitstop: 0, x: -3000, y: 0, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: false }); for (let i = 0; i < 5 && g.state() !== 'gameOver'; i++) g.update();
    const sv = tryVal(() => JSON.parse(st['sm.save'])), san = tryVal(() => g.opt('sanitizeSave')({ moves: { stick: { jab: 2.6, bogus: 5, fair: -1, nair: 0.5 }, nobody: { jab: 1 } } }));
    return { live, saved: JSON.stringify(sv && sv.moves), san: JSON.stringify(san && san.moves) };
  }));
  check('M3-STAT-01e: p.stats.moves counts the attacks startAttack starts (jab, jab, ftilt, jab -> { jab: 3, ftilt: 1 }); at match end saveData.moves[fighter] adds them for human players ({ stick: {}, brick: {}, zip: { jab: 3, ftilt: 1 } }); sanitizeSave keeps only `attacks` names with whole counts >= 1 per known fighter ({ stick: { jab: 2 }, brick: {}, zip: {} })',
    !!R && !R.err && !!R.live && JSON.stringify(JSON.parse(R.live)) === JSON.stringify({ jab: 3, ftilt: 1 }) && R.saved === JSON.stringify({ stick: {}, brick: {}, zip: { jab: 3, ftilt: 1 } }) && R.san === JSON.stringify({ stick: { jab: 2 }, brick: {}, zip: {} }), JSON.stringify(R));
}

// ---------- 275. ROADMAP M3-ART-04b: KEYS-screen quality button and settings.quality "auto" (after M3-ART-04a) ----------
// Measured at 8237eeb: no #c-quality button, no qualityTick(); "auto" does not exist yet (part a adds the setting). Spec: c-quality cycles
// high -> low -> auto, calls resize(); qualityTick(ms) gets the work time of every rendered frame from loop() (performance.now() around
// update + render); in "auto" lowQuality() turns true when the 95th percentile of the last 120 frames is > 15 ms and false again after 600
// frames in a row < 10 ms.
{
  const R = tryVal(() => {
    const g = boot(1280, 720, { noStart: true }); g.opt('openMenu')(); g.tapBtn('m-controls');
    const seq = [g.settings.quality]; for (let i = 0; i < 3; i++) { g.tapBtn('c-quality'); seq.push(g.settings.quality + ':' + g.el('c-quality').textContent + ':' + g.canvas.width); }
    const inNav = (g.opt('MENU_ITEMS') || {}).controls.includes('c-quality');
    const tick = g.opt('qualityTick'), low = g.opt('lowQuality');
    g.settings.quality = 'auto'; g.opt('resize')();
    for (let i = 0; i < 119; i++) tick(20); const at119 = low(); tick(20); const at120 = low(), w120 = g.canvas.width;
    for (let i = 0; i < 599; i++) tick(5); const at599 = low(); tick(5); const at600 = low(), w600 = g.canvas.width;
    const g2 = boot(1280, 720, { noStart: true }); g2.settings.quality = 'high'; for (let i = 0; i < 200; i++) g2.opt('qualityTick')(30); const highStays = !g2.opt('lowQuality')();
    const g3 = boot(1280, 720, { noStart: true }); g3.settings.quality = 'auto'; let T = 0; const P0 = globalThis.performance;
    globalThis.performance = { now: () => (T += 20) };
    try { for (let i = 0; i < 130; i++) g3.opt('loop')(i * 16.7); } finally { globalThis.performance = P0; }
    const loopLow = g3.opt('lowQuality')();
    return { seq, inNav, at119, at120, w120, at599, at600, w600, highStays, loopLow };
  });
  check('M3-ART-04b: the KEYS screen\'s c-quality button cycles settings.quality high -> low -> auto -> high, shows "Quality: High / Low / Auto" and resizes (canvas 1280 wide on Low, 2560 on High) and is in MENU_ITEMS.controls; with "auto", qualityTick(ms) x 120 at 20 ms turns lowQuality() true on the 120th (not the 119th) and the canvas to 1280; 600 ticks in a row at 5 ms turn it false (not 599) and the canvas back to 2560; with "high" 200 ticks at 30 ms never turn it low; loop() feeds qualityTick its work time (performance.now() stepping 20 ms: low after 130 loops)',
    !!R && R.seq[0] === 'high' && R.seq[1] === 'low:Quality: Low:1280' && R.seq[2] === 'auto:Quality: Auto:2560' && R.seq[3] === 'high:Quality: High:2560' && R.inNav
    && !R.at119 && R.at120 && R.w120 === 1280 && R.at599 && !R.at600 && R.w600 === 2560 && R.highStays && R.loopLow, JSON.stringify(R));
}

// ---------- 286. ROADMAP M2-STG-03a: "Dream Fields" (Dream Land layout) as stage data (spec run c188536) ----------
// Measured at c188536: STAGES has battlefield and fd only. Spec: STAGES.dreamfields from Melee's Dream Land (SmashWiki "Dream Land N64",
// stage-data spreadsheets): main stage edges +-77.27 (w 154.54 x 5.26 = 812.8), blast zones [-255, 255, 250, -123] (Melee units), side
// platforms at 30.14 and the top one at 51.43 (heights x 4.338, the factor our battlefield platforms use: 118 / 27.2), platform widths x 5.26
// (side 30.4 -> 160, top 38.04 -> 200, symmetric), spawns +-0.2 / +-0.1 of the width. Measured on a harness-injected copy of this data at
// e518753 (koPercent of section 19): usmash 140 % on battlefield -> 160 % here, fsmash 100 -> 105 (ROADMAP said ">= 15 % higher": the Melee
// blast zones give +14 % up, +14 % sideways; the test asks usmash >= 1.1 x and fsmash >= battlefield's).
{
  const R = tryVal(() => {
    const S = boot(1280, 720, { noStart: true }).opt('STAGES'), D = S.dreamfields; if (!D) return { missing: true };
    const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage: 'dreamfields' } }); g.setCpu(false);
    const pl = g.platforms(), m = pl[0], cx = m.x + m.w / 2;
    const geo = pl.map(q => [+(q.x - m.x).toFixed(3), +(m.y - q.y).toFixed(3), q.w]);
    const sp = [p(g, 0).x - cx, p(g, 1).x - cx];
    const keys = JSON.stringify(boot(1280, 720, { noStart: true }).opt('STAGE_KEYS'));
    const f = boot(); f.startMatch({ countdown: 0, settings: { p1: 'zip', p2: 'brick', level: 2, stage: 'dreamfields' } }); f.setCpu(true);
    let sane = true; seed = 8601; const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL'];
    for (let i = 0; i < 2000; i++) { if (i % 3 === 0) for (const k of K) f.keys[k] = Math.random() < 0.18; f.update(); if (f.state() === 'gameOver') f.restartMatch(); if (!f.players.every(q => Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.hp))) sane = false; }
    const ko = { usBf: koPercent('usmash'), usDf: koPercent('usmash', 1, 'dreamfields'), fsBf: koPercent('fsmash'), fsDf: koPercent('fsmash', 1, 'dreamfields') };
    return { name: D.name, blast: JSON.stringify(D.blast), w: D.main && D.main.w, spawns: JSON.stringify(D.spawns), plats: JSON.stringify(D.plats), cur: g.opt('currentStage'), geo: JSON.stringify(geo), sp, keys, sane, ko };
  });
  check('M2-STG-03a: STAGES.dreamfields = { name "Dream Fields", blast [-255, 255, 250, -123], main.w 812.8, spawns [-162, 162, -81, 81], plats [{ dx 84, dy 131, w 160 }, { dx 568.8, dy 131, w 160 }, { dx 306.4, dy 223, w 200 }] } and is in STAGE_KEYS (the title Stage button reaches it); a match on it uses that geometry and starts P1 / P2 at centre -162 / +162; 2000 random updates vs a CPU stay finite; usmash KOs a recovering CPU at >= 1.1 x the battlefield percent and fsmash at >= the battlefield percent',
    !!R && !R.missing && R.name === 'Dream Fields' && R.blast === '[-255,255,250,-123]' && R.w === 812.8 && R.spawns === '[-162,162,-81,81]'
      && R.plats === '[{"dx":84,"dy":131,"w":160},{"dx":568.8,"dy":131,"w":160},{"dx":306.4,"dy":223,"w":200}]' && R.cur === 'dreamfields'
      && R.geo === '[[0,0,812.8],[84,131,160],[568.8,131,160],[306.4,223,200]]' && Math.abs(R.sp[0] + 162) < 1e-6 && Math.abs(R.sp[1] - 162) < 1e-6
      && JSON.parse(R.keys).includes('dreamfields') && R.sane && R.ko.usDf >= 1.1 * R.ko.usBf && R.ko.fsDf >= R.ko.fsBf && Number.isFinite(R.ko.usDf), JSON.stringify(R));
}

// ---------- 287. ROADMAP M2-STG-04a: "Fountain Steps" (Fountain of Dreams layout) as stage data, side platforms still (spec run c188536) ----------
// Measured at c188536: no such stage. Spec: STAGES.fountain from Melee's Fountain of Dreams (SmashWiki "Fountain of Dreams", stage-data
// spreadsheets): main edges +-63.35 (w 126.7 x 5.26 = 666.4), blast [-198.75, 198.75, 202.5, -146.25], top platform 42.75 high, x +-14.25
// (w 150, dy 185.5 with the battlefield height factor 4.338), side platforms x 28..49.5 (w 113.1, 13.85 in from each edge = dx 72.9 / 480.4)
// at a still height of 20 (dy 86.8, estimate: in Melee they rise and sink; their motion is part b, after M2-STG-00c). Measured on a
// harness-injected copy at c188536: KO percents equal battlefield's within the 5 % steps of koPercent (not tested).
{
  const R = tryVal(() => {
    const D = boot(1280, 720, { noStart: true }).opt('STAGES').fountain; if (!D) return { missing: true };
    const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage: 'fountain' } }); g.setCpu(false);
    const pl = g.platforms(), m = pl[0], cx = m.x + m.w / 2;
    const geo = pl.map(q => [+(q.x - m.x).toFixed(3), +(m.y - q.y).toFixed(3), q.w, !!q.soft]);
    const sp = [p(g, 0).x - cx, p(g, 1).x - cx];
    const grab = side => { const h = boot(1280, 720, { noStart: true }); h.startMatch({ countdown: 0, settings: { stage: 'fountain' } }); h.setCpu(false); const n = h.platforms()[0], a = p(h, 0);
      p(h, 1).x = n.x + n.w / 2; Object.assign(a, { x: side < 0 ? n.x - 15 : n.x + n.w + 15, y: n.y - 30, vx: 0, vy: 1, kbVx: 0, kbVy: 0, onGround: false, action: null, noLedgeT: 0 });
      let got = false; for (let i = 0; i < 10; i++) { h.update(); if (a.ledge) got = true; } return got; };
    const f = boot(); f.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'zip', level: 2, stage: 'fountain' } }); f.setCpu(true);
    let sane = true; seed = 8701; const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL'];
    for (let i = 0; i < 2000; i++) { if (i % 3 === 0) for (const k of K) f.keys[k] = Math.random() < 0.18; f.update(); if (f.state() === 'gameOver') f.restartMatch(); if (!f.players.every(q => Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.hp))) sane = false; }
    return { name: D.name, blast: JSON.stringify(D.blast), w: D.main && D.main.w, spawns: JSON.stringify(D.spawns), cur: g.opt('currentStage'), geo: JSON.stringify(geo), sp, gl: grab(-1), gr: grab(1), sane };
  });
  check('M2-STG-04a: STAGES.fountain = { name "Fountain Steps", blast [-198.75, 198.75, 202.5, -146.25], main.w 666.4, spawns [-133, 133, -67, 67], plats [{ dx 72.9, dy 86.8, w 113.1 }, { dx 480.4, dy 86.8, w 113.1 }, { dx 258.2, dy 185.5, w 150 }] }; a match on it has that geometry (3 soft platforms), starts P1 / P2 at centre -133 / +133, both main-stage ledges can be grabbed, and 2000 random updates vs a CPU stay finite',
    !!R && !R.missing && R.name === 'Fountain Steps' && R.blast === '[-198.75,198.75,202.5,-146.25]' && R.w === 666.4 && R.spawns === '[-133,133,-67,67]' && R.cur === 'fountain'
      && R.geo === '[[0,0,666.4,false],[72.9,86.8,113.1,true],[480.4,86.8,113.1,true],[258.2,185.5,150,true]]' && Math.abs(R.sp[0] + 133) < 1e-6 && Math.abs(R.sp[1] - 133) < 1e-6
      && R.gl === true && R.gr === true && R.sane, JSON.stringify(R));
}

// ---------- 288. ROADMAP M3-STAT-03a: versus records (wins between fighters) and matches per stage in saveData (spec run c188536) ----------
// Measured at c188536: saveData has played / wins / ... per fighter only. Melee's "Vs. Records": a matrix of wins between each pair of
// fighters and the most-played stages. Spec: saveData.vs[winner fighter][loser fighter] and saveData.stages[stage key], counted at match
// end (showOver) for every non-training match with at least one human player; a win needs exactly one player with stocks left.
{
  const withStore = (fn) => { const store = {}, had = Object.prototype.hasOwnProperty.call(globalThis, 'localStorage'), old = globalThis.localStorage;
    globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
    try { return fn(store); } catch (e) { return { err: e.message }; } finally { if (had) globalThis.localStorage = old; else delete globalThis.localStorage; } };
  const R = tryVal(() => withStore(st => {
    const g = boot(1280, 720, { noStart: true });
    const play = (p1, p2, stage, loser, cpu) => { g.startMatch({ countdown: 0, settings: { p1, p2, level: 1, stage, players: 1 } }); g.setCpu(cpu); ground(g);
      const c = p(g, loser); c.stocks = 1; Object.assign(c, { hitstop: 0, x: -3000, y: 0, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: false });
      for (let i = 0; i < 5 && g.state() !== 'gameOver'; i++) g.update(); return g.state(); };
    const ends = [play('zip', 'brick', 'battlefield', 1, false), play('zip', 'brick', 'fd', 1, false), play('zip', 'brick', 'fd', 0, false), play('stick', 'stick', 'battlefield', 0, false), play('stick', 'zip', 'fd', 1, true)];
    const sv = tryVal(() => JSON.parse(st['sm.save']));
    const san = tryVal(() => g.opt('sanitizeSave')({ vs: { stick: { brick: 2.7, zip: -1, nobody: 4 }, nobody: { stick: 1 } }, stages: { fd: 4.2, moon: 3, battlefield: 'x' } }));
    return { ends, vs: JSON.stringify(sv && sv.vs), st: sv && sv.stages && [sv.stages.battlefield, sv.stages.fd], sanVs: JSON.stringify(san && san.vs), sanSt: JSON.stringify(san && san.stages && [san.stages.battlefield, san.stages.fd, 'moon' in san.stages]) };
  }));
  check('M3-STAT-03a: 5 scripted matches (zip > brick on battlefield, zip > brick on fd, brick > zip on fd, P2 stick > P1 stick on battlefield, human stick > CPU zip on fd) give saveData.vs = { stick: { stick: 1, brick: 0, zip: 1 }, brick: { stick: 0, brick: 0, zip: 1 }, zip: { stick: 0, brick: 2, zip: 0 } } (vs[winner][loser]) and saveData.stages battlefield 2 / fd 3; sanitizeSave keeps whole counts >= 0 for known fighters / STAGE_KEYS only (vs.stick = { stick: 0, brick: 2, zip: 0 }, no "nobody"; stages fd 4, battlefield 0, no "moon")',
    !!R && !R.err && R.ends.every(e => e === 'gameOver') && R.vs === JSON.stringify({ stick: { stick: 1, brick: 0, zip: 1 }, brick: { stick: 0, brick: 0, zip: 1 }, zip: { stick: 0, brick: 2, zip: 0 } })
      && JSON.stringify(R.st) === '[2,3]' && R.sanVs === JSON.stringify({ stick: { stick: 0, brick: 2, zip: 0 }, brick: { stick: 0, brick: 0, zip: 0 }, zip: { stick: 0, brick: 0, zip: 0 } }) && R.sanSt === '[0,4,false]', JSON.stringify(R));
}

// ---------- 289. ROADMAP M2-ENG-03c: projectile vs projectile clank; a powershield reflects a projectile (spec run 46aa4a8; Harper's draft proposals/done/M2-ENG-03c.md; after M2-ENG-03b) ----------
// Measured at 46aa4a8: projectiles pass through each other and a shield only blocks them. ROADMAP M2-ENG-03: projectiles clank with other
// projectiles, and a powershield reflects them (owner and direction flip, damage x the reflector's factor). Melee: projectile clashes follow the
// same priority rule as hitboxes (CLANK_RANGE 9: each one is cancelled unless it out-damages the other by more than 9); a powershielded projectile
// is reflected back at half damage (SmashWiki "Power shield"), with no shield damage. Spec: projectileClanks() before projectileHits(); the
// reflect inside projectileHits when the touched player is shielding with shieldLight 0 and shieldAge 1..POWERSHIELD_FRAMES (as applyHit).
{
  const clank = (dA, dB, sameOwner) => tryVal(() => {
    const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0), b = p(g, 1), sp = g.opt('spawnProjectile');
    if (typeof sp !== 'function') return { sp: typeof sp };
    const qa = sp(a, { x: 760, y: 300, vx: 5, life: 60, r: 6, dmg: dA }), qb = sp(sameOwner ? a : b, { x: 840, y: 300, vx: -5, life: 60, r: 6, dmg: dB });
    const L = () => g.opt('projectiles'); steps(g, 6); const alive6 = [L().includes(qa), L().includes(qb)];
    g.update(); const alive7 = [L().includes(qa), L().includes(qb)]; const fx = (g.opt('effects') || []).some(e => e.kind === 'clank');
    steps(g, 3); return { alive6, alive7, alive10: [L().includes(qa), L().includes(qb)], fx };
  });
  const E = clank(7, 7), W = clank(20, 7), N = clank(15, 7), O = clank(7, 7, true);
  const reflect = (hold) => tryVal(() => {
    const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0), b = p(g, 1), sp = g.opt('spawnProjectile');
    if (typeof sp !== 'function') return { sp: typeof sp };
    b.x = a.x + 150; g.keys.KeyL = true; steps(g, hold);
    const q = sp(b, { x: a.x + 40, y: a.y, vx: -10, life: 60, r: 6, dmg: 8, bkb: 20, kbg: 50, angle: 45 }), L = () => g.opt('projectiles');
    let at = -1, ps = 0; for (let i = 0; i < 4; i++) { g.update(); ps = Math.max(ps, a.powershieldT || 0); if (at < 0 && (q.owner === 0 || !L().includes(q))) at = i + 1; }
    const r = { at, alive: L().includes(q), owner: q.owner, vx: q.vx, dmg: q.dmg, aHp: a.hp, shield: +a.shieldHP.toFixed(3), ps, age: a.shieldAge };
    g.keys.KeyL = false; let bHit = -1; for (let i = 0; i < 30; i++) { const h = b.hp; g.update(); if (bHit < 0 && b.hp > h) bHit = i; }
    return Object.assign(r, { bHp: b.hp, bLast: b.lastHitBy, bHit, gone: !L().includes(q) });
  });
  const P = reflect(0), B = reflect(10);
  check('M2-ENG-03c: two projectiles of different owners (vx +5 / -5, r 6, 80 apart at y 300) clank on update 7: damage 7 vs 7 both destroyed (both alive on update 6) and a "clank" effect; 20 vs 7: the 20 flies on, the 7 is destroyed (20 > 7 + CLANK_RANGE 9); 15 vs 7: both destroyed; two of the same owner pass through each other; a projectile (dmg 8, vx -10) from P2 touching P1 on P1\'s 2nd shield update (KeyL pressed with it, shieldAge 2) is reflected: kept, owner 0, vx +10, dmg 4, P1 0 % and its shield HP only drained by holding (> 58.5 after 4 updates; a block would take 5.6), powershieldT set; it then hits P2 for 4 % with lastHitBy 0 and is destroyed; with the shield held 10 updates first it is only blocked (destroyed, owner 1, P2 0 %)',
    !!E && JSON.stringify(E.alive6) === '[true,true]' && JSON.stringify(E.alive7) === '[false,false]' && E.fx
      && !!W && JSON.stringify(W.alive10) === '[true,false]' && !!N && JSON.stringify(N.alive7) === '[false,false]' && !!O && JSON.stringify(O.alive10) === '[true,true]'
      && !!P && P.alive && P.owner === 0 && P.vx === 10 && P.dmg === 4 && P.aHp === 0 && P.shield > 58.5 && P.ps > 0 && P.bHp === 4 && P.bLast === 0 && P.gone
      && !!B && !B.alive && B.owner === 1 && B.aHp === 0 && B.bHp === 0, JSON.stringify({ E, W, N, O, P, B }));
}

// Shared by sections 290 / 291 (spec run 46aa4a8): a stage-data item's measurable facts: the STAGES entry, the built geometry
// ([dx from the main stage's left edge, dy above its top, w, soft]), the P1 / P2 start offsets from the centre, both ledges, and 2000
// random updates vs a level 2 CPU staying finite.
function stageFacts(key, fuzzSeed) {
  return tryVal(() => {
    const D = boot(1280, 720, { noStart: true }).opt('STAGES')[key]; if (!D) return { missing: true };
    const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage: key } }); g.setCpu(false);
    const pl = g.platforms(), m = pl[0], cx = m.x + m.w / 2;
    const geo = pl.map(q => [+(q.x - m.x).toFixed(3), +(m.y - q.y).toFixed(3), q.w, !!q.soft]);
    const sp = [+(p(g, 0).x - cx).toFixed(6), +(p(g, 1).x - cx).toFixed(6)];
    const grab = side => { const h = boot(1280, 720, { noStart: true }); h.startMatch({ countdown: 0, settings: { stage: key } }); h.setCpu(false); const n = h.platforms()[0], a = p(h, 0);
      p(h, 1).x = n.x + n.w / 2; Object.assign(a, { x: side < 0 ? n.x - 15 : n.x + n.w + 15, y: n.y - 30, vx: 0, vy: 1, kbVx: 0, kbVy: 0, onGround: false, action: null, noLedgeT: 0 });
      let got = false; for (let i = 0; i < 10; i++) { h.update(); if (a.ledge) got = true; } return got; };
    const f = boot(); f.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'zip', level: 2, stage: key } }); f.setCpu(true);
    let sane = true; seed = fuzzSeed; const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL'];
    for (let i = 0; i < 2000; i++) { if (i % 3 === 0) for (const k of K) f.keys[k] = Math.random() < 0.18; f.update(); if (f.state() === 'gameOver') f.restartMatch(); if (!f.players.every(q => Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.hp))) sane = false; }
    return { name: D.name, blast: JSON.stringify(D.blast), w: D.main && D.main.w, spawns: JSON.stringify(D.spawns), cur: g.opt('currentStage'), geo: JSON.stringify(geo), sp, gl: grab(-1), gr: grab(1), sane, inKeys: g.opt('STAGE_KEYS').includes(key) };
  });
}

// ---------- 290. ROADMAP M2-STG-02a: "Story Heights" (Yoshi's Story layout) as stage data, flat (spec run 46aa4a8) ----------
// Measured at 46aa4a8: no such stage. Melee data (SmashWiki "Yoshi's Story", community stage-data spreadsheets; ROADMAP Appendix B): main
// stage edges +-56 (112 x 5.26 = 589.12 wide), blast zones left -175.7, right 173.6, top 168, bottom -91 (Melee units, as battlefield's), side
// platforms 23.45 high at x -59.5..-28 and 28..59.5 (they overhang the edges by 3.5), top platform 42 high at x -15.75..15.75. Heights x 4.338
// (battlefield's factor 118 / 27.2): side dy 101.7, top dy 182.2; widths x 5.26: 165.7, side dx -18.42 / 441.84, top dx 211.71; spawns
// +-0.4 / +-0.2 of the half width (+-118 / +-59). The sloped ends wait for slope physics (M2-STG-08) and Randall the cloud for part b
// (GDD deviations). Measured on a harness-injected copy at 46aa4a8 (koPercent, section 19): usmash 140 % on battlefield -> 130 % here, fsmash
// 100 -> 95 (ROADMAP's ">= 15 % lower" was an estimate: the Melee blast zones give -7 %; the test asks usmash <= 0.95 x and fsmash < battlefield).
{
  const R = stageFacts('storyheights', 9001);
  const ko = R && !R.missing ? tryVal(() => ({ usBf: koPercent('usmash'), usSh: koPercent('usmash', 1, 'storyheights'), fsBf: koPercent('fsmash'), fsSh: koPercent('fsmash', 1, 'storyheights') })) : null;
  check('M2-STG-02a: STAGES.storyheights = { name "Story Heights", blast [-175.7, 173.6, 168, -91], main.w 589.12, spawns [-118, 118, -59, 59], plats [{ dx -18.42, dy 101.7, w 165.7 }, { dx 441.84, dy 101.7, w 165.7 }, { dx 211.71, dy 182.2, w 165.7 }] } and in STAGE_KEYS; a match on it has that geometry (3 soft platforms, the side ones overhanging the edges), starts P1 / P2 at centre -118 / +118, both ledges can be grabbed, 2000 random updates vs a CPU stay finite; usmash KOs at <= 0.95 x the battlefield percent and fsmash below it',
    !!R && !R.missing && R.name === 'Story Heights' && R.blast === '[-175.7,173.6,168,-91]' && R.w === 589.12 && R.spawns === '[-118,118,-59,59]' && R.cur === 'storyheights' && R.inKeys
      && String(R.geo).startsWith('[[0,0,589.12,false],[-18.42,101.7,165.7,true],[441.84,101.7,165.7,true],[211.71,182.2,165.7,true]') &&   /* spec run 54f7f28: prefix, so M2-STG-02b's 4th (moving) platform may follow */ JSON.stringify(R.sp) === '[-118,118]'
      && R.gl === true && R.gr === true && R.sane && !!ko && Number.isFinite(ko.usSh) && ko.usSh <= 0.95 * ko.usBf && ko.fsSh < ko.fsBf, JSON.stringify({ R, ko }));
}

// ---------- 291. ROADMAP M2-STG-05a: "Arena Shift" (Pokemon Stadium layout), its base form as stage data (spec run 46aa4a8) ----------
// Measured at 46aa4a8: no such stage. Melee data (SmashWiki "Pokemon Stadium", stage-data spreadsheets; ROADMAP Appendix B): main stage edges
// +-87.75 (175.5 x 5.26 = 923.13 wide), blast zones -230, 230, 180, -111, two platforms 25 high at x -55..-25 and 25..55 (dy 108.45 with the
// height factor 4.338; w 157.8, dx 172.27 / 593.07); spawns +-185 / +-92. The 4 transformations are parts b-d (ROADMAP M2-STG-05). Measured on a
// harness-injected copy at 46aa4a8: usmash 135 %, fsmash 110 % (battlefield 140 / 100): not tested.
{
  const R = stageFacts('arena', 9101);
  check('M2-STG-05a: STAGES.arena = { name "Arena Shift", blast [-230, 230, 180, -111], main.w 923.13, spawns [-185, 185, -92, 92], plats [{ dx 172.27, dy 108.45, w 157.8 }, { dx 593.07, dy 108.45, w 157.8 }] } and in STAGE_KEYS; a match on it has that geometry (2 soft platforms), starts P1 / P2 at centre -185 / +185, both ledges can be grabbed, 2000 random updates vs a CPU stay finite',
    !!R && !R.missing && R.name === 'Arena Shift' && R.blast === '[-230,230,180,-111]' && R.w === 923.13 && R.spawns === '[-185,185,-92,92]' && R.cur === 'arena' && R.inKeys
      && R.geo === '[[0,0,923.13,false],[172.27,108.45,157.8,true],[593.07,108.45,157.8,true]]' && JSON.stringify(R.sp) === '[-185,185]' && R.gl === true && R.gr === true && R.sane, JSON.stringify(R));
}

// ---------- 292. ROADMAP M2-STG-04b: Fountain Steps' side platforms rise and sink out of phase (spec run 46aa4a8; after M2-STG-04a) ----------
// Measured at 46aa4a8: no fountain stage yet (item M2-STG-04a puts its side platforms still at dy 86.8); a plats[i].motion has no phase, so two
// platforms on one stage always move together. Melee: Fountain of Dreams' side platforms rise and sink on their own timers (0..25 high; the timing
// varies in Melee: here a fixed loop, estimate, GDD deviations). Spec: motion.phase (radians, default 0) added inside the sine of stepPlatforms;
// the two side platforms get { ax 0, ay 43.4, period 600 } with phase 0 and Math.PI: dy 86.8 +- 43.4 (Melee 10..30 high), never down to the stage.
{
  const R = tryVal(() => {
    const D = boot(1280, 720, { noStart: true }).opt('STAGES').fountain; if (!D) return { missing: true };
    const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage: 'fountain' } }); g.setCpu(false);
    const pl = g.platforms(), m = pl[0], L = pl[1], Rt = pl[2], T = pl[3], a = p(g, 0); if (!L || !Rt || !T) return { plats: pl.length };
    p(g, 1).x = m.x + m.w - 40; Object.assign(a, { x: L.x0 + L.w / 2, y: L.y0 - 70, vx: 0, vy: 0, onGround: false }); steps(g, 15);
    let err = 0, topErr = 0, minGap = Infinity, air = 0, feet = 0; const ty = T.y;
    for (let i = 0; i < 1200; i++) {
      g.update(); const mf = g.opt('matchFrames'), w = 2 * Math.PI * mf / 600;
      err = Math.max(err, Math.abs(L.y - (L.y0 + 43.4 * Math.sin(w))), Math.abs(Rt.y - (Rt.y0 + 43.4 * Math.sin(w + Math.PI))), Math.abs(L.x - L.x0), Math.abs(Rt.x - Rt.x0));
      topErr = Math.max(topErr, Math.abs(T.y - ty)); minGap = Math.min(minGap, m.y - L.y, m.y - Rt.y);
      if (!a.onGround) air++; feet = Math.max(feet, Math.abs(a.y + 40 - L.y));
    }
    return { m0: JSON.stringify(D.plats[0].motion), m1: JSON.stringify(D.plats[1].motion), m2: D.plats[2].motion || null, err: +err.toFixed(6), topErr, minGap: +minGap.toFixed(3), air, feet: +feet.toFixed(6) };
  });
  check('M2-STG-04b: STAGES.fountain side platforms carry motion { ax 0, ay 43.4, period 600, phase 0 } and { ax 0, ay 43.4, period 600, phase Math.PI } (top platform none); stepPlatforms adds motion.phase (default 0) inside the sine: over 1200 updates the left one sits at y0 + 43.4 sin(2 PI matchFrames / 600) and the right one at y0 + 43.4 sin(... + PI) (|err| < 1e-6, x fixed), the top one stays still, neither comes closer than 43.4 to the main stage top, and P1 standing on the left one rides it (on the ground all 1200 updates, feet on it)',
    !!R && !R.missing && R.m0 === JSON.stringify({ ax: 0, ay: 43.4, period: 600, phase: 0 }) && R.m1 === JSON.stringify({ ax: 0, ay: 43.4, period: 600, phase: Math.PI }) && R.m2 === null
      && R.err < 1e-6 && R.topErr === 0 && R.minGap >= 43.4 - 1e-6 && R.air === 0 && R.feet < 1e-6, JSON.stringify(R));
}

// ---------- 293. ROADMAP M2-STG-03b: Dream Fields wind behind settings.hazards (spec run 46aa4a8; after M2-STG-03a) ----------
// Measured at 46aa4a8: no hazard setting, no wind. ROADMAP M2-STG-03: an optional wind (stage hazards toggle, default off as in competitive
// play): every 20 s a 4 s wind pushes everyone 1.2 units per update horizontally. Spec: STAGES.dreamfields.wind = { every 1200, dur 240, push
// 1.2 }; stepWind() right after stepPlatforms(): only when settings.hazards === true, while matchFrames % every >= every - dur, every player
// with stocks, not on the ledge and not grabbed, moves push units: +x in even windows (floor(matchFrames / every) even), -x in odd ones.
{
  const R = tryVal(() => {
    const D = boot(1280, 720, { noStart: true }).opt('STAGES').dreamfields; if (!D) return { missing: true };
    const run = (stage, hz) => { const g = boot(1280, 720, { noStart: true }); g.settings.hazards = hz; g.startMatch({ countdown: 0, settings: { stage } }); g.setCpu(false);
      const m = g.platforms()[0], cx = m.x + m.w / 2, a = p(g, 0), b = p(g, 1); ground(g); a.x = cx - 150; b.x = cx - 50; g.update();
      let bad = 0, moved = 0, drift = 0, n = 0;
      for (let i = 0; i < 2500; i++) { const x = a.x; g.update(); const mf = g.opt('matchFrames'), on = mf % 1200 >= 960, want = on ? (Math.floor(mf / 1200) % 2 === 0 ? 1.2 : -1.2) : 0, d = a.x - x;
        if (Math.abs(d - want) > 1e-6) bad++; if (on) n++; moved = Math.max(moved, Math.abs(d)); drift = Math.max(drift, Math.abs(a.x - (cx - 150))); }
      return { bad, n, moved: +moved.toFixed(6), drift: +drift.toFixed(3), bOk: Number.isFinite(b.x) && b.onGround, aGround: a.onGround };
    };
    const S = boot(1280, 720, { noStart: true }), san = S.opt('sanitizeSettings');
    return { wind: JSON.stringify(D.wind), def: S.settings.hazards === true, sanOn: san({ hazards: true }).hazards, sanBad: san({ hazards: 'yes' }).hazards === true, off: run('dreamfields', false), on: run('dreamfields', true), bf: run('battlefield', true) };
  });
  check('M2-STG-03b: STAGES.dreamfields.wind = { every 1200, dur 240, push 1.2 }; settings.hazards is off by default and sanitizeSettings keeps only a boolean; with hazards off an idle P1 on Dream Fields never moves in 2500 updates; with hazards on it moves exactly +1.2 on every update with matchFrames % 1200 >= 960 in even windows and -1.2 in odd ones (0 otherwise; 2 windows = 480 updates), staying on the stage; on battlefield (no wind data) hazards on change nothing',
    !!R && !R.missing && R.wind === JSON.stringify({ every: 1200, dur: 240, push: 1.2 }) && !R.def && R.sanOn === true && !R.sanBad
      && R.off.moved === 0 && R.off.drift === 0 && R.on.bad === 0 && R.on.n === 480 && R.on.moved === 1.2 && R.on.aGround && R.on.bOk && R.bf.moved === 0, JSON.stringify(R));
}

// ---------- 294. ROADMAP M2-ENG-03d: projectile vs the stage: ground 'destroy' | 'stop' | 'bounce' (spec run 46aa4a8; after M2-ENG-03c) ----------
// Measured at 46aa4a8: projectiles fly through the stage (sections 281 / 283 only age them). ROADMAP M2-ENG-03 flags: ground 'stop' | 'bounce' |
// 'destroy'. Spec: spawnProjectile keeps o.ground (default 'destroy'); projGround(q, py) after each move: crossing the main stage's top from above
// destroys a 'destroy' projectile, rests a 'stop' one on it (y = top - r, vx = vy = 0) and bounces a 'bounce' one (y = top - r, vy = -vy x
// PROJ_BOUNCE 0.7, estimate); touching the main stage's side or underside destroys any projectile; soft platforms catch only 'stop' / 'bounce'
// from above ('destroy' passes through). Battlefield: main top y 612, x 440..1160, body down to 742; left soft platform y 494, x 512..699.2.
{
  const R = tryVal(() => {
    const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0), sp = g.opt('spawnProjectile'); if (typeof sp !== 'function') return { sp: typeof sp };
    p(g, 0).x = 470; p(g, 1).x = 1130; const L = () => g.opt('projectiles');
    const D = sp(a, { x: 800, y: 400, g: 0.5, life: 200, r: 6 }), S = sp(a, { x: 820, y: 400, vx: 2, g: 0.5, life: 200, r: 6, ground: 'stop' }), B = sp(a, { x: 840, y: 400, g: 0.5, life: 200, r: 6, ground: 'bounce' });
    const W = sp(a, { x: 400, y: 650, vx: 5, life: 60, r: 6 }), U = sp(a, { x: 400, y: 800, vx: 10, life: 100, r: 6 });
    const PS = sp(a, { x: 600, y: 400, g: 0.5, life: 200, r: 6, ground: 'stop' }), PD = sp(a, { x: 620, y: 400, g: 0.5, life: 200, r: 6 });
    let dLow = false, dGone = -1, bounce = null, wAt6 = null, wGone = -1, uFar = false, pdBelow = false;
    for (let i = 1; i <= 80; i++) {
      const bvy = B.vy; g.update(); const live = L();
      if (live.includes(D) && D.y + D.r > 612) dLow = true; if (dGone < 0 && !live.includes(D)) dGone = i;
      if (!bounce && live.includes(B) && B.vy < 0) bounce = { y: B.y, vy: +B.vy.toFixed(6), want: +(-(bvy + 0.5) * 0.7).toFixed(6) };
      if (i === 6) wAt6 = live.includes(W); if (wGone < 0 && !live.includes(W)) wGone = i;
      if (live.includes(U) && U.x > 1170) uFar = true; if (live.includes(PD) && PD.y > 500) pdBelow = true;
    }
    return { dLow, dGone, s: [L().includes(S), S.y, S.vx, S.vy], bounce, wAt6, wGone, uFar, ps: [L().includes(PS), PS.y], pdBelow, pdGone: !L().includes(PD), def: D.ground, gS: S.ground };
  });
  check('M2-ENG-03d: spawnProjectile keeps o.ground (default "destroy"); on battlefield a default projectile falling (g 0.5) from y 400 is destroyed on the update it reaches the main stage top (never seen alive below y 606, gone by update 40); "stop" rests on it (alive after 80 updates, y 606, vx 0, vy 0); "bounce" turns at y 606 with vy = -0.7 x its incoming speed; one flying (vx 5) into the stage\'s side at y 650 is alive on update 6 and destroyed on 7; one at y 800 passes under the stage; on the left soft platform (y 494) "stop" rests at y 488 and the default one falls through it and is then destroyed on the main stage',
    !!R && R.def === 'destroy' && R.gS === 'stop' && !R.dLow && R.dGone > 0 && R.dGone <= 40 && JSON.stringify(R.s) === '[true,606,0,0]'
      && !!R.bounce && R.bounce.y === 606 && Math.abs(R.bounce.vy - R.bounce.want) < 1e-6 && R.wAt6 === true && R.wGone === 7 && R.uFar
      && R.ps[0] === true && R.ps[1] === 488 && R.pdBelow && R.pdGone, JSON.stringify(R));
}

// ---------- 295. ROADMAP M2-ENG-03e: projectile flags pierce / clanks / reflectable (spec run 46aa4a8; after M2-ENG-03d) ----------
// Measured at 46aa4a8: no flags. ROADMAP M2-ENG-03 lists `reflectable`, `clanks`, `pierce` (absorbable comes with the absorber, M2-MECH-02).
// Spec: spawnProjectile keeps clanks (default true), reflectable (default true), pierce (default false) and a list `hit` of player ids;
// projectileClanks skips a pair when either has clanks false; the powershield reflect needs q.reflectable (else the shield only blocks it);
// a piercing projectile is not destroyed by a hit or a block: it remembers the player's id in q.hit and never touches that player again.
{
  const R = tryVal(() => {
    const sp0 = boot().opt('spawnProjectile'); if (typeof sp0 !== 'function') return { sp: typeof sp0 };
    const pierce = (() => { const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0), b = p(g, 1); b.x = a.x + 150;
      const q = g.opt('spawnProjectile')(a, { x: a.x + 60, y: a.y, vx: 4, life: 60, r: 6, dmg: 5, bkb: 0, kbg: 0, angle: 0, pierce: true });
      let hits = 0; for (let i = 0; i < 30; i++) { const h = b.hp; g.update(); if (b.hp > h) hits++; } const d = g.opt('spawnProjectile')(a, { x: a.x, y: a.y - 300 });   // verify run: defaults read from a projectile spawned without flags
      return { hits, hp: b.hp, alive: g.opt('projectiles').includes(q), hit: JSON.stringify(q.hit), def: [d.clanks, d.reflectable, d.pierce] }; })();
    const noClank = (() => { const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0), b = p(g, 1), sp = g.opt('spawnProjectile');
      const qa = sp(a, { x: 760, y: 300, vx: 5, life: 60, r: 6, dmg: 7, clanks: false }), qb = sp(b, { x: 840, y: 300, vx: -5, life: 60, r: 6, dmg: 7 });
      steps(g, 10); return [g.opt('projectiles').includes(qa), g.opt('projectiles').includes(qb)]; })();
    const noReflect = (() => { const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0), b = p(g, 1); b.x = a.x + 150; g.keys.KeyL = true;
      const q = g.opt('spawnProjectile')(b, { x: a.x + 40, y: a.y, vx: -10, life: 60, r: 6, dmg: 8, reflectable: false });
      steps(g, 4); return { alive: g.opt('projectiles').includes(q), owner: q.owner, vx: q.vx, ps: a.powershieldT || 0, aHp: a.hp }; })();
    return { pierce, noClank, noReflect };
  });
  check('M2-ENG-03e: spawnProjectile defaults clanks true, reflectable true, pierce false; a piercing projectile (dmg 5, vx 4) from P1 through idle P2 hits it once (P2 5 %, 1 hit in 30 updates while it passes) and flies on with q.hit [1]; a projectile with clanks false and an opposite one (7 vs 7, as section 289) both fly on; a reflectable false projectile into P1\'s powershield (as section 289) is not reflected: destroyed, owner 1, vx -10, P1 0 %',
    !!R && !!R.pierce && JSON.stringify(R.pierce.def) === '[true,true,false]' && R.pierce.hits === 1 && R.pierce.hp === 5 && R.pierce.alive && R.pierce.hit === '[1]'
      && JSON.stringify(R.noClank) === '[true,true]' && !!R.noReflect && !R.noReflect.alive && R.noReflect.owner === 1 && R.noReflect.vx === -10 && R.noReflect.aHp === 0, JSON.stringify(R));
}

// ---------- 296. ROADMAP M2-STG-03c: the title's "Hazards" button (spec run 46aa4a8; after M2-STG-03b) ----------
// Measured at 46aa4a8: no way to turn stage hazards on in the game. Spec: a button m-hazards in the title's Stage row, labelled
// "Hazards: Off" / "Hazards: On" from settings.hazards, toggling it on tap (bindTap saves the settings), and in MENU_ITEMS.menu after m-stage.
{
  const R = tryVal(() => {
    const store = {}, had = Object.prototype.hasOwnProperty.call(globalThis, 'localStorage'), old = globalThis.localStorage;
    globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
    try {
      const g = boot(1280, 720, { noStart: true }); g.opt('refreshMenu')(); const t0 = g.el('m-hazards').textContent;
      g.tapBtn('m-hazards'); const t1 = g.el('m-hazards').textContent, on = g.settings.hazards, saved = tryVal(() => JSON.parse(store['sm.settings']).hazards);
      g.tapBtn('m-hazards'); const t2 = g.el('m-hazards').textContent, off = g.settings.hazards;
      const menu = g.opt('MENU_ITEMS').menu, i = menu.indexOf('m-hazards');
      return { t0, t1, t2, on, off, saved, at: i, after: menu[i - 1] };
    } finally { if (had) globalThis.localStorage = old; else delete globalThis.localStorage; }
  });
  check('M2-STG-03c: the title button m-hazards reads "Hazards: Off" by default; a tap sets settings.hazards true, reads "Hazards: On" and is saved in sm.settings (hazards true); a second tap turns it off ("Hazards: Off"); it is in MENU_ITEMS.menu right after m-stage',
    !!R && R.t0 === 'Hazards: Off' && R.t1 === 'Hazards: On' && R.on === true && R.saved === true && R.t2 === 'Hazards: Off' && R.off === false && R.at > 0 && R.after === 'm-stage', JSON.stringify(R));
}

// ---------- 297. ROADMAP M2-ENG-03f: projectile vs a melee hitbox (spec run 0f7e491; after M2-ENG-03e) ----------
// Measured at 0f7e491: a projectile sitting inside another player's active attack circle is untouched (no clash code exists). ROADMAP M2-ENG-03:
// "Projectiles clank with other projectiles and with hitboxes by Melee rules". Melee (SmashWiki "Priority"; the exact numbers an estimate, GDD
// deviations): a melee hitbox and a projectile clash by the priority range: the projectile is cancelled when its damage <= the hitbox's + 9
// (CLANK_RANGE); the attacker never rebounds and its attack goes on; aerials clash with projectiles too (unlike melee vs melee, clankCheck).
// Spec: projectileClashes() in simStep after projectileClanks(), before projectileHits(): each projectile with q.clanks, vs every other player's
// (not its owner) active non-grab circles (activeHitboxes + atkData dmg), hitstop 0; destroyed with a "clank" effect at the projectile.
// Setup: P1 ftilt (dmg 9, first circle r 14) on the ground / nair (dmg 12, r 34) in the air; a still projectile (r 3, vx 0, g 0) of P2 at the far
// edge of P1's first circle on its first active update (found by a dry run of the same deterministic boot), outside P1's hurtbox.
{
  const clash = (atk, dmg, o = {}) => tryVal(() => {
    const mk = () => { const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0); p(g, 1).x = a.x + 400;
      if (atk === 'nair') Object.assign(a, { y: a.y - 150, vy: 0, onGround: false }); return g; };
    const d = mk(), da = p(d, 0); d.startAttack(da, atk); let box = null, at = 0;
    for (let i = 1; i <= 40 && !box; i++) { d.update(); const hb = d.opt('activeHitboxes')(da); if (hb.length) { box = hb[0]; at = i; } }
    if (!box) return { box: null };
    const g = mk(), a = p(g, 0), sp = g.opt('spawnProjectile'); if (typeof sp !== 'function') return { sp: typeof sp };
    const q = sp(o.own ? a : p(g, 1), Object.assign({ x: box.x + box.r - 1, y: box.y, vx: 0, vy: 0, g: 0, life: 200, r: 3, dmg }, o.clanks === false ? { clanks: false } : {}));
    if (atk === 'nair') a.vy = 0; g.startAttack(a, atk); const L = () => g.opt('projectiles');
    let before = null, gone = -1, fx = false, rebound = false, frame = 0;
    for (let i = 1; i <= 40; i++) { if (atk === 'nair') a.vy = 0; g.update(); if (i === at - 1) before = L().includes(q);
      if (gone < 0 && !L().includes(q)) { gone = i; fx = (g.opt('effects') || []).some(e => e.kind === 'clank'); frame = a.attackFrame; }
      if (a.action && a.action.type === 'rebound') rebound = true; }
    return { at, before, gone, fx, rebound, frame, aHp: a.hp, alive: L().includes(q) };
  });
  const W = clash('ftilt', 7), E = clash('ftilt', 18), S = clash('ftilt', 19), O = clash('ftilt', 7, { own: true }), C = clash('ftilt', 7, { clanks: false }), A = clash('nair', 7);
  check('M2-ENG-03f: a still P2 projectile (r 3, dmg 7) at the far edge of P1\'s ftilt circle is destroyed on the ftilt\'s first active update (alive the update before) with a "clank" effect, P1 0 %, never in "rebound", its attack going on (attackFrame counts past the clash); dmg 18 (= 9 + CLANK_RANGE) is destroyed too, dmg 19 survives the whole ftilt and never hits P1; P1\'s own projectile and a clanks false one survive; P1\'s nair in the air clashes the same way',
    !!W && W.at > 1 && W.before === true && W.gone === W.at && W.fx && !W.rebound && W.aHp === 0 && W.frame > 0
      && !!E && E.gone === E.at && !!S && S.alive && S.gone < 0 && S.aHp === 0 && !!O && O.alive && !!C && C.alive
      && !!A && A.at > 1 && A.before === true && A.gone === A.at && !A.rebound, JSON.stringify({ W, E, S, O, C, A }));
}

// ---------- 298. ROADMAP M4-DET-01a: per-slot seeded CPU streams; onLand / cpuOosGrab / simStep dice draw from them (spec run 80a6eb8) ----------
// Spec: mulberry32(a) (the standard 32-bit PRNG), let cpuRng = [stream slot 0, stream slot 1], cpuRand(p) = cpuRng[p.id]();
// restartMatch reseeds both as its 2nd line: cpuRng = [0, 1].map(() => mulberry32((Math.random() * 4294967296) >>> 0)).
// The harness's Math.random is the LCG of line 8, so the seeds of a restart at seed S are LCG(S) and LCG(LCG(S)) exactly.
// mathCallers(): which sim functions call Math.random during a level-9 CPU match against fuzzed keys (the caller's name from the stack).
const lcg = s => (s * 1664525 + 1013904223) >>> 0;
const mulberryRef = a => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function mathCallers(frames = 3000, s0 = 9898) {
  const seedSave = seed; seed = s0; const real = Math.random, by = {};
  const g = boot(); g.settings.cpuLevel = 9; g.setCpu(true); ground(g);
  const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL'];
  Math.random = countingRandom(by, real);
  try { for (let i = 0; i < frames; i++) { if (i % 3 === 0) for (const k of K) g.keys[k] = real() < 0.2; g.update(); if (g.state() === 'gameOver') g.restartMatch(); }
    // the dice the fuzz rarely reaches, set up directly: an out-of-shield grab check, a tumbling CPU flying into the stage's side and into its underside
    Math.random = real; const g2 = boot(); g2.settings.cpuLevel = 9; g2.setCpu(true); ground(g2); Math.random = countingRandom(by, real);
    const c = p(g2, 1), t = p(g2, 0), main = g2.platforms().find(q => q.main);
    Object.assign(t, { x: c.x + 30, attackType: 'fsmash', attackFrame: 1, y: c.y }); c.facing = 1; g2.opt('cpuOosGrab')(c, t); t.attackType = null; t.attackFrame = 0;
    const bw = g2.opt('BODY_HALF_W') || 12; Object.assign(c, { x: main.x - bw - 3, y: main.y + 60, prevX: main.x - bw - 3, vx: 6, kbVx: 4, vy: 0, kbVy: 0, onGround: false, hitstun: 30, tumble: true, techT: 0, action: null }); t.x = main.x + main.w / 2; g2.update(); by.wallT = c.action && c.action.type;
    Object.assign(c, { x: main.x + 60, y: main.y + (main.depth || main.h) + 34, prevY: main.y + (main.depth || main.h) + 40, vx: 0, kbVx: 0, vy: -3, kbVy: -6, onGround: false, hitstun: 30, tumble: true, techT: 0, action: null }); g2.update(); by.ceilT = c.action && c.action.type; }
  catch (e) { by.error = String(e); }
  finally { Math.random = real; seed = seedSave; }
  delete by.harness; return by;
}
// countingRandom(by, real): a Math.random that counts its calls by the nearest named caller (arrow callbacks count for the function around them)
function countingRandom(by, real) {
  return function () { const ls = (new Error().stack || '').split('\n').slice(2); let n = '?';
    for (const l of ls) { if (/tests[\\/]sim\.js:\d+:\d+\)?$/.test(l) && !/eval at/.test(l)) { n = 'harness'; break; } const m = l.match(/at (?:Object\.)?([\w$]+) \(eval/); if (m && m[1] !== 'eval') { n = m[1]; break; } }
    by[n] = (by[n] || 0) + 1; return real(); };
}
const callersAtHead = mathCallers();
{
  const r = tryVal(() => {
    const g = boot(); g.setCpu(true); ground(g); const rand = g.opt('cpuRand'); if (typeof rand !== 'function' || typeof g.opt('mulberry32') !== 'function') return { missing: true };
    const seedSave = seed; seed = 777; g.restartMatch(); const a = [rand(p(g, 1)), rand(p(g, 1)), rand(p(g, 1))], a0 = rand(p(g, 0));
    seed = 777; g.restartMatch(); rand(p(g, 0)); rand(p(g, 0)); const b = [rand(p(g, 1)), rand(p(g, 1)), rand(p(g, 1))];
    seed = 778; g.restartMatch(); const c = rand(p(g, 1)); seed = seedSave;
    const s0 = lcg(777), s1 = lcg(s0), r0 = mulberryRef(s0)(), R1 = mulberryRef(s1), ref1 = [R1(), R1(), R1()];
    return { a, b, a0, c, r0, ref1 };
  }) || {};
  const by = callersAtHead;
  check('M4-DET-01a: mulberry32 / cpuRng / cpuRand exist; restartMatch at harness seed 777 seeds slot 0 with LCG(777) and slot 1 with LCG(LCG(777)) (cpuRand(P2) gives the reference mulberry32 values, cpuRand(P1) its own); draws from slot 0 do not change slot 1\'s sequence; another seed gives other values; in a 3000-update level-9 CPU match against fuzzed keys onLand, cpuOosGrab and simStep never call Math.random',
    !r.missing && Array.isArray(r.a) && r.a.every((v, i) => Math.abs(v - r.ref1[i]) < 1e-12) && Math.abs(r.a0 - r.r0) < 1e-12 && r.b.every((v, i) => v === r.a[i]) && r.c !== r.a[0]
      && !by.error && !by.onLand && !by.cpuOosGrab && !by.simStep, JSON.stringify({ r, by }));
}

// ---------- 300. ROADMAP M2-STG-02b: Randall, the moving cloud beside Story Heights' right edge (spec run 54f7f28; after M2-STG-02a) ----------
// Measured at 54f7f28: STAGES.storyheights does not exist yet (item M2-STG-02a); after it, no platform moves on the stage. Melee: Randall the
// cloud circles past the right side of Yoshi's Story on a fixed timer, a soft platform that rises and sinks beside the ledge (a recovery aid).
// Here (estimate, GDD deviations; Harper's draft proposals/done/M2-STG-02b.md asked for a waypoint path, replaced by item 66's sine motion):
// a 4th soft platform w 70, 10 units right of the main stage's right edge (dx 599.12), centred 40 below the stage top (dy -40) and moving
// +-120 vertically on a 1080-update sine (from 80 above the top to 160 below it). Measured on a harness-injected copy (with 02a): every check()
// passes; usmash / fsmash KO % unchanged (130 / 95); the right ledge is still grabbed (section 290).
{
  const R = tryVal(() => {
    const D = boot(1280, 720, { noStart: true }).opt('STAGES').storyheights; if (!D) return { missing: true };
    const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage: 'storyheights' } }); g.setCpu(false);
    const pl = g.platforms(), m = pl[0], C = pl[4], a = p(g, 0); if (!C) return { plats: pl.length, d3: JSON.stringify(D.plats[3] || null) };
    const still = pl.slice(1, 4).map(q => [q.x, q.y]);
    Object.assign(p(g, 1), { x: m.x + 60 }); Object.assign(a, { x: C.x0 + 35, y: C.y - 70, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: false, action: null }); steps(g, 15);
    let err = 0, moved = 0, air = 0, feet = 0, lo = Infinity, hi = -Infinity;
    for (let i = 0; i < 1080; i++) {
      g.update(); const mf = g.opt('matchFrames');
      err = Math.max(err, Math.abs(C.y - (C.y0 + 120 * Math.sin(2 * Math.PI * mf / 1080))), Math.abs(C.x - C.x0));
      moved += pl.slice(1, 4).some((q, k) => q.x !== still[k][0] || q.y !== still[k][1]) ? 1 : 0;
      if (!a.onGround) air++; feet = Math.max(feet, Math.abs(a.y + 40 - C.y)); lo = Math.min(lo, C.y - m.y); hi = Math.max(hi, C.y - m.y);
    }
    return { d3: JSON.stringify(D.plats[3]), soft: !!C.soft, gap: +(C.x0 - (m.x + m.w)).toFixed(6), dyc: +(C.y0 - m.y).toFixed(6), err: +err.toFixed(6), moved, air, feet: +feet.toFixed(6), lo: +lo.toFixed(2), hi: +hi.toFixed(2), sane: Number.isFinite(a.x + a.y) };
  });
  check('M2-STG-02b: STAGES.storyheights.plats[3] = { dx 599.12, dy -40, w 70, motion { ax 0, ay 120, period 1080 } } (Randall, a soft platform 10 right of the right edge, centre 40 below the top); over 1080 updates its y = y0 + 120 sin(2 PI matchFrames / 1080) (|err| < 1e-6, x fixed), the other 3 platforms stay still, and P1 standing on it rides it the whole loop (on the ground all 1080 updates, feet on it)',
    !!R && !R.missing && R.d3 === JSON.stringify({ dx: 599.12, dy: -40, w: 70, motion: { ax: 0, ay: 120, period: 1080 } }) && R.soft && R.gap === 10 && R.dyc === 40
      && R.err < 1e-6 && R.moved === 0 && R.air === 0 && R.feet < 1e-6 && R.sane, JSON.stringify(R));
}

// ---------- 301. ROADMAP M2-STG-05b: Arena Shift's transformation clock and warning tremor (spec run 54f7f28; after M2-STG-05a) ----------
// Measured at 54f7f28: no arena stage yet (item M2-STG-05a), no cycle. Melee: Pokemon Stadium stays in its base form for a while, then turns into
// one of 4 forms (fire, grass, rock, water) and back, the screen shaking before each change. Timing here (estimate, GDD deviations; Harper's
// draft proposals/rejected/M2-STG-05b.md invented the fire geometry): base 3600 updates, form 1800, forms in the order fire, grass, rock, water,
// a 180-update tremor (shake >= 2) before every change. This part is the clock only: the forms' geometry is parts c-d.
{
  const R = tryVal(() => {
    const g0 = boot(1280, 720, { noStart: true }), af = g0.opt('arenaForm'), aw = g0.opt('arenaWarn'), C = (g0.opt('STAGES').arena || {}).cycle;
    if (typeof af !== 'function' || typeof aw !== 'function' || !C) return { missing: true, af: typeof af, aw: typeof aw, C: !!C };
    const forms = [0, 3599, 3600, 5399, 5400, 9000, 10799, 10800, 14400, 19800, 25200, 27000].map(af).join(' ');
    const warns = [3419, 3420, 3599, 3600, 5219, 5220, 5399, 5400, 8819, 8820].map(f => aw(f) ? 1 : 0).join('');
    const tremor = stage => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage } }); g.setCpu(false); ground(g);
      const m = g.platforms()[0]; p(g, 0).x = m.x + 100; p(g, 1).x = m.x + m.w - 100; g.opt('matchFrames = 3380'); g.opt('shake = 0');
      let n = 0, early = 0, late = 0; for (let i = 0; i < 260; i++) { g.update(); const mf = g.opt('matchFrames'), sh = g.opt('shake');
        if (sh > 0) { n++; if (mf < 3420) early++; if (mf >= 3603) late++; } } return { n, early, late, form: af(g.opt('matchFrames')) }; };
    return { C: JSON.stringify(C), forms, warns, arena: tremor('arena'), bf: tremor('battlefield') };
  });
  check('M2-STG-05b: STAGES.arena.cycle = { base 3600, form 1800, warn 180, forms [fire, grass, rock, water] }; arenaForm(matchFrames) gives base 0-3599, fire 3600-5399, base again, then grass / rock / water / fire on later cycles; arenaWarn is true exactly in the 180 updates before each change; on Arena Shift the screen shakes (shake > 0) on 180-182 updates around matchFrames 3420-3602 and not before, on battlefield never',
    !!R && !R.missing && R.C === JSON.stringify({ base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] })
      && R.forms === 'base base fire fire base grass grass base rock water fire base' && R.warns === '0110011001'
      && R.arena.n >= 180 && R.arena.n <= 182 && R.arena.early === 0 && R.arena.late === 0 && R.bf.n === 0, JSON.stringify(R));
}

// ---------- 302. ROADMAP M2-STG-06a: "Crane Yard", its layout and the girder that crosses it (spec run 54f7f28) ----------
// Measured at 54f7f28: no such stage. Owner decision 4: 4 original hazard stages; this is the first. Original design (no Melee data; values chosen
// by the reviewer): main 800 wide, battlefield's blast zones [-224, 224, 200, -108.8], spawns +-160 / +-80, one soft girder 200 wide, 150 above the
// stage, centred (dx 300), sweeping +-250 horizontally on a 900-update sine (15 s), so it spans dx 50..750 and never leaves the stage's width.
// The wrecking ball (hazard, 18 damage) is part b. Measured on a harness-injected copy: every check() passes, girder rider carried 1080 updates.
{
  const R = stageFacts('craneyard', 9301);
  const M = tryVal(() => {
    const D = boot(1280, 720, { noStart: true }).opt('STAGES').craneyard; if (!D) return { missing: true };
    const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage: 'craneyard' } }); g.setCpu(false);
    const pl = g.platforms(), m = pl[0], G = pl[1], a = p(g, 0); if (!G) return { plats: pl.length };
    Object.assign(p(g, 1), { x: m.x + 40 }); Object.assign(a, { x: G.x + G.w / 2, y: G.y - 70, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: false, action: null }); steps(g, 15);
    let err = 0, air = 0, off = 0, lo = Infinity, hi = -Infinity;
    for (let i = 0; i < 1080; i++) { g.update(); const mf = g.opt('matchFrames');
      err = Math.max(err, Math.abs(G.x - (G.x0 + 250 * Math.sin(2 * Math.PI * mf / 900))), Math.abs(G.y - G.y0));
      if (!a.onGround) air++; if (a.x < G.x || a.x > G.x + G.w || Math.abs(a.y + 40 - G.y) > 1e-6) off++; lo = Math.min(lo, G.x - m.x); hi = Math.max(hi, G.x + G.w - m.x); }
    return { m: JSON.stringify(D.plats[0].motion), err: +err.toFixed(6), air, off, lo: +lo.toFixed(2), hi: +hi.toFixed(2) };
  });
  check('M2-STG-06a: STAGES.craneyard = { name "Crane Yard", blast [-224, 224, 200, -108.8], main.w 800, spawns [-160, 160, -80, 80], plats [{ dx 300, dy 150, w 200, motion { ax 250, ay 0, period 900 } }] } and in STAGE_KEYS; a match on it has that geometry, starts P1 / P2 at centre -160 / +160, both ledges can be grabbed, 2000 random updates vs a CPU stay finite; the girder sits at x0 + 250 sin(2 PI matchFrames / 900) (y fixed, inside the stage width) and P1 standing on it rides it 1080 updates',
    !!R && !R.missing && R.name === 'Crane Yard' && R.blast === '[-224,224,200,-108.8]' && R.w === 800 && R.spawns === '[-160,160,-80,80]' && R.cur === 'craneyard' && R.inKeys
      && R.geo === '[[0,0,800,false],[300,150,200,true]]' && JSON.stringify(R.sp) === '[-160,160]' && R.gl === true && R.gr === true && R.sane
      && !!M && !M.missing && M.m === JSON.stringify({ ax: 250, ay: 0, period: 900 }) && M.err < 1e-6 && M.air === 0 && M.off === 0 && M.lo >= 50 - 1e-6 && M.hi <= 750 + 1e-6, JSON.stringify({ R, M }));
}

// ---------- 299. ROADMAP M4-DET-01b/c/d: every cpuThink dice draws from cpuRand(c) (spec run 80a6eb8) ----------
// Parts b / c / d each replace Math.random() with cpuRand(c) in 8 pieces of cpuThink (the pieces are quoted in REVIEW.md); a part is done when
// each of its pieces, with every Math.random() in it turned into cpuRand(c), is in cpuThink's source. Part d also measures the result:
// no sim function but restartMatch calls Math.random in a level-9 CPU match, and two runs with the same seed and keys but extra
// Math.random draws between updates (a stand-in for presentation) end in the same state.
{
  const src = tryVal(() => String(boot().opt('cpuThink'))) || '';
  const part = pcs => { const miss = pcs.filter(s => !src.includes(s.split('Math.random()').join('cpuRand(c)'))); return { done: pcs.length - miss.length, of: pcs.length, firstMissing: (miss[0] || '').slice(0, 60) }; };
  const B = part(["M.lpGo = !dummy && cpuLevelNum() >= 7 && Math.random() < CPU_LPUNISH[", "M.diMode = Math.random() < cpuLv().di ?", "M.tcGo = !dummy && cpuLevelNum() >= 8 && Math.random() < CPU_TECHCHASE[", "M.egGo = !dummy && cpuLevelNum() >= 8 && Math.random() < CPU_EDGEAIR[", "cpuLevelNum() >= 8 && Math.random() < CPU_WDOOS[", "M.hogGo = !dummy && cpuEnabled && cpuLevelNum() >= 6 && Math.random() < CPU_HOG[", "if (rh === 'none' && Math.random() < cpuLv().recoverFail)", "M.ledgeWait = 10 + Math.floor(Math.random() * 30);"]), C = part(["['roll', 'jump'][Math.floor(Math.random() * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];", "t.hp <= ((DTC_RANGE[c.fighter] || {})[t.fighter] || DTC_HI) && Math.random() < CPU_DTCOMBO[", "a.t > 15 + Math.floor(Math.random() * 25)) { const k = Math.floor(Math.random() * 4);", "if (a.type === 'grabbed' && Math.random() < 0.25)", "a.t >= 10 && Math.random() < 0.06) {   // M1-DEF-06c: lie a little, then getup / roll toward / roll away / getup attack\n          const k = Math.floor(Math.random() * 4);", "    if (Math.random() < 0.018 && c.onGround && ad > 70 && ad < 220) {\n      const full = Math.random() >= 0.55;", "if (Math.random() < CPU_DD[cpuLevelNum() - 1]) M.ddT = DD_MIN + Math.floor(Math.random() * 50);", "!inp.jumpPressed && Math.random() < 0.1)"]), D = part(["&& Math.random() < cpuLv().grab * 1.7)", "else if (c.shielding && Math.random() < 0.03) { inp.shield = true; if (Math.random() < 0.5) { cpuStick(inp, 0, 1); inp.downEdge = true; } else { const d = Math.random() < 0.5 ? -1 : 1;", "!c.shielding && Math.random() < 0.006) { const k = Math.floor(Math.random() * 3);", "!c.shielding && Math.random() < 0.058 * cpuLv().aggro", "const atk = c.onGround ? (Math.random() < 0.55 ? 'ftilt' : 'jab') : (high ? (Math.random() < 0.65 ? 'uair' : 'nair') : (Math.random() < 0.45 ? 'fair' : 'nair'));", "&& Math.random() < 0.018 * cpuLv().shield * 1.03", "else if (Math.random() < 0.3) M.shield = false;", "M.lcGo = cpuLevelNum() >= 7 && Math.random() < CPU_LCANCEL["]);
  check('M4-DET-01b: cpuThink\'s 8 dice from M.lpGo to M.ledgeWait (ledge punish, DI mode, tech chase, edge-guard aerial, wavedash out of shield, ledge hog, recovery give-up, ledge wait) draw cpuRand(c), not Math.random()', B.done === B.of, JSON.stringify(B));
  check('M4-DET-01c: cpuThink\'s 8 pieces from the ledge option to the platform drop (ledge option, down-throw combo, throw choice, mash, knockdown option, jump, dash-dance, drop through) draw cpuRand(c), not Math.random()', C.done === C.of, JSON.stringify(C));
  const snap = g => JSON.stringify(g.players.map(q => [q.x, q.y, q.vx, q.vy, q.hp, q.stocks, q.attackType, q.action && q.action.type]));
  const run = extra => tryVal(() => { const seedSave = seed; seed = 5150; const g = boot(); g.settings.cpuLevel = 9; g.setCpu(true); g.restartMatch(); ground(g);
    let ks = 99; const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL'];
    for (let i = 0; i < 1800; i++) { if (i % 3 === 0) for (const k of K) { ks = lcg(ks); g.keys[k] = ks / 4294967296 < 0.2; } for (let e = 0; e < extra; e++) Math.random(); g.update(); if (g.state() === 'gameOver') break; }
    seed = seedSave; return snap(g); });
  const same = run(0) === run(3), by = callersAtHead, sim = Object.keys(by).filter(k => !/^(restartMatch|wallT|ceilT|\?)$/.test(k));
  check('M4-DET-01d: cpuThink\'s last 8 pieces (grab, shield option, cstick, attack, attack choice, shield up / down, L-cancel) draw cpuRand(c); in a 3000-update level-9 CPU match only restartMatch calls Math.random; two 1800-update level-9 matches from the same seed and keys, one with 3 extra Math.random draws before every update, end in the same state',
    D.done === D.of && same && sim.length === 0, JSON.stringify({ D, same, by }));
}

// ---------- 303. ROADMAP M2-MECH-02a: a reflector hitbox (spec run 0520478; Harper's draft proposals/done/M2-MECH-02a.md, rewritten) ----------
// Measured at 0520478: no hitbox can reflect; a projectile inside P1's active ftilt circle is clanked away (section 297). Spec: a hitbox entry
// with `reflect: <factor>` (read from attacks[type].hitboxes[k].reflect) turns an enemy projectile with q.reflectable that touches it in
// projectileClashes: owner = the reflector, vx reversed, dmg x factor, q.hit cleared, the projectile lives on. No move has it yet: the harness
// sets attacks.ftilt.hitboxes[0].reflect. The no-reflect control (dmg 7 clanked on the first active update) passes at 0520478 and proves the geometry.
function moveVsProj(o = {}) {   // P2's projectile (r 3, vx -1) reaches the far edge of P1's first ftilt circle on its first active update
  return tryVal(() => {
    const mk = () => { const g = boot(); ground(g); g.setCpu(false); const a = p(g, 0); p(g, 1).x = a.x + 400; return g; };
    const d = mk(), da = p(d, 0); d.startAttack(da, 'ftilt'); let box = null, at = 0;
    for (let i = 1; i <= 40 && !box; i++) { d.update(); const hb = d.opt('activeHitboxes')(da); if (hb.length) { box = hb[0]; at = i; } }
    if (!box) return { box: null };
    const g = mk(), a = p(g, 0), b = p(g, 1), sp = g.opt('spawnProjectile'), H = g.attacks.ftilt.hitboxes[0];
    if (o.reflect) H.reflect = o.reflect; if (o.absorb) H.absorb = o.absorb; if (o.hp != null) a.hp = o.hp;
    const q = sp(o.own ? a : b, Object.assign({ x: box.x + box.r - 1 + at, y: box.y, vx: -1, vy: 0, g: 0, life: 400, r: 3, dmg: 7 }, o.proj || {}));
    g.startAttack(a, 'ftilt'); const L = () => g.opt('projectiles');
    let atState = null, aMax = a.hp;
    for (let i = 1; i <= 320; i++) { g.update(); aMax = Math.max(aMax, a.hp); if (i === at) atState = { alive: L().includes(q), owner: q.owner, vx: q.vx, dmg: q.dmg, aHp: a.hp }; }
    return { at, atState, aMax, aHp: a.hp, bHp: +b.hp.toFixed(6), aliveEnd: L().includes(q) };
  });
}
{
  const N = moveVsProj(), R = moveVsProj({ reflect: 1.5 }), RC = moveVsProj({ reflect: 1.5, proj: { clanks: false } }), RU = moveVsProj({ reflect: 1.5, proj: { reflectable: false } }), RO = moveVsProj({ reflect: 1.5, own: true });
  check('M2-MECH-02a: with attacks.ftilt.hitboxes[0].reflect = 1.5, P2\'s projectile (dmg 7, vx -1) touching that circle on the ftilt\'s first active update is alive with owner 0, vx +1, dmg 10.5 and then hits P2 (P2 at 10.5 %, P1 never damaged); a clanks false one is reflected too; a reflectable false one is clanked away as without reflect; P1\'s own projectile is untouched (owner 0, vx -1); without reflect the dmg 7 one is clanked on that update',
    !!N && N.at > 1 && N.atState && !N.atState.alive
      && !!R && R.atState && R.atState.alive && R.atState.owner === 0 && R.atState.vx === 1 && Math.abs(R.atState.dmg - 10.5) < 1e-9 && R.aMax === 0 && Math.abs(R.bHp - 10.5) < 1e-6
      && !!RC && RC.atState && RC.atState.alive && RC.atState.owner === 0 && RC.atState.vx === 1
      && !!RU && RU.atState && !RU.atState.alive && RU.aMax === 0
      && !!RO && RO.atState && RO.atState.alive && RO.atState.owner === 0 && RO.atState.vx === -1, JSON.stringify({ N, R, RC, RU, RO }));
}

// ---------- 304. ROADMAP M2-MECH-02b: an absorber hitbox (spec run 0520478; after M2-MECH-02a) ----------
// Spec: spawnProjectile keeps o.absorbable (default true); a hitbox entry with `absorb: <factor>` destroys an enemy projectile with
// q.absorbable that touches it (checked before reflect) and heals its owner by q.dmg x factor, not below 0 %. Melee PSI Magnet heals by the
// absorbed damage (factor 1.0 here; estimate, GDD deviations). Same setup as section 303.
{
  const A = moveVsProj({ absorb: 1, hp: 30 }), AL = moveVsProj({ absorb: 1, hp: 3 }), AN = moveVsProj({ absorb: 1, hp: 30, proj: { absorbable: false } }), AR = moveVsProj({ absorb: 1, reflect: 1.5, hp: 30 }), AO = moveVsProj({ absorb: 1, hp: 30, own: true });
  const dflt = tryVal(() => { const g = boot(); return g.opt('spawnProjectile')(p(g, 1), { x: 0, y: 0 }).absorbable; });
  check('M2-MECH-02b: spawnProjectile gives absorbable true by default; with attacks.ftilt.hitboxes[0].absorb = 1, P2\'s projectile (dmg 7) touching it on the first active update is gone and P1 goes 30 % -> 23 % (3 % -> 0 %, never below), P2 never hit; absorbable false is clanked away and P1 stays 30 %; absorb + reflect on one circle absorbs; P1\'s own projectile is untouched',
    dflt === true && !!A && A.atState && !A.atState.alive && A.atState.aHp === 23 && A.aHp === 23 && A.bHp === 0
      && !!AL && AL.atState && AL.atState.aHp === 0 && !!AN && AN.atState && !AN.atState.alive && AN.atState.aHp === 30
      && !!AR && AR.atState && !AR.atState.alive && AR.atState.aHp === 23 && AR.bHp === 0 && !!AO && AO.atState && AO.atState.alive && AO.atState.aHp === 30, JSON.stringify({ dflt, A, AL, AN, AR, AO }));
}

// ---------- 305. ROADMAP M2-STG-06b: Crane Yard's wrecking ball (spec run 0520478; Harper's draft proposals/done/M2-STG-06b.md, rewritten; after M2-STG-03b) ----------
// ROADMAP: "a wrecking ball swings through the middle every 30 s (18 damage, strong KB)", only with settings.hazards. Original design (values
// chosen by the reviewer, estimate): STAGES.craneyard.ball = { pivot 220, len 190, amp 1.0, every 1800, dur 240, r 28, dmg 18, bkb 60, angle 45, kbg 100 }.
// wreckingBall(mf): null unless currentStage 'craneyard' and settings.hazards and t = mf % 1800 - 1560 >= 0; else th = -dir * amp * cos(PI t / 240)
// (dir = +1 on even swings floor(mf / 1800), -1 on odd), centre (cx + len sin th, top - pivot + len cos th), r 28; cx / top = main stage centre / top.
// hazardHits() after projectileHits(): each living player whose hurt capsule the ball touches, not in hitstop / hitstun / intangible, gets
// queueHit(projHitter({ owner: -1, x, y, vx: player.x - x }), player, 18, 60, 45, 100): no KO credit (lastHitBy stays -1).
{
  const W = tryVal(() => {
    const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage: 'craneyard' } }); g.setCpu(false);
    const wb = g.opt('wreckingBall'), B = g.opt('STAGES').craneyard.ball; if (typeof wb !== 'function' || !B) return { missing: true, wb: typeof wb, B: !!B };
    const m = g.platforms()[0], cx = m.x + m.w / 2, top = m.y, S = g.opt('settings'); S.hazards = true;
    const at = (mf, th) => { const v = wb(mf); return !!v && Math.abs(v.x - (cx + 190 * Math.sin(th))) < 1e-6 && Math.abs(v.y - (top - 220 + 190 * Math.cos(th))) < 1e-6 && v.r === 28; };
    const pure = [wb(0) === null, wb(1559) === null, at(1560, -1), at(1680, 0), at(1740, -Math.cos(Math.PI * 180 / 240)), wb(1800) === null, at(3360, 1), at(3480, 0)];
    S.hazards = false; pure.push(wb(1680) === null); S.hazards = true;
    return { B: JSON.stringify(B), pure: pure.map(x => x ? 1 : 0).join('') };
  });
  const hit = (hz, stage = 'craneyard') => tryVal(() => {
    const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage } }); g.setCpu(false); ground(g);
    g.opt('settings').hazards = hz; const m = g.platforms()[0], a = p(g, 0), b = p(g, 1);
    Object.assign(a, { x: m.x + m.w / 2, vx: 0 }); Object.assign(b, { x: m.x + 40, vx: 0 }); steps(g, 5); g.opt('matchFrames = 1600');
    let air = false, n = 0, prev = a.hp, rendered = true;
    for (let i = 0; i < 200; i++) { g.update(); if (a.hp > prev + 1e-9) n++; prev = a.hp; if (!a.onGround) air = true; if (i === 80 && tryVal(() => { g.render(); return 1; }) !== 1) rendered = false; }
    return { aHp: +a.hp.toFixed(6), n, air, by: a.lastHitBy, bHp: b.hp, rendered };
  });
  const H = hit(true), O = hit(false), BF = hit(true, 'battlefield');
  check('M2-STG-06b: STAGES.craneyard.ball = { pivot 220, len 190, amp 1, every 1800, dur 240, r 28, dmg 18, bkb 60, angle 45, kbg 100 }; wreckingBall(mf) is null before matchFrames % 1800 = 1560 and from 1800, else on the pendulum (centre x + 190 sin th, top - 220 + 190 cos th, th = -dir cos(PI t / 240), dir +1 on even swings, -1 on odd) and null with hazards off; with hazards on an idle P1 at the stage centre is hit exactly once for 18 % in matchFrames 1600-1800, launched (leaves the ground), lastHitBy -1, P2 at the edge untouched, render() runs with the ball out; hazards off or on battlefield: no damage',
    !!W && !W.missing && W.B === JSON.stringify({ pivot: 220, len: 190, amp: 1, every: 1800, dur: 240, r: 28, dmg: 18, bkb: 60, angle: 45, kbg: 100 }) && W.pure === '111111111'
      && !!H && H.n === 1 && H.aHp === 18 && H.air && H.by === -1 && H.bHp === 0 && H.rendered && !!O && O.aHp === 0 && O.n === 0 && !!BF && BF.aHp === 0, JSON.stringify({ W, H, O, BF }));
}

// ---------- 306. ROADMAP M2-ENG-03g: a 'stop' projectile rides the moving platform it rests on (seam finding of spec run 54f7f28; spec run 0520478) ----------
// Measured at 0520478: on Crane Yard a 'stop' projectile resting on the girder stays where it landed while the girder slides away (it then falls
// to the main stage), and on a rising platform it falls through (projGround's "above" test fails once the platform has moved up past it).
// Spec: stepPlatforms moves every projectile with ground 'stop', vx 0, whose bottom (y + r) is within 1e-6 of the platform's top before the move
// and that overlaps its old x-span, by the same dx / dy as the platform.
{
  const ride = motion => tryVal(() => {
    const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage: 'craneyard' } }); g.setCpu(false);
    const pl = g.platforms(), m = pl[0], G = pl[1]; if (!G) return { plats: pl.length }; if (motion) G.motion = motion;
    Object.assign(p(g, 0), { x: m.x + 40 }); Object.assign(p(g, 1), { x: m.x + m.w - 40 }); g.update();
    const q = g.opt('spawnProjectile')(p(g, 1), { x: G.x + G.w / 2, y: G.y - 60, vx: 0, vy: 0, g: 0.5, life: 3000, r: 5, ground: 'stop' });
    steps(g, 25); const off = q.x - G.x; let dy = 0, dx = 0, gone = -1;
    for (let i = 0; i < 900; i++) { g.update(); if (gone < 0 && !g.opt('projectiles').includes(q)) gone = i; dy = Math.max(dy, Math.abs(q.y + q.r - G.y)); dx = Math.max(dx, Math.abs(q.x - G.x - off)); }
    return { off: +off.toFixed(3), dy: +dy.toFixed(6), dx: +dx.toFixed(6), gone };
  });
  const Hz = ride(null), Vt = ride({ ax: 0, ay: 60, period: 600 });
  check('M2-ENG-03g: a "stop" projectile (g 0.5) resting on Crane Yard\'s sliding girder keeps its offset on it (|dx| < 1e-6) and its bottom on the girder top (< 1e-6) for 900 updates; with the girder given motion { ax 0, ay 60, period 600 } it rides up and down the same way and never falls through',
    !!Hz && Hz.gone < 0 && Hz.dx < 1e-6 && Hz.dy < 1e-6 && !!Vt && Vt.gone < 0 && Vt.dx < 1e-6 && Vt.dy < 1e-6, JSON.stringify({ Hz, Vt }));
}

// ---------- 307. ROADMAP M2-STG-05c: Arena Shift's four forms as soft-platform sets, switched by arenaForm (spec run 9fabc84; Harper's draft proposals/done/M2-STG-05c.md, rewritten) ----------
// Measured at 9fabc84: arenaForm(matchFrames) exists (item 88) but the platform list never changes: at matchFrames 3600 (fire) Arena Shift still has
// its 2 base platforms and nothing else. Melee: Pokemon Stadium's base platforms vanish during a transformation and each form brings its own
// structures (fire: a tree and stepped platforms; grass: a tree and a windmill roof; rock: a rock tower and a slanted rock; water: a windmill and a
// waterfall platform). Walls and slopes wait for M2-STG-08 (part d), so every form is soft platforms only, at estimated places (GDD deviations).
// Spec: a plats entry may carry form: 'base' | 'fire' | 'grass' | 'rock' | 'water'; getPlatforms keeps entries without form or with the current
// form (arenaForm(matchFrames) on a stage with a cycle, 'base' elsewhere) and records it in stageForm; stepPlatforms rebuilds platforms when
// arenaForm(matchFrames) differs from stageForm; the ground check then drops anyone whose platform is gone.
{
  const FORMS = { base: [[172.27, 108.45, 157.8], [593.07, 108.45, 157.8]], fire: [[120, 170, 130], [640, 100, 180]], grass: [[110, 140, 170], [520, 90, 120], [660, 180, 120]], rock: [[100, 210, 120], [680, 120, 150]], water: [[130, 110, 140], [630, 150, 170]] };
  const R = tryVal(() => {
    const D = boot(1280, 720, { noStart: true }).opt('STAGES').arena; if (!D) return { missing: true };
    const plats = JSON.stringify(D.plats);
    const geoAt = (stage, mf) => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage } }); g.setCpu(false);
      const m0 = g.platforms()[0]; p(g, 0).x = m0.x + 30; p(g, 1).x = m0.x + m0.w - 30; g.opt('matchFrames = ' + (mf - 1)); g.update();
      const pl = g.platforms(), m = pl[0]; return JSON.stringify(pl.slice(1).map(q => [+(q.x - m.x).toFixed(3), +(m.y - q.y).toFixed(3), q.w, !!q.soft])) + (g.opt('stageForm') || ''); };
    const want = f => JSON.stringify(FORMS[f].map(a => a.concat([true]))) + f;
    const geo = { b0: geoAt('arena', 1), fire: geoAt('arena', 3600), b2: geoAt('arena', 5400), grass: geoAt('arena', 9000), rock: geoAt('arena', 14400), water: geoAt('arena', 19800) };
    const ok = { b0: geo.b0 === want('base'), fire: geo.fire === want('fire'), b2: geo.b2 === want('base'), grass: geo.grass === want('grass'), rock: geo.rock === want('rock'), water: geo.water === want('water') };
    const bfA = geoAt('battlefield', 1), bfB = geoAt('battlefield', 3600);
    // a player standing on a platform when its form ends falls (airborne on the change update or the next, then drops > 60)
    const fall = (k, mfChange, onForm) => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage: 'arena' } }); g.setCpu(false);
      const m0 = g.platforms()[0]; p(g, 1).x = m0.x + m0.w - 30; g.opt('matchFrames = ' + (mfChange - 40)); g.update();
      const pl = g.platforms(), m = pl[0], T = pl[1 + k], a = p(g, 0); if (!T) return { plats: pl.length, onForm };
      Object.assign(a, { x: T.x + T.w / 2, y: T.y - 60, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: false, action: null }); steps(g, 20);
      const onBefore = a.onGround && Math.abs(a.y + 40 - T.y) < 1e-6, y0 = a.y; let mf = g.opt('matchFrames'), air = -1;
      while (mf < mfChange + 30) { g.update(); mf = g.opt('matchFrames'); if (air < 0 && mf >= mfChange && !a.onGround) air = mf - mfChange; }
      return { onBefore, air, drop: +(a.y - y0).toFixed(1) }; };
    const F = { baseToFire: fall(0, 3600), fireToBase: fall(0, 5400) };
    // 2400 random updates vs a CPU across two changes stay finite
    const f = boot(); f.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'zip', level: 3, stage: 'arena' } }); f.setCpu(true); f.opt('matchFrames = 3400');
    let sane = true; seed = 9701; const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL'];
    for (let i = 0; i < 2400; i++) { if (i % 3 === 0) for (const k of K) f.keys[k] = Math.random() < 0.18; f.update(); if (f.state() === 'gameOver') break; if (!f.players.every(q => Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.hp))) sane = false; }
    return { plats, geo, ok, bf: bfA === bfB, F, sane };
  });
  const WANT = JSON.stringify([].concat(...Object.keys(FORMS).map(f => FORMS[f].map(a => ({ dx: a[0], dy: a[1], w: a[2], form: f })))));
  check('M2-STG-05c: STAGES.arena.plats = the 2 base platforms with form "base", then fire { 120, 170, 130 } { 640, 100, 180 }, grass { 110, 140, 170 } { 520, 90, 120 } { 660, 180, 120 }, rock { 100, 210, 120 } { 680, 120, 150 }, water { 130, 110, 140 } { 630, 150, 170 } (dx, dy, w); the built platforms (after the main stage) are exactly the current form\'s at matchFrames 1 / 3600 / 5400 / 9000 / 14400 / 19800 (base, fire, base, grass, rock, water) and stageForm names it; battlefield is the same at 1 and 3600; P1 standing on the left base platform at 3600, or the left fire platform at 5400, is airborne within 1 update of the change and falls > 50; 2400 random updates vs a CPU across two changes stay finite',
    !!R && !R.missing && R.plats === WANT && Object.values(R.ok).every(Boolean) && R.bf
      && ['baseToFire', 'fireToBase'].every(k => R.F[k].onBefore && R.F[k].air >= 0 && R.F[k].air <= 1 && R.F[k].drop > 50) && R.sane, JSON.stringify(R));
}

// ---------- 308. ROADMAP M4-DET-02a: screen shake is presentation: the sim emits 'shake' events instead of writing shake (spec run 9fabc84) ----------
// Measured at 9fabc84 (seam note of spec run 0520478): applyHit (2 places), onLand's knockdown (2), koEffects and simStep's Arena Shift tremor
// write the presentation variable `shake` from inside the sim, so with presentation off (PRESENT.on = false) a hit still shakes the screen.
// Spec: those 6 writes become emit('shake', n); presentEvents applies shake = Math.max(shake, n). With presentation on, the shake after the
// update of a hit is then n (today n - 1: simStep counts shake down after the hit, before presentation).
{
  const R = tryVal(() => {
    const run = (on, kind) => { const g = boot(); g.setCpu(false); ground(g); g.opt('PRESENT').on = on; g.opt('shake = 0');
      const a = p(g, 0), b = p(g, 1); a.facing = 1; b.x = a.x + 45; let mx = 0, hp = 0;
      if (kind === 'shield') { b.shielding = true; b.input.shield = true; }
      if (kind === 'ko') { b.hp = 400; }
      g.startAttack(a, 'fsmash');
      for (let i = 0; i < 40; i++) { if (kind === 'shield') { b.shielding = true; b.shieldHP = 60; } g.update(); mx = Math.max(mx, g.opt('shake')); if (!hp && b.hp > 0 && kind === 'hit') hp = b.hp; }
      return { mx, hp: +hp.toFixed(2) }; };
    const H1 = run(true, 'hit'), H0 = run(false, 'hit'), S0 = run(false, 'shield'), K0 = (() => { const g = boot(); g.setCpu(false); ground(g); g.opt('PRESENT').on = false; g.opt('shake = 0'); g.opt('koEffects')(p(g, 1)); g.update(); return g.opt('shake'); })();
    const K1 = (() => { const g = boot(); g.setCpu(false); ground(g); g.opt('shake = 0'); g.opt('koEffects')(p(g, 1)); g.update(); return g.opt('shake'); })();
    const T0 = (() => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage: 'arena' } }); g.setCpu(false); ground(g); g.opt('PRESENT').on = false; g.opt('matchFrames = 3440'); g.opt('shake = 0'); let mx = 0; for (let i = 0; i < 60; i++) { g.update(); mx = Math.max(mx, g.opt('shake')); } return mx; })();
    return { H1, H0, S0, K0, K1, T0, n: Math.min(8, 3 + Math.floor(H1.hp / 4)) };
  });
  check('M4-DET-02a: with PRESENT.on false nothing in the sim sets shake: an fsmash hit, an fsmash on a shield, a KO (koEffects) and Arena Shift\'s tremor leave shake 0; with presentation on, the fsmash hit shakes exactly min(8, 3 + floor(dmg / 4)) at its peak and koEffects gives 24 on its update',
    !!R && R.H0.mx === 0 && R.S0.mx === 0 && R.K0 === 0 && R.T0 === 0 && R.H1.hp > 0 && R.H1.mx === R.n && R.K1 === 24, JSON.stringify(R));
}

// ---------- 309. ROADMAP M4-DET-02b: the sim's ring / shock / KO-blast effects go through emit('fx') (spec run 9fabc84; after M4-DET-02a) ----------
// Measured at 9fabc84: the tech ring (applyASDI's wall-tech branch and onLand's 2 tech branches), shieldBreak's ring, onLand's stomp shock and
// koEffects' koblast are pushed straight into the presentation list `effects` from the sim, so they appear with presentation off.
// Spec: each effects.push({ kind: K, x: X, y: Y, t: 0, ...rest }) in those 6 places becomes emit('fx', K, X, Y, { ...rest }); presentEvents
// already builds the same object (kind, x, y, t 0, FX_KINDS[K] (none for these kinds), then rest).
{
  const R = tryVal(() => {
    const run = on => { const out = {};
      const g = boot(); g.setCpu(false); ground(g); g.opt('PRESENT').on = on; g.opt('effects = []');
      g.opt('shieldBreak')(p(g, 0)); g.update(); out.brk = g.effects().filter(e => e.kind === 'ring').map(e => [e.color, e.r, e.dur, e.t].join(' '));
      const h = boot(); h.setCpu(false); ground(h); h.opt('PRESENT').on = on; h.opt('effects = []');
      h.opt('koEffects')(p(h, 1)); h.update(); out.ko = h.effects().filter(e => e.kind === 'koblast').map(e => [e.color, e.dur, e.t].join(' '));
      const t = boot(); t.setCpu(false); ground(t); t.opt('PRESENT').on = on; t.opt('effects = []'); const a = p(t, 0), m = t.platforms()[0];
      Object.assign(a, { y: m.y - 40 - 12, vy: 6, kbVy: 0, onGround: false, hitstun: 30, tumble: true, techT: 10, action: null });
      let ring = 0; for (let i = 0; i < 6; i++) { t.update(); ring = Math.max(ring, t.effects().filter(e => e.kind === 'ring').length); }
      out.tech = ring; out.techAct = a.action ? a.action.type : null; return out; };
    return { on: run(true), off: run(false) };
  });
  check('M4-DET-02b: with PRESENT.on false shieldBreak, koEffects and a tech landing add nothing to effects; with presentation on they still add the ring (color #0ff, r 20, dur 18), the koblast (P2\'s colour #ff5a5a, dur 40) and the tech ring (t 0 or 1 after that update)',
    !!R && R.off.brk.length === 0 && R.off.ko.length === 0 && R.off.tech === 0 && /tech/.test(String(R.off.techAct))
      && R.on.brk.length === 1 && /^#0ff 20 18 [01]$/.test(R.on.brk[0]) && R.on.ko.length === 1 && /^#ff5a5a 40 [01]$/.test(R.on.ko[0]) && R.on.tech >= 1, JSON.stringify(R));
}

// ---------- 310. ROADMAP M4-DET-02c: the specials' ring / streak / shock / vstreak effects go through emit('fx') (spec run 9fabc84; after M4-DET-02b) ----------
// Measured at 9fabc84: simStep's B-move effect block pushes nspecial's ring, sspecial's streak, the grounded dspecial's shock and the aerial
// dspecial's vstreak straight into `effects`, so they appear with presentation off. Spec: the 4 effects.push calls become emit('fx', ...) as in
// item M4-DET-02b; the particles line above them already uses emit.
{
  const R = tryVal(() => {
    const run = (on, type, air) => { const g = boot(); g.setCpu(false); ground(g); g.opt('PRESENT').on = on; g.opt('effects = []'); const a = p(g, 0);
      if (air) { a.y -= 150; a.onGround = false; a.vy = 0; }
      g.startAttack(a, type); const kinds = new Set(); for (let i = 0; i < 40; i++) { g.update(); g.effects().forEach(e => kinds.add(e.kind)); } return [...kinds].sort().join(','); };
    const out = {}; for (const on of [true, false]) out[on ? 'on' : 'off'] = { n: run(on, 'nspecial'), s: run(on, 'sspecial'), d: run(on, 'dspecial'), da: run(on, 'dspecial', true) };
    return out;
  });
  check('M4-DET-02c: with PRESENT.on false nspecial, sspecial and dspecial (grounded and aerial) add nothing to effects; with presentation on nspecial still shows a ring, sspecial a streak, the grounded dspecial a shock and the aerial one a vstreak',
    !!R && Object.values(R.off).every(v => v === '') && /ring/.test(R.on.n) && /streak/.test(R.on.s) && /shock/.test(R.on.d) && /vstreak/.test(R.on.da), JSON.stringify(R));
}

// ---------- 311. ROADMAP M4-DET-02d: presentation ages its own particles / effects / shake (spec run 4022b72; after M4-DET-02c) ----------
// Measured at 4022b72: simStep's tail filters `particles` and `effects` and counts `shake` down, so with presentation off (PRESENT.on = false)
// a particle still moves, an effect still ages and the shake still runs down. Spec: those lines become emit('age') at the same place; presentEvents,
// after `if (!PRESENT.on) return;`, ages the three lists once when the batch holds an 'age' event, before it handles the batch's other events.
// Pause, countdown and the skipped KO slow-motion updates emit no 'age' (simStep returns before the tail), as today.
{
  const R = tryVal(() => {
    const run = (on, pre) => { const g = boot(); g.setCpu(false); ground(g); g.opt('PRESENT').on = on;
      g.opt('effects = [{ kind: "ring", x: 0, y: 0, t: 0, dur: 50, color: "#fff", r: 10 }]'); g.opt('particles = [{ x: 0, y: 0, vx: 1, vy: 0, life: 50, color: "#fff" }]'); g.opt('shake = 9');
      if (pre) g.opt(pre); const n = /slowmo/.test(pre || '') ? 10 : 5; steps(g, n);
      const e = g.effects()[0], pt = g.opt('particles')[0]; return [e ? e.t : null, pt ? pt.x : null, g.opt('shake')].join(' '); };
    const src = String(tryVal(() => boot().opt('simStep')) || '');
    return { on: run(true), off: run(false), paused: run(true, 'matchState = "paused"'), slow: run(true, 'slowmo = 40'), simStepClean: !/particles\s*=|effects\s*=|shake\s*--/.test(src) };
  });
  check('M4-DET-02d: with PRESENT.on false an effect keeps t 0, a particle keeps x 0 and shake stays 9 over 5 updates; with presentation on they age by 5 (t 5, x 5, shake 4); paused nothing ages; 10 KO slow-motion updates age them 5 times; simStep no longer assigns particles / effects or counts shake down',
    !!R && R.off === '0 0 9' && R.on === '5 5 4' && R.paused === '0 0 9' && R.slow === '5 5 4' && R.simStepClean, JSON.stringify(R));
}

// ---------- 312. ROADMAP M4-DET-02e: full-screen flashes (KO flash, impact frame) are presentation (spec run 4022b72; after M4-DET-02d) ----------
// Measured at 4022b72: koEffects writes screenFlash / lastFlashF and applyHit writes impactT / lastFlashF from inside the sim, and simStep counts
// both down; with presentation off a KO still flashes. Spec: emit('flash', 'screen' | 'impact'); presentEvents applies flashMode() and the
// 20-update reduced-flash rule; the countdown moves into item 311's aging.
{
  const R = tryVal(() => {
    const run = (on, fl) => { const out = {};
      const g = boot(); g.setCpu(false); ground(g); g.opt('PRESENT').on = on; g.settings.flashes = fl; g.opt('screenFlash = 0'); g.opt('lastFlashF = -999');
      g.opt('koEffects')(p(g, 1)); g.update(); out.sf1 = g.opt('screenFlash'); g.update(); out.sf2 = g.opt('screenFlash'); out.lf = g.opt('lastFlashF') === -999 ? 'none' : 'set';
      const h = boot(); h.setCpu(false); ground(h); h.opt('PRESENT').on = on; h.settings.flashes = fl; h.opt('impactT = 0'); h.opt('lastFlashF = -999');
      const a = p(h, 0), b = p(h, 1); a.facing = 1; b.x = a.x + 45; b.hp = 150; h.startAttack(a, 'fsmash'); let imp = 0, kb = 0;
      for (let i = 0; i < 40; i++) { h.update(); imp = Math.max(imp, h.opt('impactT')); kb = Math.max(kb, Math.hypot(b.kbVx || 0, b.kbVy || 0)); }
      out.imp = imp; out.hit = b.hp > 150; return out; };
    const src = ['simStep', 'koEffects', 'applyHit'].map(f => String(tryVal(() => boot().opt(f)) || '')).join('\n');
    return { on: run(true, 'normal'), off: run(false, 'normal'), flOff: run(true, 'off'), clean: !/screenFlash\s*(=[^=]|--)|impactT\s*(=[^=]|--)|lastFlashF\s*=[^=]/.test(src) };
  });
  check('M4-DET-02e: with PRESENT.on false a KO leaves screenFlash 0 and lastFlashF unset and a strong fsmash hit (P2 at 150 %) leaves impactT 0; with presentation on screenFlash is 12 after the KO update and 11 after the next, and the hit gives impactT 2; flashes "off" gives no flash; simStep, koEffects and applyHit no longer write screenFlash, impactT or lastFlashF',
    !!R && R.off.sf1 === 0 && R.off.sf2 === 0 && R.off.lf === 'none' && R.off.imp === 0 && R.off.hit
      && R.on.sf1 === 12 && R.on.sf2 === 11 && R.on.lf === 'set' && R.on.imp === 2 && R.flOff.sf1 === 0 && R.flOff.imp === 0 && R.clean, JSON.stringify(R));
}

// ---------- 313. ROADMAP M2-ITM-00a: items as sim entities: spawn schedule, fall and land (spec run 4022b72) ----------
// Measured at 4022b72: no items exist (ROADMAP M2-ITM-00). Spec (exact names): ITEM_FREQ { off 0, verylow 2400, low 1500, medium 900, high 600,
// veryhigh 300 } updates between spawns (estimate, GDD deviations), settings.items (absent = off), ITEM_TYPES.capsule { r 9, dmg 6, bkb 20, kbg 60 },
// ITEM_MAX 4, ITEM_GRAV 0.35, ITEM_FALL 7, `items`, `itemRng` (mulberry32(3), reset by restartMatch), spawnItem(type, x, y), stepItems() after
// stepProjectiles(). A spawn happens when matchFrames % ITEM_FREQ[settings.items] === 0, 150 above a platform drawn from itemRng.
{
  const R = tryVal(() => {
    const mk = (items, stage = 'battlefield') => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage, items } }); g.setCpu(false); return g; };
    const g0 = boot(); const data = { freq: JSON.stringify(g0.opt('ITEM_FREQ')), cap: JSON.stringify(g0.opt('ITEM_TYPES') && g0.opt('ITEM_TYPES').capsule), consts: [g0.opt('ITEM_MAX'), g0.opt('ITEM_GRAV'), g0.opt('ITEM_FALL')].join(' '),
      san: [g0.opt('sanitizeSettings')({ items: 'high' }).items, g0.opt('sanitizeSettings')({ items: 'bogus' }).items, g0.opt('sanitizeSettings')({}).items].join(' ') };
    const off = mk(undefined); steps(off, 3000); const offN = off.opt('items').length;
    const v = mk('veryhigh'); steps(v, 299); const n299 = v.opt('items').length; v.update(); const n300 = v.opt('items').length; const first = Object.assign({}, v.opt('items')[0]);
    steps(v, 200); const it = v.opt('items')[0], r = 9, pl = v.platforms();
    const landed = !!it && it.state === 'ground' && it.vy === 0 && pl.some(s => Math.abs(it.y + r - s.y) < 0.01 && it.x > s.x && it.x < s.x + s.w);
    let capN = 0; for (let i = 0; i < 2500; i++) { v.update(); capN = Math.max(capN, v.opt('items').length); }
    const a = mk('high'), b = mk('high'); steps(a, 1300); steps(b, 1300); const same = JSON.stringify(a.opt('items')) === JSON.stringify(b.opt('items')) && a.opt('items').length === 2;
    a.opt('restartMatch')(); const afterRestart = a.opt('items').length;
    let sane = true; const f = mk('veryhigh', 'arena'); f.setCpu(true); seed = 9811; const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL'];
    for (let i = 0; i < 3000; i++) { if (i % 3 === 0) for (const k of K) f.keys[k] = Math.random() < 0.18; f.update(); if (i % 50 === 0) f.render(); if (f.state() === 'gameOver') break;
      if (!f.players.every(q => Number.isFinite(q.x) && Number.isFinite(q.y)) || !f.opt('items').every(o => Number.isFinite(o.x) && Number.isFinite(o.y))) sane = false; }
    return { data, offN, n299, n300, first: [first.type, first.state, first.holder, first.timer].join(' '), landed, capN, same, afterRestart, sane };
  });
  check('M2-ITM-00a: ITEM_FREQ = { off 0, verylow 2400, low 1500, medium 900, high 600, veryhigh 300 }, ITEM_TYPES.capsule = { r 9, dmg 6, bkb 20, kbg 60 }, ITEM_MAX 4, ITEM_GRAV 0.35, ITEM_FALL 7; sanitizeSettings keeps items "high" and drops "bogus" / absent; items off: none in 3000 updates; veryhigh: the first capsule appears on update 300 (free, timer 0 or 1), lands on a platform top within 200 updates, never more than 4 out (and 4 are reached); two matches give the same items; restartMatch empties them; a 3000-update CPU fuzz on Arena Shift at veryhigh (rendered) stays finite',
    !!R && R.data.freq === '{"off":0,"verylow":2400,"low":1500,"medium":900,"high":600,"veryhigh":300}' && R.data.cap === '{"r":9,"dmg":6,"bkb":20,"kbg":60}' && R.data.consts === '4 0.35 7'
      && R.data.san === 'high  ' && R.offN === 0 && R.n299 === 0 && R.n300 === 1 && /^capsule (air|ground) -1 [01]$/.test(R.first) && R.landed && R.capN === 4 && R.same && R.afterRestart === 0 && R.sane, JSON.stringify(R));
}

// ---------- 314. ROADMAP M2-STG-08a: a soft platform can slope (spec run 4022b72) ----------
// Measured at 4022b72: platforms are flat (ROADMAP M2-STG-08: "walking up a 20 degree slope gains height"). Spec: a STAGES plats entry may carry
// `slope` (surface y change per unit x, screen coordinates: negative rises to the right); getPlatforms copies it; simStep's ground check uses the
// surface height under the player (left end = plat.y) and keeps a grounded player on a slope going down (SLOPE_SNAP 8); render draws it slanted.
// The test stage: Last Stand's main stage plus one platform { dx 100, dy 40, w 400, slope -0.364 } (tan 20 degrees).
{
  const R = tryVal(() => {
    const mk = () => { const g = boot(1280, 720, { noStart: true }); const S = g.opt('STAGES');
      S.slopetest = { name: 'T', blast: S.fd.blast, main: { w: 900, ledges: [true, true] }, spawns: S.fd.spawns, plats: [{ dx: 100, dy: 40, w: 400, slope: -0.364 }] };
      g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'slopetest' } }); g.setCpu(false); ground(g); return g; };
    const g = mk(), T = g.platforms()[1], a = p(g, 0), b = p(g, 1), m = g.platforms()[0];
    const top = x => T.y + Math.max(0, Math.min(T.w, x - T.x)) * -0.364;
    b.x = m.x + m.w - 30;
    Object.assign(a, { x: T.x + 60, y: top(T.x + 60) - 40 - 30, vx: 0, vy: 0, kbVx: 0, kbVy: 0, onGround: false, action: null }); steps(g, 25);
    const land = { on: a.onGround, err: +Math.abs(a.y + 40 - top(a.x)).toFixed(3), slope: T.slope };
    const x0 = a.x, y0 = a.y; let upAir = 0; g.keys.KeyD = true; for (let i = 0; i < 30; i++) { g.update(); if (!a.onGround) upAir++; } g.keys.KeyD = false;
    const up = { dx: +(a.x - x0).toFixed(1), dy: +(a.y - y0).toFixed(1), want: +((a.x - x0) * -0.364).toFixed(1), air: upAir };
    steps(g, 20); let downAir = 0, maxErr = 0; g.keys.KeyA = true; for (let i = 0; i < 40; i++) { g.update(); if (!a.onGround) downAir++; else maxErr = Math.max(maxErr, Math.abs(a.y + 40 - top(a.x))); if (a.x < T.x + 20) break; } g.keys.KeyA = false;
    const down = { air: downAir, err: +maxErr.toFixed(3) };
    steps(g, 20); g.keys.KeyW = true; let jumped = false; for (let i = 0; i < 10; i++) { g.update(); if (!a.onGround) jumped = true; } g.keys.KeyW = false;
    const rects = []; const h = boot(1280, 720, { noStart: true, rects }); const S2 = h.opt('STAGES'); S2.slopetest = { name: 'T', blast: S2.fd.blast, main: { w: 900, ledges: [true, true] }, spawns: S2.fd.spawns, plats: [{ dx: 100, dy: 40, w: 400, slope: -0.364 }] };
    h.startMatch({ countdown: 0, settings: { stage: 'slopetest' } }); h.setCpu(false); const T2 = h.platforms()[1]; rects.length = 0; h.render();
    const flatRect = rects.some(r => Math.abs(r[0] - T2.x) < 0.01 && Math.abs(r[1] - T2.y) < 0.01 && Math.abs(r[2] - T2.w) < 0.01);
    return { land, up, down, jumped, flatRect };
  });
  check('M2-STG-08a: a platform { dx 100, dy 40, w 400, slope -0.364 } (20 degrees) keeps slope in getPlatforms; P1 dropped on it lands on the surface (error < 0.01); walking right 30 updates stays grounded and gains height dy = dx x -0.364 (+-1.5, at least 20); walking back down stays grounded every update within 0.5 of the surface; a jump still leaves it; render draws no flat fillRect for it',
    !!R && R.land.on && R.land.err < 0.01 && R.land.slope === -0.364 && R.up.air === 0 && R.up.dy <= -20 && Math.abs(R.up.dy - R.up.want) <= 1.5 && R.down.air === 0 && R.down.err < 0.5 && R.jumped && !R.flatRect, JSON.stringify(R));
}

// ---------- 315. ROADMAP M4-DET-02f: HUD roll-up, HUD shake and blood are presentation (spec run 4022b72; after M4-DET-02e) ----------
// Measured at 4022b72: simStep rolls hpShown, counts hudShake down and steps the blood; applyHit and the pummel write hudShake. Spec: emit('hud')
// where the roll-up line is, emit('hudshake', id, n) for the 2 writes, updateBlood() and the hudShake countdown move into item 311's aging.
// Guard (the M4-DET-02 done-when "a fuzz with presentation disabled gives the same state as with it enabled") holds already and must keep holding.
{
  const R = tryVal(() => {
    const run = on => { const g = boot(); g.setCpu(false); ground(g); g.opt('PRESENT').on = on; g.opt('blood = [{ x: 600, y: 100, vx: 0, vy: 0, r: 2, c: "#800" }]');
      const a = p(g, 0), b = p(g, 1); a.facing = 1; b.x = a.x + 45; b.hudShake = 0; delete b.hpShown; g.startAttack(a, 'fsmash'); let hs = 0, shown = 0, hit = -1;
      for (let i = 0; i < 40; i++) { g.update(); hs = Math.max(hs, b.hudShake || 0); shown = Math.max(shown, b.hpShown || 0); if (hit < 0 && b.hp > 0) hit = i; }
      const bl = g.blood(); return { hs, shown: +shown.toFixed(2), hp: +b.hp.toFixed(2), bloodMoved: !(bl.length >= 1 && bl[0].y === 100 && bl[0].x === 600) }; };
    const hash = on => { seed = 777; const g = boot(); g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'zip', level: 3 } }); g.setCpu(true); g.opt('PRESENT').on = on; g.opt('cpuRng = [mulberry32(5), mulberry32(6)]');
      const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL']; for (let i = 0; i < 3000; i++) { if (i % 3 === 0) for (const k of K) g.keys[k] = Math.random() < 0.18; g.update(); }
      return g.players.map(q => [q.x, q.y, q.vx, q.vy, q.hp, q.stocks, q.action && q.action.type, q.attackType].join(',')).join('|'); };
    const src = ['simStep', 'applyHit', 'stepAction'].map(f => String(tryVal(() => boot().opt(f)) || '')).join('\n');
    return { on: run(true), off: run(false), same: hash(true) === hash(false), clean: !/hudShake\s*(=[^=]|--)|hpShown\s*=|updateBlood\(/.test(src) };
  });
  check('M4-DET-02f: with PRESENT.on false an fsmash hit leaves the victim\'s hudShake 0 and hpShown unset and a blood drop does not move; with presentation on hudShake reaches 10, hpShown rolls up to the new percent and the drop falls; simStep / applyHit / stepAction no longer write hudShake or hpShown or call updateBlood; a 3000-update CPU fuzz ends in the same state with presentation on and off',
    !!R && R.off.hs === 0 && R.off.shown === 0 && !R.off.bloodMoved && R.on.hs === 10 && R.on.shown === R.on.hp && R.on.hp > 0 && R.on.bloodMoved && R.clean && R.same, JSON.stringify(R));
}

// ---------- 316. ROADMAP M2-ITM-00b: pick up a ground item with A; the item follows its holder; a KO loses it (spec run 4022b72; after M2-ITM-00a) ----------
// Spec (exact names): ITEM_PICK_R 36; heldItem(p) = the item with holder p.id, else null. A grounded, free player (not attacking, no pending
// attack, not shielding, no jumpsquat) pressing A with a free ground item within 36 (x) and 30 (y) of its feet takes it (holder = id, state
// 'held', timer 0) instead of attacking; a held item sits at (x + facing x 14, y - 4); a KO removes the item it holds. Real keys (opts.realKeys).
{
  const R = tryVal(() => {
    const g = boot(1280, 720, { realKeys: true }); g.setCpu(false); ground(g); const a = p(g, 0); a.facing = 1;
    const spawn = g.opt('spawnItem'); const it = spawn('capsule', a.x + 20, a.y + 40 - 9); it.state = 'ground'; it.timer = 50;
    g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; const took = { holder: it.holder, state: it.state, timer: it.timer, atk: a.attackType || null, pending: !!a.pending };
    const held = g.opt('heldItem')(a) === it; steps(g, 3); const pos = [+(it.x - (a.x + a.facing * 14)).toFixed(2), +(it.y - (a.y - 4)).toFixed(2)].join(' ');
    const far = boot(1280, 720, { realKeys: true }); far.setCpu(false); ground(far); const c = p(far, 0); const it2 = far.opt('spawnItem')('capsule', c.x + 60, c.y + 40 - 9); it2.state = 'ground';
    far.keys.KeyJ = true; far.update(); far.keys.KeyJ = false; const farRes = { holder: it2.holder, atk: !!(c.attackType || c.pending) };
    const k = boot(1280, 720, { realKeys: true }); k.setCpu(false); ground(k); const d = p(k, 0); const it3 = k.opt('spawnItem')('capsule', d.x, d.y + 31); it3.state = 'ground'; k.keys.KeyJ = true; k.update(); k.keys.KeyJ = false;
    const hadIt = it3.holder === 0; d.x = -5000; k.update(); const lost = !k.opt('items').includes(it3);
    return { took, held, pos, far: farRes, hadIt, lost };
  });
  check('M2-ITM-00b: A next to a ground capsule (20 in front) picks it up on that update (holder 0, state held, timer 0) with no attack started; heldItem(P1) returns it; it then sits at (x + facing x 14, y - 4); a capsule 60 away is not taken (A attacks); a KO removes the held capsule from items',
    !!R && R.took.holder === 0 && R.took.state === 'held' && R.took.timer === 0 && R.took.atk === null && !R.took.pending && R.held && R.pos === '0 0' && R.far.holder === -1 && R.far.atk && R.hadIt && R.lost, JSON.stringify(R));
}

// ---------- 317. ROADMAP M2-ITM-00c: throw the held item with A (4 directions, smash = hard); it flies as a projectile and lands back as an item (spec run 4022b72; after M2-ITM-00b) ----------
// Spec (exact names): ITEM_THROW = { fwd: [[5, -2], [10, -1.5]], up: [[0, -8], [0, -13]], down: [[0, 6], [0, 10]] } ([vx, vy] soft, hard;
// vx x facing; estimate, GDD deviations); throwItem(p, inp): back = turn and throw forward; the item leaves `items` and becomes
// spawnProjectile(p, { x, y, vx, vy, g ITEM_GRAV, life 600, r, dmg, bkb, kbg from ITEM_TYPES, angle 361, ground 'stop' }) with q.item = type;
// projGround marks a stopped projectile q.rest = true and stepItems turns a resting item projectile back into a ground item that same update.
{
  const R = tryVal(() => {
    const setup = () => { const g = boot(1280, 720, { realKeys: true }); g.setCpu(false); ground(g); const a = p(g, 0), b = p(g, 1); a.facing = 1; b.x = a.x + 400;
      const it = g.opt('spawnItem')('capsule', a.x + 10, a.y + 31); it.holder = 0; it.state = 'held'; g.update(); return { g, a, b, it }; };
    const vel = (inp) => { const { g, a } = setup(); g.opt('throwItem')(a, Object.assign({ up: false, down: false, move: 0, smashFlick: false }, inp)); const q = g.opt('projectiles').slice(-1)[0];
      return q ? [q.vx, q.vy, q.item, q.ground, q.dmg, q.owner, g.opt('items').length, a.facing].join(' ') : 'none'; };
    const V = { fs: vel({}), fh: vel({ smashFlick: true }), us: vel({ up: true }), uh: vel({ up: true, smashFlick: true }), ds: vel({ down: true }), back: vel({ move: -1 }) };
    const h = setup(); h.b.x = h.a.x + 90; h.g.keys.KeyJ = true; h.g.update(); h.g.keys.KeyJ = false; const thrown = h.g.opt('projectiles').some(q => q.item === 'capsule') && !h.g.opt('items').length;
    let hpHit = 0; for (let i = 0; i < 40; i++) { h.g.update(); hpHit = Math.max(hpHit, h.b.hp); }
    const l = setup(); l.b.x = l.a.x - 400; l.g.opt('throwItem')(l.a, { up: false, down: false, move: 0, smashFlick: false }); let back = -1, rest = null;
    for (let i = 0; i < 120 && back < 0; i++) { l.g.update(); const its = l.g.opt('items'); if (its.length) { back = i; rest = its[0]; } }
    const pl = l.g.platforms(), resting = !!rest && rest.state === 'ground' && rest.holder === -1 && pl.some(s => Math.abs(rest.y + 9 - s.y) < 0.01) && !l.g.opt('projectiles').some(q => q.item);
    return { V, thrown, hpHit: +hpHit.toFixed(2), back, resting };
  });
  const ok = R && R.V;
  check('M2-ITM-00c: throwItem gives forward soft (5, -2) / hard (10, -1.5), up (0, -8) / (0, -13), down (0, 6), a back throw turns P1 and throws forward; the projectile carries item "capsule", ground "stop", dmg 6, owner 0 and the item leaves items; A while holding throws (no attack); a soft throw at P2 90 away hits for about 6; a missed throw lands and is a ground capsule again with no item projectile left',
    !!ok && R.V.fs === '5 -2 capsule stop 6 0 0 1' && R.V.fh === '10 -1.5 capsule stop 6 0 0 1' && R.V.us === '0 -8 capsule stop 6 0 0 1' && R.V.uh === '0 -13 capsule stop 6 0 0 1' && R.V.ds === '0 6 capsule stop 6 0 0 1' && R.V.back === '-5 -2 capsule stop 6 0 0 -1'
      && R.thrown && R.hpHit >= 5 && R.hpHit <= 7.5 && R.back >= 0 && R.resting, JSON.stringify(R));
}

// ---------- 318. ROADMAP M2-ITM-00d: catch a thrown item with A (spec run 4022b72; after M2-ITM-00c) ----------
// Spec (exact names): ITEM_CATCH_R 40. A free player (not attacking, no pending attack, holding nothing) pressing A while another player's item
// projectile is within 40 of (x, y - 10) catches it: the projectile is removed and the player holds a new item of that type; no damage.
{
  const R = tryVal(() => {
    const run = press => { const g = boot(1280, 720, { realKeys: true }); g.setCpu(false); ground(g); const a = p(g, 0), b = p(g, 1); a.facing = 1; b.x = a.x + 120; b.facing = -1;
      const q = g.opt('spawnProjectile')(b, { x: a.x + 30, y: a.y - 10, vx: -5, vy: 0, g: 0, life: 600, r: 9, dmg: 6, bkb: 20, kbg: 60, angle: 361, ground: 'stop' }); q.item = 'capsule';
      if (press) g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false; steps(g, 10);
      const held = tryVal(() => g.opt('heldItem')(a)); return { hp: +a.hp.toFixed(2), held: held ? held.type : null, proj: g.opt('projectiles').filter(o => o.item).length }; };
    return { press: run(true), none: run(false) };
  });
  check('M2-ITM-00d: P2\'s capsule projectile 30 in front of P1: pressing A on that update catches it (P1 holds a capsule, 0 damage, no item projectile left); without the press it hits P1 (about 6 %)',
    !!R && R.press.held === 'capsule' && R.press.hp === 0 && R.press.proj === 0 && R.none.held === null && R.none.hp >= 5, JSON.stringify(R));
}

// ---------- 319. ROADMAP M2-ITM-00e: a free item despawns after 20 s and blinks for its last 3 s (spec run 4022b72; after M2-ITM-00a) ----------
// Spec (exact names): ITEM_LIFE 1200, ITEM_BLINK 180: stepItems drops a free item whose timer reaches ITEM_LIFE; render skips a free item on
// alternate 4-update blocks once timer > ITEM_LIFE - ITEM_BLINK. A held item keeps its timer at 0 and never despawns.
{
  const R = tryVal(() => {
    const g = boot(); g.setCpu(false); ground(g); const a = p(g, 0); const m = g.platforms()[0];
    const it = g.opt('spawnItem')('capsule', m.x + 40, m.y - 9); steps(g, 1150); const at1150 = g.opt('items').includes(it);
    steps(g, 60); const at1210 = g.opt('items').includes(it);
    const held = g.opt('spawnItem')('capsule', a.x, a.y); held.holder = 0; held.state = 'held'; steps(g, 1300); const heldKept = g.opt('items').includes(held) && held.timer === 0;
    return { consts: [g.opt('ITEM_LIFE'), g.opt('ITEM_BLINK')].join(' '), at1150, at1210, heldKept, blinkSrc: /ITEM_BLINK/.test(String(g.opt('render'))) };
  });
  check('M2-ITM-00e: ITEM_LIFE 1200, ITEM_BLINK 180; a free capsule is still out after 1150 updates and gone by 1210; a held capsule stays (timer 0) through 1300 updates; render reads ITEM_BLINK',
    !!R && R.consts === '1200 180' && R.at1150 && !R.at1210 && R.heldKept && R.blinkSrc, JSON.stringify(R));
}

// ---------- 320. ROADMAP M2-ITM-00f: an "Items" button on the title (spec run 4022b72; after M2-ITM-00a) ----------
// Spec: <button id="m-items"> after m-hazards in the Stage row; refreshMenu labels it "Items: Off / Very low / Low / Medium / High / Very high";
// its tap cycles settings.items through Object.keys(ITEM_FREQ) (absent counts as off); MENU_ITEMS.menu lists it after m-hazards; saved by bindTap.
{
  const R = tryVal(() => {
    const g = boot(1280, 720, { noStart: true }); const labels = [g.el('m-items').textContent]; const vals = [g.settings.items];
    for (let i = 0; i < 6; i++) { g.tapBtn('m-items'); labels.push(g.el('m-items').textContent); vals.push(g.settings.items); }
    const mi = g.opt('MENU_ITEMS').menu; return { labels, vals, order: mi.indexOf('m-items') === mi.indexOf('m-hazards') + 1, html: /<button id="m-hazards"><\/button><button id="m-items"><\/button>/.test(html) };
  });
  check('M2-ITM-00f: m-items reads "Items: Off" by default and taps cycle verylow, low, medium, high, veryhigh, off with labels Very low / Low / Medium / High / Very high / Off; MENU_ITEMS.menu has it right after m-hazards; the markup puts it after m-hazards',
    !!R && R.labels.join('|') === 'Items: Off|Items: Very low|Items: Low|Items: Medium|Items: High|Items: Very high|Items: Off' && R.vals.slice(1).join(' ') === 'verylow low medium high veryhigh off' && R.order && R.html, JSON.stringify(R));
}

// ---------- 321. ROADMAP M3-SAVE-01c: player profiles in sm.profiles (data layer) (spec run 4022b72) ----------
// Measured at 4022b72: SAVE_KEYS.profiles exists but nothing reads or writes it except export / import. Spec (exact names): PROFILE_MAX 10;
// sanitizeProfiles(raw) -> an array of at most 10 { name, fighter, bindings }: name trimmed, 1-8 characters of [A-Za-z0-9 ], upper-cased, unique
// (later duplicates dropped); fighter in FIGHTER_KEYS else 'stick'; bindings = sanitizeSettings({ bindings: raw.bindings }).bindings or {};
// `profiles` loaded from sm.profiles at start (corrupt -> []); writeProfiles() saves it; importSave reloads it.
{
  const store = {}; const prevLS = globalThis.localStorage;
  globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const R = tryVal(() => {
    const g0 = boot(); const S = g0.opt('sanitizeProfiles');
    const many = []; for (let i = 0; i < 14; i++) many.push({ name: 'p' + i });
    const cases = { bad: JSON.stringify(S('x')), one: JSON.stringify(S([{ name: ' ann ', fighter: 'zip', bindings: { '1p': { attack: ['KeyQ'] } } }])),
      junk: JSON.stringify(S([{ name: '' }, { name: 'toolongname' }, { name: 'a<b' }, null, { name: 'ok', fighter: 'nobody' }, { name: 'OK' }])), max: S(many).length };
    store['sm.profiles'] = JSON.stringify([{ name: 'ben', fighter: 'brick' }]); store['sm.save'] = '{bad json'; store['sm.settings'] = JSON.stringify({ stage: 'fd' });
    const g1 = boot(1280, 720, { noStart: true }); const loaded = JSON.stringify(g1.opt('profiles')), savedOk = !!g1.opt('saveData') && g1.settings.stage === 'fd';
    store['sm.profiles'] = '{bad'; store['sm.save'] = JSON.stringify({ played: { stick: 3 } });
    const g2 = boot(1280, 720, { noStart: true }); const corrupt = JSON.stringify(g2.opt('profiles')), saveKept = g2.opt('saveData').played.stick === 3 && g2.settings.stage === 'fd';
    g2.opt('profiles').push({ name: 'NEW', fighter: 'stick', bindings: {} }); g2.opt('writeProfiles')(); const written = store['sm.profiles'];
    const ok = g2.opt('importSave')(JSON.stringify({ app: 'stick-melee', settings: {}, save: null, profiles: [{ name: 'imp' }] })); const imported = JSON.stringify(g2.opt('profiles'));
    return { cases, loaded, savedOk, corrupt, saveKept, written, ok, imported, max: g0.opt('PROFILE_MAX') };
  });
  if (prevLS === undefined) delete globalThis.localStorage; else globalThis.localStorage = prevLS;
  check('M3-SAVE-01c: PROFILE_MAX 10; sanitizeProfiles("x") = []; " ann " zip with a 1p attack binding -> { name "ANN", fighter "zip", bindings { 1p { attack [KeyQ] } } }; empty, 9+ character and "<" names and null entries are dropped, an unknown fighter becomes stick, "OK" after "ok" is a duplicate; 14 entries -> 10; sm.profiles loads at start and a corrupt sm.save does not touch it (nor settings); a corrupt sm.profiles gives [] and keeps sm.save and settings; writeProfiles saves; importSave reloads profiles',
    !!R && R.max === 10 && R.cases.bad === '[]' && R.cases.one === '[{"name":"ANN","fighter":"zip","bindings":{"1p":{"attack":["KeyQ"]}}}]'
      && R.cases.junk === '[{"name":"OK","fighter":"stick","bindings":{}}]' && R.cases.max === 10 && R.loaded === '[{"name":"BEN","fighter":"brick","bindings":{}}]' && R.savedOk
      && R.corrupt === '[]' && R.saveKept && /"NEW"/.test(R.written || '') && R.ok === true && R.imported === '[{"name":"IMP","fighter":"stick","bindings":{}}]', JSON.stringify(R));
}

// ---------- 322. ROADMAP M2-MECH-03a: an aerial's landing hitbox (spec run 4022b72) ----------
// Measured at 4022b72: no move has a landing hit (ROADMAP M1-ATK-14 -> M2-MECH-03: "landing during the aerial triggers the hitbox once").
// Spec: attacks[type].landingHit = { dmg, bkb, kbg, angle, r } (data; no move has one yet, the test adds it to dair): an aerial landing with
// landing lag (onLand's lag branch, not the autocancel branch) queues one hit on every other player whose hurtbox touches a circle of radius r
// at (x, y + 30). Here P1's dair (active 7-9, autocancel 12) lands on its frame 10-11, with 26 landing lag, 45 beside P2 (the dair circle never reaches P2).
{
  const R = tryVal(() => {
    const run = withHit => { const g = boot(); g.setCpu(false); ground(g); const a = p(g, 0), b = p(g, 1), m = g.platforms()[0]; a.facing = 1;
      if (withHit) g.attacks.dair.landingHit = { dmg: 7, bkb: 40, kbg: 50, angle: 80, r: 50 };
      b.x = m.x + m.w / 2 + 45; Object.assign(a, { x: m.x + m.w / 2, y: m.y - 40 - 70, vx: 0, vy: 4, onGround: false, action: null, jumps: 0 });
      g.startAttack(a, 'dair'); let landF = -1, hits = 0, prev = b.hp, lag = null;
      for (let i = 0; i < 90; i++) { g.update(); if (landF < 0 && a.onGround) { landF = i; lag = a.action && a.action.type + ' ' + a.action.dur; } if (b.hp > prev + 0.01) hits++; prev = b.hp; }
      return { landF, lag, hp: +b.hp.toFixed(2), hits }; };
    return { with: run(true), without: run(false) };
  });
  check('M2-MECH-03a: with dair.landingHit { dmg 7, bkb 40, kbg 50, angle 80, r 50 }, P1 landing out of a dair (landing lag 26) 45 beside P2 hits P2 exactly once for about 7 %; without landingHit the same landing does not hit',
    !!R && R.with.lag === 'landing 26' && R.with.hits === 1 && R.with.hp >= 6 && R.with.hp <= 8 && R.without.hits === 0 && R.without.lag === 'landing 26', JSON.stringify(R));
}

// ---------- 323. ROADMAP M3-UI-08a: a live pad tester on the KEYS screen (spec run 4022b72) ----------
// Spec (exact names): padTestText() = one line per connected pad "Pad <n>: <actions> | stick <x> <y> | C <x> <y>" (2 decimals; actions = the
// activePadMap() action of every pressed button (attack / special / jump / grab), "shield" for buttons 6 / 7 past 0.3, else "b<index>"; "-" when
// none), or "No pad" when none is connected; <div class="desc" id="c-padtest"> under c-warn; pollPadButtons writes it while the KEYS screen is open.
{
  const R = tryVal(() => {
    const B = n => Array.from({ length: 17 }, (_, i) => ({ pressed: n.includes(i), value: n.includes(i) ? 1 : 0 }));
    const pad = { id: 'stub', connected: true, index: 0, mapping: 'standard', buttons: B([0, 2]), axes: [0.5, -0.25, 0, 0] }; pad.buttons[6] = { pressed: false, value: 0.8 };
    const g = boot(1280, 720, { noStart: true, navigator: { maxTouchPoints: 0, getGamepads: () => [pad] } });
    const txt = g.opt('padTestText')(); const none = boot(1280, 720, { noStart: true, navigator: { maxTouchPoints: 0, getGamepads: () => [] } }).opt('padTestText')();
    g.tapBtn('m-controls'); g.opt('pollPadButtons')(); const shown = g.el('c-padtest').textContent;
    return { txt, none, shown, html: /<div class="desc" id="c-warn"><\/div>\s*<div class="desc" id="c-padtest"><\/div>/.test(html) };
  });
  check('M3-UI-08a: with a stub pad pressing buttons 0 and 2, trigger 6 at 0.8 and the stick at (0.5, -0.25) in the Classic layout, padTestText() = "Pad 1: attack special shield | stick 0.50 -0.25 | C 0.00 0.00"; no pad = "No pad"; with the KEYS screen open pollPadButtons writes it to c-padtest; the markup puts c-padtest right under c-warn',
    !!R && R.txt === 'Pad 1: attack special shield | stick 0.50 -0.25 | C 0.00 0.00' && R.none === 'No pad' && R.shown === R.txt && R.html, JSON.stringify(R));
}

// ---------- 324. ROADMAP M2-STG-08b: surfaceY(s, x) for everything that lands (spec run 4022b72; after M2-STG-08a and M2-ITM-00a) ----------
// Spec (exact name): surfaceY(s, x) = s.y + clamp(x - s.x, 0, s.w) x (s.slope || 0); projGround, stepItems and the players' ground check use
// it instead of s.y / plat.y for a surface's top, so a 'stop' projectile and an item rest on a slope's surface.
{
  const R = tryVal(() => {
    const g = boot(1280, 720, { noStart: true }); const S = g.opt('STAGES');
    S.slopetest = { name: 'T', blast: S.fd.blast, main: { w: 900, ledges: [true, true] }, spawns: S.fd.spawns, plats: [{ dx: 100, dy: 40, w: 400, slope: -0.364 }] };
    g.startMatch({ countdown: 0, settings: { stage: 'slopetest' } }); g.setCpu(false); const T = g.platforms()[1], a = p(g, 0);
    const sy = g.opt('surfaceY'), X = T.x + 300, want = T.y + 300 * -0.364;
    const q = g.opt('spawnProjectile')(a, { x: X, y: want - 60, vx: 0, vy: 0, g: 0.5, life: 300, r: 6, ground: 'stop' });
    const it = g.opt('spawnItem')('capsule', X - 100, want + 100 * 0.364 - 60); steps(g, 40);
    return { f: typeof sy === 'function' ? +(sy(T, X) - want).toFixed(3) : null, proj: q ? +(q.y + 6 - want).toFixed(3) : null, item: it ? +(it.y + 9 - (want + 100 * 0.364)).toFixed(3) : null, state: it && it.state };
  });
  check('M2-STG-08b: surfaceY(slope platform, x) is the surface height; a "stop" projectile and a capsule dropped on the 20-degree platform rest on its surface (error < 0.01), the capsule in state ground',
    !!R && R.f === 0 && Math.abs(R.proj) < 0.01 && Math.abs(R.item) < 0.01 && R.state === 'ground', JSON.stringify(R));
}

// ---------- 325. ROADMAP M2-ENG-01 step 1: the module loader of the harness (spec run 2026-12-18 14:30; reviewer-side) ----------
// tools/game-source.js bundles index.html's one inline <script> and, for type="module", the src/ modules it imports (depth first,
// once each, import lines removed, `export ` dropped, strict mode). Measured on fixture folders, then on the real index.html.
{
  const os = require('os'), { gameSource } = require(path.join(__dirname, '..', 'tools', 'game-source.js'));
  const R = tryVal(() => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sm-gs-')); fs.mkdirSync(path.join(dir, 'src', 'data'), { recursive: true });
    const put = (f, t) => fs.writeFileSync(path.join(dir, f), t);
    put('src/data/a.js', "export const A = 2;\nexport function twice(x) { return x * A; }\n");
    put('src/b.js', "import { A, twice } from './data/a.js';\nexport const B = twice(A) + 1;\n");
    const page = s => '<!DOCTYPE html><body><script type="module">\n' + s + '\n</script></body></html>';
    const ok = gameSource(dir, page("import { B } from './src/b.js';\nimport { A } from './src/data/a.js';\nconst OUT = B * 10 + A;\nreturn OUT;"));
    const run = ok.errors.length ? null : new Function(ok.code)();
    const classic = gameSource(dir, '<!DOCTYPE html><script>\nlet q = 1;\n</script>');
    const errs = {
      two: gameSource(dir, '<script>1</script><script type="module">2</script>').errors.length,
      src: gameSource(dir, '<script type="module" src="src/b.js"></script>').errors.length,
      missing: gameSource(dir, page("import { Z } from './src/zz.js';")).errors.length,
      classicImport: gameSource(dir, "<script>import { A } from './src/data/a.js';</script>").errors.length,
      star: gameSource(dir, page("import * as X from './src/b.js';")).errors.length,
    };
    put('src/empty.js', '// nothing here\nconst z = 1;\n'); errs.empty = gameSource(dir, page("import { z } from './src/empty.js';")).errors.length;
    put('src/def.js', 'export default 3;\nexport const w = 1;\n'); errs.def = gameSource(dir, page("import { w } from './src/def.js';")).errors.length;
    fs.rmSync(dir, { recursive: true, force: true });
    return { files: ok.files.join(' '), errors: ok.errors.length, run, strict: ok.code.startsWith("'use strict';"), noExport: !/\bexport\b|\bimport\b/.test(ok.code), classic: { module: classic.module, strict: classic.code.startsWith("'use strict'"), errors: classic.errors.length }, errs };
  });
  check('M2-ENG-01 step 1: tools/game-source.js bundles a module page: src/data/a.js before src/b.js (depth first, each once), no import / export left, strict mode, the bundle runs (B = twice(2) + 1 = 5 -> 52); a classic page stays as it is (not strict); refused: 2 script tags, a src= script, a missing module, an import in a classic script, import *, a module that exports nothing, export default',
    !!R && R.files === 'src/data/a.js src/b.js' && R.errors === 0 && R.run === 52 && R.strict && R.noExport && R.classic.module === false && !R.classic.strict && R.classic.errors === 0
      && Object.values(R.errs).every(n => n >= 1), JSON.stringify(R));
  check('M2-ENG-01 step 1: the real index.html bundles with no game-source error (one inline <script>; every src/ module it imports exists and exports something)', GS.errors.length === 0, JSON.stringify({ module: GS.module, files: GS.files, errors: GS.errors }));
}

// ---------- 326. ROADMAP M2-ENG-01a: index.html's script becomes one inline <script type="module"> (spec run 2026-12-18 14:30) ----------
// Measured at c7e0e2c: the script is classic (GS.module false). A module script runs in strict mode; the harness runs the module
// form in strict mode (tools/game-source.js), so the whole suite checks the game under it. A browser probe of a module copy at c7e0e2c
// (tools/browser-check.js through tools/page-server.js) showed no page error on the title, KEYS, match, pause and touch screens.
{
  const R = tryVal(() => {
    const g = boot(); g.setCpu(true); let bad = 0;
    for (let i = 0; i < 600; i++) { g.update(); if (i % 50 === 0) g.render(); if (g.players.some(q => !Number.isFinite(q.x) || !Number.isFinite(q.y) || !Number.isFinite(q.hp))) bad++; }
    return { module: GS.module, strict: m[1].startsWith("'use strict';"), bad, tags: (html.match(/<script\b[^>]*>/gi) || []).join(' ') };
  });
  check('M2-ENG-01a: index.html holds one inline <script type="module"> (tools/game-source.js: module, no errors) and the harness runs it in strict mode; a 600-update CPU match (rendered every 50) stays finite',
    !!R && R.module === true && R.strict && R.tags === '<script type="module">' && R.bad === 0 && GS.errors.length === 0, JSON.stringify(R));
}

// ---------- 327. ROADMAP M2-ITM-00g: a resting item rides a moving platform (spec run 2026-12-18 14:30; seam finding) ----------
// Measured at c7e0e2c: stepPlatforms carries grounded players and resting 'stop' projectiles (M2-ENG-03g) but not items: a capsule on
// Fountain Steps' rising left platform falls through it (49-130 below its top within 700 updates) and one on Crane Yard's girder is
// left behind (its offset on the girder drifts from 13 to -146, then it drops to the main stage).
{
  const R = tryVal(() => {
    const ride = (stage, n) => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage } }); g.setCpu(false);
      const q = g.platforms()[1], it = g.opt('spawnItem')('capsule', q.x + q.w / 2, q.y - 30); let off0 = null, maxDy = 0, maxDx = 0, landed = -1;
      for (let i = 0; i < n; i++) { g.update(); const P = g.platforms()[1];
        if (landed < 0 && it.state === 'ground') { landed = i; off0 = it.x - P.x; }
        if (landed >= 0) { maxDy = Math.max(maxDy, Math.abs(it.y + 9 - P.y)); maxDx = Math.max(maxDx, Math.abs(it.x - P.x - off0)); } }
      return { landed, maxDy: +maxDy.toFixed(3), maxDx: +maxDx.toFixed(3), kept: g.opt('items').includes(it), moving: !!g.platforms()[1].motion }; };
    return { fountain: ride('fountain', 700), crane: ride('craneyard', 500) };
  });
  check('M2-ITM-00g: a capsule resting on a moving platform rides it: on Fountain Steps\' rising / sinking side platform (700 updates) and Crane Yard\'s sweeping girder (500 updates) it stays on the platform top (error < 0.01) at the same offset along it (< 0.01) from the update it lands',
    !!R && ['fountain', 'crane'].every(k => R[k].moving && R[k].landed >= 0 && R[k].landed < 60 && R[k].kept && R[k].maxDy < 0.01 && R[k].maxDx < 0.01), JSON.stringify(R));
}

// ---------- 328. ROADMAP M2-ITM-00h: the item schedule survives skipped sim updates (spec run 2026-12-18 14:30; seam finding) ----------
// Measured at c7e0e2c: simStep counts matchFrames before the KO slow motion (and training slow speed) returns early, and stepItems spawns
// only when `matchFrames % every === 0`, so a spawn that falls on a skipped update is lost (next one 300 updates later at veryhigh).
// Spec: itemLastF (exact name; 0 at load and in restartMatch): spawn when matchFrames - itemLastF >= every, then itemLastF = matchFrames.
{
  const R = tryVal(() => {
    const run = K => { const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage: 'fd', items: 'veryhigh' } }); g.setCpu(false);
      const b = p(g, 1), mf = () => g.opt('matchFrames'); let first = -1;
      while (mf() < K - 1) g.update();
      if (K > 0) { const st = b.stocks; b.y = g.opt('blastZone')().bottom + 100; b.vy = 5; g.update(); if (b.stocks !== st - 1) return { K, ko: false }; }
      while (mf() < 330 && first < 0) { g.update(); if (g.opt('items').length) first = mf(); }
      return { K, first }; };
    return { calm: run(0), a: run(297), b: run(298), c: run(299) };
  });
  check('M2-ITM-00h: at Items "veryhigh" (every 300) the first capsule comes at update 300 with no KO, and still by update 330 when a KO\'s slow motion starts at update 297, 298 or 299 (one of them skips update 300)',
    !!R && R.calm.first === 300 && ['a', 'b', 'c'].every(k => R[k].first >= 300 && R[k].first <= 330), JSON.stringify(R));
}

// ---------- 329. ROADMAP M4-DET-02g: a seeded stream's state is one readable number (spec run 2026-12-18 14:30) ----------
// Measured at c7e0e2c: mulberry32 keeps its state in a closure, so a snapshot (M4-DET-03) cannot save cpuRng / itemRng. Spec: the
// returned function r keeps its state in r.s (exact name; a uint32 number): r() advances r.s and returns the same values as before;
// setting r.s restores the stream. Golden values: mulberry32(12345) and mulberry32(3), first 4 draws, measured at c7e0e2c.
{
  const GOLD_RNG = '0.979728267761 0.306752264500 0.484205421526 0.817934412509 | 0.720226783771 0.038662160514 0.456192192622 0.074928009650';
  const R = tryVal(() => {
    const g = boot(), mk = g.opt('mulberry32'), seq = (r, n) => Array.from({ length: n }, () => r().toFixed(12)).join(' ');
    const gold = seq(mk(12345), 4) + ' | ' + seq(mk(3), 4);
    const r = mk(7); r(); const s0 = r.s, x = seq(r, 3); r.s = s0; const y = seq(r, 3);
    g.restartMatch(); const it = g.opt('itemRng'), cr = g.opt('cpuRng');
    return { gold, s0: typeof s0, same: x === y, itemS: it && it.s, cpuS: cr && cr.map(f => typeof f.s).join(' ') };
  });
  check('M4-DET-02g: mulberry32(seed) keeps its whole state in r.s (a number): the draws are unchanged (golden values), r.s saved after one draw and set back replays the next 3 draws exactly; after restartMatch itemRng.s is 3 and both cpuRng streams have a numeric s',
    !!R && R.gold === GOLD_RNG && R.s0 === 'number' && R.same && R.itemS === 3 && R.cpuS === 'number number', JSON.stringify(R));
}

// ---------- 330. ROADMAP M3-UI-08b: a pad stick deadzone setting on the KEYS screen (spec run 2026-12-18 14:30) ----------
// Measured at c7e0e2c: the pad stick deadzone is the constant STICK.deadzone 0.15 (sampleP1Input); no setting, no button. Spec:
// settings.padDeadzone (exact; absent = STICK.deadzone; sanitize keeps a number 0.05-0.4, 2 decimals); button c-paddz "Deadzone: 15%"
// cycling 10 / 15 / 20 / 25 / 30 %, in the row of c-autoLC and in MENU_ITEMS.controls after it.
{
  const R = tryVal(() => {
    const pad = { id: 'stub', connected: true, index: 0, mapping: 'standard', buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0.18, 0, 0, 0] };
    const g = boot(1280, 720, { navigator: { maxTouchPoints: 0, getGamepads: () => [pad] } }); g.setCpu(false); ground(g); const a = p(g, 0);
    g.update(); const dflt = +((a.input && a.input.stickX) || 0).toFixed(2);
    g.settings.padDeadzone = 0.2; g.update(); const wide = +((a.input && a.input.stickX) || 0).toFixed(2);
    const S = g.opt('sanitizeSettings'), san = [0.2, 0.5, 'x', 0.01, 0.333].map(v => String(S({ padDeadzone: v }).padDeadzone)).join(' ');
    const h = boot(1280, 720, { noStart: true }); h.tapBtn('m-controls'); const labels = [h.el('c-paddz').textContent];
    for (let i = 0; i < 5; i++) { h.tapBtn('c-paddz'); labels.push(h.el('c-paddz').textContent); }
    const mc = h.opt('MENU_ITEMS').controls;
    return { dflt, wide, san, labels, saved: h.settings.padDeadzone, order: mc.indexOf('c-paddz') === mc.indexOf('c-autoLC') + 1, html: /<button id="c-autoLC"><\/button><button id="c-paddz" style="min-width:0"><\/button><\/div>/.test(html) };
  });
  check('M3-UI-08b: a pad stick at 0.18 gives stickX 0.18 with the default deadzone and 0 with settings.padDeadzone 0.2; sanitizeSettings keeps 0.2 and 0.33 (from 0.333), drops 0.5 / "x" / 0.01; c-paddz reads "Deadzone: 15%" and taps give 20, 25, 30, 10, 15 %; MENU_ITEMS.controls has it right after c-autoLC; the markup puts it after c-autoLC',
    !!R && R.dflt === 0.18 && R.wide === 0 && R.san === '0.2 undefined undefined undefined 0.33' && R.labels.join('|') === 'Deadzone: 15%|Deadzone: 20%|Deadzone: 25%|Deadzone: 30%|Deadzone: 10%|Deadzone: 15%' && R.saved === 0.15 && R.order && R.html, JSON.stringify(R));
}

// ---------- 331-335. ROADMAP M2-ENG-01b-f: the data tables move into src/data/ modules (spec run 2026-12-19 08:30) ----------
// Split plan step 2 (ROADMAP M2-ENG-01): the implementer moves pure data tables, one module per item. Each item: a new file
// src/data/<name>.js holding the table's lines with `export ` in front of the first `const`; index.html imports it on the line
// right under `<script type="module">` and no longer declares it. The game must not change: the table's JSON after boot must equal
// its golden hash measured at f740146 (sha1 of JSON.stringify, first 16 hex digits); the reviewer re-baselines a golden only when a
// later item changes that data on purpose. Measured at f740146: every table is still in index.html (GS.files = []).
const dataHash = v => require('crypto').createHash('sha1').update(JSON.stringify(v)).digest('hex').slice(0, 16);
function dataMove(file, names, golden, expr) {
  return tryVal(() => {
    const full = path.join(__dirname, '..', file), text = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '';
    const g = boot(1280, 720, { noStart: true }), hash = dataHash(g.opt(expr));
    const imp = `import { ${names.join(', ')} } from './${file}';`, under = html.includes('<script type="module">\n') && html.split('\n').some(l => l === imp);
    const exported = names.every(n => new RegExp('^export const ' + n + ' = ', 'm').test(text)), stillHere = names.filter(n => new RegExp('^(const|let) ' + n + ' = ', 'm').test(html));
    const h = boot(1280, 720, { noStart: true }); h.startMatch({ countdown: 0, settings: { stage: 'fountain' } }); h.setCpu(true); let bad = 0;
    for (let i = 0; i < 600; i++) { h.update(); if (h.players.some(q => !Number.isFinite(q.x) || !Number.isFinite(q.y) || !Number.isFinite(q.hp))) bad++; }
    return { inBundle: GS.files.includes(file), errors: GS.errors.length, imported: under, exported, stillHere, noImport: !/^\s*import\b/m.test(text), hash, golden, bad };
  });
}
const dataMoveOk = R => !!R && R.inBundle && R.errors === 0 && R.imported && R.exported && R.stillHere.length === 0 && R.noImport && R.hash === R.golden && R.bad === 0;
{
  const R = dataMove('src/data/stages.js', ['STAGES'], '081e70b89c6cbc54', 'STAGES'), html2 = !/^STAGES\.\w+(\.\w+)? = /m.test(html);
  check('M2-ENG-01b: STAGES lives in src/data/stages.js (`export const STAGES = `, with the STAGES.<id> / .ball / .cycle lines), index.html imports it under <script type="module"> and declares none of it; the STAGES data is unchanged (golden 081e70b89c6cbc54); a 600-update CPU match on Fountain Steps stays finite',
    dataMoveOk(R) && html2, JSON.stringify(Object.assign({ html2 }, R)));
}
{
  const R = dataMove('src/data/fighters.js', ['FIGHTERS'], 'a06807bbfbd4e4ef', 'FIGHTERS');
  check('M2-ENG-01c: FIGHTERS lives in src/data/fighters.js (`export const FIGHTERS = `), index.html imports it under <script type="module"> and no longer declares it; the FIGHTERS data is unchanged (golden a06807bbfbd4e4ef); a 600-update CPU match stays finite', dataMoveOk(R), JSON.stringify(R));
}
{
  const R = dataMove('src/data/attacks.js', ['attacks'], '8e709ebd3f6bfc25', 'attacks');
  check('M2-ENG-01d: attacks lives in src/data/attacks.js (`export const attacks = `), index.html imports it under <script type="module"> and no longer declares it; the attacks data after boot (hitboxes attached) is unchanged (golden 8e709ebd3f6bfc25); a 600-update CPU match stays finite', dataMoveOk(R), JSON.stringify(R));
}
{
  const R = dataMove('src/data/hitboxes.js', ['HITBOXES'], 'ad52b215ee95cead', 'HITBOXES'), loop = /^for \(const t in HITBOXES\) attacks\[t\]\.hitboxes = HITBOXES\[t\];$/m.test(html);
  check('M2-ENG-01e: HITBOXES lives in src/data/hitboxes.js (`export const HITBOXES = `), index.html imports it under <script type="module">, no longer declares it and still attaches it (`for (const t in HITBOXES) attacks[t].hitboxes = HITBOXES[t];`); the data is unchanged (golden ad52b215ee95cead); a 600-update CPU match stays finite', dataMoveOk(R) && loop, JSON.stringify(Object.assign({ loop }, R)));
}
{
  const R = dataMove('src/data/items.js', ['ITEM_FREQ', 'ITEM_TYPES'], '32fb843ecfcd235a', '[ITEM_FREQ, ITEM_TYPES]');
  check('M2-ENG-01f: ITEM_FREQ and ITEM_TYPES live in src/data/items.js (`export const ITEM_FREQ = ` / `export const ITEM_TYPES = `), index.html imports both on one line under <script type="module"> and declares neither; the data is unchanged (golden 32fb843ecfcd235a); a 600-update CPU match stays finite', dataMoveOk(R), JSON.stringify(R));
}

// ---------- 336. ROADMAP M3-UI-08c: a keyboard tester line on the KEYS screen (spec run 2026-12-19 08:30) ----------
// Measured at f740146: no c-keytest element; with the KEYS screen open the keydown handler returns before `keys[e.code] = true`, so
// nothing on that screen can see a held key. Spec: keyTestText() (exact) = 'Keys: ' + the BIND_ACTIONS (in that order) whose keys in
// activeKeymap(bindSet, the 1P set when bindSet is 'pad') are held, or 'Keys: -'; c-keytest right under c-padtest; written on every
// key down / up while the screen is open (not while a key is being captured, never for Escape) and by refreshControls.
{
  const R = tryVal(() => {
    const g = boot(1280, 720, { noStart: true }); g.tapBtn('m-controls'); const T = () => g.el('c-keytest').textContent, out = [T()];
    g.key('KeyJ'); out.push(T()); g.key('KeyD'); out.push(T()); g.key('KeyJ', false); out.push(T()); g.key('KeyD', false); out.push(T());
    g.tapBtn('c-set'); g.tapBtn('c-set'); out.push(T()); g.key('ArrowLeft'); g.key('Comma'); out.push(T()); g.key('ArrowLeft', false); g.key('Comma', false);
    const txt = tryVal(() => g.opt('keyTestText')());
    const c = boot(1280, 720, { noStart: true }); c.tapBtn('m-controls'); c.tapBtn('c-attack'); c.key('KeyQ'); const cap = { bound: JSON.stringify(c.settings.bindings && c.settings.bindings['1p'] && c.settings.bindings['1p'].attack), held: !!c.rawKeys.KeyQ };
    return { out, txt, cap, html: /<div class="desc" id="c-padtest"><\/div>\s*<div class="desc" id="c-keytest"><\/div>/.test(html) };
  });
  check('M3-UI-08c: on the KEYS screen c-keytest reads "Keys: -", "Keys: attack" (J down), "Keys: right attack" (D down), "Keys: right", "Keys: -"; in the P2 (2P) set ArrowLeft + Comma read "Keys: left attack"; keyTestText() returns the line; a key pressed to capture a binding is bound and not held; the markup puts c-keytest right under c-padtest',
    !!R && R.out.join('|') === 'Keys: -|Keys: attack|Keys: right attack|Keys: right|Keys: -|Keys: -|Keys: left attack' && R.txt === 'Keys: -' && R.cap.bound === '["KeyQ"]' && !R.cap.held && R.html, JSON.stringify(R));
}

// ---------- 337. ROADMAP M2-ITM-00i: a thrown item counts toward ITEM_MAX (spec run 2026-12-19 14:30; seam finding) ----------
// Measured at cd67605: stepItems' spawn schedule compares only items.length with ITEM_MAX 4, but a thrown item lives in `projectiles`
// (q.item) until it rests. With 4 items out, a throw frees a slot, the schedule fills it, and when the thrown capsule rests (or is caught)
// spawnItem returns null: the thrown item silently vanishes. Spec: the schedule counts items.length + item projectiles.
{
  const R = tryVal(() => {
    const g = boot(1280, 720, { noStart: true }); g.startMatch({ countdown: 0, settings: { stage: 'fd', items: 'veryhigh' } }); g.setCpu(false);
    const mf = () => g.opt('matchFrames'), a = p(g, 0), sp = g.opt('spawnItem');
    while (mf() < 290) g.update();
    g.opt('items').length = 0; const base = g.opt('platforms')[0];
    for (let i = 0; i < 3; i++) { const it = sp('capsule', base.x + 60 + 60 * i, base.y - 9); it.state = 'ground'; }
    const h = sp('capsule', a.x, a.y); h.holder = a.id; h.state = 'held'; a.facing = 1;
    g.update(); g.keys.KeyJ = true; g.update(); g.keys.KeyJ = false;
    const thrown = g.opt('projectiles').filter(o => o.item).length;
    let maxTot = 0; for (let i = 0; i < 120; i++) { g.update(); maxTot = Math.max(maxTot, g.opt('items').length + g.opt('projectiles').filter(o => o.item).length); }
    return { start: mf() - 120, thrown, maxTot, end: g.opt('items').length, proj: g.opt('projectiles').filter(o => o.item).length };
  });
  check('M2-ITM-00i: 4 capsules out (one held), P1 throws the held one just before update 300 at Items "veryhigh": no capsule spawns while it flies, it rests as a ground item, and items + item projectiles never exceed 4 (4 items at the end)',
    !!R && R.thrown === 1 && R.start < 300 && R.maxTot === 4 && R.end === 4 && R.proj === 0, JSON.stringify(R));
}

// ---------- 338. ROADMAP M2-ENG-01g / 01h: the pose tables move into src/data/ (spec run 2026-12-19 14:30) ----------
// Measured at cd67605: ARM_POSES / ATTACK_ARMS (view/index-02.txt) and GROUND_STANCE / AIR_LEGS (index-02 / index-03) are pure data,
// never reassigned or written. Goldens = sha1 of JSON of each pair after boot, measured at cd67605.
{
  const R = dataMove('src/data/arms.js', ['ARM_POSES', 'ATTACK_ARMS'], '720ae921443f980a', '[ARM_POSES, ATTACK_ARMS]'), pv = /^const POSE_VIEW_LIST = Object\.keys\(ARM_POSES\)/m.test(html);
  check('M2-ENG-01g: ARM_POSES and ATTACK_ARMS live in src/data/arms.js (`export const ARM_POSES = ` / `export const ATTACK_ARMS = `), index.html imports both on one line under <script type="module"> and declares neither (POSE_VIEW_LIST stays); the data is unchanged (golden 720ae921443f980a); a 600-update CPU match stays finite', dataMoveOk(R) && pv, JSON.stringify(Object.assign({ pv }, R)));
}
{
  // Spec run ff8895e: M2-MECH-01c adds GROUND_STANCE.crawl = { near: 16, far: -16, drop: 24 } right after `crouch` on purpose; its golden
  // e6393e545689733e is accepted too (computed from legs.js with that one row added). The verify run of 01c drops the old golden.
  const R = dataMove('src/data/legs.js', ['GROUND_STANCE', 'AIR_LEGS'], 'b642d4f2d7e25f7d', '[GROUND_STANCE, AIR_LEGS]');
  if (R && R.hash === 'e6393e545689733e') R.golden = R.hash;
  check('M2-ENG-01h: GROUND_STANCE and AIR_LEGS live in src/data/legs.js (`export const GROUND_STANCE = ` / `export const AIR_LEGS = `), index.html imports both on one line under <script type="module"> and declares neither; the data is unchanged (golden b642d4f2d7e25f7d, or e6393e545689733e = with M2-MECH-01c\'s crawl row); a 600-update CPU match stays finite', dataMoveOk(R), JSON.stringify(R));
}

// ---------- 339-344. ROADMAP M2-ENG-01i..n: more pure data tables move into src/data/ (spec run 2026-12-19 20:30) ----------
// Measured at 0adb5f6: every table below is pure data (no name from the game in it, never reassigned or written; CPU_LEVELS10 is
// built once at load from CPU_ANCHORS by its own loop, which moves with it). Some lines declare several names (`const A = .., B = ..`),
// so these checks accept a name anywhere in an `export const` line. Goldens = sha1 of JSON of the listed names after boot, at 0adb5f6.
function dataMoveL(file, names, golden) {
  return tryVal(() => {
    const full = path.join(__dirname, '..', file), text = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '';
    const g = boot(1280, 720, { noStart: true }), hash = dataHash(g.opt('[' + names.join(', ') + ']'));
    const imp = `import { ${names.join(', ')} } from './${file}';`, imported = html.includes('<script type="module">\n') && html.split('\n').some(l => l === imp);
    const decl = n => new RegExp('^(export )?(const|let) (.*[,\\s])?' + n + ' = ', 'm');
    const exported = names.every(n => decl(n).test(text) && new RegExp('^export const (.*[,\\s])?' + n + ' = ', 'm').test(text)), stillHere = names.filter(n => decl(n).test(html));
    const h = boot(1280, 720, { noStart: true }); h.startMatch({ countdown: 0, settings: { stage: 'fountain', cpuLevel: 9 } }); h.setCpu(true); let bad = 0;
    for (let i = 0; i < 600; i++) { h.update(); if (h.players.some(q => !Number.isFinite(q.x) || !Number.isFinite(q.y) || !Number.isFinite(q.hp))) bad++; }
    return { inBundle: GS.files.includes(file), errors: GS.errors.length, imported, exported, stillHere, noImport: !/^\s*import\b/m.test(text), hash, golden, bad };
  });
}
{
  const R = dataMoveL('src/data/input.js', ['KEYMAP_1P', 'KEYMAPS_2P', 'PAD_LAYOUTS'], 'ee4e72e75d06b706');
  check('M2-ENG-01i: KEYMAP_1P, KEYMAPS_2P and PAD_LAYOUTS live in src/data/input.js, index.html imports the three on one line under <script type="module"> and declares none of them; the data is unchanged (golden ee4e72e75d06b706); a 600-update CPU match stays finite',
    dataMoveOk(R), JSON.stringify(R));
}
{
  const R = dataMoveL('src/data/moves.js', ['AIR_LANDING_LAG', 'AC_EARLY', 'THROWS'], 'a77b2abac3a71ec2');
  check('M2-ENG-01j: AIR_LANDING_LAG, AC_EARLY and THROWS live in src/data/moves.js, imported on one line, declared nowhere in index.html; the data is unchanged (golden a77b2abac3a71ec2); a 600-update CPU match stays finite',
    dataMoveOk(R), JSON.stringify(R));
}
{
  const R = dataMoveL('src/data/training.js', ['TRAINING_PCTS', 'TRAINING_SPEEDS', 'TRAINING_RECOVER', 'TRAINING_OOS', 'TRAINING_DI', 'TRAINING_TECH'], 'a107191c1492151b');
  const t = tryVal(() => { const g = bootTraining('stand'); return g.opt('training') && g.opt('training').cpuMode; });
  check('M2-ENG-01k: the six TRAINING_ option lists live in src/data/training.js, imported on one line, declared nowhere in index.html (`const training = {` stays); the data is unchanged (golden a107191c1492151b); training mode still boots; a 600-update CPU match stays finite',
    dataMoveOk(R) && /^const training = \{/m.test(html) && t === 'stand', JSON.stringify(Object.assign({ t }, R)));
}
{
  const R = dataMoveL('src/data/songs.js', ['MUSIC_VOLS', 'MUSIC_NAMES', 'SONGS'], 'a6e1a145b39213a2');
  check('M2-ENG-01l: MUSIC_VOLS, MUSIC_NAMES and SONGS live in src/data/songs.js, imported on one line, declared nowhere in index.html (AUDIO / MUSIC stay); the data is unchanged (golden a6e1a145b39213a2); a 600-update CPU match stays finite',
    dataMoveOk(R) && /^const AUDIO = /m.test(html), JSON.stringify(R));
}
{
  const N = ['CPU_LEVELS', 'CPU_DD', 'DD_MIN', 'DD_COOL', 'CPU_ANCHORS', 'CPU_LEVELS10', 'CPU_HOG', 'HOG_DRIFT', 'CPU_DTCOMBO', 'DTC_LO', 'DTC_HI', 'DTC_RANGE'];
  const R = dataMoveL('src/data/cpu.js', N, 'b510f3da52b5f3e1');
  const lv = tryVal(() => boot().opt('CPU_LEVELS10').map(o => o.name + ':' + o.reactFrames).join(','));
  check('M2-ENG-01m: the CPU level tables (CPU_LEVELS .. DTC_RANGE, 12 names, with the loop that builds CPU_LEVELS10) live in src/data/cpu.js, imported on one line, declared nowhere in index.html (mulberry32 stays; CPU_OOS may move with M2-ENG-01o); the data is unchanged (golden b510f3da52b5f3e1); 10 levels Lv 1 .. Lv 10; a 600-update level-9 CPU match stays finite',
    dataMoveOk(R) && /^function mulberry32\(/m.test(html) && !!lv && lv.split(',').length === 10 && lv.startsWith('Lv 1:40'), JSON.stringify(Object.assign({ lv }, R)));
}
{
  const R = dataMoveL('src/data/fx.js', ['FIRE_PAL', 'DARK_PAL', 'BLOOD_COLORS', 'FX_KINDS'], '1be7f0cf1386ad40');
  check('M2-ENG-01n: FIRE_PAL, DARK_PAL, BLOOD_COLORS and FX_KINDS live in src/data/fx.js, imported on one line, declared nowhere in index.html; the data is unchanged (golden 1be7f0cf1386ad40); a 600-update CPU match stays finite',
    dataMoveOk(R), JSON.stringify(R));
}

// ---------- 345. ROADMAP M4-DET-03a: snapshot() / restore(snap) of the whole sim state (Harper's draft, rewritten at spec run 2026-12-19 20:30) ----------
// Measured at 0adb5f6: no snapshot / restore exists (M4-DET-02 done-when: "snapshot / restore round-trip to an identical hash").
// Spec (exact names): snapshot() returns plain JSON-safe data of the sim state; restore(snap) sets the sim back to it, keeping the
// player objects (and inState / training) as the same objects, and never sharing objects with snap (snap can be restored again).
// Test: Crane Yard, hazards on, items "veryhigh", a level 9 CPU and a scripted P1 (real keys): snapshot at update 600, run 300 updates
// (hash h1), restore and run the same 300 inputs (h2), restore the same snapshot again (h2b: restore must not let the run change snap),
// restore a JSON copy (h3); h1 = h2 = h2b = h3; other inputs from the same snapshot give another hash (the check is not vacuous).
{
  const R = tryVal(() => {
    const g = boot(1280, 720, { noStart: true, realKeys: true });
    g.startMatch({ countdown: 0, settings: { stage: 'craneyard', items: 'veryhigh', hazards: true, cpuLevel: 9 } }); g.setCpu(true);
    const snapF = g.opt('snapshot'), rest = g.opt('restore');
    const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyI', 'KeyZ'];
    const script = i => { const r = ((i * 2654435761) >>> 0) % 97; for (const k of K) g.keys[k] = false; if (r < 70) g.keys[K[r % K.length]] = true; if (r % 5 === 0) g.keys[K[(r >> 2) % K.length]] = true; };
    for (let i = 0; i < 600; i++) { script(i); g.update(); }
    const st = () => dataHash({ pl: g.players.map(q => { const o = Object.assign({}, q); delete o.s; delete o.trail; return o; }), it: g.opt('items'), pr: g.opt('projectiles'), pf: g.opt('platforms'),
      v: g.opt('[matchFrames, frame, slowmo, countdown, matchState, itemLastF, cpuRng[0].s, cpuRng[1].s, itemRng.s]') });
    const run = f => { for (let i = 600; i < 900; i++) { f(i); g.update(); } return st(); };
    if (typeof snapF !== 'function' || typeof rest !== 'function') return { snapshot: typeof snapF, restore: typeof rest };
    const p0 = g.players[0], snap = snapF(), json = JSON.stringify(snap), mf0 = g.opt('matchFrames'), live = { items: g.opt('items').length, hp: g.players.map(q => q.hp) };
    const h1 = run(script), hp1 = g.players.map(q => q.hp);
    rest(snap); const mfR = g.opt('matchFrames'); const h2 = run(script);
    rest(snap); const h2b = run(script);
    rest(JSON.parse(json)); const h3 = run(script);
    rest(snap); const h4 = run(i => script(i + 1));
    return { h1, h2, h2b, h3, other: h4 !== h1, mf0, mfR, same: g.players[0] === p0 && g.opt('players')[0] === p0, plain: JSON.stringify(JSON.parse(json)) === json, live, hp1 };
  });
  check('M4-DET-03a: snapshot() at update 600 of a Crane Yard match (hazards, items, level 9 CPU, scripted P1) and restore(snap): the next 300 updates with the same inputs give the same state hash after each restore (also a JSON copy of snap, and snap restored twice); other inputs give another hash; restore puts matchFrames back and keeps the player objects',
    !!R && !!R.h1 && R.h1 === R.h2 && R.h2 === R.h2b && R.h2 === R.h3 && R.other && R.mfR === R.mf0 && R.same && R.plain, JSON.stringify(R));
}

// ---------- 346. ROADMAP M2-STG-08d: a resting item / 'stop' projectile rides a moving sloped platform (seam finding, spec run 2026-12-19 20:30) ----------
// Measured at 0adb5f6: M2-STG-08b lands items and projectiles at surfaceY(s, x), but stepPlatforms (M2-ITM-00g / M2-ENG-03g) carries
// them only when their bottom is at the platform's left-end height `q.y - dy`, so on a moving sloped platform they are left behind.
// Spec: the carry test compares with the surface under the object before the move: surfaceY(q, o.x + dx) - dy.
{
  const R = tryVal(() => {
    const g = boot(1280, 720, { noStart: true }); const S = g.opt('STAGES');
    S.slopemove = { name: 'T', blast: S.fd.blast, main: { w: 900, ledges: [true, true] }, spawns: S.fd.spawns, plats: [{ dx: 100, dy: 60, w: 400, slope: -0.364, motion: { ax: 40, ay: 30, period: 240 } }] };
    g.startMatch({ countdown: 0, settings: { stage: 'slopemove' } }); g.setCpu(false);
    const T = g.platforms()[1], a = p(g, 0), sy = g.opt('surfaceY');
    const it = g.opt('spawnItem')('capsule', T.x + 300, T.y + 300 * -0.364 - 40);
    const q = g.opt('spawnProjectile')(a, { x: T.x + 200, y: T.y + 200 * -0.364 - 40, vx: 0, vy: 0, g: 0.5, life: 2000, r: 6, ground: 'stop' });
    let landed = -1; for (let i = 0; i < 60 && landed < 0; i++) { g.update(); if (it.state === 'ground' && q.rest) landed = i; }
    const offI = it.x - T.x, offQ = q.x - T.x; let maxDy = 0, maxDx = 0;
    for (let i = 0; i < 240; i++) { g.update(); maxDy = Math.max(maxDy, Math.abs(it.y + 9 - sy(T, it.x)), Math.abs(q.y + 6 - sy(T, q.x))); maxDx = Math.max(maxDx, Math.abs(it.x - T.x - offI), Math.abs(q.x - T.x - offQ)); }
    return { landed, maxDy: +maxDy.toFixed(3), maxDx: +maxDx.toFixed(3), state: it.state, kept: g.opt('items').includes(it) && g.opt('projectiles').includes(q), moving: !!T.motion };
  });
  check('M2-STG-08d: a capsule and a "stop" projectile resting on a moving 20-degree platform (ax 40, ay 30, period 240) ride it for 240 updates: on its surface (error < 0.01) at the same offset along it (< 0.01)',
    !!R && R.landed >= 0 && R.moving && R.kept && R.state === 'ground' && R.maxDy < 0.01 && R.maxDx < 0.01, JSON.stringify(R));
}

// ---------- 347. ROADMAP M2-MECH-01a: crawl, per fighter (spec run 2026-12-20 02:30) ----------
// Measured at 03011ce: every fighter "creeps" at 0.35 x its walk speed while down and a side are held (controlPlayer's walk branch,
// `if (inp.down) spd *= 0.35;`): Stick on keys S + D moves 1.82 units per update, stops crouching and is in state 'walk'. Melee has
// no crawl (Brawl added it): holding down with a side crouches in place, without turning. Spec: FIGHTERS `crawl` (units per update;
// absent or 0 = no crawl). A fighter without crawl crouches in place; one with crawl moves at exactly that speed, keeps
// p.crouching (and so the low-profile hurtbox: the haymaker passes over it). The shipped 3 fighters get no crawl (estimate for the
// M2 crawl fighters, GDD deviations).
{
  const run = (f, crawl, side) => tryVal(() => {   // hold S 10 updates, then S + side 30 updates; P1 starts facing right
    const g = boot(); if (crawl) g.FIGHTERS[f].crawl = crawl;
    g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, stage: 'battlefield' } }); g.setCpu(false); ground(g);
    const a = p(g, 0), b = p(g, 1); a.x = 600; a.facing = 1; b.x = 1100;
    for (let i = 0; i < 10; i++) { g.keys.KeyS = true; g.update(); }
    let x10 = 0, low = 0, crouch = 0; const x0 = a.x;
    for (let i = 0; i < 30; i++) { g.keys.KeyS = true; g.keys[side] = true; g.update(); if (i === 9) x10 = a.x;
      if (i >= 10) { if (a.crouching) crouch++; if (g.opt('isLowProfile')(a)) low++; } }
    const out = { dx: +(a.x - x0).toFixed(2), d20: +(a.x - x10).toFixed(2), crouch, low, facing: a.facing };
    for (const k in g.keys) g.keys[k] = false; return out;
  });
  const hay = (crawl, keys) => tryVal(() => {   // P2 haymakers (fsmash) a crawling / crouching / standing P1 Zip 45 units in front
    const g = boot(); if (crawl) g.FIGHTERS.zip.crawl = crawl;
    g.startMatch({ countdown: 0, settings: { p1: 'zip', p2: 'stick', level: 1, stage: 'battlefield' } }); g.setCpu(false); ground(g);
    const v = p(g, 0), at = p(g, 1); at.x = 700; at.facing = -1; v.x = 655; v.facing = 1; v.hp = 0;
    for (let i = 0; i < 12; i++) { for (const k of keys) g.keys[k] = true; g.update(); }
    g.startAttack(at, 'fsmash');
    for (let i = 0; i < 30; i++) { for (const k of keys) g.keys[k] = true; v.x = at.x - 45; v.y = at.y; v.kbVx = 0; v.kbVy = 0; g.update(); if (v.hp > 0) break; }
    for (const k in g.keys) g.keys[k] = false; return v.hp;
  });
  const none = tryVal(() => { const F = boot().FIGHTERS; return ['stick', 'brick', 'zip'].map(k => F[k].crawl || 0).join(' '); });
  const R = { stickR: run('stick', 0, 'KeyD'), stickL: run('stick', 0, 'KeyA'), brick: run('brick', 0, 'KeyD'), zip: run('zip', 1.2, 'KeyD'),
    hayCrawl: hay(1.2, ['KeyS', 'KeyD']), hayCrouch: hay(0, ['KeyS', 'KeyD']), hayStand: hay(0, []), none };
  const still = o => !!o && Math.abs(o.dx) < 1 && o.crouch === 20 && o.facing === 1;
  check('M2-MECH-01a: down + a side: Stick and Brick (no crawl) crouch in place (moved < 1 in 30 updates, p.crouching on the last 20, still facing right also when holding left); a Zip given FIGHTERS crawl 1.2 crawls 24 (+-0.5) units in 20 updates and stays crouching / low profile on all 20; the haymaker passes over the crawling and the crouching Zip and hits a standing one; Stick, Brick and Zip ship with no crawl',
    still(R.stickR) && still(R.stickL) && still(R.brick) && !!R.zip && Math.abs(R.zip.d20 - 24) <= 0.5 && R.zip.crouch === 20 && R.zip.low === 20
      && R.hayCrawl === 0 && R.hayCrouch === 0 && R.hayStand > 0 && R.none === '0 0 0', JSON.stringify(R));
}

// ---------- 348. ROADMAP M2-MECH-01b: the 'crawl' state (spec run 2026-12-20 02:30) ----------
// Measured at 03011ce: STATES has no 'crawl'. Spec: STATES gets 'crawl' right after 'crouch'; deriveState gives 'crawl' for a crouching
// player (past the squat frames) whose fighter has crawl > 0 and who moves faster than 0.1 per update, else 'crouch' as now.
{
  const R = tryVal(() => {
    const g = boot(); g.FIGHTERS.zip.crawl = 1.2;
    g.startMatch({ countdown: 0, settings: { p1: 'zip', p2: 'stick', level: 1, stage: 'battlefield' } }); g.setCpu(false); ground(g);
    const a = p(g, 0); a.x = 600; a.facing = 1; p(g, 1).x = 1100; const seq = [];
    for (let i = 0; i < 50; i++) { g.keys.KeyS = true; g.keys.KeyD = i >= 10 && i < 30; g.update(); seq.push(a.state); }
    for (const k in g.keys) g.keys[k] = false;
    const h = boot(); h.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'battlefield' } }); h.setCpu(false); ground(h);
    const b = p(h, 0); let stickCrawl = 0;
    for (let i = 0; i < 30; i++) { h.keys.KeyS = true; h.keys.KeyD = i >= 10; h.update(); if (b.state === 'crawl') stickCrawl++; }
    for (const k in h.keys) h.keys[k] = false;
    const S = g.opt('STATES');
    return { list: Array.isArray(S) && S.indexOf('crawl') === S.indexOf('crouch') + 1, crawl: seq.slice(15, 30).every(s => s === 'crawl'), still: seq[9], end: seq[49], stickCrawl };
  });
  check('M2-MECH-01b: STATES has \'crawl\' right after \'crouch\'; a Zip with crawl 1.2 holding S + D is in state crawl on updates 15-29, crouch before the side is held (update 9) and again 20 updates after it is let go (update 49); Stick (no crawl) never reads crawl',
    !!R && R.list && R.crawl && R.still === 'crouch' && R.end === 'crouch' && R.stickCrawl === 0, JSON.stringify(R));
}

// ---------- 350-356. ROADMAP M2-ENG-01 parts o-u: more pure data into src/data/ (spec run 2026-12-20 08:30) ----------
// Measured at 0124956: these tables are still declared in index.html; nothing in index.html reassigns them or writes their fields
// (grep: no `STICK.x =`, `ACTIONS.x =`, `ITEM_THROW.x =`, `CPU_..[i] =`). Goldens = dataHash of the listed names at 0124956.
// 01r and 01p may share a module with an earlier part through a second import line from the same file (tools/game-source.js loads
// each module once and accepts several import lines from it).
{
  const N = ['CPU_OOS', 'OOS_GRAB_LEFT', 'OOS_GRAB_X', 'CPU_WDOOS', 'CPU_TECHCHASE', 'TC_GAP', 'CPU_LCANCEL', 'COMBO_DI_KB', 'CPU_EDGEAIR', 'EDGEAIR_T', 'EDGEAIR_X', 'LEDGE_COVER_X', 'CPU_LPUNISH', 'LEDGE_PUNISH_X'];
  const R = dataMoveL('src/data/cpu-dice.js', N, 'd12e60c1756cea69');
  todo('M2-ENG-01o: the CPU dice tables CPU_OOS .. LEDGE_PUNISH_X (14 names on 8 lines) live in src/data/cpu-dice.js, imported on one line, declared nowhere in index.html (mulberry32, cpuOosGrab, cpuLevelNum stay); the data is unchanged (golden d12e60c1756cea69); a 600-update level-9 CPU match stays finite',
    dataMoveOk(R) && /^function mulberry32\(/m.test(html) && /^function cpuOosGrab\(/m.test(html) && /^function cpuLevelNum\(/m.test(html), JSON.stringify(R));
}
{
  const R = dataMoveL('src/data/thresholds.js', ['STICK', 'SHIELD_DROP_Y'], '018270fb0c077720');
  check('M2-ENG-01p: STICK and SHIELD_DROP_Y live in src/data/thresholds.js, imported on one line, declared nowhere in index.html (sampleP1Input stays); the data is unchanged (golden 018270fb0c077720); a 600-update CPU match stays finite',
    dataMoveOk(R) && /^function sampleP1Input\(/m.test(html), JSON.stringify(R));
}
{
  const R = dataMoveL('src/data/actions.js', ['RUNTURN_FRAMES', 'TURN_FRAMES', 'PIVOT_FRAMES', 'ACTIONS'], '4216432242e755aa');
  check('M2-ENG-01q: RUNTURN_FRAMES, TURN_FRAMES, PIVOT_FRAMES and ACTIONS live in src/data/actions.js, imported on one line, declared nowhere in index.html (GROUND_ONLY_ACTIONS and actionData stay); the data is unchanged (golden 4216432242e755aa); a 600-update CPU match stays finite',
    dataMoveOk(R) && /^const GROUND_ONLY_ACTIONS = /m.test(html) && /^function actionData\(/m.test(html), JSON.stringify(R));
}
{
  const N = ['ITEM_CATCH_R', 'ITEM_PICK_R', 'ITEM_THROW', 'ITEM_LIFE', 'ITEM_BLINK', 'ITEM_MAX', 'ITEM_GRAV', 'ITEM_FALL'];
  const R = dataMoveL('src/data/items.js', N, '505b2aa425ccfaa0');
  const keep = tryVal(() => { const t = fs.readFileSync(path.join(__dirname, '..', 'src/data/items.js'), 'utf8'); return /^export const ITEM_FREQ = /m.test(t) && /^export const ITEM_TYPES = /m.test(t); });
  check('M2-ENG-01r: the item constants ITEM_CATCH_R .. ITEM_FALL (8 names on 5 lines) are appended to src/data/items.js (ITEM_FREQ / ITEM_TYPES stay there), imported on a second import line from it, declared nowhere in index.html (throwItem, heldItem, `let items` stay); the data is unchanged (golden 505b2aa425ccfaa0); a 600-update CPU match stays finite',
    dataMoveOk(R) && keep === true && /^function throwItem\(/m.test(html) && /^let items = /m.test(html), JSON.stringify(Object.assign({ keep }, R)));
}
{
  const R = dataMoveL('src/data/save.js', ['SAVE_KEYS', 'SETTINGS_DEFAULTS', 'SAVE_STATS', 'PROFILE_MAX'], '097994ae9b2a9c94');
  todo('M2-ENG-01s: SAVE_KEYS, SETTINGS_DEFAULTS, SAVE_STATS and PROFILE_MAX live in src/data/save.js, imported on one line, declared nowhere in index.html (`const settings = ` and sanitizeSettings stay); the data is unchanged (golden 097994ae9b2a9c94); a 600-update CPU match stays finite',
    dataMoveOk(R) && /^const settings = Object\.assign\(\{\}, SETTINGS_DEFAULTS\);/m.test(html) && /^function sanitizeSettings\(/m.test(html), JSON.stringify(R));
}
{
  const R = dataMoveL('src/data/menus.js', ['MENU_ITEMS', 'VOL_STEPS'], '942553fe939f9457');
  todo('M2-ENG-01t: MENU_ITEMS and VOL_STEPS live in src/data/menus.js, imported on one line, declared nowhere in index.html (menuSel and the m-sound bindTap stay); the data is unchanged (golden 942553fe939f9457); a 600-update CPU match stays finite',
    dataMoveOk(R) && /^let menuSel = 0/m.test(html) && /^bindTap\('m-sound'/m.test(html), JSON.stringify(R));
}
{
  const R = dataMoveL('src/data/stages.js', ['RESPAWN_POINTS'], 'e9bd25d9c2eb51aa');
  const keep = tryVal(() => /^export const STAGES = /m.test(fs.readFileSync(path.join(__dirname, '..', 'src/data/stages.js'), 'utf8')));
  todo('M2-ENG-01u: RESPAWN_POINTS is appended to src/data/stages.js (STAGES stays there), imported on a second import line from it, declared nowhere in index.html (respawn stays); the data is unchanged (golden e9bd25d9c2eb51aa); a 600-update CPU match stays finite',
    dataMoveOk(R) && keep === true && /^function respawn\(/m.test(html), JSON.stringify(Object.assign({ keep }, R)));
}

// ---------- 357-360. ROADMAP M2-ENG-01 parts v-y: the physics constants into src/data/const.js (owner decision 34b; spec run 2026-12-20 14:30) ----------
// Measured at c913f62: every name below is declared once in index.html with `const` and never reassigned (grep); the tests read them only through
// g.opt. v creates src/data/const.js (MELEE_SCALE first: the KB line uses it, so the module needs no import); w, x, y append to it, each with its own
// import line (tools/game-source.js loads a module once and accepts several import lines from it). Goldens = dataHash of the listed names at c913f62.
const CONST_V = ['MELEE_SCALE', 'KB_SPEED', 'KB_DECAY', 'WEIGHT', 'SDI_DIST', 'ASDI_DIST', 'AMSAH_MAX_ANGLE', 'LAND_CANCEL_SPEED'];
const CONST_W = ['SLEEP_BASE', 'SLEEP_PER_PCT', 'SLEEP_MASH', 'BURY_BASE', 'BURY_PER_PCT', 'FREEZE_BASE', 'FREEZE_PER_PCT', 'STUN_BASE', 'STUN_PER_PCT'];
const CONST_X = ['SHIELD_MAX', 'SHIELD_DRAIN', 'SHIELD_REGEN', 'SHIELD_DMG_MULT', 'POWERSHIELD_FRAMES', 'RELEASE_PUSH', 'WAVELAND_SIDE', 'RESPAWN_INVINCIBLE', 'PUMMEL_DMG', 'SHIELD_LIGHT_PRESS', 'SHIELD_TILT', 'AIR_RELEASE_VX', 'AIR_RELEASE_VY', 'LCANCEL_WINDOW', 'TECH_WINDOW', 'CHARGE_MAX', 'CHARGE_HOLD', 'CHARGE_BONUS', 'ROLL_DIST'];
const CONST_Y = ['PROJ_MAX', 'PROJ_BOUNCE', 'POWERSHIELD_REFLECT', 'DASH_ATK_SPEED', 'LEDGE_HANG_MAX', 'LEDGE_SLOW_EXTRA', 'LEDGE_INV', 'LEDGE_REGRAB_LOCK', 'CLANK_RANGE'];
const constKeep = (names) => tryVal(() => { const t = fs.readFileSync(path.join(__dirname, '..', 'src/data/const.js'), 'utf8'); return names.every(n => new RegExp('^export const (.*[,\\s])?' + n + ' = ', 'm').test(t)); });
{
  const R = dataMoveL('src/data/const.js', CONST_V, '1189a0562e16589d');
  const fns = ['endHitstun'].every(n => new RegExp('^function ' + n + '\\(', 'm').test(html));   // meleeKB moves to src/sim/hit.js in M2-ENG-01z (reviewer fix after its rejection)
  check('M2-ENG-01v: MELEE_SCALE, the KB line (KB_SPEED .. ASDI_DIST), AMSAH_MAX_ANGLE and LAND_CANCEL_SPEED live in src/data/const.js (MELEE_SCALE first, no import in the module), imported on one line, declared nowhere in index.html (meleeKB, endHitstun stay); the data is unchanged (golden 1189a0562e16589d); a 600-update CPU match stays finite',
    dataMoveOk(R) && fns, JSON.stringify(Object.assign({ fns }, R)));
}
{
  const R = dataMoveL('src/data/const.js', CONST_W, 'c641e20b64050c1d'), keep = constKeep(CONST_V);
  const fns = true;   // sleepFrames .. stunFrames move to src/sim/hit.js in M2-ENG-01z (reviewer fix after its rejection)
  check('M2-ENG-01w: the status-length constants SLEEP_BASE .. STUN_PER_PCT (9 names on 4 lines) are appended to src/data/const.js (part v\'s names stay there), imported on a second import line from it, declared nowhere in index.html (sleepFrames, buryFrames, freezeFrames, stunFrames stay); the data is unchanged (golden c641e20b64050c1d); a 600-update CPU match stays finite',
    dataMoveOk(R) && keep === true && fns, JSON.stringify(Object.assign({ keep, fns }, R)));
}
{
  const R = dataMoveL('src/data/const.js', CONST_X, 'eee2b4c384aa9b10'), keep = constKeep(CONST_V.concat(CONST_W));
  const fns = ['shieldLight', 'shieldRadius', 'shieldCentre', 'shieldPoked'].every(n => new RegExp('^function ' + n + '\\(', 'm').test(html)) && /^const GROUND_ONLY_ACTIONS = /m.test(html) && /^const SPECIAL_COLOR = /m.test(html) && /^const SLIDE_HIT = /m.test(html);
  check('M2-ENG-01x: the shield / defence constants SHIELD_MAX .. ROLL_DIST (19 names on 7 lines) are appended to src/data/const.js, imported on a third import line from it, declared nowhere in index.html (shieldLight .. shieldPoked, GROUND_ONLY_ACTIONS, SPECIAL_COLOR, SLIDE_HIT stay); the data is unchanged (golden eee2b4c384aa9b10); a 600-update CPU match stays finite',
    dataMoveOk(R) && keep === true && fns, JSON.stringify(Object.assign({ keep, fns }, R)));
}
{
  const R = dataMoveL('src/data/const.js', CONST_Y, 'febf6db6af5b61db'), keep = constKeep(CONST_V.concat(CONST_W, CONST_X));
  const fns = ['spawnProjectile', 'projGround', 'projectileClanks', 'endLedge'].every(n => new RegExp('^function ' + n + '\\(', 'm').test(html)) && /^let projectiles = /m.test(html);
  check('M2-ENG-01y: PROJ_MAX, PROJ_BOUNCE, POWERSHIELD_REFLECT, DASH_ATK_SPEED, the LEDGE_ line and CLANK_RANGE (9 names on 6 lines) are appended to src/data/const.js, imported on a fourth import line from it, declared nowhere in index.html (spawnProjectile, projGround, projectileClanks, endLedge, `let projectiles` stay); the data is unchanged (golden febf6db6af5b61db); a 600-update CPU match stays finite',
    dataMoveOk(R) && keep === true && fns, JSON.stringify(Object.assign({ keep, fns }, R)));
}

// ---------- 361. ROADMAP M2-ENG-01z: the first sim module, src/sim/hit.js (split plan step 3; spec run 2026-12-21 08:30) ----------
// Measured at ff8895e: meleeKB, setKB, hitlagFrames, staledDamage and the 4 status-length functions are pure (they read only their
// arguments, WEIGHT and the status constants; grep). Spec: they move to src/sim/hit.js, which imports its constants from
// ../data/const.js only (a sim module reads only its imports and arguments: GDD "Architecture"). The bundle shares one scope, so this
// test also loads hit.js ALONE (its data imports + its own code, nothing from index.html) and calls every function on a fixed grid of
// inputs: a module that reads an index.html global throws there. Golden = dataHash of the grid's outputs from the game at ff8895e.
const HIT_FNS = ['meleeKB', 'setKB', 'hitlagFrames', 'staledDamage', 'sleepFrames', 'buryFrames', 'freezeFrames', 'stunFrames'];
const hitGrid = F => { const out = [];
  for (const pct of [0, 37, 120]) for (const d of [3, 14]) out.push(F.meleeKB(pct, d, 30, 80), F.meleeKB(pct, d, 10, 120, 85));
  for (const s of [0, 8]) out.push(F.setKB(s, 50, 100), F.setKB(s, 20, 60, 110));
  for (const d of [1, 9, 30, 70]) out.push(F.hitlagFrames(d), F.hitlagFrames(d, true), F.hitlagFrames(d, false, true));
  const sq = { staleQueue: ['jab', 'ftilt', 'jab'] }; out.push(F.staledDamage(sq, 'jab', 10), F.staledDamage(sq, 'fair', 10), F.staledDamage({}, 'jab', 10));
  for (const pct of [0, 55, 150]) out.push(F.sleepFrames(pct), F.buryFrames(pct), F.freezeFrames(pct), F.stunFrames(pct));
  return dataHash(out.map(v => +v.toFixed(6))); };
{
  const golden = '8d915f3244ea1504';
  const R = tryVal(() => {
    const file = 'src/sim/hit.js', full = path.join(__dirname, '..', file), text = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '';
    const g = boot(1280, 720, { noStart: true }), game = hitGrid(Object.fromEntries(HIT_FNS.map(n => [n, g.opt(n)])));
    const imps = text.split('\n').filter(l => /^\s*import\b/.test(l));
    const onlyData = imps.length > 0 && imps.every(l => /^import \{ [\w$]+(, [\w$]+)* \} from '\.\.\/data\/[a-z0-9_-]+\.js';$/.test(l));
    let iso = null, isoErr = null;
    if (text && onlyData) { try {
      let src = "'use strict';\n";
      for (const l of imps) src += fs.readFileSync(path.join(__dirname, '..', 'src/data', l.match(/\/data\/([a-z0-9_-]+\.js)'/)[1]), 'utf8').replace(/^export /gm, '') + '\n';
      src += text.replace(/^\s*import\b.*$/gm, '').replace(/^export /gm, '') + '\nreturn { ' + HIT_FNS.join(', ') + ' };';
      iso = hitGrid(new Function(src)());
    } catch (e) { isoErr = String(e).slice(0, 160); } }
    const exported = HIT_FNS.every(n => new RegExp('^export function ' + n + '\\(', 'm').test(text)), stillHere = HIT_FNS.filter(n => new RegExp('^function ' + n + '\\(', 'm').test(html));
    const imported = html.split('\n').some(l => l === `import { ${HIT_FNS.join(', ')} } from './src/sim/hit.js';`);
    const h = boot(1280, 720, { noStart: true }); h.startMatch({ countdown: 0, settings: { stage: 'fountain', cpuLevel: 9 } }); h.setCpu(true); let bad = 0;
    for (let i = 0; i < 600; i++) { h.update(); if (h.players.some(q => !Number.isFinite(q.x) || !Number.isFinite(q.y) || !Number.isFinite(q.hp))) bad++; }
    return { inBundle: GS.files.includes(file), errors: GS.errors.length, imported, exported, stillHere, onlyData, game, iso, isoErr, golden, bad, pushStale: /^function pushStale\(/m.test(html) };
  });
  check('M2-ENG-01z: meleeKB, setKB, hitlagFrames, staledDamage, sleepFrames, buryFrames, freezeFrames and stunFrames live in src/sim/hit.js (`export function`), which imports only from ../data/ modules and runs on its own (loaded without index.html it gives the same outputs on the test grid: golden 8d915f3244ea1504); index.html imports the 8 on one line and declares none of them (pushStale stays); the game gives the same outputs; a 600-update level-9 CPU match stays finite',
    !!R && R.inBundle && R.errors === 0 && R.imported && R.exported && R.stillHere.length === 0 && R.onlyData && R.game === golden && R.iso === golden && R.bad === 0 && R.pushStale, JSON.stringify(R));
}

// ---------- 362. ROADMAP M2-ENG-01aa: the binding lists join src/data/input.js (spec run 2026-12-21 08:30) ----------
// Measured at ff8895e: BIND_ACTIONS, BIND_SETS / BIND_SET_NAMES and PAD_BIND_ACTIONS are constant lists (never assigned or pushed to;
// grep), read by the KEYS screen and sanitizeSettings. The BIND_SETS line also declares the KEYS-screen state `let bindSet = '1p',
// bindCapture = null, controlsOpen = false;`, which stays in index.html (it is written). Golden = dataHash of the 4 names at ff8895e.
{
  const R = dataMoveL('src/data/input.js', ['BIND_ACTIONS', 'BIND_SETS', 'BIND_SET_NAMES', 'PAD_BIND_ACTIONS'], '643fdf7349dcd4eb');
  const keep = tryVal(() => /^export const KEYMAP_1P = /m.test(fs.readFileSync(path.join(__dirname, '..', 'src/data/input.js'), 'utf8')));
  const state = /^let bindSet = '1p', bindCapture = null, controlsOpen = false;/m.test(html) && /^function refreshControls\(/m.test(html) && /^function activeKeymap\(/m.test(html);
  const first = html.split('\n').some(l => l === "import { KEYMAP_1P, KEYMAPS_2P, PAD_LAYOUTS } from './src/data/input.js';");
  check('M2-ENG-01aa: BIND_ACTIONS, BIND_SETS, BIND_SET_NAMES and PAD_BIND_ACTIONS are appended to src/data/input.js (KEYMAP_1P .. PAD_LAYOUTS stay there), imported on a second import line from it, declared nowhere in index.html (`let bindSet = \'1p\', bindCapture = null, controlsOpen = false;` starts its own line, activeKeymap / refreshControls stay); the data is unchanged (golden 643fdf7349dcd4eb); a 600-update CPU match stays finite',
    dataMoveOk(R) && keep === true && state && first, JSON.stringify(Object.assign({ keep, state, first }, R)));
}

// ---------- 363. ROADMAP M2-ENG-01ab: the movement / stage-body / input-timing constants join src/data/const.js (spec run 2026-12-21 08:30) ----------
// Measured at ff8895e: the 11 names below are declared with `const` in index.html and never assigned (grep). They go into const.js
// right under MELEE_SCALE (its first line after M2-ENG-01v), so this item waits only for 01v, not for 01w-y. Golden = dataHash at ff8895e.
const CONST_AB = ['MOONWALK_ACCEL', 'MOONWALK_CAP', 'MOONWALK_MAX', 'STAGE_DEPTH', 'BODY_HALF_W', 'WALL_BOUNCE', 'SLOPE_SNAP', 'SQUAT_FRAMES', 'STANDUP_FRAMES', 'HEAVY_HOLD', 'DJ_CANCEL'];
{
  const R = dataMoveL('src/data/const.js', CONST_AB, '670909993868c334'), keep = constKeep(CONST_V);
  const first = tryVal(() => /^export const MELEE_SCALE = /.test(fs.readFileSync(path.join(__dirname, '..', 'src/data/const.js'), 'utf8')));
  const fns = ['surfaceY', 'deriveState', 'heavyOf'].every(n => new RegExp('^function ' + n + '\\(', 'm').test(html)) && /^let stageForm = /m.test(html);
  check('M2-ENG-01ab: MOONWALK_ACCEL .. DJ_CANCEL (11 names on 7 lines: the moonwalk line, STAGE_DEPTH / BODY_HALF_W, WALL_BOUNCE, SLOPE_SNAP, SQUAT_FRAMES / STANDUP_FRAMES, HEAVY_HOLD, DJ_CANCEL) go into src/data/const.js right under MELEE_SCALE (still its first line; part v\'s names stay), imported on their own line, declared nowhere in index.html (surfaceY, deriveState, heavyOf, `let stageForm` stay); the data is unchanged (golden 670909993868c334); a 600-update CPU match stays finite',
    dataMoveOk(R) && keep === true && first === true && fns, JSON.stringify(Object.assign({ keep, first, fns }, R)));
}

// ---------- 364. ROADMAP M2-MECH-01c: the crawl pose (spec run 2026-12-21 08:30) ----------
// Measured at ff8895e: a crawling Zip (FIGHTERS crawl 1.2, S + D) uses the crouch stance: hips dropped 20, feet still (near-hip angle
// range 0 over 15 updates), body tilt 14, head at -40; nothing tells a crawl from a crouch. Spec: isCrawling(p) (exact name); a crawl
// stance GROUND_STANCE.crawl = { near: 16, far: -16, drop: 24 } (right after `crouch`); the feet swing +-10 with p.animT; body tilt
// 24 x facing, head -36 (estimates, GDD deviations "Crawl"). The pose is sim state (p.leg feeds hurtCapsule), so the crawling hurtbox
// sits lower: its head end must be at least 3 units lower than the crouching one's. Crouching (no side) and Stick (no crawl) unchanged.
{
  const run = (f, crawl, side) => tryVal(() => {
    const g = boot(); if (crawl) g.FIGHTERS[f].crawl = crawl;
    g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', level: 1, stage: 'battlefield' } }); g.setCpu(false); ground(g);
    const a = p(g, 0); a.x = 600; a.facing = 1; p(g, 1).x = 1100;
    let lo = 1e9, hi = -1e9, crawlN = 0, drop = 0, tilt = 0, headY = 0, capY = 0;
    for (let i = 0; i < 40; i++) { g.keys.KeyS = true; if (side) g.keys[side] = i >= 10; g.update();
      if (i >= 25) { lo = Math.min(lo, a.leg.nH); hi = Math.max(hi, a.leg.nH); const ic = g.opt('typeof isCrawling === "function" ? isCrawling : null'); if (ic && ic(a)) crawlN++; } }
    drop = +a.leg.drop.toFixed(2); const bp = g.opt('bodyPose')(a); tilt = bp.tilt; headY = bp.headY; capY = +g.opt('hurtCapsule')(a).y2.toFixed(2);
    for (const k in g.keys) g.keys[k] = false;
    return { range: +(hi - lo).toFixed(2), crawlN, drop, tilt, headY, capY, y: +a.y.toFixed(2) };
  });
  const st = tryVal(() => JSON.stringify(boot().opt('GROUND_STANCE').crawl || null));
  const R = { zip: run('zip', 1.2, 'KeyD'), zipStill: run('zip', 1.2, null), stick: run('stick', 0, 'KeyD'), st };
  check('M2-MECH-01c: a Zip with crawl 1.2 crawling (S + D) has isCrawling true on updates 25-39, hips dropped 24 (+-0.5), the near leg swinging (hip angle range > 10 deg over 15 updates), body tilt 24 and head -36, and a hurtbox head end at least 3 units lower than when it crouches still; crouching still (S only) and Stick on S + D keep the crouch pose (drop 20, tilt 14, head -40, never crawling); GROUND_STANCE.crawl = { near: 16, far: -16, drop: 24 }',
    !!R.zip && !!R.zipStill && !!R.stick && R.zip.crawlN === 15 && Math.abs(R.zip.drop - 24) <= 0.5 && R.zip.range > 10 && R.zip.tilt === 24 && R.zip.headY === -36 && R.zip.capY - R.zipStill.capY >= 3
      && R.zipStill.crawlN === 0 && Math.abs(R.zipStill.drop - 20) <= 0.5 && R.zipStill.tilt === 14 && R.zipStill.headY === -40
      && R.stick.crawlN === 0 && Math.abs(R.stick.drop - 20) <= 0.5 && R.stick.tilt === 14 && R.st === '{"near":16,"far":-16,"drop":24}', JSON.stringify(R));
}

// ---------- 349. ROADMAP M2-MECH-04a: charge storage for a special (spec run 2026-12-20 08:30) ----------
// Measured at 0124956: no move can store a charge (no `charge` data is read; keyboard / pad B starts the special on the press and it
// fires at once). Melee (Samus charge shot, DK giant punch): B starts the charge, B need not be held; shield / roll / spot dodge / jump
// or leaving the ground store the level reached and end the charge; a full charge stores itself; B during the charge fires at the
// current level; B with a stored charge fires it at once and empties the store. Spec: move data `charge: { max, store: true }` plus
// `chargeFrame`; p.storedCharge (updates charged, 0..max); the shot's chargeMult = 1 + CHARGE_BONUS x level / max. Test move: Stick's
// nspecial given chargeFrame 4 and charge { max: 60, store: true } (real keys: KeyK = B, KeyL = shield, KeyI = jump).
{
  const R = tryVal(() => {
    const mk = store => { const g = boot(1280, 720, { realKeys: true });
      if (store) g.FIGHTERS.stick.moves = Object.assign({}, g.FIGHTERS.stick.moves, { nspecial: { chargeFrame: 4, charge: { max: 60, store: true } } });
      g.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick', level: 1, stage: 'battlefield' } }); g.setCpu(false); ground(g);
      const a = p(g, 0); a.x = 600; a.facing = 1; p(g, 1).x = 1150; return { g, a }; };
    const tap = (g, k) => { g.keys[k] = true; g.update(); g.keys[k] = false; };
    const idle = (g, n) => { for (let i = 0; i < n; i++) g.update(); };
    const startCharge = (g, a) => { tap(g, 'KeyK'); for (let i = 0; i < 20; i++) { if (a.pending && a.pending.store) return i; g.update(); } return -1; };
    const fire = (g, a) => { g.keys.KeyK = true; g.update(); g.keys.KeyK = false; return { type: a.attackType, mult: +(a.chargeMult || 0).toFixed(4), store: a.storedCharge || 0 }; };
    const out = {};
    // shield stores, the next B fires the stored level, the store empties
    { const { g, a } = mk(true); out.wait = startCharge(g, a); idle(g, 29); g.keys.KeyL = true; g.update(); out.shStore = a.storedCharge; out.shPending = !!a.pending;
      let sh = 0; for (let i = 0; i < 3; i++) { if (a.shielding) sh++; g.update(); } out.shielded = sh > 0; g.keys.KeyL = false; idle(g, 30);
      out.shFire = fire(g, a); idle(g, 60); out.again = startCharge(g, a) >= 0 ? a.pending.c : -1; }
    // a full charge stores itself (60) and frees the player; B fires at x1.367
    { const { g, a } = mk(true); startCharge(g, a); idle(g, 75); out.full = { store: a.storedCharge, pending: !!a.pending, free: !a.attackType }; out.fullFire = fire(g, a); }
    // B during the charge fires at the current level and stores nothing
    { const { g, a } = mk(true); startCharge(g, a); idle(g, 19); out.bFire = fire(g, a); }
    // jump stores and jumps
    { const { g, a } = mk(true); startCharge(g, a); idle(g, 19); g.keys.KeyI = true; g.update(); out.jStore = a.storedCharge; let up = 0;
      for (let i = 0; i < 8; i++) { if (a.jumpsquat > 0 || !a.onGround) up++; g.update(); } g.keys.KeyI = false; out.jumped = up > 0; }
    // guard: an nspecial without charge data never charges and fires at x1
    { const { g, a } = mk(false); tap(g, 'KeyK'); let st = 0; for (let i = 0; i < 30; i++) { if (a.pending && a.pending.store) st++; if (a.attackType === 'nspecial' && a.chargeMult !== 1) st += 100; g.update(); } out.plain = st; }
    return out;
  });
  const near = (v, t, e) => typeof v === 'number' && Math.abs(v - t) <= e, B = 0.367;
  check('M2-MECH-04a: a special with charge { max: 60, store: true } charges on a B tap (pending.store within 20 updates); shield after 30 updates stores 29-31 and shields; the next B fires nspecial at chargeMult 1 + CHARGE_BONUS x stored / 60 and empties the store (a new charge starts from 0); a full charge stores 60 and frees the player, then B fires at 1.367; B after 20 updates fires at about 1.122 and stores nothing; jump after 20 updates stores 19-21 and jumps',
    !!R && R.wait >= 0 && R.wait <= 8 && R.shStore >= 29 && R.shStore <= 31 && !R.shPending && R.shielded
      && R.shFire.type === 'nspecial' && near(R.shFire.mult, 1 + B * R.shStore / 60, 0.0015) && R.shFire.store === 0 && R.again === 1
      && R.full.store === 60 && !R.full.pending && R.full.free && R.fullFire.type === 'nspecial' && near(R.fullFire.mult, 1 + B, 0.0015)
      && R.bFire.type === 'nspecial' && near(R.bFire.mult, 1 + B * 20 / 60, B / 60 + 0.0015) && R.bFire.store === 0
      && R.jStore >= 19 && R.jStore <= 21 && R.jumped, JSON.stringify(R));
  check('M2-MECH-04a (guard): an nspecial with no charge data never enters a stored charge and fires at chargeMult 1 (keyboard B on the press)', !!R && R.plain === 0, JSON.stringify(R && R.plain));
}


// ---------- 365. ROADMAP M4-DET-03b: the fast snapshot ring (Harper's draft, rewritten at spec run 2026-12-21 14:30) ----------
// Measured at dfcdfa2: snapshot() / restore(snap) (M4-DET-03a) deep-copy through JSON every call: 600 snapshot() + restore() pairs at
// 2 players, items and 8 projectiles take p95 0.46 ms in node (p50 0.19). Spec (exact names): SNAP_RING = 16 preallocated slots in
// snapRing; snapshotRing() copies the sim state into the next slot with copyInto(dst, src, skip) (reusing the slot's objects and
// arrays, no JSON) and returns the slot index; restoreFrom(i) copies slot i back INTO the live objects (players, projectiles, items,
// platforms, training, inState: never aliasing the slot). The state hash here sorts keys (copyInto may keep the live key order).
// Speed is measured against the JSON path in the same process (machine-independent): ring p95 <= 0.5 x JSON p95 (best of 3 rounds).
{
  const sortK = v => Array.isArray(v) ? v.map(sortK) : (v && typeof v === 'object') ? Object.keys(v).sort().reduce((o, k) => (o[k] = sortK(v[k]), o), {}) : v;
  const R = tryVal(() => {
    const g = boot(1280, 720, { noStart: true, realKeys: true });
    g.startMatch({ countdown: 0, settings: { stage: 'craneyard', items: 'veryhigh', hazards: true, cpuLevel: 9 } }); g.setCpu(true);
    const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyI', 'KeyZ'];
    const script = i => { const r = ((i * 2654435761) >>> 0) % 97; for (const k of K) g.keys[k] = false; if (r < 70) g.keys[K[r % K.length]] = true; if (r % 5 === 0) g.keys[K[(r >> 2) % K.length]] = true; };
    for (let i = 0; i < 600; i++) { script(i); g.update(); }
    const sp = g.opt('spawnProjectile'); for (let i = 0; i < 8; i++) sp(g.players[0], { x: 500 + 40 * i, y: 200, vx: 0.5, vy: 0, life: 5000 });
    const sr = g.opt('snapshotRing'), rf = g.opt('restoreFrom'), ring = g.opt('snapRing'), N = g.opt('SNAP_RING'), snapF = g.opt('snapshot'), rest = g.opt('restore');
    if (typeof sr !== 'function' || typeof rf !== 'function') return { snapshotRing: typeof sr, restoreFrom: typeof rf, N };
    const st = () => dataHash(sortK({ pl: g.players.map(q => { const o = Object.assign({}, q); delete o.s; delete o.trail; return o; }), it: g.opt('items'), pr: g.opt('projectiles'), pf: g.opt('platforms'),
      v: g.opt('[matchFrames, frame, slowmo, countdown, matchState, itemLastF, cpuRng[0].s, cpuRng[1].s, itemRng.s]') }));
    const run = f => { for (let i = 600; i < 900; i++) { f(i); g.update(); } return st(); };
    const JS = JSON.stringify, JP = JSON.parse; let jn = 0;
    const counted = fn => { JSON.stringify = (...a) => { jn++; return JS(...a); }; JSON.parse = (...a) => { jn++; return JP(...a); }; try { return fn(); } finally { JSON.stringify = JS; JSON.parse = JP; } };
    const p0 = g.players[0], pre = dataHash(sortK(snapF()));
    const k = counted(() => sr()), ref = ring && ring[k] && ring[k].players && ring[k].players[0];
    const h1 = run(script);
    counted(() => rf(k)); const back = dataHash(sortK(snapF())), alias = g.opt('projectiles') === ring[k].projectiles || g.opt('items') === ring[k].items || g.opt('platforms') === ring[k].platforms;
    const h2 = run(script);
    for (let i = 0; i < N - 1; i++) { g.update(); counted(() => sr()); }   // 15 more writes fill the other slots, slot k untouched
    counted(() => rf(k)); const h2b = run(script);
    rf(k); const h4 = run(i => script(i + 1));
    const k2 = sr(), reuse = k2 === k && ring[k].players[0] === ref;   // the 16th write after k wraps onto k and reuses its objects
    rf(k);
    const time = f => { const t = []; for (let i = 0; i < 600; i++) { const a = process.hrtime.bigint(); f(); t.push(Number(process.hrtime.bigint() - a) / 1e6); } t.sort((x, y) => x - y); return t[569]; };
    const ringP95 = Math.min(time(() => rf(sr())), time(() => rf(sr())), time(() => rf(sr())));
    const jsonP95 = Math.min(time(() => rest(snapF())), time(() => rest(snapF())), time(() => rest(snapF())));
    return { N, len: Array.isArray(ring) ? ring.length : null, k, h1, h2, h2b, other: h4 !== h1, same: pre === back, alias, jn, reuse, keep: g.players[0] === p0,
      items: g.opt('items').length, proj: g.opt('projectiles').length, ringP95: +ringP95.toFixed(4), jsonP95: +jsonP95.toFixed(4) };
  });
  todo('M4-DET-03b: SNAP_RING = 16 slots in snapRing; snapshotRing() at update 600 of a Crane Yard match (items, hazards, level 9 CPU, scripted P1, 8 projectiles) and restoreFrom(slot) give the same state as snapshot() saw and the same next-300-update hash, also after 15 more ring writes; other inputs give another hash; no JSON call in either; the live arrays never alias the slot; the 16th write reuses the slot\'s objects; the player objects stay; 600 ring pairs have p95 <= 0.5 x the snapshot() + restore() p95',
    !!R && R.N === 16 && R.len === 16 && !!R.h1 && R.h1 === R.h2 && R.h1 === R.h2b && R.other && R.same && !R.alias && R.jn === 0 && R.reuse && R.keep && R.ringP95 <= 0.5 * R.jsonP95, JSON.stringify(R));
}

// ---------- 366-367. ROADMAP M2-STG-08c / 08e: several solid stage bodies (Harper's draft, rewritten at spec run 2026-12-21 14:30) ----------
// Measured at dfcdfa2: getPlatforms builds exactly one solid body from S.main (platforms[0]); the collision loop already treats every
// `main` platform as solid (walls, ceiling), but the ledge loop, ledgeSide (WORLD_W / 2), ledge jump / getup (main.y, main.x), the roll
// edge stop and the wall-tech jump all read platforms[0]. Spec: S.bodies = [{ dx, dy, w, depth, ledges }] adds solid bodies after the
// main one (dx from the main stage's left edge, dy above its top, like plats); p.ledgeBody (exact) = the platforms index of the body
// whose ledge p holds. Test stage: main w 600 (x 500..1100, top 612), one body dx 700, dy -60, w 200, depth 120, ledges [true, false]
// (x 1200..1400, top 672). platforms[0] stays the main body (blastZone, spawns, respawn, CPU read it).
const multiBody = (extra = {}) => { const g = boot(1280, 720, { noStart: true }); const S = g.opt('STAGES');
  S.twobody = { name: 'T', blast: S.battlefield.blast, main: { w: 600, ledges: [true, true] }, spawns: [-100, 100, -50, 50], bodies: [{ dx: 700, dy: -60, w: 200, depth: 120, ledges: [true, false] }], plats: [] };
  g.startMatch({ countdown: 0, settings: Object.assign({ p1: 'stick', p2: 'stick', stage: 'twobody' }, extra) }); g.setCpu(false); return g; };
const dropAt = (q, x, y) => Object.assign(q, { x, y, prevX: x, prevY: y, vx: 0, vy: 2, kbVx: 0, kbVy: 0, onGround: false, ledge: false, action: null, attackFrame: 0, hitstun: 0, tumble: false, helpless: false, noLedgeT: 0, pending: null, jumpsquat: 0 });
{
  const R = tryVal(() => {
    const out = {};
    { const g = multiBody(), pf = g.platforms(), M = pf.filter(q => q.main), B = M[1] || {};
      out.mains = M.length; out.first = pf[0].main && pf[0].x === 500 && pf[0].w === 600;
      out.body = [B.x, B.y, B.w, B.h, B.depth, B.soft, JSON.stringify(B.ledges), pf.indexOf(B)];
      const bf = boot(1280, 720, { noStart: true }); bf.startMatch({ countdown: 0, settings: { stage: 'battlefield' } }); out.bfMains = bf.platforms().filter(q => q.main).length; }
    // P2 hangs on the main body's left ledge, then P1 grabs the body's left ledge (same side -1, another body)
    const hang = () => { const g = multiBody(), a = p(g, 0), b = p(g, 1);
      dropAt(b, 490, 617); for (let i = 0; i < 10 && !b.ledge; i++) g.update();
      dropAt(a, 1190, 677); let n = -1; for (let i = 0; i < 10 && n < 0; i++) { g.update(); if (a.ledge) n = i; }
      return { g, a, b, n }; };
    { const { g, a, b, n } = hang(); out.grab = { n, bLedge: b.ledge, x: a.x, y: a.y, body: a.ledgeBody, side: tryVal(() => g.opt('ledgeSide')(a)), facing: a.facing }; }
    // getup from the body's ledge: lands on the body
    { const { g, a, n } = hang(); let gr = null;
      if (n >= 0) { for (let i = 0; i < 8; i++) g.update(); g.keys.KeyD = true; g.update(); g.keys.KeyD = false; for (let i = 0; i < 70; i++) g.update(); gr = { ground: a.onGround, x: +a.x.toFixed(1), y: +a.y.toFixed(1), act: a.action && a.action.type }; }
      out.getup = gr; }
    // ledge jump from the body's ledge rises from the body's own top (y0 -> body top - 50 = 622)
    { const { g, a, n } = hang(); let yEnd = null, seen = false;
      if (n >= 0) { for (let i = 0; i < 8; i++) g.update(); g.keys.KeyI = true;   // the update the action ends sets y = target and skips physics
        for (let i = 0; i < 30; i++) { g.update(); g.keys.KeyI = false; if (a.action && a.action.type === 'ledgejump') seen = true; else if (seen && yEnd === null) yEnd = +a.y.toFixed(2); } }
      out.ljump = { seen, yEnd }; }
    // the body's right ledge is not grabbable (ledges [true, false])
    { const g = multiBody(), a = p(g, 0); dropAt(a, 1410, 677); let got = false; for (let i = 0; i < 30; i++) { g.update(); if (a.ledge) got = true; } out.rightGrab = got; }
    // the body's left wall stops a player moving into it below its top
    { const g = multiBody(), a = p(g, 0); dropAt(a, 1170, 760); a.vy = 0; let maxX = 0; for (let i = 0; i < 6; i++) { a.vx = 6; g.update(); maxX = Math.max(maxX, a.x); } out.wallX = +maxX.toFixed(1); }
    // 600 updates of a level 9 CPU match on the stage stay finite
    { const g = multiBody({ cpuLevel: 9 }); g.setCpu(true); let bad = 0; for (let i = 0; i < 600; i++) { g.update(); if (g.players.some(q => !Number.isFinite(q.x) || !Number.isFinite(q.y) || !Number.isFinite(q.hp))) bad++; } out.bad = bad; out.bz = tryVal(() => Object.values(g.opt('blastZone()')).every(Number.isFinite)); }
    return out;
  });
  const G = R && R.grab, U = R && R.getup;
  todo('M2-STG-08c: S.bodies adds a solid body after the main one (dx 700, dy -60, w 200, depth 120, ledges [true, false] -> platforms[1] = x 1200, y 672, w 200, h 18, depth 120, not soft; platforms[0] stays the main body); with P2 on the main body\'s left ledge P1 still grabs the body\'s left ledge (x 1188, y 650, ledgeBody 1, ledgeSide -1, facing 1); its getup lands on the body (y 632, x 1200-1400); its ledge jump rises from the body (y 622 when the action ends); the right ledge is never grabbed; the body\'s left wall stops at x 1190; a 600-update CPU match stays finite',
    !!R && R.mains === 2 && R.first && JSON.stringify(R.body) === JSON.stringify([1200, 672, 200, 18, 120, false, '[true,false]', 1])
      && !!G && G.n >= 0 && G.bLedge && G.x === 1188 && G.y === 650 && G.body === 1 && G.side === -1 && G.facing === 1
      && !!U && U.ground && Math.abs(U.y - 632) < 1 && U.x > 1200 && U.x < 1400 && R.ljump.seen && Math.abs(R.ljump.yEnd - 622) < 0.5
      && !R.rightGrab && R.wallX <= 1190.01 && R.bad === 0 && R.bz === true, JSON.stringify(R));
  check('M2-STG-08c (guard): Proving Grounds still has exactly one solid body', !!R && R.bfMains === 1, JSON.stringify(R && R.bfMains));
}
{
  const R = tryVal(() => {
    const out = {};
    // a roll toward the body's right edge stops at it (the player stays on the body)
    { const g = multiBody(), a = p(g, 0); Object.assign(a, { x: 1370, y: 632, prevX: 1370, prevY: 632, vx: 0, vy: 0, onGround: true, action: null }); g.update(); g.update();
      g.opt('startAction')(a, 'roll', { dir: 1 }); let maxX = 0; for (let i = 0; i < 40; i++) { g.update(); maxX = Math.max(maxX, a.x); } out.roll = { maxX: +maxX.toFixed(1), ground: a.onGround, y: +a.y.toFixed(1) }; }
    // guard: on the main body a roll still stops at its right edge (1100)
    { const g = multiBody(), a = p(g, 0); Object.assign(a, { x: 1070, y: 572, prevX: 1070, prevY: 572, vx: 0, vy: 0, onGround: true, action: null }); g.update(); g.update();
      g.opt('startAction')(a, 'roll', { dir: 1 }); let maxX = 0; for (let i = 0; i < 40; i++) { g.update(); maxX = Math.max(maxX, a.x); } out.rollMain = { maxX: +maxX.toFixed(1), ground: a.onGround }; }
    // a tumbling Stick wall-teches on the body's left wall and its wall-tech jump goes away from the body (left)
    { const g = multiBody(), a = p(g, 0); Object.assign(a, { x: 1140, y: 760, prevX: 1140, prevY: 760, vx: 0, vy: 0, kbVx: 14, kbVy: 0, onGround: false, ledge: false, action: null, attackFrame: 0, hitstun: 40, tumble: true, helpless: false, jumps: 1, noLedgeT: 60 });
      let seen = -1; for (let i = 0; i < 20 && seen < 0; i++) { g.keys.KeyL = i < 2; g.update(); if (a.action && a.action.type === 'walltech') seen = i; } g.keys.KeyL = false;
      let wj = null; if (seen >= 0) { g.keys.KeyI = true; g.update(); g.keys.KeyI = false; wj = { act: a.action && a.action.type, dir: a.wallDir, vx: +a.vx.toFixed(2), x: +a.x.toFixed(1) }; }
      out.walltech = { seen, wj }; }
    return out;
  });
  const W = R && R.walltech && R.walltech.wj;
  todo('M2-STG-08e: on a second solid body (S.bodies) a roll toward its right edge (from x 1370) stops at it (x <= 1394, still grounded at y 632), and a tumbling Stick that wall-teches on its left wall (x 1190) jumps off away from it (wallDir -1, vx about -7: <= -6.5 after air friction); on the main body the roll still stops at its edge (x <= 1094)',
    !!R && R.roll.maxX <= 1394.01 && R.roll.ground && Math.abs(R.roll.y - 632) < 1 && R.rollMain.maxX <= 1094.01 && R.rollMain.ground
      && R.walltech.seen >= 0 && !!W && W.dir === -1 && W.vx <= -6.5 && W.act !== 'walltech', JSON.stringify(R));
}

// ---------- 368-371. ROADMAP M2-ENG-01ad / ae / af / ag: the last tuning constants into src/data/ (owner decision 34b; spec run 2026-12-21 14:30) ----------
// Measured at dfcdfa2: every name below is declared once in index.html with `const` and never reassigned (grep); the tests read them only through
// g.opt. ad appends the world size and base physics to src/data/const.js (its own import line); ae appends the limb lengths to src/data/arms.js and
// src/data/legs.js (second import lines from each); af appends the move-tuning values to src/data/moves.js; ag appends the match rules to const.js after ad's lines. Goldens = dataHash at dfcdfa2.
const CONST_AD = ['WORLD_W', 'WORLD_H', 'BLAST_TOP', 'gravity', 'maxFall', 'fastFall', 'groundFriction', 'airFriction', 'walkSpeed', 'dashSpeed', 'fullJump', 'shortHop', 'doubleJump', 'airMax', 'airAccel'];
{
  const R = dataMoveL('src/data/const.js', CONST_AD, '4405be3936d4b641'), keep = constKeep(CONST_V.concat(CONST_W, CONST_X, CONST_Y));
  const stay = /^const MOONWALK_ACCEL = |^\/\/ M2-ENG-01ab: MOONWALK_ACCEL/m.test(html) && /^\/\/ M2-ENG-01c: the fighter data/m.test(html);
  todo('M2-ENG-01ad: WORLD_W, WORLD_H, BLAST_TOP and the 12 base physics constants gravity .. airAccel (15 lines of view/index-01.txt) are appended to src/data/const.js, imported on their own line, declared nowhere in index.html (the moonwalk line between groundFriction and airFriction is not part of this item); the data is unchanged (golden 4405be3936d4b641); a 600-update CPU match stays finite',
    dataMoveOk(R) && keep === true && stay, JSON.stringify(Object.assign({ keep, stay }, R)));
}
{
  const A = dataMoveL('src/data/arms.js', ['UPPER_ARM', 'FOREARM'], 'aed9c2c7c599349e'), L = dataMoveL('src/data/legs.js', ['THIGH', 'SHIN'], 'ac56d44fae3da3b2');
  const stay = /^const clampE = /m.test(html) && /^const clampK = /m.test(html) && /^const POSE_VIEW_LIST = /m.test(html);
  todo('M2-ENG-01ae: UPPER_ARM / FOREARM are appended to src/data/arms.js and THIGH / SHIN to src/data/legs.js, each pair imported on a second import line from its module, declared nowhere in index.html (`const clampE`, `const clampK`, POSE_VIEW_LIST stay); the data is unchanged (goldens aed9c2c7c599349e / ac56d44fae3da3b2); a 600-update CPU match stays finite',
    dataMoveOk(A) && dataMoveOk(L) && stay, JSON.stringify({ A, L, stay }));
}
{
  const R = dataMoveL('src/data/moves.js', ['REACH', 'STEP_IN', 'JAB_END', 'SLIDE_HIT', 'KO_CREDIT_FRAMES', 'KO_CREDIT_GROUND'], '4eb135d5bb54d818');
  const stay = /^function hitCircle\(/m.test(html) && /^function creditHit\(/m.test(html) && /^const SPECIAL_COLOR = /m.test(html) && /^let effects = /m.test(html) && /^function activeHitboxes\(/m.test(html);
  todo('M2-ENG-01af: REACH, STEP_IN, JAB_END, SLIDE_HIT and KO_CREDIT_FRAMES / KO_CREDIT_GROUND are appended to src/data/moves.js (its tables stay), imported on a second import line from it, declared nowhere in index.html (hitCircle, creditHit, activeHitboxes, SPECIAL_COLOR, `let effects` stay); the data is unchanged (golden 4eb135d5bb54d818); a 600-update CPU match stays finite',
    dataMoveOk(R) && stay, JSON.stringify(Object.assign({ stay }, R)));
}

{
  const R = dataMoveL('src/data/const.js', ['START_STOCKS', 'TIME_LIMIT'], 'c21057f68849d2f5'), keep = constKeep(CONST_V.concat(CONST_W, CONST_X, CONST_Y, CONST_AD));
  const stay = /^const VERSION = /m.test(html) && /^let matchFrames = /m.test(html) && /^let goFlash = /m.test(html);
  todo('M2-ENG-01ag: START_STOCKS and TIME_LIMIT (the match rules: 4 stocks, 8:00) are appended to src/data/const.js after part ad\'s lines, imported on their own line, declared nowhere in index.html (VERSION, `let goFlash`, `let matchFrames` stay); the data is unchanged (golden c21057f68849d2f5); a 600-update CPU match stays finite',
    dataMoveOk(R) && keep === true && stay, JSON.stringify(Object.assign({ keep, stay }, R)));
}

console.log(`\n${passes} passed, ${failures} failed` + (todoPass + todoFail ? `; todo ${todoPass}/${todoPass + todoFail} (assigned items, not counted)` : ''));
if (failures) process.exitCode = 1;

// Input latency audit (reviewer tool, ROADMAP M0-INPUT-01; needs Playwright + Chromium). Run: node tools/latency-check.js [path/to/index.html]
// Two measurements per input path:
//   A (timing): real frame loop, events at random points between frames -> updates / render() calls until P1's state changes.
//   B (picture): frame loop stopped and Math.random seeded, update() + render() stepped by hand -> first update whose canvas
//      differs from an identical run without the input. "tap" releases after 2 updates, "hold" keeps the input down.
// Does not include OS, touchscreen, controller or display delay.
const path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { console.log('SKIP: playwright not installed'); process.exit(0); }
const file = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
const TRIALS = 25, FRAMES = 30;
// M2-ENG-01 step 1 (spec run 2026-12-18 14:30): this tool wraps window.update / window.render, which only exists while the game is a
// classic script. A module page (M2-ENG-01a on) needs an in-scope hook through tools/page-server.js's __sm: rewrite before the next audit.
if (/<script[^>]*type\s*=\s*["']?module/i.test(require('fs').readFileSync(file.slice(7), 'utf8'))) { console.log('SKIP: module page; latency-check.js still needs its module-form rewrite (ROADMAP M2-ENG-01 notes)'); process.exit(0); }
(async () => {
  const b = await chromium.launch(); const errs = [];
  async function open(manual) {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(m => {
      const btn = () => ({ pressed: false, value: 0 });
      window.__pad = { connected: true, mapping: 'standard', index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, btn) };
      navigator.getGamepads = () => [window.__pad];
      if (m) { let s = 1; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; window.requestAnimationFrame = () => 0; }
    }, manual);
    await pg.goto(file); await pg.waitForTimeout(manual ? 100 : 300);
    await pg.evaluate(() => { startMatch({ countdown: 0 }); cpuEnabled = false; });
    const cdp = await ctx.newCDPSession(pg);
    return { ctx, pg, cdp };
  }
  function makePaths({ pg, cdp }) {
    const center = id => pg.evaluate(i => { const q = document.getElementById(i).getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }, id);
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
    const keyPath = (name, key) => ({ name, type: 'keydown', down: () => pg.keyboard.down(key), up: () => pg.keyboard.up(key) });
    const tapPath = (name, id) => ({ name, type: 'touchstart', down: async () => touch('touchStart', [await center(id)]), up: () => touch('touchEnd', []) });
    const dragPath = (name, id, dx, dy) => { let c; return { name, type: 'touchmove', pre: async () => { c = await center(id); await touch('touchStart', [c]); },
      down: () => touch('touchMove', [{ x: c.x + dx, y: c.y + dy }]), up: () => touch('touchEnd', []) }; };
    const padPath = (name, set) => ({ name, pad: true, down: jitter => pg.evaluate(([s, j]) => new Promise(r => { const go = () => { const [kind, i, v] = s, p = window.__pad;
      if (kind === 'axis') p.axes[i] = v; else p.buttons[i] = { pressed: v > 0.5, value: v }; if (window.__L) window.__L.mark(); r(); }; if (j) setTimeout(go, Math.random() * 17); else go(); }), [set, !!jitter]),
      up: () => pg.evaluate(() => { const p = window.__pad; p.axes.fill(0); p.buttons = p.buttons.map(() => ({ pressed: false, value: 0 })); }) });
    return [
      keyPath('keyboard walk (D)', 'KeyD'), keyPath('keyboard jump (W)', 'KeyW'), keyPath('keyboard attack (J)', 'KeyJ'), keyPath('keyboard shield (L)', 'KeyL'), keyPath('keyboard special (K)', 'KeyK'),
      tapPath('touch attack button', 'attack'), tapPath('touch jump button', 'jbtn'), tapPath('touch shield button', 'shield'),
      dragPath('touch joystick drag', 'joystick', 45, 0), dragPath('touch C-stick drag', 'czone', 40, 0),
      padPath('pad A button', ['button', 0, 1]), padPath('pad jump button (X / Y)', ['button', 1, 1]), padPath('pad stick right', ['axis', 0, 1]), padPath('pad trigger', ['button', 7, 1]),
    ];
  }
  const names = makePaths({}).map(q => q.name);

  // B: picture
  async function frames(idx, release) {
    const o = await open(true); const q = idx < 0 ? null : makePaths(o)[idx];
    await o.pg.evaluate(() => { for (let i = 0; i < 150; i++) { update(); render(); } });
    if (q) { if (q.pre) await q.pre(); await q.down(false); }
    const out = [];
    for (let i = 1; i <= FRAMES; i++) {
      out.push(await o.pg.evaluate(() => { update(); render(); return document.querySelector('canvas').toDataURL(); }));
      if (q && i === release) await q.up();
    }
    await o.ctx.close(); return out;
  }
  const control = await frames(-1), again = await frames(-1);
  if (control.some((f, i) => f !== again[i])) { console.log('FAIL: two control runs differ, picture test is not deterministic'); process.exit(1); }
  const picture = {};
  for (let i = 0; i < names.length; i++) {
    const first = async release => { const f = await frames(i, release), n = f.findIndex((v, k) => v !== control[k]); return n < 0 ? null : n + 1; };
    picture[names[i]] = { tap: await first(2), hold: await first(0) };
    console.log('picture ' + JSON.stringify([names[i], picture[names[i]]]));
  }

  // A: timing
  const o = await open(false), pg = o.pg; await pg.waitForTimeout(2500);
  await pg.evaluate(async () => {
    const L = window.__L = { steps: 0, renders: 0, ev: null, out: null, perFrame: [], last: 0 };
    const up = window.update, rd = window.render, raf = () => new Promise(r => requestAnimationFrame(r));
    const P = players[0], idle = new Set(); let prev = JSON.stringify(P);
    for (let i = 0; i < 90; i++) { await raf(); const a = JSON.parse(prev), c = JSON.parse(JSON.stringify(P)); for (const k in c) if (JSON.stringify(a[k]) !== JSON.stringify(c[k])) idle.add(k); prev = JSON.stringify(P); }
    const sig = () => JSON.stringify(P, (k, v) => (idle.has(k) ? undefined : v));
    L.arm = () => { L.before = sig(); L.ev = null; L.out = null; };
    L.mark = () => { if (L.before && !L.ev) L.ev = { steps: L.steps, renders: L.renders, t: performance.now() }; };
    window.update = function () { L.steps++; return up.apply(this, arguments); };
    window.render = function () {
      rd.apply(this, arguments); L.renders++;
      L.perFrame.push(L.steps - L.last); L.last = L.steps;
      if (L.ev && !L.out && sig() !== L.before) L.out = { steps: L.steps - L.ev.steps, renders: L.renders - L.ev.renders, ms: performance.now() - L.ev.t };
    };
    for (const type of ['keydown', 'touchstart', 'touchmove']) window.addEventListener(type, e => { if (type === L.type) L.mark(); }, { capture: true, passive: true });
  });
  for (const q of makePaths(o)) {
    const got = []; let miss = 0;
    for (let k = 0; k < TRIALS; k++) {
      await pg.evaluate(() => { const P = players[0]; P.x = 560; P.vx = 0; P.facing = 1; }); await pg.waitForTimeout(150);
      if (q.pre) { await q.pre(); await pg.waitForTimeout(60); }
      await pg.evaluate(t => { window.__L.type = t || null; window.__L.arm(); }, q.type);
      await pg.waitForTimeout(Math.random() * 34);
      await q.down(true); await pg.waitForTimeout(100);
      const r = await pg.evaluate(() => { const L = window.__L, o = L.out; L.before = null; L.ev = null; return o; });
      if (r) got.push(r); else miss++;
      await q.up(); await pg.waitForTimeout(700);
    }
    const hist = key => { const h = {}; got.forEach(r => { h[r[key]] = (h[r[key]] || 0) + 1; }); return JSON.stringify(h); };
    const ms = got.map(r => r.ms).sort((a, c) => a - c);
    console.log('timing ' + JSON.stringify({ path: q.name, seen: got.length, miss, updates: hist('steps'), renders: hist('renders'), medianMs: ms.length ? +ms[ms.length >> 1].toFixed(1) : null, maxMs: ms.length ? +ms[ms.length - 1].toFixed(1) : null }));
  }
  console.log('updates per render: ' + await pg.evaluate(() => { const h = {}; window.__L.perFrame.forEach(n => { h[n] = (h[n] || 0) + 1; }); return JSON.stringify(h); }));
  if (errs.length) { console.log('page errors: ' + errs.join(' | ')); process.exitCode = 1; }
  await b.close();
})();

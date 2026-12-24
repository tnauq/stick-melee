// Somebody curious (1.0.1): taps whatever he sees, in a real page, and first of all what he has tapped least; what breaks is told with the taps before it.
//   node tools/curious.js [--taps=3000] [--size=844x390] [--save=all | fresh | half | map] [--seed=1] [--tree=DIR]     (playwright: npm root -g on NODE_PATH; about a minute per 3000 taps on two cores)
// --save = the save file he starts with: everything open, nothing, every second thing, the whole map won. Matches are cut short, he pauses them, leaves them, loses them. Exit code 1 when anything broke.
const path = require('path'), { chromium } = require('playwright'), arg = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '=' + d).split('=').slice(1).join('='), TREE = path.resolve(arg('tree', path.join(__dirname, '..'))), N = +arg('taps', 3000), [w, h] = arg('size', '844x390').split('x').map(Number), SAVE = arg('save', 'all');
const SAVES = { fresh: '0', all: 'saveData.openAll = true', half: 'UNLOCKS.forEach((u, i) => { if (i % 2) saveData.open[u.id] = 1; })', map: 'ADVENTURE.forEach(k => { saveData.adv[k.id] = { s: 7, t: 60 }; saveData.advp[k.id] = { s: 3, t: 60 }; })' };
const where = e => String((e && e.stack) || '').split('\n').slice(1, 5).map(q => q.trim().replace(/https?:\/\/[^/]+\//, '')).join(' < ');
function walk([n, seed]) {   // runs in the page: n taps, or until something breaks
  return new Promise(done => {
    let a = seed >>> 0, bad = null, i = 0, stuck = 0; const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, S = window.__sm, log = [], C = window.taps = window.taps || {};
    const NOT = /^(y-open|n-load|n-full|st-go|y-share|n-install|cr-save|n-save)/, was = window.onerror, trace = e => String((e && e.stack) || '').split('\n').slice(1, 5).map(q => q.trim().replace(/https?:\/\/[^/]+\//, '')).join(' < '), play = k => { for (let u = 0; u < k; u++) S('update')(); };   // NOT: what opens a window of the browser
    window.onerror = (m, f, l, c, e) => { bad = bad || m + ' ' + trace(e); }; window.confirm = () => rnd() < 0.6; window.prompt = () => ['ANNA', '', 'x'.repeat(30), null][Math.floor(rnd() * 4)];
    const tap = () => {
      const L = [...document.querySelectorAll('button')].filter(e => { if (NOT.test(e.id) || e.disabled) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight; }), st = S('matchState'); stuck = st === 'playing' || !L.length ? stuck + 1 : 0;
      if (stuck > 24) { stuck = 0; log.push('(leaves)'); S('openMenu')(); return; }
      if (st === 'playing' && (!L.length || rnd() < 0.5)) { play(40); if (rnd() < 0.35) { S(`(players.slice(${rnd() < 0.7 ? 1 : 0}, ${rnd() < 0.7 ? 4 : 1}).forEach(p => { p.stocks = 1; p.x = 9000; p.y = 0; }), 0)`); log.push('(knock-out)'); } else if (rnd() < 0.3) { S('togglePause')(); log.push('(pause)'); } return; }
      if (!L.length) { if (st === 'paused') S('togglePause')(); log.push('(nothing to tap: ' + st + ')'); return; }
      const key = q => S('screen') + S('matchState') + q.id, low = Math.min(...L.map(q => C[key(q)] || 0)), P = rnd() < 0.8 ? L.filter(q => (C[key(q)] || 0) === low) : L, e = P[Math.floor(rnd() * P.length)]; C[key(e)] = (C[key(e)] || 0) + 1; log.push(e.id || e.textContent.slice(0, 12)); e.click();
    };
    const step = () => { for (let k = 0; k < 4 && i < n && !bad; k++, i++) { try { tap(); } catch (e) { bad = e.message + ' ' + trace(e); } } if (!document.getElementById('halt').classList.contains('hidden')) bad = bad || 'the game has stopped'; if (bad || i >= n) { window.onerror = was; done({ i, bad, log: log.slice(-14), at: S('screen') || S('matchState'), kinds: Object.keys(C).length }); } else setTimeout(step, 24); }; step();
  });
}
(async () => {
  const { startPageServer } = require(path.join(TREE, 'tools/page-server.js')), srv = await startPageServer(path.join(TREE, 'index.html')), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true })).newPage(), errs = [], found = new Set(); pg.on('pageerror', e => errs.push(e.message + ' ' + where(e))); pg.on('dialog', d => d.accept().catch(() => 0));
  const open = async () => { await pg.goto(srv.url); await pg.waitForFunction(() => document.getElementById('start').classList.contains('ready')); await pg.evaluate(js => { window.__sm(`(${js}, settings.flatStage = true, settings.quality = 'low', settings.sound = false, 0)`); document.getElementById('st-go').click(); }, SAVES[SAVE]); await pg.waitForTimeout(400); };
  await open(); let n = 0, seed = +arg('seed', 1), kinds = 0;
  while (n < N) { const r = await pg.evaluate(walk, [Math.min(400, N - n), seed++]); n += r.i; kinds = Math.max(kinds, r.kinds); const m = r.bad || errs[0]; if (!m) continue; const k = m.replace(/\d+/g, '#').slice(0, 120); if (!found.has(k)) { found.add(k); console.log(`BROKEN after ${n} taps (${r.at}): ${m.slice(0, 420)}\n   ${r.log.join(' > ')}`); } errs.length = 0; await open(); }
  console.log(`${found.size ? 'BROKEN' : 'OK'}: ${n} taps on ${kinds} different buttons, ${w}x${h}, save "${SAVE}": ${found.size} faults`); await b.close(); srv.close(); process.exit(found.size ? 1 : 0);
})();

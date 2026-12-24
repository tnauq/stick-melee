// The same match everywhere (ROADMAP M4-DET-06): three seeded matches of three minutes in Node and in every browser engine that is installed; every ten seconds a checksum, and all of them have to agree to the last digit.
//   node tools/same-match.js [path/to/index.html]      exits 1 when two of them differ and says where; without Playwright only Node runs, which compares nothing (exit 0, said so)
// guard-and-deploy.yml runs it on every push; an online match and a replay are played again from presses alone, so a difference here means two players see two matches.
const fs = require('fs'), path = require('path'), repo = path.resolve(__dirname, '..');
const STEPS = 10800, MARK = 600, GAMES = {
  'two, Fountain Steps': { slots: ['stick', 'volt'], stage: 'fountain', items: 'off', hazards: false },
  'four with items, Crane Yard': { slots: ['blade', 'puff', 'twins', 'mimic'], stage: 'craneyard', items: 'high', hazards: true },
  'three, Lava Temple': { slots: ['hook', 'shroom', 'slick'], stage: 'lavatemple', items: 'medium', hazards: true },
};
const code = G => `(() => { const was = Math.random; let r = 99; Math.random = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; }; startMatch({ countdown: 0, slots: ${JSON.stringify(G.slots.map(f => ({ f, cpu: true, lv: 9 })))}, rules: { stocks: 99, time: 0 }, settings: ${JSON.stringify({ stage: G.stage, items: G.items, hazards: G.hazards })} }); PRESENT.on = false; const out = []; for (let i = 1; i <= ${STEPS}; i++) { update(); if (i % ${MARK} === 0) out.push(matchPrint()); } PRESENT.on = true; Math.random = was; return out.join(); })()`;
function inNode() {
  let head = fs.readFileSync(path.join(repo, 'tests', 'sim.js'), 'utf8'); head = head.slice(0, head.indexOf('// ---------- 0. File integrity')).replace(/__dirname/g, JSON.stringify(path.join(repo, 'tests')));
  const H = new Function('require', 'console', 'process', head + '\nreturn { boot };')(require, console, process); return Object.fromEntries(Object.keys(GAMES).map(k => [k, H.boot(1280, 720, { noStart: true }).opt(code(GAMES[k]))]));
}
(async () => {
  const got = { node: inNode() }; let pw = null; try { pw = require('playwright'); } catch (e) { try { pw = require('playwright-core'); } catch (x) { /* none here */ } }
  if (pw) {
    const { startPageServer } = require('./page-server.js'), srv = await startPageServer(process.argv[2] || path.join(repo, 'index.html'));
    for (const k of ['chromium', 'firefox', 'webkit']) {
      let b = null; try { b = await pw[k].launch(); } catch (e) { console.log(k + ': not installed'); continue; }
      try { const pg = await b.newPage(); await pg.goto(srv.url); await pg.waitForFunction(() => typeof window.__sm === 'function', null, { timeout: 60000 }); got[k] = {}; for (const n in GAMES) got[k][n] = await pg.evaluate(c => window.__sm(c), code(GAMES[n])); } catch (e) { got[k] = { error: e.message.slice(0, 200) }; } await b.close();
    }
    srv.close();
  }
  let bad = 0; const L = Object.keys(got); for (const n in GAMES) { const want = got.node[n].split(','); for (const k of L.slice(1)) { const have = String(got[k][n] || got[k].error || '').split(','), i = want.findIndex((v, j) => v !== have[j]); if (i >= 0) { bad++; console.log(`FAIL  ${n}: ${k} differs from node after ${i * MARK / 60} to ${(i + 1) * MARK / 60} s (${want[i]} / ${have[i]})`); } } console.log(`${n}: ${want[want.length - 1]}`); }
  console.log(L.length < 2 ? 'SKIP: no browser engine here, nothing to compare' : (bad ? 'the same match differs' : 'the same in ' + L.join(', '))); process.exit(bad ? 1 : 0);
})();

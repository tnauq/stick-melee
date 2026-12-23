// The slow part of the tests (ROADMAP P-01): measures the whole roster again and compares it with what is written down (GDD.md, tests/ko-table.json, tests/roundrobin.json), then lets everybody fight for a while. A few minutes on two cores; tools/check.sh does not wait for it.
//   node tests/slow.js               everything
//   node tests/slow.js ko chains     only these parts: table, ko, robin, chains, soak, same
// A number that has moved is no fault by itself: whoever changed a fighter on purpose runs `node tools/balance.js <part> --write` and says why in CHANGELOG.md. A target that is missed is one (GDD.md, "The roster in numbers").
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), repo = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(repo, f), 'utf8');
const want = process.argv.slice(2), doIt = k => !want.length || want.includes(k), t0 = Date.now(); let bad = 0, n = 0;
const say = (ok, name, detail) => { n++; if (!ok) bad++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (detail === undefined ? '' : '  (' + detail + ')')); };
const ask = mode => { const t = Date.now(), r = spawnSync(process.execPath, [path.join(repo, 'tools', 'balance.js'), mode, '--json'], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] }); if (r.status !== 0) { say(false, `tools/balance.js ${mode} runs`, 'exit ' + r.status); return null; } return Object.assign(JSON.parse(r.stdout), { s: undefined, took: (Date.now() - t) / 1000 }); };
const B = require('../tools/balance.js'), K = B.keys(), pairs = o => Object.entries(o).filter(([k]) => k.includes('/')), sum = L => L.reduce((a, b) => a + b, 0);
if (doIt('table')) {
  const T = ask('table'), doc = read('GDD.md'), off = []; if (T) { for (const f of K) if (!doc.includes('| ' + f + ' | ' + Object.values(T[f]).join(' | ') + ' |')) off.push(f); say(!off.length, 'M2-BAL-01: the table in GDD.md is what the kits say', off.join()); }
}
if (doIt('ko')) {
  const N = ask('ko'), W = JSON.parse(read('tests/ko-table.json')); if (N) {
    const all = i => pairs(N).map(([, v]) => v[i]).filter(v => v < 999), med = B.median(all(0)), far = pairs(N).filter(([k, v]) => !W[k] || v.some((x, i) => Math.abs(Math.min(x, 240) - Math.min(W[k][i], 240)) > 6)).map(([k, v]) => k + ' ' + (W[k] || []).join('/') + ' -> ' + v.join('/'));
    say(pairs(N).length === K.length ** 2 && N.took < 180, 'M2-BAL-02: the KO table of all ' + K.length ** 2 + ' pairs is measured in under three minutes', N.took.toFixed(0) + ' s');
    say(!far.length, 'M2-BAL-02: tests/ko-table.json is what the game does (within 6 %)', far.slice(0, 12).join(', ') + (far.length > 12 ? ` and ${far.length - 12} more` : ''));
    const out = pairs(N).filter(([, v]) => v[0] < 50 || v[0] > 160).map(([k, v]) => k + ' ' + v[0]); say(med >= 90 && med <= 110 && !out.length, 'M2-BAL-02: forward smashes: median 90 to 110 %, no pair under 50 or over 160 %', med + '; ' + out.join(', '));
  }
}
if (doIt('robin')) {
  const N = ask('robin'); if (N) { const T = {}; for (const [k, q] of pairs(N)) { const [a, b] = k.split('/'); for (const [f, w] of [[a, q.w], [b, q.n - q.w]]) { const o = T[f] = T[f] || [0, 0]; o[0] += w; o[1] += q.n; } }
    const L = Object.entries(T).map(([f, [w, m]]) => [f, Math.round(100 * w / m)]).sort((x, y) => y[1] - x[1]), out = L.filter(q => q[1] < 25 || q[1] > 75); say(pairs(N).length === K.length * (K.length - 1) / 2 && pairs(N).every(([, q]) => q.n === 6), 'M2-BAL-03: every pair has fought at level 9 without a hitch', N.took.toFixed(0) + ' s, ' + sum(pairs(N).map(([, q]) => q.n)) + ' matches'); say(!out.length, 'M2-BAL-03: nobody wins under 25 or over 75 %', L.map(q => q.join(' ')).join(', ')); }
}
if (doIt('chains')) {
  const N = ask('chains'); if (N) { const never = []; for (const [k, q] of pairs(N)) for (const t in q) if (q[t].length === 16) never.push(k + ' ' + t); say(!never.length, 'M2-BAL-04: no throw leads into the next grab at every percentage from 0 to 150', never.join()); }
}
const long = (a, b, s, seed, stage) => { const g = B.boot(1280, 720, { quiet: true }); B.seed(seed); g.startMatch({ countdown: 0, slots: [{ f: a, cpu: true, lv: 9 }, { f: b, cpu: true, lv: 9 }], rules: { stocks: 99, time: 0 }, settings: { stage, items: 'high' } }); g.setCpu(true); for (let i = 0; i < s * 60; i++) g.update(); return g; };
if (doIt('soak')) {
  const S = B.boot().opt('STAGE_KEYS'), odd = []; K.forEach((f, i) => { let g; try { g = long(f, K[(i + 1) % K.length], 180, 900 + i, S[i % S.length]); } catch (e) { odd.push(f + ': ' + e.message); return; } if (!g.opt('players').every(q => [q.x, q.y, q.vx, q.vy, q.hp].every(Number.isFinite))) odd.push(f + ': not a number'); }); say(!odd.length, 'three minutes with items on every stage for everybody: no crash, every number stays one', odd.join(' | '));
}
if (doIt('same')) {
  const print = () => K.slice(0, 6).map((f, i) => long(f, K[K.length - 1 - i], 60, 77, 'battlefield').opt('matchPrint()')).join(); say(print() === print(), 'the same seed gives the same match to the last digit');
}
console.log(`\n${n - bad} passed, ${bad} failed in ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exitCode = bad ? 1 : 0;

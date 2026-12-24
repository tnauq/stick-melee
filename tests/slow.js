// The slow part of the tests (ROADMAP P-01): measures the whole roster again and compares it with what is written down (GDD.md, tests/ko-table.json, tests/roundrobin.json), then lets everybody fight for a while. A few minutes on two cores; tools/check.sh does not wait for it.
//   node tests/slow.js               everything
//   node tests/slow.js ko chains     only these parts: table, ko, robin, chains, soak, same, replays, cross, online
//   node tests/slow.js cross --all   everybody against everybody on every stage (hours) instead of on six stages each (a quarter of an hour)
// A number that has moved is no fault by itself: whoever changed a fighter on purpose runs `node tools/balance.js <part> --write` and says why in CHANGELOG.md. A target that is missed is one (GDD.md, "The roster in numbers").
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), repo = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(repo, f), 'utf8');
const args = process.argv.slice(2), want = args.filter(a => !a.startsWith('--')), doIt = k => !want.length || want.includes(k), t0 = Date.now(); let bad = 0, n = 0;
const say = (ok, name, detail) => { n++; if (!ok) bad++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (detail === undefined ? '' : '  (' + detail + ')')); };
const ask = mode => { const t = Date.now(), r = spawnSync(process.execPath, [path.join(repo, 'tools', 'balance.js'), mode, '--json'], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] }); if (r.status !== 0) { say(false, `tools/balance.js ${mode} runs`, 'exit ' + r.status); return null; } return Object.assign(JSON.parse(r.stdout), { s: undefined, took: (Date.now() - t) / 1000 }); };
const B = require('../tools/balance.js'), K = B.keys(), pairs = o => Object.entries(o).filter(([k]) => k.includes('/')), sum = L => L.reduce((a, b) => a + b, 0);
if (doIt('table')) {
  const T = ask('table'), doc = read('GDD.md'), off = []; if (T) { for (const f of K) if (!doc.includes('| ' + f + ' | ' + Object.values(T[f]).join(' | ') + ' |')) off.push(f); say(!off.length, 'M2-BAL-01: the table in GDD.md is what the kits say', off.join()); }
}
if (doIt('ko')) {
  const N = ask('ko'), W = JSON.parse(read('tests/ko-table.json')); if (N) {
    const all = i => pairs(N).map(([, v]) => v[i]).filter(v => v < 999), med = B.median(all(0)), far = pairs(N).filter(([k, v]) => !W[k] || v.some((x, i) => Math.abs(Math.min(x, 240) - Math.min(W[k][i], 240)) > 6)).map(([k, v]) => k + ' ' + (W[k] || []).join('/') + ' -> ' + v.join('/'));
    say(pairs(N).length === K.length ** 2 && N.took < 180 * Math.max(1, K.length ** 2 / 289), 'M2-BAL-02: the KO table of all ' + K.length ** 2 + ' pairs is measured in under three minutes per 289 of them', N.took.toFixed(0) + ' s');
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
// ---- the release pass (ROADMAP M4-QA-01) ----
if (doIt('replays')) {   // twenty matches out of a hat, two to four fighters, the first of them somebody who presses anything: kept, written into a file, read back, played again
  const odd = []; let n = 0, prints = 0; const g = B.boot(1280, 720, { quiet: true, realKeys: true }), S = q => g.opt(q), stages = S('STAGE_KEYS'); let z = 4242; const dice = k => { z = (z * 1664525 + 1013904223) >>> 0; return Math.floor(z / 4294967296 * k); };
  for (; n < 20; n++) {
    const L = Array.from({ length: 2 + dice(3) }, (_, i) => ({ f: K[dice(K.length)], alt: dice(6), cpu: i > 0, lv: 3 + dice(7) })), stage = stages[dice(stages.length)], keys = g.rawKeys; B.seed(77 + n); g.startMatch({ countdown: 180, slots: L, rules: { stocks: 2, time: 3 }, settings: { stage, items: ['off', 'low', 'high', 'veryhigh'][dice(4)], hazards: dice(2) === 1 } });
    for (let i = 0; i < 16000 && g.state() === 'playing'; i++) { for (const c of ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ']) if (dice(100) < 8) keys[c] = dice(100) < 42; g.update(); } for (const c in keys) keys[c] = false; const what = L.map(q => q.f).join() + ' on ' + stage; if (g.state() === 'playing') { odd.push(what + ': no end'); continue; }
    const at = () => JSON.stringify(S('mains').map(q => [q.x, q.y, q.hp, q.stocks])), end = at(), R = S('readReplay')(S('replayFile')(S('lastReel')), S('REPLAY_KNOWN')); if (!R) { odd.push(what + ': cannot be read'); continue; } S('playReplay')(R); for (let i = 0; i < R.len + 5 && g.state() === 'playing'; i++) g.update(); if (S('cinema.odd') !== -1 || at() !== end) odd.push(what + ': went another way at ' + S('cinema.odd')); prints += R.prints.length; S('(closeCinema(), openMenu(), 0)');
  }
  say(!odd.length, 'M4-QA-01: twenty matches out of a hat come out the same when their file is played (' + prints + ' checksums)', odd.join(' | '));
}
if (doIt('cross')) {   // everybody against everybody (and against himself) for a minute, items and hazards on: no crash, and every number stays one
  const S = B.boot().opt('STAGE_KEYS'), all = args.includes('--all'), jobs = []; K.forEach((a, i) => K.slice(i).forEach((b, j) => { for (let k = 0; k < (all ? S.length : 6); k++) jobs.push([a, b, S[(i * 7 + j * 5 + k * (all ? 1 : 6)) % S.length]]); }));
  const part = (args.find(a => a.startsWith('--part=')) || '').slice(7).split('/').map(Number);
  if (part.length === 2) { const g = B.boot(1280, 720, { quiet: true }), odd = []; jobs.forEach(([a, b, st], n) => { if (n % part[1] !== part[0]) return; try { B.seed(n + 1); g.startMatch({ countdown: 0, slots: [{ f: a, cpu: true, lv: 9 }, { f: b, cpu: true, lv: 9 }], rules: { stocks: 99, time: 0 }, settings: { stage: st, items: 'high', hazards: true } }); g.setCpu(true); if (n % 50 < part[1]) g.opt('(PRESENT.on = false, 0)'); for (let i = 0; i < 3600; i++) g.update(); if (!g.opt('players').every(q => [q.x, q.y, q.vx, q.vy, q.kbVx, q.kbVy, q.hp].every(Number.isFinite))) odd.push([a, b, st].join(' ') + ': not a number'); } catch (e) { odd.push([a, b, st].join(' ') + ': ' + e.message); } }); console.log(JSON.stringify(odd)); process.exit(0); }
  const os = require('os'), n = os.cpus().length, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cross-')), t = Date.now(); spawnSync('bash', ['-c', Array.from({ length: n }, (_, i) => `"${process.execPath}" "${__filename}" cross --part=${i}/${n} ${all ? '--all' : ''} > "${dir}/${i}" &`).join(' ') + ' wait'], { stdio: 'inherit' });
  const odd = Array.from({ length: n }, (_, i) => { try { return JSON.parse(fs.readFileSync(path.join(dir, String(i)), 'utf8')); } catch (e) { return ['part ' + i + ' broke off']; } }).flat(); say(!odd.length, `M4-QA-01: everybody against everybody, ${jobs.length} matches of a minute on ${all ? 'every stage' : 'six stages for each pair'}, with items and hazards: no crash, every number stays one`, odd.slice(0, 12).join(' | ') || ((Date.now() - t) / 1000).toFixed(0) + ' s');
}
if (doIt('online')) {   // half an hour between two whole games over a bad line (60 ms one way, up to 25 more or less, 3 of 100 packets lost)
  const T = read('tests/sim.js'), take = r => { const m = T.match(r); if (!m) throw new Error('tests/sim.js has no ' + r); return m[0]; }, src = [take(/^const netDice = .*$/m), take(/^function overLine[\s\S]*?\n}/m).replace('4e5', '4e8'), take(/^function twoGames[\s\S]*?\n}/m), take(/^const netRandom = .*$/m)].join('\n');
  const twoGames = new Function('boot', src + '\nreturn o => twoGames(Object.assign({ press: netRandom, look: (me, g, net) => { net.heardAt = performance.now(); } }, o));')((...a) => B.boot(...a)), t = Date.now(), P = twoGames({ f: ['orbit', 'hive'], stage: 'ships', lat: 60, jit: 25, loss: 0.03, s: 12, frames: 108000, mail: true, rules: { items: 'high', hazards: true, stocks: 99, time: 0 } }), sums = Object.values(P[0].sums), both = sums.filter(q => q[0] !== undefined && q[1] !== undefined), S = P[0].net.duel.stats;
  say(P.every(p => p.net.live && p.net.mended === 0) && both.length > 880 && both.every(q => q[0] === q[1]), 'M4-QA-01: half an hour online over a bad line: the same match on both sides to the end', `${both.length} checksums, went back ${S.undone} times, at most ${S.deepest}; ${((Date.now() - t) / 1000).toFixed(0)} s`);
}
console.log(`\n${n - bad} passed, ${bad} failed in ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exitCode = bad ? 1 : 0;

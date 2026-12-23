// The roster in numbers (ROADMAP M2-BAL-01 to 04): plays the real game without a browser and writes down what comes out.
//   node tools/balance.js table [--write]    stats and jump heights of every fighter (GDD.md, between the roster marks)
//   node tools/balance.js ko [--write]       at which percent forward and up smash take a stock from every fighter: attacker x victim, a level 9 CPU that steers, jumps and comes back, from the middle of Proving Grounds (tests/ko-table.json, GDD.md)
//   node tools/balance.js robin [--write]    every pair at level 9, 3 matches on each of 2 stages (tests/roundrobin.json, GDD.md)
//   node tools/balance.js chains [--write]   how far each throw can be followed by another grab, without a gap to act in (GDD.md)
//   ... --only=stick,volt                    only these fighters; --jobs=N child processes (default: as many as there are processors)
// The same numbers are checked by tests/slow.js, a small sample of them by tests/sim.js (section 472).
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync, spawn } = require('child_process'), repo = path.resolve(__dirname, '..');
let head = fs.readFileSync(path.join(repo, 'tests', 'sim.js'), 'utf8'); head = head.slice(0, head.indexOf('// ---------- 0. File integrity')).replace(/__dirname/g, JSON.stringify(path.join(repo, 'tests')));
const H = new Function('require', 'console', 'process', head + '\nreturn { boot, seed(v) { seed = v; } };')(require, console, process), boot = (...a) => H.boot(...a);
const keys = () => boot(1280, 720, { noStart: true }).opt('FIGHTER_KEYS').slice();
const ground = g => { for (let i = 0; i < 60; i++) g.update(); };
// ---- the table ----
function stats(f) {   // one row: what the kit says, and the jumps as they come out
  const g = boot(); g.startMatch({ countdown: 0, settings: { p1: f, p2: 'stick', stage: 'fd', level: 1 } }); g.setCpu(false); ground(g); const p = g.players[0], s = p.s, y0 = p.y, top = (vy, first) => { p.y = y0 - 400; p.onGround = false; p.vy = 0; p.jumps = 9; p.action = null; let v = vy, y = 0, best = 0; for (let i = 0; i < 200 && (v < 0 || !i); i++) { v = Math.min(s.maxFall, v + s.gravity); y += v; best = Math.min(best, y); } return Math.round(-best); };
  return { weight: s.weight, power: s.power, walk: s.walk, initialDash: s.initialDash, dash: s.dash, traction: s.traction || g.opt('groundFriction'), gravity: s.gravity, maxFall: s.maxFall, fastFall: s.fastFall, airMax: s.airMax, airAccel: s.airAccel, jumpsquat: s.jumpsquat, short: top(s.short), full: top(s.full), dj: s.airJumpHeights ? s.airJumpHeights.join('/') : top(s.dj), airJumps: s.airJumps };
}
// ---- the KO table ----
const SPOT = { fsmash: [40, 0], usmash: [4, -46] };
function koAt(g, a, v, mv, pc) {   // does mv take the stock at pc per cent? The victim stands where the move hits until its last hit, then it plays on
  g.startMatch({ countdown: 0, slots: [{ f: a, cpu: false }, { f: v, cpu: true, lv: 9 }], settings: { stage: 'battlefield', items: 'off' } }); g.setCpu(true); const P = g.opt('players'), p = P[0], q = P[1], n = P.find(o => o.lead === 0), m = g.platforms()[0], M = Object.assign({}, g.opt('attacks')[mv], p.s.moves[mv]), last = Math.max(...(M.hitboxes || [{}]).map(h => (h.frames || [0])[0])); for (let i = 0; i < 12; i++) g.update();
  p.x = m.x + m.w / 2; p.y = m.y - 40; p.onGround = true; p.facing = 1; p.vx = 0; q.hp = pc; q.action = null; for (const o of P) if (o.lead === 1) { o.stocks = 0; o.x = -9000; } if (n) { n.x = p.x - 34; n.y = p.y; n.facing = 1; }
  let c = -1; for (let i = 0; i < 40; i++) { const h = p.s.scale || 1; p.input = {}; if (i === 0) g.startAttack(p, mv); if (n && i === 6) { n.action = null; n.attackFrame = 0; g.startAttack(n, mv); } if (p.attackFrame > 0) break; }
  const st = q.stocks; let done = false, hit = false; for (let i = 0; i < 420; i++) {
    if (!done && p.attackFrame > 0) { q.x = p.x + SPOT[mv][0]; q.y = p.y + SPOT[mv][1]; q.vx = q.vy = q.kbVx = q.kbVy = 0; q.onGround = !SPOT[mv][1]; q.hitstun = 0; q.hitstop = 0; q.action = null; q.shielding = false; q.attackFrame = 0; q.attackType = null; q.intangible = 0; q.pending = null; q.ledge = false; q.jumpsquat = 0; }
    const h = q.hp; if (n && i === 6 && n.attackFrame === 0) g.startAttack(n, mv); g.update(); if (q.hp > h) { hit = true; if (p.attackFrame >= last) done = true; } if (!done && p.attackFrame === 0 && i > 5) return null; if (q.stocks < st) return true; if (done && q.hitstun === 0 && (q.onGround || q.ledge)) return false;
  }
  return false;
}
function koPercent(g, a, v, mv) {   // the lowest percent from which on it holds in 2 of 3 tries
  const ok = pc => { let n = 0; for (let k = 0; k < 3; k++) { H.seed(1000 + pc * 7 + k * 101); const r = koAt(g, a, v, mv, pc); if (r === null) return null; if (r) n++; } return n >= 2; };
  let lo = 20, hi = 240; if (ok(hi) !== true) return 999; while (hi - lo > 3) { const mid = Math.round((lo + hi) / 2); if (ok(mid)) hi = mid; else lo = mid; } return hi;
}
// ---- the round robin ----
function match(g, a, b, stage, k) {   // 1 = a wins, 0 = b, 0.5 = nobody
  H.seed(4000 + k * 977 + a.length * 31 + b.length * 17 + stage.length); g.startMatch({ countdown: 0, slots: [{ f: a, cpu: true, lv: 9 }, { f: b, cpu: true, lv: 9 }], settings: { stage, items: 'off' } }); g.setCpu(true); const P = g.opt('players'); let t = 0; for (; t < 3600 * 8 + 20 && g.state() === 'playing'; t++) g.update();
  const w = g.opt('[hasWon(players[0]), hasWon(players[1])]'); return { w: w[0] === w[1] ? 0.5 : w[0] ? 1 : 0, t, s: P[0].stocks - P[1].stocks };
}
const median = L => { const q = L.slice().sort((a, b) => a - b); return q.length % 2 ? q[(q.length - 1) / 2] : (q[q.length / 2 - 1] + q[q.length / 2]) / 2; };
module.exports = { boot, keys, stats, koPercent, match, median, seed: H.seed };
if (require.main !== module) return;
// ---- command line; big jobs are split over child processes ----
const args = process.argv.slice(2), mode = args[0], write = args.includes('--write'), opt = k => { const q = args.find(a => a.startsWith(`--${k}=`)); return q ? q.slice(k.length + 3) : ''; }, only = opt('only').split(',').filter(Boolean), K = keys(), jobs = +opt('jobs') || os.cpus().length;
function put(file, mark, text) { const p = path.join(repo, file), s = fs.readFileSync(p, 'utf8'), a = `<!-- ${mark}:start -->`, b = `<!-- ${mark}:end -->`; if (!s.includes(a)) throw new Error(`${file} has no ${a}`); fs.writeFileSync(p, s.slice(0, s.indexOf(a) + a.length) + '\n' + text + '\n' + s.slice(s.indexOf(b))); }
async function split(units) {   // runs `node balance.js part <mode> <json of units>` in several processes and puts the answers together
  const n = Math.max(1, Math.min(jobs, units.length)), parts = Array.from({ length: n }, (_, i) => units.filter((_, j) => j % n === i)), out = {}; await Promise.all(parts.map(U => new Promise((ok, no) => { const c = spawn(process.execPath, [__filename, 'part', mode, JSON.stringify(U)], { stdio: ['ignore', 'pipe', 'inherit'] }); let s = ''; c.stdout.on('data', d => { s += d; }); c.on('close', e => { if (e) no(new Error('a part failed')); else { Object.assign(out, JSON.parse(s)); ok(); } }); }))); return out;
}
(async () => {
  if (mode === 'part') { const g = boot(), out = {}; for (const u of JSON.parse(args[2])) { const [a, b] = u.split('/'); if (args[1] === 'ko') out[u] = [koPercent(g, a, b, 'fsmash'), koPercent(g, a, b, 'usmash')]; else { const L = []; for (const stage of ['battlefield', 'fd']) for (let k = 0; k < 3; k++) L.push(match(g, a, b, stage, k)); out[u] = { w: L.reduce((n, q) => n + q.w, 0), n: L.length, t: Math.round(L.reduce((n, q) => n + q.t, 0) / L.length / 60), s: L.reduce((n, q) => n + q.s, 0) }; } } process.stdout.write(JSON.stringify(out)); return; }
  if (mode === 'table') { const R = K.map(f => [f, stats(f)]), cols = Object.keys(R[0][1]), text = '| Fighter | ' + cols.join(' | ') + ' |\n|' + '---|'.repeat(cols.length + 1) + '\n' + R.map(([f, s]) => '| ' + f + ' | ' + cols.map(c => s[c]).join(' | ') + ' |').join('\n'); console.log(text); if (write) put('GDD.md', 'roster', text); return; }
  if (mode === 'ko') {
    const A = only.length ? only : K, units = A.flatMap(a => K.map(b => a + '/' + b)), out = await split(units), all = i => units.map(u => out[u][i]).filter(v => v < 999); console.log('forward / up smash; attackers in rows'); console.log('        ' + K.map(k => k.slice(0, 7).padStart(8)).join('')); for (const a of A) console.log(a.padEnd(8) + K.map(b => out[a + '/' + b].join('/').padStart(8)).join('') + '   ' + median(K.map(b => out[a + '/' + b][0])) + ' / ' + median(K.map(b => out[a + '/' + b][1])));
    console.log(`median forward smash ${median(all(0))}, up smash ${median(all(1))}; forward from ${Math.min(...all(0))} to ${Math.max(...all(0))}`);
    if (write) { fs.writeFileSync(path.join(repo, 'tests', 'ko-table.json'), JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"') + '\n'); put('GDD.md', 'ko', '| attacker \\ victim | ' + K.join(' | ') + ' | median |\n|' + '---|'.repeat(K.length + 2) + '\n' + K.map(a => '| ' + a + ' | ' + K.map(b => out[a + '/' + b].map(v => (v === 999 ? '-' : v)).join('/')).join(' | ') + ' | ' + median(K.map(b => out[a + '/' + b][0])) + '/' + median(K.map(b => out[a + '/' + b][1])) + ' |').join('\n')); } return;
  }
  if (mode === 'robin') {
    const A = only.length ? only : K, units = K.flatMap((a, i) => K.slice(i + 1).map(b => a + '/' + b)).filter(u => u.split('/').some(k => A.includes(k))), out = await split(units), T = {}; for (const u of units) { const [a, b] = u.split('/'), q = out[u]; for (const [k, w, s] of [[a, q.w, q.s], [b, q.n - q.w, -q.s]]) { const o = T[k] = T[k] || { w: 0, n: 0, s: 0 }; o.w += w; o.n += q.n; o.s += s; } }
    const L = Object.entries(T).filter(([k]) => A.includes(k)).sort((x, y) => y[1].w / y[1].n - x[1].w / x[1].n); for (const [k, o] of L) console.log(k.padEnd(8) + (100 * o.w / o.n).toFixed(0).padStart(4) + ' %  of ' + o.n + ', stocks ' + (o.s > 0 ? '+' : '') + o.s + '   best against ' + K.filter(b => b !== k).map(b => { const q = out[k + '/' + b] || out[b + '/' + k]; return [b, q ? (out[k + '/' + b] ? q.w : q.n - q.w) : 0]; }).sort((x, y) => y[1] - x[1]).map(([b, w]) => b + ' ' + w).join(', ')); console.log('average match ' + Math.round(Object.values(out).reduce((n, q) => n + q.t, 0) / units.length) + ' s');
    if (write) { fs.writeFileSync(path.join(repo, 'tests', 'roundrobin.json'), JSON.stringify(out, null, 0).replace(/\},"/g, '},\n"') + '\n'); put('GDD.md', 'robin', '| Fighter | matches won | stocks | ' + '\n|---|---|---|\n' + L.map(([k, o]) => `| ${k} | ${(100 * o.w / o.n).toFixed(0)} % of ${o.n} | ${o.s > 0 ? '+' : ''}${o.s} |`).join('\n')); } return;
  }
  console.log('node tools/balance.js table | ko | robin | chains [--write] [--only=a,b] [--jobs=N]'); process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });

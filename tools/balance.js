// The roster in numbers (ROADMAP M2-BAL-01 to 04): plays the real game without a browser and writes down what comes out.
//   node tools/balance.js table [--write]    stats and jump heights of every fighter (GDD.md, between the roster marks)
//   node tools/balance.js ko [--write]       at which percent forward and up smash take a stock from every fighter: attacker x victim, a level 9 CPU that comes back, from the middle of the Battlefield layout (tests/ko-table.json, GDD.md)
//   node tools/balance.js robin [--write]    every pair at level 9, 3 matches on each of 2 stages (tests/roundrobin.json, GDD.md)
//   node tools/balance.js chains [--write]   how far each throw can be followed by another grab, without a gap to act in (GDD.md)
//   ... --json                               the raw numbers instead of a table (tests/slow.js reads them)
//   ... --from=FILE                          the raw numbers of an earlier run (what --json printed) instead of measuring
//   ... --only=stick,volt                    only these fighters; --jobs=N child processes (default: as many as there are processors)
// The same numbers are checked by tests/slow.js, a small sample of them by tests/sim.js (section 482).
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
// Measured as the tuning targets of GDD.md always were (tests/sim.js, section 19): the victim stands where the move hits, does not steer the launch, and from then on is a level 9 CPU that does all it can to come back. With survival DI the numbers would be about 45 % higher.
const aim = {};   // where a smash hurts most: the tip of a blade, both of the Twins ... { 'blade fsmash golem': [dx, dy] }
function pinned(g, a, v, mv, pc, at) {   // (Rook is hit from behind: in front of him stands his tower; 3 per cent are Orbit's moon, not his smash) plays the move until its last hit has landed on a victim held at `at`; false = nothing hit
  g.startMatch({ countdown: 0, slots: [{ f: a, cpu: false }, { f: v, cpu: true, lv: 9 }], settings: { stage: 'battlefield', items: 'off' } }); g.setCpu(false); const P = g.opt('players'), p = P[0], q = P[1], n = P.find(o => o.lead === 0), m = g.platforms()[0], M = Object.assign({}, g.opt('attacks')[mv], p.s.moves[mv]), last = Math.max(1, ...[].concat(M.rehit || [])); for (let i = 0; i < 12; i++) g.update();
  p.x = m.x + m.w / 2; p.y = m.y - 40; p.onGround = true; p.facing = 1; p.vx = 0; q.hp = pc; q.action = null; if (q.s.trait === 'rook') q.facing = 1; for (const o of P) if (o.lead === 1) { o.stocks = 0; o.x = -9000; } if (n) { n.x = p.x - 34; n.y = p.y; n.facing = 1; } g.startAttack(p, mv);
  let hits = 0; for (let i = 0; i < 90; i++) {   // the Twins: until she has hit as well (he holds the victim still for her with his own hit)
    q.x = p.x + at[0]; q.y = p.y + at[1]; q.vx = q.vy = q.kbVx = q.kbVy = 0; q.onGround = !at[1]; q.hitstun = 0; q.hitstop = 0; q.action = null; q.attackFrame = 0; q.jumpsquat = 0; q.ledge = false;
    const h = q.hp; if (n && i === 6 && n.attackFrame === 0) g.startAttack(n, mv); g.update(); const got = q.hp > h + 3.5; if (got) hits++; const she = n && n.attackFrame > 0 && hits < 2; if (got && p.attackFrame >= last && !she) return { p, q }; if (p.attackFrame === 0 && !she && i > 8) return hits && !n ? { p, q } : false;
  }
  return false;
}
function aimOf(g, a, mv, v = 'stick') {
  const key = [a, mv, v].join(' '); if (aim[key]) return aim[key]; let best = -1; const L = mv === 'usmash' ? [-8, 4, 16].flatMap(x => [-30, -46, -62, -78, -94].map(y => [x, y])) : [24, 32, 40, 48, 56, 64, 72, 82, 92, 104].map(x => [x, 0]);
  for (const at of L) { H.seed(5); const r = pinned(g, a, v, mv, 100, at); if (!r) continue; const k = Math.hypot(r.q.kbVx, r.q.kbVy); if (k > best + 0.01) { best = k; aim[key] = at; } } return aim[key] || [40, 0];
}
function koAt(g, a, v, mv, pc) {   // does mv take the stock at pc per cent?
  const r = pinned(g, a, v, mv, pc, aimOf(g, a, mv, v)); if (!r) return null; const { p, q } = r, st = q.stocks; for (let i = 0; i < 40 && (q.hitstop > 0 || q.diPending); i++) g.update(); g.setCpu(true);
  for (let i = 0; i < 600; i++) { g.update(); p.x = g.platforms()[0].x + 60; p.vx = 0; if (q.stocks < st) return true; if (q.hitstun === 0 && (q.onGround || q.ledge)) return false; }
  return false;
}
function koPercent(g, a, v, mv) {   // the lowest percent from which on it holds in 2 of 3 tries
  const ok = pc => { let n = 0; for (let k = 0; k < 3; k++) { H.seed(1000 + pc * 7 + k * 101); const r = koAt(g, a, v, mv, pc); if (r === null) return null; if (r) n++; } return n >= 2; };
  let lo = 20, hi = 240; if (ok(hi) !== true) return 999; while (hi - lo > 3) { const mid = Math.round((lo + hi) / 2); if (ok(mid)) hi = mid; else lo = mid; } return hi;
}
// ---- the round robin ----
function match(g, a, b, stage, k) {   // 1 = a wins, 0 = b, 0.5 = nobody
  H.seed(4000 + k * 977 + a.length * 31 + b.length * 17 + stage.length); g.startMatch({ countdown: 0, slots: [{ f: a, cpu: true, lv: 9 }, { f: b, cpu: true, lv: 9 }], settings: { stage, items: 'off' } }); g.setCpu(true); const P = g.opt('players'); let t = 0; for (; t < 3600 * 8 + 20 && g.state() === 'playing'; t++) g.update();
  if (!P.every(q => [q.x, q.y, q.hp].every(Number.isFinite))) throw new Error(`${a} against ${b}: something is not a number any more`);
  const w = g.opt('[hasWon(players[0]), hasWon(players[1])]'); return { w: w[0] === w[1] ? 0.5 : w[0] ? 1 : 0, t, s: P[0].stocks - P[1].stocks };
}
// ---- throws that lead into the next grab (M2-BAL-04) ----
// flight: where the victim is in every update after it was let go, for as long as it cannot do anything, per direction it steers to. runs: from where and how far the thrower's next grab reaches in every update: at once, out of a dash, or out of the jump that stops one.
const STEER = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]], THROW_KINDS = ['fthrow', 'bthrow', 'uthrow', 'dthrow'];
function setUp(g, a, v, kind, pc) {
  if (!g.driven) { g.driven = true; g.drive = {}; globalThis.balanceDrive = g.drive; g.opt('(cpuThink = c => { c.input = Object.assign(cpuBlankInput(), (globalThis.balanceDrive || {})[c.id]); }, 0)'); } globalThis.balanceDrive = g.drive; delete g.drive[0]; delete g.drive[1];
  g.startMatch({ countdown: 0, slots: [{ f: a, cpu: true, lv: 9 }, { f: v, cpu: true, lv: 9 }], settings: { stage: 'fd', items: 'off' } }); g.setCpu(true); const P = g.opt('players'), p = P[0], q = P[1], m = g.platforms()[0]; for (const o of P) if (o.lead !== undefined) { o.stocks = 0; o.x = -9000; } for (let i = 0; i < 20; i++) g.update();
  p.x = m.x + m.w / 2; p.y = m.y - 40; p.vx = 0; p.facing = 1; p.action = null; q.x = p.x + 30; q.hp = pc; q.action = null; g.startAction(p, 'hold'); p.grabInfo = { victim: q.id, timer: 999 }; g.startAction(q, 'grabbed', { by: p.id }); g.startAction(p, 'throw', { kind }); return { p, q };
}
function flight(g, a, v, kind, pc, di) {
  const { p, q } = setUp(g, a, v, kind, pc); g.drive[1] = { stickX: di[0], stickY: di[1], up: di[1] < 0, down: di[1] > 0, move: di[0] }; let i = 0; for (; i < 60 && q.action && q.action.type === 'grabbed'; i++) { g.update(); if (p.attackFrame > 0) return null; } const L = [];   // null: this throw goes on as a move (Golem's lift)
  for (let n = 0; n < 90; n++) { const stuck = q.hitstun > 0 || q.hitstop > 0; if (!stuck || q.stocks < 1 || (q.action && !/^(landing)$/.test(q.action.type))) break; L.push([q.x - p.x, q.y - p.y]); g.update(); } return { L, x0: p.x };
}
function runs(g, a, kind) {   // every way to grab again: [updates after letting go, how far from where he stood, facing, reach]
  const out = [], K = g.FIGHTERS[a]; for (const dir of [1, -1]) for (const how of ['stand', 'dash', 'jump']) for (let r = 0; r <= (how === 'stand' ? 12 : 26); r += how === 'stand' ? 3 : 2) {
    if (how !== 'stand' && r < 2) continue; const { p, q } = setUp(g, a, 'stick', kind, 0); let i = 0; for (; i < 60 && q.action && q.action.type === 'grabbed'; i++) { g.update(); if (p.attackFrame > 0) return []; } const x0 = p.x; q.action = null; q.invincible = 9999; q.x = x0 - dir * 420; q.vx = q.vy = q.kbVx = q.kbVy = q.hitstun = 0; let n = 0; for (; n < 70 && p.action; n++) g.update();
    if (p.facing !== dir && how === 'stand') { g.drive[0] = { stickX: dir * 0.5, move: dir * 0.5 }; g.update(); n++; } if (how !== 'stand') { g.drive[0] = { stickX: dir, move: dir, dash: true }; for (let k = 0; k < r; k++, n++) { g.update(); g.drive[0] = { stickX: dir, move: dir }; } if (how === 'jump') { g.drive[0] = { stickX: dir, move: dir, jump: true, jumpPressed: true }; g.update(); n++; } } else { g.drive[0] = {}; for (let k = 0; k < r; k++, n++) g.update(); }
    g.drive[0] = { grabPressed: true }; g.update(); n++; g.drive[0] = {}; if (!p.action || !/grab$/.test(p.action.type)) continue; for (let k = 0; k < 30 && p.action && /grab$/.test(p.action.type); k++) { const t = p.action, D = g.opt('actionData')(p, t.type), C = D.chain, lo = C ? C[0] : t.type === 'dashgrab' ? 11 : 7, hi = C ? C[1] : t.type === 'dashgrab' ? 12 : 8; if (t.t >= lo && t.t <= hi) out.push([n, p.x - x0, p.facing, C ? g.opt('chainGrab')(p) : (t.type === 'dashgrab' ? 64 : 54) + (K.grabReach || 0)]); g.update(); n++; } }
  return out;
}
const caught = (R, L) => R.some(([n, x, f, reach]) => { const q = L[n]; return q && Math.sign(q[0] - x) === f && Math.abs(q[0] - x) < reach && Math.abs(q[1]) < 40; });
function chainAt(g, R, a, v, kind, pc) { return STEER.every(di => { const F = flight(g, a, v, kind, pc, di); return F && caught(R, F.L); }); }   // whatever the victim does, there is a grab that gets it before it can move
const median = L => { const q = L.slice().sort((a, b) => a - b); return q.length % 2 ? q[(q.length - 1) / 2] : (q[q.length / 2 - 1] + q[q.length / 2]) / 2; };
module.exports = { boot, keys, stats, koPercent, koAt, aimOf, match, median, runs, chainAt, THROW_KINDS, seed: H.seed };
if (require.main !== module) return;
// ---- command line; big jobs are split over child processes ----
const args = process.argv.slice(2), mode = args[0], write = args.includes('--write'), opt = k => { const q = args.find(a => a.startsWith(`--${k}=`)); return q ? q.slice(k.length + 3) : ''; }, only = opt('only').split(',').filter(Boolean), K = keys(), jobs = +opt('jobs') || os.cpus().length;
function put(file, mark, text) { const p = path.join(repo, file), s = fs.readFileSync(p, 'utf8'), a = `<!-- ${mark}:start -->`, b = `<!-- ${mark}:end -->`; if (!s.includes(a)) throw new Error(`${file} has no ${a}`); fs.writeFileSync(p, s.slice(0, s.indexOf(a) + a.length) + '\n' + text + '\n' + s.slice(s.indexOf(b))); }
async function split(units) {   // runs `node balance.js part <mode> <json of units>` in several processes and puts the answers together
  if (opt('from')) return JSON.parse(fs.readFileSync(opt('from'), 'utf8'));
  const n = Math.max(1, Math.min(jobs, units.length)), parts = Array.from({ length: n }, (_, i) => units.filter((_, j) => j % n === i)), out = {}; await Promise.all(parts.map(U => new Promise((ok, no) => { const c = spawn(process.execPath, [__filename, 'part', mode, JSON.stringify(U)], { stdio: ['ignore', 'pipe', 'inherit'] }); let s = ''; c.stdout.on('data', d => { s += d; }); c.on('close', e => { if (e) no(new Error('a part failed')); else { Object.assign(out, JSON.parse(s)); ok(); } }); }))); return out;
}
const json = args.includes('--json'), raw = o => new Promise(ok => process.stdout.write(JSON.stringify(o) + '\n', ok));
(async () => {
  if (mode === 'part') { const g = boot(), out = {}; for (const u of JSON.parse(args[2])) { const [a, b] = u.split('/'); if (args[1] === 'ko') out[u] = [koPercent(g, a, b, 'fsmash'), koPercent(g, a, b, 'usmash')]; else if (args[1] === 'chains') { const R = (out.R = out.R || {}); out[u] = {}; for (const k of THROW_KINDS) { const W = R[a + k] = R[a + k] || runs(g, a, k); out[u][k] = []; if (W.length) for (let pc = 0; pc <= 150; pc += 10) if (chainAt(g, W, a, b, k, pc)) out[u][k].push(pc); } } else { const L = []; for (const stage of ['battlefield', 'fd']) for (let k = 0; k < 3; k++) L.push(match(g, a, b, stage, k)); out[u] = { w: L.reduce((n, q) => n + q.w, 0), n: L.length, t: Math.round(L.reduce((n, q) => n + q.t, 0) / L.length / 60), s: L.reduce((n, q) => n + q.s, 0) }; } } delete out.R; process.stdout.write(JSON.stringify(out)); return; }
  if (mode === 'table') { const R = K.map(f => [f, stats(f)]); if (json) { await raw(Object.fromEntries(R)); return; } const cols = Object.keys(R[0][1]), text = '| Fighter | ' + cols.join(' | ') + ' |\n|' + '---|'.repeat(cols.length + 1) + '\n' + R.map(([f, s]) => '| ' + f + ' | ' + cols.map(c => s[c]).join(' | ') + ' |').join('\n'); console.log(text); if (write) put('GDD.md', 'roster', text); return; }
  if (mode === 'ko') {
    const A = only.length ? only : K, units = A.flatMap(a => K.map(b => a + '/' + b)), out = await split(units); if (json) { await raw(out); return; } const all = i => units.map(u => out[u][i]).filter(v => v < 999); console.log('forward / up smash; attackers in rows'); console.log('        ' + K.map(k => k.slice(0, 7).padStart(8)).join('')); for (const a of A) console.log(a.padEnd(8) + K.map(b => out[a + '/' + b].join('/').padStart(8)).join('') + '   ' + median(K.map(b => out[a + '/' + b][0])) + ' / ' + median(K.map(b => out[a + '/' + b][1])));
    console.log(`median forward smash ${median(all(0))}, up smash ${median(all(1))}; forward from ${Math.min(...all(0))} to ${Math.max(...all(0))}`);
    if (write) { fs.writeFileSync(path.join(repo, 'tests', 'ko-table.json'), JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"') + '\n'); put('GDD.md', 'ko', '| attacker \\ victim | ' + K.join(' | ') + ' | median |\n|' + '---|'.repeat(K.length + 2) + '\n' + K.map(a => '| ' + a + ' | ' + K.map(b => out[a + '/' + b].map(v => (v === 999 ? '-' : v)).join('/')).join(' | ') + ' | ' + median(K.map(b => out[a + '/' + b][0])) + '/' + median(K.map(b => out[a + '/' + b][1])) + ' |').join('\n')); } return;
  }
  if (mode === 'chains') {
    const A = only.length ? only : K, units = A.flatMap(a => K.map(b => a + '/' + b)), out = await split(units); if (json) { await raw(out); return; } const span = L => { const S = []; for (const pc of L) { const q = S[S.length - 1]; if (q && pc === q[1] + 10) q[1] = pc; else S.push([pc, pc]); } return S.filter(q => q[1] > q[0]); }, rows = [], never = [];
    for (const u of units) for (const k of THROW_KINDS) for (const [lo, hi] of span(out[u][k])) { const [a, b] = u.split('/'); rows.push({ a, b, k, lo, hi }); if (lo === 0 && hi === 150) never.push(`${u} ${k}`); } const T = {}; for (const r of rows) { const key = [r.a, r.k, r.lo, r.hi].join('|'); (T[key] = T[key] || []).push(r.b); }
    const text = '| thrower | throw | from | to | on |\n|---|---|---|---|---|\n' + Object.entries(T).map(([key, L]) => { const [a, k, lo, hi] = key.split('|'); return `| ${a} | ${k} | ${lo} % | ${hi} % | ${L.join(', ')} |`; }).join('\n'); console.log(text); console.log(never.length ? 'never ends: ' + never.join(', ') : 'none of them goes on for ever'); if (write) put('GDD.md', 'chains', text); return;
  }
  if (mode === 'robin') {
    const A = only.length ? only : K, units = K.flatMap((a, i) => K.slice(i + 1).map(b => a + '/' + b)).filter(u => u.split('/').some(k => A.includes(k))), out = await split(units), T = {}; if (json) { await raw(out); return; } for (const u of units) { const [a, b] = u.split('/'), q = out[u]; for (const [k, w, s] of [[a, q.w, q.s], [b, q.n - q.w, -q.s]]) { const o = T[k] = T[k] || { w: 0, n: 0, s: 0 }; o.w += w; o.n += q.n; o.s += s; } }
    const L = Object.entries(T).filter(([k]) => A.includes(k)).sort((x, y) => y[1].w / y[1].n - x[1].w / x[1].n); for (const [k, o] of L) console.log(k.padEnd(8) + (100 * o.w / o.n).toFixed(0).padStart(4) + ' %  of ' + o.n + ', stocks ' + (o.s > 0 ? '+' : '') + o.s + '   best against ' + K.filter(b => b !== k).map(b => { const q = out[k + '/' + b] || out[b + '/' + k]; return [b, q ? (out[k + '/' + b] ? q.w : q.n - q.w) : 0]; }).sort((x, y) => y[1] - x[1]).map(([b, w]) => b + ' ' + w).join(', ')); console.log('average match ' + Math.round(Object.values(out).reduce((n, q) => n + q.t, 0) / units.length) + ' s');
    if (write) { fs.writeFileSync(path.join(repo, 'tests', 'roundrobin.json'), JSON.stringify(out, null, 0).replace(/\},"/g, '},\n"') + '\n'); put('GDD.md', 'robin', '| Fighter | matches won | stocks | ' + '\n|---|---|---|\n' + L.map(([k, o]) => `| ${k} | ${(100 * o.w / o.n).toFixed(0)} % of ${o.n} | ${o.s > 0 ? '+' : ''}${o.s} |`).join('\n')); } return;
  }
  console.log('node tools/balance.js table | ko | robin | chains [--write] [--only=a,b] [--jobs=N]'); process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });

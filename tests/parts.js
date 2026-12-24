// Runs tests/sim.js in several processes at once (ROADMAP P-01). tests/sim.js stays the one file everybody writes in; nothing in it has to know about this file.
//   node tests/sim.js             every section, spread over the machine's cores: the same lines in the same order, the same last line and exit code as one after the other
//   node tests/sim.js 457 460     only these sections (a range works too: 457-460)
//   node tests/sim.js --one       everything in one process, in the order of the file (for a debugger)
//   node tests/sim.js --times     also says how long the slowest sections took
// A section starts at its line `// ---------- <number>. ...`. Declarations at the start of a line (const, let, function, class) are shared by all sections and run first, in every process;
// everything else at the start of a line belongs to its section. Every section begins with random numbers of its own (the seed hangs on its number), so a new section never changes another one's result.
// A section that measures time (process.hrtime) runs at the end, alone.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), util = require('util'), Module = require('module'), vm = require('vm');

// The slowest sections go first, so that no core waits for one of them at the end. Only the order: a number that is missing or gone does no harm.
const FIRST = '399 200 245 227 75 141 405 392 114 19 244 401 380 8 290 286 137 149 172 152 450 461 40 398 406 185 44 189 72 122'.split(' ');

const HEAD = /^\/\/ ---------- (\S+?)\.? /, DECL = /^(async function|function|class|const|let|var)\b/, GOES_ON = /^(\s|[})\]]|\/\/|$|catch\b|else\b|finally\b)/, EMPTY = /^\s*(\/\/.*)?$/, LAST = /^(console\.log\(`\\n\$\{passes\} passed|if \(failures\) process\.exitCode)/;
const parses = c => { try { new vm.Script('(function(){' + c + '\n})'); return true; } catch (e) { return false; } };

// The file as sections: { name, at (line, from 0), stmts: [[from, to)] } with the statements that are not declarations; `last` = the statements that print the sum.
function split(text) {
  const T = text.split('\n'), secs = [], last = []; let cur = null, i = T.findIndex(l => /^\/\/ ---------- 0\. /.test(l));
  while (i < T.length) {
    const h = T[i].match(HEAD); if (h) { cur = { name: h[1], at: i, stmts: [], alone: false }; secs.push(cur); i++; continue; }
    if (EMPTY.test(T[i])) { i++; continue; }
    let j = i + 1; for (;;) { while (j < T.length && GOES_ON.test(T[j]) && !HEAD.test(T[j])) j++; if (j >= T.length || parses(T.slice(i, j).join('\n'))) break; j++; }
    while (j > i + 1 && EMPTY.test(T[j - 1])) j--;
    if (LAST.test(T[i])) last.push([i, j]); else if (!DECL.test(T[i])) { cur.stmts.push([i, j]); if (/process\.hrtime/.test(T.slice(i, j).join('\n'))) cur.alone = true; }
    i = j;
  }
  return { T, secs, last };
}
const seedOf = name => { const n = parseInt(name, 10); return (12345 + 1000003 * (n >= 0 ? n : [...name].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7))) >>> 0; };

// Loads the file with every section as a function; returns run(k) -> { out, n: [passed, failed, todo passed, todo failed], ms }.
function load(file) {
  const S = split(fs.readFileSync(file, 'utf8')), T = S.T.slice(), jobs = S.secs.map(() => []);
  S.secs.forEach((s, k) => s.stmts.forEach(([a, b]) => { T[a] = `__job(${k}, () => { ` + T[a]; T[b] = '}); ' + (T[b] === undefined ? '' : T[b]); }));
  S.last.forEach(([a, b]) => { for (let l = a; l < b; l++) T[l] = l === a && T[l].startsWith('}); ') ? '});' : ''; });
  let io = null; global.__job = (k, f) => { jobs[k].push(f); }; global.__io = o => { io = o; }; global.__parts = true;
  const mod = new Module(file, null); mod.filename = file; mod.paths = Module._nodeModulePaths(path.dirname(file));
  mod._compile(T.join('\n') + '\n__io({ n: () => [passes, failures, todoPass, todoFail], seed: v => { seed = v; } });', file);
  return { secs: S.secs, run(k) {
    const out = [], say = console.log, n0 = io.n(), t0 = process.hrtime.bigint(); let threw = 0; console.log = (...a) => { out.push(util.format(...a)); }; io.seed(seedOf(S.secs[k].name));
    try { jobs[k].forEach(f => f()); } catch (e) { threw = 1; out.push('FAIL  section ' + S.secs[k].name + ' stopped: ' + String(e && e.stack || e).split('\n').slice(0, 4).join(' ')); } finally { console.log = say; }
    const n = io.n().map((v, i) => v - n0[i]); n[1] += threw; return { out, n, ms: Number(process.hrtime.bigint() - t0) / 1e6 };
  } };
}

function finish(secs, res, only, times) {
  const sum = [0, 0, 0, 0]; res.forEach(r => { if (r) r.n.forEach((v, i) => { sum[i] += v; }); });
  if (times) console.log('\nSlowest sections: ' + secs.map((s, k) => [s.name, res[k] ? res[k].ms : 0]).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([n, ms]) => n + ' ' + (ms / 1000).toFixed(1) + ' s').join(', '));
  console.log(`\n${sum[0]} passed, ${sum[1]} failed` + (sum[2] + sum[3] ? `; todo ${sum[2]}/${sum[2] + sum[3]} (assigned items, not counted)` : '') + (only ? ` (only the sections ${only.join(', ')})` : ''));
  process.exitCode = sum[1] ? 1 : 0;
}

// Called by tests/sim.js behind its harness, before its first section; true = everything has been taken care of here.
exports.run = file => {
  if (global.__parts) return false;   // this is the copy that load() compiles
  const args = process.argv.slice(2), only = args.filter(a => /^\d/.test(a)), secs = split(fs.readFileSync(file, 'utf8')).secs, times = args.includes('--times');
  const want = new Set(); only.forEach(a => { const [x, y] = a.split('-').map(Number); secs.forEach((s, k) => { const [p, q] = s.name.split('-').map(Number); if (p <= (y || x) && (q || p) >= x) want.add(k); }); });
  const list = secs.map((s, k) => k).filter(k => !only.length || want.has(k)), res = [];
  let shown = 0; const show = () => { while (shown < list.length && res[list[shown]]) { const r = res[list[shown++]]; if (r.out.length) console.log(r.out.join('\n')); } };
  const cores = Math.min(8, (os.availableParallelism ? os.availableParallelism() : os.cpus().length) || 1);
  if (args.includes('--one') || cores < 2 || list.length < 4) { const L = load(file); list.forEach(k => { res[k] = L.run(k); show(); }); finish(secs, res, only.length ? only : null, times); return true; }
  const rank = k => { const i = FIRST.indexOf(secs[k].name); return i < 0 ? 1e4 + k : i; }, busy = list.filter(k => !secs[k].alone).sort((a, b) => rank(a) - rank(b)), alone = list.filter(k => secs[k].alone);
  let working = 0, alive = cores; const kids = [];
  const next = kid => { kid.k = null; if (busy.length) { kid.k = busy.shift(); working++; kid.send(kid.k); return; }
    if (alone.length) { if (working === 0) { kid.k = alone.shift(); working++; kid.send(kid.k); } else kids.idle = (kids.idle || []).concat(kid); return; }
    kid.disconnect(); };
  const done = kid => { working--; if (!busy.length && working === 0 && kids.idle) { const w = kids.idle; kids.idle = null; next(kid); w.forEach(q => { if (alone.length || q.k === null) next(q); }); } else next(kid); };
  for (let i = 0; i < cores; i++) {
    const kid = require('child_process').fork(__filename, ['child', file], { execArgv: ['--max-semi-space-size=64'], stdio: ['ignore', 'inherit', 'inherit', 'ipc'] }); kid.k = null; kids.push(kid);
    kid.on('message', r => { if (r === 'ready') { next(kid); return; } res[r.k] = r; show(); done(kid); });
    kid.on('exit', code => { alive--; if (kid.k !== null && !res[kid.k]) { res[kid.k] = { out: ['FAIL  section ' + secs[kid.k].name + ' ended its process (exit ' + code + ')'], n: [0, 1, 0, 0], ms: 0 }; working--; }
      if (alive === 0) { list.forEach(k => { if (!res[k]) res[k] = { out: ['FAIL  section ' + secs[k].name + ' did not run'], n: [0, 1, 0, 0], ms: 0 }; }); show(); finish(secs, res, only.length ? only : null, times); } });
  }
  return true;
};

if (require.main === module && process.argv[2] === 'child') { const L = load(process.argv[3]); process.on('message', k => { const r = L.run(k); process.send(Object.assign({ k }, r)); }); process.send('ready'); }

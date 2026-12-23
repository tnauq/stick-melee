// Proves that every Target Test course can be cleared (ROADMAP M3-MODE-02): plays tests/clears.json, one list of pad inputs per course, and prints the times.
//   node tools/target-clear.js [fighter ...]            replay; exit 1 when a recorded clear no longer breaks all ten targets
//   node tools/target-clear.js --search [fighter ...]   look for a new clear (minutes per course) and write it down
//   ... --search ogre --order=1,0,2                      the same, taking these targets first, in this order (a course where the quickest next target leads into a dead end)
// Run it after a change to a course, a fighter's movement or the physics; tests/sim.js does not depend on it, so such a change never turns the test suite red.
// An input = <updates><stick><buttons>: stick N (centre) L R U D, buttons j (jump, held) a (attack, tapped) b (special, tapped). "10Rj" = 10 updates to the right with jump held.
const fs = require('fs'), path = require('path'), repo = path.resolve(__dirname, '..'), FILE = path.join(repo, 'tests', 'clears.json');
let head = fs.readFileSync(path.join(repo, 'tests', 'sim.js'), 'utf8'); head = head.slice(0, head.indexOf('// ---------- 0. File integrity')).replace(/__dirname/g, JSON.stringify(path.join(repo, 'tests')));
const boot = new Function('require', 'console', 'process', head + '\nreturn boot;')(require, console, process);   // the test harness: the game without a browser
const AX = { N: [0, 0], L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] };
function start(f) {
  const pad = { id: 'fake', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  const g = boot(1280, 720, { navigator: { maxTouchPoints: 0, getGamepads: () => [pad, null, null, null] } }); g.startMatch({ mode: 'targets', f, countdown: 0, settings: { tapJump: false } });
  const btn = (i, on) => { pad.buttons[i].pressed = on; pad.buttons[i].value = on ? 1 : 0; };
  // One input, step by step; quick = the sim alone, without sound and effects.
  const quick = g.opt('() => { simStep(); simEvents.length = 0; }'), S = g.opt('() => solo.S'), over = () => g.state() !== 'playing';
  const play = (tok, step) => { const [, n, d, b] = /^(\d+)([NLRUD])([jab]*)$/.exec(tok); for (let i = 0; i < +n && !over(); i++) { pad.axes[0] = AX[d][0]; pad.axes[1] = AX[d][1]; btn(1, b.includes('j')); btn(0, b.includes('a') && i === 0); btn(2, b.includes('b') && i === 0); step(); } };
  return { g, S, over, quick: t => play(t, quick), full: t => play(t, g.update), snap: g.opt('snapshot'), restore: g.opt('restore') };
}
function replay(f, list) { const G = start(f); for (const t of list) { if (G.over()) break; G.full(t); } const S = G.S(), D = S.done; return { left: S.left, score: D ? D.score : null, frames: G.g.opt('matchFrames') }; }
// Dijkstra over coarse states (a 40-unit cell, on the ground or not, jumps left ...), earliest first; every expansion plays a short input from a snapshot of the sim.
function search(f, budget) {
  const G = start(f), P = () => G.g.players[0], t0 = Date.now(); let best = 99, evals = 0;
  const cell = p => [Math.round(p.x / 40), Math.round(p.y / 40), p.onGround ? 1 : 0, p.ledge ? 1 : 0, p.jumps, p.helpless ? 1 : 0, p.attackFrame > 0 ? p.attackType + (p.attackFrame >> 3) : p.action ? p.action.type + (p.action.t >> 3) : '', Math.sign(Math.round(p.vy / 6))].join();
  const moves = (p, S) => {
    const near = S.targets.some(q => q.on && Math.hypot(q.x - p.x, q.y - p.y + 20) < 150), out = ['8L', '8R'], busy = p.attackFrame > 0 || p.hitstop > 0;
    if (p.ledge) return ['8N', '8Nj', '8U', '8D', '8L', '8R', '8Na']; if (busy) return ['8N', '8L', '8R']; if (p.onGround) { out.push('12Rj', '12Lj', '12Nj', '3Rj', '3Lj', '8D'); } else { out.push('8N', '8D'); if (p.jumps > 0) out.push('8Rj', '8Lj', '8Nj'); }
    if (!p.helpless) out.push('10Ub', '10Rb', '10Lb', '10Nb'); if (near) out.push('8Na', '8Ra', '8La', '8Ua', '8Da', '8Db'); return out;
  };
  function next(from) {   // up to 3 ways to break one more target, the quickest first
    const seen = new Set(), heap = [from], found = [], left = from.left, kinds = new Set(); let n = 0;
    while (heap.length && found.length < (order.length ? 12 : 3) && n < (order.length ? 30000 : 9000)) {
      let k = 0; for (let i = 1; i < heap.length; i++) if (heap[i].t < heap[k].t) k = i; const q = heap[k]; heap[k] = heap[heap.length - 1]; heap.pop(); n++;
      G.restore(q.snap); const L = moves(P(), G.S());
      for (const tok of L) {
        G.restore(q.snap); G.quick(tok); evals++; const S = G.S(); if (S.lost) continue; const p = P(), t = G.g.opt('matchFrames');
        if (S.left < left) { const id = S.targets.map(z => (z.on ? 1 : 0)).join(''), due = order.find(i => q.on[i] === '1'); if (due !== undefined && id[due] === '1') continue; const kind = order.length ? id + cell(p) : id; if (!kinds.has(kind) || (!order.length && found.length < 2)) { kinds.add(kind); found.push({ snap: G.snap(), t, left: S.left, on: id, path: { tok, up: q.path }, done: !!S.done }); } if (S.done) return found; continue; }
        const c = cell(p); if (seen.has(c)) continue; seen.add(c); heap.push({ snap: G.snap(), t, left, on: q.on, path: { tok, up: q.path } });
      }
      if (Date.now() - t0 > budget) return found;
    }
    return found;
  }
  function solve(q) { if (q.left < best) { best = q.left; process.stderr.write(`${f}: ${best} left at update ${q.t} (${Math.round((Date.now() - t0) / 1000)} s, ${evals} tries)\n`); } if (q.done || !q.left) return q; if (Date.now() - t0 > budget) return null; for (const r of next(q)) { const z = solve(r); if (z) return z; } return null; }
  const end = solve({ snap: G.snap(), t: 0, left: G.S().left, on: G.S().targets.map(() => '1').join(''), path: null }); if (!end) return null; const out = []; for (let q = end.path; q; q = q.up) out.unshift(q.tok); return out;
}
const args = process.argv.slice(2), look = args.includes('--search'), order = ((args.find(a => a.startsWith('--order=')) || '').slice(8) || '').split(',').filter(Boolean).map(Number), all = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {}, who = args.filter(a => a[0] !== '-'), fighters = who.length ? who : look ? Object.keys(boot().FIGHTERS) : Object.keys(all);
let bad = 0;
for (const f of fighters) {
  if (look) { const r = search(f, 1000 * 900); if (!r) { console.log(`${f}: no clear found`); bad = 1; continue; } const now = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {}; now[f] = r.join(' '); fs.writeFileSync(FILE, JSON.stringify(now, Object.keys(now).sort(), 1) + '\n'); all[f] = now[f]; }
  const r = all[f] ? replay(f, all[f].split(' ')) : { left: 10, score: null }; if (r.score === null) bad = 1; console.log(`${f}: ${r.score === null ? 'NOT cleared, ' + r.left + ' left' : 'cleared in ' + (r.score / 60).toFixed(2) + ' s'}`);
}
process.exit(bad);

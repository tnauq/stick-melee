// The fighters' tables, written from the kit files (ROADMAP M2-ENG-08), so the docs cannot drift from the data:
//   README.md, between the two "generated: fighters" comments: the fighters and their specials;   MOVES.md: every move of every fighter.
// node tools/move-list.js            writes both files          node tools/move-list.js --check    exit 1 if they are out of date (tests/sim.js section 402 does the same)
const fs = require('fs'), path = require('path');
const { gameSource } = require('./game-source.js');
const ROOT = path.join(__dirname, '..'), A = '<!-- generated: fighters (node tools/move-list.js), do not edit by hand -->', B = '<!-- generated: end -->';
const MOVES = [['jab', 'Jab', 'A'], ['jab2', 'Jab 2', 'A, A'], ['ftilt', 'Forward tilt', 'forward + A'], ['utilt', 'Up tilt', 'up + A'], ['dtilt', 'Down tilt', 'down + A'], ['dashatk', 'Dash attack', 'A while dashing'], ['fsmash', 'Forward smash', 'hold A / flick forward + A'], ['usmash', 'Up smash', 'up, hold A'], ['dsmash', 'Down smash', 'down, hold A'],
  ['nair', 'Neutral air', 'A in the air'], ['fair', 'Forward air', 'forward + A'], ['bair', 'Back air', 'back + A'], ['uair', 'Up air', 'up + A'], ['dair', 'Down air', 'down + A'], ['nspecial', 'Neutral B', 'B'], ['sspecial', 'Side B', 'side + B'], ['uspecial', 'Up B', 'up + B'], ['dspecial', 'Down B', 'down + B']];

// The data the game runs on: only the modules with the kits and what they stand on, nothing that wants a page.
const WANT = { 'sim/exact': 'Math', 'data/fighters': 'FIGHTERS', 'data/attacks': 'attacks', 'data/moves': 'AIR_LANDING_LAG, THROWS', 'data/hitboxes': 'HITBOXES', 'sim/kit': 'resolveKit' };
function data(root = ROOT) {
  const src = gameSource(root, '<script type="module">\n' + Object.entries(WANT).map(([f, n]) => `import { ${n} } from './src/${f}.js';`).join('\n') + '\n</script>').code;
  return new Function(src + '\nreturn { FIGHTERS, attacks, THROWS, AIR_LANDING_LAG, HITBOXES, resolveKit };')();
}
function tables(D) {
  for (const t in D.HITBOXES) if (D.attacks[t] && !D.attacks[t].hitboxes) D.attacks[t].hitboxes = D.HITBOXES[t];   // src/sim/body.js does this at boot
  const K = Object.values(D.FIGHTERS).filter(s => !s.secret), times = v => (Math.round(v * 100) / 100) + 'x', weight = w => `${w}${w >= 110 ? ' (hard to launch)' : w <= 80 ? ' (easy to launch)' : ''}`;
  const row = c => '| ' + c.join(' | ') + ' |', table = (head, rows) => [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');
  const readme = table(['Fighter', 'Weight', 'Speed', 'Power', 'Look'], K.map(s => [s.name, weight(s.weight), s.info.speed, times(s.power), s.info.look])) + '\n\n**Specials**\n\n' +
    table(['Fighter', 'Neutral B', 'Side B', 'Up B', 'Down B'], K.map(s => [s.name, ...['nspecial', 'sspecial', 'uspecial', 'dspecial'].map(m => `**${s.info.moves[m]}**: ${s.info.specials[m]}`)]));
  const damage = (s, m) => { const L = m.hitboxes.length ? m.hitboxes.map(h => h.dmg ?? m.dmg) : [m.dmg], r = v => Math.round(v * s.power), hi = r(Math.max(...L)), lo = r(Math.min(...L)); return (hi === lo ? '' + hi : `${lo}-${hi}`) + (m.rehit && m.rehit.length ? ` x${m.rehit.length + 1}` : ''); };
  const list = K.map(s => { const R = D.resolveKit(s, D.attacks, D.THROWS, D.AIR_LANDING_LAG); return `## ${s.name}\n${s.desc}.${(s.info.notes || []).map(q => ' ' + q).join('')}\n\n` + table(['Move', 'Name', 'Input', 'Damage', 'Hits on frame', 'Total frames', 'Landing lag'], MOVES.map(([t, label, input]) => { const m = R.moves[t], hits = m.hitboxes.length > 0; return [label, t === 'jab2' ? s.info.moves.jab : s.info.moves[t], input, hits ? damage(s, m) : '-', hits ? (m.active > 1 ? `${m.startup + 1}-${m.startup + m.active}` : `${m.startup + 1}`) : '-', m.startup + m.active + m.recovery, /air$/.test(t) ? m.landingLag : '-']; })); });
  return { readme, moves: '# Move list\n' + 'Written by `node tools/move-list.js` from `src/fighters/`; do not edit by hand. Damage is fresh and uncharged (a range = weak to strong part of the move). Frames are counted from the press at 60 per second.\n\n' + list.join('\n\n') + '\n' };
}
function files(root = ROOT) {
  const T = tables(data(root)), readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8'), a = readme.indexOf(A), b = readme.indexOf(B);
  if (a < 0 || b < a) throw new Error('README.md has lost its "generated: fighters" comments');
  return { 'README.md': readme.slice(0, a) + A + '\n' + T.readme + '\n' + readme.slice(b), 'MOVES.md': T.moves };
}
const stale = (root = ROOT) => Object.entries(files(root)).filter(([f, text]) => { try { return fs.readFileSync(path.join(root, f), 'utf8') !== text; } catch (e) { return true; } }).map(([f]) => f);
module.exports = { data, tables, files, stale };
if (require.main === module) {
  if (process.argv.includes('--check')) { const L = stale(); console.log(L.length ? 'out of date: ' + L.join(', ') + ' (run node tools/move-list.js)' : 'README.md and MOVES.md match the kits'); process.exit(L.length ? 1 : 0); }
  for (const [f, text] of Object.entries(files())) { fs.writeFileSync(path.join(ROOT, f), text); console.log('wrote ' + f); }
}

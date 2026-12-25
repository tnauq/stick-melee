// Pictures of the game, taken from the game itself (ROADMAP M4-REL-04): for the shop page and for the README. Needs Playwright + Chromium.
//   node tools/page-pictures.js [folder = dist/pictures]          1280 x 720 as PNG, the cover 630 x 500
//   node tools/page-pictures.js docs/pictures --small             the ones the README shows, as JPEG
//   node tools/page-pictures.js app --share                       app/share.jpg, 1200 x 630: what a shared link shows
// No spoilers: the game is opened up except for what only Adventure+ gives away (the secret fighters and the Secret Forest), and a fight that names one of them stops the script.
const path = require('path'), fs = require('fs'), repo = path.resolve(__dirname, '..'), args = process.argv.slice(2), small = args.includes('--small'), share = args.includes('--share'), out = path.resolve(args.find(a => !a.startsWith('--')) || path.join(repo, 'dist', 'pictures'));
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { console.log('SKIP: playwright not installed'); process.exit(0); }
const { startPageServer } = require('./page-server.js');
// a fight: who, where, the dice, and after how many updates the picture is taken
const FIGHTS = [
  ['fight-1', ['orbit', 'rook', 'flambe', 'stick'], 'launchpad', 7, 620], ['fight-2', ['hive', 'magnus', 'blade', 'boing'], 'dragon', 3, 700], ['fight-3', ['mop', 'strings', 'golem', 'zip'], 'hothouse', 5, 560],
  ['fight-4', ['volt', 'brolly', 'snowball', 'lancer'], 'market', 11, 640], ['fight-5', ['burrow', 'ribbon', 'ogre', 'doodle'], 'ferris', 2, 760],
];
// who and what is a secret, read from the game's own tables: fighters marked `secret`, and whatever fighter or stage only Adventure+ opens
const SECRETS = "UNLOCKS.filter(u => u.kind === 'fighter' ? FIGHTERS[u.id].secret : u.kind === 'stage' && u.any.every(c => c[0] === 'advp')).map(u => u.id)";
// a screen: what is tapped (or run) to get there, and what has to be true before the picture is taken
const VIEWS = [['characters', ['m-setup', 's-p1', 's-f-orbit', 's-p2', 's-f-magnus', 's-p3', 's-f-rook', 's-p4', 's-f-hive', 's-p1'], '1'], ['stages', ['s-stage'], "openStages().every(k => shown['g-i-' + k])"], ['adventure', ['g-back', 's-back', 'm-solo', "advAt = 'e5'", 'q-m-adventure'], '1'], ['fighter', ['x-back', 'q-back', 'm-more', 'm-records', 'h-fighters', 'ga-f-flambe'], '1']], README = ['start', 'fight-1', 'fight-3', 'characters', 'stages'];
(async () => {
  fs.mkdirSync(out, { recursive: true }); const srv = await startPageServer(path.join(repo, 'index.html')), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = async (w, h) => { const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); p.on('pageerror', e => { console.log('page error: ' + e.message); process.exitCode = 1; }); await p.goto(srv.url); await p.waitForFunction(() => document.getElementById('start').classList.contains('ready')); await p.evaluate(q => __sm(q), `(UNLOCKS.forEach(u => { if (!${SECRETS}.includes(u.f || u.id)) saveData.open[u.id] = 1; }), settings.music = 0, scenery.q.i = 0, 0)`); return p; };
  const want = n => !small || README.includes(n), shot = async (p, n) => { await p.screenshot(small || share ? { path: path.join(out, n + '.jpg'), type: 'jpeg', quality: share ? 86 : 80 } : { path: path.join(out, n + '.png') }); console.log(n); };
  { const p = await page(...(share ? [1200, 630] : small ? [1280, 720] : [630, 500])); await p.evaluate(() => { __sm("openScreen('start')"); document.getElementById('st-word').style.visibility = 'hidden'; }); await p.waitForTimeout(3600); await shot(p, share ? 'share' : small ? 'start' : 'cover'); await p.context().close(); }
  if (share) { await b.close(); srv.close(); process.exit(); }
  const p = await page(1280, 720), told = await p.evaluate(q => __sm(q), SECRETS), spoilt = FIGHTS.filter(([, who, stage]) => [...who, stage].some(k => told.includes(k)));
  if (!told.length || spoilt.length) { console.log(told.length ? 'a secret in ' + spoilt.map(q => q[0]).join(', ') : 'the game names no secrets any more: look at SECRETS'); process.exit(1); }
  await p.evaluate(() => document.getElementById('st-go').click()); await p.waitForTimeout(900);
  await p.evaluate(() => __sm("(ADVENTURE.forEach((q, i) => { if (!/^f/.test(q.id)) saveData.adv[q.id] = { s: [7, 3, 7, 5, 7, 1][i % 6], t: 900 }; }), 0)"));
  for (const [n, L, ready] of VIEWS) { for (const t of L) { await p.evaluate(q => (/^[a-z]+-[\w-]+$/.test(q) ? document.getElementById(q).click() : __sm('(' + q + ', refreshScreen(), 0)')), t); await p.waitForTimeout(120); } await p.waitForFunction(q => __sm(q), ready, { timeout: 120000, polling: 250 }); await p.waitForTimeout(1500); if (want(n)) await shot(p, n); }
  await p.evaluate(() => __sm('(openMenu(), 0)'));
  for (const [n, who, stage, dice, at] of FIGHTS) {
    if (!want(n)) continue; await p.evaluate(([w, s, d]) => __sm(`(startMatch({ countdown: 0, slots: ${JSON.stringify(w)}.map(f => ({ f, cpu: true, lv: 9 })), rules: { stocks: 4, time: 0 }, settings: { stage: '${s}', items: 'high' } }), cpuRng = cpuRng.map((q, i) => mulberry32(${d} * 100 + i)), 0)`), [who, stage, dice]);
    await p.waitForTimeout(1500); await p.evaluate(k => __sm(`(() => { const now = matchFrames; for (let i = now; i < ${k} && matchState === 'playing'; i++) update(); return 0; })()`), at); await p.waitForTimeout(120); await shot(p, n);
  }
  await b.close(); srv.close(); process.exit();
})();

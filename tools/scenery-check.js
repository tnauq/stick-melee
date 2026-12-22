// Real-browser check of the 3D scenery (reviewer tool; needs Playwright + Chromium). Run: node tools/scenery-check.js [folder for screenshots]
// The node harness has no WebGL. This draws every stage, reads WebGL's error flag, checks that the picture never changes the match, that the
// game survives a lost graphics context, and reports the cost of a frame. Exits 1 on any failure.
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { console.log('SKIP: playwright not installed'); process.exit(0); }
const { startPageServer } = require('./page-server.js'), path = require('path');
(async () => {
  const shots = process.argv[2], srv = await startPageServer(path.join(__dirname, '..', 'index.html')), b = await chromium.launch(), fails = [], errs = [];
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }), E = c => pg.evaluate(c => __sm(c), c); pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (/WebGL|3D scenery/.test(m.text()) && !/ReadPixels/.test(m.text())) errs.push(m.text()); });
  await pg.goto(srv.url); await pg.waitForTimeout(500);
  if (!await E('!!backdrop')) { console.log('SKIP: this browser has no WebGL2'); await b.close(); srv.close(); return; }
  await E('scenery.q.done = true; scenery.q.i = 0'); const stages = await E('STAGE_KEYS');
  for (const k of stages) for (const mf of k === 'arena' ? [600, 4500, 9900, 15300, 20700] : [600]) {
    await E(`startMatch({ countdown: 0, settings: { stage: '${k}', p1: 'stick', p2: 'brick', cpuLevel: 6, hazards: true } }); matchFrames = ${mf}; for (let i = 0; i < 150; i++) update(); 0`); await pg.waitForTimeout(700);
    const r = await pg.evaluate(() => { const g = document.getElementById('bg').getContext('webgl2'), c = []; for (let i = 0; i < 20; i++) { const t = performance.now(); __sm('render()'); c.push(performance.now() - t); } const px = new Uint8Array(4 * 64), seen = new Set(); __sm('render()'); for (let y = 1; y < 8; y++) { g.readPixels(0, Math.floor(g.drawingBufferHeight * y / 8), 64, 1, g.RGBA, g.UNSIGNED_BYTE, px); for (let i = 0; i < 256; i += 16) seen.add(px[i] + ',' + px[i + 1] + ',' + px[i + 2]); } return { shown: __sm('scenery.shown'), err: g.getError(), ms: +c.sort((a, b) => a - b)[10].toFixed(2), colours: seen.size }; });
    console.log(k.padEnd(13), 'matchFrames', String(mf).padEnd(6), JSON.stringify(r)); if (!r.shown || r.err || r.colours < 8) fails.push(`${k} at ${mf}: ${JSON.stringify(r)}`); if (shots) await pg.screenshot({ path: path.join(shots, `${k}${mf === 600 ? '' : '-' + mf}.png`) });
  }
  // The same scripted match, drawn four ways, must end in the same state.
  const hash = async set => { await E(`matchState = 'paused'; Object.assign(settings, { flatStage: false, fixedCam: false, quality: 'high' }, ${JSON.stringify(set)}); 0`);
    return E(`(() => { startMatch({ countdown: 0, settings: { stage: 'craneyard', p1: 'zip', p2: 'brick', cpuLevel: 9, hazards: true, items: 'high' } }); cpuRng = [mulberry32(5), mulberry32(6)]; for (let i = 0; i < 2400; i++) { keys.KeyD = i % 90 < 40; keys.KeyA = i % 90 > 55; keys.KeyJ = i % 23 < 2; keys.KeyW = i % 61 < 3; update(); if (i % 150 === 0) render(); } for (const k in keys) keys[k] = false;
      const s = JSON.stringify([players.map(p => [p.x, p.y, p.vx, p.vy, p.hp, p.stocks, p.state, p.attackType]), items, projectiles, matchFrames, cpuRng.map(r => r.s), itemRng.s]); let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); matchState = 'paused'; return (h >>> 0).toString(16) + ' ' + players.map(p => Math.round(p.hp) + '%/' + p.stocks).join(' '); })()`); };
  const H = [await hash({}), await hash({ fixedCam: true }), await hash({ flatStage: true }), await hash({ quality: 'low' })]; console.log('match end state: 3D + follow', H[0], '| fixed camera', H[1], '| flat stage', H[2], '| low quality', H[3]); if (new Set(H).size !== 1) fails.push('the drawing settings changed the match: ' + H.join(' | '));
  // A lost graphics context (a phone does this to background tabs) falls back to the flat stage.
  await E(`Object.assign(settings, { flatStage: false, fixedCam: false, quality: 'high' }); matchState = 'playing'; 0`); await pg.waitForTimeout(200); const before = await E('scenery.shown'); await pg.evaluate(() => document.getElementById('bg').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()); await pg.waitForTimeout(500); const after = await E('[scenery.shown, matchState]');
  console.log('lost context: scenery', before, '->', after[0] + ', match', after[1]); if (!before || after[0]) fails.push('a lost WebGL context did not fall back to the flat stage');
  const real = errs.filter(e => !/context lost|CONTEXT_LOST/i.test(e)); if (real.length) fails.push('page errors: ' + real.slice(0, 3).join(' | '));
  await b.close(); srv.close(); if (fails.length) { fails.forEach(f => console.log('FAIL  ' + f)); process.exitCode = 1; } else console.log('OK: scenery check passed');
})();

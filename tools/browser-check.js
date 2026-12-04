// Real-browser check (reviewer tool; needs Playwright + Chromium). Run: node tools/browser-check.js [path/to/index.html]
// Measures what the node harness can't: CSS visibility and layout. Exits 1 on any failure.
const path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { console.log('SKIP: playwright not installed'); process.exit(0); }
const file = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
(async () => {
  const b = await chromium.launch(); const fails = [], out = [];
  for (const [w, h] of [[844, 390], [667, 375], [1280, 720]]) {
    const pg = await b.newPage({ viewport: { width: w, height: h } }); const errs = [];
    pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.goto(file); await pg.waitForTimeout(300);
    // Title: FIGHT! and Training fully on screen without scrolling.
    const tb = await pg.evaluate(() => ['m-start', 'm-training'].map(id => Math.round(document.getElementById(id).getBoundingClientRect().bottom)));
    out.push(`${w}x${h} title bottoms m-start ${tb[0]} m-training ${tb[1]}`);
    if (tb.some(v => v > h)) fails.push(`${w}x${h}: title button below the fold (${tb.join('/')} > ${h})`);
    // Title with no gamepad connected: no button carries the pad highlight ('sel'); every title button fits the width.
    const tsel = await pg.evaluate(() => [...document.querySelectorAll('.sel')].map(e => e.id));
    out.push(`${w}x${h} title .sel with no pad: [${tsel.join(',')}]`);
    if (tsel.length) fails.push(`${w}x${h}: pad highlight shown with no pad connected: ${tsel.join(',')}`);
    const wide = await pg.evaluate(W => [...document.querySelectorAll('#menu button')].filter(e => e.getBoundingClientRect().right > W || e.getBoundingClientRect().left < 0).map(e => e.id), w);
    if (wide.length) fails.push(`${w}x${h}: title buttons off screen horizontally: ${wide.join(',')}`);
    // Versus pause: no element with class 'hidden' may be visible.
    await pg.evaluate(() => { startMatch({ countdown: 0 }); togglePause(); });
    const vis = await pg.evaluate(() => [...document.querySelectorAll('.hidden')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.id));
    out.push(`${w}x${h} versus pause visible .hidden: [${vis.join(',')}]`);
    if (vis.length) fails.push(`${w}x${h}: .hidden elements visible in a versus pause: ${vis.join(',')}`);
    await pg.waitForTimeout(100); if (errs.length) fails.push(`${w}x${h}: page errors: ${errs.join(' | ')}`);
    await pg.close();
  }
  await b.close(); out.forEach(l => console.log(l));
  if (fails.length) { fails.forEach(f => console.log('FAIL  ' + f)); process.exitCode = 1; } else console.log('OK: browser check passed');
})();

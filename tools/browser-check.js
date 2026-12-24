// Real-browser check (reviewer tool; needs Playwright + Chromium). Run: node tools/browser-check.js [path/to/index.html]
// Measures what the node harness can't: CSS visibility and layout. Exits 1 on any failure.
const path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { console.log('SKIP: playwright not installed'); process.exit(0); }
const { startPageServer } = require('./page-server.js');   // M2-ENG-01 step 1: served over http; game code runs through __sm (works for a module page too)
(async () => {
  let srv = await startPageServer(process.argv[2] || path.join(__dirname, '..', 'index.html')), file = srv.url;
  const b = await chromium.launch(); const fails = [], out = [];
  const visit = async (pg, wait, url = file) => { if (url) await pg.goto(url); else await pg.reload(); await pg.waitForFunction(() => document.getElementById('start').classList.contains('ready')); await pg.evaluate(() => document.getElementById('st-go').click()); await pg.waitForFunction(() => document.getElementById('menu').getAnimations({ subtree: true }).every(a => a.playState !== 'running')); await pg.waitForTimeout(wait); };   // past the start screen (M3-UI-14), until the menu's buttons have slid in
  for (const [w, h] of [[844, 390], [667, 375], [1280, 720]]) {
    const pg = await b.newPage({ viewport: { width: w, height: h } }); const errs = [];
    pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await visit(pg, 200);
    // Title: FIGHT! and Training fully on screen without scrolling.
    const tb = await pg.evaluate(() => ['m-start', 'm-training'].map(id => Math.round(document.getElementById(id).getBoundingClientRect().bottom)));
    out.push(`${w}x${h} title bottoms m-start ${tb[0]} m-training ${tb[1]}`);
    if (tb.some(v => v > h)) fails.push(`${w}x${h}: title button below the fold (${tb.join('/')} > ${h})`);
    // Title with no gamepad connected: no button carries the pad highlight ('sel'); every title button fits the width.
    const tsel = await pg.evaluate(() => [...document.querySelectorAll('.sel')].map(e => e.id));
    out.push(`${w}x${h} title .sel with no pad: [${tsel.join(',')}]`);
    if (await pg.evaluate(() => performance.getEntriesByType('resource').some(q => q.name.includes('/app/music/')))) fails.push(`${w}x${h}: recorded music is loaded before a match (M3-AUD-06)`);
    if (tsel.length) fails.push(`${w}x${h}: pad highlight shown with no pad connected: ${tsel.join(',')}`);
    const wide = await pg.evaluate(W => [...document.querySelectorAll('#menu button')].filter(e => e.getBoundingClientRect().right > W || e.getBoundingClientRect().left < 0).map(e => e.id), w);
    if (wide.length) fails.push(`${w}x${h}: title buttons off screen horizontally: ${wide.join(',')}`);
    // KEYS screen (spec run 6cf8881, M3-A11Y-04d adds a row): every shown #controls button is fully inside the viewport.
    await pg.evaluate(() => document.getElementById('m-controls').click()); await pg.waitForTimeout(50);
    const cOut = await pg.evaluate(([W, H]) => [...document.querySelectorAll('#controls button')].filter(e => getComputedStyle(e).display !== 'none')
      .filter(e => { const q = e.getBoundingClientRect(); return q.bottom > H || q.right > W || q.left < 0 || q.top < 0; }).map(e => e.id), [w, h]);
    out.push(`${w}x${h} keys screen buttons outside: [${cOut.join(',')}]`);
    if (cOut.length) fails.push(`${w}x${h}: KEYS screen buttons outside the viewport: ${cOut.join(',')}`);
    await pg.evaluate(() => document.getElementById('c-back').click()); await pg.waitForTimeout(50);
    // Versus pause: no element with class 'hidden' may be visible.
    await pg.evaluate(() => __sm('startMatch({ countdown: 0 }); togglePause();'));
    const vis = await pg.evaluate(() => [...document.querySelectorAll('.hidden')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.id));
    out.push(`${w}x${h} versus pause visible .hidden: [${vis.join(',')}]`);
    if (vis.length) fails.push(`${w}x${h}: .hidden elements visible in a versus pause: ${vis.join(',')}`);
    await pg.waitForTimeout(100); if (errs.length) fails.push(`${w}x${h}: page errors: ${errs.join(' | ')}`);
    await pg.close();
  }
  // Touch controls (review 634a977; ROADMAP M1-TOUCH-01 sizes, M1-TOUCH-02 / 04 buttons): on a touch device every touch
  // button, the joystick and (once it exists, M1-TOUCH-03) the C-stick zone #czone are fully inside the viewport and none overlap, at 6 sizes.
  for (const [w, h] of [[844, 390], [667, 375], [932, 430], [915, 412], [1024, 768], [1180, 820]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); const pg = await ctx.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await visit(pg, 200);
    await pg.evaluate(() => __sm('startMatch({ countdown: 0 });')); await pg.waitForTimeout(150);
    const r = await pg.evaluate(() => [...document.querySelectorAll('#ui .btn'), document.getElementById('joystick'), document.getElementById('czone')].filter(Boolean)
      .map(e => { const q = e.getBoundingClientRect(); return { id: e.id, l: q.left, t: q.top, r: q.right, b: q.bottom, shown: getComputedStyle(e).display !== 'none' && q.width > 0 }; }));
    const ids = r.map(q => q.id);
    const outside = r.filter(q => !q.shown || q.l < 0 || q.t < 0 || q.r > w || q.b > h).map(q => q.id);
    const overl = []; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const A = r[i], B = r[j]; if (A.l < B.r && B.l < A.r && A.t < B.b && B.t < A.b) overl.push(A.id + '/' + B.id); }
    out.push(`${w}x${h} touch: ${ids.join(',')}; outside [${outside.join(',')}], overlapping [${overl.join(',')}]`);
    for (const need of ['attack', 'special', 'shield', 'zbtn', 'jbtn', 'joystick']) if (!ids.includes(need)) fails.push(`${w}x${h}: touch control #${need} missing`);
    if (outside.length) fails.push(`${w}x${h}: touch controls hidden or outside the viewport: ${outside.join(',')}`);
    if (overl.length) fails.push(`${w}x${h}: touch controls overlap: ${overl.join(',')}`);
    if (errs.length) fails.push(`${w}x${h} touch: page errors: ${errs.join(' | ')}`);
    await ctx.close();
  }
  // ROADMAP M1-TOUCH-01 (review 5f44953): with iPhone-landscape safe-area insets emulated (CDP Emulation.setSafeAreaInsetsOverride:
  // left 47, right 47, bottom 21, top 0) every touch control lies inside the safe area at all 6 sizes. Measured at 5f44953: the .btn
  // boxes are 80 px wide (74 + 2 x 3 px border, content-box) in 74 px grid columns, so #attack / #zbtn reach 6 px into the right inset.
  // VERIFIED at f88db67 (.btn box-sizing: border-box): a check since review 3520e42.
  { const bad = [];
    for (const [w, h] of [[844, 390], [667, 375], [932, 430], [915, 412], [1024, 768], [1180, 820]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); const pg = await ctx.newPage();
      const cdp = await ctx.newCDPSession(pg); let ok = true;
      try { await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, left: 47, right: 47, bottom: 21 } }); } catch (e) { ok = false; }
      if (!ok) { bad.push('no-override'); await ctx.close(); break; }
      await visit(pg, 200);
      await pg.evaluate(() => __sm('startMatch({ countdown: 0 });')); await pg.waitForTimeout(150);
      const r = await pg.evaluate(() => [...document.querySelectorAll('#ui .btn'), document.getElementById('joystick'), document.getElementById('czone'), document.getElementById('pausebtn')].filter(Boolean)
        .map(e => { const q = e.getBoundingClientRect(); return { id: e.id, l: q.left, t: q.top, r: q.right, b: q.bottom }; }));
      r.forEach(q => { if (q.l < 47 - 0.5 || q.r > w - 47 + 0.5 || q.b > h - 21 + 0.5 || q.t < -0.5) bad.push(`${w}x${h}:${q.id}(${Math.round(q.l)}..${Math.round(q.r)},${Math.round(q.b)})`); });
      await ctx.close();
    }
    if (bad.length) fails.push('M1-TOUCH-01 (verified f88db67): touch controls inside the safe area: ' + JSON.stringify(bad.slice(0, 8)));
    console.log((bad.length ? 'FAIL' : 'PASS') + '  M1-TOUCH-01: with safe-area insets left 47 / right 47 / bottom 21 every touch button, the joystick, #czone and #pausebtn lie inside the safe area at all 6 sizes  (' + JSON.stringify(bad.slice(0, 8)) + ')'); }
  // ROADMAP M2-COS-01 and "M2 new fighters" (owner session 2026-12-22): drawn at about 1/4 of the screen height, the six outfits of a fighter differ in > 10 % of
  // its pixels, and the idle silhouettes of any two fighters differ in > 20 % of theirs.
  // M3-UI-01 / M2-STG-11 / M3-RULE-01 / M2-ITM-01 / M3-UI-05: every versus screen and the results fit without scrolling, no button is cut off or covered, a tap reaches every slot, the pictures are drawn
  // Owner report 2026-12-23: a phone whose browser bar covers 60 px of the page (100vh is taller than what can be seen): both layers have the same size
  { const cx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); await cx.addInitScript(() => { const v = { width: 844, height: 330, offsetTop: 0, offsetLeft: 0, scale: 1, addEventListener() {}, removeEventListener() {} }; Object.defineProperty(window, 'visualViewport', { get: () => v }); }); const pg = await cx.newPage(); await pg.goto(file); await pg.waitForTimeout(400); const s = await pg.evaluate(() => ['c', 'bg'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].join(); })); out.push('phone with a browser bar: layers ' + s.join(' | ')); if (s[0] !== s[1] || !/,330$/.test(s[0])) fails.push('the stage and the fighters are drawn on layers of different size: ' + s.join(' | ')); await cx.close(); }
  for (const [w, h, touch] of [[667, 375, true], [844, 390, true], [932, 430, true], [390, 844, true], [1024, 768, true], [1280, 720, false], [1366, 625, false]]) {
    const cx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), pg = await cx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); await pg.goto(file); await pg.waitForTimeout(1500);
    // M3-UI-14: the start screen: the name and the words are whole and apart, somebody is drawn between them, one tap opens the menu
    const S = await pg.evaluate(() => { const box = q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, W = innerWidth, H = innerHeight, whole = r => r[0] >= 0 && r[1] >= 0 && r[2] <= W && r[3] <= H, logo = box('.st-logo svg:first-child').slice(0, 2).concat(box('.st-logo svg:last-child').slice(2)), word = box('#st-word'), top = document.elementFromPoint(W / 2, H * 0.5); return { logo, word, ok: whole(logo) && whole(word) && word[1] - logo[3] > H * 0.3 && logo[2] - logo[0] > W * 0.55 && !!top && top.id === 'st-go' && getComputedStyle(document.getElementById('menu')).display === 'none' }; });
    S.drawn = await pg.evaluate(() => { __sm('render()'); const c = document.getElementById('c'), g = c.getContext('2d').getImageData(0, Math.round(c.height * 0.5), c.width, Math.round(c.height * 0.3)).data; let n = 0; for (let i = 3; i < g.length; i += 4) if (g[i] > 200) n++; return n / (g.length / 4); });
    if (touch) await pg.tap('#st-go'); else await pg.keyboard.press('KeyQ'); await pg.waitForTimeout(300); S.menu = await pg.evaluate(() => getComputedStyle(document.getElementById('start')).display === 'none' && getComputedStyle(document.getElementById('menu')).display !== 'none');
    if (!S.ok || !S.menu || S.drawn < 0.12) fails.push(`M3-UI-14 start screen ${w}x${h}: ${JSON.stringify(S)}`);
    const press = id => (touch ? pg.tap('#' + id) : pg.click('#' + id)), bad = [];
    const fits = async id => { const r = await pg.evaluate(id => { const e = document.getElementById(id), out = []; if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) out.push('scrolls ' + e.scrollHeight + '/' + e.clientHeight); const under = q => { for (let p = q.parentElement; p && p !== e; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 1) { const a = q.getBoundingClientRect(), b = p.getBoundingClientRect(); if (a.bottom > b.bottom - 3 || a.top < b.top - 3) return true; } return false; };   // scrolled out of a list that scrolls
      const B = [...e.querySelectorAll('button')].filter(q => q.offsetWidth && getComputedStyle(q).visibility !== 'hidden' && !under(q)).map(q => [q.id, q.getBoundingClientRect()]);
      B.forEach(([i, a], n) => { if (a.left < -1 || a.right > innerWidth + 1 || a.top < -1 || a.bottom > innerHeight + 1) out.push(i + ' off screen'); const m = document.elementFromPoint((a.left + a.right) / 2, (a.top + a.bottom) / 2); if (!m || !(m.id === i || m.closest('button') && m.closest('button').id === i)) out.push(i + ' covered'); B.slice(n + 1).forEach(([j, b]) => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3) out.push(i + ' / ' + j); }); });
      const blank = [...e.querySelectorAll('canvas')].filter(q => q.offsetWidth && !q.getContext('2d').getImageData(0, 0, q.width, q.height).data.some(v => v)).map(q => q.id); if (blank.length) out.push('blank ' + blank.join('+')); return out; }, id); r.forEach(t => bad.push(id + ': ' + t)); };
    // M3-UI-03: the main menu and the rooms behind it
    await pg.waitForTimeout(500); await fits('menu'); await press('m-settings'); await pg.waitForTimeout(250); for (const t of ['controls', 'sound', 'picture', 'comfort', 'quick', 'save']) { await press('n-tab-' + t); await fits('settings'); if (t !== 'sound') continue;
      // M3-UI-09: the sound room: nothing sticks out at the sides, a tap on a stage plays its recording, a second one stops it
      await press('n-tracks'); await pg.waitForTimeout(250); await press('z-fd'); let p = ''; for (let i = 0; i < 60 && !p; i++) { await pg.waitForTimeout(100); p = await pg.evaluate(() => __sm('MUSIC.part()')); } const out = await pg.evaluate(() => [...document.querySelectorAll('#tracks button, #z-now')].filter(q => { const r = q.getBoundingClientRect(); return !r.width || r.left < -1 || r.right > innerWidth + 1; }).map(q => q.id)); await press('z-fd'); if (p !== 'start' || out.length || await pg.evaluate(() => __sm('MUSIC.part()')) !== null) bad.push('sound room ' + p + ' ' + out); await press('z-back'); } await press('n-back'); await press('m-records'); await pg.waitForTimeout(250); if (h < w) await fits('records'); await press('h-back'); await press('m-credits'); await pg.waitForTimeout(250); await fits('credits'); await press('k-back'); await pg.waitForTimeout(400);
    // M3-REP-02: two short matches are recorded, their screen fits, one plays; every control of the bar works by hand; the shelf survives a reload
    await pg.evaluate(() => __sm(`(() => { for (const L of [['stick', 'blade'], ['volt', 'puff', 'zip', 'brick']]) { startMatch({ countdown: 0, slots: L.map(f => ({ f, cpu: true, lv: 9 })), rules: { stocks: 2 }, settings: { stage: 'fd' } }); PRESENT.on = false; for (let i = 0; i < 30000 && matchState === 'playing'; i++) update(); PRESENT.on = true; } openMenu(); return 0; })()`)); await pg.waitForTimeout(400); await press('m-replays'); await pg.waitForTimeout(300); await fits('replays'); await press('y-1'); await press('y-play'); await pg.waitForTimeout(500);
    const film = () => pg.evaluate(() => __sm("[cinema.on, cinema.paused, cinema.speed, cinema.inputs, debugHitboxes, !!cinema.cam, Math.sign(cinema.t)].join()")); if (await film() !== 'true,false,1,false,false,false,1') bad.push('replay ' + await film()); await fits('cinema'); for (const k of ['play', 'step', 'more', 'less', 'speed', 'inputs', 'boxes', 'cam']) { await press('d-' + k); await pg.waitForTimeout(80); } if (await film() !== 'true,true,2,true,true,true,1') bad.push('replay bar ' + await film());
    { const L = await pg.evaluate(() => { const r = document.getElementById('d-line').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await pg.mouse.click(...L); let at = 0; for (let i = 0; i < 40 && Math.abs(at - 0.5) > 0.05; i++) { await pg.waitForTimeout(150); at = await pg.evaluate(() => __sm("cinema.t / cinema.rec.len")); } if (Math.abs(at - 0.5) > 0.05) bad.push('replay line ' + at); } await pg.evaluate(() => __sm("(debugHitboxes = cinema.inputs = false, 0)")); await press('d-exit'); await pg.waitForTimeout(200); await fits('replays'); await visit(pg, 600, null); await press('m-replays'); await pg.waitForTimeout(500); { const n = await pg.evaluate(() => __sm("shownReplays().length + screen")); if (n !== '2replays') bad.push('shelf after a reload ' + n); } await press('y-back'); await pg.waitForTimeout(300);
    // M5-MODE-01: putting a tournament together, the bracket, matches played behind the screen, the winner
    await press('m-cup'); await pg.waitForTimeout(400); await fits('cup'); await press('u-e3'); await press('u-ctl'); await press('u-f'); await press('u-kind'); await pg.waitForTimeout(100); await fits('cup'); await pg.evaluate(() => __sm("(RULE_PRESETS.competitive.set.stocks = 1, 0)")); await press('u-go'); await pg.waitForTimeout(700); const map = async () => (await pg.evaluate(() => { const r = document.getElementById('u-next').getBoundingClientRect(), m = document.getElementById('u-map').getBoundingClientRect(), B = [...document.querySelectorAll('#u-next button')].filter(q => q.offsetWidth).map(q => q.getBoundingClientRect()); return r.bottom <= innerHeight + 1 && m.height > 90 && B.every(q => q.left >= -1 && q.right <= innerWidth + 1 && q.bottom <= innerHeight + 1); })); if (!await map()) bad.push('bracket cut off');
    await press('u-all'); for (let i = 0; i < 200 && await pg.evaluate(() => __sm('!!cupNow')); i++) await pg.waitForTimeout(150); await pg.waitForTimeout(200); if (await pg.evaluate(() => __sm("cupReady(cup).every(m => m.p.some(e => !cup.who[e].cpu)) && cup.matches.some(m => m.win !== null) && matchState")) !== 'menu') bad.push('CPU matches not skipped'); if (!await map()) bad.push('bracket cut off later');
    await press('u-play'); await pg.waitForTimeout(400); if (await pg.evaluate(() => __sm("matchState + lineup.slots.filter(q => !q.cpu).length")) !== 'playing1') bad.push('no tournament match'); await pg.evaluate(() => __sm("(cup.who.forEach(w => { w.cpu = true; }), openMenu(), openScreen('cup'), 0)")); await pg.waitForTimeout(200); await press('u-all'); for (let i = 0; i < 200 && await pg.evaluate(() => __sm('!!cupNow')); i++) await pg.waitForTimeout(150); await pg.waitForTimeout(300); if (!/wins the tournament!$/.test(await pg.evaluate(() => document.getElementById('u-vs').textContent)) || !await map()) bad.push('no winner'); await press('u-new'); await pg.evaluate(() => __sm("(RULE_PRESETS.competitive.set.stocks = 4, 0)")); await press('u-back'); await pg.waitForTimeout(300);
    await press('m-setup'); await press('s-p3'); await press('s-f-volt'); await press('s-c4'); await press('s-teams'); await pg.waitForTimeout(60); await fits('setup'); await press('s-rules'); await pg.waitForTimeout(60); await fits('rules'); await press('r-items'); await pg.waitForTimeout(60); await fits('itemlist'); await press('i-back'); await press('r-set-competitive'); await press('r-back'); await press('s-stage');
    for (let i = 0; i < 80 && await pg.evaluate(() => __sm("STAGE_KEYS.some(k => shown['g-i-' + k] !== stageLook())")); i++) await pg.waitForTimeout(100); await fits('stages'); await press('g-fountain'); await press('s-go'); await pg.waitForTimeout(100);
    const st = await pg.evaluate(() => __sm("[matchState, players.map(q => q.fighter).join('/'), currentStage, rules.ledges, lineup.teams].join()")); if (!/^playing,\w+\/\w+\/volt\/\w+,fountain,60,true$/.test(st)) bad.push('match ' + st);
    await pg.evaluate(() => __sm("(countdown = 0, players[1].stocks = 0, players[3].stocks = 0, players[1].outAt = 10, players[3].outAt = 90, players[0].stats.kos = 3, 0)")); await pg.waitForTimeout(1900); await fits('over'); await press('o-rematch'); await pg.waitForTimeout(60); if (await pg.evaluate(() => __sm('matchState')) !== 'playing') bad.push('no rematch');
    // the solo screen, and every solo mode drawn for a while and brought to its results
    await pg.evaluate(() => __sm("(openMenu(), 0)")); await press('m-solo'); await pg.waitForTimeout(60); await press('q-f-puff'); await pg.waitForTimeout(60); await fits('solo');
    for (const [m, end] of [['targets', 'solo.S.targets.forEach(q => { q.on = false; }); solo.S.left = 0'], ['homerun', "for (let i = 0; i < 605; i++) update(); players[1].hp = 90; applyHit(players[0], players[1], 25, 60, 42, 95, {}); for (let i = 0; i < 40; i++) { update(); if (i % 10 === 0) render(); } solo.S.phase = 'over'; solo.S.t = 999"], ['mm10', 'solo.S.kos = 10']]) {
      await pg.evaluate(() => __sm("(openMenu(), openScreen('solo'), 0)")); await press('q-m-' + m); await pg.waitForTimeout(120); await pg.evaluate(e => __sm(`(() => { countdown = 0; for (let i = 0; i < 50; i++) update(); render(); ${e}; update(); return 0; })()`), end); await pg.waitForTimeout(1500); await fits('over'); if (await pg.evaluate(() => __sm("matchState + solo.key + !$('o-modes').classList.contains('hidden')")) !== 'gameOver' + m + 'true') bad.push(m + ' did not end'); await press('o-modes'); await pg.waitForTimeout(40);
      if (await pg.evaluate(() => __sm('screen')) !== 'solo') bad.push(m + ': Modes does not lead back'); }
    // M5-MODE-02: Adventure: the map fits on every page, a place is won, the next one opens, the end opens Adventure+
    await pg.evaluate(() => __sm("(saveData.adv = {}, saveData.advp = {}, openMenu(), openScreen('adv'), 0)")); await pg.waitForTimeout(300); await fits('adv'); await press('x-go'); await pg.waitForTimeout(200); await pg.evaluate(() => __sm("(countdown = 0, players[1].stocks = 0, leaveMatch(players[1]), 0)")); await pg.waitForTimeout(1900); await fits('over'); await press('o-rematch'); await pg.waitForTimeout(200); if (await pg.evaluate(() => __sm("screen + advAt + !!saveData.adv.a1")) !== 'adva2true') bad.push('the map does not go on');
    await pg.evaluate(() => __sm("(ADVENTURE.forEach(q => { if (!q.plus) saveData.adv[q.id] = { s: 7, t: 60 }; }), advPlus = true, advAt = 'x1', saveData.advp.c4 = { s: 1, t: 60 }, refreshScreen(), 0)")); for (const k of ['a1', 'b3', 'c4', 'x1']) { await pg.evaluate(id => __sm(`(advAt = '${id}', refreshScreen(), 0)`), k); await pg.waitForTimeout(80); await fits('adv'); }
    await pg.evaluate(() => __sm("(saveData.adv = {}, saveData.advp = {}, advPlus = false, 0)"));
    // M3-MODE-01 / M3-BOSS-01: Classic from its door to its end: the screen fits, a stage plays and is counted, the boss comes out of his wall, a tap ends that, and he goes out
    await pg.evaluate(() => __sm("(tour = null, openMenu(), openScreen('tour'), 0)")); await pg.waitForTimeout(300); await fits('tour'); await press('j-l2'); await press('j-go'); await pg.waitForTimeout(200); await pg.evaluate(() => __sm("(countdown = 0, players[1].stocks = 0, leaveMatch(players[1]), 0)")); await pg.waitForTimeout(1900); await fits('over'); await press('o-rematch'); await pg.waitForTimeout(100); await pg.evaluate(() => __sm("(tour.at = 2, refreshScreen(), 0)")); await fits('tour');
    await pg.evaluate(() => __sm("(tour.at = 10, 0)")); await press('j-go'); if (!await pg.evaluate(() => __sm("(() => { for (let i = 0; i < 230 && entrance; i++) { update(); if (i % 30 === 0) render(); } return !!entrance && matchFrames === 0; })()"))) bad.push('the boss has no entrance'); await pg.mouse.click(w / 2, h / 2); if (await pg.evaluate(() => __sm("!!entrance || document.getElementById('pausebtn').classList.contains('hidden')"))) bad.push('a tap does not end the entrance'); await pg.evaluate(() => __sm("(() => { countdown = 0; for (let i = 0; i < 160; i++) { update(); if (i % 40 === 0) render(); } solo.S.boss.dead = 160; for (let i = 0; i < 44; i++) update(); return 0; })()")); await pg.waitForTimeout(2200); if (await pg.evaluate(() => __sm("tour.over + currentStage + document.getElementById('over-title').textContent")) !== 'wonmainframeCPU is shut down!') bad.push('the boss did not go out'); await press('o-rematch'); await pg.waitForTimeout(200); await fits('tour'); await press('j-go');
    // M3-UNL-01 / M2-COS-02: the menu says that somebody waits, the unlocks fit, a hat is put on by hand, the secret fighter is an outline until the match begins and joins when he is beaten
    await pg.evaluate(() => __sm("(saveData = sanitizeSave(null), saveData.played.stick = 100, openNews(), openMenu(), refreshMenu(), 0)")); await pg.waitForTimeout(500); if (!/waiting/.test(await pg.evaluate(() => document.getElementById('m-rec').textContent))) bad.push('nobody waits'); for (const [door, tile, back] of [['m-setup', 's-f-echo', 's-back'], ['m-solo', 'q-f-echo', 'q-back'], ['m-records', 'h-f-echo', 'h-back']]) { await press(door); await pg.waitForTimeout(150); if (await pg.evaluate(id => getComputedStyle(document.getElementById(id)).display, tile) !== 'none') bad.push('the secret is out: ' + tile); await press(back); await pg.waitForTimeout(150); } await press('m-records'); await pg.waitForTimeout(250); await press('h-unlocks'); await pg.waitForTimeout(250); if (h < w) await fits('unlocks'); await press('v-party');
    await press('v-echo'); await pg.waitForTimeout(400);
    if (await pg.evaluate(() => __sm("[matchState, dare, players[1].fighter, players[0].hat].join()")) !== 'playing,echo,echo,party') bad.push('no challenge ' + await pg.evaluate(() => __sm("[matchState, dare, players[1].fighter, players[0].hat].join()")));
    await pg.evaluate(() => __sm("(countdown = 0, players[1].stocks = 0, players[1].outAt = 10, 0)")); await pg.waitForTimeout(1900); await fits('over'); if (await pg.evaluate(() => __sm("document.getElementById('over-title').textContent + isOpen('echo') + isOpen('crown')")) !== 'ECHO JOINS YOU!truetrue') bad.push('Echo did not join'); await press('o-menu'); await pg.waitForTimeout(100); await press('m-setup'); await pg.waitForTimeout(60); await fits('setup'); await press('s-p1'); await press('s-f-echo'); if (await pg.evaluate(() => __sm("settings.p1 + settings.hat")) !== 'echoparty') bad.push('Echo cannot be picked');
    out.push(`${w}x${h} versus screens: [${bad.join('; ')}] ${st}`); if (bad.length || errs.length) fails.push(`${w}x${h}: versus screens: ${bad.join('; ')} ${errs[0] || ''}`); await cx.close();
  }
  // The arrow keys on the character screen: every button can be reached
  {
    const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); await visit(pg, 500);
    const reach = () => pg.evaluate(() => __sm(`(() => { kbNav = true; menuSel = 0; markMenuSel(); const L = menuItems(), at = i => { menuSel = i; }, seen = new Set([0]), Q = [0]; while (Q.length) { const i = Q.shift(); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { at(i); moveSel(x, y); if (!seen.has(menuSel)) { seen.add(menuSel); Q.push(menuSel); } } } return JSON.stringify(L.filter((q, i) => !seen.has(i))); })()`)).then(t => JSON.parse(t));
    const t = await reach(); await pg.click('#m-setup'); await pg.click('#s-c3'); const r = (await reach()).concat(t);
    out.push(`arrow keys on the main menu and the character screen: out of reach [${r}]`); if (r.length) fails.push('arrow keys cannot reach ' + r.join(', ')); await pg.close();
  }
  // M3-ENG-03: with 4 players no plate lies under a touch control or the pause button
  for (const [w, h] of [[667, 375], [844, 390], [932, 430], [390, 844], [1024, 768], [1180, 820]]) {
    const cx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), pg = await cx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); await visit(pg, 300);
    const r = JSON.parse(await pg.evaluate(() => __sm(`(() => { startMatch({ countdown: 0, slots: ['stick', 'brick', 'volt', 'puff'].map((f, i) => ({ f, cpu: i > 0 })) }); for (let i = 0; i < 30; i++) update(); render(); matchState = 'paused2';
      const small = cssH < 460 || cssW < 520, P = hudSpots(4).map(q => [q.x - q.w, q.y - 6, q.x + q.w, q.y + (small ? 58 : 72)]), hit = [];
      for (const id of ['joystick', 'czone', 'special', 'attack', 'shield', 'zbtn', 'jbtn', 'pausebtn']) { const e = document.getElementById(id).getBoundingClientRect(); if (!e.width) hit.push(id + ' hidden'); P.forEach((q, i) => { if (q[0] < e.right && q[2] > e.left && q[1] < e.bottom && q[3] > e.top) hit.push(id + ' / plate ' + (i + 1)); }); }
      return JSON.stringify({ hit, n: P.length }); })()`)));
    out.push(`${w}x${h} four players: covered [${r.hit}]`); if (r.hit.length || r.n !== 4 || errs.length) fails.push(`${w}x${h}: four players: ${r.hit.join(', ')} ${errs[0] || ''}`); await cx.close();
  }
  {
    const pg = await b.newPage({ viewport: { width: 800, height: 600 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); await visit(pg, 300);
    const r = JSON.parse(await pg.evaluate(() => __sm(`(() => {
      matchState = 'paused'; drawMarker = () => {};   // the marker over the head is the same in every outfit
      const cv = ctx.canvas, W = 150, H = 150, px = {};
      for (const f of FIGHTER_KEYS) for (let a = 0; a < 6; a++) {
        const d = Object.assign(JSON.parse(PLAYER_INIT[0]), { x: 700, y: 572, facing: 1, onGround: true, wasGround: true, trail: [], alt: a }); setFighter(d, f); for (let i = 0; i < 30; i++) { updateArms(d); updateLegs(d); }
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.translate(60, 96); ctx.translate(-700, -572); drawStick(d); ctx.restore(); px[f + a] = ctx.getImageData(0, 0, W, H).data;
      }
      const diff = (A, B, col) => { let u = 0, x = 0; for (let i = 0; i < W * H * 4; i += 4) { const p = A[i + 3] > 100, q = B[i + 3] > 100; if (!p && !q) continue; u++; if (p !== q || (col && Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 90)) x++; } return x / u; };
      const alt = {}, sil = {}; for (const f of FIGHTER_KEYS) { let m = 1; for (let a = 0; a < 6; a++) for (let c = a + 1; c < 6; c++) m = Math.min(m, diff(px[f + a], px[f + c], true)); alt[f] = Math.round(m * 100); }
      FIGHTER_KEYS.forEach((f, i) => FIGHTER_KEYS.slice(i + 1).forEach(g => { sil[f + '-' + g] = Math.round(diff(px[f + 0], px[g + 0], false) * 100); }));
      return JSON.stringify({ alt, sil });
    })()`)));
    out.push(`outfits, smallest difference per fighter: ${JSON.stringify(r.alt)} %; idle silhouettes: closest pair ${Object.entries(r.sil).sort((x, y) => x[1] - y[1])[0].join(' ')} %`);
    for (const f in r.alt) if (!(r.alt[f] > 10)) fails.push(`${f}: two outfits differ in only ${r.alt[f]} % of the pixels`);
    for (const k in r.sil) if (!(r.sil[k] > 20)) fails.push(`${k}: idle silhouettes differ in only ${r.sil[k]} %`);
    // ROADMAP M2-ART-FTR-01: as small as on a phone with four players on it (30 px high, black on white) every two of them still differ in > 15 % of their pixels, standing, running and in the middle of a forward smash
    const small = JSON.parse(await pg.evaluate(() => __sm(`(() => {
      const H = 30, W = 46, k = H / 100, poses = ['idle', 'run', 'smash'], px = {}, cv = ctx.canvas, out = []; saveData.openAll = true;
      for (const f of FIGHTER_KEYS) for (const q of poses) { const d = Object.assign(JSON.parse(PLAYER_INIT[0]), { x: 700, y: 560, facing: 1, onGround: true, wasGround: true, trail: [] }); setFighter(d, f); if (q === 'run') { d.vx = d.s.dash; d.running = true; } if (q === 'smash') d.attackType = 'fsmash'; for (let n = 1; n < 35; n++) { if (q === 'smash') d.attackFrame = Math.min(atkData(d).startup + 1, n); updateArms(d); updateLegs(d); stepFlair([d]); }
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(k, 0, 0, k, W * 0.45 - 700 * k, H - 602 * k); silhouette = '#000000'; picture = true; drawStick(d); picture = false; silhouette = null; ctx.restore(); const D = ctx.getImageData(0, 0, W, H).data, B = px[f + q] = []; for (let n = 3; n < D.length; n += 4) B.push(D[n] / 255); }
      FIGHTER_KEYS.forEach((a, i) => FIGHTER_KEYS.slice(i + 1).forEach(b => poses.forEach(q => { let x = 0, u = 0; px[a + q].forEach((v, n) => { const w = px[b + q][n]; x += Math.abs(v - w); u += Math.max(v, w); }); out.push([a + '-' + b + ' ' + q, Math.round(100 * x / u)]); }))); return JSON.stringify(out.sort((x, y) => x[1] - y[1])); })()`)));
    out.push(`30 px high: the closest of ${small.length / 3} pairs: ${small.slice(0, 3).map(q => q.join(' ') + ' %').join(', ')}`); for (const [k, v] of small) if (!(v > 15)) fails.push(`${k}: at 30 px the silhouettes differ in only ${v} %`);
    if (errs.length) fails.push('outfits: page errors: ' + errs.join(' | '));
    await pg.close();
  }
  // M4-REL-01: installed and without a network: a first visit, then the plug is pulled, a reload, a match
  {
    const cx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), pg = await cx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message)); await pg.goto(file + '?app'); const kept = () => pg.evaluate(async () => { const L = (await caches.keys()).filter(k => /^stick-melee-/.test(k)); return L.length ? (await (await caches.open(L[0])).keys()).length : 0; }); let n = 0; for (let i = 0; i < 60 && !(n = await kept()); i++) await pg.waitForTimeout(250);
    await cx.setOffline(true); srv.close(); await pg.reload().catch(e => errs.push('reload: ' + e.message.slice(0, 90))); await pg.waitForTimeout(800); const st = await pg.evaluate(() => { document.getElementById('m-start').click(); return [document.title, navigator.onLine, document.getElementById('menu').classList.contains('hidden'), document.querySelectorAll('.m-list button').length].join(); }).catch(e => 'dead: ' + e.message.slice(0, 80));
    out.push(`without a network: ${n} files kept, after a reload [${st}]`); if (n < 40 || !/,false,true,9$/.test(st) || errs.length) fails.push('without a network: ' + n + ' ' + st + ' ' + errs.join(' | ')); await cx.close(); srv = await startPageServer(process.argv[2] || path.join(__dirname, '..', 'index.html')); file = srv.url;
  }
  // M4-DET-04: the same seeded match of ten minutes in every browser engine that is installed here ends in the same state, to the last digit
  {
    const game = `(() => { const was = Math.random; let r = 99; Math.random = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; }; startMatch({ countdown: 0, slots: ['blade', 'puff', 'volt', 'brick'].map(f => ({ f, cpu: true, lv: 9 })), rules: { stocks: 99, time: 0 }, settings: { stage: 'craneyard', items: 'high', hazards: true } }); PRESENT.on = false; for (let i = 0; i < 36000; i++) update(); PRESENT.on = true; Math.random = was; return matchPrint() + '/' + matchFrames; })()`, got = {};
    for (const k of ['chromium', 'firefox', 'webkit']) { let e = null; try { e = await require('playwright')[k].launch(); } catch (x) { got[k] = 'not installed'; continue; } try { const pg = await e.newPage(); await visit(pg, 300); got[k] = await pg.evaluate(c => __sm(c), game); } catch (x) { got[k] = 'error ' + x.message.slice(0, 80); } await e.close(); }
    const L = Object.values(got).filter(v => v !== 'not installed'); out.push('one match in every engine: ' + JSON.stringify(got)); if (new Set(L).size !== 1 || !/^\d+\/\d+$/.test(L[0])) fails.push('the same match differs between browsers: ' + JSON.stringify(got));
  }
  await b.close(); srv.close(); out.forEach(l => console.log(l));
  if (fails.length) { fails.forEach(f => console.log('FAIL  ' + f)); process.exitCode = 1; } else console.log('OK: browser check passed');
})();

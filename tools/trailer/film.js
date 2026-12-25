// Films the real game in Chromium, frame by frame (30 fps, 2 updates per frame), from a shot list. Reviewer / owner tool, not part of the game.
//   node tools/trailer/film.js <script: trailer1 | trailer2 | a path> <out folder> [--shots a,b] [--part 1/2] [--preview [every n-th frame]] [--stills 0,12]
// Every shot becomes one .mp4, all with the same settings, so that they can be joined without encoding again; <out>/log/<shot>.json lists every sound the picture asked for (frame, name, arguments) for sound.js.
// --part 1/2 films every other shot (two of these side by side use both cores); --preview draws small pictures into one contact sheet per shot, sheet-<shot>.jpg; --stills 0,12 keeps those frames of every shot in full size, still-<shot>-<frame>.jpg.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const { startPageServer } = require('../page-server.js');
const [, , name, out, ...rest] = process.argv, opt = (k, d) => { const i = rest.indexOf('--' + k); return i < 0 ? null : rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[i + 1] : d; };
const preview = opt('preview', '6'), every = +preview || 6, only = opt('shots') ? opt('shots').split(',') : null, part = opt('part') ? opt('part').split('/').map(Number) : null, stills = opt('stills', '0') ? opt('stills', '0').split(',').map(Number) : null, W = preview ? 640 : 1920, H = preview ? 360 : 1080;
const X264 = ['-vf', 'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-tune', 'animation', '-maxrate', '24M', '-bufsize', '24M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-r', '30', '-video_track_timescale', '30000'];
(async () => {
  fs.mkdirSync(out + '/log', { recursive: true }); const srv = await startPageServer(path.join(__dirname, '..', '..', 'index.html')), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: W, height: H } });
  pg.on('pageerror', e => console.log('PAGE ERROR', e.message)); await pg.addInitScript(() => { window.__now = 0; performance.now = () => window.__now; window.requestAnimationFrame = () => 0; let s = 7; window.__seed = v => { s = v % 2147483647 || 1; }; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
  await pg.goto(srv.url); await pg.waitForFunction(() => window.__sm, null, { timeout: 60000 }); await pg.waitForTimeout(300);
  const script = fs.existsSync(name) ? name : path.join(__dirname, name + '.js'), pics = script.replace(/\.js$/, '-pics.js');
  if (fs.existsSync(pics)) { const keep = out + '/pics.json', have = fs.existsSync(keep), L = have ? JSON.parse(fs.readFileSync(keep)) : await require(path.resolve(pics))(srv.url, b); if (!have) fs.writeFileSync(keep, JSON.stringify(L)); await pg.evaluate(L => { window.__pics = L; }, L); }   // pictures of the game's own screens, taken beforehand (once per folder)
  await pg.evaluate(([dir, shots]) => { __sm(dir); __sm(shots); }, [fs.readFileSync(path.join(__dirname, 'director.js'), 'utf8'), fs.readFileSync(script, 'utf8')]);
  await pg.evaluate(p => __sm(`FILM.scale = ${p ? 0.75 : 0.67}; FILM.preview = ${p}`), !!preview); await pg.evaluate(async () => { await document.fonts.load('40px Anton'); const c = document.createElement('canvas').getContext('2d'); c.font = '40px Anton'; c.fillText('A', 0, 0); }); await pg.waitForTimeout(200);
  const list = await pg.evaluate(() => __sm('FILM.shots.map(s => [s.id, s.n])')); let start = 0; const starts = {}; for (const [id, n] of list) { if (starts[id]) throw new Error('two shots are called ' + id); starts[id] = [start, n]; start += n; }
  fs.writeFileSync(out + '/shots.json', JSON.stringify({ total: start, starts }, null, 1)); const t0 = Date.now(), mine = list.filter(([id], k) => (!only || only.some(o => o === id || (o.endsWith('*') && id.startsWith(o.slice(0, -1))))) && (!part || k % part[1] === part[0] - 1)); console.log(list.length, 'shots,', start, 'frames =', (start / 30).toFixed(1), 's; now', mine.length);
  const dims = !preview && fs.existsSync(out + '/dims.json') ? JSON.parse(fs.readFileSync(out + '/dims.json')) : {};   // join.js: which frames have to be darker so that nothing flashes too fast
  for (const [id, n] of mine) {
    await pg.evaluate(([id, d]) => __sm(`FILM.begin('${id}'); FILM.dims = ${JSON.stringify(d || null)}; 0`), [id, dims[id]]); let ff, done; const tmp = `${out}/tmp-${id}.mp4`;
    if (!preview && !stills) { ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', ...X264, tmp]); ff.stderr.on('data', d => console.log(String(d))); done = new Promise(r => ff.on('close', r)); }
    const sheet = []; for (let i = 0; i < n; i++) { const show = stills ? stills.includes(i) || (stills.includes(-1) && i === n - 1) : !preview || i % every === Math.floor(every / 2) || i === n - 1; await pg.evaluate(([i, show]) => __sm(`FILM.frame(${i}, ${show})`), [i, show]); if (!show) continue;
      const buf = await pg.screenshot({ type: 'jpeg', quality: 92 }); if (stills) fs.writeFileSync(`${out}/still-${id}-${i}.jpg`, buf); else if (preview) { const f = `${out}/p-${id}-${String(sheet.length).padStart(3, '0')}.jpg`; fs.writeFileSync(f, buf); sheet.push(f); } else if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    if (stills) { console.log(id, Math.round((Date.now() - t0) / 1000) + 's'); continue; }
    fs.writeFileSync(`${out}/log/${id}.json`, JSON.stringify(await pg.evaluate(() => __sm('FILM.log'))));
    if (preview) { const c = 6, r = Math.ceil(sheet.length / c); execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', `${out}/p-${id}-%03d.jpg`, '-vf', `scale=320:-1,tile=${c}x${r}`, '-frames:v', '1', `${out}/sheet-${id}.jpg`]); sheet.forEach(f => fs.unlinkSync(f)); }
    else { ff.stdin.end(); const code = await done; if (code) throw new Error('ffmpeg failed on ' + id); fs.renameSync(tmp, `${out}/${id}.mp4`); }
    console.log(id, n, 'frames', Math.round((Date.now() - t0) / 1000) + 's');
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });

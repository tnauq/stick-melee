// Films the real game in Chromium, frame by frame (30 fps, 2 updates per frame), from a shot list. Reviewer / owner tool, not part of the game.
//   node tools/trailer/film.js <trailer1|trailer2> <out folder> [--shots a,b] [--preview]
// Every shot becomes one .mp4; <out>/log.json lists every sound the game asked for (frame, name, arguments) so music.py can place the effects.
// --preview draws small pictures, every 6th frame only, into one contact sheet per shot.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const { startPageServer } = require('../page-server.js');
const [, , name, out, ...rest] = process.argv, preview = rest.includes('--preview'), only = rest.includes('--shots') ? rest[rest.indexOf('--shots') + 1].split(',') : null;
const W = preview ? 640 : 1920, H = preview ? 360 : 1080;
(async () => {
  fs.mkdirSync(out, { recursive: true }); const srv = await startPageServer(path.join(__dirname, '..', '..', 'index.html')), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await b.newPage({ viewport: { width: W, height: H } });
  pg.on('pageerror', e => console.log('PAGE ERROR', e.message)); await pg.addInitScript(() => { window.__now = 0; performance.now = () => window.__now; window.requestAnimationFrame = () => 0; let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
  await pg.goto(srv.url); await pg.waitForTimeout(300);
  await pg.evaluate(([dir, shots]) => { __sm(dir); __sm(shots); }, [fs.readFileSync(path.join(__dirname, 'director.js'), 'utf8'), fs.readFileSync(path.join(__dirname, name + '.js'), 'utf8')]);
  await pg.evaluate(p => __sm(`FILM.scale = ${p ? 0.75 : 0.67}`), preview); const list = await pg.evaluate(() => __sm('FILM.shots.map(s => [s.id, s.n])')); let start = 0; const starts = {}, logs = fs.existsSync(out + '/log.json') && only ? JSON.parse(fs.readFileSync(out + '/log.json')) : {};
  for (const [id, n] of list) { starts[id] = [start, n]; start += n; }
  fs.writeFileSync(out + '/shots.json', JSON.stringify({ total: start, starts }, null, 1)); const t0 = Date.now();
  for (const [id, n] of list) {
    if (only && !only.includes(id)) continue; await pg.evaluate(id => __sm(`FILM.begin('${id}')`), id); let ff, done; const tmp = `${out}/tmp-${id}.mp4`;
    if (!preview) { ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', tmp]); ff.stderr.on('data', d => console.log(String(d))); done = new Promise(r => ff.on('close', r)); }
    const sheet = []; for (let i = 0; i < n; i++) { const show = !preview || i % 6 === 3 || i === n - 1; await pg.evaluate(([i, show]) => __sm(`FILM.frame(${i}, ${show})`), [i, show]); if (!show) continue;
      const buf = await pg.screenshot({ type: 'jpeg', quality: 92 }); if (preview) { const f = `${out}/p-${id}-${String(sheet.length).padStart(3, '0')}.jpg`; fs.writeFileSync(f, buf); sheet.push(f); } else if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    logs[id] = await pg.evaluate(() => __sm('FILM.log'));
    if (preview) { const c = 5, r = Math.ceil(sheet.length / c); execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', `${out}/p-${id}-%03d.jpg`, '-vf', `scale=400:-1,tile=${c}x${r}`, '-frames:v', '1', `${out}/sheet-${id}.jpg`]); sheet.forEach(f => fs.unlinkSync(f)); }
    else { ff.stdin.end(); const code = await done; if (code) throw new Error('ffmpeg failed on ' + id); fs.renameSync(tmp, `${out}/${id}.mp4`); }
    fs.writeFileSync(out + '/log.json', JSON.stringify(logs)); console.log(id, n, 'frames', Math.round((Date.now() - t0) / 1000) + 's');
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });

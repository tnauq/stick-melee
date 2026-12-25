// A tiny local web server for the browser tools (ROADMAP M2-ENG-01). Module scripts cannot import over file://, and a module's top-level names are not globals, so the tools load the page from here.
// It serves the repo folder (or the folder of the index.html given). The game is spread over many modules, and no place in it knows all of their names; so the index.html it sends carries the whole game as ONE script,
// put together by tools/game-source.js exactly as the tests run it, and at its end one more line:
//   window.__sm = s => eval(s);
// a direct eval in the scope where every name of the game is, so that a tool can run game code by name: pg.evaluate(() => __sm('startMatch({})')).
// { native: true } sends the page as the players get it, module by module and without that line: whoever wants to know whether the real thing starts asks for this.
// The files on disk are never changed.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), { gameSource } = require('./game-source.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
// Languages (M5-L10N-01), for every tool that uses this server: TONGUE=de (or es, fr, pt, ja, xx) in the environment = the page speaks that language from the start, xx = the one that is no language, every text two fifths longer;
// WORDS=<file> = whatever the game says while the tool is at work is written down there, one JSON text a line (tools/words.js reads it).
const TONGUE = process.env.TONGUE || '', WORDS = process.env.WORDS || '', said = new Set();
const HOOK = '\n;window.__sm = s => eval(s);   // tools/page-server.js (reviewer tools only)\n' + (WORDS ? ";{ tongue.heard = new Set(); speak('en', null); const gone = new Set(), tell = () => { const L = [...tongue.heard].filter(t => !gone.has(t)); if (!L.length) return; L.forEach(t => gone.add(t)); navigator.sendBeacon('/__words', JSON.stringify(L)); }; setInterval(tell, 300); addEventListener('pagehide', tell); }\n" : '') + (TONGUE === 'xx' ? ";speak('xx', { stretch: stretched, was: new Map() });\n" : TONGUE ? `;learnTongue('${TONGUE}');\n` : '');
// html = the text of an index.html, dir = its folder: its script (the one that says type="module") becomes the whole game with HOOK at the end
function inject(html, dir) {
  const i = html.search(/<script type="module">/), j = html.indexOf('</script>', i); if (i < 0 || j < 0) return html; const G = gameSource(dir, html.slice(i, j + 9)); if (G.errors.length) throw new Error(G.errors.join('; '));
  return html.slice(0, i) + '<script type="module">\n' + G.code.replace(/<\/script/gi, '<\\/script') + HOOK + html.slice(j);
}
// startPageServer(indexPath) -> Promise<{ url, close, sent }>; url points at the index.html. { native: true }: see above. { zip: true } = compressed like a real host sends it (M4-PERF-02); sent = [path, bytes] of everything that has gone out.
function startPageServer(indexPath, { zip = false, native = false } = {}) {
  const file = path.resolve(indexPath), dir = path.dirname(file), base = path.basename(file);
  const sent = [], srv = http.createServer((req, res) => {
    if (WORDS && req.url === '/__words') { let t = ''; req.on('data', d => { t += d; }); req.on('end', () => { try { JSON.parse(t).filter(q => !said.has(q)).forEach(q => { said.add(q); fs.appendFileSync(WORDS, JSON.stringify(q) + '\n'); }); } catch (e) { /* a page that was closed in the middle */ } res.writeHead(204); res.end(); }); return; }
    const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || base;
    const p = path.resolve(dir, rel);
    if (p !== dir && !p.startsWith(dir + path.sep)) { res.writeHead(403); return res.end(); }
    fs.readFile(p, (err, buf) => {
      if (err) { res.writeHead(404); return res.end('not found'); }
      const body = p === file && !native ? Buffer.from(inject(buf.toString('utf8'), dir)) : buf, small = zip && /\.(html|js|json|css|svg|webmanifest)$/.test(p) ? zlib.gzipSync(body) : null; sent.push([rel, (small || body).length]);
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store', ...(small ? { 'Content-Encoding': 'gzip' } : {}) });
      res.end(small || body);
    });
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ url: `http://127.0.0.1:${srv.address().port}/${encodeURIComponent(base)}`, close: () => srv.close(), sent })));
}
module.exports = { startPageServer, inject };

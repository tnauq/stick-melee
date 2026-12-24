// A tiny local web server for the reviewer's browser tools (ROADMAP M2-ENG-01 step 1). Module scripts cannot import over file://,
// and a module's top-level names are not globals, so the browser tools load the page from here: it serves the repo folder (or the
// folder of the index.html given), and when it serves that index.html it appends one line to the end of the inline <script>:
//   window.__sm = s => eval(s);
// a direct eval inside the game's own scope, so a tool can run game code by name in either form: pg.evaluate(() => __sm('startMatch({})')).
// The game files on disk are never changed; only the copy sent to the browser carries the line.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const HOOK = '\n;window.__sm = s => eval(s);   // tools/page-server.js (reviewer tools only)\n';
function inject(html) { const i = html.lastIndexOf('</script>'); return i < 0 ? html : html.slice(0, i) + HOOK + html.slice(i); }
// startPageServer(indexPath) -> Promise<{ url, close, sent }>; url points at the index.html. { zip: true } = compressed like a real host sends it (M4-PERF-02); sent = [path, bytes] of everything that has gone out.
function startPageServer(indexPath, { zip = false } = {}) {
  const file = path.resolve(indexPath), dir = path.dirname(file), base = path.basename(file);
  const sent = [], srv = http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || base;
    const p = path.resolve(dir, rel);
    if (p !== dir && !p.startsWith(dir + path.sep)) { res.writeHead(403); return res.end(); }
    fs.readFile(p, (err, buf) => {
      if (err) { res.writeHead(404); return res.end('not found'); }
      const body = p === file ? Buffer.from(inject(buf.toString('utf8'))) : buf, small = zip && /\.(html|js|json|css|svg|webmanifest)$/.test(p) ? zlib.gzipSync(body) : null; sent.push([rel, (small || body).length]);
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store', ...(small ? { 'Content-Encoding': 'gzip' } : {}) });
      res.end(small || body);
    });
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ url: `http://127.0.0.1:${srv.address().port}/${encodeURIComponent(base)}`, close: () => srv.close(), sent })));
}
module.exports = { startPageServer, inject };

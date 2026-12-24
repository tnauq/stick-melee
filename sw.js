// Stick Melee as an installed app, also without a network (ROADMAP M4-REL-01). The newest version always comes first: every file is asked for at the server, and an unchanged one costs no download.
// What a page has started well with is put on the shelf as one set (message { keep: [addresses] }) and answers when the server does not. index.html?fresh throws everything away.
const SHELF = 'stick-melee-', WAIT = 3500, PART = 15000, HOME = new URL('./', self.location.href).href;
let gone = 0;   // until then (ms) the server counts as gone and the shelf answers at once
async function shelves() { return (await caches.keys()).filter(k => k.startsWith(SHELF)).sort(); }
async function kept(req) { const L = await shelves(); if (!L.length) return undefined; const c = await caches.open(L[L.length - 1]); return (await c.match(req.url, { ignoreSearch: true })) || (req.mode === 'navigate' ? c.match(HOME) : undefined); }
async function answer(req) {
  if (Date.now() < gone) { const k = await kept(req); if (k) return k; }
  const net = req.mode === 'navigate' ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(new Request(req, { cache: 'no-cache' }));   // (a navigation cannot be copied into a new request)
  // The page itself decides after WAIT; when it came from the server its parts are waited for much longer, so that a slow line does not mix two versions.
  try { const a = await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('slow')), req.mode === 'navigate' ? WAIT : PART))]); return a.ok ? a : (await kept(req)) || a; }
  catch (e) { const k = await kept(req); if (k) { gone = Date.now() + 15000; net.catch(() => {}); return k; } return net; }
}
async function keep(list) {   // a new shelf with exactly these files, then the old ones go; nothing happens when nothing has changed
  const all = [...new Set(list)].filter(u => u.startsWith(HOME)), got = await Promise.all(all.map(async u => [u, await fetch(u, { cache: 'force-cache' })])); if (!got.length || got.some(q => !q[1].ok)) return false;
  const old = await shelves(), last = old.length ? await caches.open(old[old.length - 1]) : null, tag = a => (a && (a.headers.get('etag') || a.headers.get('last-modified'))) || null;
  if (last && (await last.keys()).length === got.length) { const was = await Promise.all(got.map(q => last.match(q[0]))); if (got.every((q, i) => tag(q[1]) && tag(q[1]) === tag(was[i]))) return false; }
  const name = SHELF + Date.now(), c = await caches.open(name); await Promise.all(got.map(q => c.put(q[0], q[1]))); await Promise.all(old.map(k => caches.delete(k))); return true;
}
// Recorded music (app/music/, M3-AUD-06) never changes under its address (?v=): what was heard once is kept in a box of its own and plays without a network; an older pressing of the same part goes.
async function record(req) {
  const c = await caches.open('stick-music'), k = await c.match(req.url); if (k) return k; const a = await fetch(req); if (!a.ok) return a; const path = u => u.split('?')[0];
  for (const q of await c.keys()) if (q.url !== req.url && path(q.url) === path(req.url)) await c.delete(q); await c.put(req.url, a.clone()); return a;
}
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && e.request.url.startsWith(HOME)) e.respondWith(e.request.url.startsWith(HOME + 'app/music/') ? record(e.request) : answer(e.request)); });
self.addEventListener('message', e => { if (e.data && Array.isArray(e.data.keep)) e.waitUntil(keep(e.data.keep).catch(() => false).then(v => { if (e.ports && e.ports[0]) e.ports[0].postMessage(v); })); });

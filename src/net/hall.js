import { newPost } from './mqtt.js';
import { newKeys, sealWith, codePlace, toText64, fromText64 } from './seal.js';
import { newLine } from './link.js';
// Who has a game open, and how the players get a line to it (M4-NET-05, M4-NET-06). Whoever opens a game is its server; the list is what the hosts call out at this moment, nobody keeps it. The topics:
//   open      a host calls out its game, every few seconds and whenever somebody asks: { id, k (a running number), key, z (region) and what the game says about itself: v, f, r, n, m, b, w }
//   ask       somebody has come to look: hosts, call out
//   code/...  a private game: whoever has its code asks here, and the host sends its card to him alone
//   to/<id>   letters to one side: { t: 'card' | 'knock' | 'let' | 'no', from, k, ... }; the addresses in them are sealed (src/net/seal.js)
// Whoever knocks gets a line, as long as there is room: what he does here, play or watch, the game itself decides (src/net/party.js).
const HALL_AT = 'stick-melee/1/', GAME_NAMES = [['Paper', 'Ink', 'Neon', 'Marble', 'Copper', 'Velvet', 'Thunder', 'Pencil', 'Crimson', 'Silver', 'Hollow', 'Lucky', 'Midnight', 'Electric', 'Golden', 'Wild'], ['Comet', 'Tiger', 'Lantern', 'Heron', 'Anchor', 'Dragon', 'Mango', 'Rocket', 'Cactus', 'Panther', 'Wizard', 'Turtle', 'Hammer', 'Raven', 'Pepper', 'Storm']];
export const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', CODE_SIZE = 5;   // without I, O, 0 and 1
export const newCode = (n = CODE_SIZE) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => CODE_LETTERS[b & 31]).join('');
export const cleanCode = t => Array.from(String(t).toUpperCase()).filter(c => CODE_LETTERS.includes(c)).join('').slice(0, CODE_SIZE);
export function gameName(id) { let h = 7; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return GAME_NAMES[0][h >>> 8 & 15] + ' ' + GAME_NAMES[1][h >>> 16 & 15]; }   // a game among strangers has a made-up name: nobody gives his own away, and nobody can write something into the list
export const REGIONS = ['Americas', 'Europe, Africa', 'Asia, Pacific'];
export function regionOf(minutes) { const h = -minutes / 60; return h < -1.5 ? 0 : h < 4.6 ? 1 : 2; }   // from the distance of the device's clock to UTC, nothing else
// H = { relays, stuns, open(url) -> a WebSocket, facts() -> what the card of the open game says, region, now(), later(f, ms) -> stop(), change() (something to show has changed), room(n) -> may one more come in, now that n have a line here?
//   somebody else's game: line() (there is a line to it now), sure(object), fast(bytes), shut(why) (the line is gone), fail(why) (there will be none: 'silent', 'full', 'no way', 'damaged', 'left')
//   the own game: guest(line, null | object | false) (somebody is here | says something | is gone), quick(line, bytes) (his presses) }
export function newHall(H) {
  const me = newCode(10), games = new Map(), timers = new Set(), guests = new Set(), coming = new Set(); let post = null, mine = null, L = null, asked = null, seek = null, looking = false, gone = false, count = 0;   // guests: the lines into the own game, coming: those that are not open yet; L: the line into somebody else's
  const later = (f, ms) => { const stop = H.later(() => { timers.delete(stop); if (!gone) f(); }, ms); timers.add(stop); };
  const tell = (to, o) => { if (post) post.post(HALL_AT + to, JSON.stringify(Object.assign({ k: ++count }, o))); }, plain = (o, k, n) => typeof o[k] === 'string' && o[k].length <= n && /^[\w-]+$/.test(o[k]);
  const card = () => Object.assign({ id: me, key: mine.keys.pub, z: H.region }, H.facts()), callOut = () => { if (mine && !mine.code) { mine.told = H.now(); tell('open', card()); } };
  function connect() {   // a line into somebody else's game
    let up = false; const X = newLine({ stuns: H.stuns, sure: o => { if (L === X) H.sure(o); }, fast: B => { if (L === X) H.fast(B); }, open: () => { if (L === X) { up = true; H.line(); H.change(); } }, shut: why => { if (L !== X) return; L = null; if (up) H.shut(why); else H.fail(why); H.change(); } });
    L = X; return X;
  }
  function welcome(after, ms = 25000) {   // a line for somebody who comes into the own game
    const X = newLine({ stuns: H.stuns, sure: o => { if (guests.has(X)) H.guest(X, o); }, fast: B => { if (guests.has(X)) H.quick(X, B); }, open: () => { coming.delete(X); guests.add(X); H.guest(X, null); callOut(); H.change(); }, shut: () => { after(); coming.delete(X); if (guests.delete(X)) H.guest(X, false); callOut(); H.change(); } });
    coming.add(X); if (ms) later(() => { if (!X.open) X.close('no way'); }, ms); return X;
  }
  const limit = (X, ms) => later(() => { if (L === X && !X.open) X.close('no way'); }, ms), room = () => H.room(guests.size + coming.size);
  async function knocked(o) {   // somebody wants to come into the game that is open here
    if (!mine || !plain(o, 'from', 12) || !plain(o, 'key', 120) || !plain(o, 'box', 2000)) return; const G = mine, old = G.said.get(o.from), forget = () => { G.said.delete(o.from); };
    if (old) { if (old !== true) tell('to/' + o.from, old); return; } if (!room()) { tell('to/' + o.from, { t: 'no', from: me }); return; }
    G.said.set(o.from, true); const S = await sealWith(G.keys.own, o.key, G.code), B = await S.unlock(o.box); if (!B || !room() || mine !== G) { forget(); return; }
    const X = welcome(forget); try { const A = { t: 'let', from: me, box: await S.lock(await X.answer(B)) }; if (mine !== G) return; G.said.set(o.from, A); tell('to/' + o.from, A); } catch (e) { X.close('damaged'); }
  }
  async function knock(g, code) {   // the way in: my addresses, sealed, again and again until the host answers
    const X = connect(), keys = await newKeys(), S = await sealWith(keys.own, g.key, code), box = await S.lock(await X.offer()); let left = 6; if (L !== X) return;
    const c = seek = { id: g.id, full: () => X.close('full'), let: async o => { if (c.done) return; const B = await S.unlock(o.box); if (!B || L !== X) return; c.done = true; await X.accept(B); limit(X, 15000); } };
    const again = () => { if (L !== X || X.open || c.done) return; if (left-- > 0) { tell('to/' + g.id, { t: 'knock', from: me, key: keys.pub, box }); later(again, 3000); } else X.close('silent'); }; again();
  }
  function heard(topic, body) {
    if (gone || !topic.startsWith(HALL_AT) || body.length > 3000) return; const at = topic.slice(HALL_AT.length); let o = null; try { o = JSON.parse(body); } catch (e) { /* not ours */ } if (!o || typeof o !== 'object') return;
    if (at === 'open') { if (!plain(o, 'id', 12) || o.id === me) return; if (o.gone) games.delete(o.id); else if (plain(o, 'key', 120) && (games.size < 60 || games.has(o.id))) games.set(o.id, Object.assign({}, o, { at: H.now() })); H.change(); return; }
    if (at === 'ask') { const G = mine, now = H.now(); if (G && !G.code && !G.due) { G.due = true; later(() => { G.due = false; if (mine === G) callOut(); }, Math.max(now % 7 * 40, 1000 - (now - G.told))); } return; }   // at most once a second, however many ask
    if (!plain(o, 'from', 12)) return; if (mine && mine.code && at === 'code/' + mine.place) { tell('to/' + o.from, Object.assign({ t: 'card', from: me }, card())); return; } if (at !== 'to/' + me) return;
    if (o.t === 'knock') knocked(o).catch(() => {}); else if (o.t === 'card' && seek && seek.card && plain(o, 'id', 12) && plain(o, 'key', 120)) { const c = seek; seek = null; c.card(o); } else if (o.t === 'let' && seek && seek.let && o.from === seek.id && plain(o, 'box', 2000)) seek.let(o).catch(() => {}); else if (o.t === 'no' && seek && seek.full && o.from === seek.id) seek.full();
  }
  const beat = () => { const now = H.now(), n = games.size; games.forEach((g, id) => { if (now - g.at > 40000) games.delete(id); }); if (mine && now - mine.told > 14000) callOut(); if (games.size !== n) H.change(); later(beat, 3000); };
  const start = () => { if (post || gone) return; post = newPost({ urls: H.relays, open: H.open, id: me, heard, state: () => { if (looking) tell('ask', { from: me }); callOut(); H.change(); } }); post.read(HALL_AT + 'to/' + me); later(beat, 3000); };
  const damaged = () => { if (L) L.close('damaged'); else H.fail('damaged'); }, letter = (t, k) => { const s = String(t).replace(/\s+/g, ''); if (!s.startsWith(k)) throw new Error('damaged'); return fromText64(s.slice(k.length)); };
  return {
    id: me, get line() { return L; }, get guests() { return [...guests]; }, get mine() { return mine && { code: mine.code, name: gameName(me) }; }, get up() { return post ? post.up : 0; }, get down() { return !!post && post.down; }, offices: () => (post ? post.list() : []), games: () => [...games.values()],
    wake() { if (post) { post.wake(); if (looking) tell('ask', { from: me }); callOut(); } },
    look() { start(); if (!looking) { looking = true; post.read(HALL_AT + 'open'); } tell('ask', { from: me }); },   // who has a game open?
    async host(code = '') {   // open a game: for everybody, or for whoever knows the code
      this.unhost(); start(); const keys = await newKeys(), place = code ? await codePlace(code) : ''; if (gone) return; mine = { code, place, keys, said: new Map(), told: 0 }; post.read(HALL_AT + (code ? 'code/' + place : 'ask')); callOut(); H.change();
    },
    unhost() { if (!mine) return; post.stop(HALL_AT + (mine.code ? 'code/' + mine.place : 'ask')); if (!mine.code) tell('open', { id: me, gone: 1 }); mine = null; },
    join(g) { if (L) return; start(); knock(g, '').catch(damaged); }, tell: callOut,   // tell(): the card has changed
    async enter(code) {   // a private game: ask where its code leads, for three minutes (the friend may still be in the app he sent the code with), then knock there
      if (L) return; start(); const c = seek = { card: g => knock(g, code).catch(damaged) }, place = await codePlace(code); let left = 72;
      const again = () => { if (seek !== c) return; if (left-- > 0) { tell('code/' + place, { from: me }); later(again, 2500); } else { seek = null; H.fail('silent'); } }; again();
    },
    // Without any office: two pieces of text that the players pass on to each other themselves.
    async invite() { const old = asked, X = asked = welcome(() => { if (asked === X) asked = null; }, 0); if (old) old.close('left'); return 'SM1' + toText64(await X.offer()); },   // a guest whose line is passed on by hand
    async reply(text) { const B = letter(text, 'SM1'), X = connect(); return 'SM2' + toText64(await X.answer(B)); },
    async accept(text) { const B = letter(text, 'SM2'), X = asked; if (X) { await X.accept(B); later(() => { if (!X.open) { X.close('no way'); H.fail('no way'); } }, 20000); } },
    stop(why = 'left') { seek = null; [...guests, ...coming].forEach(X => X.close(why)); if (L) L.close(why); },   // no line, and none on its way
    close() { if (gone) return; this.unhost(); this.stop(); gone = true; timers.forEach(f => f()); if (post) post.close(); },
  };
}

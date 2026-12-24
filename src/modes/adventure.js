import { event } from './events.js';
import { SOLO_MODES } from './solo.js';
import { bossMode } from './classic.js';
import { WOOD_MODE } from './wood.js';
// Adventure (ROADMAP M5-MODE-02, the owner's idea of 2026-12-23): a map of fights to work through over time; every place on it is a fight with an idea of its own, and some of them open a fighter, a stage or a hat
// for good (src/data/unlocks.js: ['adv', place, stars]). Adventure+ opens when CPU at the end is shut down: the same map, harder, with the secrets on it (['advp', place, stars]).
// A place: id (page letter and number), at = [x, y] on its page in per cent, from = the places that open it (one is enough, none = open at once), plus = only on the map of Adventure+; then the fight:
//   hide = nobody sees it before it opens; boss = CPU at this level, or 'wood' = Shroom (src/modes/wood.js), who = whose picture stands there then; or
//   the options of `event` (src/modes/events.js), foes and mates with the levels of the first round, stocks = yours, par = what the third star asks for (seconds; 'survive': per cent taken at most; 'points': points ahead).
const advFoe = (f, lv, o) => Object.assign({ f, lv }, o), advThin = (f, lv) => advFoe(f, lv, { wire: true, thin: true }), ADV_AIR = ['nair', 'fair', 'bair', 'uair', 'dair'];
export const ADV_PAGES = ['The Margin', 'The Middle', 'Loose Leaves', 'The Fold-out', 'The Sticker Sheet', 'The Last Page'], ADV_LETTERS = 'abdefc';   // ADV_LETTERS = which places are on which page (their id begins with it)
export const ADVENTURE = [
  { id: 'a1', at: [11, 66], name: 'First line', words: 'Stick was here before you', stage: 'battlefield', foes: [advFoe('stick', 1)], par: 40 },
  { id: 'a2', from: ['a1'], at: [30, 34], name: 'Paper plane', words: 'Puff does not come down by itself', stage: 'dreamfields', foes: [advFoe('puff', 2)], par: 45 },
  { id: 'a3', from: ['a1'], at: [35, 82], name: 'Crumbs', words: 'Three light outlines at once', stage: 'storyheights', foes: [advThin('stick', 1), advThin('zip', 1), advThin('brick', 1)], par: 25 },
  { id: 'a4', from: ['a2', 'a3'], at: [55, 60], name: 'Lost luggage', words: 'Somebody empties a suitcase over Crane Yard', stage: 'craneyard', foes: [advFoe('zip', 3)], rain: { every: 210, kinds: ['bat', 'fan', 'boombox', 'onigiri', 'neon'] }, par: 50 },
  { id: 'a5', from: ['a2'], at: [62, 20], name: 'Thumbnails', words: 'Everybody is small: the most points in a minute', stage: 'fountain', foes: [advFoe('stick', 2), advFoe('volt', 2), advFoe('puff', 2)], tiny: true, goal: 'points', time: 60, par: 3 },
  { id: 'a6', from: ['a4'], at: [86, 44], name: 'The big eraser', words: 'Brick, at twice the size', stage: 'fd', foes: [advFoe('brick', 3, { giant: true })], stocks: 3, par: 50 },
  { id: 'a7', from: ['a4'], at: [78, 82], name: 'Between a rock', words: 'Part of the scenery has got up', stage: 'lavatemple', foes: [advFoe('golem', 4)], stocks: 3, foeStocks: 2, par: 90 },
  { id: 'a8', from: ['a5'], at: [84, 14], name: 'Finders keepers', words: 'Somebody has left a chest here. It has feet', stage: 'dreamfields', foes: [advFoe('mimic', 4)], stocks: 3, foeStocks: 2, par: 90 },
  { id: 'b1', from: ['a6'], at: [11, 44], name: 'Cut and paste', words: 'Two Blades, and both of them mean you', stage: 'fountain', foes: [advFoe('blade', 3), advFoe('blade', 3)], stocks: 3, par: 60 },
  { id: 'b2', from: ['b1'], at: [30, 76], name: 'Hold the line', words: 'Last 45 seconds against three', stage: 'battlefield', foes: [advFoe('stick', 4), advFoe('zip', 4), advFoe('volt', 4)], goal: 'survive', time: 45, par: 60 },
  { id: 'b3', from: ['b1'], at: [33, 18], name: 'Off the ground', words: 'Only your attacks in the air do anything', stage: 'dreamfields', foes: [advFoe('volt', 4)], only: ADV_AIR, stocks: 3, par: 60 },
  { id: 'b4', from: ['b2', 'b3'], at: [54, 46], name: 'Lead, not ink', words: 'Zip is made of metal', stage: 'traintop', foes: [advFoe('zip', 5, { metal: true })], stocks: 3, par: 55 },
  { id: 'b5', from: ['b4'], at: [70, 82], name: 'Two columns', words: 'You have company, and so do they', stage: 'storyheights', foes: [advFoe('ogre', 5), advFoe('stick', 5)], mates: [advFoe('puff', 5)], stocks: 2, free: true, par: 60 },
  { id: 'b6', from: ['b4'], at: [87, 38], name: 'Thunder and steel', words: 'Volt and Blade, on a stage that will not keep still', stage: 'arena', foes: [advFoe('volt', 6), advFoe('blade', 6)], stocks: 3, par: 70 },
  { id: 'b7', from: ['b4'], at: [67, 14], name: 'Slippery', words: 'Somebody on eight wheels wants a word with you', stage: 'fountain', foes: [advFoe('slick', 6)], stocks: 3, foeStocks: 2, par: 90 },
  { id: 'b8', from: ['b5', 'b6'], at: [91, 80], name: 'Adrift', words: 'The ground leaves every twenty seconds. Be on the next piece', stage: 'isles', foes: [advFoe('zip', 5)], hazards: true, stocks: 3, foeStocks: 2, par: 90 },
  { id: 'b9', from: ['b2'], at: [11, 84], name: 'Point taken', words: 'A pole as long as he is, and he wants you close', stage: 'battlefield', foes: [advFoe('lancer', 5)], stocks: 3, foeStocks: 2, par: 90 },
  { id: 'b10', from: ['b5'], at: [50, 90], name: 'Cut from one sheet', words: 'Two of them, and they count as one. Mind the scissors', stage: 'fountain', foes: [advFoe('twins', 6)], stocks: 3, foeStocks: 2, par: 90 },
  { id: 'd1', from: ['a6'], at: [13, 58], name: 'Scaffolding', words: 'Two gondolas on one rope. The heavier one goes down, and he is heavier', stage: 'windows', foes: [advFoe('ogre', 4)], hazards: true, stocks: 3, foeStocks: 2, par: 90 },
  { id: 'd2', from: ['d1'], at: [33, 26], name: 'Bend, don\'t break', words: 'Two with blades in the reeds', stage: 'bamboo', foes: [advFoe('blade', 4), advFoe('lancer', 4)], hazards: true, stocks: 3, par: 70 },
  { id: 'd3', from: ['d1'], at: [36, 84], name: 'Extra ball', words: 'The most points in a minute. Watch the bulbs', stage: 'pinball', foes: [advFoe('zip', 4), advFoe('volt', 4), advFoe('stick', 4)], hazards: true, goal: 'points', time: 60, par: 3 },
  { id: 'd4', from: ['d2', 'd3'], at: [56, 52], name: 'Between floors', words: 'Nobody gets out before the doors open: last 75 seconds', stage: 'lift', foes: [advFoe('brick', 5), advFoe('golem', 5)], hazards: true, goal: 'survive', time: 75, stocks: 2, par: 90 },
  { id: 'd5', from: ['d4'], at: [78, 20], name: 'Riding lesson', words: 'The ground leans left, the ground leans right', stage: 'dragon', foes: [advFoe('lancer', 6)], hazards: true, stocks: 3, foeStocks: 2, par: 90 },
  { id: 'd6', from: ['d4'], at: [84, 74], name: 'Broadside', words: 'Hook has brought a ship, a friend and something with arms', stage: 'ships', foes: [advFoe('hook', 5), advFoe('mimic', 5)], hazards: true, stocks: 3, par: 100 },
  { id: 'e1', from: ['b1'], at: [11, 52], name: 'Toy trouble', words: 'Somebody was packed away with his spring wound up', stage: 'toybox', foes: [advFoe('boing', 4)], hazards: true, stocks: 3, foeStocks: 2, par: 90 },
  { id: 'e2', from: ['e1'], at: [30, 22], name: 'Checkmate', words: 'He carries a tower, and he puts it where you wanted to be', stage: 'chess', foes: [advFoe('rook', 4)], hazards: true, stocks: 3, foeStocks: 2, par: 95 },
  { id: 'e3', from: ['e1'], at: [31, 81], name: 'After hours', words: 'The floor is wet. There is a sign', stage: 'bonehall', foes: [advFoe('mop', 4)], hazards: true, stocks: 3, foeStocks: 2, par: 90 },
  { id: 'e4', from: ['e2', 'e3'], at: [49, 51], name: 'It is not melting', words: 'Every roll makes him bigger, and he starts big', stage: 'aurora', foes: [advFoe('snowball', 5, { giant: true })], hazards: true, stocks: 3, par: 60 },
  { id: 'e5', from: ['e2'], at: [52, 13], name: 'Outside the lines', words: 'What he draws, you can stand on. So can he', stage: 'halfpipe', foes: [advFoe('doodle', 5)], hazards: true, stocks: 3, foeStocks: 2, par: 90 },
  { id: 'e6', from: ['e4', 'e5'], at: [69, 35], name: 'Swarm', words: 'There is one of her. There are a great many of them', stage: 'hothouse', foes: [advFoe('hive', 5)], hazards: true, stocks: 3, foeStocks: 2, par: 90 },
  { id: 'e7', from: ['e4'], at: [67, 80], name: 'The ring is small', words: 'He starts at nothing, you at 60 %. That is his idea of fair', stage: 'sushi', foes: [advFoe('rikishi', 5)], hp: 60, hazards: true, stocks: 3, foeStocks: 2, par: 95 },
  { id: 'e8', from: ['e6'], at: [89, 18], name: 'Silent film', words: 'His arms are as long as the scene needs them', stage: 'theatre', foes: [advFoe('hose', 6)], hazards: true, stocks: 3, foeStocks: 2, par: 90 },
  { id: 'e9', from: ['e6', 'e7'], at: [89, 63], name: 'Holding on', words: 'Everything hangs on something. She on a kite', stage: 'balloons', foes: [advFoe('gust', 6)], hazards: true, stocks: 3, foeStocks: 2, par: 95 },
  { id: 'f1', from: ['b4'], at: [11, 42], name: 'Fuse box', words: 'He counts to three, and he has never been wrong', stage: 'launchpad', foes: [advFoe('dyno', 5)], hazards: true, stocks: 3, foeStocks: 2, par: 95 },
  { id: 'f2', from: ['f1'], at: [29, 76], name: 'Tea time', words: 'An old lady, an umbrella, a cloud of her own', stage: 'lighthouse', foes: [advFoe('brolly', 5)], hazards: true, stocks: 3, foeStocks: 2, par: 90 },
  { id: 'f3', from: ['f1'], at: [32, 17], name: 'Under pressure', words: 'If you cannot see him, jump', stage: 'hightide', foes: [advFoe('burrow', 5)], hazards: true, stocks: 3, foeStocks: 2, par: 95 },
  { id: 'f4', from: ['f2', 'f3'], at: [50, 47], name: 'No strings attached', words: 'There are five of them, and they can be cut', stage: 'clocktower', foes: [advFoe('strings', 6)], hazards: true, stocks: 3, foeStocks: 2, par: 95 },
  { id: 'f5', from: ['f2'], at: [53, 85], name: 'Ten out of ten', words: 'First the hand, then the ribbon, and the end of it last', stage: 'ferris', foes: [advFoe('ribbon', 6)], hazards: true, stocks: 3, foeStocks: 2, par: 90 },
  { id: 'f6', from: ['f3', 'f4'], at: [70, 19], name: 'Too many cooks', words: 'Two of them in one kitchen. What falls down, you may eat', stage: 'market', foes: [advFoe('flambe', 5), advFoe('brick', 4)], hazards: true, stocks: 3, par: 100 },
  { id: 'f7', from: ['f4', 'f5'], at: [73, 65], name: 'One small step', words: 'He has brought a moon', stage: 'orrery', foes: [advFoe('orbit', 6)], hazards: true, stocks: 3, foeStocks: 2, par: 95 },
  { id: 'f8', from: ['f6', 'f7'], at: [90, 37], name: 'Opposites', words: 'After the first blow you are one end of something', stage: 'transformer', foes: [advFoe('magnus', 7)], hazards: true, stocks: 3, foeStocks: 2, par: 95 },
  { id: 'f9', from: ['f8'], at: [90, 83], name: 'Group picture', words: 'Everybody hold still. Nobody will', stage: 'storyheights', foes: [advFoe('ribbon', 5), advFoe('rook', 5), advFoe('hive', 5)], stocks: 4, par: 90 },
  { id: 'c1', from: ['b6'], at: [11, 62], name: 'Red ink', words: 'The lava rises: last a minute against two', stage: 'lavatemple', foes: [advFoe('brick', 4), advFoe('puff', 4)], hazards: true, lava: 1.5, goal: 'survive', time: 60, stocks: 2, par: 70 },
  { id: 'c2', from: ['c1'], at: [30, 26], name: 'Special delivery', words: 'Ogre has the train to himself', stage: 'traintop', foes: [advFoe('ogre', 7)], stocks: 3, foeStocks: 2, par: 90 },
  { id: 'c3', from: ['c1'], at: [38, 80], name: 'Bold print', words: 'Everybody starts at 120 %', stage: 'fd', foes: [advFoe('zip', 7), advFoe('stick', 7)], hp: 120, foeHp: 120, stocks: 3, par: 40 },
  { id: 'c4', from: ['c2', 'c3'], at: [56, 50], name: 'Crowded page', words: 'Three at once', stage: 'craneyard', foes: [advFoe('stick', 4), advFoe('blade', 4), advFoe('volt', 4)], stocks: 4, par: 70 },
  { id: 'c5', from: ['c4'], at: [70, 84], name: 'Underlined twice', words: 'Two giants', stage: 'fd', foes: [advFoe('brick', 5, { giant: true }), advFoe('ogre', 5, { giant: true })], stocks: 3, par: 100 },
  { id: 'c7', from: ['c1'], at: [12, 22], name: 'Deep end', words: 'Somebody lives in the fountain, and his arm is very long', stage: 'fountain', foes: [advFoe('hook', 6)], stocks: 3, foeStocks: 2, par: 90 },
  { id: 'c8', from: ['c4'], at: [90, 84], name: 'Under the hat', words: 'You can see the hat. Watch the rest of him', stage: 'storyheights', foes: [advFoe('shade', 7)], stocks: 3, foeStocks: 2, par: 90 },
  { id: 'x1', from: ['c4'], plus: true, at: [68, 14], name: 'Traced', words: 'Somebody has copied Stick, line for line', stage: 'battlefield', foes: [advFoe('echo', 5)], stocks: 3, foeStocks: 3, par: 120 },
  { id: 'x2', from: ['c6'], plus: true, at: [90, 14], name: 'Not responding', words: 'Something is wrong with this corner of the page', stage: 'page', foes: [advFoe('glitch', 6)], stocks: 3, foeStocks: 3, par: 120 },
  { id: 'x3', from: ['x2'], plus: true, hide: true, at: [77, 33], name: 'Secret Forest', words: 'Behind the paper something has been growing', stage: 'forest', boss: 'wood', who: 'shroom', stocks: 4, par: 200 },
  { id: 'c6', from: ['c4'], at: [88, 46], name: 'CPU', words: 'Every opponent you ever beat was him', stage: 'mainframe', boss: 3, stocks: 3, par: 150 },
];
export const ADV_LAST = 'c6';
export function advPlace(id) { return ADVENTURE.find(q => q.id === id) || null; }
export function advPage(q) { return q.id[0] === 'x' ? ADV_PAGES.length - 1 : ADV_LETTERS.indexOf(q.id[0]); }   // x = the hidden places, all on the last page
export function advMap(plus, done) { return ADVENTURE.filter(q => (plus || !q.plus) && (!q.hide || (!!done && advOpen(q, done, plus)))); }   // the places there are, as far as anybody knows
export function advOpen(q, done, plus) { return (plus || !q.plus) && (!q.from || q.from.some(k => done[k])); }   // done = saveData.adv or .advp: { place: { s (stars: 1 won, 2 no stock lost, 4 par), t (best time, in updates) } }
export function advStars(done, plus) { return advMap(plus, done).reduce((a, q) => { const s = (done[q.id] || {}).s || 0; return a + (s & 1) + (s >> 1 & 1) + (s >> 2 & 1); }, 0); }
export function advPar(q, plus) { return q.goal === 'points' ? q.par : Math.round(q.par * (plus ? 1.2 : 1)); }
export function cleanAdv(raw) { const out = {}; for (const q of ADVENTURE) { const r = raw && typeof raw === 'object' ? raw[q.id] : null; if (r && typeof r === 'object' && (r.s & 1)) out[q.id] = { s: r.s & 7, t: typeof r.t === 'number' && r.t > 0 && r.t < 1e9 ? Math.floor(r.t) : 0 }; } return out; }
export function advMode(id, plus) {   // the fight at a place as a solo mode of its own; in Adventure+: levels up (3 for a single opponent, 1 for several), a stock less for you (never fewer than two; not where you only have to last), one more for a single opponent, the stages' own dangers on
  const q = advPlace(id), N = q.foes ? q.foes.length : 1, up = L => (L || []).map(k => Object.assign({}, k, { lv: Math.min(9, k.lv + (plus ? (N > 1 ? 1 : 3) : 0)) })), own = q.stocks || 3, stocks = plus && q.goal !== 'survive' ? Math.min(own, Math.max(2, own - 1)) : own, extra = { adv: true, name: q.name, words: q.words, more: 'low' };
  if (q.boss) { const M = q.boss === 'wood' ? WOOD_MODE : bossMode(plus ? 5 : q.boss); return Object.assign({}, M, extra, { start(S, G) { M.start.call(M, S, G); G.players[0].stocks = stocks; }, step(S, G) { if (G.players[0].stocks <= 0) S.done = { score: null, lost: true }; else M.step.call(M, S, G); }, ko(S, G, p) { if (p.id > 0) { M.ko.call(M, S, G, p); return; } p.stocks--; if (p.stocks > 0) G.back(p); else G.leave(p); } }); }
  return Object.assign(event(q.name, q.words, Object.assign({}, q, { foes: up(q.foes), mates: q.mates && up(q.mates), stocks, foeStocks: (q.foeStocks || 1) + (plus && !q.goal && N === 1 ? 1 : 0), hazards: !!(q.hazards || plus) })), extra);
}
SOLO_MODES.adventure = { name: 'Adventure', words: 'A map of fights: win fighters, stages and secrets', plates: 1, more: 'high', show: v => String(v), rows: () => [], adv: true };
export function advResult(q, plus, w) {   // w = { won, falls, s (seconds), taken, ahead }: the stars of this try
  if (!w.won) return 0; const p = advPar(q, plus); return 1 | (w.falls ? 0 : 2) | ((q.goal === 'survive' ? w.taken <= p : q.goal === 'points' ? w.ahead >= p : w.s <= p) ? 4 : 0);
}
export function advParWords(q, plus) { const p = advPar(q, plus); return q.goal === 'survive' ? 'Take ' + p + ' % or less' : q.goal === 'points' ? 'Win by ' + p + ' points' : 'Under ' + Math.floor(p / 60) + ':' + String(p % 60).padStart(2, '0'); }

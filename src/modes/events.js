import { OVERRIDES } from '../sim/kit.js';
import { STAGES } from '../data/stages.js';
import { course } from './targets.js';
// Event matches (ROADMAP M3-MODE-06): a fixed set-up with a goal and a way to fail. Interface: see src/modes/solo.js; every event is one of SOLO_MODES under the key ev<number>.
//   f: the fighter (none = your choice); foes / mates: slots { f, lv, metal, giant, guard (stands and shields), wire (an outline that hits hard; with thin: a light one) }; stage; stocks (yours), foeStocks; time in seconds; hp / foeHp = your / their damage at the start
//   goal: 'ko' (all foes out, inside the time if there is one) | 'survive' (until the time is up; the damage you took is the score) | 'points' (more KOs minus falls than anybody else when time is up)
//         | 'carry' (Golem brings the first opponent to platform `to`, in his hands) | 'top' (stand on the last platform of the stage before the time is up) | 'shields' (break n shields); only = the moves of yours that hurt, shots = the kinds of shots that do; brittle = at so much damage they burst; tiny, hazards, lava (how many times faster it rises), rain: { every, kinds } = items that fall; ice = nobody has a grip; 'copies' (Mimic swallows n different ones; pool = who comes next in the place of a swallowed one); nines = every sign of Glitch says 9; needs = the fighter who has to be open first; mate: the ally may not lose a stock (free: it may)
// Tiers of five: the next five open when the five before them are done.
OVERRIDES.metal = { mul: { weight: 2 } };
// The Spire (event Vault the Gap): soft platforms straight up; two of the steps are more than two jumps high.
STAGES.spire = Object.assign(course('The Spire', 380, [-190, 570, 0, 1440], [], [{ dx: 40, dy: 190, w: 110 }, { dx: 240, dy: 380, w: 110 }, { dx: -30, dy: 780, w: 120 }, { dx: 220, dy: 970, w: 110 }, { dx: 110, dy: 1370, w: 140 }], []), { spawns: [-120, 60, 140, 0], respawns: [-60, 60, 0, 0] });
const AERIALS = ['nair', 'fair', 'bair', 'uair', 'dair'], TIER = 5, time = f => { const s = Math.max(0, f) / 60; return Math.floor(s / 60) + ':' + (s % 60).toFixed(2).padStart(5, '0'); };
export const event = (name, words, o) => ({
  name, words, event: true, f: o.f || null, needs: o.needs || null, ice: !!o.ice, nines: !!o.nines, hazards: !!o.hazards, view: o.view || null, bubble: true, plates: 1 + (o.mates || []).length + o.foes.length, more: 'low', show: v => (o.goal === 'survive' ? v + '% taken' : o.goal === 'points' ? (50 - v > 0 ? '+' : '') + (50 - v) + ' points' : time(v)), stage: () => o.stage || 'battlefield',
  slots: (f, alt) => { const team = o.goal === 'points' ? -1 : 0; return [{ f: o.f || f, alt: o.f && o.f !== f ? 0 : alt, cpu: false, team }, ...(o.mates || []).map(q => Object.assign({ team }, q)), ...o.foes.map(q => Object.assign({ team: team < 0 ? -1 : 1 }, q))]; },
  hurts: o.only ? (a, move) => a.id !== 0 || o.only.includes(move) || (o.shots || []).includes(a.shot) : null,
  dress(G, p) { const q = G.slot(p); if (q.metal) { G.add(p, { id: 'event', use: 'metal', until: 'stock' }); p.color = '#c3cbe0'; } if (q.wire) G.add(p, { id: 'event', use: q.thin ? 'wire' : 'cruel', until: 'stock' }); if (q.giant) G.add(p, { id: 'size', use: 'size:big', until: 'stock' }); if (o.tiny) G.add(p, { id: 'size', use: 'size:small', until: 'stock' }); },
  start(S, G) { S.n = 0; S.fell = 0; S.kinds = []; S.pool = (o.pool || []).slice(); S.lava = o.lava || 1; G.players.forEach(p => { p.stocks = p.id === 0 ? o.stocks || 1 : o.goal === 'points' ? 99 : o.foeStocks || 1; this.dress(G, p); }); if (o.goal === 'points') G.players[0].stocks = 99; if (o.hp) G.players[0].hp = o.hp; if (o.foeHp) G.players.forEach(p => { if (p.id > (o.mates || []).length) p.hp = o.foeHp; }); if (o.start) o.start(S, G); },
  step(S, G) {
    const me = G.players[0], foes = G.players.filter(p => p.id > (o.mates || []).length), end = o.time && G.matchFrames >= o.time * 60, sum = p => p.stats.kos - p.stats.falls - p.stats.sds; if (o.rain && G.matchFrames % o.rain.every === 0) { const m = G.platforms[0]; G.spawnItem(o.rain.kinds[Math.floor(G.rnd() * o.rain.kinds.length)], m.x + 30 + G.rnd() * (m.w - 60), m.y - 320); }
    if (o.brittle) for (const p of foes) if (p.stocks > 0 && p.hp >= o.brittle && !(p.burstT > G.matchFrames)) { p.burstT = G.matchFrames + 90; G.hit(p, { vx: Math.sign(p.x - me.x) || 1, y: p.y, dmg: 1, angle: 40, set: 260 }); G.emit('sfx', 'boom'); }
    if (o.goal === 'copies') { const c = (me.overs || []).find(q => q.id === 'copy'), k = c && c.use.slice(5); if (k && !S.kinds.includes(k)) { S.kinds.push(k); S.n++; G.emit('sfx', 'twinkle'); for (const p of foes) if (p.fighter === k && S.pool.length) { G.own(p, S.pool.shift()); G.back(p); G.emit('fx', 'ring', p.x, p.y, { dur: 16, color: '#ffffff', r: 70 }); } } }
    if (o.goal === 'shields') for (const p of foes) { const b = !!(p.action && p.action.type === 'shieldbreak'); if (b && !p.wasBroken) S.n++; p.wasBroken = b; }
    if (me.stocks <= 0 || S.fail) S.done = { score: null, lost: true }; else if (o.goal === 'shields' || o.goal === 'copies') { if (S.n >= o.n) S.done = { score: G.matchFrames }; else if (end) S.done = { score: null, lost: true }; }
    else if (o.goal === 'points') { if (end) S.done = foes.every(p => sum(p) < sum(me)) ? { score: Math.max(0, 50 - sum(me)) } : { score: null, lost: true }; }
    else if (o.goal === 'carry') { const q = G.platforms[o.to]; if (me.attackType === 'cargo' && me.grabInfo && me.grabInfo.victim === 1 && me.onGround && me.x > q.x + 60 && me.x < q.x + q.w) S.done = { score: G.matchFrames }; else if (end) S.done = { score: null, lost: true }; }
    else if (o.goal === 'top') { if (me.onGround && me.onPlat === G.platforms.length - 1) S.done = { score: G.matchFrames }; else if (end) S.done = { score: null, lost: true }; }
    else if (o.goal === 'survive') { if (end) S.done = { score: Math.round(me.stats.taken) }; } else if (foes.every(p => p.stocks <= 0)) S.done = { score: G.matchFrames }; else if (end) S.done = { score: null, lost: true };
  },
  ko(S, G, p) { const mate = p.id > 0 && p.id <= (o.mates || []).length; if (mate && !o.free) S.fail = true; if (!(o.goal === 'survive' && p.id > 0)) p.stocks--; if (p.stocks > 0) { G.back(p); this.dress(G, p); } else G.leave(p); },
  rows(S, G) { return [['Time', time(G.matchFrames)], ['Damage given', Math.round(G.players[0].stats.dealt) + '%'], ['Damage taken', Math.round(G.players[0].stats.taken) + '%']]; },
  hud(S, G) { const left = o.time ? time(o.time * 60 - G.matchFrames) : time(G.matchFrames); const count = o.goal === 'shields' || o.goal === 'copies'; return [count ? S.n + ' / ' + o.n : left, G.matchFrames < 300 ? words : count ? left : name]; },
});
const cpu = (f, lv, o) => Object.assign({ f, lv }, o);
export const EVENTS = [
  event('First Steps', 'Knock Brick out once', { f: 'stick', foes: [cpu('brick', 1)] }),
  event('Short Hops Only', 'Only your aerials do anything', { foes: [cpu('stick', 3)], only: AERIALS }),
  event('Ledge Lessons', 'Three of them on the way back: keep them off the stage', { f: 'brick', foes: [cpu('stick', 3), cpu('volt', 3), cpu('blade', 3)], stage: 'fd', time: 60, start(S, G) { const m = G.platforms[0]; G.players.slice(1).forEach((p, i) => { p.x = i === 1 ? m.x - 130 : m.x + m.w + 110 + i * 40; p.y = m.y - 60 - i * 40; p.hp = 60; p.facing = i === 1 ? 1 : -1; }); } }),
  event('Tech or Die', 'Zip is on you from 50 %: last a minute', { foes: [cpu('zip', 9)], stage: 'fd', goal: 'survive', time: 60, hp: 50, stocks: 1 }),
  event('Lightning Round', 'Volt against Volt, one stock, one minute', { f: 'volt', foes: [cpu('volt', 5)], stage: 'fd', time: 60 }),
  event('Bomb Squad', 'Only bombs and mines fall on Crane Yard', { foes: [cpu('stick', 4), cpu('brick', 4), cpu('zip', 4)], stage: 'craneyard', stocks: 2, rain: { every: 80, kinds: ['boombox', 'disco'] } }),
  event('Star Power', 'A mixtape every ten seconds, three opponents', { foes: [cpu('stick', 6), cpu('blade', 6), cpu('puff', 6)], stocks: 3, rain: { every: 600, kinds: ['mixtape'] } }),
  event('Lava Floor', 'The lava comes twice as often: last 90 seconds against two', { foes: [cpu('brick', 5), cpu('zip', 5)], stage: 'lavatemple', hazards: true, lava: 2, goal: 'survive', time: 90, stocks: 2 }),
  event('Shield Breaker', 'Break three shields in a minute', { f: 'blade', foes: [cpu('stick', 5, { guard: true }), cpu('brick', 5, { guard: true }), cpu('puff', 5, { guard: true })], stage: 'fd', goal: 'shields', n: 3, time: 60 }),
  event('Home Defence', 'Your ally may not go down', { foes: [cpu('zip', 4), cpu('volt', 4)], mates: [cpu('stick', 1)], stocks: 2 }),
  event('Metal Mayhem', 'Brick has twice the weight', { foes: [cpu('brick', 6, { metal: true })], stage: 'fd', stocks: 2 }),
  event('Tiny Titans', 'Everybody is small: the most points in two minutes', { foes: [cpu('stick', 5), cpu('brick', 5), cpu('puff', 5)], tiny: true, goal: 'points', time: 120 }),
  event('Wall of Pain', 'Puff\'s back air is the only thing that works on Volt', { f: 'puff', foes: [cpu('volt', 5)], stage: 'fd', only: ['bair'], stocks: 2 }),
  event('Cruel World', 'Last a minute against the Cruel outlines', { foes: [cpu('stick', 9, { wire: true }), cpu('volt', 9, { wire: true }), cpu('blade', 9, { wire: true })], goal: 'survive', time: 60 }),
  event('Arena Champion', 'Arena Shift, three level 9 opponents', { foes: [cpu('blade', 9), cpu('volt', 9), cpu('puff', 9)], stage: 'arena', stocks: 3 }),
  event('The Big One', 'Ogre against an Ogre twice his size', { f: 'ogre', foes: [cpu('ogre', 6, { giant: true })], stage: 'fd', stocks: 2 }),
  event('Slip Up', 'Story Heights is frozen over: nobody has any grip', { f: 'slick', needs: 'slick', foes: [cpu('brick', 5), cpu('blade', 5)], stage: 'storyheights', ice: true, stocks: 2 }),
  event('Sky High', 'Two who take their time coming down, on islands that do not wait', { needs: 'slick', foes: [cpu('puff', 6), cpu('slick', 6)], stage: 'isles', hazards: true, stocks: 3 }),
  event('Echoes', 'Echo, Stick and the same again: the most points in two minutes', { f: 'echo', needs: 'echo', foes: [cpu('stick', 6), cpu('echo', 6), cpu('stick', 6)], goal: 'points', time: 120 }),
  event('Glitch in the System', 'Every sign says nine, his too, and nothing else works', { f: 'glitch', needs: 'glitch', foes: [cpu('glitch', 5)], stage: 'fd', only: ['sspecial'], nines: true, stocks: 2, foeStocks: 2 }),
  event('Sword Dance', 'Your own reflection, and somebody with a longer blade', { f: 'blade', needs: 'lancer', foes: [cpu('blade', 6), cpu('lancer', 6)], stage: 'fd', stocks: 3 }),
  event('Vault the Gap', 'Stand on the highest platform within 25 seconds', { f: 'lancer', needs: 'lancer', foes: [cpu('zip', 3), cpu('stick', 3)], stage: 'spire', goal: 'top', time: 25, stocks: 2, view: (S, G) => { const p = G.players[0]; return { x: 800 + (p.x - 800) * 0.4, y: p.y - 70, h: 720, w: 760, k: 0.13 }; } }),
  event('Counter Culture', 'Nothing works but what you turn back on Zip', { f: 'lancer', needs: 'lancer', foes: [cpu('zip', 6)], stage: 'fd', only: ['dspecial'], stocks: 3 }),
  event('Lullaby', 'Three Golems: sing them to sleep, then rest. Nothing else works', { f: 'puff', needs: 'golem', foes: [cpu('golem', 3), cpu('golem', 3), cpu('golem', 3)], only: ['uspecial', 'dspecial'], foeHp: 60, stocks: 4 }),
  event('Heavy Cargo', 'Carry Stick over to the car on the far right', { f: 'golem', needs: 'golem', foes: [cpu('stick', 2), cpu('zip', 3)], stage: 'traintop', goal: 'carry', to: 2, time: 75, stocks: 2, foeStocks: 9, foeHp: 50, start(S, G) { const q = G.platforms[1]; G.players.forEach((p, i) => { p.x = q.x + 60 + i * 80; p.y = q.y - 40; p.facing = i ? -1 : 1; }); } }),
  event('Smoke and Needles', 'Ten outlines who burst at 12 %, and only your needles do anything', { f: 'shade', needs: 'shade', foes: [cpu('stick', 3, { wire: true, thin: true }), cpu('zip', 3, { wire: true, thin: true })], only: [], shots: ['needle'], brittle: 12, foeStocks: 5, stocks: 3 }),
  event('Chain Gang', 'Two at the edge: only the chain and your throws count', { f: 'hook', needs: 'hook', foes: [cpu('stick', 2, { guard: true }), cpu('brick', 2, { guard: true })], stage: 'fd', only: ['zair', 'sspecial', 'fthrow', 'bthrow', 'uthrow', 'dthrow', 'pummel'], foeHp: 70, stocks: 3, start(S, G) { const m = G.platforms[0]; G.players.forEach((p, i) => { if (i) { p.x = i === 1 ? m.x + 50 : m.x + m.w - 50; p.y = m.y - 40; p.facing = i === 1 ? 1 : -1; } }); } }),
  event('Copycat', 'Swallow five different ones: B, then down. A taunt lets go', { f: 'mimic', needs: 'mimic', foes: [cpu('stick', 2), cpu('volt', 2), cpu('brick', 2)], pool: ['blade', 'puff', 'zip', 'ogre', 'hook', 'slick', 'golem', 'lancer'], goal: 'copies', n: 5, time: 180, stocks: 3, foeStocks: 99 }),
];
export function eventDone(i, records) { return Object.keys(records['ev' + (i + 1)] || {}).length > 0; }   // records = saveData.solo
export function eventOpen(i, records) { const t = Math.floor(i / TIER); for (let k = (t - 1) * TIER; k < t * TIER; k++) if (k >= 0 && !eventDone(k, records)) return false; return true; }

import { Math } from '../sim/exact.js';
// The credits as a shooting gallery (ROADMAP M3-MODE-09): the names come out of the dark, one after the other, and every one of them can be shot. Pure: index.html brings the pointer, the stick and the trigger; src/render/shoot.js draws it.
// Units: the screen is 2 high (y from -1 at the top to 1) and 2 * aspect wide; a word far away is small and near the middle.
export const SHOOT = { every: 50, fly: 280, far: 5.4, near: 0.9, cool: 9, first: 50, tail: 60, size: 0.32, wide: 0.162 };   // updates between two words; how long one flies; from which distance to which; between two shots; size = the height of a letter at distance 1, wide = its width
const spot = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };   // where word i flies: the same every time
export function shootWords(fighters, stages) {   // [text, points]
  return [['STICK MELEE', 3], ['Idea', 1], ['Direction', 1], ['The last word', 1], ['tnauq', 5], ['Code', 1], ['Claude', 2], ['Grok', 2], ['Benjamin', 2], ['Harper', 2], ['Lucas', 2], ['Drawings', 1], ['Music', 1], ['Noise', 1], ['Claude', 2], ['The ears', 1], ['Astra', 2],
    ['Cast', 1], ...fighters.map(n => [n, 1]), ['CPU', 3], ['Places', 1], ...stages.map(n => [n, 1]), ['Paper', 1], ['Pencils', 1], ['No pencils were harmed', 3], ['And you', 5]];
}
export function newShoot(words) { return { t: 0, x: 0, y: 0, cool: 0, shots: 0, hits: 0, points: 0, words: words.map(([text, worth], i) => ({ text, worth, at: SHOOT.first + i * SHOOT.every, x: (spot(i, 1) - 0.5) * 2, y: (spot(i, 2) - 0.5) * 2, hit: 0 })), fire: [], done: false }; }
export function wordAt(w, t, aspect) {   // where word w is at update t: { x, y, k (its size), w, h (half of its width and height) } or null
  const u = (t - w.at) / SHOOT.fly; if (u < 0 || u >= 1) return null; const z = SHOOT.far + (SHOOT.near - SHOOT.far) * Math.pow(u, 0.8), k = 1 / z, half = w.text.length * SHOOT.wide * 0.5, room = Math.max(0.12, aspect - half * 0.8);
  const out = 0.4 + 0.6 * u; return { x: w.x * room * out, y: w.y * 0.7 * out, k, w: half * k, h: SHOOT.size * 0.5 * k };
}
export function stepShoot(S, I, aspect) {   // I = { dx, dy: the stick; aim: [x, y] or null; fire }. -> the word that was hit in this update, or null
  S.t++; if (I.aim) { S.x = I.aim[0]; S.y = I.aim[1]; } S.x = Math.max(-aspect, Math.min(aspect, S.x + I.dx * 0.034)); S.y = Math.max(-1, Math.min(1, S.y + I.dy * 0.034)); if (S.cool > 0) S.cool--;
  S.fire = S.fire.filter(q => S.t - q.t < 12); const last = S.words[S.words.length - 1]; if (S.t > last.at + SHOOT.fly + SHOOT.tail || (S.words.every(w => w.hit) && S.t > Math.max(...S.words.map(w => w.hit)) + SHOOT.tail)) S.done = true;
  if (!I.fire || S.cool > 0 || S.done) return null; S.cool = SHOOT.cool; S.shots++; S.fire.push({ t: S.t, x: S.x, y: S.y, side: S.shots % 2 ? -1 : 1 });
  let best = null, near = 0; for (const w of S.words) { if (w.hit) continue; const q = wordAt(w, S.t, aspect); if (!q || q.k <= near || Math.abs(S.x - q.x) > q.w + 0.035 || Math.abs(S.y - q.y) > q.h + 0.05) continue; best = w; near = q.k; }
  if (best) { best.hit = S.t; S.hits++; S.points += best.worth; } return best;
}
export function shootWordsLine(S) { return S.hits + ' of ' + S.words.length + ' names, ' + S.points + (S.points === 1 ? ' point' : ' points'); }

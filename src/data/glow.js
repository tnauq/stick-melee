import { CAST } from './cast.js';
// The colour of every fighter's special moves (ROADMAP M2-ART-FTR-02): the trail, the light in the hand, rings and streaks. The trails of ordinary attacks are white-hot for everybody, so each of these is more than 30 (CIEDE2000) away from white,
// and no two of them are the same. What darkness, fire or electricity does keeps its own colours.
export const GLOW = {
  stick: '#ff4fd8', brick: '#ff7a1f', zip: '#f2b800', volt: '#8fdc00', blade: '#2f8dff', puff: '#ff8fb1', ogre: '#9a5cff', slick: '#00b4d0', lancer: '#12874a', golem: '#a9742b',
  shade: '#5b3fd0', hook: '#0f7d99', mimic: '#d4213d', twins: '#ff5f4a', echo: '#a3298c', glitch: '#00cf90', shroom: '#c888f8',
};
for (const k in CAST) GLOW[k] = CAST[k].glow;
export function glowOf(f) { return GLOW[f] || GLOW.stick; }
const hot = {};
export function hotOf(c) { return hot[c] || (hot[c] = '#' + [1, 3, 5].map(i => Math.round(255 - (255 - parseInt(c.slice(i, i + 2), 16)) * 0.24).toString(16).padStart(2, '0')).join('')); }   // the light in the middle of it
// What a fighter's ordinary swings can look like instead (ROADMAP M2-COS-02, one set each, opened in the unlocks): body = the colours from the end of the swing to its tip, hot = the light in the middle (nearly white, like everybody's: that is how an ordinary
// attack is told from a special one), bit = what comes loose from it (src/render/trail.js) in the colours `bits`.
export const TRAILS = {
  stick: { body: ['#a86a12', '#ffd23f'], hot: '#fffbe8', bit: 'glint', bits: ['#ffe27a', '#ffffff'] },
  brick: { body: ['#4a1a14', '#c22e1c'], hot: '#fff3e6', bit: 'ember', bits: ['#ffb13d', '#ff7a1f', '#ffe27a'] },
  zip: { body: ['#7a1fff', '#ff2fa8'], hot: '#fff2fb', bit: 'line', bits: ['#ff8ad8', '#c79bff'] },
  volt: { body: ['#2b1f8a', '#7a4dff'], hot: '#f6f2ff', bit: 'bolt', bits: ['#c9b8ff', '#ffffff'] },
  blade: { body: ['#93d3ee', '#dcf6ff'], hot: '#ffffff', bit: 'flake', bits: ['#ffffff', '#c8ecff'] },
  puff: { body: ['#8fc8ff', '#b7f0e2'], hot: '#ffffff', bit: 'heart', bits: ['#ff8fb1', '#ffc2d4'] },
  ogre: { body: ['#3a4f12', '#9ec62f'], hot: '#fbffec', bit: 'bubble', bits: ['#b9e04a', '#7fae2a'] },
  slick: { body: ['#ff4f6a', '#ffd23f', '#3ddc6a', '#6a6bff'], hot: '#ffffff', bit: 'glint', bits: ['#ffffff', '#ffe27a'] },
  lancer: { body: ['#8a2f1a', '#f0a92e'], hot: '#fffaf0', bit: 'leaf', bits: ['#e0662a', '#f0c22e', '#b8401f'] },
  golem: { body: ['#2a1210', '#ff5a1e'], hot: '#fff6d8', bit: 'ember', bits: ['#ffd23f', '#ff7a1f'] },
  shade: { body: ['#0b0912', '#3a3448'], hot: '#f4f0ff', bit: 'smoke', bits: ['#2a2638', '#5a5270'] },
  hook: { body: ['#1238b0', '#7dffd8'], hot: '#f4fffc', bit: 'bubble', bits: ['#7dffd8', '#bff4ff'] },
  mimic: { body: ['#7a4d12', '#f5bd2a'], hot: '#fffbe8', bit: 'coin', bits: ['#ffd23f', '#ffe99a'] },
  twins: { body: ['#2f7be8', '#3ddc6a'], hot: '#ffffff', bit: 'scrap', bits: ['#ffd23f', '#ff8ad0', '#ffffff', '#7fd0ff'] },
  echo: { body: ['#aab4c6', '#f2f6fb'], hot: '#ffffff', bit: 'dust', bits: ['#ffffff', '#dfe6f2'] },
  glitch: { body: ['#ff2fd0', '#00d8ff'], hot: '#ffffff', bit: 'pixel', bits: ['#ff2fd0', '#00e5ff', '#ffffff'] },
  shroom: { body: ['#d4145a', '#ff8a1f', '#ffd93d'], hot: '#fffbe8', bit: 'bubble', bits: ['#ff8a1f', '#ffd93d', '#ff5a8a'] },
};
for (const k in CAST) TRAILS[k] = CAST[k].trail;

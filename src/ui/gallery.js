import { btn, screenHead } from './screens.js';
import { MOVE_NAMES } from './home.js';
import { CAST } from '../data/cast.js';
// The fighters (ROADMAP M3-MODE-08), behind Records: who they are, every pose and every move of theirs in slow repetition, what they are good at, and what the player has done with them. Whoever is not won yet is a shadow with a hint.
export const BIOS = {
  stick: 'The first line on the page, drawn in the margin during a very long meeting. Nobody gave him a reason to fight, so he found one himself. Everything he does is plain, and plain is hard to beat.',
  brick: 'Drawn with a ruler, and pressed hard. Brick has never understood why other people walk around walls. He is in no hurry. Whatever he hits is.',
  zip: 'One stroke, without lifting the pen. Zip is somewhere else before the ink is dry. He weighs next to nothing and knows it: the art is not to be there.',
  volt: 'Somebody left a battery lying on the drawing. Since then he falls faster than he should, kicks before he has decided to, and sends things back to whoever threw them.',
  blade: 'He thinks of a fight as a question of distance, and one sword is the answer. Nearer than that he does not care for company. He polishes the tip after every match.',
  puff: 'A balloon that somebody tied too well. Puff has all the time in the world up there, and five more jumps when it runs out. The nap in the middle of the fight is no mistake.',
  ogre: 'He began as a smudge, and grew. It takes him a whole second to make a fist, and the others a whole evening to forget it. He is said to be gentle with animals.',
  slick: 'Drawn on wet paper, and nothing has stopped him since. One time in eight something explodes that should not, and he looks every bit as surprised as you.',
  lancer: 'A guard without a gate. He stands where he was put, holds his pole in the middle and wants you to come closer, because near his hands it hurts most.',
  golem: 'Once a heap of rocks in the background of somebody else\'s picture. One day a fight fell on it. He picks people up the way others pick up litter, and puts them down elsewhere.',
  shade: 'Nobody has ever drawn Shade. He was simply there when the lamp was moved. He pays in needles, leaves in smoke, and the hat is always the last thing to go.',
  hook: 'He went down to look for a ship and came up on dry paper. The helmet stays on, the chain stays long, and the anchor is for people who ask too often.',
  mimic: 'For a hundred years nothing but feet came by. Then somebody lifted the lid. Mimic has eaten a little of everyone since, and does them all rather well.',
  twins: 'Cut from one sheet, folded once. Each of them has half a pair of scissors, so that neither can leave without the other. Everything happens twice, the apologies too.',
  echo: 'Put a thin sheet over Stick, trace him, and forget to take it away. Echo knows every move of his, does them a little later, and thinks that he does them better.',
  glitch: 'A fault that learned to stand up. He moves when the screen remembers to draw him, and there are numbers on his signs that he has not read either.',
  shroom: 'He lives where the forest gets tired of being green. He does not attack, he says, he shares. Stay near him for long, and left becomes a matter of opinion.',
};
const BUILTIN = { idle: 'Standing', walk: 'Walking', run: 'Running', jump: 'Jumping', fall: 'Falling', shield: 'Shielding', hurt: 'Hit', taunt: 'Taunt', win0: 'Victory', win1: 'Victory with A', win2: 'Victory with B' };
for (const k in CAST) BIOS[k] = CAST[k].bio;
export const GALLERY_POSES = [...Object.keys(BUILTIN), ...Object.keys(MOVE_NAMES).filter(m => m !== 'jab2')];
export function poseName(k, F) { return BUILTIN[k] || ((F.info && F.info.moves[k]) || MOVE_NAMES[k]) + ' (' + MOVE_NAMES[k] + ')'; }
export function galleryHtml(keys, names) {
  return screenHead('ga-back', 'Fighters', btn('ga-pick', 'Play')) + `<div class="ga-cols"><div id="ga-grid">${keys.map((k, i) => `<button id="ga-f-${k}" aria-label="${names[i]}"><canvas id="ga-i-${k}" width="150" height="112"></canvas></button>`).join('')}</div>`
    + `<div class="ga-show"><canvas id="ga-pic" width="460" height="460" aria-hidden="true"></canvas><div class="v-flip">${btn('ga-prev', '\u2039', '', 'Pose before')}<b id="ga-pose"></b>${btn('ga-next', '\u203a', '', 'Next pose')}</div>${btn('ga-out', '')}</div>`
    + '<div class="ga-text"><h3 id="ga-name"></h3><p id="ga-desc"></p><p id="ga-bio"></p><div id="ga-bars"></div><div class="h-table" id="ga-nums"></div></div></div>';
}
export function galleryItems(keys) { return ['ga-next', 'ga-prev', 'ga-out', ...keys.map(k => 'ga-f-' + k), 'ga-pick', 'ga-back']; }
const BARS = [['Weight', F => F.weight], ['Speed', F => F.dash], ['In the air', F => F.airMax], ['Jump', F => F.full * F.full / F.gravity], ['Power', F => F.power]];
export function barsHtml(F, all) {   // how he stands among all of them: the lowest a tenth, the highest full
  return BARS.map(([name, get]) => { const L = all.map(get), lo = Math.min(...L), hi = Math.max(...L); return `<span>${name}</span><i><i style="width:${Math.round(10 + 90 * (get(F) - lo) / (hi - lo || 1))}%"></i></i>`; }).join('');
}

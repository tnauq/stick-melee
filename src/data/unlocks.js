import { CAST } from './cast.js';
import { FIGHTERS } from './fighters.js';
// The headgear and the trail of every fighter (f), and what opens them: the same three things to do with everybody. The drawings: OWN_HATS in src/render/hats-own.js, TRAILS in src/data/glow.js.
const OWN = {
  stick: ['Samurai helmet', 'Bird\'s nest', 'Gold leaf'], brick: ['Hard hat', 'Chimney', 'Red-hot'], zip: ['Pilot\'s cap', 'Winged helmet', 'Neon'], volt: ['Light bulb', 'Tesla coil', 'Static'],
  blade: ['Musketeer\'s hat', 'Rose', 'Hoarfrost'], puff: ['Cherry on top', 'Nightcap', 'Candy floss'], ogre: ['Flower wreath', 'Skull of something', 'Swamp gas'], slick: ['Disco ball', 'Star glasses', 'Rainbow'],
  lancer: ['Dragon\'s head', 'Barber\'s basin', 'Autumn leaves'], golem: ['Summit', 'Toadstools', 'Magma'], shade: ['Kitsune mask', 'Sleeping cat', 'Shadow'], hook: ['Octopus', 'Pirate hat', 'Deep-sea glow'],
  mimic: ['Jester\'s cap', 'Lampshade', 'Loose change'], twins: ['Paper crane', 'Crayon crown', 'Confetti'], echo: ['Graduation cap', 'Spare brain', 'Chalk'], glitch: ['Mouse pointer', 'Please wait', 'Scan lines'], shroom: ['Gnome\'s hat', 'Snail', 'Lava lamp'],
};
const castHere = Object.keys(CAST).filter(k => FIGHTERS[k]);   // M2-FTR-MORE: those who are there already
for (const k of castHere) OWN[k] = CAST[k].own;
// What play opens up (ROADMAP M3-UNL-01, M2-COS-02, owner decision 8). id = its key in the save file (`open`), kind = 'fighter' (has to be beaten once its condition is met; a win on the Adventure map is that fight), 'hat' or 'stage'
// (open by themselves at the end of a match) or 'trail', f = whose it is (nobody else can wear it), hint = how to get it, any = its conditions, one of them is enough: [counter, who, how much], read by unlockValue (src/ui/unlocks.js).
export const UNLOCKS = [
  { id: 'golem', kind: 'fighter', name: 'Golem', hint: 'Win "Between a rock" on the first page of Adventure', any: [['adv', 'a7', 1]] },
  { id: 'mimic', kind: 'fighter', name: 'Mimic', hint: 'Win "Finders keepers" on the first page of Adventure', any: [['adv', 'a8', 1]] },
  { id: 'slick', kind: 'fighter', name: 'Slick', hint: 'Beat him on the second page of Adventure', any: [['adv', 'b7', 1]] },
  { id: 'lancer', kind: 'fighter', name: 'Lancer', hint: 'Win "Point taken" on the second page of Adventure', any: [['adv', 'b9', 1]] },
  { id: 'twins', kind: 'fighter', name: 'Twins', hint: 'Win "Cut from one sheet" on the second page of Adventure', any: [['adv', 'b10', 1]] },
  { id: 'hook', kind: 'fighter', name: 'Hook', hint: 'Win "Deep end" on the last page of Adventure', any: [['adv', 'c7', 1]] },
  { id: 'shade', kind: 'fighter', name: 'Shade', hint: 'Win "Under the hat" on the last page of Adventure', any: [['adv', 'c8', 1]] },
  { id: 'echo', kind: 'fighter', name: 'Echo', hint: 'Somewhere on the map of Adventure+, or after 100 versus matches as Stick', any: [['advp', 'x1', 1], ['played', 'stick', 100]] },
  { id: 'glitch', kind: 'fighter', name: 'Glitch', hint: 'Behind the very last fight of Adventure+, or after the Target Test with 9 fighters', any: [['advp', 'x2', 1], ['done', 'targets', 9]] },
  { id: 'shroom', kind: 'fighter', name: 'Shroom', hint: 'Find the end of Adventure+. The real one', any: [['advp', 'x3', 1]] },
  ...castHere.map(k => ({ id: k, kind: 'fighter', name: CAST[k].name, hint: `Win "${CAST[k].say}" on ${CAST[k].at[0] === 'e' ? 'the fold-out' : 'the sticker sheet'} of Adventure`, any: [['adv', CAST[k].at, 1]] })),
  { id: 'page', kind: 'stage', name: 'The Blank Page', hint: 'Win "Crowded page" in Adventure', any: [['adv', 'c4', 1]] },
  { id: 'mainframe', kind: 'stage', name: 'Mainframe', hint: 'Shut CPU down in Adventure', any: [['adv', 'c6', 1]] },
  { id: 'isles', kind: 'stage', name: 'Floating Isles', hint: 'Win "Adrift" in Adventure', any: [['adv', 'b8', 1]] },
  ...[['windows', 'Window Cleaners', 'd1', 'Scaffolding'], ['bamboo', 'Bamboo', 'd2', 'Bend, don\'t break'], ['pinball', 'Pinball', 'd3', 'Extra ball'], ['lift', 'Lift 13', 'd4', 'Between floors'], ['dragon', 'Dragonback', 'd5', 'Riding lesson'], ['ships', 'Two Ships', 'd6', 'Broadside']]
    .map(([id, name, at, fight]) => ({ id, kind: 'stage', name, hint: `Win "${fight}" on the loose leaves of Adventure`, any: [['adv', at, 1]] })),
  { id: 'forest', kind: 'stage', name: 'Secret Forest', hint: 'It is not on any map. Adventure+ comes close', any: [['advp', 'x3', 1]] },
  { id: 'paper', kind: 'hat', name: 'Paper hat', hint: 'Win "The big eraser" in Adventure', any: [['adv', 'a6', 1]] },
  { id: 'party', kind: 'hat', name: 'Party hat', hint: 'Play 5 matches', any: [['played', 'all', 5]] },
  { id: 'propeller', kind: 'hat', name: 'Propeller cap', hint: 'Win 10 matches', any: [['wins', 'all', 10]] },
  { id: 'phones', kind: 'hat', name: 'Headphones', hint: 'Play on 6 different stages', any: [['stages', 'all', 6]] },
  { id: 'cone', kind: 'hat', name: 'Traffic cone', hint: 'Knock out 100 opponents', any: [['kos', 'all', 100]] },
  { id: 'chef', kind: 'hat', name: 'Chef\'s hat', hint: 'Home-Run Contest: 150 m with any fighter', any: [['best', 'homerun', 1500]] },
  { id: 'pot', kind: 'hat', name: 'Cooking pot', hint: 'Solo, 10-Man: beat all ten', any: [['done', 'mm10', 1]] },
  { id: 'halo', kind: 'hat', name: 'Halo', hint: 'Target Test: all ten with 3 fighters', any: [['done', 'targets', 3]] },
  { id: 'top', kind: 'hat', name: 'Top hat', hint: 'Win a tournament yourself', any: [['cups', 'all', 1]] },
  { id: 'pencil', kind: 'hat', name: 'Pencil behind the ear', hint: 'Clear Classic with any fighter', any: [['tour', 'all', 1]] },
  { id: 'campfire', kind: 'hat', name: 'Campfire', hint: 'All-Star: beat everybody with any fighter', any: [['star', 'all', 1]] },
  { id: 'goldstar', kind: 'hat', name: 'Gold star', hint: 'Collect 40 stars in Adventure', any: [['stars', 'adv', 40]] },
  { id: 'laurel', kind: 'hat', name: 'Laurel wreath', hint: 'Shut CPU down in Adventure+', any: [['advp', 'c6', 1]] },
  { id: 'crown', kind: 'hat', name: 'Crown', hint: 'Beat the first one who waits for you', any: [['open', 'echo', 1]] },
  ...Object.entries(OWN).flatMap(([f, [a, b, c]]) => { const N = CAST[f] ? CAST[f].name : f[0].toUpperCase() + f.slice(1); return [
    { id: f + '1', f, kind: 'hat', name: a, hint: `Knock out 25 opponents as ${N}`, any: [['kos', f, 25]] },
    { id: f + '2', f, kind: 'hat', name: b, hint: `Clear Classic as ${N} on Normal or harder`, any: [['tour', f, 3]] },
    { id: f + 't', f, kind: 'trail', name: c, hint: `Target Test: break all ten as ${N}`, any: [['course', f, 1]] }]; }),
];

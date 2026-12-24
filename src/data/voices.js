import { CAST } from './cast.js';
// How each fighter sounds (ROADMAP M3-AUD-01): numbers for the synthesizer (index.html SFX), no recordings.
//   jump: [from, to] Hz of the jump and, higher, of the double jump; wave; land: Hz of the thud (low = heavy); yell: Hz of the cry when it is knocked out; swing: Hz of the air a move cuts (low = a big limb);
//   hit: what its blows sound like: 'punch' | 'slab' (heavy) | 'snap' (light, quick) | 'zap' (electric) | 'blade' (metal) | 'wood' (a pole) | 'soft'
export const VOICES = {
  stick: { jump: [330, 520], wave: 'triangle', land: 300, yell: 560, swing: 1500, hit: 'punch' },
  brick: { jump: [150, 230], wave: 'square', land: 140, yell: 240, swing: 620, hit: 'slab' },
  zip: { jump: [520, 880], wave: 'triangle', land: 520, yell: 840, swing: 2500, hit: 'snap' },
  volt: { jump: [440, 990], wave: 'sawtooth', land: 420, yell: 720, swing: 3000, hit: 'zap' },
  blade: { jump: [290, 440], wave: 'sine', land: 340, yell: 470, swing: 3800, hit: 'blade' },
  puff: { jump: [620, 1240], wave: 'sine', land: 700, yell: 1100, swing: 1000, hit: 'soft' },
  ogre: { jump: [104, 158], wave: 'sawtooth', land: 104, yell: 165, swing: 440, hit: 'slab' },
  golem: { jump: [82, 123], wave: 'square', land: 74, yell: 110, swing: 330, hit: 'slab' },
  lancer: { jump: [220, 370], wave: 'square', land: 230, yell: 349, swing: 1150, hit: 'wood' },
  hook: { jump: [123, 185], wave: 'sine', land: 98, yell: 147, swing: 520, hit: 'slab' },
  mimic: { jump: [277, 554], wave: 'square', land: 175, yell: 415, swing: 880, hit: 'wood' },
  shade: { jump: [392, 494], wave: 'sine', land: 460, yell: 523, swing: 2900, hit: 'snap' },
  twins: { jump: [466, 700], wave: 'triangle', land: 560, yell: 780, swing: 2700, hit: 'blade' },
  slick: { jump: [246, 494], wave: 'triangle', land: 250, yell: 392, swing: 1900, hit: 'snap' },
  glitch: { jump: [740, 1480], wave: 'square', land: 880, yell: 1320, swing: 3400, hit: 'zap' },
  shroom: { jump: [349, 233], wave: 'sine', land: 392, yell: 311, swing: 1100, hit: 'soft' },
  echo: { jump: [262, 392], wave: 'sine', land: 310, yell: 430, swing: 1250, hit: 'punch' },
};
for (const k in CAST) VOICES[k] = CAST[k].voice;
export function voiceOf(f) { return VOICES[f] || VOICES.stick; }

import { OVERRIDES } from '../sim/kit.js';
import { FIGHTERS } from './fighters.js';
// What Mimic gets by swallowing somebody (ROADMAP M2-FTR-MIMIC): `copy:<fighter>` = the whole neutral B of that fighter in place of its own, and the weapon it is done with. A new fighter is in it by itself.
export const COPIES = Object.keys(FIGHTERS).filter(k => !FIGHTERS[k].cpu || !FIGHTERS[k].cpu.copies);
for (const k of COPIES) OVERRIDES['copy:' + k] = Object.assign({ whole: { nspecial: Object.assign({}, FIGHTERS[k].moves.nspecial, { power: FIGHTERS[k].power }) } }, FIGHTERS[k].weapon ? { stats: { weapon: FIGHTERS[k].weapon } } : {});

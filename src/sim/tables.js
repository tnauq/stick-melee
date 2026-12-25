// Stages, items, overrides and modes are spread over many files, and some add to the tables of others while they load. They are all loaded here, in the order in which they build on each other; from
// here on every table is complete, and whoever counts one takes the list from here.
import { Math } from './exact.js';
import { STAGES } from '../data/stages.js';
import { FIGHTERS } from '../data/fighters.js';
import { SOLO_MODES } from '../modes/solo.js';
import { BOSS } from '../modes/boss.js';
import { ADVENTURE } from '../modes/adventure.js';
import { STAR } from '../modes/star.js';
import { ITEM_TYPES } from '../data/items.js';
import { ITEM_KINDS } from '../data/item-kinds.js';
import { PEARL } from '../data/gadgets.js';
import { LIVING } from '../data/living.js';
import { COPIES } from '../data/copies.js';
import { STANCES } from '../data/stances.js';

export const FIGHTER_KEYS = Object.keys(FIGHTERS);
export const STAGE_KEYS = Object.keys(STAGES).filter(k => !STAGES[k].solo);   // the stages a match can be played on; the others belong to a solo mode

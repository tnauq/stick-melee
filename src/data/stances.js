import { OVERRIDES } from '../sim/kit.js';
import { ROOK_BARE } from '../fighters/rook.js';
import { SNOW_SIZES } from '../fighters/snowball.js';
import { HOSE_FLAT } from '../fighters/hose.js';
// Who a fighter is for a while (ROADMAP M2-FTR-MORE): named override sets (DEV_RULES "Fighter kits", `use`), put on and taken off by his trait or his moves.
export const STANCES = { 'rook:bare': ROOK_BARE, 'snow:0': SNOW_SIZES[0], 'snow:2': SNOW_SIZES[2], 'hose:flat': HOSE_FLAT };
Object.assign(OVERRIDES, STANCES);

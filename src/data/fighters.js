// The roster, in the order of the title's cycle. A fighter is one kit file in src/fighters/ (format: DEV_RULES.md "Fighter kits"); to add one,
// write its file, import it here and add its key below.
import { KIT_STICK } from '../fighters/stick.js';
import { KIT_BRICK } from '../fighters/brick.js';
import { KIT_ZIP } from '../fighters/zip.js';
import { VOLT } from '../fighters/volt.js';
import { KIT_BLADE } from '../fighters/blade.js';
import { KIT_PUFF } from '../fighters/puff.js';
import { KIT_OGRE } from '../fighters/ogre.js';
export const FIGHTERS = { stick: KIT_STICK, brick: KIT_BRICK, zip: KIT_ZIP, volt: VOLT, blade: KIT_BLADE, puff: KIT_PUFF, ogre: KIT_OGRE };

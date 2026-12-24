// The roster, in the order of the title's cycle. A fighter is one kit file in src/fighters/ (format: DEV_RULES.md "Fighter kits"); to add one,
// write its file, import it here and add its key below.
import { KIT_STICK } from '../fighters/stick.js';
import { KIT_BRICK } from '../fighters/brick.js';
import { KIT_ZIP } from '../fighters/zip.js';
import { VOLT } from '../fighters/volt.js';
import { KIT_BLADE } from '../fighters/blade.js';
import { KIT_PUFF } from '../fighters/puff.js';
import { KIT_LANCER } from '../fighters/lancer.js';
import { KIT_GOLEM } from '../fighters/golem.js';
import { KIT_SHADE } from '../fighters/shade.js';
import { KIT_HOOK } from '../fighters/hook.js';
import { KIT_MIMIC } from '../fighters/mimic.js';
import { KIT_TWINS } from '../fighters/twins.js';
import { KIT_OGRE } from '../fighters/ogre.js';
import { KIT_SLICK } from '../fighters/slick.js';
import { KIT_ECHO } from '../fighters/echo.js';
import { KIT_GLITCH } from '../fighters/glitch.js';
import { KIT_SHROOM } from '../fighters/shroom.js';
import { KIT_BOING } from '../fighters/boing.js';
import { KIT_ROOK } from '../fighters/rook.js';
import { KIT_MOP } from '../fighters/mop.js';
import { KIT_SNOWBALL } from '../fighters/snowball.js';
import { KIT_DOODLE } from '../fighters/doodle.js';
import { KIT_HIVE } from '../fighters/hive.js';
import { KIT_RIKISHI } from '../fighters/rikishi.js';
import { KIT_HOSE } from '../fighters/hose.js';
import { KIT_GUST } from '../fighters/gust.js';
import { KIT_DYNO } from '../fighters/dyno.js';
import { KIT_BROLLY } from '../fighters/brolly.js';
import { KIT_BURROW } from '../fighters/burrow.js';
import { KIT_STRINGS } from '../fighters/strings.js';
import { KIT_RIBBON } from '../fighters/ribbon.js';
import { KIT_FLAMBE } from '../fighters/flambe.js';
import { KIT_ORBIT } from '../fighters/orbit.js';
import { KIT_MAGNUS } from '../fighters/magnus.js';
// A kit that extends another one (`extends`): its own fields on top, moves, throws and actions field by field, words by word.
function extendKit(base, own) {
  const each = (a, b) => { const o = Object.assign({}, a); for (const k in b) o[k] = Object.assign({}, a && a[k], b[k]); return o; }, info = Object.assign({}, base.info, own.info);
  for (const k of ['moves', 'specials']) info[k] = Object.assign({}, base.info[k], own.info[k]); return Object.assign({}, base, own, { info, moves: each(base.moves, own.moves), throws: each(base.throws, own.throws), actions: each(base.actions, own.actions) });
}
export const FIGHTERS = { stick: KIT_STICK, brick: KIT_BRICK, zip: KIT_ZIP, volt: VOLT, blade: KIT_BLADE, puff: KIT_PUFF, ogre: KIT_OGRE, slick: KIT_SLICK, lancer: KIT_LANCER, golem: KIT_GOLEM, shade: KIT_SHADE, hook: KIT_HOOK, mimic: KIT_MIMIC, twins: KIT_TWINS,
  boing: KIT_BOING, rook: KIT_ROOK, mop: KIT_MOP, snowball: KIT_SNOWBALL, doodle: KIT_DOODLE, hive: KIT_HIVE,
  rikishi: KIT_RIKISHI, hose: KIT_HOSE, gust: KIT_GUST, dyno: KIT_DYNO, brolly: KIT_BROLLY, burrow: KIT_BURROW,
  strings: KIT_STRINGS, ribbon: KIT_RIBBON, flambe: KIT_FLAMBE, orbit: KIT_ORBIT, magnus: KIT_MAGNUS,
  echo: extendKit(KIT_STICK, KIT_ECHO), glitch: KIT_GLITCH, shroom: KIT_SHROOM };

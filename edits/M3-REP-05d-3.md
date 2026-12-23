ITEM: M3-REP-05d
CHANGELOG:
- Added KO_CALC_FRAMES and pure koCalc using driftPath for training KO % calculator
- Added second import line for KO_CALC_FRAMES from training.js (SAVESTATE_KEYS import unchanged)
- training.lastMove stores ko; HUD shows KO n% or --
- TODO: M3-REP-05d: fsmash on Battlefield and FD, usmash on Battlefield from the centre: the real hit at ko + 6 crosses a side / top blast zone and at ko - 6 does not; jab -1 or > 300; HUD `KO <n>%`; snapshot() unchanged; KO_CALC_FRAMES = 180 in training.js
- Deviation: none (separate import line to keep SAVESTATE_KEYS import exact for M2-ENG-01al)
FILE: src/data/training.js
<<<<<<< SEARCH
export const SAVESTATE_KEYS = { KeyT: ['save', 0], KeyY: ['load', 0], KeyB: ['save', 1], KeyN: ['load', 1] };   // M3-REP-05a (exact name)
=======
export const SAVESTATE_KEYS = { KeyT: ['save', 0], KeyY: ['load', 0], KeyB: ['save', 1], KeyN: ['load', 1] };   // M3-REP-05a (exact name)
export const KO_CALC_FRAMES = 180;   // M3-REP-05d: updates of launch the KO % calculator follows
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
import { SAVESTATE_KEYS } from './src/data/training.js';
=======
import { SAVESTATE_KEYS } from './src/data/training.js';
import { KO_CALC_FRAMES } from './src/data/training.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {
=======
function koCalc(v, dir, dmg, dealt, bkb, angle, kbg, sk, wt) {   // M3-REP-05d (exact name): pure KO % calculator; never writes state
  const bz = blastZone();
  function ko(P) {
    const kb = sk != null ? setKB(sk, bkb, kbg, wt) : meleeKB(Math.min(999, P + dealt), dmg, bkb, kbg, wt);
    const a = (angle === 361 ? (!v.onGround ? 45 : kb <= 32 ? 0 : kb >= 32.1 ? 44 : 44 * (kb - 32) / 0.1) : angle) * Math.PI / 180;
    const kx = Math.cos(a) * dir * kb * KB_SPEED * (v.onGround && Math.sin(a) >= 0 ? 0.8 : 1);
    const ky = -Math.sin(a) * kb * KB_SPEED;
    const pts = driftPath({ x: v.x, y: v.y, vx: 0, vy: 0, kx, ky, g: v.s.gravity, max: v.s.maxFall, floor: null, air: true, fr: 0.95, decay: KB_DECAY }, KO_CALC_FRAMES);
    return pts.some(pt => pt.x < bz.left || pt.x > bz.right || pt.y < bz.top);
  }
  if (!ko(999)) return -1;
  let lo = 0, hi = 999;
  while (lo < hi) { const m = (lo + hi) >> 1; if (ko(m)) hi = m; else lo = m + 1; }
  return lo;
}

function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {
>>>>>>> REPLACE
<<<<<<< SEARCH
    training.lastMove = { type: name, startup: atk ? atk.startup : 0, active: atk ? atk.active : 0, recovery: atk ? atk.recovery : 0, dmg: dmg, kb: kb, hitstun: Math.floor(kb * 0.4) };
=======
    training.lastMove = { type: name, startup: atk ? atk.startup : 0, active: atk ? atk.active : 0, recovery: atk ? atk.recovery : 0, dmg: dmg, kb: kb, hitstun: Math.floor(kb * 0.4), ko: koCalc(victim, Math.sign(victim.x - attacker.x) || attacker.facing, dmg, dealt, bkb, angle, kbg, opts.setKB, wt) };
>>>>>>> REPLACE
<<<<<<< SEARCH
const txt = lm ? `${lm.type} s${lm.startup}/a${lm.active}/r${lm.recovery} dmg${lm.dmg} kb${Math.round(lm.kb)} hs${lm.hitstun}` : 'no hits yet';
=======
const txt = lm ? `${lm.type} s${lm.startup}/a${lm.active}/r${lm.recovery} dmg${lm.dmg} kb${Math.round(lm.kb)} hs${lm.hitstun} KO ${lm.ko >= 0 ? lm.ko + '%' : '--'}` : 'no hits yet';
>>>>>>> REPLACE

ITEM: M3-STAT-01a
CHANGELOG:
- Added KO credit system: last hitter tracked for 480 frames or 60 grounded actionable updates; stats for kos/falls/sds/dealt/taken
- creditHit called from applyHit and pummel; stock loss credits KO/fall or SD
- TODO: M3-STAT-01a: per-player match stats and KO credit in the sim
- Deviation: none
<<<<<<< SEARCH
function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {
=======
const KO_CREDIT_FRAMES = 480, KO_CREDIT_GROUND = 60;   // M3-STAT-01a (exact): credit lasts 8 s, or until 60 updates grounded and actionable (ROADMAP M3-RULE-08)
function creditHit(a, v, d) { if (a === v || !a.stats || !v.stats) return; a.stats.dealt += d; v.stats.taken += d; v.lastHitBy = a.id; v.creditT = KO_CREDIT_FRAMES; }   // M3-STAT-01a
function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  victim.hp = Math.min(999, victim.hp + dealt);
=======
  const hp0 = victim.hp; victim.hp = Math.min(999, victim.hp + dealt); creditHit(attacker, victim, victim.hp - hp0);   // M3-STAT-01a
>>>>>>> REPLACE
<<<<<<< SEARCH
v.hp = Math.min(999, v.hp + PUMMEL_DMG);
=======
const hp0 = v.hp; v.hp = Math.min(999, v.hp + PUMMEL_DMG); creditHit(p, v, v.hp - hp0);
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (p.hitstun > 0) p.hitstun--;
=======
    if (p.hitstun > 0) p.hitstun--;
    if (p.creditT > 0 && --p.creditT === 0) p.lastHitBy = -1; p.groundT = p.onGround && actionable(p) ? (p.groundT || 0) + 1 : 0; if (p.groundT >= KO_CREDIT_GROUND) { p.lastHitBy = -1; p.creditT = 0; }   // M3-STAT-01a
>>>>>>> REPLACE
<<<<<<< SEARCH
        p.stocks--;
=======
        p.stocks--; const koBy = players[p.lastHitBy]; if (p.stats) { if (koBy && koBy !== p && koBy.stats) { koBy.stats.kos++; p.stats.falls++; } else p.stats.sds++; }   // M3-STAT-01a
>>>>>>> REPLACE
<<<<<<< SEARCH
  p.y = main.y - 160;   // M1-HIT-08: on the respawn platform, feet 120 above the stage
=======
  p.y = main.y - 160;   // M1-HIT-08: on the respawn platform, feet 120 above the stage
  p.lastHitBy = -1; p.creditT = 0; p.groundT = 0;   // M3-STAT-01a
>>>>>>> REPLACE
<<<<<<< SEARCH
  players.forEach(p => { p.action = null; p.ledge = false; p.grabInfo = null; p.shieldHP = SHIELD_MAX; p.trail = []; p.intangible = 0; p.twinkle = 0; });
=======
  players.forEach(p => { p.action = null; p.ledge = false; p.grabInfo = null; p.shieldHP = SHIELD_MAX; p.trail = []; p.intangible = 0; p.twinkle = 0; });
  players.forEach(p => { p.stats = { kos: 0, falls: 0, sds: 0, dealt: 0, taken: 0 }; p.lastHitBy = -1; p.creditT = 0; p.groundT = 0; });   // M3-STAT-01a (exact names)
>>>>>>> REPLACE

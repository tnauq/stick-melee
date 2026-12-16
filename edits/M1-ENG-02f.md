ITEM: M1-ENG-02f
CHANGELOG:
- Added endLedge(p) exit function that clears ledge and ledgeT
- Wired endLedge into all 6 exit sites (ledgeOptions, applyHit, startAttack, respawn, resetPositions, restartMatch)
- Saved hang duration before clear so noLedgeT uses the pre-clear value
- TODO: M1-ENG-02f: endLedge is a function; drop after 20 updates: ledgeT 0, noLedgeT 29; auto-drop: ledgeT 0, noLedgeT 30; fuzz 0 for all 6 invariants
- Deviation: none
<<<<<<< SEARCH
const LEDGE_HANG_MAX = 300, LEDGE_SLOW_EXTRA = 20, LEDGE_INV = 37, LEDGE_REGRAB_LOCK = 29;
=======
const LEDGE_HANG_MAX = 300, LEDGE_SLOW_EXTRA = 20, LEDGE_INV = 37, LEDGE_REGRAB_LOCK = 29;
function endLedge(p) { p.ledge = false; p.ledgeT = 0; }   // M1-ENG-02f: the ledge family's exit (exact name); keeps the ledge intangibility and ledgeGrabs
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (!opt) return false;
  p.ledge = false; p.fastFalling = false;
=======
  if (!opt) return false;
  const hang = p.ledgeT; endLedge(p); p.fastFalling = false;   // M1-ENG-02f
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (opt === 'drop') { p.vy = 2; p.jumps = p.s.airJumps; p.noLedgeT = p.ledgeT >= LEDGE_HANG_MAX ? 30 : LEDGE_REGRAB_LOCK; }
=======
    if (opt === 'drop') { p.vy = 2; p.jumps = p.s.airJumps; p.noLedgeT = hang >= LEDGE_HANG_MAX ? 30 : LEDGE_REGRAB_LOCK; }
>>>>>>> REPLACE
<<<<<<< SEARCH
victim.ledge = false;
victim.zap = !!opts.electric;   // M1-ART-02b: drawStick flashes the skeleton during this hit's hitlag
victim.helpless = false;
=======
endLedge(victim);
victim.zap = !!opts.electric;   // M1-ART-02b: drawStick flashes the skeleton during this hit's hitlag
victim.helpless = false;
>>>>>>> REPLACE
<<<<<<< SEARCH
p.hitLog = {};
p.ledge = false;
=======
p.hitLog = {};
endLedge(p);
>>>>>>> REPLACE
<<<<<<< SEARCH
  p.action = null; p.ledge = false; p.intangible = 0; p.invincible = RESPAWN_INVINCIBLE; p.shieldHP = SHIELD_MAX; p.kbVx = 0; p.kbVy = 0;
=======
  p.action = null; endLedge(p); p.intangible = 0; p.invincible = RESPAWN_INVINCIBLE; p.shieldHP = SHIELD_MAX; p.kbVx = 0; p.kbVy = 0;
>>>>>>> REPLACE
<<<<<<< SEARCH
    p.tumble = false;
    p.ledge = false;
    p.shieldStun = 0;
=======
    p.tumble = false;
    endLedge(p);
    p.shieldStun = 0;
>>>>>>> REPLACE
<<<<<<< SEARCH
players.forEach(p => { p.action = null; p.ledge = false; p.grabInfo = null; p.shieldHP = SHIELD_MAX; p.trail = []; p.intangible = 0; p.twinkle = 0; });
=======
players.forEach(p => { p.action = null; endLedge(p); p.grabInfo = null; p.shieldHP = SHIELD_MAX; p.trail = []; p.intangible = 0; p.twinkle = 0; });
>>>>>>> REPLACE

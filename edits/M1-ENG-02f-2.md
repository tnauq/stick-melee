ITEM: M1-ENG-02f
CHANGELOG:
- Introduced endLedge(p) helper to clear ledge and ledgeT; replaced all exit sites (ledgeOptions, applyHit, startAttack, respawn, resetPositions, restartMatch) to use it; saved hang time before clear for noLedgeT.
- TODO: section 267 M1-ENG-02f: endLedge clears ledge/ledgeT but not intangible or ledgeGrabs; auto-drop uses 30 lock, manual 29; etc.
- Deviation: none
<<<<<<< SEARCH
const LEDGE_HANG_MAX = 300, LEDGE_SLOW_EXTRA = 20, LEDGE_INV = 37, LEDGE_REGRAB_LOCK = 29;
=======
const LEDGE_HANG_MAX = 300, LEDGE_SLOW_EXTRA = 20, LEDGE_INV = 37, LEDGE_REGRAB_LOCK = 29;
function endLedge(p) { p.ledge = false; p.ledgeT = 0; }   // M1-ENG-02f: the ledge family's exit (exact name); keeps the ledge intangibility and ledgeGrabs
>>>>>>> REPLACE
<<<<<<< SEARCH
  p.ledge = false; p.fastFalling = false;
=======
  const hang = p.ledgeT; endLedge(p); p.fastFalling = false;   // M1-ENG-02f
>>>>>>> REPLACE
<<<<<<< SEARCH
p.noLedgeT = p.ledgeT >= LEDGE_HANG_MAX ? 30 : LEDGE_REGRAB_LOCK; }
=======
p.noLedgeT = hang >= LEDGE_HANG_MAX ? 30 : LEDGE_REGRAB_LOCK; }
>>>>>>> REPLACE
<<<<<<< SEARCH
  victim.ledge = false;
=======
  endLedge(victim);
>>>>>>> REPLACE
<<<<<<< SEARCH
  p.hitLog = {};
  p.ledge = false;
=======
  p.hitLog = {};
  endLedge(p);
>>>>>>> REPLACE
<<<<<<< SEARCH
p.action = null; p.ledge = false; p.intangible = 0; p.invincible = RESPAWN_INVINCIBLE;
=======
p.action = null; endLedge(p); p.intangible = 0; p.invincible = RESPAWN_INVINCIBLE;
>>>>>>> REPLACE
<<<<<<< SEARCH
p.tumble = false; p.ledge = false; p.shieldStun = 0;
=======
p.tumble = false; endLedge(p); p.shieldStun = 0;
>>>>>>> REPLACE
<<<<<<< SEARCH
players.forEach(p => { p.action = null; p.ledge = false; p.grabInfo = null;
=======
players.forEach(p => { p.action = null; endLedge(p); p.grabInfo = null;
>>>>>>> REPLACE

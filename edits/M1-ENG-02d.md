ITEM: M1-ENG-02d
CHANGELOG:
- Added endShield(p) that clears shielding and shieldStun as the defense family's exit
- Replaced all shield-ending clears with endShield calls in startAction, applyHit, commandGrab, platform drop, jump cancels, simStep attack and leave-ground
- TODO: M1-ENG-02d: endShield is a function; the drained shield enters "shieldbreak" with shieldStun 0 and shielding false; 0 fuzz updates with shieldStun and no shield, in the air or with an action
- Deviation: none
<<<<<<< SEARCH
function startAction(p, type, opts = {}) {
  p.action = Object.assign({ type, t: 0, dur: actionData(p, type).dur }, opts);
  p.pending = null; p.shielding = false; endAttack(p); p.jumpsquat = 0; p.dashT = 0; p.running = false;
=======
function endShield(p) { p.shielding = false; p.shieldStun = 0; }   // M1-ENG-02d: the defense family's exit (exact name); powershieldT is the ring's fade timer and runs out by itself
function startAction(p, type, opts = {}) {
  p.action = Object.assign({ type, t: 0, dur: actionData(p, type).dur }, opts);
  p.pending = null; endShield(p); endAttack(p); p.jumpsquat = 0; p.dashT = 0; p.running = false;
>>>>>>> REPLACE
<<<<<<< SEARCH
  victim.shielding = false;
  victim.shieldStun = 0;
=======
  endShield(victim);
>>>>>>> REPLACE
<<<<<<< SEARCH
  op.shielding = false; op.shieldStun = 0; op.hitstun = 0;
=======
  endShield(op); op.hitstun = 0;
>>>>>>> REPLACE
<<<<<<< SEARCH
{ p.shielding = false; p.dropT = 8;
=======
{ endShield(p); p.dropT = 8;
>>>>>>> REPLACE
<<<<<<< SEARCH
      endAttack(p); p.jumpsquat = 1; p.shielding = false;
=======
      endAttack(p); p.jumpsquat = 1; endShield(p);
>>>>>>> REPLACE
<<<<<<< SEARCH
    p.jumpsquat = 1;
    p.shielding = false;
=======
    p.jumpsquat = 1;
    endShield(p);
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (p.attackFrame > 0) p.shielding = false;
=======
    if (p.attackFrame > 0) endShield(p);
>>>>>>> REPLACE
<<<<<<< SEARCH
      p.shielding = false; p.shieldStun = 0; p.jumpsquat = 0;
=======
      endShield(p); p.jumpsquat = 0;
>>>>>>> REPLACE

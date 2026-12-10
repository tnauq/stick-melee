ITEM: M1-MOV-02b
CHANGELOG:
- Added up-smash out of runbrake on up+A or C-stick up
- TODO: M1-MOV-02b: usmash on the press update from W+J and Numpad8, action null
- Deviation: none
<<<<<<< SEARCH
  if ((a.type === 'runbrake' || a.type === 'slide') && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 2; return; }
  if (a.type === 'runbrake' && p.onGround && inp.shieldPressed) { p.action = null; p.shielding = true; return; }   // M1-MOV-02: shield out of run brake
  if (a.type === 'runbrake' && p.onGround && inp.grabPressed) { startAction(p, 'grab'); return; }   // M1-MOV-02: standing grab out of run brake
=======
  if ((a.type === 'runbrake' || a.type === 'slide') && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 2; return; }
  if (a.type === 'runbrake' && p.onGround && inp.shieldPressed) { p.action = null; p.shielding = true; return; }   // M1-MOV-02: shield out of run brake
  if (a.type === 'runbrake' && p.onGround && inp.grabPressed) { startAction(p, 'grab'); return; }   // M1-MOV-02: standing grab out of run brake
  if (a.type === 'runbrake' && p.onGround && ((inp.attackPressed && inp.up) || (inp.cstick && inp.cstick.y < 0 && -inp.cstick.y > Math.abs(inp.cstick.x)))) { p.action = null; startAttack(p, 'usmash', false); return; }   // M1-MOV-02b: up-smash out of run brake (uncharged)
>>>>>>> REPLACE

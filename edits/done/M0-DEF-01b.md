ITEM: M0-DEF-01b
CHANGELOG:
- Shield break stun now uses Melee formula (400 - %) + 90 frames, min 90; mashing shortens by 3 frames per press edge (attack/special/jump/side/shield/down).
- TODO: M0-DEF-01b: section 158 490/440/390/90 frames at 0/50/100/450% within 2, shield HP 30 after; 20 taps shorten by 60 within 3; held buttons by at most 3
- Deviation: none

<<<<<<< SEARCH
  emit('sfx', 'shieldBreak');
  startAction(p, 'shieldbreak');
  p.shieldHP = 0; p.vy = -9; p.onGround = false;
=======
  emit('sfx', 'shieldBreak');
  startAction(p, 'shieldbreak', { dur: Math.max(0, 400 - Math.floor(p.hp)) + 90 });   // M0-DEF-01b: Melee (400 - %) + 90
  p.shieldHP = 0; p.vy = -9; p.onGround = false;
>>>>>>> REPLACE

<<<<<<< SEARCH
  if (a.type === 'walltech' && inp.jumpPressed && p.s.wallJump && !p.wallJumped) { const m = platforms[0]; p.wallDir = p.x < m.x + m.w / 2 ? -1 : 1; p.action = null; p.intangible = 0; wallJump(p); return; }
  if (a.type === 'grabbed') {
    const h = players[a.by];
=======
  if (a.type === 'walltech' && inp.jumpPressed && p.s.wallJump && !p.wallJumped) { const m = platforms[0]; p.wallDir = p.x < m.x + m.w / 2 ? -1 : 1; p.action = null; p.intangible = 0; wallJump(p); return; }
  if (a.type === 'shieldbreak' && (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge)) a.dur -= 3;   // M0-DEF-01b: mash -3 frames per input
  if (a.type === 'grabbed') {
    const h = players[a.by];
>>>>>>> REPLACE

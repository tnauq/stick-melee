ITEM: M1-ART-02b
CHANGELOG:
- Set victim.zap on electric hits in applyHit so drawStick can flash the skeleton during hitlag
- Draw a white skeleton flicker (body line, ribs, small head circle) on even hitstop frames during electric hitstun
- TODO: M1-ART-02b: 10-dmg electric hit: H 9, drawn on some but not all hitlag frames, none after; a plain hit never
- Deviation: none
<<<<<<< SEARCH
  victim.ledge = false;
=======
  victim.ledge = false;
  victim.zap = !!opts.electric;   // M1-ART-02b: drawStick flashes the skeleton during this hit's hitlag
>>>>>>> REPLACE
<<<<<<< SEARCH
  drawArm(shoulderY, arm.nS, arm.nE, col, joints);
=======
  drawArm(shoulderY, arm.nS, arm.nE, col, joints);
  if (p.zap && p.hitstop > 0 && p.hitstun > 0 && Math.floor(p.hitstop / 2) % 2 === 0) {   // M1-ART-02b: electric skeleton flicker (Melee)
    ctx.strokeStyle = '#fffde0'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, headY + 15); ctx.lineTo(0, 0); for (let r = 0; r < 3; r++) { ctx.moveTo(-6, headY + 20 + r * 6); ctx.lineTo(6, headY + 20 + r * 6); } ctx.stroke();
    ctx.beginPath(); ctx.arc(0, headY, HR * 0.6, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = LW;
  }
>>>>>>> REPLACE

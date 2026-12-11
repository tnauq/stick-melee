ITEM: M1-DEF-02b
CHANGELOG:
- Added SHIELD_TILT and tilted shieldCentre by analog stick (0.4 * (42 - radius))
- Updated drawStick shield bubble to use shieldCentre for position
- TODO: M1-DEF-02b: stick up 0.6 blocks fair from 25 above; offset 4.33 for stickX 0.3 at 10 HP; none on keyboard
- Deviation: none
<<<<<<< SEARCH
function shieldCentre(p) { return { x: p.x, y: p.y - 18 + (p.leg ? p.leg.drop : 0) }; }   // M1-DEF-02a: sim bubble centre (where drawStick draws it)
=======
const SHIELD_TILT = 0.4;   // M1-DEF-02b: full tilt moves the bubble 0.4 x (42 - current radius); 42 = full hard shield (estimate)
function shieldCentre(p) {   // M1-DEF-02a/b: sim bubble centre, tilted by the analog stick (keyboard: no tilt)
  const inp = p.input || {};
  let tx = inp.analog ? (inp.stickX || 0) / STICK.smash : 0, ty = inp.analog ? (inp.stickY || 0) / STICK.smash : 0;
  const m = Math.hypot(tx, ty); if (m > 1) { tx /= m; ty /= m; }
  const off = SHIELD_TILT * Math.max(0, 42 - shieldRadius(p));
  return { x: p.x + tx * off, y: p.y - 18 + (p.leg ? p.leg.drop : 0) + ty * off };
}
>>>>>>> REPLACE
<<<<<<< SEARCH
    const size = shieldRadius(p) + Math.sin(t * 0.2) * 1.5;   // M1-DEF-01a
=======
    const size = shieldRadius(p) + Math.sin(t * 0.2) * 1.5;   // M1-DEF-01a
    const sc = shieldCentre(p);   // M1-DEF-02b: draw the bubble where the sim tests it
>>>>>>> REPLACE
<<<<<<< SEARCH
    ctx.beginPath(); ctx.arc(p.x, p.y - 18 + leg.drop, size, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
=======
    ctx.beginPath(); ctx.arc(sc.x, sc.y, size, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
>>>>>>> REPLACE
<<<<<<< SEARCH
      ctx.beginPath(); ctx.arc(p.x, p.y - 18 + leg.drop, size, 0, Math.PI * 2); ctx.fill();
=======
      ctx.beginPath(); ctx.arc(sc.x, sc.y, size, 0, Math.PI * 2); ctx.fill();
>>>>>>> REPLACE
<<<<<<< SEARCH
      ctx.beginPath(); ctx.arc(p.x, p.y - 18 + leg.drop, ringR, 0, Math.PI * 2); ctx.stroke();
=======
      ctx.beginPath(); ctx.arc(sc.x, sc.y, ringR, 0, Math.PI * 2); ctx.stroke();
>>>>>>> REPLACE

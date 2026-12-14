ITEM: M3-ART-02a
CHANGELOG:
- Added FX_KINDS for clank, ripple, rays and 'fx' handler in presentEvents
- Emit clank fx from clankCheck
- Emit ripple on shield hit (using shieldCentre/shieldRadius) and rays on strong tumble in applyHit
- Draw clank (crossed lines), ripple (expanding circles), rays (radial) in drawEffects
- TODO: section 264 M3-ART-02a passes
- Deviation: none

<<<<<<< SEARCH
function presentEvents() {
=======
const FX_KINDS = { clank: { dur: 12, color: '#fff', r: 26 }, ripple: { dur: 14, color: '#9cf', r: 36 }, rays: { dur: 16, color: '#fff', r: 60 } };   // M3-ART-02a (exact name; sizes estimate, GDD deviations)
function presentEvents() {
>>>>>>> REPLACE

<<<<<<< SEARCH
    else if (type === 'blood') spawnBlood(...args);
=======
    else if (type === 'blood') spawnBlood(...args);
    else if (type === 'fx') effects.push(Object.assign({ kind: args[0], x: args[1], y: args[2], t: 0 }, FX_KINDS[args[0]], args[3] || {}));   // M3-ART-02a
>>>>>>> REPLACE

<<<<<<< SEARCH
      emit('particles', (a.x + b.x) / 2, (a.y + b.y) / 2 - 20, 6, 0, ['#fff', '#ffe066']);
=======
      emit('particles', (a.x + b.x) / 2, (a.y + b.y) / 2 - 20, 6, 0, ['#fff', '#ffe066']);
      emit('fx', 'clank', (a.x + b.x) / 2, (a.y + b.y) / 2 - 20);   // M3-ART-02a
>>>>>>> REPLACE

<<<<<<< SEARCH
    const shieldStun = Math.floor((dmg * (1 + 2.18 * shieldLight(victim)) + 4.45) / 2.235);   // M1-DEF-01b: light shields take more shieldstun
=======
    { const sc = shieldCentre(victim); emit('fx', 'ripple', sc.x, sc.y, { r: shieldRadius(victim) }); }   // M3-ART-02a
    const shieldStun = Math.floor((dmg * (1 + 2.18 * shieldLight(victim)) + 4.45) / 2.235);   // M1-DEF-01b: light shields take more shieldstun
>>>>>>> REPLACE

<<<<<<< SEARCH
  victim.tumble = kb > 80;                  // Melee tumble threshold
=======
  victim.tumble = kb > 80;                  // Melee tumble threshold
  if (victim.tumble) emit('fx', 'rays', victim.x, victim.y - 20);   // M3-ART-02a: strong hit
>>>>>>> REPLACE

<<<<<<< SEARCH
    else if (e.kind === 'vstreak') {
=======
    else if (e.kind === 'clank') { ctx.lineWidth = 3; const len = 6 + e.r * f; for (const ang of [Math.PI/4, 3*Math.PI/4]) { ctx.beginPath(); ctx.moveTo(e.x - Math.cos(ang)*len, e.y - Math.sin(ang)*len); ctx.lineTo(e.x + Math.cos(ang)*len, e.y + Math.sin(ang)*len); ctx.stroke(); } }
    else if (e.kind === 'ripple') { ctx.lineWidth = 2; const r1 = e.r * (0.9 + 0.4 * f); ctx.beginPath(); ctx.arc(e.x, e.y, r1, 0, Math.PI*2); ctx.stroke(); ctx.beginPath(); ctx.arc(e.x, e.y, r1*0.8, 0, Math.PI*2); ctx.stroke(); }
    else if (e.kind === 'rays') { ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { const ang = i * Math.PI/4; const r0 = 20, r1 = 30 + e.r * f; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(ang)*r0, e.y + Math.sin(ang)*r0); ctx.lineTo(e.x + Math.cos(ang)*r1, e.y + Math.sin(ang)*r1); ctx.stroke(); } }
    else if (e.kind === 'vstreak') {
>>>>>>> REPLACE

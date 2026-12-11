ITEM: M1-TECH-06
CHANGELOG:
- AMSAH_MAX_ANGLE = 45; amsah tech in applyASDI for low-angle tumble + ASDI down + tech input
- TODO: M1-TECH-06: C-stick down + shield, stick down + shield, KB 140: tech the update after hitlag, grounded, within 10 units
- Deviation: none
<<<<<<< SEARCH
function applyASDI(p) {
=======
const AMSAH_MAX_ANGLE = 45;   // M1-TECH-06: amsah tech works below this launch angle (deg, estimate)
function applyASDI(p) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (p.onGround && uy >= 0.6 && p.lastKB < 80 && p.kbVy < 0) p.kbVy = 0;
=======
  if (p.onGround && uy >= 0.6 && p.lastKB < 80 && p.kbVy < 0) p.kbVy = 0;
  if (p.onGround && uy >= 0.6 && p.tumble && p.techT > 0 && Math.atan2(-p.kbVy, Math.abs(p.kbVx)) * 180 / Math.PI < AMSAH_MAX_ANGLE) {   // M1-TECH-06: amsah tech
    p.kbVx = 0; p.kbVy = 0; p.vx = 0; p.vy = 0; p.tumble = false; p.hitstun = 0; p.techT = 0;
    const dir = Math.sign((p.input && p.input.move) || 0);
    if (dir) startAction(p, 'techroll', { dir }); else startAction(p, 'tech');
    emit('sfx', 'tech');
    effects.push({ kind: 'ring', x: p.x, y: p.y + 30, t: 0, dur: 10, color: '#fff', r: 12 });
  }
>>>>>>> REPLACE

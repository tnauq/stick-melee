ITEM: M1-ATK-02a
CHANGELOG:
- M1-ATK-02a: jab 1 chains to jab 2 on neutral A from last startup frame onward; jab2 arm pose added; pending jabNext cleared on new attacks.
- TODO: M1-ATK-02a: presses 2-4 after first start jab2 same update; 5/6 at once; 1 and 12 none; 3 fighters; mash lands jab then jab2; startAttack(jab) 6 frames in changes nothing; jab2 rear arm 20+ deg from jab on active.
- TODO: M1-ATK-02a (G5): jab2 rear arm distinct.
- Deviation: none (block 3 uses >= J.startup as corrected in verify run).
<<<<<<< SEARCH
  jab:     { wind: [50, 120],  strike: [95, 0],   far: [30, 140] },   // straight lead-hand punch from guard; rear hand stays up
=======
  jab:     { wind: [50, 120],  strike: [95, 0],   far: [30, 140] },   // straight lead-hand punch from guard; rear hand stays up
  jab2:    { wind: [40, 125],  strike: [100, 10], far: [30, 140], farStrike: [95, -5] },   // M1-ATK-02a: second punch: the rear hand drives out too
>>>>>>> REPLACE
<<<<<<< SEARCH
  // M1-ATK-02 jab2 chain — allow before commit check
  if (type === 'jab' && p.attackType === 'jab' && p.attackFrame >= 5 && p.attackFrame <= 9) {
    type = 'jab2';
  } else if (p.attackFrame > 0 || p.hitstun > 0 || p.shieldStun > 0 || p.jumpsquat > 0 || p.shielding || p.ledge || p.helpless || p.action) return; // commit through startup/recovery; no attacking out of shield
=======
  if (p.attackFrame > 0 || p.hitstun > 0 || p.shieldStun > 0 || p.jumpsquat > 0 || p.shielding || p.ledge || p.helpless || p.action) return; // commit through startup/recovery; no attacking out of shield
>>>>>>> REPLACE
<<<<<<< SEARCH
  p.hitThisMove = false; /* isolation */
=======
  p.hitThisMove = false; /* isolation */
  p.jabNext = false;   // M1-ATK-02a: a new move clears a pending jab-2 press
>>>>>>> REPLACE
<<<<<<< SEARCH
      if (p.attackFrame > 0 && p.attackType === 'jab' && p.input && p.input.attackPressed && p.attackFrame >= 3 && p.attackFrame <= 7) {
        }
=======
      if (p.attackType === 'jab' && p.attackFrame > 0 && p.onGround) {   // M1-ATK-02a: jab 1 -> jab 2 (window: estimate, GDD deviations)
        const J = atkData(p);
        if (inp.attackPressed && !inp.up && !inp.down && !inp.move && p.attackFrame >= J.startup) p.jabNext = true;   // a neutral A from jab 1's last startup frame on
        if (p.jabNext && p.attackFrame > J.startup + J.active) { p.attackFrame = 0; p.attackType = null; p.heavy = false; startAttack(p, 'jab2'); }   // comes out on jab 1's first recovery frame
      }
>>>>>>> REPLACE

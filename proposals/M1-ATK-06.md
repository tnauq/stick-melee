PROPOSAL: M1-ATK-06
Lane: Harper | After: none
Why: In stepAction's throw case (view/index-07.txt), bthrow sets off = -30 (victim behind) but p.facing is never reversed after release. Grab case requires Math.sign(dx) === p.facing, so no grab-reversal if opponent is behind.
Change: After the applyHit in the throw release (a.t === T.release), if a.kind === 'bthrow' then p.facing = -p.facing. In the grab active window check, allow Math.abs(dx) < reach even if sign differs, and if behind set p.facing = Math.sign(dx) before starting hold (estimate for grab-reversal). Keep current THROWS angles (estimate).
Data: bthrow facing reverse: estimate (Melee bthrow often ends thrower facing opposite or along send; no exact source found, GDD deviations). Grab-reversal: estimate, active during grab frames 7-8 if behind within reach.
Pitfall: Reverse facing only AFTER the release applyHit and positioning, not during the off calculation. Do not break front grabs. Grab-reversal must set facing before startAction hold.
Done when: bthrow leaves thrower facing reversed; victim launched at THROWS.angle. Grab succeeds against opponent starting behind (within reach), thrower ends facing the victim. Existing front grab still works.
Edit sites: view/index-07.txt stepAction (grab case and throw case). No overlap with assigned items (all previous DONE).
<<<<<<< ANCHOR view/index-07.txt
const THROWS = {
  fthrow: { dmg: 8,  bkb: 45, kbg: 65, angle: 40, release: 8 },
  bthrow: { dmg: 10, bkb: 45, kbg: 80, angle: 40, release: 8 },
  uthrow: { dmg: 6,  bkb: 55, kbg: 90, angle: 88, release: 8 },
  dthrow: { dmg: 6,  bkb: 70, kbg: 20, angle: 70, release: 8 },   // combo throw: low growth
};
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
        if (a.kind === 'bthrow') off = a.t < 4 ? 30 - a.t * 15 : -30;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
      emit('sfx', 'throw');
      applyHit(p, v, T.dmg, T.bkb, T.angle, T.kbg, { move: a.kind });
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
            Math.sign(dx) === p.facing && Math.abs(dx) < reach && Math.abs(op.y - p.y) < 40) {
>>>>>>> ANCHOR

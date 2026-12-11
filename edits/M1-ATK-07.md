ITEM: M1-ATK-07
CHANGELOG:
- added chargeFrame: 4 to fsmash/usmash/dsmash; on charge release, if attackFrame===1 and chargeFrame, set attackFrame to it (HEAVY_HOLD was pre-charge startup)
- TODO: M1-ATK-07: fsmash / usmash / dsmash have an integer chargeFrame; M1-ATK-07: fsmash charged 20 updates hits (chargeFrame - 1) updates sooner ...
- Deviation: none
<<<<<<< SEARCH
  fsmash: { startup: 7, active: 4, recovery: 16, dmg: 18, bkb: 25, kbg: 95, angle: 40 },
=======
  fsmash: { startup: 7, active: 4, recovery: 16, dmg: 18, bkb: 25, kbg: 95, angle: 40, chargeFrame: 4 },   // M1-ATK-07: chargeFrame = the frame a charged smash continues from (estimate, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
  usmash: { startup: 6, active: 4, recovery: 14, dmg: 15, bkb: 32, kbg: 97, angle: 85 },
=======
  usmash: { startup: 6, active: 4, recovery: 14, dmg: 15, bkb: 32, kbg: 97, angle: 85, chargeFrame: 4 },
>>>>>>> REPLACE
<<<<<<< SEARCH
  dsmash: { startup: 6, active: 4, recovery: 16, dmg: 14, bkb: 30, kbg: 95, angle: 20 },
=======
  dsmash: { startup: 6, active: 4, recovery: 16, dmg: 14, bkb: 30, kbg: 95, angle: 20, chargeFrame: 4 },
>>>>>>> REPLACE
<<<<<<< SEARCH
      startAttack(p, P.type, P.heavy, mult);
=======
      startAttack(p, P.type, P.heavy, mult);
      if (p.attackType === P.type && p.attackFrame === 1 && atkData(p).chargeFrame) p.attackFrame = atkData(p).chargeFrame;   // M1-ATK-07: the HEAVY_HOLD wait was the startup before the charge frame
>>>>>>> REPLACE

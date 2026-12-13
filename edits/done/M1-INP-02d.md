ITEM: M1-INP-02d
CHANGELOG:
- Analog pad triggers (buttons 6/7) now set shieldPress to the deepest trigger value (clamped 0.3-1), so light shield from partial press; hard key/touch still forces 1.
- TODO: M1-INP-02d: trigger 0.45: shieldPress 0.45, radius > 50, less drain than value 1; value 1: shieldPress 1, radius 42; KeyL + trigger: 1; value 0.2: no shield
- Deviation: none
<<<<<<< SEARCH
  let gpAttack = false, gpSpecial = false, gpJump = false, gpGrab = false, gpShield = false, cstick = null, cstickHeld = null;
=======
  let gpAttack = false, gpSpecial = false, gpJump = false, gpGrab = false, gpShield = false, cstick = null, cstickHeld = null, gpPress = 0;
>>>>>>> REPLACE
<<<<<<< SEARCH
      gpShield = gpShield || bv(6) > STICK.trigger || bv(7) > STICK.trigger;
=======
      gpShield = gpShield || bv(6) > STICK.trigger || bv(7) > STICK.trigger; gpPress = Math.max(gpPress, bv(6) || 0, bv(7) || 0);   // M1-INP-02d: analog trigger depth
>>>>>>> REPLACE
<<<<<<< SEARCH
    shieldPress: any(KM.lightShield || []) && !(any(KM.shield) || T.shield || gpShield) ? SHIELD_LIGHT_PRESS : 1,   // M1-DEF-01a: 1 = hard; the light key alone = Melee's lightest press
=======
    shieldPress: any(KM.shield) || T.shield ? 1 : gpShield ? Math.min(1, Math.max(SHIELD_LIGHT_PRESS, gpPress)) : any(KM.lightShield || []) ? SHIELD_LIGHT_PRESS : 1,   // M1-DEF-01a / M1-INP-02d: hard key or touch S = 1; else the pad trigger depth (0.3-1); else the light key = Melee's lightest press
>>>>>>> REPLACE

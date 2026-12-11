ITEM: M1-DEF-01b
CHANGELOG:
- light shield scales shield damage, stun, and pushback by shieldLight factor
- only hard (digital) press powershields
- TODO: M1-DEF-01b: light shield 9 HP + 16 frames; 10.17 / 0.105; no light powershield
- Deviation: none
<<<<<<< SEARCH
    const powershield = victim.shieldAge >= 1 && victim.shieldAge <= POWERSHIELD_FRAMES;
=======
    const powershield = shieldLight(victim) === 0 && victim.shieldAge >= 1 && victim.shieldAge <= POWERSHIELD_FRAMES;   // M1-DEF-01b: only a hard (digital) press powershields
>>>>>>> REPLACE
<<<<<<< SEARCH
    else victim.shieldHP -= dmg * SHIELD_DMG_MULT;   // Melee: blocked hits damage the shield, not your %
=======
    else victim.shieldHP -= dmg * (SHIELD_DMG_MULT + 0.2 * shieldLight(victim));   // Melee: blocked hits damage the shield, not your %
>>>>>>> REPLACE
<<<<<<< SEARCH
    const shieldStun = Math.floor((dmg + 4.45) / 2.235);
=======
    const shieldStun = Math.floor((dmg * (1 + 2.18 * shieldLight(victim)) + 4.45) / 2.235);   // M1-DEF-01b: light shields take more shieldstun
>>>>>>> REPLACE
<<<<<<< SEARCH
    victim.vx += dir * Math.min(10.5, 0.284 * dmg + 1.26);
=======
    victim.vx += dir * Math.min(10.5, (0.284 + 0.607 * shieldLight(victim)) * dmg + 1.26);
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (attacker.onGround) attacker.vx -= dir * (0.368 * dmg + 0.105);
=======
    if (attacker.onGround) attacker.vx -= dir * (0.368 * (1 - shieldLight(victim)) * dmg + 0.105);
>>>>>>> REPLACE

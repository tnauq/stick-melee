ITEM: M1-DEF-01a
CHANGELOG:
- Added 1P lightShield key Semicolon; shield and shieldPress in sampleP1Input; SHIELD_LIGHT_PRESS, shieldLight, shieldRadius; drain scaled by light; bubble size from shieldRadius.
- TODO: M1-DEF-01a: holding Semicolon ... drain 0.0168 ; M1-DEF-01a: shieldRadius(p) at 60 shield HP = 68 ... 42
- Deviation: none
<<<<<<< SEARCH
  attack: ['KeyJ'], special: ['KeyK', 'KeyX'], shield: ['KeyL', 'ShiftLeft', 'ShiftRight'], grab: ['KeyZ'],
=======
  attack: ['KeyJ'], special: ['KeyK', 'KeyX'], shield: ['KeyL', 'ShiftLeft', 'ShiftRight'], grab: ['KeyZ'], lightShield: ['Semicolon'],
>>>>>>> REPLACE
<<<<<<< SEARCH
    shield: any(KM.shield) || T.shield || gpShield,
=======
    shield: any(KM.shield) || any(KM.lightShield || []) || T.shield || gpShield,
    shieldPress: any(KM.lightShield || []) && !(any(KM.shield) || T.shield || gpShield) ? SHIELD_LIGHT_PRESS : 1,   // M1-DEF-01a: 1 = hard; the light key alone = Melee's lightest press
>>>>>>> REPLACE
<<<<<<< SEARCH
const SHIELD_MAX = 60, SHIELD_DRAIN = 0.28, SHIELD_REGEN = 0.07, SHIELD_DMG_MULT = 0.7, POWERSHIELD_FRAMES = 4, RELEASE_PUSH = 6, WAVELAND_SIDE = 0.3, RESPAWN_INVINCIBLE = 120, PUMMEL_DMG = 3;
=======
const SHIELD_MAX = 60, SHIELD_DRAIN = 0.28, SHIELD_REGEN = 0.07, SHIELD_DMG_MULT = 0.7, POWERSHIELD_FRAMES = 4, RELEASE_PUSH = 6, WAVELAND_SIDE = 0.3, RESPAWN_INVINCIBLE = 120, PUMMEL_DMG = 3;
const SHIELD_LIGHT_PRESS = 0.3;   // M1-DEF-01: lightest analog shield press (Melee 0.3 .. 1.0)
function shieldLight(p) { const s = (p.input && p.input.shieldPress) || 1; return Math.max(0, Math.min(1, (1 - s) / 0.7)); }   // 0 = hard, 1 = lightest
function shieldRadius(p) { return 16 + 26 * Math.max(0, p.shieldHP / SHIELD_MAX) * (1 + shieldLight(p)); }   // M1-DEF-01a: light shield up to 2x the HP part (estimate, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (p.shielding) { p.shieldHP -= SHIELD_DRAIN; if (p.shieldHP <= 0) shieldBreak(p); }
=======
    if (p.shielding) { p.shieldHP -= SHIELD_DRAIN * (1 - 0.94 * shieldLight(p)); if (p.shieldHP <= 0) shieldBreak(p); }
>>>>>>> REPLACE
<<<<<<< SEARCH
    const size = 16 + 26 * hpF + Math.sin(t * 0.2) * 1.5;
=======
    const size = shieldRadius(p) + Math.sin(t * 0.2) * 1.5;   // M1-DEF-01a
>>>>>>> REPLACE

ITEM: M1-ATK-04
CHANGELOG:
- Added AC_EARLY constant for early autocancel on aerials (nair/fair/bair/uair 2, dair 3)
- heavyOf extends autocancel by +7 for heavy aerials
- onLand checks early/late autocancel before landing lag, applies 4-frame land if in window
- TODO: M1-ATK-04: early and late autocancel windows apply for Stick/Brick/Zip all 5 aerials; heavy late +7
- Deviation: none
<<<<<<< SEARCH
const AIR_LANDING_LAG = { nair: 14, fair: 22, bair: 20, dair: 26, uair: 18, nspecial: 12, sspecial: 12, dspecial: 16 };
=======
const AIR_LANDING_LAG = { nair: 14, fair: 22, bair: 20, dair: 26, uair: 18, nspecial: 12, sspecial: 12, dspecial: 16 };
const AC_EARLY = { nair: 2, fair: 2, bair: 2, uair: 2, dair: 3 };   // M1-ATK-04: early autocancel, landing with attackFrame <= this (estimate; Melee Mario fair 1-2, uair 1)
>>>>>>> REPLACE
<<<<<<< SEARCH
    selfVel: a.selfVel && a.selfVel * 1.35, rise: a.rise && a.rise * 1.25, stomp: a.stomp && a.stomp * 1.2
=======
    selfVel: a.selfVel && a.selfVel * 1.35, rise: a.rise && a.rise * 1.25, stomp: a.stomp && a.stomp * 1.2, autocancel: a.autocancel && a.autocancel + 7
>>>>>>> REPLACE
<<<<<<< SEARCH
    let lag = (atkData(p).landingLag !== undefined ? atkData(p).landingLag : AIR_LANDING_LAG[p.attackType]) + (p.heavy ? 6 : 0);
=======
    const acEarly = AC_EARLY[p.attackType], acLate = atkData(p).autocancel;   // M1-ATK-04: autocancel windows (aerials only)
    if (acEarly && (p.attackFrame <= acEarly || (acLate && p.attackFrame >= acLate))) { startAction(p, 'landing', { dur: 4 }); emit('sfx', 'land'); return; }
    let lag = (atkData(p).landingLag !== undefined ? atkData(p).landingLag : AIR_LANDING_LAG[p.attackType]) + (p.heavy ? 6 : 0);
>>>>>>> REPLACE

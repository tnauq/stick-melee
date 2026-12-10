ITEM: M1-ATK-02c
CHANGELOG:
- Add rapidjab attack data, hitboxes, arms pose, and Zip cycle override
- Extend JAB_END for stick/zip rapidjab
- Chain from jab2 on held A for rapidjab fighters; loop while held clearing hitLog
- TODO: M1-ATK-02c: Stick / Zip, A then A held: rapidjab, active once every 3 / 2 updates (5+ times), ends within cycle + 7 updates after release; a pinned Stick takes 4+ rapid hits of ~1% each
- TODO: M1-ATK-02c (guard): tap twice stays jab, jab2 (no rapid); Brick jab3 still press-only
- Deviation: none

<<<<<<< SEARCH
  jab3: { startup: 6, active: 3, recovery: 25, dmg: 8, bkb: 20, kbg: 80, angle: 40 },   // M1-ATK-02b: Brick's jab 3 finisher (Appendix F2: 9 dmg = 8 x power 1.12)
=======
  jab3: { startup: 6, active: 3, recovery: 25, dmg: 8, bkb: 20, kbg: 80, angle: 40 },   // M1-ATK-02b: Brick's jab 3 finisher (Appendix F2: 9 dmg = 8 x power 1.12)
  rapidjab: { startup: 3, active: 1, recovery: 6, dmg: 1, bkb: 5, kbg: 30, angle: 361, cycle: 3 },   // M1-ATK-02c: loops while A is held (Appendix F1)
>>>>>>> REPLACE
<<<<<<< SEARCH
  jab3:     [{ joint: 'hand', dx: 20, dy: 0, r: 16 }, { joint: 'body', dx: 34, dy: -4, r: 14 }],
=======
  jab3:     [{ joint: 'hand', dx: 20, dy: 0, r: 16 }, { joint: 'body', dx: 34, dy: -4, r: 14 }],
  rapidjab: [{ joint: 'hand', dx: 14, dy: 0, r: 13 }, { joint: 'body', dx: 30, dy: 0, r: 12 }],
>>>>>>> REPLACE
<<<<<<< SEARCH
const JAB_END = { brick: 'jab3' };   // M1-ATK-02b: the move a neutral A during jab 2 chains into, per fighter key (M1-ATK-02c adds rapidjab)
=======
const JAB_END = { brick: 'jab3', stick: 'rapidjab', zip: 'rapidjab' };   // M1-ATK-02b: the move a neutral A during jab 2 chains into, per fighter key (M1-ATK-02c adds rapidjab)
>>>>>>> REPLACE
<<<<<<< SEARCH
  jab3:    { wind: [65, 105],  strike: [115, -5], far: [-20, 120], farStrike: [110, 0] },   // M1-ATK-02b: both fists drive out together (finisher)
=======
  jab3:    { wind: [65, 105],  strike: [115, -5], far: [-20, 120], farStrike: [110, 0] },   // M1-ATK-02b: both fists drive out together (finisher)
  rapidjab:{ wind: [80, 60],   strike: [80, 40],  far: [70, 50],  farStrike: [110, 0] },   // M1-ATK-02c: flurry of alternating fists
>>>>>>> REPLACE
<<<<<<< SEARCH
           moves: { nspecial: { startup: 5, recovery: 10, dmg: 6, kbg: 60,
=======
           moves: { rapidjab: { cycle: 2, kbg: 25 }, nspecial: { startup: 5, recovery: 10, dmg: 6, kbg: 60,
>>>>>>> REPLACE
<<<<<<< SEARCH
        if (inp.attackPressed && !inp.up && !inp.down && !inp.move && p.attackFrame >= J.startup) p.jabNext = true;   // a neutral A from jab 1's last startup frame on
=======
        if ((inp.attackPressed || (inp.attackHeld && p.attackType === 'jab2' && JAB_END[p.fighter] === 'rapidjab')) && !inp.up && !inp.down && !inp.move && p.attackFrame >= J.startup) p.jabNext = true;   // M1-ATK-02c: A held through jab 2 = rapid jab
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (p.attackFrame > 0 && p.attackType) { const ia = atkData(p).iasa;
=======
    if (p.attackType === 'rapidjab' && inp.attackHeld && p.onGround) { const R = atkData(p); if (p.attackFrame > R.startup + R.active) { p.attackFrame = R.startup + R.active + 1 - R.cycle; p.hitLog = {}; } }   // M1-ATK-02c: loop while A is held; each loop may hit again
    if (p.attackFrame > 0 && p.attackType) { const ia = atkData(p).iasa;
>>>>>>> REPLACE

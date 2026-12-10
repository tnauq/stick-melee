ITEM: M1-ATK-02b
CHANGELOG:
- Add jab3 finisher for Brick (startup 6 active 3 recovery 25 dmg 8 bkb 20 kbg 80 angle 40) with hitboxes and arm pose
- Add JAB_END map (brick: jab3) after HITBOXES assignment
- Extend jab chain in controlPlayer to chain jab2 into JAB_END[fighter] on next neutral A after active
- TODO: M1-ATK-02b: Brick window presses 2-4 after jab2 start give jab3; mash Brick jab,jab2,jab3; Stick/Zip never jab3; jab3 frames 7-9 active total 34 angle 40 9 dmg
- Deviation: none

<<<<<<< SEARCH
  jab2: { startup: 3, active: 2, recovery: 6, dmg: 6, bkb: 12, kbg: 60, angle: 361 },
=======
  jab2: { startup: 3, active: 2, recovery: 6, dmg: 6, bkb: 12, kbg: 60, angle: 361 },
  jab3: { startup: 6, active: 3, recovery: 25, dmg: 8, bkb: 20, kbg: 80, angle: 40 },   // M1-ATK-02b: Brick's jab 3 finisher (Appendix F2: 9 dmg = 8 x power 1.12)
>>>>>>> REPLACE
<<<<<<< SEARCH
  jab2:     [{ joint: 'hand', dx: 18, dy: 4, r: 14 }, { joint: 'body', dx: 30, dy: 10, r: 12 }],
=======
  jab2:     [{ joint: 'hand', dx: 18, dy: 4, r: 14 }, { joint: 'body', dx: 30, dy: 10, r: 12 }],
  jab3:     [{ joint: 'hand', dx: 20, dy: 0, r: 16 }, { joint: 'body', dx: 34, dy: -4, r: 14 }],
>>>>>>> REPLACE
<<<<<<< SEARCH
for (const t in HITBOXES) attacks[t].hitboxes = HITBOXES[t];
=======
for (const t in HITBOXES) attacks[t].hitboxes = HITBOXES[t];
const JAB_END = { brick: 'jab3' };   // M1-ATK-02b: the move a neutral A during jab 2 chains into, per fighter key (M1-ATK-02c adds rapidjab)
>>>>>>> REPLACE
<<<<<<< SEARCH
  jab2:    { wind: [40, 125],  strike: [100, 10], far: [30, 140], farStrike: [95, -5] },   // M1-ATK-02a: second punch: the rear hand drives out too
=======
  jab2:    { wind: [40, 125],  strike: [100, 10], far: [30, 140], farStrike: [95, -5] },   // M1-ATK-02a: second punch: the rear hand drives out too
  jab3:    { wind: [65, 105],  strike: [115, -5], far: [-20, 120], farStrike: [110, 0] },   // M1-ATK-02b: both fists drive out together (finisher)
>>>>>>> REPLACE
<<<<<<< SEARCH
      if (p.attackType === 'jab' && p.attackFrame > 0 && p.onGround) {   // M1-ATK-02a: jab 1 -> jab 2 (window: estimate, GDD deviations)
=======
      if ((p.attackType === 'jab' || (p.attackType === 'jab2' && JAB_END[p.fighter])) && p.attackFrame > 0 && p.onGround) {   // M1-ATK-02a/b: jab 1 -> jab 2 -> JAB_END (window: estimate, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
        if (p.jabNext && p.attackFrame > J.startup + J.active) { p.attackFrame = 0; p.attackType = null; p.heavy = false; startAttack(p, 'jab2'); }   // comes out on jab 1's first recovery frame
=======
        if (p.jabNext && p.attackFrame > J.startup + J.active) { const next = p.attackType === 'jab' ? 'jab2' : JAB_END[p.fighter]; p.attackFrame = 0; p.attackType = null; p.heavy = false; startAttack(p, next); }   // out on the previous jab's first recovery frame
>>>>>>> REPLACE

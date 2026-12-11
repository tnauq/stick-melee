ITEM: M1-ATK-09b
CHANGELOG:
- added clankCheck() before player step loop for grounded hitbox clanks (damage diff <=9 both rebound, else weaker; hitlag then rebound dur=ceil(0.559*(dmg+10)))
- TODO: M1-ATK-09b: P1 jab vs P2 jab ... both rebound; M1-ATK-09b: P1 jab (5%) vs P2 fsmash (18%) ... only P1 rebounds
- Deviation: none
<<<<<<< SEARCH
function simStep() {
=======
const CLANK_RANGE = 9;   // M1-ATK-09: Melee priority range (damage difference)
function clankCheck() {
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i], b = players[j];
      const getBoxes = (q) => {
        if (!(q.stocks > 0 && q.hitstop === 0 && q.onGround && !q.attackAir && q.attackType)) return [];
        const hbs = activeHitboxes(q);
        return hbs.map((box, k) => {
          const data = atkData(q, attacks[q.attackType].hitboxes[k]);
          if (data.grab) return null;
          return Object.assign({}, box, { dmg: data.dmg || 0 });
        }).filter(Boolean);
      };
      const boxesA = getBoxes(a), boxesB = getBoxes(b);
      let da = -1, db = -1, overlapped = false;
      for (const b1 of boxesA) for (const b2 of boxesB) {
        if (Math.hypot(b1.x - b2.x, b1.y - b2.y) < b1.r + b2.r) {
          overlapped = true;
          da = Math.max(da, b1.dmg);
          db = Math.max(db, b2.dmg);
        }
      }
      if (!overlapped) continue;
      const lag = hitlagFrames(Math.max(da, db));
      if (da <= db + CLANK_RANGE) {
        startAction(a, 'rebound', { dur: Math.ceil(0.559 * (da + 10)) });
        a.hitstop = lag; a.vx = 0;
      }
      if (db <= da + CLANK_RANGE) {
        startAction(b, 'rebound', { dur: Math.ceil(0.559 * (db + 10)) });
        b.hitstop = lag; b.vx = 0;
      }
      emit('sfx', 'block');
      emit('particles', (a.x + b.x) / 2, (a.y + b.y) / 2 - 20, 6, 0, ['#fff', '#ffe066']);
    }
  }
}
function simStep() {
>>>>>>> REPLACE
<<<<<<< SEARCH
  players.forEach(q => { q.shieldAge = q.shielding ? (q.shieldAge || 0) + 1 : 0; if (q.pivotT > 0) q.pivotT--; });
=======
  players.forEach(q => { q.shieldAge = q.shielding ? (q.shieldAge || 0) + 1 : 0; if (q.pivotT > 0) q.pivotT--; });
  clankCheck();   // M1-ATK-09: all hitbox-vs-hitbox clanks of this update, before any player's hits
>>>>>>> REPLACE

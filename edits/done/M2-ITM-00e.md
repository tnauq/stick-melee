ITEM: M2-ITM-00e
CHANGELOG:
- free items despawn after ITEM_LIFE=1200 updates, blink for last ITEM_BLINK=180
- TODO: M2-ITM-00e: a free item despawns after 20 s, blinking for its last 3 s
- Deviation: none
<<<<<<< SEARCH
const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;   // M2-ITM-00a (exact): items out at once; gravity and fall speed of a free item (estimate)
=======
const ITEM_LIFE = 1200, ITEM_BLINK = 180; // M2-ITM-00e (exact): a free item lasts 20 s and blinks for its last 3 s (ROADMAP M2-ITM-00)
const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;   // M2-ITM-00a (exact): items out at once; gravity and fall speed of a free item (estimate)
>>>>>>> REPLACE
<<<<<<< SEARCH
    return it.y < bz.bottom;
=======
    return it.y < bz.bottom && it.timer < ITEM_LIFE; // M2-ITM-00e: despawn
>>>>>>> REPLACE
<<<<<<< SEARCH
items.forEach(it => { ctx.fillStyle = '#e8c84a';
=======
items.forEach(it => { if (it.holder < 0 && it.timer > ITEM_LIFE - ITEM_BLINK && Math.floor(it.timer / 4) % 2) return; ctx.fillStyle = '#e8c84a';
>>>>>>> REPLACE

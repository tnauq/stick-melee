ITEM: M2-ITM-00a
CHANGELOG:
- Added ITEM_FREQ, ITEM_TYPES (capsule), ITEM_MAX/GRAV/FALL, items array and itemRng; spawnItem and stepItems for frame-pure spawn schedule, gravity and platform landing.
- sanitizeSettings accepts items frequency (off by default).
- stepItems called after stepProjectiles in simStep.
- restartMatch clears items and resets itemRng.
- Temporary yellow ball art for items in render.
- TODO: M2-ITM-00a: constants exact; off = none; veryhigh first capsule on update 300 lands; max 4; two matches identical; restart empties; fuzz finite
- Deviation: none
<<<<<<< SEARCH
const KO_CREDIT_FRAMES = 480, KO_CREDIT_GROUND = 60;   // M3-STAT-01a (exact): credit lasts 8 s, or until 60 updates grounded and actionable (ROADMAP M3-RULE-08)
=======
const ITEM_FREQ = { off: 0, verylow: 2400, low: 1500, medium: 900, high: 600, veryhigh: 300 };   // M2-ITM-00a (exact): updates between item spawns per settings.items (estimate, GDD deviations)
const ITEM_TYPES = { capsule: { r: 9, dmg: 6, bkb: 20, kbg: 60 } };   // M2-ITM-00a (exact name): the first item type (thrown hit; estimate); M2-ITM-02..17 add the rest
const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;   // M2-ITM-00a (exact): items out at once; gravity and fall speed of a free item (estimate)
let items = [], itemRng = mulberry32(3);   // M2-ITM-00a (exact names): live items (sim state); their own seeded stream, reset by restartMatch
function spawnItem(type, x, y) {   // M2-ITM-00a (exact name): a new free item at (x, y); null when ITEM_MAX are out or the type is unknown
  if (items.length >= ITEM_MAX || !ITEM_TYPES[type]) return null;
  const it = { type, x, y, vx: 0, vy: 0, holder: -1, state: 'air', timer: 0 }; items.push(it); return it;
}
function stepItems() {   // M2-ITM-00a (exact name): the spawn schedule (a pure function of matchFrames and itemRng), then gravity and landing for every free item
  const every = ITEM_FREQ[settings.items] || 0;
  if (every && matchFrames % every === 0 && items.length < ITEM_MAX) { const s = platforms[Math.floor(itemRng() * platforms.length)], keys = Object.keys(ITEM_TYPES); spawnItem(keys[Math.floor(itemRng() * keys.length)], s.x + 20 + itemRng() * (s.w - 40), s.y - 150); }
  const bz = blastZone();
  items = items.filter(it => {
    if (it.holder >= 0) return true;   // a held item (M2-ITM-00b)
    it.timer++; const py = it.y, r = ITEM_TYPES[it.type].r; it.vy = Math.min(ITEM_FALL, it.vy + ITEM_GRAV); it.x += it.vx; it.y += it.vy; it.state = 'air';
    for (const s of platforms) if (it.x > s.x && it.x < s.x + s.w && py + r <= s.y + 0.01 && it.y + r >= s.y) { it.y = s.y - r; it.vx = 0; it.vy = 0; it.state = 'ground'; break; }
    return it.y < bz.bottom;
  });
}
const KO_CREDIT_FRAMES = 480, KO_CREDIT_GROUND = 60;   // M3-STAT-01a (exact): credit lasts 8 s, or until 60 updates grounded and actionable (ROADMAP M3-RULE-08)
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (typeof raw.hazards === 'boolean') out.hazards = raw.hazards;   // M2-STG-03b (default absent = off)
=======
  if (typeof raw.hazards === 'boolean') out.hazards = raw.hazards;   // M2-STG-03b (default absent = off)
  if (Object.prototype.hasOwnProperty.call(ITEM_FREQ, raw.items)) out.items = raw.items;   // M2-ITM-00a (default absent = off)
>>>>>>> REPLACE
<<<<<<< SEARCH
  stepProjectiles();   // M2-ENG-03a: after every player has stepped, before the hit pass
=======
  stepProjectiles();   // M2-ENG-03a: after every player has stepped, before the hit pass
  stepItems();   // M2-ITM-00a: after the projectiles, before the hit pass
>>>>>>> REPLACE
<<<<<<< SEARCH
  matchFrames = 0; projectiles = [];   // M2-ENG-03a
=======
  matchFrames = 0; projectiles = []; items = []; itemRng = mulberry32(3);   // M2-ENG-03a M2-ITM-00a: the same item stream every match until M4-DET-03 makes the seed a match input
>>>>>>> REPLACE
<<<<<<< SEARCH
  drawEffects();
=======
  drawEffects();
  items.forEach(it => { ctx.fillStyle = '#e8c84a'; ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(it.x, it.y, ITEM_TYPES[it.type].r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });   // M2-ITM-00a: temporary art (a yellow ball)
>>>>>>> REPLACE

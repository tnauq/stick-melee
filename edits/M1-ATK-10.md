ITEM: M1-ATK-10
CHANGELOG:
- Queued the per-player hit applyHit calls into hitEvents and flushed them after the loop so trades land for both players on the same update
- TODO: M1-ATK-10: both take 12% on update 6; identical with sides swapped
- Deviation: none
<<<<<<< SEARCH
function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {
=======
const hitEvents = [];   // M1-ATK-10: the hits of this update, applied after every player has stepped (trades)
function queueHit(attacker, victim, ...rest) { hitEvents.push({ attacker, victim, rest }); }
function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {
>>>>>>> REPLACE
<<<<<<< SEARCH
            applyHit(p, op, ah.dmg, ah.bkb, ang, ah.kbg, { electric: !!ah.electric, move: p.attackType, setKB: ah.setKB, poke: shieldPoked(op, activeHitboxes(p)[ci]) });
=======
            queueHit(p, op, ah.dmg, ah.bkb, ang, ah.kbg, { electric: !!ah.electric, move: p.attackType, setKB: ah.setKB, poke: shieldPoked(op, activeHitboxes(p)[ci]) });
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (gameMode !== 'training' && matchState === 'playing') {
=======
  for (const e of hitEvents.splice(0)) applyHit(e.attacker, e.victim, ...e.rest);   // M1-ATK-10: every hit of this update lands, whatever the slot order
  if (gameMode !== 'training' && matchState === 'playing') {
>>>>>>> REPLACE

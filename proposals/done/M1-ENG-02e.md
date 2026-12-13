PROPOSAL: M1-ENG-02e
Lane: Benjamin | After: none
Why: Measured at 6cf8881 (2 stages x 4 seeds x 3000 random updates vs level 9 CPU): hitstun > 0 under a landing action on 471 player-updates (an aerial that lands during non-tumble hitstun: onLand starts landing lag and the hitstun keeps counting). tumble true after hitstun ends in the air (Melee-correct: tumble lasts until you act) and kbVx / kbVy after hitstun (Melee-correct: launch speed keeps decaying). SmashWiki "Hitstun": non-tumble hitstun ends when you land (tech or knockdown or normal); tumble continues until an action.
Change: Add function endHitstun(p) { p.hitstun = 0; if (p.onGround) p.tumble = false; } // M1-ENG-02e: the hit family's exit (exact name). Call it from onLand before any startAction (the tech / knockdown lines already set hitstun=0, replace those; also normal landing), from stepAction's walltech/ceiltech cases, from commandGrab, from respawn, and from meteor cancel sites if present. Do not clear tumble or zero kbVx/kbVy while airborne.
Data: SmashWiki Hitstun (non-tumble ends on ground contact; tumble persists until input or tech). estimate for exact call sites from existing hitstun = 0 assignments.
Pitfall: Do not clear tumble in the air or force kbVx/kbVy to 0 (they decay). Place the call after the onGround check in onLand but before startAction. Leave hitlag alone. Do not clear on every update.
Done when: fuzz shows 0 player-updates with hitstun > 0 and (action && action.type === 'landing'). Existing tech and knockdown paths still clear hitstun. Hitstun, tumble, DI and landing sections keep passing. G1, G2.
Edit sites: new endHitstun near endAttack/endShield (index-06 or index-07); calls in onLand and stepAction (index-07), commandGrab (index-04), respawn (index-09). Open items (M1-CPU-08c, M3-AUD-04a) touch different sites.
<<<<<<< ANCHOR view/index-07.txt
function onLand(p, was) {
  p.djRise = false;
  p.ledgeInvUsed = false;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
    case 'walltech': case 'ceiltech': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; break;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
function respawn(p) {
  const main = platforms[0], cx = main.x + main.w / 2, n = RESPAWN_POINTS.length, i0 = p.id % n;
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T11:17:09-06:00 OK (3 anchors unique, M1-ENG-02e is TODO)
# REVIEWED 2026-12-13T14:34-06:00 -> item 51 (rewritten: Melee rule from SmashWiki Hitstun = landing ends a non-tumble hitstun only above launch speed 0.5 / 2.63 ours, else it carries over; LAND_CANCEL_SPEED, was.kbSpeed, no landing action under a carried-over hitstun; the call-site refactor dropped; section 259)

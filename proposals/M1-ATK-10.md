PROPOSAL: M1-ATK-10
Lane: Benjamin | After: none
Why: In simStep (view/index-09.txt), hitbox tests and applyHit calls happen inside the players.forEach(p => step loop. Lower-index players therefore apply their hits and can cancel higher-index attacks before those attacks test their own hitboxes. A symmetric trade (both hitboxes connect the same frame, no clank) resolves as only the lower index dealing damage. ROADMAP M1-ATK-10: collect all hits for a frame first, then apply them all so both players take the hit independent of slot order. (Related M1-EDGE-12 timing shifts share the root cause; this item is the trade collection.)
Change: Before the step loop declare const hitEvents = [];. In the active-frame hit testing, replace the applyHit(...) call with hitEvents.push({attacker: p, victim: op, dmg: ah.dmg, bkb: ah.bkb, angle: ang, kbg: ah.kbg, opts: { electric: !!ah.electric, move: p.attackType, setKB: ah.setKB }}). After the entire players.forEach(p => { ... }) loop, for (const e of hitEvents) applyHit(e.attacker, e.victim, e.dmg, e.bkb, e.angle, e.kbg, e.opts);. Keep the hitLog / hitThisMove updates in the collection pass so rehits still work. Do not change clankCheck (already runs before the loop).
Data: Melee trade rule from SmashWiki "Hitlag" / "Clanking": when two hitboxes connect two hurtboxes on the same frame and do not clank, both players receive the hit. Source: SmashWiki "Trading". estimate for the collection list size (N=2 today, N=4 later).
Pitfall: (a) the apply must happen after every player has advanced their attackFrame and tested, not inside the loop; (b) do not apply hits that would have been cancelled by a prior hit in the same frame if the original order would have cancelled them? No: the goal is both take the hit; (c) keep grab handling immediate (commandGrab stays in the collection pass); (d) frame-data golden (section 75) will shift and needs re-baseline after this lands (ROADMAP note).
Done when: a test with two players in symmetric fair positions on the same active frame: both take the fair damage that frame, and the result is identical if the players are swapped in the array. G1, G2; frame-data golden must be updated in the same pass or the item fails.
Edit sites: simStep in view/index-09.txt (the clankCheck line + step loop start, and the applyHit line inside the op forEach). No overlap with current REVIEW items (DEF-01a/b touch other simStep lines and applyHit shield block; ATK-06 is stepAction).
<<<<<<< ANCHOR view/index-09.txt
  clankCheck();   // M1-ATK-09: all hitbox-vs-hitbox clanks of this update, before any player's hits

  players.forEach(p => {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
          const ang = (p.attackType === 'dspecial' && p.onGround) ? (ah.groundAngle != null ? ah.groundAngle : ah.angle) : ah.angle;
          applyHit(p, op, ah.dmg, ah.bkb, ang, ah.kbg, { electric: !!ah.electric, move: p.attackType, setKB: ah.setKB });
          if (!p.hitLog) p.hitLog = {};
>>>>>>> ANCHOR

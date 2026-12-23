PROPOSAL: M3-REP-05e
Lane: Lucas | After: none
Why: no frame-advantage overlay in training; no training.lastMove.adv or HUD text for +3 / -12.
Change: in applyHit or onLand track when both become actionable, compute adv frames, store in training.lastMove.adv; in render training block add Adv: +n text.
Data: estimate from ROADMAP M3-REP-05; Melee has no exact overlay but frame data known.
Pitfall: count from first update both actionable, ignore hitlag.
Done when: blocked jab shows correct adv matching computed (startup+active+recovery - hitstun or similar); HUD shows + or - number; existing training tests pass.
Edit sites: applyHit or endHitstun in view/index-09.txt or index-06.txt, render training in view/index-15.txt. No overlap with open items.
<<<<<<< ANCHOR view/index-15.txt
    ctx.fillText(txt, 12, 106);
    ctx.fillText('Ledge grabs: ' + players.map(p => p.ledgeGrabs || 0).join(' / '), 110, 122);   // M3-RULE-05
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-06.txt
function applyHit(p, dmg, kb, angle, hitlag, source, type, facing, heavy, chargeMult) {
  if (p.intangible > 0 || p.asleep) return;
>>>>>>> ANCHOR

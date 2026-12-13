PROPOSAL: M1-ENG-02e
Lane: Benjamin | After: none
Why: section measured at 6cf8881: hitstun > 0 under a landing action on 471 player-updates; tumble stays true after hitstun ends in air; kbVx/kbVy persist after hitstun ends. No single exit for the hit family (hitstun, tumble, kb vectors).
Change: add function endHitstun(p) { p.hitstun = 0; p.tumble = false; p.kbVx = 0; p.kbVy = 0; } and call it at the places that end hitstun today: onLand's tech/knockdown paths, wall/ceiling tech, commandGrab, respawn, meteor cancel if present. Invariant for fuzz: 0 updates with hitstun > 0 and (action type landing or tumble true or kbVx/kbVy non-zero).
Data: estimate; Melee clears hitstun/tumble on land/tech/respawn (SmashWiki Hitstun).
Pitfall: do not clear on every land (landing lag keeps hitstun 0 already); do not touch DI/ASDI which apply on last hitstop frame.
Done when: fuzz shows 0 player-updates with hitstun > 0 and landing action, or tumble after hitstun, or leftover kb vectors. Sections 242/251 keep passing.
Edit sites: onLand, stepAction wall/ceiltech, commandGrab, respawn, applyHit meteor if any. No overlap with current REVIEW items 45-48.
<<<<<<< ANCHOR view/index-07.txt
function onLand(p, was) {
  p.djRise = false;
  p.ledgeInvUsed = false;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
    if (p.techT > 0 || cpuTech) {
      const human = !isCpu(p);
      const dir = human ? Math.sign((p.input && p.input.move) || 0) : (cpuTech ? [-1, 0, 1][Math.floor(Math.random() * 3)] : 0);
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-04.txt
function commandGrab(p, op) {
  if (!op || op.stocks <= 0 || isIntangible(op) || (op.action && /grabbed|hold|pummel|throw/.test(op.action.type))) return;
>>>>>>> ANCHOR

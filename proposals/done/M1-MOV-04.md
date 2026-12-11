PROPOSAL: M1-MOV-04
Lane: Benjamin | After: none
Why: In controlPlayer (view/index-06.txt), the basic pivot on dash reverse sets facing to the new direction and residual vx = old dir * dash * 0.52, with pivotT = 10. ROADMAP done-when requires pivot fsmash to move >= 15 units in the old direction while facing the new one. Current residual may not carry far enough for that during the smash startup.
Change: Increase residual on pivot to dash * 0.72 and extend pivotT to 14. In chooseAttack or startAttack, if pivotT > 0 and fsmash, keep the residual vx instead of zeroing it. Add a comment noting estimate residual for pivot distance.
Data: residual 0.72 * dash estimate (derived from needing ~15 units over fsmash startup ~10 frames at dash~8.8); pivotT 14 estimate (Melee pivot window varies, closest similar dash cancel ~11-15).
Pitfall: Do not zero vx on attack start for pivot smashes; do not apply residual to non-pivot attacks; keep existing pivotT decay if any.
Done when: Pivot fsmash (reverse dash then A) covers >= 15 units in the original dash direction while facing the reverse direction; regular fsmash and other pivots unchanged; existing tilt-turn checks pass.
Edit sites: controlPlayer pivot block (view/index-06.txt), possibly startAttack or chooseAttack (view/index-06.txt or index-05.txt). No overlap with current REVIEW items (MOV-05a is crouch, DEF-06c knockdown, MOV-02b usmash from brake).
<<<<<<< ANCHOR view/index-06.txt
      if (p.dashT === 1 && inp.sideEdge && Math.sign(inp.sideEdge) === -dir) {
        p.facing = -dir;
        p.vx = dir * p.s.dash * 0.52;   // residual momentum for pivot attacks
        p.dashT = 0;
        p.pivotT = 10;   // usable window for pivot attacks
      } else {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-06.txt
function chooseAttack(p, inp, kind, heavy) {
  const mx = inp.move;
  const side = mx !== 0 && !inp.up && !inp.down;
  if (kind === 'B') {
>>>>>>> ANCHOR

# CI CHECK 2026-12-10T17:15:33-06:00 OK (2 anchors unique, M1-MOV-04 is TODO)
# REVIEWED 2026-12-10T20:50:14-06:00 -> item 1 (core rewritten: the old pivot branch is dead code; old dash speed kept on reversal frame 1, neutral next update = pivot; dead startAttack flip and drawStick alpha removed; section 183)

# Stick Melee Review
Reviewed commit: 0a0066b   Review time: 2026-12-06T08:47:00-06:00
Health: OK (608/608 at 0a0066b)
Tests: 608/608
Roadmap: M0 46/49, M1 ~58/128 (partial progress on ATK-04, MOV-11, MOV-03, MOV-09, CPU-02)

## Previous items
CPU purity stages M1-CPU-01b1-b3 remain SKIPPED (call site move breaks wall-jump recovery). Recent implementer batches advanced partials on autocancel, jump cancels, walk tilt, moonwalk, reaction buffer. Marked as partial progress.

## Changes for the next implementation pass (gauntlet cycle 1)
Do in order, big batch if green.

### 1. M1-ATK-07 Smash charge release from any frame
- Why: Owner decision 18: smash charge up to 60f, release anytime.
- Change: In pending.charging block, if attack button released and chargeT >= 5, release the smash with current chargeMult. Auto-release at 60.
- Done when: Holding smash 20f then release produces scaled damage; full 60f auto-releases.

### 2. M1-MOV-04 Pivot residual and window
- Why: Basic pivot exists; need longer window and residual for Melee feel.
- Change: pivotT max 11, residual vx higher (0.55), facing flip already in startAttack.
- Done when: Pivot attack moves player in old direction while facing new.

### 3. M1-ATK-09 Basic clank
- Why: Melee clank on ground hitboxes dmg diff <=9.
- Change: In attack update or applyHit, detect mutual ground active attacks with |dmg|<=9, clear both, startAction rebound for both. Add rebound to ACTIONS and pose.
- Done when: Two similar dmg ground attacks clank (rebound); large dmg diff the stronger continues.

### 4. M1-CPU-02 Deeper reaction decisions
- Why: Delayed view exists; use for more prefs.
- Change: Boost tech rate on delayed close threat, edgeguard on delayed offstage.
- Done when: No regressions on recovery checks.

Global: G1, G2. One commit if possible, or per item. Prepend CHANGELOG. Then as reviewer update ROADMAP status to DONE <sha> for verified ones and pull next.

## Backlog
Next: more MOV-02 frames, ATK-02 jab combo (if tests allow), DEF-01 analog shield, HIT-01 crouch cancel, ENG-02 more states.

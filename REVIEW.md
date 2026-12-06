# Stick Melee Review
Reviewed commit: b1050c1   Review time: 2026-12-06T09:00:00-06:00
Health: OK (608/608, index.html restored by guard)
Tests: 608/608
Roadmap: M0 46/49, M1 ~60/128 (partials on ATK-04, MOV-11/02/03/04, CPU-02, HIT-01)

## Previous items
Gauntlet cycles 1-4 advanced partials. CPU purity still SKIPPED. Index restored after placeholder.

## Changes for the next implementation pass (gauntlet cycle 5)
Do carefully, revert on any check failure.

### 1. M1-ATK-02 Jab chain starter
- Why: Melee has jab1-2-3.
- Change: If jab active and attackPressed in frames 4-8, start jab2 (define jab2 in attacks with higher dmg). Clear previous.
- Done when: Three timed A presses do jab/jab2/jab3. If breaks flags, SKIPPED.

### 2. M1-MOV-05 Basic crouch/squat
- Why: Missing entry animation.
- Change: On down edge while grounded, start squat action 3f then crouch. Distinct pose.
- Done when: Squat has 3 frames, crouch pose distinct.

### 3. M1-ATK-09 Safer clank
- Why: Melee clank.
- Change: In hit loop, if both grounded active, |dmg|<=9, overlap, both clear attack and startAction('rebound', {dur:18}).
- Done when: Two jabs clank. Add simple check.

### 4. M1-CPU-02 More weights
- Change: Small boost to edgeguard and tech.
- Done when: No recovery regressions.

Global G1 G2. Then mark DONE partial and pull next.

## Backlog
Next: DEF-01 analog shield, more ENG-02, ATK-12 reverse aerials if safe.

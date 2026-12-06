# Stick Melee Review
Reviewed commit: a4bb44c   Review time: 2026-12-06T09:09:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~62/128 (rebound pose partial)

## Previous items
Cycle 6 assigned. Rebound action and pose added for M1-ATK-09. Jab2 deferred.

## Changes for the next implementation pass (gauntlet cycle 7)
Careful, revert on any failure.

### 1. M1-ATK-09 Wire clank detection
- Change: In attack active phase, if both onGround, both attackFrame in active, |dmg|<=9, hitboxes overlap, both startAction('rebound', {dur:16}).
- Done when: Two similar attacks clank. If breaks, SKIPPED.

### 2. M1-ATK-02 Minimal jab2 attempt
- Change: Add jab2 to attacks. On attackPressed during jab frames 5-8, start jab2 and clear old.
- Done when: If flag invariant fails, SKIPPED with output.

### 3. M1-MOV-05 Squat usage
- Change: Decrement squatT, transition to crouch after 3.
- Done when: Entry works, pose distinct.

### 4. Safe next
- Analog shield starter if green.

Global G1 G2. Mark partial DONE, pull next.

## Backlog
Next: M1-DEF-01, more ENG-02, ATK-12 if safe.

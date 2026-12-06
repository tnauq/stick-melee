# Stick Melee Review
Reviewed commit: e3ff147   Review time: 2026-12-06T09:37:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~66/128 (M1-ATK-02 jab2 chain on main)

## Previous items
Jab2 chain TODO-PASS and on main (e3ff147). Returning to larger gauntlet loop.

## Changes for the next implementation pass (larger gauntlet + clank)
### 1. Minimal clank (M1-ATK-09)
- Before applyHit in hit loop: if both onGround, both active attack, |dmg|<=9, hitboxes overlap, startAction both 'rebound' (dur 16) and skip the hit.
- Done when: clank todo PASS (or SKIPPED if breaks), 608 green.

### 2. Next linear safe M1 items
- M1-MOV-05 squat entry usage if not complete.
- M1-CPU-02 more preference weights if green.
- M1-ATK-07 confirm smash release.
- Any other partials that can be deepened without flag risk.

### 3. Larger batch if green
- Continue linear order from ROADMAP, mark partial DONE, pull next.

Global G1 G2. One or more commits. Prepend CHANGELOG. Then as reviewer update ROADMAP and assign next cycle.

## Backlog
Continue exhausting M1: analog shield, more states, reverse aerials if safe, etc.

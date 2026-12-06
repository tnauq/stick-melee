# Stick Melee Review
Reviewed commit: bc5d829   Review time: 2026-12-06T09:25:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~63/128 (jab2 chain TODO-PASS locally)

## Previous items
Tighter implement plan set. Jab2 window fill is TODO-PASS in working tree (commit pending due to git bus error).

## Changes for the next implementation pass
### 1. Commit the jab2 change (M1-ATK-02)
- The window block is filled. Define jab2 if needed. Commit with CHANGELOG once git is stable.
- Done when: committed and todo remains PASS.

### 2. Minimal clank (M1-ATK-09)
- In hit detection before applyHit, if both grounded active, |dmg|<=9, overlap, both startAction('rebound') and skip hit.
- Done when: clank todo goes to PASS, 608 green.

### 3. Reverse aerial if it stays green
- Facing flip for fair/bair on opposite stick, only if existing bair test passes.

Global G1 G2. Mark DONE on verified items and continue the loop.

## Backlog
Next safe items after jab2 and clank land.

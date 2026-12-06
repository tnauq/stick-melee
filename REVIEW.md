# Stick Melee Review
Reviewed commit: 1ca8068   Review time: 2026-12-06T09:29:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~64/128 (jab2 chain added in 1ca8068)

## Previous items
Jab2 window and isolation comments added in 1ca8068. Repo recovered clean.

## Changes for the next implementation pass
### 1. Verify and refine jab2 (M1-ATK-02)
- Confirm the window fill makes the todo PASS and survives fuzz.
- If needed, refine the definition or window.
- Done when: jab2 todo PASS and 608 green. Mark partial DONE.

### 2. Minimal clank (M1-ATK-09)
- Add mutual grounded active check before applyHit, startAction both to rebound and skip if |dmg|<=9 and overlap.
- Done when: clank todo PASS.

### 3. Reverse aerial if safe

Global G1 G2. Continue the loop on success.

## Backlog
Next after clank.

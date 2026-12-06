# Stick Melee Review
Reviewed commit: 28931c3   Review time: 2026-12-06T10:13:00-06:00
Health: OK (608/608)
Tests: 608/608 + new todos
Roadmap: M0 46/49, M1 ~74/128 (todos added)

## Previous items
Option 3 done: todos for clank and reverse aerial added. Markers for attempts on main.

## Changes for the next implementation pass
### 1. Real mutual clank check (M1-ATK-09, try twice)
- Before applyHit: if both onGround && attackFrame > 0 && |dmg|<=9 && overlap, startAction both to 'rebound' and skip hit.
- Validate against the new todo. If fails, refine once and try again.
- Done when: clank todo PASS, 608 green.

### 2. Real reverse aerial (M1-ATK-12, try twice)
- On fair/bair start, if stick opposite facing, flip facing.
- Validate against the new todo. Refine once if fails.
- Done when: reverse todo PASS, 608 green.

Global G1 G2. Implement against the todos. Mark DONE on success. Continue after.

## Backlog
After these land, continue high-value systems.

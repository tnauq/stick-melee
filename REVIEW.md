# Stick Melee Review
Reviewed commit: 795c52c   Review time: 2026-12-06T10:10:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~74/128

## Previous items
User chose option 3 then 1: add missing tests first, then attack real systems, try twice if fails.

## Changes for the next implementation pass
### 1. Add missing tests (option 3)
- Strengthen or add todo() for mutual clank (M1-ATK-09): both grounded active, |dmg|<=9, overlap -> both rebound, no hit applied.
- Strengthen or add todo() for reverse aerial (M1-ATK-12): opposite stick flips facing on fair/bair.
- Done when: tests present and fail as expected until implement.

### 2. Attack real clank (option 1, try twice)
- Implement the mutual check before applyHit. Validate. If fails, refine once and try again. Mark DONE if todo PASS and 608 green.

### 3. Attack reverse aerial (try twice)
- Implement facing flip on opposite stick. Validate. Refine once if fails. Mark if green.

Global G1 G2. Add tests, then implement. Continue after.

## Backlog
After these, continue high-value.

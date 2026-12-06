# Stick Melee Review
Reviewed commit: f633a29   Review time: 2026-12-06T09:54:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~69/128 (squatT transition on main)

## Previous items
High-value focus. Squat entry transition landed (M1-MOV-05). Reverse aerial reverted. Clank deferred.

## Changes for the next implementation pass (high-value)
### 1. Cleaner mutual clank (M1-ATK-09)
- Exact same-frame grounded overlap check before applyHit. Both startAction('rebound') and skip. Reuse existing rebound.
- Done when: clank todo PASS or SKIPPED with note. Keep 608 green.

### 2. Deeper crouch/crawl (M1-MOV-05)
- After squat, crouch state with distinct pose. Crawl if stick held during crouch.
- Done when: crouch pose works, green.

### 3. Other high-value
- Jab3 chain if jab2 solid. Analog shield if isolated.

Global G1 G2. Attack the systems. Mark DONE on success. Continue to next high-value.

## Backlog
Keep exhausting high-value M1.

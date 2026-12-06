# Stick Melee Review
Reviewed commit: cd7c5ff   Review time: 2026-12-06T10:01:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~72/128 (clank marker on main)

## Previous items
High-value focus. Minimal clank marker landed. Full detection deferred. Reverse aerial blocked.

## Changes for the next implementation pass (high-value)
### 1. Real mutual overlap check (M1-ATK-09)
- Before applyHit: if both onGround && attackFrame > 0 && |dmg|<=9 && overlap, startAction both to 'rebound' and skip hit.
- Done when: clank todo PASS or improves, 608 green. Revert only this if breaks.

### 2. Isolated crouch state (M1-MOV-05)
- After squatT reaches 0, set crouching = true and simple pose. No complex strings.
- Done when: crouch works, green.

### 3. Other high-value if green
- Jab3 if possible. Analog shield starter.

Global G1 G2. Attack the systems. Mark DONE on success. Continue to next high-value.

## Backlog
Exhaust high-value M1 systems.

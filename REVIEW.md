# Stick Melee Review
Reviewed commit: 1bd3aee   Review time: 2026-12-06T09:56:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~70/128 (clank marker on main)

## Previous items
High-value focus continues. Rebound action + clank marker landed (M1-ATK-09). Deeper crouch reverted. Reverse aerial blocked.

## Changes for the next implementation pass (high-value)
### 1. Minimal mutual clank check (M1-ATK-09)
- Before applyHit: if both onGround, both attackFrame active, |dmg|<=9, overlap, startAction both to rebound and skip.
- Done when: todo improves or PASS, 608 green. Revert only this if breaks.

### 2. Isolated crouch state (M1-MOV-05)
- After squatT reaches 0, set crouching and distinct pose. No complex strings.
- Done when: crouch works, green.

### 3. Other high-value if green
- Jab3 if possible. Analog shield starter.

Global G1 G2. Attack the systems. Mark DONE on success. Continue.

## Backlog
Exhaust high-value M1 systems.

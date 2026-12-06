# Stick Melee Review
Reviewed commit: fac1357   Review time: 2026-12-06T09:58:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~71/128 (rebound + squatT confirmed)

## Previous items
High-value focus. Rebound confirmed + squatT field on main. Full clank and reverse aerial deferred.

## Changes for the next implementation pass (high-value)
### 1. Minimal mutual overlap check (M1-ATK-09)
- Before applyHit: if both onGround && attackFrame > 0 && |dmg|<=9 && overlap, startAction both 'rebound' and skip.
- Done when: todo improves, 608 green. Revert only this if breaks.

### 2. Isolated crouch logic (M1-MOV-05)
- After squatT reaches 0, set crouching = true and simple pose. No complex strings.
- Done when: crouch state works, green.

### 3. Other high-value if green
- Jab3 chain starter. Analog shield if isolated.

Global G1 G2. Attack the systems. Mark DONE on success. Continue to next high-value.

## Backlog
Exhaust high-value M1 systems.

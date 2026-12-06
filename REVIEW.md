# Stick Melee Review
Reviewed commit: fac1357   Review time: 2026-12-06T10:00:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~71/128 (rebound + squatT on main)

## Previous items
High-value focus continues. Rebound and squatT confirmed on main. Full clank and reverse aerial deferred.

## Changes for the next implementation pass (high-value)
### 1. Minimal mutual overlap check (M1-ATK-09)
- Before applyHit in the hit loop: if both onGround && attackFrame > 0 && |dmg diff| <=9 && hitTest overlap, startAction both to 'rebound' and skip the hit.
- Done when: clank todo improves or PASS, 608 green. Revert only this part if it breaks.

### 2. Isolated crouch logic (M1-MOV-05)
- After squatT reaches 0, set crouching = true and a simple pose flag. No complex string changes.
- Done when: crouch state works, green.

### 3. Other high-value if green
- Jab3 chain if jab2 solid. Analog shield starter if isolated.

Global G1 G2. Attack the systems. Mark DONE on success. Continue to next high-value.

## Backlog
Keep exhausting high-value M1 systems.

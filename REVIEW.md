# Stick Melee Review
Reviewed commit: 654e1d6   Review time: 2026-12-06T10:08:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~74/128 (rebound confirmed on main)

## Previous items
High-value focus. Rebound action confirmed on main. Crouch transition on main. Full clank deferred. Reverse aerial blocked.

## Changes for the next implementation pass (high-value)
### 1. Real mutual overlap check (M1-ATK-09)
- Before applyHit: if both onGround && attackFrame > 0 && |dmg|<=9 && overlap, startAction both to 'rebound' and skip hit.
- Done when: clank todo PASS or improves, 608 green. Revert only this if breaks.

### 2. Deeper crouch/crawl refinements (M1-MOV-05)
- Crawl on stick during crouch. Simple pose and velocity.
- Done when: crawl works, green.

### 3. Other high-value if green
- Jab3 if possible. Analog shield starter.

Global G1 G2. Attack the systems. Mark DONE on success. Continue to next high-value.

## Backlog
Exhaust high-value M1 systems.

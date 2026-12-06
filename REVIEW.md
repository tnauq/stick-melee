# Stick Melee Review
Reviewed commit: c0c68e5   Review time: 2026-12-06T10:04:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~73/128 (crouch transition on main)

## Previous items
High-value focus. Rebound + crouch transition landed. Full clank deferred. Reverse aerial blocked.

## Changes for the next implementation pass (high-value)
### 1. Real mutual overlap check (M1-ATK-09)
- Before applyHit: if both onGround && attackFrame > 0 && |dmg|<=9 && overlap, startAction both to 'rebound' and skip hit.
- Done when: clank todo PASS or improves, 608 green. Revert only this if breaks.

### 2. Deeper crouch/crawl (M1-MOV-05)
- After entry, crouch state with crawl on stick. Simple pose.
- Done when: crawl works, green.

### 3. Other high-value if green
- Jab3 if possible. Analog shield starter.

Global G1 G2. Attack the systems. Mark DONE on success. Continue to next high-value.

## Backlog
Exhaust high-value M1 systems.

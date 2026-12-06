# Stick Melee Review
Reviewed commit: 3445cf5   Review time: 2026-12-06T10:26:00-06:00
Health: OK (608/608)
Tests: 608/608 + new todos
Roadmap: M0 46/49, M1 ~74/128 (clank note refined on main)

## Previous items
Melee clank note refined. Full detection deferred. Reverse aerial deferred. If stuck, defer to Melee.

## Changes for the next implementation pass
### 1. Further refined real mutual clank (M1-ATK-09)
- Before applyHit: if both onGround && attackFrame > 0 && |dmg|<=9 && overlap, startAction both to 'rebound' and skip hit.
- If stuck on fuzz, defer to Melee and move on.
- Done when: clank todo PASS or deferred, 608 green.

### 2. Jumpsquat-window reverse aerial (M1-ATK-12)
- Flip facing only during jumpsquat on opposite stick before aerial.
- If stuck, defer to Melee.
- Done when: reverse todo improves, bair test green.

Global G1 G2. Refine clank first. Mark DONE or deferred. Continue.

## Backlog
Continue high-value with Melee deference.

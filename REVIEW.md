# Stick Melee Review
Reviewed commit: 83c0582   Review time: 2026-12-06T10:23:00-06:00
Health: OK (608/608)
Tests: 608/608 + new todos
Roadmap: M0 46/49, M1 ~74/128 (reverse aerial deferred to Melee)

## Previous items
Reverse aerial deferred to Melee after pre-commit flip still broke bair test. If stuck, defer to Melee.

## Changes for the next implementation pass
### 1. Real mutual clank (M1-ATK-09, try twice, defer to Melee)
- Before applyHit: if both onGround && attackFrame > 0 && |dmg|<=9 && overlap, startAction both to 'rebound' and skip hit.
- If stuck on fuzz, defer to Melee (note the exact rule and move on).
- Done when: clank todo PASS or deferred with note, 608 green.

### 2. Jumpsquat-window reverse aerial if green (optional)
- Flip facing only during jumpsquat on opposite stick before aerial.
- Done when: reverse todo improves, bair test green.

Global G1 G2. Attack clank first. Mark DONE or deferred. Continue.

## Backlog
Continue high-value with Melee deference.

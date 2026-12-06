# Stick Melee Review
Reviewed commit: 01f1694   Review time: 2026-12-06T10:19:00-06:00
Health: OK (608/608)
Tests: 608/608 + new todos
Roadmap: M0 46/49, M1 ~74/128

## Previous items
User confirmed Melee-accurate reverse aerial: flip facing before attack commits (on opposite stick input for fair/bair, or in jumpsquat). Not inside the attack. If stuck, defer to Melee.

## Changes for the next implementation pass
### 1. Melee-accurate reverse aerial (M1-ATK-12)
- On input selecting fair/bair with opposite stick (or during jumpsquat), flip facing before startAttack. Do not flip inside the attack.
- Done when: reverse todo PASS, existing "bair does not turn you around" test still green, 608 green.

### 2. Real mutual clank (M1-ATK-09, try twice)
- Before applyHit: mutual grounded overlap with |dmg|<=9 starts rebound and skips hit. Defer to Melee if stuck.
- Done when: clank todo PASS, 608 green.

Global G1 G2. Implement pre-commit flip first. Mark DONE on success. Continue.

## Backlog
After these, continue high-value with Melee deference.

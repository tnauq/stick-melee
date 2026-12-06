# Stick Melee Review
Reviewed commit: 313540f   Review time: 2026-12-06T09:22:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~62/128

## Previous items
Unstick plan set. New todos for jab2/clank/reverse are planned. Implement attempts reverted due to flag and iasa errors.

## Changes for the next implementation pass (tighter implement)
### 1. Tighter jab2 (M1-ATK-02)
- In the input handler for attack press, if attackType === 'jab' && attackFrame >=5 && <=9 && attackPressed, set attackType = 'jab2'; attackFrame = 1; hitThisMove = false.
- Define jab2 in attacks if missing (startup 2, active 2, dmg 3).
- Avoid any iasa or early-return changes.
- Done when: the new todo goes to PASS and existing 608 green.

### 2. Minimal clank (M1-ATK-09)
- In hit detection, before applyHit, if both grounded, both have active attack, |dmg|<=9 and overlap, startAction both to 'rebound' and skip hit.
- Done when: the clank todo goes to PASS.

### 3. Reverse aerial if safe
- Facing flip only if it does not break the existing bair-away test.

Global G1 G2. Mark DONE on success and continue.

## Backlog
Next after successful jab2/clank.

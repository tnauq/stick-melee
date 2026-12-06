# Stick Melee Review
Reviewed commit: ab662c2   Review time: 2026-12-06T09:47:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~68/128

## Previous items
User wants to attack high-value items and get them done. Forget cycle time. Focus on systems that move milestones.

## Changes for the next implementation pass (high-value)
### 1. M1-ATK-09 Clank detection
- Full mutual grounded active hitbox overlap with |dmg|<=9: both startAction('rebound') and skip hit.
- Done when: clank todo PASS. Revert if breaks 608.

### 2. M1-ATK-12 Reverse aerial
- On fair/bair, if stick opposite facing, flip facing before attack.
- Done when: reverse todo PASS. Revert if breaks bair-away test.

### 3. M1-MOV-05 Full squat/crouch entry
- Use squatT for 3-frame squat animation then crouch. Distinct poses.
- Done when: entry works, green.

### 4. Other high-value if green
- Deeper jab3 if jab2 is solid. Analog shield starter.

Global G1 G2. Implement, revert on failure, mark DONE on success. Then continue to next high-value.

## Backlog
Exhaust high-value M1 systems.

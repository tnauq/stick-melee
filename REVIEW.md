# Stick Melee Review
Reviewed commit: ae5ee58   Review time: 2026-12-06T09:14:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~62/128

## Previous items
Gauntlet slowed on flag invariants. User selected options 2+4 to unstuck.

## Changes for the next implementation pass (unstick: isolation + tests)
### 1. Isolation pass on attack/hit path
- Strengthen hitThisMove early-outs.
- Ensure attackType is cleared when attackFrame reaches end.
- Add clearer single-hit enforcement comments.
- Done when: 608/608 still green, no new NaNs.

### 2. Add todo() tests (as reviewer)
- M1-ATK-02: A during jab frames 5-9 starts jab2.
- M1-ATK-09: two grounded jabs clank into rebound.
- M1-ATK-12: opposite stick on fair flips facing.

### 3. Implement against the new todos
- Jab2 window and start.
- Mutual clank detection into rebound.
- Reverse aerial facing flip.

Global G1 G2. Then mark DONE where verified and continue loop.

## Backlog
Next safe items after this unstick pass.

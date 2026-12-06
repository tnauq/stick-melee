# Stick Melee Review
Reviewed commit: c7bdb9a   Review time: 2026-12-06T09:44:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~67/128 (squatT field added)

## Previous items
User wants longer cycles to maximize time between Gos. Batch multiple safe items per pass.

## Changes for the next implementation pass (longer batch)
Do 3-4 safe independent changes in one go, validate green once, push together.

### 1. SquatT usage for entry (M1-MOV-05)
- On downEdge while grounded and idle, set squatT=3. Decrement each frame. After 0, set crouching if down held. Distinct pose.
- Done when: 3-frame squat entry works, green.

### 2. Additional CPU preference weights (M1-CPU-02)
- Small boosts to edgeguard and tech rates (*1.05). Keep recovery green.
- Done when: no regressions.

### 3. Movement residual polish
- Slight increase to runbrake residual or pivot residual if green.
- Done when: 608 green.

### 4. HUD or input note if safe
- Small training display improvement if it fits.

Global G1 G2. One commit for the batch. Prepend CHANGELOG. Then as reviewer mark all partial DONE and assign a larger next batch.

## Backlog
Continue with bigger batches of safe items. Clank and reverse aerial still deferred.

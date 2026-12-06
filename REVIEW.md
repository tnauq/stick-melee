# Stick Melee Review
Reviewed commit: b70a3d7   Review time: 2026-12-06T10:30:00-06:00
Health: OK (608/608)
Tests: 608/608 + new todos
Roadmap: M0 46/49, M1 ~74/128

## Previous items
User notes we are stuck on repeating clank/reverse notes. Need reliable forward progress.

## Changes for the next implementation pass (reliable plod)
Switch away from the blocked clank and reverse aerial for now.

### 1. Other high-value M1 that can land green
- Deeper CPU preference or reaction systems (M1-CPU-02 expansions).
- Movement residual or state polish that stays green (e.g. crouch crawl velocity).
- HUD or training display improvements.
- Analog shield starter if isolated.

### 2. Isolation strategy for blocked items
- For clank: add a more specific todo that the suite can protect, then implement only the skip-hit path.
- For reverse aerial: implement only the jumpsquat facing flip with a dedicated test.

Global G1 G2. Land at least one real green change per pass. Avoid pure notes. Mark DONE on success. Continue with reliable items.

## Backlog
Plod forward on items that stay green. Return to clank/reverse when isolation is stronger.

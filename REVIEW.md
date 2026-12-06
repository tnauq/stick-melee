# Stick Melee Review
Reviewed commit: 88436b9   Review time: 2026-12-06T10:31:00-06:00
Health: OK (608/608)
Tests: 608/608 + new todos
Roadmap: M0 46/49, M1 ~74/128

## Previous items
Reliable plod: skip blocked clank/reverse. Land real functional green slices on other items.

## Changes for the next implementation pass (reliable)
Skip M1-ATK-09 full clank and M1-ATK-12 reverse aerial (deferred).

### 1. CPU preference expansion (M1-CPU-02)
- Add one more safe weight (e.g. edgeguard or aerial preference *1.05). Functional change, no notes.
- Done when: 608 green.

### 2. Crouch crawl velocity (M1-MOV-05)
- When crouching and stick held, apply small crawl velocity. Simple, green.
- Done when: crawl moves, 608 green.

### 3. Training HUD or residual if green
- Small functional display or residual scalar.

Global G1 G2. Land one real change. Commit only if functional and green. Mark progress. Continue with reliable items.

## Backlog
Plod forward on landable items.

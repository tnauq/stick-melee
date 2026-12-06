# Stick Melee Review
Reviewed commit: 29f675c   Review time: 2026-12-06T09:41:00-06:00
Health: OK (608/608, restored by guard)
Tests: 608/608
Roadmap: M0 46/49, M1 ~66/128 (M1-ATK-02 jab2 on main, guard restored index)

## Previous items
Larger gauntlet resumed. Clank comment at ffc8334 failed check.sh and was restored. Jab2 remains on main.

## Changes for the next implementation pass (safe linear)
### 1. Safe CPU preference weight (M1-CPU-02)
- Small boost to tech or edgeguard rate in cpuThink (e.g. *1.05). Keep recovery checks green.
- Done when: 608 green, no recovery regressions.

### 2. SquatT decrement if missing (M1-MOV-05)
- In movement, if squatT > 0, decrement and transition to crouch after 0 if down held.
- Done when: entry works, green.

### 3. Confirm other partials
- Smash release, pivot residual, etc.

Global G1 G2. Small changes only. Mark partial DONE and assign next cycle.

## Backlog
Continue linear M1 exhaustion. Clank and reverse aerial deferred until safer insertion.

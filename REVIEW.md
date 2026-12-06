# Stick Melee Review
Reviewed commit: ace5de2   Review time: 2026-12-06T09:04:00-06:00
Health: OK (608/608)
Tests: 608/608
Roadmap: M0 46/49, M1 ~61/128 (added squatT partial)

## Previous items
Cycle 5 assigned. squatT field added for M1-MOV-05. Jab and clank deferred to keep green.

## Changes for the next implementation pass (gauntlet cycle 6)
Minimal and revert on failure.

### 1. M1-ATK-02 Minimal jab2
- Change: In attacks add jab2: {startup:2, active:2, recovery:5, dmg:6, ...}. In attack press, if type==='jab' && frame 4-7 && attackPressed, startAttack jab2.
- Done when: If breaks attackType without frame or fuzz, SKIPPED with note.

### 2. M1-ATK-09 Rebound pose starter
- Change: Add rebound to ACTIONS {dur:20}. In actionPose add case 'rebound': lean back pose.
- Done when: Pose distinct. Clank logic later.

### 3. M1-MOV-05 Squat entry
- Change: On downEdge, set squatT=3, decrement, then crouch. Distinct pose.
- Done when: 3 frame entry.

### 4. Safe polish
- Small pivot or runbrake residual if green.

Global G1 G2. Mark partial and continue.

## Backlog
Next: analog shield, more states, reverse aerials.

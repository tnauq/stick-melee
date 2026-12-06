# Stick Melee Review
Reviewed commit: 1cdd88e   Review time: 2026-12-06T10:43:00-06:00
Health: OK (608/608)
Tests: 608/608 + new todos
Roadmap: M0 46/49, M1 ~55/128 (approx)

## Previous items
Full mutual clank and reverse aerial are BLOCKED. Focus on completable items to move the DONE count.

## Blocked
- M1-ATK-09 full mutual clank: BLOCKED (fuzz)
- M1-ATK-12 reverse aerial: BLOCKED (bair test)

## Changes for the next implementation pass (move the count)
### 1. CPU preferences (M1-CPU-02)
- Edgeguard *1.05, aerial *1.05, shield *1.03. Functional weights.
- Done when: 608 green, mark partial DONE on M1-CPU-02.

### 2. Crouch crawl velocity (M1-MOV-05)
- Small vx when crouching + stick held. Functional.
- Done when: crawl works, green, mark partial DONE.

### 3. Training HUD input display (M1-HUD-04)
- Small functional improvement to training display.
- Done when: green, mark progress.

### 4. Safe residual or movement polish
- One residual scalar that stays green.

Validate once. Update ROADMAP status lines for completed items. Land 3–4 if possible. Continue to increase the count.

## Backlog
Blocked items deferred. Prioritize low-completion sections.

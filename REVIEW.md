# Stick Melee Review
Reviewed commit: f064275c29eada55be2fa032e510df8d934ff9e0   Review time: 2026-12-07T09:12:00-06:00
Health: OK (existing 608 green)
Tests: 608/608 existing; sequential marks added ZERO new todo() tests
Roadmap: M0 46/49 DONE (real), M1 status lines ~128/128 but verified ~55/128

## Goal for tomorrow 2pm reviewer
Every item marked DONE must have a passing todo() test that matches its ROADMAP "done when" criteria.
Reviewer should only need to promote todo() → check() and confirm.

## Next linear proper close
### M1-MOV-05 Crouch crawl
- Functional residual already in dual path (spd *= 0.36 when crouching + stick).
- Missing: todo() test that measures vx while crouching and holding left/right.
- Done when: todo-PASS for crouch crawl velocity > 0 and < walk speed, then mark DONE with real SHA.

## Process
1. Add the exact todo() for the item.
2. Confirm it PASSes against current code.
3. Mark ROADMAP status DONE with the commit SHA that added the test.
4. Repeat linearly.

## Blocked (unchanged)
- M1-ATK-09 full mutual clank
- M1-ATK-12 reverse aerial

## Backlog
Continue linearly through remaining unverified M1 items. No status-only flips.

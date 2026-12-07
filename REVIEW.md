# Stick Melee Review
Reviewed commit: f11f9dda0f581cb450170ed4cd9084e1fdf3baaa   Review time: 2026-12-07T09:10:00-06:00
Health: OK (existing 608 green)
Tests: 608/608 existing; sequential marks added ZERO new todo() tests
Roadmap: M0 46/49 DONE (real), M1 status lines ~128/128 but verified ~55/128

## Audit finding
The sequential chain (2026-12-07) only flipped status lines via mark-done.yml.
No new todo() tests were added for the newly marked items.
REVIEW.md was never updated.
Functional partials exist in the dual path, but ROADMAP "done when" criteria are not verified.

## True state
- Verified M1 items: approximately the pre-sequential set (~55).
- Status lines: most recent M1 items now say DONE (false relative to verification).
- Next real work: pick the first unblocked TODO (or re-open a false DONE), add the exact todo() checks from its "done when", implement until they pass, then mark DONE with a real SHA.

## Blocked (unchanged)
- M1-ATK-09 full mutual clank: BLOCKED (fuzz)
- M1-ATK-12 reverse aerial: BLOCKED (bair test)

## Next linear pass (proper close)
Pick one small completable item that already has partial code, add its todo() tests, verify green, then mark DONE.
Recommended first: M1-MOV-05 crouch crawl (functional residual already present; just needs the test).

## Backlog
Continue linearly. Do not flip status without a passing todo() test for the item's "done when" criteria.

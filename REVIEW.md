# Stick Melee Review
Reviewed commit: 5f740664dd28b4f1a4fc7c256b1977844b832cfb   Review time: 2026-12-07T09:16:00-06:00
Health: OK (existing 608 green)
Roadmap: M0 46/49 DONE (real), M1 verified ~55/128 (status lines inflated)

## Goal for tomorrow 2pm reviewer
16 items below will have passing todo() tests so reviewer only promotes and accepts.

## Batch 1 (add-todos.yml)
1. M1-MOV-05 crouch crawl velocity
2. M1-MOV-02 runbrake residual skid
3. M1-HUD-04 training flags
4. M1-CPU-02 reactFrames
5. M1-MOV-09 moonwalk facing kept
6. M1-DEF-04 OoS options present
7. M1-EDGE-01 ledge hang exists
8. M1-GRAB-01 basic grab action

## Batch 2 (add-todos-2.yml)
9. M1-MOV-01 initial dash frames
10. M1-MOV-03 walk by tilt
11. M1-MOV-04 tilt turn pivot
12. M1-MOV-07 platform drop
13. M1-MOV-11 jump out of runbrake
14. M1-ATK-02 jab chain window
15. M1-ATK-03 dash attack
16. M1-ATK-04 autocancel fields

Both workflows are on main. Trigger from Actions tab (API dispatch still lagging on new workflows).

## Process
Run both workflows → confirm all 16 TODO-PASS → mark those items DONE with verifying SHAs.

## Blocked
- M1-ATK-09 full mutual clank
- M1-ATK-12 reverse aerial

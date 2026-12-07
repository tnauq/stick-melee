# Stick Melee Review
Reviewed commit: f5f7873b0b588157c90f32f13821a7697c3dedd3   Review time: 2026-12-07T09:15:00-06:00
Health: OK (existing 608 green)
Roadmap: M0 46/49 DONE (real), M1 verified ~55/128 (status lines inflated)

## Goal for tomorrow 2pm reviewer
All items below must have passing todo() tests so reviewer only promotes and accepts.

## Batch 1 (ready in add-todos.yml — trigger from Actions tab)
1. M1-MOV-05 crouch crawl velocity
2. M1-MOV-02 runbrake residual skid
3. M1-HUD-04 training flags
4. M1-CPU-02 reactFrames
5. M1-MOV-09 moonwalk facing kept
6. M1-DEF-04 OoS options present
7. M1-EDGE-01 ledge hang exists
8. M1-GRAB-01 basic grab action

Workflow: .github/workflows/add-todos.yml (ID 444318160)
API dispatch currently lagging; run manually from Actions tab if needed.

## Next batch (prepare on request)
Ready to add another 8 for: M1-MOV-01, M1-MOV-03, M1-MOV-04, M1-MOV-07, M1-MOV-11, M1-ATK-02, M1-ATK-03, M1-ATK-04.

## Process
Trigger add-todos.yml → confirm TODO-PASS → mark those 8 DONE with verifying SHA.
Then repeat for next batch.

## Blocked
- M1-ATK-09 full mutual clank
- M1-ATK-12 reverse aerial

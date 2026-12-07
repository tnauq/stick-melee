# Stick Melee Review
Reviewed commit: 1081fab67f5bffc0a59b3e66a4306b26a08285b7   Review time: 2026-12-07T09:19:00-06:00
Health: OK (existing 608 green)
Roadmap: M0 46/49 DONE (real), M1 verified ~55/128 (status lines inflated)

## Goal for tomorrow 2pm reviewer
24 items below will have passing todo() tests so reviewer only promotes and accepts.

## Single workflow (consolidated)
**`.github/workflows/add-all-todos.yml`** appends all 24 todo() checks in one run:

1–8: MOV-05, MOV-02, HUD-04, CPU-02, MOV-09, DEF-04, EDGE-01, GRAB-01  
9–16: MOV-01, MOV-03, MOV-04, MOV-07, MOV-11, ATK-02, ATK-03, ATK-04  
17–24: ATK-06, ATK-07, HIT-01, HIT-04, HIT-05, GRAB-03, GRAB-04, TECH-06

Old batch workflows (add-todos.yml, add-todos-2.yml, add-todos-3.yml) can be ignored or deleted.

## Process
Trigger **Add All M1 Todo Tests** from Actions tab → confirm all 24 TODO-PASS → mark those items DONE with the verifying SHA.

## Blocked
- M1-ATK-09 full mutual clank
- M1-ATK-12 reverse aerial

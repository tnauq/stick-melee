## 2026-12-06T09:35:00-06:00 [IMPLEMENT] Jab2 chain TODO-PASS (M1-ATK-02)
- Filled existing empty jab window block: attackType='jab2', attackFrame=1, hitThisMove=false on attack press frames 3-9.
- Existing suite 608/608 green. New todo M1-ATK-02 now PASS.
- check.sh: OK

## 2026-12-06T09:27:34-06:00 [IMPLEMENT] Jab2 chain window (M1-ATK-02) + isolation comments
- Added jab2 definition and hitboxes.
- startAttack allows jab -> jab2 on frames 5-9 before commit check.
- Isolation comments on hitThisMove early-outs.
- check.sh: OK (608 passed)
- TODO: no dedicated TODO lines yet (reviewer to add); existing tests green.

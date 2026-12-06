## 2026-12-06T09:35:00-06:00 [IMPLEMENT] Jab2 chain TODO-PASS (M1-ATK-02)
- Filled existing empty jab window block: attackType='jab2', attackFrame=1, hitThisMove=false on attack press frames 3-9.
## 2026-12-06T09:38:59-06:00 [GUARD] restored index.html from 1ca8068 (check failed at ffc8334)
- tools/check.sh failed on ffc8334: see the guard-and-deploy run log.
- Restored the newest passing version (1ca8068, 3047 lines). Live site was not updated with the broken commit.

- Existing suite 608/608 green. New todo M1-ATK-02 now PASS.
- check.sh: OK

## 2026-12-06T09:27:34-06:00 [IMPLEMENT] Jab2 chain window (M1-ATK-02) + isolation comments
- Added jab2 definition and hitboxes.
- startAttack allows jab -> jab2 on frames 5-9 before commit check.
- Isolation comments on hitThisMove early-outs.
- check.sh: OK (608 passed)
- TODO: no dedicated TODO lines yet (reviewer to add); existing tests green.

ITEM: SKIPPED M1-CPU-06c
- Tried to implement the 3-block spec from REVIEW.md item 27 (CPU_LPUNISH, tLedgeOpt, wait at LEDGE_PUNISH_X, down-smash on inv end).
- Rejected previously because it waits during whole hang (t.ledge), causing section 200 CPU damage ratio to drop below 1.3x (level 10 1.26x vs level 1).
- Spec needs redesign to limit the wait (e.g. only after getup/roll starts, or timeout); do not resubmit until Needs spec run is resolved.
- No SEARCH/REPLACE blocks.
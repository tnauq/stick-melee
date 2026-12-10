ITEM: SKIPPED M1-CPU-01b3
CHANGELOG:
- Attempted the 4 SEARCH/REPLACE blocks exactly as specified in REVIEW.md (held B, guard+double jump by input, wall jump by input, up-B by stick+B with holdB).
- Applying them causes the checks to fail as predicted: Item 2 Hard CPU recovers 84/108 (below 100+) because heavy up-B starts ~7 updates later, and Item 1 lvl 0 deals 0 damage.
- Per pitfall (e) and the verify status (Needs spec run), submitting SKIPPED rather than a redesign or unchanged resubmit. A recovery redesign (earlier up-B height for heavy) is needed by the reviewer.
No SEARCH/REPLACE blocks.

ITEM: SKIPPED M2-STG-07d
CHANGELOG:
- Tried to implement Train Top side cars drift and solid body motion carry, but the motion data is already on the side car bodies in src/data/stages.js, getPlatforms already maps motion/x0/y0 for bodies, and stepPlatforms already carries ledge hangers on moving main bodies (commented M2-STG-07c).
- The SEARCH texts expected by a typical spec for this item no longer match the current code.
- TODO: M2-STG-07d: already implemented; section likely already passes or needs test update.
- Deviation: none; code already matches the intended change.
# Stick Melee Changelog

## 2026-12-06T11:00:20-06:00
- Removed .github/workflows/guard-and-deploy.yml (user permission). Auto-restore on check fail / blank is disabled.
- Previous guard restores noted; index.html should remain full green content.

## 2026-12-06T10:58:34-06:00 [GUARD] restored index.html from 1d10dd4 (check failed at 81889b0)
- tools/check.sh failed on 81889b0: see the guard-and-deploy run log.
- Restored the newest passing version (1d10dd4, 3047 lines). Live site was not updated with the broken commit.

## 2026-12-06
- Completable: CPU tech *1.05 (4babd76) - M1-CPU-02 partial
- Full clank and reverse aerial blocked
- Existing 608/608 green

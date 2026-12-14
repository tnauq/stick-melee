# Melee + Stick Arena Reference Bible

**Master Synthesis** for a 2D side-view platform fighter combining Super Smash Bros. Melee competitive physics/mechanics with Stick Arena (XGen Studios) minimalist Flash-era stick-figure aesthetic.

**Folder:** `docs/research/melee-stick-arena/`  
**Status:** Complete research tracks batched in a single commit.

## Cross-Track Decisions & Recommendations

| Area | Melee Source of Truth | Stick Arena Visual Constraint | Recommended Compromise | Rationale |
|------|-----------------------|-------------------------------|------------------------|-----------|
| Physics | Fixed 60 FPS timestep, character-specific gravity/traction/jumpsquat | N/A (visual only) | Per-fighter tables from SmashWiki/libmelee | Distinct feel |
| Hitlag | floor(dmg/3+3) capped 14 | Impact freeze + blood | 1f freeze + particle on connect | Matches both |
| Blast zones | Exact libmelee numbers per stage | Sparse high-contrast maps | Use exact BF/FD/etc. numbers | Stage fidelity |
| Animation | Pose-driven ECB | 0-inbetween smears, anticipation | 1-frame smear + impact freeze | Stick readability |
| Movement | Traction-based wavedash | Spinner + color identity | Scale wavedash by traction | Authentic lengths |

## File Manifest

| File | Role | Notes |
|------|------|-------|
| `01-melee-physics-frame-data.md` | Track | Knockback formula, hitlag, full jumpsquat table, traction |
| `02-stick-arena-visual-identity.md` | Track | DNA rules, smear/anticipation table, line weight |
| `03-genre-benchmarks-edge-cases.md` | Track | RoA/Slap City/Stick Fight/Nidhogg audits |
| `04-references-tools-pipelines.md` | Track | I KneeData, libmelee, OpenBone/Bone-2D |
| `05-expanded-references.md` | Appendix | Full expanded tables, Kadano, precise formulas |
| `06-deeper-attributes.md` | Appendix | Per-character gravity/fall/traction dumps |
| `07-varied-keyword-sources.md` / `07-additional-sources.md` | Appendix | Keyword-varied sources |
| `08-deeper-wider-sources.md` / `08-keyword-varied-sources.md` | Appendix | Blast zones, ECB, wavedash ranks, RoA2 |
| `09-deeper-wider.md` | Appendix | Further ECB, traction, animation techniques |

All concrete numbers, formulas, and visual rules. Dual path remains for harness; pure modules separate.

---
*Updated 2026-12-14. Full local batch restored.*

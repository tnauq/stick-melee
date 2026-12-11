PROPOSAL: M1-TECH-06
Lane: Harper | After: none
Why: section for tech: crouch-cancel and ASDI down already exist (M1-HIT-01 note). Amsah tech (DI down + ASDI down + tech to survive low-angle KB by colliding with ground) is missing or incomplete. Today low-angle launches (e.g. dsmash) may not allow the ground collision + tech path consistently.
Change: in the ground collision / tech check (likely in simStep or onLand / hitstun handling), when hitstun and shield pressed in TECH_WINDOW, and stick Y < -0.5 and ASDI down applied, allow tech even if trajectory is low angle (<45 deg). Use existing tech / techroll actions. Estimate: Melee 20-frame window, tech lockout 40 frames after hitlag.
Data: SmashWiki "Amsah tech" / Tech page: DI down-away + C-stick down (ASDI) + L/R in 20f window to tech low-angle (<45) launches. estimate for exact collision threshold (derived from current ground hit logic).
Pitfall: do not break existing wall tech or normal tech; do not tech aerials that miss the ground; keep the 40-frame lockout if present.
Done when: a test with dsmash or low-angle hit at 100% + DI down + ASDI down + shield in window results in tech action instead of tumble off stage; normal high-angle hits still launch; existing tech tests pass.
Edit sites: likely simStep hitstun ground check or onLand; no overlap with current REVIEW items (clank, light shield, smash charge, throws, CPU DI).
<<<<<<< ANCHOR view/index-09.txt
  if (p.hitstun > 0) p.hitstun--;
  if (p.shieldStun > 0) p.shieldStun--;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
    case 'tech': case 'techroll': {
      // Handled in roll/techroll case above, but tech specifically uses invulnerability
      break;
    }
>>>>>>> ANCHOR

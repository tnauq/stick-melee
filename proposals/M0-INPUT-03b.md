PROPOSAL: M0-INPUT-03b
Lane: Harper | After: M0-INPUT-03a
Why: Owner decision 36: wherever controls can express Melee, A and B start on the press update. Part a covers ground A. Part b covers aerials and specials for keyboard/pad: start immediately on press (no HEAVY_HOLD wait). Heavy aerials/specials remain touch-only (tap=light / hold=heavy).
Change: In controlPlayer pending path, for non-touch (keyboard/pad) aerial A or any special: if not already charging, start the move immediately on the press frame (atkRoute with heavy=false for light; for smash/special heavy only if flick/C or held past threshold on touch). Bypass the T >= HEAVY_HOLD wait for !isTouch. Air already fires immediately when T >= HEAVY_HOLD; make it fire on T=1 for keyboard/pad. Touch path unchanged.
Data: HEAVY_HOLD=8. Melee: aerials and specials start on press frame (estimate: SmashWiki "Aerial attacks" and "Special moves" pages; no exact press-to-active latency sheet found; derived from standard Melee where button press starts the move that frame). List tests using heavy aerials/specials (holdFrames, groundA or air equivalents) for re-baseline.
Pitfall: Changing touch heavy behavior; missing charge on held smash specials; tests assuming delay for aerials.
Done when: Keyboard/pad aerial A or special starts the light/selected move on the press update (visible change by update 1). Heavy versions only on touch hold. Existing frame data for non-heavy moves unchanged. Latency-check update 1 for those paths.
Edit sites: controlPlayer pending/light-vs-heavy (view/index-06.txt). No overlap with open items.
<<<<<<< ANCHOR view/index-06.txt
//  - in the air it fires immediately (with the twinkle).
if (p.pending) {
  const P = p.pending;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-06.txt
    if (!held) {
      const [type, heavy] = atkRoute(p, inp, P.kind, false);
      p.pending = null; startAttack(p, type, heavy);
    } else if (P.t >= HEAVY_HOLD) {
>>>>>>> ANCHOR

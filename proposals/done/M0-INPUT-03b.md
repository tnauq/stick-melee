PROPOSAL: M0-INPUT-03b
Lane: Harper | After: M0-INPUT-03a
Why: Owner decision 36 part b: keyboard / pad aerials and specials start on the press update. Currently all attacks/specials go through the pending HEAVY_HOLD wait (or release). Heavy aerials and heavy specials stay touch-only.
Change: In controlPlayer, on the attack/special press for keyboard/pad (!isTouch && !padConnected or equivalent non-touch detection): if not on ground or kind==='B', immediately start the light version (or smash if flick/C for ground, but ground is 03a) via startAttack with no pending wait. For touch, keep the existing pending path so hold still makes heavy. Aerials and specials on keyboard/pad never wait for HEAVY_HOLD; they fire light on the press frame. Touch aerials/specials still use tap=light / hold=heavy.
Data: HEAVY_HOLD=8 (view/index-02.txt). Melee: aerials and specials start on the press frame for non-charged moves (estimate: SmashWiki character pages and general input model; no single NTSC sheet for all; derived from standard Melee where only smashes charge, aerials are immediate). Heavy aerials/specials are a Stick Melee addition for touch (GDD deviation). List tests that use heavy aerials or specials (grep heavyOf, uspecial heavy, etc.) for re-baseline.
Pitfall: Accidentally applying to touch; forgetting that C-stick already bypasses for aerials; breaking B-reverse timing (P.t window).
Done when: Keyboard/pad aerial or special press starts the light move on the same update (visible change by update 1). Touch still requires hold for heavy aerial/special. Existing light frame data unchanged. Latency-check shows update 1 for keyboard/pad aerial/special paths.
Edit sites: controlPlayer attack-press block that sets p.pending (view/index-06.txt) and the if (p.pending) light-vs-heavy. No overlap with open REVIEW items.
<<<<<<< ANCHOR view/index-06.txt
  // Attack / special press: start deciding light vs heavy. Cancels jumpsquat (up-tilt/up-smash/up-B
  // out of tap-jump) and refunds an air jump done in the last DJ_CANCEL frames (tap-jump up-air).
  if ((inp.attackPressed || inp.specialPressed) && !attacking && !p.pending && !p.shielding && (p.pivotT || 0) >= 0 && (p.jumpsquat === 0 || inp.up)) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-06.txt
  if (p.pending) {
    const P = p.pending;
    P.t++;
    // M1-ATK-12 B-reverse: P.t is 1 on the press frame, so 2-3 = the 2 frames after it. Turn only (vx unchanged).
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T20:00:14-06:00 OK (2 anchors unique, M0-INPUT-03b is TODO)
# REVIEWED 2026-12-15T16:30-06:00 -> item 60 (rewritten: one condition change after item 59, B-reverse kept through p.bRevT; draft's '!isTouch && !padConnected' device test replaced by per-press instantB; tests section 269)

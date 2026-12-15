PROPOSAL: M0-INPUT-03a
Lane: Harper | After: none
Why: M0-INPUT-03 measures first visible change of ground A at update 3 for 2-update tap and update 8 when held (budget 1). Move chosen on release or at HEAVY_HOLD=8; nothing is drawn while waiting. Owner decision 36: keyboard/pad ground A starts on the press update. Part a = keyboard/pad ground A (not aerial, not special) starts immediately.
Change: In controlPlayer, for ground A on keyboard/pad (detect via !isTouch or padConnected): if pending.flick or C-stick, start smash immediately and enter charge path if held (use existing chargeFrame). Else call startAttack for the light move (jab/ftilt/utilt/dtilt/dashatk) on the press frame with no HEAVY_HOLD wait. Touch path unchanged: tap=light / hold=heavy with wind-up. Bypass the pending wait for non-touch ground A.
Data: HEAVY_HOLD=8 from code (view/index-02.txt). Melee: attack starts on press frame for light; smash if flick or C-stick; hold charges smash only after start (estimate: SmashWiki "Attack" and "Smash attacks" pages, no exact NTSC latency sheet for press-to-start; derived from standard Melee input model where light A is immediate). List tests that force heavy via holdFrames or groundA helpers so reviewer can re-baseline.
Pitfall: Breaking tests that hold A >=8 to get smash; forgetting chargeFrame on smash start; changing touch path.
Done when: Keyboard/pad ground A (non-flick, non-C) starts light move on press update (first visible change by update 1). Flick/C starts smash on press and charges while held. Light frame data unchanged. Touch still requires hold for heavy. Latency-check shows update 1 for keyboard/pad ground A.
Edit sites: controlPlayer pending/light-vs-heavy block (view/index-06.txt). No overlap with open REVIEW items.
<<<<<<< ANCHOR view/index-06.txt
  // Light vs heavy. Released before HEAVY_HOLD = light. Held to HEAVY_HOLD = heavy:
  //  - on the ground the heavy CHARGES while you keep holding (release to fire, full charge twinkles,
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-06.txt
  if (p.pending) {
    const P = p.pending;
    P.t++;
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T20:00:14-06:00 OK (2 anchors unique, M0-INPUT-03a is TODO)
# REVIEWED 2026-12-15T16:30-06:00 -> item 59 (rewritten: instantA / instantB set in sampleP1Input for key / pad presses; the smash starts on the press and a held A freezes it at chargeFrame via the existing charge code; CPU keeps the hold rule; harness routes older tests to the touch buttons; tests section 268)

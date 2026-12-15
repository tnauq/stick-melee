PROPOSAL: M0-INPUT-03c
Lane: Lucas | After: M0-INPUT-03a, M0-INPUT-03b
Why: Residual smash charge release timing and hybrid input paths. Confirm charged smash fires on release frame with correct multiplier.
Change: On smash charge release, fire on the release frame using existing chargeFrame / chargeMult (max 60f ×1.367). Hybrid prefers last device. Non-touch lights still start on press.
Data: Charge max 60f, ×1.367 (owner decision 18). Melee smash release immediate on button up (estimate).
Pitfall: Firing charged smash on press. Breaking existing charge tests.
Done when: Held smash releases on button-up with correct chargeMult. Lights start on press for non-touch. Charge and frame-data tests pass.
Edit sites: controlPlayer charge/release path (view/index-06.txt).
<<<<<<< ANCHOR view/index-06.txt
  // Light vs heavy. Released before HEAVY_HOLD = light. Held to HEAVY_HOLD = heavy:
>>>>>>> ANCHOR

# CI CHECK 2026-12-14T10:02:19-06:00 OK (1 anchors unique, M0-INPUT-03c is TODO)
# REJECTED 2026-12-15T16:30-06:00 by reviewer: wrong part. M0-INPUT-03 part c (ROADMAP status) is the touch wind-up pose drawn from the first update of the wait; this draft re-describes the smash charge release, which part a (item 59) already covers through the existing charge code. 'Hybrid prefers last device' is not in the spec. Reviewer wrote part c as item 62 (section 270).

PROPOSAL: M0-INPUT-03a
Lane: Harper | After: none
Why: M0-INPUT-03 measures first visible change of ground A at update 3 for 2-update tap and update 8 when held (budget 1). Move chosen on release or at HEAVY_HOLD=8; nothing drawn while waiting. Owner decision 36: part a = keyboard/pad ground A starts on the press update.
Change: In controlPlayer, for ground A (not aerial, not special): if pending.flick or C-stick, start smash immediately and charge if held (chargeFrame path). Else start tilt/jab/dashatk immediately (no HEAVY_HOLD wait). Touch remains tap=light / hold=heavy. Remove or bypass the wait for keyboard/pad ground attacks.
Data: HEAVY_HOLD=8 from current code. Melee starts light on press, heavy if held past threshold (estimate from SmashWiki general knowledge; no exact NTSC sheet found for this latency). List tests that use holdFrames or groundA( to force heavy: grep them for re-baseline.
Pitfall: Breaking existing heavy-attack tests that rely on holdFrames>=8. Forgetting to start charge on smash flicks. Touch path must stay unchanged.
Done when: Keyboard/pad ground A (non-flick, non-C) starts the light move on the press update (visible change by update 1). Flick/C starts smash on press and charges while held. Existing frame data for light moves unchanged. Tests that previously required hold for heavy are updated or re-baselined. Touch still requires hold for heavy.
Edit sites: controlPlayer pending/light-vs-heavy block (view/index-06.txt). No overlap with open REVIEW items.
<<<<<<< ANCHOR view/index-06.txt
// Light vs heavy
if (p.pending && p.pending.holdFrames >= HEAVY_HOLD) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-06.txt
function groundA(p, holdFrames) {
>>>>>>> ANCHOR

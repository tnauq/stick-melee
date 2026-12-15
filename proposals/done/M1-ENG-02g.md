PROPOSAL: M1-ENG-02g
Lane: Lucas | After: none
Why: Grab is a family of actions (grab, dashgrab, hold, pummel, throw, grabbed, release, airrelease) plus p.grabInfo. No single state. deriveState returns 'action' for them. Possible impossible flags (grabbed && ledge, hold && attackType).
Change: Add states 'grabstart', 'hold', 'pummel', 'throw', 'grabbed', 'release', 'airrelease'. On successful grab in stepAction, set both players' state accordingly and clear others. On releaseGrab or throw release, exit to idle or the launch state. Add exitGrab(holder) that nulls grabInfo and sets states to 'idle' or appropriate. Call from all exits (timer out, throw, hit, KO). deriveState checks these first.
Data: Current ACTIONS durations (grab 30, dashgrab 40, hold long, pummel 24, throw 24, release 29) from code. Melee grab startup ~7, hold until mash or throw (estimate: keep current).
Pitfall: Not clearing both players' states. Allowing grab while ledge or invincible. Touch Z and CPU grab must still resolve.
Done when: Test shows mutual grab sets both to 'hold'/'grabbed', throw transitions to 'throw', release clears both. No p.grabInfo when not in grab states. Fuzz clean. Existing grab/pummel/throw tests pass.
Edit sites: releaseGrab, stepAction grab cases (view/index-07.txt), deriveState (index-01). No overlap with open items.
<<<<<<< ANCHOR view/index-07.txt
function releaseGrab(holder, launchVictim) {
  const g = holder.grabInfo; holder.grabInfo = null;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
    case 'grab': case 'dashgrab': {
      const isDash = a.type === 'dashgrab';
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T18:52:22-06:00 OK (2 anchors unique, M1-ENG-02g is TODO)
# REVIEWED 2026-12-15T16:30-06:00 -> no item (measured: all 4 grab-family invariants hold over 9000 fuzz updates with 492 'grabbed' updates; releaseGrab is the exit; guard section 271 added; new STATES would add code without a measurable gap)

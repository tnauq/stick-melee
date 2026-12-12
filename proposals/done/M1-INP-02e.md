PROPOSAL: M1-INP-02e
Lane: Harper | After: none
Why: Controls screen only handles keyboard sets (BIND_SETS = ['1p','2p0','2p1']). No pad button capture: pollPadButtons ignores bindCapture, refreshControls shows only keyboard rows. ROADMAP M1-INP-02 part 2 for pads after [READY] 113.
Change: Add 'pad' to BIND_SETS with name "Pad". Define PAD_BIND_ACTIONS = ['attack','special','jump','grab'] (4 rows). In refreshControls, if bindSet === 'pad' show only those rows with button numbers from settings.bindings.pad[a] (or '-'); hide other BIND_ACTIONS rows. In pollPadButtons, when controlsOpen && bindCapture && bindSet === 'pad', track released state: store first button index pressed after all released (skip 9/Start; ignore the A that opened capture). Store as number in settings.bindings.pad[bindCapture], then clear bindCapture and refresh. Test drives via stub: mock navigator.getGamepads returning a pad with buttons[i].pressed toggled.
Data: estimate (Melee GC layout maps A=0 attack, B=1 special, X/Y=2/3 jump, Z=5 grab; button numbers as standard mapping). Source: existing PAD_LAYOUTS in index-08.
Pitfall: The A press that starts capture must not bind; require a full release cycle first. Never bind button 9.
Done when: With stub pad, open Controls, select Pad set, capture attack by pressing button 0 after release: settings.bindings.pad.attack === [0], display shows "attack: 0", other rows hidden; button 9 ignored; keyboard sets unchanged.
Edit sites: view/index-06.txt (BIND_SETS, refreshControls), view/index-11.txt (pollPadButtons). No overlap with assigned CPU items (26-29) or [READY] 112-114.
<<<<<<< ANCHOR view/index-06.txt
const BIND_SETS = ['1p', '2p0', '2p1'], BIND_SET_NAMES = { '1p': '1P keyboard', '2p0': 'P1 (2P)', '2p1': 'P2 (2P)' }; let bindSet = '1p', bindCapture = null, controlsOpen = false;
function refreshControls() {
  $('c-set').textContent = 'Set: ' + BIND_SET_NAMES[bindSet];
  for (const a of BIND_ACTIONS) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
function pollPadButtons() {
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
  const pads = navigator.getGamepads();
  let start = false;
>>>>>>> ANCHOR

# CI CHECK 2026-12-12T13:13:17-06:00 OK (2 anchors unique, M1-INP-02e is TODO)
# REVIEWED 2026-12-12T16:34-06:00 -> item 34 (Lucas, After M1-INP-02c) (changed: the 4 pad rows also join MENU_ITEMS.controls so a pad can reach them; capture lives at the top of pollPadButtons and returns early; Start cancels a capture and no longer starts a match from the Controls screen; keys other than Escape are ignored on a pad row; conflicts use activePadMap; test section 238)

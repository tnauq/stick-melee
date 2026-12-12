ITEM: M1-EDGE-06
CHANGELOG:
- Added visibilitychange listener to pause local matches when tab is hidden and reset lastTime to prevent catch-up burst
- TODO: M1-EDGE-06: hidden tab pauses a local match, no catch-up
- Deviation: none
<<<<<<< SEARCH
const MAX_STEPS_PER_FRAME = 4;
=======
const MAX_STEPS_PER_FRAME = 4;
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (matchState === 'playing') togglePause(); lastTime = 0; } });   // M1-EDGE-06: a hidden tab pauses a local match; lastTime = 0 so the first frame back runs no catch-up updates
>>>>>>> REPLACE

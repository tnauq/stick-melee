PROPOSAL: M3-HUD-01c
Lane: Benjamin | After: none
Why: HUD panels always at bottom fixed size; no settings.hudPos or hudSize for top/bottom and 80-130% scale.
Change: add settings.hudPos = 'bottom', hudSize = 100 to SETTINGS_DEFAULTS and sanitizeSettings; in hudSpots scale y and w by hudSize/100 and flip y if top; drawHudPanel uses the scaled spots.
Data: estimate, from ROADMAP M3-HUD-01; Melee has fixed HUD, this is extra.
Pitfall: keep existing n-dmg and training flags working; scale only presentation.
Done when: at 1280x720 and 667x375, panels y changes for top vs bottom, size scales the fillText positions and widths; sections for HUD keep passing.
Edit sites: SETTINGS_DEFAULTS in view/index-10.txt, hudSpots and drawHudPanel in view/index-14.txt, sanitizeSettings. No overlap with open items.
<<<<<<< ANCHOR view/index-14.txt
function hudSpots(n) {
  const w = Math.min(220, cssW * 0.28), gap = 16;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
tapJump: true, inputDisplay: true, flashes: 'normal', shake: 100 };
>>>>>>> ANCHOR

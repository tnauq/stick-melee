PROPOSAL: M3-HUD-01c
Lane: Benjamin | After: none
Why: The HUD panels are fixed at the top with fixed size (see hudSpots in view/index-14.txt). No settings for position (bottom/top) or scale (80-130%). ROADMAP M3-HUD-01 wants player control over HUD placement and size.
Change: Add settings.hudPos ('bottom' | 'top', default 'top') and settings.hudSize (number 80 to 130, default 100). In hudSpots, if hudPos === 'bottom' set y near cssH - ht, else top. Scale w and positions by hudSize/100. In drawHudPanel use the scale. Add Settings > Picture rows with buttons m-hudpos and m-hudsize that cycle the values. Sanitize in sanitizeSettings.
Data: estimate (common fighter HUD options; no specific Melee value).
Pitfall: Break the 3/4 player or narrow-screen layouts, or overlap the pause button / clock. Test on 1280x720 and 667x375.
Done when: With hudPos='bottom' the panel y is near the bottom; with hudSize=130 the panels are larger; menu buttons change the values and persist; existing layouts still fit.
Edit sites: SETTINGS_DEFAULTS and sanitizeSettings (view/index-10.txt), title HTML rows (view/index-01.txt), hudSpots and drawHudPanel (view/index-14.txt). No overlap with open items.
<<<<<<< ANCHOR view/index-14.txt
function hudSpots(n) {   // M3-ENG-03 (exact name): the centre, top and half width of each player's plate: two as before; three or four stand two and two beside the clock (each slot keeps its place), or in two rows on a narrow screen; clear of the pause button
  const small = cssH < 460 || cssW < 520, w = small ? 66 : 82;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1, settingsVersion: 1, tapJump: true, inputDisplay: true, flashes: 'normal', shake: 100, quality: 'high' };   // M3-ART-04a: quality 'high' | 'low' | 'auto'
>>>>>>> ANCHOR

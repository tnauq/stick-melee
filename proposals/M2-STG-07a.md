PROPOSAL: M2-STG-07a
Lane: Harper | After: none
Why: getPlatforms in view/index-01.txt returns only the main body + soft plats from STAGES[currentStage].plats; no Train Top stage data exists, so no multi-car layout with gaps.
Change: add STAGES.traintop = { name: 'Train Top', blast: [-250, 250, 200, -150], main: { w: 800 }, spawns: [-150, 150, -75, 75], plats: [ { dx: 50, dy: 0, w: 200 }, { dx: 300, dy: 0, w: 250 }, { dx: 600, dy: 0, w: 180 } ] } (soft platforms over a deadly track; cars are soft plats, not solid main). Exact widths estimate from typical Melee train lengths scaled.
Data: estimate, derived from visual train car proportions in Smash (about 2-3 body lengths each, gaps ~50 units); blast similar to other stages.
Pitfall: do not make cars the solid main body (platforms()[0]); they must be soft so a player can fall between gaps onto the track (deadly later).
Done when: a test starts on traintop, player walks off a car edge and falls (onGround false, y increases); 3 distinct soft plats with gaps between them.
Edit sites: STAGES object in index-01.txt (after fountain or crane); getPlatforms already handles plats array.
<<<<<<< ANCHOR view/index-01.txt
STAGES.fountain = { name: 'Fountain Steps', blast: [-198.75, 198.75, 202.5, -146.25], main: { w: 666.4 }, spawns: [-133, 133, -67, 67], plats: [{ dx: 72.9, dy: 86.8, w: 113.1 }, { dx: 480.4, dy: 86.8, w: 113.1 }, { dx: 258.2, dy: 185.5, w: 150 }] };   // M2-STG-04a: Melee Fountain of Dreams layout (SmashWiki); side platforms still (motion = part b)
STAGE_KEYS = Object.keys(STAGES);
>>>>>>> ANCHOR

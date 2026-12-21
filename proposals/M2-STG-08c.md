PROPOSAL: M2-STG-08c
Lane: Benjamin | After: none
Why: getPlatforms always returns one main: true body as platforms[0]; blastZone, simStep ledge snap and camera assume it is the only solid body (platforms[0].x / .w / .y / .ledges). Stages with S.bodies would need multiple mains with own ledges.
Change: in getPlatforms, if S.bodies is array, map each {dx, dy, w, depth, ledges} to a main:true platform (x = mainX + dx etc.), concat after the default main; keep soft plats. In blastZone, use the first main or average. In simStep ledge loop, for each platforms.filter(q => q.main). Update stageView if needed. Copy lines from chunks.
Data: estimate (bodies relative to mainX/mainY like plats).
Pitfall: do not break existing stages (battlefield/fd have no bodies); ledges array per body; walls/ceiling from depth.
Done when: a stage with two bodies lets players stand, drop through soft, grab each ledge, be carried by motion; blast zones cover all; existing stages unchanged. Test loads stage data alone.
Edit sites: getPlatforms / blastZone (index-01), simStep ledge (index-09). No overlap with open M2-ENG items (data moves) or M2-MECH.
<<<<<<< ANCHOR view/index-01.txt
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
function blastZone() {
  const m = platforms[0];
  const cx = m.x + m.w / 2;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
const main = platforms[0];
const snapRangeX = 28;
const snapRangeY = 36;
>>>>>>> ANCHOR

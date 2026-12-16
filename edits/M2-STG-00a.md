ITEM: M2-STG-00a
CHANGELOG:
- Moved stage main width and soft platforms into STAGES data; getPlatforms reads them with no stage-name branches
- TODO: M2-STG-00a: battlefield / fd golden lists within 1e-6; a test stage built from data; 300 updates finite
- Deviation: none
<<<<<<< SEARCH
const STAGES = { battlefield: { name: 'Proving Grounds', blast: [-224, 224, 200, -108.8] }, fd: { name: 'Last Stand', blast: [-246, 246, 188, -140] } };   // M2-STG-01: original names (owner decision 4); ids unchanged so a saved settings.stage loads
=======
const STAGES = { battlefield: { name: 'Proving Grounds', blast: [-224, 224, 200, -108.8], main: { w: 720 }, plats: [{ dx: 72, dy: 118, w: 187.2 }, { dx: 460.8, dy: 118, w: 187.2 }, { dx: 266.4, dy: 236, w: 187.2 }] }, fd: { name: 'Last Stand', blast: [-246, 246, 188, -140], main: { w: 900 }, plats: [] } };   // M2-STG-01 names; M2-STG-00a: main.w = main stage width, plats = soft platforms { dx from the main stage's left edge, dy above its top, w }
>>>>>>> REPLACE
<<<<<<< SEARCH
  const w = WORLD_W;
  const h = WORLD_H;
  if (currentStage === 'fd') { const fdW = 900; return [{ x: (w - fdW) / 2, y: h * 0.68, w: fdW, h: 18, main: true, soft: false, depth: STAGE_DEPTH }]; }
  const mainW = 720;
  const mainX = (w - mainW) / 2;
  const mainY = h * 0.68;
  return [
    { x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH },
    { x: mainX + mainW * 0.10, y: mainY - 118, w: mainW * 0.26, h: 12, soft: true },
    { x: mainX + mainW * 0.64, y: mainY - 118, w: mainW * 0.26, h: 12, soft: true },
    { x: mainX + mainW * 0.37, y: mainY - 236, w: mainW * 0.26, h: 12, soft: true }
  ];
=======
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH }]
    .concat((S.plats || []).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true })));
>>>>>>> REPLACE

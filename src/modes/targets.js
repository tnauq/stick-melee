import { Math } from '../sim/exact.js';
import { STAGES } from '../data/stages.js';
import { CAST } from '../data/cast.js';
import { block, soft, MORE_COURSES } from './targets-b.js';
// Target Test (ROADMAP M3-MODE-02, M3-MODE-03): ten targets against the clock, on a course built around what each fighter does best. Interface: see src/modes/solo.js.
// A course is a stage of its own (`solo`, so the stage lists skip it), measured from the top left corner of its first platform: dx to the right, dy up. bodies = solid blocks
// (depth = how far down), plats = soft platforms, targets = [dx, dy] or [dx, dy, damage]: a tough target (Brick's) only breaks under a hit of at least that much damage.
// tools/target-clear.js plays every course and writes down the inputs of a full clear (tests/clears.json).
export const TARGET_R = 21;
// x0 .. x1, y0 (lowest) .. y1 (highest) = the box the course fills; falling out of it, with some room to spare, ends the run.
export function course(name, w, [x0, x1, y0, y1], bodies, plats, targets) {
  const cx = 800, left = cx - w / 2, K = 5.26, room = 330;
  return { name, solo: true, scene: 'targets', music: 'targets', main: { w }, bodies, plats, targets, spawns: [w * 0.3 - w / 2, 0, 0, 0], respawns: [0, 0, 0, 0],
    blast: [(left + x0 - room - cx) / K, (left + x1 + room - cx) / K, (y1 + room) / K, (y0 - room) / K], camera: { x: left + x0 - 140, y: 612 - y1 - 150, w: x1 - x0 + 280, h: y1 - y0 + 300 } };
}
// Stick: a bit of everything: platforms, a shaft to wall jump out of, a chamber you drop into through its lid.
const stickCourse = [320, [-300, 930, -230, 480],
  [block(460, 120, 36, 350), block(640, 300, 36, 530), block(460, -230, 216), block(700, 330, 230), block(730, 130, 24, 290), block(906, 130, 24, 290), block(730, -120, 200)],
  [soft(130, 180, 130), soft(754, 130, 152), soft(-290, 230, 110)],
  [[270, 70], [40, 290], [195, 340], [568, -170], [606, 150], [812, 420], [830, -60], [-140, 130], [-235, 330], [520, 430]]];
STAGES.targets_stick = course('Course: Stick', ...stickCourse);
// Brick: heavy steps down, and three tough targets that want a real swing.
STAGES.targets_brick = course('Course: Brick', 300, [0, 1124, -700, 240],
  [block(380, -140, 220), block(690, -300, 200), block(660, -60, 240), block(920, -60, 24, 500), block(1100, 60, 24, 800), block(560, -700, 564)],
  [soft(960, -430, 70)],
  [[230, 60], [70, 230], [500, -80, 12], [790, -200], [780, 20], [985, -230], [1064, -330], [1022, -640, 12], [620, -640, 12], [470, -440]]);
// Zip: a long straight with targets in rows: run, and let the dash go through them.
STAGES.targets_zip = course('Course: Zip', 420, [-60, 2600, -60, 330],
  [block(560, 0, 380), block(1140, 60, 300), block(1560, -60, 520), block(2240, 40, 200)], [soft(1240, 210, 100)],
  [[370, 50], [660, 50], [880, 50], [1040, 110], [1290, 330], [1660, -10], [1840, -10], [2020, -10], [2340, 260], [2540, 120]]);
// Volt: two narrow shafts, one to climb and one to fall down and climb out of again.
STAGES.targets_volt = course('Course: Volt', 260, [-40, 800, -260, 790],
  [block(-40, 620, 40, 560), block(260, 500, 40, 630), block(300, 500, 200), block(500, 500, 40, 720), block(760, 640, 40, 860), block(500, -260, 300)],
  [soft(20, 200, 64), soft(176, 360, 64), soft(560, 60, 64), soft(680, 230, 64), soft(560, 400, 64)],
  [[200, 60], [34, 330], [226, 470], [400, 560], [572, 300], [728, 110], [572, -60], [650, -200], [650, 720], [110, 760]]);
// Blade: small islands, and targets a sword's length beyond their edges.
STAGES.targets_blade = course('Course: Blade', 260, [-440, 1180, -80, 340],
  [block(460, 110, 90), block(980, 150, 100, 200), block(-330, 120, 90)], [soft(730, 10, 110)],
  [[340, 40], [-82, 40], [634, 140], [785, -64], [1030, 300], [1164, 170], [900, 270], [-416, 150], [-285, 290], [130, 330]]);
// Puff: a tall open sky, for somebody who can jump six times.
STAGES.targets_puff = course('Course: Puff', 200, [-600, 800, 0, 860],
  [], [soft(-330, 320, 90), soft(440, 320, 90), soft(55, 560, 90), soft(640, 560, 80), soft(-520, 600, 80)],
  [[-250, 150], [-400, 430], [-180, 640], [100, 830], [380, 640], [590, 430], [450, 150], [100, 350], [760, 700], [-560, 750]]);
// Ogre: stairs up, a long way down for the dive kick, and three tough targets for whoever takes his time.
STAGES.targets_ogre = course('Course: Ogre', 340, [-120, 1560, -460, 460],
  [block(460, 110, 260), block(840, 220, 220), block(1060, -420, 460), block(1520, 200, 40, 660)],
  [soft(1120, -270, 90), soft(1370, -150, 90), soft(1120, 0, 90)],
  [[210, 60], [-84, 50], [60, 250], [670, 160, 24], [590, 300], [1010, 270, 24], [940, 420], [1280, 90], [1410, -60], [1476, -374, 24]]);
// Slick: long floors to roll along and two gaps that want a flight.
STAGES.targets_slick = course('Course: Slick', 520, [-90, 2120, -140, 420],
  [block(930, 0, 360), block(1790, 120, 310)], [soft(230, 230, 120), soft(1060, 230, 110)],
  [[480, 40], [-60, 100], [290, 330], [720, 50], [1110, 40], [1120, 340], [1330, 180], [1540, 110], [1950, 160], [2090, 330]]);
// Golem: two islands as far away as his arms carry him.
STAGES.targets_golem = course('Course: Golem', 320, [-600, 940, -200, 380],
  [block(-560, -60, 140), block(760, -20, 150)], [soft(100, 150, 120), soft(-550, 110, 110), soft(790, 180, 110)],
  [[50, 70], [170, 250], [310, 330], [-230, 60], [-490, 20], [-500, 230], [540, 40], [830, 60], [860, 290], [366, -46]]);
// Hook: a deep shaft to be lowered into, and ledges for the chain to catch on the way out.
STAGES.targets_hook = course('Course: Hook', 300, [-560, 1060, -300, 560],
  [block(480, -40, 90, 260), block(780, 130, 120), block(-420, 60, 130), block(-560, -220, 260, 80)], [soft(100, 240, 110), soft(-360, 280, 90), soft(620, 330, 90)],
  [[230, 50], [150, 330], [390, 40], [525, 60], [390, -150], [840, 220], [665, 430], [-315, 370], [-370, 150], [-430, -150]]);
// Shade: ledges that hang apart, a wall to vanish through the gap of, and targets around corners.
STAGES.targets_shade = course('Course: Shade', 300, [-500, 1080, -240, 640],
  [block(460, 120, 110), block(760, 40, 70, 300), block(-360, 90, 120), block(640, 330, 60, 90)], [soft(60, 220, 110), soft(-220, 330, 90), soft(300, 440, 90)],
  [[240, 60], [515, 190], [700, -60], [900, 110], [670, 450], [345, 520], [105, 330], [-175, 420], [-410, 170], [-130, -60]]);
// Mimic: a shaft to drop into like a safe and to float out of again, a jump at a time.
STAGES.targets_mimic = course('Course: Mimic', 320, [-420, 1160, -360, 560],
  [block(480, 100, 60, 380), block(700, 100, 60, 380), block(480, -320, 280), block(960, 40, 140), block(-380, 160, 110)], [soft(90, 230, 110), soft(560, 330, 120), soft(-200, 380, 90)],
  [[250, 50], [145, 330], [620, -270], [620, -90], [620, 460], [1030, 110], [900, -60], [-330, 250], [-155, 470], [400, -60]]);
// Twins: a climb for the chain and gaps for the round dance; what one of them misses the other may hit.
STAGES.targets_twins = course('Course: Twins', 340, [-420, 1240, -200, 640],
  [block(560, 0, 160), block(900, 90, 130, 260), block(-400, 40, 130)], [soft(110, 240, 120), soft(620, 300, 100), soft(-330, 330, 100)],
  [[250, 50], [170, 340], [450, 90], [640, 60], [670, 420], [810, 40], [965, 200], [1130, 120], [-335, 130], [-280, 440]]);
// Lancer: two pillars too high to jump, and targets on the slant of a vault.
STAGES.targets_lancer = course('Course: Lancer', 300, [-170, 1210, -150, 640],
  [block(430, 170, 70, 330), block(700, 330, 70, 490), block(980, 110, 210)], [soft(60, 240, 110), soft(-160, 180, 90)],
  [[240, 60], [-115, 280], [115, 340], [330, 380], [465, 250], [585, 330], [735, 420], [735, 630], [890, 230], [1150, 190]]);
// Glitch: one step up, one down, and a few targets only a key or a square in an arc gets to.
STAGES.targets_glitch = course('Course: Glitch', 300, [-380, 1200, -160, 740],
  [block(470, 60, 120), block(760, 220, 120, 240), block(-340, 180, 120), block(1040, -100, 160)], [soft(60, 330, 110), soft(300, 520, 90), soft(-240, 480, 90)],
  [[270, 50], [540, 130], [660, -40], [820, 300], [960, 110], [1120, -20], [1100, 330], [115, 410], [345, 690], [-280, 260]]);
// Shroom: a target in a closed box (his cap goes through walls, he does not), and a string of them along a slow way down under the open cap.
STAGES.targets_shroom = course('Course: Shroom', 340, [-300, 1420, -190, 520],
  [block(430, 250, 26, 236, [false, false]), block(546, 250, 26, 236, [false, false]), block(430, 274, 142, 24), block(430, 38, 142, 24, [false, false]), block(1200, 90, 170, 220)], [soft(90, 230, 110), soft(-220, 90, 110)],
  [[250, 50], [501, 118], [145, 350], [501, 340], [700, 330], [850, 270], [1000, 210], [1285, 160], [1400, -20], [-165, 190]]);
// Echo: Stick's course in the mirror.
function mirrorCourse([w, [x0, x1, y0, y1], bodies, plats, targets]) { const flip = q => Object.assign({}, q, { dx: w - q.dx - q.w }); return [w, [w - x1, w - x0, y0, y1], bodies.map(flip), plats.map(flip), targets.map(([x, ...r]) => [w - x, ...r])]; }
STAGES.targets_echo = course('Course: Echo', ...mirrorCourse(stickCourse));
for (const k in MORE_COURSES) STAGES['targets_' + k] = course('Course: ' + CAST[k].name, ...MORE_COURSES[k]);   // the seventeen of owner decision 47
const clock = f => { const s = Math.max(0, f) / 60; return Math.floor(s / 60) + ':' + (s % 60).toFixed(2).padStart(5, '0'); };
export const TARGETS_MODE = {
  name: 'Target Test', words: 'Ten targets against the clock, on a course built for the fighter', plates: 1, stage: f => (STAGES['targets_' + f] ? 'targets_' + f : 'targets_stick'), more: 'low', show: clock,
  slots: (f, alt) => [{ f, alt, cpu: false }],
  start(S, G) { const m = G.platforms[0]; S.targets = G.stage.targets.map(([dx, dy, hard]) => ({ x: m.x + dx, y: m.y - dy, r: TARGET_R, on: true, hard: hard || 0 })); S.left = S.targets.length; },
  // One circle of an attack or a shot; dmg = what it would deal. Returns what it did: 'break', 'clank' (too weak for a tough one) or null.
  hit(S, x, y, r, dmg) { let out = null; for (const q of S.targets) if (q.on && Math.hypot(q.x - x, q.y - y) < q.r + r) { if (dmg < q.hard) { out = out || q; q.dent = 12; continue; } q.on = false; S.left--; out = q; } return out; },
  step(S, G) { for (const q of S.targets) if (q.dent > 0) q.dent--; if (!S.left) S.done = { score: G.matchFrames }; else if (S.lost) S.done = { score: null, lost: true }; },
  ko(S, G, p) { S.lost = true; G.leave(p); },
  view(S, G) { const p = G.players[0]; return S.lost ? null : { x: p.x, y: p.y - 30, h: 640, w: 760, k: 0.14 }; },   // a wider look than in a fight
  rows(S, G) { return [['Targets', S.targets.length - S.left + ' of ' + S.targets.length], ['Time', clock(G.matchFrames)]]; },
  hud(S, G) { return [clock(G.matchFrames), S.left + (S.left === 1 ? ' target left' : ' targets left')]; },
};

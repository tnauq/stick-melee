// What a match is made of: everybody in it, the ground, the clock, the rules, and the small questions about them that everyone asks. Whoever changes a value from another file calls <name>To(value).
import { Math } from './exact.js';
import { MELEE_SCALE, START_STOCKS, WORLD_H, WORLD_W } from '../data/const.js';
import { CPU_LEVELS10 } from '../data/cpu.js';
import { FIGHTERS } from '../data/fighters.js';
import { SETTINGS_DEFAULTS } from '../data/save.js';
import { STAGES, VIEW } from '../data/stages.js';
import { kitStats } from './kit.js';
import { MAX_SLOTS, SLOT_COLORS } from './lineup.js';
import { RULES } from './rules.js';
import { stageFormAt, stagePlatforms } from './stage.js';
import { newCopycat } from '../modes/copycat.js';
import { EXTRA_KITS } from '../modes/dummy.js';

export let matchState = "playing";
export function matchStateTo(v) { return (matchState = v); }
export let suddenDeathOn = false;
export function suddenDeathOnTo(v) { return (suddenDeathOn = v); }
export let rules = Object.assign({}, RULES), winSide = null;   // M3-RULE-01 (exact names): the running match's rule set (src/sim/rules.js); the side that won when the clock decided it, else null
export function rulesTo(v) { return (rules = v); }
export function winSideTo(v) { return (winSide = v); }
export let cpuEnabled = true;
export let cpuSlot = 1;
export let lineup = null, thinking = null;   // M3-ENG-01 (exact names): lineup = { slots, seats, teams, ff } of a match for 3 or 4, CPU against CPU or teams (src/sim/lineup.js); null = the classic match: P1 against one CPU (cpuSlot), or two people (settings.players); thinking = the CPU whose turn it is
export function lineupTo(v) { return (lineup = v); }
export function thinkingTo(v) { return (thinking = v); }
export let solo = null;   // M3-MODE-04 (exact name): { key (of SOLO_MODES), M (the mode itself), f, alt, S (its own state), best } of the running solo match; null = versus or training
export function soloTo(v) { return (solo = v); }
export function slotOf(p) { return (lineup && lineup.slots[p.lead === undefined ? p.id : p.lead]) || {}; }   // (exact name) idle: nobody plays it; wire: an outline enemy
export function byPerson(q) { return q.id >= 0 && !isCpu(q); }   // (exact name) somebody at the controls did it, not a CPU and not the stage (id -1)
export function isCpu(p) { const id = p.lead === undefined ? p.id : p.lead; return cpuEnabled && (lineup ? lineup.slots[id].cpu || players[id].auto === true : !isTwoP() && id === cpuSlot); }   // auto (M5-NET-02): whoever played here has gone and a CPU goes on in his place
export function teamOf(p) { const id = p.lead === undefined ? p.id : p.lead; return lineup && lineup.teams ? lineup.slots[id].team : id; }   // (exact name) without teams everybody is a side of their own
export function allied(a, b) { return (mains !== players && a !== b && a >= 0 && b >= 0 && leadOf(players[a]) === leadOf(players[b])) || !!lineup && lineup.teams && !lineup.ff && a !== b && a >= 0 && b >= 0 && teamOf(players[a]) === teamOf(players[b]); }   // (exact name) M3-RULE-06: two players' ids (-1 = nobody) whose hits pass through each other: team mates without friendly fire
export function mayHit(from, p) { return !allied(from, p.id); }   // (exact name) from = whose hit it is
// M2-ENG-04: a fighter of two bodies (kit `partner`). The second one is an entry of `players` beyond the slots, `lead` = the id of the first. It has its own percent, hits, states and ledge, but costs no stock and has no plate and no place in the results.
// mains (exact name): one body per slot: what the plates, the rules and the results count; `players` itself when nobody has a partner
export function leadOf(p) { return p && p.lead !== undefined ? players[p.lead] : p; }   // (exact name) the first body of whoever p is
export function partnerOf(p) { return p && mains !== players ? players.find(q => q.lead === p.id) || null : null; }   // (exact name) p's second body (stocks 0 = it is out), null when there is none
export function foesOf(p) { return players.filter(q => q !== p && q.stocks > 0 && teamOf(q) !== teamOf(p)); }   // (exact name)
export function nearOf(p) { return players.filter(q => q !== p && q.stocks > 0 && mayHit(p.id, q)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x) || a.id - b.id); }   // (exact name) whom p could touch, the nearest first
export function actionable(q) { return q.hitstop === 0 && q.hitstun === 0 && q.shieldStun === 0 && !q.action && q.attackFrame === 0 && !q.pending && q.jumpsquat === 0 && !q.ledge && !q.helpless; }
export let gameMode = 'versus';
export function gameModeTo(v) { return (gameMode = v); }
export const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null, tech: 'cpu', di: 'cpu', oos: 'none', recover: 'none' };
export let frame = 0;
export function frameTo(v) { return (frame = v); }
// Touch button state (written by touch handlers, read once per frame by sampleP1Input)
export const touch = { shield: false, attack: false, special: false, grab: false, jump: false, attackQueued: false, specialQueued: false, cstickQ: null, cstickHold: null };
export function setFighter(p, key) { p.fighter = key; p.s = kitStats(FIGHTERS[key] || EXTRA_KITS[key], p.overs); }
export function addOverride(p, o) { p.overs = (p.overs || []).filter(q => q.id !== o.id).concat([Object.assign({ t: 0, until: 'stock' }, o)]); setFighter(p, p.fighter); }   // M2-ENG-05 (exact name): o = { id, t, until, moves, stats, mul }; the same id replaces itself
export function dropOverride(p, id) { if (!p.overs || !p.overs.length) return; const L = p.overs.filter(q => id !== undefined && q.id !== id); if (L.length !== p.overs.length) { p.overs = L; setFighter(p, p.fighter); } }   // M2-ENG-05 (exact name): without an id, all of them
export function stageView() { return (STAGES[currentStage] && STAGES[currentStage].camera) || VIEW; }   // M2-STG-00e (exact name): the stage's camera bounds, default VIEW
export let currentStage = 'battlefield';
export function currentStageTo(v) { return (currentStage = v); }
// Main stage body: a solid block from the top surface down to y + depth. Its sides are walls, its bottom a ceiling.
export let stageForm = 'base';   // M2-STG-05c (exact name): the form the current platform list was built for
export function stageFormTo(v) { return (stageForm = v); }
export function getPlatforms() { const mf = (STAGES[currentStage] || STAGES.battlefield).cycle && formsOn() ? matchFrames : 0; stageForm = stageFormAt(currentStage, mf); return stagePlatforms(currentStage, mf, !!(STAGES[currentStage] || {}).lives && livesOn()); }   // M2-ENG-01ak: built in src/sim/stage.js; stageForm stays here; matchFrames is read only on a stage with a cycle (the first call runs before it is declared)
export function stageBox() { const w = (STAGES[currentStage] || STAGES.battlefield).main.w; return { x: (WORLD_W - w) / 2, y: WORLD_H * 0.68, w }; }   // M2-STG-10 (exact name): where the stage is, whatever its main body does: blast lines, respawns, items
export let platforms = getPlatforms();
export function platformsTo(v) { return (platforms = v); }
export function blastZone() {
  const m = stageBox();
  const cx = m.x + m.w / 2;
  const b = STAGES[currentStage].blast;
  return { left: cx + b[0] * MELEE_SCALE, right: cx + b[1] * MELEE_SCALE, top: m.y - b[2] * MELEE_SCALE, bottom: m.y - b[3] * MELEE_SCALE };
}
export let players = [
  { id: 0, x: 0, y: 0, vx: 0, vy: 0, onGround: false, facing: 1, color: '#33ccff', hp: 0, stocks: START_STOCKS, jumps: 2, shielding: false, shieldStun: 0, attackFrame: 0, attackType: null, jumpsquat: 0, jumpHeld: false, jumpWasDown: false, input: {move:0, jump:false, attack:false, special:false, shield:false, down:false, up:false}, hitstop: 0, hitstun: 0, tumble: false, ledge: false, pose: 'idle', fastFalling: false, hitThisMove: false, animT: 0, arm: null, leg: null, landT: 0, wasGround: false, groundFrames: 0, heavy: false, pending: null, helpless: false, djCancel: null, hopT: 0, action: null, intangible: 0, invincible: 0, shieldHP: 60, techT: 0, lcancelT: 0, grabInfo: null, ledgeT: 0, ledgeInvUsed: false, noLedgeT: 0, flash: 0, twinkle: 0, chargeMult: 1, attackAir: false, trail: [], kbVx: 0, kbVy: 0, lastKB: 0, crouching: false, onSoft: false, dropT: 0, fighter: 'stick', s: null, wallT: 0, wallDir: 0, wallJumped: false, staleQueue: [], shieldAge: 0, powershieldT: 0, ledgeGrabs: 0, dashT: 0, running: false, turnT: 0, pivotT: 0, state: 'idle', struggleT: 0 },
  { id: 1, x: 0, y: 0, vx: 0, vy: 0, onGround: false, facing: -1, color: '#ff5a5a', hp: 0, stocks: START_STOCKS, jumps: 2, shielding: false, shieldStun: 0, attackFrame: 0, attackType: null, jumpsquat: 0, jumpHeld: false, jumpWasDown: false, input: {move:0, jump:false, attack:false, special:false, shield:false, down:false, up:false}, hitstop: 0, hitstun: 0, tumble: false, ledge: false, pose: 'idle', fastFalling: false, hitThisMove: false, animT: 0, arm: null, leg: null, landT: 0, wasGround: false, groundFrames: 0, heavy: false, pending: null, helpless: false, djCancel: null, hopT: 0, action: null, intangible: 0, invincible: 0, shieldHP: 60, techT: 0, lcancelT: 0, grabInfo: null, ledgeT: 0, ledgeInvUsed: false, noLedgeT: 0, flash: 0, twinkle: 0, chargeMult: 1, attackAir: false, trail: [], kbVx: 0, kbVy: 0, lastKB: 0, crouching: false, onSoft: false, dropT: 0, fighter: 'stick', s: null, wallT: 0, wallDir: 0, wallJumped: false, staleQueue: [], shieldAge: 0, powershieldT: 0, ledgeGrabs: 0, dashT: 0, running: false, turnT: 0, pivotT: 0, state: 'idle', struggleT: 0 }
];
export let mains = players;
export function mainsTo(v) { return (mains = v); }
export const PLAYER_INIT = players.map(q => JSON.stringify(q));
for (let i = 2; i < MAX_SLOTS; i++) PLAYER_INIT.push(JSON.stringify(Object.assign({}, players[0], { id: i, color: SLOT_COLORS[i], facing: i % 2 ? -1 : 1 })));   // M3-ENG-01: slots 3 and 4
export function freshBody(i) { return Object.assign(JSON.parse(PLAYER_INIT[i % MAX_SLOTS]), { id: i }); }   // M2-ENG-04 (exact name): an entry of `players` as new; beyond the slots = a second body
export const hitEvents = [];   // M1-ATK-10: the hits of this update, applied after every player has stepped (trades)
export let projectiles = [];   // M2-ENG-03a (exact name): live projectiles (sim state)
export function projectilesTo(v) { return (projectiles = v); }
export let items = [], itemRng = mulberry32(3), itemLastF = 0;   // M2-ITM-00a (exact names): live items (sim state); their own seeded stream, reset by restartMatch; M2-ITM-00h: last spawn frame
export function itemsTo(v) { return (items = v); }
export function itemRngTo(v) { return (itemRng = v); }
export function itemLastFTo(v) { return (itemLastF = v); }
export let acting = null;   // whose behaviour is running: S.pink and S.hot are this fighter's colours (M2-ART-FTR-02)
export function actingTo(v) { return (acting = v); }
// Keyboard dash: double-tap left/right (Melee: smash the stick sideways).
// Per-slot input edge state (slot 0 = P1, slot 1 = P2 in 2-player versus).
export const mkInState = () => ({ prevTaunt: false, lastTapDir: 0, lastTapAge: 99, prevKx: 0, kbDash: false, prevShield: false, prevSide: 0, prevDown: false, prevKC: false,
  prevGrab: false, prevOct: -1, prevCstickDir: -1, prevJump: false, prevKeyAttack: false, prevKeySpecial: false });
export const inState = [mkInState(), mkInState()];
export function isTwoP() { return gameMode === 'versus' && settings.players === 2 && !lineup; }
export const settings = Object.assign({}, SETTINGS_DEFAULTS);
export function mulberry32(a) { const r = () => { r.s = (r.s + 0x6D2B79F5) >>> 0; let t = r.s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.s = a >>> 0; return r; }   // M4-DET-01a (exact name): small seeded PRNG, values in [0, 1); M4-DET-02g (exact field): the stream's whole state is r.s, a uint32 a snapshot can save and set back
export let cpuRng = [mulberry32(1), mulberry32(2)];   // M4-DET-01a (exact name): one stream per player slot; restartMatch reseeds both
export function cpuRngTo(v) { return (cpuRng = v); }
export function cpuRand(p) { return cpuRng[p.lead === undefined ? p.id : p.lead](); }   // M4-DET-01a (exact name): a CPU dice of player p, from its own slot's stream
export function cpuLevelNum(p = thinking) {
  if (p && p.lead !== undefined) return 5;   // M2-ENG-04: a second body on its own
  if (lineup && p && (p.lv || lineup.slots[p.id].lv)) return p.lv || lineup.slots[p.id].lv;   // M3-ENG-01: a level of its own
  if (settings.cpuLevel >= 1 && settings.cpuLevel <= 10) return settings.cpuLevel;
  return [2, 5, 8][settings.level] || 5;
}
export function cpuLv(p) { return CPU_LEVELS10[cpuLevelNum(p) - 1]; }
export let slowmo = 0, countdown = 0;
export function slowmoTo(v) { return (slowmo = v); }
export function countdownTo(v) { return (countdown = v); }
export let suddenDeathMsgT = 0;
export function suddenDeathMsgTTo(v) { return (suddenDeathMsgT = v); }
export let simEvents = [];
export function simEventsTo(v) { return (simEvents = v); }
export function emit(type, ...args) { simEvents.push([type, args]); }
// (exact name) What a match asks of whoever runs it. The page plugs its own answers in (src/main.js); alone, in a test or in a worker, these do.
export const HOST = {
  press(p) { if (!p.input || p.input.stickX === undefined) p.input = cpuBlankInput(); },   // (p, slot, seat): what a person at the controls presses now goes into p.input
  pressed() {},   // (p): p.input has been used
  seed() { return 1; },   // a number for the dice of a CPU
  fresh() {},   // a match begins: forget the pictures of the one before
  over() {},   // it is decided
};
export function cpuBlankInput() { return { stickX: 0, stickY: 0, analog: true, move: 0, dash: false, up: false, down: false, dropFlick: false, jump: false, jumpPressed: false, attackHeld: false, specialHeld: false, attackPressed: false, specialPressed: false, smashFlick: false, shield: false, shieldPressed: false, grabPressed: false, cstick: null, cstickHeld: null, sideEdge: 0, downEdge: false, sdi: null }; }
export function livesOn() { return solo ? !!solo.M.hazards : settings.hazards === true; }   // (exact name) M2-STG-14: do the hazards of a living stage take place?
export function formsOn() { return !!solo || settings.hazards === true; }   // (exact name) owner decision 52: does Arena Shift change its ground? Not where the hazards are off, so not in Competitive (the frozen model of newer events); the solo modes keep it
export let goFlash = 0;
export function goFlashTo(v) { return (goFlash = v); }
export let matchFrames = 0;
export function matchFramesTo(v) { return (matchFrames = v); }
// The partner repeats what he was shown (M3-REP-04): the takes and rounds are in src/modes/copycat.js
export let copycat = newCopycat(1);   // (exact name)
export function copycatTo(v) { return (copycat = v); }

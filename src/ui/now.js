// What is going on besides the match: the screen that is open, a replay, an online match, a tournament, a tour.

export let reel = null;   // M3-REP-01 (exact name): the recording of the running match: { seeds, prints, tapes (one per person), t (updates), frame, + how the match began }
export function newReel(v) { return (reel = v); }
export const cinema = { on: false, rec: null, data: [], at: [], seed: 0, t: 0, goal: -1, speed: 1, paused: false, over: false, marks: [], odd: -1, inputs: false, cam: null, idle: 0, drag: null };   // M3-REP-02 (exact name): the replay that is being watched
export let aside = null;   // (exact name) the player's own SIM_SETTINGS while a replay, a tournament match or an online match plays with others
export function asideTo(v) { return (aside = v); }
export const net = { live: false, me: -1, seat: -1, seed: 0, heard: [], away: [], askAt: -9999, word: '', said: ['', 0], duel: null, echo: null, hand: { id: -1, input: null, shielding: false }, sense: null, into: null, read: [], slot: [], log: [], show: [], glide: [], marks: [], reel: null, done: false, send: null, from: 0, mended: 0, due: '', parts: [], sums: {}, chief: 0, lost: [], out: [], had: {}, why: {}, feed: null, M: null };   // M4-NET-01 (exact name): the online match: live = it runs, me = my seat (-1: no online match), seat = the same, but it stays when this one goes back to the menu while the others still need his last presses, duel = src/net/rollback.js, M = what was agreed on, heard = when each seat was heard of last, lost = seats that are being given up, out = those a CPU has (M5-NET-02)
export let series = null;   // M4-NET-08 (exact name): the set of games that is going on: { how: 'local' | 'cup' | 'net', S (src/modes/series.js), id: the match of the tournament, t: updates since the last step }
export function seriesTo(v) { return (series = v); }
export let cup = null, cupNow = null;   // M5-MODE-01 (exact names): the tournament (src/modes/bracket.js) or null; the match of it that is being played: { id, sim: nobody watches, all: go on with the next }
export function cupTo(v) { return (cup = v); }
export function cupNowTo(v) { return (cupNow = v); }
export let debugHitboxes = false;
export function debugHitboxesTo(v) { return (debugHitboxes = v); }
export let bindSet = '1p', bindCapture = null, controlsOpen = false;
export function bindSetTo(v) { return (bindSet = v); }
export function bindCaptureTo(v) { return (bindCapture = v); }
export function controlsOpenTo(v) { return (controlsOpen = v); }
// M3-UNL-01: secret fighters and hats. A secret fighter is on no list until it is open; dare = the one this match is against (null in every other match).
export let dare = null;
export function dareTo(v) { return (dare = v); }
export const PRESENT = { on: true, mute: false };   // on = what the match says becomes light and sound; mute = only light (a clip is being made)
// The last boss's entrance (M3-BOSS-02): a picture before the countdown (what it shows: src/modes/boss.js sceneAt). It stands outside the match: no clock runs, nothing is recorded, no snapshot and no replay knows it.
export let entrance = null, entranceSeen = false;   // (exact names) { t, held (a pad button was down already) }; it runs once per visit to the page, any key, tap or button ends it
export function entranceTo(v) { return (entrance = v); }
export function entranceSeenTo(v) { return (entranceSeen = v); }
export let screen = null, kbNav = false, settingTab = 'controls', recordOf = 'all', recordWho = '';   // M3-UI-01 (exact name): the open versus screen (src/ui/screens.js) or null; the highlight follows the arrow keys
export function screenTo(v) { return (screen = v); }
export function kbNavTo(v) { return (kbNav = v); }
export function settingTabTo(v) { return (settingTab = v); }
export function recordOfTo(v) { return (recordOf = v); }
export function recordWhoTo(v) { return (recordWho = v); }
export let menuSel = 0, menuSelState = null, prevNav = { up: false, down: false, a: false, b: false }, padMenuLock = false;
export function menuSelTo(v) { return (menuSel = v); }
export function menuSelStateTo(v) { return (menuSelState = v); }
export function prevNavTo(v) { return (prevNav = v); }
export function padMenuLockTo(v) { return (padMenuLock = v); }

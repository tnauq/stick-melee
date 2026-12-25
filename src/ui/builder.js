// The stage builder (ROADMAP M5-STG-01): the shelf with the stages one has built, and the table they are built on. What a plan is, how it is put right, packed and played: src/sim/plan.js.
import { Math } from '../sim/exact.js';
import { STAGE_KEYS } from '../sim/tables.js';
import { PLANS_KEY } from '../data/save.js';
import { STAGES } from '../data/stages.js';
import { SLOT_COLORS } from '../sim/lineup.js';
import { cleanPlan, layPlan, layText, newPlan, packPlan, PLAN_DEPTHS, PLAN_KINDS, PLAN_LOOKS, PLAN_MAX, PLAN_NAME, PLAN_PACES, PLAN_UNIT, planName, readPlan, surfaceAt } from '../sim/plan.js';
import { presetOf, presetRules } from '../sim/rules.js';
import { currentStage, currentStageTo, getPlatforms, matchState, platformsTo, settings, stageBox } from '../sim/world.js';
import { lobby } from '../net/party.js';
import { MUSIC, SFX } from '../audio/sound.js';
import { btn, screenHead } from './screens.js';
import { LETTERS } from './letters.js';
import { $, bindTap, cssH, cssW, ctx, cycle, hand, isTouch, many, show } from './page.js';
import { screen } from './now.js';
import { isOpen, matchRules, saveSettings } from './saves.js';
import { startMatch } from './flow.js';
import { askWord, copyText, netStage, sendText } from './lounge.js';
import { openScreen, refreshScreen, setRules } from './rooms.js';
import { picTo } from './pictures.js';
import { tr } from './words.js';

const SHELF_MAX = 24, KIND_WORDS = { plain: 'Plain', springy: 'Springy', left: 'Belt to the left', right: 'Belt to the right', sinks: 'Gives way', drops: 'Drops under two' }, GO_WORDS = ['Stands still', 'To and fro', 'Up and down'], DEEP_WORDS = ['Thin', 'Thick', 'Deep', 'Very deep'], KIND_MARKS = { springy: '#ff8ac0', left: '#ffd23f', right: '#ffd23f', sinks: '#8fe0ff', drops: '#ff8a3a' };
export const plans = { L: null, sel: 0, note: '', gone: -1 };   // (exact name) the shelf: L = the packed plans (null = not read yet), sel = which one is marked, gone = which one was asked about before it goes
export const build = { p: null, sel: -1, edges: false, past: [], at: -1, cam: null, drag: null, fingers: new Map(), pinch: null, note: '', saved: '', sure: false, trial: false, given: false, ask: 'look', loud: false };   // (exact name) p = the plan on the table, sel = the piece in hand (-1 = none), at = its place on the shelf (-1 = a new one), past = what undo goes back to, saved = as it was kept last, trial = the match that runs is a try-out, given = it came with a link, ask = what the screen `looks` is for: 'look' or 'tune', loud = another music than the title's plays
const lookName = k => (k === 'targets' ? 'Blueprint' : k === 'camp' ? 'The Camp' : STAGES[k].name), code = () => packPlan(onTable()), onTable = () => build.p || (build.p = newPlan());
export const openLooks = () => PLAN_LOOKS.filter(k => !STAGE_KEYS.includes(k) || isOpen(k));   // (exact name) the sceneries one can choose: of a stage that is still shut nothing is shown
export function readPlans() { if (plans.L) return plans.L; plans.L = []; try { putPlans(JSON.parse(localStorage.getItem(PLANS_KEY) || '[]')); } catch (e) { /* nothing kept */ } return plans.L; }   // (exact names)
export function putPlans(L) { plans.L = (Array.isArray(L) ? L : []).filter(t => readPlan(t)).slice(0, SHELF_MAX); }   // from a save file, or from this device
export function writePlans() { try { localStorage.setItem(PLANS_KEY, JSON.stringify(plans.L)); } catch (e) { /* only this visit remembers */ } }

// ---- the shelf
export function plansHtml() {
  return screenHead('pl-back', 'My stages', btn('pl-new', 'New stage')) + '<div class="desc" id="pl-none">Build a stage of your own: ground, platforms, slopes, pieces that move, spring or give way. Play on it here or online, and send it to anybody as a link.</div>'
    + `<div id="pl-grid">${Array.from({ length: SHELF_MAX }, (_, i) => `<button id="pl-${i}" class="hidden"><canvas id="pl-i${i}" width="320" height="180"></canvas><span id="pl-n${i}" translate="no"></span></button>`).join('')}</div>`
    + `<div class="desc" id="pl-note" aria-live="polite"></div><div class="row s-foot">${btn('pl-del', 'Delete')}${btn('pl-link', 'Send a link')}${btn('pl-edit', 'Change')}${btn('pl-play', 'Play here', 'big')}</div>`;
}
export function plansItems() { return ['pl-play', 'pl-edit', 'pl-link', 'pl-del', ...Array.from({ length: SHELF_MAX }, (_, i) => 'pl-' + i), 'pl-new', 'pl-back']; }
export function refreshPlans() {   // (exact name)
  const L = readPlans(), n = L.length, room = lobby.state === 'room', T = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; }; plans.sel = Math.max(0, Math.min(n - 1, plans.sel)); show('pl-none', !n); show('pl-grid', !!n); T('pl-note', plans.note); show('pl-play', !!n); ['pl-del', 'pl-link', 'pl-edit'].forEach(id => show(id, !!n && !room)); show('pl-new', n < SHELF_MAX && !room);   // in a room online one only picks: nobody waits for a carpenter
  T('pl-del', n && plans.gone === plans.sel ? 'Really delete?' : 'Delete'); for (let i = 0; i < SHELF_MAX; i++) { show('pl-' + i, i < n); if (i >= n) continue; planPic('pl-i' + i, L[i]); T('pl-n' + i, readPlan(L[i]).name); const e = $('pl-' + i); if (e && e.classList) e.classList.toggle('cur', i === plans.sel); }
}
export function planPic(id, text) {   // (exact name) a drawing of the plan: its shapes on blue paper
  const c = picTo(id, 'plan ' + text), p = c && readPlan(text); if (!p) return; const W = c.canvas ? c.canvas.width : 320, H = c.canvas ? c.canvas.height : 180, all = p.P.flatMap(q => [[q.x - q.w / 2 - (q.go === 1 ? q.far * 2 : 0), q.y], [q.x + q.w / 2 + (q.go === 1 ? q.far * 2 : 0), surfaceAt(q, q.x + q.w / 2)], [q.x, q.y + (q.go === 2 ? q.far * 2 : 0)]]), side = k => all.map(a => a[k]), x0 = Math.min(...side(0)), x1 = Math.max(...side(0)), y0 = Math.min(...side(1)) - 10, y1 = Math.max(...side(1)) + 12, k = Math.min(W * 0.84 / (x1 - x0), H * 0.76 / (y1 - y0)), X = x => W / 2 + (x - (x0 + x1) / 2) * k, Y = y => H / 2 - (y - (y0 + y1) / 2) * k;
  c.fillStyle = '#16305f'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(160, 200, 255, 0.16)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < W; i += W / 16) { c.moveTo(i, 0); c.lineTo(i, H); } for (let i = 0; i < H; i += H / 9) { c.moveTo(0, i); c.lineTo(W, i); } c.stroke();
  p.P.slice().sort((a, b) => b.solid - a.solid).forEach(q => { const l = q.x - q.w / 2, r = q.x + q.w / 2, d = q.solid ? PLAN_DEPTHS[q.deep] / PLAN_UNIT : 1.6, b = surfaceAt(q, r); c.beginPath(); c.moveTo(X(l), Y(q.y)); c.lineTo(X(r), Y(b)); c.lineTo(X(r), Y(Math.min(b, q.y) - d)); c.lineTo(X(l), Y(Math.min(b, q.y) - d)); c.closePath(); c.fillStyle = q.solid ? '#3f6fc0' : '#dfe9ff'; c.fill(); c.beginPath(); c.moveTo(X(l), Y(q.y)); c.lineTo(X(r), Y(b)); c.strokeStyle = KIND_MARKS[q.kind] || '#ffffff'; c.lineWidth = Math.max(2.5, W / 110); c.stroke(); });
}
function openBuild(p, at) { Object.assign(build, { p, sel: -1, edges: false, past: [], at, cam: null, drag: null, pinch: null, note: '', saved: at >= 0 ? packPlan(p) : '', sure: false, given: false }); build.fingers.clear(); layTable(); openScreen('build'); }   // (exact name)
function freshPlan() { const p = newPlan(), n = readPlans().length; p.name = tr(p.name); if (n) p.name += ' ' + (n + 1); return p; }
function playHere(text) {   // (exact name) the next match is on this one: here, or in the room online. A built stage is never legal in Competitive, so picking one puts those rules back to Casual
  if (lobby.state === 'room' && lobby.host) { netStage('own', text); return; } Object.assign(settings, { stage: 'own', plan: text }); delete settings.rndStage; if (presetOf(matchRules()) === 'competitive') setRules(presetRules('casual')); saveSettings(); openScreen('setup');
}
function sendPlan(text) {   // (exact name)
  const n = typeof navigator !== 'undefined' ? navigator : {}, url = location.href.split(/[?#]/)[0] + '#s=' + text, w = isTouch && n.share ? '' : 'The link is copied. Whoever opens it can play on this stage and keep it.'; if (isTouch && n.share) sendText('A stage for Stick Melee: ' + readPlan(text).name, url); else copyText(url); if (screen === 'build') build.note = w; else plans.note = w; refreshScreen();
}
export let given = null;   // (exact name) what came with the address: a packed plan, '' = a damaged one, null = nothing
export function stageAddress() {   // (exact name) #s=... : at the start, and when a link is pasted into a page that is open already
  if (typeof location === 'undefined' || !/^#s=/.test(location.hash || '')) return; const text = location.hash.slice(3); given = readPlan(text) ? text : ''; if (typeof history !== 'undefined') history.replaceState(null, '', location.href.split('#')[0]); if (matchState === 'menu' && screen !== 'start') openGiven(); else refreshScreen();
}
export function openGiven() {   // (exact name) it lies on the table until it is kept
  const q = given; given = null; if (!q) { plans.note = 'That stage is damaged. Copy the whole link.'; openScreen('plans'); return; } openBuild(readPlan(q), -1); build.given = true; build.note = 'Somebody has built this for you. Try it, change it, or keep it.'; refreshBuild();
}

// ---- the table
function layTable() { layPlan(onTable()); currentStageTo('own'); platformsTo(getPlatforms()); }
const WX = x => stageBox().x + stageBox().w / 2 + x * PLAN_UNIT, WY = y => stageBox().y - y * PLAN_UNIT;   // from the plan's units to the match's
function wholeStage() { const P = onTable().P, l = Math.min(...P.map(q => q.x - q.w / 2 - (q.go === 1 ? q.far * 2 : 0))) - 14, r = Math.max(...P.map(q => q.x + q.w / 2 + (q.go === 1 ? q.far * 2 : 0))) + 14, b = Math.min(...P.map(q => q.y - (q.go === 2 ? q.far * 2 : 0))) - 16, t = Math.max(...P.map(q => q.y + (q.go === 2 ? q.far * 2 : 0))) + 14; return look4(l, r, b, t); }
function look4(l, r, b, t) { const free = Math.max(0.35, 1 - (cssW < 720 && cssH > cssW ? 260 : 150) * Math.max(1, (settings.uiScale || 100) / 100) / cssH); return { x: WX((l + r) / 2), y: WY((b + t) / 2), h: Math.max((t - b) * PLAN_UNIT / free, (r - l) * PLAN_UNIT * cssH / cssW, 420) }; }   // the bars above and below take their part of the picture
const tableView = () => build.cam || (build.cam = wholeStage());
export function buildCamera() { const C = tableView(), s = cssH / C.h; return { s, ox: cssW / 2 - C.x * s, oy: cssH * 0.5 - C.y * s }; }   // (exact name)
export function buildHtml() {
  const step = (id, name) => `<span class="bd-step" id="${id}">${btn(id + '-', '&minus;', '', 'Less: ' + name)}<b><small>${name}</small><i id="${id}v"></i></b>${btn(id + '+', '+', '', 'More: ' + name)}</span>`;
  return `<div class="bd-top">${btn('bd-back', 'Back')}<button id="bd-name" translate="no"></button><s></s>${btn('bd-undo', 'Undo')}${btn('bd-try', 'Try it')}${btn('bd-save', 'Keep')}</div><div id="bd-note" aria-live="polite"></div><u></u>`
    + `<div class="bd-low" id="bd-all">${btn('bd-ground', '+ Ground')}${btn('bd-plat', '+ Platform')}${btn('bd-look', '')}${btn('bd-tune', '')}${btn('bd-edges', '')}${btn('bd-link', 'Send a link')}</div>`
    + `<div class="bd-low hidden" id="bd-one">${step('bd-w', 'Width')}${step('bd-s', 'Slope')}${btn('bd-kind', '')}${btn('bd-go', '')}${step('bd-far', 'Distance')}${step('bd-pace', 'Round trip')}${btn('bd-deep', '')}${btn('bd-copy', 'Copy')}${btn('bd-flip', 'Mirror')}${btn('bd-del', 'Delete')}${btn('bd-done', 'Done')}</div>`;
}
const TABLE_ITEMS = ['bd-try', 'bd-save', 'bd-undo', 'bd-name', 'bd-back', 'bd-ground', 'bd-plat', 'bd-look', 'bd-tune', 'bd-edges', 'bd-link'], PIECE_ITEMS = ['bd-w-', 'bd-w+', 'bd-s-', 'bd-s+', 'bd-kind', 'bd-go', 'bd-far-', 'bd-far+', 'bd-pace-', 'bd-pace+', 'bd-deep', 'bd-copy', 'bd-flip', 'bd-del', 'bd-done'];
export function buildItems() { const q = build.sel >= 0 && onTable().P[build.sel]; return q ? [...PIECE_ITEMS.filter(id => q.go || !/far|pace/.test(id)), ...TABLE_ITEMS.slice(0, 5)] : TABLE_ITEMS; }
export function refreshBuild() {   // (exact name)
  const p = onTable(), q = p.P[build.sel], T = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; }, mark = (id, c, on) => { const e = $(id); if (e && e.classList) e.classList.toggle(c, !!on); }, main = build.sel === 0, now = code(), full = p.P.length >= PLAN_MAX; if (currentStage !== 'own' || STAGES.own.code !== now) layTable();
  show('bd-all', !q); show('bd-one', !!q); T('bd-name', p.name); T('bd-save', build.saved === now ? 'Kept' : 'Keep'); mark('bd-undo', 'mute', !build.past.length); mark('bd-save', 'mute', build.saved === now); mark('bd-save', 'big', build.saved !== now);
  T('bd-note', build.note || (!q ? (build.edges ? 'Whoever flies over these lines is out. Drag them.' : p.P.length === 3 && !build.past.length ? (isTouch ? 'Tap a piece to change it, drag it or its ends. Two fingers move the picture.' : 'Click a piece to change it, drag it or its ends. Drag the picture to move it, the wheel brings it closer.') : '') : hand === 'keys' && !isTouch ? 'Arrows: move.  - and +: width.  Q and E: slope.  Tab: next piece.  Z: undo.' : ''));
  if (!q) { T('bd-look', 'Scenery: ' + lookName(p.look)); T('bd-tune', 'Music: ' + (p.tune ? lookName(p.tune) : 'the same')); T('bd-edges', build.edges ? 'Blast lines: done' : 'Blast lines'); mark('bd-edges', 'cur', build.edges); ['bd-ground', 'bd-plat', 'bd-look', 'bd-tune', 'bd-link'].forEach(id => show(id, !build.edges)); mark('bd-ground', 'mute', full); mark('bd-plat', 'mute', full); return; }
  T('bd-wv', String(q.w)); T('bd-sv', q.slope ? (q.slope > 0 ? '\\ ' : '/ ') + Math.abs(q.slope) : 'flat'); T('bd-kind', KIND_WORDS[q.kind]); T('bd-go', GO_WORDS[q.go]); show('bd-go', !main); T('bd-farv', String(q.far)); show('bd-far', q.go > 0); T('bd-pacev', PLAN_PACES[q.pace] / 60 + ' s'); show('bd-pace', q.go > 0); T('bd-deep', DEEP_WORDS[q.deep]); show('bd-deep', q.solid); show('bd-copy', !full); show('bd-del', !main); show('bd-flip', !main);
}
const standing = (p, i) => p.at.map((a, k) => k).filter(k => { const q = p.P[i], [x, y] = p.at[k]; return Math.abs(x - q.x) <= q.w / 2 && Math.abs(y - surfaceAt(q, x)) < 1; });   // who begins on this piece
function shiftPiece(p, i, dx, dy, on = standing(p, i)) { const q = p.P[i]; q.x += dx; q.y += dy; on.forEach(k => { p.at[k] = [p.at[k][0] + dx, p.at[k][1] + dy]; }); }   // (exact name) whoever begins on it goes along
function change(f, keep) {   // (exact name) one step of work: f changes a copy of the plan; what comes out is put right and laid on the table. keep = part of a longer movement: undo goes back to before it
  const was = code(), p = JSON.parse(JSON.stringify(build.p)); f(p, p.P[build.sel]); const n = cleanPlan(p); if (!n) return; if (packPlan(n) === was) return; if (!keep) remember(was); build.p = n; if (build.sel >= n.P.length) build.sel = -1; build.note = ''; build.sure = false; layTable(); if (!keep) SFX.key(1); refreshBuild();
}
function remember(was) { if (build.past[build.past.length - 1] !== was) build.past.push(was); if (build.past.length > 80) build.past.shift(); }
export function undoBuild() { let t = ''; const now = code(); while (build.past.length && (t = build.past.pop()) === now) t = ''; if (!t) return; build.p = readPlan(t); if (build.sel >= build.p.P.length) build.sel = -1; build.note = ''; SFX.key(0.9); refreshBuild(); }   // (exact name)
const handOn = i => { build.sel = i; build.edges = false; build.note = ''; refreshBuild(); };   // take a piece in hand, or lay it down (-1)
function addPiece(solid) {   // (exact name) in the middle of what one sees, where nothing is yet
  const n = onTable().P.length; if (n >= PLAN_MAX) { build.note = 'Sixteen pieces are the most.'; refreshBuild(); return; } const C = tableView(), x = Math.round((C.x - WX(0)) / PLAN_UNIT), y = Math.round((WY(0) - C.y) / PLAN_UNIT) + 4;
  change(p => { let at = [x, y]; for (let i = 0; i < 12 && p.P.some(q => Math.abs(q.x - at[0]) < (q.w + 20) / 2 && Math.abs(surfaceAt(q, at[0]) - at[1]) < 9); i++) at = [x, y + (i + 1) * 5]; p.P.push({ solid, x: at[0], y: at[1], w: solid ? 30 : 20, deep: 0 }); }); if (build.p.P.length > n) handOn(n);
}
const one = f => () => { if (build.sel >= 0) change((p, q) => f(q, p)); }, turned = k => ({ left: 'right', right: 'left' }[k] || k);
function copyPiece() { const n = build.p.P.length; if (n >= PLAN_MAX || build.sel < 0) return; change((p, q) => { const o = Object.assign({}, q); if (Math.abs(q.x) >= 4) Object.assign(o, { x: -q.x, y: Math.round(surfaceAt(q, q.x + q.w / 2)), slope: -q.slope, kind: turned(q.kind) }); else o.y += 12; p.P.push(o); }); if (build.p.P.length > n) handOn(n); }   // (exact name) the copy goes to the other side: most stages are the same on both
const flipPiece = one(q => { const y = Math.round(surfaceAt(q, q.x + q.w / 2)); Object.assign(q, { x: -q.x, y, slope: -q.slope, kind: turned(q.kind) }); });
function dropPiece() { const i = build.sel; if (i === 0) { build.note = 'The main ground stays: whoever is knocked out comes back over it.'; refreshBuild(); return; } if (i > 0) { change(p => { p.P.splice(i, 1); }); handOn(-1); } }
function keepPlan() {   // (exact name) onto the shelf
  const L = readPlans(), t = code(), old = L[build.at]; if (t === build.saved) return; if (old) L[build.at] = t; else if (L.length >= SHELF_MAX) { build.note = 'The shelf is full. Delete a stage first.'; refreshBuild(); return; } else { L.push(t); build.at = L.length - 1; } if (old && settings.stage === 'own' && settings.plan === old) { settings.plan = t; saveSettings(); }
  Object.assign(build, { saved: t, sure: false, given: false, note: 'Kept under "My stages".' }); plans.sel = build.at; writePlans(); SFX.twinkle(); refreshBuild();
}
export function tryPlan() { startMatch({ mode: 'training', stage: 'own', plan: code(), trial: true }); }   // (exact name) in the training nobody loses anything; its menu leads back to the table
function nameIt() { const put = t => { if (planName(t)) change(p => { p.name = planName(t); }); }; if (hand === 'pad') { askWord({ title: 'Name', note: 'What is it called?', size: PLAN_NAME, set: LETTERS, back: 'build', done: t => { put(t); openScreen('build'); } }); return; } const t = typeof prompt === 'function' ? prompt('What is it called?', build.p.name) : null; if (t !== null) put(t); }
export function hushTune() { if (!build.loud) return; build.loud = false; MUSIC.start('title'); }   // (exact name) the music one has listened to makes room for the title's again
export function stepOut() {   // (exact name) one step back: from the blast lines, from the piece in hand, from the table; what is not kept is asked about once
  if (build.edges || build.sel >= 0) { build.edges = false; handOn(-1); return; } if ((build.past.length || build.given) && build.saved !== code() && !build.sure) { build.sure = true; build.note = 'This is not kept yet. Once more to leave it behind.'; SFX.key(0.7); refreshBuild(); return; } build.drag = null; build.fingers.clear(); openScreen('plans');
}

// ---- whose scenery, whose music
export function looksHtml() { return screenHead('bl-back', '<span id="bl-title"></span>', btn('bl-same', 'As the scenery')) + `<div id="bl-grid">${PLAN_LOOKS.map(k => `<button id="bl-${k}"><canvas id="bl-i-${k}" width="320" height="180"></canvas><span>${lookName(k)}</span></button>`).join('')}</div>`; }
export function looksItems() { return [...PLAN_LOOKS.map(k => 'bl-' + k), 'bl-same', 'bl-back']; }
export function refreshLooks() {   // (exact name)
  const p = onTable(), tune = build.ask === 'tune', now = tune ? p.tune : p.look, L = openLooks(), e = $('bl-title'); if (e) e.textContent = tune ? 'Music' : 'Scenery'; show('bl-same', tune); many('bl-grid', L.length - 7); PLAN_LOOKS.forEach(k => { show('bl-' + k, L.includes(k)); const b = $('bl-' + k); if (b && b.classList) b.classList.toggle('cur', k === now); }); const b = $('bl-same'); if (b && b.classList) b.classList.toggle('cur', tune && !now);
}
function pickLook(k) { if (k && !openLooks().includes(k)) return; if (build.ask === 'look') { change(p => { p.look = k; }); openScreen('build'); return; } change(p => { p.tune = k; }); build.loud = true; MUSIC.start(k || build.p.look); refreshScreen(); }   // (exact name) the scenery is seen at once behind the table; the music plays, and one can go on listening

// ---- hands
const tableAt = (x, y) => { const C = buildCamera(); return [(x - C.ox) / C.s, (y - C.oy) / C.s]; }, unitAt = (x, y) => { const [a, b] = tableAt(x, y); return [(a - WX(0)) / PLAN_UNIT, (WY(0) - b) / PLAN_UNIT]; };
export function takeAt(u, v) {   // (exact name) what is there, in the plan's units: { what: 'end' | 'start' | 'piece' | 'edge' | 'sky', i, side }
  const R = (isTouch ? 30 : 16) / buildCamera().s / PLAN_UNIT, p = onTable(), P = p.P, B = p.blast; if (build.edges) { const D = [Math.abs(u + B[0]), Math.abs(u - B[1]), Math.abs(v - B[2]), Math.abs(v + B[3])], i = D.indexOf(Math.min(...D)); return D[i] < R * 1.6 ? { what: 'edge', i } : { what: 'sky' }; }
  const q = P[build.sel]; if (q) for (const side of [-1, 1]) { const x = q.x + side * q.w / 2; if (Math.hypot(u - x, v - surfaceAt(q, x)) < R) return { what: 'end', i: build.sel, side }; }
  const s = p.at.map(([a, b], i) => [Math.hypot(u - a, v - b - 5), i]).sort((a, b) => a[0] - b[0])[0]; if (s[0] < Math.max(2.4, R * 0.7)) return { what: 'start', i: s[1] };
  const L = P.map((o, i) => { const over = Math.max(0, Math.abs(u - o.x) - o.w / 2), top = surfaceAt(o, Math.max(o.x - o.w / 2, Math.min(o.x + o.w / 2, u))), d = o.solid ? PLAN_DEPTHS[o.deep] / PLAN_UNIT : 1.5, off = v > top ? v - top : v < top - d ? top - d - v : 0; return { i, d: Math.hypot(over, off) + (o.solid ? 0.4 : 0) - (i === build.sel ? 0.2 : 0) }; }).sort((a, b) => a.d - b.d)[0]; return L.d < R * 0.8 ? { what: 'piece', i: L.i } : { what: 'sky' };
}
export function buildDown(id, x, y) {   // (exact names) a finger or the mouse, in pixels of the page
  build.fingers.set(id, [x, y]); if (build.fingers.size > 1) { build.drag = null; build.pinch = null; return; } const [u, v] = unitAt(x, y), T = takeAt(u, v), p = build.p; build.drag = Object.assign(T, { from: [x, y], u, v, was: code(), p: JSON.stringify(p), moved: false }); if (T.what === 'piece' && build.sel !== T.i) { SFX.key(1.1); handOn(T.i); }
}
export function buildMove(id, x, y) {
  const F = build.fingers, old = F.get(id); if (!old) return; F.set(id, [x, y]); if (F.size > 1) { const [[ax, ay], [bx, by]] = [...F.values()], d = Math.max(20, Math.hypot(ax - bx, ay - by)), mx = (ax + bx) / 2, my = (ay + by) / 2, W = build.pinch; if (W) { panBuild(W.x - mx, W.y - my); zoomBuild(W.d / d, mx, my); } build.pinch = { d, x: mx, y: my }; return; }
  const D = build.drag; if (!D || (!D.moved && Math.hypot(x - D.from[0], y - D.from[1]) < (isTouch ? 9 : 4))) return; if (!D.moved) { D.moved = true; if (D.what === 'sky') { panBuild(D.from[0] - x, D.from[1] - y); return; } remember(D.was); } if (D.what === 'sky') { panBuild(old[0] - x, old[1] - y); return; }
  const [u, v] = unitAt(x, y), du = Math.round(u - D.u), dv = Math.round(v - D.v), from = JSON.parse(D.p);   // always from how it was when it was taken: nothing adds up
  change(p => {
    Object.assign(p, { at: from.at, blast: from.blast, P: from.P }); if (D.what === 'piece') { shiftPiece(p, D.i, du, dv); return; } if (D.what === 'edge') { p.blast[D.i] = Math.round([-u, u, v, -v][D.i]); return; } if (D.what === 'start') { const X = Math.round(u); if (p.P.some(q => !q.go && Math.abs(X - q.x) <= q.w / 2)) p.at[D.i] = [X, Math.round(v - 5)]; return; }
    const q = p.P[D.i], on = standing(p, D.i), end = q.x + D.side * q.w / 2, still = q.x - D.side * q.w / 2, level = surfaceAt(q, still), w = Math.max(D.i ? 6 : 25, Math.min(150, Math.round(D.side * (Math.round(end + du) - still)))), rise = surfaceAt(q, end) + dv; if (Math.abs(dv) > 2 || q.slope) q.slope = Math.max(-7, Math.min(7, Math.round(D.side * (level - rise) / w * 10))); q.w = w; q.x = Math.round(still + D.side * w / 2); q.y = Math.round(D.side > 0 ? level : level + w * q.slope / 10);   // the other end stays where it is; pulled up or down the piece becomes a slope
    on.forEach(k => { const X = Math.max(q.x - w / 2 + 1, Math.min(q.x + w / 2 - 1, p.at[k][0])); p.at[k] = [Math.round(X), Math.round(surfaceAt(q, X))]; });
  }, true);
}
export function buildUp(id) { build.fingers.delete(id); build.pinch = null; const D = build.drag; build.drag = null; if (D && D.what === 'sky' && !D.moved && !build.edges) handOn(-1); else if (D) refreshBuild(); }
const panBuild = (dx, dy) => { const C = tableView(), s = cssH / C.h; C.x += dx / s; C.y += dy / s; };
export function zoomBuild(k, x, y) { const C = tableView(), a = tableAt(x, y); C.h = Math.max(260, Math.min(4200, C.h * k)); const b = tableAt(x, y); C.x += a[0] - b[0]; C.y += a[1] - b[1]; }   // (exact name) the place under the fingers stays there
export function buildKey(key, shift, ctrl) {   // (exact name) true = used
  if (ctrl) { if (key !== 'KeyZ') return false; undoBuild(); return true; } const n = shift ? 5 : 1, S = build.sel >= 0, M = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, n], ArrowDown: [0, -n] }[key]; if (S && M) { change(p => shiftPiece(p, build.sel, ...M)); return true; }
  const O = { Tab: () => nextPiece(shift ? -1 : 1), Escape: stepOut, KeyZ: undoBuild, KeyN: () => addPiece(false), KeyG: () => addPiece(true), KeyT: tryPlan, Home: () => { build.cam = null; } }[key] || (S ? { Minus: one(q => { q.w -= 2 * n; }), NumpadSubtract: one(q => { q.w -= 2 * n; }), Equal: one(q => { q.w += 2 * n; }), NumpadAdd: one(q => { q.w += 2 * n; }), KeyQ: one(q => { q.slope--; }), KeyE: one(q => { q.slope++; }), KeyK: PIECE_TAPS['bd-kind'], KeyM: PIECE_TAPS['bd-go'], KeyB: PIECE_TAPS['bd-deep'], KeyC: copyPiece, KeyX: flipPiece, Delete: dropPiece, Backspace: dropPiece }[key] : null); if (!O) return false; O(); return true;
}
export function nextPiece(d) { const n = onTable().P.length; SFX.key(1.1); handOn(build.sel < 0 ? (d > 0 ? 0 : n - 1) : (build.sel + d + n) % n); }   // (exact name)
const padTable = { l: false, r: false, x: false, on: [0, 0, 0] };
export function buildPad(pads) {   // (exact name) beside the buttons, which a pad walks through as on every screen: L and R take the next piece, the right stick moves it, the triggers make it narrower and wider, X undoes
  const gp = Array.prototype.find.call(pads || [], Boolean), v = i => (gp.buttons && gp.buttons[i] ? Math.max(gp.buttons[i].value || 0, gp.buttons[i].pressed ? 1 : 0) : 0), ax = i => { const x = (gp.axes && gp.axes[i]) || 0; return Math.abs(x) > 0.3 ? x : 0; }; if (!gp) return; const Q = padTable, was = { ...Q }; Object.assign(Q, { l: v(4) > 0.5, r: v(5) > 0.5, x: v(2) > 0.5 }); if (Q.l && !was.l) nextPiece(-1); if (Q.r && !was.r) nextPiece(1); if (Q.x && !was.x) undoBuild();
  const z = v(7) - v(6); if (build.sel < 0) { if (ax(2) || ax(3)) panBuild(ax(2) * 9, ax(3) * 9); if (Math.abs(z) > 0.3) zoomBuild(1 - z * 0.02, cssW / 2, cssH / 2); return; } [ax(2) * 0.35, -ax(3) * 0.35, Math.abs(z) > 0.3 ? z * 0.3 : 0].forEach((d, i) => { Q.on[i] += d; }); const d = Q.on.map(k => Math.trunc(k)); if (d.some(Boolean)) { Q.on = Q.on.map((k, i) => k - d[i]); change((p, q) => { shiftPiece(p, build.sel, d[0], d[1]); q.w += d[2] * 2; }); }
}
const PIECE_TAPS = {   // what the buttons of a piece do
  'bd-w-': one(q => { q.w -= 2; }), 'bd-w+': one(q => { q.w += 2; }), 'bd-s-': one(q => { q.slope--; }), 'bd-s+': one(q => { q.slope++; }), 'bd-far-': one(q => { q.far--; }), 'bd-far+': one(q => { q.far++; }), 'bd-pace-': one(q => { q.pace--; }), 'bd-pace+': one(q => { q.pace++; }), 'bd-kind': one((q, p) => { q.kind = cycle(q === p.P[0] ? ['plain', 'left', 'right'] : PLAN_KINDS, q.kind); }), 'bd-go': one((q, p) => { if (q !== p.P[0]) { q.go = (q.go + 1) % 3; if (!q.far) Object.assign(q, { far: 6, pace: 3 }); } }), 'bd-deep': one(q => { if (q.solid) q.deep = (q.deep + 1) % 4; }),
  'bd-copy': copyPiece, 'bd-flip': flipPiece, 'bd-del': dropPiece, 'bd-done': () => handOn(-1),
};

// ---- what one sees of it: over the stage, which render() has drawn already
export function drawBuild() {   // (exact name)
  const p = onTable(), S = STAGES.own, k = 1 / buildCamera().s, B = p.blast; if (!S || !S.main) return; ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; const line = (L, col, w, dash) => { ctx.setLineDash(dash ? dash.map(v => v * k) : []); ctx.beginPath(); L.forEach(([x, y], i) => (i ? ctx.lineTo(WX(x), WY(y)) : ctx.moveTo(WX(x), WY(y)))); ctx.strokeStyle = col; ctx.lineWidth = w * k; ctx.stroke(); };
  ctx.beginPath(); for (let i = -B[0] + B[0] % 10; i <= B[1]; i += 10) { ctx.moveTo(WX(i), WY(B[2])); ctx.lineTo(WX(i), WY(-B[3])); } for (let i = -B[3] + B[3] % 10; i <= B[2]; i += 10) { ctx.moveTo(WX(-B[0]), WY(i)); ctx.lineTo(WX(B[1]), WY(i)); } ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)'; ctx.lineWidth = k; ctx.stroke(); line([[0, B[2]], [0, -B[3]]], 'rgba(255, 255, 255, 0.22)', 1.5, [3, 7]);
  const E = build.edges; line([[-B[0], B[2]], [B[1], B[2]], [B[1], -B[3]], [-B[0], -B[3]], [-B[0], B[2]]], E ? '#ff5a5a' : 'rgba(255, 90, 90, 0.45)', E ? 5 : 2.5, [16, 10]); if (E) [[-B[0], (B[2] - B[3]) / 2], [B[1], (B[2] - B[3]) / 2], [(B[1] - B[0]) / 2, B[2]], [(B[1] - B[0]) / 2, -B[3]]].forEach(([x, y]) => knob(x, y, 13, '#ff5a5a', k));
  p.P.forEach((q, i) => {
    const l = q.x - q.w / 2, r = q.x + q.w / 2, a = q.y, b = surfaceAt(q, r), d = q.solid ? PLAN_DEPTHS[q.deep] / PLAN_UNIT : 1.5, on = i === build.sel, box = (x, y) => [[l + x, a + y], [r + x, b + y], [r + x, Math.min(a, b) - d + y], [l + x, Math.min(a, b) - d + y], [l + x, a + y]], col = on ? '#ffd23f' : 'rgba(255, 255, 255, 0.75)';
    if (q.go) { const [x, y] = q.go === 1 ? [q.far * 2, 0] : [0, q.far * 2]; for (const z of [-1, 1]) line(box(x * z, y * z), on ? 'rgba(255, 210, 63, 0.6)' : 'rgba(255, 255, 255, 0.35)', 2, [7, 7]); line([[q.x - x, (a + b) / 2 - y], [q.x + x, (a + b) / 2 + y]], on ? '#ffd23f' : 'rgba(255, 255, 255, 0.5)', 2.5, [2, 8]); }
    line(box(0, 0), col, on ? 3 : 1.5); line([[l, a], [r, b]], KIND_MARKS[q.kind] || col, on ? 5 : 3.5); kindMark(q, k); if (q.solid) { const own = i ? S.bodies[p.P.slice(1, i).filter(o => o.solid).length] : S.main; [l, r].forEach((x, j) => { if (own.ledges[j]) { const y = surfaceAt(q, x), o = j ? 1 : -1; line([[x - o * 1.4, y], [x + o * 0.5, y], [x + o * 0.5, y - 1.7]], '#7ff0b0', 4); } }); }
  });
  p.at.forEach(([x, y], i) => { line([[x, y], [x, y + 3.6]], SLOT_COLORS[i], 3); knob(x, y + 5, 11, SLOT_COLORS[i], k); ctx.fillStyle = '#0b0e22'; ctx.font = `800 ${13 * k}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), WX(x), WY(y + 5) + k); });
  const q = p.P[build.sel]; if (q) for (const z of [-1, 1]) { const x = q.x + z * q.w / 2; knob(x, surfaceAt(q, x), isTouch ? 13 : 9, '#ffd23f', k); } ctx.restore();
}
function knob(x, y, r, col, k) { ctx.setLineDash([]); ctx.beginPath(); ctx.arc(WX(x), WY(y), r * k, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#0b0e22'; ctx.lineWidth = 3 * k; ctx.stroke(); }   // something to take hold of
function kindMark(q, k) {   // (exact name) what a piece does, at a glance
  const c = KIND_MARKS[q.kind], n = Math.max(2, Math.floor(q.w / 7)), z = 7 * k; if (!c) return; ctx.setLineDash([]); ctx.strokeStyle = c; ctx.lineWidth = 3 * k; ctx.beginPath(); const path = L => L.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
  for (let i = 0; i < n; i++) { const u = q.x - q.w / 2 + q.w * (i + 0.5) / n, x = WX(u), y = WY(surfaceAt(q, u)), o = q.kind === 'left' ? -z : z; if (q.kind === 'springy') path([[x - z, y + 2 * z], [x + z, y + 1.4 * z], [x - z, y + 0.8 * z], [x + z, y + 0.2 * z]]); else if (q.kind === 'left' || q.kind === 'right') path([[x - o, y - 2.4 * z], [x + o * 0.4, y - 1.4 * z], [x - o, y - 0.4 * z]]); else if (q.kind === 'sinks') path([[x - z, y + 0.9 * z], [x, y + 1.9 * z], [x + z, y + 0.9 * z]]); else { path([[x, y + 0.7 * z], [x, y + 1.6 * z]]); path([[x, y + 2.3 * z], [x, y + 2.5 * z]]); } }
  ctx.stroke();
}
export function wireBuilder() {   // once, when the page is there: its buttons and listeners
  layText(settings.plan); if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('hashchange', stageAddress);
  bindTap('g-own', () => { plans.note = ''; plans.gone = -1; openScreen('plans'); }); bindTap('pl-back', () => openScreen('stages')); bindTap('pl-new', () => openBuild(freshPlan(), -1)); for (let i = 0; i < SHELF_MAX; i++) bindTap('pl-' + i, () => { Object.assign(plans, { sel: i, gone: -1, note: '' }); refreshScreen(); });
  const mine = f => () => { const t = readPlans()[plans.sel]; if (t) f(t); }; bindTap('pl-play', mine(playHere)); bindTap('pl-edit', mine(t => openBuild(readPlan(t), plans.sel))); bindTap('pl-link', mine(sendPlan)); bindTap('pl-del', mine(() => { if (plans.gone !== plans.sel) { plans.gone = plans.sel; refreshScreen(); return; } plans.L.splice(plans.sel, 1); plans.gone = -1; writePlans(); refreshScreen(); }));
  bindTap('bd-back', stepOut); bindTap('bd-name', nameIt); bindTap('bd-undo', undoBuild); bindTap('bd-try', tryPlan); bindTap('bd-save', keepPlan); bindTap('bd-ground', () => addPiece(true)); bindTap('bd-plat', () => addPiece(false)); bindTap('bd-link', () => sendPlan(code())); Object.keys(PIECE_TAPS).forEach(id => bindTap(id, PIECE_TAPS[id]));
  bindTap('bd-edges', () => { const on = !build.edges, B = build.p.blast; handOn(-1); build.edges = on; build.cam = on ? look4(-B[0] - 8, B[1] + 8, -B[3] - 4, B[2] + 4) : null; refreshBuild(); });
  const ask = what => () => { build.ask = what; openScreen('looks'); }; bindTap('bd-look', ask('look')); bindTap('bd-tune', ask('tune')); bindTap('bl-back', () => openScreen('build')); bindTap('bl-same', () => pickLook('')); PLAN_LOOKS.forEach(k => bindTap('bl-' + k, () => pickLook(k)));
  const e = $('build'), over = q => q.target && q.target.closest && q.target.closest('button, .bd-low'), on = (type, f) => { if (e && e.addEventListener) e.addEventListener(type, f, { passive: false }); };
  on('pointerdown', q => { if (over(q)) return; q.preventDefault(); if (e.setPointerCapture) try { e.setPointerCapture(q.pointerId); } catch (x) { /* gone already */ } buildDown(q.pointerId, q.clientX, q.clientY); }); on('pointermove', q => { if (build.fingers.has(q.pointerId)) { q.preventDefault(); buildMove(q.pointerId, q.clientX, q.clientY); } }); for (const t of ['pointerup', 'pointercancel']) on(t, q => { if (build.fingers.has(q.pointerId)) buildUp(q.pointerId); });
  on('wheel', q => { if (over(q)) return; q.preventDefault(); zoomBuild(Math.exp(q.deltaY * 0.0012), q.clientX, q.clientY); }); on('contextmenu', q => { if (!over(q)) q.preventDefault(); });
}

// The screens: opening, closing, drawing them anew, and what their buttons do.
import { Math } from '../sim/exact.js';
import { FIGHTER_KEYS, STAGE_KEYS } from '../sim/tables.js';
import { BUILD, VERSION } from '../data/const.js';
import { FIGHTERS } from '../data/fighters.js';
import { ITEM_FREQ, ITEM_TYPES } from '../data/items.js';
import { TRAVEL, VOL_STEPS } from '../data/menus.js';
import { PROFILE_MAX } from '../data/save.js';
import { STAGES } from '../data/stages.js';
import { UNLOCKS } from '../data/unlocks.js';
import { MAX_SLOTS, SLOT_COLORS, TEAMS } from '../sim/lineup.js';
import { cleanRules, presetOf, presetRules, RULE_PRESETS, RULE_SETS_MAX, RULE_STEPS, sameRules } from '../sim/rules.js';
import { matchState, settings } from '../sim/world.js';
import { drops } from '../sim/things.js';
import { ADVENTURE, advMap, advOpen, advPage, advPlace } from '../modes/adventure.js';
import { TOUR_LEVELS } from '../modes/classic.js';
import { eventDone, eventOpen, EVENTS } from '../modes/events.js';
import { SERIES_NAMES } from '../modes/series.js';
import { betterScore, CROWD_MODES, SOLO_MODES } from '../modes/solo.js';
import { say } from '../audio/sound.js';
import { tint } from '../render/figure.js';
import { resize } from '../render/view.js';
import { advHtml } from './adventure.js';
import { tourHtml } from './classic.js';
import { crashHtml, crashShelf } from './crash.js';
import { cupHtml } from './cup.js';
import { galleryHtml } from './gallery.js';
import { helpHtml } from './help.js';
import { creditsHtml, MOVE_NAMES, recordRows, recordsHtml, SETTING_TABS, settingsHtml, stageRows, versusRows } from './home.js';
import { roomHtml } from './jukebox.js';
import { learnHtml, teachFrame } from './learn.js';
import { lettersHtml } from './letters.js';
import { lobbyHtml, onlineHtml } from './online.js';
import { privacyHtml } from './privacy.js';
import { cinemaHtml, replaysHtml } from './replays.js';
import { crowdHtml, eventsHtml, itemsHtml, moreHtml, nextControl, nextHandicap, nextLevel, nextOutfit, nextTeam, pickFighter, randomStages, RULE_ROWS, rulesHtml, SCREEN_BACK, SCREENS, setupHtml, slotInfo, soloHtml, stagesHtml, stepRule } from './screens.js';
import { SERIES_STAGES, seriesHtml } from './series.js';
import { TAG_LETTERS, TAG_SIZE, tagsHtml } from './tags.js';
import { moreToWin, unlocksHtml } from './unlocks.js';
import { $, ACT, bindTap, canvas, cssH, cssW, cycle, isTouch, many, padConnected, show } from './page.js';
import { kbNav, kbNavTo, menuSelStateTo, menuSelTo, net, recordOf, recordOfTo, recordWho, recordWhoTo, screen, screenTo, series, seriesTo, settingTab, settingTabTo } from './now.js';
import { applyUiScale, challenger, isOpen, matchRules, openKeys, openStages, profiles, profilesTo, sanitizeSettings, saveData, saveSettings, writeProfiles } from './saves.js';
import { openStart } from './opening.js';
import { labelScreen, markMenuSel, menuItems, refreshMenu } from './menu.js';
import { openMenu, startMatch } from './flow.js';
import { refreshControls } from './keys.js';
import { linked, playLinked, showReplays } from './cinema.js';
import { closePhoto, homePhoto, openPhoto, photo, refreshPhoto, savePhoto } from './photo.js';
import { closeHelp, helpWho, openHelp, refreshLearn, wireLearn } from './aids.js';
import { hall, inRoom, lobby, netRules, setReady } from '../net/party.js';
import { buildHtml, given, hushTune, looksHtml, openGiven, plansHtml, refreshBuild, refreshLooks, refreshPlans, wireBuilder } from './builder.js';
import { learnTongue, tongue, TONGUES } from './words.js';
import { askWord, leaveLobby, netStage, openHall, refreshLetters, refreshLobby, refreshOnline, wireOnline, word } from './lounge.js';
import { newTag, putTag, refreshTags, tagGoing, tagGoingTo, tagSlot, tagSlotTo, tagWears } from './names.js';
import { showCup } from './cups.js';
import { openSeries, refreshSeries, seriesFits, wireSeries } from './sets.js';
import { dropStar, goStar, refreshStar, starDiffTo, starHtml, starTile } from './allstar.js';
import { STAR, starOpen } from '../modes/star.js';
import { advAt, advAtTo, advDone, advLook, advLookTo, advPlus, advPlusTo, dropTour, goAdv, goTour, plusOpen, refreshAdv, refreshTour, tourDiffTo } from './journeys.js';
import { closeShoot, crashAsk, crashAskTo, crashListTo, flipPose, gal, keepCrashes, openCrash, openGallery, openShoot, refreshCrash, refreshGallery, saveCrashes, shotFrom, showFighter, trigger } from './extras.js';
import { leaveRoom, roomTrackTo, showRoom } from './jukeroom.js';
import { fighterPic, itemPic, itemWord, showUnlocks, wireUnlocks } from './pictures.js';
import { keepFiles, showApp } from './app.js';

// Markup, walking order and the functions that change the settings: src/ui/screens.js. Here: what the buttons say, the pictures, the taps.
export let seatSel = 1, listEdit = false;
export function seatSelTo(v) { return (seatSel = v); }
export const shown = {};   // the slot a tapped fighter goes to; stage taps edit Random's list; what each picture shows (canvas id -> key)
export const DROPS = Object.keys(ITEM_TYPES).filter(k => drops(k) > 0);
export function wipe() {   // (exact name) M3-UI-12: a dark sheet with two stripes sweeps off the new screen (10 frames, only a picture: taps go through it)
  const e = $('wipe'); if (!e || !e.classList || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)) return; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go');
}
function soloMarks(S) { for (const k of Object.keys(SOLO_MODES)) { const v = (saveData.solo[k] || {})[S.p1], e = $('q-r-' + k), t = v === undefined ? 'No record yet' : 'Record: ' + SOLO_MODES[k].show(v); if (e && e.textContent !== t) e.textContent = t; } }   // the records of the marked fighter
export function openScreen(k) {   // (exact name) k = one of SCREENS, null = the title
  if (k !== screen) wipe();
  const from = screen; if (from === 'tracks' && k !== from) leaveRoom(); if (from === 'series' && k !== from) leaveSeries(); if (from === 'looks' && k !== from) hushTune(); if (hall && (k === 'online' || !k || k === 'start')) leaveLobby(k); screenTo(k); if (k === 'start') openStart(); SCREENS.forEach(id => show(id, id === k)); show('menu', !k); menuSelTo(Math.max(0, menuItems().indexOf((k === 'solo' ? 'q-m-' : 'm-') + ({ tour: 'classic', adv: 'adventure' }[from] || from)))); menuSelStateTo(k || matchState); listEdit = false; refreshScreen(); markMenuSel(!kbNav);   // back on the title, in More or in Solo the highlight is where it was
}
export function backFrom() { return screen === 'letters' ? word.back : screen === 'series' ? (series && series.how === 'net' ? 'lobby' : series && series.how === 'cup' ? 'cup' : 'setup') : screen === 'shoot' ? shotFrom : screen === 'crash' && crashAsk ? null : screen === 'stages' && lobby.state === 'room' ? 'lobby' : SCREEN_BACK[screen]; }   // (exact name) where Back leads
function leaveSeries() { if (!series) return; if (series.how !== 'net') { seriesTo(null); return; } if (lobby.state === 'room') setReady(false); }   // (exact name) Back on the screen of a set: online both are in the room again, and what has been struck stays struck
export function closeScreen() { if (!screen) return; screenTo(roomTrackTo(null)); SCREENS.forEach(id => show(id, false)); }
export function saveNow() { refreshScreen(); saveSettings(); }
export function ruleWords(r) { return r.mode === 'time' ? r.time + ' min, points' : (r.mode === 'stamina' ? r.hp + ' HP, ' : '') + r.stocks + (r.stocks === 1 ? ' stock' : ' stocks') + (r.time ? ', ' + r.time + ' min' : ''); }
export function ruleName(r) { const k = presetOf(r), own = (settings.ruleSets || []).find(q => sameRules(q.set, r)); return k ? RULE_PRESETS[k].name : own ? own.name : 'Custom'; }
export function setRules(r) {   // a whole set into the settings; items, hazards, teams and friendly fire keep the fields they always had
  const { items: it, hazards, teams, ff, ...rest } = r; settings.rules = rest; settings.items = it; settings.hazards = hazards; settings.ff = ff; if (teams) settings.teams = true;
}
export function refreshScreen() { redrawScreen(); labelScreen(); }   // (exact name) the open screen, or the title, as the settings are now
function redrawScreen() { applyUiScale();   // M3-A11Y-03a: the menus follow settings.uiScale on every redraw (a tap, a loaded file, a reset)
  if (!screen) { if (matchState === 'menu') refreshMenu(); return; } const S = settings, T = (id, t) => { const e = $(id); if (e) e.textContent = t; }, mark = (id, c, on) => { const e = $(id); if (e && e.classList) e.classList[on ? 'add' : 'remove'](c); }, R = matchRules();
  if (screen === 'start') T('st-word', linked ? (isTouch ? 'Tap to watch the replay' : 'Press to watch the replay') : given !== null ? (isTouch ? 'Tap to see the stage' : 'Press to see the stage') : padConnected ? 'Press any button' : isTouch ? 'Tap to start' : 'Press any key'); else if (screen === 'setup') {
    T('s-rules', 'Rules: ' + ruleName(R)); T('s-teams', 'Teams: ' + (S.teams ? 'On' : 'Off')); T('s-ff', 'Friendly fire: ' + (S.ff ? 'On' : 'Off')); show('s-ff', !!S.teams); T('s-stage', 'Stage: ' + (S.rndStage ? 'Random' : (STAGES[S.stage] || STAGES.battlefield).name)); show('s-stage', !seriesFits()); show('s-best', !S.p3 && !S.p4 && !S.teams); T('s-best', SERIES_NAMES[S.best || 1]);
    for (let n = 1; n <= MAX_SLOTS; n++) {
      const q = slotInfo(S, n), on = q.ctl !== 'off', e = $('s-slot' + n), col = S.teams ? TEAMS[q.team].color : SLOT_COLORS[n - 1]; if (e && e.style && e.style.setProperty) e.style.setProperty('--c', tint(col, 0.25)); mark('s-slot' + n, 'on', seatSel === n); mark('s-slot' + n, 'off', !on);
      T('s-c' + n, { human: 'P' + n, cpu: 'CPU ' + n, off: 'Add' }[q.ctl]); T('s-n' + n, !on ? '' : q.rnd ? 'Random' : FIGHTERS[q.f].name); T('s-o' + n, 'Outfit ' + (q.alt + 1)); T('s-l' + n, q.ctl === 'human' ? 'Simple: ' + (S['simple' + n] ? 'On' : 'Off') : 'Lv ' + q.lv); T('s-h' + n, 'HC ' + q.hc); show('s-h' + n, on && R.handicap !== 'off'); T('s-t' + n, TEAMS[q.team].name); show('s-o' + n, on && !q.rnd); show('s-l' + n, q.ctl === 'cpu' || (q.ctl === 'human' && presetOf(R) !== 'competitive')); show('s-t' + n, on && !!S.teams); show('s-w' + n, q.ctl === 'human'); T('s-w' + n, S['tag' + n] || 'Name'); mark('s-w' + n, 'on', !!S['tag' + n]);
      fighterPic('s-d' + n, !on ? '+' : q.rnd ? '?' : q.f, q.alt, n - 1);
      { const b = $('s-p' + n); if (b && b.setAttribute) b.setAttribute('aria-label', 'Place ' + n + ': ' + (!on ? 'free' : q.rnd ? 'random' : FIGHTERS[q.f].name)); }   // M3-A11Y-05
    }
    { const q = slotInfo(S, seatSel), now = q.ctl === 'off' ? null : q.rnd ? 'random' : q.f; FIGHTER_KEYS.concat('random').forEach(k => { show('s-f-' + k, isOpen(k)); fighterPic('s-i-' + k, k === 'random' ? '?' : k, 0, seatSel - 1, true); mark('s-f-' + k, 'cur', k === now); }); many('s-grid', openKeys().length + 1); T('s-more', moreToWin('fighter', isOpen)); }   // the tiles wear the colour of the slot that picks
  } else if (screen === 'stages') {
    T('g-more', moreToWin('stage', isOpen)); many('g-grid', openStages().length - 7);   // with all of them open the tiles are small enough for one phone screen
    const far = lobby.state === 'room', legal = ruleName(far ? netRules() : R) === 'Competitive', L = randomStages(S, openStages(), legal); show('g-hazards', !far); show('g-list', !far); show('g-own', !listEdit && !(far && legal)); mark('g-own', 'cur', far ? lobby.stage === 'own' : !S.rndStage && S.stage === 'own'); T('g-hazards', 'Hazards: ' + (S.hazards ? 'On' : 'Off')); T('g-list', listEdit ? 'Done' : 'Random picks'); T('g-note', listEdit ? 'Tap the stages Random may pick.' : legal ? 'Competitive: Random picks one of the six legal stages (star).' : 'Star = legal in Competitive.');
    STAGE_KEYS.forEach(k => { show('g-' + k, isOpen(k)); mark('g-' + k, 'cur', far ? lobby.stage === k : !listEdit && !S.rndStage && (S.stage || 'battlefield') === k); mark('g-' + k, 'out', listEdit && !L.includes(k)); show('g-on-' + k, listEdit && L.includes(k)); }); mark('g-random', 'cur', far ? lobby.stage === 'random' : S.rndStage === true); fighterPic('g-i-random', '?', 0, 1);
  } else if (screen === 'plans') refreshPlans(); else if (screen === 'build') refreshBuild(); else if (screen === 'looks') refreshLooks(); else if (screen === 'rules') {
    const k = presetOf(R), own = S.ruleSets || [], mine = own.findIndex(q => sameRules(q.set, R)); Object.keys(RULE_PRESETS).forEach(q => mark('r-set-' + q, 'cur', q === k));
    for (let i = 0; i < RULE_SETS_MAX; i++) { show('r-own' + (i + 1), i < own.length); if (own[i]) T('r-own' + (i + 1), own[i].name); mark('r-own' + (i + 1), 'cur', i === mine); }
    RULE_ROWS.forEach(([q, , f]) => { T('r-v-' + q, f(R[q])); mark('r-' + q, 'mute', (q === 'stocks' && R.mode === 'time') || (q === 'hp' && R.mode !== 'stamina') || (q === 'sd' && R.mode !== 'time') || (q === 'ledges' && (R.mode === 'time' || !R.time)) || (q === 'sudden' && !R.time)); });
    const off = R.without ? R.without.split(',').length : 0; T('r-v-items', itemWord(R.items) + (R.items !== 'off' && off ? ', ' + (DROPS.length - off) + ' of ' + DROPS.length : '')); T('r-v-hazards', R.hazards ? 'On' : 'Off');
    show('r-save', !k && mine < 0 && own.length < RULE_SETS_MAX); show('r-forget', mine >= 0); T('r-note', ruleName(R) + ': ' + ruleWords(R));
  } else if (screen === 'itemlist') {
    const off = R.without.split(','); T('i-freq', 'How often: ' + itemWord(R.items)); DROPS.forEach(k => { mark('i-' + k, 'out', off.includes(k)); itemPic(k); });
  } else if (screen === 'tour') refreshTour(); else if (screen === 'adv') refreshAdv(); else if (screen === 'star') refreshStar(); else if (screen === 'online') refreshOnline(); else if (screen === 'lobby') refreshLobby(); else if (screen === 'series') refreshSeries(); else if (screen === 'tags') refreshTags(); else if (screen === 'crash') refreshCrash(); else if (screen === 'gallery') refreshGallery(); else if (screen === 'letters') refreshLetters(); else if (screen === 'learn') refreshLearn();
  else if (screen === 'crowd') { T('mm-f', '< ' + FIGHTERS[S.p1].name + ' >'); soloMarks(S); }
  else if (screen === 'solo') {
    FIGHTER_KEYS.forEach(k => { show('q-f-' + k, isOpen(k)); fighterPic('q-i-' + k, k, k === S.p1 ? S.alt1 || 0 : 0, 0, true); mark('q-f-' + k, 'cur', k === S.p1); }); many('q-grid', openKeys().length); soloMarks(S); T('q-r-crowd', CROWD_MODES.filter(k => (saveData.solo[k] || {})[S.p1] !== undefined).length + ' of ' + CROWD_MODES.length + ' done');
    T('q-r-star', starTile()); { const on = starOpen(saveData); mark('q-m-star', 'out', !on); T('q-w-star', on ? SOLO_MODES.star.words : `Opens when Classic is cleared with ${STAR.needs} fighters`); } T('q-r-events', EVENTS.filter((e, i) => eventDone(i, saveData.solo)).length + ' of ' + EVENTS.length + ' done');
    { const P = plusOpen(), D = P ? saveData.advp : saveData.adv; T('q-r-adventure', (P ? 'Adventure+: ' : '') + advMap(P, D).filter(q => D[q.id]).length + ' of ' + advMap(P, D).length + ' won'); }
  } else if (screen === 'settings') {   // M3-UI-02: the m- buttons were set by refreshMenu, the n- ones show what their twins on the Keys screen show
    refreshMenu(); refreshControls(); SETTING_TABS.forEach(([k]) => { show('n-list-' + k, k === settingTab); mark('n-tab-' + k, 'cur', k === settingTab); }); ['paddz', 'shieldT', 'chargeT', 'autoLC', 'quality', 'say'].forEach(k => T('n-' + k, $('c-' + k).textContent));
    T('n-lang', 'Language: ' + TONGUES[tongue.busy || tongue.key]); T('n-master', 'Volume: ' + S.vol.master + '%'); T('n-tracks', 'Hear the music'); T('n-voice', 'Announcer volume: ' + S.vol.voice + '%'); T('n-tap', 'Tap jump: ' + (S.tapJump === false ? 'Off' : 'On')); T('n-dmg', 'Damage numbers: ' + (S.dmgNumbers === true ? 'On' : S.dmgNumbers === false ? 'Off' : 'Training')); T('n-hud', 'HUD: ' + (S.hudPos === 'bottom' ? 'Bottom' : 'Top')); T('n-hsize', 'HUD size: ' + (S.hudSize || 100) + '%'); T('n-ui', 'Menu size: ' + (S.uiScale || 100) + '%'); T('n-simple', 'Simple controls: ' + (S.simple1 ? 'On' : 'Off')); T('n-crash', 'Crash reports: ' + (S.crashLog ? 'On' : 'Off')); T('n-privacy', 'Privacy'); T('n-contrast', 'Strong outlines: ' + (S.contrast ? 'On' : 'Off')); T('n-stick', 'Touch stick: ' + (S.touchStick === 'fixed' ? 'Fixed' : 'Floating')); T('n-size', 'Stick travel: ' + (TRAVEL[S.touchRadius || 48] || 'Normal')); T('n-save', 'Save to a file'); T('n-load', 'Load a file'); T('n-fresh', 'Reset the settings'); T('n-whose', S.tag1 ? 'These are the controls of ' + S.tag1 + '.' : profiles.length ? 'These are the controls of everybody without a name.' : ''); T('n-open', saveData.openAll ? 'Everything is open' : 'Open everything'); showApp();
  } else if (screen === 'records') {   // M3-STAT-01, M3-STAT-03
    const who = profiles.find(q => q.name === recordWho && q.save), D = who ? who.save : saveData, f = recordOf, nm = k => FIGHTERS[k].name, H = (id, title, rows, none) => { const e = $(id); if (e) e.innerHTML = `<h3>${title}</h3>` + (rows.length ? rows.map(([l, v]) => (v === undefined ? `<h3>${l}</h3>` : `<span>${l}</span><b>${v}</b>`)).join('') : `<span class="none">${none}</span>`); }, played = f === 'all' ? stageRows(D, STAGE_KEYS).map(([k, n]) => [STAGES[k].name, n + (n === 1 ? ' match' : ' matches')]) : [];
    ['all', ...FIGHTER_KEYS].forEach(k => mark('h-f-' + k, 'cur', k === f)); FIGHTER_KEYS.forEach(k => { show('h-f-' + k, isOpen(k)); fighterPic('h-i-' + k, k, 0, 0, true); }); many('h-grid', openKeys().length + 1); { const n = UNLOCKS.filter(u => isOpen(u.id)).length; T('h-unlocks', challenger() ? 'Somebody is waiting!' : `Unlocks ${n} / ${UNLOCKS.length}`); }
    H('h-stats', f === 'all' ? 'All fighters' : nm(f), recordRows(D, f, FIGHTER_KEYS, m => (f !== 'all' && FIGHTERS[f].info && FIGHTERS[f].info.moves[m]) || MOVE_NAMES[m] || m).map(([l, v]) => [l, FIGHTERS[v] ? nm(v) : v]));
    show('h-who', profiles.some(q => q.save)); T('h-who', 'Of: ' + (who ? who.name : 'everybody')); show('h-solo', !who); if (!who) H('h-solo', 'Solo', Object.keys(SOLO_MODES).filter(k => !SOLO_MODES[k].event).map(k => { const A = D.solo[k] || {}, L = f === 'all' ? Object.keys(A) : f in A ? [f] : [], top = L.reduce((q, x) => (q === null || betterScore(SOLO_MODES[k], A[x], A[q]) ? x : q), null); return [SOLO_MODES[k].name, top === null ? '-' : SOLO_MODES[k].show(A[top]) + (f === 'all' ? ' (' + nm(top) + ')' : '')]; }).concat([['Events', EVENTS.filter((e, i) => eventDone(i, D.solo)).length + ' of ' + EVENTS.length]]));
    H('h-vs', f === 'all' ? 'Won and lost' : nm(f) + ' against', versusRows(D, f, FIGHTER_KEYS).filter(q => q[1] + q[2] > 0).map(([k, w, l]) => [nm(k), w + ' : ' + l]).concat(played.length ? [['Most played stages'], ...played] : []), 'No matches yet');
  } else if (screen === 'tracks') showRoom(); else if (screen === 'replays') showReplays();
  else if (screen === 'unlocks') showUnlocks();
  else if (screen === 'cup') showCup();
  else if (screen === 'events') EVENTS.forEach((e, i) => { const who = !e.needs || isOpen(e.needs), open = who && eventOpen(i, saveData.solo), done = eventDone(i, saveData.solo), all = Object.values(saveData.solo['ev' + (i + 1)] || {}); T('e-n' + i, open ? e.name : 'Locked'); T('e-w' + i, open ? e.words : who ? 'Finish the five before' : 'Somebody is missing'); T('e-r' + i, done ? e.show(Math.min(...all)) : ''); mark('e-' + i, 'out', !open); mark('e-' + i, 'cur', done); });
}
const setWithout = L => { settings.rules = Object.assign({}, settings.rules, { without: DROPS.filter(k => L.includes(k)).sort().join() }); refreshScreen(); };
export function wireRooms() {   // once, when the page is there: its buttons and listeners
  wireBuilder();
  bindTap('st-go', () => { if (linked !== null) playLinked(); else if (given !== null) openGiven(); else if (lobby.invited) openHall(); else openScreen(null); say('Stick Melee!'); });   // M3-UI-14
  bindTap('m-setup', () => openScreen('setup'));
  bindTap('o-chars', () => { const k = net.me < 0 ? 'setup' : inRoom() ? 'lobby' : 'online'; openMenu(); openScreen(k); });
  bindTap('o-stage', () => { openMenu(); openScreen('stages'); });
  bindTap('s-back', () => openScreen(null));
  bindTap('s-rules', () => openScreen('rules'));
  bindTap('s-stage', () => openScreen('stages'));
  bindTap('s-go', () => (seriesFits() ? openSeries() : startMatch()));
  bindTap('s-teams', () => { settings.teams = !settings.teams; refreshScreen(); });
  bindTap('s-ff', () => { settings.ff = !settings.ff; refreshScreen(); });
  for (let n = 1; n <= MAX_SLOTS; n++) {
    const act = f => () => { seatSel = n; f(settings, n, openKeys()); tagWears(n); refreshScreen(); }; bindTap('s-c' + n, act(nextControl)); bindTap('s-o' + n, act(nextOutfit)); bindTap('s-l' + n, act(nextLevel)); bindTap('s-t' + n, act(nextTeam)); bindTap('s-h' + n, act(nextHandicap)); bindTap('s-w' + n, () => { seatSel = tagSlotTo(n); tagGoingTo(''); openScreen('tags'); });
    bindTap('s-p' + n, act((S, i, K) => { if (slotInfo(S, i).ctl === 'off') nextControl(S, i, K); }));   // the picture: pick for this slot; an empty one is filled
  }
  for (let i = 0; i < PROFILE_MAX; i++) bindTap('nt-' + i, () => { if (!profiles[i]) return; putTag(profiles[i].name); openScreen('setup'); });
  bindTap('cr-back', () => { const k = backFrom(); crashAskTo(false); openScreen(k); });
  bindTap('cr-keep', () => { keepCrashes(settings.crashLog !== true); refreshScreen(); });
  bindTap('cr-del', () => { if (crashAsk && !settings.crashLog) { keepCrashes(false); crashAskTo(false); openScreen(null); return; } crashListTo([]); crashShelf.clear(); refreshScreen(); });
  bindTap('cr-save', () => { if (crashAsk && !settings.crashLog) { keepCrashes(true); refreshScreen(); return; } saveCrashes(); });
  bindTap('n-crash', openCrash);
  bindTap('n-privacy', () => openScreen('privacy'));
  bindTap('k-privacy', () => openScreen('privacy'));
  bindTap('pv-back', () => openScreen('settings'));   // M4-REL-03, M4-REL-07
  bindTap('h-fighters', openGallery);
  bindTap('ga-back', () => openScreen('records'));
  bindTap('ga-prev', () => flipPose(-1));
  bindTap('ga-next', () => flipPose(1));
  bindTap('ga-out', () => { showFighter(gal.f, (gal.alt + 1) % (FIGHTERS[gal.f].alts || [1]).length); refreshScreen(); });
  FIGHTER_KEYS.forEach(k => bindTap('ga-f-' + k, () => { showFighter(k); refreshScreen(); }));
  bindTap('ga-pick', () => { settings.p1 = gal.f; settings.alt1 = gal.alt; saveSettings(); openScreen('setup'); });   // M3-MODE-08
  bindTap('k-run', () => openShoot('credits'));
  bindTap('j-run', () => openShoot('tour'));
  bindTap('sh-back', closeShoot);
  bindTap('sh-again', () => openShoot(shotFrom));
  for (const k of ['pointermove', 'pointerdown']) canvas.addEventListener(k, e => { if (screen !== 'shoot') return; trigger.aim = [(e.clientX - cssW / 2) / (cssH / 2), (e.clientY - cssH / 2) / (cssH / 2)]; if (k === 'pointerdown') trigger.fire = true; });   // M3-MODE-09
  document.addEventListener('keyup', e => { delete trigger.keys[e.code]; });
  bindTap('p-help', openHelp);
  bindTap('hp-back', closeHelp);
  bindTap('hp-who', helpWho);
  bindTap('p-photo', openPhoto);
  bindTap('ph-back', closePhoto);
  bindTap('ph-home', homePhoto);
  bindTap('ph-hud', () => { photo.hud = !photo.hud; refreshPhoto(); });
  bindTap('ph-save', savePhoto);   // M3-UI-13
  bindTap('nt-back', () => openScreen('setup'));
  bindTap('nt-none', () => { putTag(''); openScreen('setup'); });
  bindTap('nt-new', () => askWord({ title: 'New name', note: 'Up to eight letters or numbers.', size: TAG_SIZE, set: TAG_LETTERS, back: 'tags', done: newTag }));
  bindTap('nt-del', () => { const now = settings['tag' + tagSlot]; if (tagGoing !== now) { tagGoingTo(now); refreshScreen(); return; } putTag(''); profilesTo(profiles.filter(q => q.name !== now)); writeProfiles(); refreshScreen(); });   // M3-UI-10: a second press deletes
  FIGHTER_KEYS.concat('random').forEach(k => bindTap('s-f-' + k, () => { if (!isOpen(k)) return; pickFighter(settings, seatSel, k, openKeys()); tagWears(seatSel); refreshScreen(); say(k === 'random' ? 'Random' : FIGHTERS[k].name); }));
  STAGE_KEYS.forEach(k => bindTap('g-' + k, () => { if (!isOpen(k)) return; if (lobby.state === 'room') { netStage(k); return; }
    if (listEdit) { const L = randomStages(settings, openStages(), false).slice(), i = L.indexOf(k); if (i < 0) L.push(k); else if (L.length > 1) L.splice(i, 1); settings.stageList = STAGE_KEYS.filter(q => L.includes(q)); if (settings.stageList.length === STAGE_KEYS.length) delete settings.stageList; refreshScreen(); return; }
    settings.stage = k; delete settings.rndStage; openScreen('setup');
  }));
  bindTap('g-random', () => { if (lobby.state === 'room') { netStage('random'); return; } settings.rndStage = true; openScreen('setup'); });
  bindTap('g-back', () => openScreen(backFrom()));
  bindTap('g-hazards', () => { settings.hazards = !settings.hazards; refreshScreen(); });
  bindTap('g-list', () => { listEdit = !listEdit; refreshScreen(); });
  bindTap('r-back', () => openScreen('setup'));
  bindTap('r-items', () => openScreen('itemlist'));
  bindTap('r-hazards', () => { settings.hazards = !settings.hazards; refreshScreen(); });
  Object.keys(RULE_PRESETS).forEach(k => bindTap('r-set-' + k, () => { setRules(presetRules(k)); if (k === 'competitive' && settings.stage === 'own') settings.stage = STAGE_KEYS[0]; refreshScreen(); }));   // M5-STG-01: a built stage is never legal there
  for (let i = 0; i < RULE_SETS_MAX; i++) bindTap('r-own' + (i + 1), () => { const q = (settings.ruleSets || [])[i]; if (q) setRules(q.set); refreshScreen(); });
  RULE_ROWS.forEach(([k]) => bindTap('r-' + k, () => { const R = matchRules(); R[k] = stepRule(RULE_STEPS[k], R[k]); setRules(cleanRules(R, Object.keys(ITEM_FREQ))); refreshScreen(); }));
  bindTap('r-save', () => { const L = settings.ruleSets || (settings.ruleSets = []); let n = 1; while (L.some(q => q.name === 'My set ' + n)) n++; if (L.length < RULE_SETS_MAX) L.push({ name: 'My set ' + n, set: matchRules() }); refreshScreen(); });
  bindTap('r-forget', () => { const R = matchRules(); settings.ruleSets = (settings.ruleSets || []).filter(q => !sameRules(q.set, R)); refreshScreen(); });
  DROPS.forEach(k => bindTap('i-' + k, () => { const L = matchRules().without.split(',').filter(Boolean); setWithout(L.includes(k) ? L.filter(q => q !== k) : L.length < DROPS.length - 1 ? L.concat(k) : L); }));
  bindTap('i-all', () => setWithout([]));
  bindTap('i-none', () => setWithout(DROPS.slice(1)));
  bindTap('i-back', () => openScreen('rules'));
  bindTap('i-freq', () => { const K = Object.keys(ITEM_FREQ); settings.items = K[(K.indexOf(settings.items || 'off') + 1) % K.length]; refreshScreen(); });
  bindTap('m-settings', () => openScreen('settings'));
  bindTap('m-records', () => openScreen('records'));
  bindTap('m-credits', () => openScreen('credits'));
  ['n-back', 'mo-back'].forEach(id => bindTap(id, () => openScreen(null))); ['h-back', 'k-back'].forEach(id => bindTap(id, () => openScreen('more'))); bindTap('m-more', () => openScreen('more'));   // owner decision 50: the title keeps what one plays; the rest is one tap further
  wireUnlocks();
  wireSeries();
  wireOnline();
  wireLearn();   // M3-UI-03
  SETTING_TABS.forEach(([k]) => bindTap('n-tab-' + k, () => { settingTabTo(k); refreshScreen(); }));
  bindTap('h-who', () => { const L = ['', ...profiles.filter(q => q.save).map(q => q.name)]; recordWhoTo(L[(Math.max(0, L.indexOf(recordWho)) + 1) % L.length]); refreshScreen(); });
  ['all', ...FIGHTER_KEYS].forEach(k => bindTap('h-f-' + k, () => { recordOfTo(k); refreshScreen(); }));
  ['paddz', 'shieldT', 'chargeT', 'autoLC', 'quality', 'say', 'save', 'load'].forEach(k => bindTap('n-' + k, () => { ACT['c-' + k](); refreshScreen(); }));
  bindTap('n-master', () => { settings.vol.master = cycle(VOL_STEPS, settings.vol.master); refreshScreen(); });
  bindTap('n-voice', () => { settings.vol.voice = cycle(VOL_STEPS, settings.vol.voice); refreshScreen(); say('Ready'); });   // M3-AUD-04c
  bindTap('n-tap', () => { settings.tapJump = settings.tapJump === false; refreshScreen(); });
  bindTap('n-dmg', () => { if (settings.dmgNumbers === undefined) settings.dmgNumbers = true; else if (settings.dmgNumbers) settings.dmgNumbers = false; else delete settings.dmgNumbers; refreshScreen(); });
  bindTap('n-hud', () => { if (settings.hudPos === 'bottom') delete settings.hudPos; else settings.hudPos = 'bottom'; refreshScreen(); });   // M3-HUD-01c
  bindTap('n-lang', () => { const k = cycle(Object.keys(TONGUES), tongue.busy || tongue.key); settings.lang = k; saveSettings(); learnTongue(k).then(ok => { if (ok) keepFiles(); if (!ok && tongue.key !== k && !tongue.busy) say('No network'); if (matchState === 'menu') refreshScreen(); }); refreshScreen(); });   // M5-L10N-01
  bindTap('n-simple', () => { if (settings.simple1) delete settings.simple1; else settings.simple1 = true; refreshScreen(); });   // M5-A11Y-01
  bindTap('n-contrast', () => { if (settings.contrast) delete settings.contrast; else settings.contrast = true; refreshScreen(); });   // M3-A11Y-01c
  bindTap('n-hsize', () => { const v = settings.hudSize || 100, nx = v >= 130 ? 80 : v + 10; if (nx === 100) delete settings.hudSize; else settings.hudSize = nx; refreshScreen(); });   // M3-HUD-01d
  bindTap('n-ui', () => { const v = settings.uiScale || 100, nx = v === 100 ? 120 : v === 120 ? 150 : v === 150 ? 80 : 100; if (nx === 100) delete settings.uiScale; else settings.uiScale = nx; refreshScreen(); });   // M3-A11Y-03a
  bindTap('n-stick', () => { settings.touchStick = settings.touchStick === 'fixed' ? 'floating' : 'fixed'; refreshScreen(); });
  bindTap('n-size', () => { settings.touchRadius = cycle(Object.keys(TRAVEL).map(Number), settings.touchRadius || 48); refreshScreen(); });
  bindTap('n-fresh', () => { if (!confirm('Reset all settings? Your records stay.')) return; for (const k of Object.keys(settings)) delete settings[k]; Object.assign(settings, sanitizeSettings({}), { hazards: true }); resize(); refreshScreen(); });
  bindTap('m-solo', () => openScreen('solo'));
  bindTap('q-back', () => openScreen(null));   // M3-UI-03: the solo modes; a tap on one starts it with the marked fighter
  FIGHTER_KEYS.forEach(k => bindTap('q-f-' + k, () => { if (!isOpen(k)) return; pickFighter(settings, 1, k, openKeys()); refreshScreen(); say(FIGHTERS[k].name); }));
  Object.keys(SOLO_MODES).filter(k => !SOLO_MODES[k].event && k !== 'classic' && k !== 'adventure' && k !== 'star').forEach(k => bindTap('q-m-' + k, () => startMatch({ mode: k })));
  bindTap('q-m-crowd', () => openScreen('crowd')); bindTap('mm-back', () => openScreen('solo')); bindTap('mm-f', () => { settings.p1 = cycle(openKeys(), settings.p1); refreshScreen(); say(FIGHTERS[settings.p1].name); });
  bindTap('q-m-adventure', () => { advLookTo(advPage(advPlace(advAt))); openScreen('adv'); });
  bindTap('x-back', () => openScreen('solo'));
  bindTap('x-go', goAdv);
  bindTap('x-plus', () => { advPlusTo(!advPlus); refreshScreen(); });
  bindTap('x-prev', () => { advLookTo(advLook - 1); refreshScreen(); });
  bindTap('x-next', () => { advLookTo(advLook + 1); refreshScreen(); });
  bindTap('x-f', () => { settings.p1 = cycle(openKeys(), settings.p1); refreshScreen(); });
  ADVENTURE.forEach(q => bindTap('x-' + q.id, () => { if (!advOpen(q, advDone(), advPlus)) return; if (advAt === q.id && advLook === advPage(q)) { goAdv(); return; } advAtTo(q.id); refreshScreen(); }));   // a second tap on the chosen place starts its fight
  bindTap('q-m-classic', () => openScreen('tour'));
  bindTap('j-back', () => openScreen('solo'));
  bindTap('j-go', goTour);
  bindTap('j-drop', () => { if (typeof confirm !== 'function' || confirm('Give up this run? Its points still count.')) dropTour(); });
  TOUR_LEVELS.forEach((q, i) => bindTap('j-l' + (i + 1), () => { tourDiffTo(i + 1); refreshScreen(); say(q.name); }));   // M3-MODE-01
  bindTap('q-m-star', () => { if (starOpen(saveData)) openScreen('star'); });
  bindTap('star-back', () => openScreen('solo'));
  bindTap('star-go', goStar);
  bindTap('star-drop', () => { if (typeof confirm !== 'function' || confirm('Give up this run? Whom you have beaten still counts.')) dropStar(); });
  TOUR_LEVELS.forEach((q, i) => bindTap('star-l' + (i + 1), () => { starDiffTo(i + 1); refreshScreen(); say(q.name); }));   // M5-MODE-03
  bindTap('q-m-events', () => openScreen('events'));
  bindTap('e-back', () => openScreen('solo'));
  EVENTS.forEach((e, i) => bindTap('e-' + i, () => { if (eventOpen(i, saveData.solo) && (!e.needs || isOpen(e.needs))) startMatch({ mode: 'ev' + (i + 1) }); }));   // M3-MODE-06
  // Arrow keys and pads: the nearest button in that direction.
  document.addEventListener('mousemove', e => { if (kbNav && (e.movementX || e.movementY)) { kbNavTo(false); markMenuSel(true); } }, { passive: true });   // the mouse takes over from the keys
}
export function fillScreens() {   // once, before the buttons are wired: what is inside every screen
  $('settings').innerHTML = settingsHtml();
  $('records').innerHTML = recordsHtml(FIGHTER_KEYS, FIGHTER_KEYS.map(k => FIGHTERS[k].name));
  $('credits').innerHTML = creditsHtml(VERSION, BUILD);
  $('crash').innerHTML = crashHtml();
  $('privacy').innerHTML = privacyHtml();
  $('help').innerHTML = helpHtml();
  $('gallery').innerHTML = galleryHtml(FIGHTER_KEYS, FIGHTER_KEYS.map(k => FIGHTERS[k].name));
  $('tracks').innerHTML = roomHtml(STAGE_KEYS);
  $('unlocks').innerHTML = unlocksHtml();   // M3-UI-02, M3-STAT-01, M3-UI-07 (before the buttons are wired)
  $('learn').innerHTML = learnHtml();
  $('teach').innerHTML = teachFrame();
  $('online').innerHTML = onlineHtml();
  $('lobby').innerHTML = lobbyHtml(FIGHTER_KEYS, FIGHTER_KEYS.map(k => FIGHTERS[k].name));
  $('letters').innerHTML = lettersHtml();
  $('tags').innerHTML = tagsHtml();
  $('series').innerHTML = seriesHtml(SERIES_STAGES.map(k => STAGES[k].name), FIGHTER_KEYS, FIGHTER_KEYS.map(k => FIGHTERS[k].name));
  $('plans').innerHTML = plansHtml();
  $('build').innerHTML = buildHtml();
  $('looks').innerHTML = looksHtml();
  $('setup').innerHTML = setupHtml(FIGHTER_KEYS, FIGHTER_KEYS.map(k => FIGHTERS[k].name));
  $('stages').innerHTML = stagesHtml(STAGE_KEYS, STAGE_KEYS.map(k => STAGES[k].name));
  $('rules').innerHTML = rulesHtml();
  $('itemlist').innerHTML = itemsHtml(DROPS);
  $('solo').innerHTML = soloHtml(FIGHTER_KEYS, FIGHTER_KEYS.map(k => FIGHTERS[k].name), SOLO_MODES);
  $('crowd').innerHTML = crowdHtml(SOLO_MODES); $('more').innerHTML = moreHtml();
  $('events').innerHTML = eventsHtml(EVENTS);
  $('tour').innerHTML = tourHtml();
  $('adv').innerHTML = advHtml();
  $('star').innerHTML = starHtml(FIGHTER_KEYS, FIGHTER_KEYS.map(k => FIGHTERS[k].name));
  // The replays' screen and the bar under a running replay (M3-REP-02)
  $('replays').innerHTML = replaysHtml();
  $('cinema').innerHTML = cinemaHtml();
  // The tournament's screen (M5-MODE-01)
  $('cup').innerHTML = cupHtml();
}

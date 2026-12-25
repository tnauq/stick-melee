// The title and the highlight that keys and pads move.
import { FIGHTER_KEYS, STAGE_KEYS } from '../sim/tables.js';
import { VERSION } from '../data/const.js';
import { FIGHTERS } from '../data/fighters.js';
import { PAD_LAYOUTS } from '../data/input.js';
import { ITEM_FREQ } from '../data/items.js';
import { MENU_ITEMS, VOL_STEPS } from '../data/menus.js';
import { MUSIC_NAMES, MUSIC_VOLS } from '../data/songs.js';
import { STAGES } from '../data/stages.js';
import { cpuLevelNum, cpuLv, matchState, settings } from '../sim/world.js';
import { SOLO_MODES } from '../modes/solo.js';
import { say } from '../audio/sound.js';
import { previewStage, scenery } from '../render/view.js';
import { PAD_LAYOUT_KEYS, padLayout } from '../input/hands.js';
import { advItems } from './adventure.js';
import { tourItems } from './classic.js';
import { crashItems } from './crash.js';
import { cupItems } from './cup.js';
import { galleryItems } from './gallery.js';
import { helpItems } from './help.js';
import { settingItems } from './home.js';
import { roomItems } from './jukebox.js';
import { learnItems } from './learn.js';
import { letterItems } from './letters.js';
import { lobby } from '../net/party.js';
import { lobbyItems, onlineItems } from './online.js';
import { CINEMA_ITEMS, replayItems } from './replays.js';
import { screenItems } from './screens.js';
import { seriesItems } from './series.js';
import { tagItems } from './tags.js';
import { unlockItems } from './unlocks.js';
import { $, bindTap, cssH, cssW, cycle, show, tellReader, told, wordsOf } from './page.js';
import { cinema, controlsOpen, cup, kbNav, menuSel, menuSelTo, screen, settingTab } from './now.js';
import { starItems } from './allstar.js';
import { clip, CLIP_ITEMS } from './clips.js';
import { challenger, flashMode, openKeys, openStages, saveData } from './saves.js';
import { startMatch } from './flow.js';
import { helpFor } from './aids.js';
import { DROPS } from './rooms.js';
import { buildItems, looksItems, plansItems } from './builder.js';

export function menuItems() {
  if (cinema.on) return clip.phase ? CLIP_ITEMS : CINEMA_ITEMS; if (helpFor) return helpItems();
  if (screen) return (screen === 'settings' ? settingItems(settingTab) : screen === 'replays' ? replayItems() : screen === 'cup' ? cupItems(!!cup) : screen === 'unlocks' ? unlockItems() : screen === 'tour' ? tourItems() : screen === 'star' ? starItems() : screen === 'tags' ? tagItems() : screen === 'series' ? seriesItems(FIGHTER_KEYS) : screen === 'crash' ? crashItems() : screen === 'gallery' ? galleryItems(FIGHTER_KEYS) : screen === 'adv' ? advItems() : screen === 'tracks' ? roomItems(STAGE_KEYS) : screen === 'online' ? onlineItems(!!settings.netOk) : screen === 'lobby' ? lobbyItems(lobby.state, FIGHTER_KEYS) : screen === 'letters' ? letterItems() : screen === 'learn' ? learnItems() : screen === 'plans' ? plansItems() : screen === 'build' ? buildItems() : screen === 'looks' ? looksItems() : screenItems(screen, FIGHTER_KEYS, STAGE_KEYS, DROPS, Object.keys(SOLO_MODES))).filter(id => { const e = $(id); return e && !(e.classList && e.classList.contains('hidden')); });
  if (controlsOpen) return (MENU_ITEMS.controls || []).concat('c-say').filter(id => { const e = $(id); return e && !(e.classList && e.classList.contains('hidden')); });
  return (MENU_ITEMS[matchState] || []).concat(matchState === 'gameOver' ? ['o-chars', 'o-stage', 'o-modes'] : []).filter(id => { const e = $(id); return e && !(e.classList && e.classList.contains('hidden')); });
}
const marked = new Set();   // the ids that have the highlight
export function markMenuSel(off) {   // off: clear every highlight (no pad connected)
  const items = off ? [] : menuItems();
  if (items.length) menuSelTo(((menuSel % items.length) + items.length) % items.length);
  marked.forEach(id => { const e = $(id); if (e && e.classList) e.classList.remove('sel'); }); marked.clear();   // every screen's buttons, the tournament's, the replays' and the maps' too
  const e = items.length ? $(items[menuSel]) : null; if (e && e.classList) { e.classList.add('sel'); marked.add(items[menuSel]); if (told.item !== items[menuSel]) { told.item = items[menuSel]; tellReader(wordsOf(e)); } } else told.item = '';
}
export function labelScreen() {   // (exact name) after every redraw of a screen
  const e = screen && document.getElementById(screen); if (!e || !e.querySelectorAll) return; const h = e.querySelector('h2'), name = h ? h.textContent.trim() : ''; if (name && e.getAttribute('aria-label') !== name) { e.setAttribute('role', 'region'); e.setAttribute('aria-label', name); }
  e.querySelectorAll('button.cur, button[aria-pressed]').forEach(b => { const v = String(b.classList.contains('cur')); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }); if (told.screen !== screen + name) { told.screen = screen + name; if (!kbNav) tellReader(name); }
}
function cycleAlt(n) { const k = 'alt' + n, o = settings['alt' + (3 - n)] || 0, same = settings.p1 === settings.p2; let i = ((settings[k] || 0) + 1) % 6; if (same && i > 0 && i === o) i = (i + 1) % 6; settings[k] = i; }   // M2-COS-01 (exact name): the next outfit that is free
export function refreshMenu() { show('m-new', !Object.keys(saveData.learned || {}).length && FIGHTER_KEYS.reduce((n, k) => n + (saveData.played[k] || 0), 0) < 3);   // 1.0.2: a word to whoever is here for the first time
 
  const F1 = FIGHTERS[settings.p1], F2 = FIGHTERS[settings.p2];
  $('m-p1').textContent = '< ' + F1.name + ' >'; $('m-p1d').textContent = F1.desc;
  $('m-p2').textContent = '< ' + F2.name + ' >'; $('m-p2d').textContent = F2.desc;
  [[1, F1, '#33ccff'], [2, F2, '#ff5a5a']].forEach(([n, f, own]) => { const i = settings['alt' + n] || 0, a = f.alts[i] || {}, b = $('m-a' + n); b.textContent = 'Outfit ' + (i + 1) + (cssW < 760 || cssH < 521 ? '' : ': ' + (a.name || 'Own colour')); if (b.style) b.style.boxShadow = 'inset 9px 0 0 ' + (a.body || own) + (a.cloth ? ', inset 14px 0 0 ' + a.cloth : ''); });   // M2-COS-01
  $('m-lvl').textContent = cssW < 740 ? cpuLv().name.replace(/ \(.*\)/, '') : cpuLv().name;   // "Lv 5" where the outfit beside it needs the room
  $('m-ver').textContent = 'v' + VERSION;   // M4-REL-05a
  $('m-stage').textContent = settings.rndStage ? 'Random stage' : (STAGES[settings.stage] || STAGES.battlefield).name;   // M3-UI-11
  $('m-hazards').textContent = 'Hazards: ' + (settings.hazards ? 'On' : 'Off');   // M2-STG-03c
  $('m-items').textContent = 'Items: ' + ({ off: 'Off', verylow: 'Very low', low: 'Low', medium: 'Medium', high: 'High', veryhigh: 'Very high' }[settings.items] || 'Off');   // M2-ITM-00f
  $('m-players').textContent = settings.players === 2 ? '2 Players' : '1 vs CPU'; $('m-count').textContent = 'Fighters: ' + (2 + !!settings.p3 + !!settings.p4);   // M3-ENG-01
  $('m-blood').textContent = 'Blood: ' + (!settings.blood ? 'Off' : settings.bloodHue === 'dark' ? 'Dark' : 'On');
  $('m-sound').textContent = 'SFX: ' + (settings.sound ? settings.vol.sfx : 0) + '%';   // M3-AUD-04b
  $('m-music').textContent = 'Music: ' + (MUSIC_NAMES[settings.music] || 'Off');
  $('m-flash').textContent = 'Flashes: ' + ({ normal: 'Normal', reduced: 'Reduced', off: 'Off' })[flashMode()];   // M3-A11Y-02b
  $('m-shake').textContent = 'Shake: ' + (settings.shake == null ? 100 : settings.shake) + '%';
  $('m-pad').textContent = padLayout().name; $('m-controls').textContent = 'Keys and buttons';
  $('m-scene').textContent = 'Stage: ' + (settings.flatStage ? 'Flat' : '3D'); $('m-look').textContent = 'Filter: ' + { anime: 'Anime', vhs: 'VHS', clean: 'Clean' }[settings.look || 'anime']; $('m-cam').textContent = 'Camera: ' + (settings.fixedCam ? 'Fixed' : 'Follow');
  $('t-l1').textContent = settings.tag1 || (settings.players === 2 ? 'Player 1' : 'You'); $('t-l2').textContent = settings.players === 2 ? settings.tag2 || 'Player 2' : 'CPU'; show('m-lvl', settings.players !== 2);
  { const w = challenger(); $('m-rec').textContent = w ? 'Somebody is waiting for you' : 'Wins, best scores, who beats whom'; $('m-records').classList.toggle('news', !!w); }   // M3-UNL-01
  previewStage();
}
export function wireMenu() {   // once, when the page is there: its buttons and listeners
  bindTap('m-p1', () => { settings.p1 = cycle(openKeys(), settings.p1); say(FIGHTERS[settings.p1].name); });
  bindTap('m-p2', () => { settings.p2 = cycle(openKeys(), settings.p2); say(FIGHTERS[settings.p2].name); });
  bindTap('m-a1', () => { cycleAlt(1); });
  bindTap('m-a2', () => { cycleAlt(2); });   // M2-COS-01
  bindTap('m-count', () => {   // M3-ENG-01: 2, 3 or 4 fighters; the new ones are CPUs, first those nobody has picked
    const S = settings, free = () => openKeys().find(k => ![S.p1, S.p2, S.p3, S.p4].includes(k)) || FIGHTER_KEYS[0];
    if (!S.p3) S.p3 = free(); else if (!S.p4) S.p4 = free(); else { delete S.p3; delete S.p4; }
  });
  bindTap('m-players', () => { settings.players = settings.players === 2 ? 1 : 2; });
  bindTap('m-stage', () => {   // M3-UI-11: the stages one after the other, then Random
    const k = STAGES[settings.stage] ? settings.stage : 'battlefield'; if (settings.rndStage) { delete settings.rndStage; settings.stage = STAGE_KEYS[0]; } else if (k === openStages().slice(-1)[0]) settings.rndStage = true; else settings.stage = cycle(openStages(), k);
  });
  bindTap('m-lvl', () => { settings.cpuLevel = cpuLevelNum() % 10 + 1; });
  bindTap('m-blood', () => { if (settings.blood && settings.bloodHue !== 'dark') { settings.bloodHue = 'dark'; return; } settings.blood = !settings.blood; delete settings.bloodHue; });
  bindTap('m-sound', () => { const v = cycle(VOL_STEPS, settings.sound ? settings.vol.sfx : 0); settings.vol.sfx = v; settings.sound = v > 0; });   // M3-AUD-04b: SFX bus volume; 0 = sound off
  bindTap('m-music', () => { settings.music = ((settings.music | 0) + 1) % MUSIC_VOLS.length; });
  bindTap('m-flash', () => { settings.flashes = cycle(['normal', 'reduced', 'off'], flashMode()); settings.reduceFlash = false; });   // M3-A11Y-02b: the old flag is replaced by the choice
  bindTap('m-shake', () => { settings.shake = cycle([100, 50, 0], settings.shake == null ? 100 : settings.shake); });
  bindTap('m-scene', () => { settings.flatStage = !settings.flatStage; if (!settings.flatStage) { scenery.q.i = 0; scenery.q.done = false; } });
  bindTap('m-look', () => { settings.look = cycle(['anime', 'vhs', 'clean'], settings.look || 'anime'); });
  bindTap('m-cam', () => { settings.fixedCam = !settings.fixedCam; });
  bindTap('m-hazards', () => { settings.hazards = !settings.hazards; });   // M2-STG-03c (bindTap refreshes the menu and saves)
  bindTap('m-items', () => { settings.items = cycle(Object.keys(ITEM_FREQ), settings.items || 'off'); });   // M2-ITM-00f
  bindTap('m-pad', () => { settings.padLayout = cycle(PAD_LAYOUT_KEYS, PAD_LAYOUTS[settings.padLayout] ? settings.padLayout : 'gc'); });
  bindTap('m-start', () => startMatch());
  bindTap('m-training', () => startMatch({ mode: 'training' }));
}

// Help while a match is paused, and the lessons.
import { Math } from '../sim/exact.js';
import { FIGHTERS } from '../data/fighters.js';
import { STAGES } from '../data/stages.js';
import { currentStage, gameMode, isCpu, mains, matchState, rules, settings, solo } from '../sim/world.js';
import { soloApi } from '../sim/match.js';
import { LESSONS } from '../modes/lessons.js';
import { activeKeymap, activePadMap } from '../input/hands.js';
import { helpKeys, helpMoves, helpRules } from './help.js';
import { teachHtml } from './learn.js';
import { $, bindTap, hand, handPad, show } from './page.js';
import { saveData } from './saves.js';
import { openMenu, startMatch } from './flow.js';
import { openScreen, ruleName, ruleWords } from './rooms.js';
import { itemWord } from './pictures.js';

// ---- help while a match is paused (M4-DOC-02)
export let helpFor = '';   // whose moves the page shows ('' = it is closed)
export function helpForTo(v) { return (helpFor = v); }
export function openHelp() { if (matchState !== 'paused') return; helpFor = (mains.find(p => !isCpu(p)) || mains[0]).fighter; show('pause', false); show('help', true); refreshHelp(); }   // (exact name)
export function closeHelp() { if (!helpFor) return; helpFor = ''; show('help', false); show('pause', matchState === 'paused'); }
export function helpWho() { const L = [...new Set(mains.map(p => p.fighter))].filter(k => FIGHTERS[k] && FIGHTERS[k].info); helpFor = L[(L.indexOf(helpFor) + 1) % L.length]; refreshHelp(); }   // the others in this match have moves too
function refreshHelp() {   // (exact name)
  const D = inHand(), F = FIGHTERS[helpFor], onoff = v => (v ? 'On' : 'Off'), M = solo ? solo.M : null;
  $('hp-keys').innerHTML = helpKeys(D); $('hp-moves').innerHTML = F && F.info ? helpMoves(F, D) : ''; $('hp-who').textContent = 'Moves of: ' + F.name;
  $('hp-rules').innerHTML = helpRules([...(M ? [[M.name, M.words || '']] : [['Rules', gameMode === 'training' ? 'Training: no stocks, no end' : ruleName(rules) + ', ' + ruleWords(rules)]]), ['Stage', (STAGES[currentStage] || {}).name || '-'], ...(M ? [] : [['Items', itemWord(rules.items || 'off')], ['Hazards', onoff(rules.hazards)]])]);
}
export let taught = '';   // what the panel shows now
export function taughtTo(v) { return (taught = v); }
function inHand() { return { kind: hand, id: handPad, keys: activeKeymap('1p'), pad: activePadMap(), tap: settings.tapJump !== false }; }   // (exact name) the controls used last, for the names of the buttons
export function refreshTeach() { if (!solo || !solo.M.learn) return; const t = teachHtml(solo.S, inHand()); if (t === taught) return; taught = t; $('te-text').innerHTML = t; $('teach').classList.toggle('ok', !!(solo.S.ok || solo.S.end)); $('te-skip').textContent = solo.S.end ? 'Again' : 'Skip'; }   // (exact name) once per picture
function nextLesson() { return Math.max(0, LESSONS.findIndex(L => !saveData.learned[L.id])); }   // (exact name) the first one that is not done yet
export function lessonsDone() { return LESSONS.every(L => saveData.learned[L.id]); }   // (exact name)
function goLearn(i) { startMatch({ mode: 'learn', lesson: i, countdown: 0 }); }   // (exact name)
export function refreshLearn() { const n = nextLesson(), done = LESSONS.filter(L => saveData.learned[L.id]).length; LESSONS.forEach((L, i) => { const d = !!saveData.learned[L.id]; $('f-m' + i).textContent = d ? '\u2713' : i + 1; $('f-' + i).classList.toggle('done', d); $('f-' + i).classList.toggle('cur', i === n && done < LESSONS.length); }); $('f-go').classList.toggle('big', !lessonsDone()); $('f-free').classList.toggle('big', lessonsDone()); $('f-go').textContent = done === LESSONS.length ? 'Once more from the start' : done ? 'Go on: ' + LESSONS[n].name : 'Start'; $('f-note').textContent = done ? done + ' of ' + LESSONS.length + ' done' : 'With your own fighter. The game shows the buttons of whatever you play with.'; }
export function wireLearn() {
  bindTap('m-learn', () => openScreen('learn')); bindTap('f-back', () => openScreen(null)); bindTap('f-free', () => startMatch({ mode: 'training' })); bindTap('f-go', () => goLearn(nextLesson())); LESSONS.forEach((L, i) => bindTap('f-' + i, () => goLearn(i)));
  bindTap('te-skip', () => { if (!solo || !solo.M.learn || matchState !== 'playing') return; if (solo.S.end || solo.S.i >= LESSONS.length - 1) { if (solo.S.end) solo.M.open(solo.S, soloApi, 0); else { openMenu(); openScreen('learn'); } return; } solo.M.open(solo.S, soloApi, solo.S.i + 1); }); bindTap('te-list', () => { openMenu(); openScreen('learn'); });
}

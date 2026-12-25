// The page: finding, showing and tapping its elements, and telling a screen reader about them.
import { Math } from '../sim/exact.js';
import { MUSIC, SFX } from '../audio/sound.js';
import { screen } from './now.js';
import { saveSettings } from './saves.js';
import { refreshMenu } from './menu.js';
import { refreshScreen } from './rooms.js';

export const canvas = document.getElementById('c');
export const ctx = canvas.getContext('2d');
export const msgEl = document.getElementById('msg');
export let cssW = 0, cssH = 0, dpr = 1;
export function cssWTo(v) { return (cssW = v); }
export function cssHTo(v) { return (cssH = v); }
export function dprTo(v) { return (dpr = v); }
// ---- what a screen reader needs and the eye sees by itself (M3-A11Y-05): the highlight, the screen that opened, what is chosen, how a match ended
export const told = { item: '', screen: '' };
export function wordsOf(e) { const t = (e.getAttribute && e.getAttribute('aria-label')) || String(e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim(); return t + (e.classList.contains('cur') ? ', chosen' : ''); }
export function tellReader(t) { const e = document.getElementById('live'); if (e && t && e.textContent !== t) e.textContent = t; }   // (exact name)
export function many(id, n) { const e = $(id), v = n > 22 ? '2' : n > 11 ? '1' : ''; if (e && e.dataset && e.dataset.many !== v) e.dataset.many = v; }   // (exact name) M2-FTR-MORE: how small the cards of a list of fighters are
export const $ = id => document.getElementById(id);
export const isTouch = typeof window !== 'undefined' && (('ontouchstart' in window) || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0));
export let padConnected = false;
export function padConnectedTo(v) { return (padConnected = v); }
export let hand = isTouch ? 'touch' : 'keys', handPad = '';   // M3-UI-06 (exact name): the controls used last: 'touch' | 'keys' | 'pad' (and the name the pad gives itself)
export function handTo(v) { return (hand = v); }
export function handPadTo(v) { return (handPad = v); }
export function show(id, on) { const el = $(id); if (el && el.classList) el.classList[on ? 'remove' : 'add']('hidden'); }
export function cycle(arr, cur) { return arr[(arr.indexOf(cur) + 1) % arr.length]; }
export const TAP = {}, ACT = {};   // id -> tap handler, so the gamepad A button can press the highlighted menu button; id -> what it does, for a second button that does the same
let fingerAt = null;   // where the last finger went down: letting go somewhere else was a scroll, not a tap
export function bindTap(id, fn) {
  const el = $(id); if (!el) return;
  const go = e => { const t = e.changedTouches && e.changedTouches[0]; if (t && fingerAt && Math.hypot(t.clientX - fingerAt[0], t.clientY - fingerAt[1]) > 14) return; e.preventDefault(); SFX.unlock(); SFX.menu(); fn(); MUSIC.unlock(); refreshMenu(); if (screen === 'settings') refreshScreen(); saveSettings(); };
  TAP[id] = go; ACT[id] = fn;
  el.addEventListener('click', go); el.addEventListener('touchend', go, { passive: false });
}
export function wirePage() {   // once, when the page is there: its buttons and listeners
  document.addEventListener('touchstart', e => { hand = 'touch'; const t = e.changedTouches && e.changedTouches[0]; fingerAt = t ? [t.clientX, t.clientY] : null; }, { passive: true, capture: true });
}

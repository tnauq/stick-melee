import { btn, screenHead } from './screens.js';
// Crash reports (ROADMAP M4-REL-03, owner decision 12): when something breaks, the game goes back to the menu; if the player has allowed it, a report stays on this device. Nothing is ever sent.
// A report holds what somebody needs to repeat the fault: the error, the build, where in the game it happened and the match so far as a replay.
export const CRASH_MAX = 5, CRASH_ROWS = Array.from({ length: CRASH_MAX }, (_, i) => i);
export function crashHtml() {
  return screenHead('cr-back', 'Crash reports', btn('cr-keep', '')) + `<div class="k-text"><p id="cr-text"></p></div><div id="cr-list">${CRASH_ROWS.map(i => `<div class="cr-row" id="cr-${i}"><b id="cr-t${i}"></b><span id="cr-w${i}"></span></div>`).join('')}</div><div class="row s-foot">${btn('cr-del', 'Delete all')}${btn('cr-save', 'Save as a file', 'big')}</div>`;
}
export function crashItems() { return ['cr-keep', 'cr-save', 'cr-del', 'cr-back']; }
const short = (v, n) => String(v === undefined || v === null ? '' : v).slice(0, n);
export function crashReport(err, facts, at) {   // facts = { build, version, where: {...}, agent, size, replay: text or null }
  return { id: at, at, error: short((err && err.message) || err, 400) || 'unknown', stack: short(err && err.stack, 4000), build: short(facts.build, 40), version: short(facts.version, 20), where: facts.where || {}, agent: short(facts.agent, 300), size: short(facts.size, 40), replay: facts.replay || null };
}
export function crashFile(L) { return JSON.stringify({ game: 'stick-melee', kind: 'crash reports', reports: L }, null, 1); }
export function crashWords(R) { const w = R.where || {}; return [new Date(R.at).toLocaleString(), 'build ' + (R.build || '?'), w.screen || w.mode || w.state, w.stage, w.fighters].filter(Boolean).join(', '); }
// ---- the shelf: IndexedDB where there is one, otherwise only this visit remembers; never more than CRASH_MAX, the oldest goes first
export const crashShelf = (() => {
  let base = null, memory = []; const ask = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const open = () => base || (base = new Promise((ok, no) => { if (typeof globalThis.indexedDB === 'undefined') return no(); const r = globalThis.indexedDB.open('stick-melee-crashes', 1); r.onupgradeneeded = () => { r.result.createObjectStore('reports', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error); }));
  const store = async (mode, f) => { const d = await open(); return ask(f(d.transaction('reports', mode).objectStore('reports'))); };
  const all = async () => { try { memory = await store('readonly', s => s.getAll()); } catch (e) { base = Promise.reject(e); base.catch(() => 0); } return memory.slice().sort((a, b) => b.at - a.at); };
  return {
    all,
    async add(R) { const L = (await all()).filter(q => q.id !== R.id); memory = [R, ...L].slice(0, CRASH_MAX); try { await store('readwrite', s => s.put(R)); for (const q of L.slice(CRASH_MAX - 1)) await store('readwrite', s => s.delete(q.id)); } catch (e) { /* only this visit remembers */ } },
    async clear() { memory = []; try { await store('readwrite', s => s.clear()); } catch (e) { /* nothing was kept */ } },
  };
})();

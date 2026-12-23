// Bakes sounds in a thread of its own, so that the picture never stutters. The page asks for names, the worker sends them back one by one. Where the browser has no such worker the page bakes itself (BAKERY in index.html).
import { bakeSound } from './kit.js';
export function openOven(ready) {   // -> ask([name, ...]), or null; ready(name, sound) for each, ready(null) = the oven broke down
  if (typeof window === 'undefined' || typeof window.Worker !== 'function') return null;
  try { const w = new window.Worker('./src/audio/oven.js', { type: 'module' }); w.onmessage = e => ready(e.data.name, e.data.sound); w.onerror = () => { w.terminate(); ready(null); }; return names => w.postMessage(names); } catch (e) { return null; }
}
if (typeof WorkerGlobalScope === 'function' && self instanceof WorkerGlobalScope) self.onmessage = e => { const todo = e.data.slice(), step = () => { const name = todo.shift(); if (name === undefined) return; const sound = bakeSound(name); self.postMessage({ name, sound }, sound.ch.map(c => c.buffer)); setTimeout(step, 0); }; step(); };   // a pause after each, so that a newer wish gets its turn

// What the tests cannot see (ROADMAP M2-ENG-01): they run every module in one scope, where every name is known and every variable can be written. In a browser each module knows only its own names and what it
// imports, and an imported variable is read-only there. A module that forgets an import, or writes `matchState = 'paused'` instead of matchStateTo('paused'), passes every test and breaks the page.
//   node --expose-internals tools/names.js [folder]        prints every such place, exit 1 when there is one (tools/check.sh runs it)
// The parser is the one that Node itself carries (acorn). Also refused: the same name at the top level of two modules, an import of something that the other file does not export, and a module of src/sim that imports from src/ui, src/render, src/audio, src/input or src/net.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..')); let acorn; try { acorn = require('internal/deps/acorn/acorn/dist/acorn'); } catch (e) { console.error('names: run it with node --expose-internals'); process.exit(2); }
const BROWSER = new Set('window document navigator location history screen self localStorage sessionStorage indexedDB caches fetch Request Response Headers Blob File FileReader Image Audio URL URLSearchParams crypto performance console requestAnimationFrame cancelAnimationFrame setTimeout clearTimeout setInterval clearInterval queueMicrotask structuredClone alert confirm prompt matchMedia getComputedStyle Event CustomEvent KeyboardEvent MessageEvent AudioContext webkitAudioContext OfflineAudioContext AudioWorkletNode SpeechSynthesisUtterance speechSynthesis MediaRecorder MediaStream OffscreenCanvas Path2D ImageData ImageBitmap createImageBitmap HTMLCanvasElement HTMLElement Element Node DOMParser MutationObserver ResizeObserver IntersectionObserver WebSocket RTCPeerConnection RTCSessionDescription RTCIceCandidate BroadcastChannel Worker SharedWorker ServiceWorker Notification CompressionStream DecompressionStream ReadableStream TextEncoder TextDecoder AbortController FontFace WebGL2RenderingContext postMessage onmessage addEventListener removeEventListener dispatchEvent innerWidth innerHeight devicePixelRatio btoa atob'.split(' '));
const LANGUAGE = new Set(Object.getOwnPropertyNames(globalThis).filter(n => !/^(process|require|module|exports|global|Buffer|__)/.test(n)).concat('undefined', 'NaN', 'Infinity', 'arguments', 'globalThis'));
const files = []; (function walk(d) { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) e.isDirectory() ? walk(d + '/' + e.name) : e.name.endsWith('.js') && files.push(d + '/' + e.name); })('src');
const bad = [], parse = f => acorn.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'), { ecmaVersion: 'latest', sourceType: 'module', locations: true }), T = Object.fromEntries(files.map(f => [f, parse(f)])), OUT = {};
const patNames = (p, out) => { if (!p) return out; if (p.type === 'Identifier') out.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => patNames(q.type === 'RestElement' ? q.argument : q.value, out)); else if (p.type === 'ArrayPattern') p.elements.forEach(q => patNames(q, out)); else if (p.type === 'AssignmentPattern') patNames(p.left, out); else if (p.type === 'RestElement') patNames(p.argument, out); return out; };
const declared = s => { const d = s.type === 'ExportNamedDeclaration' ? s.declaration : s; return !d ? [] : d.type === 'VariableDeclaration' ? d.declarations.flatMap(q => patNames(q.id, [])) : /^(Function|Class)Declaration$/.test(d.type) ? [d.id.name] : []; };
{ const HOME = new Map(); for (const f of files) for (const n of T[f].body.flatMap(declared)) { if (HOME.has(n)) bad.push(`${f} declares ${n}, and so does ${HOME.get(n)}: the tests put all modules into one scope, a name at the top level is there once`); HOME.set(n, f); } }
for (const f of files) OUT[f] = new Set(T[f].body.filter(s => s.type === 'ExportNamedDeclaration').flatMap(declared));
const kids = n => Object.keys(n).flatMap(k => (k === 'loc' || k === 'start' || k === 'end' || k === 'type' ? [] : Array.isArray(n[k]) ? n[k].filter(q => q && typeof q.type === 'string') : n[k] && typeof n[k].type === 'string' ? [n[k]] : []));
// the names a block or a function declares for itself; `var` and functions of the blocks inside count for the function around them
const hoisted = (n, out, top) => { if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(q => patNames(q.id, out)); if (n.type === 'FunctionDeclaration' && !top) { out.push(n.id.name); return out; } if (/Function/.test(n.type) && !top) return out; kids(n).forEach(q => hoisted(q, out)); return out; };
const blockNames = B => B.flatMap(s => (s.type === 'VariableDeclaration' ? s.declarations.flatMap(q => patNames(q.id, [])) : /^(Function|Class)Declaration$/.test(s.type) ? [s.id.name] : []));
for (const f of files) {
  const own = new Set(T[f].body.flatMap(declared)), from = new Map(), say = (n, t) => bad.push(`${f}:${n.loc.start.line} ${t}`);
  for (const s of T[f].body) if (s.type === 'ImportDeclaration') { const g = path.posix.normalize(path.posix.join(path.posix.dirname(f), s.source.value)); if (!OUT[g]) { say(s, 'imports ' + g + ', which does not exist'); continue; } if (/^src\/sim\//.test(f) && /^src\/(ui|render|audio|input|net)\//.test(g)) say(s, 'the simulation knows nothing of the page, but imports ' + g); s.specifiers.forEach(q => { from.set(q.local.name, g); if (!OUT[g].has(q.imported.name)) say(s, `${g} exports no ${q.imported.name}`); }); }
  const read = (n, S) => { if (S.some(s => s.has(n.name)) || own.has(n.name) || from.has(n.name) || LANGUAGE.has(n.name) || BROWSER.has(n.name)) return; const home = files.find(g => OUT[g].has(n.name) || T[g].body.some(s => declared(s).includes(n.name))); say(n, `${n.name} is neither declared nor imported` + (home ? ` (it lives in ${home})` : '')); };
  const write = (p, S) => { patNamesNodes(p).forEach(n => { if (n.type === 'Identifier' && !S.some(s => s.has(n.name)) && from.has(n.name)) say(n, `writes to ${n.name}, which belongs to ${from.get(n.name)}: call its ${n.name}To(value)`); }); };
  const patNamesNodes = p => (!p ? [] : p.type === 'Identifier' ? [p] : p.type === 'ObjectPattern' ? p.properties.flatMap(q => patNamesNodes(q.type === 'RestElement' ? q.argument : q.value)) : p.type === 'ArrayPattern' ? p.elements.flatMap(patNamesNodes) : p.type === 'AssignmentPattern' ? patNamesNodes(p.left) : p.type === 'RestElement' ? patNamesNodes(p.argument) : []);
  const go = (n, S) => {
    switch (n.type) {
      case 'ImportDeclaration': return;
      case 'Identifier': read(n, S); return;
      case 'MemberExpression': go(n.object, S); if (n.computed) go(n.property, S); return;
      case 'Property': case 'PropertyDefinition': case 'MethodDefinition': if (n.computed) go(n.key, S); if (n.value) go(n.value, S); return;
      case 'LabeledStatement': go(n.body, S); return; case 'BreakStatement': case 'ContinueStatement': return;
      case 'AssignmentExpression': write(n.left, S); go(n.left, S); go(n.right, S); return;
      case 'UpdateExpression': write(n.argument, S); go(n.argument, S); return;
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': { const N = new Set(n.params.flatMap(p => patNames(p, []))); if (n.id) N.add(n.id.name); N.add('arguments'); if (n.body.type === 'BlockStatement') hoisted(n.body, [], true).forEach(x => N.add(x)); const Q = [N, ...S]; n.params.forEach(p => pat(p, Q)); go(n.body, Q); return; }
      case 'ClassDeclaration': case 'ClassExpression': if (n.superClass) go(n.superClass, S); go(n.body, n.id ? [new Set([n.id.name]), ...S] : S); return;
      case 'BlockStatement': case 'StaticBlock': { const Q = [new Set(blockNames(n.body)), ...S]; n.body.forEach(q => go(q, Q)); return; }
      case 'SwitchStatement': { go(n.discriminant, S); const Q = [new Set(blockNames(n.cases.flatMap(c => c.consequent))), ...S]; n.cases.forEach(c => { if (c.test) go(c.test, Q); c.consequent.forEach(q => go(q, Q)); }); return; }
      case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': { const d = n.init || n.left, Q = d && d.type === 'VariableDeclaration' ? [new Set(blockNames([d])), ...S] : S; if (n.left && d.type !== 'VariableDeclaration') write(d, S); [n.init, n.left, n.right, n.test, n.update, n.body].forEach(q => q && go(q, Q)); return; }
      case 'CatchClause': { const Q = [new Set(patNames(n.param, [])), ...S]; if (n.param) pat(n.param, Q); go(n.body, Q); return; }
      case 'VariableDeclarator': pat(n.id, S); if (n.init) go(n.init, S); return;
      case 'MetaProperty': return;
      default: kids(n).forEach(q => go(q, S));
    }
  };
  const pat = (p, S) => { if (!p) return; if (p.type === 'AssignmentPattern') { pat(p.left, S); go(p.right, S); } else if (p.type === 'ObjectPattern') p.properties.forEach(q => { if (q.type === 'RestElement') return; if (q.computed) go(q.key, S); pat(q.value, S); }); else if (p.type === 'ArrayPattern') p.elements.forEach(q => pat(q, S)); };
  T[f].body.forEach(s => go(s.type === 'ExportNamedDeclaration' ? s.declaration : s, []));
}
if (bad.length) { console.log(bad.slice(0, 40).join('\n') + (bad.length > 40 ? `\n... and ${bad.length - 40} more` : '')); process.exit(1); }
console.log(`names: ${files.length} modules, every name is declared once or imported, nobody writes to what belongs to another`);

// The game's script as ONE piece of source, for the node harness and tools/check.sh (reviewer-owned; ROADMAP M2-ENG-01 step 1).
// index.html holds exactly one <script> element, inline: a classic script (the single-file game) or, from M2-ENG-01a on,
// <script type="module"> whose code may import modules under src/. The harness cannot load ES modules into its `new Function`
// sandbox, so this file bundles them the simple way: every imported module's code comes first (depth first, each module once,
// in import order), with its import lines removed and the `export ` keyword dropped, then the inline script. All modules
// therefore share one scope, which is why DEV_RULES "Modules" asks for top-level names unique across the game.
// Allowed module syntax (anything else is refused here, so the bundle never silently differs from what the browser runs):
//   import { a, b } from './rel/path.js';      one line, named imports only, relative path, no `as`
//   export function f / export const x / export let y / export class C     (no export default, no export { }, no import *)
const fs = require('fs');
const path = require('path');

function scriptTags(html) { return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(m => ({ attrs: m[1], code: m[2] })); }

// root: the repo folder; html: index.html's text (default: read it). Returns { code, module, files, errors }.
function gameSource(root, html) {
  if (html === undefined) html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const errors = [], files = [], parts = [], seen = new Set();
  const tags = scriptTags(html);
  if (tags.length !== 1) errors.push(`index.html must hold exactly one <script> element, found ${tags.length}`);
  const tag = tags[0] || { attrs: '', code: '' };
  if (/\bsrc\s*=/i.test(tag.attrs)) errors.push('the <script> element must be inline (no src=): the game code starts in index.html');
  const isModule = /\btype\s*=\s*["']?module\b/i.test(tag.attrs);
  const IMPORT = /^[ \t]*import\b.*$/gm, NAMED = /^[ \t]*import\s*\{\s*([\w$]+(?:\s*,\s*[\w$]+)*)\s*,?\s*\}\s*from\s*(['"])(\.{1,2}\/[^'"]+\.js)\2\s*;?[ \t]*$/;
  function load(code, fromDir, label) {
    code = code.replace(IMPORT, line => {
      const m = line.match(NAMED);
      if (!m) { errors.push(`${label}: unsupported import form (use: import { a, b } from './x.js';): ${line.trim().slice(0, 100)}`); return ''; }
      if (!isModule) { errors.push(`${label}: an import in a classic <script> (index.html needs type="module" first)`); return ''; }
      const rel = path.posix.normalize(path.posix.join(fromDir, m[3]));
      if (!/^src\/[a-z0-9_\/-]+\.js$/.test(rel)) { errors.push(`${label}: imports ${rel}: modules live under src/ (lower-case names, .js)`); return ''; }
      if (!seen.has(rel)) {
        seen.add(rel); let text = null;
        try { text = fs.readFileSync(path.join(root, rel), 'utf8'); } catch (e) { errors.push(`${label}: imports ${rel}, which does not exist`); }
        if (text !== null) { const body = load(text, path.posix.dirname(rel), rel); files.push(rel); parts.push(`// ---- ${rel} ----\n` + body); }   // its own imports first
      }
      return '';   // the import line becomes an empty line (line numbers inside the file stay the same)
    });
    if (label !== 'index.html') {
      if (/^\s*export\s+(default\b|\{|\*)/m.test(code)) errors.push(`${label}: only "export function / const / let / class" is supported`);
      if (!/^export\s+(async\s+)?(function|const|let|class)\b/m.test(code)) errors.push(`${label}: exports nothing (an emptied or stub module)`);
      code = code.replace(/^export\s+(?=(async\s+)?(function|const|let|class)\b)/gm, '');
    } else if (/^\s*export\b/m.test(code)) errors.push('index.html: the inline script exports nothing (exports belong in src/ modules)');
    if (/\bimport\s*\(/.test(code)) errors.push(`${label}: dynamic import() is not supported`);
    return code;
  }
  const main = load(tag.code, '.', 'index.html');
  // A module script runs in strict mode in the browser, so the harness runs the bundle in strict mode too.
  const code = (isModule ? "'use strict';\n" : '') + parts.join('\n') + (parts.length ? '\n// ---- index.html ----\n' : '') + main;
  return { code, module: isModule, files, errors };
}

module.exports = { gameSource, scriptTags };

// CLI (tools/check.sh): node tools/game-source.js <out.js>  -> writes the bundle, prints the module list, exit 1 on any error.
if (require.main === module) {
  const root = path.join(__dirname, '..');
  const r = gameSource(root);
  if (r.errors.length) { for (const e of r.errors) console.error('game-source: ' + e); process.exit(1); }
  if (process.argv[2]) fs.writeFileSync(process.argv[2], r.code);
  console.log(r.files.join('\n'));
}

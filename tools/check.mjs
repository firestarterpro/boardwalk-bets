// Static checks for things that have broken before. Run with: npm run check
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const publicDir = join(root, 'public');
const problems = [];
const read = path => readFileSync(path, 'utf8');
const name = path => relative(root, path).replaceAll('\\', '/');
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);

const modules = walk(join(publicDir, 'src')).filter(path => path.endsWith('.js'));
const scripts = [...modules, join(publicDir, 'sw.js'), join(root, 'worker', 'index.js'), ...walk(join(root, 'tools')).filter(path => path.endsWith('.mjs'))];

// 1. Every script parses.
for (const path of scripts) {
  try { execFileSync(process.execPath, ['--check', path], { stdio: 'pipe' }); } catch (error) { problems.push(`${name(path)} does not parse: ${error.stderr}`); }
}

// 2. No garbled text. An editor once turned the bonus icons into U+FFFD and control characters.
const textFiles = walk(publicDir).filter(path => ['.js', '.css', '.html', '.json', '.webmanifest', '.svg'].includes(extname(path)));
for (const path of [...textFiles, join(root, 'worker', 'index.js')]) {
  read(path).split('\n').forEach((line, index) => {
    if (/[�\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/.test(line)) problems.push(`${name(path)}:${index + 1} has garbled characters`);
  });
}

// 3. No call to a function that no longer exists. Two bonus screens were once deleted while still being called.
const keywords = new Set(['if', 'for', 'while', 'switch', 'catch', 'return', 'function', 'await', 'typeof', 'super', 'import', 'async', 'of', 'in', 'new', 'void', 'else', 'do', 'case', 'throw', 'delete', 'yield']);
// Browser functions, plus CSS functions that appear inside template strings.
const browserOnly = new Set(['rgba', 'rgb', 'hsl', 'url', 'translate', 'rotate', 'scale', 'calc', 'clamp', 'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle', 'matchMedia', 'Image', 'Path2D', 'AudioContext', 'ResizeObserver', 'MutationObserver', 'IntersectionObserver', 'confirm', 'alert', 'PointerEvent', 'KeyboardEvent', 'FileReader', 'addEventListener', 'removeEventListener']);
for (const path of modules) {
  // Comments and plain quoted strings are dropped; template literals stay because they can hold calls.
  const code = read(path).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1').replace(/'(?:[^'\\\n]|\\.)*'/g, "''").replace(/"(?:[^"\\\n]|\\.)*"/g, '""');
  for (const called of new Set([...code.matchAll(/(?<![\w$.\-])([A-Za-z_$][\w$]*)\(/g)].map(match => match[1]))) {
    if (keywords.has(called) || browserOnly.has(called) || called in globalThis) continue;
    const escaped = called.replaceAll('$', '\\$');
    const defined = new RegExp(`(?<![\\w$.\\-])${escaped}(?![\\w$(\\-])|function\\s*\\*?\\s*${escaped}\\(|^\\s*(?:async\\s+)?${escaped}\\([^;]*\\)\\s*\\{`, 'm').test(code);
    if (!defined) problems.push(`${name(path)} calls ${called}(), which does not exist`);
  }
}

// 4. The offline list matches the files on disk.
const worker = read(join(publicDir, 'sw.js'));
const listed = [...worker.matchAll(/'(?:\.)?(\/[^']+\.[a-z0-9]+)'/g)].map(match => match[1]).filter(path => path !== '/sw.js');
for (const path of listed) if (!existsSync(join(publicDir, path))) problems.push(`public/sw.js lists a missing file: ${path}`);
for (const path of modules) {
  const served = `/${relative(publicDir, path).replaceAll('\\', '/')}`;
  if (!listed.includes(served)) problems.push(`public/sw.js does not save ${served} for offline play`);
}
if (listed.includes('/index.html')) problems.push('public/sw.js must save "./", not index.html: Cloudflare redirects index.html and the first offline launch fails');

// 5. Every picture named by the art catalog, the page, the styles, the code or the manifest exists.
const { slots } = JSON.parse(read(join(publicDir, 'assets', 'slots.json')));
const named = new Set(Object.values(slots).map(slot => slot.src).filter(Boolean));
for (const path of textFiles) for (const match of read(path).matchAll(/["'(`](?:\.)?(\/assets\/[\w./-]+\.(?:png|jpe?g|svg|webp|woff2|json))/g)) named.add(match[1]);
const saved = new Set([...listed, ...Object.values(slots).map(slot => slot.src)]);
for (const path of [...modules, join(publicDir, 'styles.css'), join(publicDir, 'index.html')]) {
  for (const match of read(path).matchAll(/["'(`](?:\.)?(\/assets\/[\w./-]+\.(?:png|jpe?g|svg|webp|woff2))/g)) {
    if (!saved.has(match[1])) problems.push(`${name(path)} uses ${match[1]}, which public/sw.js does not save for offline play`);
  }
}
for (const path of named) if (!existsSync(join(publicDir, path))) problems.push(`missing file: ${path}`);

// 6. Every symbol on all 22 machines has its own picture and a plain name, and Tennessee keeps its own art.
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const load = file => import(pathToFileURL(join(publicDir, 'src', file)).href);
const { CABINETS } = await load('core/game.js');
const { SYMBOL_META, WILD_SYMBOL, getSymbolLabel, resolveThemeSymbolSrc } = await load('slots/symbols.js');
for (const cabinet of Object.values(CABINETS)) {
  const seen = new Map();
  for (const symbol of new Set([...cabinet.symbols, cabinet.wildSymbol ?? WILD_SYMBOL, cabinet.scatter, cabinet.butterflySymbol, cabinet.eggSymbol].filter(Boolean))) {
    const src = resolveThemeSymbolSrc(symbol, cabinet.theme, slots) ?? SYMBOL_META[symbol]?.imageSrc;
    if (!src || !existsSync(join(publicDir, src))) problems.push(`${cabinet.id}: ${symbol} has no picture`);
    else if (symbol.startsWith('tt-') && !src.includes('/tennessee-sym-')) problems.push(`${cabinet.id}: ${symbol} lost its Tennessee art`);
    else if (seen.has(src)) problems.push(`${cabinet.id}: ${symbol} and ${seen.get(src)} share one picture`);
    seen.set(src, symbol);
    if (!/^[A-Za-z0-9][A-Za-z0-9 ]+$/.test(getSymbolLabel(symbol))) problems.push(`${cabinet.id}: ${symbol} has no plain name`);
  }
}
if (Object.keys(CABINETS).length !== 22) problems.push(`expected 22 machines, found ${Object.keys(CABINETS).length}`);

// 7. Names that saved games depend on.
if (!read(join(publicDir, 'src', 'core', 'storage.js')).includes("SAVE_KEY = 'boardwalk-bets-save'")) problems.push('SAVE_KEY changed: every existing save would disappear');
if (!/CACHE = 'boardwalk-bets-shell-v\d+'/.test(worker)) problems.push('the offline cache name lost its boardwalk-bets-shell- prefix');

if (problems.length) {
  console.error(`FAIL: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`PASS: ${scripts.length} scripts, ${textFiles.length} text files, ${named.size} pictures and fonts, ${listed.length} offline files`);

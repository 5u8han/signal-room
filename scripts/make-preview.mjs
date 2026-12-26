// Copies dist/ into a folder that can be published as a private preview page.
//   node scripts/make-preview.mjs <outDir>
// The copy drops the files that only make sense on the real host (_headers, _redirects, the operator
// dashboard), hands the first page's <body> back to the site (the preview host wraps that page in a
// document whose own body colors would otherwise win), and escapes raw control bytes that the preview
// host refuses. dist/ itself is never touched. Writes <outDir>/../preview-files.json.
import {cp, rm, readFile, writeFile, readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
if (!process.argv[2]) { console.error('usage: node scripts/make-preview.mjs <outDir>'); process.exit(2); }
const out = path.resolve(process.argv[2]);
await rm(out, {recursive: true, force: true});
await cp(path.join(root, 'dist'), out, {recursive: true});
for (const name of ['_headers', '_redirects', 'dashboard.html', 'dashboard']) await rm(path.join(out, name), {recursive: true, force: true});

// The host's wrapper sets `body{font:14px …;background:#fff;color:#000}` outside any cascade layer, which beats
// the site's layered base styles. Hand the body back: the site's own font, colors and line height come from <html>.
const reset = '<style>body{font-family:inherit;font-size:inherit;line-height:1.6;background:transparent;color:inherit}</style>';
const entry = path.join(out, 'index.html');
let first = await readFile(entry, 'utf8');
if (!first.includes('<script>(()=>{')) throw new Error('index.html has no inline theme script to anchor the preview style');
first = first.replace('<script>(()=>{', () => `${reset}<script>(()=>{`);
first = first.replace(/<title>[^<]*<\/title>/, '<title>5u8han Site Preview</title>');
await writeFile(entry, first);

// The Webamp bundle carries raw control bytes inside string literals; the host rejects them.
const bundle = path.join(out, 'vendor/webamp/webamp.bundle.min.js');
const bytes = await readFile(bundle);
let escaped = 0;
const parts = [];
for (const byte of bytes) {
  if (byte <= 0x08 || byte === 0x0b || byte === 0x0c || (byte >= 0x0e && byte <= 0x1f)) { parts.push(Buffer.from('\\x' + byte.toString(16).padStart(2, '0'))); escaped++; }
  else parts.push(Buffer.from([byte]));
}
if (escaped) await writeFile(bundle, Buffer.concat(parts));

const types = {html: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', mp3: 'audio/mpeg', mp4: 'video/mp4', ttf: 'font/ttf', woff2: 'font/woff2', txt: 'text/plain', md: 'text/markdown'};
async function walk(dir) {
  const list = [];
  for (const e of await readdir(dir, {withFileTypes: true})) {
    const full = path.join(dir, e.name);
    list.push(...(e.isDirectory() ? await walk(full) : [full]));
  }
  return list;
}
const all = await walk(out);

// Nothing else may carry raw control bytes in a text file, or the host refuses the whole publish.
for (const file of all.filter(f => /\.(html|css|js|mjs|json|svg|txt|md)$/.test(f))) {
  const text = await readFile(file);
  if (text.some(b => b <= 0x08 || b === 0x0b || b === 0x0c || (b >= 0x0e && b <= 0x1f))) throw new Error(`${path.relative(out, file)} still has raw control bytes`);
}

const files = all.map(f => path.relative(out, f).split(path.sep).join('/')).sort().map(p => ({path: p, contentType: types[p.split('.').pop()] || undefined}));
await writeFile(path.join(out, '..', 'preview-files.json'), JSON.stringify(files, null, 1));
console.log(`${files.length} files in ${out} (${escaped} control bytes escaped). List: ${path.join(out, '..', 'preview-files.json')}`);

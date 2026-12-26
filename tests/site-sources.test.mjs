// Source-level checks that need no build: the hero markup and its engine, the résumé link, the 404 page and the version.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = file => readFile(path.join(root, file), 'utf8');

test('every id the engine looks up is in the hero markup, and the "At the desk" band is gone', async () => {
  const stage = await read('src/lab/stage.html');
  const ids = new Set();
  for (const name of ['homelab.js', 'homelab-actor.js', 'homelab-effects.js', 'homelab-layout.js']) {
    const text = await read(`src/lab/${name}`);
    for (const [, id] of text.matchAll(/\$\('#([A-Za-z][\w-]*)/g)) ids.add(id);
  }
  assert.ok(ids.size > 20, 'the engine should look up a good number of ids');
  for (const id of ids) assert.ok(stage.includes(`id="${id}"`), `#${id} is looked up by the engine but is not in stage.html`);
  assert.doesNotMatch(stage, /homelab-hud|hud-controls|AT THE DESK/i);
  assert.match(stage, /class="lab-bubble" id="lab-hud"/);
});

test('the story controls live in the bar under the room, before the view controls', async () => {
  const stage = await read('src/lab/stage.html');
  const bar = stage.slice(stage.indexOf('class="homelab-deskbar"'));
  const order = ['lab-pause', 'lab-step', 'lab-auto', 'lab-greet', 'lab-flow', 'lab-sound', 'lab-zoom', 'lab-console-open', 'lab-reset'].map(id => bar.indexOf(`id="${id}"`));
  assert.ok(order.every(i => i > -1), 'a control is missing from the bar');
  assert.deepEqual([...order].sort((a, b) => a - b), order, 'the controls are out of order');
});

test('the idle phase label is empty, so "At the desk" is never shown or announced', async () => {
  const engine = await read('src/lab/homelab.js');
  assert.match(engine, /const labels=\{idle:'',/);
  assert.doesNotMatch(engine, /textContent=phase==='idle'\?'[^']*at the desk/i);
});

test('the narrowest phones lose the contact label: that rule comes after the base label rule (same specificity, later wins)', async () => {
  const css = await read('src/styles/main.css');
  const base = css.indexOf('.contact-label { display: inline-flex');
  const narrow = css.indexOf('@media (max-width: 21rem) { .contact-label { display: none; }');
  assert.ok(base > -1 && narrow > -1, 'both contact-label rules should exist');
  assert.ok(narrow > base, 'the narrow-phone rule must follow the base rule or it never applies');
});

test('the résumé is a real PDF behind a link, kept out of search results and free of the page policy', async () => {
  const site = JSON.parse(await read('content/site.json'));
  assert.equal(site.links.resume, 'assets/Subhan-Resume.pdf');
  const file = path.join(root, 'public', site.links.resume);
  assert.ok(existsSync(file), 'the PDF is missing from public/');
  assert.equal((await readFile(file)).subarray(0, 5).toString('latin1'), '%PDF-');
  const headers = await read('public/_headers');
  assert.match(headers, /\/assets\/\*\.pdf\s*\n\s*! Content-Security-Policy\s*\n\s*X-Robots-Tag: noindex, nofollow/);
});

test('the contact mark has both variants and the button offers the résumé', async () => {
  const mark = await read('src/components/ContactMark.tsx');
  const paths = [...mark.matchAll(/(caron|plain): "(M[^"]+)"/g)];
  assert.equal(paths.length, 2);
  for (const [, , d] of paths) assert.match(d, /Z$/);
  assert.notEqual(paths[0][2], paths[1][2]);
  const button = await read('src/app/ContactButton.tsx');
  assert.match(button, /href=\{resume\}/);
  assert.match(button, /target="_blank"/);
  assert.match(button, /Contact and résumé/);
});

test('the 404 page is self-contained: no inline script, no other host, every file it names exists', async () => {
  const html = await read('public/404.html');
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i, 'an inline script would break the site policy');
  assert.doesNotMatch(html, /(?:src|href)="(?:https?:)?\/\//i);
  assert.doesNotMatch(html, /url\(\s*['"]?(?:https?:)?\/\//i);
  const refs = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g), ...html.matchAll(/url\(\s*['"]?(\/assets\/[^'")]+)/g)].map(m => m[1]);
  assert.ok(refs.length >= 6);
  for (const ref of refs) assert.ok(existsSync(path.join(root, 'public', ref)), `${ref} is missing from public/`);
  assert.match(await read('wrangler.jsonc'), /"not_found_handling"\s*:\s*"404-page"/);
});

test('the version is the same in package.json, package-lock.json and the README', async () => {
  const pkg = JSON.parse(await read('package.json'));
  const lock = JSON.parse(await read('package-lock.json'));
  assert.equal(lock.version, pkg.version);
  assert.equal(lock.packages[''].version, pkg.version);
  assert.match(await read('README.md'), new RegExp(`Current version: \\*\\*${pkg.version.replace(/\./g, '\\.')}\\*\\*`));
});

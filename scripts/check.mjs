// Checks the built site in dist/ and the sources behind it.   npm run build && npm run check
import {createHash} from 'node:crypto';
import {access, readdir, readFile} from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');
const problems = [];
const fail = message => problems.push(message);

async function walk(dir, skip = []) {
  const out = [];
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    if (skip.includes(entry.name)) continue;
    const file = path.join(dir, entry.name);
    out.push(...(entry.isDirectory() ? await walk(file, skip) : [file]));
  }
  return out;
}
const rel = file => path.relative(dist, file).split(path.sep).join('/');
const exists = async file => access(file).then(() => true, () => false);
const escapeHtml = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

if (!await exists(path.join(dist, 'index.html'))) { console.error('dist/ is empty. Run npm run build first.'); process.exit(1); }
const files = await walk(dist);
const own = files.filter(f => !rel(f).startsWith('vendor/'));

// 1. Sources parse and type-check.
const sourceScripts = [
  ...(await walk(path.join(root, 'src'))).filter(f => /\.(js|mjs)$/.test(f)),
  path.join(root, 'server.mjs'),
  ...(await walk(path.join(root, 'worker'))).filter(f => /\.(js|mjs)$/.test(f)),
  ...(await walk(path.join(root, 'scripts'))).filter(f => /\.(js|mjs)$/.test(f))
];
for (const file of sourceScripts) {
  const run = spawnSync(process.execPath, ['--check', file], {encoding: 'utf8'});
  if (run.status !== 0) fail(`${path.relative(root, file)} does not parse: ${run.stderr.split('\n')[0]}`);
}
// tsc is a Node script; running it through node avoids the .cmd shims that Windows needs for node_modules/.bin.
const types = spawnSync(process.execPath, [path.join(root, 'node_modules', 'typescript', 'bin', 'tsc'), '--noEmit'], {cwd: root, encoding: 'utf8'});
if (types.status !== 0) fail(`tsc found type errors:\n${(types.stdout + types.stderr).trim().split('\n').slice(0, 8).join('\n')}`);

// 2. The page set is exactly what is meant to be served.
const pages = files.filter(f => f.endsWith('.html') && !rel(f).startsWith('vendor/'));
const expectedPages = ['404.html', 'dashboard.html', 'experience.html', 'index.html', 'music.html', 'skills.html'];
const actualPages = pages.map(rel).sort();
if (actualPages.join() !== expectedPages.join()) fail(`Pages in dist/ are ${actualPages.join(', ')}; expected ${expectedPages.join(', ')}`);

// 3. Every page: prerendered, one h1, noindex, and local links, anchors and assets resolve.
const sitePages = ['index.html', 'experience.html', 'skills.html', 'music.html'];
let linkCount = 0;
const htmlByFile = new Map();
for (const file of pages) {
  const name = rel(file);
  const html = await readFile(file, 'utf8');
  htmlByFile.set(name, html);
  for (const token of ['name="viewport"', '<title>', 'noindex']) if (!html.includes(token)) fail(`${name} is missing ${token}`);
  if (!sitePages.includes(name)) continue;
  if (html.includes('<!--app-->')) fail(`${name} was not prerendered (the <!--app--> marker is still there)`);
  if (!html.includes('sub-theme')) fail(`${name} does not carry the inline theme boot script`);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) fail(`${name} has ${h1} h1 elements`);
  if (!/<main id="main"[^>]*>\s*<\w/.test(html)) fail(`${name} has an empty <main>`);
}
for (const [name, html] of htmlByFile) {
  for (const [, target] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue;
    const [pathPart, anchor] = [target.split(/[?#]/)[0], target.includes('#') ? target.split('#')[1] : ''];
    // The 404 page is served at any depth, so its links are root-absolute: they resolve against dist/, not against the page.
    const destination = pathPart.startsWith('/') ? path.join(dist, pathPart) : pathPart ? path.resolve(path.dirname(path.join(dist, name)), pathPart) : path.join(dist, name);
    if (!await exists(destination)) { fail(`${name} links to a missing file: ${target}`); continue; }
    if (anchor && destination.endsWith('.html')) {
      const other = htmlByFile.get(rel(destination)) ?? await readFile(destination, 'utf8');
      if (!other.includes(`id="${anchor}"`)) fail(`${name} links to a missing anchor: ${target}`);
    }
    linkCount++;
  }
}

// 4. Imports and url() references inside the bundles resolve; the lab's art files exist.
for (const file of own.filter(f => /\.(js|css)$/.test(f) && rel(f).startsWith('build/'))) {
  const text = await readFile(file, 'utf8');
  const base = path.dirname(file);
  const refs = [
    ...[...text.matchAll(/\bfrom\s*['"](\.{1,2}\/[^'"]+)['"]/g)].map(m => m[1]),
    ...[...text.matchAll(/\bimport\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g)].map(m => m[1]),
    ...(file.endsWith('.css') ? [...text.matchAll(/url\(\s*['"]?(?!data:|https?:|#|%23)([^'")]+)['"]?\s*\)/g)].map(m => m[1]) : [])
  ];
  for (const ref of refs) if (!await exists(path.resolve(base, ref.split(/[?#]/)[0]))) fail(`${rel(file)} references a missing file: ${ref}`);
}
const artSources = [...(await walk(path.join(root, 'src'))).filter(f => /\.(js|html|tsx|ts|css)$/.test(f))];
for (const file of artSources) {
  const text = await readFile(file, 'utf8');
  for (const [, ref] of text.matchAll(/['"(]\/?(assets\/[\w./-]+\.(?:webp|png|jpg|svg|mp3))/g)) if (!await exists(path.join(dist, ref))) fail(`${path.relative(root, file)} uses ${ref}, which is not in dist/`);
}

// 5. Content policy: no phone, ZIP, personal inbox, solicitation or the retired filler lines.
const publicText = await Promise.all(own.filter(f => /\.(html|js|css|json|txt)$/.test(f) && !rel(f).startsWith('assets/')).map(async f => [rel(f), await readFile(f, 'utf8')]));
const banned = [
  [/\b(?:\+?1[ .-])?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/, 'a phone number'],
  [/\b[A-Z]{2}\s+\d{5}(?:-\d{4})?\b|\b\d{5}-\d{4}\b/, 'a ZIP code'],
  [/@(?:gmail|googlemail|yahoo|outlook|hotmail|icloud)\.com\b/i, 'a personal inbox (the site uses info@5u8han.dev)'],
  [/contact me|hire me|get in touch|let[’']?s work together|available for (?:hire|work)/i, 'a contact or hire prompt'],
  [/always another layer|the wide view|illustrated systems\.? real|source workbench|a system in motion|find the signal|always tinkering/i, 'retired filler copy'],
  [/illustrated,? not (?:a )?live|not live telemetry|live telemetry|simulated telemetry|local world/i, 'an on-page disclaimer about live data (the site is a display, not a monitoring page)']
];
for (const [name, text] of publicText) for (const [pattern, label] of banned) if (pattern.test(text)) fail(`${name} contains ${label}`);

// 6. Roles and the content file.
const site = JSON.parse(await readFile(path.join(root, 'content/site.json'), 'utf8'));
const roles = site.experience.roles;
if (roles.length !== 8) fail(`Expected 8 roles, found ${roles.length}`);
const contracts = roles.filter(r => r.label === 'Contract').map(r => r.id).sort();
const expectedContracts = ['alter-domus', 'illinois-doit', 'kirkland-ellis', 'robinhood', 'tropicana'];
if (contracts.join() !== expectedContracts.join()) fail(`Contract roles are ${contracts.join(', ')}; expected ${expectedContracts.join(', ')}`);
const periodPattern = /^[A-Z][a-z]{2} \d{4} – (?:[A-Z][a-z]{2} \d{4}|Present)$/;
const experienceHtml = htmlByFile.get('experience.html') ?? '';
for (const role of roles) {
  if (!periodPattern.test(role.period)) fail(`${role.id} has a period without months: ${role.period}`);
  if (!role.location) fail(`${role.id} has no location`);
  if (!role.blurb || role.points.length < 5) fail(`${role.id} is thin`);
  if (!experienceHtml.includes(`id="${role.id}"`)) fail(`experience.html does not render ${role.id}`);
  for (const point of role.points) if (!experienceHtml.includes(escapeHtml(point))) fail(`experience.html is missing a bullet of ${role.id}: ${point.slice(0, 50)}`);
}
for (const id of ['roles', 'roadmap', 'credentials']) if (!experienceHtml.includes(`id="${id}"`)) fail(`experience.html is missing #${id}`);

// 7. Skills page: every skill is rendered and every repair story links to the room.
const skillsHtml = htmlByFile.get('skills.html') ?? '';
let skillTotal = 0;
for (const group of site.skills.groups) for (const item of group.items) { skillTotal++; if (!skillsHtml.includes(escapeHtml(item))) fail(`skills.html does not render the skill "${item}"`); }
const {SCENARIOS} = await import(new URL('../src/lab/homelab-model.js', import.meta.url));
for (const scenario of SCENARIOS) if (!skillsHtml.includes(`index.html?story=${scenario.id}`)) fail(`skills.html has no link for the ${scenario.id} story`);
if (SCENARIOS.length !== 10) fail(`Expected 10 repair stories, found ${SCENARIOS.length}`);
if (!(await readFile(path.join(root, 'src/lab/homelab.js'), 'utf8')).includes("get('story')")) fail('homelab.js does not read ?story=');
if (!skillsHtml.includes('id="lab"')) fail('skills.html is missing #lab');
if (!skillsHtml.includes('id="skill-search"')) fail('skills.html is missing the skill filter');

// 8. The home page carries the lab, the radio page carries the player, and the dashboard still ships.
const home = htmlByFile.get('index.html') ?? '';
for (const id of ['room-viewport', 'lab-inspector', 'lab-console']) if (!home.includes(`id="${id}"`)) fail(`index.html is missing #${id}`);
// The hero has no incident chooser and no Webamp button any more: stories start from the Lab card's chips or ?story=<id>.
for (const gone of ['lab-scenarios', 'scenario-grid', 'homelab-radio']) if (home.includes(gone)) fail(`index.html still has ${gone} in the hero`);
{
  const hero = home.slice(home.indexOf('class="homelab'), home.indexOf('home-flow'));
  if (/choose an incident/i.test(hero) || /webamp/i.test(hero)) fail('The hero still offers "Choose an incident" or a Webamp button');
  // The "At the desk" band is gone: what the lab is doing lives in one small bubble on the room, and the story controls sit in the bar under it.
  if (/at the desk/i.test(hero.replace(/<p class="sr-only"[\s\S]*?<\/p>/g, ''))) fail('The hero still has an "At the desk" label');
  if (/homelab-hud|hud-controls|hud-headline/.test(hero)) fail('The hero still has the old story band (homelab-hud)');
  const bubble = /<div[^>]*class="lab-bubble"[^>]*id="lab-hud"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/.exec(hero)?.[0] ?? '';
  for (const id of ['lab-phase', 'lab-headline', 'lab-action', 'lab-progress', 'lab-repair-step', 'lab-queue']) if (!bubble.includes(`id="${id}"`)) fail(`The status bubble is missing #${id}`);
  const deskbar = hero.slice(hero.indexOf('class="homelab-deskbar"'));
  for (const id of ['lab-pause', 'lab-auto', 'lab-greet', 'lab-step', 'lab-flow', 'lab-sound', 'lab-zoom', 'lab-console-open', 'lab-reset']) if (!deskbar.includes(`id="${id}"`)) fail(`The control bar under the room is missing #${id}`);
  if (hero.indexOf('class="room-dock"') < hero.indexOf('id="room-viewport"')) fail('The status bubble must come after the room in the markup');
}
// Every id the engine looks up is in the markup it drives.
{
  const stage = await readFile(path.join(root, 'src/lab/stage.html'), 'utf8');
  const ids = new Set();
  for (const name of ['homelab.js', 'homelab-actor.js', 'homelab-effects.js', 'homelab-layout.js']) {
    const text = await readFile(path.join(root, 'src/lab', name), 'utf8');
    for (const [, id] of text.matchAll(/\$\('#([A-Za-z][\w-]*)/g)) ids.add(id);
    for (const [, id] of text.matchAll(/getElementById\('([A-Za-z][\w-]*)'\)/g)) ids.add(id);
  }
  for (const id of ids) if (!stage.includes(`id="${id}"`)) fail(`homelab.js looks up #${id}, which is not in src/lab/stage.html`);
}
if (!(htmlByFile.get('music.html') ?? '').includes('id="radio-transport"')) fail('music.html is missing the player');
if (!await exists(path.join(dist, 'dashboard/dashboard.js'))) fail('dashboard/dashboard.js is missing');

// 8b. The security policy trusts the one inline theme script by its hash, and allows nothing broader.
const headersText = await readFile(path.join(dist, '_headers'), 'utf8');
for (const name of sitePages) {
  const inlineScript = /<script>([\s\S]*?)<\/script>/.exec(htmlByFile.get(name) ?? '')?.[1] ?? '';
  const hash = createHash('sha256').update(inlineScript).digest('base64');
  if (!headersText.includes(`'sha256-${hash}'`)) fail(`dist/_headers does not trust the inline script of ${name} by hash`);
}

// 8c. Every site page carries the header's theme switch and its contact button: an info mark and "C&Ř" that unfolds to
// "Contact & Résumé". The button is a plain mailto link until the script opens the bubble, so it works without JavaScript.
// The résumé is a real PDF in assets/, linked from the bubble and the footer, never indexed.
const mailto = `href="mailto:${site.links.email}"`;
for (const name of sitePages) {
  const html = htmlByFile.get(name) ?? '';
  if (!html.includes('role="switch"')) fail(`${name} has no theme switch in the header`);
  const buttons = [...html.matchAll(/<a\b[^>]*\bcontact-btn\b[^>]*>[\s\S]*?<\/a>/g)].map(m => m[0]);
  if (buttons.length !== 2) fail(`${name} should have two contact buttons, one in each bar; found ${buttons.length}`);
  for (const button of buttons) {
    if (!button.includes(mailto) || !button.includes('aria-haspopup="dialog"')) fail(`${name} has a contact button that is not a mailto link with a bubble`);
    if (!/Contact and résumé/.test(button)) fail(`${name} has a contact button with no accessible name`);
    if (!/contact-mark/.test(button) || !/Contact &amp; Résumé/.test(button)) fail(`${name} has a contact button without its "C&Ř" mark or its unfolded label`);
  }
  if (!new RegExp(`<a[^>]*href="${site.links.resume.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*target="_blank"[^>]*>[\\s\\S]*?Résumé`).test(html)) fail(`${name} has no résumé link in the footer`);
}
{
  const pdf = path.join(dist, site.links.resume);
  if (!await exists(pdf)) fail(`${site.links.resume} (the résumé) is missing from dist/`);
  else if ((await readFile(pdf)).subarray(0, 5).toString('latin1') !== '%PDF-') fail(`${site.links.resume} is not a PDF`);
  if (!/\/assets\/\*\.pdf\s*\n\s*! Content-Security-Policy\s*\n\s*X-Robots-Tag: noindex/.test(headersText)) fail('dist/_headers does not keep the résumé PDF out of search results');
}
if (/script-src[^;\n]*'unsafe-(?:inline|eval)'/.test(headersText)) fail('dist/_headers allows unsafe script sources');

// 8d. Two menu bars on every page: a full-width bar at the top of the page, and a small bar, only as wide as its content,
// that is hidden (and inert) until the top bar has left the viewport. The top bar leads with the "5" monogram. There is no
// motion control anywhere: motion is always on, and only the visitor's own system setting stops it.
for (const name of sitePages) {
  const html = htmlByFile.get(name) ?? '';
  if (!/<a[^>]*class="brand"[^>]*aria-label="5u8han\.dev, home"/.test(html)) fail(`${name} has no "5" monogram link in the header`);
  if (!/<header[^>]*class="topbar"/.test(html)) fail(`${name} has no full-width top bar`);
  if (!/<div[^>]*class="floatbar[^"]*"[^>]*data-bar="float"[^>]*>/.test(html) || !/<div[^>]*class="floatbar[^"]*"[^>]*\binert\b/.test(html)) fail(`${name} has no hidden (inert) small bar`);
  if ((html.match(/role="switch"/g) || []).length !== 2) fail(`${name} should have exactly two theme switches, one in each bar`);
  if (/(?:aria-label|title)="[^"]*\bmotion\b/i.test(html) || />\s*Motion\s*</.test(html)) fail(`${name} still has a motion control`);
  if (/liquid/i.test(html)) fail(`${name} still carries the liquid ripple markup`);
}
for (const [name, text] of publicText) if (name.startsWith('build/') && name.endsWith('.css') && /liquid|@property\s+--r\b/.test(text)) fail(`${name} still carries the liquid ripple styles`);
// The hero's name and tagline are set in Carlito Bold, which ships with the site and is preloaded on the home page only.
if (!/rel="preload"[^>]*carlito-latin-700/i.test(home) && !/carlito-latin-700[^>]*rel="preload"/i.test(home)) fail('index.html does not preload Carlito Bold');
if (files.every(f => !/carlito-latin-700-normal.*\.woff2$/.test(rel(f)))) fail('dist/ has no Carlito Bold font file');
if (!await exists(path.join(root, 'public/assets/Carlito-OFL.txt'))) fail('public/assets/Carlito-OFL.txt (the font licence) is missing');

// 8e. The home page under the hero is a thirty-second read: the structure the design calls for, a word budget, and a
// climb whose tools are real entries on the Skills page.
{
  const html = htmlByFile.get('index.html') ?? '';
  for (const cls of ['facts', 'about', 'home-cols', 'rack', 'roles', 'lab', 'moments']) if (!new RegExp(`class="[^"]*\\b${cls}\\b`).test(html)) fail(`index.html is missing the home block .${cls}`);
  if (/class="[^"]*\bplate\b/.test(html)) fail('index.html still has the old dark camera plate');
  const below = html.slice(html.indexOf('home-flow'));
  const words = below.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').match(/[\p{L}\p{N}][\p{L}\p{N}’'+.#/&-]*/gu) ?? [];
  if (words.length > 650) fail(`The home page under the hero has ${words.length} words; keep it under 650 so it still reads in about thirty seconds`);
  const known = new Set(site.skills.groups.flatMap(g => g.items));
  for (const step of site.home.climb.steps) for (const skill of step.skills) if (!known.has(skill)) fail(`home.climb "${step.name}" lists "${skill}", which is not on the Skills page`);
  if (site.home.climb.steps.length !== 6) fail(`home.climb should have 6 layers (helpdesk to data center); found ${site.home.climb.steps.length}`);
}

// 8f. The 404 page: served for any address that is not a file, with a 404 status. Its scripts, fonts and three.js are all
// self-hosted, so the site's strict policy (no inline script, no other hosts) holds for it too.
{
  const html = htmlByFile.get('404.html') ?? '';
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail('404.html should have one h1');
  if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(html)) fail('404.html has an inline script, which the site policy does not allow');
  if (/(?:src|href)="(?:https?:)?\/\//i.test(html) || /url\(\s*['"]?(?:https?:)?\/\//i.test(html)) fail('404.html loads something from another host');
  for (const [, ref] of html.matchAll(/url\(\s*['"]?(\/[^'")]+)['"]?\s*\)/g)) if (!await exists(path.join(dist, ref.split(/[?#]/)[0]))) fail(`404.html uses ${ref}, which is not in dist/`);
  for (const file of ['assets/404/three.r128.min.js', 'assets/404/scene.js', 'assets/404/audio.js', 'assets/404/cinzel-700.woff2', 'assets/404/cinzel-900.woff2', 'assets/404/THREE-LICENSE.txt', 'assets/Cinzel-OFL.txt']) if (!await exists(path.join(dist, file))) fail(`${file} is missing from dist/`);
  if (!/"not_found_handling"\s*:\s*"404-page"/.test(await readFile(path.join(root, 'wrangler.jsonc'), 'utf8'))) fail('wrangler.jsonc does not serve 404.html for unknown addresses (assets.not_found_handling)');
  const third = await readFile(path.join(root, 'THIRD-PARTY.md'), 'utf8');
  for (const name of ['three.js', 'Cinzel']) if (!third.includes(name)) fail(`THIRD-PARTY.md does not list ${name}`);
}

// 9. Redirects point at real pages.
const redirects = (await readFile(path.join(dist, '_redirects'), 'utf8')).split('\n').filter(l => l && !l.startsWith('#'));
for (const line of redirects) {
  const [from, to] = line.trim().split(/\s+/);
  const target = to === '/' ? 'index.html' : to.slice(1).split('#')[0];
  if (!await exists(path.join(dist, target))) fail(`_redirects: ${from} points at a missing file (${to})`);
  if (await exists(path.join(dist, from.slice(1)))) fail(`_redirects: ${from} still exists in dist/`);
}

if (problems.length) {
  console.error(problems.map(p => `- ${p}`).join('\n'));
  console.error(`\n${problems.length} problem${problems.length === 1 ? '' : 's'} found.`);
  process.exit(1);
}
console.log(`Passed: ${sourceScripts.length} source scripts parse, types check, ${pages.length} pages, ${linkCount} local links and anchors, ${roles.length} roles, ${skillTotal} skills, ${SCENARIOS.length} repair stories linked, ${redirects.length} redirects. No phone, ZIP, personal inbox, hire prompt or retired filler.`);

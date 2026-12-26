# Signal Room / 5u8han.dev

The source for Subhan Noeman's site (5u8han.dev): an illustrated home lab on the front page, then Experience, Skills & Lab and After Hours Radio. Repository: https://github.com/5u8han/signal-room. Cloudflare deployment is configured separately and does not happen when pushing this repository. Nothing has been published to 5u8han.dev from this code, and every page is `noindex,nofollow` until launch.

Current version: **0.6.0-alpha**: the "At the desk" band under the room is gone; what the lab is doing now shows in one small bubble on the room (front and rear views), and Pause, Auto incidents and Say hello moved into the bar under it. The Contact button is an info mark with "C&Ř" that unfolds to "Contact & Résumé" and opens a bubble with the email and a button for the résumé PDF (`public/assets/Subhan-Resume.pdf`, also linked from the footer, the phone menu and the search palette). Any address that is not a page now gets the WebGL 404 page (`public/404.html`, with three.js and its font self-hosted). Before that, 0.5.0-alpha: two menu bars, a Day-aware hero, Carlito Bold for the name, and tight spacing on every page. The art direction is Night Shift ([DESIGN.md](DESIGN.md)). 0.1.0-alpha to 0.6.0-alpha are tagged in Git; the version with the "At the desk" band is `v0.5.0-alpha`.

## The redesign

A full rebuild on the current web stack, with motion treated as part of the design rather than decoration. The homepage keeps the animated home lab as the landing page.

| Layer | Choice |
| --- | --- |
| Build | Vite 8 (Rolldown), multi-page, relative asset URLs, HTML prerendered at build time and hydrated |
| UI | React 19 and TypeScript 7 |
| Styling | Tailwind CSS 4, CSS-first (`@theme`, custom variants), `color-mix()` tokens, three themes, one card, one button, one type rule |
| Scroll sprites | Two props (a security key and a server sled) rendered offline in three.js (physically based materials) into 48-frame WebP atlases, then scrubbed on 2D canvases as you scroll, with a trail behind and a dock lit on arrival. No 3D library ships; see `tools/sprites` |
| Motion | [Motion](https://motion.dev) 14 (`motion/react`, `LazyMotion` + `domMax`, `m.*` components): masked word reveals, staggered entrances, scroll-linked values, shared-layout indicators (`layoutId`), `AnimatePresence` |
| Platform | Cross-document View Transitions between pages, a circular View Transition theme reveal, `@property` animated borders, native `<dialog>`, pointer-follow light on cards |
| Type | Geist, Geist Mono and Instrument Serif (Fontsource, self-hosted, headline fonts preloaded with metric-matched fallbacks); Carlito Bold (a Calibri-metric face) for the hero name and tagline, preloaded on the home page only |
| Edge | Cloudflare Worker + D1 for the operator dashboard API; static assets served by the same Worker |

Motion is always on. There is no motion switch; the only thing that stops it is the visitor's own operating-system "reduce motion" setting, and then every element is visible and static. Themes are Dusk (default on dark systems), Night and Day (default on light systems), stored as `evening`, `dark` and `light`, and resolved by a tiny inline script before first paint. Each menu bar has one switch between Day and dark; the dark side remembers whether you last used Dusk or Night, and the command palette picks any of the three or follows the desktop. Every text colour pair meets WCAG AA in all three. The Content-Security-Policy trusts only the hash of that one script (`scripts/prerender.mjs` writes the hash into `dist/_headers`).

## Pages

| Page | Source | Notes |
| --- | --- | --- |
| Home | `src/pages/Home.tsx`, `src/pages/home/` | The home lab hero, then one compact page: a facts strip in one row, then two columns that end on the same line (About and Where I've worked on the left; The climb, a rack with one unit per layer from helpdesk to data center, and the lab card with the ten repair stories as buttons that play in the hero, on the right), then two short lists of moments. One column below 64rem |
| Experience | `src/pages/Experience.tsx`, `src/pages/experience/` | Intro, the *A key for every door* chapter, eight roles (the five newest labelled Contract), the road ahead, credentials |
| Skills & Lab | `src/pages/Skills.tsx`, `src/pages/skills/` | The *Racked and ready* chapter, then a searchable board of 149 skills in 10 groups (`/` focuses the search, `?q=` deep-links), the lab, six projects, ten repair stories that open the room |
| After Hours Radio | `src/pages/Radio.tsx`, `src/radio/` | Webamp player with an original synth loop |
| Dashboard | `public/dashboard.html`, `public/dashboard/` | Operator dashboard, passed through unchanged; the Worker protects `/dashboard*` |

The command palette (Ctrl/⌘ + K) reaches every page, every repair story, the themes and the links, and can copy the email address.

## The home lab

`src/lab/` is the animation engine, kept as plain ES modules and mounted by `src/lab/Hero.tsx`. It reads `body[data-home="homelab"]`, the `--theme-*` and `--room-*` tokens, and the `portfolio:themechange` and `portfolio:motionchange` events. `index.html?story=<id>` starts a repair story, and the Skills & Lab page links all ten. See [HOMELAB.md](HOMELAB.md) for controls, files and limits.

## Scroll chapters

Two interludes pin a 3D prop in front of the text and move it along a path as you scroll, with a trail behind it that stretches with scroll speed: a security key leaving afterimages and landing on a door reader (Experience), and a server sled sliding into a rack slot (Skills & Lab). The home page has none: it is meant to be read quickly. The code is `src/pages/stages.tsx`, `src/components/ScrollSprite.tsx` and `src/lib/sprite-engine.ts`; the copy is under `stages` in `content/site.json`. Each is complete without script (a poster still and all three captions), and visitors who prefer reduced motion get exactly that.

`tools/sprites/` re-renders the props, or turns any GLB (for example a Higgsfield image-to-3D result) into a new one. It is optional and not part of the build. [HIGGSFIELD-BRIEF.md](HIGGSFIELD-BRIEF.md) is the plan for generated stills, video and props.

## Content

All page copy and career records live in `content/site.json`; the pages render it, so a fact is edited in one place. No phone number, street address, ZIP code or personal inbox appears in any page, and there is no hire or "work with me" copy. The one exception is the résumé PDF the owner supplied (`public/assets/Subhan-Resume.pdf`): it carries the owner's own contact details, it is served with `X-Robots-Tag: noindex, nofollow`, and replacing that one file updates every link to it. The header's contact button (an info mark and "C&Ř", which unfolds to "Contact & Résumé") is a plain `mailto:` link that works without script; with script it opens a small bubble with info@5u8han.dev (write an email, or copy the address), a button that opens the résumé PDF in a new tab, and the LinkedIn and GitHub links. The pages have no contact form, and the Worker's inquiry endpoint stays locked until it is configured.

## Run and verify

```sh
npm install
npm run dev:site     # Vite dev server on :5173 with hot reload; /api proxies to :4320
npm run build        # client build, server render for prerendering, prerender, CSP hash
npm run dev          # local site + API with a real SQLite file on 127.0.0.1:4320 (serves dist/, same CSP as production)
npm run check        # parses and type-checks sources, then audits dist/: one h1 per page, links and anchors,
                     # bundle imports, roles, all 149 skills, repair-story links, redirects, CSP hash, both menu bars with their theme switch and C&Ř contact button, the status bubble and control bar in the hero, the résumé PDF and its no-index header, the 404 page (self-hosted, no inline script), content policy
npm test             # in-memory API tests and the pure home-lab model tests (20)
npm run typecheck    # tsc --noEmit
npm run cf:check     # compiles the Worker in dry-run mode; does not deploy
npm run deploy       # wrangler deploy: builds, then publishes the Worker and the site (after `npx wrangler login`)
npm run preview -- <dir>   # packages dist/ for a private preview host (see scripts/make-preview.mjs)
```

## Push this folder to GitHub

The release zip is the source tree without Git history: no `.git`, no `archive/`, no `screenshots/`. `.gitignore` keeps `node_modules/`, `dist/`, `.wrangler/` and secrets out, and `.gitattributes` keeps line endings the same on Windows, macOS and Linux. Unzip it, then pick one way. Neither deploys anything: Cloudflare is configured separately.

**A. The GitHub repository is empty, or you want a fresh start**

```sh
cd signal-room-0.6.0-alpha
git init -b redesign
git add .
git commit -m "Release 0.6.0-alpha"
git remote add origin https://github.com/5u8han/signal-room.git
git push -u origin redesign
```

If Git refuses with "non-fast-forward", the repository already has a `redesign` branch with other history: use B, or push to a new branch name instead.

**B. The repository already has history you want to keep**

```sh
git clone https://github.com/5u8han/signal-room.git
cd signal-room
git switch -c redesign          # or `git switch redesign` if the branch already exists
git rm -rq .                    # empties the working tree and keeps .git
# copy everything from the unzipped folder into this one, dotfiles included (.gitignore, .gitattributes, .nvmrc)
git add -A
git commit -m "Release 0.6.0-alpha"
git push -u origin redesign
```

Optional tag: `git tag -a v0.6.0-alpha -m "0.6.0-alpha" && git push origin v0.6.0-alpha`.

**Keeping the previous version to go back to.** Commit the 0.5.0-alpha zip first and tag it (`git tag -a v0.5.0-alpha -m "0.5.0-alpha"`), then replace the files with this release, commit and tag `v0.6.0-alpha`, and push both tags (`git push -u origin redesign --follow-tags`). Going back later is `git switch --detach v0.5.0-alpha`, or `git revert` of the 0.6.0 commit to make it the live branch again.

## Deploy with Wrangler

The same steps work on Windows (PowerShell or Command Prompt), macOS and Linux. You need Node 22.12 or newer (`.nvmrc` says 22) and a Cloudflare account.

```sh
npm install
npx wrangler login     # opens your browser; nothing is stored in the project
npx wrangler deploy    # runs `npm run build`, then uploads the Worker and the static site
```

`wrangler.jsonc` publishes one Worker, `sub-portfolio-studio`, that serves `dist/` as static assets (including `_headers` and `_redirects`) and handles only `/api/*` and `/dashboard*` itself. Workers host the static files, so there is no separate Pages project; the Worker is listed under Workers & Pages in the Cloudflare dashboard, on a `*.workers.dev` address. Pointing 5u8han.dev at it is a separate step (Custom Domains on that Worker), so deploying never replaces the live site by accident.

The public pages need nothing more. The operator dashboard, analytics and the contact form stay locked until the D1 database, Access and Turnstile settings in [CLOUDFLARE-SETUP.md](CLOUDFLARE-SETUP.md) are added.

## Layout

```
index.html, experience.html, skills.html, music.html   Vite entries (one root div each, prerendered)
src/app/          Shell: the two menu bars (full-width top bar and the small bar that follows once it has scrolled away; "5" monogram, animated nav, theme switch, the C&Ř contact and résumé bubble), command palette, toaster, compact footer
src/components/   Reveal, Words, Em, Spot, Marquee, ScrollSprite, Inline, icons
src/lib/          Content access, theme and motion state, nav, stories, the scroll-sprite engine and registry; theme-boot.js is inlined into every <head>
src/lab/          Home lab engine and hero
src/pages/        The four pages; stages.tsx holds the two scroll chapters
src/radio/        Radio deck markup, styles and playback engine
src/styles/       main.css: tokens, themes, components
content/          site.json (copy), editorial notes
public/           Assets, Webamp, _headers, _redirects, dashboard
worker/, migrations/, server.mjs   Cloudflare Worker, D1 schema, local server
scripts/          prerender, check, preview packager (Node); two optional Python generators (music, role art) that the build does not need
tools/sprites/    Optional sprite renderer (three.js, development only; see its README)
tests/            API and home-lab model tests
research/         Earlier prototype notes; not deployed
archive/, screenshots/   Retired studies and captures; they live only in the Git repository, never in the site or the release zip
```

## Database, tracking and production boundary

`worker/` uses Cloudflare Workers, prepared D1 statements and verified Cloudflare Access JWTs for both dashboard HTML and admin APIs. `migrations/0001_initial.sql` defines events, inquiries and short-lived hashed rate-limit keys. The same API runs against SQLite in the loopback preview. Optional audience analytics require the visitor's choice and respect browser privacy signals; events store anonymous session IDs and allowlisted interaction fields, not raw IP addresses or message contents. Traffic days are UTC; operator message and time displays use Chicago. Analytics events expire after 90 days. The new shell does not load analytics yet; wiring it in (and the privacy notice that goes with it) is a launch decision.

Production deployment is **not completed**. Cloudflare CLI authentication is expired, and `wrangler.jsonc` deliberately contains no invented D1 database ID, Access audience or account identity. Unconfigured production dashboard routes deny access, and tracking and correspondence stay disabled until bindings and secrets are configured. See [CLOUDFLARE-SETUP.md](CLOUDFLARE-SETUP.md).

More: [DESIGN.md](DESIGN.md), [HIGGSFIELD-BRIEF.md](HIGGSFIELD-BRIEF.md), [HOMELAB.md](HOMELAB.md), [MUSIC.md](MUSIC.md), [QA.md](QA.md), [PORTFOLIO-HANDOFF.md](PORTFOLIO-HANDOFF.md), [THIRD-PARTY.md](THIRD-PARTY.md). Secrets, `.local/`, `.wrangler/`, `dist/` and `node_modules/` are ignored by Git.

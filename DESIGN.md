# Design: Night Shift

Art direction for 5u8han.dev from 0.2.0-alpha on (menu bars, hero and spacing updated in 0.5.0-alpha; the status bubble, the C&Ř contact button and the 404 page in 0.6.0-alpha). This is the page to read before changing how anything looks or moves. If a change fights this document, change the document first.

## The idea

**The site is the home lab, at night.** The front page is an illustrated room; every other page is another corner of it. Two light sources explain every colour on screen:

- **The lamp** is warm amber. It lights actions, emphasis and the one word in a headline that matters.
- **The cable light** is teal. It lights things that are alive: a link coming up, a trail behind a moving object, a status LED.

Everything else is shadow: a deep aubergine paper, soft glows where light falls, and a little film grain over all of it so flat colour never looks like a template.

0.1.0-alpha had the right parts and no direction. Three accents competed, headings used four voices, and each section had its own card, button and motion. This pass replaced that with one token set, two type families (plus mono for metadata), one card, one button and one motion grammar. Nothing on a page should need a one-off style; if it does, the system is missing a piece.

## Tokens

Defined once in `src/styles/main.css` (`--theme-*`) and repainted at runtime by `src/lib/theme.js`, which is authoritative after first paint. Tailwind reads them as `bg-paper`, `text-ink`, `text-accent` and so on.

| Token | Dusk (`evening`) | Night (`dark`) | Day (`light`) | Role |
| --- | --- | --- | --- | --- |
| `paper` | `#171019` | `#0b0e13` | `#f4ece1` | Page |
| `surface` | `#241a2b` | `#151b22` | `#eadfd0` | Cards, menus |
| `ink` | `#f5e9d8` | `#e9f0f1` | `#26192b` | Headings, primary text |
| `muted` | `#b9a999` | `#9fb0b3` | `#6a5a5f` | Metadata, captions |
| `rule` | `#4d3b4a` | `#34444c` | `#c4b3a3` | Hairlines (used at 62%) |
| `accent` (lamp) | `#ffb35e` | `#ffb86a` | `#a1450f` | Actions, emphasis words |
| `signal` (cable) | `#4ce3c9` | `#4de6cb` | `#066a5f` | Live things, trails, LEDs |
| `pink`, `blue` | `#ff8fa6`, `#9c8cff` | `#ff93ab`, `#8f9bff` | `#b8345a`, `#5b49c9` | Small dots and tags only, never text blocks |

Derived values (`--fg-2` body text, `--line`, `--panel`, `--glow`, `--signal-glow`) are `color-mix()` of those, so a theme is nine colours and a grain strength.

**Themes.** Dusk is the room with the lamp on and is the default for dark systems. Night turns the lamp down and cools the ground. Day is paper and daylight and is the default for light systems. The ids stay `evening`, `dark` and `light` in storage so saved choices keep working. The inline script in `src/lib/theme-boot.js` resolves the theme before first paint, so there is no flash. In the menu bars the theme is one switch between Day and dark; the dark side remembers whether the visitor last had Dusk or Night. Dusk, Night and "follow my device" are in the command palette (see [Menu bars](#menu-bars)).

**Contrast.** Every text pair that the site uses meets WCAG AA (4.5:1) in all three themes, measured with the formula in the WCAG definition and `color-mix()` evaluated in Oklab. Lowest values per theme: Dusk 6.8 (blue on paper), Night 7.6 (blue on paper), Day 4.7 (accent on a card). Ink on paper is 15.6, 16.8 and 14.3. The Day accent and signal were darkened in this release because they measured 4.46 and 3.98 on cards. The hero's story band, intro and glass card all follow the page theme, so Day has no dark panel anywhere on the front page.

## Type

One rule decides every heading: **if it is read as a title it is set in Instrument Serif; if it is a sentence it is set in Geist; if it is metadata it is set in Geist Mono.**

| Class | Face | Used for |
| --- | --- | --- |
| `.display`, `.h-section`, `.h-card` | Instrument Serif | Page, section and card titles |
| `.serif` (via `*word*` in `Words`) | Instrument Serif italic, lamp colour | The single emphasis word in a title |
| `.lede`, `.prose-lite`, body | Geist | Sentences |
| `.eyebrow`, `.h-label`, `.mono`, `.kbd` | Geist Mono, uppercase, wide tracking | Labels, timecodes, counts, key hints |

Three fonts are preloaded (Geist variable, Instrument Serif regular and italic) and the fallbacks are metric-matched, which is why layout shift on all four pages is about zero. Do not add a fourth face.

## Components

One of each, reused everywhere.

- `.card`: rounded `--radius-card`, `--panel` fill, hairline border, a pointer-follow light (`Spot`) on hover. Role cards, projects, credentials, moments and tools are all this card.
- `.btn` and `.btn--solid`: pill. Solid is lamp-coloured and is the only filled button.
- `.chip` and `.pill`: small pills for tags, filters and the nav.
- `.eyebrow`: the mono label above a title, led by a hairline or, with `.eyebrow--dot`, a glowing lamp dot.
- `.marquee`, `.link-line`, `.kbd`, `.icon-btn`, `.palette` (command palette), native `<dialog>` for overlays.
- `.tswitch*`: the theme switch. `.btn--sm`: the compact size of the solid button.
- `.topbar`, `.floatbar`, `.brand*` (the "5" monogram), `.navlink*`, `.nav-dot*` and `.nav-glint` (the active-page light), `.sheet`, `.contact-card`: the two menu bars (see Menu bars).
- `.h-page` (page titles) and `.h-block` (in-page section headings): the serif at a size that leaves room for the content. `.h-section` is kept only for the scroll chapters.
- `.facts`, `.about`, `.rack*`, `.roles`, `.lab*`, `.moments`, `.home-cols`: the home page under the hero (see Home below the hero). `.site-footer`, `.footer-*`: the compact footer.
- `.stage*`: the scroll-sprite chapters on Experience and Skills & Lab.

Page backgrounds use atmospheric radial glows (lamp, cable, violet) and a static grain (`--grain`, an SVG noise data-URI, so there is no image request). Grain strength is a token because paper needs more of it than a dark ground.

## Menu bars

Two bars carry the same controls, in this order: the **5** monogram, the three pages (from 768 px), search with its key hint (hint from 1024 px), theme switch, the **C&Ř** contact button, and the menu button below 768 px. There is no motion control: motion is always on.

- **The top bar** (`.topbar`, `src/app/Header.tsx`). A full-width `<header>` in the normal page flow, 52 to 56 px tall, with a hairline under it and a flat paper fill (the page's surface colour mixed into the paper, never see-through). It is not fixed: it scrolls away with the page, so it never covers content. Its contents sit on the same 76 rem container as the page, so the 5 lines up with the content below it.
- **The small bar** (`.floatbar`). A pill, centred at the top of the window, and only as wide as the controls in it (`inline-size: max-content`). It stays hidden until the top bar has left the viewport completely (an `IntersectionObserver` on the top bar, so it is exact at any zoom or window height), then drops in with a short fade and slide, and leaves again when the page is back at the top. While it is hidden it is `inert` and `aria-hidden`, so the keyboard never lands in it and there is only ever one live switch and one live Contact button. It has a glass look (88% paper with blur) because it floats over moving content.
- **Monogram.** Just a large italic **5** in lamp amber, drawn from Bodoni Moda Bold Italic as an inline SVG path (`FiveMark` in `src/components/icons.tsx`), so no font loads for it. Hovering or focusing it opens the rest of the name ("u8han" and a quieter ".dev") with a grid-track transition (`0fr` to `1fr`), and the nav slides right to make room. Touch devices never hover, so the 5 stays a 5 there. Its accessible name is always "5u8han.dev, home". The favicon and the footer use the same mark.
- **Nav light.** The active page gets a soft lightening (the shared-layout pill, `layoutId="nav-pill"`) with a slow light sweep, and a small lamp dot under it. The dot idles, then hops, squashes as it lands and throws one ring, then pauses for a few seconds and repeats (5.4 s loop, about 1.2 s after load, defined in `main.css` as `nav-dot-hop`, `nav-dot-ring` and `nav-glint`). Each bar has its own `LayoutGroup`, so the pill never flies between the bars. Between pages the dot keeps its identity through the cross-document View Transition (`nav-indicator`, carried by the top bar; the name is dropped while the small bar is showing so two elements never share it).
- **Theme switch** (`src/app/ThemeSwitch.tsx`). A single `role="switch"` button in each bar. Off is Day (sun and cloud), on is dark (moon and stars), so "on" means the lights are down. It flips between Day and the dark theme the visitor used last, remembered under the `sub-dark` key (Dusk when nothing is stored). The track is drawn in CSS from `html[data-theme="light"]`, so it is correct on first paint and never slides on load; without script it is hidden, because it could not work. The switch runs the circular View Transition from the pointer (680 ms) while the knob rolls across with a small overshoot and the sun and moon trade places. A press is plain: no ripple. The palette's "Switch theme" does the same as the switch; "Theme: Dusk", "Theme: Night", "Theme: Day" and "Theme: follow my device" are also there.
- **Contact** (`src/app/ContactButton.tsx`, `src/components/ContactMark.tsx`). The only solid button in the bar: an info mark and **C&Ř**, set as outlined Geist (weight 600, an SVG path, so the caron never waits for a font to load). Pointing at it, tabbing to it or opening its bubble unfolds the label to "Contact & Résumé" with the same `0fr` to `1fr` grid transition as the monogram (from 640 px, and only on devices that can hover; phones keep "C&Ř", and below 336 px the mark stands alone). It is a real `mailto:info@5u8han.dev` link, so it works without script. With script a plain click opens a bubble instead: the address set in the serif, "Write an email", "Copy address" (with a toast), a Résumé row whose button opens `assets/Subhan-Resume.pdf` in a new tab, and the LinkedIn and GitHub links. Escape, a click outside or tabbing out closes it and returns focus to the button. There is no form, no tracking and no third party. Its accessible name is "Contact and résumé", and the content policy still bans "contact me", "hire me" and "get in touch" copy. `CARON` in `ContactMark.tsx` switches the mark to a plain "C&R". The bubble hangs under its button (right-aligned, 21 rem) from 640 px and spans the bar below that. The résumé is also linked from the footer, the phone menu and the command palette, and the PDF is served with `X-Robots-Tag: noindex` and no page policy (`public/_headers`).
- **Phones.** The search button hides below 350 px; opening the menu closes the card and the other way round. Both the menu list and the card are opaque, because a backdrop blur inside a blurred pill cannot reach the page behind it, so a see-through sheet would show the text underneath.
- **History.** 0.4.0 tried a glossy "liquid press" (rings spreading from a press, a sinking slab) on Contact and the switch, and a single floating pill as the only bar. Both were removed in 0.5.0 on the owner's feedback; `box.mp4` is no longer used anywhere.

## The hero

The home lab animation is the landing page and its engine is untouched by the visual work. Around it:

- **The art** is one evening-lit illustration in every theme (see Not done yet). The wall above the racks is empty on purpose: the name, the one-line tagline and the typing line live there (`.homelab-copy`, top-left), in **Carlito Bold** (a Calibri-metric face, self-hosted) in the page's ink colour, with no scrim and no glow, so they read as printed on the wall. The intro ends above the top rack frame at every width; the functional run asserts that it stays inside the top 27% of the picture.
- **The status bubble** (`.lab-bubble`, markup in `src/lab/stage.html`). One small glass pill at the bottom right of the room, opposite the hint: a status dot, the headline ("All checks passing." or the incident's title) and one line of narration; while a repair story runs it also shows the chapter name above and a thin progress line below. It sits outside the turning room, so it stays put in the front and the rear view, and it takes the page theme (dark glass during the mains-outage blackout). Below 1200 px it rests on the floor of the room: at the right edge on tablets, at the left edge on phones. The full-width "At the desk" band that used to sit under the room is gone (it is in 0.5.0-alpha, Git tag `v0.5.0-alpha`).
- **The control bar** under the room is flat and takes the page theme: Pause, Next step (only while paused or in quiet motion), Auto incidents and Say hello, a hairline, then Traffic, Sound and Detail view, and Console and reset at the right. On phones the story controls are three outlined buttons in one row.
- **No chooser, no radio button.** The hero has no "Choose an incident" button or dialog and no Webamp button. A repair story starts from the Lab card's chips on the home page, from the Skills page, or from `index.html?story=<id>`; Auto incidents keeps running them on its own. The Radio page still exists and is linked from the footer, the menu and the command palette.

## Motion grammar

Motion is part of the layout, and every piece of it comes from this list.

| Move | What it does | Where |
| --- | --- | --- |
| Reveal | Fade in, rise 26 px and un-blur from 8 px over 0.9 s, once, as the block clears the lower 12% of the screen | `Reveal`, `Stagger` |
| Words | Title words rise from behind a mask (118% and a 3° tilt), 55 ms apart, 1 s each | `Words` |
| Ease | Entrances use `--ease-out-expo` `cubic-bezier(0.16, 1, 0.3, 1)`; exits and hand-offs use `--ease-in-out-quart` | everywhere |
| Page change | Cross-document View Transition: the old page lifts away with a 6 px blur, the new one settles in from 18 px low; the top bar and nav indicator keep their identity | all pages |
| Theme change | A circular View Transition that expands from the click point | either bar's switch, command palette |
| Scroll-linked | Values driven by scroll position, never by time | stage chapters, progress bar |
| Nav light | A dot that idles, hops, lands and rings, then rests for a few seconds | active menu item |
| Small bar | Drops in from 20 px above with a fade, leaves the same way | the small menu bar |
| Indicator LEDs | Slow, uneven flicker like disk activity, each unit out of phase | the rack on Home |
| Pointer | A soft light follows the pointer across cards | `Spot` |

**Always on, with one exception.** There is no motion switch in the interface. The only thing that stops motion is the visitor's own operating-system "reduce motion" setting, which sets `data-motion="off"` on `<html>`: every element is then visible and still, loops stop, and chapters fall back to their poster and show all three captions as a list. A visitor who once switched motion off in an earlier build has the stale preference cleared by the boot script. The no-JS markup is the same still page, so search, print and screen readers get the whole story without script.

## The chapters (3D sprite in front, trail behind)

Two interludes break the long pages (Experience and Skills & Lab); the home page has none, because it is meant to be read in half a minute. Each pins a prop in front of the text, moves it along a path as you scroll, and leaves a trail behind it that reacts to how fast you scroll. Each ends with the prop docking into something, which lights up.

| Page | Prop | Trail | Dock | Story |
| --- | --- | --- | --- | --- |
| Experience, *A key for every door* | Hardware security key | Afterimages in lamp light | Door reader; three rings pulse teal | Day one, every day, last day |
| Skills & Lab, *Racked and ready* | Server sled | Light streaks and sparks | Rack with an empty slot that fills teal | Hardware, software, the lab |

**How it is made.** The props are real 3D (three.js, physically based materials, an emissive-panel environment and bloom) rendered **offline** into a 48-frame WebP atlas and a poster by `tools/sprites`. The site ships no 3D library: `src/lib/sprite-engine.ts` only scrubs atlas frames on two 2D canvases, one behind the text (trail) and one in front (prop and dock). That keeps the 3D look at roughly the cost of a few image draws a frame.

- The scroll track is tall (320 vh by default) with a sticky stage. Progress is smoothed, and the speed of scrolling becomes `energy`, which lengthens the trail, adds ghost copies and throws sparks. Stop scrolling and it settles.
- Paths are cubic bezier chains in stage units, one for wide screens and one for phones, kept in the upper part so the captions have the lower third.
- The atlas loads when the chapter is within a screen and a half, and the engine only runs while the chapter is on screen.
- Captions switch at the beats (even thirds unless `beatAt` says otherwise); the meter shows where you are.

## Home below the hero

The page under the lab animation is written for a visitor who gives the profile half a minute. The rules that follow from that:

1. **Every pixel earns its place.** No block is taller than its content needs, nothing is padded to look important, and there are no giant numbers, gradient text or glow-card grids. Section padding across the site is `clamp(1.75rem, 3.4vw, 2.75rem)`, the gaps between home blocks are 20 px, and nothing leaves a hole beside its neighbour.
2. **Scan first, read second.** A six-cell *facts strip* (years in support, roles, skills, platforms, CompTIA, location) sits directly under the hero as one ruled panel; the counts are computed from `content/site.json`, so they cannot drift. From 64 rem it is one row of content-sized cells that share the spare width, so no cell is mostly empty; from 40 rem to 64 rem it is three equal columns, and on phones two columns with the two long facts on rows of their own.
3. **Two columns that finish together.** From 64 rem (1024 px) up the page is a 5/7 split with independent columns: *About* then *Where I've worked* on the left, *The climb* then *The lab* on the right. The last block in each column (the roles list, the lab card) absorbs spare height, so neither column ends early and no gap opens; the functional run asserts that both columns end on the same pixel row at 1024, 1092, 1200 and 1440 px. Below 64 rem everything stacks in the same order, the About paragraphs and its three "now" cells go full width, and from 40 rem the lab card puts its picture beside the text instead of on top of it.
4. **The climb is a rack.** One 1U unit per layer, Helpdesk to Data center, numbered on a rail with bolt holes and an LED that flickers out of phase with its neighbours, then an empty hatched slot: "…and so on". It is the story of the career in the site's own visual language, and each unit carries its three real tools. *Where I've worked* and *The climb* are the designs the owner asked to keep as they are: only the room around them changed.
5. **The lab is a normal card.** It follows the theme like every other card; the room illustration is a picture inside it, and the ten repair stories are buttons that scroll to the top and start that story in the hero (an ordinary link to `index.html?story=<id>` when the hero is not ready). The earlier full-bleed dark "camera plate" is gone.
6. **No disclaimers.** The page does not announce that the room is illustrated or not live. Alt text still describes the picture as an illustration.

## Other pages

The same rule applies below the hero: nothing is spaced for show. Page titles use `.h-page` (2.5 rem to 4.75 rem) and in-page headings `.h-block` (1.9 rem to 3 rem); the intro of Experience and Skills & Lab is one band with the title on the left and the lead and jump links on the right (under 300 px tall at 1092 px wide, where it used to be about 540). Role cards, project cards and story cards use 20 to 24 px of padding and 12 to 16 px between cards. The skill board is two balanced columns (CSS multi-column with `break-inside: avoid`, so no card ever leaves a hole beside a taller neighbour), and the groups in `content/site.json` are ordered so the two columns end within about 36 px of each other at 1092 and 1440 px wide (Servers, security and compliance sits third for that reason; moving it back only changes how level the columns end). The scroll chapters keep their own sizes and spacing; they are the next thing to be reviewed.

## Imagery rules

1. Everything is illustrated or rendered by us. No stock, no photographs of people, no logos of employers or vendors used as decoration.
2. The room, the character and the props share one lighting setup: amber key from the lamp, teal rim from cable light, violet ambient.
3. Imagery never carries the only copy of a fact. Text is real text.
4. New imagery has to read in all three themes. Sprites are lit and graded themselves; do not put a CSS filter on them to fake a theme. The room illustration is one evening-lit picture shown in every theme, always inside a themed card or frame.
5. The site is a display of what I do, not a monitoring page: no on-page disclaimers about live data, and nothing that looks like a live feed of anything real. Alt text for the room still says it is an illustration.

## Performance and accessibility notes

- Atlases are lazy-loaded and total about 1.9 MB for the two chapters; posters are 34 and 57 KB and are what no-JS and reduced-motion visitors see.
- In headless Chromium with software rendering, scrolling the chapters held 55 fps; the home lab hero idles at about 32 fps there. These are floors, not device numbers.
- Layout shift is about 0.0001 on Home, Experience and Skills.
- Keyboard focus shows a 2 px lamp-coloured ring; `/` focuses the skills search; Ctrl or ⌘ + K opens the command palette.
- The Content-Security-Policy allows no inline script except the hashed theme-boot, no third-party hosts and no remote media.

## Adding a chapter

1. Make the prop. Either add a builder in `tools/sprites/scenes.js`, or generate one and bring it in as a GLB (see `HIGGSFIELD-BRIEF.md` and `tools/sprites/README.md`). Run `node tools/sprites/render.mjs <name>`. That writes the atlas, poster and manifest and registers the sprite in `src/lib/sprites.json`.
2. Add its three beats to `content/site.json` under `stages`.
3. Add a stage in `src/pages/stages.tsx`: pick a trail (`cable`, `echo`, `streak`), draw a wide and a tall path, set `size`, `turns` and `follow`, and pick or add a `dock` in `sprite-engine.ts`.
4. Drop `<YourStage />` between two sections. `npm run check` will tell you if a link or a content rule broke.

## The 404 page

`public/404.html` is the owner's own page (`404-claude.html`), kept visually as supplied: a red storm tunnel in WebGL (three.js r128), a glitching Cinzel "404", a sound toggle and a way home. Only the packaging changed, so the site's strict policy holds: the two inline scripts are `public/assets/404/audio.js` and `scene.js`, three.js and the Cinzel fonts are self-hosted in `public/assets/404/`, every URL is root-absolute (the page is served at any depth), and `<noscript>` shows the numerals and the link home. `wrangler.jsonc` (`assets.not_found_handling = "404-page"`) serves it, with a 404 status, for every address that is not a file; `server.mjs` does the same locally. It is `noindex`. Without WebGL, or with reduced motion, it falls back to the plain numerals and stays complete. `npm run check` fails if it gains an inline script or a third-party host.

## Not done yet

- Higgsfield image and video generation. The connector available while this was built is read-only, so no generated stills or clips are in the site. `HIGGSFIELD-BRIEF.md` is the production plan, with slots that the site already has room for.
- A daylight version of the room artwork. The hero and the lab card show the same evening-lit illustration in every theme; Day only changes the frame around it.
- A character sprite of Sub. The three props are objects; the hero character remains the 2D atlas used by the home lab.

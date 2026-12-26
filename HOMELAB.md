# Interactive home office

The selected home-office study is now the homepage at [http://127.0.0.1:4320/](http://127.0.0.1:4320/). Source: the [Signal Room repository](https://github.com/5u8han/signal-room). Nothing has been deployed to Cloudflare or the public domain. The latest polish uses a continuous glide, white theme-accented chair, richer screens and a separate Webamp Radio page; current browser verification is pending as recorded in QA.md.

## Room and character

The full-width front view contains a parts/repair bench on the left, four equipment rack banks, a central management ultrawide over a keyboard/mouse table with a printer underneath, and a gaming/workstation desk on the right. That desk depicts a Samsung-style 49-inch super-ultrawide, Lenovo Legion-style laptop, peripherals and a desktop PC. Cable loops and service slack give the room a home-lab character. The equipment artwork is informed by recognizable HPE, Dell PowerEdge, Supermicro and Cisco forms; it is not a verified inventory or exact engineering rendering of Sub's owned equipment.

Sub's character is an original stylized derivative of the supplied photo references. The transparent atlas contains twelve poses, including seated, walking, alert, console, carrying and repair states. Original portraits are not copied into the website, public asset directory or deployment package.

The public generated assets are:

| Asset | Purpose |
| --- | --- |
| `dist/assets/homelab/room-front.png` | Selected home office with the new workspaces and central table |
| `dist/assets/homelab/room-rear.png` | Matching reverse service view with rear connections and PSU bays |
| `dist/assets/homelab/sub-atlas.png` | Transparent twelve-pose stylized character sheet |
| `dist/assets/homelab/chair.png` | Separate gaming-chair prop |

Prompts, generation provenance and asset details are recorded in [research/HOMELAB-ARTWORK-V3.md](research/HOMELAB-ARTWORK-V3.md). The earlier environments and separate pixel-art test remain at [room-studies.html](http://127.0.0.1:4320/room-studies.html). Choosing this illustrated home office does not switch the rest of the site to pixel art.

## How to explore

- Touch or focus a machine to inspect its simulated status, activity and relevant repair stories.
- A repair story starts from the Lab card's chips on the home page, from the Skills & Lab page, or from `index.html?story=<id>` (there is no "Choose an incident" button in the hero any more). During an existing story, accepted selections queue for later.
- **Auto incidents** lets the model choose from its story library. Turning it off leaves visitor-selected stories available.
- **Pause** freezes the room. The visitor's system reduce-motion setting is respected (the site has no motion switch of its own); **Next step** advances a repair without continuous animation.
- **Traffic** shows or hides flowing network paths. Device activity and management screens have independent state.
- **Sound** is off initially. Enabling it adds a restrained room sound and alert cues; it quiets with pause, motion settings and visibility.
- **Detail view** enlarges the room for inspection. Phones retain a whole-room overview and can pan the enlarged scene.
- **Console** opens the illustrated management feed and a small simulated command interface. It does not run system commands or connect to real machines.
- **Reset** returns the scene to healthy operation and releases temporary service lighting.

The parts bench, printer, character and console have small discoverable interactions. These include lightweight physical motion; they are separate from the main diagnosis and repair sequence.

## Ten repair stories

| Story | Behavior shown |
| --- | --- |
| Redundant PSU failure | Host remains online; rear service view exposes the failed module; redundancy is verified afterward |
| Storage drive failure | The affected member is located, replaced and rebuilt while the pool is degraded |
| Primary fiber link lost | Traffic fails over to coax and returns to fiber after verification |
| Cellular backup takes over | Both wired links are unavailable; essential traffic moves to cellular reserve |
| GPU host airflow alert | Work is reduced before cooling service; fan/temperature recovery is checked |
| Mains power interrupted | Ambient room lighting falls while UPS-backed equipment remains powered |
| Compute memory exhausted | Workloads drain, the affected HPE host stops, memory is added and the host returns |
| Storage capacity reached | Additional capacity is installed and verified without depicting a failed existing drive |
| Application stopped responding | Host hardware stays healthy while diagnosis and recovery happen through the console |
| Workstation spill | The affected desk equipment is isolated, an input device is replaced and recovery is checked |

Each story progresses through notice, travel to console, diagnosis, travel to the affected component, repair, verification and return. Story state drives device lights, service health, active WAN, console messages, character actions and room lighting. Ordinary stories cycle without immediate repetition; rear service is rarer automatically but can be selected for review.

## Lighting and themes

Dusk, Night and Day change both site chrome and room atmosphere (stored as `evening`, `dark` and `light` so saved choices keep working). The header switch flips between Day and the dark theme last used (Dusk or Night); the command palette picks any of the three, or follows the desktop: Dusk on dark systems, Day on light ones. See [DESIGN.md](DESIGN.md) for the tokens.

During a rare rear PSU service event, the entire room turns to expose the rear panels and the site applies a temporary Night service-lighting override. `beginThemeOverride()` returns a release function. This does not overwrite the saved preference: if a visitor changes their choice during service, that current choice is restored after recovery. Reset, disposal and page exit release the override. The scene also releases it when it is no longer visible.

## Implementation and limits

| File | Responsibility |
| --- | --- |
| `src/lab/Hero.tsx`, `src/lab/stage.html`, `src/lab/homelab.css` | React mount for the room, its markup (rendered once, then driven by the engine) and the scene styling |
| `src/lab/homelab.js` | Loading, interactions, animation lifecycle, sound, typing panel and theme coordination |
| `src/lab/homelab-model.js` | Pure time-stepped incident state, targeting, queue, service health and recovery |
| `src/lab/homelab-layout.js` | Authored front/rear equipment bounds and separate actor floor/reach coordinates |
| `src/lab/homelab-effects.js` | Drive rings, status/link lights, fans, network packets and live screen graphics |
| `src/lab/homelab-actor.js` | Sprite pose rendering, chair motion, service props and small physics interactions |
| `src/lib/theme.js` | Shared theme preference, circular reveal and temporary scene overrides |

The engine is plain ES modules that boot when imported; `Hero.tsx` loads it with a dynamic `import()` after the page hydrates, so the rest of the page is interactive first. Built output lands in `dist/build/` with content-hashed names.

The room uses generated image planes with CSS 3D transforms for its turn, plus transparent sprites and canvas effects. It is not fully modeled 3D geometry, a real hardware-management dashboard, or a live connection to Sub's infrastructure. The diagrams, lights and metrics are authored simulation states. The underlying portfolio analytics/dashboard are a separate application feature.

Animation stops when hidden or offscreen, and respects reduced motion. The desktop and phone inspection modes share one normalized world layout so controls and equipment stay aligned.

## Verification and remaining work

At this handoff, `npm run check` and all twenty automated tests have passed. Browser review has exercised desktop, a 390-pixel phone overview/detail view, HPE shutdown during upgrade, and rear PSU lighting with a saved-choice change and restoration. Final visual QA is still being completed; [QA.md](QA.md) is the source for precise final observations and limitations.

Page copy lives in `content/site.json` and is rendered by the React pages in `src/pages/` (see README.md). Further refinement should use the owner's animation feedback, actual hardware/service details and the eventual fourth-theme choice.


## November 6 correction: room coverage and display surfaces

The retained navigation-study routes now cover their actual landing field with an aspect-preserved room plane, eliminating the fitted top strip and blurred ambient duplicate. `glass-studies.js` derives `--glass-room-width` from the measured field size, aligns the pop-out canvas, and keeps the gaming desk visible. The phone field is a horizontally scrollable panorama; Whole room is an explicit overview mode. Normal pause/reduced-motion behavior and quiet repair stepping remain available.

Live monitor content is projected to the physical inner-glass quadrilaterals in `homelab-layout.js`. Cached perspective mapping in `homelab-effects.js` fits the center KVM and sloping ultrawide while retaining painted bezels and clipping behind the Legion/headphones. The neutral screen palette has restrained accent color, slight inner-edge falloff and a faint reflection. Projection updates use the existing20/30Hz screen cache cadence. Source-image replacements require remeasuring these surfaces; do not revert them to arbitrary rectangles or scale the image and emission canvas independently.

## November 2026 polish pass

- **Weight.** The room, rear room, chair and sprite atlas are WebP (the chair and atlas lossless, because the chair is recoloured pixel by pixel and the sprite edges must stay clean). The home page transfers about 0.8 MB on load instead of 7.4 MB; the rear room (about 0.3 MB) is fetched when the browser is idle or when a rear story starts.
- **Walk cycle.** Atlas poses 1 to 4 are a four-frame side-view walk, driven by distance travelled so the feet do not slide. Walk frames cut hard; other pose changes cross-fade.
- **Layout.** The story caption and the core controls (pause, auto incidents, say hello, choose an incident) sit on the empty wall above the racks, so the story can be read while it plays. On phones they sit under the art, and the view follows the character, with a toggle for the whole room. The header reserves its height, so layout shift on load is about 0.0002.
- **Legibility.** A soft theme-coloured scrim sits behind the hero copy and a glass chip behind the corner label. Measured against the artwork at 1440x900: hero text 5.9:1 or better in the Day, Night and Dusk themes.
- **Story links.** `index.html?story=<scenario id>` starts a repair story shortly after load; the Skills and Lab page links the ten stories this way.
- **Measured** (headless Chromium, software rendered): about 5 ms of script per frame on average, 9 ms at the 95th percentile; 1.8 MB transferred over a full repair story including the rear room; with reduced motion the animation loop does not run and Next step advances the story.
- **Not measured.** Real-GPU frame rate, Safari, Firefox and real phones.

## 0.4.0-alpha: hero changes

- **Tagline.** "From the helpdesk to the data center, one layer at a time." The typed line under it cycles Helpdesk, Desktop, Networking, Cloud, Infrastructure, Data center and "And so on…", the same ladder as *The climb* on the home page. The words are the `words` array in `src/lab/homelab.js`; the headline is `.homelab-mission` in `src/lab/stage.html`.
- **Spacing.** The intro starts below the floating header (`--nav-clear` in `src/lab/homelab.css`), and the header pill's shadow is nearly gone, so the two no longer touch.
- **Removed.** The "The way in" network panel (and the WAN caption code that fed it), the inspector footer note and the console's "local world" badge. The hero says nothing about being illustrated or not live; it is a display of the work, and nothing on it connects to anything real.
- **Theme-aware.** The "room hint" chip, the scenario dialog and the console dialog use the theme tokens, so they are light in Day and dark in Dusk and Night. Dialogs centre with `margin: auto` (Tailwind's reset removes the browser default).
- **Story hook.** The home page's lab card plays a story inside the hero without a reload: `window.dispatchEvent(new CustomEvent('portfolio:story', { detail: '<scenario id>' }))`. The engine validates the id against `SCENARIOS` and starts it. `.homelab[data-ready="true"]` says the engine is listening; before that the chips are ordinary `index.html?story=<id>` links.

## 0.5.0-alpha: hero changes

- **Day theme.** The story band under the picture (the HUD and the control strip) is flat and takes the page theme, so Day is light. The panel was navy in Day because `.homelab-art` had a hard-coded dark background; it now uses `--theme-paper`.
- **Intro.** The name, tagline and typing line are set in Carlito Bold (a Calibri-metric face, `--font-hero` in `src/lab/homelab.css`, self-hosted and preloaded on the home page only) in the page's ink colour, with no scrim, glow or text shadow, and they sit on the empty wall band above the racks. At 761 to 1199 px the intro is a two-part row (name left, tagline and typing line right); from 1200 px the name and tagline stack on the left and the story headline becomes a glass card to their right; phones stack everything above the picture. The functional run asserts that the intro stays inside the top 27% of the picture at 820, 1092 and 1440 px.
- **Removed.** The "Choose an incident" button and its dialog (`#lab-scenarios-open`, `#lab-scenarios`, the scenario cards built in `homelab.js`) and the Webamp link in the control strip (`.homelab-radio`). The ten stories, `SCENARIOS`, `?story=` and the `portfolio:story` hook are unchanged, and the Radio page still exists. `npm run check` fails if either control comes back.
- **Controls.** (Moved in 0.6.0-alpha: all of these are now in the bar under the room.) Pause, Auto incidents and Say hello sat with the headline; Traffic, Sound, Detail view, Console and reset are one 34 px strip. The corner chip and the "room hint" chip are unchanged.

## 0.6.0-alpha: the status bubble

- **The "At the desk" band is gone.** `.homelab-hud` (the eyebrow "AT THE DESK", the headline, the narration, the progress line and three buttons, as a glass card on the wall from 1200 px and a band under the room below that) was removed. The engine still writes the same elements, which now live in one small bubble: `#lab-phase` (the chapter name, empty and hidden while the lab is idle, so the label "AT THE DESK" no longer appears anywhere), `#lab-headline`, `#lab-action`, and `#lab-progress` with `#lab-repair-step` and `#lab-queue`.
- **Where it is.** `.lab-bubble` (id `lab-hud`) sits in `.room-dock`, after the room and before the hint, outside `#room-turntable`. That is why it stays in the same place when the room turns to the rear view for the PSU story. At 1200 px and up it is absolutely placed at the bottom right of the art (`right: 3.4%; bottom: 2.2%`, mirroring the hint); from 761 to 1199 px and on phones `.room-dock` is a zero-height flex item right under the room, and the bubble rests on its bottom edge (right on tablets, left on phones).
- **What it shows.** Idle: a green-lamp dot, "All checks passing." and "A little gaming. The lab keeps running." During a story: the chapter name (`labels` in `homelab.js`, idle is empty), the incident's title with an amber, pulsing dot (the pulse stops with `prefers-reduced-motion`, quiet motion and Pause), the current step, and a 2 px progress line with "n queued". It is not a live region; `#lab-announcement` still reads each change out.
- **Controls moved.** Pause, Next step, Auto incidents and Say hello are in the first group of the bar under the room, before Traffic, Sound and Detail view (`.homelab-controls-set`). Their ids and behaviour are unchanged.
- **Checks.** `npm run check` fails if the old band comes back, if the bubble lacks an id the engine writes to, if any of the controls is missing from the bar, or if `homelab.js` looks up an id that `stage.html` does not have.

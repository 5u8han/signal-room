# Source and asset notices

What the deployed site ships, and where it came from. The interface, illustrations, animation engine, copy and music were authored for this project. Employer names and role summaries come from the owner's supplied résumé; no logo assets, employer screenshots or actual network configurations were acquired.

| Material | Source / retained notice |
| --- | --- |
| Webamp 2.3.1 classic bundle and bundled skin | Official npm package from captbaritone/webamp; self-hosted in `public/vendor/webamp/`; upstream MIT notice retained as `LICENSE.txt`. Loaded only on the Radio page. |
| Late Shift / After Hours Radio | Original procedural synth composition, `scripts/generate-music.py`; no sampled commercial recording or external stream. |
| Home lab artwork | Generated illustrations (room front and rear, sprite atlas), delivered as WebP derivatives in `public/assets/homelab/`. Prompts and provenance: `research/HOMELAB-ARTWORK-V3.md`. Original personal portraits are never published. |
| Scroll-chapter props (security key, server sled) | Original procedural 3D models written for this project (`tools/sprites/scenes.js`), rendered offline to WebP atlases and posters in `public/assets/sprites/`. The renderer uses three.js (MIT) and Playwright (Apache-2.0) as development tools installed with `--no-save`; neither is in `package.json` or ships with the site. No generated or third-party imagery is used. |
| White gaming chair derivative | Edit of the generated chair, transparent public derivative. Chair piping is mapped to the active accent at runtime. |
| Role card illustrations, roadmap graphic | Original SVG artwork from the owner's GitHub profile README, kept in `public/assets/profile/`; `scripts/extract-role-art.py` reads their palettes and tool chips into `src/lib/role-art.json` so the Experience page can draw the cards as HTML. |
| Geist, Geist Mono | Fontsource packages (`@fontsource-variable/geist`, `@fontsource-variable/geist-mono`), SIL Open Font License 1.1; self-hosted as hashed WOFF2 files in `dist/build/`. |
| Instrument Serif | Fontsource package (`@fontsource/instrument-serif`), SIL Open Font License 1.1; self-hosted, used for every title and the lamp-coloured emphasis word in it. |
| Bodoni Moda Bold Italic (the "5" monogram and favicon) | Fontsource package `@fontsource/bodoni-moda` 5.3.1, SIL Open Font License 1.1, copyright 2020 The Bodoni Moda Project Authors. Only the outline of the digit 5 is used, converted to an SVG path (`FiveMark` in `src/components/icons.tsx`, `public/assets/favicon.svg`); no Bodoni font file ships. The licence text is kept as `public/assets/BodoniModa-OFL.txt`. |
| Carlito Bold (the hero name and tagline, "like Calibri") | Fontsource package `@fontsource/carlito` 5.3.1, SIL Open Font License 1.1, copyright 2013 The Carlito Project Authors. Metric-compatible with Calibri; only the Latin Bold WOFF2 is self-hosted (hashed, in `dist/build/`) and it is preloaded on the home page only. The licence text is kept as `public/assets/Carlito-OFL.txt`. |
| "C&Ř" in the Contact button | Outlines of Geist at weight 600 (SIL Open Font License 1.1, see above), drawn as an SVG path in `src/components/ContactMark.tsx` so it never depends on a font file loading. |
| The 404 page | `public/404.html`, `public/assets/404/scene.js` and `audio.js`: the owner's own page (`404-claude.html`), split into a page and two scripts so the site's no-inline-script policy holds. Behaviour is unchanged. The sound is synthesized in the browser (Web Audio); there is no audio file. Served for any address that is not a file (`assets.not_found_handling` in `wrangler.jsonc`). |
| three.js r128 (the 404 page's storm tunnel) | npm package `three@0.128.0`, MIT, copyright 2010-2021 three.js authors. The unmodified minified build is self-hosted as `public/assets/404/three.r128.min.js`, with the notice kept as `THREE-LICENSE.txt` beside it. Loaded only by the 404 page. |
| Cinzel 700 and 900 (the 404 page's numerals) | Fontsource package `@fontsource/cinzel` 6.0.0, SIL Open Font License 1.1, copyright 2020 The Cinzel Project Authors; the two WOFF2 files are self-hosted in `public/assets/404/` and the licence is kept as `public/assets/Cinzel-OFL.txt`. Loaded only by the 404 page. |
| Résumé PDF | `public/assets/Subhan-Resume.pdf`, supplied by the owner and linked from the Contact bubble, the footer, the phone menu and the search palette. It carries the owner's own contact details, so it is the one file that does; it is served with `X-Robots-Tag: noindex, nofollow` (see `public/_headers`). Replace the file to update it. |
| Geist regular/medium and Big Shoulders Bold (older files) | `public/assets/`, SIL OFL (`Geist-OFL.txt`, `Display-OFL.txt`). Used only by the operator dashboard. |
| React 19, React DOM | MIT. Bundled into the site's JavaScript. |
| Motion 14 (`motion/react`) | MIT. Bundled; the animation features load lazily through `LazyMotion`. |
| Tailwind CSS 4, Vite 8, TypeScript | Build tools (MIT, MIT, Apache-2.0). Tailwind's generated CSS is the only part that ships. |
| jose | MIT. Verifies Cloudflare Access tokens inside the Worker. |

The browser does not contact package CDNs, image CDNs, font services, analytics or voice providers. The Content-Security-Policy in `public/_headers` restricts resources to the site itself and necessary local data and blob URLs; the build adds the hash of the one inline theme script. Official links (GitHub, LinkedIn and so on) open only when a visitor follows them.

Earlier prototype studies, reference notes and recordings that informed the design live in `research/` and `archive/`. They are not part of the deployed bundle. `VENDOR.json` records the retired vendor files of those studies.

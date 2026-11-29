# Portfolio handoff

## Direction

The portfolio presents Sub as a broad, hands-on technical practitioner. Support, networking, systems, datacenter operations, endpoint deployment, hardware diagnostics and electronics repair receive equal weight. The voice centers on following a problem across layers, making a careful change and documenting the result.

The public experience is a three-page site: Home, Work and About. Home keeps the selected illustrated home-office homelab and its repair animation. Work presents the experience in searchable case cards. About carries the full career timeline, nine capability groups, education, certifications and public contact links.

## Theme transition

`dist/theme.js` adapts the ink-spread idea from the local `ink-bleed-theme-changer` reference. It captures the existing page and updated page through the native View Transition API, then reveals the new snapshot through a nine-stage, 96-point irregular radial mask that expands from the click location. The appearance changes with the site’s Dark, Light or Dusk palette. Browsers without that API get a short color fade. Reduced-motion preference skips the reveal. The design and adaptation are recorded in `research/INK-BLEED.md`.

## Content sources and scope

Career facts and capability wording come from `/Users/sub/Documents/ChatGPT/Resume-2026.docx`, the current public README in [5u8han/5u8han](https://github.com/5u8han/5u8han), and Sub’s earlier clarifications. The resume’s overlapping dates are preserved as supplied. The five most recent roles are labeled Contract, and Chicago Lab describes the initial full-time infrastructure build followed by per-diem/on-call work. Education and credentials follow the wording on GitHub. No employer metrics or outcomes were invented.

The public pages omit phone number and street address. They publish the selected email, GitHub, LinkedIn and Twitter/X links without a solicitation prompt. Board-level repair appears as personal practice, distinct from employer accomplishments.

## Supporting routes

- Webamp is a floating, persistent utility in the shared site shell; it does not have its own page or take space in the page layout.
- `dashboard.html` remains an owner-only analytics workspace, configured to show recorded data only. It is not linked as a public portfolio page.
- Design comparison pages, concept variants, synthetic analytics, reference recordings and their screenshots were removed. Software maintenance checks remain in the source.

## Production boundary

The repository targets Cloudflare Pages/Workers. No deployment or domain cutover was performed. `5u8han.dev` remains on its existing Nightfall deployment until Sub chooses and configures the production account, bindings and access controls.

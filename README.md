# 5u8han.dev

The portfolio for Subhan Noeman (Sub), built around support engineering, infrastructure, networking, datacenter operations and hands-on electronics practice.

The public portfolio has three pages:

- **Home** (`dist/index.html`) — an interactive illustrated home office and homelab, with equipment inspection, incident stories, palette-aware status lights and the ink-spread theme transition.
- **Work** (`dist/work.html`) — selected experience, searchable filters and detailed role summaries.
- **About** (`dist/about.html`) — career timeline, capability map, education, certifications and public links.

Two separate utilities remain available: **After Hours Radio** (`dist/music.html`) for the self-hosted Webamp player, and the **owner dashboard** (`dist/dashboard.html`) for recorded analytics. The dashboard accepts recorded data only; its former synthetic demonstration mode has been removed. It remains protected by Cloudflare Access in production.

## Local preview

Run `npm run dev` from this folder to serve the site at `http://127.0.0.1:4320`. The local preview uses `.local/portfolio.sqlite`; that folder is ignored by Git. It does not publish to Cloudflare or change the live website.

## Theme transition

The local `ink-bleed-theme-changer` reference is documented in [`research/INK-BLEED.md`](research/INK-BLEED.md). The site uses the browser’s View Transition snapshots and an irregular, expanding ink mask, with a quieter fade fallback and reduced-motion support.

## Content and privacy

The career timeline and case summaries use the supplied `Resume-2026.docx` and the public [GitHub profile README](https://github.com/5u8han/5u8han). Role dates and contract labels follow those sources and Sub’s clarifications. The Chicago Lab entry distinguishes its initial full-time infrastructure build from ongoing on-call and project work. Generated illustrations are not employer photographs or live telemetry.

The public pages show the email and social links Sub selected. They omit phone number and street address. The site does not use a “contact me” or “hire me” prompt.

## Hosting

The code is prepared for Cloudflare Workers with static assets. No deployment was made as part of this work, and the current live Nightfall site remains unchanged. See [`CLOUDFLARE-SETUP.md`](CLOUDFLARE-SETUP.md) before configuring production bindings.

## Source notes

- [`PORTFOLIO-HANDOFF.md`](PORTFOLIO-HANDOFF.md) records page scope and content decisions.
- [`HOMELAB.md`](HOMELAB.md) describes the interactive room, media and their limits.
- [`MUSIC.md`](MUSIC.md) covers the independent Webamp player.
- [`THIRD-PARTY.md`](THIRD-PARTY.md) records bundled fonts and Webamp notices.

JavaScript syntax and local links can be checked with `npm run check`; the source also retains API and interaction tests for maintenance.

# Ink bleed theme transition

## Reference behavior

The local `ink-bleed-theme-changer` project is an MIT-licensed interactive concept, not a packaged theme library. Its theme switch keeps rendered snapshots of the page for both themes, applies the selected theme underneath an opaque WebGL2 canvas, and blends the new snapshot outward from the click point. A fragment shader uses layered gradient noise for an irregular ink body, directional lobes, curling filaments, paper grain, a faint diffused edge, and small droplets. A final cleanup sweep guarantees that the entire new theme is visible by the end.

The reference captures the whole document with html2canvas at a device-pixel-ratio cap, uploads the images and a noise texture to WebGL, and animates the spread with GSAP. If a second switch interrupts a spread, it freezes the current composite and starts from that image. When WebGL2 is unavailable, snapshots are stale, or reduced motion is requested, it uses a CSS color fade or applies the theme immediately. The theme icon morphs as the reveal reaches it.

## Portfolio implementation

`dist/theme.js` uses the browser's View Transitions API to capture the actual old and new page frames. A deterministic 96-point radial polygon, animated through nine noisy shapes from the click or keyboard focus point, reveals the new frame with an organic outward spread. Three palette destinations are supported: Dark, Light, and Dusk. The current setting and OS-follow behavior remain managed by the existing theme controller; the reveal does not replace or reinterpret a user's saved choice.

Using native page snapshots keeps the live illustrated room, canvas overlays, and screen layers in the transition. It avoids recapturing and storing long, animated pages for every palette. Browsers without View Transitions receive a short palette fade; reduced-motion users receive an immediate palette change. A new transition cancels and cleans up the prior reveal before starting.

## Source notes

- Reviewed: `src/ui/inkTransition.ts`, `src/gl/shaders.ts`, `src/gl/renderer.ts`, `src/capture/capture.ts`, `src/gl/params.ts`, `src/ui/theme.ts`, `src/main.ts`, and `README.md` in the local reference project.
- The reference's MIT implementation was studied but its source code was not copied into the portfolio. The portfolio's polygon-mask adaptation is independently implemented using native browser snapshots.
- Source reference: `/Users/sub/Documents/ChatGPT/ink-bleed-theme-changer`.

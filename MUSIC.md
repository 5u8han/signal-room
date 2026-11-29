# Floating music utility

A small Winamp-inspired button stays fixed to the bottom-left of the viewport. It occupies no page layout space. Clicking it opens a compact transport for the locally hosted original track, **Late Shift**. The custom controls use the self-hosted Webamp bundle in `dist/vendor/webamp/`; the full classic Webamp windows render in an offscreen host and remain hidden.

The utility has previous, play/pause, next, and volume controls. The track and volume persist between visits. The default preference attempts playback when the site loads, then retries from the visitor's first interaction if the browser blocks autoplay. Choosing Pause is remembered and prevents automatic restarts. A click outside or Escape closes the compact controls without interrupting playback.

Navigation between Home, Work, and About uses the site's shared page shell. Webamp is initialized once and remains mounted while those page contents change, so the track continues without interruption. The browser's native navigation still works for modified clicks, external destinations, and unsupported routes.

**Late Shift** is an original 48-second stereo synth composition. The scene's ambient sound remains an independent control.

- Upstream: https://github.com/captbaritone/webamp
- API methods: https://docs.webamp.org/docs/api/instance-methods/
- Browser autoplay behavior: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay

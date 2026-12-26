# Higgsfield production brief

The plan for the generated stills, video and 3D props that take the site from "designed" to "produced". It is written so a person, or Claude with the full Higgsfield connector, can run it slot by slot and drop the results into places the site already has room for.

## Where this stands

- **Nothing generated is in the site yet.** The Higgsfield connector available while 0.2.0-alpha was built is read-only: it can list workspaces and models, read a model's parameters, show existing generations and report the balance. It cannot generate, edit or upload. The full connector does that; steps are at https://higgsfield.ai/mcp?tab=claude.
- **Balance when checked:** 10 credits on a free plan. I have not priced any generation, and per-model costs change, so read each model's price with `models_get` before a batch.
- **What the site does without it:** the two scroll-sprite props are procedural 3D rendered by `tools/sprites`, and every slot below has a working placeholder. The home page's earlier full-bleed camera plate was removed in 0.4.0-alpha, so slots 2 and 3 below no longer have a place on the site; keep them only if a new use appears.
- Model parameter names differ per model and change over time, so this brief names models and intent but not request fields. Read the model's parameters first.

## Ideas taken from the connector

| Higgsfield idea | Where it shows up |
| --- | --- |
| Cinema Studio's camera language: shot, lens, timecode, letterbox | The camera plate on the home page: `Camera 01`, running timecode, shot list, 2.39:1 bars, scroll as the camera move |
| Start frame and end frame for video | Each scroll chapter is built as a shot with a first frame (prop entering) and a last frame (prop docked and lit) |
| Image to 3D (Rodin, Tripo, Meshy, Hunyuan) producing GLB | `render.mjs --glb`: any generated model becomes a scroll sprite |
| Transparent-background stills | Props are rendered with alpha so the trail passes behind and the text can sit in front or behind |
| A reference stack that keeps a series consistent (Nano Banana Pro takes up to 14 references) | The style block below, and the three existing posters as anchors for every new prop |
| Environments as reusable locations (Soul Location) | The room as one location, shot from several angles for the plate |
| Vector output (Recraft) | Optional icon and mark set, below |

## Style block

Paste this into every prompt so the whole set reads as one hand.

> Night shift in a small home lab. Stylised 3D illustration with physically plausible materials: matte powder-coated metal, brushed aluminium, soft black rubber, frosted glass, tiny status LEDs. One warm amber lamp (#ffb35e) lights the object from the upper left; a teal cable glow (#4ce3c9) rims it from behind; the ambient fill is deep aubergine (#171019) with a faint violet bounce (#9c8cff). Gentle bloom on emissive parts, fine film grain, shallow depth of field. No text, no letters, no logos, no brand marks, no people, no hands.

Add for props: "single object, centred, three-quarter view, clean silhouette, fully on a transparent background, nothing cropped."
Add for plates: "35 mm anamorphic feel, 2.39:1, wide, room details legible, no people."

## Slots

| # | Slot | Lands in | Model | Spec |
| --- | --- | --- | --- | --- |
| 1 | New prop sprites (GLB route, below) | `public/assets/sprites/<name>/` + a `<ScrollSprite>` | `gpt_image_2_6` or `nano_banana_3` for the stills, then `hyper3d_rodin_v2_5_image_to_3d` | 3 to 5 views per prop, transparent, 2k |
| 2 | Camera plate stills, one per beat | `public/assets/homelab/plate-1.webp` to `plate-3.webp` | `cinematic_studio_2_5` (location consistency from `soul_location`) | 2.39:1, 2560 px wide or more, exported as WebP at about 300 KB |
| 3 | Camera plate clips | `public/assets/homelab/plate-1.mp4` to `plate-3.mp4` | `cinematic_studio_3_0`, with `seedance_2_5` or `flux_3_video` as alternates | 5 to 8 s, 1080p, start frame = still N, end frame = still N+1, no audio, under 2 MB each |
| 4 | Social card | `public/assets/social.webp` | `cinematic_studio_2_5` | 1200 x 630, no text (the page title is the text) |
| 5 | Optional: mark and icon set | `src/components/icons.tsx` | `recraft_v4_1` | Vector, one stroke weight, lamp and cable colours only |

Slots 2 and 3 were meant for the home page's camera plate (`RoomStory.tsx`), which 0.4.0-alpha removed. They are parked: a muted loop of the room could still go into the lab card on Home (`src/pages/home/Lab.tsx`) or behind the hero, and the site's CSP already allows self-hosted media.

### Prompts

Each prompt starts with the style block.

1. **Props.** Pick from: *a USB-C docking station with a short braided cable*; *a patch panel with a loom of teal and amber cables*; *a small tower server with one drive bay pulled out*; *a pair of studio headphones* (for an After Hours Radio chapter, with the `echo` trail); *the character Sub as a stylised designer-toy figure in a hoodie* (reference: the existing `sub-atlas.webp`). Generate front, side, back and three-quarter views, then lift with Rodin from those views.
2. **Plate 1, "the room wakes up".** "Wide shot of the lab at night from the doorway, desk lamp on, racks with blinking teal LEDs on the left, a window with city lights, cables on the floor leading to a desk." Plate 2, "the racks": closer on the rack wall, one slot empty and dark. Plate 3, "the desk": the desk and screens, the lamp in the foreground, cables running off-frame.
3. **Clips.** For each pair of plates: "Slow push-in, subtle handheld drift, lamp flicker and LED blinks, dust in the lamp light, no people, no new objects." Ask for a seamless loop if the model offers it.
4. **Social card.** The room at night, wide and quiet, lots of dark space on the right.

## The GLB route for a new prop

1. Generate the views (slot 1). Use `nano_banana_pro` when you want the new prop to inherit the look of the existing ones: give it the three posters in `public/assets/sprites/*/poster.webp` as references.
2. Lift to 3D with `hyper3d_rodin_v2_5_image_to_3d` (one to five images, PBR, quad or triangle meshes). Alternates: `tripo_h3_1_image_to_3d`, `meshy_image_to_3d` and `meshy_multi_image_to_3d`, `hunyuan3d_v3_image_to_3d`. Ask for a GLB.
3. Render it: `node tools/sprites/render.mjs --glb prop.glb --name prop --frames 48 --size 480x480 --spin y`. It centres and fits the model, lights it with the lab's lamp and cable lights, and writes the atlas, poster and manifest.
4. Add three beats to `content/site.json`, a stage in `src/pages/stages.tsx` and drop it into a page. `DESIGN.md` has the steps.
5. Run `npm run build && npm run check`, then look at it in all three themes and on a phone.

## Acceptance

- Light comes from the lamp and the cable glow only. No extra saturated hues.
- Edges are clean on transparent: no light fringe on Dusk and Night, no dark fringe on Day. Check both ends.
- No lettering, logos or people anywhere, including reflections.
- A prop renders as one object with sensible materials; if the mesh is noisy, try another 3D model before editing by hand.
- Budgets: an atlas about 1.2 MB or less and a poster 60 KB or less (the current three are 0.8 to 1.1 MB and 34 to 57 KB); a clip under 2 MB.
- Provenance: add each generation (model, date, prompt, generation id) to `THIRD-PARTY.md` under the home lab artwork row, as the existing artwork does.

## Running it later

Add the full connector (link above), then ask for "slots 1 to 3 of HIGGSFIELD-BRIEF.md". Slot 1 is the one most worth doing first: it needs only the GLB step and one render to produce a new chapter.

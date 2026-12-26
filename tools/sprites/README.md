# Sprite renderer

An optional development tool. It turns a 3D prop into the frames that the scroll chapters play, so the site gets the look of real 3D lighting without shipping a 3D library. **Nothing here runs during `npm run build`, and the finished atlases are committed**, so you only need this to change a prop or add one.

## What it makes

For each prop `<name>` it writes, into `public/assets/sprites/<name>/`:

| File | What |
| --- | --- |
| `atlas.webp` | 48 frames in an 8 x 6 grid, transparent, turntable or motion pose per frame |
| `poster.webp` | One larger still for visitors with no script or with reduced motion |
| `manifest.json` | Frame size, grid, loop flag, anchor point (where a trail should attach) |

and registers the sprite in `src/lib/sprites.json`, which `ScrollSprite` reads. The scene is lit like the site: a warm amber key, a teal rim, an aubergine ambient, an emissive-panel environment for reflections and an in-canvas bloom.

## Setup

Node 22.12 or newer. From the repository root, once, outside `package.json`:

```sh
npm i --no-save three@0.170.0 playwright
npx playwright install chromium
```

`three` is pinned because the scene code is written against r170. These two packages are development tools only; they never reach the site bundle, and `--no-save` keeps them out of `package.json` and the lockfile. This works the same on Windows, macOS and Linux.

## Render

```sh
node tools/sprites/render.mjs plug key sled                       # the built-in props (names optional; no names renders all three)
node tools/sprites/render.mjs --glb robot.glb --name robot        # any GLB
node tools/sprites/render.mjs --glb robot.glb --name robot --frames 48 --size 480x480 --spin y
```

| Flag | Meaning | Default |
| --- | --- | --- |
| `--glb <file>` | Render this model instead of a built-in | none |
| `--name <id>` | Sprite id (lowercase letters, digits, hyphens) | file name |
| `--frames <n>` | Frames in the atlas | 48 |
| `--size <w>x<h>` | One frame, in pixels | 480x480 |
| `--spin y\|x\|z` | Turntable axis | y |

A GLB is centred, scaled to fit, tilted slightly toward the camera and turned through one full rotation, so it is a looping turntable; a stage spins it as it travels (`turns` in `stages.tsx`). Any GLB works: the output of Higgsfield's image-to-3D models (Rodin, Tripo, Meshy, Hunyuan), a Blender export, a downloaded model whose licence allows it. Materials and textures embedded in the file are kept.

The renderer opens headless Chromium with software WebGL (SwiftShader), so it works with no GPU. A built-in prop takes about six seconds and a small GLB a few seconds.

If it stops with `Cannot find "three"`, run it from the folder where you ran `npm i --no-save`, or set `NODE_PATH` to a `node_modules` that holds `three` and `playwright`.

## Use a new sprite

1. Add three beats under `stages` in `content/site.json`.
2. Add a stage in `src/pages/stages.tsx` (trail, paths, size, dock). `DESIGN.md` explains each setting.
3. Put `<YourStage />` between two sections.
4. `npm run build && npm run check`.

## Add a built-in prop

In `scenes.js`, write a `buildYourProp()` that returns:

| Field | Meaning |
| --- | --- |
| `root` | A `THREE.Group` with the geometry |
| `frame` | `{ w, h }` of one frame |
| `camera` | `{ fov, position, target }` |
| `count`, `loop` | Frames, and whether the last frame leads into the first (a turntable does; an arrival does not) |
| `pose(t)` | Poses `root` for `t` from 0 to 1 (a loop uses `i / count`; otherwise `i / (count - 1)`) |
| `bloom` | `{ threshold, strength, radius }`: brightness above `threshold` (0 to 1) is blurred by `radius` pixels and added back at `strength` |
| `anchor` or `edge` | Where a trail attaches: a fixed point, or `'left'` / `'right'` to measure the prop's edge in every frame |

Register it in the `builders` object at the bottom of the scene section and run `node tools/sprites/render.mjs yourprop`. Quality knobs are on `window.renderSprite`: supersampling (`ss`, default 2), grid columns (`cols`, 8), WebP quality (`quality`, 0.86) and the poster pose and scale (`posterU`, `posterScale`).

## Size

The three shipped atlases are 0.8 to 1.1 MB each and load only when their chapter is about to appear. If you need smaller files, lower `quality` or the frame size, and look at the result in all three themes before committing it.

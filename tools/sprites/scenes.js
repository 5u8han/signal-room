// Offline renderer for the scroll sprites. A headless browser loads this page, renders every pose
// of a small 3D prop, adds a soft bloom to the lit parts and packs the frames into one WebP atlas.
// The site never loads three.js: it only scrubs through the finished atlas (see src/components/ScrollSprite.tsx).
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const LAMP = 0xffb35e // warm lamp light
const SIGNAL = 0x4ce3c9 // cable teal
const DUSK = 0x8a7bff // window violet

const std = (o) => new THREE.MeshPhysicalMaterial(o)
const mats = {
  plastic: std({ color: 0x2a2132, roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.18 }),
  plasticSoft: std({ color: 0x3a2d44, roughness: 0.5, clearcoat: 0.4 }),
  rubber: std({ color: 0x14a995, roughness: 0.5, sheen: 1, sheenColor: new THREE.Color(0x8ff7e4), sheenRoughness: 0.35, clearcoat: 0.25 }),
  rubberDark: std({ color: 0x139e8e, roughness: 0.55, sheen: 0.8, sheenColor: new THREE.Color(0x4ce3c9), sheenRoughness: 0.4 }),
  gold: std({ color: 0xffc462, metalness: 1, roughness: 0.16 }),
  steel: std({ color: 0xdcd6d0, metalness: 1, roughness: 0.28 }),
  darkSteel: std({ color: 0x5a5463, metalness: 0.8, roughness: 0.36 }),
  anodized: std({ color: 0xff9a42, metalness: 0.65, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
  sensor: std({ color: 0x1b1222, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }),
  glass: std({ color: 0x7fe9d8, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.5, clearcoat: 1, clearcoatRoughness: 0.04, ior: 1.5, specularIntensity: 1 }),
  core: std({ color: 0x1b5d58, roughness: 0.4, clearcoat: 0.5 }),
  void: new THREE.MeshBasicMaterial({ color: 0x07060a }),
}
const led = (hex) => new THREE.MeshBasicMaterial({ color: hex })

function envScene() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x120c18)
  const panel = (hex, k, w, h, pos, look = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), side: THREE.DoubleSide }))
    mesh.position.set(...pos)
    mesh.lookAt(...look)
    scene.add(mesh)
  }
  panel(LAMP, 7, 9, 6, [-8, 5, 5]) // warm key, upper left
  panel(SIGNAL, 6, 8, 3, [9, 2, -6]) // teal rim, back right
  panel(DUSK, 2.2, 10, 4, [0, -7, 4]) // violet fill from below
  panel(0xfff0dc, 3, 10, 5, [0, 9, 0]) // soft top box
  panel(LAMP, 2, 5, 5, [8, -1, 7]) // low warm kicker on the right
  panel(0xfff0dc, 1.8, 14, 9, [1, 1.5, 13]) // soft front fill, so faces turned to the camera still catch a gradient
  panel(LAMP, 1.1, 12, 4, [0, -4, 8]) // warm bounce from below
  return scene
}

function createStage(canvas, w, h) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1)
  renderer.setSize(w, h, false)
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.2
  const pm = new THREE.PMREMGenerator(renderer)
  const scene = new THREE.Scene()
  scene.environment = pm.fromScene(envScene(), 0.03).texture
  scene.environmentIntensity = 0.9
  const key = new THREE.DirectionalLight(LAMP, 2.6)
  key.position.set(-4, 5, 6)
  const rim = new THREE.DirectionalLight(SIGNAL, 3.2)
  rim.position.set(5, 2, -5)
  const fill = new THREE.DirectionalLight(DUSK, 0.9)
  fill.position.set(2, -4, 4)
  scene.add(key, rim, fill, new THREE.HemisphereLight(0xfff0dc, 0x2a1d33, 0.35))
  return { renderer, scene }
}

/* ───────────────── the plug: a clear RJ45 head, a teal boot, and a stub of cable ───────────────── */
function buildPlug() {
  const root = new THREE.Group()
  const view = new THREE.Group() // fixed three-quarter view
  const roll = new THREE.Group() // spins about the plug's own long axis
  root.add(view)
  view.add(roll)

  const head = new THREE.Mesh(new RoundedBoxGeometry(2.15, 1, 1.38, 8, 0.16), mats.glass)
  head.position.x = 0.15
  head.renderOrder = 3
  const core = new THREE.Mesh(new RoundedBoxGeometry(1.95, 0.84, 1.2, 4, 0.1), mats.core)
  core.position.x = 0.15
  roll.add(core, head)

  // eight contacts: slim gold blades under the top face, with their tips showing on the front face
  for (let i = 0; i < 8; i++) {
    const z = -0.5 + (i * 1) / 7
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.1), mats.gold)
    blade.position.set(0.62, 0.41, z)
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.1), mats.gold)
    tip.position.set(1.2, 0.3, z)
    roll.add(blade, tip)
  }
  // dark seat for the contacts so they read through the glass
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.03, 1.02), mats.void)
  seat.position.set(0.62, 0.37, 0)
  roll.add(seat)

  // latch tab: a thin sloped clip under the head, with two shoulders
  const latch = new THREE.Mesh(new RoundedBoxGeometry(1.35, 0.07, 0.78, 3, 0.03), mats.glass)
  latch.position.set(-0.2, -0.62, 0)
  latch.rotation.z = -0.13
  const shoulderGeo = new RoundedBoxGeometry(0.3, 0.2, 0.2, 3, 0.04)
  const s1 = new THREE.Mesh(shoulderGeo, mats.glass)
  s1.position.set(-0.78, -0.52, 0.5)
  const s2 = s1.clone()
  s2.position.z = -0.5
  roll.add(latch, s1, s2)

  // collar and boot: one lathe with a few ribs for grip
  const profile = [
    [0.56, 0], [0.6, 0.04], [0.6, 0.2], [0.53, 0.26], [0.53, 0.5], [0.56, 0.55], [0.56, 0.62], [0.5, 0.67],
    [0.49, 0.95], [0.52, 1.0], [0.52, 1.08], [0.45, 1.13], [0.4, 1.5], [0.27, 1.76], [0.22, 1.95],
  ].map(([r, y]) => new THREE.Vector2(r, y))
  const boot = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), mats.rubber)
  boot.rotation.z = Math.PI / 2 // lathe axis (Y) now points along -X
  boot.scale.set(1, -1, 1)
  boot.rotation.z = -Math.PI / 2
  boot.position.x = -0.9
  roll.add(boot)
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 48), mats.steel)
  collar.rotation.z = Math.PI / 2
  collar.position.x = -0.92
  roll.add(collar)

  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 3, 40), mats.rubberDark)
  cable.rotation.z = Math.PI / 2
  cable.position.x = -3.7
  roll.add(cable)

  view.rotation.y = -0.52
  view.rotation.z = 0.1
  return {
    root,
    frame: { w: 560, h: 300 },
    count: 48,
    loop: true,
    camera: { fov: 14, position: [-0.7, 1.7, 11.2], target: [-0.9, 0, 0] },
    // where the page continues the cable: the left edge of the frame, and the cable's width in frame pixels
    anchor: { x: 0, y: 0.5 },
    edge: 'left',
    pose(u) {
      roll.rotation.x = u * Math.PI * 2
    },
    bloom: { threshold: 0.78, strength: 0.7, radius: 7 },
  }
}

/* ───────────────── the key: a security key on a lanyard ring ───────────────── */
function buildKey() {
  const root = new THREE.Group()
  const tilt = new THREE.Group()
  const spin = new THREE.Group()
  root.add(tilt)
  tilt.add(spin)

  const W = 2.3
  const shape = new THREE.Shape()
  const r = 0.55
  const top = 2.35
  const bot = -0.9
  shape.moveTo(-W / 2 + r, bot)
  shape.lineTo(W / 2 - r, bot)
  shape.quadraticCurveTo(W / 2, bot, W / 2, bot + r)
  shape.lineTo(W / 2, top - r)
  shape.quadraticCurveTo(W / 2, top, W / 2 - r, top)
  shape.lineTo(-W / 2 + r, top)
  shape.quadraticCurveTo(-W / 2, top, -W / 2, top - r)
  shape.lineTo(-W / 2, bot + r)
  shape.quadraticCurveTo(-W / 2, bot, -W / 2 + r, bot)
  const hole = new THREE.Path()
  hole.absarc(0, 1.82, 0.24, 0, Math.PI * 2, true)
  shape.holes.push(hole)
  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 8, curveSegments: 36 })
  bodyGeo.translate(0, 0, -0.15)
  const body = new THREE.Mesh(bodyGeo, mats.anodized)
  spin.add(body)

  // the touch disc, ringed by a groove and a live ring
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.06, 64), mats.sensor)
  disc.rotation.x = Math.PI / 2
  disc.position.set(0, 0.48, 0.27)
  const groove = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.028, 12, 96), mats.void)
  groove.position.set(0, 0.48, 0.26)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.022, 12, 96), led(SIGNAL))
  ring.position.set(0, 0.48, 0.265)
  const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 24), led(0xfff0dc))
  dot.rotation.x = Math.PI / 2
  dot.position.set(0, 0.48, 0.31)
  // the same disc on the back so the spin never shows a blank side
  const back = disc.clone()
  back.position.z = -0.27
  const backRing = ring.clone()
  backRing.position.z = -0.265
  const backGroove = groove.clone()
  backGroove.position.z = -0.26
  spin.add(disc, groove, ring, dot, back, backRing, backGroove)

  // USB plug at the foot
  const shell = new THREE.Mesh(new RoundedBoxGeometry(1.45, 1.15, 0.24, 4, 0.05), mats.steel)
  shell.position.set(0, -1.42, 0)
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 0.1), mats.void)
  tongue.position.set(0, -1.82, 0)
  spin.add(shell, tongue)
  for (let i = 0; i < 4; i++) {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 0.16), mats.gold)
    pin.position.set(-0.42 + i * 0.28, -1.82, 0.04)
    spin.add(pin)
  }

  // the lanyard ring
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 16, 72), mats.steel)
  loop.position.set(0, 2.25, 0)
  loop.rotation.y = Math.PI / 2
  spin.add(loop)

  tilt.rotation.x = 0.16
  tilt.rotation.z = -0.1
  return {
    root,
    frame: { w: 360, h: 460 },
    count: 48,
    loop: true,
    camera: { fov: 16, position: [0, 0.33, 19.5], target: [0, 0.33, 0] },
    anchor: { x: 0.5, y: 0.5 },
    pose(u) {
      spin.rotation.y = u * Math.PI * 2
    },
    bloom: { threshold: 0.8, strength: 0.75, radius: 6 },
  }
}

/* ───────────────── the sled: a rack-mount server blade sliding in ───────────────── */
function bezelTexture() {
  const c = document.createElement('canvas')
  c.width = 2048
  c.height = 440
  const g = c.getContext('2d')
  g.fillStyle = '#2b2433'
  g.fillRect(0, 0, c.width, c.height)
  const lin = g.createLinearGradient(0, 0, 0, c.height)
  lin.addColorStop(0, 'rgba(255,255,255,0.1)')
  lin.addColorStop(0.5, 'rgba(255,255,255,0)')
  lin.addColorStop(1, 'rgba(0,0,0,0.25)')
  g.fillStyle = lin
  g.fillRect(0, 0, c.width, c.height)
  // perforated grille, left and right of the drive bays
  const hole = (x, y) => {
    g.fillStyle = '#0c090f'
    g.beginPath()
    g.arc(x, y, 7, 0, 7)
    g.fill()
    g.fillStyle = 'rgba(255,255,255,0.08)'
    g.beginPath()
    g.arc(x - 1.5, y - 1.5, 3, 0, 7)
    g.fill()
  }
  for (let row = 0; row < 12; row++) for (let col = 0; col < 98; col++) {
    const x = 30 + col * 20 + (row % 2) * 10
    const y = 34 + row * 31
    const inBay = x > 520 && x < 1560
    if (!inBay && x < 2018) hole(x, y)
  }
  // four drive bays
  for (let i = 0; i < 4; i++) {
    const x = 560 + i * 250
    g.fillStyle = '#17121c'
    g.beginPath()
    g.roundRect(x, 70, 220, 300, 18)
    g.fill()
    g.strokeStyle = 'rgba(255,255,255,0.16)'
    g.lineWidth = 3
    g.stroke()
    g.fillStyle = '#322a3b'
    g.beginPath()
    g.roundRect(x + 16, 92, 188, 150, 10)
    g.fill()
    for (let s = 0; s < 6; s++) {
      g.fillStyle = 'rgba(0,0,0,0.5)'
      g.fillRect(x + 28, 108 + s * 21, 164, 6)
    }
    g.fillStyle = '#ffb35e'
    g.fillRect(x + 168, 330, 28, 10)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function buildSled() {
  const root = new THREE.Group()
  const view = new THREE.Group()
  root.add(view)

  const body = new THREE.Mesh(new RoundedBoxGeometry(4.3, 0.92, 2.7, 4, 0.05), mats.darkSteel)
  view.add(body)
  const bezelMat = new THREE.MeshPhysicalMaterial({ map: bezelTexture(), roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 })
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(4.7, 1.0, 0.2, 4, 0.05), [mats.plastic, mats.plastic, mats.plastic, mats.plastic, bezelMat, mats.plastic])
  bezel.position.z = 1.42
  view.add(bezel)

  const edgeLight = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.03, 0.02), led(SIGNAL))
  edgeLight.position.set(0, 0.49, 1.53)
  view.add(edgeLight)

  // top cover: vents and a seam
  for (let i = 0; i < 9; i++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.09), mats.void)
    vent.position.set(-1.7 + i * 0.42, 0.466, -0.4)
    view.add(vent)
  }
  const seam = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.012, 0.03), mats.void)
  seam.position.set(0, 0.466, 0.7)
  view.add(seam)

  // rack ears with screws and a pull handle
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new RoundedBoxGeometry(0.34, 1.1, 0.16, 3, 0.03), mats.steel)
    ear.position.set(s * 2.52, 0, 1.45)
    view.add(ear)
    for (const y of [-0.3, 0.3]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 20), mats.darkSteel)
      screw.rotation.x = Math.PI / 2
      screw.position.set(s * 2.52, y, 1.54)
      view.add(screw)
    }
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.42, 6, 16), mats.steel)
    handle.position.set(s * 2.12, 0, 1.66)
    view.add(handle)
    for (const dy of [-0.26, 0.26]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 12), mats.steel)
      post.rotation.x = Math.PI / 2
      post.position.set(s * 2.12, dy, 1.58)
      view.add(post)
    }
  }

  // a strip of status lights across the foot of the bezel; one bright head chases along it
  const lights = []
  for (let i = 0; i < 28; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0x0f4f48 })
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.03), mat)
    dot.position.set(-2.0 + i * 0.1485, -0.41, 1.53)
    view.add(dot)
    lights.push(mat)
  }
  // two bay lights per drive
  const amber = new THREE.Color(LAMP)
  const bayLights = []
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: amber })
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.05, 0.02), mat)
    // 2048 x 440 texture mapped over 4.7 x 1.0: map pixel to world
    l.position.set(-2.35 + ((560 + i * 250 + 182) / 2048) * 4.7, 0.5 - (335 / 440) * 1.0, 1.525)
    view.add(l)
    bayLights.push(mat)
  }

  const base = new THREE.Color(0x0f4f48)
  const bright = new THREE.Color(SIGNAL)
  return {
    root,
    frame: { w: 600, h: 340 },
    count: 48,
    loop: false,
    camera: { fov: 16, position: [0, 2.4, 14.5], target: [0, -0.1, 0] },
    anchor: { x: 1, y: 0.5 },
    pose(u) {
      // slides in from a hard angle and squares up to the viewer
      const e = 1 - Math.pow(1 - u, 2.2)
      view.rotation.y = -0.95 * (1 - e) + 0.0
      view.rotation.x = 0.2 * (1 - e) + 0.06
      view.rotation.z = -0.05 * (1 - e)
      const head = u * 2 * 28 // two sweeps along the strip over the sequence
      lights.forEach((mat, i) => {
        const d = Math.abs(((head - i + 14) % 28) - 14)
        const k = Math.max(0, 1 - d / 5)
        mat.color.copy(base).lerp(bright, Math.pow(k, 1.4))
      })
      bayLights.forEach((mat, i) => mat.color.set(i === 2 && u > 0.6 ? 0xff6a7a : i < 2 ? SIGNAL : LAMP))
    },
    bloom: { threshold: 0.72, strength: 0.9, radius: 8 },
  }
}

/* ───────────────── any model from outside: a GLB (for example from Rodin, Tripo or Meshy), centred, fitted and turned ───────────────── */
async function buildGlb(url, { frame = { w: 480, h: 480 }, count = 48, spin = 'y', tilt = 0.18 } = {}) {
  const gltf = await new GLTFLoader().loadAsync(url)
  const model = gltf.scene
  const box = new THREE.Box3().setFromObject(model)
  const size = box.getSize(new THREE.Vector3())
  model.position.sub(box.getCenter(new THREE.Vector3()))
  const turner = new THREE.Group()
  turner.add(model)
  turner.scale.setScalar(6 / Math.max(size.x, size.y, size.z, 1e-6))
  const root = new THREE.Group()
  root.rotation.x = tilt
  root.add(turner)
  return {
    root,
    frame,
    count,
    loop: true,
    camera: { fov: 30, position: [0, 0.6, 19.5], target: [0, 0, 0] },
    bloom: { threshold: 0.78, strength: 0.5, radius: 6 },
    anchor: { x: 0.5, y: 0.5 },
    pose: (u) => { turner.rotation.set(0, 0, 0); turner.rotation[spin] = u * Math.PI * 2 },
  }
}

const builders = { plug: buildPlug, key: buildKey, sled: buildSled }

// post: a soft bloom that only adds light (colour and alpha follow the bright pixels)
function bloom(ctx, w, h, opts, work) {
  const { threshold, strength, radius } = opts
  const src = ctx.getImageData(0, 0, w, h)
  const out = work.a.getContext('2d')
  const px = src.data
  const dst = out.createImageData(w, h)
  for (let i = 0; i < px.length; i += 4) {
    const a = px[i + 3] / 255
    if (a < 0.05) continue
    const r = px[i], g = px[i + 1], b = px[i + 2]
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
    const k = Math.max(0, (lum - threshold) / (1 - threshold)) * a
    if (k <= 0) continue
    dst.data[i] = r
    dst.data[i + 1] = g
    dst.data[i + 2] = b
    dst.data[i + 3] = Math.min(255, k * 255)
  }
  out.putImageData(dst, 0, 0)
  const blur = work.b.getContext('2d')
  blur.clearRect(0, 0, w, h)
  blur.filter = `blur(${radius}px)`
  blur.drawImage(work.a, 0, 0)
  blur.filter = `blur(${radius * 2.6}px)`
  blur.globalAlpha = 0.7
  blur.drawImage(work.a, 0, 0)
  blur.filter = 'none'
  blur.globalAlpha = 1
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = strength
  ctx.drawImage(work.b, 0, 0)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}

// where the page's cable meets the sprite: the vertical centre and thickness of the artwork on the edge column
function edgeAnchor(ctx, w, h, side) {
  const x = side === 'left' ? 1 : w - 2
  const d = ctx.getImageData(x, 0, 1, h).data
  let lo = h, hi = -1
  for (let y = 0; y < h; y++) if (d[y * 4 + 3] > 128) { lo = Math.min(lo, y); hi = Math.max(hi, y) }
  return hi < 0 ? null : { y: (lo + hi + 1) / 2 / h, thickness: hi - lo + 1 }
}

const blobToDataUrl = (blob) => new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsDataURL(blob) })

window.renderSprite = async (name, { ss = 2, cols = 8, quality = 0.86, posterU = 0.12, posterScale = 1.6, glb = null, glbOptions = {} } = {}) => {
  const spec = glb ? await buildGlb(glb, glbOptions) : builders[name]()
  const { w: fw, h: fh } = spec.frame
  const canvas = document.getElementById('c')
  const { renderer, scene } = createStage(canvas, fw * ss, fh * ss)
  scene.add(spec.root)
  const camera = new THREE.PerspectiveCamera(spec.camera.fov, fw / fh, 0.1, 100)
  camera.position.set(...spec.camera.position)
  camera.lookAt(...spec.camera.target)

  const n = spec.count
  const rows = Math.ceil(n / cols)
  const atlas = document.createElement('canvas')
  atlas.width = cols * fw
  atlas.height = rows * fh
  const actx = atlas.getContext('2d')
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
  const tmp = make(fw, fh)
  const work = { a: make(fw, fh), b: make(fw, fh) }

  const edges = []
  for (let i = 0; i < n; i++) {
    spec.pose(spec.loop ? i / n : i / (n - 1))
    renderer.render(scene, camera)
    const t = tmp.getContext('2d')
    t.clearRect(0, 0, fw, fh)
    t.imageSmoothingQuality = 'high'
    t.drawImage(canvas, 0, 0, fw, fh)
    bloom(t, fw, fh, spec.bloom, work)
    if (spec.edge) { const a = edgeAnchor(t, fw, fh, spec.edge); if (a) edges.push(a) }
    actx.drawImage(tmp, (i % cols) * fw, Math.floor(i / cols) * fh)
  }

  // a larger still for the static fallback (reduced motion, no script)
  spec.pose(spec.loop ? posterU : 1)
  const pw = Math.round(fw * posterScale), ph = Math.round(fh * posterScale)
  renderer.setSize(pw * ss, ph * ss, false)
  renderer.render(scene, camera)
  const poster = make(pw, ph)
  const p = poster.getContext('2d')
  p.imageSmoothingQuality = 'high'
  p.drawImage(canvas, 0, 0, pw, ph)
  bloom(p, pw, ph, { ...spec.bloom, radius: spec.bloom.radius * posterScale }, { a: make(pw, ph), b: make(pw, ph) })

  const atlasUrl = await blobToDataUrl(await new Promise((r) => atlas.toBlob(r, 'image/webp', quality)))
  const posterUrl = await blobToDataUrl(await new Promise((r) => poster.toBlob(r, 'image/webp', 0.9)))
  return { name, frame: spec.frame, cols, rows, count: n, loop: spec.loop, anchor: edges.length ? { x: spec.edge === 'left' ? 0 : 1, y: edges.reduce((s, e) => s + e.y, 0) / edges.length, thickness: Math.round(edges.reduce((s, e) => s + e.thickness, 0) / edges.length) } : spec.anchor, atlas: atlasUrl, poster: posterUrl, poster_size: { w: pw, h: ph } }
}
window.__ready = true

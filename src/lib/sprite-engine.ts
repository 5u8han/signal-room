/* The scroll-sprite engine. A pre-rendered 3D prop (an atlas of frames, see tools/sprites) travels along a
   bezier path as the visitor scrolls a tall track. Two canvases: the trail goes behind the text, the sprite in
   front of it. Nothing here loads a 3D library; it only blits frames, so the cost is a few draws per frame. */

export type Pt = [number, number]
export type TrailKind = 'cable' | 'echo' | 'streak'
/** The thing a prop arrives at: a network switch, a door reader or a rack slot. */
export type DockKind = 'switch' | 'reader' | 'rack'

export type SpriteManifest = {
  name: string
  frame: { w: number; h: number }
  cols: number
  rows: number
  count: number
  loop: boolean
  anchor: { x: number; y: number; thickness?: number }
  atlas: string
  poster: string
  poster_size: { w: number; h: number }
}

export type StageConfig = {
  manifest: SpriteManifest
  atlasUrl: string
  trail: TrailKind
  /** Cubic bezier chains (3n+1 points) in 0..1 of the stage: one for wide screens, one for phones. */
  wide: Pt[]
  tall: Pt[]
  /** Full rotations of a looping sprite over the whole path. */
  turns: number
  /** Sprite width as a fraction of the stage width. */
  size: number
  sizeTall: number
  /** 0 keeps the sprite upright, 1 turns it to face the direction it travels. */
  follow: number
  /** Draws what the prop arrives at behind it, and lights it when it lands. */
  dock?: DockKind
  /** Scroll progress at which each caption takes over (defaults to even thirds). */
  beatAt?: number[]
}

export type StageEls = {
  root: HTMLElement
  pin: HTMLElement
  trail: HTMLCanvasElement
  front: HTMLCanvasElement
  beats: HTMLElement[]
  meter: HTMLElement[]
}

type RGB = [number, number, number]
type Lut = { pts: { x: number; y: number; len: number }[]; total: number }
type Spark = { x: number; y: number; vx: number; vy: number; life: number; age: number; hue: 0 | 1 }

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
const rgba = (c: RGB, a: number) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`

function parseColor(value: string, fallback: RGB): RGB {
  const hex = /^#([0-9a-f]{6})$/i.exec(value.trim())
  if (!hex?.[1]) return fallback
  const n = parseInt(hex[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function readColors() {
  const style = getComputedStyle(document.documentElement)
  const get = (name: string, fallback: RGB) => parseColor(style.getPropertyValue(name), fallback)
  return {
    signal: get('--theme-signal', [76, 227, 201]),
    accent: get('--theme-accent', [255, 179, 94]),
    ink: get('--theme-ink', [245, 233, 216]),
    muted: get('--theme-muted', [185, 169, 153]),
    paper: get('--theme-paper', [23, 16, 25]),
    dark: document.documentElement.dataset.theme !== 'light',
  }
}

/** Sample a chain of cubic beziers into points with cumulative length, so the sprite moves at an even speed. */
function buildLut(points: Pt[], w: number, h: number): Lut {
  const pts: Lut['pts'] = []
  let total = 0
  let prev: { x: number; y: number } | null = null
  for (let i = 0; i + 3 < points.length; i += 3) {
    const [p0, p1, p2, p3] = [points[i], points[i + 1], points[i + 2], points[i + 3]] as [Pt, Pt, Pt, Pt]
    for (let k = i === 0 ? 0 : 1; k <= 48; k++) {
      const t = k / 48
      const u = 1 - t
      const x = (u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0]) * w
      const y = (u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]) * h
      if (prev) total += Math.hypot(x - prev.x, y - prev.y)
      pts.push({ x, y, len: total })
      prev = { x, y }
    }
  }
  return { pts, total }
}

function at(lut: Lut, distance: number) {
  const d = clamp(distance, 0, lut.total)
  let lo = 0
  let hi = lut.pts.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if ((lut.pts[mid]?.len ?? 0) <= d) lo = mid
    else hi = mid
  }
  const a = lut.pts[lo]!
  const b = lut.pts[hi]!
  const t = (d - a.len) / (b.len - a.len || 1)
  const dx = b.x - a.x
  const dy = b.y - a.y
  const m = Math.hypot(dx, dy) || 1
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), tx: dx / m, ty: dy / m }
}

export function startStage(els: StageEls, cfg: StageConfig): () => void {
  const { root, pin, trail, front } = els
  const m = cfg.manifest
  const tctx = trail.getContext('2d')
  const fctx = front.getContext('2d')
  if (!tctx || !fctx) return () => {}

  const atlas = new Image()
  atlas.decoding = 'async'
  let alive = true
  let visible = false
  let loaded = false
  let raf = 0
  let width = 1
  let height = 1
  let dpr = 1
  let lut: Lut = { pts: [], total: 0 }
  let sw = 1
  let scale = 1
  let colors = readColors()
  let sp = 0
  let vel = 0
  let energy = 0
  let last = 0
  let beat = -1
  let dockedAt = -1
  const sparks: Spark[] = []
  // a fixed field of dust, so the camera has something to move past
  const dust = Array.from({ length: 70 }, (_, i) => ({ x: (i * 0.6180339) % 1, y: (i * 0.4142135 * 3) % 1, d: 0.25 + ((i * 0.7548776) % 1) * 0.75 }))

  const measure = () => {
    const rect = pin.getBoundingClientRect()
    width = Math.max(1, Math.round(rect.width))
    height = Math.max(1, Math.round(pin.clientHeight || rect.height))
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    for (const canvas of [trail, front]) {
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
    }
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const tall = width / height < 0.95
    lut = buildLut(tall ? cfg.tall : cfg.wide, width, height)
    sw = width * (tall ? cfg.sizeTall : cfg.size)
    scale = sw / m.frame.w
  }

  const frameAt = (s: number) => (m.loop ? (((s * cfg.turns * m.count) % m.count) + m.count) % m.count : clamp(s) * (m.count - 1))

  const blit = (ctx: CanvasRenderingContext2D, index: number, x: number, y: number, sc: number, rot: number, alpha: number, op: GlobalCompositeOperation = 'source-over') => {
    const fw = m.frame.w
    const fh = m.frame.h
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.globalCompositeOperation = op
    ctx.translate(x, y)
    ctx.rotate(rot)
    ctx.drawImage(atlas, (index % m.cols) * fw, Math.floor(index / m.cols) * fh, fw, fh, (-fw * sc) / 2, (-fh * sc) / 2, fw * sc, fh * sc)
    ctx.restore()
  }

  const stroke = (ctx: CanvasRenderingContext2D, pts: Pt[], lineWidth: number, style: string | CanvasGradient, dx = 0, dy = 0) => {
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)))
    ctx.lineWidth = lineWidth
    ctx.strokeStyle = style
    ctx.stroke()
  }

  const drawDust = (s: number) => {
    const color = colors.dark ? colors.muted : colors.ink
    for (const p of dust) {
      const x = (((p.x * width - s * lut.total * 0.22 * p.d) % width) + width) % width
      const y = p.y * height * 0.72
      tctx.fillStyle = rgba(color, 0.07 + p.d * 0.22)
      const r = 0.6 + p.d * 1.2
      tctx.fillRect(x, y, r, r)
    }
  }

  const drawCable = (pos: ReturnType<typeof at>, sc: number, rot: number, d: number, time: number) => {
    const halfW = (m.frame.w * sc) / 2
    const cableW = Math.max(6, (m.anchor.thickness ?? 30) * sc)
    const ax = -halfW + 2
    const ay = (m.anchor.y - 0.5) * m.frame.h * sc
    const cos = Math.cos(rot)
    const sin = Math.sin(rot)
    const join: Pt = [pos.x + ax * cos - ay * sin, pos.y + ax * sin + ay * cos]
    // The path carries the cable up to just behind the plug; a short curve then eases it into the straight
    // stub that is part of the sprite, so there is no kink where the two meet.
    const end = Math.max(0, d - halfW * 1.7)
    const pts: Pt[] = []
    for (const p of lut.pts) {
      if (p.len > end) break
      pts.push([p.x, p.y])
    }
    const e = at(lut, end)
    pts.push([e.x, e.y])
    const reach = Math.hypot(join[0] - e.x, join[1] - e.y)
    const k = reach * 0.42
    const c1: Pt = [e.x + e.tx * k, e.y + e.ty * k]
    const c2: Pt = [join[0] - cos * k, join[1] - sin * k]
    for (let i = 1; i <= 16; i++) {
      const t = i / 16
      const u = 1 - t
      pts.push([
        u * u * u * e.x + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * join[0],
        u * u * u * e.y + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * join[1],
      ])
    }
    if (pts.length < 2) return
    tctx.lineCap = 'round'
    tctx.lineJoin = 'round'
    const dark = mix(colors.signal, [10, 8, 14], 0.6)
    const body = mix(colors.signal, [10, 8, 14], 0.34)
    const light = mix(colors.signal, [255, 255, 255], 0.42)
    tctx.save()
    tctx.shadowColor = rgba(colors.signal, 0.85)
    tctx.shadowBlur = 30 * dpr
    stroke(tctx, pts, cableW * 0.9, rgba(colors.signal, 0.3))
    tctx.restore()
    stroke(tctx, pts, cableW, rgba(dark, 1), 0, cableW * 0.12)
    stroke(tctx, pts, cableW * 0.9, rgba(body, 1))
    stroke(tctx, pts, cableW * 0.26, rgba(light, 0.5), -cableW * 0.12, -cableW * 0.2)
    // signal pulses running down the cable toward the plug
    const speed = 120 + energy * 900
    const spacing = 230
    const offset = (time * speed) % spacing
    tctx.save()
    tctx.globalCompositeOperation = colors.dark ? 'lighter' : 'source-over'
    for (let along = offset; along < end; along += spacing) {
      const q = at(lut, along)
      const glow = tctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, cableW * 1.4)
      glow.addColorStop(0, rgba(light, 0.9))
      glow.addColorStop(0.35, rgba(colors.signal, 0.45))
      glow.addColorStop(1, rgba(colors.signal, 0))
      tctx.fillStyle = glow
      tctx.fillRect(q.x - cableW * 1.4, q.y - cableW * 1.4, cableW * 2.8, cableW * 2.8)
    }
    tctx.restore()
  }

  /** 0 until the prop is about to land, 1 once it has; also stamps the moment of arrival for the ripple. */
  const landing = (s: number, time: number) => {
    if (s > 0.97 && dockedAt < 0) dockedAt = time
    if (s < 0.9) dockedAt = -1
    return clamp((s - 0.94) / 0.05)
  }

  const ripple = (x: number, y: number, time: number, radius: number) => {
    if (dockedAt < 0) return
    const a = (time - dockedAt) / 1.2
    if (a >= 1) return
    tctx.save()
    tctx.beginPath()
    tctx.arc(x, y, (1 - Math.pow(1 - a, 3)) * radius + 10, 0, Math.PI * 2)
    tctx.lineWidth = 2.5
    tctx.strokeStyle = rgba(colors.signal, (1 - a) * 0.7)
    tctx.stroke()
    tctx.restore()
  }

  const lightLed = (x: number, y: number, radius: number, lit: number, idle: RGB, idleAlpha: number) => {
    tctx.beginPath()
    tctx.arc(x, y, radius, 0, Math.PI * 2)
    tctx.fillStyle = lit > 0 ? rgba(colors.signal, 0.45 + lit * 0.55) : rgba(idle, idleAlpha)
    if (lit > 0) {
      tctx.shadowColor = rgba(colors.signal, 0.95)
      tctx.shadowBlur = 20 * dpr * lit
    }
    tctx.fill()
    tctx.shadowBlur = 0
  }

  const surface = (x: number, y: number, w: number, h: number, r: number, a = 0.96) => {
    const body = tctx.createLinearGradient(x, y, x + w * 0.4, y + h)
    body.addColorStop(0, rgba(mix(colors.paper, colors.ink, colors.dark ? 0.13 : 0.06), a))
    body.addColorStop(1, rgba(mix(colors.paper, colors.ink, colors.dark ? 0.04 : 0.02), a))
    tctx.beginPath()
    tctx.roundRect(x, y, w, h, r)
    tctx.fillStyle = body
    tctx.fill()
    tctx.lineWidth = 1
    tctx.strokeStyle = rgba(colors.ink, 0.2)
    tctx.stroke()
  }

  /** The switch the plug docks into: a slab with a column of ports; the one in line with the plug lights up on arrival. */
  const drawSwitch = (s: number, time: number) => {
    const endPos = at(lut, lut.total)
    const rot = cfg.follow * Math.atan2(endPos.ty, endPos.tx)
    const cableW = Math.max(6, (m.anchor.thickness ?? 30) * scale)
    const tipX = endPos.x + Math.cos(rot) * m.frame.w * scale * 0.43
    const tipY = endPos.y + Math.sin(rot) * m.frame.w * scale * 0.43
    const slabW = cableW * 3.6
    const slabH = Math.min(height * 0.8, cableW * 13)
    const docked = landing(s, time)
    tctx.save()
    tctx.translate(tipX + Math.cos(rot) * 3, tipY + Math.sin(rot) * 3)
    tctx.rotate(rot)
    const y0 = -slabH / 2
    surface(0, y0, slabW, slabH, 12)
    const rows = 6
    for (let i = 0; i < rows; i++) {
      const target = i === Math.floor(rows / 2)
      const cy = target ? 0 : y0 + slabH * ((i + 0.5) / rows)
      tctx.beginPath()
      tctx.roundRect(4, cy - cableW * 0.46, cableW * 1.5, cableW * 0.92, 5)
      tctx.fillStyle = rgba([5, 3, 8], 0.92)
      tctx.fill()
      tctx.strokeStyle = rgba(colors.ink, target ? 0.3 : 0.12)
      tctx.stroke()
      lightLed(cableW * 2.15, cy, 3.4, target ? docked : 0, target ? colors.accent : colors.ink, target ? 0.55 : 0.18)
    }
    tctx.restore()
    ripple(tipX, tipY, time, sw * 0.34)
  }

  /** The door reader the key is tapped on: rings frame the key, and pulse outward once it lands. */
  const drawReader = (s: number, time: number) => {
    const end = at(lut, lut.total)
    const docked = landing(s, time)
    const w = sw * 1.78
    const h = sw * 2.3
    const x = end.x - w / 2
    const y = end.y - h * 0.46
    surface(x, y, w, h, sw * 0.16)
    for (let i = 0; i < 3; i++) {
      const pulse = docked > 0 ? Math.max(0, Math.sin(time * 2.4 - i * 0.9)) : 0
      tctx.beginPath()
      tctx.arc(end.x, end.y, sw * (0.52 + i * 0.13), 0, Math.PI * 2)
      tctx.lineWidth = i === 0 ? 2 : 1.2
      tctx.strokeStyle = docked > 0 ? rgba(colors.signal, (0.22 + 0.55 * pulse * docked) * (1 - i * 0.24)) : rgba(colors.ink, 0.16 - i * 0.04)
      if (docked > 0 && i === 0) {
        tctx.shadowColor = rgba(colors.signal, 0.9)
        tctx.shadowBlur = 24 * dpr * docked
      }
      tctx.stroke()
      tctx.shadowBlur = 0
    }
    // three status lights under the rings
    for (let i = 0; i < 3; i++) lightLed(end.x + (i - 1) * sw * 0.16, end.y + sw * 1.02, 3.6, clamp(docked * 3 - i), i === 1 ? colors.accent : colors.ink, i === 1 ? 0.6 : 0.2)
    ripple(end.x, end.y, time, sw * 0.7)
  }

  /** The rack the sled slides into: rails with their holes, a few dim neighbours, and an empty slot that lights up. */
  const drawRack = (s: number, time: number) => {
    const end = at(lut, lut.total)
    const docked = landing(s, time)
    const span = sw * 0.835
    const railW = sw * 0.075
    const left = end.x - span / 2 - railW * 0.4
    const right = end.x + span / 2 + railW * 0.4 - railW
    const U = sw * 0.095
    const cy = end.y + sw * 0.03
    const top = cy - U // the sled is 2U; rows are numbered from its top edge
    const fade = (row: number) => clamp(1 - (Math.abs(row + 0.5 - 1) - 2.5) / 3.5)
    const first = -5
    const last = 6
    for (let r = first; r <= last; r++) {
      const f = fade(r)
      if (f <= 0) continue
      const y = top + r * U
      for (const x of [left, right]) {
        tctx.beginPath()
        tctx.roundRect(x, y + 1, railW, U - 2, 3)
        tctx.fillStyle = rgba(colors.ink, 0.07 * f)
        tctx.fill()
        tctx.strokeStyle = rgba(colors.ink, 0.12 * f)
        tctx.lineWidth = 1
        tctx.stroke()
        tctx.beginPath()
        tctx.roundRect(x + railW * 0.3, y + U * 0.33, railW * 0.4, U * 0.34, 2)
        tctx.fillStyle = rgba([5, 3, 8], 0.75 * f)
        tctx.fill()
      }
    }
    // dim neighbours so the empty slot reads as one of several
    const innerX = left + railW + 4
    const innerW = right - left - railW - 8
    const unit = (row: number, rows: number, bays: number) => {
      const f = fade(row + (rows - 1) / 2)
      if (f <= 0) return
      const y = top + row * U + 2
      const h = rows * U - 4
      tctx.beginPath()
      tctx.roundRect(innerX, y, innerW, h, 5)
      tctx.fillStyle = rgba(colors.ink, 0.045 * f)
      tctx.fill()
      tctx.strokeStyle = rgba(colors.ink, 0.12 * f)
      tctx.stroke()
      for (let b = 0; b < bays; b++) {
        const bx = innerX + innerW * (0.08 + (0.7 * b) / Math.max(1, bays))
        tctx.beginPath()
        tctx.roundRect(bx, y + h * 0.3, (innerW * 0.7) / Math.max(1, bays) - 6, h * 0.4, 3)
        tctx.fillStyle = rgba([5, 3, 8], 0.34 * f)
        tctx.fill()
      }
      lightLed(innerX + innerW * 0.92, y + h / 2, 2.6, 0, colors.ink, 0.35 * f)
    }
    unit(-2, 2, 6)
    unit(2, 2, 4)
    unit(4, 1, 0)
    unit(-3, 1, 0)
    // the slot itself
    const slotX = left + railW + 2
    const slotW = right - left - railW - 4
    const slotY = top + 1
    const slotH = U * 2 - 2
    tctx.beginPath()
    tctx.roundRect(slotX, slotY, slotW, slotH, 6)
    tctx.fillStyle = rgba([5, 3, 8], 0.34)
    tctx.fill()
    tctx.save()
    if (docked > 0) {
      tctx.shadowColor = rgba(colors.signal, 0.9)
      tctx.shadowBlur = 26 * dpr * docked
      tctx.lineWidth = 1.6
      tctx.strokeStyle = rgba(colors.signal, 0.35 + docked * 0.6)
    } else {
      tctx.setLineDash([7, 6])
      tctx.lineWidth = 1.2
      tctx.strokeStyle = rgba(colors.ink, 0.24)
    }
    tctx.stroke()
    tctx.restore()
    for (const x of [left + railW * 0.5, right + railW * 0.5]) lightLed(x, top + U, 2.8, docked, colors.accent, 0.5)
    ripple(end.x, cy, time, sw * 0.55)
  }

  const drawDock = (s: number, time: number) => {
    if (cfg.dock === 'switch') drawSwitch(s, time)
    else if (cfg.dock === 'reader') drawReader(s, time)
    else if (cfg.dock === 'rack') drawRack(s, time)
  }

  const ghosts = (s: number, count: number, gap: number, base: number, rot: (p: ReturnType<typeof at>) => number, op: GlobalCompositeOperation) => {
    for (let j = count; j >= 1; j--) {
      const sj = s - j * gap
      if (sj < 0) continue
      const p = at(lut, sj * lut.total)
      const f = Math.floor(frameAt(sj))
      const fade = Math.pow(1 - j / (count + 1), 1.7)
      blit(tctx, f, p.x, p.y, scale * (1 - 0.012 * j), rot(p), base * fade, op)
    }
  }

  const drawEcho = (s: number, pos: ReturnType<typeof at>) => {
    const gap = 0.011 + energy * 0.03
    // a soft ribbon of lamp light along the path just travelled
    const tail = at(lut, Math.max(0, s - gap * 10) * lut.total)
    const ribbon = tctx.createLinearGradient(tail.x, tail.y, pos.x, pos.y)
    ribbon.addColorStop(0, rgba(colors.accent, 0))
    ribbon.addColorStop(1, rgba(colors.accent, 0.1 + energy * 0.22))
    tctx.save()
    tctx.lineCap = 'round'
    tctx.lineJoin = 'round'
    const pts: Pt[] = []
    for (let k = 0; k <= 14; k++) {
      const q = at(lut, Math.max(0, s - gap * 10 * (1 - k / 14)) * lut.total)
      pts.push([q.x, q.y])
    }
    tctx.shadowColor = rgba(colors.accent, 0.7)
    tctx.shadowBlur = 36 * dpr
    stroke(tctx, pts, sw * 0.2, ribbon)
    tctx.restore()
    ghosts(s, 9, gap, 0.26 + energy * 0.4, (p) => cfg.follow * Math.atan2(p.ty, p.tx), colors.dark ? 'lighter' : 'multiply')
  }

  const drawStreak = (s: number, pos: ReturnType<typeof at>, dt: number, time: number) => {
    const dirx = -pos.tx
    const diry = -pos.ty
    const length = sw * (0.25 + energy * 0.9)
    const spread = (m.frame.h * scale) * 0.34
    tctx.save()
    tctx.lineCap = 'round'
    tctx.globalCompositeOperation = colors.dark ? 'lighter' : 'source-over'
    const backX = pos.x + dirx * sw * 0.42
    const backY = pos.y + diry * sw * 0.42
    for (let i = -2; i <= 2; i++) {
      const ox = -diry * spread * (i / 2)
      const oy = dirx * spread * (i / 2)
      const sx = backX + ox
      const sy = backY + oy
      const len = length * (1 - Math.abs(i) * 0.16) * (0.8 + 0.2 * Math.sin(time * 5 + i))
      const grad = tctx.createLinearGradient(sx, sy, sx + dirx * len, sy + diry * len)
      const c = i % 2 === 0 ? colors.signal : colors.accent
      grad.addColorStop(0, rgba(c, 0.55))
      grad.addColorStop(1, rgba(c, 0))
      tctx.strokeStyle = grad
      tctx.lineWidth = 3 - Math.abs(i) * 0.5
      tctx.beginPath()
      tctx.moveTo(sx, sy)
      tctx.lineTo(sx + dirx * len, sy + diry * len)
      tctx.stroke()
    }
    // sparks off the back edge
    if (energy > 0.12 && sparks.length < 90) {
      const n = Math.ceil(energy * 3)
      for (let i = 0; i < n; i++) {
        const k = (Math.random() - 0.5) * 2
        sparks.push({
          x: backX - diry * spread * k,
          y: backY + dirx * spread * k,
          vx: dirx * (90 + Math.random() * 240) + (Math.random() - 0.5) * 50,
          vy: diry * (90 + Math.random() * 240) + (Math.random() - 0.5) * 50,
          life: 0.5 + Math.random() * 0.7,
          age: 0,
          hue: Math.random() > 0.5 ? 0 : 1,
        })
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]!
      p.age += dt
      if (p.age >= p.life) {
        sparks.splice(i, 1)
        continue
      }
      p.x += p.vx * dt
      p.y += p.vy * dt
      const a = 1 - p.age / p.life
      tctx.fillStyle = rgba(p.hue ? colors.accent : colors.signal, a * 0.9)
      tctx.fillRect(p.x, p.y, 2.2, 2.2)
    }
    tctx.restore()
    ghosts(s, 5, 0.012 + energy * 0.02, 0.2 + energy * 0.3, () => 0, colors.dark ? 'lighter' : 'multiply')
  }

  const draw = (time: number, dt: number) => {
    tctx.clearRect(0, 0, width, height)
    fctx.clearRect(0, 0, width, height)
    const t0 = clamp((sp - 0.04) / 0.9)
    const s = lerp(t0, t0 * t0 * (3 - 2 * t0), 0.55)
    const d = s * lut.total
    const pos = at(lut, d)
    const sc = scale * (1 + 0.1 * Math.sin(Math.PI * s))
    const rot = cfg.follow * Math.atan2(pos.ty, pos.tx)
    drawDust(s)
    // a pool of light under the prop anchors it in the scene
    const pool = tctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, sw * 0.6)
    pool.addColorStop(0, rgba(cfg.trail === 'echo' ? colors.accent : colors.signal, colors.dark ? 0.2 : 0.12))
    pool.addColorStop(1, rgba(colors.signal, 0))
    tctx.fillStyle = pool
    tctx.fillRect(pos.x - sw * 0.6, pos.y - sw * 0.6, sw * 1.2, sw * 1.2)
    if (cfg.dock) drawDock(s, time)
    if (cfg.trail === 'cable') {
      drawCable(pos, sc, rot, d, time)
      if (energy > 0.06) ghosts(s, 6, 0.008 + energy * 0.022, energy * 0.5, (p) => cfg.follow * Math.atan2(p.ty, p.tx), colors.dark ? 'lighter' : 'multiply')
    }
    else if (cfg.trail === 'echo') drawEcho(s, pos)
    else drawStreak(s, pos, dt, time)

    const f = frameAt(s)
    const i0 = Math.floor(f)
    const frac = f - i0
    const i1 = m.loop ? (i0 + 1) % m.count : Math.min(m.count - 1, i0 + 1)
    blit(fctx, i0, pos.x, pos.y, sc, rot, 1)
    if (frac > 0.04) blit(fctx, i1, pos.x, pos.y, sc, rot, frac)

    // captions follow the scroll, not the path
    const marks = cfg.beatAt ?? els.beats.map((_, i) => i / els.beats.length)
    let idx = 0
    marks.forEach((mark, i) => {
      if (sp >= mark - 1e-6) idx = i
    })
    if (idx !== beat) {
      beat = idx
      els.beats.forEach((el, i) => el.classList.toggle('is-on', i === idx))
      els.meter.forEach((el, i) => el.classList.toggle('is-on', i === idx))
    }
    root.style.setProperty('--p', sp.toFixed(3))
  }

  const tick = (now: number) => {
    raf = 0
    if (!alive || !visible || !loaded) return
    const dt = clamp((now - last) / 1000, 0.001, 0.05)
    last = now
    const rect = root.getBoundingClientRect()
    const target = clamp(-rect.top / Math.max(1, rect.height - height))
    const prev = sp
    sp += (target - sp) * (1 - Math.exp(-dt * 9))
    vel += ((sp - prev) / dt - vel) * (1 - Math.exp(-dt * 8))
    energy = clamp(Math.abs(vel) * 1.8)
    draw(now / 1000, dt)
    raf = requestAnimationFrame(tick)
  }
  const kick = () => {
    if (!raf && alive && visible && loaded) {
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
  }

  const onTheme = () => {
    colors = readColors()
  }
  const resize = new ResizeObserver(() => {
    measure()
  })
  const watch = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting)
      if (visible) kick()
    },
    { rootMargin: '25% 0px' },
  )

  atlas.onload = () => {
    if (!alive) return
    loaded = true
    measure()
    const rect = root.getBoundingClientRect()
    sp = clamp(-rect.top / Math.max(1, rect.height - height))
    root.dataset.live = 'true'
    resize.observe(pin)
    watch.observe(root)
    window.addEventListener('portfolio:themechange', onTheme)
    kick()
  }
  atlas.onerror = () => {
    /* the poster stays; nothing else to do */
  }
  atlas.src = cfg.atlasUrl

  return () => {
    alive = false
    cancelAnimationFrame(raf)
    resize.disconnect()
    watch.disconnect()
    window.removeEventListener('portfolio:themechange', onTheme)
    delete root.dataset.live
    tctx.clearRect(0, 0, trail.width, trail.height)
    fctx.clearRect(0, 0, front.width, front.height)
    els.beats.forEach((el) => el.classList.remove('is-on'))
    els.meter.forEach((el) => el.classList.remove('is-on'))
  }
}

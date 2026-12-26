import { useEffect, useRef, type CSSProperties } from 'react'
import { Words } from '@/components/Words'
import { asset } from '@/lib/asset'
import { useMotionOn } from '@/lib/motion-pref'
import sprites from '@/lib/sprites.json'
import { startStage, type DockKind, type Pt, type SpriteManifest, type TrailKind } from '@/lib/sprite-engine'

export type Beat = { kicker: string; title: string; text: string }

export type StageProps = {
  id: string
  sprite: keyof typeof sprites
  trail: TrailKind
  eyebrow: string
  /** Wrap a phrase in *asterisks* to light it in the lamp colour. */
  title: string
  /** The big outlined word that drifts behind the prop. */
  word: string
  beats: Beat[]
  wide: Pt[]
  tall: Pt[]
  turns?: number
  size?: number
  sizeTall?: number
  follow?: number
  /** What the prop arrives at, drawn behind it and lit when it lands. */
  dock?: DockKind
  /** Length of the scroll track in screen heights. */
  track?: number
  beatAt?: number[]
}

/** A chapter break: a 3D prop in front, travelling along a path as you scroll, with its trail behind it.
 *  The markup is complete without script (the still poster and all the captions), and motion-off visitors
 *  get exactly that. */
export function ScrollSprite({ id, sprite, trail, eyebrow, title, word, beats, wide, tall, turns = 2, size = 0.3, sizeTall = 0.7, follow = 1, dock, track = 320, beatAt }: StageProps) {
  const manifest = sprites[sprite] as SpriteManifest
  const root = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const trailCanvas = useRef<HTMLCanvasElement>(null)
  const frontCanvas = useRef<HTMLCanvasElement>(null)
  const on = useMotionOn()

  useEffect(() => {
    const rootEl = root.current
    const pinEl = pin.current
    const trailEl = trailCanvas.current
    const frontEl = frontCanvas.current
    if (!on || !rootEl || !pinEl || !trailEl || !frontEl) return
    let stop: (() => void) | undefined
    // Load the atlas only when the stage is within a screen and a half.
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        near.disconnect()
        stop = startStage(
          {
            root: rootEl,
            pin: pinEl,
            trail: trailEl,
            front: frontEl,
            beats: [...rootEl.querySelectorAll<HTMLElement>('.stage-beat')],
            meter: [...rootEl.querySelectorAll<HTMLElement>('.stage-meter i')],
          },
          { manifest, atlasUrl: asset(manifest.atlas), trail, wide, tall, turns, size, sizeTall, follow, ...(dock ? { dock } : {}), ...(beatAt ? { beatAt } : {}) },
        )
      },
      { rootMargin: '150% 0px' },
    )
    near.observe(rootEl)
    return () => {
      near.disconnect()
      stop?.()
    }
  }, [on, manifest, trail, wide, tall, turns, size, sizeTall, follow, dock, beatAt])

  const ratio = manifest.poster_size.w / manifest.poster_size.h
  return (
    <section ref={root} id={id} className="stage" data-sprite={sprite} style={{ '--track': `${track}vh` } as CSSProperties} aria-labelledby={`${id}-title`}>
      <div ref={pin} className="stage-pin">
        <div className="stage-sky" aria-hidden="true" />
        <p className="stage-word" aria-hidden="true">
          {word}
        </p>
        <canvas ref={trailCanvas} className="stage-trail" aria-hidden="true" />
        <img
          className="stage-poster"
          src={asset(manifest.poster)}
          width={manifest.poster_size.w}
          height={manifest.poster_size.h}
          style={{ aspectRatio: String(ratio) }}
          alt=""
          loading="lazy"
          decoding="async"
        />
        <div className="stage-copy">
          <div className="container-x stage-grid">
            <div>
              <p className="eyebrow eyebrow--dot">{eyebrow}</p>
              <Words as="h2" id={`${id}-title`} text={title} className="h-section mt-5 max-w-[14ch]" />
            </div>
            <div>
              <ol className="stage-beats">
                {beats.map((beat, index) => (
                  <li key={beat.title} className={`stage-beat${index === 0 ? ' is-on' : ''}`}>
                    <p className="eyebrow before:hidden">{beat.kicker}</p>
                    <h3>{beat.title}</h3>
                    <p>{beat.text}</p>
                  </li>
                ))}
              </ol>
              <div className="stage-meter" aria-hidden="true">
                {beats.map((beat, index) => (
                  <i key={beat.title} className={index === 0 ? 'is-on' : ''} />
                ))}
              </div>
            </div>
          </div>
        </div>
        <canvas ref={frontCanvas} className="stage-sprite" aria-hidden="true" />
      </div>
    </section>
  )
}

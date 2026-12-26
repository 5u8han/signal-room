import { useEffect } from 'react'
import { Reveal } from '@/components/Reveal'
import { Words } from '@/components/Words'
import deck from '@/radio/deck.html?raw'
import '@/radio/radio.css'

/** After Hours Radio: one original synth loop in a classic Webamp player, with a plain audio
 *  fallback. The player markup is the engine's own DOM (src/radio/deck.html); React renders it
 *  once and the engine (src/radio/engine.js, unchanged logic) takes over. */
export function Radio() {
  useEffect(() => {
    void import('@/radio/engine.js')
  }, [])

  return (
    <section className="section" aria-labelledby="radio-title">
      <div className="container-x grid items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
        <div>
          <p className="eyebrow eyebrow--dot">Homelab radio / 001</p>
          <Words as="h1" id="radio-title" text="After Hours *Radio.*" className="h-page mt-3" />
          <Reveal delay={0.1}>
            <p className="lede mt-4 max-w-[36ch]">A little synth for the late shift. Keep this tab open to listen while you explore the homelab.</p>
            <div className="mt-5 grid max-w-[28rem] grid-cols-[auto_1fr_auto] items-center gap-4 border-y border-line py-3.5">
              <span className="mono text-xs text-muted" aria-hidden="true">
                01
              </span>
              <div>
                <strong className="block text-[0.95rem] font-semibold">Late Shift</strong>
                <small className="block text-xs text-muted">5u8han Radio · Original synth loop</small>
              </div>
              <time className="mono text-xs text-muted" dateTime="PT48S">
                0:48
              </time>
            </div>
            <label className="mt-4 flex w-fit cursor-pointer items-start gap-3 text-sm">
              <input id="radio-autoplay" type="checkbox" className="mt-1 size-4 accent-[var(--theme-accent)]" />
              <span>
                Play when I open Radio
                <small className="mt-0.5 block text-xs text-muted">Starts automatically when your browser allows it.</small>
              </span>
            </label>
          </Reveal>
        </div>

        <Reveal delay={0.15} y={40}>
          <div dangerouslySetInnerHTML={{ __html: deck }} suppressHydrationWarning />
          <p className="mono mt-3 text-[0.7rem] tracking-wide text-muted">
            Player: <a className="link-line" href="https://github.com/captbaritone/webamp" target="_blank" rel="noreferrer noopener">Webamp by Jordan Eldredge and contributors</a>
          </p>
        </Reveal>
      </div>
    </section>
  )
}

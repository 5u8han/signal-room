import type { MouseEvent } from 'react'
import { Em } from '@/components/Em'
import { ArrowRight } from '@/components/icons'
import { asset } from '@/lib/asset'
import { site } from '@/lib/content'
import { stories, storyHref } from '@/lib/stories'

const { lab } = site.home

/** On this page the lab is already running at the top, so a chip scrolls up and starts the story there.
 *  Anywhere else (the lab not ready yet, a new tab, a modified click) it is an ordinary link to index.html?story=<id>. */
function play(id: string) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (!document.querySelector('.homelab[data-ready="true"]')) return
    event.preventDefault()
    const calm = document.documentElement.dataset.motion === 'off'
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' })
    window.setTimeout(() => window.dispatchEvent(new CustomEvent('portfolio:story', { detail: id })), calm ? 0 : 520)
  }
}

/** A small, theme-aware window onto the lab, with the ten repair stories as buttons. It replaces the old full-screen dark plate. */
export function Lab({ className = '' }: { className?: string }) {
  return (
    <section aria-labelledby="lab-title" className={`card lab ${className}`}>
      <figure className="lab-shot">
        <img src={asset('homelab/room-front.webp')} alt="" width={1672} height={941} loading="lazy" decoding="async" />
      </figure>
      <div className="lab-body">
        <p className="eyebrow eyebrow--dot">{lab.eyebrow}</p>
        <h2 id="lab-title" className="h-card mt-2">
          <Em text={lab.title} />
        </h2>
        <p className="copy mt-2">{lab.text}</p>
        <ul className="lab-chips mt-3" aria-label="Repair stories">
          {stories.map((story) => (
            <li key={story.id}>
              <a className="chip" href={storyHref(story.id)} onClick={play(story.id)}>
                {story.title}
              </a>
            </li>
          ))}
        </ul>
        <a href={lab.link[1]} className="mono group mt-3 inline-flex items-center gap-1.5 text-[0.72rem] uppercase tracking-[0.12em] text-muted transition-colors hover:text-accent">
          {lab.link[0]}
          <ArrowRight width={14} height={14} className="transition-transform duration-300 group-hover:translate-x-0.5" />
        </a>
      </div>
    </section>
  )
}

import * as m from 'motion/react-m'
import { ArrowUpRight } from '@/components/icons'
import { item, Stagger } from '@/components/Reveal'
import { follow } from '@/components/Spot'
import { Words } from '@/components/Words'
import { site } from '@/lib/content'
import { stories, storyHref } from '@/lib/stories'

const { lab } = site.skills

const kinds: Record<string, string> = {
  psu: 'Power supply',
  drive: 'Storage',
  network: 'Network',
  fan: 'Cooling',
  power: 'Power',
  memory: 'Memory',
  capacity: 'Capacity',
  service: 'Service',
  spill: 'Workstation',
}

export function Stories() {
  return (
    <section id="stories" className="section pt-4" aria-labelledby="stories-title">
      <div className="container-x">
        <p className="eyebrow eyebrow--dot">04 · In the room</p>
        <Words as="h2" id="stories-title" text={lab.storiesTitle.replace(/(\S+)$/, '*$1*')} className="h-block mt-3" />
        <p className="lede mt-3 max-w-[46ch]">{lab.storiesIntro}</p>

        <Stagger as="ul" className="mt-5 grid gap-3 md:grid-cols-2" gap={0.05}>
          {stories.map((story, index) => (
            <m.li key={story.id} variants={item}>
              <a href={storyHref(story.id)} className="card spot group block h-full p-5 md:p-6" onPointerMove={follow}>
                <div className="flex items-center justify-between gap-4">
                  <p className="mono text-xs text-muted">{String(index + 1).padStart(2, '0')}</p>
                  <p className="flex items-center gap-2 text-xs text-fg2">
                    <span aria-hidden="true" className={`size-1.5 rounded-full ${story.severity === 'critical' ? 'bg-pink' : 'bg-accent'}`} />
                    {kinds[story.kind] ?? story.kind} · {story.severity}
                  </p>
                </div>
                <h3 className="h-card mt-4">{story.title}</h3>
                <p className="prose-lite mt-3 text-[0.95rem]">{story.summary}</p>
                <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-accent">
                  Play it in the room
                  <ArrowUpRight width={16} height={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </p>
              </a>
            </m.li>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

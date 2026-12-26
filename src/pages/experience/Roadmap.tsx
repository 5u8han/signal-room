import * as m from 'motion/react-m'
import { Reveal } from '@/components/Reveal'
import { Spot } from '@/components/Spot'
import { Words } from '@/components/Words'
import { site } from '@/lib/content'

const { roadmap } = site.experience
type Lane = (typeof roadmap.lanes)[number]

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
// "…merge into hybrid and cloud architecture (Azure, …) and then into a systems administrator role across macOS, …"
const hit = /merge into (.+?) \((.+?)\) and then into an? (.+?) role across (.+?)\.?$/.exec(roadmap.merge)
const merge = hit ? { hybrid: cap(hit[1]), tools: hit[2], role: cap(hit[3]), across: `across ${hit[4]}` } : null
const ease = [0.16, 1, 0.3, 1] as const

function LaneCard({ lane, index }: { lane: Lane; index: number }) {
  const nodes = [...lane.done.map(([title, sub]) => ({ title, sub, next: false })), { title: lane.next[0], sub: lane.next[1], next: true }]
  const base = index * 0.15
  return (
    <Spot as="li" className="p-5 md:p-6">
      <h3 className="flex items-baseline justify-between gap-4">
        <span className="font-serif text-[clamp(2rem,1.5rem+1.4vw,2.7rem)] tracking-[-0.02em]">{lane.name}</span>
        <span className="eyebrow before:hidden">{`0${index + 1}`}</span>
      </h3>
      <ol className="relative mt-4">
        <m.span
          aria-hidden="true"
          className="absolute bottom-3 left-[0.4375rem] top-2 w-px origin-top bg-accent/45"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 1.5, ease, delay: base }}
        />
        {nodes.map((node, i) => (
          <m.li
            key={node.title}
            className="relative pb-4 pl-9 last:pb-0"
            initial={{ opacity: 0, x: -14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 0.75, ease, delay: base + i * 0.16 }}
          >
            <span
              aria-hidden="true"
              className={`absolute left-0 top-[0.42rem] size-3.5 rounded-full ${node.next ? 'border-2 border-dashed border-accent bg-paper' : 'bg-accent'}`}
              style={{ boxShadow: '0 0 0 4px var(--theme-paper)' }}
            />
            {node.next && <p className="eyebrow mb-1 text-accent before:hidden">Next</p>}
            <p className="font-medium leading-snug tracking-tight">{node.title}</p>
            <p className="mt-0.5 text-sm text-muted">{node.sub}</p>
          </m.li>
        ))}
      </ol>
    </Spot>
  )
}

export function Roadmap() {
  return (
    <section id="roadmap" className="section" aria-labelledby="roadmap-title">
      <div className="container-x">
        <p className="eyebrow eyebrow--dot">02 · Roadmap</p>
        <Words as="h2" id="roadmap-title" text={roadmap.title.replace(/(\S+)$/, '*$1*')} className="h-block mt-3" />
        <Reveal className="mt-4">
          <p className="lede max-w-[52ch]">{roadmap.intro}</p>
        </Reveal>

        <ul className="mt-6 grid gap-4 lg:grid-cols-3">
          {roadmap.lanes.map((lane, index) => (
            <LaneCard key={lane.name} lane={lane} index={index} />
          ))}
        </ul>

        {/* The three lanes flow together. */}
        <svg className="hidden h-28 w-full lg:block" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
          {['M16 0 C16 62 50 38 50 100', 'M50 0 V100', 'M84 0 C84 62 50 38 50 100'].map((d, i) => (
            <m.path
              key={d}
              d={d}
              className="stroke-accent"
              strokeWidth="1.6"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true, margin: '0px 0px -5% 0px' }}
              transition={{ duration: 1.5, ease: [0.65, 0, 0.35, 1], delay: 0.3 + i * 0.12 }}
            />
          ))}
        </svg>
        <m.div
          aria-hidden="true"
          className="mx-auto h-14 w-px origin-top bg-accent/60 lg:hidden"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease }}
        />

        {merge ? (
          <div className="relative mx-auto max-w-[34rem] pt-2 text-center">
            <Reveal>
              <span aria-hidden="true" className="mx-auto mb-4 block size-4 rounded-full bg-accent" style={{ boxShadow: '0 0 0 6px var(--glow)' }} />
              <h3 className="font-serif text-[clamp(1.9rem,1.4rem+1.3vw,2.6rem)] tracking-[-0.02em]">{merge.hybrid}</h3>
              <p className="mt-2 text-muted">{merge.tools}</p>
            </Reveal>
            <m.div
              aria-hidden="true"
              className="mx-auto my-5 h-10 w-px origin-top bg-gradient-to-b from-accent to-transparent"
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease, delay: 0.4 }}
            />
            <div className="relative">
              <m.div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[34rem] max-w-[120vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)]"
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.8, ease, delay: 0.6 }}
              />
              <Reveal delay={0.5}>
                <p className="eyebrow mb-3 before:hidden">Where it leads</p>
                <h3 className="font-serif text-[clamp(3rem,1.6rem+4.4vw,5.6rem)] leading-[0.92] tracking-[-0.03em]">
                  <span className="serif text-accent">{merge.role}</span>
                </h3>
                <p className="mt-3 text-fg2">{merge.across}</p>
              </Reveal>
            </div>
          </div>
        ) : (
          <p className="prose-lite mx-auto mt-6 text-center">{roadmap.merge}</p>
        )}
      </div>
    </section>
  )
}

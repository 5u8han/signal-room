import * as m from 'motion/react-m'
import { item, Stagger } from '@/components/Reveal'
import { follow } from '@/components/Spot'
import { Words } from '@/components/Words'
import { site } from '@/lib/content'

const { lab } = site.skills

// Two of the six sentences open with a label ("Networking: ..."); for the others a short label
// is taken from the sentence itself.
const fallback: Record<number, string> = { 2: 'Web apps and Git', 4: 'Cisco switching', 5: 'Procurement' }
const span: Record<number, string> = { 0: 'lg:col-span-2', 5: 'md:col-span-2 lg:col-span-3' }

function split(text: string, index: number) {
  const colon = text.indexOf(': ')
  if (colon > 0 && colon < 48) return { title: text.slice(0, colon), body: text.slice(colon + 2) }
  return { title: fallback[index] ?? 'Hands-on', body: text }
}

export function Projects() {
  return (
    <section className="section pt-4" aria-labelledby="projects-title">
      <div className="container-x">
        <p className="eyebrow eyebrow--dot">03 · Hands-on</p>
        <Words as="h2" id="projects-title" text={lab.projectsTitle.replace(/(\S+)$/, '*$1*')} className="h-block mt-3" />
        <p className="lede mt-3 max-w-[46ch]">{lab.projectsIntro}</p>

        <Stagger as="ul" className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {lab.projects.map((text, index) => {
            const { title, body } = split(text, index)
            return (
              <m.li key={text} variants={item} className={span[index] ?? ''}>
                <article className="card spot h-full p-5 md:p-6" onPointerMove={follow}>
                  <p className="mono text-xs text-muted">{String(index + 1).padStart(2, '0')}</p>
                  <h3 className="h-card mt-5">{title}</h3>
                  <p className="prose-lite mt-3 !max-w-none text-[0.98rem]">{body}</p>
                </article>
              </m.li>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}

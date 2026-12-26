import { Reveal } from '@/components/Reveal'
import { Words } from '@/components/Words'
import { site } from '@/lib/content'

const { experience } = site
const jumps = [
  ['Where I’ve been', '#roles'],
  ['The road ahead', '#roadmap'],
  ['Education and credentials', '#credentials'],
]

export function ExperienceHero() {
  return (
    <section className="section pb-2" aria-labelledby="experience-title">
      <div className="container-x grid items-start gap-x-10 gap-y-3 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="eyebrow eyebrow--dot">{experience.eyebrow}</p>
          <Words as="h1" id="experience-title" text={experience.title.replace(/(\S+)$/, '*$1*')} className="h-page mt-3 max-w-[15ch]" />
        </div>
        <Reveal className="grid content-start gap-3 lg:pt-5">
          <p className="lede text-[1.05rem]">{experience.lead}</p>
          <ul className="flex flex-wrap gap-2" aria-label="Jump to a section">
            {jumps.map(([label, href]) => (
              <li key={href}>
                <a className="btn min-h-9 px-3.5 text-sm" href={href}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

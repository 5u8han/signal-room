import { Reveal } from '@/components/Reveal'
import { Words } from '@/components/Words'
import { site } from '@/lib/content'

const { skills } = site
const jumps = [
  ['Skillboard', '#skills'],
  ['The home lab', '#lab'],
  ['Repair stories', '#stories'],
]

export function SkillsHero() {
  return (
    <section className="section pb-2" aria-labelledby="skills-title">
      <div className="container-x grid items-start gap-x-10 gap-y-3 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="eyebrow eyebrow--dot">{skills.eyebrow}</p>
          <Words as="h1" id="skills-title" text={skills.title.replace(/(\S+)$/, '*$1*')} className="h-page mt-3 max-w-[16ch]" />
        </div>
        <Reveal className="grid content-start gap-3 lg:pt-5">
          <p className="lede text-[1.05rem]">{skills.lead}</p>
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

import { ArrowUpRight } from '@/components/icons'
import { site } from '@/lib/content'

const { experience, skills } = site

const skillCount = skills.groups.reduce((sum, group) => sum + group.items.length, 0)
const since = Math.min(...experience.roles.flatMap((role) => [...role.period.matchAll(/\b(20\d{2})\b/g)].map((hit) => Number(hit[1]))))
const certs = experience.credentials.certs.filter((cert) => !/in progress/i.test(cert)).map((cert) => cert.replace(/^CompTIA\s+/, ''))

type Fact = { label: string; value: string; note?: string; href?: string }

// Everything a visitor needs to place me in one line. Counts come from the content file, so they cannot drift.
const facts: Fact[] = [
  { label: 'In support', value: '7+ years' },
  { label: 'Roles', value: String(experience.roles.length), note: `since ${since}`, href: 'experience.html' },
  { label: 'Skills', value: String(skillCount), note: `in ${skills.groups.length} areas`, href: 'skills.html' },
  { label: 'Platforms', value: 'macOS · Windows · Linux' },
  { label: 'CompTIA', value: certs.join(' · ') },
  { label: 'Based in', value: experience.roles[0].location },
]

/** The page's rating plate: six facts in one ruled strip, where the old page had four giant numbers. */
export function Facts() {
  return (
    <section aria-label="At a glance">
      <dl className="facts">
        {facts.map((fact) => (
          <div key={fact.label} className="fact" data-linked={fact.href ? '' : undefined}>
            <dt>{fact.label}</dt>
            <dd>
              {fact.href ? (
                <a href={fact.href} className="fact-link">
                  {fact.value}
                  {fact.note && <span className="fact-note">{fact.note}</span>}
                  <ArrowUpRight width={12} height={12} className="fact-arrow" />
                </a>
              ) : (
                <>
                  {fact.value}
                  {fact.note && <span className="fact-note">{fact.note}</span>}
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

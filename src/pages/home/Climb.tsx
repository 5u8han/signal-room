import * as m from 'motion/react-m'
import type { CSSProperties } from 'react'
import { Em } from '@/components/Em'
import { item, Stagger } from '@/components/Reveal'
import { site } from '@/lib/content'

const { climb } = site.home

/** "Azure AD (Microsoft Entra ID)" reads as "Azure AD" in a one-line list. */
const short = (skill: string) => skill.replace(/\s*\(.*\)$/, '')

/** The path from the helpdesk to the data center, drawn as a rack: one unit per layer, and an empty slot for what comes next. */
export function Climb({ className = '' }: { className?: string }) {
  return (
    <section aria-labelledby="climb-title" className={className}>
      <p className="eyebrow eyebrow--dot">{climb.eyebrow}</p>
      <h2 id="climb-title" className="h-card mt-3">
        <Em text={climb.title} />
      </h2>
      <p className="copy mt-2">{climb.lead}</p>

      <Stagger as="ol" gap={0.09} className="rack mt-4">
        {climb.steps.map((step, index) => (
          <m.li key={step.name} variants={item} className="rack-unit">
            <span className="rack-u" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="rack-body">
              <h3 className="rack-name">{step.name}</h3>
              <div>
                <p className="rack-line">{step.line}</p>
                <p className="rack-skills">{step.skills.map(short).join(' · ')}</p>
              </div>
            </div>
            <i className="rack-led" aria-hidden="true" style={{ '--i': index } as CSSProperties} />
          </m.li>
        ))}
        <m.li variants={item} className="rack-unit rack-unit--open">
          <span className="rack-u" aria-hidden="true">
            {String(climb.steps.length + 1).padStart(2, '0')}
          </span>
          <div className="rack-body">
            <h3 className="rack-name">{climb.next.name}</h3>
            <p className="rack-line">
              {climb.next.line}{' '}
              <a href={climb.next.href} className="link-line whitespace-nowrap text-ink">
                {climb.next.label} →
              </a>
            </p>
          </div>
          <i className="rack-led rack-led--next" aria-hidden="true" />
        </m.li>
      </Stagger>
    </section>
  )
}

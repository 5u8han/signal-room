import { useScroll, useSpring } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef, useState } from 'react'
import { Words } from '@/components/Words'
import { site } from '@/lib/content'
import { RoleCard } from './RoleCard'

const { experience } = site
const roles = experience.roles

export function Timeline() {
  const list = useRef<HTMLOListElement>(null)
  const [open, setOpen] = useState<Set<string>>(() => new Set([roles[0].id]))
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 0.62', 'end 0.62'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 })
  const all = open.size === roles.length

  const toggle = (id: string) =>
    setOpen((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })

  return (
    <section id="roles" className="section pt-2" aria-labelledby="roles-title">
      <div className="container-x">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow eyebrow--dot">01 · Roles</p>
            <Words as="h2" id="roles-title" text={experience.rolesTitle.replace(/(\S+)$/, '*$1*')} className="h-block mt-3" />
          </div>
          <button
            type="button"
            data-no-print=""
            className="btn"
            aria-pressed={all}
            onClick={() => setOpen(all ? new Set() : new Set(roles.map((role) => role.id)))}
          >
            {all ? 'Collapse all' : 'Expand all'}
          </button>
        </div>

        <ol ref={list} className="relative">
          <div aria-hidden="true" className="absolute bottom-0 left-[0.4375rem] top-3 w-px bg-line md:left-[10.75rem]">
            <m.div className="absolute inset-0 origin-top bg-gradient-to-b from-accent via-accent to-accent/30" style={{ scaleY }} />
          </div>

          {roles.map((role, index) => (
            <li key={role.id} id={role.id} data-hue={index % 4} className="relative grid gap-3 pb-5 pl-9 md:grid-cols-[9rem_1fr] md:gap-x-[3.5rem] md:pl-0">
              <span aria-hidden="true" className="rail-dot absolute left-0 top-[0.65rem] size-3.5 rounded-full bg-rule md:left-[10.3125rem]">
                <m.span
                  className="absolute inset-0 rounded-full bg-[var(--hue)]"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ margin: '0px 0px -55% 0px', once: true }}
                  transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                />
              </span>
              <div className="hidden text-right md:sticky md:top-28 md:block md:self-start">
                <p className="mono whitespace-pre-line text-[0.8rem] leading-relaxed tracking-wide text-fg2">{role.period.replace(' – ', ' –\n')}</p>
                <p className="mt-1.5 text-xs text-muted">{role.location}</p>
              </div>
              <RoleCard role={role} index={index} open={open.has(role.id)} onToggle={() => toggle(role.id)} />
            </li>
          ))}
        </ol>
        <p className="mono mt-2 max-w-[60ch] text-xs leading-relaxed text-muted">{experience.note}</p>
      </div>
    </section>
  )
}

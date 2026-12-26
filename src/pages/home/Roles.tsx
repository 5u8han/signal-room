import * as m from 'motion/react-m'
import { ArrowRight } from '@/components/icons'
import { item, Stagger } from '@/components/Reveal'
import { site } from '@/lib/content'

const { roles } = site.experience

/** Every role on one screen: employer and title on the left, dates and contract type on the right. The full story is on the Experience page. */
export function Roles({ className = '' }: { className?: string }) {
  return (
    <section aria-labelledby="roles-title" className={`roles-block ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <p className="eyebrow eyebrow--dot">Experience</p>
          <h2 id="roles-title" className="h-card mt-3">
            Where I’ve <span className="serif">worked</span>
          </h2>
        </div>
        <a href="experience.html" className="mono group inline-flex items-center gap-1.5 text-[0.72rem] uppercase tracking-[0.12em] text-muted transition-colors hover:text-accent">
          Full history
          <ArrowRight width={14} height={14} className="transition-transform duration-300 group-hover:translate-x-0.5" />
        </a>
      </div>

      <Stagger as="ol" gap={0.05} className="roles mt-4">
        {roles.map((role) => (
          <m.li key={role.id} variants={item} className="role" data-current={/present/i.test(role.period) ? '' : undefined}>
            <p className="role-who">
              <span className="role-employer">{role.employer}</span>
              <span className="role-title">{role.title}</span>
            </p>
            <p className="role-when">
              <span>{role.period}</span>
              {role.label && <span className="role-tag">{role.label}</span>}
            </p>
          </m.li>
        ))}
      </Stagger>
    </section>
  )
}

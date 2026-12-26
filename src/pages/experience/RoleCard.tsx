import * as m from 'motion/react-m'
import { useId } from 'react'
import { Chevron } from '@/components/icons'
import { Marquee } from '@/components/Marquee'
import { Spot } from '@/components/Spot'
import { site } from '@/lib/content'
import roleArt from '@/lib/role-art.json'

export type Role = (typeof site.experience.roles)[number]
const toolsByRole = roleArt as Record<string, { tools: string[] }>

type Props = { role: Role; index: number; open: boolean; onToggle: () => void }

/** One role. Its hue (set on the card as data-hue) is one of the four colours of the system, so the
 *  eight cards read as one family instead of eight posters. */
export function RoleCard({ role, index, open, onToggle }: Props) {
  const panel = useId()
  const tools = toolsByRole[role.id]?.tools ?? []
  const half = Math.ceil(tools.length / 2)

  return (
    <Spot as="article" aria-labelledby={`${panel}-title`} data-hue={index % 4}>
      <header className="role-banner">
        {tools.length > 0 && (
          <div className="role-drift" aria-hidden="true">
            <Marquee items={tools.slice(0, half)} seconds={46} />
            <Marquee items={tools.slice(half)} seconds={62} reverse />
          </div>
        )}
        <div className="relative z-10 flex min-h-[8rem] flex-col justify-end gap-2 p-5 md:min-h-[9.5rem] md:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="mono text-[0.78rem] tracking-wide text-[var(--hue)] md:hidden">{role.period}</span>
            {role.label && (
              <span className="rounded-full border border-[color-mix(in_oklab,var(--hue)_55%,transparent)] px-3 py-0.5 text-xs font-medium text-[var(--hue)]">{role.label}</span>
            )}
          </div>
          <h3 id={`${panel}-title`} className="max-w-[24ch] font-serif text-[clamp(1.7rem,1.2rem+1.7vw,2.5rem)] leading-[1] tracking-[-0.02em] md:max-w-[min(24ch,56%)]">
            {role.title}
          </h3>
          <p className="text-[1.02rem] text-fg2">
            {role.employer}
            <span className="text-muted"> · {role.location}</span>
          </p>
        </div>
        {tools.length > 0 && <p className="sr-only">Tools in this role: {tools.join(', ')}.</p>}
      </header>

      <div className="p-5 md:p-6">
        <p className="prose-lite">{role.blurb}</p>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panel}
          onClick={onToggle}
          className="group mt-4 inline-flex items-center gap-2.5 rounded-full border border-line-strong px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
        >
          {open ? 'Hide the details' : 'See the details'}
          <span className="mono text-xs text-muted">{role.points.length}</span>
          <Chevron width={16} height={16} className={`transition-transform duration-500 ease-out-expo ${open ? 'rotate-180' : ''}`} />
        </button>

        <m.div
          id={panel}
          data-collapsible=""
          className="overflow-hidden"
          initial={false}
          animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
          transition={{ height: { type: 'spring', stiffness: 220, damping: 32 }, opacity: { duration: 0.35 } }}
          inert={!open}
        >
          <ul className="mt-4 grid gap-2.5">
            {role.points.map((point) => (
              <li key={point} className="flex gap-3.5">
                <span className="mt-[0.62em] size-1.5 shrink-0 rounded-full bg-[var(--hue)]" />
                <span className="leading-relaxed text-fg2">{point}</span>
              </li>
            ))}
          </ul>
          {tools.length > 0 && (
            <div className="mt-5 border-t border-line pt-4">
              <p className="eyebrow">Tools in this role</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {tools.map((tool) => (
                  <li key={tool} className="chip">
                    {tool}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </m.div>
      </div>
    </Spot>
  )
}

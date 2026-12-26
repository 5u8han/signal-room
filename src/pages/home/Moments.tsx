import { site } from '@/lib/content'

const { moments } = site.home

const groups = [
  { ...moments.happy, tone: 'text-accent' },
  { ...moments.learning, tone: 'text-signal' },
]

/** Two short lists side by side in one panel: what makes the work feel good, and what it keeps teaching me. */
export function Moments() {
  return (
    <section aria-labelledby="moments-title">
      <h2 id="moments-title" className="sr-only">
        {moments.title}
      </h2>
      <div className="moments card">
        {groups.map((group) => (
          <div key={group.title}>
            <h3 className={`mono text-[0.7rem] font-medium uppercase tracking-[0.16em] ${group.tone}`}>{group.title}</h3>
            <ul className="mt-2">
              {group.items.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

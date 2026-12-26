import { AnimatePresence, LayoutGroup } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Close, Search } from '@/components/icons'
import { Reveal } from '@/components/Reveal'
import { follow } from '@/components/Spot'
import { Words } from '@/components/Words'
import { site } from '@/lib/content'

const { skills } = site
const groups = skills.groups
const total = groups.reduce((sum, group) => sum + group.items.length, 0)

// Short names for the filter chips; the full group name still heads each card.
const short: Record<string, string> = {
  'Operating systems and devices': 'Devices',
  'Endpoint management and deployment': 'Endpoints',
  'Identity and access': 'Identity',
  'Microsoft 365, Google and collaboration': 'Collaboration',
  'Service management and documentation': 'Service management',
  'Virtualization, cloud and hybrid': 'Virtualization and cloud',
  'Networking, voice and video': 'Networking',
  'Servers, security and compliance': 'Servers and security',
  'Scripting, development and web': 'Scripting and web',
  'Support, leadership and industries': 'Support and leadership',
}
const dots = ['bg-accent', 'bg-pink', 'bg-blue']
const escapeRe = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>
  const parts = text.split(new RegExp(`(${terms.map(escapeRe).join('|')})`, 'ig'))
  return (
    <>
      {parts.map((part, index) =>
        index % 2 ? (
          <mark key={index} className="rounded-[0.2rem] bg-accent/25 px-px text-ink">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  )
}

export function Skillboard() {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)

  // ?q=okta in the address opens the board already filtered.
  useEffect(() => {
    const preset = new URLSearchParams(window.location.search).get('q')
    if (preset) setQuery(preset)
  }, [])
  useEffect(() => {
    const url = new URL(window.location.href)
    if (query) url.searchParams.set('q', query)
    else url.searchParams.delete('q')
    window.history.replaceState(null, '', url)
  }, [query])

  // "/" jumps to the filter, like most search-heavy sites.
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (event.key !== '/' || event.metaKey || event.ctrlKey || target?.closest('input, textarea, [contenteditable]')) return
      event.preventDefault()
      input.current?.focus()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  const terms = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query])
  const matching = useMemo(
    () => groups.map((g) => ({ ...g, items: g.items.filter((item) => terms.every((t) => `${item} ${g.name}`.toLowerCase().includes(t))) })),
    [terms],
  )
  const shown = matching.filter((g) => g.items.length && (!group || g.name === group))
  const count = shown.reduce((sum, g) => sum + g.items.length, 0)
  const filtering = terms.length > 0 || group !== null

  const chips: { name: string | null; label: string; count: number }[] = [
    { name: null, label: 'All', count: matching.reduce((sum, g) => sum + g.items.length, 0) },
    ...matching.map((g) => ({ name: g.name, label: short[g.name] ?? g.name, count: g.items.length })),
  ]

  return (
    <section id="skills" className="section pt-2" aria-labelledby="skillboard-title">
      <div className="container-x">
        <p className="eyebrow eyebrow--dot">01 · {skills.skillboardTitle}</p>
        <Words as="h2" id="skillboard-title" text="Everything I *work with*" className="h-block mt-3" />

        <Reveal className="mt-5">
          <div className="card p-2">
            <label htmlFor="skill-search" className="sr-only">
              {skills.searchLabel}
            </label>
            <div className="flex items-center gap-3 px-3">
              <Search className="shrink-0 text-muted" />
              <input
                id="skill-search"
                ref={input}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setQuery('')
                }}
                placeholder={skills.searchHint}
                autoComplete="off"
                spellCheck={false}
                className="h-14 w-full bg-transparent text-[1.1rem] text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button type="button" className="icon-btn" aria-label="Clear the filter" onClick={() => setQuery('')}>
                  <Close />
                </button>
              )}
              <span className="kbd hidden md:inline-block" aria-hidden="true">
                /
              </span>
            </div>
          </div>

          <LayoutGroup id="skill-chips">
            <div role="group" aria-label="Filter by group" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
              {chips.map((chip) => {
                const active = group === chip.name
                return (
                  <button
                    key={chip.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGroup(active ? null : chip.name)}
                    disabled={chip.count === 0 && !active}
                    className="relative isolate shrink-0 rounded-full border border-line px-3.5 py-1.5 text-sm text-fg2 transition-colors hover:text-ink disabled:opacity-35 aria-pressed:border-transparent aria-pressed:text-on-accent"
                  >
                    {active && <m.span layoutId="skill-chip" className="absolute inset-0 -z-10 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                    {chip.label}
                    <span className="mono ml-2 text-[0.7rem] opacity-70">{chip.count}</span>
                  </button>
                )
              })}
            </div>
          </LayoutGroup>

          <p role="status" aria-live="polite" className="mono mt-3 text-xs text-muted">
            {filtering ? `${count} of ${total} skills shown` : `${total} skills in ${groups.length} groups · ${skills.searchHint}`}
          </p>
        </Reveal>

        {/* Balanced columns, so a short group never leaves a hole beside a tall one. */}
        <div className="relative mt-5 md:columns-2 md:gap-3">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((g) => {
              const slot = groups.findIndex((candidate) => candidate.name === g.name)
              return (
                <m.section
                  key={g.name}
                  layout
                  aria-label={g.name}
                  className="card spot mb-3 break-inside-avoid p-5 md:p-6"
                  onPointerMove={follow}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="flex items-center gap-3 text-[1.1rem] font-medium tracking-tight">
                      <span aria-hidden="true" className={`size-2 rounded-full ${dots[slot % dots.length]}`} />
                      {g.name}
                    </h3>
                    <span className="mono text-xs text-muted">{g.items.length}</span>
                  </div>
                  <ul className="relative mt-4 flex flex-wrap gap-2">
                    <AnimatePresence initial={false} mode="popLayout">
                      {g.items.map((item) => (
                        <m.li
                          key={item}
                          layout="position"
                          className="chip"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.25 }}
                        >
                          <span>
                            <Highlight text={item} terms={terms} />
                          </span>
                        </m.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </m.section>
              )
            })}
          </AnimatePresence>
          {shown.length === 0 && (
            <div className="card p-10 text-center [column-span:all]">
              <p className="text-lg">Nothing matches “{query}”.</p>
              <p className="mt-2 text-sm text-muted">{skills.searchHint}</p>
              <button
                type="button"
                className="btn mt-6"
                onClick={() => {
                  setQuery('')
                  setGroup(null)
                }}
              >
                Clear the filter
              </button>
            </div>
          )}
        </div>

        <Reveal className="mt-5">
          <p className="mono max-w-[75ch] text-xs leading-relaxed text-muted">
            <span className="text-fg2">Credentials: </span>
            {skills.credentialsLine}
          </p>
        </Reveal>
      </div>
    </section>
  )
}

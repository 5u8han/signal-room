import { animate, LayoutGroup } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Monitor, Moon, Search, Sun, Sunset, Terminal } from '@/components/icons'
import { site } from '@/lib/content'
import { stories, storyHref } from '@/lib/stories'
import { chooseTheme, toggleTheme } from '@/lib/theme-state'
import { toast } from '@/lib/toast'

type Command = { id: string; group: string; label: string; hint?: string; keywords?: string; icon?: 'arrow' | 'out' | 'moon' | 'sun' | 'dusk' | 'system' | 'story'; run: () => void }

const go = (href: string) => () => window.location.assign(href)
const out = (href: string) => () => (href.startsWith('mailto:') ? window.location.assign(href) : void window.open(href, '_blank', 'noopener,noreferrer'))

function buildCommands(): Command[] {
  const { links } = site
  return [
    { id: 'home', group: 'Pages', label: 'Home', hint: 'The room, and a little about me', icon: 'arrow', run: go('index.html') },
    { id: 'experience', group: 'Pages', label: 'Experience', hint: 'Eight roles, newest first', icon: 'arrow', run: go('experience.html') },
    { id: 'roadmap', group: 'Pages', label: 'The road ahead', hint: 'macOS, Windows and Linux, then hybrid and cloud', keywords: 'roadmap plan future', icon: 'arrow', run: go('experience.html#roadmap') },
    { id: 'skills', group: 'Pages', label: 'Skills', hint: 'Everything I work with, searchable', icon: 'arrow', run: go('skills.html') },
    { id: 'lab', group: 'Pages', label: 'The home lab', hint: 'What is behind the room', keywords: 'servers proxmox homelab', icon: 'arrow', run: go('skills.html#lab') },
    { id: 'radio', group: 'Pages', label: 'After Hours Radio', hint: 'A little synth for the late shift', keywords: 'music webamp', icon: 'arrow', run: go('music.html') },
    ...stories.map<Command>((story) => ({
      id: `story-${story.id}`,
      group: 'Repair stories',
      label: story.title,
      hint: 'Play it in the room',
      keywords: `${story.summary} incident repair`,
      icon: 'story',
      run: go(storyHref(story.id)),
    })),
    { id: 'theme-toggle', group: 'Appearance', label: 'Switch theme', hint: 'Day and dark', keywords: 'toggle light dark mode', icon: 'sun', run: () => void toggleTheme() },
    { id: 'theme-light', group: 'Appearance', label: 'Theme: Day', hint: 'Paper and daylight', icon: 'sun', run: () => void chooseTheme('light') },
    { id: 'theme-dusk', group: 'Appearance', label: 'Theme: Dusk', hint: 'The room, lamp lit', icon: 'dusk', run: () => void chooseTheme('evening') },
    { id: 'theme-dark', group: 'Appearance', label: 'Theme: Night', hint: 'Lamp turned down', icon: 'moon', run: () => void chooseTheme('dark') },
    { id: 'theme-system', group: 'Appearance', label: 'Theme: follow my device', icon: 'system', run: () => void chooseTheme('system') },
    { id: 'email', group: 'Find me', label: 'Email', hint: links.email, keywords: 'contact write message', icon: 'out', run: out(`mailto:${links.email}`) },
    {
      id: 'copy-email',
      group: 'Find me',
      label: 'Copy email address',
      hint: links.email,
      keywords: 'contact clipboard',
      icon: 'out',
      run: () => {
        const shown = () => toast(`Email: ${links.email}`)
        if (!navigator.clipboard) return shown()
        navigator.clipboard.writeText(links.email).then(() => toast('Email address copied.'), shown)
      },
    },
    { id: 'resume', group: 'Find me', label: 'Résumé', hint: 'PDF, opens in a new tab', keywords: 'resume cv pdf work history', icon: 'out', run: out(links.resume) },
    { id: 'linkedin', group: 'Find me', label: 'LinkedIn', hint: 'in/5u8han', icon: 'out', run: out(links.linkedin) },
    { id: 'github', group: 'Find me', label: 'GitHub', hint: 'github.com/5u8han', icon: 'out', run: out(links.github) },
    { id: 'x', group: 'Find me', label: 'X', hint: '@5u8han', icon: 'out', run: out(links.x) },
  ]
}

const icons = { arrow: ArrowRight, out: ArrowUpRight, moon: Moon, sun: Sun, dusk: Sunset, system: Monitor, story: Terminal }

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useId()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const all = useMemo(buildCommands, [])

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return all
    return all.filter((c) => {
      const hay = `${c.label} ${c.hint ?? ''} ${c.keywords ?? ''} ${c.group}`.toLowerCase()
      return words.every((w) => hay.includes(w))
    })
  }, [all, query])

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) {
      setQuery('')
      setActive(0)
      el.showModal()
      input.current?.focus()
      animate(el, { opacity: [0, 1], transform: ['translateY(16px) scale(0.965)', 'translateY(0px) scale(1)'] }, { duration: 0.42, ease: [0.16, 1, 0.3, 1] })
    } else if (!open && el.open) {
      animate(el, { opacity: 0, transform: 'translateY(8px) scale(0.98)' }, { duration: 0.16 }).then(() => el.close())
    }
  }, [open])

  useEffect(() => {
    document.getElementById(`${list}-${results[active]?.id}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, list, results])

  const run = (command: Command | undefined) => {
    if (!command) return
    onClose()
    window.setTimeout(command.run, 140)
  }

  const onKey = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      run(results[active])
    }
  }

  let lastGroup = ''
  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Search the site"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div onKeyDown={onKey}>
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search className="shrink-0 text-muted" />
          <input
            ref={input}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls={list}
            aria-activedescendant={results[active] ? `${list}-${results[active].id}` : undefined}
            aria-label="Search pages, repair stories and links"
            placeholder="Search pages, repair stories, links…"
            className="h-16 w-full bg-transparent text-[1.05rem] text-ink outline-none placeholder:text-muted"
            autoComplete="off"
            spellCheck={false}
          />
          <span className="kbd">esc</span>
        </div>
        <ul id={list} role="listbox" aria-label="Results" className="max-h-[min(26rem,56dvh)] overflow-y-auto p-2">
          <LayoutGroup id="palette">
            {results.length === 0 && <li className="px-4 py-10 text-center text-sm text-muted">Nothing matches “{query}”.</li>}
            {results.map((command, index) => {
              const Icon = icons[command.icon ?? 'arrow']
              const header = command.group !== lastGroup
              lastGroup = command.group
              return (
                <li key={command.id} role="presentation">
                  {header && <p className="eyebrow px-4 pb-1.5 pt-4 first:pt-2">{command.group}</p>}
                  <button
                    id={`${list}-${command.id}`}
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    onPointerMove={() => setActive(index)}
                    onClick={() => run(command)}
                    className="relative isolate flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left"
                  >
                    {index === active && (
                      <m.span layoutId="palette-hit" className="absolute inset-0 -z-10 rounded-xl bg-ink/[0.09]" transition={{ type: 'spring', stiffness: 600, damping: 42 }} />
                    )}
                    <Icon width={18} height={18} className={index === active ? 'text-accent' : 'text-muted'} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.95rem] font-medium">{command.label}</span>
                      {command.hint && <span className="block truncate text-xs text-muted">{command.hint}</span>}
                    </span>
                    {index === active && <span className="kbd">enter</span>}
                  </button>
                </li>
              )
            })}
          </LayoutGroup>
        </ul>
      </div>
    </dialog>
  )
}

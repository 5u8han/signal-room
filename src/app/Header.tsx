import { AnimatePresence, LayoutGroup } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useId, useRef, useState } from 'react'
import { Close, FiveMark, Menu, Search } from '@/components/icons'
import { site } from '@/lib/content'
import { nav } from '@/lib/nav'
import { ContactButton } from './ContactButton'
import { ThemeSwitch } from './ThemeSwitch'

type Bar = 'top' | 'float'
type Props = { page: string; onSearch: () => void }

/** The logo is just the 5. Pointing at it (or tabbing to it) unfolds the rest of the name. */
function Brand() {
  return (
    <a href="index.html" className="brand" aria-label="5u8han.dev, home">
      <FiveMark className="brand-five" />
      <span className="brand-rest" aria-hidden="true">
        <span>
          u8han<span className="brand-dev">.dev</span>
        </span>
      </span>
    </a>
  )
}

/** The three pages. A soft lightening follows the pointer and rests on the page you are on, which also carries the dot. */
function NavLinks({ page, bar }: { page: string; bar: Bar }) {
  const [hover, setHover] = useState<string | null>(null)
  const lit = hover ?? page
  return (
    <nav aria-label={bar === 'top' ? 'Primary' : 'Quick'} className="navlinks" onPointerLeave={() => setHover(null)}>
      <LayoutGroup id={`nav-${bar}`}>
        <ul>
          {nav.map((item) => {
            const current = item.id === page
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={current ? 'page' : undefined}
                  className="navlink"
                  onPointerEnter={() => setHover(item.id)}
                  onFocus={() => setHover(item.id)}
                  onBlur={() => setHover(null)}
                >
                  {lit === item.id && (
                    <m.span layoutId="nav-pill" className="navlink-pill" transition={{ type: 'spring', stiffness: 520, damping: 38 }}>
                      {/* On the page you are on, a soft light drifts across the pill now and then, in step with the dot. */}
                      {current && <i className="nav-glint" />}
                    </m.span>
                  )}
                  {item.label}
                  {current && (
                    <span className="nav-dot" aria-hidden="true">
                      <i className="nav-dot-ring" />
                      <i className="nav-dot-core" />
                    </span>
                  )}
                </a>
              </li>
            )
          })}
        </ul>
      </LayoutGroup>
    </nav>
  )
}

/** Two bars share one set of controls.
 *  - The top bar is the real header: full width, in the flow of the page, so it scrolls away with it.
 *  - Once it has left the viewport, a small bar, exactly as wide as its content, hovers at the top instead.
 *    When the page is back at the top the small bar leaves again. */
export function Header({ page, onSearch }: Props) {
  const top = useRef<HTMLElement>(null)
  const [away, setAway] = useState(false)
  const [menu, setMenu] = useState<Bar | null>(null)
  const [contact, setContact] = useState<Bar | null>(null)
  const [mac, setMac] = useState(true)
  const topSheet = useId()
  const floatSheet = useId()
  const sheetId = { top: topSheet, float: floatSheet }

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent))
  }, [])

  // Watch the top bar: "away" means it is entirely outside the viewport.
  useEffect(() => {
    const el = top.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const watch = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  // Tell the stylesheet which bar is showing (it drops the page-transition names of the bar that is off screen), and
  // close whatever was open in the bar that just left.
  useEffect(() => {
    document.documentElement.toggleAttribute('data-bar-away', away)
    const gone: Bar = away ? 'top' : 'float'
    setMenu((open) => (open === gone ? null : open))
    setContact((open) => (open === gone ? null : open))
  }, [away])

  useEffect(() => {
    if (!menu) return
    const keys = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMenu(null)
      document.querySelector<HTMLElement>(`[data-bar="${menu}"] .bar-menu`)?.focus()
    }
    const outside = (event: PointerEvent) => {
      if (!(event.target as Element | null)?.closest(`[data-bar="${menu}"]`)) setMenu(null)
    }
    window.addEventListener('keydown', keys)
    document.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('keydown', keys)
      document.removeEventListener('pointerdown', outside)
    }
  }, [menu])

  const tools = (bar: Bar) => (
    <div className="bar-right">
      <button
        type="button"
        className="icon-btn bar-search"
        onClick={() => {
          setContact(null)
          setMenu(null)
          onSearch()
        }}
        aria-label="Search the site"
        aria-keyshortcuts="Meta+K Control+K"
      >
        <Search />
        <span className="kbd bar-kbd">{mac ? '⌘ K' : 'Ctrl K'}</span>
      </button>
      <ThemeSwitch />
      <ContactButton
        open={contact === bar}
        onOpenChange={(next) => {
          setContact(next ? bar : null)
          if (next) setMenu(null)
        }}
      />
      <button
        type="button"
        className="icon-btn bar-menu"
        aria-expanded={menu === bar}
        aria-controls={sheetId[bar]}
        aria-label={menu === bar ? 'Close menu' : 'Open menu'}
        onClick={() => {
          setMenu(menu === bar ? null : bar)
          setContact(null)
        }}
      >
        {menu === bar ? <Close /> : <Menu />}
      </button>
    </div>
  )

  // The phone menu: the same pages as a short list under the bar.
  const sheet = (bar: Bar) => (
    <AnimatePresence initial={false}>
      {menu === bar && (
        <m.div
          id={sheetId[bar]}
          className="sheet"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.16 }}
        >
          <nav aria-label="Menu" className="sheet-links">
            {nav.map((item) => (
              <a key={item.id} href={item.href} aria-current={item.id === page ? 'page' : undefined} className="sheet-link">
                {item.label}
                {item.id === page && (
                  <span className="nav-dot nav-dot--row" aria-hidden="true">
                    <i className="nav-dot-ring" />
                    <i className="nav-dot-core" />
                  </span>
                )}
              </a>
            ))}
            <a href={site.links.resume} target="_blank" rel="noopener" className="sheet-link sheet-link--minor">
              Résumé (PDF)
            </a>
            <a href="music.html" className="sheet-link sheet-link--minor">
              After Hours Radio
            </a>
          </nav>
        </m.div>
      )}
    </AnimatePresence>
  )

  return (
    <>
      <header ref={top} className="topbar" data-bar="top">
        <div className="topbar-in container-x">
          <div className="bar-left">
            <Brand />
            <NavLinks page={page} bar="top" />
          </div>
          {tools('top')}
        </div>
        {sheet('top')}
      </header>

      <div className="floatbar pill" data-bar="float" data-away={away} inert={!away} aria-hidden={!away}>
        <div className="bar-left">
          <Brand />
          <NavLinks page={page} bar="float" />
        </div>
        {tools('float')}
        {sheet('float')}
      </div>
    </>
  )
}

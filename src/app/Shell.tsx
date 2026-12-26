import { lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react'
import { applyMotion } from '@/lib/motion-pref'
import { Footer } from './Footer'
import { Header } from './Header'
import { ProgressBar } from './ProgressBar'
import { Toaster } from './Toaster'

// The palette (and the repair-story list it carries) loads the first time it is wanted.
const loadPalette = () => import('./CommandPalette').then((mod) => ({ default: mod.CommandPalette }))
const CommandPalette = lazy(loadPalette)

export function Shell({ page, children }: { page: string; children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchSeen, setSearchSeen] = useState(false)

  const openSearch = useCallback(() => {
    setSearchSeen(true)
    setSearchOpen(true)
  }, [])

  useEffect(() => {
    applyMotion()
    void import('@/lib/theme.js').then((theme) => theme.initializeTheme())
    const key = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        openSearch()
      }
    }
    window.addEventListener('keydown', key)
    const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 2500))
    idle(() => void loadPalette())
    return () => window.removeEventListener('keydown', key)
  }, [openSearch])

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-accent focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-on-accent"
      >
        Skip to content
      </a>
      <ProgressBar />
      <Header page={page} onSearch={openSearch} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      {searchSeen && (
        <Suspense fallback={null}>
          <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}
      <Toaster />
    </>
  )
}

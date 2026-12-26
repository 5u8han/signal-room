import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useState } from 'react'
import { TOAST_EVENT } from '@/lib/toast'

export function Toaster() {
  const [note, setNote] = useState<{ id: number; text: string } | null>(null)

  useEffect(() => {
    let count = 0
    let timer = 0
    const show = (event: Event) => {
      count += 1
      setNote({ id: count, text: (event as CustomEvent<string>).detail })
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setNote(null), 3400)
    }
    window.addEventListener(TOAST_EVENT, show)
    return () => {
      window.removeEventListener(TOAST_EVENT, show)
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[70] flex justify-center px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {note && (
          <m.p
            key={note.id}
            className="pill rounded-full px-5 py-3 text-sm"
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.16 } }}
          >
            {note.text}
          </m.p>
        )}
      </AnimatePresence>
    </div>
  )
}

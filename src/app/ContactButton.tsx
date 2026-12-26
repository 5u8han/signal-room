import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useId, useRef } from 'react'
import { ContactMark } from '@/components/ContactMark'
import { ArrowUpRight, FileText, Info } from '@/components/icons'
import { site } from '@/lib/content'
import { toast } from '@/lib/toast'

const { links } = site
const address = links.email
const resume = links.resume

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // No clipboard permission (an embedded preview, say): fall back to a temporary field.
  }
  try {
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('readonly', '')
    field.style.cssText = 'position:fixed;opacity:0;pointer-events:none'
    document.body.append(field)
    field.select()
    const done = document.execCommand('copy')
    field.remove()
    return done
  } catch {
    return false
  }
}

type Props = { open: boolean; onOpenChange: (open: boolean) => void }

/** The header's contact button: an info mark and "C&Ř" that unfolds to "Contact & Résumé" when you point at it. It is a plain
 *  mailto link until the page loads; then it opens a small card with the address (so it works for people without a mail app
 *  too) and a button that opens the résumé PDF in a new tab. There is no form behind it. */
export function ContactButton({ open, onOpenChange }: Props) {
  const id = useId()
  const wrap = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLAnchorElement>(null)
  // The header re-renders on scroll and hover; keep the latest callback in a ref so the card's listeners (and its
  // one-time focus) are set up when it opens, not again on every render.
  const change = useRef(onOpenChange)
  change.current = onOpenChange

  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!wrap.current?.contains(event.target as Node)) change.current(false)
    }
    const keys = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      change.current(false)
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', keys)
    wrap.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', keys)
    }
  }, [open])

  return (
    <div
      ref={wrap}
      className="contact"
      onBlur={(event) => {
        // Tabbing out of the card closes it; clicking inside it (the card takes focus itself) does not.
        if (open && !event.currentTarget.contains(event.relatedTarget as Node | null)) onOpenChange(false)
      }}
    >
      <a
        ref={trigger}
        href={`mailto:${address}`}
        className="btn btn--solid btn--sm contact-btn ml-1.5"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={id}
        onClick={(event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          onOpenChange(!open)
        }}
      >
        <Info className="contact-btn-icon" width={18} height={18} />
        <span className="contact-label" aria-hidden="true">
          <span className="contact-short">
            <ContactMark className="contact-mark" />
          </span>
          <span className="contact-long">
            <span>Contact &amp; Résumé</span>
          </span>
        </span>
        <span className="sr-only">Contact and résumé</span>
      </a>
      <AnimatePresence>
        {open && (
          <m.div
            id={id}
            role="dialog"
            aria-label="Contact and résumé"
            tabIndex={-1}
            className="contact-card pill rounded-2xl p-4 outline-none sm:p-5"
            style={{ background: 'color-mix(in oklab, var(--theme-surface) 55%, var(--theme-paper))' }}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97, transition: { duration: 0.14 } }}
          >
            <p className="eyebrow eyebrow--dot">Email</p>
            <p className="mt-3 select-all break-all font-serif text-[1.65rem] leading-[1.1] tracking-[-0.02em]">{address}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a className="btn btn--solid btn--sm" href={`mailto:${address}`} data-autofocus onClick={() => onOpenChange(false)}>
                Write an email
              </a>
              <button
                type="button"
                className="btn btn--sm"
                onClick={async () => toast((await copyText(address)) ? 'Email address copied.' : 'Select the address to copy it.')}
              >
                Copy address
              </button>
            </div>
            <div className="mt-4 border-t border-line pt-4">
              <p className="eyebrow eyebrow--dot">Résumé</p>
              <a
                className="btn btn--sm resume-btn mt-3 w-full justify-between"
                href={resume}
                target="_blank"
                rel="noopener"
                onClick={() => onOpenChange(false)}
              >
                <span className="inline-flex items-center gap-2">
                  <FileText width={16} height={16} />
                  Open résumé
                </span>
                <span className="inline-flex items-center gap-1 text-muted">
                  PDF
                  <ArrowUpRight width={13} height={13} />
                </span>
              </a>
            </div>
            <ul className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4" aria-label="Elsewhere">
              {[
                ['LinkedIn', links.linkedin],
                ['GitHub', links.github],
              ].map(([label, href]) => (
                <li key={label}>
                  <a className="chip transition-colors hover:text-ink" href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                    <ArrowUpRight width={13} height={13} />
                  </a>
                </li>
              ))}
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}

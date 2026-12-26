import { ArrowUpRight, FiveMark } from '@/components/icons'
import { site } from '@/lib/content'
import { closingLine, nav } from '@/lib/nav'

const { links, person } = site

const find = [
  { label: 'Email', href: `mailto:${links.email}` },
  { label: 'Résumé', href: links.resume },
  { label: 'LinkedIn', href: links.linkedin },
  { label: 'GitHub', href: links.github },
  { label: 'X', href: links.x },
]
// Other sites and the résumé PDF open in a new tab.
const newTab = (href: string) => href.startsWith('http') || href.endsWith('.pdf')

/** One short band: who, where to go, where to find me, and a kind goodbye. */
export function Footer() {
  return (
    <footer className="site-footer mt-8 border-t border-line">
      <div className="container-x footer-grid">
        <p className="footer-id">
          <FiveMark className="footer-five" />
          <span>
            {person.name} · Support engineer · {person.city}
          </span>
        </p>

        <nav aria-label="Pages" className="footer-links">
          {nav.map((item) => (
            <a key={item.id} className="link-line" href={item.href}>
              {item.label}
            </a>
          ))}
          <a className="link-line" href="music.html">
            After Hours Radio
          </a>
        </nav>

        <ul aria-label="Find me" className="footer-links footer-find">
          {find.map((item) => (
            <li key={item.label}>
              <a
                className="group inline-flex items-center gap-1 link-line"
                href={item.href}
                {...(newTab(item.href) ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
              >
                {item.label}
                <ArrowUpRight width={12} height={12} className="opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="container-x footer-sign">{closingLine}</p>
    </footer>
  )
}

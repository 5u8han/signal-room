import { Em } from '@/components/Em'
import { Inline } from '@/components/Inline'
import { site } from '@/lib/content'

const { hello } = site.home

/** Who I am in two short paragraphs, and what I am doing right now. */
export function About({ className = '' }: { className?: string }) {
  const title = hello.title.replace(/(\S+)$/, '*$1*')
  return (
    <section aria-labelledby="hello-title" className={`about ${className}`}>
      <p className="eyebrow eyebrow--dot">Hello</p>
      <h2 id="hello-title" className="h-card mt-3" aria-label={hello.title}>
        <Em text={title} />
      </h2>
      <div className="about-copy copy">
        {hello.paragraphs.map((text) => (
          <p key={text}>
            <Inline text={text} />
          </p>
        ))}
      </div>
      <dl className="now">
        {hello.now.map(([label, text]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

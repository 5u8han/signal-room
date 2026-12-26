import * as m from 'motion/react-m'
import { Check } from '@/components/icons'
import { item, Stagger } from '@/components/Reveal'
import { Spot } from '@/components/Spot'
import { Words } from '@/components/Words'
import { site } from '@/lib/content'

const { roadmap, credentials } = site.experience
const { education } = credentials

export function Accomplishments() {
  return (
    <section className="section pt-4" aria-labelledby="done-title">
      <div className="container-x">
        <p className="eyebrow eyebrow--dot">03 · So far</p>
        <Words as="h2" id="done-title" text="Accomplishments *so far*" className="h-block mt-3" />
        <Stagger as="ul" className="mt-5 grid gap-3 md:grid-cols-2">
          {roadmap.accomplishments.map((text, index) => (
            <m.li key={text} variants={item}>
              <Spot className="flex h-full gap-4 p-4 md:p-5">
                <span className="mono pt-1 text-xs text-muted tabular-nums">{`0${index + 1}`}</span>
                <p className="text-[1.05rem] leading-snug tracking-tight">{text}</p>
              </Spot>
            </m.li>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

export function Credentials() {
  return (
    <section id={credentials.id} className="section pt-4" aria-labelledby="credentials-title">
      <div className="container-x">
        <p className="eyebrow eyebrow--dot">04 · Credentials</p>
        <Words as="h2" id="credentials-title" text={credentials.title.replace(/(\S+)$/, '*$1*')} className="h-block mt-3 max-w-[16ch]" />

        <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          <Spot className="p-5 md:p-6">
            <p className="eyebrow">Education</p>
            <h3 className="mt-3 font-serif text-[clamp(1.7rem,1.3rem+1.3vw,2.3rem)] leading-[1.05] tracking-[-0.02em]">{education.school}</h3>
            <p className="mt-2 text-lg text-fg2">{education.degree}</p>
            <p className="mono mt-4 text-xs tracking-wide text-muted">
              {education.period} · {education.place}
            </p>
          </Spot>
          <Stagger as="ul" className="grid gap-3 sm:grid-cols-2">
            {credentials.certs.map((cert) => {
              const pending = /in progress/i.test(cert)
              return (
                <m.li key={cert} variants={item}>
                  <Spot className={`flex h-full items-center gap-4 p-5 ${pending ? '[border-style:dashed]' : ''}`}>
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full ${pending ? 'border border-dashed border-accent text-accent' : 'bg-accent text-on-accent'}`}>
                      <Check width={16} height={16} />
                    </span>
                    <span className="font-medium leading-snug tracking-tight">{cert}</span>
                  </Spot>
                </m.li>
              )
            })}
          </Stagger>
        </div>
      </div>
    </section>
  )
}

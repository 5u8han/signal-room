import { useScroll, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef } from 'react'
import { ArrowRight, Play } from '@/components/icons'
import { Reveal } from '@/components/Reveal'
import { Words } from '@/components/Words'
import { site } from '@/lib/content'
import { useMotionOn } from '@/lib/motion-pref'
import { storyHref } from '@/lib/stories'

const { lab } = site.skills
const still = lab.image.replace(/\.webp$/, '-still.webp')

export function LabIntro() {
  const frame = useRef<HTMLElement>(null)
  const on = useMotionOn()
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'center 0.6'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1])
  const lift = useTransform(scrollYProgress, [0, 1], [60, 0])

  return (
    <section id={lab.id} className="section" aria-labelledby="lab-title">
      <div className="container-x">
        <p className="eyebrow eyebrow--dot">02 · {lab.title}</p>
        <Words as="h2" id="lab-title" text={lab.title.replace(/(\S+)$/, '*$1*')} className="h-block mt-3" />

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <Reveal className="grid gap-4 lg:col-span-4 lg:sticky lg:top-24">
            {lab.paragraphs.map((text) => (
              <p key={text} className="lede">
                {text}
              </p>
            ))}
            <div className="flex flex-wrap gap-2.5">
              <a className="btn btn--solid" href="index.html">
                Watch the room
                <ArrowRight width={16} height={16} />
              </a>
              <a className="btn" href={storyHref('disk-failure')}>
                <Play width={16} height={16} />
                Play this drive failure
              </a>
            </div>
          </Reveal>

          <m.figure ref={frame} className="lg:col-span-8" style={on ? { scale, y: lift } : undefined}>
            <div className="card glow-border relative !overflow-hidden p-0">
              <img
                src={on ? lab.image : still}
                alt={lab.imageAlt}
                width={960}
                height={686}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
              <span className="chip mono absolute bottom-4 right-4 bg-paper/75 backdrop-blur-md">2×</span>
            </div>
            <figcaption className="mono mt-3 max-w-[78ch] text-xs leading-relaxed text-muted">{lab.caption}</figcaption>
          </m.figure>
        </div>
      </div>
    </section>
  )
}

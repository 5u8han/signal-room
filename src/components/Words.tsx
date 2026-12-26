import * as m from 'motion/react-m'

type Props = {
  /** Wrap a phrase in *asterisks* to set it in the serif italic. */
  text: string
  as?: 'h1' | 'h2' | 'h3' | 'p'
  className?: string
  delay?: number
  id?: string
}

type Word = { text: string; em: boolean }

function parse(text: string): Word[] {
  const words: Word[] = []
  let em = false
  for (const chunk of text.split('*')) {
    for (const piece of chunk.split(/\s+/).filter(Boolean)) words.push({ text: piece, em })
    em = !em
  }
  return words
}

const container = (delay: number) => ({
  hide: {},
  show: { transition: { staggerChildren: 0.055, delayChildren: delay } },
})
const word = {
  hide: { y: '118%', rotate: 3, opacity: 0 },
  show: { y: '0%', rotate: 0, opacity: 1, transition: { duration: 1, ease: [0.16, 1, 0.3, 1] as const } },
}

/** A heading whose words rise out of a mask, one after another, as it enters the viewport. */
export function Words({ text, as: Tag = 'h2', className, delay = 0, id }: Props) {
  const words = parse(text)
  const plain = words.map((w) => w.text).join(' ')
  return (
    <Tag id={id} className={className} aria-label={plain}>
      <m.span
        aria-hidden="true"
        className="inline"
        data-reveal=""
        initial="hide"
        whileInView="show"
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        variants={container(delay)}
      >
        {words.map((w, index) => (
          <span key={index} className="inline-block overflow-hidden py-[0.12em] -my-[0.12em] align-bottom">
            <m.span className={`inline-block origin-bottom-left ${w.em ? 'serif' : ''}`} variants={word}>
              {w.text}
            </m.span>
            {index < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </m.span>
    </Tag>
  )
}

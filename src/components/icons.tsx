import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const

export const ArrowUpRight = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M7 17 17 7M8.5 7H17v8.5" />
  </svg>
)
export const ArrowRight = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
export const Search = (p: IconProps) => (
  <svg {...base} {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </svg>
)
export const Moon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
  </svg>
)
export const Sun = (p: IconProps) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
  </svg>
)
export const Sunset = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M16.5 17a4.5 4.5 0 0 0-9 0M12 6v3M4.6 11.6l1.8 1.8M19.4 11.6l-1.8 1.8M2.5 17h19M7 20.5h10" />
  </svg>
)
export const Monitor = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="3" y="4.5" width="18" height="12" rx="2" />
    <path d="M8.5 20h7M12 16.5V20" />
  </svg>
)
export const Check = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)
export const Close = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
)
export const Menu = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M4 8h16M4 16h16" />
  </svg>
)
export const Mail = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7.5 8 6 8-6" />
  </svg>
)
/** The info mark: a ring with an "i". */
export const Info = (p: IconProps) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11.2v5.3M12 7.85h.01" strokeWidth={2} />
  </svg>
)
export const FileText = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M7 3h7l4 4v14H7zM14 3v4.5h4M10 12.5h5M10 16h5" />
  </svg>
)
export const Github = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.800-.3 5.500-1.400 5.500-6a4.600 4.600 0 0 0-1.300-3.200 4.200 4.200 0 0 0-.1-3.200s-1.100-.3-3.500 1.300a12.300 12.300 0 0 0-6.200 0C6.500 2.800 5.400 3.100 5.400 3.100a4.200 4.200 0 0 0-.1 3.200A4.600 4.600 0 0 0 4 9.500c0 4.600 2.700 5.700 5.500 6-.6.600-.6 1.200-.5 2V21" />
  </svg>
)
export const Linkedin = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6ZM2 9h4v12H2zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
  </svg>
)
export const XLogo = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="m4 4 6.800 9.300L4.300 20H6l5.700-5.900L16.100 20H20l-7.100-9.700L19.100 4h-1.700l-5.300 5.500L8.100 4H4Z" />
  </svg>
)
export const Radio = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="3" y="8" width="18" height="12" rx="2.5" />
    <path d="m7 8 11-5M8 14h.01M12 14h5M8 17h9" />
  </svg>
)
export const Play = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M8 5.5v13l10-6.500-10-6.500Z" />
  </svg>
)
export const Chevron = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="m6 9 6 6 6-6" />
  </svg>
)
export const Plus = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)
export const Terminal = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="3" y="4.500" width="18" height="15" rx="2.500" />
    <path d="m7.500 10 3 2.500-3 2.500M13 15h4" />
  </svg>
)

/** The "5" of 5u8han, the site's monogram: Bodoni Moda Bold Italic (SIL OFL, see THIRD-PARTY.md) drawn as a path, so no font file loads for the logo. */
export function FiveMark({ className = '', ...p }: IconProps) {
  return (
    <svg viewBox="0 0 1239 1629" fill="currentColor" aria-hidden="true" focusable="false" className={className} {...p}>
      <path d="M157 885 422 109H1176L1200 0H1239L1149 409H361L208 851Q238 815 282 786Q344 745 425 722.5Q506 700 597 700Q731 700 834.5 735.5Q938 771 997 849.5Q1056 928 1056 1058Q1056 1176 1001 1279.5Q946 1383 853 1461.5Q760 1540 644 1584.5Q528 1629 405 1629Q291 1629 199.5 1590.5Q108 1552 54 1482.5Q0 1413 0 1321Q0 1270 23.5 1230.5Q47 1191 85.5 1169Q124 1147 169 1147Q209 1147 247 1166.5Q285 1186 310 1222.5Q335 1259 335 1309Q335 1356 311.5 1392.5Q288 1429 251 1449Q214 1469 171 1469Q129 1469 91 1448Q80 1442 70 1435Q98 1483 144 1516Q190 1550 246.5 1567.5Q303 1585 360 1585Q442 1585 504 1549Q566 1513 610 1452Q654 1391 682 1316Q710 1241 723 1164Q736 1087 736 1018Q736 934 712.5 873.5Q689 813 645.5 780Q602 747 541 747Q481 747 420.5 763Q360 779 308.5 810Q257 841 222 885Z" />
    </svg>
  )
}

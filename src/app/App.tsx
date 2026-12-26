import type { ReactNode } from 'react'
import { Providers } from './Providers'
import { Shell } from './Shell'

export type PageId = 'home' | 'experience' | 'skills' | 'radio'

export function App({ page, children }: { page: PageId; children: ReactNode }) {
  return (
    <Providers>
      <Shell page={page}>{children}</Shell>
    </Providers>
  )
}

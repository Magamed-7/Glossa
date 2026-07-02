'use client'

import { type ReactNode } from 'react'
import { PageTransition } from './page-transition'

export function PageTransitionWrapper({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>
}

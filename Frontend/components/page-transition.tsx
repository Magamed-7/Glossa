'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'

interface PageTransitionProps {
  children: ReactNode
}

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname()
  const [displayChildren, setDisplayChildren] = useState(children)
  const [transitionStage, setTransitionStage] = useState<'enter' | 'visible' | 'exit'>('visible')

  useEffect(() => {
    if (children !== displayChildren) {
      setTransitionStage('exit')
    }
  }, [children, displayChildren])

  useEffect(() => {
    if (transitionStage === 'exit') {
      const timer = setTimeout(() => {
        setDisplayChildren(children)
        setTransitionStage('enter')
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setTransitionStage('visible')
          })
        })
      }, 150)
      return () => clearTimeout(timer)
    }
  }, [transitionStage, children])

  return (
    <div
      style={{
        opacity: transitionStage === 'visible' ? 1 : 0,
        transform: transitionStage === 'visible' ? 'translateY(0)' : 'translateY(12px)',
        transition: 'opacity 0.3s ease, transform 0.3s ease',
        minHeight: '100%',
      }}
    >
      {displayChildren}
    </div>
  )
}

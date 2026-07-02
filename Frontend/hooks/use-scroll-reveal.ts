'use client'

import { useEffect, useRef, useCallback } from 'react'

/**
 * Custom hook that triggers CSS animations when elements scroll into view.
 * Uses IntersectionObserver for performance.
 *
 * Adds 'revealed' class to elements with data-reveal attribute.
 * Adds 'revealed' class to elements with data-reveal-stagger attribute.
 */
export function useScrollReveal() {
  const observerRef = useRef<IntersectionObserver | null>(null)

  const initObserver = useCallback(() => {
    if (typeof window === 'undefined') return

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed')
            observerRef.current?.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
      }
    )

    // Observe all elements with data-reveal attribute
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      observerRef.current?.observe(el)
    })

    // Observe all elements with data-reveal-stagger attribute
    document.querySelectorAll('[data-reveal-stagger]').forEach((el) => {
      observerRef.current?.observe(el)
    })
  }, [])

  useEffect(() => {
    // Small delay to ensure DOM is ready
    const timer = setTimeout(initObserver, 100)

    return () => {
      clearTimeout(timer)
      observerRef.current?.disconnect()
    }
  }, [initObserver])
}

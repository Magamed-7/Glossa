'use client'

import { useState, useCallback } from 'react'
import { BrandIntro } from '@/components/brand-intro'
import { HeroSlideshow } from '@/components/hero-slideshow'
import { FeatureCards } from '@/components/feature-cards'
import { CTASection } from '@/components/cta-section'
import { useScrollReveal } from '@/hooks/use-scroll-reveal'

export default function Home() {
  const [introComplete, setIntroComplete] = useState(false)

  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true)
  }, [])

  // Initialize scroll reveal after intro completes
  useScrollReveal()

  return (
    <>
      {/* Brand intro animation — covers everything until dismissed */}
      <BrandIntro onComplete={handleIntroComplete} />

      {/* Main content — fades in after intro */}
      <main
        style={{
          opacity: introComplete ? 1 : 0,
          transition: 'opacity 0.6s ease 0.2s',
        }}
      >
        {/* Hero slideshow with fullscreen landmark transitions */}
        <HeroSlideshow visible={introComplete} />

        {/* Feature cards section — hover-expand with scroll reveal */}
        <FeatureCards />

        {/* CTA section — RGB glow + flash buttons with scroll reveal */}
        <CTASection />
      </main>
    </>
  )
}

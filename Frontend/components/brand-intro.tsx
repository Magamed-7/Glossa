'use client'

import { useEffect, useState } from 'react'
import { useLocale } from '@/lib/locale-context'

interface BrandIntroProps {
  onComplete: () => void
}

export function BrandIntro({ onComplete }: BrandIntroProps) {
  const { t } = useLocale()
  const [phase, setPhase] = useState<'spinning' | 'settled' | 'exiting' | 'done'>('spinning')

  useEffect(() => {
    const settleTimer = setTimeout(() => setPhase('settled'), 900)
    const exitTimer   = setTimeout(() => setPhase('exiting'), 1700)
    const doneTimer   = setTimeout(() => { setPhase('done'); onComplete() }, 2300)
    return () => {
      clearTimeout(settleTimer)
      clearTimeout(exitTimer)
      clearTimeout(doneTimer)
    }
  }, [onComplete])

  const handleClick = () => {
    setPhase('exiting')
    setTimeout(() => { setPhase('done'); onComplete() }, 300)
  }

  if (phase === 'done') return null

  const letters = ['G', 'L', 'O', 'S', 'S', 'A']

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center cursor-pointer"
      onClick={handleClick}
      style={{
        background: 'oklch(0.06 0.008 265)',
        opacity: phase === 'exiting' ? 0 : 1,
        transition: phase === 'exiting' ? 'opacity 0.3s ease-in-out' : undefined,
        pointerEvents: (phase as string) === 'done' ? 'none' : 'auto',
      }}
    >
      {/* Ambient gold haze */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 60% 40% at 50% 50%, oklch(0.72 0.12 65 / 0.07) 0%, transparent 72%)',
        }}
      />

      {/* Hairline rule above */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{ top: 'calc(50% - 78px)' }}
        aria-hidden="true"
      >
        <div
          style={{
            width: phase === 'settled' || phase === 'exiting' ? '300px' : '0px',
            height: '1px',
            background:
              'linear-gradient(to right, transparent, oklch(0.72 0.12 65 / 0.5), transparent)',
            transition: 'width 0.6s ease 0.1s',
          }}
        />
      </div>

      {/* Brand name */}
      <div className="flex items-center" style={{ perspective: '900px' }}>
        {letters.map((letter, i) => (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontSize: 'clamp(68px, 10vw, 132px)',
              fontFamily: 'var(--font-playfair)',
              fontWeight: 800,
              letterSpacing: '0.16em',
              color: 'oklch(0.95 0.014 82)',
              animation:
                phase === 'spinning'
                  ? `letter-drop 0.55s cubic-bezier(0.23, 1, 0.32, 1) ${i * 0.09}s both`
                  : undefined,
              textShadow:
                phase === 'settled' || phase === 'exiting'
                  ? '0 0 56px oklch(0.72 0.12 65 / 0.30)'
                  : undefined,
              transition: 'text-shadow 0.5s ease',
            }}
          >
            {letter}
          </span>
        ))}
      </div>

      {/* Tagline */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          top: 'calc(50% + 70px)',
          opacity: phase === 'settled' || phase === 'exiting' ? 1 : 0,
          transform:
            phase === 'settled' || phase === 'exiting'
              ? 'translateY(0)'
              : 'translateY(10px)',
          transition: 'opacity 0.5s ease 0.3s, transform 0.5s ease 0.3s',
          whiteSpace: 'nowrap',
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '13px',
            letterSpacing: '0.44em',
            color: 'oklch(0.72 0.12 65 / 0.80)',
            textTransform: 'uppercase',
            fontWeight: 500,
            fontStyle: 'italic',
          }}
        >
          {t('brand.tagline')}
        </p>
      </div>

      {/* Hairline rule below */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{ top: 'calc(50% + 58px)' }}
        aria-hidden="true"
      >
        <div
          style={{
            width: phase === 'settled' || phase === 'exiting' ? '300px' : '0px',
            height: '1px',
            background:
              'linear-gradient(to right, transparent, oklch(0.72 0.12 65 / 0.5), transparent)',
            transition: 'width 0.6s ease 0.1s',
          }}
        />
      </div>
    </div>
  )
}

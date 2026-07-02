'use client'

import { useRef, useState, useEffect } from 'react'
import { useLocale } from '@/lib/locale-context'



/* ─── Full-screen golden wipe transition ────────────────────────────────── */
interface WipeState {
  active: boolean
  phase: 'idle' | 'sweep' | 'fade'
}

function GoldenWipe({ state }: { state: WipeState }) {
  if (!state.active) return null

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        pointerEvents: 'none',
      }}
    >
      {/* Phase 1: Golden gradient sweeps left to right */}
      {state.phase === 'sweep' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, oklch(0.72 0.12 65 / 0) 0%, oklch(0.72 0.12 65 / 0.7) 30%, oklch(0.82 0.09 72 / 0.9) 50%, oklch(0.72 0.12 65 / 0.7) 70%, oklch(0.72 0.12 65 / 0) 100%)',
            animation: 'golden-sweep 1.2s cubic-bezier(0.4, 0, 0.2, 1) forwards',
          }}
        />
      )}

      {/* Phase 2: Full golden fill fades out */}
      {state.phase === 'fade' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'oklch(0.72 0.12 65 / 0.15)',
            animation: 'golden-fade 1s ease-out forwards',
          }}
        />
      )}
    </div>
  )
}

/* ─── Elegant button ─────────────────────────────────────────────────────── */
function FireButton({
  children,
  variant = 'fire',
  href,
  onClick,
}: {
  children: React.ReactNode
  variant?: 'fire' | 'ice'
  href?: string
  onClick: () => void
}) {
  const [hovered, setHovered] = useState(false)

  const isFire = variant === 'fire'

  const baseStyle: React.CSSProperties = {
    position: 'relative',
    padding: '16px 44px',
    fontFamily: 'var(--font-playfair)',
    fontSize: '14px',
    letterSpacing: '0.06em',
    fontWeight: 700,
    cursor: 'pointer',
    border: 'none',
    outline: 'none',
    borderRadius: '6px',
    transition: 'transform 0.2s ease, box-shadow 0.25s ease',
    transform: hovered ? 'translateY(-3px) scale(1.02)' : 'translateY(0) scale(1)',
    overflow: 'hidden',
  }

  const fireStyle: React.CSSProperties = hovered
    ? {
        background: 'linear-gradient(135deg, #ff6a00 0%, #ee0979 50%, #ff6a00 100%)',
        backgroundSize: '200% 200%',
        color: '#fff',
        animation: 'fire-glow 1.2s ease-in-out infinite',
      }
    : {
        background: '#ff6a00',
        color: '#fff',
        boxShadow: '0 4px 16px rgba(255, 106, 0, 0.3)',
      }

  const iceStyle: React.CSSProperties = hovered
    ? {
        background: 'transparent',
        color: 'oklch(0.88 0.10 72)',
        borderWidth: '1.5px',
        borderStyle: 'solid',
        borderColor: 'oklch(0.72 0.12 65)',
        animation: 'gold-shimmer-glow 1.4s ease-in-out infinite',
      }
    : {
        background: 'transparent',
        color: 'oklch(0.74 0.014 82)',
        borderWidth: '1.5px',
        borderStyle: 'solid',
        borderColor: 'oklch(0.72 0.12 65 / 0.35)',
        boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
      }

  const sharedProps = {
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
  }

  const inner = (
    <>
      {hovered && isFire && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(105deg, transparent 30%, rgba(255,255,180,0.25) 50%, transparent 70%)',
            backgroundSize: '200% 100%',
            animation: 'rgb-edge-move 1.5s linear infinite',
            borderRadius: '3px',
            pointerEvents: 'none',
          }}
        />
      )}
      {hovered && !isFire && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(105deg, transparent 30%, rgba(200,160,0,0.18) 50%, transparent 70%)',
            backgroundSize: '200% 100%',
            animation: 'rgb-edge-move 1.8s linear infinite',
            borderRadius: '3px',
            pointerEvents: 'none',
          }}
        />
      )}
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
    </>
  )

  if (href) {
    return (
      <a
        href={href}
        onClick={(e) => { e.preventDefault(); onClick() }}
        {...sharedProps}
        style={{ ...baseStyle, ...(isFire ? fireStyle : iceStyle), textDecoration: 'none', display: 'inline-block' }}
      >
        {inner}
      </a>
    )
  }

  return (
    <button
      onClick={onClick}
      {...sharedProps}
      style={{ ...baseStyle, ...(isFire ? fireStyle : iceStyle) }}
    >
      {inner}
    </button>
  )
}

/* ─── Main CTA section ──────────────────────────────────────────────────── */
export function CTASection() {
  const { t } = useLocale()
  const [wipe, setWipe] = useState<WipeState>({ active: false, phase: 'idle' })
  const [visible, setVisible] = useState(false)
  const [pendingHref, setPendingHref] = useState<string | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const wipeTimeoutRef = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => wipeTimeoutRef.current.forEach(clearTimeout)
  }, [])

  const handleClick = (href?: string) => {
    // Clear any existing timeouts
    wipeTimeoutRef.current.forEach(clearTimeout)
    wipeTimeoutRef.current = []

    // If href provided, store it for navigation after transition
    if (href) setPendingHref(href)

    // Phase 1: sweep across
    setWipe({ active: true, phase: 'sweep' })

    // Phase 2: after sweep completes, fade out
    const t1 = setTimeout(() => {
      setWipe({ active: true, phase: 'fade' })
    }, 1100)

    // Phase 3: navigate
    const t2 = setTimeout(() => {
      setWipe({ active: false, phase: 'idle' })
      if (href) window.location.href = href
    }, 2100)

    wipeTimeoutRef.current = [t1, t2]
  }

  return (
    <>
      {/* Full-screen golden wipe transition */}
      <GoldenWipe state={wipe} />

      <section
        ref={sectionRef}
        id="cta"
        style={{
          position: 'relative',
          background: 'oklch(0.05 0.007 260)',
          padding: 'clamp(100px, 13vw, 160px) clamp(24px, 6vw, 80px)',
          overflow: 'hidden',
        }}
      >
        {/* Subtle inner ambient — not corner blobs */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '60vw',
            height: '60vw',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, oklch(0.62 0.22 250 / 0.06) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* Hairline divider at top */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 'clamp(24px, 6vw, 80px)',
            right: 'clamp(24px, 6vw, 80px)',
            height: '1px',
            background:
              'linear-gradient(to right, transparent, oklch(1 0 0 / 0.1), transparent)',
          }}
        />

        {/* Content — with blur reveal */}
        <div
          className="text-reveal"
          data-reveal
          style={{
            position: 'relative',
            zIndex: 1,
            maxWidth: '760px',
            margin: '0 auto',
            textAlign: 'center',
          }}
        >
          {/* Label */}
          <div className="flex items-center justify-center gap-4" style={{ marginBottom: '28px' }}>
            <div style={{ width: '28px', height: '1px', background: 'oklch(0.62 0.22 250 / 0.45)' }} />
            <p
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontSize: '11px',
                letterSpacing: '0.32em',
                color: 'oklch(0.72 0.12 65)',
                textTransform: 'uppercase',
                fontWeight: 600,
              }}
            >
              {t('cta.beginJourney')}
            </p>
            <div style={{ width: '28px', height: '1px', background: 'oklch(0.62 0.22 250 / 0.45)' }} />
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-playfair)',
              fontSize: 'clamp(34px, 5vw, 68px)',
              fontWeight: 700,
              lineHeight: 1.06,
              color: 'oklch(0.96 0.004 80)',
              marginBottom: '20px',
              letterSpacing: '-0.03em',
            }}
          >
            {t('cta.worldSpeaks')}
            <br />
            <span style={{ color: 'oklch(0.72 0.12 65)' }}>{t('cta.willYouListen')}</span>
          </h2>

          <p
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: 'clamp(15px, 1.5vw, 19px)',
              lineHeight: 1.72,
              color: 'oklch(0.56 0.006 80)',
              maxWidth: '520px',
              margin: '0 auto 52px',
              fontWeight: 400,
            }}
          >
            {t('cta.thousands')}
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center" style={{ gap: '16px' }}>
            <FireButton variant="fire" href="/register" onClick={() => handleClick('/register')}>
              {t('cta.chartCourse')}
            </FireButton>
            <FireButton variant="ice" href="/login" onClick={() => handleClick('/login')}>
              {t('cta.continueJourney')}
            </FireButton>
          </div>

          <p
            style={{
              fontFamily: 'var(--font-playfair)',
              fontSize: '13px',
              letterSpacing: '0.14em',
              color: 'oklch(0.72 0.12 65 / 0.8)',
              marginTop: '32px',
              textTransform: 'uppercase',
              fontWeight: 700,
            }}
          >
            {t('cta.freeToStart')}
          </p>
        </div>

        {/* Footer */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            maxWidth: '1200px',
            margin: '80px auto 0',
            paddingTop: '36px',
            borderTop: '1px solid oklch(1 0 0 / 0.06)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-playfair)',
              fontSize: '17px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: 'oklch(0.94 0.004 80)',
            }}
          >
            GLOSSA
          </span>
          <p
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: '12px',
              letterSpacing: '0.12em',
              color: 'oklch(0.50 0.006 80)',
              textTransform: 'uppercase',
            }}
          >
            {t('cta.copyright')}
          </p>
          <div className="flex items-center gap-6">
            {[t('cta.privacy'), t('cta.terms'), t('cta.contact')].map((link) => (
              <a
                key={link}
                href="#"
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '12px',
                  letterSpacing: '0.12em',
                  color: 'oklch(0.50 0.006 80)',
                  textTransform: 'uppercase',
                  transition: 'color 0.2s',
                  textDecoration: 'none',
                  fontWeight: 500,
                }}
                onMouseEnter={(e) => ((e.target as HTMLElement).style.color = 'oklch(0.72 0.12 65)')}
                onMouseLeave={(e) => ((e.target as HTMLElement).style.color = 'oklch(0.50 0.006 80)')}
              >
                {link}
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

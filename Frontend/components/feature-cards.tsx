'use client'

import { useState, useEffect, useRef } from 'react'
import { useLocale } from '@/lib/locale-context'

interface Feature {
  id: string
  icon: React.ReactNode
  labelKey: string
  headlineKey: string
  bodyKey: string
  detailKey: string
  stat: string
  statLabelKey: string
}

// SVG icons: Neuron, Passport, Compass (travel)
function NeuronIcon() {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="32" cy="32" r="6" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="10" cy="18" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="54" cy="18" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="10" cy="46" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="54" cy="46" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="32" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="32" cy="56" r="3" stroke="currentColor" strokeWidth="1.5" />
      <line x1="26.3" y1="28.8" x2="13.5" y2="21" stroke="currentColor" strokeWidth="1.2" />
      <line x1="37.7" y1="28.8" x2="50.5" y2="21" stroke="currentColor" strokeWidth="1.2" />
      <line x1="26.3" y1="35.2" x2="13.5" y2="43" stroke="currentColor" strokeWidth="1.2" />
      <line x1="37.7" y1="35.2" x2="50.5" y2="43" stroke="currentColor" strokeWidth="1.2" />
      <line x1="32" y1="26" x2="32" y2="11" stroke="currentColor" strokeWidth="1.2" />
      <line x1="32" y1="38" x2="32" y2="53" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="19" cy="10" r="2" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="45" cy="10" r="2" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="6" cy="32" r="2" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="58" cy="32" r="2" stroke="currentColor" strokeWidth="1.2" />
      <line x1="12.8" y1="20.5" x2="20.5" y2="11.5" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <line x1="51.2" y1="20.5" x2="43.5" y2="11.5" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <line x1="8" y1="32" x2="14" y2="22" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <line x1="56" y1="32" x2="50" y2="22" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    </svg>
  )
}

function PassportIcon() {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="10" y="6" width="44" height="52" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <rect x="16" y="12" width="32" height="22" rx="2" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="32" cy="23" r="6" stroke="currentColor" strokeWidth="1.2" />
      <path d="M22 23 Q32 16 42 23" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <path d="M22 23 Q32 30 42 23" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <line x1="16" y1="40" x2="48" y2="40" stroke="currentColor" strokeWidth="1.2" />
      <line x1="16" y1="46" x2="40" y2="46" stroke="currentColor" strokeWidth="1.2" />
      <line x1="16" y1="52" x2="32" y2="52" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

function CompassIcon() {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="3" fill="currentColor" />
      <polygon points="32,12 36,30 32,28 28,30" fill="currentColor" opacity="0.9" />
      <polygon points="32,52 28,34 32,36 36,34" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <line x1="32" y1="6" x2="32" y2="10" stroke="currentColor" strokeWidth="1.5" />
      <line x1="32" y1="54" x2="32" y2="58" stroke="currentColor" strokeWidth="1.5" />
      <line x1="6" y1="32" x2="10" y2="32" stroke="currentColor" strokeWidth="1.5" />
      <line x1="54" y1="32" x2="58" y2="32" stroke="currentColor" strokeWidth="1.5" />
      <text x="32" y="18" textAnchor="middle" fontSize="5" fill="currentColor" fontFamily="serif">N</text>
    </svg>
  )
}

const features: Feature[] = [
  {
    id: 'memory',
    icon: <NeuronIcon />,
    labelKey: 'features.memory.label',
    headlineKey: 'features.memory.headline',
    bodyKey: 'features.memory.body',
    detailKey: 'features.memory.detail',
    stat: '94%',
    statLabelKey: 'features.memory.statLabel',
  },
  {
    id: 'passport',
    icon: <PassportIcon />,
    labelKey: 'features.passport.label',
    headlineKey: 'features.passport.headline',
    bodyKey: 'features.passport.body',
    detailKey: 'features.passport.detail',
    stat: '3',
    statLabelKey: 'features.passport.statLabel',
  },
  {
    id: 'journey',
    icon: <CompassIcon />,
    labelKey: 'features.journey.label',
    headlineKey: 'features.journey.headline',
    bodyKey: 'features.journey.body',
    detailKey: 'features.journey.detail',
    stat: '∞',
    statLabelKey: 'features.journey.statLabel',
  },
]

export function FeatureCards() {
  const { t } = useLocale()
  const [hovered, setHovered] = useState<string | null>(null)
  const [visible, setVisible] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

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

  return (
    <section
      ref={sectionRef}
      style={{
        background: 'oklch(0.06 0.006 260)',
        padding: 'clamp(80px, 10vw, 140px) clamp(24px, 6vw, 80px)',
      }}
    >
      {/* Section header */}
      <div
        className="flex items-center gap-6 mb-16 text-reveal"
        data-reveal
        style={{ maxWidth: '1200px', margin: '0 auto 64px' }}
      >
        <div
          style={{
            width: '40px',
            height: '1px',
            background: 'oklch(0.72 0.12 65 / 0.5)',
          }}
        />
        <p
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '11px',
            letterSpacing: '0.4em',
            color: 'oklch(0.72 0.12 65)',
            textTransform: 'uppercase',
          }}
        >
          {t('features.sectionTitle')}
        </p>
      </div>

      {/* Cards container — with staggered entrance */}
      <div
        className="flex flex-col md:flex-row reveal-stagger"
        data-reveal-stagger
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          gap: '2px',
        }}
      >
        {features.map((feat) => {
          const isHovered = hovered === feat.id

          return (
            <div
              key={feat.id}
              role="article"
              onMouseEnter={() => setHovered(feat.id)}
              onMouseLeave={() => setHovered(null)}
              style={{
                flex: isHovered ? '3' : '1',
                minWidth: '0',
                transition: 'flex 0.55s cubic-bezier(0.23, 1, 0.32, 1)',
                cursor: 'default',
                position: 'relative',
                overflow: 'hidden',
                background: isHovered
                  ? 'oklch(0.10 0.010 260)'
                  : 'oklch(0.09 0.008 260)',
                border: `1px solid ${isHovered ? 'oklch(0.72 0.12 65 / 0.25)' : 'oklch(1 0 0 / 0.06)'}`,
                padding: 'clamp(28px, 4vw, 48px) clamp(20px, 3vw, 40px)',
                minHeight: 'clamp(380px, 45vw, 560px)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              {/* Top: icon + label */}
              <div>
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    color: isHovered ? 'oklch(0.72 0.12 65)' : 'oklch(0.55 0.01 80)',
                    transition: 'color 0.4s ease',
                    marginBottom: '24px',
                  }}
                >
                  {feat.icon}
                </div>

                <p
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: '10px',
                    letterSpacing: '0.28em',
                    color: isHovered ? 'oklch(0.72 0.12 65)' : 'oklch(0.55 0.01 80)',
                    textTransform: 'uppercase',
                    marginBottom: '20px',
                    transition: 'color 0.35s ease',
                    fontWeight: 600,
                  }}
                >
                  {t(feat.labelKey)}
                </p>

                <h3
                  style={{
                    fontFamily: 'var(--font-playfair)',
                    fontSize: isHovered
                      ? 'clamp(20px, 2.2vw, 30px)'
                      : 'clamp(17px, 1.8vw, 24px)',
                    fontWeight: 700,
                    lineHeight: 1.18,
                    color: 'oklch(0.94 0.004 80)',
                    marginBottom: '20px',
                    letterSpacing: '-0.02em',
                    transition: 'font-size 0.4s ease',
                  }}
                >
                  {t(feat.headlineKey)}
                </h3>

                {/* Body — only visible when hovered */}
                <div
                  style={{
                    maxHeight: isHovered ? '300px' : '0',
                    overflow: 'hidden',
                    transition: 'max-height 0.55s cubic-bezier(0.23, 1, 0.32, 1)',
                  }}
                >
                  <p
                    style={{
                      fontFamily: 'var(--font-cormorant)',
                      fontSize: 'clamp(14px, 1.2vw, 16px)',
                      lineHeight: 1.75,
                      color: 'oklch(0.68 0.008 80 / 0.9)',
                      marginBottom: '16px',
                      fontWeight: 400,
                    }}
                  >
                    {t(feat.bodyKey)}
                  </p>
                  <p
                    style={{
                      fontFamily: 'var(--font-cormorant)',
                      fontSize: 'clamp(12px, 1vw, 14px)',
                      lineHeight: 1.65,
                      color: 'oklch(0.58 0.008 80 / 0.75)',
                    }}
                  >
                    {t(feat.detailKey)}
                  </p>
                </div>
              </div>

              {/* Bottom: stat */}
              <div
                style={{
                  borderTop: `1px solid ${isHovered ? 'oklch(0.62 0.22 250 / 0.2)' : 'oklch(1 0 0 / 0.06)'}`,
                  paddingTop: '24px',
                  transition: 'border-color 0.35s ease',
                  marginTop: '32px',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-playfair)',
                    fontSize: 'clamp(28px, 3.5vw, 48px)',
                    fontWeight: 700,
                    color: isHovered
                      ? 'oklch(0.72 0.12 65)'
                      : 'oklch(0.50 0.01 80)',
                    lineHeight: 1,
                    letterSpacing: '-0.02em',
                    transition: 'color 0.4s ease',
                  }}
                >
                  {feat.stat}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: '11px',
                    letterSpacing: '0.18em',
                    color: 'oklch(0.55 0.01 80)',
                    textTransform: 'uppercase',
                    marginTop: '6px',
                    fontWeight: 500,
                  }}
                >
                  {t(feat.statLabelKey)}
                </div>
              </div>

              {/* Blue accent line on hover */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '2px',
                  height: isHovered ? '100%' : '0%',
                  background: 'oklch(0.72 0.12 65)',
                  transition: 'height 0.55s cubic-bezier(0.23, 1, 0.32, 1)',
                }}
              />
            </div>
          )
        })}
      </div>

      {/* Section below: How It Works */}
      <div
        className="reveal-on-scroll"
        data-reveal
        style={{
          maxWidth: '1200px',
          margin: '100px auto 0',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '48px',
        }}
      >
        {/* Left: manifesto */}
        <div style={{ gridColumn: 'span 1' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              marginBottom: '32px',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '1px',
                background: 'oklch(0.72 0.12 65 / 0.5)',
              }}
            />
            <p
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontSize: '11px',
                letterSpacing: '0.4em',
                color: 'oklch(0.72 0.12 65)',
                textTransform: 'uppercase',
              }}
            >
              {t('features.philosophyLabel')}
            </p>
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-playfair)',
              fontSize: 'clamp(28px, 3.5vw, 48px)',
              fontWeight: 700,
              lineHeight: 1.15,
              color: 'oklch(0.93 0.025 85)',
              marginBottom: '24px',
            }}
          >
            {t('features.philosophyHeadline')}{' '}
            <span style={{ color: 'oklch(0.72 0.12 65)' }}>{t('features.philosophyAccent')}</span>
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: 'clamp(15px, 1.4vw, 19px)',
              lineHeight: 1.75,
              color: 'oklch(0.65 0.01 80 / 0.85)',
            }}
          >
            {t('features.philosophyBody')}
          </p>
        </div>

        {/* Right: steps */}
        <div
          className="reveal-stagger"
          data-reveal-stagger
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '28px',
          }}
        >
          {[
            {
              n: '01',
              titleKey: 'features.step1Title',
              descKey: 'features.step1Desc',
            },
            {
              n: '02',
              titleKey: 'features.step2Title',
              descKey: 'features.step2Desc',
            },
            {
              n: '03',
              titleKey: 'features.step3Title',
              descKey: 'features.step3Desc',
            },
            {
              n: '04',
              titleKey: 'features.step4Title',
              descKey: 'features.step4Desc',
            },
          ].map((step) => (
            <div
              key={step.n}
              className="flex items-start gap-5"
              style={{
                paddingBottom: '28px',
                borderBottom: '1px solid oklch(1 0 0 / 0.06)',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-playfair)',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: 'oklch(0.72 0.12 65)',
                  letterSpacing: '0.1em',
                  minWidth: '28px',
                  paddingTop: '3px',
                }}
              >
                {step.n}
              </span>
              <div>
                <p
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: '16px',
                    fontWeight: 600,
                    color: 'oklch(0.88 0.01 80)',
                    marginBottom: '5px',
                    letterSpacing: '0.02em',
                  }}
                >
                  {t(step.titleKey)}
                </p>
                <p
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: '14px',
                    lineHeight: 1.6,
                    color: 'oklch(0.52 0.01 80)',
                  }}
                >
                  {t(step.descKey)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

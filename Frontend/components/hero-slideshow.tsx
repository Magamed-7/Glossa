'use client'

import Image from 'next/image'
import { useLocale } from '@/lib/locale-context'
import { LOCALES } from '@/lib/i18n'

const slides = [
  {
    src: '/images/tajikistan.png',
    countryKey: 'hero.country.tajikistan',
    tag: 'hero.tag1',
    headline: 'hero.headline1',
    sub: 'hero.sub1',
    accent: 'oklch(0.72 0.12 65)',
    accentHex: '#c88600',
  },
  {
    src: '/images/russia.png',
    countryKey: 'hero.country.russia',
    tag: 'hero.tag2',
    headline: 'hero.headline2',
    sub: 'hero.sub2',
    accent: 'oklch(0.82 0.09 72)',
    accentHex: '#d4a042',
  },
  {
    src: '/images/uk.png',
    countryKey: 'hero.country.unitedKingdom',
    tag: 'hero.tag3',
    headline: 'hero.headline3',
    sub: 'hero.sub3',
    accent: 'oklch(0.88 0.06 80)',
    accentHex: '#e8c882',
  },
]

interface HeroSlideshowProps {
  visible: boolean
}

/* Shared navbar — fixed at top, only rendered once */
function Navbar() {
  const { locale, setLocale, t } = useLocale()

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between"
      style={{
        padding: '20px clamp(24px, 6vw, 80px)',
        background: 'linear-gradient(to bottom, oklch(0.05 0.008 260 / 0.85) 0%, transparent 100%)',
        backdropFilter: 'blur(0px)',
      }}
      aria-label="Main navigation"
    >
      <div
        style={{
          fontFamily: 'var(--font-playfair)',
          fontSize: '22px',
          fontWeight: 800,
          letterSpacing: '0.14em',
          color: 'oklch(0.95 0.010 82)',
        }}
      >
        GLOSSA
      </div>

      <div className="hidden md:flex items-center gap-8">
        {[
          { label: t('nav.features'), href: '/features' },
          { label: t('nav.howItWorks'), href: '/how-it-works' },
          { label: t('nav.pricing'), href: '/pricing' },
          { label: t('nav.about'), href: '/about' },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '15px',
            letterSpacing: '0.12em',
            color: 'oklch(0.68 0.010 82)',
            textDecoration: 'none',
            fontWeight: 500,
            transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = 'oklch(0.95 0.010 82)')}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = 'oklch(0.68 0.010 82)')}
          >
            {item.label}
          </a>
        ))}
      </div>

      <div className="flex items-center gap-3">
        {/* Language pill buttons */}
        <div className="flex items-center gap-1">
          {LOCALES.map((loc) => (
            <button
              key={loc.value}
              onClick={() => setLocale(loc.value)}
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontSize: '13px',
                fontStyle: 'italic',
                letterSpacing: '0.3em',
                color: loc.value === locale ? 'oklch(0.72 0.12 65)' : 'oklch(0.55 0.010 82)',
                background: 'none',
                border: loc.value === locale ? '1px solid oklch(0.72 0.12 65)' : '1px solid transparent',
                cursor: 'pointer',
                padding: '6px 12px',
                textTransform: 'uppercase',
                fontWeight: loc.value === locale ? 700 : 500,
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                if (loc.value !== locale) (e.target as HTMLElement).style.color = 'oklch(0.78 0.010 82)'
              }}
              onMouseLeave={(e) => {
                if (loc.value !== locale) (e.target as HTMLElement).style.color = 'oklch(0.55 0.010 82)'
              }}
            >
              {loc.value.toUpperCase()}
            </button>
          ))}
        </div>

        <a
          href="/login"
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '14px',
            letterSpacing: '0.12em',
            color: 'oklch(0.68 0.010 82)',
            textDecoration: 'none',
            fontWeight: 500,
            transition: 'color 0.2s',
            padding: '10px 4px',
            textTransform: 'uppercase',
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'oklch(0.88 0.10 72)')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'oklch(0.68 0.010 82)')}
        >
          {t('nav.signIn')}
        </a>
        <a
          href="/register"
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '14px',
            letterSpacing: '0.14em',
            color: 'oklch(0.07 0.008 265)',
            background: 'oklch(0.72 0.12 65)',
            padding: '10px 26px',
            fontWeight: 700,
            borderRadius: '3px',
            textDecoration: 'none',
            transition: 'background 0.2s, transform 0.15s',
            display: 'inline-block',
            textTransform: 'uppercase',
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement
            el.style.background = 'oklch(0.80 0.10 65)'
            el.style.transform = 'translateY(-1px)'
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement
            el.style.background = 'oklch(0.72 0.12 65)'
            el.style.transform = 'translateY(0)'
          }}
        >
          {t('nav.begin')}
        </a>
      </div>
    </nav>
  )
}

function SlideSection({
  slide,
  index,
  t,
}: {
  slide: (typeof slides)[number]
  index: number
  t: (key: string) => string
}) {
  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ height: '100svh' }}
      aria-label={`${t(slide.countryKey)} — ${t(slide.tag)}`}
    >
      {/* Background photo — with slow zoom reveal */}
      <div className="absolute inset-0 image-reveal" data-reveal>
        <Image
          src={slide.src}
          alt={`Landmark in ${t(slide.countryKey)}`}
          fill
          priority={index === 0}
          className="object-cover"
        />
      </div>

      {/* Overlays — left vignette + bottom fade */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(105deg, oklch(0.04 0.010 260 / 0.82) 0%, oklch(0.04 0.010 260 / 0.48) 45%, oklch(0.04 0.010 260 / 0.18) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, oklch(0.04 0.010 260 / 0.9) 0%, transparent 38%)',
        }}
      />

      {/* Slide content — with staggered text reveal */}
      <div
        className="absolute inset-0 z-10 flex items-center"
        style={{ paddingLeft: 'clamp(28px, 8vw, 120px)', paddingTop: '80px' }}
      >
        <div style={{ maxWidth: '600px' }}>
          {/* Tag pill */}
          <div
            className="text-reveal"
            data-reveal
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '24px',
              transitionDelay: '0.2s',
            }}
          >
            <div
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: slide.accent,
              }}
            />
            <span
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: '12px',
              letterSpacing: '0.34em',
              color: slide.accent,
              textTransform: 'uppercase',
              fontWeight: 600,
              fontStyle: 'italic',
            }}
          >
            {t(slide.tag)}
          </span>
        </div>

          {/* Headline — with blur reveal */}
          <h2
            className="text-reveal"
            data-reveal
            style={{
              fontFamily: 'var(--font-playfair)',
              fontSize: 'clamp(36px, 5.2vw, 78px)',
              fontWeight: 800,
              lineHeight: 1.06,
              color: 'oklch(0.96 0.012 82)',
              marginBottom: '24px',
              whiteSpace: 'pre-line',
              letterSpacing: '-0.01em',
              transitionDelay: '0.4s',
            }}
          >
            {t(slide.headline)}
          </h2>

          {/* Body — with blur reveal */}
          <p
            className="text-reveal"
            data-reveal
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: 'clamp(17px, 1.6vw, 22px)',
              lineHeight: 1.65,
              color: 'oklch(0.80 0.010 82 / 0.88)',
              maxWidth: '500px',
              fontWeight: 400,
              transitionDelay: '0.6s',
            }}
          >
            {t(slide.sub)}
          </p>

          {/* Scroll cue — only on first slide */}
          {index === 0 && (
            <div
              className="text-reveal"
              data-reveal
              style={{
                marginTop: '48px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transitionDelay: '1s',
              }}
            >
              <div
                style={{
                  width: '1px',
                  height: '36px',
                  background: `linear-gradient(to bottom, ${slide.accentHex}88, transparent)`,
                }}
              />
              <span
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontSize: '12px',
                letterSpacing: '0.28em',
                color: 'oklch(0.55 0.010 82)',
                textTransform: 'uppercase',
                fontWeight: 500,
                fontStyle: 'italic',
              }}
              >
                {t('hero.scrollCue')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Country label — bottom right */}
      <div
        className="absolute z-10 text-reveal"
        data-reveal
        style={{
          bottom: '40px',
          right: 'clamp(28px, 6vw, 80px)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          transitionDelay: '0.8s',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '12px',
            letterSpacing: '0.30em',
            color: 'oklch(0.62 0.010 82 / 0.7)',
            textTransform: 'uppercase',
            fontWeight: 600,
          }}
        >
          {t(slide.countryKey)}
        </span>
        <div style={{ width: '28px', height: '1px', background: slide.accent, opacity: 0.7 }} />
        <span
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '12px',
            letterSpacing: '0.15em',
            color: 'oklch(0.55 0.010 82 / 0.65)',
            fontWeight: 500,
          }}
        >
          {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
        </span>
      </div>

      {/* Accent line at bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 z-10"
        style={{ height: '2px', background: `${slide.accentHex}28` }}
      />
    </section>
  )
}

export function HeroSlideshow({ visible }: HeroSlideshowProps) {
  const { t } = useLocale()
  return (
    <div
      style={{
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.6s ease',
        scrollSnapType: 'y proximity',
        overflowY: 'auto',
        height: '100vh',
      }}
    >
      <Navbar />
      {slides.map((slide, i) => (
        <div key={slide.countryKey} style={{ scrollSnapAlign: 'start' }}>
          <SlideSection slide={slide} index={i} t={t} />
        </div>
      ))}
    </div>
  )
}

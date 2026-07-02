'use client'

import { useLocale } from '@/lib/locale-context'
import { LOCALES } from '@/lib/i18n'
import { useState } from 'react'
import Link from 'next/link'

function PageNav() {
  const { locale, setLocale, t } = useLocale()
  const [langOpen, setLangOpen] = useState(false)

  return (
    <nav
      className="flex items-center justify-between"
      style={{
        padding: '20px clamp(24px, 6vw, 80px)',
        background: 'linear-gradient(to bottom, oklch(0.05 0.008 260 / 0.95) 0%, oklch(0.06 0.006 260) 100%)',
        borderBottom: '1px solid oklch(1 0 0 / 0.06)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backdropFilter: 'blur(12px)',
      }}
    >
      <Link href="/" style={{ fontFamily: 'var(--font-playfair)', fontSize: '22px', fontWeight: 800, letterSpacing: '0.14em', color: 'oklch(0.95 0.010 82)', textDecoration: 'none' }}>
        GLOSSA
      </Link>
      <div className="hidden md:flex items-center gap-8">
        {[
          { label: t('nav.features'), href: '/features' },
          { label: t('nav.howItWorks'), href: '/how-it-works' },
          { label: t('nav.pricing'), href: '/pricing' },
          { label: t('nav.about'), href: '/about' },
        ].map((item) => (
          <Link key={item.href} href={item.href} style={{ fontFamily: 'var(--font-cormorant)', fontSize: '15px', letterSpacing: '0.12em', color: item.href === '/features' ? 'oklch(0.95 0.010 82)' : 'oklch(0.68 0.010 82)', textDecoration: 'none', fontWeight: item.href === '/features' ? 600 : 500, transition: 'color 0.2s' }}>
            {item.label}
          </Link>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <div className="relative">
          <button onClick={() => setLangOpen(!langOpen)} className="flex items-center gap-1.5" style={{ fontFamily: 'var(--font-cormorant)', fontSize: '13px', letterSpacing: '0.1em', color: 'oklch(0.78 0.010 82)', background: 'none', border: 'none', cursor: 'pointer', padding: '8px 10px', textTransform: 'uppercase', fontWeight: 600 }}>
            {LOCALES.find((l) => l.value === locale)?.flag} {locale.toUpperCase()}
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ opacity: 0.5 }}><path d="M2 4L5 7L8 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          </button>
          {langOpen && (
            <div className="absolute right-0 top-full mt-1 overflow-hidden" style={{ background: 'oklch(0.10 0.008 265)', border: '1px solid oklch(0.20 0.008 265)', borderRadius: '6px', boxShadow: '0 8px 32px oklch(0 0 0 / 0.4)', minWidth: '130px', zIndex: 100 }}>
              {LOCALES.map((loc) => (
                <button key={loc.value} onClick={() => { setLocale(loc.value); setLangOpen(false) }} className="flex items-center gap-2 w-full" style={{ fontFamily: 'var(--font-cormorant)', fontSize: '14px', letterSpacing: '0.06em', color: loc.value === locale ? 'oklch(0.72 0.12 65)' : 'oklch(0.68 0.010 82)', background: loc.value === locale ? 'oklch(0.72 0.12 65 / 0.08)' : 'transparent', border: 'none', cursor: 'pointer', padding: '10px 16px', textAlign: 'left', fontWeight: loc.value === locale ? 700 : 400 }}>
                  <span>{loc.flag}</span> {loc.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <Link href="/login" style={{ fontFamily: 'var(--font-cormorant)', fontSize: '14px', letterSpacing: '0.12em', color: 'oklch(0.68 0.010 82)', textDecoration: 'none', textTransform: 'uppercase', padding: '10px 4px' }}>
          {t('nav.signIn')}
        </Link>
        <Link href="/register" style={{ fontFamily: 'var(--font-cormorant)', fontSize: '14px', letterSpacing: '0.14em', color: 'oklch(0.07 0.008 265)', background: 'oklch(0.72 0.12 65)', padding: '10px 26px', fontWeight: 700, borderRadius: '3px', textDecoration: 'none', textTransform: 'uppercase' }}>
          {t('nav.begin')}
        </Link>
      </div>
    </nav>
  )
}

export default function FeaturesPage() {
  const { t } = useLocale()

  const features = [
    { titleKey: 'featuresPage.memoryTitle', descKey: 'featuresPage.memoryDesc', icon: '🧠', gradient: 'linear-gradient(135deg, oklch(0.72 0.12 65 / 0.08), transparent)' },
    { titleKey: 'featuresPage.storiesTitle', descKey: 'featuresPage.storiesDesc', icon: '📖', gradient: 'linear-gradient(135deg, oklch(0.82 0.09 72 / 0.08), transparent)' },
    { titleKey: 'featuresPage.duelsTitle', descKey: 'featuresPage.duelsDesc', icon: '⚔️', gradient: 'linear-gradient(135deg, oklch(0.62 0.22 250 / 0.06), transparent)' },
    { titleKey: 'featuresPage.grammarTitle', descKey: 'featuresPage.grammarDesc', icon: '📝', gradient: 'linear-gradient(135deg, oklch(0.72 0.12 65 / 0.06), transparent)' },
    { titleKey: 'featuresPage.threeLangsTitle', descKey: 'featuresPage.threeLangsDesc', icon: '🌍', gradient: 'linear-gradient(135deg, oklch(0.82 0.09 72 / 0.06), transparent)' },
  ]

  return (
    <div style={{ background: 'oklch(0.06 0.006 260)', minHeight: '100vh' }}>
      <PageNav />

      {/* Hero */}
      <section style={{ position: 'relative', padding: 'clamp(80px, 12vw, 160px) clamp(24px, 6vw, 80px)', textAlign: 'center', overflow: 'hidden' }}>
        <div aria-hidden="true" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '60vw', height: '60vw', borderRadius: '50%', background: 'radial-gradient(circle, oklch(0.72 0.12 65 / 0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div aria-hidden="true" style={{ position: 'absolute', top: 0, left: 'clamp(24px, 6vw, 80px)', right: 'clamp(24px, 6vw, 80px)', height: '1px', background: 'linear-gradient(to right, transparent, oklch(0.72 0.12 65 / 0.2), transparent)' }} />
        <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '11px', letterSpacing: '0.4em', color: 'oklch(0.72 0.12 65)', textTransform: 'uppercase', marginBottom: '24px', position: 'relative' }}>
          {t('featuresPage.title')}
        </p>
        <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 800, color: 'oklch(0.95 0.012 82)', lineHeight: 1.1, letterSpacing: '-0.02em', maxWidth: '700px', margin: '0 auto', position: 'relative' }}>
          {t('featuresPage.subtitle')}
        </h1>
      </section>

      {/* Features */}
      <section style={{ padding: '0 clamp(24px, 6vw, 80px) clamp(80px, 10vw, 140px)', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2px' }}>
          {features.map((f, i) => (
            <div key={i} style={{ background: f.gradient, border: '1px solid oklch(1 0 0 / 0.06)', padding: 'clamp(36px, 4vw, 52px)', transition: 'border-color 0.3s, transform 0.3s' }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.25)'; e.currentTarget.style.transform = 'translateY(-4px)' }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'oklch(1 0 0 / 0.06)'; e.currentTarget.style.transform = 'translateY(0)' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '12px', background: 'oklch(0.72 0.12 65 / 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px', fontSize: '28px' }}>
                {f.icon}
              </div>
              <h3 style={{ fontFamily: 'var(--font-playfair)', fontSize: '22px', fontWeight: 700, color: 'oklch(0.94 0.004 80)', marginBottom: '14px', letterSpacing: '-0.01em' }}>
                {t(f.titleKey)}
              </h3>
              <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '16px', lineHeight: 1.75, color: 'oklch(0.65 0.008 80)' }}>
                {t(f.descKey)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ position: 'relative', padding: 'clamp(80px, 12vw, 140px) clamp(24px, 6vw, 80px)', textAlign: 'center', borderTop: '1px solid oklch(1 0 0 / 0.06)', overflow: 'hidden' }}>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 40% at 50% 50%, oklch(0.62 0.22 250 / 0.04) 0%, transparent 72%)', pointerEvents: 'none' }} />
        <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 700, color: 'oklch(0.95 0.012 82)', marginBottom: '16px', position: 'relative' }}>
          {t('featuresPage.ctaTitle')}
        </h2>
        <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '18px', color: 'oklch(0.65 0.008 80)', marginBottom: '40px', position: 'relative' }}>
          {t('featuresPage.ctaDesc')}
        </p>
        <Link href="/register" style={{ fontFamily: 'var(--font-playfair)', fontSize: '14px', letterSpacing: '0.06em', fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg, #ff6a00, #ee0979)', padding: '16px 48px', borderRadius: '6px', textDecoration: 'none', display: 'inline-block', position: 'relative', boxShadow: '0 4px 24px rgba(255, 106, 0, 0.3)', transition: 'transform 0.2s, box-shadow 0.25s' }}>
          {t('featuresPage.ctaBtn')}
        </Link>
      </section>
    </div>
  )
}

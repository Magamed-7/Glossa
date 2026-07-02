'use client'

import { useLocale } from '@/lib/locale-context'
import { LOCALES } from '@/lib/i18n'
import { useState } from 'react'
import Link from 'next/link'

function PageNav() {
  const { locale, setLocale, t } = useLocale()
  const [langOpen, setLangOpen] = useState(false)

  return (
    <nav className="flex items-center justify-between" style={{ padding: '20px clamp(24px, 6vw, 80px)', background: 'linear-gradient(to bottom, oklch(0.05 0.008 260 / 0.95) 0%, oklch(0.06 0.006 260) 100%)', borderBottom: '1px solid oklch(1 0 0 / 0.06)', position: 'sticky', top: 0, zIndex: 50, backdropFilter: 'blur(12px)' }}>
      <Link href="/" style={{ fontFamily: 'var(--font-playfair)', fontSize: '22px', fontWeight: 800, letterSpacing: '0.14em', color: 'oklch(0.95 0.010 82)', textDecoration: 'none' }}>GLOSSA</Link>
      <div className="hidden md:flex items-center gap-8">
        {[{ label: t('nav.features'), href: '/features' }, { label: t('nav.howItWorks'), href: '/how-it-works' }, { label: t('nav.pricing'), href: '/pricing' }, { label: t('nav.about'), href: '/about' }].map((item) => (
          <Link key={item.href} href={item.href} style={{ fontFamily: 'var(--font-cormorant)', fontSize: '15px', letterSpacing: '0.12em', color: item.href === '/about' ? 'oklch(0.95 0.010 82)' : 'oklch(0.68 0.010 82)', textDecoration: 'none', fontWeight: item.href === '/about' ? 600 : 500 }}>{item.label}</Link>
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
                <button key={loc.value} onClick={() => { setLocale(loc.value); setLangOpen(false) }} className="flex items-center gap-2 w-full" style={{ fontFamily: 'var(--font-cormorant)', fontSize: '14px', color: loc.value === locale ? 'oklch(0.72 0.12 65)' : 'oklch(0.68 0.010 82)', background: loc.value === locale ? 'oklch(0.72 0.12 65 / 0.08)' : 'transparent', border: 'none', cursor: 'pointer', padding: '10px 16px', textAlign: 'left', fontWeight: loc.value === locale ? 700 : 400 }}>
                  <span>{loc.flag}</span> {loc.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <Link href="/login" style={{ fontFamily: 'var(--font-cormorant)', fontSize: '14px', letterSpacing: '0.12em', color: 'oklch(0.68 0.010 82)', textDecoration: 'none', textTransform: 'uppercase', padding: '10px 4px' }}>{t('nav.signIn')}</Link>
        <Link href="/register" style={{ fontFamily: 'var(--font-cormorant)', fontSize: '14px', letterSpacing: '0.14em', color: 'oklch(0.07 0.008 265)', background: 'oklch(0.72 0.12 65)', padding: '10px 26px', fontWeight: 700, borderRadius: '3px', textDecoration: 'none', textTransform: 'uppercase' }}>{t('nav.begin')}</Link>
      </div>
    </nav>
  )
}

export default function AboutPage() {
  const { t } = useLocale()

  const values = [
    { titleKey: 'aboutPage.value1Title', descKey: 'aboutPage.value1Desc', icon: '🏛️', gradient: 'linear-gradient(135deg, oklch(0.72 0.12 65 / 0.08), transparent)' },
    { titleKey: 'aboutPage.value2Title', descKey: 'aboutPage.value2Desc', icon: '🔬', gradient: 'linear-gradient(135deg, oklch(0.62 0.22 250 / 0.06), transparent)' },
    { titleKey: 'aboutPage.value3Title', descKey: 'aboutPage.value3Desc', icon: '🤝', gradient: 'linear-gradient(135deg, oklch(0.82 0.09 72 / 0.06), transparent)' },
  ]

  const languages = [
    { nameKey: 'aboutPage.lang1Name', descKey: 'aboutPage.lang1Desc', flag: '🇹🇯', gradient: 'linear-gradient(135deg, oklch(0.72 0.12 65 / 0.1), oklch(0.72 0.12 65 / 0.02))' },
    { nameKey: 'aboutPage.lang2Name', descKey: 'aboutPage.lang2Desc', flag: '🇷🇺', gradient: 'linear-gradient(135deg, oklch(0.62 0.22 250 / 0.08), oklch(0.62 0.22 250 / 0.02))' },
    { nameKey: 'aboutPage.lang3Name', descKey: 'aboutPage.lang3Desc', flag: '🇬🇧', gradient: 'linear-gradient(135deg, oklch(0.82 0.09 72 / 0.08), oklch(0.82 0.09 72 / 0.02))' },
  ]

  return (
    <div style={{ background: 'oklch(0.06 0.006 260)', minHeight: '100vh' }}>
      <PageNav />

      {/* Hero */}
      <section style={{ position: 'relative', padding: 'clamp(80px, 12vw, 160px) clamp(24px, 6vw, 80px)', textAlign: 'center', overflow: 'hidden' }}>
        <div aria-hidden="true" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '60vw', height: '60vw', borderRadius: '50%', background: 'radial-gradient(circle, oklch(0.72 0.12 65 / 0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '11px', letterSpacing: '0.4em', color: 'oklch(0.72 0.12 65)', textTransform: 'uppercase', marginBottom: '24px', position: 'relative' }}>{t('aboutPage.title')}</p>
        <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 800, color: 'oklch(0.95 0.012 82)', lineHeight: 1.1, letterSpacing: '-0.02em', maxWidth: '700px', margin: '0 auto', position: 'relative' }}>{t('aboutPage.subtitle')}</h1>
      </section>

      {/* Mission */}
      <section style={{ padding: '0 clamp(24px, 6vw, 80px) clamp(80px, 10vw, 120px)', maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
        <div style={{ background: 'linear-gradient(135deg, oklch(0.09 0.008 260), oklch(0.10 0.010 260))', border: '1px solid oklch(1 0 0 / 0.06)', borderRadius: '12px', padding: 'clamp(40px, 5vw, 64px)' }}>
          <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, color: 'oklch(0.95 0.012 82)', marginBottom: '24px' }}>{t('aboutPage.missionTitle')}</h2>
          <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(16px, 1.5vw, 20px)', lineHeight: 1.8, color: 'oklch(0.65 0.008 80)' }}>{t('aboutPage.missionDesc')}</p>
        </div>
      </section>

      {/* Values */}
      <section style={{ padding: 'clamp(60px, 10vw, 100px) clamp(24px, 6vw, 80px)', borderTop: '1px solid oklch(1 0 0 / 0.06)', borderBottom: '1px solid oklch(1 0 0 / 0.06)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, color: 'oklch(0.95 0.012 82)', textAlign: 'center', marginBottom: '48px' }}>{t('aboutPage.valuesTitle')}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            {values.map((v, i) => (
              <div key={i} style={{ background: v.gradient, border: '1px solid oklch(1 0 0 / 0.06)', borderRadius: '12px', padding: 'clamp(32px, 4vw, 44px)', transition: 'border-color 0.3s, transform 0.3s' }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.2)'; e.currentTarget.style.transform = 'translateY(-4px)' }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'oklch(1 0 0 / 0.06)'; e.currentTarget.style.transform = 'translateY(0)' }}>
                <div style={{ width: '52px', height: '52px', borderRadius: '12px', background: 'oklch(0.72 0.12 65 / 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', fontSize: '26px' }}>{v.icon}</div>
                <h3 style={{ fontFamily: 'var(--font-playfair)', fontSize: '20px', fontWeight: 700, color: 'oklch(0.94 0.004 80)', marginBottom: '12px' }}>{t(v.titleKey)}</h3>
                <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '16px', lineHeight: 1.75, color: 'oklch(0.65 0.008 80)' }}>{t(v.descKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Languages */}
      <section style={{ padding: 'clamp(60px, 10vw, 100px) clamp(24px, 6vw, 80px)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, color: 'oklch(0.95 0.012 82)', textAlign: 'center', marginBottom: '48px' }}>{t('aboutPage.languagesTitle')}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            {languages.map((lang, i) => (
              <div key={i} style={{ background: lang.gradient, border: '1px solid oklch(1 0 0 / 0.06)', borderRadius: '12px', padding: 'clamp(36px, 4vw, 48px)', textAlign: 'center', transition: 'border-color 0.3s, transform 0.3s' }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.2)'; e.currentTarget.style.transform = 'translateY(-4px)' }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'oklch(1 0 0 / 0.06)'; e.currentTarget.style.transform = 'translateY(0)' }}>
                <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'oklch(0.72 0.12 65 / 0.08)', border: '1px solid oklch(0.72 0.12 65 / 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '36px' }}>{lang.flag}</div>
                <h3 style={{ fontFamily: 'var(--font-playfair)', fontSize: '22px', fontWeight: 700, color: 'oklch(0.94 0.004 80)', marginBottom: '12px' }}>{t(lang.nameKey)}</h3>
                <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '16px', lineHeight: 1.7, color: 'oklch(0.65 0.008 80)' }}>{t(lang.descKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ position: 'relative', padding: 'clamp(80px, 12vw, 140px) clamp(24px, 6vw, 80px)', textAlign: 'center', borderTop: '1px solid oklch(1 0 0 / 0.06)', overflow: 'hidden' }}>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 40% at 50% 50%, oklch(0.62 0.22 250 / 0.04) 0%, transparent 72%)', pointerEvents: 'none' }} />
        <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 700, color: 'oklch(0.95 0.012 82)', marginBottom: '16px', position: 'relative' }}>{t('aboutPage.ctaTitle')}</h2>
        <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '18px', color: 'oklch(0.65 0.008 80)', marginBottom: '40px', position: 'relative' }}>{t('aboutPage.ctaDesc')}</p>
        <Link href="/register" style={{ fontFamily: 'var(--font-playfair)', fontSize: '14px', letterSpacing: '0.06em', fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg, #ff6a00, #ee0979)', padding: '16px 48px', borderRadius: '6px', textDecoration: 'none', display: 'inline-block', position: 'relative', boxShadow: '0 4px 24px rgba(255, 106, 0, 0.3)' }}>{t('aboutPage.ctaBtn')}</Link>
      </section>
    </div>
  )
}

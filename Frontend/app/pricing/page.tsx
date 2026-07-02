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
          <Link key={item.href} href={item.href} style={{ fontFamily: 'var(--font-cormorant)', fontSize: '15px', letterSpacing: '0.12em', color: item.href === '/pricing' ? 'oklch(0.95 0.010 82)' : 'oklch(0.68 0.010 82)', textDecoration: 'none', fontWeight: item.href === '/pricing' ? 600 : 500 }}>{item.label}</Link>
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

export default function PricingPage() {
  const { t } = useLocale()

  const freeFeats = [t('pricingPage.freeFeat1'), t('pricingPage.freeFeat2'), t('pricingPage.freeFeat3'), t('pricingPage.freeFeat4'), t('pricingPage.freeFeat5')]
  const monthlyFeats = [t('pricingPage.monthlyFeat1'), t('pricingPage.monthlyFeat2'), t('pricingPage.monthlyFeat3'), t('pricingPage.monthlyFeat4'), t('pricingPage.monthlyFeat5'), t('pricingPage.monthlyFeat6')]
  const annualFeats = [t('pricingPage.annualFeat1'), t('pricingPage.annualFeat2'), t('pricingPage.annualFeat3')]

  const PlanCard = ({ nameKey, price, currencyKey, descKey, feats, popular, btnStyle }: { nameKey: string; price: string; currencyKey: string; descKey: string; feats: string[]; popular?: boolean; btnStyle: React.CSSProperties }) => (
    <div style={{ background: popular ? 'linear-gradient(180deg, oklch(0.10 0.010 260), oklch(0.09 0.008 260))' : 'oklch(0.09 0.008 260)', border: popular ? '1px solid oklch(0.72 0.12 65 / 0.3)' : '1px solid oklch(1 0 0 / 0.06)', padding: 'clamp(36px, 4vw, 52px)', display: 'flex', flexDirection: 'column', position: 'relative', borderRadius: '8px' }}>
      {popular && <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg, oklch(0.72 0.12 65), oklch(0.82 0.09 72))', padding: '5px 20px', borderRadius: '20px', boxShadow: '0 2px 12px oklch(0.72 0.12 65 / 0.3)' }}><span style={{ fontFamily: 'var(--font-cormorant)', fontSize: '11px', letterSpacing: '0.2em', color: '#fff', textTransform: 'uppercase', fontWeight: 600 }}>{t('pricingPage.popular')}</span></div>}
      <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '11px', letterSpacing: '0.3em', color: 'oklch(0.72 0.12 65)', textTransform: 'uppercase', marginBottom: '16px' }}>{t(nameKey)}</p>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '8px' }}>
        <span style={{ fontFamily: 'var(--font-playfair)', fontSize: '52px', fontWeight: 800, color: 'oklch(0.95 0.012 82)', lineHeight: 1 }}>{price}</span>
        <span style={{ fontFamily: 'var(--font-cormorant)', fontSize: '15px', color: 'oklch(0.55 0.008 80)' }}>{t(currencyKey)}</span>
      </div>
      <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '15px', color: 'oklch(0.65 0.008 80)', marginBottom: '32px' }}>{t(descKey)}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '36px', flex: 1 }}>
        {feats.map((f, i) => (
          <div key={i} className="flex items-start gap-3">
            <span style={{ color: 'oklch(0.72 0.12 65)', fontSize: '15px', lineHeight: 1.4 }}>✓</span>
            <span style={{ fontFamily: 'var(--font-cormorant)', fontSize: '15px', color: 'oklch(0.75 0.008 80)', lineHeight: 1.5 }}>{f}</span>
          </div>
        ))}
      </div>
      <Link href="/register" style={btnStyle}>{t('pricingPage.selectPlan')}</Link>
    </div>
  )

  return (
    <div style={{ background: 'oklch(0.06 0.006 260)', minHeight: '100vh' }}>
      <PageNav />

      {/* Hero */}
      <section style={{ position: 'relative', padding: 'clamp(80px, 12vw, 160px) clamp(24px, 6vw, 80px)', textAlign: 'center', overflow: 'hidden' }}>
        <div aria-hidden="true" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '60vw', height: '60vw', borderRadius: '50%', background: 'radial-gradient(circle, oklch(0.72 0.12 65 / 0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '11px', letterSpacing: '0.4em', color: 'oklch(0.72 0.12 65)', textTransform: 'uppercase', marginBottom: '24px', position: 'relative' }}>{t('pricingPage.title')}</p>
        <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 800, color: 'oklch(0.95 0.012 82)', lineHeight: 1.1, letterSpacing: '-0.02em', maxWidth: '700px', margin: '0 auto', position: 'relative' }}>{t('pricingPage.subtitle')}</h1>
      </section>

      {/* Plans */}
      <section style={{ padding: '0 clamp(24px, 6vw, 80px) clamp(80px, 10vw, 140px)', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', alignItems: 'start' }}>
          <PlanCard nameKey="pricingPage.freeName" price={t('pricingPage.freePrice')} currencyKey="pricingPage.freePeriod" descKey="pricingPage.freeDesc" feats={freeFeats} btnStyle={{ fontFamily: 'var(--font-playfair)', fontSize: '13px', letterSpacing: '0.1em', fontWeight: 700, color: 'oklch(0.72 0.12 65)', background: 'none', border: '1px solid oklch(0.72 0.12 65 / 0.4)', borderRadius: '6px', padding: '14px 24px', textDecoration: 'none', textAlign: 'center', display: 'block', textTransform: 'uppercase', transition: 'border-color 0.2s' }} />
          <PlanCard nameKey="pricingPage.monthlyName" price={t('pricingPage.monthlyPrice')} currencyKey="pricingPage.monthlyCurrency" descKey="pricingPage.monthlyDesc" feats={monthlyFeats} popular btnStyle={{ fontFamily: 'var(--font-playfair)', fontSize: '13px', letterSpacing: '0.1em', fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg, #ff6a00, #ee0979)', border: 'none', borderRadius: '6px', padding: '14px 24px', textDecoration: 'none', textAlign: 'center', display: 'block', textTransform: 'uppercase', boxShadow: '0 4px 16px rgba(255, 106, 0, 0.3)' }} />
          <PlanCard nameKey="pricingPage.annualName" price={t('pricingPage.annualPrice')} currencyKey="pricingPage.annualCurrency" descKey="pricingPage.annualDesc" feats={annualFeats} btnStyle={{ fontFamily: 'var(--font-playfair)', fontSize: '13px', letterSpacing: '0.1em', fontWeight: 700, color: 'oklch(0.72 0.12 65)', background: 'none', border: '1px solid oklch(0.72 0.12 65 / 0.4)', borderRadius: '6px', padding: '14px 24px', textDecoration: 'none', textAlign: 'center', display: 'block', textTransform: 'uppercase', transition: 'border-color 0.2s' }} />
        </div>
      </section>

      {/* How to buy */}
      <section style={{ padding: 'clamp(60px, 10vw, 100px) clamp(24px, 6vw, 80px)', borderTop: '1px solid oklch(1 0 0 / 0.06)', maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: '28px', fontWeight: 700, color: 'oklch(0.95 0.012 82)', textAlign: 'center', marginBottom: '40px' }}>{t('pricingPage.howToBuy')}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
          {[t('pricingPage.buyStep1'), t('pricingPage.buyStep2'), t('pricingPage.buyStep3'), t('pricingPage.buyStep4')].map((step, i) => (
            <div key={i} className="flex items-start gap-5" style={{ padding: '24px 0', borderBottom: i < 3 ? '1px solid oklch(1 0 0 / 0.06)' : 'none' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'oklch(0.72 0.12 65 / 0.1)', border: '1px solid oklch(0.72 0.12 65 / 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ fontFamily: 'var(--font-playfair)', fontSize: '13px', fontWeight: 700, color: 'oklch(0.72 0.12 65)' }}>{i + 1}</span>
              </div>
              <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '16px', color: 'oklch(0.75 0.008 80)', paddingTop: '6px' }}>{step}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

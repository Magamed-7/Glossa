'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home,
  Globe,
  BookOpen,
  Layers,
  BookText,
  Swords,
  CreditCard,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useState } from 'react'
import { useLocale } from '@/lib/locale-context'

const NAV_ITEMS = [
  { key: 'nav.dashboard', icon: Home, href: '/dashboard' },
  { key: 'nav.languages', icon: Globe, href: '/languages' },
  { key: 'nav.grammar', icon: BookOpen, href: '/grammar' },
  { key: 'nav.learning', icon: Layers, href: '/learning' },
  { key: 'nav.stories', icon: BookText, href: '/stories' },
  { key: 'nav.duels', icon: Swords, href: '/duels' },
  { key: 'nav.subscriptions', icon: CreditCard, href: '/subscriptions' },
  { key: 'nav.profile', icon: User, href: '/profile' },
] as const

const GOLD = 'oklch(0.72 0.12 65)'
const BG = 'oklch(0.07 0.008 265)'
const CARD_BG = 'oklch(0.09 0.008 265)'
const TEXT = 'oklch(0.95 0.010 82)'
const TEXT_DIM = 'oklch(0.50 0.012 82)'
const BORDER = 'oklch(1 0 0 / 0.06)'
const HOVER_BG = 'oklch(0.12 0.008 265)'

export function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { t } = useLocale()

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          width: collapsed ? '72px' : '260px',
          background: CARD_BG,
          borderRight: `1px solid ${BORDER}`,
          display: 'flex',
          flexDirection: 'column',
          zIndex: 40,
          transition: 'width 0.3s cubic-bezier(0.23, 1, 0.32, 1)',
          overflow: 'hidden',
        }}
        className="hidden md:flex"
      >
        {/* Logo */}
        <div
          style={{
            padding: collapsed ? '28px 0' : '28px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            borderBottom: `1px solid ${BORDER}`,
            minHeight: '80px',
            justifyContent: collapsed ? 'center' : 'flex-start',
            flexShrink: 0,
          }}
        >
          {/* Gold diamond mark */}
          <div
            style={{
              width: '32px',
              height: '32px',
              background: `linear-gradient(135deg, ${GOLD}, oklch(0.62 0.14 55))`,
              borderRadius: '6px',
              transform: 'rotate(45deg)',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                transform: 'rotate(-45deg)',
                fontFamily: 'var(--font-playfair)',
                fontSize: '14px',
                fontWeight: 800,
                color: BG,
                lineHeight: 1,
              }}
            >
              G
            </span>
          </div>
          {!collapsed && (
            <span
              style={{
                fontFamily: 'var(--font-playfair)',
                fontSize: '20px',
                fontWeight: 700,
                color: TEXT,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              Glossa
            </span>
          )}
        </div>

        {/* Nav links */}
        <nav
          style={{
            flex: 1,
            padding: collapsed ? '16px 8px' : '16px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            overflowY: 'auto',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href)
            const label = t(item.key)
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? label : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: collapsed ? '11px 0' : '11px 14px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  transition: 'all 0.25s ease',
                  background: active ? `oklch(0.72 0.12 65 / 0.12)` : 'transparent',
                  color: active ? GOLD : TEXT_DIM,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = HOVER_BG
                    e.currentTarget.style.color = TEXT
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.color = TEXT_DIM
                  }
                }}
              >
                {active && (
                  <div
                    style={{
                      position: 'absolute',
                      left: collapsed ? '50%' : 0,
                      top: collapsed ? '50%' : '50%',
                      transform: collapsed
                        ? 'translate(-50%, -50%)'
                        : 'translateY(-50%)',
                      width: collapsed ? '24px' : '3px',
                      height: collapsed ? '3px' : '24px',
                      borderRadius: collapsed ? '2px' : '0 2px 2px 0',
                      background: GOLD,
                    }}
                  />
                )}
                <item.icon
                  size={20}
                  style={{
                    flexShrink: 0,
                    transition: 'color 0.25s ease',
                  }}
                />
                {!collapsed && (
                  <span
                    style={{
                      fontFamily: 'var(--font-cormorant)',
                      fontSize: '15px',
                      fontWeight: active ? 600 : 500,
                      letterSpacing: '0.02em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {label}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Sign out + collapse */}
        <div
          style={{
            padding: collapsed ? '16px 8px 20px' : '16px 12px 20px',
            borderTop: `1px solid ${BORDER}`,
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            flexShrink: 0,
          }}
        >
          <Link
            href="/logout"
            title={collapsed ? t('nav.signOut') : undefined}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: collapsed ? '11px 0' : '11px 14px',
              borderRadius: '8px',
              textDecoration: 'none',
              color: TEXT_DIM,
              transition: 'all 0.25s ease',
              justifyContent: collapsed ? 'center' : 'flex-start',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'oklch(0.65 0.20 22 / 0.10)'
              e.currentTarget.style.color = 'oklch(0.65 0.20 22)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent'
              e.currentTarget.style.color = TEXT_DIM
            }}
          >
            <LogOut size={20} style={{ flexShrink: 0 }} />
            {!collapsed && (
              <span
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '15px',
                  fontWeight: 500,
                  letterSpacing: '0.02em',
                }}
              >
                {t('nav.signOut')}
              </span>
            )}
          </Link>

          <button
            onClick={() => setCollapsed((c) => !c)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '8px',
              borderRadius: '8px',
              border: `1px solid ${BORDER}`,
              background: 'transparent',
              color: TEXT_DIM,
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              marginTop: '4px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = HOVER_BG
              e.currentTarget.style.color = TEXT
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent'
              e.currentTarget.style.color = TEXT_DIM
            }}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
      </aside>

      {/* ── Mobile bottom tab bar ── */}
      <nav
        className="flex md:hidden"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '64px',
          background: CARD_BG,
          borderTop: `1px solid ${BORDER}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          padding: '0 8px',
          zIndex: 50,
        }}
      >
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href)
          const label = t(item.key)
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '3px',
                textDecoration: 'none',
                color: active ? GOLD : TEXT_DIM,
                padding: '6px 4px',
                borderRadius: '8px',
                transition: 'color 0.2s ease',
                minWidth: '52px',
              }}
            >
              <item.icon size={20} />
              <span
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '10px',
                  fontWeight: active ? 600 : 400,
                  letterSpacing: '0.04em',
                  whiteSpace: 'nowrap',
                }}
              >
                {label.length > 10 ? label.slice(0, 9) + '…' : label}
              </span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}

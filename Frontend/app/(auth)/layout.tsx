import type { Metadata } from 'next'
import Link from 'next/link'

/* Four fixed RGB edge strips that cycle through the rainbow */
function RgbEdgeStrips() {
  const rainbow = 'linear-gradient(90deg, #ff0000, #ff7700, #ffff00, #00ff00, #00ffff, #0077ff, #8800ff, #ff0077, #ff0000)'
  const rainbowV = 'linear-gradient(180deg, #ff0000, #ff7700, #ffff00, #00ff00, #00ffff, #0077ff, #8800ff, #ff0077, #ff0000)'
  return (
    <>
      {/* Top */}
      <div aria-hidden="true" style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: '3px', zIndex: 100,
        background: rainbow, backgroundSize: '400% 100%',
        animation: 'rgb-edge-move 4s linear infinite',
      }} />
      {/* Bottom */}
      <div aria-hidden="true" style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, height: '3px', zIndex: 100,
        background: rainbow, backgroundSize: '400% 100%',
        animation: 'rgb-edge-move 4s linear infinite reverse',
      }} />
      {/* Left */}
      <div aria-hidden="true" style={{
        position: 'fixed', top: 0, left: 0, bottom: 0, width: '3px', zIndex: 100,
        background: rainbowV, backgroundSize: '100% 400%',
        animation: 'rgb-edge-move-v 4s linear infinite',
      }} />
      {/* Right */}
      <div aria-hidden="true" style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: '3px', zIndex: 100,
        background: rainbowV, backgroundSize: '100% 400%',
        animation: 'rgb-edge-move-v 4s linear infinite reverse',
      }} />
    </>
  )
}

export const metadata: Metadata = {
  title: 'Glossa',
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'oklch(0.07 0.008 265)' }}
    >
      <RgbEdgeStrips />

      {/* Ambient background glow */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 0%, oklch(0.72 0.12 65 / 0.06) 0%, transparent 65%)',
          zIndex: 0,
        }}
      />

      {/* Top bar */}
      <header
        className="relative flex items-center justify-between z-10"
        style={{
          padding: '28px clamp(24px, 5vw, 64px)',
        }}
      >
        <Link
          href="/"
          style={{
            fontFamily: 'var(--font-playfair)',
            fontSize: '22px',
            fontWeight: 800,
            letterSpacing: '0.14em',
            color: 'oklch(0.95 0.010 82)',
            textDecoration: 'none',
          }}
        >
          GLOSSA
        </Link>

        {/* Hairline rule on the right */}
        <div
          aria-hidden="true"
          style={{
            flex: 1,
            height: '1px',
            margin: '0 32px',
            background:
              'linear-gradient(to right, oklch(0.72 0.12 65 / 0.20), transparent)',
          }}
        />
      </header>

      {/* Page content */}
      <main className="relative z-10 flex-1 flex items-center justify-center"
        style={{ padding: 'clamp(32px, 5vw, 64px) clamp(16px, 4vw, 32px)' }}
      >
        {children}
      </main>

      {/* Footer */}
      <footer
        className="relative z-10 flex items-center justify-center"
        style={{
          padding: '24px',
          borderTop: '1px solid oklch(1 0 0 / 0.06)',
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '13px',
            letterSpacing: '0.14em',
            color: 'oklch(0.50 0.010 82)',
            textTransform: 'uppercase',
          }}
        >
          &copy; 2026 Glossa &middot; All rights reserved
        </p>
      </footer>
    </div>
  )
}

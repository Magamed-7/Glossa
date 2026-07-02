import type { Metadata } from 'next'
import { Sidebar } from '@/components/sidebar'
import { PageTransitionWrapper } from '@/components/page-transition-wrapper'

export const metadata: Metadata = {
  title: 'Glossa',
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div
      className="min-h-screen"
      style={{ background: 'oklch(0.07 0.008 265)' }}
    >
      {/* Ambient gold radial glow */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 0%, oklch(0.72 0.12 65 / 0.06) 0%, transparent 65%)',
          zIndex: 0,
        }}
      />

      {/* Sidebar — renders as fixed left sidebar on desktop, bottom tab bar on mobile */}
      <Sidebar />

      {/* Main content — offset by sidebar width on desktop, full width on mobile */}
      <main
        className="relative min-h-screen md:pl-[260px]"
        style={{ zIndex: 1 }}
      >
        <PageTransitionWrapper>{children}</PageTransitionWrapper>
      </main>
    </div>
  )
}

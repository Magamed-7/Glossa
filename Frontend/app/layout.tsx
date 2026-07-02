import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Playfair_Display } from 'next/font/google'
import { LocaleProvider } from '@/lib/locale-context'
import { AuthProvider } from '@/lib/auth-provider'
import './globals.css'

const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
})

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
})

export const metadata: Metadata = {
  title: 'Glossa — Master Languages Through Stories & Duels',
  description:
    'Glossa is a cinematic language learning platform using SM-2 spaced repetition, AI-powered adaptive stories, and real-time duels to help you master any language.',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#09090e',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${playfair.variable} bg-background`}
    >
      <body className="font-sans antialiased overflow-x-hidden">
        <AuthProvider>
          <LocaleProvider>{children}</LocaleProvider>
        </AuthProvider>
      </body>
    </html>
  )
}

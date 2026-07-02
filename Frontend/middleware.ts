'use client'
/**
 * Next.js Middleware — Route-level auth guard
 *
 * Protects all /(dashboard) and /(onboarding) routes.
 * Since JWT access tokens live in localStorage (not cookies), we cannot
 * inspect them in middleware (server-side). Instead:
 * - We check for the httpOnly refresh cookie `glossa_refresh_cookie`
 *   (set by the backend on login) as a proxy signal that the user has a session.
 * - If the cookie is absent → redirect to /login immediately (fast, no flash).
 * - If the cookie is present → let the request through; the client-side
 *   AuthProvider will silent-refresh the access token on mount.
 *
 * Public routes (/, /login, /register, /verify-email, /logout, /pricing,
 * /features, /about, /how-it-works) are always accessible without a cookie.
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const REFRESH_COOKIE = 'glossa_refresh_cookie'

// Routes that require auth
const PROTECTED_PREFIXES = ['/dashboard', '/learning', '/grammar', '/stories', '/languages', '/duels', '/profile', '/subscriptions', '/onboarding', '/first-lesson']

// Routes that are always public (even if user has a cookie)
const PUBLIC_EXACT = ['/', '/login', '/register', '/verify-email', '/logout', '/pricing', '/features', '/about', '/how-it-works']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isProtected = PROTECTED_PREFIXES.some(prefix => pathname === prefix || pathname.startsWith(prefix + '/'))
  const isPublic = PUBLIC_EXACT.includes(pathname)

  if (!isProtected) {
    return NextResponse.next()
  }

  const refreshCookie = request.cookies.get(REFRESH_COOKIE)

  if (!refreshCookie) {
    // No session cookie → redirect to login, preserving the intended destination
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/learning/:path*',
    '/grammar/:path*',
    '/stories/:path*',
    '/languages/:path*',
    '/duels/:path*',
    '/profile/:path*',
    '/subscriptions/:path*',
    '/onboarding/:path*',
    '/first-lesson/:path*',
  ],
}

'use client'
/**
 * AuthProvider — Persistent Login (Task 6)
 *
 * On every app mount (including after tab/browser close + reopen):
 * 1. Calls the backend's cookie-refresh endpoint (reads the httpOnly refresh cookie).
 * 2. If successful → sets the new access token in localStorage, user is silently logged in.
 * 3. If failed → clears any stale tokens; user sees the login page if on a protected route.
 *
 * Renders a loading splash during the check so the UI never flashes a logged-out state
 * before the check resolves.
 */

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import { attemptSilentRefresh, clearTokens } from './api'

interface AuthContextValue {
  isReady: boolean         // true once the initial auth check is complete
  isAuthenticated: boolean // true if a valid access token is in memory
  refresh: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextValue>({
  isReady: false,
  isAuthenticated: false,
  refresh: async () => false,
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const refresh = useCallback(async () => {
    const ok = await attemptSilentRefresh()
    setIsAuthenticated(ok || Boolean(typeof window !== 'undefined' && localStorage.getItem('glossa_access')))
    return ok
  }, [])

  useEffect(() => {
    async function checkAuth() {
      // If we already have an access token in memory, treat as authenticated immediately
      if (typeof window !== 'undefined' && localStorage.getItem('glossa_access')) {
        setIsAuthenticated(true)
        setIsReady(true)
        return
      }

      // No local token → try a silent refresh via the httpOnly cookie
      const ok = await attemptSilentRefresh()
      setIsAuthenticated(ok)
      if (!ok) clearTokens()
      setIsReady(true)
    }

    checkAuth()
  }, [])

  if (!isReady) {
    // Show a minimal splash while the auth check runs (prevents logged-out flash)
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'oklch(0.07 0.008 265)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
        }}
        aria-label="Loading…"
      >
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: '2px solid oklch(0.72 0.12 65 / 0.2)',
            borderTopColor: 'oklch(0.72 0.12 65)',
            animation: 'spin 0.8s linear infinite',
          }}
        />
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ isReady, isAuthenticated, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

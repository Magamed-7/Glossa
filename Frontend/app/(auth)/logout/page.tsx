'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AuthCard, AuthAlert } from '@/components/auth-card'
import { usersApi, clearTokens, getStoredRefresh } from '@/lib/api'
import { useLocale } from '@/lib/locale-context'

export default function LogoutPage() {
  const router = useRouter()
  const { t } = useLocale()
  const [phase, setPhase] = useState<'pending' | 'success' | 'error'>('pending')
  const [error, setError] = useState('')

  useEffect(() => {
    async function doLogout() {
      const refresh = getStoredRefresh()

      if (!refresh) {
        clearTokens()
        setPhase('success')
        setTimeout(() => router.push('/login'), 1500)
        return
      }

      try {
        const { ok } = await usersApi.logout(refresh)
        clearTokens()

        if (ok) {
          setPhase('success')
          setTimeout(() => router.push('/login'), 1500)
        } else {
          setPhase('success')
          setTimeout(() => router.push('/login'), 1500)
        }
      } catch {
        clearTokens()
        setError(t('auth.logout.networkError'))
        setPhase('error')
        setTimeout(() => router.push('/login'), 2800)
      }
    }

    doLogout()
  }, [router, t])

  return (
    <AuthCard title={t('auth.logout.signingOut')}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', alignItems: 'center' }}>
        {phase === 'pending' && (
          <>
            <div
              aria-label="Loading"
              style={{
                width: '40px',
                height: '40px',
                border: '2px solid oklch(1 0 0 / 0.08)',
                borderTop: '2px solid oklch(0.72 0.12 65)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }}
            />
            <p
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontSize: '17px',
                letterSpacing: '0.10em',
                color: 'oklch(0.55 0.010 82)',
                textAlign: 'center',
              }}
            >
              {t('auth.logout.endingSession')}
            </p>
          </>
        )}

        {phase === 'success' && (
          <AuthAlert type="success" message={t('auth.logout.success')} />
        )}

        {phase === 'error' && (
          <AuthAlert type="error" message={error || t('auth.logout.error')} />
        )}
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </AuthCard>
  )
}

'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { AuthInput, AuthSubmit, AuthAlert } from '@/components/auth-card'
import { usersApi, setTokens } from '@/lib/api'
import { useLocale } from '@/lib/locale-context'

type Mode = 'register' | 'login'

export function AuthSplit() {
  const router = useRouter()
  const { t } = useLocale()
  const [mode, setMode] = useState<Mode>('register')
  const [animating, setAnimating] = useState(false)

  /* ── Register state ─────────────────────────────────────── */
  const [regUsername, setRegUsername] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regLoading, setRegLoading] = useState(false)
  const [regError, setRegError] = useState('')
  const [regFieldErrors, setRegFieldErrors] = useState<{
    username?: string
    email?: string
    password?: string
  }>({})

  /* ── Login state ────────────────────────────────────────── */
  const [logEmail, setLogEmail] = useState('')
  const [logPassword, setLogPassword] = useState('')
  const [logLoading, setLogLoading] = useState(false)
  const [logError, setLogError] = useState('')
  const [logUnverified, setLogUnverified] = useState(false)

  /* ── Mode switch with animation ─────────────────────────── */
  const switchMode = (next: Mode) => {
    if (next === mode || animating) return
    setAnimating(true)
    // Start fade-out, then swap, then fade-in
    setTimeout(() => {
      setMode(next)
      setRegError('')
      setLogError('')
      setLogUnverified(false)
      setTimeout(() => setAnimating(false), 50)
    }, 350)
  }

  /* ── Register submit ────────────────────────────────────── */
  async function handleRegister(e: FormEvent) {
    e.preventDefault()
    setRegError('')
    setRegFieldErrors({})

    const fe: typeof regFieldErrors = {}
    if (!regUsername.trim()) fe.username = t('auth.usernameRequired')
    if (!regEmail.trim()) fe.email = t('auth.emailRequired')
    if (regPassword.length < 8) fe.password = t('auth.passwordMinChars')
    if (Object.keys(fe).length) { setRegFieldErrors(fe); return }

    setRegLoading(true)
    try {
      const regRes = await usersApi.register({
        username: regUsername, email: regEmail, password: regPassword,
      })
      const { ok, status, data } = regRes
      const error = !regRes.ok ? regRes.error : undefined

      if (status === 201 || ok) {
        router.push(`/verify-email?email=${encodeURIComponent(regEmail)}`)
        return
      }

      if (status === 400) {
        const fe: typeof regFieldErrors = {}
        if ((data as any)?.username) fe.username = Array.isArray((data as any).username) ? (data as any).username[0] : (data as any).username
        if ((data as any)?.email) fe.email = Array.isArray((data as any).email) ? (data as any).email[0] : (data as any).email
        if ((data as any)?.password) fe.password = Array.isArray((data as any).password) ? (data as any).password[0] : (data as any).password
        if (Object.keys(fe).length) { setRegFieldErrors(fe); return }
      }

      setRegError(error ?? t('auth.wentWrong'))
    } catch {
      setRegError(t('auth.networkError'))
    } finally {
      setRegLoading(false)
    }
  }

  /* ── Login submit ───────────────────────────────────────── */
  async function handleLogin(e: FormEvent) {
    e.preventDefault()
    setLogError('')
    setLogUnverified(false)

    if (!logEmail.trim() || !logPassword) {
      setLogError(t('auth.enterEmailPassword'))
      return
    }

    setLogLoading(true)
    try {
      const loginRes = await usersApi.login(logEmail, logPassword)
      const { ok, data, status } = loginRes
      const error = !loginRes.ok ? loginRes.error : undefined

      if (ok) {
        if (data?.access) setTokens(data.access, data.refresh)
        router.push('/dashboard')
        return
      }

      if (status === 403) {
        const msg: string = (data as any)?.detail ?? ''
        if (msg.toLowerCase().includes('verif') || msg.toLowerCase().includes('confirm')) {
          setLogUnverified(true)
          setLogError(t('auth.emailNotVerified'))
          return
        }
        setLogError((data as any)?.detail ?? t('auth.accountNotAccessible'))
        return
      }

      if (status === 401) {
        setLogError(t('auth.incorrectCredentials'))
        return
      }

      setLogError(error ?? t('auth.wentWrong'))
    } catch {
      setLogError(t('auth.networkError'))
    } finally {
      setLogLoading(false)
    }
  }

  /* ── Main layout ────────────────────────────────────────── */
  const isRegister = mode === 'register'

  return (
    <div
      className="auth-split-grid"
      style={{
        width: '100%',
        maxWidth: 'none',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        borderRadius: 0,
        overflow: 'hidden',
        border: 'none',
        background: 'oklch(0.09 0.008 265)',
        minHeight: 'calc(100vh - 140px)',
        position: 'relative',
      }}
    >
      {/* Left side */}
      <div
        style={{
          opacity: animating ? 0 : 1,
          transform: animating ? 'translateX(-12px)' : 'translateX(0)',
          transition: 'opacity 0.35s ease, transform 0.35s ease',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        {isRegister ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'flex-start',
              padding: 'clamp(40px, 6vw, 80px)',
            }}
          >
            <div aria-hidden="true" style={{ width: '32px', height: '1px', background: 'oklch(0.72 0.12 65)', marginBottom: '24px' }} />
            <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(26px, 3.5vw, 42px)', fontWeight: 800, lineHeight: 1.1, color: 'oklch(0.95 0.012 82)', letterSpacing: '-0.01em', marginBottom: '16px' }}>
              {t('auth.beginJourney')}
            </h2>
            <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '18px', lineHeight: 1.6, color: 'oklch(0.55 0.010 82)', letterSpacing: '0.02em', marginBottom: '36px', maxWidth: '320px' }}>
              {t('auth.registerDesc')}
            </p>
            <button
              type="button"
              onClick={() => switchMode('login')}
              style={{ fontFamily: 'var(--font-playfair)', fontSize: '13px', letterSpacing: '0.12em', fontWeight: 700, textTransform: 'uppercase', color: 'oklch(0.72 0.12 65)', background: 'none', border: '1px solid oklch(0.72 0.12 65 / 0.4)', borderRadius: '3px', padding: '14px 32px', cursor: 'pointer', transition: 'background 0.2s, border-color 0.2s, transform 0.15s' }}
            >
              {t('auth.signIn')}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 'clamp(40px, 5vw, 72px)' }}>
            <div style={{ marginBottom: '32px' }}>
              <div aria-hidden="true" style={{ width: '32px', height: '1px', background: 'oklch(0.72 0.12 65)', marginBottom: '20px' }} />
              <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(28px, 4vw, 38px)', fontWeight: 800, lineHeight: 1.08, color: 'oklch(0.95 0.012 82)', letterSpacing: '-0.01em', marginBottom: '8px' }}>
                {t('auth.welcomeBack')}
              </h1>
              <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '16px', color: 'oklch(0.55 0.010 82)', letterSpacing: '0.02em' }}>
                {t('auth.newToGlossa')}{' '}
                <button type="button" onClick={() => switchMode('register')} style={{ color: 'oklch(0.80 0.10 72)', textDecoration: 'none', background: 'none', border: 'none', borderBottom: '1px solid oklch(0.72 0.12 65 / 0.40)', fontFamily: 'var(--font-cormorant)', fontSize: '16px', cursor: 'pointer', padding: 0, transition: 'color 0.2s' }}>
                  {t('auth.createAccount')}
                </button>
              </p>
            </div>

            <form onSubmit={handleLogin} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {logError && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <AuthAlert type="error" message={logError} />
                  {logUnverified && (
                    <button type="button" onClick={() => router.push(`/verify-email?email=${encodeURIComponent(logEmail)}`)} style={{ fontFamily: 'var(--font-cormorant)', fontSize: '14px', letterSpacing: '0.10em', color: 'oklch(0.80 0.10 72)', background: 'none', border: '1px solid oklch(0.72 0.12 65 / 0.30)', borderRadius: '3px', padding: '9px 16px', cursor: 'pointer', transition: 'border-color 0.2s' }}>
                      {t('auth.verifyEmail')}
                    </button>
                  )}
                </div>
              )}

              <AuthInput id="log-email" label={t('auth.emailLabel')} type="email" value={logEmail} onChange={setLogEmail} placeholder="you@example.com" autoComplete="email" />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <AuthInput id="log-password" label={t('auth.passwordLabel')} type="password" value={logPassword} onChange={setLogPassword} placeholder={t('auth.yourPassword')} autoComplete="current-password" />
                <div style={{ textAlign: 'right' }}>
                  <button type="button" style={{ fontFamily: 'var(--font-cormorant)', fontSize: '13px', letterSpacing: '0.08em', color: 'oklch(0.55 0.010 82)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, transition: 'color 0.2s' }}>
                    {t('auth.forgotPassword')}
                  </button>
                </div>
              </div>

              <div style={{ marginTop: '4px' }}>
                <AuthSubmit loading={logLoading} label={t('auth.signinLabel')} loadingLabel={t('auth.signingInLabel')} />
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Divider */}
      <div aria-hidden="true" style={{ position: 'absolute', top: '10%', bottom: '10%', left: '50%', width: '1px', background: 'linear-gradient(180deg, transparent, oklch(0.72 0.12 65 / 0.25), transparent)', zIndex: 2 }} />

      {/* Right side */}
      <div
        style={{
          opacity: animating ? 0 : 1,
          transform: animating ? 'translateX(12px)' : 'translateX(0)',
          transition: 'opacity 0.35s ease, transform 0.35s ease',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        {isRegister ? (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 'clamp(40px, 5vw, 72px)' }}>
            <div style={{ marginBottom: '32px' }}>
              <div aria-hidden="true" style={{ width: '32px', height: '1px', background: 'oklch(0.72 0.12 65)', marginBottom: '20px' }} />
              <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(28px, 4vw, 38px)', fontWeight: 800, lineHeight: 1.08, color: 'oklch(0.95 0.012 82)', letterSpacing: '-0.01em', marginBottom: '8px' }}>
                {t('auth.createYourAccount')}
              </h1>
              <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '16px', color: 'oklch(0.55 0.010 82)', letterSpacing: '0.02em' }}>
                {t('auth.alreadyHave')}{' '}
                <button type="button" onClick={() => switchMode('login')} style={{ color: 'oklch(0.80 0.10 72)', textDecoration: 'none', background: 'none', border: 'none', borderBottom: '1px solid oklch(0.72 0.12 65 / 0.40)', fontFamily: 'var(--font-cormorant)', fontSize: '16px', cursor: 'pointer', padding: 0, transition: 'color 0.2s' }}>
                  {t('auth.signIn')}
                </button>
              </p>
            </div>

            <form onSubmit={handleRegister} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {regError && <AuthAlert type="error" message={regError} />}
              <AuthInput id="reg-username" label={t('auth.usernameLabel')} value={regUsername} onChange={setRegUsername} placeholder="your_username" autoComplete="username" error={regFieldErrors.username} />
              <AuthInput id="reg-email" label={t('auth.emailLabel')} type="email" value={regEmail} onChange={setRegEmail} placeholder="you@example.com" autoComplete="email" error={regFieldErrors.email} />
              <AuthInput id="reg-password" label={t('auth.passwordLabel')} type="password" value={regPassword} onChange={setRegPassword} placeholder={t('auth.passwordPlaceholder')} autoComplete="new-password" hint={t('auth.passwordHint')} error={regFieldErrors.password} />
              <div style={{ marginTop: '4px' }}>
                <AuthSubmit loading={regLoading} label={t('auth.createAccountLabel')} loadingLabel={t('auth.creatingLabel')} />
              </div>
              <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '13px', letterSpacing: '0.06em', color: 'oklch(0.50 0.008 82)', textAlign: 'center', lineHeight: 1.55 }}>
                {t('auth.termsText')}
              </p>
            </form>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', padding: 'clamp(40px, 6vw, 80px)' }}>
            <div aria-hidden="true" style={{ width: '32px', height: '1px', background: 'oklch(0.72 0.12 65)', marginBottom: '24px' }} />
            <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(26px, 3.5vw, 42px)', fontWeight: 800, lineHeight: 1.1, color: 'oklch(0.95 0.012 82)', letterSpacing: '-0.01em', marginBottom: '16px' }}>
              {t('auth.welcomeBack')}
            </h2>
            <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '18px', lineHeight: 1.6, color: 'oklch(0.55 0.010 82)', letterSpacing: '0.02em', marginBottom: '36px', maxWidth: '320px' }}>
              {t('auth.loginDesc')}
            </p>
            <button
              type="button"
              onClick={() => switchMode('register')}
              style={{ fontFamily: 'var(--font-playfair)', fontSize: '13px', letterSpacing: '0.12em', fontWeight: 700, textTransform: 'uppercase', color: 'oklch(0.72 0.12 65)', background: 'none', border: '1px solid oklch(0.72 0.12 65 / 0.4)', borderRadius: '3px', padding: '14px 32px', cursor: 'pointer', transition: 'background 0.2s, border-color 0.2s, transform 0.15s' }}
            >
              {t('auth.createAccountLabel')}
            </button>
          </div>
        )}
      </div>

    </div>
  )
}

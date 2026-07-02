'use client'

import { useState, useRef, useEffect, type KeyboardEvent, type ClipboardEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { AuthCard, AuthAlert } from '@/components/auth-card'
import { usersApi } from '@/lib/api'
import { useLocale } from '@/lib/locale-context'

const CODE_LENGTH = 6

function VerifyEmailForm() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const emailParam   = searchParams.get('email') ?? ''
  const { t }        = useLocale()

  const [digits, setDigits]     = useState<string[]>(Array(CODE_LENGTH).fill(''))
  const [loading, setLoading]   = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError]       = useState('')
  const [success, setSuccess]   = useState('')
  const [cooldown, setCooldown] = useState(0)

  const inputRefs = useRef<(HTMLInputElement | null)[]>(Array(CODE_LENGTH).fill(null))

  // Cooldown timer for resend
  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const code = digits.join('')

  function updateDigit(index: number, value: string) {
    const char = value.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[index] = char
    setDigits(next)
    if (char && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && index > 0) inputRefs.current[index - 1]?.focus()
    if (e.key === 'ArrowRight' && index < CODE_LENGTH - 1) inputRefs.current[index + 1]?.focus()
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH)
    const next = [...digits]
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i]
    setDigits(next)
    const focusIdx = Math.min(pasted.length, CODE_LENGTH - 1)
    inputRefs.current[focusIdx]?.focus()
  }

  async function handleSubmit() {
    if (code.length < CODE_LENGTH) {
      setError(t('verify.allDigitsRequired'))
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await usersApi.verifyEmail({ email: emailParam, code })
      const { ok, status, data } = res
      const error = !res.ok ? res.error : undefined

      if (ok) {
        setSuccess(t('verify.emailVerified'))
        setTimeout(() => router.push('/login'), 1800)
        return
      }

      if (status === 400) {
        setError(t('verify.invalidCode'))
        return
      }
      if (status === 404) {
        setError(t('verify.accountNotFound'))
        return
      }
      setError(error ?? t('verify.wentWrong'))
    } catch {
      setError(t('verify.networkError'))
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    if (cooldown > 0 || !emailParam) return
    setError('')
    setResending(true)
    try {
      const resendRes = await usersApi.resendVerification(emailParam)
      const { ok, data } = resendRes
      const error = !resendRes.ok ? resendRes.error : undefined

      if (ok) {
        setSuccess(t('verify.codeResent'))
        setCooldown(60)
        setDigits(Array(CODE_LENGTH).fill(''))
        inputRefs.current[0]?.focus()
        setTimeout(() => setSuccess(''), 4000)
      } else {
        setError(error ?? t('verify.couldNotResend'))
      }
    } catch {
      setError(t('verify.networkError'))
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthCard
      title={t('verify.title')}
      subtitle={
        emailParam ? (
          <>
            {t('verify.codeSent')}{' '}
            <span style={{ color: 'oklch(0.80 0.10 72)', fontStyle: 'italic' }}>
              {emailParam}
            </span>
          </>
        ) : (
          t('verify.enterCode')
        )
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
        {error   && <AuthAlert type="error"   message={error}   />}
        {success && <AuthAlert type="success" message={success} />}

        {/* 6-digit code boxes */}
        <div
          style={{
            display: 'flex',
            gap: '10px',
            justifyContent: 'center',
          }}
          role="group"
          aria-label="Verification code"
        >
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => updateDigit(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              aria-label={`Digit ${i + 1}`}
              style={{
                width: '52px',
                height: '64px',
                textAlign: 'center',
                fontFamily: 'var(--font-playfair)',
                fontSize: '26px',
                fontWeight: 700,
                color: digit ? 'oklch(0.88 0.10 72)' : 'oklch(0.94 0.010 82)',
                background: 'oklch(0.10 0.008 265)',
                border: `1px solid ${digit ? 'oklch(0.72 0.12 65 / 0.65)' : 'oklch(1 0 0 / 0.10)'}`,
                borderRadius: '4px',
                outline: 'none',
                transition: 'border-color 0.2s, box-shadow 0.2s, color 0.15s',
                animation: digit ? 'digit-pop 0.2s ease' : undefined,
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'oklch(0.72 0.12 65 / 0.70)'
                e.target.style.boxShadow = '0 0 0 2px oklch(0.72 0.12 65 / 0.15), 0 0 20px oklch(0.72 0.12 65 / 0.10)'
              }}
              onBlur={(e) => {
                e.target.style.borderColor = digit ? 'oklch(0.72 0.12 65 / 0.65)' : 'oklch(1 0 0 / 0.10)'
                e.target.style.boxShadow = ''
              }}
            />
          ))}
        </div>

        {/* Separator */}
        <div
          aria-hidden="true"
          style={{
            height: '1px',
            background: 'oklch(1 0 0 / 0.07)',
          }}
        />

        {/* Submit */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || code.length < CODE_LENGTH}
          style={{
            width: '100%',
            padding: '15px 24px',
            fontFamily: 'var(--font-playfair)',
            fontSize: '14px',
            letterSpacing: '0.18em',
            fontWeight: 700,
            textTransform: 'uppercase',
            color: 'oklch(0.06 0.008 265)',
            background:
              loading || code.length < CODE_LENGTH
                ? 'oklch(0.42 0.06 65)'
                : 'oklch(0.72 0.12 65)',
            border: 'none',
            borderRadius: '3px',
            cursor: loading || code.length < CODE_LENGTH ? 'not-allowed' : 'pointer',
            transition: 'background 0.2s, box-shadow 0.2s',
            boxShadow:
              code.length === CODE_LENGTH && !loading
                ? '0 3px 14px oklch(0.72 0.12 65 / 0.30)'
                : undefined,
          }}
        >
          {loading ? t('verify.verifying') : t('verify.verify')}
        </button>

        {/* Resend */}
        <p
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '15px',
            letterSpacing: '0.05em',
            color: 'oklch(0.46 0.010 82)',
            textAlign: 'center',
            lineHeight: 1.5,
          }}
        >
          {t('verify.didntReceive')}{' '}
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || cooldown > 0}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              fontFamily: 'var(--font-cormorant)',
              fontSize: '15px',
              letterSpacing: '0.05em',
              color:
                cooldown > 0 || resending
                  ? 'oklch(0.38 0.008 82)'
                  : 'oklch(0.80 0.10 72)',
              cursor: cooldown > 0 || resending ? 'default' : 'pointer',
              textDecoration: 'none',
              borderBottom:
                cooldown > 0 || resending
                  ? 'none'
                  : '1px solid oklch(0.72 0.12 65 / 0.35)',
              transition: 'color 0.2s',
            }}
          >
            {resending
              ? t('verify.sending')
              : cooldown > 0
              ? `${t('verify.resendIn')} ${cooldown}s`
              : t('verify.resend')}
          </button>
        </p>
      </div>
    </AuthCard>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailForm />
    </Suspense>
  )
}

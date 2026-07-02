'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import { useLocale } from '@/lib/locale-context'

/* ─── Input field ─────────────────────────────────────────────────────────── */
interface AuthInputProps {
  id: string
  label: string
  type?: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  autoComplete?: string
  maxLength?: number
  hint?: string
  error?: string
}

export function AuthInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  maxLength,
  hint,
  error,
}: AuthInputProps) {
  const [focused, setFocused] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { t } = useLocale()

  const isPassword = type === 'password'
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label
        htmlFor={id}
        style={{
          fontFamily: 'var(--font-cormorant)',
          fontSize: '12px',
          letterSpacing: '0.28em',
          color: error
            ? 'oklch(0.65 0.20 22)'
            : focused
            ? 'oklch(0.80 0.10 72)'
            : 'oklch(0.55 0.010 82)',
          textTransform: 'uppercase',
          fontWeight: 600,
          transition: 'color 0.2s',
        }}
      >
        {label}
      </label>

      <div style={{ position: 'relative' }}>
        <input
          id={id}
          type={resolvedType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '17px',
            fontWeight: 400,
            color: 'oklch(0.94 0.010 82)',
            background: 'oklch(0.10 0.008 265)',
            border: `1px solid ${
              error
                ? 'oklch(0.65 0.20 22 / 0.65)'
                : focused
                ? 'oklch(0.72 0.12 65 / 0.65)'
                : 'oklch(1 0 0 / 0.10)'
            }`,
            borderRadius: '3px',
            padding: isPassword ? '13px 48px 13px 16px' : '13px 16px',
            outline: 'none',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            boxShadow: focused
              ? error
                ? '0 0 0 2px oklch(0.65 0.20 22 / 0.18)'
                : '0 0 0 2px oklch(0.72 0.12 65 / 0.14), 0 0 18px oklch(0.72 0.12 65 / 0.08)'
              : undefined,
            width: '100%',
          }}
        />

        {isPassword && (
          <button
            type="button"
            aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
            onClick={() => setShowPassword((v) => !v)}
            style={{
              position: 'absolute',
              right: '13px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              color: showPassword ? 'oklch(0.72 0.12 65)' : 'oklch(0.50 0.010 82)',
              transition: 'color 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={(e) => {
              if (!showPassword) (e.currentTarget as HTMLButtonElement).style.color = 'oklch(0.65 0.010 82)'
            }}
            onMouseLeave={(e) => {
              if (!showPassword) (e.currentTarget as HTMLButtonElement).style.color = 'oklch(0.50 0.010 82)'
            }}
          >
            {showPassword ? (
              /* Eye-off icon */
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              /* Eye icon */
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>

      {(error || hint) && (
        <p
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '13px',
            letterSpacing: '0.06em',
            color: error ? 'oklch(0.65 0.20 22)' : 'oklch(0.55 0.010 82)',
            marginTop: '2px',
          }}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  )
}

/* ─── Submit button ───────────────────────────────────────────────────────── */
interface AuthSubmitProps {
  loading: boolean
  label: string
  loadingLabel?: string
}

export function AuthSubmit({ loading, label, loadingLabel }: AuthSubmitProps) {
  const [hovered, setHovered] = useState(false)
  const { t } = useLocale()
  const displayLabel = loading ? (loadingLabel || t('auth.pleaseWait')) : label

  return (
    <button
      type="submit"
      disabled={loading}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: '100%',
        padding: '15px 24px',
        fontFamily: 'var(--font-playfair)',
        fontSize: '14px',
        letterSpacing: '0.18em',
        fontWeight: 700,
        textTransform: 'uppercase',
        color: 'oklch(0.06 0.008 265)',
        background: loading
          ? 'oklch(0.55 0.08 65)'
          : hovered
          ? 'oklch(0.80 0.10 65)'
          : 'oklch(0.72 0.12 65)',
        border: 'none',
        borderRadius: '3px',
        cursor: loading ? 'not-allowed' : 'pointer',
        transition: 'background 0.2s, transform 0.15s, box-shadow 0.2s',
        transform: hovered && !loading ? 'translateY(-2px)' : 'translateY(0)',
        boxShadow:
          hovered && !loading
            ? '0 6px 28px oklch(0.72 0.12 65 / 0.38)'
            : '0 3px 12px oklch(0.72 0.12 65 / 0.20)',
      }}
    >
      {displayLabel}
    </button>
  )
}

/* ─── Alert banner ────────────────────────────────────────────────────────── */
export function AuthAlert({
  type,
  message,
}: {
  type: 'error' | 'success'
  message: string
}) {
  return (
    <div
      role="alert"
      style={{
        padding: '12px 16px',
        borderRadius: '3px',
        border: `1px solid ${
          type === 'error'
            ? 'oklch(0.65 0.20 22 / 0.40)'
            : 'oklch(0.72 0.12 65 / 0.40)'
        }`,
        background:
          type === 'error'
            ? 'oklch(0.65 0.20 22 / 0.08)'
            : 'oklch(0.72 0.12 65 / 0.07)',
        fontFamily: 'var(--font-cormorant)',
        fontSize: '15px',
        lineHeight: 1.5,
        color:
          type === 'error'
            ? 'oklch(0.78 0.14 22)'
            : 'oklch(0.88 0.08 72)',
        letterSpacing: '0.04em',
      }}
    >
      {message}
    </div>
  )
}

/* ─── Card shell ──────────────────────────────────────────────────────────── */
export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: ReactNode
  children: ReactNode
}) {
  return (
    <div
      style={{
        width: '100%',
        maxWidth: '440px',
      }}
    >
      {/* Heading */}
      <div style={{ marginBottom: '36px' }}>
        {/* Gold rule */}
        <div
          aria-hidden="true"
          style={{
            width: '32px',
            height: '1px',
            background: 'oklch(0.72 0.12 65)',
            marginBottom: '20px',
          }}
        />
        <h1
          style={{
            fontFamily: 'var(--font-playfair)',
            fontSize: 'clamp(28px, 4vw, 40px)',
            fontWeight: 800,
            lineHeight: 1.08,
            color: 'oklch(0.95 0.012 82)',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <div
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: '17px',
              lineHeight: 1.55,
              color: 'oklch(0.55 0.010 82)',
              letterSpacing: '0.02em',
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      {/* Card body */}
      <div
        style={{
          background: 'oklch(0.09 0.008 265)',
          border: '1px solid oklch(1 0 0 / 0.08)',
          borderRadius: '6px',
          padding: 'clamp(28px, 4vw, 44px)',
        }}
      >
        {children}
      </div>
    </div>
  )
}

'use client'

import { api } from '@/lib/api'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useLocale } from '@/lib/locale-context'

interface CEFRLevel {
  id: string
  level: string
  title: string
  description: string
  min_vocabulary: number
  max_vocabulary: number
  order: number
}

interface LanguageLevel {
  id: string
  level: string
  title: string
  description: string
  min_vocabulary: number
  max_vocabulary: number
  order: number
}

interface Language {
  id: string
  code: string
  name: string
  native_name: string
  description: string
  flag_emoji: string
  cefr_levels: CEFRLevel[]
}

export default function LanguageDetailPage() {
  const params = useParams()
  const code = params.code as string
  const { t } = useLocale()

  const [language, setLanguage] = useState<Language | null>(null)
  const [levels, setLevels] = useState<LanguageLevel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState(false)
  const [adding, setAdding] = useState(false)
  const [hoveredLevelId, setHoveredLevelId] = useState<string | null>(null)
  const [hoveredAction, setHoveredAction] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {

      try {
        const [langRes, levelsRes] = await Promise.all([
          api.get('/api/languages/'),
          api.get(`/api/languages/${code}/levels/`),
        ])

        if (langRes.status === 401 || levelsRes.status === 401) {
          setError(t('langDetail.pleaseLogIn'))
          setLoading(false)
          return
        }

        if (levelsRes.status === 404) {
          setError(t('langDetail.notFound'))
          setLoading(false)
          return
        }

        if (!langRes.ok || !levelsRes.ok) throw new Error('Failed to fetch language data')

        const langData = langRes.data
        const levelsData = levelsRes.data

        const found = langData.find((l: Language) => l.code === code)
        if (!found) {
          setError(t('langDetail.notFound'))
          setLoading(false)
          return
        }

        setLanguage(found)
        setLevels(levelsData)
      } catch {
        setError(t('langDetail.loadError'))
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [code])

  const handleSelectLanguage = async () => {
    if (adding || selectedLanguage) return

    setAdding(true)
    try {
      const res = await api.post('/api/users/me/languages/', { language_code: code })

      if (!res.ok) throw new Error('Failed to add language')
      setSelectedLanguage(true)
    } catch {
      setError(t('langDetail.addError'))
    } finally {
      setAdding(false)
    }
  }

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      A1: 'oklch(0.72 0.12 65)',
      A2: 'oklch(0.75 0.11 65)',
      B1: 'oklch(0.80 0.10 72)',
      B2: 'oklch(0.82 0.09 72)',
      C1: 'oklch(0.88 0.06 80)',
      C2: 'oklch(0.72 0.12 65)',
    }
    return colors[level] || 'oklch(0.72 0.12 65)'
  }

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', background: 'oklch(0.07 0.008 265)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          width: '40px', height: '40px', border: '2px solid oklch(1 0 0 / 0.08)',
          borderTop: '2px solid oklch(0.72 0.12 65)', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  if (error && !language) {
    return (
      <div style={{
        minHeight: '100vh', background: 'oklch(0.07 0.008 265)', padding: 'clamp(24px, 6vw, 80px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          padding: '32px', background: 'oklch(0.09 0.008 265)',
          border: '1px solid oklch(1 0 0 / 0.08)', borderRadius: '6px',
          textAlign: 'center', maxWidth: '500px',
        }}>
          <p style={{
            fontFamily: 'var(--font-cormorant)', fontSize: '17px',
            color: 'oklch(0.78 0.14 22)', marginBottom: '20px',
          }}>
            {error}
          </p>
          <Link href="/languages" style={{
            display: 'inline-block', padding: '12px 24px',
            fontFamily: 'var(--font-playfair)', fontSize: '14px',
            letterSpacing: '0.18em', fontWeight: 700, textTransform: 'uppercase',
            color: 'oklch(0.95 0.012 82)', background: 'transparent',
            border: '1px solid oklch(0.72 0.12 65 / 0.40)', borderRadius: '4px',
            textDecoration: 'none',
          }}>
            {t('langDetail.backToLanguages')}
          </Link>
        </div>
      </div>
    )
  }

  if (!language) return null

  return (
    <div style={{ minHeight: '100vh', background: 'oklch(0.07 0.008 265)', padding: 'clamp(24px, 6vw, 80px)' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {/* Back Link */}
        <Link href="/languages" style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          fontFamily: 'var(--font-cormorant)', fontSize: '14px', letterSpacing: '0.10em',
          textTransform: 'uppercase', color: 'oklch(0.50 0.012 82)', textDecoration: 'none',
          marginBottom: '32px', transition: 'color 0.2s',
        }}
          onMouseEnter={(e) => { e.currentTarget.style.color = 'oklch(0.80 0.10 72)' }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'oklch(0.50 0.012 82)' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
          </svg>
          {t('langDetail.backToLanguages')}
        </Link>

        {/* Header */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'start', gap: '20px', marginBottom: '20px' }}>
            <span style={{ fontSize: '56px', lineHeight: 1 }}>{language.flag_emoji}</span>
            <div>
              <h1 style={{
                fontFamily: 'var(--font-playfair)', fontSize: 'clamp(32px, 4.5vw, 52px)',
                fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.01em',
                color: 'oklch(0.95 0.012 82)', marginBottom: '6px',
              }}>
                {language.name}
              </h1>
              <p style={{
                fontFamily: 'var(--font-cormorant)', fontSize: '20px', fontStyle: 'italic',
                color: 'oklch(0.50 0.012 82)',
              }}>
                {language.native_name}
              </p>
            </div>
          </div>

          <p style={{
            fontFamily: 'var(--font-cormorant)', fontSize: '18px', lineHeight: 1.7,
            color: 'oklch(0.55 0.010 82)', maxWidth: '700px', marginBottom: '20px',
          }}>
            {language.description}
          </p>

          {/* CEFR Levels Badges */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '24px' }}>
            {language.cefr_levels.map((cl) => (
              <span key={cl.id} style={{
                padding: '6px 14px', background: `oklch(from ${getLevelColor(cl.level)} l c h / 0.12)`,
                borderRadius: '3px', fontFamily: 'var(--font-cormorant)', fontSize: '13px',
                fontWeight: 600, letterSpacing: '0.28em', textTransform: 'uppercase',
                fontStyle: 'italic', color: getLevelColor(cl.level),
              }}>
                {cl.level}
              </span>
            ))}
          </div>

          <div style={{ width: '32px', height: '1px', background: 'oklch(0.72 0.12 65)' }} />
        </div>

        {/* Select Language Button */}
        <div style={{
          padding: '32px', background: 'oklch(0.09 0.008 265)',
          border: '1px solid oklch(1 0 0 / 0.08)', borderRadius: '6px',
          marginBottom: '48px', textAlign: 'center',
        }}>
          <h3 style={{
            fontFamily: 'var(--font-playfair)', fontSize: '20px', fontWeight: 700,
            color: 'oklch(0.95 0.012 82)', marginBottom: '8px',
          }}>
            {selectedLanguage ? t('langDetail.addedTitle') : t('langDetail.readyToStart')}
          </h3>
          <p style={{
            fontFamily: 'var(--font-cormorant)', fontSize: '16px',
            color: 'oklch(0.50 0.012 82)', marginBottom: '24px',
          }}>
            {selectedLanguage
              ? `${language.name} ${t('langDetail.addedToProfile')}`
              : `${t('langDetail.addToProfile')}`}
          </p>
          <button
            onClick={handleSelectLanguage}
            disabled={selectedLanguage || adding}
            style={{
              padding: '14px 36px', fontFamily: 'var(--font-playfair)', fontSize: '14px',
              letterSpacing: '0.18em', fontWeight: 700, textTransform: 'uppercase',
              color: selectedLanguage ? 'oklch(0.50 0.012 82)' : 'oklch(0.06 0.008 265)',
              background: selectedLanguage ? 'oklch(1 0 0 / 0.08)' : 'oklch(0.72 0.12 65)',
              border: 'none', borderRadius: '4px',
              cursor: selectedLanguage || adding ? 'not-allowed' : 'pointer',
              opacity: adding ? 0.6 : 1,
              transition: 'background 0.2s, transform 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!selectedLanguage && !adding) {
                e.currentTarget.style.background = 'oklch(0.80 0.10 65)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }
            }}
            onMouseLeave={(e) => {
              if (!selectedLanguage) {
                e.currentTarget.style.background = 'oklch(0.72 0.12 65)'
                e.currentTarget.style.transform = 'translateY(0)'
              }
            }}
          >
            {adding ? t('langDetail.adding') : selectedLanguage ? t('langDetail.addedToProfileBtn') : t('langDetail.selectThisLanguage')}
          </button>
        </div>

        {/* CEFR Levels Detail */}
        <div style={{ marginBottom: '48px' }}>
          <h2 style={{
            fontFamily: 'var(--font-playfair)', fontSize: '28px', fontWeight: 700,
            color: 'oklch(0.95 0.012 82)', marginBottom: '8px',
          }}>
            {t('langDetail.proficiencyLevels')}
          </h2>
          <p style={{
            fontFamily: 'var(--font-cormorant)', fontSize: '16px',
            color: 'oklch(0.50 0.012 82)', marginBottom: '32px',
          }}>
            {t('langDetail.understandLevels')}
          </p>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px',
          }}>
            {levels.map((level) => {
              const isHovered = hoveredLevelId === level.id
              const color = getLevelColor(level.level)

              return (
                <div
                  key={level.id}
                  style={{
                    background: 'oklch(0.09 0.008 265)',
                    border: isHovered
                      ? '1px solid oklch(0.72 0.12 65 / 0.50)'
                      : '1px solid oklch(1 0 0 / 0.08)',
                    borderRadius: '6px', padding: '28px',
                    transition: 'border-color 0.25s, transform 0.25s, box-shadow 0.25s',
                    transform: isHovered ? 'translateY(-3px)' : 'translateY(0)',
                    boxShadow: isHovered ? '0 8px 30px oklch(0.72 0.12 65 / 0.06)' : 'none',
                  }}
                  onMouseEnter={() => setHoveredLevelId(level.id)}
                  onMouseLeave={() => setHoveredLevelId(null)}
                >
                  {/* Level Code Badge */}
                  <div style={{
                    display: 'inline-block', padding: '5px 14px',
                    background: `oklch(from ${color} l c h / 0.12)`, borderRadius: '3px',
                    fontFamily: 'var(--font-cormorant)', fontSize: '13px', fontWeight: 600,
                    letterSpacing: '0.28em', textTransform: 'uppercase', fontStyle: 'italic',
                    color, marginBottom: '16px',
                  }}>
                    {level.level}
                  </div>

                  {/* Level Title */}
                  <h3 style={{
                    fontFamily: 'var(--font-playfair)', fontSize: '20px', fontWeight: 700,
                    color: 'oklch(0.95 0.012 82)', marginBottom: '10px', lineHeight: 1.3,
                  }}>
                    {level.title}
                  </h3>

                  {/* Description */}
                  <p style={{
                    fontFamily: 'var(--font-cormorant)', fontSize: '15px', lineHeight: 1.65,
                    color: 'oklch(0.55 0.010 82)', marginBottom: '16px',
                  }}>
                    {level.description}
                  </p>

                  {/* Vocabulary Range */}
                  <div style={{
                    padding: '10px 14px', background: 'oklch(1 0 0 / 0.04)',
                    borderRadius: '4px', borderLeft: `3px solid ${color}`,
                  }}>
                    <p style={{
                      fontFamily: 'var(--font-cormorant)', fontSize: '12px',
                      letterSpacing: '0.20em', textTransform: 'uppercase',
                      color: 'oklch(0.50 0.012 82)', margin: '0 0 4px 0',
                    }}>
                      {t('langDetail.vocabularyRange')}
                    </p>
                    <p style={{
                      fontFamily: 'var(--font-cormorant)', fontSize: '15px',
                      color: 'oklch(0.70 0.012 82)', margin: 0,
                    }}>
                      {level.min_vocabulary}–{level.max_vocabulary} {t('langDetail.words')}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Quick Links */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px',
          marginBottom: '48px',
        }}>
          <Link href={`/grammar?language=${code}`} style={{ textDecoration: 'none' }}>
            <div
              style={{
                padding: '28px', background: 'oklch(0.09 0.008 265)',
                border: '1px solid oklch(1 0 0 / 0.08)', borderRadius: '6px',
                transition: 'border-color 0.25s, transform 0.25s',
                cursor: 'pointer', height: '100%',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.50)'
                e.currentTarget.style.transform = 'translateY(-3px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'oklch(1 0 0 / 0.08)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div style={{
                width: '40px', height: '40px', borderRadius: '6px',
                background: 'oklch(0.72 0.12 65 / 0.10)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', marginBottom: '16px',
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="oklch(0.72 0.12 65)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </div>
              <h3 style={{
                fontFamily: 'var(--font-playfair)', fontSize: '18px', fontWeight: 700,
                color: 'oklch(0.95 0.012 82)', marginBottom: '8px',
              }}>
                {t('langDetail.grammarLessons')}
              </h3>
              <p style={{
                fontFamily: 'var(--font-cormorant)', fontSize: '15px', lineHeight: 1.6,
                color: 'oklch(0.50 0.012 82)',
              }}>
                {t('langDetail.grammarLessonsDesc')}
              </p>
            </div>
          </Link>

          <Link href={`/stories?language=${code}`} style={{ textDecoration: 'none' }}>
            <div
              style={{
                padding: '28px', background: 'oklch(0.09 0.008 265)',
                border: '1px solid oklch(1 0 0 / 0.08)', borderRadius: '6px',
                transition: 'border-color 0.25s, transform 0.25s',
                cursor: 'pointer', height: '100%',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.50)'
                e.currentTarget.style.transform = 'translateY(-3px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'oklch(1 0 0 / 0.08)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div style={{
                width: '40px', height: '40px', borderRadius: '6px',
                background: 'oklch(0.80 0.10 72 / 0.10)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', marginBottom: '16px',
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="oklch(0.80 0.10 72)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                </svg>
              </div>
              <h3 style={{
                fontFamily: 'var(--font-playfair)', fontSize: '18px', fontWeight: 700,
                color: 'oklch(0.95 0.012 82)', marginBottom: '8px',
              }}>
                {t('langDetail.stories')}
              </h3>
              <p style={{
                fontFamily: 'var(--font-cormorant)', fontSize: '15px', lineHeight: 1.6,
                color: 'oklch(0.50 0.012 82)',
              }}>
                {t('langDetail.storiesDesc')}
              </p>
            </div>
          </Link>
        </div>

        {/* Error Toast */}
        {error && (
          <div style={{
            padding: '16px 20px', background: 'oklch(0.65 0.20 22 / 0.08)',
            border: '1px solid oklch(0.65 0.20 22 / 0.40)', borderRadius: '6px',
            color: 'oklch(0.78 0.14 22)', fontFamily: 'var(--font-cormorant)', fontSize: '15px',
            textAlign: 'center',
          }}>
            {error}
          </div>
        )}
      </div>
    </div>
  )
}

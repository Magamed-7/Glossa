'use client'

import { api } from '@/lib/api'
import { useState, useEffect, useMemo } from 'react'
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

interface Language {
  id: string
  code: string
  name: string
  native_name: string
  description: string
  flag_emoji: string
  cefr_levels: CEFRLevel[]
}

export default function LanguagesPage() {
  const { t } = useLocale()
  const [languages, setLanguages] = useState<Language[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLevel, setSelectedLevel] = useState('')
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  useEffect(() => {
    async function fetchLanguages() {

      try {
        const res = await api.get('/api/languages/')

        if (res.status === 401) {
          setError('Please log in to view languages.')
          setLoading(false)
          return
        }

        if (!res.ok) throw new Error('Failed to fetch languages')

        const data = res.data
        setLanguages(data)
      } catch {
        setError('Could not load languages. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchLanguages()
  }, [])

  const filteredLanguages = useMemo(() => {
    return languages.filter((lang) => {
      const matchesSearch =
        !searchQuery ||
        lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lang.native_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lang.description.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesLevel =
        !selectedLevel || lang.cefr_levels.some((cl) => cl.level === selectedLevel)

      return matchesSearch && matchesLevel
    })
  }, [languages, searchQuery, selectedLevel])

  const allLevels = useMemo(() => {
    const levels = new Set<string>()
    languages.forEach((lang) => lang.cefr_levels.forEach((cl) => levels.add(cl.level)))
    return Array.from(levels).sort()
  }, [languages])

  return (
    <div style={{ minHeight: '100vh', background: 'oklch(0.07 0.008 265)', padding: 'clamp(24px, 6vw, 80px)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', marginBottom: '48px' }}>
        <div style={{ width: '32px', height: '1px', background: 'oklch(0.72 0.12 65)', marginBottom: '24px' }} />
        <div>
          <h1 style={{
            fontFamily: 'var(--font-playfair)', fontSize: 'clamp(36px, 5.2vw, 64px)', fontWeight: 800,
            lineHeight: 1.06, letterSpacing: '-0.01em', color: 'oklch(0.95 0.012 82)', marginBottom: '16px',
          }}>
            {t('languages.title')}
          </h1>
          <p style={{
            fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(17px, 1.6vw, 22px)', lineHeight: 1.65,
            color: 'oklch(0.50 0.012 82)', maxWidth: '600px',
          }}>
            {t('languages.desc')}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div style={{
        maxWidth: '1200px', margin: '0 auto 40px', display: 'flex', gap: '16px', flexWrap: 'wrap',
        alignItems: 'center',
      }}>
        <div style={{ position: 'relative', flex: '1 1 300px', maxWidth: '480px' }}>
          <svg
            width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            style={{
              position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)',
              color: 'oklch(0.50 0.012 82)', pointerEvents: 'none',
            }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder={t('languages.search')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%', padding: '14px 16px 14px 44px',
              fontFamily: 'var(--font-cormorant)', fontSize: '16px',
              color: 'oklch(0.95 0.012 82)', background: 'oklch(0.09 0.008 265)',
              border: '1px solid oklch(1 0 0 / 0.10)', borderRadius: '4px', outline: 'none',
              transition: 'border-color 0.2s', boxSizing: 'border-box',
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.50)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'oklch(1 0 0 / 0.10)' }}
          />
        </div>

        <select
          value={selectedLevel}
          onChange={(e) => setSelectedLevel(e.target.value)}
          style={{
            padding: '14px 16px', fontFamily: 'var(--font-cormorant)', fontSize: '15px',
            color: 'oklch(0.95 0.012 82)', background: 'oklch(0.09 0.008 265)',
            border: '1px solid oklch(1 0 0 / 0.10)', borderRadius: '4px', outline: 'none',
            transition: 'border-color 0.2s', cursor: 'pointer',
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.50)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'oklch(1 0 0 / 0.10)' }}
        >
          <option value="">{t('languages.allLevels')}</option>
          {allLevels.map((level) => (
            <option key={level} value={level}>{level}</option>
          ))}
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center', padding: '60px 0' }}>
          <div style={{
            width: '40px', height: '40px', border: '2px solid oklch(1 0 0 / 0.08)',
            borderTop: '2px solid oklch(0.72 0.12 65)', borderRadius: '50%',
            animation: 'spin 0.8s linear infinite', margin: '0 auto',
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : error ? (
        <div style={{
          maxWidth: '1200px', margin: '0 auto', padding: '32px',
          background: 'oklch(0.65 0.20 22 / 0.08)', border: '1px solid oklch(0.65 0.20 22 / 0.40)',
          borderRadius: '6px', color: 'oklch(0.78 0.14 22)', fontFamily: 'var(--font-cormorant)',
          fontSize: '17px', textAlign: 'center',
        }}>
          {error}
        </div>
      ) : filteredLanguages.length === 0 ? (
        <div style={{
          maxWidth: '1200px', margin: '0 auto', textAlign: 'center', padding: '60px 0',
          color: 'oklch(0.50 0.012 82)', fontFamily: 'var(--font-cormorant)', fontSize: '18px',
        }}>
          {searchQuery || selectedLevel
            ? t('languages.noMatch')
            : t('languages.noAvailable')}
        </div>
      ) : (
        <div style={{
          maxWidth: '1200px', margin: '0 auto',
          display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px',
        }}>
          {filteredLanguages.map((language) => {
            const isHovered = hoveredId === language.id

            return (
              <Link key={language.id} href={`/languages/${language.code}`} style={{ textDecoration: 'none', display: 'block' }}>
                <div
                  style={{
                    background: 'oklch(0.09 0.008 265)',
                    border: isHovered
                      ? '1px solid oklch(0.72 0.12 65 / 0.60)'
                      : '1px solid oklch(1 0 0 / 0.08)',
                    borderRadius: '6px', padding: '32px',
                    transition: 'border-color 0.25s, transform 0.25s, box-shadow 0.25s',
                    cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column',
                    transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
                    boxShadow: isHovered ? '0 12px 40px oklch(0.72 0.12 65 / 0.08)' : 'none',
                  }}
                  onMouseEnter={() => setHoveredId(language.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  {/* Flag & Names */}
                  <div style={{ display: 'flex', alignItems: 'start', gap: '16px', marginBottom: '16px' }}>
                    <span style={{ fontSize: '40px', lineHeight: 1 }}>{language.flag_emoji}</span>
                    <div>
                      <h2 style={{
                        fontFamily: 'var(--font-playfair)', fontSize: '22px', fontWeight: 700,
                        lineHeight: 1.2, color: 'oklch(0.95 0.012 82)', marginBottom: '4px',
                      }}>
                        {language.name}
                      </h2>
                      <p style={{
                        fontFamily: 'var(--font-cormorant)', fontSize: '16px', fontStyle: 'italic',
                        color: 'oklch(0.50 0.012 82)',
                      }}>
                        {language.native_name}
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <p style={{
                    fontFamily: 'var(--font-cormorant)', fontSize: '15px', lineHeight: 1.65,
                    color: 'oklch(0.55 0.010 82)', marginBottom: '20px', flex: 1,
                    display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {language.description}
                  </p>

                  {/* CEFR Levels */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {language.cefr_levels.map((cl) => {
                      const levelColor = getLevelColor(cl.level)
                      return (
                        <span key={cl.id} style={{
                          padding: '4px 10px', background: `oklch(from ${levelColor} l c h / 0.12)`,
                          borderRadius: '3px', fontFamily: 'var(--font-cormorant)', fontSize: '12px',
                          fontWeight: 600, letterSpacing: '0.28em', textTransform: 'uppercase',
                          fontStyle: 'italic', color: levelColor,
                        }}>
                          {cl.level}
                        </span>
                      )
                    })}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

function getLevelColor(level: string): string {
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

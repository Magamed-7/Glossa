'use client'

import { api } from '@/lib/api'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useLocale } from '@/lib/locale-context'

interface GrammarLesson {
  id: string
  title: string
  description: string
  cefr_level: string
  language: string
  language_name: string
  topic: string
  examples_count: number
  questions_count: number
  completion_status: 'in_progress' | 'completed' | 'none'
  progress_percentage: number
  is_bookmarked: boolean
}

export default function GrammarLessonsPage() {
  const { t } = useLocale()
  const [lessons, setLessons] = useState<GrammarLesson[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [languageFilter, setLanguageFilter] = useState('')
  const [levelFilter, setLevelFilter] = useState('')
  const [languages, setLanguages] = useState<string[]>([])
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set())

  const fetchLessons = useCallback(async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('glossa_access') : null

    try {
      const params = new URLSearchParams()
      if (languageFilter) params.append('language', languageFilter)
      if (levelFilter) params.append('level', levelFilter)

      const res = await api.get(`/api/grammar/lessons/?${params.toString()}`)

      if (res.status === 401) {
        setError('Please log in to view grammar lessons.')
        setLoading(false)
        return
      }

      if (!res.ok) throw new Error('Failed to fetch lessons')

      const data = res.data
      setLessons(data)
      const langs = [...new Set(data.map((l: GrammarLesson) => l.language_name))] as string[]
      setLanguages(langs)
      setBookmarks(new Set(data.filter((l: GrammarLesson) => l.is_bookmarked).map((l: GrammarLesson) => l.id)))
    } catch {
      setError('Could not load grammar lessons. Please try again later.')
    } finally {
      setLoading(false)
    }
  }, [languageFilter, levelFilter])

  useEffect(() => {
    fetchLessons()
  }, [fetchLessons])

  const toggleBookmark = async (e: React.MouseEvent, lessonId: string) => {
    e.preventDefault()
    e.stopPropagation()

    const isBookmarked = bookmarks.has(lessonId)
    setBookmarks(prev => {
      const next = new Set(prev)
      if (isBookmarked) next.delete(lessonId)
      else next.add(lessonId)
      return next
    })

    try {
      if (isBookmarked) {
        await api.delete(`/api/grammar/bookmarks/${lessonId}/`)
      } else {
        await api.post('/api/grammar/bookmarks/', { lesson: lessonId })
      }
    } catch {
      setBookmarks(prev => {
        const next = new Set(prev)
        if (isBookmarked) next.add(lessonId)
        else next.delete(lessonId)
        return next
      })
    }
  }

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      'A1': 'oklch(0.72 0.12 65)',
      'A2': 'oklch(0.75 0.11 65)',
      'B1': 'oklch(0.80 0.10 72)',
      'B2': 'oklch(0.82 0.09 72)',
      'C1': 'oklch(0.88 0.06 80)',
      'C2': 'oklch(0.72 0.12 65)',
    }
    return colors[level] || 'oklch(0.72 0.12 65)'
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'completed': t('grammar.completed'),
      'in_progress': t('grammar.inProgress'),
      'none': t('grammar.notStarted'),
    }
    return labels[status] || t('grammar.notStarted')
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'completed': 'oklch(0.72 0.55 145)',
      'in_progress': 'oklch(0.72 0.12 65)',
      'none': 'oklch(0.50 0.012 82)',
    }
    return colors[status] || 'oklch(0.50 0.012 82)'
  }

  return (
    <div style={{ minHeight: '100vh', background: 'oklch(0.07 0.008 265)', padding: 'clamp(24px, 6vw, 80px)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', marginBottom: '48px' }}>
        <div style={{ width: '32px', height: '1px', background: 'oklch(0.72 0.12 65)', marginBottom: '24px' }} />
        <div>
          <h1 style={{
            fontFamily: 'var(--font-playfair)', fontSize: 'clamp(36px, 5.2vw, 64px)', fontWeight: 800,
            lineHeight: 1.06, letterSpacing: '-0.01em', color: 'oklch(0.95 0.012 82)', marginBottom: '16px',
          }}>
            {t('grammar.title')}
          </h1>
          <p style={{
            fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(17px, 1.6vw, 22px)', lineHeight: 1.65,
            color: 'oklch(0.50 0.012 82)', maxWidth: '600px',
          }}>
            {t('grammar.desc')}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ maxWidth: '1200px', margin: '0 auto 40px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <select
          value={languageFilter}
          onChange={(e) => { setLanguageFilter(e.target.value); setLoading(true) }}
          style={{
            padding: '12px 16px', fontFamily: 'var(--font-cormorant)', fontSize: '15px',
            color: 'oklch(0.95 0.012 82)', background: 'oklch(0.09 0.008 265)',
            border: '1px solid oklch(1 0 0 / 0.10)', borderRadius: '4px', outline: 'none',
            transition: 'border-color 0.2s', cursor: 'pointer',
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.50)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'oklch(1 0 0 / 0.10)' }}
        >
          <option value="">{t('grammar.allLanguages')}</option>
          {languages.map(lang => (
            <option key={lang} value={lang}>{lang}</option>
          ))}
        </select>
        <select
          value={levelFilter}
          onChange={(e) => { setLevelFilter(e.target.value); setLoading(true) }}
          style={{
            padding: '12px 16px', fontFamily: 'var(--font-cormorant)', fontSize: '15px',
            color: 'oklch(0.95 0.012 82)', background: 'oklch(0.09 0.008 265)',
            border: '1px solid oklch(1 0 0 / 0.10)', borderRadius: '4px', outline: 'none',
            transition: 'border-color 0.2s', cursor: 'pointer',
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.50)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'oklch(1 0 0 / 0.10)' }}
        >
          <option value="">{t('grammar.allLevels')}</option>
          <option value="A1">A1</option>
          <option value="A2">A2</option>
          <option value="B1">B1</option>
          <option value="B2">B2</option>
          <option value="C1">C1</option>
          <option value="C2">C2</option>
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
      ) : lessons.length === 0 ? (
        <div style={{
          maxWidth: '1200px', margin: '0 auto', textAlign: 'center', padding: '60px 0',
          color: 'oklch(0.50 0.012 82)', fontFamily: 'var(--font-cormorant)', fontSize: '18px',
        }}>
          {t('grammar.noLessons')}
        </div>
      ) : (
        <div style={{
          maxWidth: '1200px', margin: '0 auto',
          display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px',
        }}>
          {lessons.map((lesson, i) => (
            <Link key={lesson.id} href={`/grammar/${lesson.id}`} style={{ textDecoration: 'none', display: 'block' }}>
              <div
                style={{
                  background: 'oklch(0.09 0.008 265)',
                  border: lesson.completion_status === 'completed'
                    ? '1px solid oklch(0.72 0.55 145 / 0.30)'
                    : '1px solid oklch(1 0 0 / 0.08)',
                  borderRadius: '6px', padding: '28px',
                  transition: 'border-color 0.25s, transform 0.25s, box-shadow 0.25s',
                  cursor: 'pointer', position: 'relative', overflow: 'hidden',
                  animation: `card-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) both`,
                  animationDelay: `${Math.min(i * 0.06, 0.5)}s`,
                  boxShadow: lesson.completion_status === 'completed'
                    ? '0 0 20px oklch(0.72 0.55 145 / 0.06)' : 'none',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.60)'
                  e.currentTarget.style.transform = 'translateY(-4px)'
                  e.currentTarget.style.boxShadow = '0 12px 40px oklch(0.72 0.12 65 / 0.08)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = lesson.completion_status === 'completed'
                    ? 'oklch(0.72 0.55 145 / 0.30)' : 'oklch(1 0 0 / 0.08)'
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = lesson.completion_status === 'completed'
                    ? '0 0 20px oklch(0.72 0.55 145 / 0.06)' : 'none'
                }}
              >
                {/* Bookmark Button */}
                <button
                  onClick={(e) => toggleBookmark(e, lesson.id)}
                  style={{
                    position: 'absolute', top: '16px', right: '16px',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: bookmarks.has(lesson.id) ? 'oklch(0.72 0.12 65)' : 'oklch(1 0 0 / 0.20)',
                    transition: 'color 0.2s, transform 0.2s', padding: '4px',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.15)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)' }}
                  aria-label={bookmarks.has(lesson.id) ? 'Remove bookmark' : 'Add bookmark'}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill={bookmarks.has(lesson.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                </button>

                {/* Top Row: Level + Status */}
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
                  <div style={{
                    padding: '5px 12px', background: `${getLevelColor(lesson.cefr_level)} / 0.12`,
                    borderRadius: '3px', fontFamily: 'var(--font-cormorant)', fontSize: '12px',
                    fontWeight: 600, letterSpacing: '0.28em', textTransform: 'uppercase',
                    fontStyle: 'italic', color: getLevelColor(lesson.cefr_level),
                  }}>
                    {lesson.cefr_level}
                  </div>
                  <div style={{
                    padding: '5px 12px', background: `${getStatusColor(lesson.completion_status)} / 0.12`,
                    borderRadius: '3px', fontFamily: 'var(--font-cormorant)', fontSize: '11px',
                    fontWeight: 600, letterSpacing: '0.20em', textTransform: 'uppercase',
                    fontStyle: 'italic', color: getStatusColor(lesson.completion_status),
                    animation: lesson.completion_status === 'completed' ? 'badge-glow 3s ease-in-out infinite' : undefined,
                  }}>
                    {getStatusLabel(lesson.completion_status)}
                  </div>
                </div>

                {/* Title */}
                <h2 style={{
                  fontFamily: 'var(--font-playfair)', fontSize: '22px', fontWeight: 700,
                  lineHeight: 1.2, color: 'oklch(0.95 0.012 82)', marginBottom: '10px',
                  paddingRight: '32px',
                }}>
                  {lesson.title}
                </h2>

                {/* Description */}
                <p style={{
                  fontFamily: 'var(--font-cormorant)', fontSize: '15px', lineHeight: 1.6,
                  color: 'oklch(0.55 0.010 82)', marginBottom: '16px',
                  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}>
                  {lesson.description}
                </p>

                {/* Language & Topic */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{
                    fontFamily: 'var(--font-cormorant)', fontSize: '14px', fontStyle: 'italic',
                    color: 'oklch(0.50 0.012 82)',
                  }}>
                    {lesson.language_name}
                  </span>
                  {lesson.topic && (
                    <>
                      <span style={{ color: 'oklch(0.50 0.012 82)' }}>•</span>
                      <span style={{
                        fontFamily: 'var(--font-cormorant)', fontSize: '14px',
                        color: 'oklch(0.50 0.012 82)',
                      }}>
                        {lesson.topic}
                      </span>
                    </>
                  )}
                </div>

                {/* Meta Stats */}
                <div style={{
                  display: 'flex', gap: '20px', marginBottom: '16px',
                  fontFamily: 'var(--font-cormorant)', fontSize: '13px',
                  color: 'oklch(0.38 0.008 82)',
                }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    {lesson.examples_count} {t('grammar.examples')}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                    {lesson.questions_count} {t('grammar.questions')}
                  </span>
                </div>

                {/* Progress Bar */}
                {lesson.completion_status !== 'none' && (
                  <div>
                    <div style={{
                      display: 'flex', justifyContent: 'space-between', marginBottom: '6px',
                      fontFamily: 'var(--font-cormorant)', fontSize: '12px',
                      color: 'oklch(0.50 0.012 82)',
                    }}>
                      <span>{t('grammar.progress')}</span>
                      <span>{lesson.progress_percentage}%</span>
                    </div>
                    <div style={{
                      width: '100%', height: '4px', background: 'oklch(1 0 0 / 0.08)',
                      borderRadius: '2px', overflow: 'hidden',
                    }}>
                      <div style={{
                        width: `${lesson.progress_percentage}%`, height: '100%',
                        background: lesson.completion_status === 'completed'
                          ? 'oklch(0.72 0.55 145)' : 'oklch(0.72 0.12 65)',
                        borderRadius: '2px', transition: 'width 0.5s ease',
                      }} />
                    </div>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

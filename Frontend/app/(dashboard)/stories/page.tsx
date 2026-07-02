'use client'

import { api } from '@/lib/api'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useLocale } from '@/lib/locale-context'

interface Story {
  id: number
  title: string
  content: string
  level: string
  language: string
  topic: string
  tags: string[]
  author: string
  read_time: number
  views: number
  is_premium: boolean
  is_featured: boolean
  created_at: string
}

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
const TOPICS = ['Culture', 'Travel', 'Technology', 'Literature', 'History', 'Science', 'Art', 'Music']

export default function StoriesPage() {
  const router = useRouter()
  const { t } = useLocale()
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterLanguage, setFilterLanguage] = useState('')
  const [filterLevel, setFilterLevel] = useState('')
  const [filterTopic, setFilterTopic] = useState('')

  useEffect(() => {
    const fetchStories = async () => {
      setLoading(true)
      setError('')
      try {
        const params = new URLSearchParams()
        if (filterLanguage) params.set('language', filterLanguage)
        if (filterLevel) params.set('level', filterLevel)
        if (filterTopic) params.set('topic', filterTopic)

        const url = `/api/stories/${params.toString() ? '?' + params.toString() : ''}`
        const res = await api.get(url)

        if (!res.ok) throw new Error('Failed to fetch stories')
        const data = res.data
        setStories(Array.isArray(data) ? data : data.results ?? [])
      } catch (e: any) {
        setError(e.message || 'Something went wrong')
      } finally {
        setLoading(false)
      }
    }
    fetchStories()
  }, [filterLanguage, filterLevel, filterTopic, router])

  const levelColor = (level: string) => {
    const colors: Record<string, string> = {
      A1: '#4ade80', A2: '#22d3ee', B1: '#60a5fa',
      B2: '#a78bfa', C1: '#f472b6', C2: '#fb923c'
    }
    return colors[level] ?? '#94a3b8'
  }

  return (
    <div style={{ minHeight: '100vh', background: 'oklch(0.07 0.008 265)', padding: '2rem', fontFamily: '"Cormorant Garamond", serif' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h1 style={{
            fontFamily: '"Playfair Display", serif',
            fontSize: '2.5rem',
            color: '#f5f0e8',
            margin: 0
          }}>
            {t('stories.title')}
          </h1>
          <Link
            href="/stories/create"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              background: 'oklch(0.72 0.12 65)',
              color: '#1a1a1a',
              fontWeight: 700,
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '1rem',
              fontFamily: '"Cormorant Garamond", serif',
              transition: 'opacity 0.2s'
            }}
          >
            {t('stories.create')}
          </Link>
        </div>

        {/* Filters */}
        <div style={{
          display: 'flex',
          gap: '1rem',
          marginBottom: '2rem',
          flexWrap: 'wrap'
        }}>
          <select
            value={filterLanguage}
            onChange={e => setFilterLanguage(e.target.value)}
            style={selectStyle}
          >
            <option value="">{t('stories.allLanguages')}</option>
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="tr">Turkish</option>
          </select>

          <select
            value={filterLevel}
            onChange={e => setFilterLevel(e.target.value)}
            style={selectStyle}
          >
            <option value="">{t('stories.allLevels')}</option>
            {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>

          <select
            value={filterTopic}
            onChange={e => setFilterTopic(e.target.value)}
            style={selectStyle}
          >
            <option value="">{t('stories.allTopics')}</option>
            {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {/* Error */}
        {error && (
          <div style={{ color: '#f87171', padding: '1rem', background: 'oklch(0.09 0.008 265)', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid oklch(0.25 0.02 265)' }}>
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'oklch(0.72 0.12 65)', fontSize: '1.2rem' }}>
            {t('stories.loading')}
          </div>
        )}

        {/* Stories Grid */}
        {!loading && !error && stories.length === 0 && (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#94a3b8', fontSize: '1.2rem' }}>
            {t('stories.noStories')}
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '1.5rem'
        }}>
          {stories.map((story, i) => (
            <Link
              key={story.id}
              href={`/stories/${story.id}`}
              style={{
                display: 'block',
                background: 'oklch(0.09 0.008 265)',
                border: '1px solid oklch(0.18 0.01 265)',
                borderRadius: '12px',
                padding: '1.5rem',
                textDecoration: 'none',
                transition: 'border-color 0.2s, transform 0.2s, box-shadow 0.2s',
                position: 'relative',
                overflow: 'hidden',
                animation: `card-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) both`,
                animationDelay: `${Math.min(i * 0.06, 0.4)}s`,
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65)'
                e.currentTarget.style.transform = 'translateY(-3px)'
                e.currentTarget.style.boxShadow = '0 12px 40px oklch(0.72 0.12 65 / 0.08)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'oklch(0.18 0.01 265)'
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              {/* Badges */}
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                {story.is_premium && (
                  <span style={{
                    padding: '0.2rem 0.6rem',
                    background: 'oklch(0.72 0.12 65)',
                    color: '#1a1a1a',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    fontFamily: '"Cormorant Garamond", serif'
                  }}>
                    {t('stories.premium')}
                  </span>
                )}
                {story.is_featured && (
                  <span style={{
                    padding: '0.2rem 0.6rem',
                    background: 'oklch(0.72 0.15 160)',
                    color: '#1a1a1a',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    fontFamily: '"Cormorant Garamond", serif'
                  }}>
                    {t('stories.featured')}
                  </span>
                )}
                <span style={{
                  padding: '0.2rem 0.6rem',
                  background: `${levelColor(story.level)}22`,
                  color: levelColor(story.level),
                  border: `1px solid ${levelColor(story.level)}44`,
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  fontFamily: '"Cormorant Garamond", serif'
                }}>
                  {story.level}
                </span>
              </div>

              {/* Title */}
              <h3 style={{
                fontFamily: '"Playfair Display", serif',
                fontSize: '1.3rem',
                color: '#f5f0e8',
                margin: '0 0 0.5rem 0',
                lineHeight: 1.3
              }}>
                {story.title}
              </h3>

              {/* Meta */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem', color: '#94a3b8', fontSize: '0.85rem' }}>
                <span>{story.language?.toUpperCase()}</span>
                <span>•</span>
                <span>{story.topic}</span>
                <span>•</span>
                <span>{story.read_time} {t('stories.minRead')}</span>
                <span>•</span>
                <span>{story.views} {t('stories.views')}</span>
              </div>

              {/* Tags */}
              {story.tags && story.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
                  {story.tags.map(tag => (
                    <span key={tag} style={{
                      padding: '0.15rem 0.5rem',
                      background: 'oklch(0.15 0.01 265)',
                      color: '#94a3b8',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontFamily: '"Cormorant Garamond", serif'
                    }}>
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Author */}
              <div style={{ color: '#64748b', fontSize: '0.85rem', fontStyle: 'italic' }}>
                {t('stories.by')} {story.author}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

const selectStyle: React.CSSProperties = {
  padding: '0.6rem 1rem',
  background: 'oklch(0.09 0.008 265)',
  color: '#f5f0e8',
  border: '1px solid oklch(0.18 0.01 265)',
  borderRadius: '8px',
  fontSize: '0.95rem',
  fontFamily: '"Cormorant Garamond", serif',
  cursor: 'pointer',
  outline: 'none',
  minWidth: '150px'
}
